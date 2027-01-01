import * as THREE from 'three';

/* The label is the picture's own can, unrolled (img/label.webp). Only the back, which the picture does not show, is written here. */
export function label(img, blocks, head, W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), k = H / 1000, w = W / k; x.scale(k, k); x.drawImage(img, 0, 0, w, 1000);
  for (const o of [0, w]) { x.save(); x.translate(o, 0); x.textAlign = 'left'; x.fillStyle = '#eef4ea'; x.font = '500 40px Barlow'; head.forEach((l, i) => x.fillText(l.toUpperCase(), -158, 112 + i * 44));
    blocks.forEach((b, i) => { const y = [238, 400, 562, 724][i]; x.strokeStyle = x.fillStyle = '#eef4ea'; x.lineWidth = 1.5; x.lineCap = x.lineJoin = 'round'; x.save(); x.translate(-160, y - 24); x.scale(1.75, 1.75); x.stroke(new Path2D(b.icon)); x.restore();
      x.font = '500 34px Barlow'; let yy = y; b.h.forEach(l => { x.fillText(l.toUpperCase(), -104, yy); yy += 34; }); x.font = '400 15.5px Inter'; yy -= 8; let ln = ''; b.p.split(' ').forEach(q => { if (x.measureText(ln + q).width > 232) { x.fillText(ln, -104, yy); yy += 20; ln = ''; } ln += q + ' '; }); x.fillText(ln, -104, yy); }); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = THREE.RepeatWrapping; return t;
}
/* Condensation: each bead is written straight into a normal map (rg) with its height in blue. Shared by every can. */
export function beads(W, H) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), I = x.createImageData(W, H), d = I.data, k = H / 1000; let s = 11; const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < d.length; i += 4) { d[i] = d[i + 1] = 128; d[i + 3] = 255; }
  for (let n = 0; n < 2200; n++) { const r = (1.5 + 8.2 * R() ** 5.5) * k, run = r > 5 * k && R() < .4 ? 1.8 + R() * 2 : 1 + R() * .3, X = R() * W, Y = R() * H, a = 1 + R() * .25, tx = Math.abs(X / W - .5), ty = Y / H; if (r > 2.2 * k && tx < .165 && ((ty > .07 && ty < .37) || (ty > .79 && ty < .96))) continue;   // the print stays readable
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
  const m = new THREE.MeshStandardMaterial({ map: tex, metalness: .22, roughness: .30, envMap: env }), metal = new THREE.MeshStandardMaterial({ color: '#c9ccd4', metalness: 1, roughness: .24, envMap: env });
  const patch = lab => s => { Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uRim,uLit,uDark,uFocus,uShow; uniform vec3 uGlow; uniform sampler2D uBeads;').replace('#include <normal_fragment_maps>', !lab ? '' : `
      vec3 bd=texture2D(uBeads,vMapUv).rgb; vec2 bn=(bd.rg-vec2(.502))*2.; float bead=smoothstep(0.,.25,bd.b); vec3 dpx=dFdx(-vViewPosition),dpy=dFdy(-vViewPosition); vec2 du=dFdx(vMapUv),dv=dFdy(vMapUv);
      vec3 q1=cross(dpy,normal),q0=cross(normal,dpx),TT=q1*du.x+q0*dv.x,BB=q1*du.y+q0*dv.y; float dt=max(dot(TT,TT),dot(BB,BB)); float sc=dt==0.?0.:inversesqrt(dt); normal=normalize(normal+(TT*bn.x+BB*bn.y)*sc*1.15); roughnessFactor=mix(roughnessFactor,.12,bead);`).replace('#include <opaque_fragment>', lab ? `
      vec3 L=diffuseColor.rgb; float lum=max(L.r,max(L.g,L.b)); outgoingLight=outgoingLight*(.022+.978*uLit)+L*vec3(.50,.62,.54)*uLit; float strip=1.-smoothstep(.05,.15,abs(normalize(vNormal).x+.60)); outgoingLight+=mix(L,vec3(.8),.16)*strip*uRim*1.5*(1.-uLit);
      outgoingLight+=L*bead*(bn.y*-.55+.10)*(.12+.88*uLit); outgoingLight+=vec3(.9,1.,.95)*smoothstep(.45,.75,-bn.x*.6+bn.y*.8)*bead*(.05+.38*uLit)*(1.-uDark);
      float band=1.-smoothstep(.048,.088,abs(vMapUv.y-uFocus)); vec3 ink=vec3(.003,.016,.012); vec3 rimOnly=vec3(0.); float txt=smoothstep(.10,.55,L.g*.7+L.r*.2+L.b*.3-.03); { float seam=fract(vMapUv.x); seam=min(seam,1.-seam); txt*=1.-smoothstep(.160,.172,seam); }
      vec3 dk=ink+rimOnly+uGlow*txt*band*1.15+uGlow*band*.045; float edge=max(0.,1.-abs(dot(normalize(vNormal),normalize(vViewPosition)))); 
      vec3 sh=totalSpecular/max(material.specularColor,vec3(.03)); outgoingLight=mix(outgoingLight,dk+min(vec3(dot(sh,vec3(.33))),vec3(2.))*vec3(.010,.026,.020),uDark);
      #include <opaque_fragment>` : `outgoingLight*=mix(mix(.42,1.,uLit),.34,uDark);\n#include <opaque_fragment>`); };
  m.onBeforeCompile = patch(true); metal.onBeforeCompile = patch(false); metal.customProgramCacheKey = () => 'metal'; m.customProgramCacheKey = () => 'label';
  const body = new THREE.Mesh(S.body, m); g.add(body); const base = new THREE.Mesh(S.base, new THREE.MeshBasicMaterial({ color: '#b9b7bd' })); g.add(base); g.userData.base = base; for (const k of ['ends', 'top', 'tab', 'mouth']) g.add(new THREE.Mesh(S[k], metal)); return { g, u, m, metal };
}
