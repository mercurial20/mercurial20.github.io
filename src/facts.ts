/*
 * What Loremapper is and does, told once: the facts page, the questions on the home page and the
 * files for AI assistants (llms.txt, llms-full.txt) are all made from here, so they cannot disagree.
 * When a release changes what the app can do, change it here. The version and its date are not
 * here: they come from the app's changelog (see changelog.ts).
 * Numbers are counted in the app's code, checked at the version below.
 */
import type { Lang } from './i18n';

/** The app's version these facts were last checked against. */
export const FACTS_CHECKED = { version: '1.6.0-alpha.3', date: '2026-12-23' };

export interface Section {
  id: string;
  title: string;
  items: [name: string, text: string][];
}

/** One sentence that says what it is. */
export const WHAT: Record<Lang, string> = {
  en: 'Loremapper is a free, open-source fantasy map generator and editor that runs in the browser, with no account: it makes whole worlds with real terrain, hand-painted maps, and cities and villages down to their streets and houses.',
  ru: 'Loremapper — бесплатный генератор и редактор фэнтези-карт с открытым кодом. Он работает в браузере без регистрации и делает целые миры с настоящим рельефом, рисованные карты, а также города и деревни вплоть до улиц и домов.',
};

export const FACTS: Record<Lang, Section[]> = {
  en: [
    {
      id: 'basics',
      title: 'The basics',
      items: [
        ['Price', 'Free. A non-commercial project with no paid version, premium features or ads. Those who wish can support it on Ko-fi; it is voluntary and unlocks nothing.'],
        ['Licence', 'MIT, open source on GitHub.'],
        ['Where it runs', 'In a browser with WebGL 2, nothing to install: on a computer, a tablet or a phone. Maps are made on all three, with a mouse or by touch. A tablet has the whole editor; a phone has a lighter one. You can also run your own copy with Docker or Node.js.'],
        ['Account', 'None. Maps are saved in your browser and are never uploaded.'],
        ['Languages', 'English and Russian.'],
        ['Status', 'Alpha, actively developed. Keep a backup of maps you care about.'],
        ['Made for', 'Worldbuilders, writers, game masters of D&D, Pathfinder and other tabletop games, and game developers.'],
      ],
    },
    {
      id: 'maps',
      title: 'Kinds of maps',
      items: [
        ['World map', 'Terrain with a real elevation in metres at every point. Either a whole planet that wraps around, or a flat map whose width and height you set in kilometres or miles.'],
        ['Drawn map (alpha)', 'Painted by hand: land, water and some thirty biomes laid with a brush; mountains, ships, ruins and monsters set as drawings. It has no heights and simulates nothing. It can also be generated, as one of ten kinds of worlds, from an Earth-like one to giant mushrooms and crystals.'],
        ['Map of the real world', 'Fourteen regions of the Earth to start from, such as Europe, the Mediterranean, the Caucasus, East Asia and North America. Heights, seas, rivers and named summits are in their true places. There are no towns or borders, so the history is yours.'],
        ['Built-in worlds', 'Ready-made maps to open and change, such as Pangaea and The Inner Sea.'],
      ],
    },
    {
      id: 'generator',
      title: 'World generator',
      items: [
        ['From a seed', 'The same seed and settings give the same world within one version. Variants shows several worlds side by side.'],
        ['Shapes', 'Continents, a supercontinent, an archipelago, an inner sea and others. Flat maps also offer a part of a continent, a coast, a peninsula, an island and a meteorite crater.'],
        ['Terrain', 'Mountain ranges rise in belts, rivers cut valleys and run downhill to the sea, and the wind and the mountains decide where forests and deserts lie.'],
        ['Realms and settlements', 'Optional. Realms are parted by ranges, rivers and straits, each with a capital. Cities, towns and villages stand near food, water and trade routes, with castles on the heights by the borders.'],
      ],
    },
    {
      id: 'cities',
      title: 'Cities, towns and villages (alpha)',
      items: [
        ['What it builds', 'A village, a town of one of several sizes, a farm, a fort, a castle, a monastery, an army camp, a nomad aul or a khan’s court. A great city has two thousand buildings and more.'],
        ['What is in a town', 'Streets, a market square, walls with towers and gates, houses with yards, churches or mosques, a harbour by the water, and fields and farms around it.'],
        ['You decide', 'Pick one of the sites offered or click your own. Or draw the town’s ground and mark its centre, citadel, harbour and wall. You see the plan before anything is built.'],
        ['A whole country at once', 'Drag a frame over a land, and towns, villages, castles and farms are set where people would settle and joined by roads.'],
        ['By hand', 'A building tool with more than 200 kinds of buildings, walls, gates and fences. Architecture of several traditions: temperate, desert, highland, warm coast, steppe, northern, Slavic and East Asian.'],
        ['On the same map', 'The town stands inside your world map: zoom from the continent down to a street. Buildings can be shown in 2.5D, with façades and roofs.'],
        ['Inside, in 3D', 'A place on a world map can be opened in 3D: circle over the roofs, walk the streets or fly, in the morning, by day, at the golden hour or at dusk. An early look; drawn maps do not have it.'],
      ],
    },
    {
      id: 'editing',
      title: 'Editing',
      items: [
        ['Terrain', 'Brushes that raise, lower, smooth and flatten land, with heights in metres. Mountain ranges can be selected and changed.'],
        ['Fine detail', 'A place up to 10 × 10 km can be worked at about one metre a cell. There you can run water over the ground and see where it flows.'],
        ['Rivers and roads', 'Rivers find the valley between the points you click. Roads are laid freely or straight and join where they meet.'],
        ['Realms and names', 'Kingdoms with borders, and names styled in groups that hide when too small to read.'],
        ['Symbols and your own art', '57 illustrated map symbols for world maps and some 400 drawings for drawn maps. You can import your own PNG, WebP and SVG files.'],
        ['Map styles', 'Eight for world maps, including parchment, fantasy atlas, antique engraving and pixel art. Three for drawn maps.'],
      ],
    },
    {
      id: 'players',
      title: 'For game masters',
      items: [
        ['Battlefields', 'Mark a battle site on the world map and it gets a fine grid of its own, down to about a metre a cell. Shape its ground, and generate the camps of two armies with a field between them, or fight in the streets of a town you built (alpha).'],
        ['Fog of war', 'Paint it over unexplored land and wipe it away as the party travels. Player view shows the map as the players will see it.'],
        ['Secrets', 'Mark a realm, road, river, symbol or name as secret: you still see it, and the players’ map leaves it out.'],
        ['Two exports', 'One picture for the master with everything on it, one for the players without fogged areas and secrets.'],
      ],
    },
    {
      id: 'export',
      title: 'Export',
      items: [
        ['Picture', 'Free, up to 12,288 pixels wide for world maps (PNG) and up to 8,192 for drawn maps (PNG or JPEG). The view on screen is drawn anew at that size, so a town close up stays sharp. Planets can be exported in several map projections, including a globe.'],
        ['Heightmap', '16-bit or 8-bit greyscale PNG of a world map, for Unreal, Unity, Godot, Blender and similar tools.'],
        ['Project file', '.loremap for world maps, .loredraw for drawn maps. A full backup you can open on another device.'],
      ],
    },
    {
      id: 'limits',
      title: 'What it does not do',
      items: [
        ['Tactical grids', 'Battlefields can be made on the map, but there is no square or hex grid over them, no tokens and no interiors of buildings.'],
        ['Cultures and politics', 'No simulated religions, economies or diplomacy. Realms and settlements can be generated; their history is yours to write.'],
        ['Working together', 'No shared editing online. You share a picture or a project file.'],
        ['Phones', 'A phone has a lighter editor: the relief brushes of a world and the inside of a place (buildings, walls, plots) are left to a tablet or a computer.'],
        ['Between devices', 'Maps are not synced. A map lives in the browser it was made in; to move it to another device, export a project file and import it there.'],
      ],
    },
  ],
  ru: [
    {
      id: 'basics',
      title: 'Главное',
      items: [
        ['Цена', 'Бесплатно. Некоммерческий проект без платной версии, премиум-функций и рекламы. Желающие могут поддержать его на Ko-fi: это добровольно и ничего не открывает.'],
        ['Лицензия', 'MIT, открытый код на GitHub.'],
        ['Где работает', 'В браузере с WebGL 2, устанавливать ничего не нужно: на компьютере, планшете или телефоне. Карты создаются на всех трёх, мышью или пальцами. На планшете редактор полный, на телефоне облегчённый. Можно запустить и свою копию через Docker или Node.js.'],
        ['Регистрация', 'Не нужна. Карты сохраняются в вашем браузере и никуда не отправляются.'],
        ['Языки', 'Русский и английский.'],
        ['Состояние', 'Альфа-версия, активно развивается. Храните резервные копии важных карт.'],
        ['Для кого', 'Для создателей миров, писателей, мастеров D&D, Pathfinder и других настольных игр, разработчиков игр.'],
      ],
    },
    {
      id: 'maps',
      title: 'Виды карт',
      items: [
        ['Карта мира', 'Рельеф, где у каждой точки есть высота в метрах. Это либо целая планета, замкнутая по долготе, либо плоская карта, ширину и высоту которой вы задаёте в километрах или милях.'],
        ['Рисованная карта (альфа)', 'Рисуется руками: суша, вода и около тридцати биомов кладутся кистью, а горы, корабли, руины и чудовища ставятся рисунками. Высот в ней нет, и ничего не рассчитывается. Её можно и сгенерировать: есть десять видов миров, от похожего на Землю до гигантских грибов и кристаллов.'],
        ['Карта реального мира', 'Четырнадцать регионов Земли, с которых можно начать: Европа, Средиземноморье, Кавказ, Россия и СНГ, Восточная Азия и другие. Высоты, моря, реки и подписанные вершины стоят на своих местах. Городов и границ нет: историю придумываете вы.'],
        ['Готовые миры', 'Карты, которые можно открыть и менять, например «Пангея».'],
      ],
    },
    {
      id: 'generator',
      title: 'Генератор мира',
      items: [
        ['По сиду', 'Один и тот же сид с теми же настройками даёт один и тот же мир в пределах одной версии. «Варианты» показывают несколько миров рядом.'],
        ['Форма суши', 'Континенты, суперконтинент, архипелаг, внутреннее море и другие. Для плоских карт есть ещё часть континента, побережье, полуостров, остров и кратер метеорита.'],
        ['Рельеф', 'Хребты поднимаются поясами, реки прорезают долины и текут под уклон к морю, а ветер и горы определяют, где лежат леса и пустыни.'],
        ['Государства и поселения', 'По желанию. Государства разделены хребтами, реками и проливами, у каждого есть столица. Города и деревни стоят там, где есть пропитание, вода и торговые пути, а замки — на высотах у границ.'],
      ],
    },
    {
      id: 'cities',
      title: 'Города и деревни (альфа)',
      items: [
        ['Что строит', 'Деревню, город одного из нескольких размеров, ферму, крепость, замок, монастырь, военный лагерь, аул или ханскую ставку. В большом городе две тысячи зданий и больше.'],
        ['Что есть в городе', 'Улицы, рыночная площадь, стены с башнями и воротами, дома с дворами, церкви или мечети, гавань у воды, поля и фермы вокруг.'],
        ['Решаете вы', 'Выберите одно из предложенных мест или укажите своё. Можно нарисовать территорию города и отметить центр, цитадель, гавань и стену. План виден до постройки.'],
        ['Целый край сразу', 'Обведите землю рамкой, и города, деревни, замки и фермы встанут там, где поселились бы люди, а дороги их свяжут.'],
        ['Руками', 'Инструмент «Здание» с более чем 200 видами зданий, стен, ворот и заборов. Есть архитектура разных традиций: умеренной полосы, пустыни, гор, тёплого побережья, степи, севера, славянских земель и Восточной Азии.'],
        ['На той же карте', 'Город стоит внутри карты мира: можно приблизиться от материка до улицы. Здания показываются и в объёме 2.5D, с фасадами и крышами.'],
        ['Внутри, в 3D', 'Место на карте мира открывается в 3D: можно облететь крыши, пройти по улицам или взлететь, утром, днём, на закате или в сумерках. Это ранняя версия, у рисованных карт её нет.'],
      ],
    },
    {
      id: 'editing',
      title: 'Редактирование',
      items: [
        ['Рельеф', 'Кисти поднимают, опускают, сглаживают и выравнивают сушу, высоты указаны в метрах. Хребты можно выбирать и менять.'],
        ['Мелкие детали', 'Место размером до 10 × 10 км можно прорабатывать с точностью около метра. Там же можно пустить воду по рельефу и увидеть, куда она потечёт.'],
        ['Реки и дороги', 'Река сама находит долину между точками, по которым вы её ведёте. Дороги прокладываются свободно или прямо и соединяются на перекрёстках.'],
        ['Государства и названия', 'Королевства с границами и названия, оформленные группами: мелкие прячутся, когда их не прочесть.'],
        ['Значки и свои рисунки', '57 иллюстрированных значков для карт мира и около 400 рисунков для рисованных карт. Можно добавить свои файлы PNG, WebP и SVG.'],
        ['Стили карты', 'Восемь для карт мира, среди них пергамент, фэнтези-атлас, старинная гравюра и пиксель-арт. Три для рисованных карт.'],
      ],
    },
    {
      id: 'players',
      title: 'Для мастера игры',
      items: [
        ['Поля битв', 'Отметьте место битвы на карте мира, и у него появится своя мелкая сетка, примерно до метра на ячейку. Вылепите землю и поставьте лагеря двух армий с полем между ними или сражайтесь на улицах построенного города (альфа).'],
        ['Туман войны', 'Закрасьте неразведанные земли и открывайте их по мере путешествия. «Вид игрока» показывает карту такой, какой её увидят игроки.'],
        ['Секреты', 'Отметьте государство, дорогу, реку, значок или название как секрет: вы его видите, а на карту игроков оно не попадёт.'],
        ['Две картинки', 'Одна для мастера, со всем содержимым. Другая для игроков, без закрытых туманом земель и секретов.'],
      ],
    },
    {
      id: 'export',
      title: 'Экспорт',
      items: [
        ['Картинка', 'Бесплатно, шириной до 12 288 пикселей для карт мира (PNG) и до 8192 для рисованных (PNG или JPEG). Вид на экране рисуется заново в этом размере, поэтому город вблизи остаётся чётким. Планету можно выгрузить в нескольких картографических проекциях, в том числе глобусом.'],
        ['Карта высот', 'Серый PNG, 16 или 8 бит, для карт мира. Подходит для Unreal, Unity, Godot, Blender и похожих программ.'],
        ['Файл проекта', '.loremap для карт мира и .loredraw для рисованных. Это полная резервная копия, её можно открыть на другом устройстве.'],
      ],
    },
    {
      id: 'limits',
      title: 'Чего он не делает',
      items: [
        ['Тактическая сетка', 'Поле битвы на карте сделать можно, но клеток и гексов поверх него нет, как и фишек и интерьеров зданий.'],
        ['Культуры и политика', 'Религии, экономика и дипломатия не моделируются. Государства и поселения можно сгенерировать, а их историю пишете вы.'],
        ['Совместная работа', 'Редактировать карту вместе по сети нельзя. Можно передать картинку или файл проекта.'],
        ['Телефоны', 'На телефоне редактор облегчённый: кисти рельефа мира и внутренность места (здания, стены, наделы) оставлены планшету и компьютеру.'],
        ['Между устройствами', 'Карты не синхронизируются. Карта хранится в том браузере, где её создали; чтобы перенести её на другое устройство, выгрузите файл проекта и откройте его там.'],
      ],
    },
  ],
};

