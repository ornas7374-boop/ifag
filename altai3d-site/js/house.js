// The house of the picture as a real model. The camera was solved from the roof lines of the picture, the walls, slab, rooms and
// ground were measured with it, and the picture itself is thrown back on them from the place it was taken.
import * as THREE from '../vendor/three.module.min.js';
import { CAM, TRACK, LIFT, HAND3, INTRO } from './film.js';
import { read } from './timing.js';
import slope from './slope.js';
const P = { w: 1133, h: 635, K: 717.5, cx: 566.75, hy: 361.1875, O: [-5.76205, 23.04821], u: [.46405, .88581], v: [-.88597, .46375], up: .2166, rooms: [.13239, .42047, .44484, .69921], rail: [.43601, .51024, .50927, .5622] };
// a: along the glass side, b: along the timber side, z: above the main floor
const at = (a, b, z) => [P.O[0] + a * P.u[0] + b * P.v[0], z + P.up, -(P.O[1] + a * P.u[1] + b * P.v[1])];
const B1 = 2.371, A1 = 9.95, TOP = 2.98, RT = 3.6, SL = -.57, LOW = -3.5;
const VERT = `attribute vec3 home; attribute float ph, seed; attribute vec3 tint; varying vec3 vH, vW, vT; varying float vP; uniform float boards; uniform vec3 away; uniform float isBoard;
void main(){ vH=home; vP=ph; vT=tint; vec3 p=position; if(isBoard>.5){ float k=clamp(boards*1.9-seed*.9,0.,1.); k=k*k*(3.-2.*k); float r=fract(seed*57.31); p+=away*k*(1.6+r*3.4)+vec3(0.,k*(r*2.6-.7+sin(seed*40.)*.5+3.*smoothstep(-13.5,-19.,home.x)),0.); } vec4 w=modelMatrix*vec4(p,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const FRAG = `precision highp float; varying vec3 vH, vW, vT; varying float vP; uniform sampler2D map; uniform vec4 win; uniform float lights, alpha, glow, room, cut; uniform vec3 night;
void main(){ vec2 u=vec2((${P.cx}+${P.K}*vH.x/-vH.z)/${P.w}., (${P.hy}-${P.K}*vH.y/-vH.z)/${P.h}.); vec2 q=(u-win.xy)/(win.zw-win.xy); vec4 t=vec4(vT,1.);
 float on=smoothstep(0.,.18,lights*1.18-clamp((u.x-.14)/.3,0.,1.));
 if(vP>.5){ if(room>.5) q=clamp(q,.002,.998); t=texture2D(map,q); float warm=smoothstep(.03,.2,t.r-t.b); vec3 off=t.rgb*vec3(.13,.16,.2)+vec3(.012,.016,.02)*warm; t.rgb=mix(mix(t.rgb,off,warm),t.rgb,on); }
 else { vec3 n=normalize(cross(dFdx(vW),dFdy(vW))); if(!gl_FrontFacing) n=-n; t.rgb*=.72+.4*max(n.y,0.)+.25*max(dot(n,normalize(vec3(.6,.2,.7))),0.); t.rgb+=vec3(1.,.62,.32)*glow*(.25+.75*on); }
 if(t.a*alpha<cut) discard; gl_FragColor=vec4(t.rgb,t.a*alpha); }`;
const AIR = `float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float mist(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*noise(p); p=p*2.03+7.1; a*=.5; } return s; }`;
const flat = (...c) => c;
const DARK = flat(.045, .052, .056), CORE = flat(.06, .055, .05), STUD = flat(.17, .125, .09), WOOD = flat(.15, .1, .07), STONE = flat(.2, .21, .215);
class Geo {
  constructor() { this.p = []; this.h = []; this.f = []; this.t = []; this.s = []; }
  quad(A, B, C, D, ph = 1, tint = DARK, seed = 0, from = null) { const h = from || [A, B, C, D]; for (const v of [h[0], h[1], h[2], h[0], h[2], h[3]]) this.h.push(...v); for (const v of [A, B, C, A, C, D]) { this.p.push(...v); this.f.push(ph); this.t.push(...tint); this.s.push(seed); } return this; }
  // a box in house measures; `see` lists the sides the picture shows: a (timber side), b (glass side), n (underside), t (top)
  box(a0, a1, b0, b1, z0, z1, see = 'ab', tint = DARK, seed = 0, under = tint) {
    const c = (i, j, k) => at(i ? a1 : a0, j ? b1 : b0, k ? z1 : z0), h = s => see.includes(s) ? 1 : 0;
    this.quad(c(0, 1, 0), c(0, 0, 0), c(0, 0, 1), c(0, 1, 1), h('a'), tint, seed).quad(c(0, 0, 0), c(1, 0, 0), c(1, 0, 1), c(0, 0, 1), h('b'), tint, seed);
    this.quad(c(1, 0, 0), c(1, 1, 0), c(1, 1, 1), c(1, 0, 1), 0, tint, seed).quad(c(1, 1, 0), c(0, 1, 0), c(0, 1, 1), c(1, 1, 1), 0, tint, seed);
    return this.quad(c(0, 0, 1), c(1, 0, 1), c(1, 1, 1), c(0, 1, 1), h('t'), tint, seed).quad(c(0, 1, 0), c(1, 1, 0), c(1, 0, 0), c(0, 0, 0), h('n'), under, seed);
  }
  make() { const g = new THREE.BufferGeometry(), F = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k)); F('position', this.p, 3); F('home', this.h, 3); F('ph', this.f, 1); F('tint', this.t, 3); F('seed', this.s, 1); return g; }
}
export async function house(holder, { calm, still }) {
  let r; const canvas = document.createElement('canvas');
  try { r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch { return null; }
  if (!r.capabilities.isWebGL2) return null;
  r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setClearColor(0x1f2526, 1);
  const touch = matchMedia('(pointer: coarse)').matches, scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(47.7, 1, .1, 4000), L = new THREE.TextureLoader();
  const tex = (n, x = 'webp') => new Promise((ok, no) => L.load(`img/${n}.${x}`, t => { t.flipY = false; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; t.anisotropy = 8; ok(t); }, undefined, no));
  const [photo, land, far, ridge, rooms, rail, letters, ground] = await Promise.all([tex('photo'), tex('land'), tex('far'), tex('ridge'), tex('rooms'), tex('rail'), tex('letters'), tex('ground', 'png')]), grass = await tex('grass');
  const G = { lights: { value: 1 }, boards: { value: 0 }, time: { value: 0 }, mist: { value: .25 }, drift: { value: 0 } };
  const mat = (map, o = {}) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: o.side ?? THREE.DoubleSide, transparent: !!o.clear, depthWrite: !o.clear, uniforms: { map: { value: map }, win: { value: new THREE.Vector4(...(o.win || [0, 0, 1, 1])) }, lights: G.lights, boards: G.boards, alpha: { value: o.alpha ?? 1 }, glow: { value: o.glow || 0 }, room: { value: o.room ? 1 : 0 }, cut: { value: o.cut ?? 0 }, night: { value: new THREE.Vector3() }, away: { value: new THREE.Vector3(...(o.away || [0, 0, 0])) }, isBoard: { value: o.away ? 1 : 0 } } });
  const add = (g, m, parent = scene, order = 0) => { const o = new THREE.Mesh(g.make ? g.make() : g, m); o.frustumCulled = false; o.renderOrder = order; parent.add(o); return o; };
  const M = mat(photo), group = () => { const g = new THREE.Group(); scene.add(g); return g; };
  const dirA = new THREE.Vector3(P.u[0], 0, -P.u[1]), dirB = new THREE.Vector3(P.v[0], 0, -P.v[1]);
  // ---- roof and chimney
  const roof = group(), g1 = new Geo();
  g1.box(0, 13.4, 0, 20.1, TOP, RT, 'ab', DARK, 0, WOOD); const Zs = TOP - .004, sof = [.12, 2.2]; g1.quad(at(0, 0, Zs), at(13.4, 0, Zs), at(13.4, B1, Zs), at(0, B1, Zs), 1, DARK, 0, [at(.1, .1, Zs), at(13, .1, Zs), at(13, B1 - .05, Zs), at(.1, B1 - .05, Zs)]); for (let k = 0, b = B1; b < 20; k++, b += 2.1) { const q = Math.min(b + 2.1, 20.1), [m, n] = k % 2 ? sof : [sof[1], sof[0]], e = m + (n - m) * (q - b) / 2.1; for (const [a0, a1, h0, h1] of [[0, 5, 9, 4], [5, 9, 4, 8], [9, 13.4, 8, 12.4]]) g1.quad(at(a0, b, Zs), at(a1, b, Zs), at(a1, q, Zs), at(a0, q, Zs), 1, DARK, 0, [at(h0, m, Zs), at(h1, m, Zs), at(h1, e, Zs), at(h0, e, Zs)]); } g1.box(.35, 13.05, .35, 19.7, RT, RT + .05, '', flat(.075, .083, .087)); add(g1, M, roof);
  const chim = group(), ca = 4.6, hit = x => { const X = ((x / 3.5 + 36) - P.cx) / P.K, k = (P.O[0] * P.u[0] + P.O[1] * P.u[1] + ca) / (X * P.u[0] + P.u[1]); return [(k * X - P.O[0]) * P.v[0] + (k - P.O[1]) * P.v[1], k]; };
  const c0 = hit(1004)[0], c1 = hit(941)[0], cz = y => -((y / 3.5 + 233) - P.hy) / P.K * hit(970)[1] - P.up, g2 = new Geo(); g2.box(ca, ca + 1.1, c0 + .35, c1, RT - .4, cz(-6), 'ab'); g2.box(ca + .06, ca + 1.04, c0 + .4, c1 - .06, cz(-7), cz(-19), 'ab'); g2.box(ca - .06, ca + 1.16, c0 + .3, c1 + .06, cz(-20), cz(-27), 'ab'); add(g2, M, chim);
  // ---- floors
  const g3 = new Geo(); g3.box(0, 13.4, 0, 20.1, SL, 0, 'ab', DARK, 0, flat(.05, .056, .06)); g3.box(.1, 13.3, .1, 20, 0, .02, '', flat(.075, .073, .07)); add(g3, M);
  const g4 = new Geo(); g4.box(3.38, A1, B1 + .02, 13, LOW, SL, 'a', STONE); 
  const slabs = new Geo(), lowBox = g4; // stone and plaster stand still; their glass side is made of parts below
  lowBox.p.splice(18, 18); lowBox.h.splice(18, 18); lowBox.f.splice(6, 6); lowBox.t.splice(18, 18); lowBox.s.splice(6, 6); add(lowBox, M);
  // ---- walls behind the boards: core, studs, a lid over the rooms
  const g5 = new Geo(), WIN = [[10.08, 11.89, 1.05, 2.86], [3.91, 4.17, .03, 1.2], [4.0, 4.4, 1.22, 2.95]];
  const cuts = [B1, 3.91, 4.0, 4.17, 4.4, 10.08, 11.89, 19.6]; for (let i = 0; i < cuts.length - 1; i++) { const [b0, b1] = [cuts[i], cuts[i + 1]]; let z = 0; for (const w of WIN.filter(w => w[0] <= b0 + 1e-6 && w[1] >= b1 - 1e-6).sort((x, y) => x[2] - y[2])) { if (w[2] > z) g5.quad(at(.12, b0, z), at(.12, b1, z), at(.12, b1, w[2]), at(.12, b0, w[2]), 0, CORE); z = w[3]; } if (z < TOP) g5.quad(at(.12, b0, z), at(.12, b1, z), at(.12, b1, TOP), at(.12, b0, TOP), 0, CORE); }
  g5.quad(at(.12, B1 + .1, 0), at(2.67, B1 + .1, 0), at(2.67, B1 + .1, TOP), at(.12, B1 + .1, TOP), 0, CORE); g5.quad(at(A1, B1, 0), at(A1, 19.6, 0), at(A1, 19.6, TOP), at(A1, B1, TOP), 0, DARK); g5.quad(at(0, 19.6, 0), at(A1, 19.6, 0), at(A1, 19.6, TOP), at(0, 19.6, TOP), 0, DARK); g5.box(.06, A1, B1 + .05, 19.6, TOP - .14, TOP - .03, '', flat(.13, .1, .075)); add(g5, M);
  const g6 = new Geo(); for (let b = B1 + .05; b < 17.4; b += .62) if (!WIN.some(w => b > w[0] - .1 && b < w[1])) g6.box(.03, .12, b, b + .09, 0, TOP - .1, '', STUD); for (const z of [0, 1.42, TOP - .24]) for (const [x, y] of [[B1, 3.88], [4.45, 10.0], [11.95, 17.4]]) g6.box(.035, .12, x, y, z, z + .09, '', STUD); for (let a = .2; a < 2.6; a += .55) g6.box(a, a + .08, B1 + .03, B1 + .1, 0, TOP - .1, '', STUD); add(g6, mat(photo, { glow: .05 }));
  // ---- boards: each one carries its own strip of the picture
  const strip = (g, along, i, n, x0, x1, holes, seed) => { const mid = (x0 + x1) / 2; let seg = [[0, TOP]]; for (const h of holes) if (mid > h[0] && mid < h[1]) seg = seg.flatMap(([p, q]) => [[p, Math.min(q, h[2])], [Math.max(p, h[3]), q]].filter(s => s[1] - s[0] > .03)); for (const [z0, z1] of seg) along === 'b' ? g.box(-.012, .028, x0, x1, z0, z1, 'a', flat(.09, .07, .056), seed) : g.box(x0, x1, B1 - .012, B1 + .028, z0, z1, 'b', flat(.11, .08, .06), seed); };
  const g7 = new Geo(), nb = 96, e0 = B1, e1 = 17.6, jam = [...new Set([...Array(nb + 1).keys()].map(i => e0 + (e1 - e0) * i / nb).concat(WIN.flatMap(w => [w[0], w[1]])))].sort((x, y) => x - y); jam.slice(0, -1).forEach((b, i) => { if (jam[i + 1] - b > .004) strip(g7, 'b', i, nb, b, jam[i + 1], WIN, (1 - (b - e0) / (e1 - e0)) * .82 + .18 * ((i * .618) % 1)); });
  const out = [-P.u[0], 0, P.u[1]], side = [-P.v[0], 0, P.v[1]]; add(g7, mat(photo, { away: out }));
  const g8 = new Geo(); for (let i = 0; i < 24; i++) strip(g8, 'a', i, 24, .012 + 2.655 * i / 24, .012 + 2.655 * (i + 1) / 24, [], .2 + .75 * ((i * .618) % 1)); add(g8, mat(photo, { away: side }));
  // ---- rooms: the light inside is the picture's, on real floors and back walls
  const RW = P.rooms, uv = (a, b, z) => { const p = at(a, b, z); return [(P.cx + P.K * p[0] / -p[2]) / P.w, (P.hy - P.K * p[1] / -p[2]) / P.h]; };
  const inside = (a0, a1, b0, b1, z0, z1, open, lim) => { const g = new Geo(), c = (i, j, k) => at(i ? a1 : a0, j ? b1 : b0, k ? z1 : z0); if (open !== 'a') g.quad(c(0, 0, 0), c(0, 1, 0), c(0, 1, 1), c(0, 0, 1)); if (open !== 'b') g.quad(c(1, 0, 0), c(0, 0, 0), c(0, 0, 1), c(1, 0, 1)); g.quad(c(1, 1, 0), c(1, 0, 0), c(1, 0, 1), c(1, 1, 1)).quad(c(0, 1, 0), c(1, 1, 0), c(1, 1, 1), c(0, 1, 1)).quad(c(0, 0, 0), c(1, 0, 0), c(1, 1, 0), c(0, 1, 0)).quad(c(0, 0, 1), c(0, 1, 1), c(1, 1, 1), c(1, 0, 1)); const m = mat(rooms, { win: RW }); 
    m.uniforms.lim = { value: new THREE.Vector4(...lim) }; m.fragmentShader = FRAG.replace('uniform vec4 win;', 'uniform vec4 win, lim;').replace('vec2 q=(u-win.xy)', 'u=lim.xy+(1.-abs(1.-mod((u-lim.xy)/(lim.zw-lim.xy),2.)))*(lim.zw-lim.xy); vec2 q=(u-win.xy)'); add(g, m); };
  const lim = (...c) => { const q = c.map(k => uv(...k)); return [Math.min(...q.map(k => k[0])) + .0012, Math.min(...q.map(k => k[1])) + .0022, Math.max(...q.map(k => k[0])) - .0012, Math.max(...q.map(k => k[1])) - .0022]; };
  inside(2.6, A1 - .03, B1 + .12, 5.9, .03, 2.84, 'b', lim([2.69, B1, .1], [2.69, B1, 2.4], [A1 - .75, B1, .12], [A1 - .75, B1, 2.7]));
  inside(3.44, A1 - .03, B1 + .12, 6.2, -3.42, SL - .04, 'b', lim([3.42, B1, -3.2], [3.42, B1, -.68], [A1 - .85, B1, -3.3], [A1 - .85, B1, -.74]));
  inside(.13, 2.2, 9.7, 12.4, .6, 2.88, 'a', lim([0, 10.12, 1.1], [0, 10.12, 2.8], [0, 11.86, 1.1], [0, 11.86, 2.78]));
  const g9 = new Geo(); for (const w of WIN.slice(1)) g9.quad(at(.1, w[1], w[2]), at(.1, w[0], w[2]), at(.1, w[0], w[3]), at(.1, w[1], w[3])); add(g9, M);
  // ---- bars and panes of the glass side
  const g10 = new Geo(), bar = (a0, a1, z0, z1) => g10.box(a0, a1, B1 - .02, B1 + .1, z0, z1, 'b', flat(.03, .032, .034));
  for (const [a0, a1] of [[5.2, 5.52], [7.08, 7.99], [9.22, A1]]) bar(a0, a1, 0, TOP); bar(2.67, A1, 2.84, TOP); bar(2.67, A1, 0, .09); for (const [a0, a1] of [[5.55, 5.84], [7.37, 7.95], [9.11, A1]]) bar(a0, a1, LOW, SL); bar(3.38, A1, SL - .12, SL); bar(3.38, A1, LOW, -3.24); g10.box(-.0, .1, 10.86, 11.24, 1.05, 2.86, 'a', flat(.03, .032, .034)); add(g10, M);
  const panes = []; const PF = `precision highp float; varying vec3 vW; uniform sampler2D map; uniform float k; varying vec2 e; void main(){ vec3 n=normalize(cross(dFdx(vW),dFdy(vW))), v=normalize(vW-cameraPosition); if(dot(n,v)>0.) n=-n; vec3 q=reflect(v,n); vec2 u=vec2(.62+q.x*.4,clamp(.4-q.y*.6,.02,.5)); float f=.02+.4*pow(1.-abs(dot(n,v)),4.); float b=smoothstep(.985,1.,max(abs(e.x*2.-1.),abs(e.y*2.-1.))); vec3 c=texture2D(map,u).rgb*(.7+b); gl_FragColor=vec4(c,k*clamp(f+b*.45+.03,0.,.6)); }`, PV = `varying vec3 vW; varying vec2 e; void main(){ e=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
  const pane = (a0, a1, z0, z1, j) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([at(a0, B1 - .03, z0), at(a1, B1 - .03, z0), at(a1, B1 - .03, z1), at(a0, B1 - .03, z0), at(a1, B1 - .03, z1), at(a0, B1 - .03, z1)].flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); const m = new THREE.ShaderMaterial({ vertexShader: PV, fragmentShader: PF, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { map: { value: far }, k: { value: 0 } } }); const o = add(g, m, scene, 5); o.userData.j = j; panes.push(o); };
  pane(2.68, 5.2, .09, 2.84, 0); pane(5.52, 7.08, .09, 2.84, 1); pane(7.99, 9.22, .09, 2.84, 2); pane(3.4, 5.55, -3.24, SL - .12, 3); pane(5.84, 7.37, -3.24, SL - .12, 4); pane(7.95, 9.11, -3.24, SL - .12, 5);
  const g11 = new Geo(); g11.quad(at(9.2, .06, -.02), at(13.38, .06, -.02), at(13.38, .06, 1.25), at(9.2, .06, 1.25)); const railO = add(g11, mat(rail, { win: P.rail, clear: true, cut: .02 }), scene, 4);
  railO.material.fragmentShader = FRAG.replace('t=texture2D(map,q);', 'if(q.x<0.||q.x>1.||q.y<0.||q.y>1.) discard; t=texture2D(map,q);');
  // ---- the slope: every point at the distance the picture gives it
  const im = ground.image, cv = document.createElement('canvas'), nx = cv.width = im.width, ny = cv.height = im.height, cx2 = cv.getContext('2d', { willReadFrequently: true }); cx2.drawImage(im, 0, 0); const px = cx2.getImageData(0, 0, nx, ny).data, pos = [], uvs = [], idx = [], F = [];
  for (let j = 0; j < ny + 2; j++) for (let i = 0; i < nx; i++) { const jj = Math.min(j, ny - 1), k = (jj * nx + i) * 4, x = (-.3 + 1.6 * i / (nx - 1)) * P.w; let f = 1 / Math.max(1e-3, (px[k] * 256 + px[k + 1]) / 65535 * .4); const y = jj / (ny - 1) * (P.h - 1); let X = (x - P.cx) / P.K * f, Y = -(y - P.hy) / P.K * f; if (j >= ny) { f = j === ny ? 1 : -14; Y -= j === ny ? .5 : 1.2; X *= 1.4; } pos.push(X, Y, -f); uvs.push(x / P.w, y / P.h); F.push(f); }
  const near = (a, b) => { const p = F[a], q = F[b]; return Math.abs(1 / p - 1 / q); };
  for (let j = 0; j < ny + 1; j++) for (let i = 0; i < nx - 1; i++) { const a = j * nx + i, b = a + 1, c = a + nx, d = c + 1; for (const t of [[a, c, b], [b, c, d]]) if (j >= ny - 1 || Math.max(near(t[0], t[1]), near(t[1], t[2]), near(t[0], t[2])) < .03) idx.push(...t); }
  const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); lg.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); lg.setIndex(idx);
  const LV = `varying vec2 vUv; varying vec3 vW; void main(){ vUv=uv; vW=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
  add(lg, new THREE.ShaderMaterial({ vertexShader: LV, side: THREE.DoubleSide, transparent: true, uniforms: { map: { value: land }, lights: G.lights, time: G.time, mist: G.mist }, fragmentShader: `precision highp float; varying vec2 vUv; varying vec3 vW; uniform sampler2D map; uniform float lights,time,mist; ${AIR.replace('float mist(', 'float fogn(')} void main(){ vec4 t=texture2D(map,vec2(vUv.x,min(vUv.y,.995))); if(t.a<.35) discard; vec3 n=normalize(cross(dFdx(vW),dFdy(vW))); float g0=abs(dot(n,normalize(vW))), g1=abs(dot(n,normalize(vW-cameraPosition))); float keep=smoothstep(.3,.55,g0/(g1+.0005)); keep=max(keep,step(.33,vUv.x)*step(vUv.x,.68)*step(.66,vUv.y)*smoothstep(.06,.14,g0/(g1+.0005))); keep*=max(smoothstep(-.02,.06,vUv.x),step(.44,vUv.y)); float w=smoothstep(.02,.14,t.r-t.b)*step(.12,vUv.x)*step(vUv.x,.56)*step(.5,vUv.y)*step(vUv.y,.72); t.rgb=mix(t.rgb,t.rgb*vec3(.42,.5,.6),w*(1.-smoothstep(.5,1.,lights))); float d=-vW.z; float m=fogn(vec2(vW.x*.035-time*.03,vW.z*.02))*smoothstep(26.,120.,d); t.rgb=mix(t.rgb,vec3(.4,.46,.48),m*mist*.8); gl_FragColor=vec4(t.rgb,smoothstep(.35,.75,t.a)*mix(1.,keep,smoothstep(0.,2.5,length(cameraPosition)))); }` }), scene, -2);
  { const n = 64, g = new THREE.BufferGeometry(), q = [], ii = []; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) q.push(-46 + 80 * i / (n - 1), slope[j * n + i] - .22, -(3 + 72 * j / (n - 1))); for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = j * n + i; ii.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); } g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); g.setIndex(ii);
    add(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: grass } }, vertexShader: `varying vec3 vW; void main(){ vW=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position-vec3(0.,3.*(1.-smoothstep(0.,2.5,length(cameraPosition))),0.),1.); }`, fragmentShader: `precision highp float; varying vec3 vW; uniform sampler2D map; ${AIR} void main(){ if(vW.z>-9.) discard; vec3 c=texture2D(map,vW.xz*vec2(.16,.24)+vW.y*.1).rgb; vec3 e=texture2D(map,vW.zx*vec2(.09,.13)+.3).rgb; c=mix(c,e,mist(vW.xz*.3))*(.65+.5*mist(vW.xz*.17+3.)); float d=-vW.z; c=mix(c,vec3(.2,.24,.25),smoothstep(40.,75.,d)*.7); gl_FragColor=vec4(c,1.); }` }), scene, -3); }
  // ---- valley and clouds far away, the name of the place between them and the ridge
  const plane = (d, frag, un, order, grow = 1.7) => { const g = new THREE.PlaneGeometry(1, 1), W = P.w / P.K * d * grow, H = P.h / P.K * d * grow, m = new THREE.ShaderMaterial({ vertexShader: `varying vec2 vUv; void main(){ vUv=vec2(uv.x,1.-uv.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`, fragmentShader: `precision highp float; varying vec2 vUv; ${un.decl || ''} uniform float time,mist,drift; ${AIR.replace('float mist(', 'float fogn(')} void main(){ vec2 u=(vUv-.5)*${grow.toFixed(3)}+.5; ${frag} }`, transparent: order > -9, depthWrite: false, depthTest: order > -9, uniforms: { time: G.time, mist: G.mist, drift: G.drift, ...un.u } }), o = add(g, m, scene, order); o.scale.set(W, H, 1); o.position.set((P.w / 2 - P.cx) / P.K * d, (P.hy - P.h / 2) / P.K * d, -d); return o; };
  plane(1400, `float r=texture2D(ridge,u).r; float cl=smoothstep(.56,.34,u.y)*(1.-r)*smoothstep(.0,.12,u.x+.35*(.45-u.y)); vec2 dv=vec2(.03,0.)*cl; float a=fract(drift),b=fract(drift+.5); vec3 c=mix(texture2D(map,u-dv*(a-.5)).rgb,texture2D(map,u-dv*(b-.5)).rgb,abs(a*2.-1.)); float e=smoothstep(.05,-.06,u.x)*smoothstep(.08,.2,u.y); c=mix(c,vec3(.17,.215,.235)+.1*fogn(vec2(u.x*7.-time*.01,u.y*9.)),e); gl_FragColor=vec4(c,1.);`, { decl: 'uniform sampler2D map,ridge;', u: { map: { value: far }, ridge: { value: ridge } } }, -10, 3.4);
  const T = plane(700, `vec2 w=(u-word.xy-vec2(0.,sink))/word.zw; if(w.x<0.||w.x>1.||w.y<0.||w.y>1.) discard; vec4 t=texture2D(map,w); gl_FragColor=vec4(t.rgb,t.a*see);`, { decl: 'uniform sampler2D map; uniform float sink,see; uniform vec4 word;', u: { map: { value: letters }, sink: { value: 0 }, see: { value: 1 }, word: { value: new THREE.Vector4() } } }, -8, 1.8);
  plane(560, `if(u.x>1.3||u.x<.3) discard; float r=texture2D(ridge,u).r; vec3 c=texture2D(map,u).rgb; float m=smoothstep(.42,.8,fogn(vec2(u.x*5.-time*.02,u.y*8.+time*.008)))*smoothstep(.72,.5,u.y)*mist*.7; c=mix(c,vec3(.52,.58,.6),m); gl_FragColor=vec4(c,r);`, { decl: 'uniform sampler2D map,ridge;', u: { map: { value: far }, ridge: { value: ridge } } }, -7, 1.6);
  // ---- camera: the picture's own lens, with its raised horizon
  let W = 1, H = 1; const S = { t: 0, intro: calm ? 1 : 0, lit: calm ? 1 : 0, lean: [0, 0], want: [0, 0], drag: 0, dragTo: 0, on: true, frame: null };
  const size = () => { W = holder.clientWidth; H = holder.clientHeight; r.setPixelRatio(Math.min(devicePixelRatio, W < 700 ? 1.5 : 1.75)); r.setSize(W, H); };
  size(); new ResizeObserver(size).observe(holder); holder.append(canvas);
  const eye = new THREE.Vector3(), to = new THREE.Vector3(), piv = new THREE.Vector3(...at(5, 7, 0)), col = i => CAM.keys.map(k => [k[0], k[i]]), C = [1, 2, 3, 4, 5, 6, 7].map(col), tall = () => W / H < 1.05;
  S.pose = t => {
    const [x, y, z, a, b, c, zoom] = C.map(k => read(k, t)), g = {}; for (const k in TRACK) g[k] = read(TRACK[k], t);
    G.lights.value = g.lights * S.lit; G.boards.value = g.boards; G.mist.value = g.mist;
    const tilt = Math.sin(Math.min(1, g.roof) * Math.PI * .5); roof.position.y = g.roof * LIFT.roof; roof.rotation.z = 0; chim.position.y = g.roof * LIFT.chimney;
    panes.forEach((o, i) => { const k = Math.max(0, Math.min(1, g.glass * 1.6 - (i % 3) * .3)), e = k * k * (3 - 2 * k); o.position.copy(dirB).multiplyScalar(-e * (LIFT.glass - (i % 3) * .7) * (i > 2 ? .6 : 1)); o.material.uniforms.k.value = Math.min(1, e * 3 + Math.min(1, t * 8) * .6); });
    railO.position.copy(dirB).multiplyScalar(-g.glass * LIFT.rail); railO.position.y = g.glass * .5;
    T.material.uniforms.sink.value = g.title * .34 + (1 - S.intro) * .05; T.material.uniforms.see.value = (1 - Math.max(0, g.title - .55) / .45) * S.intro;
    // walking the path, plus a little of the visitor's hand
    eye.set(x, y, z); to.set(a, b, c); const free = Math.min(1, t * 9 + .35), dx = S.lean[0] * HAND3.lean[0] * free, dy = -S.lean[1] * HAND3.lean[1] * free; eye.x += dx; eye.y += dy;
    const turn = S.drag; if (turn) { const v = eye.clone().sub(piv).applyAxisAngle(new THREE.Vector3(0, 1, 0), turn); eye.copy(v.add(piv)); const l = to.clone().sub(piv).applyAxisAngle(new THREE.Vector3(0, 1, 0), turn); to.copy(l.add(piv)); }
    cam.position.copy(eye); cam.lookAt(to);
    // cover the screen with the picture's frame, then let the lens tighten; tall screens stay on the house
    const ar = P.w / P.h, sc = Math.max(W / P.w, H / P.h) * zoom * (tall() ? (W / H < .7 ? .74 : .86) : 1) * (1 + (1 - S.intro) * (INTRO.zoom - 1)), f = P.K * sc; let ox = P.cx * sc - (P.w * sc - W) * .5, oy = P.hy * sc - (P.h * sc - H) * (W / H > ar * 1.05 ? .03 + .5 * Math.min(1, t / .25) : .5);
    if (tall()) { const m = Math.min(1, t / .15), hx = W * .5 + P.K * sc * .222; ox = hx * (1 - m) + W * .5 * m; const up = W < 700 ? .08 : 0; oy = H * (.5 - up) * (1 - m) + H * (.46 - up) * m; } else { const m = Math.min(1, t / .2); ox += (W * .5 - ox) * m * .5; }
    // the lettering stands where the picture has it; a tall screen gets the whole of it, above the roof
    if (tall()) { const px = sc * P.w, w = W * (W < 700 ? .9 : .78) / px, l = (P.cx * sc - ox + W * (W < 700 ? .05 : .17)) / px; T.material.uniforms.word.value.set(l, (P.hy * sc - oy + H * (W < 700 ? .095 : .07)) / (P.h * sc), w, w * P.w / 2.594 / P.h); } else T.material.uniforms.word.value.set(.30185, .04724, .57017, .39213);
    cam.near = .1; const n = .1; cam.projectionMatrix.makePerspective(-ox / f * n, (W - ox) / f * n, oy / f * n, -(H - oy) / f * n, n, 4000); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    return g;
  };
  const start = performance.now();
  S.draw = () => { if (!S.on) return; const s = calm ? 0 : (performance.now() - start) / 1000; G.time.value = s; G.drift.value = s / 26; const now = performance.now(), k = 1 - Math.pow(1 - HAND3.lerp, Math.min(12, (now - (S.last || now)) / 16.7)); S.last = now; for (const i of [0, 1]) S.lean[i] += (S.want[i] - S.lean[i]) * k; S.drag += (S.dragTo - S.drag) * k; S.frame = S.pose(S.t); r.render(scene, cam); };
  await r.compileAsync(scene, cam).catch(() => {}); S.renderer = r; S.cam = cam; S.canvas = canvas; return S;
}
