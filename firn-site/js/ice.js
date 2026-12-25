import * as THREE from 'three';
import { NOISE, FOG, BUMP } from './glsl.js';
import { sculpt, rand, smooth } from './geo.js';

export const ICE = [{ mesh: 'geode', y: 0, s: 1.12 }, { mesh: 'shard', y: 1, s: 1.06 }, { mesh: 'slab', y: 2, s: 1.16 }];

/* The studio mark, frozen inside the second block: a six-arm crystal on a shield. */
function emblem() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, 512, 512); x.translate(256, 256); x.lineCap = 'round'; x.lineJoin = 'round';
  x.filter = 'blur(3px)'; x.strokeStyle = '#fff'; x.lineWidth = 24;
  x.beginPath(); x.moveTo(-150, -176); x.lineTo(150, -176); x.quadraticCurveTo(178, -176, 178, -148); x.lineTo(178, 60); x.quadraticCurveTo(170, 160, 0, 214); x.quadraticCurveTo(-170, 160, -178, 60); x.lineTo(-178, -148); x.quadraticCurveTo(-178, -176, -150, -176); x.closePath(); x.stroke();
  x.fillStyle = 'rgba(255,255,255,.16)'; x.fill(); x.translate(0, -8); x.lineWidth = 21;
  for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -112); x.moveTo(-32, -92); x.lineTo(0, -62); x.lineTo(32, -92); x.stroke(); x.rotate(Math.PI / 3); }
  const t = new THREE.CanvasTexture(c); t.generateMipmaps = true; return t;
}

export function makeIce(shared) {
  const scene = new THREE.Scene(), mark = emblem(), rnd = rand(9);
  const V = `attribute vec2 aBake; varying vec3 vO,vN,vW,vR; varying vec2 vB;
    void main(){ vO=position; vB=aBake; vN=normalize(mat3(modelMatrix)*normal); vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vR=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-position; gl_Position=projectionMatrix*viewMatrix*w; }`;
  const F = NOISE + FOG + BUMP + `
    uniform sampler2D uMark; uniform float uKind; varying vec3 vO,vN,vW,vR; varying vec2 vB;
    void main(){
      vec3 N0=normalize(vN), N=bump(N0,vO,3.2,.26); N=bump(N,vO,15.,.10);
      vec3 V=normalize(cameraPosition-vW), R=normalize(-vR); float nv=max(dot(N,V),0.), thick=vB.y;
      vec2 uv=gl_FragCoord.xy/uRes;
      float seen=fogL(uv+N.xy*.42);                                    // the fog, bent through the block
      float l=seen*mix(.84,.55,thick);
      float t1=(.10-vO.z)/min(R.z,-.12), t2=(-.12-vO.z)/min(R.z,-.12); // two buried planes give real depth
      vec3 a=vO+R*max(t1,0.), b=vO+R*max(t2,0.);
      float veil=fbm(a*vec3(3.,1.6,3.)+2.), crack=pow(1.-abs(fbm(b*2.3+9.)-.47)*2.,14.);
      l+=(veil-.47)*.26+crack*.07;
      if(uKind>.5&&uKind<1.5){
        vec2 m=a.xy/vec2(1.22,1.30)+vec2(.54,.60), e=vec2(.012,0.); float k=0.;
        if(m.x>0.&&m.y>0.&&m.x<1.&&m.y<1.) k=textureLod(uMark,m+(N.xy-N0.xy)*.05,3.).r;
        float lit=textureLod(uMark,m+vec2(-.018,.018),2.6).r-textureLod(uMark,m+vec2(.018,-.018),2.6).r;
        l=mix(l,l*.72+.06,smoothstep(.02,.2,k)*(1.-smoothstep(.5,.9,k))); l+=smoothstep(.40,.95,k)*.20+lit*.16;
      }
      vec3 L1=normalize(vec3(-.55,.75,.45)), L2=normalize(vec3(.8,.1,.35));
      float form=dot(N,L1)*.5+.5; l*=mix(.55,1.22,form); l+=max(dot(N,L2),0.)*.10;
      if(uKind>1.5) l=mix(l,l*.35+.09+.46*form*form+.14*veil,.85*smoothstep(.0,.25,vO.z));
      if(uKind<.5){ vec3 q=(vO-vec3(.05,.03,.56))/vec3(.31,.80,.52); float hol=smoothstep(1.16,1.0,length(q)); l=mix(l*mix(1.,.80,smoothstep(.0,.3,vO.z)),.30+.72*smoothstep(-.35,.75,q.x+.30*fbm(vO*4.)),hol*.9); }
      l+=pow(max(dot(N,normalize(L1+V)),0.),18.)*.17+pow(max(dot(N,normalize(L2+V)),0.),30.)*.10;
      l*=mix(.46,1.,smoothstep(.15,.95,vB.x));
      l=mix(l,seen*1.10,pow(1.-nv,2.6)*.62);
      l+=(vn(vO*46.)-.5)*.055;
      gl_FragColor=vec4(tint(l),1.);
    }`;
  const items = ICE.map((o, i) => {
    const m = new THREE.Mesh(sculpt(o.mesh), new THREE.ShaderMaterial({ uniforms: { ...shared, uMark: { value: mark }, uKind: { value: i } }, vertexShader: V, fragmentShader: F }));
    m.scale.setScalar(o.s); scene.add(m); return m;
  });
  // splinters that broke off the lower edges
  const chip = new THREE.OctahedronGeometry(1, 0), cg = chip; cg.computeVertexNormals(); cg.setAttribute('aBake', new THREE.Float32BufferAttribute(new Float32Array(cg.attributes.position.count * 2).fill(.7), 2));
  const cm = new THREE.ShaderMaterial({ uniforms: { ...shared }, vertexShader: `varying vec3 vN;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: NOISE + FOG + `varying vec3 vN;void main(){float l=fogL(gl_FragCoord.xy/uRes+vN.xy*.3)*(.62+.5*max(dot(normalize(vN),normalize(vec3(-.5,.75,.45))),0.));gl_FragColor=vec4(tint(l),1.);}` });
  items.forEach((m, k) => {
    const n = [26, 34, 70][k], im = new THREE.InstancedMesh(cg, cm, n), d = new THREE.Object3D();
    for (let i = 0; i < n; i++) { const low = [-1.0, -.95, -.62][k]; d.position.set((rnd() - .5) * [1.0, 1.1, 1.75][k], low - Math.pow(rnd(), 1.6) * .42, (rnd() - .5) * .4); d.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6); const s = .010 + rnd() * rnd() * .042; d.scale.set(s, s * (1 + rnd() * 2), s); d.updateMatrix(); im.setMatrixAt(i, d.matrix); }
    im.frustumCulled = false; m.add(im);
  });
  const GAP = 9;
  const update = (S, dt, cam, ptr) => {
    const t = shared.uTime.value;
    items.forEach((m, i) => {
      const d = S.ice - i; m.visible = Math.abs(d) < .5; m.position.set([.05, .10, .22][i], d * GAP + Math.sin(t * .7 + i) * .03, 0);
      m.rotation.set(d * [.8, -.6, 1.1][i] + .04 * ptr.sy, [.05, -.24, -.16][i] + d * [-3.8, -4.6, -3.4][i] + .22 * ptr.sx, [.03, -.20, -.13][i] - d * [.3, .6, 1.5][i]);
    });
  };
  return { scene, items, update };
}
