/* Ashford — "Take a look inside". A scroll-driven flight through the building. */
import * as THREE from 'three';

const CFG = Object.assign({ base: 'assets/inside/', site: '', newTab: false, themeToggle: false }, window.LOOK_INSIDE || {});
const root = document.documentElement;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarse = matchMedia('(pointer: coarse)').matches;
const clean = params.has('clean');          // pictures only: no offsets for words, no drift

/* ---------------------------------------------------------------- links */
const fromPath = ['readers', 'operators', 'thinkers'].find(p => p === params.get('pathway'));   // carried on to the questions page
for (const a of $$('[data-site]')) {
  let to = a.dataset.site;
  if (fromPath && to === 'begin.html#assessment') to = `begin.html?pathway=${fromPath}#assessment`;
  a.href = CFG.site + to;
  if (CFG.newTab) { a.target = '_blank'; a.rel = 'noopener'; }
}

/* the close button goes back to the page the visitor came from */
$('#top .close').addEventListener('click', e => {
  if (!CFG.newTab && document.referrer && new URL(document.referrer).origin === location.origin && history.length > 1) { e.preventDefault(); history.back(); }
});

/* ---------------------------------------------------------------- camera path
   Building coordinates: x east, y north, z up (metres).
   p camera, l look-at, f horizontal field of view at 16:9, a idle drift,
   w size of the subject to keep in frame on narrow screens, fit = frame one screen exactly,
   side/rise slide the subject right/up on wide screens to clear the words. */
