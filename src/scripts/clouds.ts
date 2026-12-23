/*
 * Clouds over a map, seen from above. They close the whole view or lie along its foot, part as the
 * page is read, and a hand moved over them blows them aside; what is blown away closes up again.
 * What is drawn is the clouds and their shadow alone: the map lies under the canvas.
 */
export interface Clouds {
  /** 0: the sky is closed, 1: it is clear. */
  part(p: number): void;
  /** Blows a hole at a point of the canvas, in its own pixels. */
  blow(x: number, y: number, r: number): void;
}

interface Options {
  calm: boolean;
  /** Banks of clouds along the foot, seen from their side, with clear sky above. */
  foot?: boolean;
  /** Where there are words: the clouds stay whole under them. */
  words?: () => DOMRect[];
}

const VERTEX = 'attribute vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }';

/** A tile of heaps (in r and g) and of an uneven sky (in b and a), baked once: the clouds are laid of it at several sizes. */
const TILE = 1024;
const BAKE = /* glsl */ `
  precision highp float;
  vec2 hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
  // round heads with creases between them
  float heads(vec2 uv, float n) {
    vec2 p = uv * n, i = floor(p), f = p - i; float d = 1.;
    for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 g = vec2(x, y), r = g + .1 + .8 * hash(mod(i + g, n) + n) - f; d = min(d, dot(r, r)); }
    return 1. - d;
  }
  float even(vec2 uv, float n) {
    vec2 p = uv * n, i = floor(p), f = p - i; f = f * f * f * (f * (f * 6. - 15.) + 10.);
    return mix(mix(hash(mod(i, n) + n).x, hash(mod(i + vec2(1, 0), n) + n).x, f.x), mix(hash(mod(i + vec2(0, 1), n) + n).x, hash(mod(i + vec2(1, 1), n) + n).x, f.x), f.y);
  }
  vec2 two(float v) { v = clamp(v, 0., .999); float hi = floor(v * 255.) / 255.; return vec2(hi, (v - hi) * 255.); }
  void main() {
    vec2 uv = gl_FragCoord.xy / ${TILE}.;
    vec2 q = uv + (vec2(even(uv, 5.), even(uv + .37, 5.)) - .5) * .09;
    float h = heads(q, 4.) * .46 + heads(q, 9.) * .29 + heads(q, 19.) * .15 + heads(q, 41.) * .07 + heads(q, 83.) * .03;
    float e = even(uv, 3.) * .55 + even(uv, 7.) * .28 + even(uv, 15.) * .17;
    gl_FragColor = vec4(two((h - .5) * 2.05), two((e - .2) * 1.65));
  }`;

