import * as THREE from 'three';
import { FLAVOURS, INSIDE } from './score.js';

/* Label, unrolled. The front faces u=.5, the back is centred on the seam. */
export function label(f, W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), F = FLAVOURS[f], k = H / 1000, w = W / k;
  x.scale(k, k); let g = x.createLinearGradient(0, 0, 0, 1000); g.addColorStop(0, F.body); g.addColorStop(.6, F.body); g.addColorStop(1, F.deep); x.fillStyle = g; x.fillRect(0, 0, w, 1000);
  x.globalAlpha = .13; x.fillStyle = F.acc; for (let i = 0; i < 9; i++) { x.save(); x.translate(w * (.08 + i * .115), 1000); x.transform(1, 0, -.35, 1, 0, 0); x.fillRect(0, -900 + (i % 3) * 240, 16 + (i % 2) * 34, 900); x.restore(); } x.globalAlpha = 1;
  const font = (s, wt = 900) => { x.font = `italic ${wt} ${s}px Archivo`; x.fontStretch = 'expanded'; };
  // NAAR, stacked and slanted
  const L = [[-70, 190, -42, 0, 0, 0, 24, 170], [-70, 0, 0, 0, 0, 0, 0, 0]]; void L; x.fillStyle = '#fff'; x.strokeStyle = '#fff'; x.lineJoin = 'miter'; x.miterLimit = 3;
  const glyph = { N: [[[0, 1], [0, 0], [.34, 0], [.72, .56], [.72, 0], [1, 0], [1, 1], [.67, 1], [.28, .43], [.28, 1]]], A: [[[0, 1], [.30, 0], [.74, 0], [1, 1], [.69, 1], [.645, .80], [.345, .80], [.29, 1]], [[.40, .585], [.60, .585], [.515, .20]]], R: [[[0, 1], [0, 0], [.72, 0], [.97, .12], [1, .34], [.90, .55], [.74, .62], [1, 1], [.66, 1], [.45, .66], [.28, .66], [.28, 1]], [[.28, .24], [.62, .24], [.71, .335], [.62, .43], [.28, .43]]] };
  x.save(); x.translate(w / 2, 0); 'NAAR'.split('').forEach((ch, i) => { const y0 = 62 + i * 189, h = 176, sk = -.20, W0 = 262; x.beginPath(); glyph[ch].forEach(p => { p.forEach(([a, b], j) => { const Y = y0 + b * h - (a - .5) * 46, X = (a - .5) * W0 - (Y - 440) * sk * .62 * -1 * .55; x[j ? 'lineTo' : 'moveTo'](X, Y); }); x.closePath(); }); x.fill('evenodd'); });
  x.restore();
  x.textAlign = 'center'; x.fillStyle = F.acc; font(74); x.save(); x.translate(w / 2 + 44, 902); x.transform(1, -.10, 0, 1, 0, 0); x.fillText('ENERGY', 0, 0); x.restore(); x.fillStyle = '#fff'; font(23, 700); x.save(); x.translate(w / 2 + 52, 946); x.transform(1, -.10, 0, 1, 0, 0); x.fillText('250 ml | Zero nonsense', 0, 0); x.restore();
  // side strips
  const strip = u => { x.save(); x.translate(w * u, 520); x.rotate(Math.PI / 2); x.fillStyle = F.acc; font(60); x.textAlign = 'center'; x.fillText(F.name[0].toUpperCase(), 0, -8); x.fillText(F.name[1].toUpperCase(), 0, 48); font(20, 700); x.textAlign = 'left'; x.fillText('natural caffeine', 235, 4); x.fillText('low calorie', 235, 30); x.fillText('NAAR energy drink', -440, 20); x.restore(); };
  strip(.338); strip(.80);
  // back
  for (const o of [0, w]) { x.save(); x.translate(o, 0); x.textAlign = 'left'; x.fillStyle = F.acc; font(47); x.fillText('THE RIGHT', -125, 120); x.fillText('KICK.', -125, 163);
    INSIDE.forEach((b, i) => { const y = [220, 325, 432, 545][i]; x.strokeStyle = F.acc; x.lineWidth = 2.6; x.lineCap = 'round'; x.save(); x.translate(-168, y - 16); x.scale(1.7, 1.7); x.stroke(new Path2D(b.icon)); x.restore(); x.fillStyle = '#eafff6'; font(27); let yy = y; b.h.forEach(l => { x.fillText(l.toUpperCase(), -118, yy); yy += 24; }); x.fillStyle = F.acc; font(13.5, 600); const words = b.p.split(' '); let ln = ''; words.forEach(q => { if (x.measureText(ln + q).width > 250) { x.fillText(ln, -118, yy); yy += 15; ln = ''; } ln += q + ' '; }); if (yy < y + 86) x.fillText(ln, -118, yy); });
    x.fillStyle = F.acc; font(30); x.fillText('SERVE ICE COLD', -118, 668); font(13.5, 600); ['Shake? Please don’t.', 'Keep it in the fridge door.', 'Not for children.'].forEach((l, i) => x.fillText(l, -118, 692 + i * 17));
    x.fillStyle = '#eef'; x.fillRect(8, 770, 132, 150); x.fillStyle = '#111'; for (let i = 0, X = 18; X < 130; i++) { const b = 2 + (i * 7 % 4); x.fillRect(X, 782, b, 112); X += b + 2 + (i * 5 % 3); } x.strokeStyle = '#eef'; x.lineWidth = 5; x.strokeRect(-105, 790, 62, 62); x.beginPath(); x.moveTo(-92, 834); x.lineTo(-74, 804); x.lineTo(-56, 834); x.closePath(); x.stroke(); x.fillStyle = '#eef'; font(13, 700); x.fillText('Recycle me', -112, 878); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; return t;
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
export function makeCan(S, env, tex) {
  const u = { uLit: { value: 1 }, uRim: { value: .5 }, uDark: { value: 0 }, uFocus: { value: .7 }, uShow: { value: 1 }, uGlow: { value: new THREE.Color('#35c08a') } }, g = new THREE.Group();
  const m = new THREE.MeshStandardMaterial({ map: tex, metalness: .62, roughness: .30, envMap: env }), metal = new THREE.MeshStandardMaterial({ color: '#c9ccd4', metalness: 1, roughness: .24, envMap: env });
  const patch = lab => s => { Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uRim,uLit,uDark,uFocus,uShow; uniform vec3 uGlow;').replace('#include <opaque_fragment>', lab ? `
      vec3 L=diffuseColor.rgb; float lum=max(L.r,max(L.g,L.b)); outgoingLight=outgoingLight*(.022+.978*uLit)+L*.34*uLit; float strip=1.-smoothstep(.05,.15,abs(normalize(vNormal).x+.60)); outgoingLight+=mix(L,vec3(.8),.16)*strip*uRim*1.5*(1.-uLit);
      float band=1.-smoothstep(.035,.075,abs(vMapUv.y-uFocus)); vec3 ink=vec3(.004,.006,.026); vec3 rimOnly=vec3(0.); float txt=smoothstep(.10,.55,L.g*.7+L.r*.2+L.b*.3-.03);
      vec3 dk=ink+rimOnly+uGlow*txt*band*1.15+uGlow*band*.045; float edge=max(0.,1.-abs(dot(normalize(vNormal),normalize(vViewPosition)))); 
      vec3 sh=totalSpecular/max(material.specularColor,vec3(.03)); outgoingLight=mix(outgoingLight,dk+min(vec3(dot(sh,vec3(.33))),vec3(2.))*vec3(.014,.022,.034),uDark);
      #include <opaque_fragment>` : `outgoingLight*=mix(mix(.42,1.,uLit),.34,uDark);\n#include <opaque_fragment>`); };
  m.onBeforeCompile = patch(true); metal.onBeforeCompile = patch(false); metal.customProgramCacheKey = () => 'metal'; m.customProgramCacheKey = () => 'label';
  const body = new THREE.Mesh(S.body, m); g.add(body); const base = new THREE.Mesh(S.base, new THREE.MeshBasicMaterial({ color: '#b9b7bd' })); g.add(base); g.userData.base = base; for (const k of ['ends', 'top', 'tab', 'mouth']) g.add(new THREE.Mesh(S[k], metal)); return { g, u, m, metal };
}
