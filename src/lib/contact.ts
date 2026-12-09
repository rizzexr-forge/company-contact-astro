// Логика формы без привязки к Astro: так её легко тестировать.
// Перенесено из WordPress-плагина (class-cc-rest.php, class-cc-mailer.php).

export type Submission = {
  first_name: string;
  last_name: string;
  subject: string;
  message: string; // безопасный HTML (только b, i, br, p, div)
  email: string;
};

export type Validation =
  | { ok: true; data: Submission }
  | { ok: false; status: number; reason: string; message: string };

const ALLOWED_TAGS = new Set(['b', 'i', 'strong', 'em', 'br', 'p', 'div']);
const TAG = /<\/?([a-zA-Z][a-zA-Z0-9]*)\b[^>]*>/g;
const escapeText = (s: string) => s.replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Оставляет в сообщении только безопасные теги и убирает у них все атрибуты.
export function sanitizeMessage(html: string): string {
  let out = '';
  let last = 0;
  for (const m of html.matchAll(TAG)) {
    out += escapeText(html.slice(last, m.index));
    const name = m[1].toLowerCase();
    if (ALLOWED_TAGS.has(name)) {
      out += name === 'br' ? '<br>' : m[0].startsWith('</') ? `</${name}>` : `<${name}>`;
    }
    last = m.index + m[0].length;
  }
  out += escapeText(html.slice(last));
  return out;
}

export const stripTags = (html: string) => html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ');

const text = (v: unknown, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
// Простая проверка e-mail. В отличие от filter_var в PHP пропускает адреса с кириллицей.
const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

export function validate(input: unknown, now = Date.now()): Validation {
  const body = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const fail = (status: number, reason: string, message: string): Validation => ({ ok: false, status, reason, message });

  // Ловушка для ботов: поле скрыто от людей, а бот его заполнит
  if (text(body.website, 1000) !== '') return fail(400, 'spam_honeypot', 'Spam detected');

  // Слишком быстрая отправка (меньше 3 секунд после загрузки страницы)
  const ts = Number(body.ts);
  if (!Number.isFinite(ts) || ts <= 0 || now - ts < 3000) return fail(400, 'too_fast', 'Form submitted too fast');

  const data: Submission = {
    first_name: text(body.first_name),
    last_name: text(body.last_name),
    subject: text(body.subject),
    message: sanitizeMessage(typeof body.message === 'string' ? body.message.slice(0, 10000) : ''),
    email: text(body.email, 254),
  };

  if (!data.first_name || !data.last_name || !data.subject || !stripTags(data.message).trim()) {
    return fail(400, 'missing_field', 'Please fill in all fields');
  }
  if (!EMAIL.test(data.email)) return fail(400, 'bad_email', 'Invalid email');

  return { ok: true, data };
}

// Лимит: 5 запросов за 10 минут с одного IP. Хранится в памяти сервера.
const hits = new Map<string, { count: number; resetAt: number }>();
export function rateLimit(ip: string, now = Date.now(), limit = 5, windowMs = 10 * 60 * 1000): boolean {
  const entry = hits.get(ip);
  if (!entry || entry.resetAt <= now) {
    hits.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count += 1;
  return true;
}
export const resetRateLimit = () => hits.clear();

export function buildEmailHtml(d: Submission): string {
  return (
    '<p>You have a new message:</p>' +
    `<p>${escapeHtml(`${d.first_name} ${d.last_name} (${d.email})`)}</p>` +
    `<p>${escapeHtml(d.subject)}</p>` +
    d.message
  );
}
