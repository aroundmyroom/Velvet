import{t as e}from"./shots-j3XGsknx.js";import{i as t,r as n}from"./audio-CJlcJ_wn.js";import{a as r,i,n as a,r as o,t as s}from"./webgl2-dIQP40bx.js";import{t as c}from"./options-B0yfKLTx.js";var l=2073600,u=512,d=u*u,f=165e3,p=5e4,m=22e3,h=6e3,g=15e3,_=0,v=215e3,ee=v,y=243e3,b=4144,x=2600,S=4,C=4,w=32,T=156,te=[[1,1],[.85,1],[.72,0],[.6,0]],E=0,D=1,O=2,ne=3,k=4,re=5,A=.25,ie=.15,j=.15,M=`
layout(std140) uniform U {
  vec4 res;     // w, h, aspect, frame
  vec4 camP;    // position, focal length
  vec4 camR;    // right, star flux
  vec4 camU;    // up, point radius (px)
  vec4 camF;    // forward, gas emission
  vec4 sim;     // dt (galaxy time), pull 1, pull 2, gravity
  vec4 tau;     // galaxy time 1, galaxy time 2, init (1 birth, 2 visitor), visitor shown
  vec4 morph1;  // twist, ellipticity, bar radius, pattern speed
  vec4 morph2;
  vec4 c1;      // core 1, mass
  vec4 v1;      // its velocity, free (1 = gravity, 0 = on the density wave)
  vec4 c2;
  vec4 v2;
  vec4 inc0;    // visitor's orientation (columns), w: ring speed
  vec4 inc1;
  vec4 inc2;
  vec4 mus;     // nucleus flare, hats, level, bass
  vec4 mus2;    // mids, hat seed, gas mix (0 H-alpha .. 1 OIII), quiet
  vec4 lookA;   // star tint, saturation
  vec4 lookB;   // gas colour A, exposure
  vec4 lookC;   // gas colour B, bloom
  vec4 lookD;   // dust glow, dust absorption
  vec4 misc;    // hue cos, hue sin, grain, spikes
  vec4 rings[${S}];  // radius, width, strength, -
  vec4 novae[${C}];  // particle, age, strength, -
  vec4 spec[${w/4}];
} u;
`,N=`
uvec3 pcg(uvec3 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return v;
}
vec3 rand3(uvec3 v) { return vec3(pcg(v)) / 4294967295.0; }
`,ae=`
const float RCH = ${A}, MB = ${ie}, AB = ${j};
float omega(float r, float m) { return sqrt(m * (1.0 / (r * r + RCH * RCH) + MB / pow(r * r + AB * AB, 1.5))); }
vec3 accel(vec3 d, float m) {
  float r2 = dot(d, d);
  return -d * m * (1.0 / (r2 + RCH * RCH) + MB / pow(r2 + AB * AB, 1.5));
}
float dwellOf(float k) { return k < 0.5 ? 0.22 : k < 1.5 ? 0.5 : k < 3.5 ? 0.5 : k < 4.5 ? 0.6 : 0.7; }
float offsetOf(float k) { return k > 4.5 ? -0.24 : 0.0; }
/** The phase of a star on its ellipse (0 and pi are the arms). */
float armPhase(vec4 S, float k, float tau, vec4 morph, float m) {
  return S.y + (omega(S.x, m) - morph.w) * tau;
}
vec3 localAt(vec4 S, float k, float tau, vec4 morph, float m, float push) {
  float r0 = S.x + push;
  if (abs(k - ${O}.0) < 0.5) {
    // the bulge: orbits in every plane, flattened
    float ph = S.y + omega(S.x, m) * tau;
    float node = fract(S.w) * 6.2832 * 7.0;
    vec3 o = vec3(cos(ph), sin(ph) * cos(S.z), sin(ph) * sin(S.z)) * r0;
    o.xy = mat2(cos(node), sin(node), -sin(node), cos(node)) * o.xy;
    return vec3(o.xy, o.z * 0.55);
  }
  float ph = armPhase(S, k, tau, morph, m), c = dwellOf(k), d = offsetOf(k);
  float q = ph - c * 0.5 * sin(2.0 * (ph - d));
  // members of a cluster keep their place in it: one orbit for all, a fixed offset each
  r0 += (fract(S.w) - 0.5) * (k > 0.5 && k < 1.5 || k > 3.5 && k < 4.5 ? 0.024 : 0.012);
  float bar = morph.z;
  float e = mix(morph.y * (1.0 - 0.75 * smoothstep(0.6, 1.3, S.x)), 0.6, smoothstep(bar * 1.15, bar * 0.55, S.x));
  vec2 l = vec2(cos(q), (1.0 - e) * sin(q)) * r0;
  float th = -morph.x * log(max(S.x, max(bar, 0.17)) / max(bar, 0.17)) + morph.w * tau;
  return vec3(mat2(cos(th), sin(th), -sin(th), cos(th)) * l, S.z);
}
`,oe=`
in vec2 vUv;
layout(location = 0) out vec4 outP;
layout(location = 1) out vec4 outV;
${M}${N}${ae}
uniform sampler2D posT;
uniform sampler2D velT;
uniform sampler2D seedT;
mat3 inc() { return mat3(u.inc0.xyz, u.inc1.xyz, u.inc2.xyz); }
void main() {
  ivec2 c = ivec2(gl_FragCoord.xy);
  vec4 S = texelFetch(seedT, c, 0);
  vec4 A = texelFetch(posT, c, 0), B = texelFetch(velT, c, 0);
  float kind = floor(S.w);
  bool two = kind >= 8.0;
  float k = mod(kind, 8.0);
  float tau = two ? u.tau.y : u.tau.x, m = two ? u.c2.w : u.c1.w;
  vec4 morph = two ? u.morph2 : u.morph1;
  // the density rings of the kicks push the stars together at their crest
  float push = 0.0;
  if (!two) for (int i = 0; i < ${S}; i++) {
    vec4 R = u.rings[i];
    if (R.z < 0.002) continue;
    float x = (S.x - R.x) / R.y;
    push -= R.z * 0.12 * x * exp(-x * x);
  }
  float e = 0.02;
  vec3 h = localAt(S, k, tau, morph, max(m, 0.05), push);
  vec3 hv = (localAt(S, k, tau + e, morph, max(m, 0.05), 0.0) - localAt(S, k, tau, morph, max(m, 0.05), 0.0)) / e;
  if (two) { h = inc() * h + u.c2.xyz; hv = inc() * hv + u.v2.xyz; }
  else { h += u.c1.xyz; hv += u.v1.xyz; }
  vec3 p = A.xyz, v = B.xyz;
  if (!two && u.tau.z > 0.5 && u.tau.z < 1.5) {
    // the beginning: a ball of particles, as in the old Cosmic Particles
    vec3 r = rand3(uvec3(uvec2(c), 911u));
    float rad = 0.35 + 0.9 * pow(r.x, 0.5);
    float ct = r.y * 2.0 - 1.0, st = sqrt(1.0 - ct * ct), ph = 6.2832 * r.z;
    p = u.c1.xyz + vec3(st * cos(ph), st * sin(ph), ct) * rad;
    v = vec3(0.0);
  }
  if (u.tau.z > 1.5) { p = h; v = hv; }
  float free = two ? u.v2.w : u.v1.w;
  float pull = two ? u.sim.z : u.sim.y;
  if (free < 0.5) { p = h; v = hv; }
  else {
    vec3 a = accel(p - u.c1.xyz, u.c1.w) + accel(p - u.c2.xyz, u.c2.w);
    v += a * u.sim.x * u.sim.w;
    float sp = length(v);
    v *= min(1.0, 6.0 / max(sp, 1e-4));
    p += v * u.sim.x;
    if (pull > 0.0) { p = mix(p, h, pull); v = mix(v, hv, pull); }
  }
  outP = vec4(p, 1.0);
  outV = vec4(v, 0.0);
}
`,P=`
bool project(vec3 p, float pxPerUnitScale, out vec2 ndc, out float pxs, out float z) {
  vec3 rel = p - u.camP.xyz;
  z = dot(rel, u.camF.xyz);
  ndc = vec2(dot(rel, u.camR.xyz) / u.res.z, dot(rel, u.camU.xyz)) * u.camP.w / max(z, 0.01);
  pxs = u.camP.w * u.res.y * 0.5 / max(z, 0.01) * pxPerUnitScale;
  return z > 0.05 && abs(ndc.x) < 1.08 && abs(ndc.y) < 1.08;
}
float ringAt(float r, out float trough) {
  float b = 0.0;
  trough = 0.0;
  for (int i = 0; i < ${S}; i++) {
    vec4 R = u.rings[i];
    if (R.z < 0.002) continue;
    float x = (r - R.x) / R.y;
    b += R.z * exp(-x * x);
    float y = x + 2.2;
    trough += R.z * exp(-y * y * 0.5);
  }
  return b;
}
float specAt(float r) {
  float f = clamp(r / 1.15, 0.0, 1.0) * 31.0;
  int i = int(f);
  int j = min(i + 1, 31);
  return mix(u.spec[i / 4][i % 4], u.spec[j / 4][j % 4], fract(f));
}
/** Optical depth of the host's dust at a screen point, and whether p lies behind the disk. */
float extinction(sampler2D dustT, vec3 p, vec2 ndc) {
  float tauD = textureLod(dustT, vec2(0.5 + 0.5 * ndc.x, 0.5 - 0.5 * ndc.y), 0.0).r;
  float side = (p.z - u.c1.z) * (u.camP.z - u.c1.z);
  return exp(-tauD * (side < 0.0 ? 1.0 : 0.4));
}
`,se=M+N+ae+P+`
vec3 blackbody(float T) {
  float t = T / 100.0;
  vec3 c;
  c.r = t <= 66.0 ? 1.0 : clamp(1.292936 * pow(t - 60.0, -0.1332047), 0.0, 1.0);
  c.g = t <= 66.0 ? clamp(0.3900816 * log(t) - 0.6318414, 0.0, 1.0) : clamp(1.1298909 * pow(t - 60.0, -0.0755148), 0.0, 1.0);
  c.b = t >= 66.0 ? 1.0 : t <= 19.0 ? 0.0 : clamp(0.5432068 * log(t - 10.0) - 1.1962541, 0.0, 1.0);
  return pow(c, vec3(2.2));
}

uniform sampler2D posT;
uniform sampler2D seedT;
uniform sampler2D dustT;
uniform vec2 uPass; // 0: resolved stars, full size; 1: the unresolved glow of the rest, 1/2 size
flat out vec3 vCol;
flat out float vR;
void main() {
  int id = gl_VertexID;
  ivec2 c = ivec2(id % ${u}, id / ${u});
  vec3 p = texelFetch(posT, c, 0).xyz;
  vec4 S = texelFetch(seedT, c, 0);
  float kind = floor(S.w);
  bool two = kind >= 8.0;
  float k = mod(kind, 8.0);
  vec2 ndc; float pxs, z;
  bool on = project(p, 1.0 / uPass.y, ndc, pxs, z) && (!two || u.tau.w > 0.01);
  if (!on) { gl_Position = vec4(9.0, 9.0, 9.0, 1.0); gl_PointSize = 1.0; return; }
  vec3 h = rand3(uvec3(uint(id), 17u, 3u));
  float T, L;
  float r = length((p - (two ? u.c2.xyz : u.c1.xyz)).xy);
  float ph = armPhase(S, k, two ? u.tau.y : u.tau.x, two ? u.morph2 : u.morph1, two ? u.c2.w : u.c1.w);
  float arm = pow(abs(cos(ph - offsetOf(k))), 4.0);
  if (k < 0.5) {         // old disk: K and G dwarfs, a few red giants
    T = mix(3300.0, 6200.0, pow(h.x, 1.4));
    L = 0.5 + 0.9 * h.y;
    if (h.z > 0.988) { T = 3500.0; L = 9.0 + 20.0 * h.y; }
  } else if (k < 1.5) {  // young: blue, short-lived, bright in the arms
    T = mix(7500.0, 32000.0, pow(h.x, 2.5));
    L = (0.5 + 30.0 * pow(h.y, 14.0)) * (0.12 + 1.2 * arm);
  } else {               // bulge: old and yellow, dense
    T = mix(3800.0, 5600.0, h.x);
    L = 0.42 + 0.5 * h.y;
    if (h.z > 0.993) L = 8.0;
  }
  bool sharp = L > 2.5 || (k > 0.5 && k < 1.5 ? h.z < 0.5 : h.z < 0.02);
  if (sharp != (uPass.x < 0.5)) { gl_Position = vec4(9.0, 9.0, 9.0, 1.0); gl_PointSize = 1.0; return; }
  vec3 col = blackbody(T);
  col = mix(vec3(dot(col, vec3(0.3, 0.6, 0.1))), col, u.lookA.w) * u.lookA.rgb;
  float tr = 0.0;
  // on the density wave a ring runs by home radius; in free flight by where the star really is
  float ring = two ? 0.0 : ringAt(u.v1.w > 0.5 ? r : S.x, tr);
  float young = k > 0.5 && k < 1.5 ? 1.0 : 0.0;
  L *= 1.0 + ring * (1.5 + 2.5 * young) - tr * 0.4;
  col = mix(col, vec3(0.55, 0.75, 1.0), min(0.7, ring * 0.6));
  if (!two) L *= 0.65 + 0.7 * specAt(r);
  if (k > 1.5 || r < 0.3) L *= 1.0 + 0.6 * u.mus.w + 3.0 * u.mus.x * exp(-r / 0.18);
  // hats: single young stars blink on
  if (young > 0.5 && rand3(uvec3(uint(id), uint(u.mus2.y), 5u)).x < 0.012) L *= 1.0 + 14.0 * u.mus.y;
  if (two) L *= u.tau.w;
  L *= extinction(dustT, p, ndc);
  // a point source: its flux spread over a small round footprint (constant surface brightness when zoomed)
  float flux = L * u.camR.w * pxs * pxs / (u.res.y * u.res.y);
  // resolved stars in a close-up: brighter, but not every one a blinding point
  if (uPass.x < 0.5) flux /= 1.0 + 0.6 * max(0.0, pxs / u.res.y - 0.6);
  // the unresolved glow keeps about one star per pixel, however close the telescope looks
  float R = uPass.x > 0.5 ? clamp(0.0062 * pxs, 1.8, 9.0) : u.camU.w * (1.0 + 0.25 * min(3.0, sqrt(flux * 4.0)));
  vR = R;
  vCol = col * flux / (R * R);
  gl_Position = vec4(ndc.x, ndc.y * FLIP_Y, 0.0, 1.0);
  gl_PointSize = 2.0 * R * 1.7 + 1.0;
}
`,ce=`
flat in vec3 vCol;
flat in float vR;
out vec4 fragColor;
void main() {
  vec2 q = (gl_PointCoord * 2.0 - 1.0) * (vR * 1.7 + 0.5);
  float a = exp(-2.0 * dot(q, q) / (vR * vR)) * 0.64;
  if (a < 0.002) discard;
  fragColor = vec4(vCol * a, 1.0);
}
`,le=M+N+ae+P+`
uniform sampler2D posT;
uniform sampler2D seedT;
uniform sampler2D dustT;
uniform vec2 uMode; // mode, size of a pixel in full-size pixels
flat out vec3 vCol;
flat out float vR;
void main() {
  int id = gl_VertexID;
  ivec2 c = ivec2(id % ${u}, id / ${u});
  vec3 p = texelFetch(posT, c, 0).xyz;
  vec4 S = texelFetch(seedT, c, 0);
  float kind = floor(S.w);
  bool two = kind >= 8.0;
  float k = mod(kind, 8.0);
  vec2 ndc; float pxs, z;
  bool on = project(p, 1.0 / uMode.y, ndc, pxs, z) && (!two || u.tau.w > 0.01);
  if (!on) { gl_Position = vec4(9.0, 9.0, 9.0, 1.0); gl_PointSize = 1.0; return; }
  vec3 h = rand3(uvec3(uint(id), 29u, 7u));
  float ph = armPhase(S, k, two ? u.tau.y : u.tau.x, two ? u.morph2 : u.morph1, two ? u.c2.w : u.c1.w);
  float arm = pow(abs(cos(ph - offsetOf(k))), 3.0);
  float size = k > 4.5 ? 0.03 + 0.03 * h.x : k > 3.5 ? 0.0045 + 0.006 * h.x : 0.035 + 0.045 * h.x;
  float Rt = size * pxs;
  float R = clamp(Rt, 1.0, 48.0);
  float cover = (Rt * Rt) / (R * R);
  float tr = 0.0;
  float ring = two ? 0.0 : ringAt(u.v1.w > 0.5 ? length((p - u.c1.xyz).xy) : S.x, tr);
  vec3 col;
  if (uMode.x < 0.5) {
    col = vec3(0.075 * u.lookD.w * (0.6 + 0.8 * h.y) * (0.35 + 0.9 * arm) * (two ? u.tau.w : 1.0) * (1.0 - 0.5 * min(1.0, tr)));
  } else if (uMode.x < 1.5) {
    float knot = k > 3.5 ? 1.0 : 0.0;
    vec3 a = u.lookB.rgb, b = u.lookC.rgb;
    float mixG = clamp(u.mus2.z + (h.z - 0.5) * 0.5 - knot * 0.25, 0.0, 1.0);
    col = mix(a, b, mixG);
    col = mix(col, vec3(0.45, 0.7, 1.0), min(0.8, ring) * (1.0 - knot)); // hot, blue-white shocked gas
    float e = knot > 0.5 ? (0.04 + 1.8 * arm) * (0.6 + 1.3 * u.mus2.x) : 0.07 * (0.3 + arm);
    e *= 1.0 + ring * (1.0 + 2.5 * knot) - 0.6 * min(1.0, tr);
    // the crest shocks the gas: a ring of light runs out through the disk (the Cartwheel galaxy)
    e += ring * (2.0 + 2.0 * h.y) * (1.0 - knot) * exp(-S.x * 1.6);
    col *= max(0.0, e) * u.camF.w * (two ? u.tau.w : 1.0) * extinction(dustT, p, ndc);
    if (!two) col *= 0.7 + 0.6 * specAt(S.x);
  } else {
    col = u.lookD.rgb * u.camF.w * 0.3 * (0.4 + 0.8 * arm) * (1.0 + ring * 2.0) * (two ? u.tau.w : 1.0);
  }
  vR = R;
  vCol = col * cover;
  gl_Position = vec4(ndc.x, ndc.y * FLIP_Y, 0.0, 1.0);
  gl_PointSize = 2.0 * R + 1.0;
}
`,ue=`
flat in vec3 vCol;
flat in float vR;
out vec4 fragColor;
void main() {
  vec2 q = (gl_PointCoord * 2.0 - 1.0) * (vR + 0.5) / vR;
  float a = exp(-3.0 * dot(q, q));
  if (a < 0.01) discard;
  fragColor = vec4(vCol * a, 1.0);
}
`,de=M+N+`
flat out vec4 vCol;   // colour, kind (0 star, 1 galaxy)
flat out vec4 vShape; // axis, ratio, radius
void main() {
  vec3 h = rand3(uvec3(uint(gl_VertexID), 3u, 41u)), g = rand3(uvec3(uint(gl_VertexID), 8u, 13u));
  float ct = h.x * 2.0 - 1.0, st = sqrt(1.0 - ct * ct), ph = 6.2832 * h.y;
  vec3 d = vec3(st * cos(ph), st * sin(ph), ct);
  float z = dot(d, u.camF.xyz);
  vec2 ndc = vec2(dot(d, u.camR.xyz) / u.res.z, dot(d, u.camU.xyz)) * u.camP.w / max(z, 1e-3);
  bool galaxy = gl_VertexID >= ${Math.round(x*.55)};
  if (z < 0.1 || abs(ndc.x) > 1.05 || abs(ndc.y) > 1.05) { gl_Position = vec4(9.0, 9.0, 9.0, 1.0); gl_PointSize = 1.0; return; }
  float px = u.camU.w;
  if (galaxy) {
    float R = px * (1.4 + 3.2 * pow(g.x, 3.0)) * u.camP.w / 4.0;
    vec3 c = mix(vec3(1.0, 0.75, 0.5), vec3(0.6, 0.7, 1.0), g.y);
    c = mix(c, vec3(1.0, 0.35, 0.25), step(0.85, g.z)); // far away and red-shifted
    vCol = vec4(c * 0.03 * (0.4 + g.z) * u.lookA.rgb, 1.0);
    vShape = vec4(cos(g.z * 31.0), sin(g.z * 31.0), 0.25 + 0.75 * g.y, R);
    gl_PointSize = 2.0 * R + 2.0;
  } else {
    float L = 0.015 + 0.25 * pow(g.x, 18.0) * 40.0;
    vec3 c = mix(vec3(1.0, 0.8, 0.6), vec3(0.75, 0.85, 1.0), g.y);
    vCol = vec4(c * L, 0.0);
    vShape = vec4(1.0, 0.0, 1.0, px);
    gl_PointSize = 2.0 * px * 1.7 + 1.0;
  }
  gl_Position = vec4(ndc.x, ndc.y * FLIP_Y, 0.0, 1.0);
}
`,et=`
flat in vec4 vCol;
flat in vec4 vShape;
out vec4 fragColor;
void main() {
  vec2 q = (gl_PointCoord * 2.0 - 1.0) * (vShape.w * (vCol.a > 0.5 ? 1.0 : 1.7) + 1.0);
  vec2 e = vec2(dot(q, vShape.xy), dot(q, vec2(-vShape.y, vShape.x)) / vShape.z);
  float d2 = dot(e, e) / (vShape.w * vShape.w);
  float a = vCol.a > 0.5 ? exp(-3.0 * d2) + 2.5 * exp(-30.0 * d2) : exp(-2.0 * d2) * 0.64;
  fragColor = vec4(vCol.rgb * a, 1.0);
}
`,tt=M+N+`
uniform sampler2D posT;
out vec2 vQ;
flat out vec4 vA; // colour, kind (0 nucleus, 1 supernova)
flat out vec4 vB; // core intensity, shell radius (in quad units), shell strength, age
void main() {
  int inst = gl_VertexID / 6, corner = gl_VertexID % 6;
  vec2 q = vec2(corner == 1 || corner == 2 || corner == 4 ? 1.0 : -1.0, corner == 2 || corner == 4 || corner == 5 ? 1.0 : -1.0);
  vec3 p; float size, inten;
  vec3 col;
  vB = vec4(0.0);
  if (inst < 2) {
    p = inst == 0 ? u.c1.xyz : u.c2.xyz;
    float show = inst == 0 ? 1.0 : u.tau.w * step(0.01, u.c2.w);
    size = 0.05;
    inten = show * (1.0 + 7.0 * u.mus.x + 0.8 * u.mus.w) * (inst == 0 ? 1.0 : 0.6);
    col = vec3(1.0, 0.85, 0.65);
    vA = vec4(col, 0.0);
    vB = vec4(inten, 0.0, 0.0, 0.0);
  } else {
    vec4 n = u.novae[inst - 2];
    int id = int(n.x);
    p = texelFetch(posT, ivec2(id % ${u}, id / ${u}), 0).xyz;
    float age = n.y;
    size = 0.03 + 0.09 * sqrt(age);
    inten = n.z * exp(-age / 0.35) * step(0.001, n.z);
    vA = vec4(mix(vec3(0.75, 0.85, 1.0), vec3(1.0, 0.7, 0.55), min(1.0, age * 1.5)), 1.0);
    vB = vec4(inten, 0.7, n.z * exp(-age / 0.6) * smoothstep(0.0, 0.08, age), age);
  }
  vec3 rel = p - u.camP.xyz;
  float z = dot(rel, u.camF.xyz);
  if (z < 0.05 || vB.x + vB.z < 0.002) { gl_Position = vec4(9.0, 9.0, 9.0, 1.0); return; }
  vec2 ndc = vec2(dot(rel, u.camR.xyz) / u.res.z, dot(rel, u.camU.xyz)) * u.camP.w / z;
  float pxs = u.camP.w * u.res.y * 0.5 / z;
  float px = max(size * pxs, 6.0 * u.camU.w);
  vQ = q * px;
  vB.y *= px;
  vec2 o = q * px / (u.res.y * 0.5) * vec2(1.0 / u.res.z, 1.0);
  gl_Position = vec4(ndc.x + o.x, (ndc.y + o.y) * FLIP_Y, 0.0, 1.0);
}
`,nt=`
in vec2 vQ;
flat in vec4 vA;
flat in vec4 vB;
out vec4 fragColor;
void main() {
  float d = length(vQ);
  vec3 c;
  if (vA.w < 0.5) {
    c = vA.rgb * vB.x * (exp(-d * d / 4.0) * 3.0 + exp(-d * 0.35) * 0.25);
  } else {
    float shell = vB.z * exp(-pow((d - vB.y) / max(2.5, vB.y * 0.3), 2.0)) * 0.12 * (0.6 + 0.4 * sin(atan(vQ.y, vQ.x) * 5.0 + vB.w * 3.0));
    c = vA.rgb * (vB.x * 40.0 * exp(-d * d / 3.0) + vB.x * 0.6 * exp(-d * 0.25)) + vec3(1.0, 0.35, 0.45) * shell;
  }
  fragColor = vec4(c, 1.0);
}
`,rt=s+`
uniform sampler2D src;
void main() { fragColor = vec4(textureLod(src, vUv, 0.0).rgb, 1.0); }
`,it=s+`
uniform sampler2D src;
uniform float uThreshold;
void main() {
  vec2 px = 1.0 / vec2(textureSize(src, 0));
  vec3 c = textureLod(src, vUv, 0.0).rgb * 4.0;
  c += textureLod(src, vUv + px * vec2(-1.0, -1.0), 0.0).rgb + textureLod(src, vUv + px * vec2(1.0, -1.0), 0.0).rgb;
  c += textureLod(src, vUv + px * vec2(-1.0, 1.0), 0.0).rgb + textureLod(src, vUv + px, 0.0).rgb;
  c /= 8.0;
  float y = max(c.r, max(c.g, c.b));
  fragColor = vec4(c * max(0.0, y - uThreshold) / max(y, 1e-3), 1.0);
}
`,at=s+`
uniform sampler2D lower;
uniform sampler2D same;
void main() {
  vec2 px = 0.5 / vec2(textureSize(lower, 0));
  vec3 c = textureLod(lower, vUv + px * vec2(-2.0, 0.0), 0.0).rgb + textureLod(lower, vUv + px * vec2(2.0, 0.0), 0.0).rgb
         + textureLod(lower, vUv + px * vec2(0.0, -2.0), 0.0).rgb + textureLod(lower, vUv + px * vec2(0.0, 2.0), 0.0).rgb;
  c += 2.0 * (textureLod(lower, vUv + px * vec2(-1.0, -1.0), 0.0).rgb + textureLod(lower, vUv + px * vec2(1.0, -1.0), 0.0).rgb
            + textureLod(lower, vUv + px * vec2(-1.0, 1.0), 0.0).rgb + textureLod(lower, vUv + px, 0.0).rgb);
  fragColor = vec4(textureLod(same, vUv, 0.0).rgb + c / 12.0 * 0.85, 1.0);
}
`,ot=s+`
uniform sampler2D src;
uniform float uThreshold;
vec3 bright(vec2 uv) {
  vec3 c = textureLod(src, uv, 0.0).rgb;
  float y = max(c.r, max(c.g, c.b));
  return c * max(0.0, y - uThreshold) / max(y, 1e-3);
}
void main() {
  vec2 px = 1.0 / vec2(textureSize(src, 0));
  vec3 s = vec3(0.0);
  for (int k = 0; k < 3; k++) {
    float a = 1.5708 + float(k) * 1.0472;
    vec2 d = vec2(cos(a), sin(a)) * px * 1.6;
    for (int i = 1; i <= 16; i++) {
      float w = exp(-float(i) / 4.5);
      s += (bright(vUv + d * float(i)) + bright(vUv - d * float(i))) * w;
    }
  }
  fragColor = vec4(s * 0.11, 1.0);
}
`,st=s+M+`
uniform sampler2D sceneT;
uniform sampler2D bloomT;
uniform sampler2D spikeT;
uniform sampler2D noiseT;
vec3 film(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main() {
  vec2 q = (vUv - 0.5) * vec2(min(u.res.z, 1.8), 1.0);
  // a little lateral colour towards the corners, as in a real lens
  vec2 ca = (vUv - 0.5) * 0.0016;
  vec3 c = vec3(textureLod(sceneT, vUv + ca, 0.0).r, textureLod(sceneT, vUv, 0.0).g, textureLod(sceneT, vUv - ca, 0.0).b);
  c += textureLod(bloomT, vUv, 0.0).rgb * u.lookC.w + textureLod(spikeT, vUv, 0.0).rgb * u.misc.w;
  vec2 hue = u.misc.xy;
  c = max(c * hue.x + cross(vec3(0.57735), c) * hue.y + vec3(dot(c, vec3(1.0 / 3.0))) * (1.0 - hue.x), 0.0);
  c *= u.lookB.w * (1.0 - 0.45 * smoothstep(0.15, 1.0, dot(q, q)));
  c = pow(film(c), vec3(1.0 / 2.2));
  float n = textureLod(noiseT, vUv * u.res.xy / 256.0 + fract(u.res.w * vec2(0.754877, 0.569840)), 0.0).r - 0.5;
  float y = dot(c, vec3(0.3, 0.6, 0.1));
  c += n * u.misc.z * (0.5 + 1.5 * y * (1.0 - y));
  fragColor = vec4(c, 1.0);
}
`,F=Math.PI*2,I=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),L=(e,t,n)=>e+(t-e)*n,ct=e=>e*e*(3-2*e);function lt(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),(((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0)/4294967296}}function ut(e){let t=lt(e*7919+13),n=new Float32Array(d*4),r=()=>Math.sqrt(-2*Math.log(t()+1e-9))*Math.cos(F*t()),i=(e,n,r=0)=>{for(;;){let i=-e*Math.log((t()+1e-9)*(t()+1e-9));if(i<n&&i>r)return i}},a=0,o=(e,r,i,o,s=t())=>{n[a*4]=e,n[a*4+1]=r,n[a*4+2]=i,n[a*4+3]=o+I(s,0,.999),a++},s=()=>(t()<.5?0:Math.PI)+r()*.3,c=(e,n)=>Array.from({length:e},()=>[(.2+.9*Math.sqrt(t()))*n,s()]),l=[c(420,1),c(140,.72)],u=(e,n)=>{let a=e?.72:1,s=e?8:0,c=l[+!!e],u=Math.round(n*.17),d=Math.round(n*.2),f=n-u-d;for(let e=0;e<f;e++){let e=i(.27,1.35,.03)*a;o(e,t()*F,r()*.022*(1+e)*a,E+s)}for(let e=0;e<d;e++)if(t()<.6){let[e,n]=c[Math.floor(t()*c.length)];o(e,n+r()*.022/e,r()*.006*a,D+s,.5+r()*.3*a)}else o(i(.33,1.2,.12)*a,t()*F,r()*.008*a,D+s);for(let e=0;e<u;e++){let e=Math.sqrt(t()*.74),n=.075*e/(1-e)*a;o(n,t()*F,Math.acos(2*t()-1),O+s)}},_=(e,n)=>{let a=e?.72:1,s=e?8:0,c=l[+!!e],u=Math.round(n*.4);for(let e=0;e<u;){let[n,i]=c[Math.floor(t()*c.length)],l=6+Math.floor(t()*26);for(let t=0;t<l&&e<u;t++,e++)o(n,i+r()*.014/n,r()*.004,k+s,.5+r()*.22*a)}for(let e=u;e<n;e++)o(i(.4,1.25,.15)*a,t()*F,r()*.01*a,ne+s)},v=(e,n)=>{let a=e?.72:1,s=e?8:0;for(let e=0;e<n;e++)o(i(.38,1.15,.1)*a,t()*F,r()*.006*a,re+s)};return u(!1,f),u(!0,p),_(!1,m),_(!0,h),v(!1,g),v(!0,b),n}function dt(e,t,n){let r=e.createTexture();return e.bindTexture(e.TEXTURE_2D,r),e.texStorage2D(e.TEXTURE_2D,1,t?e.RGBA32F:e.RGBA16F,u,u),n&&e.texSubImage2D(e.TEXTURE_2D,0,0,0,u,u,e.RGBA,e.FLOAT,n),i(e,`nearest`),r}function en(e,t){let n=dt(e,t,null),r=dt(e,t,null),i=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,i),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,n,0),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT1,e.TEXTURE_2D,r,0),e.drawBuffers([e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1]),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.bindFramebuffer(e.FRAMEBUFFER,null),{fbo:i,pos:n,vel:r}}function tn(e,t,n){if(!e.getExtension(`EXT_color_buffer_float`))return a(e,t,n,`rgba16f`);let r=e.createTexture(),o=e.createFramebuffer();return e.bindTexture(e.TEXTURE_2D,r),e.texStorage2D(e.TEXTURE_2D,1,e.R11F_G11F_B10F,t,n),i(e,`linear`),e.bindFramebuffer(e.FRAMEBUFFER,o),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,r,0),e.bindFramebuffer(e.FRAMEBUFFER,null),{tex:r,fbo:o,w:t,h:n}}function nn(e){let t=e.createTexture();return e.bindTexture(e.TEXTURE_2D,t),e.texStorage2D(e.TEXTURE_2D,1,e.R8,256,256),e.texSubImage2D(e.TEXTURE_2D,0,0,0,256,256,e.RED,e.UNSIGNED_BYTE,Uint8Array.from({length:65536},()=>Math.random()*256)),i(e,`nearest`),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.REPEAT),t}function rn(e){let t=e()<.45;return{twist:1/Math.tan(((t?21:17)+e()*12)*Math.PI/180),ecc:.18+e()*.12,bar:t?.2+e()*.1:.07,pattern:.35+e()*.25}}var R=[{name:`true`,tint:[1,1,1],sat:1,gasA:[1,.16,.3],gasB:[.12,.75,.8],dustGlow:[0,0,0],dustAbs:.55,exposure:1},{name:`hubble`,tint:[.9,.95,1.15],sat:.9,gasA:[1,.62,.12],gasB:[.1,.55,1],dustGlow:[0,0,0],dustAbs:.5,exposure:1.05},{name:`infrared`,tint:[1.1,.75,.6],sat:.6,gasA:[.9,.3,.6],gasB:[.5,.4,.9],dustGlow:[.5,.16,.03],dustAbs:.12,exposure:.95}],an=[{name:`tilt`,el:34,fit:1.4,focal:8,beats:16,weight:3},{name:`face`,el:80,fit:1.15,focal:9,beats:16,weight:2.5},{name:`edge`,el:4,fit:1.15,focal:9,beats:16,weight:1.4},{name:`core`,el:52,fit:.36,focal:10,beats:8,weight:1.3,close:!0},{name:`arm`,el:40,fit:.42,focal:9,beats:8,weight:1.3,close:!0},{name:`wide`,el:58,fit:.78,focal:6,beats:16,weight:.6},{name:`tail`,el:13,fit:.8,focal:6,beats:16,weight:.8}];function on(e,t){let n=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],r=t*(1/(n+A*A)+ie/(n+j*j)**1.5);return[-e[0]*r,-e[1]*r,-e[2]*r]}var z=async({container:i})=>{let s=await r(i,`cosmicparticles`,{sim:{fs:oe,textures:[`posT`,`velT`,`seedT`]},star:{vs:se,fs:ce,textures:[`posT`,`seedT`,`dustT`]},cloud:{vs:le,fs:ue,textures:[`posT`,`seedT`,`dustT`]},bg:{vs:de,fs:et},flare:{vs:tt,fs:nt,textures:[`posT`]},add:{fs:rt,textures:[`src`]},down:{fs:it,textures:[`src`]},up:{fs:at,textures:[`lower`,`same`]},spike:{fs:ot,textures:[`src`]},final:{fs:st,screen:!0,textures:[`sceneT`,`bloomT`,`spikeT`,`noiseT`]}},T);if(!s.ok)return s.notice;let{gl:c,canvas:d,prog:p,ubo:h,passes:b}=s,E=h.data,D=new URLSearchParams(window.location.search),O=e(an,D.get(`shot`),()=>an[$].name,e=>{ui=0,e>=0&&e!==$&&cs(e)}),ne=R.findIndex(e=>e.name===D.get(`look`)),k=D.get(`scene`),re=D.has(`seed`)?Math.floor(Number(D.get(`seed`))||0):-1,A=lt(re>=0?re:Math.floor(Math.random()*1e9)),ie=!!c.getExtension(`EXT_color_buffer_float`),j=dt(c,!0,ut(re>=0?re:Math.floor(A()*1e6))),M=[en(c,ie),en(c,ie)],N=0,ae=nn(c),P=2,z=2,sn=2,cn=2,ln=1,un=[],B=null,dn=null,V=null,er=null,H=[],tr=[],U=0,nr=0,rr=0,ir=0,ar=0,or=!1;function sr(){for(let e of un)o(c,e);un=[],P=Math.max(2,Math.round(sn*te[U][0])),z=Math.max(2,Math.round(cn*te[U][0]));let e=e=>{let t=tn(c,Math.ceil(P/e),Math.ceil(z/e));return un.push(t),t};B=e(1),dn=e(2),V=a(c,Math.ceil(P/4),Math.ceil(z/4),`r16f`),un.push(V),H=[2,4,8,16,32].map(e),tr=[2,4,8,16].map(e),er=e(4)}function cr(e){if(or||(nr+=e,++rr<120))return;let t=nr/rr*1e3;nr=rr=0,ir&&(ar=t>ir*.97?ar+1:0),ir=0,ar>=2?(U=Math.max(0,U-2),or=!0,sr()):t<17.6||U===te.length-1||(ir=t,U++,sr())}let W=rn(A),lr=rn(A),ur=30+A()*50,dr=A()*50,G=k===`disk`||k===`encounter`?`disk`:`birth`,K=0,ei=+(G===`birth`),q=G===`birth`?0:1,J=0,ti=G===`birth`,ni=!1,ri=G===`birth`?0:1,Y=[0,0,0],ii=[0,0,0],X=[0,0,0],ai=[0,0,0],Z=0,Q=[1,0,0,0,1,0,0,0,1],oi=ne>=0?ne:0,si=1,ci=oi,li=0,$=Math.max(0,O.index),ui=0,di=0,ea=A()*F,ta=1,na=0,ra=0,ia=0,aa=0,oa=0,sa=0,ca=0,la=0,ua=0,da=0,eo=.3,to=.3,no=.5,ro=-1,io=0,ao=0,oo=!0,so=99,co=0,lo=0,uo=0,es=0,ts=1,ns=1.15,rs=Array.from({length:S},()=>({age:9,s:0})),is=0,as=Array.from({length:C},()=>({id:0,age:9,s:0})),os=0,ss=new Float32Array(w);k===`encounter`&&us(),cs($);function cs(e){$=e,ui=di=0,ta=A()<.5?-1:1,ea+=.6+A()*2.2,na=A()*F}function ls(e=!1){if(O.held)return;let t=G===`encounter`,n=an.map((e,t)=>({s:e,i:t})).filter(({s:n,i:r})=>r!==$&&!(e&&n.close)&&(t||n.name!==`wide`)),r=A()*n.reduce((e,n)=>e+n.s.weight*(t&&(n.s.name===`wide`||n.s.name===`tail`)?4:1),0);cs((n.find(e=>(r-=e.s.weight*(t&&(e.s.name===`wide`||e.s.name===`tail`)?4:1))<=0)??n[0]).i)}function us(){G=`encounter`,K=0,lr=rn(A),dr=A()*50,Z=.55;let e=A()<.5?1:-1,t=A()*F,n=(e,n)=>[e*Math.cos(t)-n*Math.sin(t),e*Math.sin(t)+n*Math.cos(t)],[r,i]=n(2.7,-1),[a,o]=n(-.9,.78+A()*.15),s=[r,i,.8*e],c=[a,o,-.25*e],l=1+Z;for(let e=0;e<3;e++)X[e]=Y[e]+s[e],ai[e]=c[e]/l,ii[e]=-c[e]*Z/l;let u=(25+A()*45)*Math.PI/180,d=A()*F,f=Math.cos(u),p=Math.sin(u),m=Math.cos(d),h=Math.sin(d);Q=[m,h*f,h*p,-h,m*f,m*p,0,-p,f],ei=2,ti=ni=!0,q=0,ri=1,J=0,O.held||cs(an.findIndex(e=>e.name===`wide`))}function ds(){G=`settle`,K=0,W=rn(A),q=.001}function ec(){G===`disk`&&(W=rn(A),ti=!0,ri=1,G=`settle`,K=0,q=.001)}function tc(e){if(G!==`encounter`)return;let t=Math.max(1,Math.ceil(e/.004)),n=e/t;for(let e=0;e<t;e++){let e=[X[0]-Y[0],X[1]-Y[1],X[2]-Y[2]],t=Math.hypot(e[0],e[1],e[2]),r=on(e,1),i=on([-e[0],-e[1],-e[2]],Z),a=.5*Math.exp(-t/.6),o=1+Z;for(let e=0;e<3;e++){let t=ai[e]-ii[e];r[e]-=a*t/o,i[e]+=a*t*Z/o,ai[e]+=r[e]*n,ii[e]+=i[e]*n,X[e]+=ai[e]*n,Y[e]+=ii[e]*n}}}function nc(e,r,i,a){let o=e=>Math.exp(-a/e),s=e.silent?0:e.level.rms,c=Math.min(1,s*r*2.2);ra+=(c-ra)*(1-o(.6)),ia+=(c-ia)*(1-o(c>ia?.04:.16));let l=e.silent?0:I((e.bands.sub*.6+e.bands.bass*.6)*r);sa+=(l-sa)*(1-o(.3));let u=e.silent?0:I((e.bands.lowMid*.4+e.bands.mid*.8+e.bands.highMid*.4)*r);ca+=(u-ca)*(1-o(.25)),oa=Math.min(1.2,e.onsets.hat.envelope*r),e.onsets.hat.hit&&(la=(la+1)%4096);let d=e.silent||e.beat.confidence<.3||ra<.12;ua+=(+!!d-ua)*(1-o(1.2));let f=e.spectrum({fftSize:2048,smoothing:.7}),p=f.length/(e.sampleRate/2),h=0,g=0;for(let t=0;t<w;t++){let n=40*250**(t/w),i=40*250**((t+1)/w),a=Math.floor(n*p),s=Math.max(a+1,Math.ceil(i*p)),c=0;for(let e=a;e<s;e++)c+=f[e]??0;let l=e.silent?0:I(c/(s-a)/255*r*1.15);ss[t]+=(l-ss[t])*(1-o(.08)),n>200&&n<4e3&&(h+=l*l*t,g+=l*l)}g>.02&&(no+=(h/g/w-no)*(1-o(.4)));let _=I((no-.35)*3.2);Math.abs(_-to)>.16&&(to=_),eo+=(to-eo)*(1-o(1.4)),ro<0?s>0&&(ro=io=s):(ro+=(s-ro)*(1-o(.3)),io+=(s-io)*(1-o(6)),ao+=a);let v=io>.01&&ao>4?ro/io:1;so+=a,v<1.12&&(oo=!0),v>1.3&&oo&&ra>.26&&so>12&&(oo=!1,co=2),co=Math.max(0,co-a);let y=t(e),b=Math.min(1,y*r);if(n(e)&&!e.silent&&(aa=Math.max(aa,b),rs[is]={age:0,s:.35+.65*b},is=(is+1)%S,y>=.5)){let t=e.beat.barBeat===0;ui++,li++,uo=Math.max(uo,.2*b),co>0&&(co=0,so=0,es=1,uo=1,G===`disk`||G===`birth`?us():G===`encounter`&&K>25&&ds());let n=(e,n)=>n>=(t?e:e+3);n(an[$].beats*(G===`encounter`&&$===5?2:1),ui)&&ls(),n(32,li)&&ne<0&&(li=0,ci=oi,oi=(oi+1+Math.floor(A()*(R.length-1)))%R.length,si=0)}if(e.onsets.snare.hit&&!d&&e.onsets.snare.strength>.35){let t=ee+Math.floor(A()*m*.4);as[os]={id:t,age:0,s:Math.min(1.4,.5+.7*e.onsets.snare.strength*r)},os=(os+1)%C}d&&di>20/Math.max(.3,i)&&ls(!0),aa*=o(e.beat.period>0?I(e.beat.period*.3,.08,.16):.16),uo*=o(.25),es*=o(.5),ts=1.15/(2.2*I(e.beat.period||.5,.25,1.2));for(let e of rs)e.age+=a*I(i,.5,1.5);for(let e of as)e.age+=a;da+=(sa*.45-da)*(1-o(.35)),si=Math.min(1,si+a/2.5),di+=a,K+=a}function rc(e,t,n,r,i){let a=an[$],o=ct(Math.min(1,di/14)),s=Math.hypot(X[0]-Y[0],X[1]-Y[1],X[2]-Y[2]),c=J>.01&&Z>0,l=c?[(Y[0]+X[0]*Z)/(1+Z),(Y[1]+X[1]*Z)/(1+Z),(Y[2]+X[2]*Z)/(1+Z)]:[...Y],u=a.name===`arm`?[Y[0]+.55*Math.cos(na),Y[1]+.55*Math.sin(na),Y[2]]:a.name===`core`?[...Y]:l;ns=Math.max(1.15+(c?.6*s:0),ns*Math.exp(-t/(c?40:6)),1.15);let d=a.el+3*Math.sin(e*.07);a.name===`edge`&&(d=a.el+1.5*Math.sin(e*.05));let f=d*Math.PI/180,p=ea+ta*.18*di*.1*(a.close?1.5:1),m=ln<.9,h=ns,g=ns*Math.max(a.name===`edge`?.32:.45,Math.sin(f));m&&([h,g]=[g,h]);let _=Math.max(g,h/ln)*a.fit*(1-.07*o)/I(r,.5,3),v=a.focal*_,ee=uo*.004*v;u=[u[0]+ee*Math.sin(e*47),u[1]+ee*Math.cos(e*41),u[2]];let y=[Math.cos(f)*Math.sin(p),-Math.cos(f)*Math.cos(p),Math.sin(f)],b=[Math.cos(p),Math.sin(p),0],x=[-y[0],-y[1],-y[2]],S=[b[1]*x[2]-b[2]*x[1],b[2]*x[0]-b[0]*x[2],b[0]*x[1]-b[1]*x[0]];if(m){let e=b;b=S,S=[-e[0],-e[1],-e[2]]}let C=R[oi],w=R[ci],T=ct(si),D=(e,t)=>[L(e[0],t[0],T),L(e[1],t[1],T),L(e[2],t[2],T)],O=L(w.exposure,C.exposure,T)*(1-.25*ua)*(1+.25*es)*(.75+.45*Math.min(1,ia*1.4))*(1+.7*I(ia/(ra+.02)-1,-.5,.8));E.set([P,z,ln,lo],0),E.set([u[0]+y[0]*v,u[1]+y[1]*v,u[2]+y[2]*v,a.focal],4),E.set([...b,1],8),E.set([...S,Math.max(.75,z/1100)],12),E.set([...x,.04],16),E.set([n,ti?(e=>1-Math.exp(-t*(.1+3*e*e)))(q)*(G===`encounter`?0:1):0,0,ri],20),E.set([ur,dr,ei,J],24),E.set([W.twist+da,W.ecc,W.bar,W.pattern],28),E.set([lr.twist,lr.ecc,lr.bar,lr.pattern],32),E.set([...Y,1],36),E.set([...ii,+!!ti],40),E.set([...X,c||ei===2?Z:0],44),E.set([...ai,+!!ni],48),E.set([Q[0],Q[1],Q[2],ts],52),E.set([Q[3],Q[4],Q[5],0],56),E.set([Q[6],Q[7],Q[8],0],60),E.set([aa,oa,ia,sa],64),E.set([ca,la,eo,ua],68),E.set([...D(w.tint,C.tint),L(w.sat,C.sat,T)],72),E.set([...D(w.gasA,C.gasA),O],76),E.set([...D(w.gasB,C.gasB),.22],80),E.set([...D(w.dustGlow,C.dustGlow),L(w.dustAbs,C.dustAbs,T)],84);let ne=i/360*F;E.set([Math.cos(ne),Math.sin(ne),.04,te[U][1]?.7:0],88),rs.forEach((e,t)=>{let n=e.age*ts,r=e.s>0&&n<1.4?e.s*Math.exp(-e.age/.7)*(1-ua*.35):0;E.set([n,.05+.06*n,r,0],92+t*4)}),as.forEach((e,t)=>E.set([e.id,e.age,e.age<2?e.s:0,0],108+t*4)),E.set(ss,124)}function ic(e,t,n,r,i,a){c.bindFramebuffer(c.FRAMEBUFFER,e.fbo),c.viewport(0,0,e.w,e.h),b.use(t),n.forEach((e,t)=>{c.activeTexture(c.TEXTURE0+t),c.bindTexture(c.TEXTURE_2D,e)}),a&&(c.clearColor(0,0,0,0),c.clear(c.COLOR_BUFFER_BIT)),i<=0||(c.enable(c.BLEND),c.blendFunc(c.ONE,c.ONE),c.drawArrays(c.POINTS,r,i),c.disable(c.BLEND))}return s.instance({camera:O,resize:function(e,t,n){let r=Math.max(1,e),i=Math.max(1,t),a=Math.min(n,Math.sqrt(l/(r*i)));sn=d.width=Math.max(2,Math.round(r*a)),cn=d.height=Math.max(2,Math.round(i*a)),ln=sn/cn,sr()},metadata:()=>{G===`disk`&&K>40&&ec()},frame({audio:e,settings:t,dt:n,time:r}){if(r>3&&cr(n),!B||!dn||!V||!er)return;lo=(lo+1)%65536;let i=t.speed;nc(e,t.sensitivity,i,n);let a=Math.min(n,1/30)*i,o=.085+.05*sa+.03*ra;G===`encounter`&&(o=L(.5,.3,I(K/40))),o*=1-.55*ua*(G===`encounter`?0:1);let s=a*o;if(ur+=s,dr+=s,tc(s),G===`birth`)q=Math.min(1,q+a/9),k===`encounter`&&K>.1&&us(),q>=1&&(G=`disk`,ti=!1,ri=1,K=0);else if(G===`encounter`)J=Math.min(1,J+n/.8),K>50/Math.max(.5,i)&&ds();else if(G===`settle`){q=Math.min(1,q+a/12),J=Math.max(0,J-n/7);for(let e=0;e<3;e++)Y[e]*=Math.exp(-n/4),ii[e]=0,X[e]=L(X[e],Y[e],1-Math.exp(-n/.8));q>=1&&J<=0&&(G=`disk`,ti=ni=!1,Z=0,K=0)}else G===`disk`&&k===`encounter`&&K>4?us():G===`disk`&&K>150&&k!==`disk`&&ec();rc(r,n,s,t.scale,t.hueShift),h.upload(),ei=0;let l=M[N],d=M[N=1-N];b.draw({fbo:d.fbo,tex:d.pos,w:u,h:u},p.sim,[l.pos,l.vel,j]);let S=J>.01;b.use(p.cloud),c.uniform2f(p.cloud.loc(`uMode`),0,4),ic(V,p.cloud,[d.pos,j,ae],y,S?19144:g,!0),ic(B,p.bg,[],0,0,!0),c.enable(c.BLEND),c.blendFunc(c.ONE,c.ONE),c.drawArrays(c.POINTS,0,x),c.disable(c.BLEND);let C=S?v:f;b.use(p.star),c.uniform2f(p.star.loc(`uPass`),0,1),ic(B,p.star,[d.pos,j,V.tex],_,C,!1),c.uniform2f(p.star.loc(`uPass`),1,2),ic(dn,p.star,[d.pos,j,V.tex],_,C,!0),b.use(p.cloud),c.uniform2f(p.cloud.loc(`uMode`),1,2),ic(dn,p.cloud,[d.pos,j,V.tex],ee,S?28e3:m,!1),(R[oi].dustGlow[0]>0||R[ci].dustGlow[0]>0)&&(c.uniform2f(p.cloud.loc(`uMode`),2,2),ic(dn,p.cloud,[d.pos,j,V.tex],y,S?19144:g,!1)),c.enable(c.BLEND),c.blendFunc(c.ONE,c.ONE),b.draw(B,p.add,[dn.tex]),b.draw(B,p.flare,[d.pos]),c.drawArrays(c.TRIANGLES,3,33),c.disable(c.BLEND),b.use(p.down),c.uniform1f(p.down.loc(`uThreshold`),.9),b.draw(H[0],p.down,[B.tex]),c.uniform1f(p.down.loc(`uThreshold`),0);for(let e=1;e<H.length;e++)b.draw(H[e],p.down,[H[e-1].tex]);for(let e=tr.length-1;e>=0;e--)b.draw(tr[e],p.up,[(tr[e+1]??H[e+1]).tex,H[e].tex]);te[U][1]&&(b.use(p.spike),c.uniform1f(p.spike.loc(`uThreshold`),1.2),b.draw(er,p.spike,[H[0].tex])),b.draw(null,p.final,[B.tex,tr[0].tex,er.tex,ae])},dispose(){for(let e of un)o(c,e);c.deleteTexture(ae),c.deleteTexture(j);for(let e of M)c.deleteFramebuffer(e.fbo),c.deleteTexture(e.pos),c.deleteTexture(e.vel)}})};c(`look`,`Look`,R.map(e=>e.name===`true`?[`true`,`True color`]:e.name)),c(`scene`,`Scene`,[[`disk`,`Galaxy`],[`encounter`,`Two galaxies meet`]]);export{z as default};