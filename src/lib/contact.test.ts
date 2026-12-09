import { beforeEach, describe, expect, it } from 'vitest';
import { escapeHtml, rateLimit, resetRateLimit, sanitizeMessage, validate } from './contact';

const NOW = 1_000_000_000_000;
const good = {
  first_name: 'Ivan',
  last_name: 'Petrov',
  subject: 'Hello',
  email: 'ivan@example.com',
  message: '<b>Hi</b> there',
  website: '',
  ts: NOW - 10_000,
};

describe('validate', () => {
  it('принимает корректную заявку', () => {
    const r = validate(good, NOW);
    expect(r.ok).toBe(true);
  });

  it('отклоняет заполненную ловушку website', () => {
    const r = validate({ ...good, website: 'http://spam' }, NOW);
    expect(r).toMatchObject({ ok: false, reason: 'spam_honeypot', status: 400 });
  });

  it('отклоняет слишком быструю отправку', () => {
    const r = validate({ ...good, ts: NOW - 1000 }, NOW);
    expect(r).toMatchObject({ ok: false, reason: 'too_fast' });
  });

  it('отклоняет пустые поля', () => {
    expect(validate({ ...good, first_name: '  ' }, NOW)).toMatchObject({ ok: false, reason: 'missing_field' });
    expect(validate({ ...good, message: '<br>' }, NOW)).toMatchObject({ ok: false, reason: 'missing_field' });
  });

  it('отклоняет плохой e-mail, но принимает кириллицу', () => {
    expect(validate({ ...good, email: 'not-an-email' }, NOW)).toMatchObject({ ok: false, reason: 'bad_email' });
    expect(validate({ ...good, email: 'иван@пример.рф' }, NOW).ok).toBe(true);
  });
});

describe('sanitizeMessage', () => {
  it('оставляет только безопасные теги и убирает атрибуты', () => {
    const out = sanitizeMessage('<b onclick="x()">ok</b><script>alert(1)</script><img src=x onerror=y>');
    expect(out).toBe('<b>ok</b>alert(1)');
    expect(out).not.toContain('onclick');
    expect(out).not.toContain('<script');
  });

  it('экранирует одиночные < и >', () => {
    expect(sanitizeMessage('1 < 2 > 0')).toBe('1 &lt; 2 &gt; 0');
  });
});

describe('escapeHtml', () => {
  it('экранирует спецсимволы', () => {
    expect(escapeHtml('<a href="x">&</a>')).toBe('&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;');
  });
});

describe('rateLimit', () => {
  beforeEach(() => resetRateLimit());

  it('пропускает 5 запросов и блокирует шестой', () => {
    for (let i = 0; i < 5; i++) expect(rateLimit('1.1.1.1', NOW)).toBe(true);
    expect(rateLimit('1.1.1.1', NOW)).toBe(false);
  });

  it('считает IP отдельно и сбрасывает счётчик через 10 минут', () => {
    for (let i = 0; i < 5; i++) rateLimit('1.1.1.1', NOW);
    expect(rateLimit('2.2.2.2', NOW)).toBe(true);
    expect(rateLimit('1.1.1.1', NOW + 10 * 60 * 1000 + 1)).toBe(true);
  });
});
