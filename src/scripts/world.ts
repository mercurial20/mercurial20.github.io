/*
 * A small world made from its name, for the page's opening: the same name gives the same land.
 * Heights and moisture lie on a grid; what stands on them (mountains, woods, towns, ships) is
 * worked out cell by cell from the heights as they are, so land raised by hand is dressed the
 * same way as land that was made.
 */
export const NX = 320;
export const NZ = 200;
/** Half the size of the land's grid, in the scene's units. */
export const HX = 16;
export const HZ = 10;

const hash = (s: string) => {
  let h = 2166136261;
  for (const c of s.trim().toLowerCase()) {
    h ^= c.codePointAt(0)!;
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};
export const random = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
/** A number from 0 to 1 that belongs to a place on the grid. */
const at = (x: number, y: number, s: number) => {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const noise = (x: number, y: number, s: number) => {
  const xi = Math.floor(x), yi = Math.floor(y);
  const fx = x - xi, fy = y - yi;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const a = at(xi, yi, s), b = at(xi + 1, yi, s), c = at(xi, yi + 1, s), d = at(xi + 1, yi + 1, s);
  return (a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1;
};
const fbm = (x: number, y: number, s: number, n = 5) => {
  let sum = 0, amp = 0.5;
  for (let i = 0; i < n; i++) {
    sum += amp * noise(x, y, s + i * 17);
    x *= 2.03;
    y *= 2.03;
    amp *= 0.5;
  }
  return sum;
};
const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export interface Land {
  seed: number;
  /** Above zero is land; one is the highest peak. */
  h: Float32Array;
  /** Rain, 0 to 1. */
  wet: Float32Array;
}

export function makeLand(name: string): Land {
  const seed = hash(name || '?');
  const rnd = random(seed);
  const kind = Math.floor(rnd() * 5);
  const turn = (rnd() - 0.5) * 0.9;
  const side = rnd() < 0.5 ? -1 : 1;
  const spots = Array.from({ length: 9 }, () => [(rnd() - 0.5) * 22, (rnd() - 0.5) * 10 - 1.6, 1.4 + rnd() * 2]);
  const h = new Float32Array(NX * NZ);
  const wet = new Float32Array(NX * NZ);
  const cos = Math.cos(turn), sin = Math.sin(turn);
  for (let j = 0; j < NZ; j++)
    for (let i = 0; i < NX; i++) {
      const X = (i / (NX - 1)) * 2 * HX - HX, Z = (j / (NZ - 1)) * 2 * HZ - HZ;
      const wx = X + fbm(X * 0.22 + 9, Z * 0.22, seed + 3, 3) * 3.4;
      const wz = Z + fbm(X * 0.22, Z * 0.22 + 7, seed + 5, 3) * 3.4;
      const x = wx * cos - wz * sin, z = wx * sin + wz * cos + 2.2;
      const oval = (cx: number, cz: number, rx: number, rz: number) => 1 - Math.hypot((x - cx) / rx, (z - cz) / rz);
      let f: number;
      if (kind === 0) f = oval(0, 0, 10.5, 5.6) * 1.1;
      else if (kind === 1) f = Math.max(...spots.map(([a, b, r]) => (1 - Math.hypot(x - a, z - b) / (r * 1.5)) * 0.72));
      else if (kind === 2) f = Math.max(oval(-6.4, 0.2, 5.6, 5.2), oval(6.6, -0.8, 5.4, 4.6)) * 1.05;
      else if (kind === 3) f = Math.max(oval(0, -0.6, 11, 5.8) * 1.1 - Math.max(0, oval(1.5 * side, 3.2, 5.2, 4.2)) * 2.1, oval(1.6 * side, 2.2, 1.4, 0.9) * 0.6);
      else f = 0.62 - Math.abs(Math.hypot(x / 1.75, z) - 3.9) * 0.42;
      const shore = f + fbm(X * 0.42, Z * 0.42, seed + 11) * 0.62;
      // the sea is never lost at the map's edges, nor in front, where the world's name lies
      const edge = smooth(HX, HX - 4, Math.abs(X)) * smooth(-HZ, -HZ + 2.6, Z) * smooth(4.7, 2.2, Z);
      const land = shore * edge - (1 - edge) * 0.7;
      const ridge = 1 - Math.abs(fbm(X * 0.19 + 31, Z * 0.26, seed + 23, 4)) * 4.1;
      const inland = smooth(0.06, 0.5, land);
      const k = j * NX + i;
      h[k] = land < 0 ? Math.max(-1, land * 1.5) : 0.02 + Math.min(1, land * 0.3 + Math.max(0, ridge) ** 1.5 * inland * 0.66);
      wet[k] = Math.min(1, Math.max(0, 0.5 + fbm(X * 0.2, Z * 0.2 + 50, seed + 41, 4) * 1.35));
    }
  return { seed, h, wet };
}

export const sample = (g: Float32Array, x: number, z: number) => {
  const fx = Math.min(NX - 1.001, Math.max(0, ((x + HX) / (2 * HX)) * (NX - 1)));
  const fz = Math.min(NZ - 1.001, Math.max(0, ((z + HZ) / (2 * HZ)) * (NZ - 1)));
  const i = Math.floor(fx), j = Math.floor(fz);
  const u = fx - i, v = fz - j, k = j * NX + i;
  return (g[k] * (1 - u) + g[k + 1] * u) * (1 - v) + (g[k + NX] * (1 - u) + g[k + NX + 1] * u) * v;
};

/** Something standing on the map: which drawing, where, how tall, and how high it flies. */
export interface Thing {
  key: string;
  pic: string;
  x: number;
  z: number;
  tall: number;
  flip: boolean;
  fly?: number;
  bob?: number;
  town?: 'port' | 'castle' | 'town';
}

const one = <T,>(list: T[], r: number) => list[Math.min(list.length - 1, Math.floor(r * list.length))];

/** The towns and wonders of a made world. */
export function landmarks(land: Land): Thing[] {
  const rnd = random(land.seed ^ 0x51ed);
  const out: Thing[] = [];
  const far = (x: number, z: number, d: number) => out.every((t) => Math.hypot(t.x - x, (t.z - z) * 1.3) > d);
  const find = (ok: (h: number, x: number, z: number) => number, d: number, tries = 420) => {
    let best: [number, number] | null = null, top = 0;
    for (let i = 0; i < tries; i++) {
      const x = (rnd() * 2 - 1) * (HX - 3), z = rnd() * 11 - 6.6;
      const v = ok(sample(land.h, x, z), x, z) * (0.75 + rnd() * 0.5);
      if (v > top && far(x, z, d)) {
        top = v;
        best = [x, z];
      }
    }
    return best;
  };
  const put = (pics: string[], p: [number, number] | null, tall: number, more: Partial<Thing> = {}) => {
    if (p) out.push({ key: 'mark' + out.length, pic: one(pics, rnd()), x: p[0], z: p[1], tall, flip: false, ...more });
  };
  // near the middle and near the reader: the capital
  const mild = (h: number) => (h > 0.06 && h < 0.4 ? 1 : 0);
  const coast = (h: number, x: number, z: number) => (h > 0.025 && h < 0.2 && sample(land.h, x, z + 0.75) < -0.02 ? 1 : 0);
  put(['capital-1'], find((h, x, z) => mild(h) * (1.5 - Math.abs(x) * 0.07 + z * 0.09), 0), 1.95, { town: 'town' });
  put(['port-1'], find((h, x, z) => coast(h, x, z) * (1.4 + z * 0.06), 2.3), 1.12, { town: 'port' });
  put(['castle-1', 'citadel-1', 'mountain-fort-1'], find((h) => (h > 0.24 && h < 0.7 ? 1 : 0), 2.2), 1.55, { town: 'castle' });
  put(['town-1', 'town-2'], find((h) => mild(h), 2.6), 1.3, { town: 'town' });
  put(['northern-village-1', 'mage-academy-1'], find((h, _x, z) => (mild(h) && z < -3 ? 1 : 0), 2.2), 1.2);
  put(['oasis-city-1', 'nomad-camp-1'], find((h, x, z) => (mild(h) && z > -1 && sample(land.wet, x, z) < 0.42 ? 1 : 0), 2.2), 1.15);
  put(['lighthouse-1'], find((h, x, z) => coast(h, x, z), 1.6), 1.05);
  put(['tree-city-1', 'monastery-1'], find((h, x, z) => (mild(h) && sample(land.wet, x, z) > 0.55 ? 1 : 0), 2), 1.2);
  put(['windmill-1'], find((h) => (h > 0.05 && h < 0.24 ? 1 : 0), 1.5), 0.95);
  put(['ruins-1', 'stones-1'], find((h) => mild(h), 1.9), 0.75);
  put(['volcano-1'], find((h) => (h > 0.42 ? h : 0), 2), 2.3);
  put(['dragon-1', 'griffin-1'], find((h, _x, z) => (h > 0.4 && z > -4.4 ? h : 0), 1.6), 1.25, { fly: 1.7, bob: 0.16 });
  put(['floating-island-1'], find((h, _x, z) => (h > 0.1 && z < 0 ? 1 : 0), 2.6), 1.5);
  // and those of the sea
  const deep = (h: number) => (h < -0.32 ? 1 : 0);
  put(['kraken-1'], find((h, x, z) => deep(h) * (z > 0 && Math.abs(x) > 5 ? 1 : 0.2), 3), 1.45, { bob: 0.07 });
  put(['whale-1'], find((h, x) => deep(h) * (Math.abs(x) > 4 ? 1 : 0.4), 3), 1.1, { bob: 0.06 });
  put(['serpent-1'], find((h) => deep(h), 3), 0.8, { bob: 0.06 });
  for (const s of ['ship-1', 'galley-1', 'longship-1', 'dhow-1', 'junk-1']) put([s], find((h, _x, z) => (h < -0.14 ? 1 + z * 0.03 : 0), 2.1), 1, { bob: 0.05, flip: rnd() < 0.5 });
  return out;
}

const STEP = 0.46;
export const CELLS = { x: Math.floor((HX * 2) / STEP), z: Math.floor((HZ * 2) / STEP) };

/** What stands in one cell of the map, by its height, its rain and how far north it lies. */
export function dress(land: Land, i: number, j: number, marks: Thing[]): Thing | null {
  const r = (n: number) => at(i, j, land.seed + n);
  const x = -HX + (i + 0.5 + (r(1) - 0.5) * 0.8) * STEP, z = -HZ + (j + 0.5 + (r(2) - 0.5) * 0.8) * STEP;
  const h = sample(land.h, x, z);
  if (h < 0.045) return null;
  for (const m of marks) if (!m.fly && Math.abs(m.x - x) < m.tall * 0.62 && z - m.z > -m.tall * 0.24 && z - m.z < m.tall * 0.62) return null;
  const wet = sample(land.wet, x, z);
  // north is far away, and cold
  const cold = smooth(-2.6, -5, z + (r(3) - 0.5) * 1.6), hot = smooth(0.6, 3.4, z + (r(4) - 0.5) * 1.6);
  const flip = r(5) < 0.5;
  const thing = (pic: string, tall: number): Thing => ({ key: `${i}.${j}`, pic, x, z, tall: tall * (0.88 + r(6) * 0.26), flip });
  if (h > 0.36) {
    if ((i + j * 2) % 3 !== 0) return null;
    const tall = 0.85 + Math.min(1, (h - 0.36) * 1.7) * 1.15;
    if (cold > 0.5 || h > 0.62) return thing(one(['peak-1', 'peak-2', 'peak-3', 'peak-5'], r(7)), tall);
    if (hot > 0.7 && wet < 0.4) return thing(one(['mesa-1', 'mesa-2'], r(7)), tall * 0.7);
    return thing(one(['mountain-1', 'mountain-2', 'mountain-4', 'mountain-6', 'mountain-8'], r(7)), tall);
  }
  if (h > 0.27 && r(8) < 0.42) return (i + j) % 2 ? thing(one(['hill-1', 'hill-2', 'hill-3'], r(7)), 0.52) : null;
  if (hot > 0.55 && wet < 0.42) return r(8) < 0.16 ? thing(one(['palm-1', 'palm-2', 'cactus-1', 'dune-1', 'dune-2'], r(7)), 0.5) : null;
  if (wet > (hot > 0.55 ? 0.52 : 0.5)) {
    if (r(8) > 0.86) return null;
    if (cold > 0.5) return thing(one(['conifer-snow-1', 'conifer-snow-2', 'conifer-2'], r(7)), 0.62);
    if (hot > 0.6) return thing(one(['jungle-1', 'palm-1', 'jungle-1'], r(7)), 0.64);
    return thing(one(z < -1.2 ? ['conifer-1', 'conifer-2', 'conifer-4'] : ['broadleaf-1', 'broadleaf-3', 'broadleaf-5', 'broadleaf-autumn-1', 'birch-1', 'conifer-1'], r(7)), 0.6);
  }
  if (r(8) < 0.022) return thing('farm-1', 0.5);
  if (r(8) < 0.05) return thing(hot > 0.5 ? 'acacia-1' : 'broadleaf-1', 0.52);
  return null;
}
export const cellAt = (x: number, z: number): [number, number] => [Math.floor((x + HX) / STEP), Math.floor((z + HZ) / STEP)];

const EN = [['Ash', 'Raven', 'Thorn', 'Fal', 'Eld', 'Winter', 'Oak', 'Salt', 'Wolf', 'Bryn', 'Hollow', 'Amber', 'Grey', 'Star', 'Mar', 'Old'], ['ford', 'brook', 'mere', 'wick', 'stow', 'dale', 'cross', 'gate', 'field', 'bridge']];
const EN_PORT = ['haven', 'mouth', 'harbour', 'port', 'sound'];
const EN_CASTLE = ['keep', 'hold', 'watch', 'crag', 'guard'];
const RU = {
  town: ['Каменный Брод', 'Вороний Яр', 'Старый Перевоз', 'Лисий Лог', 'Белозорье', 'Медвежий Угол', 'Тихая Заводь', 'Дубровец', 'Семь Мостов', 'Кривая Верста', 'Полынов', 'Златополье', 'Верхний Порог', 'Сорочьи Холмы'],
  port: ['Солёная Гавань', 'Чаячий Мыс', 'Якорный Берег', 'Янтарная Бухта', 'Последний Причал', 'Рыбачья Слобода'],
  castle: ['Орлиный Кряж', 'Железный Затвор', 'Чёрный Утёс', 'Стылая Башня', 'Волчий Клык', 'Королевский Дозор'],
};
export function nameOf(kind: 'port' | 'castle' | 'town', r: () => number, lang: string): string {
  if (lang === 'ru') return one(RU[kind], r());
  return one(EN[0], r()) + one(kind === 'port' ? EN_PORT : kind === 'castle' ? EN_CASTLE : EN[1], r());
}
export const WORLDS = {
  en: ['Emberreach', 'Hollowmere', 'Thornwald', 'Saltmark', 'The Long Winter', 'Ravenholt', 'Oldlight', 'Marrowdeep', 'Nine Harbours', 'Windfall'],
  ru: ['Янтарный Предел', 'Полые Воды', 'Терновый Край', 'Соляная Марка', 'Долгая Зима', 'Вороний Кров', 'Старый Свет', 'Девять Гаваней', 'Волчье Море', 'Тихоземье'],
};
