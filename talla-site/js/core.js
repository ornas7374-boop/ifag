/* shared helpers: maths, images, the picture stage */
export const qs = new URLSearchParams(location.search);
export const RM = qs.has('reduce') || matchMedia('(prefers-reduced-motion: reduce)').matches;
export const BIG = !matchMedia('(max-width: 900px)').matches && (navigator.deviceMemory || 8) >= 4;
export const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
export const lerp = (a, b, t) => a + (b - a) * t;
export const ramp = (x, a, b) => clamp((x - a) / (b - a));
export const ease = (t) => t * t * (3 - 2 * t);
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const sar = (n) => `SAR ${Math.round(n).toLocaleString('en-US')}`;
export const mil = (n) => `SAR ${(n / 1e6).toFixed(2)}M`;

/** piecewise linear lookup: X ascending, Y values */
export function tab(x, X, Y) {
  if (x <= X[0]) return Y[0];
  for (let i = 1; i < X.length; i++) if (x <= X[i]) return Y[i - 1] + ((Y[i] - Y[i - 1]) * (x - X[i - 1])) / (X[i] - X[i - 1]);
  return Y[Y.length - 1];
}

export function el(tag, cls, html) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html != null) n.innerHTML = html;
  return n;
}

/* ---------- images ---------- */
const store = new Map();
export function img(src) {
  if (!store.has(src)) {
    const i = new Image();
    i.decoding = 'async';
    const p = new Promise((ok) => {
      i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(() => ok(i));
      i.onerror = () => ok(null);
    });
    i.src = src;
    store.set(src, p);
  }
  return store.get(src);
}

/** numbered frames, loaded coarse to fine so scrubbing works before the last one is in */
export class Seq {
  constructor(path, n, { bitmap = BIG, order } = {}) {
    this.path = path;
    this.n = n;
    this.f = new Array(n);
    this.got = 0;
    this.bitmap = bitmap && 'createImageBitmap' in window;
    this.order = order || Seq.coarse(n);
  }
  static coarse(n) {
    const seen = new Set(), out = [];
    for (const step of [8, 4, 2, 1]) for (let i = 0; i < n; i += step) if (!seen.has(i)) { seen.add(i); out.push(i); }
    return out;
  }
  load(on) {
    if (this.p) return this.p;
    const q = this.order.slice();
    const one = async () => {
      while (q.length) {
        const i = q.shift();
        const im = await img(`${this.path}/${String(i).padStart(2, '0')}.webp`);
        if (im) this.f[i] = this.bitmap ? await createImageBitmap(im).catch(() => im) : im;
        this.got++;
        on && on(this.got / this.n);
      }
    };
    this.p = Promise.all([one(), one(), one(), one()]);
    return this.p;
  }
  /** nearest frame that is ready */
  at(x) {
    const i = clamp(Math.round(x), 0, this.n - 1);
    for (let d = 0; d < this.n; d++) {
      if (this.f[i - d]) return this.f[i - d];
      if (this.f[i + d]) return this.f[i + d];
    }
    return null;
  }
}

/* ---------- stage: one canvas, pictures live in a 1600 x 900 space ---------- */
export class Stage {
  constructor(host) {
    this.host = host;
    this.cv = el('canvas', 'pic');
    this.cv.setAttribute('aria-hidden', 'true');
    host.prepend(this.cv);
    this.g = this.cv.getContext('2d', { alpha: false });
    this.m = { s: 1, x: 0, y: 0 };
    this.size();
    new ResizeObserver(() => { this.size(); this.onsize && this.onsize(); }).observe(host);
  }
  size() {
    this.W = this.host.clientWidth || 1;
    this.H = this.host.clientHeight || 1;
    this.d = Math.min(window.devicePixelRatio || 1, 2, Math.max(1, 1920 / this.W));
    const w = Math.round(this.W * this.d), h = Math.round(this.H * this.d);
    if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; }
    this.g.setTransform(this.d, 0, 0, this.d, 0, 0);
    this.g.imageSmoothingQuality = 'high';
  }
  get cover() { return Math.max(this.W / 1600, this.H / 900); }
  /** put virtual point (u,v) at the middle of the box; keep the picture over the box */
  look(u, v, s, b = [0, 0, 1600, 900], box = [0, 0, this.W, this.H]) {
    let x = (box[0] + box[2]) / 2 - u * s, y = (box[1] + box[3]) / 2 - v * s;
    if ((b[2] - b[0]) * s >= box[2] - box[0] - 0.5) x = clamp(x, box[2] - b[2] * s, box[0] - b[0] * s);
    else x = (box[0] + box[2]) / 2 - ((b[0] + b[2]) / 2) * s;
    if ((b[3] - b[1]) * s >= box[3] - box[1] - 0.5) y = clamp(y, box[3] - b[3] * s, box[1] - b[1] * s);
    else y = (box[1] + box[3]) / 2 - ((b[1] + b[3]) / 2) * s;
    this.m = { s, x, y };
    return this.m;
  }
  pt(u, v) { return [this.m.x + u * this.m.s, this.m.y + v * this.m.s]; }
  inv(x, y) { return [(x - this.m.x) / this.m.s, (y - this.m.y) / this.m.s]; }
  put(im, a = 1, u = 0, v = 0, w = 1600, h = 900) {
    if (!im || a <= 0) return;
    const { s, x, y } = this.m;
    this.g.globalAlpha = Math.min(1, a);
    this.g.drawImage(im, x + u * s, y + v * s, w * s, h * s);
    this.g.globalAlpha = 1;
  }
}

/** pointer position inside an element */
export const at = (e, n) => { const r = n.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

/** place an overlay at a screen point */
export const pin = (n, x, y) => { n.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`; };

/** show / hide a panel with GSAP, keeps it out of the tab order while hidden */
export function show(n, on, o = {}) {
  if (!n || n._on === on) return null;
  n._on = on;
  n.inert = !on;
  const d = RM ? 0.16 : o.d ?? (on ? 0.34 : 0.2);
  const from = { x: RM ? 0 : o.x || 0, y: RM ? 0 : o.y || 0 };
  gsap.killTweensOf(n);
  return on
    ? gsap.fromTo(n, { autoAlpha: 0, ...from }, { autoAlpha: 1, x: 0, y: 0, duration: d, delay: o.delay || 0, ease: 'power3.out', overwrite: true })
    : gsap.to(n, { autoAlpha: 0, ...from, duration: d, ease: 'power2.in', overwrite: true });
}
