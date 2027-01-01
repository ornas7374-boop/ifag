export const NOISE = /* glsl */`
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+1.),f.x),f.y),f.z);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+1.),f.x),f.y);}
float fbm(vec3 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
float fbm2(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn2(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.7;a*=.5;}return s;}
vec3 tint(float l){return l*mix(vec3(.93,.985,1.06),vec3(.965,1.01,1.0),smoothstep(.05,.95,l));}
`;
// One fog backdrop, shared by the sky, the ice refraction and the depth fog.
export const FOG = /* glsl */`
uniform float uTime; uniform vec4 uFogA; uniform vec2 uRes;
float fogL(vec2 uv){            // uFogA: base, light x, light amount, cloud amount
 vec2 p=(uv-.5)*vec2(uRes.x/uRes.y,1.);
 float c=fbm2(p*1.1+vec2(uTime*.012,-uTime*.02))-.47;
 float g=exp(-dot(p-vec2(uFogA.y,.02),p-vec2(uFogA.y,.02))*1.7);
 return uFogA.x+g*uFogA.z+c*uFogA.w-.10*dot(p,p);
}`;
export const BUMP = /* glsl */`
vec3 bump(vec3 N,vec3 p,float f,float k){float e=.35/f;float a=fbm(p*f);
 vec3 g=vec3(fbm((p+vec3(e,0,0))*f)-a,fbm((p+vec3(0,e,0))*f)-a,fbm((p+vec3(0,0,e))*f)-a)/e/f;
 return normalize(N-k*(g-N*dot(g,N)));}`;
