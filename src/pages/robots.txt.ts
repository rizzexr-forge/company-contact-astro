import type { APIRoute } from 'astro';

// Боты ИИ-поисковиков и ассистентов, которым явно разрешён доступ.
const AI_BOTS = [
  'OAI-SearchBot',   // поиск ChatGPT
  'ChatGPT-User',    // ChatGPT открывает страницу по запросу пользователя
  'GPTBot',          // обучение моделей OpenAI
  'Claude-SearchBot',
  'Claude-User',
  'ClaudeBot',       // обучение моделей Anthropic
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended', // использование контента в Gemini
  'Applebot-Extended',
];

export const GET: APIRoute = ({ site }) => {
  const lines = [
    'User-agent: *',
    'Allow: /',
    '',
    ...AI_BOTS.flatMap((bot) => [`User-agent: ${bot}`, 'Allow: /', '']),
    `Sitemap: ${new URL('sitemap-index.xml', site).href}`,
    '',
  ];
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
