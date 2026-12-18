// TOTI — the walk-through world. One continuous building along -Z:
// street → facade → café → pilates → sauna → spa → massage → terrace.
// Scroll sets a camera parameter `s` in [0, KEYS.length - 1].
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import * as TX from './textures.js';
import { LOGO_PATHS, LOGO_VB } from '../ui/logo.js';

const PI = Math.PI;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// ── Camera keyframes: [position, look-at] ────────────────────
export const KEYS = [
  [V(0, 1.6, 30), V(0, 4.8, 0)], // 0 street
  [V(0, 1.6, 9.5), V(0, 3.2, 0)], // 1 at the steps
  [V(0, 1.65, 0.6), V(0, 1.7, -10)], // 2 threshold
  [V(1.9, 1.65, -8), V(-4.6, 1.25, -14.5)], // 3 café
  [V(0, 1.65, -21.4), V(0, 1.7, -40)], // 4 → pilates door
  [V(0.5, 1.8, -30.5), V(-4.6, 1.1, -42)], // 5 pilates
  [V(0, 1.65, -47.4), V(0, 1.55, -62)], // 6 → sauna door
  [V(0.2, 1.45, -55.8), V(-1.6, 1.15, -64.5)], // 7 sauna
  [V(0, 1.6, -63.8), V(0, 1.6, -85)], // 8 → spa door
  [V(2.5, 1.7, -73), V(-3, 0.25, -85.5)], // 9 spa
  [V(0.6, 1.65, -87.4), V(0, 1.6, -104)], // 10 → massage door
  [V(1.9, 1.55, -94.6), V(-2.1, 0.55, -101)], // 11 massage
  [V(0.5, 1.65, -103.6), V(0, 1.7, -130)], // 12 → terrace door
  [V(0, 1.75, -111.5), V(0, 1.5, -200)], // 13 terrace
];

// Ambient mood per zone, blended by camera z.
const ZONES = [
  { z: 14, fog: '#3a2533', density: 0.009, exposure: 0.92 },
  { z: -10, fog: '#3a2b22', density: 0.022, exposure: 1.0 },
  { z: -35, fog: '#463629', density: 0.02, exposure: 1.0 },
  { z: -58, fog: '#2a1508', density: 0.05, exposure: 1.1 },
  { z: -79, fog: '#16201f', density: 0.03, exposure: 1.05 },
  { z: -98, fog: '#1d120c', density: 0.035, exposure: 1.0 },
  { z: -114, fog: '#4a2f38', density: 0.0035, exposure: 0.95 },
];

