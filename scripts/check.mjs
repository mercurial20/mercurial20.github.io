// Checks the built site (dist/): every page has what search engines need, its links lead somewhere,
// the files for AI assistants tell of the latest version, and nothing says what is no longer true.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';
const SITE = 'https://mercurial20.github.io';
/** Pages that are there but told of nowhere: no other page, no map of the site and no file for assistants leads to them. */
const HIDDEN = ['cloud/index.html', 'ru/cloud/index.html'];
const wrong = [];
const say = (where, what) => wrong.push(`${where}: ${what}`);

const pages = readdirSync(DIST, { recursive: true }).map(String).filter((f) => f.endsWith('.html'));
const html = Object.fromEntries(pages.map((f) => [f, readFileSync(join(DIST, f), 'utf8')]));
const latest = readFileSync('src/data/changelog.md', 'utf8').match(/^## \[(\d[^\]]+)\]/m)[1];
const titles = new Map();

/** The built file an address of the site is served from. */
const fileOf = (path) => (path.endsWith('/') ? path.slice(1) + 'index.html' : path.slice(1));

for (const [file, text] of Object.entries(html)) {
  const title = text.match(/<title>([^<]*)<\/title>/)?.[1];
  const description = text.match(/<meta name="description" content="([^"]*)"/)?.[1];
  if (!title) say(file, 'has no title');
  if (!description) say(file, 'has no description');
  if (file !== '404.html') {
    if (title && titles.has(title)) say(file, `has the title of ${titles.get(title)}`);
    titles.set(title, file);
    const canonical = text.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
    if (!canonical || fileOf(new URL(canonical).pathname) !== file) say(file, `its canonical address is ${canonical}`);
  }
  if ((text.match(/<h1[ >]/g) ?? []).length !== 1) say(file, 'has not exactly one h1');
  for (const [, data] of text.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(data);
    } catch (e) {
      say(file, `its structured data cannot be read: ${e.message}`);
    }
  }
  for (const [tag] of text.matchAll(/<img [^>]*>/g)) if (!/ alt(=|\s|>)/.test(tag)) say(file, `a picture has no alt: ${tag.slice(0, 80)}`);
  for (const [glued] of text.replace(/<script[\s\S]*?<\/script>/g, '').replaceAll('&nbsp;', ' ').matchAll(/.{0,30}[\p{L}\d,.;:·)]<a [^>]*>[^<]{0,20}|<\/a>[\p{L}\d(·].{0,20}/gu)) say(file, `a word sticks to a link: ${glued}`);
  for (const [, href] of text.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const url = new URL(href, `${SITE}/${file.replace(/index\.html$/, '')}`);
    // (the editor is published by its own repository)
    if (url.origin !== SITE || url.pathname.startsWith('/loremapper/')) continue;
    const to = fileOf(url.pathname);
    if (!existsSync(join(DIST, to)) && url.pathname !== '/social-preview.jpg') say(file, `a link leads nowhere: ${href}`);
    else if (url.hash && html[to] && !html[to].includes(`id="${decodeURIComponent(url.hash.slice(1))}"`)) say(file, `a link leads to no such part of a page: ${href}`);
  }
}

const files = { ...html, ...Object.fromEntries(['llms.txt', 'llms-full.txt'].map((f) => [f, readFileSync(join(DIST, f), 'utf8')])) };
for (const f of ['llms.txt', 'llms-full.txt', 'facts/index.html', 'ru/fakty/index.html', 'releases/index.html', 'index.html']) if (!files[f]?.includes(latest)) say(f, `does not tell of the latest version, ${latest}`);
const STALE = [/does not make battle maps/i, /не делает боевые карты/i, /not city or battle maps/i, /makes world and region maps:/i, /does not generate (peoples|countries|states)/i, /Editing needs a computer/i, /open maps to view, not to edit/i, /для редактирования нужен компьютер/i, /\bundefined\b/, /\[object Object\]/];
for (const [f, text] of Object.entries(files)) for (const re of STALE) if (f !== 'releases/index.html' && re.test(text.replace(/<script type="module"[\s\S]*?<\/script>/g, ''))) say(f, `says what is not so: ${re}`);

const map = readFileSync(join(DIST, 'sitemap-0.xml'), 'utf8');
const urls = [...map.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
for (const u of urls) if (!u.includes('<lastmod>')) say('sitemap-0.xml', `no date: ${u.slice(0, 80)}`);
for (const f of pages) if (f !== '404.html' && !HIDDEN.includes(f) && !map.includes(`<loc>${SITE}/${f.replace(/index\.html$/, '')}</loc>`)) say('sitemap-0.xml', `does not hold ${f}`);

for (const f of HIDDEN) {
  if (!html[f]) say(f, 'is not built');
  const path = '/' + f.replace(/index\.html$/, '');
  for (const [other, text] of Object.entries({ ...files, 'sitemap-0.xml': map })) if (!HIDDEN.includes(other) && new RegExp(`(?<!/ru)${path}`).test(text)) say(other, `tells of a page that is not to be told of: ${path}`);
}

if (wrong.length) {
  console.error(wrong.join('\n'));
  process.exit(1);
}
console.log(`checked: ${pages.length} pages, ${urls.length} addresses in the sitemap, version ${latest}`);
