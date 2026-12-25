import * as THREE from 'three';
/* Everything behind the cans in one pass: studio, spotlight, mist with the big words, line-up, finale. */
export function makeBg() {
  const c = document.createElement('canvas'), x = c.getContext('2d'), words = new THREE.CanvasTexture(c); words.colorSpace = THREE.NoColorSpace;
  const u = { uT: { value: 0 }, uA: { value: 1.6 }, uW: { value: [1, 0, 0, 0] }, uEnd: { value: 0 }, uC1: { value: new THREE.Color() }, uC2: { value: new THREE.Color() }, uG1: { value: new THREE.Color() }, uG2: { value: new THREE.Color() }, uFloor: { value: 1 }, uWords: { value: words }, uRead: { value: 0 }, uGone: { value: 0 }, uLamp: { value: 1 } };
  const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: `
    varying vec2 v; uniform float uT,uA,uW[4],uEnd,uFloor,uRead,uGone,uLamp; uniform vec3 uC1,uC2,uG1,uG2; uniform sampler2D uWords;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
    float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
    void main(){ vec2 p=vec2((v.x-.5)*uA,.5-v.y); vec3 navy=vec3(.066,.054,.125),c=vec3(0.);
      float th=clamp(uA/1.6,.45,1.);
      if(uW[0]>.001){ float d=p.y-(p.x/th)*.13; float k=smoothstep(-.30,.13,d); vec3 g=mix(navy,vec3(.70,.68,.67),k*(1.35-.35*k)); g*=1.-.42*smoothstep(.28,.56,p.y)*smoothstep(.0,.9,abs(p.x/th)+.35); g*=1.-.25*smoothstep(.35,.9,abs(p.x/th));
        float f=smoothstep(.62,.0,length((p-vec2(0.,.60))*vec2(.92/th,1.75))); vec3 gc=mix(uG1,uG2,smoothstep(-.22,.22,p.x/th)); g=mix(g,gc,f*f*.95*uFloor); g+=vec3(.9)*exp(-length((p+vec2(0.,.33))*vec2(1.,2.8))*11.)*.22*uLamp; c+=g*uW[0]; }
      if(uW[1]>.001){ float r=length((p-vec2(-.02,.24))*vec2(.80/th,1.10)); vec3 g=mix(mix(uC1,vec3(.62,.95,.86),.26)*1.22,uC1*.92,smoothstep(.0,.42,r)); g=mix(g,navy*vec3(.8,1.,1.35),smoothstep(.36,.86,r+max(0.,-p.y-.12)*.55)); c+=g*uW[1]; }
      if(uW[2]>.001){ vec2 q=p*1.55; q.y+=uT*.10; vec2 w=vec2(fbm(q+uT*.10),fbm(q+vec2(5.2,1.3)-uT*.08)); float s=fbm(q+2.1*w); vec3 g=mix(mix(uC1,uC2,.35),uC2,smoothstep(.12,.50,s)); g=mix(g,mix(uC2,vec3(.84,.97,.93),.50),smoothstep(.42,.80,s+.18*smoothstep(.1,.8,abs(p.x))*w.x));
        g*=mix(.50,1.08,smoothstep(.16,.56,s)); float fallM=fbm(vec2(q.x*3.2+w.x*1.6,q.y*.55+uT*.22+w.y)); g=mix(g,vec3(.86,1.,.97),smoothstep(.56,.86,fallM)*.34*smoothstep(-.45,.35,p.y));
        vec2 t=v; t.x+=(w.x-.5)*.05*uGone; float a=texture2D(uWords,t).r; float at=smoothstep(uRead-.10,uRead,1.02-v.x*1.0<0.?1.:v.x); a*=(1.-at)*(1.-uGone); g=mix(g,mix(uC2,vec3(.86,1.,1.),.66),a*.74);
        float top=smoothstep(.40,.0,length((p+vec2(0.,.52))*vec2(.72/th,1.25))); g*=1.-.96*top*top; float bot=smoothstep(.34,.0,length((p-vec2(0.,.56))*vec2(.7,1.))); g=mix(g,mix(uC1,uC2,.3)*.8,bot*.35*(.6+s)); c+=g*uW[2]; }
      if(uW[3]>.001){ float d=p.y+(p.x/th)*.13; vec3 g=mix(navy*.95,vec3(.70,.68,.66),smoothstep(-.18,.22,d)); g*=1.-.40*smoothstep(.30,.60,p.y)*smoothstep(.2,1.,abs(p.x/th)+.3); g*=1.-.55*smoothstep(.38,.95,abs(p.x/th))*smoothstep(.25,-.2,p.y);
        if(uEnd>.001){ float r=length((p-vec2(0.,.44))*vec2(.62/th,1.)); vec3 e=mix(uC2*1.05,uC1*.55,smoothstep(.0,.5,r)); e=mix(e,navy*.8,smoothstep(.30,.86,r)); g=mix(g,e,uEnd); } c+=g*uW[3]; }
      c+=(h(gl_FragCoord.xy+uT)-.5)*.014; gl_FragColor=vec4(c,1.); }` });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); mesh.frustumCulled = false; mesh.renderOrder = -10;
  return { mesh, u, size(w, h) { c.width = 1024; c.height = Math.round(1024 * h / w); x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = '#fff'; x.textAlign = 'center'; x.fontStretch = 'expanded'; const tall = w < h, L = ['NATURE', 'FUELS', 'GREATNESS']; x.font = 'italic 900 200px Archivo'; const s = Math.min(1024 * (tall ? .86 : .76) / x.measureText(L[L.length - 1]).width * 200, c.height * .235); x.font = `italic 900 ${s}px Archivo`; L.forEach((l, i) => x.fillText(l, 512, tall ? c.height * [.225, .287, .765][i] : c.height * .5 + s * .86 * (i - (L.length - 1) / 2) + s * .28)); words.dispose(); words.needsUpdate = true; } };
}
