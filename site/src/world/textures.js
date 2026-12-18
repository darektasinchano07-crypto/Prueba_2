// Procedural textures drawn on canvas: no image downloads, consistent palette.
import * as THREE from 'three';

function cv(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function rng(seed = 1) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function finish(c, { repeat = true, srgb = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

const shade = (hex, amt) => {
  const c = new THREE.Color(hex);
  const hsl = {};
  c.getHSL(hsl);
  c.setHSL(hsl.h, hsl.s, Math.min(1, Math.max(0, hsl.l + amt)));
  return '#' + c.getHexString();
};

/** Travertine: horizontal veins + pits, optional tile grout. */
export function travertine({ base = '#e6dac7', seed = 3, tiles = 0, size = 512 } = {}) {
  const [c, g] = cv(size);
  const r = rng(seed);
  g.fillStyle = base;
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < 520; i++) {
    const y = r() * size;
    const x = r() * size;
    const w = 40 + r() * 260;
    const h = 1 + r() * 5;
    g.globalAlpha = 0.04 + r() * 0.09;
    g.fillStyle = r() > 0.5 ? shade(base, -0.12) : shade(base, 0.06);
    g.beginPath();
    g.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    g.fill();
    // wrap horizontally for seamless tiling
    g.beginPath();
    g.ellipse(x - size, y, w, h, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.ellipse(x + size, y, w, h, 0, 0, Math.PI * 2);
    g.fill();
  }
  for (let i = 0; i < 900; i++) {
    g.globalAlpha = 0.12 + r() * 0.2;
    g.fillStyle = shade(base, -0.2);
    g.fillRect(r() * size, r() * size, 1 + r() * 3, 1);
  }
  g.globalAlpha = 1;
  if (tiles) {
    g.strokeStyle = shade(base, -0.14);
    g.lineWidth = 2;
    const step = size / tiles;
    for (let i = 0; i <= tiles; i++) {
      g.beginPath();
      g.moveTo(0, i * step);
      g.lineTo(size, i * step);
      g.stroke();
      for (let j = 0; j < tiles; j++) {
        const off = i % 2 ? step / 2 : 0;
        g.beginPath();
        g.moveTo((j * step + off) % size, i * step);
        g.lineTo((j * step + off) % size, (i + 1) * step);
        g.stroke();
      }
    }
  }
  return finish(c);
}

/** Wood planks / slats. dir 'v' = planks run vertically in texture. */
export function wood({ base = '#d2b48c', seed = 7, planks = 6, gap = 2, size = 512, contrast = 0.08 } = {}) {
  const [c, g] = cv(size);
  const r = rng(seed);
  const pw = size / planks;
  for (let p = 0; p < planks; p++) {
    const tone = shade(base, (r() - 0.5) * contrast);
    g.fillStyle = tone;
    g.fillRect(p * pw, 0, pw, size);
    for (let l = 0; l < 26; l++) {
      g.globalAlpha = 0.05 + r() * 0.1;
      g.strokeStyle = shade(tone, -0.15 - r() * 0.1);
      g.lineWidth = 0.6 + r() * 1.4;
      const x0 = p * pw + r() * pw;
      const amp = 1 + r() * 4;
      const fr = 0.005 + r() * 0.02;
      const ph = r() * 6;
      g.beginPath();
      for (let y = 0; y <= size; y += 8) {
        const x = x0 + Math.sin(y * fr + ph) * amp;
        y === 0 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.stroke();
    }
    g.globalAlpha = 1;
    g.fillStyle = shade(base, -0.3);
    g.fillRect(p * pw, 0, gap, size);
  }
  return finish(c);
}

/** Soft lime plaster. */
export function plaster({ base = '#ece3d5', seed = 11, size = 512 } = {}) {
  const [c, g] = cv(size);
  const r = rng(seed);
  g.fillStyle = base;
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < 260; i++) {
    const x = r() * size;
    const y = r() * size;
    const rad = 10 + r() * 70;
    const grd = g.createRadialGradient(x, y, 0, x, y, rad);
    const col = r() > 0.5 ? shade(base, -0.05) : shade(base, 0.04);
    grd.addColorStop(0, col);
    grd.addColorStop(1, col + '00');
    g.globalAlpha = 0.35;
    g.fillStyle = grd;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  g.globalAlpha = 1;
  return finish(c);
}

/** Soft radial glow sprite (white → transparent). */
export function glow(size = 128, falloff = 1) {
  const [c, g] = cv(size);
  const grd = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.25 * falloff, 'rgba(255,255,255,0.45)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, size, size);
  return finish(c, { repeat: false, srgb: false });
}

/** Candle flame: teardrop. */
export function flame(size = 64) {
  const [c, g] = cv(size, size * 2);
  const grd = g.createRadialGradient(size / 2, size * 1.3, 2, size / 2, size * 1.1, size * 0.9);
  grd.addColorStop(0, 'rgba(255,250,235,1)');
  grd.addColorStop(0.3, 'rgba(255,200,110,0.9)');
  grd.addColorStop(1, 'rgba(255,120,40,0)');
  g.fillStyle = grd;
  g.beginPath();
  g.moveTo(size / 2, 4);
  g.bezierCurveTo(size * 0.95, size * 0.9, size * 0.85, size * 1.9, size / 2, size * 1.95);
  g.bezierCurveTo(size * 0.15, size * 1.9, size * 0.05, size * 0.9, size / 2, 4);
  g.fill();
  return finish(c, { repeat: false, srgb: false });
}

/** Palm frond alpha: rib + slanted leaflets. */
export function frond(seed = 5) {
  const W = 128;
  const H = 512;
  const [c, g] = cv(W, H);
  const r = rng(seed);
  g.fillStyle = '#fff';
  g.strokeStyle = '#fff';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(W / 2, 0);
  g.lineTo(W / 2, H);
  g.stroke();
  for (let y = 18; y < H - 10; y += 9) {
    const t = y / H;
    const len = (W / 2 - 4) * Math.sin(Math.PI * Math.min(1, t * 1.15)) * (0.75 + r() * 0.25);
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(W / 2, y);
      g.quadraticCurveTo(W / 2 + s * len * 0.5, y + 6, W / 2 + s * len, y + 26 + r() * 6);
      g.lineTo(W / 2 + s * len * 0.92, y + 30);
      g.quadraticCurveTo(W / 2 + s * len * 0.4, y + 12, W / 2, y + 5);
      g.fill();
    }
  }
  return finish(c, { repeat: false, srgb: false });
}

/** Vertical gradient (used for windows / glow panels). */
export function gradient(stops, w = 8, h = 256) {
  const [c, g] = cv(w, h);
  const grd = g.createLinearGradient(0, 0, 0, h);
  stops.forEach(([o, col]) => grd.addColorStop(o, col));
  g.fillStyle = grd;
  g.fillRect(0, 0, w, h);
  return finish(c, { repeat: false });
}

/** Text/logo texture drawn from SVG path data. */
export function logoTexture(paths, vb, { w = 1024, pad = 40, color = '#fff' } = {}) {
  const ratio = vb[1] / vb[0];
  const h = Math.round(w * ratio) + pad * 2;
  const [c, g] = cv(w + pad * 2, h);
  const s = w / vb[0];
  g.translate(pad, pad);
  g.scale(s, s);
  paths.forEach(({ d, fill }) => {
    g.fillStyle = fill || color;
    g.fill(new Path2D(d), 'evenodd');
  });
  return finish(c, { repeat: false });
}
