import{i as e,r as t}from"./audio-CgCPTcQb.js";import{a as n,i as r,n as i,r as a,t as o}from"./webgl2-Ddm7xMPO.js";var s=2073600,c=512,l=c*c,u=165e3,d=5e4,f=22e3,p=6e3,m=15e3,h=0,g=215e3,ee=g,_=243e3,v=4144,y=2600,b=4,x=4,S=32,C=156,te=[[1,1],[.85,1],[.72,0],[.6,0]],w=0,T=1,E=2,D=3,ne=4,O=5,k=.25,A=.15,re=.15,j=`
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
  vec4 rings[${b}];  // radius, width, strength, -
  vec4 novae[${x}];  // particle, age, strength, -
  vec4 spec[${S/4}];
} u;
`,M=`
uvec3 pcg(uvec3 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return v;
}
vec3 rand3(uvec3 v) { return vec3(pcg(v)) / 4294967295.0; }
`,ie=`
const float RCH = ${k}, MB = ${A}, AB = ${re};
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
  if (abs(k - ${E}.0) < 0.5) {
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
`,ae=`
in vec2 vUv;
layout(location = 0) out vec4 outP;
layout(location = 1) out vec4 outV;
${j}${M}${ie}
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
  if (!two) for (int i = 0; i < ${b}; i++) {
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
`,oe=`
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
  for (int i = 0; i < ${b}; i++) {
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
`,se=j+M+ie+oe+`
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
  ivec2 c = ivec2(id % ${c}, id / ${c});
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
`,le=j+M+ie+oe+`
uniform sampler2D posT;
uniform sampler2D seedT;
uniform sampler2D dustT;
uniform vec2 uMode; // mode, size of a pixel in full-size pixels
flat out vec3 vCol;
flat out float vR;
void main() {
  int id = gl_VertexID;
  ivec2 c = ivec2(id % ${c}, id / ${c});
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
`,de=j+M+`
flat out vec4 vCol;   // colour, kind (0 star, 1 galaxy)
flat out vec4 vShape; // axis, ratio, radius
void main() {
  vec3 h = rand3(uvec3(uint(gl_VertexID), 3u, 41u)), g = rand3(uvec3(uint(gl_VertexID), 8u, 13u));
  float ct = h.x * 2.0 - 1.0, st = sqrt(1.0 - ct * ct), ph = 6.2832 * h.y;
  vec3 d = vec3(st * cos(ph), st * sin(ph), ct);
  float z = dot(d, u.camF.xyz);
  vec2 ndc = vec2(dot(d, u.camR.xyz) / u.res.z, dot(d, u.camU.xyz)) * u.camP.w / max(z, 1e-3);
  bool galaxy = gl_VertexID >= ${Math.round(y*.55)};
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
`,fe=`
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
`,pe=j+M+`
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
    p = texelFetch(posT, ivec2(id % ${c}, id / ${c}), 0).xyz;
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
`,me=`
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
`,he=o+`
uniform sampler2D src;
void main() { fragColor = vec4(textureLod(src, vUv, 0.0).rgb, 1.0); }
`,ge=o+`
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
`,_e=o+`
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
`,ve=o+`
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
`,ye=o+j+`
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
`,N=Math.PI*2,P=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),F=(e,t,n)=>e+(t-e)*n,be=e=>e*e*(3-2*e);function xe(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),e^=e+Math.imul(e^e>>>7,e|61),((e^e>>>14)>>>0)/4294967296}}function Se(e){let t=xe(e*7919+13),n=new Float32Array(l*4),r=()=>Math.sqrt(-2*Math.log(t()+1e-9))*Math.cos(N*t()),i=(e,n,r=0)=>{for(;;){let i=-e*Math.log((t()+1e-9)*(t()+1e-9));if(i<n&&i>r)return i}},a=0,o=(e,r,i,o,s=t())=>{n[a*4]=e,n[a*4+1]=r,n[a*4+2]=i,n[a*4+3]=o+P(s,0,.999),a++},s=()=>(t()<.5?0:Math.PI)+r()*.3,c=(e,n)=>Array.from({length:e},()=>[(.2+.9*Math.sqrt(t()))*n,s()]),h=[c(420,1),c(140,.72)],g=(e,n)=>{let a=e?.72:1,s=e?8:0,c=h[+!!e],l=Math.round(n*.17),u=Math.round(n*.2),d=n-l-u;for(let e=0;e<d;e++){let e=i(.27,1.35,.03)*a;o(e,t()*N,r()*.022*(1+e)*a,w+s)}for(let e=0;e<u;e++)if(t()<.6){let[e,n]=c[Math.floor(t()*c.length)];o(e,n+r()*.022/e,r()*.006*a,T+s,.5+r()*.3*a)}else o(i(.33,1.2,.12)*a,t()*N,r()*.008*a,T+s);for(let e=0;e<l;e++){let e=Math.sqrt(t()*.74),n=.075*e/(1-e)*a;o(n,t()*N,Math.acos(2*t()-1),E+s)}},ee=(e,n)=>{let a=e?.72:1,s=e?8:0,c=h[+!!e],l=Math.round(n*.4);for(let e=0;e<l;){let[n,i]=c[Math.floor(t()*c.length)],u=6+Math.floor(t()*26);for(let t=0;t<u&&e<l;t++,e++)o(n,i+r()*.014/n,r()*.004,ne+s,.5+r()*.22*a)}for(let e=l;e<n;e++)o(i(.4,1.25,.15)*a,t()*N,r()*.01*a,D+s)},_=(e,n)=>{let a=e?.72:1,s=e?8:0;for(let e=0;e<n;e++)o(i(.38,1.15,.1)*a,t()*N,r()*.006*a,O+s)};return g(!1,u),g(!0,d),ee(!1,f),ee(!0,p),_(!1,m),_(!0,v),n}function Ce(e,t,n){let i=e.createTexture();return e.bindTexture(e.TEXTURE_2D,i),e.texStorage2D(e.TEXTURE_2D,1,t?e.RGBA32F:e.RGBA16F,c,c),n&&e.texSubImage2D(e.TEXTURE_2D,0,0,0,c,c,e.RGBA,e.FLOAT,n),r(e,`nearest`),i}function we(e,t){let n=Ce(e,t,null),r=Ce(e,t,null),i=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,i),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,n,0),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT1,e.TEXTURE_2D,r,0),e.drawBuffers([e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1]),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.bindFramebuffer(e.FRAMEBUFFER,null),{fbo:i,pos:n,vel:r}}function Te(e,t,n){if(!e.getExtension(`EXT_color_buffer_float`))return i(e,t,n,`rgba16f`);let a=e.createTexture(),o=e.createFramebuffer();return e.bindTexture(e.TEXTURE_2D,a),e.texStorage2D(e.TEXTURE_2D,1,e.R11F_G11F_B10F,t,n),r(e,`linear`),e.bindFramebuffer(e.FRAMEBUFFER,o),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,a,0),e.bindFramebuffer(e.FRAMEBUFFER,null),{tex:a,fbo:o,w:t,h:n}}function Ee(e){let t=e.createTexture();return e.bindTexture(e.TEXTURE_2D,t),e.texStorage2D(e.TEXTURE_2D,1,e.R8,256,256),e.texSubImage2D(e.TEXTURE_2D,0,0,0,256,256,e.RED,e.UNSIGNED_BYTE,Uint8Array.from({length:65536},()=>Math.random()*256)),r(e,`nearest`),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.REPEAT),t}function De(e){let t=e()<.45;return{twist:1/Math.tan(((t?21:17)+e()*12)*Math.PI/180),ecc:.18+e()*.12,bar:t?.2+e()*.1:.07,pattern:.35+e()*.25}}var I=[{name:`true`,tint:[1,1,1],sat:1,gasA:[1,.16,.3],gasB:[.12,.75,.8],dustGlow:[0,0,0],dustAbs:.55,exposure:1},{name:`hubble`,tint:[.9,.95,1.15],sat:.9,gasA:[1,.62,.12],gasB:[.1,.55,1],dustGlow:[0,0,0],dustAbs:.5,exposure:1.05},{name:`infrared`,tint:[1.1,.75,.6],sat:.6,gasA:[.9,.3,.6],gasB:[.5,.4,.9],dustGlow:[.5,.16,.03],dustAbs:.12,exposure:.95}],Oe=[{name:`tilt`,el:34,fit:1.4,focal:8,beats:16,weight:3},{name:`face`,el:80,fit:1.15,focal:9,beats:16,weight:2.5},{name:`edge`,el:4,fit:1.15,focal:9,beats:16,weight:1.4},{name:`core`,el:52,fit:.36,focal:10,beats:8,weight:1.3,close:!0},{name:`arm`,el:40,fit:.42,focal:9,beats:8,weight:1.3,close:!0},{name:`wide`,el:58,fit:.78,focal:6,beats:16,weight:.6},{name:`tail`,el:13,fit:.8,focal:6,beats:16,weight:.8}];function ke(e,t){let n=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],r=t*(1/(n+k*k)+A/(n+re*re)**1.5);return[-e[0]*r,-e[1]*r,-e[2]*r]}var Ae=async({container:r})=>{let o=await n(r,`cosmicparticles`,{sim:{fs:ae,textures:[`posT`,`velT`,`seedT`]},star:{vs:se,fs:ce,textures:[`posT`,`seedT`,`dustT`]},cloud:{vs:le,fs:ue,textures:[`posT`,`seedT`,`dustT`]},bg:{vs:de,fs:fe},flare:{vs:pe,fs:me,textures:[`posT`]},add:{fs:he,textures:[`src`]},down:{fs:ge,textures:[`src`]},up:{fs:_e,textures:[`lower`,`same`]},spike:{fs:ve,textures:[`src`]},final:{fs:ye,screen:!0,textures:[`sceneT`,`bloomT`,`spikeT`,`noiseT`]}},C);if(!o.ok)return o.notice;let{gl:l,canvas:d,prog:p,ubo:v,passes:w}=o,T=v.data,E=new URLSearchParams(window.location.search),D=Oe.findIndex(e=>e.name===E.get(`shot`)),ne=I.findIndex(e=>e.name===E.get(`look`)),O=E.get(`scene`),k=E.has(`seed`)?Math.floor(Number(E.get(`seed`))||0):-1,A=xe(k>=0?k:Math.floor(Math.random()*1e9)),re=!!l.getExtension(`EXT_color_buffer_float`),j=Ce(l,!0,Se(k>=0?k:Math.floor(A()*1e6))),M=[we(l,re),we(l,re)],ie=0,oe=Ee(l),Ae=2,je=2,Me=2,Ne=2,Pe=1,Fe=[],L=null,R=null,z=null,Ie=null,B=[],Le=[],V=0,Re=0,ze=0,Be=0,Ve=0,He=!1;function Ue(){for(let e of Fe)a(l,e);Fe=[],Ae=Math.max(2,Math.round(Me*te[V][0])),je=Math.max(2,Math.round(Ne*te[V][0]));let e=e=>{let t=Te(l,Math.ceil(Ae/e),Math.ceil(je/e));return Fe.push(t),t};L=e(1),R=e(2),z=i(l,Math.ceil(Ae/4),Math.ceil(je/4),`r16f`),Fe.push(z),B=[2,4,8,16,32].map(e),Le=[2,4,8,16].map(e),Ie=e(4)}function We(e,t,n){let r=Math.max(1,e),i=Math.max(1,t),a=Math.min(n,Math.sqrt(s/(r*i)));Me=d.width=Math.max(2,Math.round(r*a)),Ne=d.height=Math.max(2,Math.round(i*a)),Pe=Me/Ne,Ue()}function Ge(e){if(He||(Re+=e,++ze<120))return;let t=Re/ze*1e3;Re=ze=0,Be&&(Ve=t>Be*.97?Ve+1:0),Be=0,Ve>=2?(V=Math.max(0,V-2),He=!0,Ue()):t<17.6||V===te.length-1||(Be=t,V++,Ue())}let H=De(A),Ke=De(A),qe=30+A()*50,Je=A()*50,U=O===`disk`||O===`encounter`?`disk`:`birth`,W=0,Ye=+(U===`birth`),G=U===`birth`?0:1,K=0,q=U===`birth`,Xe=!1,Ze=U===`birth`?0:1,J=[0,0,0],Qe=[0,0,0],Y=[0,0,0],$e=[0,0,0],X=0,Z=[1,0,0,0,1,0,0,0,1],Q=ne>=0?ne:0,et=1,tt=Q,nt=0,$=D>=0?D:0,rt=0,it=0,at=A()*N,ot=1,st=0,ct=0,lt=0,ut=0,dt=0,ft=0,pt=0,mt=0,ht=0,gt=0,_t=.3,vt=.3,yt=.5,bt=-1,xt=0,St=0,Ct=!0,wt=99,Tt=0,Et=0,Dt=0,Ot=0,kt=1,At=1.15,jt=Array.from({length:b},()=>({age:9,s:0})),Mt=0,Nt=Array.from({length:x},()=>({id:0,age:9,s:0})),Pt=0,Ft=new Float32Array(S);O===`encounter`&&Rt(),It($);function It(e){$=e,rt=it=0,ot=A()<.5?-1:1,at+=.6+A()*2.2,st=A()*N}function Lt(e=!1){if(D>=0)return;let t=U===`encounter`,n=Oe.map((e,t)=>({s:e,i:t})).filter(({s:n,i:r})=>r!==$&&!(e&&n.close)&&(t||n.name!==`wide`)),r=A()*n.reduce((e,n)=>e+n.s.weight*(t&&(n.s.name===`wide`||n.s.name===`tail`)?4:1),0);It((n.find(e=>(r-=e.s.weight*(t&&(e.s.name===`wide`||e.s.name===`tail`)?4:1))<=0)??n[0]).i)}function Rt(){U=`encounter`,W=0,Ke=De(A),Je=A()*50,X=.55;let e=A()<.5?1:-1,t=A()*N,n=(e,n)=>[e*Math.cos(t)-n*Math.sin(t),e*Math.sin(t)+n*Math.cos(t)],[r,i]=n(2.7,-1),[a,o]=n(-.9,.78+A()*.15),s=[r,i,.8*e],c=[a,o,-.25*e],l=1+X;for(let e=0;e<3;e++)Y[e]=J[e]+s[e],$e[e]=c[e]/l,Qe[e]=-c[e]*X/l;let u=(25+A()*45)*Math.PI/180,d=A()*N,f=Math.cos(u),p=Math.sin(u),m=Math.cos(d),h=Math.sin(d);Z=[m,h*f,h*p,-h,m*f,m*p,0,-p,f],Ye=2,q=Xe=!0,G=0,Ze=1,K=0,D<0&&It(Oe.findIndex(e=>e.name===`wide`))}function zt(){U=`settle`,W=0,H=De(A),G=.001}function Bt(){U===`disk`&&(H=De(A),q=!0,Ze=1,U=`settle`,W=0,G=.001)}function Vt(){wt=0,Ot=1,Dt=1,U===`disk`||U===`birth`?Rt():U===`encounter`&&W>25&&zt()}function Ht(e){if(U!==`encounter`)return;let t=Math.max(1,Math.ceil(e/.004)),n=e/t;for(let e=0;e<t;e++){let e=[Y[0]-J[0],Y[1]-J[1],Y[2]-J[2]],t=Math.hypot(e[0],e[1],e[2]),r=ke(e,1),i=ke([-e[0],-e[1],-e[2]],X),a=.5*Math.exp(-t/.6),o=1+X;for(let e=0;e<3;e++){let t=$e[e]-Qe[e];r[e]-=a*t/o,i[e]+=a*t*X/o,$e[e]+=r[e]*n,Qe[e]+=i[e]*n,Y[e]+=$e[e]*n,J[e]+=Qe[e]*n}}}function Ut(n,r,i,a){let o=e=>Math.exp(-a/e),s=n.silent?0:n.level.rms,c=Math.min(1,s*r*2.2);ct+=(c-ct)*(1-o(.6)),lt+=(c-lt)*(1-o(c>lt?.04:.16));let l=n.silent?0:P((n.bands.sub*.6+n.bands.bass*.6)*r);ft+=(l-ft)*(1-o(.3));let u=n.silent?0:P((n.bands.lowMid*.4+n.bands.mid*.8+n.bands.highMid*.4)*r);pt+=(u-pt)*(1-o(.25)),dt=Math.min(1.2,n.onsets.hat.envelope*r),n.onsets.hat.hit&&(mt=(mt+1)%4096);let d=n.silent||n.beat.confidence<.3||ct<.12;ht+=(+!!d-ht)*(1-o(1.2));let p=n.spectrum({fftSize:2048,smoothing:.7}),m=p.length/(n.sampleRate/2),h=0,g=0;for(let e=0;e<S;e++){let t=40*250**(e/S),i=40*250**((e+1)/S),a=Math.floor(t*m),s=Math.max(a+1,Math.ceil(i*m)),c=0;for(let e=a;e<s;e++)c+=p[e]??0;let l=n.silent?0:P(c/(s-a)/255*r*1.15);Ft[e]+=(l-Ft[e])*(1-o(.08)),t>200&&t<4e3&&(h+=l*l*e,g+=l*l)}g>.02&&(yt+=(h/g/S-yt)*(1-o(.4)));let _=P((yt-.35)*3.2);Math.abs(_-vt)>.16&&(vt=_),_t+=(vt-_t)*(1-o(1.4)),bt<0?s>0&&(bt=xt=s):(bt+=(s-bt)*(1-o(.3)),xt+=(s-xt)*(1-o(6)),St+=a);let v=xt>.01&&St>4?bt/xt:1;wt+=a,v<1.12&&(Ct=!0),v>1.3&&Ct&&ct>.26&&wt>12&&(Ct=!1,Tt=2),Tt=Math.max(0,Tt-a);let y=e(n),C=Math.min(1,y*r);if(t(n)&&!n.silent&&(ut=Math.max(ut,C),jt[Mt]={age:0,s:.35+.65*C},Mt=(Mt+1)%b,y>=.5)){let e=n.beat.barBeat===0;rt++,nt++,Dt=Math.max(Dt,.2*C),Tt>0&&(Tt=0,Vt());let t=(t,n)=>n>=(e?t:t+3);t(Oe[$].beats*(U===`encounter`&&$===5?2:1),rt)&&Lt(),t(32,nt)&&ne<0&&(nt=0,tt=Q,Q=(Q+1+Math.floor(A()*(I.length-1)))%I.length,et=0)}if(n.onsets.snare.hit&&!d&&n.onsets.snare.strength>.35){let e=ee+Math.floor(A()*f*.4);Nt[Pt]={id:e,age:0,s:Math.min(1.4,.5+.7*n.onsets.snare.strength*r)},Pt=(Pt+1)%x}d&&it>20/Math.max(.3,i)&&Lt(!0),ut*=o(n.beat.period>0?P(n.beat.period*.3,.08,.16):.16),Dt*=o(.25),Ot*=o(.5),kt=1.15/(2.2*P(n.beat.period||.5,.25,1.2));for(let e of jt)e.age+=a*P(i,.5,1.5);for(let e of Nt)e.age+=a;gt+=(ft*.45-gt)*(1-o(.35)),et=Math.min(1,et+a/2.5),it+=a,W+=a}function Wt(e,t,n,r,i){let a=Oe[$],o=be(Math.min(1,it/14)),s=Math.hypot(Y[0]-J[0],Y[1]-J[1],Y[2]-J[2]),c=K>.01&&X>0,l=c?[(J[0]+Y[0]*X)/(1+X),(J[1]+Y[1]*X)/(1+X),(J[2]+Y[2]*X)/(1+X)]:[...J],u=a.name===`arm`?[J[0]+.55*Math.cos(st),J[1]+.55*Math.sin(st),J[2]]:a.name===`core`?[...J]:l;At=Math.max(1.15+(c?.6*s:0),At*Math.exp(-t/(c?40:6)),1.15);let d=a.el+3*Math.sin(e*.07);a.name===`edge`&&(d=a.el+1.5*Math.sin(e*.05));let f=d*Math.PI/180,p=at+ot*.18*it*.1*(a.close?1.5:1),m=Pe<.9,h=At,g=At*Math.max(a.name===`edge`?.32:.45,Math.sin(f));m&&([h,g]=[g,h]);let ee=Math.max(g,h/Pe)*a.fit*(1-.07*o)/P(r,.5,3),_=a.focal*ee,v=Dt*.004*_;u=[u[0]+v*Math.sin(e*47),u[1]+v*Math.cos(e*41),u[2]];let y=[Math.cos(f)*Math.sin(p),-Math.cos(f)*Math.cos(p),Math.sin(f)],b=[Math.cos(p),Math.sin(p),0],x=[-y[0],-y[1],-y[2]],S=[b[1]*x[2]-b[2]*x[1],b[2]*x[0]-b[0]*x[2],b[0]*x[1]-b[1]*x[0]];if(m){let e=b;b=S,S=[-e[0],-e[1],-e[2]]}let C=I[Q],w=I[tt],E=be(et),D=(e,t)=>[F(e[0],t[0],E),F(e[1],t[1],E),F(e[2],t[2],E)],ne=F(w.exposure,C.exposure,E)*(1-.25*ht)*(1+.25*Ot)*(.75+.45*Math.min(1,lt*1.4))*(1+.7*P(lt/(ct+.02)-1,-.5,.8));T.set([Ae,je,Pe,Et],0),T.set([u[0]+y[0]*_,u[1]+y[1]*_,u[2]+y[2]*_,a.focal],4),T.set([...b,1],8),T.set([...S,Math.max(.75,je/1100)],12),T.set([...x,.04],16),T.set([n,q?(e=>1-Math.exp(-t*(.1+3*e*e)))(G)*(U===`encounter`?0:1):0,0,Ze],20),T.set([qe,Je,Ye,K],24),T.set([H.twist+gt,H.ecc,H.bar,H.pattern],28),T.set([Ke.twist,Ke.ecc,Ke.bar,Ke.pattern],32),T.set([...J,1],36),T.set([...Qe,+!!q],40),T.set([...Y,c||Ye===2?X:0],44),T.set([...$e,+!!Xe],48),T.set([Z[0],Z[1],Z[2],kt],52),T.set([Z[3],Z[4],Z[5],0],56),T.set([Z[6],Z[7],Z[8],0],60),T.set([ut,dt,lt,ft],64),T.set([pt,mt,_t,ht],68),T.set([...D(w.tint,C.tint),F(w.sat,C.sat,E)],72),T.set([...D(w.gasA,C.gasA),ne],76),T.set([...D(w.gasB,C.gasB),.22],80),T.set([...D(w.dustGlow,C.dustGlow),F(w.dustAbs,C.dustAbs,E)],84);let O=i/360*N;T.set([Math.cos(O),Math.sin(O),.04,te[V][1]?.7:0],88),jt.forEach((e,t)=>{let n=e.age*kt,r=e.s>0&&n<1.4?e.s*Math.exp(-e.age/.7)*(1-ht*.35):0;T.set([n,.05+.06*n,r,0],92+t*4)}),Nt.forEach((e,t)=>T.set([e.id,e.age,e.age<2?e.s:0,0],108+t*4)),T.set(Ft,124)}function Gt(e,t,n,r,i,a){l.bindFramebuffer(l.FRAMEBUFFER,e.fbo),l.viewport(0,0,e.w,e.h),w.use(t),n.forEach((e,t)=>{l.activeTexture(l.TEXTURE0+t),l.bindTexture(l.TEXTURE_2D,e)}),a&&(l.clearColor(0,0,0,0),l.clear(l.COLOR_BUFFER_BIT)),i<=0||(l.enable(l.BLEND),l.blendFunc(l.ONE,l.ONE),l.drawArrays(l.POINTS,r,i),l.disable(l.BLEND))}return o.instance({resize:We,metadata:()=>{U===`disk`&&W>40&&Bt()},frame({audio:e,settings:t,dt:n,time:r}){if(r>3&&Ge(n),!L||!R||!z||!Ie)return;Et=(Et+1)%65536;let i=t.speed;Ut(e,t.sensitivity,i,n);let a=Math.min(n,1/30)*i,o=.085+.05*ft+.03*ct;U===`encounter`&&(o=F(.5,.3,P(W/40))),o*=1-.55*ht*(U===`encounter`?0:1);let s=a*o;if(qe+=s,Je+=s,Ht(s),U===`birth`)G=Math.min(1,G+a/9),O===`encounter`&&W>.1&&Rt(),G>=1&&(U=`disk`,q=!1,Ze=1,W=0);else if(U===`encounter`)K=Math.min(1,K+n/.8),W>50/Math.max(.5,i)&&zt();else if(U===`settle`){G=Math.min(1,G+a/12),K=Math.max(0,K-n/7);for(let e=0;e<3;e++)J[e]*=Math.exp(-n/4),Qe[e]=0,Y[e]=F(Y[e],J[e],1-Math.exp(-n/.8));G>=1&&K<=0&&(U=`disk`,q=Xe=!1,X=0,W=0)}else U===`disk`&&O===`encounter`&&W>4?Rt():U===`disk`&&W>150&&O!==`disk`&&Bt();Wt(r,n,s,t.scale,t.hueShift),v.upload(),Ye=0;let d=M[ie],b=M[ie=1-ie];w.draw({fbo:b.fbo,tex:b.pos,w:c,h:c},p.sim,[d.pos,d.vel,j]);let x=K>.01;w.use(p.cloud),l.uniform2f(p.cloud.loc(`uMode`),0,4),Gt(z,p.cloud,[b.pos,j,oe],_,x?19144:m,!0),Gt(L,p.bg,[],0,0,!0),l.enable(l.BLEND),l.blendFunc(l.ONE,l.ONE),l.drawArrays(l.POINTS,0,y),l.disable(l.BLEND);let S=x?g:u;w.use(p.star),l.uniform2f(p.star.loc(`uPass`),0,1),Gt(L,p.star,[b.pos,j,z.tex],h,S,!1),l.uniform2f(p.star.loc(`uPass`),1,2),Gt(R,p.star,[b.pos,j,z.tex],h,S,!0),w.use(p.cloud),l.uniform2f(p.cloud.loc(`uMode`),1,2),Gt(R,p.cloud,[b.pos,j,z.tex],ee,x?28e3:f,!1),(I[Q].dustGlow[0]>0||I[tt].dustGlow[0]>0)&&(l.uniform2f(p.cloud.loc(`uMode`),2,2),Gt(R,p.cloud,[b.pos,j,z.tex],_,x?19144:m,!1)),l.enable(l.BLEND),l.blendFunc(l.ONE,l.ONE),w.draw(L,p.add,[R.tex]),w.draw(L,p.flare,[b.pos]),l.drawArrays(l.TRIANGLES,3,33),l.disable(l.BLEND),w.use(p.down),l.uniform1f(p.down.loc(`uThreshold`),.9),w.draw(B[0],p.down,[L.tex]),l.uniform1f(p.down.loc(`uThreshold`),0);for(let e=1;e<B.length;e++)w.draw(B[e],p.down,[B[e-1].tex]);for(let e=Le.length-1;e>=0;e--)w.draw(Le[e],p.up,[(Le[e+1]??B[e+1]).tex,B[e].tex]);te[V][1]&&(w.use(p.spike),l.uniform1f(p.spike.loc(`uThreshold`),1.2),w.draw(Ie,p.spike,[B[0].tex])),w.draw(null,p.final,[L.tex,Le[0].tex,Ie.tex,oe])},dispose(){for(let e of Fe)a(l,e);l.deleteTexture(oe),l.deleteTexture(j);for(let e of M)l.deleteFramebuffer(e.fbo),l.deleteTexture(e.pos),l.deleteTexture(e.vel)}})};export{Ae as default};