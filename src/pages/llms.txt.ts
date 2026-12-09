import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { SITE, PAGES } from '../lib/site';

// /llms.txt: короткая «визитка» сайта для языковых моделей (формат Markdown).
export const GET: APIRoute = async ({ site }) => {
  const abs = (p: string) => new URL(p, site).href;
  const team = (await getCollection('team')).sort((a, b) => a.data.order - b.data.order);

  const lines = [
    `# ${SITE.name}`,
    '',
    `> ${SITE.description}`,
    '',
    '## Pages',
    `- [${PAGES.electricity.name}](${abs(PAGES.electricity.path)}): ${PAGES.electricity.description}`,
    `- [${PAGES.renewable.name}](${abs(PAGES.renewable.path)}): ${PAGES.renewable.description}`,
    '',
    '## Team',
    ...team.map((p) => `- ${p.data.name}, ${p.data.role}: ${p.data.bio.split('. ')[0]}.`),
    '',
    '## Contact',
    `- Email: ${SITE.email}`,
    '',
  ];
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
