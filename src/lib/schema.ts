import { SITE, PAGES } from './site';

// Собирает JSON-LD (schema.org) для страницы: компания, сайт, страница,
// хлебные крошки и, если передана команда, люди.
// Это то, что поисковики и нейросети читают лучше всего.
export function buildGraph(opts: {
  site: URL;
  path: string;
  title: string;
  description: string;
  team?: any[];
  faq?: { q: string; a: string }[];
}) {
  const origin = opts.site.origin;
  const abs = (p: string) => new URL(p, opts.site).href;
  const orgId = `${origin}/#organization`;
  const pageUrl = abs(opts.path);

  const organization = {
    '@type': 'ProfessionalService',
    '@id': orgId,
    name: SITE.name,
    url: abs('/'),
    logo: abs(SITE.logo),
    email: SITE.email,
    description: SITE.description,
    knowsAbout: [
      'Electricity markets',
      'Natural gas',
      'Utility regulation',
      'Renewable natural gas (RNG)',
      'Environmental commodities',
    ],
  };

  const website = {
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    url: abs('/'),
    name: SITE.name,
    publisher: { '@id': orgId },
  };

  const webpage = {
    '@type': 'WebPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: opts.title,
    description: opts.description,
    isPartOf: { '@id': website['@id'] },
    about: { '@id': orgId },
  };

  const graph: any[] = [organization, website, webpage];

  // Хлебные крошки: Home > текущая страница (кроме главной)
  if (opts.path !== '/') {
    const current = Object.values(PAGES).find((p) => p.path === opts.path);
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: PAGES.home.name, item: abs('/') },
        { '@type': 'ListItem', position: 2, name: current?.name ?? opts.title, item: pageUrl },
      ],
    });
  }

  // Люди из коллекции team
  (opts.team ?? []).forEach((p) => {
    const linkedinPath = new URL(p.linkedin).pathname;
    graph.push({
      '@type': 'Person',
      name: p.name,
      jobTitle: p.role,
      description: p.bio,
      image: abs(p.photo),
      email: p.email,
      worksFor: { '@id': orgId },
      // alumniOf: последняя часть строки "MBA, Finance, Duke University"
      alumniOf: p.education.map((e: string) => ({
        '@type': 'CollegeOrUniversity',
        name: e.split(',').pop()!.trim(),
      })),
      // общая ссылка linkedin.com без профиля не добавляем
      ...(linkedinPath.length > 1 ? { sameAs: [p.linkedin] } : {}),
    });
  });

  // FAQ: вопросы и ответы, которые нейросети цитируют охотнее всего
  if (opts.faq && opts.faq.length > 0) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${pageUrl}#faq`,
      isPartOf: { '@id': webpage['@id'] },
      mainEntity: opts.faq.map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}
