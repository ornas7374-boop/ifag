// GLSL for the particle simulation and the point sprites.
window.AXON_GLSL = (() => {
  const quad = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;
  // A bent, twisted ring: axis = depth, radius and tube swell with the angle, flattened section turning half a turn per lap.
  const shape = `
  const float SIZE = .86;
  float sdfShape(vec3 p){
    float L = length(p); if (L > .8) return L - .7;
    p /= SIZE;
    p.z = sqrt(p.z * p.z + .0215) - sqrt(.012);
    p = p.zxy; // rotation by the quaternion (.5, .5, .5, .5)
    float a = atan(p.z, p.y), r = length(p.yz);
    float R = .262 + .030 * sin(2. * a + .5) + .018 * sin(3. * a + 2.1);
    float bend = .062 + .058 * sin(a - .7) + .030 * sin(2. * a + 1.2);
    float tube = .088 + .034 * sin(a + 1.9) + .014 * sin(3. * a + .4);
    vec2 q = vec2(r - R, p.x - bend); float w = a * .5 + .5, c = cos(w), s = sin(w); q = mat2(c, -s, s, c) * q;
    return (length(q / vec2(1.42, .72)) - tube) * .72 * SIZE;
  }
  vec3 sdfNormal(vec3 p){ vec2 e = vec2(.001, 0.);
    vec3 g = vec3(sdfShape(p + e.xyy) - sdfShape(p - e.xyy), sdfShape(p + e.yxy) - sdfShape(p - e.yxy), sdfShape(p + e.yyx) - sdfShape(p - e.yyx));
    return g / max(length(g), 1e-6); }`;
  // Analytic curl of three sine-sum potentials, normalised.
  const curl = `
  vec3 gradPot(vec3 p, vec3 o){
    vec3 k1 = vec3(1.7, 2.3, -1.1), k2 = vec3(-2.9, 1.3, 2.1), k3 = vec3(3.1, -2.7, 1.9), k4 = vec3(1.1, 3.7, -3.3);
    return k1 * cos(dot(p, k1) + o.x) + .6 * k2 * cos(dot(p, k2) + o.y) + .4 * k3 * cos(dot(p, k3) + o.z) + .3 * k4 * cos(dot(p, k4) + o.x * 1.7); }
  vec3 curlNoise(vec3 p){
    vec3 x = gradPot(p, vec3(0., 1.3, 4.1)), y = gradPot(p.yzx, vec3(2.7, 5.2, .6)).zxy, z = gradPot(p.zxy, vec3(3.9, .4, 2.2)).yzx;
    return normalize(vec3(z.y - y.z, x.z - z.x, y.x - x.y) + 1e-5); }`;
  const sim = `
  precision highp float; varying vec2 vUv;
  uniform sampler2D tPos, tOrigin, tRandom, tVel, tDen; uniform float time, HZ, form; uniform mat4 uProj, uModel; uniform mat3 uCam;
  ${shape}${curl}
  void main(){
    vec4 cur = texture2D(tPos, vUv); vec3 pos = cur.xyz, origin = texture2D(tOrigin, vUv).xyz; vec4 rnd = texture2D(tRandom, vUv);
    if (length(pos) > .7) pos /= 2.;
    pos += curlNoise(pos * .1 + time * .05) * .0002 * HZ;
    vec3 g = sdfNormal(pos); float sdf = sdfShape(pos);
    pos += cross(normalize(pos), g) * .0005 * HZ;
    pos += -g * sdf * .5 * form;
    vec4 clip = uProj * uModel * vec4(pos, 1.); vec2 suv = clip.xy / clip.w * .5 + .5;
    float den = texture2D(tDen, suv).a; vec3 flow = uCam * vec3(texture2D(tVel, suv).xy, 0.);
    vec3 push = flow * .0001 * HZ * .4 * den; push *= min(1., .06 / max(length(push), 1e-6)); pos += push;
    // w remembers how hard a point was pushed; once the cursor's trail fades, it tightens the spring until the point has healed.
    float hit = max(cur.w * exp(-HZ / 45.), min(1., length(push) * 60.));
    pos += (origin - pos) * (.0002 + .02 * hit * (1. - den) * (.5 + rnd.x)) * HZ;
    gl_FragColor = vec4(pos, hit);
  }`;
  const pvert = `
  precision highp float; attribute vec4 random; uniform sampler2D tPos; uniform float DPR; varying vec4 vR; varying float vS;
  void main(){
    vec3 pos = texture2D(tPos, position.xy).xyz; vR = random; pos *= mix(1., 1.5, pow(random.y, 150.));
    vec4 w = modelMatrix * vec4(pos, 1.), mv = viewMatrix * w; vS = smoothstep(3., 15., distance(w.xyz, cameraPosition)) * mix(.5, 1., random.z);
    gl_Position = projectionMatrix * mv; gl_PointSize = .04 * DPR * 2. * vS * (1000. / -mv.z);
  }`;
  const pfrag = `
  precision highp float; uniform sampler2D tMat; uniform float time; uniform vec4 uText; varying vec4 vR; varying float vS;
  vec3 soft(vec3 b, vec3 s){ return mix(2. * b * s + b * b * (1. - 2. * s), sqrt(b) * (2. * s - 1.) + 2. * b * (1. - s), step(.5, s)); }
  vec3 over(vec3 b, vec3 s){ return mix(2. * b * s, 1. - 2. * (1. - b) * (1. - s), step(.5, b)); }
  void main(){
    vec2 uv = vec2(gl_PointCoord.x, 1. - gl_PointCoord.y); if (vS < .1 || length(uv - .5) > .5) discard;
    vec3 col = mix(vec3(mix(0., .2, vR.x)), vec3(.6, .45, 1.), pow(vR.z, 100.));
    col *= max(0., .5 + (.4 + sin(time * 4. + vR.y * 20.)) * pow(vR.z, 10.) * 2.5);
    float a = sin(time + vR.z * 20.) * .5 + 1.; vec2 q = mat2(cos(a), -sin(a), sin(a), cos(a)) * (uv - .5) + .5; vec3 m = texture2D(tMat, q).rgb;
    col = mix(col, soft(col, m), .8); col = mix(col, over(col, m), .2);
    // Points under the text column are dimmed so the copy stays readable.
    vec2 d = max(uText.xy - gl_FragCoord.xy, gl_FragCoord.xy - uText.zw); col *= mix(.2, 1., smoothstep(-20., 70., max(d.x, d.y)));
    gl_FragColor = vec4(col, 1.);
  }`;
  return { quad, sim, pvert, pfrag };
})();