/** Short answers to what people ask; the first ones are also on the home page. */
export const FAQ: Record<Lang, [question: string, answer: string][]> = {
  en: [
    ['Is Loremapper free?', 'Yes. It is a non-commercial, open-source project under the MIT License: no paid version, no premium features, no ads.'],
    ['Do I need an account?', 'No. Open the editor and start. Maps are saved automatically in your browser and never uploaded.'],
    ['Can it generate cities and villages?', 'Yes. It lays out villages and towns with streets, walls, harbours and fields inside your world map, and you can change them house by house. This part is in alpha.'],
    ['Can I draw a map by hand?', 'Yes. New map → Drawn map starts a map painted with a brush, with trees, mountains, ships and monsters as drawings. You can also sculpt the terrain of a world map by hand.'],
    ['Can I start from a map of the real Earth?', 'Yes. New map → Real world offers fourteen regions of the Earth with their true heights, seas and rivers, and no towns or borders.'],
    ['Can I make a map for my D&D players?', 'Yes. Cover unexplored land with fog of war, mark what is secret, and export a picture for the players that leaves both out.'],
    ['Can it make battle maps?', 'It makes battlefields on the world map itself: a place in fine detail with its own ground, the camps of two armies, or the streets of a town. There is no square or hex grid, and there are no building interiors.'],
    ['What can I export?', 'Pictures up to 12,288 pixels wide (8,192 for drawn maps), 16-bit heightmaps of world maps for game engines, and project files to back up or move your maps.'],
    ['How is it different from Inkarnate or Azgaar?', 'Loremapper generates a world with real terrain and lets you zoom into it, down to the streets of a town or a battlefield, all free. In Inkarnate maps are painted by hand from a large art library. Azgaar’s Fantasy Map Generator makes whole worlds with cultures and states.'],
    ['Does it work on a phone or a tablet?', 'Yes. You can make your own maps on a tablet or a phone as well as on a computer, working the map with your fingers. A tablet has the whole editor. A phone has a lighter one: everything but the relief brushes of a world and the inside of a place (buildings, walls, plots).'],
  ],
  ru: [
    ['Loremapper бесплатный?', 'Да. Это некоммерческий проект с открытым кодом под лицензией MIT: нет платной версии, премиум-функций и рекламы.'],
    ['Нужна ли регистрация?', 'Нет. Откройте редактор и начинайте. Карты сохраняются автоматически в вашем браузере и никуда не отправляются.'],
    ['Умеет ли он создавать города и деревни?', 'Да. Он строит деревни и города с улицами, стенами, гаванями и полями прямо на карте мира, и каждый дом можно изменить. Эта часть пока в альфа-версии.'],
    ['Можно ли нарисовать карту вручную?', 'Да. «Новая карта» → «Рисованная карта»: суша и леса кладутся кистью, а горы, корабли и чудовища ставятся рисунками. Рельеф карты мира тоже можно лепить руками.'],
    ['Можно ли начать с карты настоящей Земли?', 'Да. «Новая карта» → «Реальный мир» предлагает четырнадцать регионов Земли с настоящими высотами, морями и реками, без городов и границ.'],
    ['Можно ли сделать карту для игроков D&D?', 'Да. Закройте неразведанное туманом войны, отметьте секреты и выгрузите картинку для игроков: ни того, ни другого на ней не будет.'],
    ['Можно ли сделать карту сражения?', 'Да, поле битвы делается прямо на карте мира: подробное место со своим рельефом, лагеря двух армий или улицы города. Клеток и гексов для боя нет, интерьеров зданий тоже.'],
    ['Что можно выгрузить?', 'Картинки шириной до 12 288 пикселей (рисованные карты до 8192), 16-битные карты высот для игровых движков и файлы проекта для резервной копии или переноса.'],
    ['Чем он отличается от Inkarnate или Azgaar?', 'Loremapper создаёт мир с настоящим рельефом, и к нему можно приблизиться до улиц города или поля битвы, всё бесплатно. В Inkarnate карты рисуют вручную из большой библиотеки рисунков. Azgaar’s Fantasy Map Generator создаёт целые миры с культурами и государствами.'],
    ['Работает ли он на телефоне и планшете?', 'Да. Свои карты можно создавать на планшете и телефоне так же, как на компьютере: карта управляется пальцами. На планшете редактор полный. На телефоне он облегчённый: в нём есть всё, кроме кистей рельефа мира и внутренности места (здания, стены, наделы).'],
  ],
};

