/*
 * What the comparison pages say about other map makers: only what each one says about itself on
 * its own site (linked), checked on the date below. No prices and no judgements; a limit is named
 * only with the month it was read in.
 * Corrections are welcome (GitHub issues).
 */
export const CHECKED = '2026-11-06';
export const CHECKED_TEXT = { en: 'November 2026; Inkarnate and Watabou in December 2026', ru: 'ноябрь 2026, Inkarnate и Watabou — декабрь 2026' };

export interface Tool {
  id: 'inkarnate' | 'azgaar' | 'wonderdraft' | 'watabou';
  name: string;
  site: string;
  /** When it was last read, if later than the rest. */
  checked?: string;
  /** Rows of the table, in each language. */
  rows: { en: Record<RowKey, string>; ru: Record<RowKey, string> };
}

export type RowKey = 'what' | 'how' | 'platform' | 'cost' | 'source' | 'account';

export const ROW_NAMES: Record<RowKey, { en: string; ru: string }> = {
  what: { en: 'What it is', ru: 'Что это' },
  how: { en: 'How maps are made', ru: 'Как делаются карты' },
  platform: { en: 'Where it runs', ru: 'Где работает' },
  cost: { en: 'Cost', ru: 'Стоимость' },
  source: { en: 'Source code', ru: 'Исходный код' },
  account: { en: 'Account', ru: 'Учётная запись' },
};

export const LOREMAPPER: Record<'en' | 'ru', Record<RowKey, string>> = {
  en: {
    what: 'A fantasy map generator and editor: worlds with real terrain, cities, villages and battlefields on them, and hand-painted maps',
    how: 'Generated from a seed (terrain, climate, realms, towns) or painted by hand, then edited in every part',
    platform: 'Browser, on a computer, a tablet or a phone; you can also run your own copy',
    cost: 'Free, with nothing held back; pictures of world maps up to 12,288 pixels wide',
    source: 'Open source (MIT)',
    account: 'None; maps stay in your browser',
  },
  ru: {
    what: 'Генератор и редактор фэнтези-карт: миры с настоящим рельефом, города, деревни и поля битв на них, рисованные карты',
    how: 'Генерация по сиду (рельеф, климат, государства, города) или рисование кистью, затем правка любой части',
    platform: 'Браузер на компьютере, планшете или телефоне; можно запустить и свою копию',
    cost: 'Бесплатно и без ограничений; картинки карт мира шириной до 12 288 пикселей',
    source: 'Открытый код (MIT)',
    account: 'Не нужна; карты остаются в браузере',
  },
};

export const TOOLS: Tool[] = [
  {
    id: 'inkarnate',
    name: 'Inkarnate',
    site: 'https://inkarnate.com/',
    checked: '2026-12-17',
    rows: {
      en: {
        what: 'An online map maker for world, city and battle maps, with a large library of hand-drawn art',
        how: 'Painted and stamped by hand: terrain brushes, art stamps, lighting and filters',
        platform: 'Browser',
        cost: 'Free plan with a small selection of the art and export up to 2K; paid plans for more (December 2026)',
        source: 'Proprietary',
        account: 'Free account to start',
      },
      ru: {
        what: 'Онлайн-редактор карт мира, городов и сражений с большой библиотекой рисованных элементов',
        how: 'Рисуются вручную: кисти рельефа, штампы, свет и фильтры',
        platform: 'Браузер',
        cost: 'Бесплатный план с небольшой частью рисунков и экспортом до 2K; остальное в платных планах (декабрь 2026)',
        source: 'Закрытый',
        account: 'Бесплатная учётная запись для начала',
      },
    },
  },
  {
    id: 'azgaar',
    name: "Azgaar's Fantasy Map Generator",
    site: 'https://azgaar.github.io/Fantasy-Map-Generator/',
    rows: {
      en: {
        what: 'A procedural generator of whole fantasy worlds, including cultures and states',
        how: 'Generated procedurally, then customised in many editors',
        platform: 'Browser; desktop builds for Windows, macOS and Linux',
        cost: 'Free',
        source: 'Open source (MIT)',
        account: 'No',
      },
      ru: {
        what: 'Процедурный генератор целых фэнтези-миров, включая культуры и государства',
        how: 'Генерация, затем настройка во множестве редакторов',
        platform: 'Браузер; настольные версии для Windows, macOS и Linux',
        cost: 'Бесплатно',
        source: 'Открытый код (MIT)',
        account: 'Нет',
      },
    },
  },
  {
    id: 'wonderdraft',
    name: 'Wonderdraft',
    site: 'https://wonderdraft.net/',
    rows: {
      en: {
        what: 'A desktop map maker for illustrated world and regional maps',
        how: 'Brushed and generated landmasses, painted symbols, styled labels and themes',
        platform: 'Desktop: Windows and Ubuntu (per their site)',
        cost: 'One-time purchase (see their site)',
        source: 'Proprietary',
        account: 'Purchase required',
      },
      ru: {
        what: 'Настольная программа для иллюстрированных карт мира и регионов',
        how: 'Суша кистью или генерацией, символы, оформленные подписи и темы',
        platform: 'Компьютер: Windows и Ubuntu (по их сайту)',
        cost: 'Разовая покупка (см. их сайт)',
        source: 'Закрытый',
        account: 'Нужна покупка',
      },
    },
  },
];

/** Makers of towns alone: they have a page of their own and stand apart from the table of map editors. */
export const TOWN_TOOLS: Tool[] = [
  {
    id: 'watabou',
    name: 'Watabou’s City Generator',
    site: 'https://watabou.itch.io/medieval-fantasy-city-generator',
    checked: '2026-12-17',
    rows: {
      en: {
        what: 'A generator of random medieval city layouts, one of a family: villages, neighbourhoods, dwellings, dungeons, caves',
        how: 'Generated at the size asked for; a right-click menu holds the options',
        platform: 'Browser',
        cost: 'Free',
        source: 'Source code available on GitHub (the city generator)',
        account: 'Not mentioned',
      },
      ru: {
        what: 'Генератор случайных планов средневековых городов, один из целой семьи: деревни, кварталы, жилища, подземелья, пещеры',
        how: 'Генерация города нужного размера; настройки в меню по правому щелчку',
        platform: 'Браузер',
        cost: 'Бесплатно',
        source: 'Код генератора городов доступен на GitHub',
        account: 'Не упоминается',
      },
    },
  },
];

export const tool = (id: Tool['id']) => [...TOOLS, ...TOWN_TOOLS].find((t) => t.id === id)!;
