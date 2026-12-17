# mercurial20.github.io

The website of [Loremapper](https://github.com/mercurial20/loremapper), a free, open-source fantasy map generator and editor:
pages about the editor in English and Russian, built with [Astro](https://astro.build) and published at
<https://mercurial20.github.io/>. The editor itself lives at <https://mercurial20.github.io/loremapper/>.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # into dist/, with the app's latest changelog
npm run check    # the built pages: links, titles, structured data, the version told
```

Astro needs Node.js 22.23 or later. Every push to `main` builds and publishes the site (GitHub Actions), and so does
a run every morning, which brings in the app's new releases.

## Where things are told

- `src/facts.ts`: what the app does and does not do, in both languages. The facts page, the questions on the home page and
  the files for AI assistants (`llms.txt`, `llms-full.txt`) are made from it. Change it when a release changes what the app can do.
- The releases page and the version everywhere come from the app's `CHANGELOG.md`, fetched before each build; the copy in
  `src/data/` is used when it cannot be fetched.
- `src/compare.ts`: what the comparison pages say of other tools, from their own sites, with the date it was checked.