const FRAGMENT = /* glsl */ `
  precision highp float;
  uniform vec2 uSize; uniform float uTime, uPart, uFoot; uniform sampler2D uHand, uTile;
  float one(vec2 v) { return v.x + v.y / 255.; }
  // (each layer of the tile is laid at its own turn, for its grain never to line up)
  const mat2 A = mat2(.829, .559, -.559, .829), B = mat2(.921, -.389, .389, .921), C = mat2(.454, .891, -.891, .454);
  float heaps(vec2 p) {
    float sky = one(texture2D(uTile, C * p * .11 + .3).ba);
    p += (sky - .5) * .12;
    float big = one(texture2D(uTile, A * p * .21).rg), small = one(texture2D(uTile, B * p * .71 + vec2(uTime * .004, -uTime * .006)).rg);
    return big * .5 + sky * .34 + small * .13 + .03;
  }
  const vec2 SUN = vec2(-.66, .75);
  // colour and how much of it covers: a layer of clouds with bars at which they end
  vec4 layer(vec2 p, float bar, float soft) {
    float h = heaps(p), d = smoothstep(bar, bar + soft, h);
    if (d <= 0.) return vec4(0.);
    vec2 e = vec2(.016, 0.);
    vec2 slope = vec2(heaps(p + e) - h, heaps(p + e.yx) - h) / e.x;
    float face = dot(normalize(vec3(-slope * .5, 1.)), normalize(vec3(SUN, .85)));
    // what stands between here and the sun
    float hid = 0.;
    for (int i = 1; i <= 4; i++) { float s = float(i) * .055; hid = max(hid, heaps(p + SUN * s) - h - s * .34); }
    float lit = clamp(face * .92 + (h - .5) * .8 - hid * 2.4, 0., 1.);
    vec3 col = mix(vec3(.585, .60, .645), vec3(.905, .83, .735), smoothstep(.08, .52, lit));
    col = mix(col, vec3(1., .968, .90), smoothstep(.45, .92, lit));
    // the thin edge lets the low sun through
    col = mix(col, vec3(1., .86, .64), (1. - smoothstep(0., .9, d)) * .5);
    return vec4(col, d);
  }
  vec2 hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
  // clouds seen from their side, bank before bank: each of balls that touch
  vec4 banks(vec2 uv, float blown) {
    vec2 at = vec2(uv.x * uSize.x / uSize.y, uv.y);
    vec4 all = vec4(0.);
    for (int r = 0; r < 5; r++) {
      float f = float(r) / 4., w = mix(.15, .33, f), base = mix(.33, -.06, f) - blown * .3;
      vec2 q = at + vec2(uTime * mix(.004, .017, f) + f * 7.3, 0.);
      vec2 rough = vec2(heaps(q * 2.6 + f * 9.), heaps(q * 2.6 + 4.7 + f * 9.)) - .5;
      q += rough * w * .34;
      float top = -1.; vec3 n = vec3(0., 0., 1.); float k = floor(q.x / w);
      for (int i = -1; i <= 1; i++) for (int j = 0; j < 2; j++) {
        vec2 h = hash(vec2(k + float(i) + 31., f * 40. + float(j) * 7.));
        float size = w * (j == 0 ? .5 + .36 * h.y : .28 + .24 * h.y);
        vec2 to = (q - vec2((k + float(i) + .5 + (h.x - .5) * .7) * w, base + w * (j == 0 ? .1 : .52 * h.x + .1))) / size;
        float up = 1. - dot(to, to);
        if (up > 0. && sqrt(up) * size > top) { top = sqrt(up) * size; n = vec3(to, sqrt(up)); }
      }
      float d = max(smoothstep(0., .09, top / w), smoothstep(base + w * .1, base, q.y));
      float lit = clamp(dot(normalize(n + vec3(rough * .9, 0.)), normalize(vec3(-.62, .68, .5))) * .62 + .4, 0., 1.);
      // the foot of a bank lies in the haze before the next one
      lit *= mix(.55, 1., smoothstep(base - w * .55, base + w * .62, q.y));
      vec3 col = mix(mix(vec3(.72, .50, .39), vec3(.70, .66, .68), f), mix(vec3(1., .83, .58), vec3(1., .965, .89), f), smoothstep(.12, .86, lit));
      all = mix(all, vec4(col, 1.), d);
    }
    return all;
  }
  void main() {
    vec2 uv = gl_FragCoord.xy / uSize;
    if (uFoot > .5) { gl_FragColor = banks(uv, texture2D(uHand, vec2(uv.x, 1. - uv.y)).r); return; }
    vec2 at = (uv - .5) * vec2(uSize.x / uSize.y, 1.) * 2.7;
    vec4 hand = texture2D(uHand, vec2(uv.x, 1. - uv.y));
    float words = hand.g, blown = hand.r * (1. - words);
    // coming down, the reader passes between them: the upper ones go by faster
    vec2 wind = vec2(uTime * .03, uTime * .007);
    vec2 up = at / (1. + uPart * 2.2) + wind * 1.25, low = at * 1.55 / (1. + uPart * .9) + wind + 5.3;
    float barUp = mix(.3, .92, uPart) - words * .2 + blown * .72, barLow = mix(.12, .96, uPart) + blown * .8;
    float dark = smoothstep(barLow, barLow + .26, heaps(low - SUN * .24)) * .46;
    vec4 b = layer(low, barLow, .11), a = layer(up, barUp, .15);
    b.rgb = mix(b.rgb, vec3(.70, .68, .69), .34);
    vec3 col = vec3(.03, .07, .13);
    float cover = dark;
    col = mix(col, b.rgb, b.a / max(1e-4, b.a + cover * (1. - b.a)));
    cover = b.a + cover * (1. - b.a);
    col = mix(col, a.rgb, a.a / max(1e-4, a.a + cover * (1. - a.a)));
    cover = a.a + cover * (1. - a.a);
    // haze of the clouds' own colour behind the words
    col = mix(col, vec3(.985, .93, .84), words * .62);
    gl_FragColor = vec4(col * cover, cover);
  }`;