const T_THROUGH = 0.615;
const A = [
  [0.000, [36, -48, 36], [0, -2, 0], 50, { a: .55, w: 57, side: .06, rise: .07 }],
  [0.050, [27, -47, 29], [0, -4, .4], 50, { a: .45, w: 48, side: .02, rise: .03 }],
  [0.095, [7, -33, 9.5], [0, -13, 1.9], 58, { a: .2, w: 12 }],
  [0.128, [0.7, -23, 3.3], [0, -11, 1.9], 62, { a: .05, w: 6.6 }],
  [0.150, [0, -17.7, 2.25], [0, -9.4, 1.85], 66, { a: .02, w: 6 }],
  [0.170, [0, -14.9, 2.15], [0, -9.3, 1.9], 72, { a: .03, w: 4.9 }],
  [0.192, [-0.5, -14.1, 2.15], [-0.3, -9.3, 1.9], 72, { a: .03, w: 4.7 }],
  [0.212, [-4.15, -11.7, 2.3], [-9, -9, 1.35], 68, { a: .02 }],
  [0.232, [-7.6, -10.35, 2.5], [-13, -8.4, 1.02], 64, { a: .02 }],
  [0.250, [-11.1, -10.65, 1.95], [-12.2, -8.4, 1.03], 62, { a: .02, w: 2.1 }],
  [0.268, [-12.2, -9.82, 1.43], [-12.2, -8.3, 1.015], 60, { a: .008, w: 2.02 }],
  [0.290, null, null, 48, { a: 0, fit: ['term_top', 'contain', 1.02], tall: [0.92, 0, 0], shift: 0 }],
  [0.309, null, null, 48, { a: 0, fit: ['term_top', 'contain', 0.95], tall: [0.56, -0.07, 0.06], shift: 0 }],
  [0.330, [-11.7, -10.1, 2.15], [-11.2, -6, 1.35], 62, { a: .02 }],
  [0.350, [-10.8, -5.4, 2.5], [-10.2, 2.6, 1.95], 66, { a: .02, w: 3.6, side: .15 }],
  [0.370, [-10.15, -3.25, 2.25], [-10, 2.6, 2.0], 66, { a: .006, w: 3.55, side: .18 }],
  [0.390, [-9.7, -3.15, 2.25], [-9.85, 2.6, 2.0], 66, { a: .006, w: 3.55, side: .18 }],
  [0.407, [-4.2, -3.2, 2.25], [-4.0, 2.6, 2.0], 66, { a: .006, w: 3.55, side: .18 }],
  [0.427, [-3.7, -3.15, 2.25], [-3.85, 2.6, 2.0], 66, { a: .006, w: 3.55, side: .18 }],
  [0.444, [1.8, -3.2, 2.25], [2.0, 2.6, 2.0], 66, { a: .006, w: 3.55, side: .18 }],
  [0.462, [2.3, -3.15, 2.25], [2.1, 2.6, 2.0], 66, { a: .006, w: 3.55, side: .18 }],
  [0.482, [5.6, -2.0, 2.2], [11, -0.6, 1.75], 68, { a: .01, side: .1 }],
  [0.500, [8.7, -1.8, 2.3], [15.5, 4.5, 1.35], 70, { a: .02, side: .12 }],
  [0.522, [9.3, -1.5, 2.75], [16.2, 8.2, 1.2], 76, { a: .03, w: 6.5, side: .13 }],
  [0.548, [12.2, -0.7, 2.55], [16.2, 9.6, 1.45], 66, { a: .025, w: 5.4, side: .13 }],
  [0.572, [15.0, 0.9, 2.2], [15.6, 6.5, 1.1], 64, { a: .012, side: .08 }],
  [0.592, [15.8, 2.95, 1.55], [15.8, 4.35, 0.95], 60, { a: .004, w: .75 }],
  [T_THROUGH, null, null, 62, { a: 0, fit: ['portal', 'cover', 0.9], shift: 0 }],
];
const PODS = [2.9, -1.7, -6.3, -10.9, -15.5, -20.1];
const podT = i => 0.650 + i * 0.033;
const B = [
  [T_THROUGH, [7.2, -1.2, 9.2], [-4.6, 11.4, 0.3], 66, { a: 0, shift: 0, w: 17 }],
  [0.627, [6.4, 1.8, 6.8], [-2.2, 12.2, 0.6], 66, { a: .02, side: .08, shift: 0, w: 13 }],
];
PODS.forEach((x, i) => {
  const t = podT(i), last = i === PODS.length - 1;
  B.push([t - 0.010, [x + 0.75, 7.9, 2.25], [x - 0.2, 15.3, 1.6], 64, { a: .008, side: .18, shift: 1.4 }]);
  B.push([t, [x + 0.75, 8.55, 2.27], [x - 0.2, 15.3, 1.58], 64, { a: .01, w: 2.85, side: .2, shift: 1.4 }]);
  B.push([t + 0.010, [x + 0.55, 9.05, 2.2], [x - 0.25, 15.3, 1.58], 64, { a: .01, w: 2.85, side: .2, shift: 1.4 }]);
  if (!last) {
    B.push([t + 0.017, [x + 0.6, 7.6, 2.2], [x - 0.8, 14.2, 1.7], 64, { a: .008, side: .14 }]);
    B.push([t + 0.0205, [x - 1.7, 6.6, 2.05], [x - 3.8, 11.5, 1.7], 64, { a: .008, side: .12 }]);
  }
});
B.push(
  [0.842, [-19.55, 7.9, 2.1], [-20.2, 14, 1.75], 66, { a: .01, side: .12 }],
  [0.862, [-17.2, 5.2, 3.5], [-14.5, 11.5, 1.3], 68, { a: .03, side: .13 }],
  [0.882, [-11.5, 1.2, 9.6], [-8.6, 11.6, .4], 66, { a: .15, w: 26, side: .08 }],
  [0.902, [-7.6, -4.4, 14], [-8.2, 11.2, 0], 62, { a: .2, w: 32, side: .06 }],
  [0.920, [-5.5, -7.6, 16.5], [-7.6, 10.4, 0], 60, { a: .25, w: 33, side: .05 }],
  [0.950, [7, -27, 24], [-3, 2, 0], 56, { a: .35, w: 46 }],
  [0.978, [25, -43, 32], [0, -1, 0], 50, { a: .5, w: 50 }],
  [1.000, [31, -47, 35], [0, -2, 0], 50, { a: .55, w: 50 }],
);

const v3 = p => new THREE.Vector3(p[0], p[2], -p[1]);      // building -> three.js

/* monotone cubic: flowing between keys, never overshooting into a wall */
function pchip(ts, ys) {
  const n = ts.length, h = [], d = [], m = new Array(n).fill(0);
  for (let i = 0; i < n - 1; i++) { h[i] = ts[i + 1] - ts[i]; d[i] = (ys[i + 1] - ys[i]) / h[i]; }
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] > 0) {
      const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1];
      m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
    }
  }
  return t => {
    if (t <= ts[0]) return ys[0];
    if (t >= ts[n - 1]) return ys[n - 1];
    let lo = 0, hi = n - 1;
    while (hi - lo > 1) { const k = (lo + hi) >> 1; if (ts[k] <= t) lo = k; else hi = k; }
    const u = (t - ts[lo]) / h[lo], u2 = u * u, u3 = u2 * u;
    return ys[lo] * (2 * u3 - 3 * u2 + 1) + h[lo] * m[lo] * (u3 - 2 * u2 + u) + ys[lo + 1] * (-2 * u3 + 3 * u2) + h[lo] * m[lo + 1] * (u3 - u2);
  };
}

