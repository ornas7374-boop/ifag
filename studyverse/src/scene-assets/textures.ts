// Deterministic procedural textures (no DOM, no randomness between loads),
// shared by the scene-asset modules.

import {
  DataTexture,
  LinearMipmapLinearFilter,
  LinearFilter,
  RepeatWrapping,
  RGBAFormat,
  SRGBColorSpace,
  UnsignedByteType,
} from '@iwsdk/core';

export function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type RGB = [number, number, number];

function hex(color: string): RGB {
  const v = parseInt(color.replace('#', ''), 16);
  return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
}

function finish(data: Uint8Array, w: number, h: number, repeat = true): DataTexture {
  const tex = new DataTexture(data, w, h, RGBAFormat, UnsignedByteType);
  tex.colorSpace = SRGBColorSpace;
  tex.magFilter = LinearFilter;
  tex.minFilter = LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  if (repeat) {
    tex.wrapS = RepeatWrapping;
    tex.wrapT = RepeatWrapping;
  }
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Long-grain wood: soft stripes along U with slow wobble and pores. */
export function woodTexture(
  seed: number,
  light: string,
  dark: string,
  size = 256,
): DataTexture {
  const rand = seededRandom(seed);
  const a = hex(light);
  const b = hex(dark);
  const phases = Array.from({ length: 5 }, () => rand() * Math.PI * 2);
  const freqs = [3, 7, 13, 29, 61];
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;
      let g = 0;
      for (let i = 0; i < 5; i++) {
        g += Math.sin(
          (v * freqs[i] + Math.sin(u * Math.PI * 2 * (i + 1) + phases[i]) * 0.08) *
            Math.PI * 2 + phases[i],
        ) / (i + 1.5);
      }
      let t = 0.5 + 0.32 * g;
      t += (rand() - 0.5) * 0.06;
      t = Math.min(1, Math.max(0, t));
      const o = (y * size + x) * 4;
      data[o] = a[0] + (b[0] - a[0]) * t;
      data[o + 1] = a[1] + (b[1] - a[1]) * t;
      data[o + 2] = a[2] + (b[2] - a[2]) * t;
      data[o + 3] = 255;
    }
  }
  return finish(data, size, size);
}

/** Fine noise for plaster, fabric and paper. */
export function grainTexture(seed: number, base: string, amount: number, size = 128): DataTexture {
  const rand = seededRandom(seed);
  const c = hex(base);
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const n = (rand() - 0.5) * amount;
    data[i * 4] = Math.max(0, Math.min(255, c[0] + n));
    data[i * 4 + 1] = Math.max(0, Math.min(255, c[1] + n));
    data[i * 4 + 2] = Math.max(0, Math.min(255, c[2] + n));
    data[i * 4 + 3] = 255;
  }
  return finish(data, size, size);
}

/** Ruled paper page: cream with faint blue lines and a red margin. */
export function ruledPaperTexture(): DataTexture {
  const w = 256;
  const h = 256;
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let r = 246;
      let g = 241;
      let b = 228;
      if (y % 16 === 0 && y > 24) {
        r = 176; g = 196; b = 220;
      }
      if (x === 34 || x === 35) {
        r = 222; g = 150; b = 140;
      }
      const o = (y * w + x) * 4;
      data[o] = r;
      data[o + 1] = g;
      data[o + 2] = b;
      data[o + 3] = 255;
    }
  }
  return finish(data, w, h, false);
}

/** View through the window: sky gradient over layered hills and a tree line. */
export function windowViewTexture(): DataTexture {
  const w = 512;
  const h = 256;
  const rand = seededRandom(41);
  const data = new Uint8Array(w * h * 4);
  const skyTop = hex('#8fb3d4');
  const skyLow = hex('#f1dcc0');
  const far = hex('#9db0b4');
  const mid = hex('#6f8a78');
  const near = hex('#3f5a46');
  const ridge = (x: number, f: number, p: number, base: number, amp: number) =>
    base + amp * (Math.sin(x * f + p) * 0.6 + Math.sin(x * f * 2.7 + p * 1.9) * 0.3 + Math.sin(x * f * 7.1 + p) * 0.1);
  const p1 = rand() * 6;
  const p2 = rand() * 6;
  const p3 = rand() * 6;
  for (let y = 0; y < h; y++) {
    const v = y / h; // 0 at the bottom row (DataTexture rows go up)
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const t = Math.min(1, Math.max(0, (v - 0.25) / 0.75));
      let c: RGB = [
        skyLow[0] + (skyTop[0] - skyLow[0]) * t,
        skyLow[1] + (skyTop[1] - skyLow[1]) * t,
        skyLow[2] + (skyTop[2] - skyLow[2]) * t,
      ];
      if (v < ridge(u, 6, p1, 0.42, 0.05)) c = far;
      if (v < ridge(u, 9, p2, 0.33, 0.06)) c = mid;
      const trees = ridge(u, 40, p3, 0.22, 0.035) + (rand() - 0.5) * 0.01;
      if (v < trees) c = near;
      const o = (y * w + x) * 4;
      data[o] = c[0];
      data[o + 1] = c[1];
      data[o + 2] = c[2];
      data[o + 3] = 255;
    }
  }
  return finish(data, w, h, false);
}

/** Globe: smooth value-noise continents on an ocean, with soft polar caps. */
export function globeTexture(): DataTexture {
  const w = 256;
  const h = 128;
  const rand = seededRandom(99);
  const gw = 17;
  const gh = 9;
  const grid = Array.from({ length: gw * gh }, () => rand());
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const noise = (u: number, v: number) => {
    const x = u * (gw - 1);
    const y = v * (gh - 1);
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = smooth(x - xi);
    const yf = smooth(y - yi);
    const at = (a: number, b: number) => grid[Math.min(gh - 1, b) * gw + ((a % (gw - 1)) + (gw - 1)) % (gw - 1)];
    const top = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * xf;
    const bot = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * xf;
    return top + (bot - top) * yf;
  };
  const data = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const u = x / w;
      const v = y / h;
      const n = noise(u, v) * 0.7 + noise((u * 3) % 1, Math.min(0.999, v * 1.0)) * 0.3;
      const polar = Math.abs(v - 0.5) > 0.42;
      let c: RGB = [44, 82, 110];
      if (n > 0.56) c = n > 0.7 ? [150, 132, 92] : [104, 128, 82];
      if (polar) c = [232, 230, 222];
      const o = (y * w + x) * 4;
      data[o] = c[0];
      data[o + 1] = c[1];
      data[o + 2] = c[2];
      data[o + 3] = 255;
    }
  }
  return finish(data, w, h, false);
}
