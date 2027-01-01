import * as THREE from 'three';
import { FLAVOURS, INSIDE } from './score.js';

/* The label, unrolled. The front faces u=.5, the back is centred on the seam. ART holds the pictures it needs. */
export const ART = {};
const spaced = (x, t, X, Y, gap) => { let w = -gap; for (const ch of t) w += x.measureText(ch).width + gap; let p = X - w / 2; x.textAlign = 'left'; for (const ch of t) { x.fillText(ch, p, Y); p += x.measureText(ch).width + gap; } };
export function label(f, W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), F = FLAVOURS[f], k = H / 1000, w = W / k, own = f === 1;
  x.scale(k, k); let g = x.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, F.body); g.addColorStop(.55, F.body); g.addColorStop(1, F.deep); x.fillStyle = g; x.fillRect(0, 0, w, 1000);
  x.globalAlpha = .13; x.fillStyle = F.acc; for (let i = 0; i < 9; i++) { x.save(); x.translate(w * (.08 + i * .115), 1000); x.transform(1, 0, -.35, 1, 0, 0); x.fillRect(0, -900 + (i % 3) * 240, 16 + (i % 2) * 34, 900); x.restore(); } x.globalAlpha = 1;
  // the waterfall painting, edges melted into the body, tinted for the other five
  const a = document.createElement('canvas'), aw = 520, ah = 440; a.width = aw * k; a.height = ah * k; const y = a.getContext('2d'); y.scale(k, k); y.drawImage(ART.art, 0, 0, aw, ah);
  if (!own) { y.globalCompositeOperation = 'color'; y.globalAlpha = .62; y.fillStyle = F.spot; y.fillRect(0, 0, aw, ah); y.globalAlpha = 1; }
  y.globalCompositeOperation = 'destination-in'; for (const [X, Y, s] of [[aw, 0, [0, .16, .84, 1]], [0, ah, [0, .20, .86, 1]]]) { g = y.createLinearGradient(0, 0, X, Y); s.forEach((q, i) => g.addColorStop(q, i % 3 ? '#000' : 'transparent')); y.fillStyle = g; y.fillRect(0, 0, aw, ah); }
  g = x.createLinearGradient(w / 2 - 300, 0, w / 2 + 300, 0); g.addColorStop(0, F.deep + '00'); g.addColorStop(.25, F.deep); g.addColorStop(.75, F.deep); g.addColorStop(1, F.deep + '00'); x.globalAlpha = .5; x.fillStyle = g; x.fillRect(w / 2 - 300, 0, 600, 1000); x.globalAlpha = 1; x.drawImage(a, w / 2 - aw / 2, 356, aw, ah);
  const font = (s, wt = 900) => { x.font = `italic ${wt} ${s}px Archivo`; x.fontStretch = 'expanded'; }, up = (s, wt = 500) => { x.font = `${wt} ${s}px Archivo`; x.fontStretch = 'semi-condensed'; };
  x.fillStyle = '#f2f4f0'; x.drawImage(ART.mark, w / 2 - 92, 92, 184, 129); up(88); spaced(x, 'VERDA', w / 2, 304, 15); up(31); spaced(x, 'ORGANIC ENERGY', w / 2, 349, 5.2);
  up(39); spaced(x, 'NATURAL ENERGY', w / 2, 836, 2); spaced(x, 'FROM NATURE', w / 2, 881, 2); up(23); spaced(x, '12 FL OZ (355 ML)', w / 2, 943, 1);
  // side strips
  const strip = u => { x.save(); x.translate(w * u, 520); x.rotate(Math.PI / 2); x.fillStyle = F.acc; font(56); x.textAlign = 'center'; x.fillText(F.name[0].toUpperCase(), 0, -6); x.fillText(F.name[1].toUpperCase(), 0, 46); font(19, 700); x.textAlign = 'left'; x.fillText('plant powered', 292, 4); x.fillText('zero sugar', 292, 28); x.fillText('VERDA organic energy', -468, 16); x.restore(); };
  strip(.247); strip(.753); ['tea', 'guarana', 'maca', 'schisandra', 'mint'].forEach((n, i) => x.drawImage(ART[n], w * .823 - 34, 250 + i * 104, 88, 88 * ART[n].height / ART[n].width));
  // back
  for (const o of [0, w]) { x.save(); x.translate(o, 0); x.textAlign = 'left'; x.fillStyle = F.acc; font(43); x.fillText('POWERED BY', -160, 120); x.fillText('PLANTS.', -160, 163);
    INSIDE.forEach((b, i) => { const y = [220, 325, 432, 545][i]; x.strokeStyle = F.acc; x.lineWidth = 1.5; x.lineCap = 'round'; x.lineJoin = 'round'; x.save(); x.translate(-168, y - 16); x.scale(1.7, 1.7); x.stroke(new Path2D(b.icon)); x.restore(); x.fillStyle = '#eafff6'; font(27); let yy = y; b.h.forEach(l => { x.fillText(l.toUpperCase(), -118, yy); yy += 24; }); x.fillStyle = F.acc; font(13.5, 600); const words = b.p.split(' '); let ln = ''; words.forEach(q => { if (x.measureText(ln + q).width > 250) { x.fillText(ln, -118, yy); yy += 15; ln = ''; } ln += q + ' '; }); if (yy < y + 86) x.fillText(ln, -118, yy); });
    x.fillStyle = F.acc; font(30); x.fillText('SERVE ICE COLD', -118, 668); font(13.5, 600); ['Turn it once, gently.', 'Keep it in the fridge door.', 'Not for children.'].forEach((l, i) => x.fillText(l, -118, 692 + i * 17));
    x.fillStyle = '#eef'; x.fillRect(8, 770, 132, 150); x.fillStyle = '#111'; for (let i = 0, X = 18; X < 130; i++) { const b = 2 + (i * 7 % 4); x.fillRect(X, 782, b, 112); X += b + 2 + (i * 5 % 3); } x.strokeStyle = '#eef'; x.lineWidth = 5; x.strokeRect(-105, 790, 62, 62); x.beginPath(); x.moveTo(-92, 834); x.lineTo(-74, 804); x.lineTo(-56, 834); x.closePath(); x.stroke(); x.fillStyle = '#eef'; font(13, 700); x.fillText('Recycle me', -112, 878); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; return t;
}
/* Condensation: each bead is written straight into a normal map (rg) with its height in blue. Shared by every can. */
export function beads(W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), I = x.createImageData(W, H), d = I.data, k = H / 1000; let s = 11; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < d.length; i += 4) { d[i] = d[i + 1] = 128; d[i + 3] = 255; }
  for (let n = 0; n < 3400; n++) { const r = (1.5 + 8.2 * R() ** 5.5) * k, run = r > 5 * k && R() < .4 ? 1.8 + R() * 2 : 1 + R() * .3, X = R() * W, Y = R() * H, a = 1 + R() * .25, tx = Math.abs(X / W - .5), ty = Y / H; if (r > 2.2 * k && tx < .165 && ((ty > .07 && ty < .37) || (ty > .79 && ty < .96))) continue;   // the print stays readable
    for (let j = -Math.ceil(r * run); j <= r * run; j++) for (let i = -Math.ceil(r * a); i <= r * a; i++) { const u = i / (r * a) * (1 + .22 * j / (r * run) * -1), v = j / (r * run), q = u * u + v * v; if (q >= 1) continue; const px = ((Math.round(X + i) % W) + W) % W, py = Math.round(Y + j); if (py < 0 || py >= H) continue; const o = (py * W + px) * 4, e = Math.sqrt(q); d[o] = 128 + 105 * u * e; d[o + 1] = 128 - 105 * v * e; d[o + 2] = 255 * Math.sqrt(1 - q); } }
  x.putImageData(I, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}