export function createWorld(canvas, { mobile = false, reduced = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !mobile, powerPreference: 'high-performance' });
  let DPR = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.6);
  renderer.setPixelRatio(DPR);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.22;
  scene.fog = new THREE.FogExp2('#2a2230', 0.006);

  const camera = new THREE.PerspectiveCamera(52, 1, 0.05, 1200);

  // ── Shared resources ─────────────────────────────────────
  const tex = {
    stone: TX.travertine({ seed: 3 }),
    stoneTile: TX.travertine({ seed: 9, tiles: 2, base: '#e2d5c1' }),
    stoneGrey: TX.travertine({ seed: 21, base: '#c9bfb1' }),
    stoneDark: TX.travertine({ seed: 33, tiles: 2, base: '#8f8579' }),
    oak: TX.wood({ base: '#d9bf98', planks: 4 }),
    oakDark: TX.wood({ base: '#8a6448', planks: 4, seed: 12 }),
    hinoki: TX.wood({ base: '#c8935e', planks: 8, gap: 3, contrast: 0.12, seed: 4 }),
    plaster: TX.plaster(),
    clay: TX.plaster({ base: '#b88a6e', seed: 5 }),
    glow: TX.glow(128),
    glowSoft: TX.glow(128, 3),
    flame: TX.flame(),
    frond: TX.frond(),
  };

  const rep = (t, x, y) => {
    const c = t.clone();
    c.repeat.set(x, y);
    c.needsUpdate = true;
    return c;
  };
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const surf = (map, rx, ry, o = {}) => std({ map: rep(map, rx, ry), roughness: 0.9, ...o });
  const glowMat = (hex, k = 2.5) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), toneMapped: false });
  const M = {
    brass: std({ color: '#c9a46a', metalness: 1, roughness: 0.32 }),
    dark: std({ color: '#26211d', roughness: 0.6, metalness: 0.2 }),
    cream: std({ color: '#efe7da', roughness: 0.85 }),
    linen: std({ color: '#e9e0d1', roughness: 1 }),
    sage: std({ color: '#8c9a6e', roughness: 0.95 }),
    terracotta: std({ color: '#b9714f', roughness: 0.9 }),
    leaf: std({ color: '#5d6b45', roughness: 0.9, flatShading: true }),
    olive: std({ color: '#7d8a62', roughness: 0.9, flatShading: true }),
    pot: std({ color: '#2c2723', roughness: 0.7 }),
    glass: std({ color: '#d9c7ab', roughness: 0.04, metalness: 0.3, transparent: true, opacity: 0.22, depthWrite: false }),
    mirror: std({ color: '#3a342e', roughness: 0.06, metalness: 1 }),
    whiteFrame: std({ color: '#f1ede6', roughness: 0.45, metalness: 0.1 }),
    alu: std({ color: '#b9b4ad', roughness: 0.3, metalness: 0.9 }),
    ledWarm: glowMat('#ffb366', 3.2),
    ledAmber: glowMat('#ff8a3a', 3.4),
    ledWhite: glowMat('#ffe2bf', 2.6),
    bulb: glowMat('#ffd29a', 4),
  };

  const root = new THREE.Group();
  scene.add(root);
  const anim = { flames: [], doors: null, water: [], steam: null, curtains: [] };

  // ── Helpers ──────────────────────────────────────────────
  function add(geo, mat, [x = 0, y = 0, z = 0] = [], [rx = 0, ry = 0, rz = 0] = [], parent = root) {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, rz);
    parent.add(m);
    return m;
  }
  const box = (w, h, d, mat, p, r, parent) => add(new THREE.BoxGeometry(w, h, d), mat, p, r, parent);
  const rbox = (w, h, d, rad, mat, p, r, parent) => add(new RoundedBoxGeometry(w, h, d, 3, rad), mat, p, r, parent);
  const plane = (w, h, mat, p, r, parent) => add(new THREE.PlaneGeometry(w, h), mat, p, r, parent);
  const cyl = (rt, rb, h, mat, p, r, seg = 24, parent) => add(new THREE.CylinderGeometry(rt, rb, h, seg), mat, p, r, parent);

  function light(hex, intensity, [x, y, z], distance = 12, decay = 2) {
    const l = new THREE.PointLight(hex, intensity, distance, decay);
    l.position.set(x, y, z);
    root.add(l);
    return l;
  }

  function halo(hex, size, [x, y, z], opacity = 0.5, map = tex.glow) {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({ map, color: hex, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })
    );
    s.position.set(x, y, z);
    s.scale.set(size, size, 1);
    root.add(s);
    return s;
  }

  function archShape(w, h, x = 0, y = 0) {
    const r = w / 2;
    const s = new THREE.Shape();
    s.moveTo(x - r, y);
    s.lineTo(x - r, y + h - r);
    s.absarc(x, y + h - r, r, PI, 0, true);
    s.lineTo(x + r, y);
    s.lineTo(x - r, y);
    return s;
  }

  function archCurve(w, h, y0 = 0) {
    const r = w / 2;
    const path = new THREE.CurvePath();
    path.add(new THREE.LineCurve3(V(-r, y0, 0), V(-r, y0 + h - r, 0)));
    path.add(new ArcCurve3(r, y0 + h - r));
    path.add(new THREE.LineCurve3(V(r, y0 + h - r, 0), V(r, y0, 0)));
    return path;
  }
  class ArcCurve3 extends THREE.Curve {
    constructor(r, cy) {
      super();
      this.r = r;
      this.cy = cy;
    }
    getPoint(t, target = new THREE.Vector3()) {
      const a = PI - t * PI;
      return target.set(Math.cos(a) * this.r, this.cy + Math.sin(a) * this.r, 0);
    }
  }

  /** Wall with an arched doorway cut out (doorway touches the floor). */
  function archWall(z, W, H, dw, dh, mat, depth = 0.5, trim = M.cream) {
    const r = dw / 2;
    const s = new THREE.Shape();
    s.moveTo(-W / 2, 0);
    s.lineTo(-r, 0);
    s.lineTo(-r, dh - r);
    s.absarc(0, dh - r, r, PI, 0, true);
    s.lineTo(r, 0);
    s.lineTo(W / 2, 0);
    s.lineTo(W / 2, H);
    s.lineTo(-W / 2, H);
    s.lineTo(-W / 2, 0);
    const m = add(new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false }), mat, [0, 0, z - depth]);
    // architrave band
    const t = 0.22;
    const f = new THREE.Shape();
    f.moveTo(-r - t, 0);
    f.lineTo(-r - t, dh - r);
    f.absarc(0, dh - r, r + t, PI, 0, true);
    f.lineTo(r + t, 0);
    f.lineTo(r, 0);
    f.lineTo(r, dh - r);
    f.absarc(0, dh - r, r, 0, PI, false);
    f.lineTo(-r, 0);
    add(new THREE.ExtrudeGeometry(f, { depth: depth + 0.1, bevelEnabled: false }), trim, [0, 0, z - depth - 0.05]);
    return m;
  }

  /** Box room from z0 (near) to z1 (far). */
  function room({ z0, z1, w, h, floor, wall, ceil, wallL, wallR }) {
    const L = z0 - z1;
    const zc = (z0 + z1) / 2;
    plane(w, L, floor, [0, 0, zc], [-PI / 2, 0, 0]);
    plane(w, L, ceil || wall, [0, h, zc], [PI / 2, 0, 0]);
    plane(L, h, wallL || wall, [-w / 2, h / 2, zc], [0, PI / 2, 0]);
    plane(L, h, wallR || wall, [w / 2, h / 2, zc], [0, -PI / 2, 0]);
  }

  function candle(x, y, z, h = 0.18, r = 0.05) {
    cyl(r, r, h, M.cream, [x, y + h / 2, z], undefined, 12);
    const f = halo('#ffd9a0', 0.09, [x, y + h + 0.05, z], 1, tex.flame);
    f.scale.set(0.05, 0.1, 1);
    const g = halo('#ff9a4a', 0.55, [x, y + h + 0.05, z], 0.35);
    anim.flames.push({ f, g, seed: Math.random() * 100, base: 0.55 });
  }

  function oliveTree(x, z, s = 1, y = 0) {
    cyl(0.42 * s, 0.32 * s, 0.75 * s, M.pot, [x, y + 0.375 * s, z]);
    cyl(0.035 * s, 0.05 * s, 1.3 * s, M.oakDark, [x, y + 1.3 * s, z], [0, 0, 0.08]);
    const geo = new THREE.IcosahedronGeometry(0.32 * s, 1);
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4;
      const rr = 0.15 + (i % 3) * 0.13;
      const m = add(geo, i % 2 ? M.olive : M.leaf, [x + Math.cos(a) * rr * s, y + (1.85 + Math.sin(i * 1.7) * 0.28) * s, z + Math.sin(a) * rr * s]);
      m.scale.setScalar(0.7 + (i % 4) * 0.12);
    }
  }

  function palm(x, z, h = 11, lean = 0.6, seed = 1, y = -0.54) {
    const r = (n) => Math.sin(seed * 12.9 + n * 78.2) * 0.5 + 0.5;
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8;
      pts.push(V(x + Math.sin(t * PI * 0.5) * lean, y + t * h, z + Math.sin(t * 2.1) * 0.15));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const trunkMat = std({ color: '#5b4a3c', roughness: 1 });
    // tapered trunk: stack of short cylinders
    for (let i = 0; i < 24; i++) {
      const t0 = i / 24;
      const p = curve.getPoint(t0 + 1 / 48);
      const tan = curve.getTangent(t0 + 1 / 48);
      const m = cyl(0.2 - t0 * 0.08, 0.22 - t0 * 0.08, h / 24 + 0.02, trunkMat, [p.x, p.y, p.z], undefined, 10);
      m.quaternion.setFromUnitVectors(V(0, 1, 0), tan);
    }
    const top = curve.getPoint(1);
    const frondMat = new THREE.MeshStandardMaterial({ color: '#3f4a2e', alphaMap: tex.frond, alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.95 });
    const n = 14;
    for (let i = 0; i < n; i++) {
      const len = 3.4 + r(i) * 1.2;
      const geo = new THREE.PlaneGeometry(1.05, len, 1, 12);
      const pos = geo.attributes.position;
      for (let k = 0; k < pos.count; k++) {
        const v = (pos.getY(k) + len / 2) / len; // 0 at base → 1 tip
        pos.setY(k, v * len);
        pos.setZ(k, -Math.pow(v, 2) * len * (0.45 + r(i + 3) * 0.25));
        pos.setX(k, pos.getX(k) * (1 - v * 0.2));
      }
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, frondMat);
      const g = new THREE.Group();
      g.position.copy(top);
      g.rotation.y = (i / n) * PI * 2 + r(i) * 0.4;
      m.rotation.x = -PI / 2 + 0.35 + r(i + 7) * 0.5;
      g.add(m);
      root.add(g);
    }
    // coconuts cluster
    const nut = new THREE.SphereGeometry(0.16, 10, 8);
    for (let i = 0; i < 4; i++) add(nut, M.pot, [top.x + Math.cos(i * 1.6) * 0.22, top.y - 0.3, top.z + Math.sin(i * 1.6) * 0.22]);
  }

  // ── Sky & sea ────────────────────────────────────────────
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(900, 48, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: { uTime: { value: 0 }, uSun: { value: V(0.08, 0.045, -1).normalize() } },
      vertexShader: `varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
      fragmentShader: `
        varying vec3 vDir; uniform vec3 uSun; uniform float uTime;
        vec3 c(float r,float g,float b){ return vec3(r,g,b)/255.; }
        void main(){
          float y = vDir.y;
          vec3 col = mix(c(255.,146.,92.), c(226.,104.,104.), smoothstep(0.0,0.1,y));
          col = mix(col, c(132.,76.,118.), smoothstep(0.08,0.28,y));
          col = mix(col, c(52.,46.,92.), smoothstep(0.24,0.55,y));
          col = mix(col, c(20.,22.,48.), smoothstep(0.5,1.0,y));
          col = mix(col, c(60.,40.,50.), smoothstep(0.0,-0.08,y));
          float d = max(dot(vDir, uSun), 0.);
          col += c(255.,140.,80.) * pow(d, 16.) * .4 + c(255.,200.,150.) * pow(d, 260.) * .7;
          col += vec3(1.,.93,.8) * smoothstep(.9993,.9997,d) * 3.;
          // thin streaky clouds near the horizon
          float band = smoothstep(.02,.06,y) * smoothstep(.2,.08,y);
          float n = sin(vDir.x*22. + sin(vDir.z*9.)*2. + uTime*.01) * sin(vDir.x*7.3 - vDir.z*13.);
          col = mix(col, c(250.,160.,150.)*1.08, band * smoothstep(.35,.9,n) * .5);
          gl_FragColor = vec4(col, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    })
  );
  scene.add(sky);

  const sea = new THREE.Mesh(
    new THREE.PlaneGeometry(2400, 1400, 1, 1),
    new THREE.ShaderMaterial({
      fog: false,
      uniforms: { uTime: { value: 0 } },
      vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
      fragmentShader: `
        varying vec3 vW; uniform float uTime;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
        void main(){
          float dist = clamp((-vW.z - 118.) / 700., 0., 1.);
          vec3 deep = vec3(.07,.07,.13), far = vec3(.78,.42,.38);
          vec3 col = mix(deep, far, pow(dist, .55));
          float path = exp(-pow(vW.x / (8. + dist * 140.), 2.));
          vec2 g = floor(vec2(vW.x * 1.6, vW.z * 4.) + vec2(0., uTime * 1.5));
          float sp = step(.965 - path * .06, h(g)) * path;
          col += vec3(1.,.72,.48) * (sp * 1.4 + path * .16 * (1. - dist * .5));
          gl_FragColor = vec4(col,1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    })
  );
  sea.rotation.x = -PI / 2;
  sea.position.set(0, -9, -820);
  scene.add(sea);
  anim.water.push(sea.material);

  // ── 0 · STREET & FACADE (z > 0) ──────────────────────────
  {
    const yS = -0.54;
    plane(260, 120, std({ color: '#2b2523', roughness: 0.92 }), [0, yS - 0.16, 60], [-PI / 2, 0, 0]);
    plane(80, 6, surf(tex.stoneTile, 40, 3, { color: '#b8ab99' }), [0, yS, 4.6], [-PI / 2, 0, 0]);
    box(80, 0.16, 0.25, std({ color: '#9b9083', roughness: 0.9 }), [0, yS - 0.08, 7.6]);
    const yellow = std({ color: '#c9a24a', roughness: 0.7 });
    box(120, 0.01, 0.08, yellow, [0, yS - 0.155, 21.4]);
    box(120, 0.01, 0.08, yellow, [0, yS - 0.155, 21.62]);

    // steps with LED noses
    const stepMat = surf(tex.stone, 3, 0.3);
    [
      [0, 0, 0.6, 1.4],
      [-0.18, 1.4, 1.85, 0],
      [-0.36, 1.85, 2.3, 0],
    ].forEach(([y, za, zb], i) => {
      box(8.4 - i * 0.6, 0.18, i === 0 ? 1.4 : 0.45, stepMat, [0, y - 0.09, i === 0 ? 0.7 : za + 0.225]);
    });
    box(7.8, 0.025, 0.02, M.ledWarm, [0, -0.2, 1.41]);
    box(7.2, 0.025, 0.02, M.ledWarm, [0, -0.38, 1.86]);

    // facade with arched door + windows
    const W = 36;
    const H = 11.2;
    const dw = 4.4;
    const dh = 6.3;
    const s = new THREE.Shape();
    const r = dw / 2;
    s.moveTo(-W / 2, yS);
    s.lineTo(-r, yS);
    s.lineTo(-r, 0);
    s.lineTo(-r, dh - r);
    s.absarc(0, dh - r, r, PI, 0, true);
    s.lineTo(r, yS);
    s.lineTo(W / 2, yS);
    s.lineTo(W / 2, H);
    s.lineTo(-W / 2, H);
    s.lineTo(-W / 2, yS);
    const winLow = [-8.6, 8.6];
    const winHigh = [-12.6, -5.6, 5.6, 12.6];
    winLow.forEach((x) => s.holes.push(archShape(3.6, 4.8, x, 0.9)));
    winHigh.forEach((x) => s.holes.push(archShape(1.7, 2.5, x, 7.6)));
    const stucco = surf(tex.plaster, W / 4, H / 4, { color: '#efe4d3' });
    add(new THREE.ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: false }), stucco, [0, 0, -0.6]);

    // reveals (inner sides of openings) look solid via a back panel per window
    const winGlow = new THREE.MeshBasicMaterial({
      map: TX.gradient([[0, '#ffd7a1'], [0.6, '#f2a868'], [1, '#c06d3d']]),
      color: new THREE.Color(1.15, 0.9, 0.72),
      toneMapped: false,
    });
    winLow.forEach((x) => {
      add(new THREE.ShapeGeometry(archShape(3.6, 4.8, x, 0.9)), winGlow, [0, 0, -0.7]);
      // mullions
      box(0.05, 4.8, 0.05, M.dark, [x, 3.3, -0.55]);
      box(3.6, 0.05, 0.05, M.dark, [x, 2.9, -0.55]);
      box(4.0, 0.12, 0.5, surf(tex.stone, 1, 0.2), [x, 0.86, 0.05]);
      halo('#ffb070', 5, [x, 3.2, 0.4], 0.06, tex.glowSoft);
    });
    const winDim = new THREE.MeshBasicMaterial({
      map: TX.gradient([[0, '#f6c690'], [1, '#9c5a36']]),
      color: new THREE.Color(0.8, 0.62, 0.5),
      toneMapped: false,
    });
    winHigh.forEach((x) => {
      add(new THREE.ShapeGeometry(archShape(1.7, 2.5, x, 7.6)), winDim, [0, 0, -0.7]);
      box(0.04, 2.5, 0.04, M.dark, [x, 8.85, -0.55]);
    });

    // cornice + under-cornice LED wash
    box(W + 0.8, 0.5, 1.2, stucco, [0, H + 0.05, 0.1]);
    box(W + 0.4, 0.06, 0.04, M.ledWarm, [0, H - 0.22, 0.65]);
    box(W, 0.06, 0.9, stucco, [0, 6.95, 0.25]); // string course
    box(W - 1, 0.03, 0.03, M.ledWarm, [0, 6.9, 0.69]);

    // door frame trim
    const t = 0.28;
    const f = new THREE.Shape();
    f.moveTo(-r - t, -0.0);
    f.lineTo(-r - t, dh - r);
    f.absarc(0, dh - r, r + t, PI, 0, true);
    f.lineTo(r + t, 0);
    f.lineTo(r, 0);
    f.lineTo(r, dh - r);
    f.absarc(0, dh - r, r, 0, PI, false);
    f.lineTo(-r, 0);
    add(new THREE.ExtrudeGeometry(f, { depth: 0.75, bevelEnabled: false }), surf(tex.stone, 0.6, 0.6), [0, 0, -0.65]);

    // doors: two leaves hinged at the jambs + fixed transom
    const leafW = r;
    const leafH = dh - r;
    const mk = (side) => {
      const pivot = new THREE.Group();
      pivot.position.set(side * -r, 0, -0.15);
      const g = new THREE.Group();
      g.position.x = (side * leafW) / 2;
      pivot.add(g);
      const oak = surf(tex.oakDark, 0.6, 1.5);
      box(0.1, leafH, 0.08, oak, [(-side * leafW) / 2 + side * 0.05, leafH / 2, 0], undefined, g);
      box(0.1, leafH, 0.08, oak, [(side * leafW) / 2 - side * 0.05, leafH / 2, 0], undefined, g);
      box(leafW, 0.12, 0.08, oak, [0, 0.06, 0], undefined, g);
      box(leafW, 0.1, 0.08, oak, [0, leafH - 0.05, 0], undefined, g);
      box(leafW, 0.06, 0.06, oak, [0, leafH * 0.42, 0], undefined, g);
      plane(leafW - 0.18, leafH - 0.2, M.glass, [0, leafH / 2, 0], undefined, g);
      box(0.03, 0.9, 0.06, M.brass, [(-side * leafW) / 2 + side * 0.28, 1.1, 0.09], undefined, g);
      root.add(pivot);
      return pivot;
    };
    anim.doors = { L: mk(-1), R: mk(1) };
    const transom = add(new THREE.CircleGeometry(r - 0.05, 32, 0, PI), M.glass, [0, dh - r, -0.15]);
    box(dw, 0.08, 0.08, surf(tex.oakDark, 1, 0.1), [0, dh - r, -0.15]);
    transom.renderOrder = 2;

    // sign: TOTI wordmark, backlit
    const logoTex = TX.logoTexture(
      LOGO_PATHS.map((p) => ({ d: p.d, fill: p.part === 'sun' ? '#c9a46a' : '#2b231d' })),
      LOGO_VB
    );
    const sw = 3.9;
    const sh = sw * (logoTex.image.height / logoTex.image.width);
    plane(sw, sh, new THREE.MeshStandardMaterial({ map: logoTex, transparent: true, roughness: 0.4, metalness: 0.4 }), [0, 7.95, 0.14]);
    // backlight: blurred copy of the letters glowing on the wall
    for (let i = 0; i < 6; i++) {
      const m = new THREE.MeshBasicMaterial({ map: TX.logoTexture(LOGO_PATHS.map((p) => ({ d: p.d, fill: '#ffffff' })), LOGO_VB, { pad: 90 }), transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, color: new THREE.Color(2.2, 1.4, 0.7) });
      const k = 1 + i * 0.035;
      plane(sw * k * 1.17, sh * k * 1.45, m, [0, 7.95, 0.04 + i * 0.002]);
    }
    halo('#ff9a4a', 6.5, [0, 7.95, 0.02], 0.12, tex.glowSoft);

    // sconces
    [-3.6, 3.6].forEach((x) => {
      box(0.22, 0.6, 0.18, M.brass, [x, 3.9, 0.09]);
      halo('#ffc27a', 0.32, [x, 3.6, 0.25], 0.8);
      halo('#ff9d55', 2.2, [x, 3.9, 0.1], 0.16, tex.glowSoft);
      light('#ffb36b', 5, [x, 3.7, 0.6], 7);
    });
    light('#ffb36b', 9, [-10, 10.4, 1.0], 9);
    light('#ffb36b', 9, [10, 10.4, 1.0], 9);
    light('#ffc285', 5, [0, 9.2, 1.2], 6);
    light('#ffa560', 6, [0, 0.4, 2.2], 6);

    // planters & palms
    oliveTree(-3.6, 1.0, 1.15, 0);
    oliveTree(3.6, 1.0, 1.15, 0);
    [-5.4, 5.4].forEach((x) => {
      box(1.2, 0.6, 1.2, M.pot, [x, yS + 0.3, 3.4]);
      for (let i = 0; i < 6; i++) add(new THREE.IcosahedronGeometry(0.38, 1), M.leaf, [x + Math.cos(i) * 0.3, yS + 0.8 + (i % 2) * 0.2, 3.4 + Math.sin(i) * 0.3]);
    });
    palm(-11.5, 5.2, 12.5, -0.9, 1);
    palm(11.5, 5.2, 12, 0.8, 2);
    palm(-19, 5.6, 13.5, -1.2, 3);
    palm(19.5, 5.6, 13, 1.1, 4);
    palm(-27, 6.5, 11, -0.6, 5);
    palm(27, 6.5, 11.5, 0.6, 6);

    // neighbouring Art Deco buildings
    const deco = (x, w, h, col, neon) => {
      const m = std({ color: col, roughness: 0.9 });
      box(w, h, 10, m, [x, yS + h / 2, -5.2]);
      for (let i = 1; i < 4; i++) box(w + 0.3, 0.22, 0.4, m, [x, yS + i * (h / 4), 0]);
      box(0.12, h * 0.7, 0.12, glowMat(neon, 3), [x + (x > 0 ? -w / 2 + 1 : w / 2 - 1), yS + h * 0.55, 0.05]);
      halo(neon, 5, [x + (x > 0 ? -w / 2 + 1 : w / 2 - 1), yS + h * 0.55, 0.3], 0.18, tex.glowSoft);
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 2; j++)
          plane(1.2, 1.6, winDim, [x + (j - 0.5) * (w / 2.2), yS + 2.5 + i * (h / 3.6), 0.02]);
    };
    deco(-28.5, 21, 15, '#a9cbbd', '#6fe6d6');
    deco(28.5, 21, 13.5, '#e8b0a5', '#ff7aa8');
    box(2, 9, 6, M.dark, [-18.9, yS + 4.5, -3.5]);
    box(2, 9, 6, M.dark, [18.9, yS + 4.5, -3.5]);

    const hemi = new THREE.HemisphereLight('#f7b49a', '#2a201e', 0.42);
    root.add(hemi);
  }

  // ── 1 · CAFÉ  (z 0 → -24) ────────────────────────────────
  {
    const z0 = -0.6;
    const z1 = -24;
    const w = 14;
    const h = 6;
    room({
      z0,
      z1,
      w,
      h,
      floor: surf(tex.stoneTile, 3.5, 6, { roughness: 0.82 }),
      wall: surf(tex.plaster, 6, 1.5, { color: '#efe4d4' }),
      ceil: surf(tex.plaster, 3, 5, { color: '#e6dccd' }),
    });
    // cove LEDs along ceiling
    box(0.04, 0.04, 23, M.ledWarm, [-6.9, h - 0.25, (z0 + z1) / 2]);
    box(0.04, 0.04, 23, M.ledWarm, [6.9, h - 0.25, (z0 + z1) / 2]);
    box(0.35, 0.3, 23.4, surf(tex.plaster, 1, 6), [-6.85, h - 0.1, (z0 + z1) / 2]);
    box(0.35, 0.3, 23.4, surf(tex.plaster, 1, 6), [6.85, h - 0.1, (z0 + z1) / 2]);

    // curved bar: stadium plan, fluted travertine front, oak top
    const cx = -4.4;
    const za = -8.6;
    const zb = -17.4;
    const depth = 1.15;
    const stadium = (wx, lz) => {
      const s = new THREE.Shape();
      const rr = wx / 2;
      s.moveTo(-rr, -lz / 2 + rr);
      s.lineTo(-rr, lz / 2 - rr);
      s.absarc(0, lz / 2 - rr, rr, PI, 0, true);
      s.lineTo(rr, -lz / 2 + rr);
      s.absarc(0, -lz / 2 + rr, rr, 0, PI, true);
      return s;
    };
    const L = za - zb;
    add(new THREE.ExtrudeGeometry(stadium(depth, L), { depth: 1.02, bevelEnabled: false }), surf(tex.stone, 0.6, 0.6), [cx, 0, (za + zb) / 2], [-PI / 2, 0, 0]);
    add(new THREE.ExtrudeGeometry(stadium(depth + 0.16, L + 0.16), { depth: 0.07, bevelSegments: 2, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015 }), surf(tex.oak, 0.4, 2, { roughness: 0.5 }), [cx, 1.02, (za + zb) / 2], [-PI / 2, 0, 0]);
    // fluting
    const fl = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.045, 1.0, 10), surf(tex.stone, 0.2, 1), 80);
    const dm = new THREE.Object3D();
    let n = 0;
    for (let z = za - depth / 2; z > zb + depth / 2; z -= 0.1) {
      dm.position.set(cx + depth / 2 + 0.01, 0.5, z);
      dm.updateMatrix();
      fl.setMatrixAt(n++, dm.matrix);
      if (n >= 80) break;
    }
    fl.count = n;
    root.add(fl);
    box(0.02, 0.02, L - 1.2, M.ledWarm, [cx + depth / 2 + 0.06, 0.04, (za + zb) / 2]); // kick LED

    // espresso machine + grinder + pastry case
    box(0.55, 0.42, 0.85, M.alu, [cx - 0.1, 1.3, -11.4]);
    box(0.56, 0.06, 0.86, M.brass, [cx - 0.1, 1.53, -11.4]);
    [-11.15, -11.65].forEach((z) => cyl(0.05, 0.05, 0.12, M.brass, [cx + 0.2, 1.17, z]));
    cyl(0.11, 0.08, 0.45, M.dark, [cx - 0.1, 1.33, -12.4]);
    cyl(0.12, 0.05, 0.16, M.glass, [cx - 0.1, 1.62, -12.4]);
    box(0.6, 0.38, 1.6, M.glass, [cx, 1.28, -14.8]).renderOrder = 3;
    box(0.58, 0.02, 1.55, M.ledWarm, [cx, 1.1, -14.8]);
    const pastry = std({ color: '#c98a4a', roughness: 0.6 });
    for (let i = 0; i < 6; i++) {
      const m = add(new THREE.SphereGeometry(0.09, 12, 8), pastry, [cx + (i % 2 ? 0.12 : -0.12), 1.15, -14.2 - Math.floor(i / 2) * 0.42]);
      m.scale.set(1.3, 0.6, 1);
    }
    // cups stack
    for (let i = 0; i < 5; i++) cyl(0.05, 0.04, 0.08, M.cream, [cx - 0.35, 1.13 + i * 0.075, -10.2]);

    // pendants above the bar
    [-10.3, -13, -15.7].forEach((z) => {
      cyl(0.006, 0.006, 2.1, M.dark, [cx, h - 1.05, z], undefined, 4);
      add(new THREE.SphereGeometry(0.32, 24, 12, 0, PI * 2, 0, PI / 2), M.brass, [cx, h - 2.1, z]).material.side = THREE.DoubleSide;
      add(new THREE.SphereGeometry(0.1, 12, 8), M.bulb, [cx, h - 2.14, z]);
      halo('#ffb870', 1.6, [cx, h - 2.3, z], 0.35);
    });
    light('#ffbe80', 14, [cx, 3.6, -13], 9);

    // back shelves with jars
    const shelfZ = -13;
    [1.55, 2.25, 2.95].forEach((y) => {
      box(0.38, 0.05, 7, surf(tex.oak, 0.2, 2), [-6.79, y, shelfZ]);
      box(0.02, 0.02, 6.8, M.ledWarm, [-6.65, y - 0.035, shelfZ]);
    });
    const jarGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.26, 14);
    const jars = [M.cream, M.sage, M.terracotta, M.cream];
    for (let row = 0; row < 3; row++)
      for (let i = 0; i < 16; i++) {
        if ((i * 7 + row * 3) % 5 === 0) continue;
        add(jarGeo, jars[(i + row) % 4], [-6.78, 1.58 + row * 0.7 + 0.13, shelfZ - 3.2 + i * 0.42]);
      }
    halo('#ffb060', 4, [-6.6, 2.2, shelfZ], 0.12, tex.glowSoft);

    // small backlit logo on the back wall behind bar
    const lt = TX.logoTexture(LOGO_PATHS.map((p) => ({ d: p.d, fill: p.part === 'sun' ? '#c9a46a' : '#2a2420' })), LOGO_VB);
    plane(1.5, 1.5 * (lt.image.height / lt.image.width), new THREE.MeshStandardMaterial({ map: lt, transparent: true, roughness: 0.6 }), [-6.95, 3.9, shelfZ], [0, PI / 2, 0]);

    // lounge: banquette + arched niches + tables + chairs
    rbox(0.9, 0.46, 15, 0.08, M.linen, [6.4, 0.23, -12]);
    rbox(0.25, 0.7, 15, 0.1, M.linen, [6.85, 0.75, -12]);
    for (let i = 0; i < 3; i++) {
      const z = -6.8 - i * 5.2;
      add(new THREE.ShapeGeometry(archShape(2.3, 3.0, 0, 0)), surf(tex.plaster, 1, 1, { color: '#e4d2bb' }), [6.98, 1.5, z], [0, -PI / 2, 0]);
      box(0.02, 0.02, 2.0, M.ledWarm, [6.94, 1.52, z]);
      halo('#ffad66', 3, [6.8, 2.6, z], 0.13, tex.glowSoft);
      // table + two chairs
      const tz = z;
      cyl(0.48, 0.48, 0.05, surf(tex.stone, 0.4, 0.4), [4.6, 0.74, tz]);
      cyl(0.06, 0.22, 0.72, M.dark, [4.6, 0.36, tz]);
      rbox(0.72, 0.7, 0.7, 0.22, std({ color: '#e7dccb', roughness: 1 }), [3.3, 0.35, tz], [0, 0.4, 0]);
      cyl(0.04, 0.03, 0.09, M.cream, [4.45, 0.81, tz + 0.1]);
      add(new THREE.SphereGeometry(0.06, 10, 6), M.sage, [4.75, 0.8, tz - 0.12]).scale.set(1, 0.5, 1);
    }
    light('#ffc290', 10, [4.5, 3.8, -8], 10);
    light('#ffc290', 10, [4.5, 3.8, -17], 10);
    oliveTree(-5.6, -3.2, 1.3);
    oliveTree(5.4, -3.0, 1.2);
    oliveTree(5.6, -21.8, 1.25);
    light('#ffd2a0', 4, [0, 5.2, -3], 10);

    archWall(-24, 14, 6, 3.6, 4.6, surf(tex.plaster, 3.5, 1.5, { color: '#ebe0cf' }));
  }

  // ── 2 · PILATES  (z -24.5 → -50) ─────────────────────────
  {
    const z0 = -24.5;
    const z1 = -50;
    const w = 14;
    const h = 6;
    room({
      z0,
      z1,
      w,
      h,
      floor: surf(tex.oak, 3, 6, { roughness: 0.78, color: '#f0dfc6' }),
      wall: surf(tex.plaster, 6, 1.5, { color: '#ece0cd' }),
      ceil: surf(tex.plaster, 3, 5, { color: '#ebe2d6' }),
    });
    // recessed ceiling downlights
    for (let z = -28; z > -48; z -= 4) for (const x of [-3.5, 3.5]) {
      add(new THREE.CircleGeometry(0.09, 16), M.bulb, [x, h - 0.01, z], [PI / 2, 0, 0]);
      halo('#ffe0b8', 0.9, [x, h - 0.08, z], 0.25);
    }
    // arched mirrors with LED outline, left wall
    const mw = 2.3;
    const mh = 4.3;
    const arcPath = archCurve(mw, mh, 0);
    const ledTube = new THREE.TubeGeometry(arcPath, 80, 0.025, 6, false);
    [-28.4, -33.2, -38, -42.8].forEach((z) => {
      add(new THREE.ShapeGeometry(archShape(mw, mh, 0, 0)), M.mirror, [-6.97, 0.25, z], [0, PI / 2, 0]);
      add(ledTube, M.ledWhite, [-6.93, 0.25, z], [0, PI / 2, 0]);
      halo('#ffe0bc', 3.8, [-6.7, 2.6, z], 0.14, tex.glowSoft);
    });
    // tall windows on the right with sunset "outside"
    const sunsetPane = new THREE.MeshBasicMaterial({
      map: TX.gradient([[0, '#6b5b86'], [0.45, '#e5977f'], [0.72, '#ffc389'], [1, '#ffcf9a']]),
      color: new THREE.Color(1.25, 1.15, 1.05),
      toneMapped: false,
    });
    [-29.5, -36, -42.5].forEach((z) => {
      add(new THREE.ShapeGeometry(archShape(2.6, 4.6, 0, 0)), sunsetPane, [6.97, 0.6, z], [0, -PI / 2, 0]);
      box(0.06, 4.6, 0.06, M.dark, [6.93, 2.9, z]);
      box(0.06, 0.06, 2.6, M.dark, [6.93, 2.4, z]);
      box(0.06, 0.06, 2.6, M.dark, [6.93, 3.8, z]);
      // light shaft falling onto the floor
      halo('#ffb38a', 4.5, [6.4, 2.6, z], 0.1, tex.glowSoft);
      light('#ffb38a', 7, [5.8, 3.6, z], 8);
    });
    // reformers (shared geometries)
    const reformer = (x, z) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      box(0.72, 0.16, 2.5, M.whiteFrame, [0, 0.34, 0], undefined, g);
      [-1.1, 1.1].forEach((dz) => [-0.3, 0.3].forEach((dx) => box(0.08, 0.26, 0.08, M.whiteFrame, [dx, 0.13, dz], undefined, g)));
      box(0.04, 0.03, 2.3, M.alu, [-0.24, 0.43, 0], undefined, g);
      box(0.04, 0.03, 2.3, M.alu, [0.24, 0.43, 0], undefined, g);
      rbox(0.6, 0.1, 0.78, 0.03, M.dark, [0, 0.5, 0.25], undefined, g);
      rbox(0.22, 0.14, 0.12, 0.04, M.dark, [-0.16, 0.6, 0.6], undefined, g);
      rbox(0.22, 0.14, 0.12, 0.04, M.dark, [0.16, 0.6, 0.6], undefined, g);
      const bar = new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([V(-0.34, 0.35, -1.05), V(-0.34, 0.85, -1.15), V(0.34, 0.85, -1.15), V(0.34, 0.35, -1.05)], false, 'catmullrom', 0.05),
        24,
        0.02,
        8
      );
      add(bar, M.dark, [0, 0, 0], undefined, g);
      for (let i = 0; i < 5; i++) cyl(0.012, 0.012, 0.4, M.brass, [-0.2 + i * 0.1, 0.42, -0.65], [PI / 2, 0, 0], 6, g);
      root.add(g);
    };
    [-29, -33, -37, -41, -45].forEach((z, i) => {
      reformer(-3.2, z);
      if (i < 4) reformer(3.4, z - 1.2);
    });
    // props: rolled mats + soft balls
    for (let i = 0; i < 4; i++) cyl(0.09, 0.09, 0.62, M.sage, [5.9, 0.09 + 0.18 * (i % 2), -46.5 + i * 0.22], [0, 0, PI / 2]);
    for (let i = 0; i < 3; i++) add(new THREE.SphereGeometry(0.11, 14, 10), i % 2 ? M.terracotta : M.cream, [5.6 - i * 0.26, 0.11, -47.6]);
    oliveTree(-5.8, -47.6, 1.25);
    oliveTree(5.9, -26.0, 1.2);
    light('#ffe4c4', 8, [0, 4.1, -30], 12);
    light('#ffe4c4', 8, [0, 4.1, -42], 12);

    archWall(-50, 14, 6, 3.4, 4.4, surf(tex.plaster, 3.5, 1.5, { color: '#ebe0cf' }), 0.5, surf(tex.oak, 0.5, 0.5));
  }

  // ── 3 · SAUNA (z -50.5 → -66) ────────────────────────────
  {
    const z0 = -50.5;
    const z1 = -66;
    const w = 9.6;
    const h = 4.4;
    const wood = (rx, ry, rot = true) => {
      const m = surf(tex.hinoki, rx, ry, { roughness: 0.75 });
      if (rot) {
        m.map.center.set(0.5, 0.5);
        m.map.rotation = PI / 2;
      }
      return m;
    };
    const L = z0 - z1;
    const zc = (z0 + z1) / 2;
    // walls rotated so the slats run horizontally
    plane(w, L, wood(4, 2), [0, 0, zc], [-PI / 2, 0, 0]);
    plane(w, L, wood(4, 2), [0, h, zc], [PI / 2, 0, 0]);
    plane(L, h, wood(1.4, 3.5), [-w / 2, h / 2, zc], [0, PI / 2, 0]);
    plane(L, h, wood(1.4, 3.5), [w / 2, h / 2, zc], [0, -PI / 2, 0]);
    // tiered benches both sides with amber LEDs under each tier
    [-1, 1].forEach((side) => {
      const xw = side * (w / 2);
      box(1.5, 0.08, L - 1.2, wood(0.5, 3), [xw - side * 0.75, 0.48, zc]);
      box(1.0, 0.08, L - 1.2, wood(0.4, 3), [xw - side * 0.5, 1.05, zc]);
      box(1.0, 0.57, L - 1.2, wood(0.4, 1), [xw - side * 0.5, 0.76, zc]);
      box(0.03, 0.03, L - 1.4, M.ledAmber, [xw - side * 1.48, 0.42, zc]);
      box(0.03, 0.03, L - 1.4, M.ledAmber, [xw - side * 0.98, 0.99, zc]);
      box(0.03, 0.03, L - 1.4, M.ledAmber, [xw - side * 0.04, 2.2, zc]);
      for (let z = z0 - 2; z > z1 + 1; z -= 3) halo('#ff7a2a', 3.2, [xw - side * 1.2, 0.5, z], 0.16, tex.glowSoft);
    });
    // stove with stones
    box(0.9, 0.9, 0.9, M.dark, [-2.6, 0.45, -64.6]);
    const rock = new THREE.IcosahedronGeometry(0.13, 0);
    const rockMat = std({ color: '#3b3632', roughness: 0.9, flatShading: true, emissive: '#5a1d05', emissiveIntensity: 0.6 });
    for (let i = 0; i < 26; i++) add(rock, rockMat, [-2.6 + ((i % 5) - 2) * 0.16, 0.98 + Math.floor(i / 10) * 0.1, -64.6 + (Math.floor(i / 5) % 5 - 2) * 0.16], [i, i * 2, 0]);
    halo('#ff5a1a', 2.4, [-2.6, 1.1, -64.4], 0.4);
    light('#ff7a30', 18, [-2.6, 1.6, -63.8], 10);
    light('#ff8d45', 10, [2.5, 3.6, -55], 9);
    light('#ff8d45', 10, [-2.5, 3.6, -60], 9);
    // towels + bucket
    rbox(0.6, 0.06, 0.5, 0.03, M.linen, [3.9, 1.12, -58], [0, 0.2, 0]);
    rbox(0.6, 0.06, 0.5, 0.03, M.sage, [-3.8, 0.55, -54], [0, -0.3, 0]);
    cyl(0.16, 0.13, 0.25, wood(0.3, 0.3), [2.3, 0.64, -63.6]);
    // steam
    const N = mobile ? 70 : 160;
    const pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 8;
      pos[i * 3 + 1] = Math.random() * h;
      pos[i * 3 + 2] = z0 - Math.random() * L;
    }
    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const steam = new THREE.Points(
      pg,
      new THREE.PointsMaterial({ map: tex.glow, size: 2.2, color: '#ffd7b0', transparent: true, opacity: 0.07, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    root.add(steam);
    anim.steam = { mesh: steam, z0, L, h };

    // the pilates-side wall covers the larger cross-section; this one exits to the spa
    archWall(-66, 14, 6, 2.6, 3.4, wood(3, 1.5), 0.5, surf(tex.oakDark, 0.5, 0.5));
  }

  // ── 4 · SPA (z -66.5 → -90) ──────────────────────────────
  {
    const z0 = -66.5;
    const z1 = -90;
    const w = 14;
    const h = 5.4;
    room({
      z0,
      z1,
      w,
      h,
      floor: surf(tex.stoneDark, 3.5, 6, { roughness: 0.6 }),
      wall: surf(tex.stoneGrey, 4, 1.5, { color: '#cfc5b6' }),
      ceil: surf(tex.plaster, 3, 5, { color: '#5a524a' }),
    });
    box(0.06, 0.03, 22, M.ledWhite, [0.2, h - 0.02, (z0 + z1) / 2]); // linear slot
    // pool: raised coping + water shader
    const px0 = -6.2;
    const px1 = -0.6;
    const pz0 = -69;
    const pz1 = -87.5;
    const pw = px1 - px0;
    const pl = pz0 - pz1;
    const cop = surf(tex.stone, 1, 4, { color: '#ddd1bf' });
    box(pw + 0.6, 0.36, 0.3, cop, [(px0 + px1) / 2, 0.18, pz0 + 0.15]);
    box(pw + 0.6, 0.36, 0.3, cop, [(px0 + px1) / 2, 0.18, pz1 - 0.15]);
    box(0.3, 0.36, pl, cop, [px1 + 0.15, 0.18, (pz0 + pz1) / 2]);
    const water = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 } },
      vertexShader: `varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 w = modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position = projectionMatrix*viewMatrix*w; }`,
      fragmentShader: `
        varying vec2 vUv; varying vec3 vW; uniform float uTime;
        void main(){
          vec2 p = vW.xz * 1.3;
          float t = uTime * .55;
          float c = 0.;
          c += sin(p.x*2.1 + t + sin(p.y*1.7 + t*.7)*1.3);
          c += sin(p.y*2.6 - t*1.1 + sin(p.x*1.4 - t)*1.1);
          c += sin((p.x+p.y)*1.7 + t*.8);
          c = pow(abs(c) / 3., 3.0);
          vec3 deep = vec3(.03,.1,.11), light = vec3(.3,.55,.52);
          float edge = smoothstep(0., .08, vUv.x) * smoothstep(0., .08, 1.-vUv.x) * smoothstep(0., .02, vUv.y) * smoothstep(0., .02, 1.-vUv.y);
          vec3 col = mix(deep * .5, deep, edge) + light * c * .75 * edge + vec3(1.,.75,.5) * .025;
          gl_FragColor = vec4(col, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    plane(pw, pl, water, [(px0 + px1) / 2, 0.28, (pz0 + pz1) / 2], [-PI / 2, 0, 0]);
    anim.water.push(water);
    for (let z = pz0 - 2; z > pz1 + 1; z -= 6) light('#5fd0c2', 3, [(px0 + px1) / 2, 0.5, z], 5);
    // candles along the coping
    for (let z = pz0 - 1; z > pz1; z -= 1.7) candle(px1 + 0.15, 0.36, z, 0.14 + Math.random() * 0.12, 0.045);
    // cascade on the far wall above the pool
    const fall = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 } },
      vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `varying vec2 vUv; uniform float uTime;
        float h(float x){ return fract(sin(x*91.7)*437.5); }
        void main(){
          float col = floor(vUv.x*140.);
          float sp = h(col) * .6 + .4;
          float s = fract(vUv.y*3. + uTime*sp*.9 + h(col+3.)*4.);
          float a = pow(s, 6.) * (.12 + h(col+9.)*.3) * smoothstep(0.,.2,vUv.x) * smoothstep(1.,.8,vUv.x) * smoothstep(0.,.15,vUv.y);
          gl_FragColor = vec4(vec3(.7,.9,.88)*a, a);
        }`,
    });
    plane(3.6, 4.8, surf(tex.stoneDark, 1, 1.4, { color: '#5b544c', roughness: 0.3 }), [-3.4, 2.6, -89.96]);
    plane(3.4, 4.6, fall, [-3.4, 2.6, -89.92]);
    anim.water.push(fall);
    halo('#8fe3d6', 5, [-3.4, 1.6, -89.4], 0.12, tex.glowSoft);
    // loungers
    for (let i = 0; i < 3; i++) {
      const z = -71 - i * 5;
      rbox(0.8, 0.32, 2.0, 0.08, M.cream, [5.2, 0.3, z]);
      rbox(0.78, 0.5, 0.18, 0.06, M.cream, [5.2, 0.65, z - 0.95], [-0.4, 0, 0]);
      rbox(0.5, 0.06, 0.4, 0.03, M.sage, [5.2, 0.5, z + 0.4]);
      candle(6.4, 0, z + 1.4, 0.3, 0.07);
      candle(6.55, 0, z + 1.6, 0.2, 0.06);
    }
    // arched niches on the right wall
    [-72, -80, -88].forEach((z) => {
      add(new THREE.ShapeGeometry(archShape(1.6, 2.6, 0, 0)), surf(tex.stone, 0.5, 0.8, { color: '#bfb3a2' }), [6.98, 1.3, z], [0, -PI / 2, 0]);
      box(0.02, 0.02, 1.4, M.ledWarm, [6.93, 1.32, z]);
      halo('#ffbe80', 2.6, [6.8, 2.2, z], 0.12, tex.glowSoft);
    });
    light('#ffc58c', 5, [4.2, 4.0, -74], 9);
    light('#ffc58c', 5, [4.2, 4.0, -84], 9);
    oliveTree(5.9, -88.6, 1.2);

    archWall(-90, 14, 6, 2.8, 3.6, surf(tex.stoneGrey, 3.5, 1.5, { color: '#cfc5b6' }));
  }

  // ── 5 · MASSAGE (z -90.5 → -106) ─────────────────────────
  {
    const z0 = -90.5;
    const z1 = -106;
    const w = 10;
    const h = 4.4;
    room({
      z0,
      z1,
      w,
      h,
      floor: surf(tex.oakDark, 2.5, 4, { roughness: 0.8, color: '#a48a76' }),
      wall: surf(tex.plaster, 3, 1.2, { color: '#d6bba6' }),
      ceil: surf(tex.plaster, 2, 3, { color: '#8f7462' }),
    });
    // table
    const tx = -2.1;
    const tz = -100.4;
    rbox(0.85, 0.16, 2.0, 0.06, std({ color: '#efe6d8', roughness: 1 }), [tx, 0.78, tz]);
    [-0.85, 0.85].forEach((dz) => [-0.3, 0.3].forEach((dx) => box(0.06, 0.7, 0.06, surf(tex.oak, 0.1, 0.4), [tx + dx, 0.35, tz + dz])));
    box(0.7, 0.04, 1.6, surf(tex.oak, 0.2, 0.6), [tx, 0.25, tz]);
    rbox(0.8, 0.1, 0.62, 0.04, M.sage, [tx, 0.9, tz + 0.62]);
    rbox(0.8, 0.06, 0.62, 0.03, M.linen, [tx, 0.98, tz + 0.62]);
    // rolled towels on the lower shelf
    for (let i = 0; i < 4; i++) cyl(0.08, 0.08, 0.6, M.linen, [tx - 0.15 + (i % 2) * 0.16, 0.36 + Math.floor(i / 2) * 0.15, tz], [0, 0, PI / 2]);
    // paper lantern above
    add(new THREE.SphereGeometry(0.26, 24, 16), glowMat('#ffcf96', 1.3), [tx, h - 0.9, tz]);
    cyl(0.004, 0.004, 0.65, M.dark, [tx, h - 0.33, tz], undefined, 4);
    halo('#ffb066', 2.4, [tx, h - 0.9, tz], 0.22);
    light('#ffa95c', 6, [tx, h - 1.2, tz], 6);
    // candle clusters
    const cl = (x, z, k) => {
      for (let i = 0; i < k; i++) candle(x + Math.cos(i * 2.2) * 0.18 * (i % 3), 0, z + Math.sin(i * 2.2) * 0.18 * (i % 3), 0.12 + ((i * 7) % 5) * 0.06, 0.05 + (i % 2) * 0.02);
    };
    cl(-4.3, -104.8, 6);
    cl(4.2, -105, 5);
    cl(-4.4, -93, 4);
    // back ledge with candles + niche with towels
    box(w - 0.4, 0.08, 0.4, surf(tex.stone, 3, 0.2), [0, 1.0, -105.8]);
    for (let x = -3.5; x <= 3.5; x += 1.15) candle(x, 1.04, -105.75, 0.1 + Math.abs(Math.sin(x * 3)) * 0.12, 0.05);
    add(new THREE.ShapeGeometry(archShape(1.8, 2.4, 0, 0)), surf(tex.clay, 0.6, 0.8, { color: '#b78366' }), [4.97, 1.4, -98], [0, -PI / 2, 0]);
    box(0.32, 0.04, 1.4, surf(tex.oak, 0.2, 0.5), [4.82, 2.1, -98]);
    for (let i = 0; i < 3; i++) cyl(0.08, 0.08, 0.3, M.linen, [4.82, 2.2, -98.4 + i * 0.4], [PI / 2, 0, 0]);
    box(0.02, 0.02, 1.6, M.ledWarm, [4.92, 1.42, -98]);
    // linen curtains (folded planes) on the left wall
    const cg = new THREE.PlaneGeometry(2.4, h - 0.2, 40, 1);
    const cp = cg.attributes.position;
    for (let i = 0; i < cp.count; i++) cp.setZ(i, Math.sin(cp.getX(i) * 9) * 0.06);
    cg.computeVertexNormals();
    const curtainMat = std({ color: '#efe5d6', roughness: 1, side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
    [-93.5, -97.5].forEach((z) => anim.curtains.push(add(cg, curtainMat, [-4.85, h / 2, z], [0, PI / 2, 0])));
    light('#ff9d55', 5, [2, 1.0, -104.5], 6);
    light('#ffb070', 2.5, [0, 3.2, -93], 7);
    oliveTree(4.1, -91.8, 1.0);

    archWall(-106, 14, 6, 2.8, 3.6, surf(tex.plaster, 3.5, 1.5, { color: '#d6bba6' }));
  }

  // ── 6 · TERRACE (z -106.5 → -118, open to the bay) ───────
  {
    const z0 = -106.5;
    const z1 = -118;
    const w = 14;
    const h = 5.4;
    const L = z0 - z1;
    const zc = (z0 + z1) / 2;
    plane(w, L + 1.2, surf(tex.stoneTile, 3.5, 3, { roughness: 0.5 }), [0, 0, zc - 0.6], [-PI / 2, 0, 0]);
    plane(w, L, surf(tex.plaster, 3, 3, { color: '#e2d4c2' }), [0, h, zc], [PI / 2, 0, 0]);
    plane(L, h, surf(tex.plaster, 3, 1.2, { color: '#ead9c5' }), [-w / 2, h / 2, zc], [0, PI / 2, 0]);
    plane(L, h, surf(tex.plaster, 3, 1.2, { color: '#ead9c5' }), [w / 2, h / 2, zc], [0, -PI / 2, 0]);
    for (let z = z0 - 0.8; z > z1; z -= 1.6) box(w, 0.28, 0.2, surf(tex.oak, 2, 0.1), [0, h - 0.14, z]);
    // big arched opening framing the sunset
    archWall(-118, 30, 14, 11.5, 9.5, surf(tex.plaster, 6, 3, { color: '#e6d6c2' }), 0.6);
    box(11.4, 0.7, 0.3, surf(tex.stone, 3, 0.3), [0, 0.35, -118.2]);
    box(11.6, 0.06, 0.4, M.brass, [0, 0.72, -118.2]);
    // lanterns, loungers, palms in pots
    [-4.6, 4.6].forEach((x) => {
      rbox(0.9, 0.35, 2.1, 0.1, M.cream, [x, 0.3, -112], [0, x > 0 ? -0.15 : 0.15, 0]);
      rbox(0.88, 0.55, 0.2, 0.08, M.cream, [x + (x > 0 ? 0.15 : -0.15), 0.7, -111], [-0.5, x > 0 ? -0.15 : 0.15, 0]);
      box(0.32, 0.5, 0.32, M.glass, [x * 0.62, 0.25, -116.6]);
      candle(x * 0.62, 0.02, -116.6, 0.22, 0.07);
      oliveTree(x * 1.32, -116.8, 1.35);
    });
    // distant skyline + lights on the horizon
    const sk = std({ color: '#3c2c3a', roughness: 1 });
    const rr = (n) => Math.abs(Math.sin(n * 91.3) * 43758.5) % 1;
    for (let i = 0; i < 30; i++) {
      const bx = -330 + i * 8.5 + rr(i) * 6;
      const bh = 3 + Math.pow(rr(i + 40), 2) * 26 * (1 - Math.abs(i - 15) / 22);
      box(4 + rr(i + 9) * 7, bh, 4, sk, [bx, -9 + bh / 2, -760 - rr(i + 3) * 40]);
    }
    light('#ffb48a', 10, [0, 3.5, -112], 12);
    const sunFill = new THREE.DirectionalLight('#ff9e70', 1.4);
    sunFill.position.set(8, 6, -160);
    sunFill.target.position.set(0, 0, -110);
    root.add(sunFill, sunFill.target);
  }

  // ── Post-processing ──────────────────────────────────────
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), mobile ? 0.5 : 0.62, 0.6, 1.0);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  // ── Camera path ──────────────────────────────────────────
  const posCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => k[0]), false, 'centripetal');
  const tgtCurve = new THREE.CatmullRomCurve3(KEYS.map((k) => k[1]), false, 'centripetal');
  const maxS = KEYS.length - 1;
  const state = { s: 0, target: 0, mx: 0, my: 0, smx: 0, smy: 0, w: 1, h: 1 };
  const tmpP = new THREE.Vector3();
  const tmpT = new THREE.Vector3();
  const fogCol = new THREE.Color();
  const cA = new THREE.Color();
  const cB = new THREE.Color();

  function zone(z) {
    for (let i = 0; i < ZONES.length - 1; i++) {
      const a = ZONES[i];
      const b = ZONES[i + 1];
      if (z <= a.z && z >= b.z) {
        const t = smooth(a.z, b.z, z);
        return { a, b, t };
      }
    }
    const e = z > ZONES[0].z ? ZONES[0] : ZONES[ZONES.length - 1];
    return { a: e, b: e, t: 0 };
  }

  function placeCamera(s, time) {
    const u = clamp(s / maxS);
    posCurve.getPoint(u, tmpP);
    tgtCurve.getPoint(u, tmpT);
    if (!reduced) {
      tmpP.y += Math.sin(time * 0.9) * 0.018;
      tmpP.x += Math.sin(time * 0.53) * 0.012;
      tmpT.x += state.smx * 0.55;
      tmpT.y += -state.smy * 0.3;
    }
    camera.position.copy(tmpP);
    camera.lookAt(tmpT);

    const { a, b, t } = zone(tmpP.z);
    fogCol.copy(cA.set(a.fog)).lerp(cB.set(b.fog), t);
    scene.fog.color.copy(fogCol);
    scene.fog.density = THREE.MathUtils.lerp(a.density, b.density, t);
    renderer.toneMappingExposure = THREE.MathUtils.lerp(a.exposure, b.exposure, t);
    sky.position.copy(tmpP);

    // doors swing open between keys 1 and 2
    const open = smooth(0.85, 1.75, s) * 1.45;
    anim.doors.L.rotation.y = open;
    anim.doors.R.rotation.y = -open;
  }

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    state.w = w;
    state.h = h;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    composer.setPixelRatio(DPR);
    bloom.resolution.set(w / 2, h / 2);
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 72 : w / h < 1.2 ? 62 : 52;
    camera.updateProjectionMatrix();
  }

  const clock = new THREE.Timer();
  let running = false;
  // adaptive quality: sample frame times, step resolution down if the GPU struggles
  const perf = { n: 0, t: 0, steps: 0 };

  function frame(ts) {
    if (!running) return;
    requestAnimationFrame(frame);
    clock.update(ts);
    const dt = Math.min(clock.getDelta(), 0.05);
    const time = clock.getElapsed();
    const k = reduced ? 1 : 1 - Math.exp(-dt * 3.2);
    state.s += (state.target - state.s) * k;
    state.smx += (state.mx - state.smx) * (1 - Math.exp(-dt * 2.5));
    state.smy += (state.my - state.smy) * (1 - Math.exp(-dt * 2.5));
    placeCamera(state.s, time);

    if (!reduced) {
      anim.water.forEach((m) => (m.uniforms.uTime.value = time));
      sky.material.uniforms.uTime.value = time;
      for (const fl of anim.flames) {
        const n = Math.sin(time * 9 + fl.seed) * 0.5 + Math.sin(time * 23 + fl.seed * 2) * 0.3;
        fl.f.scale.set(0.05 + n * 0.006, 0.1 + n * 0.015, 1);
        fl.g.material.opacity = 0.3 + n * 0.06;
      }
      if (anim.steam && Math.abs(camera.position.z - -58) < 20) {
        const p = anim.steam.mesh.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) {
          let y = p.getY(i) + dt * 0.25;
          if (y > anim.steam.h) y = 0;
          p.setY(i, y);
          p.setX(i, p.getX(i) + Math.sin(time * 0.6 + i) * dt * 0.05);
        }
        p.needsUpdate = true;
      }
    }
    composer.render(dt);
    perf.n++;
    perf.t += dt;
    if (perf.n === 90) {
      const avg = perf.t / perf.n;
      if (avg > 1 / 35 && perf.steps < 3 && DPR > 0.75) {
        DPR = Math.max(0.75, DPR * 0.75);
        perf.steps++;
        renderer.setPixelRatio(DPR);
        resize();
        if (perf.steps >= 2) bloom.enabled = false;
      }
      perf.n = 0;
      perf.t = 0;
    }
  }

  resize();
  placeCamera(0, 0);

  return {
    renderer,
    maxS,
    get s() {
      return state.s;
    },
    setTarget(s) {
      state.target = clamp(s, 0, maxS);
    },
    jump(s) {
      state.target = state.s = clamp(s, 0, maxS);
    },
    pointer(x, y) {
      state.mx = x;
      state.my = y;
    },
    resize,
    /** Pre-compile shaders by rendering every keyframe once. */
    async warm(onStep) {
      renderer.compile(scene, camera);
      for (let i = 0; i <= maxS; i++) {
        placeCamera(i, 0);
        composer.render(0.016);
        onStep && onStep(i / maxS);
        await new Promise((r) => setTimeout(r, 0));
      }
      placeCamera(state.s, 0);
    },
    start() {
      if (running) return;
      running = true;
      clock.reset();
      requestAnimationFrame(frame);
    },
    stop() {
      running = false;
    },
  };
}
