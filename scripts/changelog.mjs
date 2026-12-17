// Takes the app's changelog from its repository before a build, so that the releases page and the
// files for AI assistants always tell of the latest version. Without the net the copy kept here is used.
import { readFile, writeFile } from 'node:fs/promises';

const FROM = 'https://raw.githubusercontent.com/mercurial20/loremapper/main/CHANGELOG.md';
const TO = new URL('../src/data/changelog.md', import.meta.url);

try {
  const res = await fetch(FROM, { signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error(`the answer was ${res.status}`);
  const text = await res.text();
  if (!/^## \[\d+\.\d+\.\d+/m.test(text)) throw new Error('it holds no releases');
  await writeFile(TO, text);
  console.log(`changelog: ${text.match(/^## \[(\d[^\]]+)\]/m)[1]} taken from the app's repository`);
} catch (e) {
  const kept = await readFile(TO, 'utf8');
  console.warn(`changelog: could not be fetched (${e.message}); the copy kept here is used, ${kept.match(/^## \[(\d[^\]]+)\]/m)[1]}`);
}
