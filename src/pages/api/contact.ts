import type { APIRoute } from 'astro';
import { RESEND_API_KEY, MAIL_TO, MAIL_FROM, HUBSPOT_TOKEN } from 'astro:env/server';
import { validate, rateLimit, buildEmailHtml, type Submission } from '../../lib/contact';

// Этот файл выполняется на сервере при каждом запросе (а не при сборке сайта).
export const prerender = false;

const json = (body: object, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

// Структурированный лог. На Vercel виден в разделе Logs проекта.
const log = (event: string, extra: Record<string, unknown> = {}) =>
  console.log(JSON.stringify({ time: new Date().toISOString(), event, ...extra }));

// Письмо через Resend (обычный HTTP-запрос, без SDK)
async function sendMail(d: Submission): Promise<boolean> {
  if (!RESEND_API_KEY || !MAIL_TO) return false;
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: MAIL_FROM ?? 'Marvel Contact <onboarding@resend.dev>',
        to: [MAIL_TO],
        reply_to: d.email,
        subject: 'New contact message',
        html: buildEmailHtml(d),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    return r.ok;
  } catch {
    return false;
  }
}

// Контакт в HubSpot (CRM API v3). Возвращает id контакта или причину ошибки.
async function createHubspotContact(d: Submission): Promise<{ id?: string; error?: string }> {
  if (!HUBSPOT_TOKEN) return { error: 'no_token' };
  try {
    const r = await fetch('https://api.hubapi.com/crm/v3/objects/contacts', {
      method: 'POST',
      headers: { Authorization: `Bearer ${HUBSPOT_TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        properties: { email: d.email, firstname: d.first_name, lastname: d.last_name },
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (r.status === 409) return { error: 'duplicate' };
    if (r.status !== 201) return { error: `http_${r.status}` };
    const body = (await r.json()) as { id?: string };
    return body.id ? { id: String(body.id) } : { error: 'no_id' };
  } catch {
    return { error: 'network' };
  }
}

export const POST: APIRoute = async ({ request, clientAddress }) => {
  // 1. Защита от CSRF: запрос должен прийти с нашего же сайта
  const origin = request.headers.get('origin');
  if (!origin || origin !== new URL(request.url).origin) {
    log('rejected', { reason: 'bad_origin' });
    return json({ success: false, message: 'Forbidden' }, 403);
  }

  // 2. Разбор JSON
  let input: unknown;
  try {
    input = await request.json();
  } catch {
    return json({ success: false, message: 'Bad request' }, 400);
  }

  // 3. Валидация, ловушка для ботов, проверка скорости
  const result = validate(input);
  if (!result.ok) {
    log('rejected', { reason: result.reason, ip: clientAddress });
    return json({ success: false, message: result.message }, result.status);
  }

  // 4. Лимит запросов
  if (!rateLimit(clientAddress)) {
    log('rejected', { reason: 'rate_limit', ip: clientAddress });
    return json({ success: false, message: 'Too many requests' }, 429);
  }

  // 5. Письмо и HubSpot
  const mailSent = await sendMail(result.data);
  const hubspot = await createHubspotContact(result.data);

  // 6. Лог (e-mail и IP хранятся только в логах хостинга)
  log('submission', {
    email: result.data.email,
    mail: mailSent ? 'ok' : 'mail_failed',
    hubspot_id: hubspot.id ?? '',
    hubspot_error: hubspot.error ?? '',
    ip: clientAddress,
  });

  return mailSent ? json({ success: true }) : json({ success: false, message: 'Mail was not sent' }, 502);
};
