/*
 * The page's opening: a map that stands up. The land lies flat as a map does, and the drawings of
 * the editor rise from it as paper cut-outs. The world comes from its name; dragging over the sea
 * raises land, and woods, mountains and towns get up on it.
 */
import * as THREE from 'three';
import sheet from '../assets/atlas/cutouts.json';
import { CELLS, cellAt, dress, HX, HZ, landmarks, makeLand, nameOf, NX, NZ, random, sample, type Land, type Thing } from './world';

const MAX = 1100;
const LIFT = 0.95;
const PLACES = 8;

const GLSL_MAP = /* glsl */ `
  uniform sampler2D uLand;
  vec2 landUv(vec2 p) { return vec2(p.x / ${(2 * HX).toFixed(1)} + .5, p.y / ${(2 * HZ).toFixed(1)} + .5); }
  vec2 landAt(vec2 p) { return texture2D(uLand, clamp(landUv(p), .002, .998)).rg; }
`;

export interface Atlas {
  /** A world by its name. */
  name(world: string): void;
  dispose(): void;
}

/** Where a hand is in the canvas, in its pixels, and whether it raises land just now. */
export interface HandAt {
  x: number;
  y: number;
  busy: boolean;
}

interface Options {
  sheet: string;
  lang: string;
  world: string;
  calm: boolean;
  onRaise?: () => void;
  /** Open sea without a name on it: all land is raised by hand. */
  empty?: boolean;
  /** Others who raise land beside the reader (the page moves their hands): the colours of their brushes, two at most. */
  others?: [number, number, number][];
  /** Told every frame where the others' hands are. */
  onHands?: (hands: HandAt[]) => void;
}

