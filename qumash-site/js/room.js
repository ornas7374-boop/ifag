// A pale wet room: soft wall, mirror floor with ripples, side light that shows the folds.
import * as T from 'three';
export function room(canvas) {
  const r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }); r.toneMapping = T.NoToneMapping; r.shadowMap.enabled = false;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 40), mir = new T.PerspectiveCamera(30, 1, .1, 40); mir.matrixAutoUpdate = true;
  scene.add(new T.HemisphereLight('#f4fbff', '#b9b3ad', 1.38)); const key = new T.DirectionalLight('#fff3e2', 3.3); key.position.set(-4, 1.6, 1.9); const back = new T.DirectionalLight('#dff1ff', .8); back.position.set(3, 3, -4); scene.add(key, back);
  const tint = { value: new T.Color('#cfdcdd') };
  const wall = new T.Mesh(new T.SphereGeometry(18, 32, 24), new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { t: tint }, vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 v;uniform vec3 t;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}void main(){vec3 d=normalize(v-vec3(0.,1.,0.));float g=smoothstep(-.05,.75,abs(d.y));vec3 c=mix(mix(vec3(.945,.96,.955),t,.35),mix(vec3(.72,.79,.80),t,.55),g);c*=1.-.16*smoothstep(.2,1.,abs(d.x));c+=(h(gl_FragCoord.xy)-.5)/200.;gl_FragColor=vec4(c,1.);}` })); wall.renderOrder = -9; scene.add(wall);
  const rt = new T.WebGLRenderTarget(4, 4, { samples: 2 });
  const fu = { m: { value: rt.texture }, res: { value: new T.Vector2() }, time: { value: 0 }, t: tint, amp: { value: 1 } };
  const floor = new T.Mesh(new T.PlaneGeometry(30, 16).rotateX(-Math.PI / 2).translate(0, 0, -2), new T.ShaderMaterial({ uniforms: fu, transparent: true, vertexShader: 'varying vec3 w;void main(){w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 w;uniform sampler2D m;uniform vec2 res;uniform float time,amp;uniform vec3 t;
    float rip(vec2 p){return sin(p.x*9.+time*.8+sin(p.y*7.+time*.5)*1.3)*.5+sin(p.y*17.-time*1.1+p.x*4.)*.35+sin((p.x+p.y)*31.+time*1.7)*.15;}
    void main(){vec2 u=gl_FragCoord.xy/res;u.y=1.-u.y;float n=rip(w.xz),far=length(w-cameraPosition);vec2 o=vec2(n*.0035,rip(w.zx+3.)*.007)*amp;vec3 c=vec3(0.);float s=0.;float bl=.0025+.010*smoothstep(0.,.45,abs(u.y-.42));
      for(int i=0;i<9;i++){float a=float(i)*2.4,q=sqrt(float(i)/9.);float k=1.-q*.6;c+=texture2D(m,u+o+vec2(cos(a),sin(a)*1.6)*q*bl).rgb*k;s+=k;}c/=s;
      float fr=mix(.62,.88,smoothstep(2.,7.,far))*smoothstep(.0,1.,(gl_FragCoord.y/res.y-(res.x<res.y?.13:.02))/.26);vec3 base=mix(vec3(.80,.85,.85),t,.4);c=mix(base*.92,c,fr);c+=n*.010;float e=1.-smoothstep(5.5,9.8,-w.z+abs(w.x)*.12);gl_FragColor=vec4(c,e);}` })); floor.renderOrder = -5; scene.add(floor);
  let dpr = Math.min(devicePixelRatio, 2);
  const S = { r, scene, cam, tint, fu, floor, ring: null, size(w = innerWidth, h = innerHeight, d = dpr) { r.setPixelRatio(d); r.setSize(w, h, false); cam.aspect = mir.aspect = w / h; cam.updateProjectionMatrix(); mir.projectionMatrix.copy(cam.projectionMatrix); const v = r.getDrawingBufferSize(new T.Vector2()); fu.res.value.copy(v); rt.setSize(Math.ceil(v.x * .5), Math.ceil(v.y * .5)); }, lower() { if (dpr <= .8) return false; dpr = Math.max(.8, dpr - .35); S.size(); return true; },
    look: new T.Vector3(), draw(t) { fu.time.value = t; cam.lookAt(S.look); mir.position.set(cam.position.x, -cam.position.y, cam.position.z); mir.lookAt(S.look.x, -S.look.y, S.look.z); mir.projectionMatrix.copy(cam.projectionMatrix); floor.visible = false; r.setRenderTarget(rt); r.render(scene, mir); r.setRenderTarget(null); floor.visible = true; r.render(scene, cam); } };
  S.size(); return S;
}
const weave = new T.TextureLoader().load('img/n-weave.webp'); weave.wrapS = weave.wrapT = T.RepeatWrapping; weave.channel = 1;
export function fabric(map) { map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8; const m = new T.MeshStandardMaterial({ map, normalMap: weave, normalScale: new T.Vector2(.35, .35), roughness: .62, side: T.DoubleSide });
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>\n if(!gl_FrontFacing) diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.33)))*.3+.62,.62); vec2 ed=min(vMapUv,1.-vMapUv); float hem=smoothstep(.0,.004,min(ed.x,ed.y)); diffuseColor.rgb*=mix(.72,1.,hem);`)
    .replace('#include <aomap_fragment>', `float gz=pow(1.-saturate(abs(dot(normal,normalize(vViewPosition)))),2.5); reflectedLight.indirectDiffuse+=gz*(diffuseColor.rgb*.5+.07);`)
    .replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb=gl_FragColor.rgb/(1.+max(vec3(0.),gl_FragColor.rgb-.75)*.75);\n#include <tonemapping_fragment>'); }; return m; }