/* half-angle tangents for a given screen shape */
function lens(f, aspect) {
  const th = Math.tan(THREE.MathUtils.degToRad(f) / 2);
  let tv = aspect >= 1.6 ? th / 1.7778 : th / aspect;
  tv = Math.min(tv, Math.tan(THREE.MathUtils.degToRad(38)));
  return { tv, th: tv * aspect };
}

function compile(keys, aspect, screens) {
  const rows = keys.map(([t, p, l, f, o]) => {
    const { tv, th } = lens(f, aspect);
    let pos, look;
    if (o.fit) {
      let [id, mode, k] = o.fit, du = 0, dv = 0;
      if (o.tall && aspect < 0.9) [k, du, dv] = o.tall;
      const s = screens[id];
      const byW = s.w / 2 / th, byH = s.h / 2 / tv;
      const d = (mode === 'cover' ? Math.min(byW, byH) : Math.max(byW, byH)) * k;
      look = s.c.clone().addScaledVector(s.right, du * s.w).addScaledVector(s.up, dv * s.h);
      pos = look.clone().addScaledVector(s.n, d);
    } else {
      pos = v3(p); look = v3(l);
      if (o.w) {
        const need = o.w / 2 / th, cur = pos.distanceTo(look);
        if (need > cur) pos.sub(look).multiplyScalar(need / cur).add(look);
      }
    }
    return { t, v: [pos.x, pos.y, pos.z, look.x, look.y, look.z, f, o.a || 0, o.shift ?? 1, o.side || 0, o.rise || 0] };
  });
  const ts = rows.map(r => r.t);
  const fns = rows[0].v.map((_, c) => pchip(ts, rows.map(r => r.v[c])));
  return t => fns.map(fn => fn(t));
}

/* ---------------------------------------------------------------- shaders */
const COMMON_V = /* glsl */`
attribute float role;
uniform vec3 uPal[PALETTE];
varying vec3 vCol; varying vec3 vW; varying vec2 vUv;
#ifdef VERTEX_LIGHT
attribute vec3 light; uniform float uVRange; uniform float uGamma;
#endif
void main(){
  vec3 alb = uPal[int(role + 0.5)];
#ifdef VERTEX_LIGHT
  vCol = alb * pow(light, vec3(uGamma)) * uVRange;
#else
  vCol = alb;
#endif
#ifdef LIGHT_MAP
  vUv = uv;
#endif
  vec4 w = modelMatrix * vec4(position, 1.0);
  vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const COMMON_F = /* glsl */`
