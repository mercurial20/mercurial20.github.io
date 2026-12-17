import text from './data/changelog.md?raw';

/** A change: what it is in a few words (as written, with its full stop if it has one), and the rest of what the changelog says of it. */
export interface Change {
  title: string;
  text: string;
}
export interface Release {
  version: string;
  date: string;
  groups: { name: string; changes: Change[] }[];
}

const change = (item: string): Change => {
  const flat = item.replace(/\s+/g, ' ').trim();
  const m = flat.match(/^\*\*(.+?)\*\*\s*(.*)$/);
  return m ? { title: m[1], text: m[2] } : { title: '', text: flat };
};

function parse(md: string): Release[] {
  return md
    .split(/^## (?=\[\d)/m)
    .slice(1)
    .map((part) => {
      const head = part.match(/^\[([^\]]+)\]\s*[—–-]\s*(\d{4}-\d{2}-\d{2})/);
      if (!head) throw new Error(`A release of the changelog has no version or date: ${part.slice(0, 60)}`);
      const groups = part
        .split(/^### /m)
        .slice(1)
        .map((g) => {
          const [name, ...rest] = g.split('\n');
          // (an item begins at the line's start; what is indented under it is a part of it)
          const items = rest.join('\n').split(/^- /m).slice(1);
          return { name: name.trim(), changes: items.map((i) => change(i.replace(/^\s+- /gm, ' ').split(/\n\n(?!\s)/)[0])) };
        });
      return { version: head[1], date: head[2], groups };
    });
}

export const RELEASES = parse(text);
export const LATEST = RELEASES[0];

/** A change's few words standing alone, as a headline. */
export const headline = (c: Change) => c.title.replace(/[.:]$/, '');

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** The little Markdown the changelog uses within a line, as HTML. */
export function inline(md: string): string {
  return escape(md)
    .replace(/&lt;(\/?)kbd&gt;/g, '<$1kbd>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/\*([^*]+)\*/g, '<i>$1</i>');
}

/** The same without any markup. */
export const plain = (md: string): string =>
  md
    .replace(/<\/?kbd>/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*`]/g, '');

/** A date as it is written in a language. */
export const dateIn = (iso: string, lang: 'en' | 'ru') =>
  new Date(iso + 'T00:00:00Z').toLocaleDateString(lang === 'en' ? 'en-GB' : 'ru-RU', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
