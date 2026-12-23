import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

const SITE = 'https://mercurial20.github.io';

/** The day the app's latest version came out: the releases page and the editor change with it. */
const released = readFileSync('src/data/changelog.md', 'utf8').match(/^## \[\d[^\]]*\]\s*\S\s*(\d{4}-\d{2}-\d{2})/m)[1];

/** The day any of these files was last changed (today, when they are not committed yet). */
const changed = (...files) => execFileSync('git', ['log', '-1', '--format=%cs', '--', ...files], { encoding: 'utf8' }).trim() || new Date().toISOString().slice(0, 10);

/** What a page is made of, for the date it was last changed. */
function lastmod(path) {
  if (path === '/loremapper/' || path === '/releases/') return released;
  if (path === '/' || path === '/ru/') return changed('src/components/HomePage.astro', 'src/components/home', 'src/facts.ts');
  if (path === '/facts/' || path === '/ru/fakty/') return changed('src/components/FactsPage.astro', 'src/facts.ts');
  const at = 'src/pages' + path.replace(/\/$/, '');
  const file = [`${at}.astro`, `${at}/index.astro`].find((f) => existsSync(f));
  if (!file) throw new Error(`The sitemap has a page with no source: ${path}`);
  return /^\/(alternatives|ru\/sravnenie)\//.test(path) ? changed(file, 'src/compare.ts') : changed(file);
}

// The site lives at the root of mercurial20.github.io; the editor itself is at /loremapper/
// (the mercurial20/loremapper repository's own GitHub Pages site on the same host, so maps
// saved in browsers stay where they are).
export default defineConfig({
  site: SITE,
  trailingSlash: 'always',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
  // (by default a line's end before a link is dropped, and the word before it sticks to the link)
  compressHTML: true,
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'ru'],
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'en', locales: { en: 'en', ru: 'ru' } },
      // (the page on Loremapper Cloud is told of nowhere: it is for those who find it)
      filter: (page) => !page.endsWith('/cloud/'),
      // the editor is a page too
      customPages: [SITE + '/loremapper/'],
      serialize: (item) => ({ ...item, lastmod: lastmod(new URL(item.url).pathname) }),
    }),
  ],
});
