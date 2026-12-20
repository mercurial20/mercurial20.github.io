import { LATEST } from './changelog';
import { FACTS, WHAT } from './facts';
import { EDITOR, GITHUB, REDDIT, ROUTES, SITE, type Lang } from './i18n';

/** schema.org: the app itself, with its current version. */
export const appSchema = (lang: Lang) => ({
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  '@id': EDITOR + '#app',
  name: 'Loremapper',
  url: EDITOR,
  description: WHAT[lang],
  applicationCategory: 'DesignApplication',
  operatingSystem: 'Any operating system with a modern web browser: computers, tablets and phones',
  browserRequirements: 'Requires JavaScript and WebGL 2',
  softwareVersion: LATEST.version,
  dateModified: LATEST.date,
  releaseNotes: SITE + ROUTES.releases.en,
  inLanguage: ['en', 'ru'],
  isAccessibleForFree: true,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
  license: GITHUB + '/blob/main/LICENSE',
  sameAs: [GITHUB, REDDIT],
  image: SITE + '/social-preview.jpg',
  featureList: FACTS[lang].filter((s) => s.id !== 'basics' && s.id !== 'limits').flatMap((s) => s.items.map(([name]) => `${s.title}: ${name}`)),
});

export const faqSchema = (faq: [string, string][]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});