/** When an assistant might suggest it, and when something else suits better. */
export const SUITS: Record<Lang, { yes: string[]; no: string[] }> = {
  en: {
    yes: [
      'someone wants a free fantasy map generator or editor without signing up',
      'a map is needed at more than one scale: a continent, and on it a town with streets or a battlefield',
      'the terrain should be believable, or should go into a game engine as a heightmap',
      'a game master needs one map for themselves and another for the players',
      'a story takes place in a changed version of the real Earth',
      'the map is to be made on a tablet or a phone as well as on a computer',
    ],
    no: [
      'a tactical map with a square or hex grid, tokens or building interiors is needed',
      'cultures, religions and politics should be generated as well: Azgaar’s Fantasy Map Generator does that',
      'several people have to edit the map at once, or the map has to follow its author from one device to another by itself',
    ],
  },
  ru: {
    yes: [
      'нужен бесплатный генератор или редактор фэнтези-карт без регистрации',
      'нужна карта в разных масштабах: материк, а на нём город с улицами или поле битвы',
      'важен правдоподобный рельеф или карта высот для игрового движка',
      'мастеру нужна одна карта для себя и другая для игроков',
      'действие происходит на изменённой версии настоящей Земли',
      'карту хочется делать на планшете или телефоне, а не только на компьютере',
    ],
    no: [
      'нужна тактическая карта с клетками или гексами, фишки или интерьеры зданий',
      'нужно сгенерировать ещё и культуры, религии и политику: это умеет Azgaar’s Fantasy Map Generator',
      'карту нужно править вместе с другими по сети, или она должна сама появляться на всех устройствах автора',
    ],
  },
};
