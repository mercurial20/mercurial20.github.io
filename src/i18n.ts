/** The site's pages in each language, so every page links to its translation. */
export type Lang = 'en' | 'ru';
export type PageId = 'home' | 'generator' | 'cities' | 'drawn' | 'real' | 'dnd' | 'guide' | 'guides' | 'tutContinent' | 'tutTown' | 'tutDrawn' | 'tutFog' | 'tutHeightmap' | 'compare' | 'vsInkarnate' | 'vsAzgaar' | 'vsWonderdraft' | 'vsWatabou' | 'facts' | 'releases' | 'cloud';

/** Each page in each language it is written in (English always). */
export const ROUTES: Record<PageId, { en: string; ru?: string }> = {
  home: { en: '/', ru: '/ru/' },
  generator: { en: '/fantasy-map-generator/', ru: '/ru/generator-fentezi-kart/' },
  cities: { en: '/fantasy-city-generator/', ru: '/ru/generator-fentezi-gorodov/' },
  drawn: { en: '/hand-drawn-fantasy-map-maker/', ru: '/ru/risovannaya-fentezi-karta/' },
  real: { en: '/alternate-history-map-maker/', ru: '/ru/karta-alternativnoy-istorii/' },
  dnd: { en: '/dnd-map-maker/', ru: '/ru/karta-dlya-dnd/' },
  guide: { en: '/how-to-make-a-fantasy-map/', ru: '/ru/kak-sdelat-fentezi-kartu/' },
  guides: { en: '/guides/', ru: '/ru/rukovodstva/' },
  tutContinent: { en: '/guides/generate-a-fantasy-continent/', ru: '/ru/rukovodstva/sgenerirovat-materik/' },
  tutTown: { en: '/guides/build-a-fantasy-town/', ru: '/ru/rukovodstva/postroit-gorod/' },
  tutDrawn: { en: '/guides/draw-a-fantasy-map/', ru: '/ru/rukovodstva/narisovat-kartu/' },
  tutFog: { en: '/guides/player-map-with-fog-of-war/', ru: '/ru/rukovodstva/karta-dlya-igrokov-s-tumanom-vojny/' },
  tutHeightmap: { en: '/guides/heightmap-for-game-engines/', ru: '/ru/rukovodstva/karta-vysot-dlya-igrovyh-dvizhkov/' },
  compare: { en: '/alternatives/', ru: '/ru/sravnenie/' },
  vsInkarnate: { en: '/alternatives/inkarnate/' },
  vsAzgaar: { en: '/alternatives/azgaar-fantasy-map-generator/' },
  vsWonderdraft: { en: '/alternatives/wonderdraft/' },
  vsWatabou: { en: '/alternatives/watabou-city-generator/', ru: '/ru/sravnenie/watabou/' },
  facts: { en: '/facts/', ru: '/ru/fakty/' },
  // (the changelog is written in English alone)
  releases: { en: '/releases/' },
  // (kept off the menus, the sitemap and the files for assistants: it is for those who find it)
  cloud: { en: '/cloud/', ru: '/ru/cloud/' },
};

/** A page's address in a language, or (not written in it) the home page of that language. */
export const routeIn = (page: PageId, lang: Lang): string => ROUTES[page][lang] ?? ROUTES.home[lang]!;

export const SITE = 'https://mercurial20.github.io';
export const EDITOR = 'https://mercurial20.github.io/loremapper/';
export const GITHUB = 'https://github.com/mercurial20/loremapper';
export const REDDIT = 'https://www.reddit.com/r/LoreMapper/';
/** The survey on Loremapper Cloud, by language: until there is one, the page asks to write on Reddit. */
export const SURVEY: Partial<Record<Lang, string>> = {};
/** Where the project can be supported. */
export const SUPPORT = 'https://ko-fi.com/loremapper';

export const UI = {
  en: {
    open: 'Open the editor',
    openShort: 'Open the editor',
    menu: 'Menu',
    close: 'Close',
    skip: 'Skip to the text',
    foot: { maps: 'What it makes', learn: 'Learn', project: 'The project' },
    nav: { generator: 'Worlds', cities: 'Cities', drawn: 'Drawn maps', real: 'Real Earth', dnd: 'For D&D', guides: 'Guides', compare: 'Compare', facts: 'Facts', releases: 'Releases' },
    free: 'Free · open source · no account',
    footer: 'Loremapper is a free, non-commercial, open-source project under the MIT License. Your maps stay in your browser.',
    source: 'Source code',
    community: 'Community',
    support: 'Support',
    supportOn: 'Support on Ko-fi',
    lang: 'Русский',
    home: 'Home',
  },
  ru: {
    open: 'Открыть редактор',
    openShort: 'Открыть редактор',
    menu: 'Меню',
    close: 'Закрыть',
    skip: 'Сразу к тексту',
    foot: { maps: 'Что умеет', learn: 'Как делать', project: 'Проект' },
    nav: { generator: 'Миры', cities: 'Города', drawn: 'Рисованные карты', real: 'Настоящая Земля', dnd: 'Для D&D', guides: 'Руководства', compare: 'Сравнение', facts: 'Факты', releases: 'Версии' },
    free: 'Бесплатно · открытый код · без регистрации',
    footer: 'Loremapper — бесплатный некоммерческий проект с открытым кодом (лицензия MIT). Ваши карты остаются в вашем браузере.',
    source: 'Исходный код',
    community: 'Сообщество',
    support: 'Поддержать',
    supportOn: 'Поддержать на Ko-fi',
    lang: 'English',
    home: 'Главная',
  },
} as const;