#include <common>
#include <dithering_pars_fragment>
varying vec3 vCol; varying vec3 vW; varying vec2 vUv;
uniform vec3 uFog;
#ifdef LIGHT_MAP
uniform sampler2D uLM; uniform float uLmRange; uniform float uGamma;
#endif
void main(){
  vec3 col = vCol;
#ifdef LIGHT_MAP
  col *= pow(texture2D(uLM, vUv).rgb, vec3(uGamma)) * uLmRange;
#endif
  col = mix(col, uFog, smoothstep(55.0, 185.0, distance(vW, cameraPosition)));
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <dithering_fragment>
}`;

const THEMES = {
  navy: { fog: '#141F38', zen: '#070B16', hor: '#22335A', glass: '#7FA0E0' },
  brand: { fog: '#3B0D19', zen: '#1C060C', hor: '#6E2435', glass: '#F2DCC8' },
};

/* ---------------------------------------------------------------- viewer */
async function fetchBin(url, onp) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(url + ' ' + r.status);
  const total = +r.headers.get('content-length') || 0;
  let buf;
  if (!r.body || !total) buf = await r.arrayBuffer();
  else {
    const reader = r.body.getReader(), parts = [];
    let got = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value); got += value.length; onp(Math.min(1, got / total));
    }
    buf = await new Blob(parts).arrayBuffer();
  }
  const head = new Uint8Array(buf, 0, 2);                 // stored gzipped; some servers unpack it on the way
  if (head[0] !== 0x1f || head[1] !== 0x8b) return buf;
  return new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

async function start() {
  const canvas = $('#gl');
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.4;
  const maxDpr = Math.min(window.devicePixelRatio || 1, coarse ? 1.6 : 2);
  let dpr = maxDpr;

  const bar = $('#loadbar i');
  const man = await (await fetch(CFG.base + 'scene.json')).json();
  let theme = (params.get('theme') || CFG.theme) === 'navy' ? 'navy' : 'brand';

  const loader = new THREE.TextureLoader();
  const tex = new Map();
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const loadTex = (path, srgb = true) => {
    if (!tex.has(path)) tex.set(path, loader.loadAsync(CFG.base + path).then(t => {
      if (srgb) { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; }
      else { t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; }
      return t;
    }));
    return tex.get(path);
  };
  const BRANDED = /^(pod\d|coldcase|chart_[abc]|commit|idle|yourturn|whiteboard)$/;
  const texFor = id => {
    const name = id === 'portal' ? 'yourturn' : id;
    return `tex/${theme === 'brand' && BRANDED.test(name) ? 'brand/' : ''}${name}.webp`;
  };

  let done = 0;
  const bump = () => { done += 1; };
  const ids = [...new Set([...man.screens.map(s => s.id), ...man.decals.map(d => d.tex)])];
  let binP = 0;
  const progress = () => { bar.style.transform = `scaleX(${0.62 * binP + 0.38 * done / (ids.length + 1)})`; };
  const [bin, lm] = await Promise.all([
    fetchBin(CFG.base + 'scene.bin.gz', p => { binP = p; progress(); }),
    loadTex('lightmap.webp', false).then(t => { bump(); progress(); return t; }),
    Promise.all(ids.map(id => loadTex(texFor(id)).then(() => { bump(); progress(); }))),
  ]);
  binP = 1; progress();

  /* ---- materials */
  const nRoles = man.roles.length;
  const U = {
    uPal: { value: man.palette[theme].map(c => new THREE.Vector3(...c)) },
    uFog: { value: new THREE.Color(THEMES[theme].fog) },
    uGamma: { value: man.gamma }, uVRange: { value: man.vRange }, uLmRange: { value: man.lmRange }, uLM: { value: lm },
  };
  const mk = (defines, side) => new THREE.ShaderMaterial({ uniforms: U, vertexShader: COMMON_V, fragmentShader: COMMON_F, defines: { PALETTE: nRoles, ...defines }, side, dithering: true });
  const mats = {
    lm: mk({ LIGHT_MAP: 1 }, THREE.FrontSide),
    vc: mk({ VERTEX_LIGHT: 1 }, THREE.DoubleSide),
    unlit: mk({}, THREE.DoubleSide),
    ceilVc: mk({ VERTEX_LIGHT: 1 }, THREE.FrontSide),
    ceilUnlit: mk({}, THREE.FrontSide),
  };

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.03, 700);
  const camB = camera.clone();

  /* ---- geometry */
  for (const g of man.groups) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Uint16Array(bin, g.pos, g.n * 3), 3));
    geo.setAttribute('role', new THREE.BufferAttribute(new Uint8Array(bin, g.role, g.n), 1));
    if (g.kind === 'lm') geo.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(bin, g.uv, g.n * 2), 2, true));
    if (g.kind === 'vc') geo.setAttribute('light', new THREE.BufferAttribute(new Uint8Array(bin, g.light, g.n * 3), 3, true));
    geo.setIndex(new THREE.BufferAttribute(new Uint16Array(bin, g.idx, g.ni), 1));
    const top = g.zone === 'ceiling';
    const mesh = new THREE.Mesh(geo, g.kind === 'lm' ? mats.lm : g.kind === 'vc' ? (top ? mats.ceilVc : mats.vc) : (top ? mats.ceilUnlit : mats.unlit));
    mesh.position.fromArray(g.lo);
    mesh.scale.fromArray(g.step);
    mesh.updateMatrix();
    mesh.matrixAutoUpdate = false;
    scene.add(mesh);
  }

  /* ---- sky */
  const sky = new THREE.Mesh(new THREE.SphereGeometry(420, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, dithering: true,
    uniforms: { zen: { value: new THREE.Color(THEMES[theme].zen) }, hor: { value: new THREE.Color(THEMES[theme].hor) }, uFog: U.uFog },
    vertexShader: 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position,1.0); }',
    fragmentShader: `#include <common>