export function openClouds(canvas: HTMLCanvasElement, opts: Options): Clouds {
  const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false, powerPreference: 'high-performance' });
  if (!gl) throw new Error('no WebGL');
  const make = (fragment: string, names: string[]) => {
    const program = gl.createProgram()!;
    for (const [kind, text] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const s = gl.createShader(kind)!;
      gl.shaderSource(s, text);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'the clouds could not be made');
      gl.attachShader(program, s);
    }
    gl.bindAttribLocation(program, 0, 'p');
    gl.linkProgram(program);
    return { program, uni: Object.fromEntries(names.map((n) => [n, gl.getUniformLocation(program, n)])) };
  };
  const texture = (wrap: number) => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, wrap], [gl.TEXTURE_WRAP_T, wrap]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const tile = texture(gl.REPEAT);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, TILE, TILE, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
  const target = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tile, 0);
  gl.viewport(0, 0, TILE, TILE);
  gl.useProgram(make(BAKE, []).program);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const { program, uni } = make(FRAGMENT, ['uSize', 'uTime', 'uPart', 'uFoot', 'uHand', 'uTile']);
  gl.useProgram(program);
  gl.uniform1i(uni.uHand, 0);
  gl.uniform1i(uni.uTile, 1);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, tile);
  gl.activeTexture(gl.TEXTURE0);
  texture(gl.CLAMP_TO_EDGE);

  // what is blown away (red) and where the words are (green), small: the heaps' own unevenness gives its edge
  const BW = 192, BH = 128;
  const blown = document.createElement('canvas');
  blown.width = BW;
  blown.height = BH;
  const b = blown.getContext('2d', { willReadFrequently: true })!;
  b.fillStyle = '#000';
  b.fillRect(0, 0, BW, BH);
  const soft = (paint: (q: CanvasRenderingContext2D) => void) => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const q = c.getContext('2d')!;
    q.fillStyle = '#000';
    q.fillRect(0, 0, 64, 64);
    paint(q);
    return c;
  };
  const puff = soft((q) => {
    const g = q.createRadialGradient(32, 32, 0, 32, 32, 32);
    for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, `rgb(${Math.round(255 * (0.5 + 0.5 * Math.cos(Math.PI * (i / 8) ** 1.5)))},0,0)`);
    q.fillStyle = g;
    q.fillRect(0, 0, 64, 64);
  });
  const haze = soft((q) => {
    // (a rounded box that fades at its edges)
    const im = q.createImageData(64, 64);
    for (let y = 0; y < 64; y++)
      for (let x = 0; x < 64; x++) {
        const fx = Math.min(1, Math.min(x, 63 - x) / 27), fy = Math.min(1, Math.min(y, 63 - y) / 27), k = (y * 64 + x) * 4;
        im.data[k + 1] = 255 * fx * fx * (3 - 2 * fx) * fy * fy * (3 - 2 * fy);
        im.data[k + 3] = 255;
      }
    q.putImageData(im, 0, 0);
  });

  let W = 1, H = 1, part = 0, time = 40, seen = false, dirty = true;
  const size = () => {
    W = canvas.clientWidth || 1;
    H = canvas.clientHeight || 1;
    // clouds are soft: fewer points than the screen has are enough
    const k = Math.min(1, 1400 / Math.max(W, H));
    canvas.width = Math.round(W * k);
    canvas.height = Math.round(H * k);
    dirty = true;
  };
  new ResizeObserver(size).observe(canvas);
  size();

  let last = performance.now(), idle = 0;
  const frame = (now: number) => {
    if (!seen) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (document.hidden || (opts.calm && !dirty)) return;
    dirty = false;
    time += opts.calm ? 0 : dt;
    // the wind closes what was opened
    idle += dt;
    if (idle > 0.05) {
      b.globalCompositeOperation = 'source-over';
      b.fillStyle = `rgba(0,0,0,${Math.min(0.5, idle * 0.62)})`;
      b.fillRect(0, 0, BW, BH);
      idle = 0;
    }
    if (part < 0.3 && opts.words) {
      const at = canvas.getBoundingClientRect();
      b.globalCompositeOperation = 'lighten';
      for (const r of opts.words()) {
        const px = 190, py = 130;
        b.globalAlpha = Math.max(0, 1 - part / 0.12);
        b.drawImage(haze, ((r.left - at.left - px) / W) * BW, ((r.top - at.top - py) / H) * BH, ((r.width + px * 2) / W) * BW, ((r.height + py * 2) / H) * BH);
        b.globalAlpha = 1;
      }
    }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, blown);
    gl.uniform2f(uni.uSize, canvas.width, canvas.height);
    gl.uniform1f(uni.uTime, time);
    gl.uniform1f(uni.uPart, part);
    gl.uniform1f(uni.uFoot, opts.foot ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !seen) {
      last = performance.now();
      requestAnimationFrame(frame);
    }
    seen = e.isIntersecting;
  }).observe(canvas);

  return {
    part(v) {
      if (Math.abs(v - part) > 1e-4) dirty = true;
      part = v;
    },
    blow(x, y, r) {
      b.globalCompositeOperation = 'lighten';
      b.drawImage(puff, ((x - r) / W) * BW, ((y - r) / H) * BH, ((r * 2) / W) * BW, ((r * 2) / H) * BH);
      dirty = true;
    },
  };
}
