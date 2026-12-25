// The river photograph, moving: falling water, ripples, light lines on the bed, mist. One quad.
const W = 1104, H = 1308;
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;
uniform sampler2D img,msk;uniform vec2 res,org;uniform float s,t,on,zoom;uniform vec3 ptr;uniform vec4 film;uniform vec4 pool;uniform float beam;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<4;i++){a+=w*n(p);p=p*2.03+17.1;w*=.5;}return a;}
vec3 tex(vec2 q){return texture2D(img,clamp(q/vec2(${W}.,${H}.),.001,.999)).rgb;}
float mk(vec2 q){return smoothstep(.25,.8,texture2D(msk,clamp(q/vec2(${W}.,${H}.),.001,.999)).r);}
void main(){
  vec2 f=vec2(gl_FragCoord.x,res.y-gl_FragCoord.y);f=(f-res*.5)/zoom+res*.5;vec2 q=org+f/s;
  vec2 m=texture2D(msk,clamp(q/vec2(${W}.,${H}.),.001,.999)).rg;float water=m.g*on,fall=m.r*on;
  float d=clamp((q.y-432.)/500.,0.,1.),sz=mix(.16,.032,sqrt(d));
  vec2 w=vec2(q.x*sz*.55,q.y*sz*1.9);
  float a=fb(w+vec2(t*.18,t*.42)),b=fb(w*1.7+vec2(-t*.25,t*.3)+9.);
  vec2 dis=vec2(a-.47,b-.47)*mix(2.5,15.,d);
  vec2 pd=q-ptr.xy;float pl=length(pd*vec2(1.,2.1));dis+=normalize(pd+.01)*sin(pl*.34-t*7.)*exp(-pl*.032)*3.4*ptr.z;
  vec3 c=tex(q+dis*water);
  float ph=fract(t*.55),p2=fract(ph+.5);vec2 jig=vec2((n(q*.12+vec2(0,-t*3.))-.5)*2.,0);
  if(fall>.01){vec2 q1=q+jig-vec2(0,ph*34.),q2=q+jig-vec2(0,p2*34.);float k1=mk(q1),k2=mk(q2);vec3 f1=mix(c,tex(q1),k1),f2=mix(c,tex(q2),k2),fl=mix(f1,f2,abs(ph*2.-1.));c=mix(c,max(fl,c*.55),fall*.85);}
  float deep=smoothstep(560.,760.,q.y);
  float e=abs(fb(w*1.15+dis*.02+vec2(t*.1,t*.24)+3.)-.47);float line=smoothstep(.05,.0,e)*water*.62;
  c+=line*mix(vec3(.10,.17,.16),vec3(.05,.13,.10),deep)*(.4+.9*n(q*.012+t*.06));
  float gl=smoothstep(.735,.80,a*.55+b*.55)*water;c+=gl*vec3(.42,.55,.53)*(1.-deep*.6);
  vec2 k=(q-vec2(578.,418.))/vec2(120.,46.);float mist=fb(vec2(q.x*.018-t*.12,q.y*.03+t*.16))*exp(-dot(k,k));c+=mist*on*vec3(.30,.36,.37);
  vec2 v=gl_FragCoord.xy/res;float asp=res.x/res.y;vec2 P=(v-vec2(pool.x,1.-pool.y))*vec2(asp,1.);
  if(film.x>.001){float lum=dot(c,vec3(.3,.6,.1));c=mix(c,vec3(.004,.022,.018)+lum*vec3(.03,.085,.070),film.x);
    float up=1.-v.y,wd=mix(.035,.20,up);float sh=smoothstep(1.,.15,abs((v.x-pool.x)*asp+(v.y-.5)*.05)/wd)*smoothstep(1.25,.0,up);sh*=.72+.5*fb(vec2(v.x*asp*7.,v.y*1.6-t*.12));
    c+=beam*sh*vec3(.34,.44,.30)*.62;vec2 fl=(v-vec2(pool.x,1.-pool.w))*vec2(asp,4.2);c+=beam*exp(-dot(fl,fl)*9.)*vec3(.30,.42,.20);}
  if(pool.z>.001){float r=length(P*vec2(.86,1.05));c+=pool.z*(vec3(.09,.43,.34)*smoothstep(.62,.0,r)+vec3(.30,.40,.22)*.30*smoothstep(.30,.0,r));}
  if(film.y>.001){vec2 z=(v-.5)*vec2(asp,1.);vec2 e=z*1.55;e.y-=t*.07;vec2 wv=vec2(fb(e+t*.10),fb(e+vec2(5.2,1.3)-t*.08));float st=fb(e+2.1*wv);
    float R=film.z*(1.25*max(1.,asp)),ed=smoothstep(R,R-.55,length(z)+(st-.5)*.9);
    vec3 mc=mix(vec3(.035,.20,.17),vec3(.17,.50,.46),smoothstep(.16,.52,st));mc=mix(mc,vec3(.84,.94,.91),smoothstep(.42,.80,st+.10*wv.x)*.82);mc*=1.-.62*smoothstep(.10,.62,v.y-.42);
    c=mix(c,mc,clamp(ed*film.y*(.80+.35*st),0.,1.));}
  c+=film.w*vec3(.9,1.,.94);
  gl_FragColor=vec4(c,1.);
}`;
export function makeScene(cv, { still } = {}) {
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null;
  const sh = (k, src) => { const o = gl.createShader(k); gl.shaderSource(o, src); gl.compileShader(o); return o; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null; gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const l = gl.getAttribLocation(p, 'p'); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['img', 'msk', 'res', 'org', 's', 't', 'on', 'zoom', 'ptr', 'film', 'pool', 'beam'].map((k) => [k, gl.getUniformLocation(p, k)]));
  const load = (src, unit) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, i); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); ok(); }; i.onerror = no; i.src = src; });
  const S = { ready: Promise.all([load('img/scene.webp', 0), load('img/mask.webp', 1)]), ptr: [0, 0, 0], film: [0, 0, 0, 0], pool: [.6, .5, 0, .9], beam: 0, zoom: 1, dpr: 1 };
  S.size = (w, h) => { S.dpr = Math.min(devicePixelRatio || 1, w < 760 ? 1.5 : 1.75); if (w * h * S.dpr ** 2 > 2.6e6) S.dpr = Math.max(1, Math.sqrt(2.6e6 / (w * h))); cv.width = Math.round(w * S.dpr); cv.height = Math.round(h * S.dpr); gl.viewport(0, 0, cv.width, cv.height); };
  S.draw = (t, view) => { gl.uniform1i(u.img, 0); gl.uniform1i(u.msk, 1); gl.uniform2f(u.res, cv.width, cv.height); gl.uniform2f(u.org, view.x, view.y); gl.uniform1f(u.s, view.s * S.dpr); gl.uniform1f(u.t, t); gl.uniform1f(u.on, still ? 0 : 1); gl.uniform1f(u.zoom, S.zoom); gl.uniform3f(u.ptr, ...S.ptr); gl.uniform4f(u.film, ...S.film); gl.uniform4f(u.pool, ...S.pool); gl.uniform1f(u.beam, S.beam); gl.drawArrays(gl.TRIANGLES, 0, 3); };
  return S;
}
export const SIZE = { W, H };
