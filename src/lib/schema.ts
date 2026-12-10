import { SITE, PAGES } from './site';

export function buildGraph(opts: {
  site: URL;
  path: string;
  title: string;
  description: string;
  team?: any[];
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
      alumniOf: p.education.map((e: string) => ({
        '@type': 'CollegeOrUniversity',
        name: e.split(',').pop()!.trim(),
      })),
      ...(linkedinPath.length > 1 ? { sameAs: [p.linkedin] } : {}),
    });
  });

  return { '@context': 'https://schema.org', '@graph': graph };
}