const lathe = (P, seg) => { const g = new THREE.LatheGeometry(P.map(([r, y]) => new THREE.Vector2(r, y)), seg, Math.PI); return g; };
/* A slim can one unit tall. */
export function shapes() {
  const body = lathe([[.146, -.470], [.160, -.457], [.174, -.444], [.1805, -.428], [.181, -.41], [.181, 0], [.181, .395], [.1805, .412], [.177, .428], [.168, .444], [.157, .457]], 72), p = body.attributes.position, uv = body.attributes.uv; for (let i = 0; i < p.count; i++) uv.setY(i, (p.getY(i) + .470) / .927);
  const ends = lathe([[0, -.462], [.07, -.466], [.118, -.476], [.128, -.494], [.134, -.499], [.140, -.492], [.146, -.470]], 60), top = lathe([[.157, .457], [.1535, .466], [.156, .478], [.164, .487], [.166, .495], [.162, .5], [.155, .497], [.150, .482], [.146, .468], [.138, .464], [.128, .472], [0, .474]], 60);
  const tab = new THREE.Shape(); tab.absellipse(0, .015, .040, .070, 0, 7); const h1 = new THREE.Path(); h1.absellipse(0, .042, .023, .024, 0, 7); tab.holes.push(h1); const tg = new THREE.ExtrudeGeometry(tab, { depth: .006, bevelEnabled: true, bevelSize: .004, bevelThickness: .003, bevelSegments: 2, curveSegments: 20 }); tg.rotateX(-Math.PI / 2); tg.translate(0, .479, .015);
  const mo = new THREE.TorusGeometry(.05, .003, 6, 30); mo.rotateX(-Math.PI / 2); mo.scale(1, 1, 1.15); mo.translate(0, .475, .062); return { body, ends, top, tab: tg, mouth: mo, base: new THREE.CircleGeometry(.119, 40).rotateX(Math.PI / 2).translate(0, -.4775, 0) };
}
export function studioEnv(renderer) {
  const s = new THREE.Scene(), add = (w, h, x, y, z, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k * 1.03), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new THREE.Color(.03, .03, .04); add(1.5, 14, -9, 1, 3.0, 9); add(.7, 12, -7, 0, 7, 2.2); add(1.2, 12, 9, 2, 1, 3.4); add(7, 3, 1, 10, 3, 9); add(12, 5, 0, -8, 5, 1.5);
  const g = new THREE.PMREMGenerator(renderer), t = g.fromScene(s, .02).texture; g.dispose(); return t;
}
/* One can. lit: studio light. rim: edge strip. dark + focus: the back label with one glowing band. */
export function makeCan(S, env, tex, drops) {
  const u = { uLit: { value: 1 }, uRim: { value: .5 }, uDark: { value: 0 }, uFocus: { value: .7 }, uShow: { value: 1 }, uGlow: { value: new THREE.Color('#35c08a') }, uBeads: { value: drops } }, g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ map: tex, metalness: .62, roughness: .30, envMap: env }), metal = new THREE.MeshStandardMaterial({ color: '#c9ccd4', metalness: 1, roughness: .24, envMap: env });
  const patch = lab => s => { Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uRim,uLit,uDark,uFocus,uShow; uniform vec3 uGlow; uniform sampler2D uBeads;').replace('#include <normal_fragment_maps>', !lab ? '' : `
      vec3 bd=texture2D(uBeads,vMapUv).rgb; vec2 bn=(bd.rg-vec2(.502))*2.; float bead=smoothstep(0.,.25,bd.b); vec3 dpx=dFdx(-vViewPosition),dpy=dFdy(-vViewPosition); vec2 du=dFdx(vMapUv),dv=dFdy(vMapUv);
      vec3 q1=cross(dpy,normal),q0=cross(normal,dpx),TT=q1*du.x+q0*dv.x,BB=q1*du.y+q0*dv.y; float dt=max(dot(TT,TT),dot(BB,BB)); float sc=dt==0.?0.:inversesqrt(dt); normal=normalize(normal+(TT*bn.x+BB*bn.y)*sc*1.15); roughnessFactor=mix(roughnessFactor,.12,bead);`).replace('#include <opaque_fragment>', lab ? `
      vec3 L=diffuseColor.rgb; float lum=max(L.r,max(L.g,L.b)); outgoingLight=outgoingLight*(.022+.978*uLit)+L*.34*uLit; float strip=1.-smoothstep(.05,.15,abs(normalize(vNormal).x+.60)); outgoingLight+=mix(L,vec3(.8),.16)*strip*uRim*1.5*(1.-uLit);
      outgoingLight+=L*bead*(bn.y*-.55+.10)*(.12+.88*uLit); outgoingLight+=vec3(.9,1.,.95)*smoothstep(.45,.75,-bn.x*.6+bn.y*.8)*bead*(.05+.38*uLit)*(1.-uDark);
      float band=1.-smoothstep(.035,.075,abs(vMapUv.y-uFocus)); vec3 ink=vec3(.004,.006,.026); vec3 rimOnly=vec3(0.); float txt=smoothstep(.10,.55,L.g*.7+L.r*.2+L.b*.3-.03); { float seam=fract(vMapUv.x); seam=min(seam,1.-seam); txt*=1.-smoothstep(.160,.172,seam); }
      vec3 dk=ink+rimOnly+uGlow*txt*band*1.15+uGlow*band*.045; float edge=max(0.,1.-abs(dot(normalize(vNormal),normalize(vViewPosition)))); 
      vec3 sh=totalSpecular/max(material.specularColor,vec3(.03)); outgoingLight=mix(outgoingLight,dk+min(vec3(dot(sh,vec3(.33))),vec3(2.))*vec3(.014,.022,.034),uDark);
      #include <opaque_fragment>` : `outgoingLight*=mix(mix(.42,1.,uLit),.34,uDark);\n#include <opaque_fragment>`); };
  m.onBeforeCompile = patch(true); metal.onBeforeCompile = patch(false); metal.customProgramCacheKey = () => 'metal'; m.customProgramCacheKey = () => 'label';
  const body = new THREE.Mesh(S.body, m); g.add(body); const base = new THREE.Mesh(S.base, new THREE.MeshBasicMaterial({ color: '#b9b7bd' })); g.add(base); g.userData.base = base; for (const k of ['ends', 'top', 'tab', 'mouth']) g.add(new THREE.Mesh(S[k], metal)); return { g, u, m, metal };
}