export async function openAtlas(canvas: HTMLCanvasElement, opts: Options): Promise<Atlas> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setClearColor(0, 0);
  const small = Math.min(innerWidth, innerHeight) < 600;
  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(33, 1, 1, 120);

  // ---- the land
  const landOf = (name: string): Land => {
    const l = makeLand(name);
    if (opts.empty) for (let i = 0; i < l.h.length; i++) l.h[i] = l.h[i] * 0.08 - 0.5;
    return l;
  };
  let land: Land = landOf(opts.world);
  const shown = new Float32Array(NX * NZ).fill(-0.6);
  const from = new Float32Array(NX * NZ).fill(-0.6);
  const half = new Uint16Array(NX * NZ * 2);
  const tex = new THREE.DataTexture(half, NX, NZ, THREE.RGFormat, THREE.HalfFloatType);
  tex.magFilter = tex.minFilter = THREE.LinearFilter;
  const upload = () => {
    for (let i = 0, n = NX * NZ; i < n; i++) {
      half[2 * i] = THREE.DataUtils.toHalfFloat(shown[i]);
      half[2 * i + 1] = THREE.DataUtils.toHalfFloat(land.wet[i]);
    }
    tex.needsUpdate = true;
  };
  const uni = { uLand: { value: tex }, uTime: { value: 0 }, uCursor: { value: new THREE.Vector4(0, 0, 0, 0) }, uHand: { value: [new THREE.Vector4(0, 0, 1, 0), new THREE.Vector4(0, 0, 1, 0)] }, uTint: { value: [0, 1].map((i) => new THREE.Vector3(...(opts.others?.[i] ?? [1, 1, 1]))) }, uSheet: { value: null as THREE.Texture | null }, uFace: { value: 0 } };

  const geo = new THREE.PlaneGeometry(2, 2, NX, NZ);
  geo.rotateX(-Math.PI / 2);
  {
    // the grid's rim is stretched to the horizon: the sea has no end
    const p = geo.attributes.position as THREE.BufferAttribute;
    const out = (t: number, half: number, far: number) => {
      const a = Math.abs(t);
      return Math.sign(t) * (a < 0.96 ? (a / 0.96) * half : half + ((a - 0.96) / 0.04) ** 2 * far);
    };
    for (let i = 0; i < p.count; i++) p.setXYZ(i, out(p.getX(i), HX, 60), 0, out(p.getZ(i), HZ, 70));
  }
  const ground = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      uniforms: uni,
      transparent: true,
      vertexShader: /* glsl */ `
        ${GLSL_MAP}
        varying vec2 vP; varying float vFar;
        void main() {
          vec3 p = position; vP = p.xz;
          p.y = max(0., landAt(p.xz).r) * ${LIFT};
          vec4 mv = modelViewMatrix * vec4(p, 1.);
          vFar = -mv.z; gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        ${GLSL_MAP}
        uniform float uTime; uniform vec4 uCursor; uniform vec4 uHand[2]; uniform vec3 uTint[2];
        varying vec2 vP; varying float vFar;
        float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float grain(vec2 p) { vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
          return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
        float brush(vec4 c) {
          float d = distance(vP, c.xy), a = atan(vP.y - c.y, vP.x - c.x);
          float ring = 1. - smoothstep(0., fwidth(d) * 1.4, abs(d - c.z) - .018);
          return ring * step(.38, fract(a * 3.8197 + uTime * .35)) * c.w;
        }
        void main() {
          vec2 e = vec2(.06, 0.);
          vec2 m = landAt(vP); float h = m.r;
          // the shore is uneven closer than the grid can hold
          h += (grain(vP * 5.) - .5) * .035 * smoothstep(.25, .0, abs(h));
          float dx = landAt(vP + e.xy).r - landAt(vP - e.xy).r, dz = landAt(vP + e.yx).r - landAt(vP - e.yx).r;
          float light = clamp(1. + (dx + dz) * 1.5, .55, 1.4);
          float g = grain(vP * 9.) * .5 + grain(vP * 23.) * .5;
          // the sea: shallow by the shore, and lines round it as on old maps
          vec3 sea = mix(vec3(.353,.640,.776), vec3(.122,.357,.525), smoothstep(-.02, -.24, h));
          sea = mix(sea, vec3(.071,.196,.310), smoothstep(-.2, -.75, h));
          float w = max(fwidth(h), .0015);
          for (int i = 1; i < 4; i++) { float d = float(i) * .062; sea += vec3(.9,.95,.95) * .2 / float(i) * (1. - smoothstep(w * .5, w * 1.6, abs(h + d + sin(uTime * .5 + float(i)) * .006))); }
          vec2 gr = abs(fract(vP / 4. + .5) - .5) * 4.; float gl = min(gr.x / fwidth(vP.x), gr.y / fwidth(vP.y));
          sea += .055 * (1. - smoothstep(.4, 1.3, gl));
          // the land: by its height, its rain, and north to south
          float z = vP.y + (g - .5) * 1.2;
          float cold = smoothstep(-2.8, -5.2, z), hot = smoothstep(.4, 3.4, z);
          vec3 grass = mix(vec3(.545,.655,.345), vec3(.318,.471,.239), smoothstep(.38, .62, m.g + (g - .5) * .2));
          vec3 dry = mix(vec3(.890,.745,.455), vec3(.560,.620,.300), smoothstep(.36, .56, m.g + (g - .5) * .2));
          vec3 col = mix(grass, dry, hot);
          col = mix(col, vec3(.900,.915,.905), cold * .92);
          col = mix(col, vec3(.905,.800,.560), smoothstep(.055, .02, h) * (1. - cold));
          col = mix(col, vec3(.700,.610,.460), smoothstep(.26, .46, h) * (1. - cold) * .85);
          col = mix(col, vec3(.930,.915,.870), smoothstep(.62, .8, h));
          col *= light * (.94 + g * .12);
          col = mix(sea, col, smoothstep(-w, w, h));
          // the shore is inked
          col = mix(col, vec3(.165,.106,.051), .85 * (1. - smoothstep(w * 1., w * 2.4, abs(h))));
          // the brush in hand, and those of the others
          col = mix(col, vec3(.902,.663,.310), brush(uCursor));
          for (int i = 0; i < 2; i++) col = mix(col, uTint[i], brush(uHand[i]));
          // far away the map is lost in the night
          float far = smoothstep(24., 47., vFar);
          col = mix(col, vec3(.20,.16,.13), far * .55);
          gl_FragColor = vec4(col, 1. - smoothstep(30., 52., vFar));
          #include <colorspace_fragment>
        }`,
    }),
  );
  ground.frustumCulled = false;
  // (the colours are written as they are to be seen)
  (ground.material as THREE.ShaderMaterial).fragmentShader = (ground.material as THREE.ShaderMaterial).fragmentShader.replace('#include <colorspace_fragment>', '');
  scene.add(ground);

  // ---- the cut-outs
  const picture = await new THREE.TextureLoader().loadAsync(opts.sheet);
  picture.anisotropy = 4;
  picture.generateMipmaps = true;
  picture.minFilter = THREE.LinearMipmapLinearFilter;
  uni.uSheet.value = picture;

  const quad = new THREE.InstancedBufferGeometry();
  quad.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-0.5, 0, 0, 0.5, 0, 0, 0.5, 1, 0, -0.5, 1, 0]), 3));
  quad.setIndex([0, 1, 2, 0, 2, 3]);
  const buf = (n: number) => new THREE.InstancedBufferAttribute(new Float32Array(MAX * n), n).setUsage(THREE.DynamicDrawUsage);
  const aPos = buf(4); // x, z, how high it flies, how it bobs
  const aSize = buf(4); // width (negative: turned about), height, when it got up, when it lay down
  const aPic = buf(4);
  aSize.array.fill(0);
  quad.setAttribute('aPos', aPos);
  quad.setAttribute('aSize', aSize);
  quad.setAttribute('aPic', aPic);
  quad.instanceCount = MAX;

  const STAND = /* glsl */ `
    ${GLSL_MAP}
    uniform float uTime; uniform float uFace;
    attribute vec4 aPos, aSize, aPic; varying vec2 vUv; varying float vFar;
    // 0 lies on the map, 1 stands; it swings over and comes back
    float risen() {
      float t = clamp((uTime - aSize.z) / .85, 0., 1.);
      float up = t <= 0. ? 0. : 1. - exp(-6.5 * t) * cos(t * 11.);
      if (aSize.w > 0.) up *= 1. - clamp((uTime - aSize.w) / .26, 0., 1.);
      return up;
    }`;
  const cut = new THREE.Mesh(
    quad,
    new THREE.ShaderMaterial({
      uniforms: uni,
      side: THREE.DoubleSide,
      alphaToCoverage: true,
      vertexShader: /* glsl */ `
        ${STAND}
        void main() {
          float up = risen();
          float base = max(0., landAt(aPos.xy).r) * ${LIFT} + aPos.z * min(1., up);
          float turn = (1. - up) * 1.5;
          float bob = aPos.w > 0. ? sin(uTime * 1.1 + aPos.x * 3.) : 0.;
          float w = position.x * abs(aSize.x), t = position.y * aSize.y;
          float lean = bob * aPos.w * .55; float wx = w * cos(lean) - t * sin(lean), ty = w * sin(lean) + t * cos(lean);
          vec3 p = vec3(aPos.x + wx, base + bob * aPos.w + ty * cos(turn) + .01, aPos.y - ty * sin(turn));
          p.x += wx * (cos(uFace) - 1.); p.z += wx * sin(uFace);
          vUv = vec2(aPic.x + (aSize.x < 0. ? .5 - position.x : position.x + .5) * aPic.z, aPic.y + position.y * aPic.w);
          vec4 mv = modelViewMatrix * vec4(p, 1.);
          vFar = -mv.z;
          gl_Position = up <= .001 ? vec4(2., 2., 2., 1.) : projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D uSheet; varying vec2 vUv; varying float vFar;
        void main() {
          vec4 c = texture2D(uSheet, vUv);
          float a = clamp((c.a - .5) / max(fwidth(c.a), .0001) + .5, 0., 1.);
          if (a < .02) discard;
          float far = smoothstep(24., 47., vFar);
          gl_FragColor = vec4(mix(c.rgb, vec3(.20,.16,.13), far * .55), a);
        }`,
    }),
  );
  cut.frustumCulled = false;
  const shade = new THREE.Mesh(
    quad,
    new THREE.ShaderMaterial({
      uniforms: uni,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -8,
      side: THREE.DoubleSide,
      vertexShader: /* glsl */ `
        ${STAND}
        void main() {
          float up = clamp(risen(), 0., 1.1);
          float w = position.x * abs(aSize.x), t = position.y * aSize.y * up;
          // the light is from the upper left, as in the drawings
          vec2 q = aPos.xy + vec2(w + t * .62 + aPos.z * .62, t * .2 + aPos.z * .2);
          vec3 p = vec3(q.x, max(0., landAt(q).r) * ${LIFT} + .015, q.y);
          vUv = vec2(aPic.x + (aSize.x < 0. ? .5 - position.x : position.x + .5) * aPic.z, aPic.y + position.y * aPic.w);
          vec4 mv = modelViewMatrix * vec4(p, 1.);
          vFar = -mv.z;
          gl_Position = up <= .001 ? vec4(2., 2., 2., 1.) : projectionMatrix * mv;
        }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D uSheet; varying vec2 vUv; varying float vFar;
        void main() { gl_FragColor = vec4(.05, .06, .09, texture2D(uSheet, vUv, 1.5).a * .34 * (1. - smoothstep(26., 44., vFar))); }`,
    }),
  );
  shade.frustumCulled = false;
  shade.renderOrder = 1;
  cut.renderOrder = 2;
  scene.add(shade, cut);

  let time = 0;
  const pics = sheet.at as unknown as Record<string, [number, number, number, number]>;
  const slots = new Map<string, { slot: number; thing: Thing }>();
  const free: number[] = Array.from({ length: MAX }, (_, i) => MAX - 1 - i);
  const dying: { slot: number; at: number }[] = [];
  const touch = () => {
    aPos.needsUpdate = aSize.needsUpdate = aPic.needsUpdate = true;
  };
  const stand = (t: Thing, wait: number) => {
    const slot = free.pop();
    if (slot === undefined) return;
    const [x, y, w, h] = pics[t.pic];
    aPos.setXYZW(slot, t.x, t.z, t.fly ?? 0, t.bob ?? 0);
    aSize.setXYZW(slot, ((t.tall * w) / h) * (t.flip ? -1 : 1), t.tall, opts.calm ? -9 : time + wait, 0);
    aPic.setXYZW(slot, x / sheet.w, 1 - (y + h) / sheet.h, w / sheet.w, h / sheet.h);
    slots.set(t.key, { slot, thing: t });
  };
  const lay = (key: string) => {
    const s = slots.get(key);
    if (!s) return;
    slots.delete(key);
    aSize.setW(s.slot, Math.max(0.001, time));
    dying.push({ slot: s.slot, at: time + 0.4 });
  };

  // ---- names on slips of paper, and the world's own on the sea
  const LW = 512, LH = 88;
  const slips = document.createElement('canvas');
  slips.width = LW;
  slips.height = LH * PLACES;
  const slipTex = new THREE.CanvasTexture(slips);
  slipTex.anisotropy = 4;
  const slipMat = new THREE.MeshBasicMaterial({ map: slipTex, alphaTest: 0.4, transparent: true, depthTest: false, toneMapped: false });
  const labels = Array.from({ length: PLACES }, (_, i) => {
    const g = new THREE.PlaneGeometry(1, 1);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let k = 0; k < 4; k++) uv.setY(k, 1 - (i + 1 - uv.getY(k)) / PLACES);
    const m = new THREE.Mesh(g, slipMat);
    m.visible = false;
    m.renderOrder = 3;
    scene.add(m);
    return { mesh: m, x: 0, z: 0, up: 0, w: 1 };
  });
  let nextLabel = 0;
  const label = (text: string, x: number, z: number, wait: number) => {
    const i = nextLabel++ % PLACES;
    const c = slips.getContext('2d')!;
    c.clearRect(0, i * LH, LW, LH);
    c.font = `800 50px 'Alegreya Variable', Georgia, serif`;
    const w = Math.min(LW - 8, c.measureText(text).width + 52);
    const x0 = (LW - w) / 2, y0 = i * LH + 8, hh = LH - 16;
    c.fillStyle = '#f6ecd4';
    c.beginPath();
    c.moveTo(x0, y0);
    c.lineTo(x0 + w, y0);
    c.lineTo(x0 + w - 13, y0 + hh / 2);
    c.lineTo(x0 + w, y0 + hh);
    c.lineTo(x0, y0 + hh);
    c.lineTo(x0 + 13, y0 + hh / 2);
    c.fill();
    c.fillStyle = '#2a1b0d';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text, LW / 2, y0 + hh / 2 + 2, LW - 44);
    slipTex.needsUpdate = true;
    const l = labels[i];
    l.x = x;
    l.z = z;
    l.up = opts.calm ? -9 : time + wait;
    l.mesh.visible = true;
  };

  const title = document.createElement('canvas');
  title.width = 2048;
  title.height = 256;
  const titleTex = new THREE.CanvasTexture(title);
  titleTex.anisotropy = 8;
  const titleMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: titleTex, transparent: true, depthWrite: false, toneMapped: false }));
  titleMesh.rotation.x = -Math.PI / 2;
  titleMesh.renderOrder = 1;
  scene.add(titleMesh);
  const writeTitle = (name: string) => {
    const c = title.getContext('2d')!;
    c.clearRect(0, 0, title.width, title.height);
    const text = opts.empty ? '' : name.trim().toUpperCase();
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = 'rgba(244, 234, 210, .92)';
    let size = 190;
    c.letterSpacing = '34px';
    do c.font = `900 ${size}px 'Alegreya Variable', Georgia, serif`;
    while (c.measureText(text).width > title.width - 60 && (size -= 6) > 40);
    c.fillText(text, title.width / 2 + 17, title.height / 2 + 10);
    titleTex.needsUpdate = true;
  };

  // ---- a world by its name
  let marks: Thing[] = [];
  let morph = 1;
  const dressAll = (wait: number) => {
    for (const m of marks) stand(m, wait + 0.5 + Math.abs(m.x) * 0.035);
    for (let j = 0; j < CELLS.z; j++)
      for (let i = 0; i < CELLS.x; i++) {
        const t = dress(land, i, j, marks);
        if (t) stand(t, wait + Math.hypot(t.x, t.z) * 0.055 + ((i * 7 + j * 13) % 10) * 0.02);
      }
    touch();
  };
  const make = (name: string) => {
    for (const k of [...slots.keys()]) lay(k);
    for (const l of labels) l.mesh.visible = false;
    from.set(shown);
    land = landOf(name);
    marks = landmarks(land);
    morph = opts.calm ? 1 : 0;
    if (opts.calm) {
      shown.set(land.h);
      upload();
    }
    dressAll(opts.calm ? 0 : 0.35);
    const r = random(land.seed + 7);
    nextLabel = 0;
    for (const m of marks) if (m.town) label(nameOf(m.town, r, opts.lang), m.x, m.z + 0.1, 1.3 + Math.abs(m.x) * 0.04);
    writeTitle(name);
  };

  // ---- the brush
  const R = 1.25;
  const ray = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hit = new THREE.Vector3();
  const ptr = new THREE.Vector2();
  const look = new THREE.Vector2();
  let down = false, over = false, raised = 0, lastDress = 0, founded = 0, grown = false;
  const aim = (e: PointerEvent) => {
    const b = canvas.getBoundingClientRect();
    ptr.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    look.copy(ptr);
    ray.setFromCamera(ptr, cam);
    over = !!ray.ray.intersectPlane(plane, hit) && Math.abs(hit.x) < HX - 1 && hit.z > -HZ + 1 && hit.z < HZ - 1.2;
  };
  const raise = (dt: number, hit: { x: number; z: number }) => {
    const [ci, cj] = [((hit.x + HX) / (2 * HX)) * (NX - 1), ((hit.z + HZ) / (2 * HZ)) * (NZ - 1)];
    const ri = (R / (2 * HX)) * NX * 1.5, rj = (R / (2 * HZ)) * NZ * 1.5;
    for (let j = Math.max(1, Math.floor(cj - rj)); j <= Math.min(NZ - 2, cj + rj); j++)
      for (let i = Math.max(1, Math.floor(ci - ri)); i <= Math.min(NX - 2, ci + ri); i++) {
        const k = j * NX + i;
        const d = Math.hypot(((i - ci) / NX) * 2 * HX, ((j - cj) / NZ) * 2 * HZ) / R;
        // uneven, so that what rises has a shore and not a rim
        const rough = 0.72 + 0.55 * Math.sin(i * 0.31 + land.seed) * Math.sin(j * 0.37 + i * 0.13);
        const push = Math.exp(-d * d * 2.4) * rough;
        if (push < 0.02) continue;
        const now = shown[k];
        // the sea floor comes up quickly, a mountain slowly
        shown[k] = land.h[k] = Math.min(0.95, now + dt * push * (now < 0 ? 2.1 : 0.62));
      }
    grown = true;
  };
  const dressNear = (hit: { x: number; z: number }) => {
    const [ci, cj] = cellAt(hit.x, hit.z);
    for (const m of marks) if (m.bob && !m.fly && Math.hypot(m.x - hit.x, m.z - hit.z) < R * 1.5 && sample(shown, m.x, m.z) > -0.05) lay(m.key);
    for (let j = cj - 5; j <= cj + 5; j++)
      for (let i = ci - 5; i <= ci + 5; i++) {
        if (i < 0 || j < 0 || i >= CELLS.x || j >= CELLS.z) continue;
        const key = `${i}.${j}`;
        const want = dress(land, i, j, marks), have = slots.get(key)?.thing;
        if (want?.pic === have?.pic) continue;
        if (have) lay(key);
        if (want) stand(want, Math.random() * 0.12);
      }
    touch();
  };
  /** New land gets a town of its own, with a name. */
  const found = (hit: { x: number; z: number }) => {
    const h = sample(shown, hit.x, hit.z);
    if (h < 0.06 || h > 0.4 || founded > (hands.length ? 6 : 5) || marks.some((m) => m.town && Math.hypot(m.x - hit.x, m.z - hit.z) < 3)) return;
    founded++;
    const kind = founded % 3 === 1 ? 'port' : founded % 3 === 2 ? 'town' : 'castle';
    const m: Thing = { key: 'found' + founded, pic: kind === 'port' ? 'village-1' : kind === 'town' ? 'town-1' : 'castle-1', x: hit.x, z: hit.z + 0.2, tall: kind === 'port' ? 0.95 : 1.3, flip: false, town: kind };
    marks.push(m);
    dressNear(hit);
    stand(m, 0.15);
    label(nameOf(kind, Math.random, opts.lang), m.x, m.z + 0.1, 0.5);
    touch();
  };
  const onDown = (e: PointerEvent) => {
    if (e.button) return;
    aim(e);
    if (!over) return;
    down = true;
    raised = 0;
    if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId);
    else {
      // a tap raises an island at once: a finger held still would be scrolling
      raised = 0.42;
      raise(0.42, hit);
      dressNear(hit);
    }
    opts.onRaise?.();
  };
  const onUp = () => {
    if (down && raised > 0.3) {
      dressNear(hit);
      found(hit);
      mine = { x: hit.x, z: hit.z, at: time };
    }
    down = false;
  };

  // ---- the others: each goes somewhere, raises an island there, founds a town and looks about
  let mine: { x: number; z: number; at: number } | null = null;
  const hands = (opts.others ?? []).map((_, i) => ({ x: i ? 7 : -7, z: -1 + i * 2, to: { x: i ? 5 : -5, z: i ? 1.2 : -1.4 }, does: 'go' as 'go' | 'draw' | 'rest', till: 0, dressed: 0, made: 0, turn: i * 2 }));
  let frames = 0;
  const spot = new THREE.Vector3();
  const work = (dt: number) => {
    // (a phone shows only the middle of the sea: they keep to what is seen)
    const wide = Math.min(11, 0.84 / Math.abs(spot.set(1, 0, 3.4).project(cam).x));
    hands.forEach((o, i) => {
      if (o.does === 'go') {
        o.to.x = Math.min(wide, Math.max(-wide, o.to.x));
        const k = 1 - Math.exp(-dt * 2.6);
        o.x += (o.to.x - o.x) * k;
        o.z += (o.to.z - o.z) * k;
        if (Math.hypot(o.to.x - o.x, o.to.z - o.z) < 0.25) {
          // (they leave the reader some sea)
          o.does = o.made < 5 ? 'draw' : 'rest';
          o.till = time + 1.1 + Math.random() * 1.1;
          o.turn = Math.random() * 6.3;
        }
      } else if (o.does === 'draw') {
        o.turn += dt * (1.1 - i * 2.4);
        o.x += Math.cos(o.turn) * dt * 1.5;
        o.z += Math.sin(o.turn) * dt * 0.9;
        raise(dt * 0.95, o);
        if (time - o.dressed > 0.18) {
          o.dressed = time;
          dressNear(o);
        }
        if (time > o.till) {
          dressNear(o);
          found(o);
          o.made++;
          o.does = 'rest';
          o.till = time + 0.7 + Math.random() * 1.6;
        }
      } else if (time > o.till) {
        // beside what the reader has just raised, or somewhere on one's own side
        const a = Math.random() * 6.3, near = mine && time - mine.at < 9 ? mine : null;
        const x = near ? near.x + Math.cos(a) * 2.7 : (i ? 1 : -1) * wide * (0.12 + Math.random() * 0.75), z = near ? near.z + Math.sin(a) * 1.7 : Math.random() * 7 - 4.4;
        o.to = { x: Math.min(wide, Math.max(-wide, x)), z: Math.min(3.6, Math.max(-5, z)) };
        o.does = 'go';
      }
      uni.uHand.value[i].set(o.x, o.z, R * (o.does === 'draw' ? 0.86 : 1), 1);
    });
    opts.onHands?.(
      hands.map((o) => {
        spot.set(o.x, Math.max(0, sample(shown, o.x, o.z)) * LIFT, o.z).project(cam);
        return { x: ((spot.x + 1) / 2) * canvas.clientWidth, y: ((1 - spot.y) / 2) * canvas.clientHeight, busy: o.does === 'draw' };
      }),
    );
  };
  const onLeave = () => {
    over = false;
    look.set(0, 0);
  };
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', aim);
  canvas.addEventListener('pointerleave', onLeave);
  addEventListener('pointerup', onUp);
  addEventListener('pointercancel', onUp);

  // ---- the view
  const size = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.75 : 2));
    renderer.setSize(w, h, false);
    cam.aspect = w / h;
    cam.updateProjectionMatrix();
    const tall = Math.max(0, 1.35 - cam.aspect);
    if (tall <= 0.3) {
      titleMesh.scale.set(13, 1.62, 1);
      titleMesh.position.set(0, 0.02, 5.05);
      return;
    }
    // on a tall screen the name goes from edge to edge, and stays above the dock and the hint (which a low screen has no room for)
    const rest = cam.clone();
    rest.position.set(0, 8.6 + tall * 7, 19.5 + tall * 8);
    rest.lookAt(0, 0, -10.2 + tall * 2.6);
    rest.updateMatrixWorld();
    const p = new THREE.Vector3();
    let z = 5.2;
    while (z > 3 && ((1 - p.set(0, 0.02, z).project(rest).y) / 2) * h > h - (h < 720 ? 105 : 128)) z -= 0.05;
    const wide = Math.min(6.9, (2 * 0.95) / p.set(1, 0.02, z).project(rest).x);
    titleMesh.scale.set(wide, (wide * 0.95) / 6.9, 1);
    titleMesh.position.set(0, 0.02, z);
  };
  const eye = new THREE.Vector2();
  const place = (dt: number) => {
    const k = 1 - Math.exp(-dt * 3);
    const still = opts.calm ? 0 : 1;
    eye.x += (look.x * 1.7 * still + Math.sin(time * 0.13) * 0.5 * still - eye.x) * k;
    eye.y += (look.y * 0.7 * still - eye.y) * k;
    const tall = Math.max(0, 1.35 - cam.aspect);
    cam.position.set(eye.x, 8.6 + eye.y + tall * 7, 19.5 + tall * 8);
    cam.lookAt(eye.x * 0.35, 0, -10.2 + tall * 2.6);
    uni.uFace.value = -eye.x * 0.02;
  };
  const watch = new ResizeObserver(size);
  watch.observe(canvas);
  size();
  place(9);
  await document.fonts?.load(`900 100px 'Alegreya Variable'`, opts.world).catch(() => {});
  upload();
  make(opts.world);

  let last = performance.now(), seen = true, live = true;
  const see = new IntersectionObserver(([e]) => (seen = e.isIntersecting));
  see.observe(canvas);
  const frame = (now: number) => {
    if (!live) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!seen || document.hidden) return;
    time += dt;
    uni.uTime.value = time;
    if (morph < 1) {
      morph = Math.min(1, morph + dt / 0.9);
      const t = morph * morph * (3 - 2 * morph);
      for (let i = 0; i < shown.length; i++) shown[i] = from[i] + (land.h[i] - from[i]) * t;
      upload();
    } else if (down && over) {
      raised += dt;
      raise(dt, hit);
      if (time - lastDress > 0.14) {
        lastDress = time;
        dressNear(hit);
      }
    }
    if (hands.length && morph >= 1 && !opts.calm) work(dt);
    // nothing moves by itself: what the others would have raised in a while is there at once (when the camera has been set)
    if (hands.length && opts.calm && ++frames === 2)
      for (let i = 0; i < 160; i++) {
        time += 0.1;
        work(0.1);
      }
    if (grown) {
      grown = false;
      upload();
    }
    while (dying.length && dying[0].at < time) {
      const { slot } = dying.shift()!;
      aSize.setXYZW(slot, 0, 0, 1e9, 0);
      free.push(slot);
    }
    const c = uni.uCursor.value;
    c.set(hit.x, hit.z, R * (down ? 0.86 : 1), c.w + ((over ? 1 : 0) - c.w) * Math.min(1, dt * 10));
    for (const l of labels) {
      if (!l.mesh.visible) continue;
      const t = Math.min(1, Math.max(0, (time - l.up) / 0.6));
      const up = 1 - Math.exp(-6 * t) * Math.cos(t * 9);
      l.mesh.scale.set(1.75 * Math.max(0.001, up), 0.3 * Math.max(0.001, up), 1);
      l.mesh.position.set(l.x, Math.max(0, sample(shown, l.x, l.z)) * LIFT + 0.06, l.z + 0.16);
    }
    place(dt);
    renderer.render(scene, cam);
  };
  requestAnimationFrame(frame);

  return {
    name: (world) => make(world),
    dispose() {
      live = false;
      watch.disconnect();
      see.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', aim);
      canvas.removeEventListener('pointerleave', onLeave);
      removeEventListener('pointerup', onUp);
      removeEventListener('pointercancel', onUp);
      renderer.dispose();
    },
  };
}
