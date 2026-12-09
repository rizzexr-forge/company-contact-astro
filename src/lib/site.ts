// Единое место с данными о сайте. Правите здесь: меняется везде
// (теги, JSON-LD, llms.txt).
export const SITE = {
  name: 'Marvel Power Group',
  email: 'info@marvelpowergroup.com',
  logo: '/assets/icons/logo-desktop.svg',
  description:
    'Marvel is a strategic, commercially-focused advisory firm in the energy infrastructure space. ' +
    'Tenured senior-level operators provide market intelligence, regulatory expertise and transaction ' +
    'identification and execution services to investors, utilities, power producers and large load users.',
};

// Три страницы сайта: путь, название и описание для title/description.
export const PAGES = {
  home: {
    path: '/',
    name: 'Home',
    title: 'Marvel Power Group | Energy Infrastructure Advisory',
    description:
      'Marvel Power Group is a strategic advisory firm for electricity, natural gas, renewable natural gas (RNG) and environmental commodities.',
  },
  electricity: {
    path: '/electricity/',
    name: 'Electricity & Natural Gas',
    title: 'Electricity & Natural Gas Advisory | Marvel Power Group',
    description:
      'Commercial and regulatory advisory for investors, utilities, power producers and large load users: market intelligence, regulatory expertise and transaction execution.',
  },
  renewable: {
    path: '/renewable/',
    name: 'RNG & Environmental Commodities',
    title: 'RNG & Environmental Commodities | Marvel Power Group',
    description:
      'Brokerage and structured transactions in renewable natural gas (RNG), renewable thermal credits (RTCs) and other environmental commodities.',
  },
};