#include <dithering_pars_fragment>
      uniform vec3 zen; uniform vec3 hor; uniform vec3 uFog; varying vec3 d;
      void main(){ float h = max(d.y, 0.0);
        vec3 c = mix(hor, zen, pow(h, 0.45)); c = mix(uFog, c, smoothstep(-0.02, 0.09, d.y));
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <dithering_fragment>
      }`,
  }));
  sky.renderOrder = -10;
  sky.frustumCulled = false;
  scene.add(sky);

  /* ---- screens and signs */
  const quadGeo = list => {
    const pos = [], uv = [], idx = [];
    list.forEach((q, i) => {
      const [a, b, c, d] = q.v;
      pos.push(...d, ...c, ...b, ...a);
      uv.push(0, 0, 1, 0, 1, 1, 0, 1);
      const o = i * 4;
      idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  };
  const grey = k => new THREE.Color().setRGB(k, k, k);
  const textured = [];                                   // [material, id] for theme swaps
  const byKey = list => list.reduce((m, q) => { const k = (q.id || q.tex) + '|' + q.glow; (m.get(k) || m.set(k, []).get(k)).push(q); return m; }, new Map());
  // several desks share the same pictures: for each name, keep the one on the featured desk
  const screens = {};
  const hero = new THREE.Vector3(...man.anchors.hero_screen);
  for (const s of man.screens) {
    const [a, b, , d] = s.v.map(p => new THREE.Vector3(...p));
    const x = b.clone().sub(a), y = a.clone().sub(d), c = b.clone().add(d).multiplyScalar(0.5);
    const far = c.distanceTo(hero);
    if (screens[s.id] && screens[s.id].far <= far) continue;
    screens[s.id] = { w: x.length(), h: y.length(), c, n: x.clone().cross(y).normalize(), right: x.clone().normalize(), up: y.clone().normalize(), top: a.clone().add(b).multiplyScalar(0.5), far };
  }
  let portalMesh, portalOver;
  const overScene = new THREE.Scene();
  for (const list of byKey(man.screens).values()) {
    const { id, glow } = list[0];
    const m = new THREE.MeshBasicMaterial({ map: await loadTex(texFor(id)), color: grey(0.9 * glow), toneMapped: false });
    textured.push([m, id]);
    const mesh = new THREE.Mesh(quadGeo(list), m);
    if (id === 'portal') {
      portalMesh = mesh;
      mesh.renderOrder = 20;
      const om = new THREE.MeshBasicMaterial({ map: m.map, color: m.color, toneMapped: false, transparent: true, depthTest: false, depthWrite: false });
      textured.push([om, id]);
      portalOver = new THREE.Mesh(mesh.geometry, om);
      overScene.add(portalOver);
    }
    scene.add(mesh);
  }
  for (const list of byKey(man.decals).values()) {
    const { tex: id, glow } = list[0];
    const m = new THREE.MeshBasicMaterial({
      map: await loadTex(texFor(id)), color: grey(0.86 * glow), toneMapped: false,
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      opacity: id === 'floor_mark' ? 0.42 : 1,
    });
    textured.push([m, id]);
    const mesh = new THREE.Mesh(quadGeo(list), m);
    mesh.renderOrder = 1;
    scene.add(mesh);
  }

  /* ---- glass: a faint reflection that grows at grazing angles */
  const glassMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: { col: { value: new THREE.Color(THEMES[theme].glass) } },
    vertexShader: 'varying vec3 vN; varying vec3 vW; void main(){ vN = normal; vec4 w = modelMatrix*vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: `uniform vec3 col; varying vec3 vN; varying vec3 vW;
      void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(cameraPosition - vW))), 3.0);
        gl_FragColor = vec4(col, 0.018 + 0.13 * f);
        #include <colorspace_fragment>
      }`,
  });
  {
    const pos = [], idx = [];
    man.glass.forEach((g, i) => { pos.push(...g.v.flat()); const o = i * 4; idx.push(o, o + 1, o + 2, o, o + 2, o + 3); });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, glassMat);
    mesh.renderOrder = 2;
    scene.add(mesh);
  }

  const allMats = new Set();
  scene.traverse(o => { if (o.material) allMats.add(o.material); });

  /* ---------------------------------------------------------------- overlay anchors */
  const anchor = k => new THREE.Vector3(...man.anchors[k]);
  const spots = $('#spots');
  const tags = [];
  const tag = (el, pos, from, to, opt = {}) => { spots.append(el); tags.push({ el, pos, from, to, ...opt }); };
  const label = (text, cls = '') => { const d = document.createElement('div'); d.className = 'tag ' + cls; d.textContent = text; return d; };
  for (const [id, text] of [['term_macro', 'Macro status and market bias'], ['term_top', 'Session summary'], ['term_focus', 'Today’s focus']]) {
    tag(label(text), screens[id].top.clone().add(new THREE.Vector3(0, 0.09, 0)), 0.253, 0.279, { wideOnly: true });
  }
  tag(label('Commit Sheet', 'low'), v3([-11.65, -8.78, 0.78]), 0.253, 0.279, { wideOnly: true });
  tag(label('Mentor, mid-session'), v3([18.05, 10.55, 2.05]), 0.514, 0.562);
  tag(label('Your seat'), screens.portal.top.clone().add(new THREE.Vector3(0, 0.16, 0)), 0.556, 0.596);
  const PATH_NAMES = ['Market Readers', 'Market Operators', 'Capital Thinkers'];
  ['readers', 'operators', 'thinkers'].forEach((k, i) => {
    const btn = document.createElement('button');
    btn.className = 'spot';
    btn.type = 'button';
    btn.innerHTML = `<span>Explore ${PATH_NAMES[i]}</span><i aria-hidden="true">+</i>`;
    btn.addEventListener('click', () => openPanel(k, btn));
    const p = anchor('bay_' + k); p.y = 0.98;
    tag(btn, p, 0.352, 0.474);
  });
  ['Analyse', 'Wait', 'Decide', 'Execute', 'Manage risk', 'Review'].forEach((n, i) => {
    tag(label(n, 'room'), v3([PODS[i], 10.4, 3.1]), 0.876, 0.928, { stagger: i % 2 });
  });

  /* ---- pathway panel */
  const panel = $('#panel');
  let opener = null;
  function openPanel(k, from) {
    opener = from || null;
    $$('[data-path]', panel).forEach(el => { el.hidden = el.dataset.path !== k; });
    panel.classList.add('on');
    root.classList.add('panel-open');
    panel.removeAttribute('inert');
    $('#panel-close').focus({ preventScroll: true });
  }
  function closePanel(restore = true) {
    if (!panel.classList.contains('on')) return;
    panel.classList.remove('on');
    root.classList.remove('panel-open');
    panel.setAttribute('inert', '');
    if (restore && opener) opener.focus({ preventScroll: true });
  }
  $('#panel-close').addEventListener('click', () => closePanel());
  addEventListener('keydown', e => { if (e.key === 'Escape') closePanel(); });

  /* clicking the artwork itself opens that pathway */
  const artRects = man.decals.filter(d => d.tex.startsWith('art_')).map(d => ({ k: d.tex.slice(4), v: d.v.map(p => new THREE.Vector3(...p)) }));
  const ray = new THREE.Raycaster();
  const artAt = (x, y) => {
    if (cur < 0.352 || cur > 0.474) return null;
    ray.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, -(y / innerHeight) * 2 + 1), camera);
    const hit = new THREE.Vector3();
    for (const a of artRects) {
      if (ray.ray.intersectTriangle(a.v[0], a.v[2], a.v[1], false, hit) || ray.ray.intersectTriangle(a.v[0], a.v[3], a.v[2], false, hit)) return a.k;
    }
    return null;
  };
  canvas.addEventListener('click', e => { const k = artAt(e.clientX, e.clientY); if (k) openPanel(k); else closePanel(false); });

  /* ---------------------------------------------------------------- scroll, timeline */
  let pathA, pathB, W = 0, H = 0;
  function resize() {
    W = innerWidth; H = innerHeight;
    renderer.setPixelRatio(dpr);
    renderer.setSize(W, H, false);
    camera.aspect = camB.aspect = W / H;
    for (const g of tags) g.w = 0;
    pathA = compile(A, W / H, screens);
    pathB = compile(B, W / H, screens);
  }
  resize();
  addEventListener('resize', resize);
  document.fonts.ready.then(() => { for (const g of tags) g.w = 0; });

  let goal = 0, cur = 0, vel = 0, forced = null;
  const maxScroll = () => Math.max(1, root.scrollHeight - innerHeight);
  const readScroll = () => { goal = forced ?? Math.min(1, Math.max(0, scrollY / maxScroll())); };
  addEventListener('scroll', () => { forced = null; readScroll(); }, { passive: true });
  if (params.has('t')) { const t = +params.get('t'); scrollTo(0, t * maxScroll()); }
  readScroll();
  cur = goal;

  let mx = 0, my = 0, sx = 0, sy = 0;
  if (!coarse) addEventListener('pointermove', e => {
    mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1;
    canvas.style.cursor = artAt(e.clientX, e.clientY) ? 'pointer' : '';
  }, { passive: true });

  /* rail, captions, chips */
  const rail = $$('#rail button');
  rail.forEach(b => b.addEventListener('click', () => { closePanel(false); scrollTo({ top: +b.dataset.go * maxScroll(), behavior: reduced ? 'auto' : 'smooth' }); }));
  $$('[data-goto]').forEach(b => b.addEventListener('click', () => scrollTo({ top: +b.dataset.goto * maxScroll(), behavior: reduced ? 'auto' : 'smooth' })));
  const caps = $$('.cap').map(el => ({ el, from: +el.dataset.from, to: +el.dataset.to }));
  const steps = $$('#podsteps li'), stepText = $$('#podtext p');
  const session = $$('#session li');

  function ui(t) {
    for (const c of caps) c.el.classList.toggle('on', t >= c.from && t < c.to);
    let s = 0;
    rail.forEach((b, i) => { if (t >= +b.dataset.from) s = i; });
    rail.forEach((b, i) => b.setAttribute('aria-current', i === s && t >= 0.055 ? 'step' : 'false'));
    let pod = 0;
    PODS.forEach((_, i) => { if (t >= podT(i) - 0.012) pod = i; });
    steps.forEach((li, i) => li.classList.toggle('on', i === pod));
    stepText.forEach((p, i) => { p.hidden = i !== pod; });
    const st = Math.min(4, Math.max(0, Math.floor((t - 0.497) / 0.0145)));
    session.forEach((li, i) => li.classList.toggle('on', i === st));
    $('#progress i').style.transform = `scaleX(${t})`;
    if (t < 0.34 || t > 0.485) closePanel(false);
    root.classList.toggle('at-end', t > 0.945);
    root.classList.toggle('immersed', t > 0.281 && t < 0.327);
    root.classList.toggle('moved', t > 0.012);
  }

  const tmp = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3();
  function place(cam, k, time, parallax) {
    const [px, py, pz, lx, ly, lz, f, a, shift, side, rise] = k;
    const { tv } = lens(f, W / H);
    cam.fov = THREE.MathUtils.radToDeg(Math.atan(tv)) * 2;
    cam.position.set(px, py, pz);
    const look = tmp.set(lx, ly, lz);
    if (!reduced && a > 0) {
      cam.position.x += Math.sin(time * 0.31) * a;
      cam.position.y += Math.sin(time * 0.47) * a * 0.45;
      cam.position.z += Math.cos(time * 0.23) * a;
    }
    cam.lookAt(look);
    if (parallax && a > 0) {
      right.setFromMatrixColumn(cam.matrix, 0); up.setFromMatrixColumn(cam.matrix, 1);
      const g = Math.min(a, 0.25) * 2.2;
      cam.position.addScaledVector(right, sx * g).addScaledVector(up, -sy * g * 0.6);
      cam.lookAt(look);
    }
    // keep the subject clear of the words: above them on tall screens, beside them on wide ones
    if (clean) cam.clearViewOffset();
    else if (W < H) cam.setViewOffset(W, H, 0, H * 0.11 * shift, W, H);
    else if (side || rise) cam.setViewOffset(W, H, -side * W, rise * H, W, H);
    else cam.clearViewOffset();
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
  }

  function setStencil(on) {
    for (const m of allMats) {
      m.stencilWrite = on;
      m.stencilRef = 1;
      m.stencilFunc = on ? THREE.EqualStencilFunc : THREE.AlwaysStencilFunc;
      m.stencilFail = m.stencilZFail = m.stencilZPass = THREE.KeepStencilOp;
    }
  }

  function draw(t, time) {
    const inB = t >= T_THROUGH;
    // the eye adapts: a touch more exposure outdoors at dusk than inside
    const S = THREE.MathUtils.smoothstep;
    const ops = S(t, 0.604, 0.618) - S(t, 0.852, 0.872), entry = S(t, 0.604, 0.618) - S(t, 0.628, 0.646);
    renderer.toneMappingExposure = 1.4 + 0.55 * (1 - S(t, 0.09, 0.165) + S(t, 0.855, 0.915)) + 0.2 * ops + 0.3 * entry;
    place(camera, inB ? pathB(t) : pathA(t), time, true);
    sky.position.copy(camera.position); sky.updateMatrixWorld();
    // the laptop becomes a window once we are close to it
    const reveal = inB ? 0 : THREE.MathUtils.smoothstep(t, 0.578, 0.607);
    const pm = portalMesh.material;
    renderer.autoClear = true;
    if (reveal > 0) {
      pm.stencilWrite = true; pm.stencilRef = 1; pm.stencilFunc = THREE.AlwaysStencilFunc; pm.stencilZPass = THREE.ReplaceStencilOp;
    } else pm.stencilWrite = false;
    renderer.render(scene, camera);
    if (reveal > 0) {
      renderer.autoClear = false;
      renderer.clearDepth();
      place(camB, pathB(T_THROUGH), 0, false);
      sky.position.copy(camB.position); sky.updateMatrixWorld();
      portalMesh.visible = false;
      setStencil(true);
      renderer.render(scene, camB);
      setStencil(false);
      portalMesh.visible = true;
      if (reveal < 1) {
        portalOver.material.opacity = 1 - reveal;
        renderer.render(overScene, camera);
      }
    }
  }

  const v = new THREE.Vector3(), fwd = new THREE.Vector3();
  function placeTags(t) {
    camera.getWorldDirection(fwd);
    for (const g of tags) {
      let on = t >= g.from && t <= g.to && !(g.wideOnly && W < 900);
      if (on) {
        on = v.copy(g.pos).sub(camera.position).dot(fwd) > 0.1;
        v.copy(g.pos).project(camera);
        let x = (v.x + 1) / 2 * W;
        const y = (1 - v.y) / 2 * H - (W < 900 && g.stagger ? 28 : 0);
        on = on && x > 30 && x < W - 30 && y > 70 && y < H - 40;
        g.w ||= g.el.offsetWidth;
        x = Math.min(W - g.w / 2 - 6, Math.max(g.w / 2 + 6, x));      // never let a label run off the edge
        if (on) g.el.style.transform = `translate3d(${Math.round(x)}px,${Math.round(y)}px,0) translate(-50%,-50%)`;
      }
      g.el.classList.toggle('on', on);
    }
  }

  /* ---- theme */
  async function setTheme(name) {
    theme = name;
    root.dataset.theme = name;
    man.palette[name].forEach((c, i) => U.uPal.value[i].set(...c));
    const T = THEMES[name];
    U.uFog.value.set(T.fog);
    sky.material.uniforms.zen.value.set(T.zen);
    sky.material.uniforms.hor.value.set(T.hor);
    glassMat.uniforms.col.value.set(T.glass);
    await Promise.all(textured.map(async ([m, id]) => { m.map = await loadTex(texFor(id)); }));
    $$('#theme button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.theme === name)));
  }
  root.dataset.theme = theme;
  if (CFG.themeToggle) {
    $('#theme').hidden = false;
    $$('#theme button').forEach(b => { b.setAttribute('aria-pressed', String(b.dataset.theme === theme)); b.addEventListener('click', () => setTheme(b.dataset.theme)); });
  }

  /* ---------------------------------------------------------------- loop */
  let last = performance.now(), slow = 0, clock = 0, frozen = false;
  function frame(now) {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    if (!frozen) clock += dt;
    // critically damped spring: follows the scroll without ever bouncing
    for (let left = dt; left > 0; left -= 1 / 120) {
      const h = Math.min(left, 1 / 120), w = 7.5;
      vel += (-2 * w * vel - w * w * (cur - goal)) * h;
      cur += vel * h;
    }
    if (Math.abs(cur - goal) < 1e-5 && Math.abs(vel) < 1e-5) { cur = goal; vel = 0; }
    sx += (mx - sx) * Math.min(1, dt * 3); sy += (my - sy) * Math.min(1, dt * 3);
    draw(cur, clock);
    ui(cur);
    placeTags(cur);
    // ease the resolution down if the device cannot keep up
    slow = dt > 0.033 ? slow + dt : Math.max(0, slow - dt);
    if (slow > 2.5 && dpr > 1) { dpr = Math.max(1, dpr - 0.35); slow = 0; resize(); }
  }
  renderer.compile(scene, camera);
  frame(performance.now());
  root.classList.add('ready');
  renderer.setAnimationLoop(frame);

  /* for testing and screen capture */
  window.__tour = {
    ready: true,
    async shot(t, time = 0) {
      renderer.setAnimationLoop(null);
      frozen = true; forced = goal = cur = t; vel = 0;
      draw(t, time); ui(t); placeTags(t);
    },
    resume() { frozen = false; forced = null; last = performance.now(); renderer.setAnimationLoop(frame); },
    path: t => (t >= T_THROUGH ? compile(B, W / H, screens)(t) : compile(A, W / H, screens)(t)),
    view(p, l, f) {                                   // any viewpoint, building coordinates
      renderer.setAnimationLoop(null);
      const a = v3(p), b = v3(l);
      place(camera, [a.x, a.y, a.z, b.x, b.y, b.z, f, 0, 0, 0, 0], 0, false);
      sky.position.copy(camera.position); sky.updateMatrixWorld();
      portalMesh.material.stencilWrite = false;
      renderer.autoClear = true;
      renderer.render(scene, camera);
    },
    setTheme, renderer, T_THROUGH,
  };
}

/* ---------------------------------------------------------------- boot */
function still(reason) {
  root.classList.add('static');
  if (reason) root.dataset.why = reason;
  for (const img of $$('img[data-src]')) img.src = img.dataset.src;
}
function hasWebGL2() {
  try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; }
}
function run() {
  root.classList.remove('static');
  root.classList.add('live');
  start().catch(err => { console.error(err); root.classList.remove('live'); still('load'); });
}
$('#go3d').addEventListener('click', () => { scrollTo(0, 0); run(); });
if (!hasWebGL2()) still('nogl');
else if (reduced && !params.has('motion')) still('motion');
else run();
