import{i as e,n as t,r as n}from"./audio-CJlcJ_wn.js";import{a as r,i,n as a,o,r as s,t as c}from"./film-qzTn23sL.js";import{t as l}from"./mesh-CYj6Sb1A.js";import{n as u,t as d}from"./shots-j3XGsknx.js";import{a as f,i as p,n as m,r as h,t as g}from"./webgl2-dIQP40bx.js";import{r as _,t as v}from"./options-B0yfKLTx.js";var y=2073600,b=[[1,.67,.8],[1,.57,.7],[1,.48,.62],[.85,.5,.67],[.75,.5,.67]],x=[10.5,11,20],S=112,C=46,w=5152,ee=.125,te=S*ee/2,ne=C*ee/2,re=3.25,T=[0,0,8],ie=864,ae=704,E=[[0,0,576,576],[576,0,288,288],[576,288,288,144],[576,432,288,144],[0,576,288,128]],D={mirror:0,steel:1},oe={res:1,rres:1,jit:1,cam:1,camR:1,camU:1,camF:1,old:1,oldR:1,oldU:1,oldF:1,sun:1,colA:1,colB:1,lens:1,fx:1,sweep:1,floor:1,tile:1,hot:1},se={},ce=0,O=`layout(std140) uniform U {
`;for(let[e,t]of Object.entries(oe))se[e]=ce,ce+=t*4,O+=`  vec4 ${e};
`;O+=`} u;
`;var k=e=>e.toFixed(4),A=O+`
#define NEAR ${k(.08)}
#define FAR ${k(30)}
const float PI = 3.14159265;
const vec3 ROOM = vec3(${x.map(k).join(`, `)});
const vec2 HALF = vec2(${k(te)}, ${k(ne)});
const float MID = ${k(re)};
const float PITCH = ${k(ee)};
const ivec2 GRID = ivec2(${S}, ${C});
const vec3 SPOT = vec3(${T.map(k).join(`, `)});
float sat(float x) { return clamp(x, 0.0, 1.0); }
float p5(float x) { float y = x * x; return y * y * x; }
float linearZ(float d) { return 2.0 * NEAR * FAR / (FAR + NEAR - (d * 2.0 - 1.0) * (FAR - NEAR)); }
/** Interleaved gradient noise: well spread over a pixel's neighbours and over time. */
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p + 5.588238 * mod(u.res.w, 64.0), vec2(0.06711056, 0.00583715)))); }
vec2 plane(vec2 uv) { return vec2((uv.x * 2.0 - 1.0) * u.res.z, 1.0 - uv.y * 2.0); }
vec3 viewRay(vec2 q) { return (q.x * u.camR.xyz + q.y * u.camU.xyz) / u.cam.w + u.camF.xyz; }

/** Dichroic glass: its colour depends on the angle. */
vec3 film3(float c) { return 0.5 + 0.5 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + 1.9 * sqrt(max(1.0 - 0.6 * (1.0 - c * c), 0.0)) + u.fx.y)); }
/** The colour of the mirror at p: two colours that flow across the wall, whiter at a glancing angle. */
vec3 tint(float c, vec2 p) {
  float k = sin(dot((p - vec2(0.0, MID)) / HALF, u.sweep.xy) * u.sweep.w + u.sweep.z);
  vec3 m = mix(u.colA.rgb, u.colB.rgb, smoothstep(-0.75, 0.75, k));
  return mix(m, film3(c), u.tile.y) + 0.3 * p5(1.0 - c);
}
`,j=`
uniform highp sampler2D stateT;
vec3 place(ivec2 c, float z) { return vec3((vec2(c) + 0.5) * PITCH - HALF + vec2(0.0, MID), z); }
ivec2 cellAt(vec2 p) { return ivec2(floor((p - vec2(0.0, MID) + HALF) / PITCH)); }
bool onGrid(ivec2 c) { return all(greaterThanEqual(c, ivec2(0))) && all(lessThan(c, GRID)); }
/** Mirrors that stand further out throw their shadow on those below. */
float shaded(vec3 p) {
  float s = 1.0;
  for (int i = 1; i <= 3; i++) {
    float dz = 0.055 * float(i);
    ivec2 c = cellAt(p.xy + u.sun.xy / u.sun.z * dz);
    if (onGrid(c)) s = min(s, smoothstep(0.02, -0.02, texelFetch(stateT, c, 0).z - p.z - dz));
  }
  return s;
}
/** Where light that leaves o towards d arrives: distance; the face (0 floor ... 4 back wall). */
float arrive(vec3 o, vec3 d, out int face) {
  vec3 t = vec3((d.x < 0.0 ? -ROOM.x - o.x : ROOM.x - o.x) / d.x, (d.y < 0.0 ? -o.y : ROOM.y - o.y) / d.y, d.z > 0.0 ? (ROOM.z - o.z) / d.z : 1e6);
  if (t.y < t.x && t.y < t.z) { face = d.y < 0.0 ? 0 : 1; return t.y; }
  if (t.x < t.z) { face = d.x < 0.0 ? 2 : 3; return t.x; }
  face = 4;
  return t.z;
}
`,M=`
const vec4 FACE[5] = vec4[5](${E.map(e=>`vec4(${k(e[0]/ie)}, ${k(e[1]/ae)}, ${k(e[2]/ie)}, ${k(e[3]/ae)})`).join(`, `)});
vec2 onFace(vec3 p, int face) {
  return face < 2 ? vec2(p.x / ROOM.x * 0.5 + 0.5, p.z / ROOM.z) : face < 4 ? vec2(p.z / ROOM.z, p.y / ROOM.y) : vec2(p.x / ROOM.x * 0.5 + 0.5, p.y / ROOM.y);
}
`,le=A+j+M+`
out vec2 q;
out vec2 at;
flat out vec4 col; // colour, softness of the edge
const vec2 CS[6] = vec2[6](vec2(-1.0), vec2(1.0, -1.0), vec2(1.0), vec2(-1.0), vec2(1.0), vec2(-1.0, 1.0));
void main() {
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  q = at = vec2(0.0); col = vec4(0.0);
  ivec2 c = ivec2(gl_InstanceID % GRID.x, gl_InstanceID / GRID.x);
  vec4 s = texelFetch(stateT, c, 0);
  vec3 p = place(c, s.z), n = normalize(vec3(s.xy, 1.0)), L = u.sun.xyz;
  float nl = dot(n, L);
  vec3 d = 2.0 * nl * n - L;
  if (nl < 0.05 || d.z < 0.03) return;
  float lit = shaded(p + vec3(0.0, 0.0, 0.02));
  if (lit < 0.01) return;
  int face;
  float t = arrive(p, d, face);
  // the edge softens with the distance: the light is not a point, the mirror not quite flat
  float half0 = PITCH * 0.43, pen = t * (0.0069 + u.tile.w * 0.12);
  vec3 x = normalize(cross(vec3(0.0, 1.0, 0.0), n)), y = cross(n, x);
  q = CS[gl_VertexID] * (1.0 + pen / half0);
  vec3 o = p + (x * q.x + y * q.y) * half0;
  vec3 N = face < 2 ? vec3(0.0, 1.0, 0.0) : face < 4 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 0.0, 1.0);
  float off = face == 0 ? 0.0 : face == 1 ? ROOM.y : face == 2 ? -ROOM.x : face == 3 ? ROOM.x : ROOM.z;
  vec3 hit = o + d * ((off - dot(o, N)) / dot(d, N));
  at = onFace(hit, face);
  gl_Position = vec4((FACE[face].xy + at * FACE[face].zw) * 2.0 - 1.0, 0.0, 1.0);
  col = vec4(tint(nl, p.xy) * u.sun.w * lit * abs(dot(d, N)), pen / half0);
}
`,ue=`
in vec2 q;
in vec2 at;
flat in vec4 col;
out vec4 fragColor;
${O}
void main() {
  if (any(lessThan(at, vec2(0.0))) || any(greaterThan(at, vec2(1.0)))) discard;
  float w = col.w;
  vec2 e = smoothstep(vec2(1.0 + w), vec2(1.0 - w), abs(q));
  float k = mix(e.x * e.y, smoothstep(1.0 + w, 1.0 - w, length(q)), max(u.tile.x, sat1(w - 0.6)));
  // the same light on a larger spot (what the soft edge adds outside, it takes away inside)
  fragColor = vec4(col.rgb * k / max(1.0, w * w), 1.0);
}
`.replace(`void main`,`float sat1(float x) { return clamp(x, 0.0, 1.0); }
void main`),de=A+j+`
layout(location = 0) in vec4 aPos; // position, material
layout(location = 1) in vec4 aNrm; // normal, 1: stands on the pin and does not tilt
out vec3 wp;
out vec3 wn;
out vec2 loc;
flat out vec2 vMat; // material, number
void main() {
  wp = aPos.xyz; wn = aNrm.xyz; vMat = vec2(aPos.w, 0.5);
  loc = aPos.xy / (PITCH * 0.43);
  ivec2 cell = ivec2(gl_InstanceID % GRID.x, gl_InstanceID / GRID.x);
  vec4 s = texelFetch(stateT, cell, 0);
  if (aNrm.w < 0.5) {
    vec3 n = normalize(vec3(s.xy, 1.0)), x = normalize(cross(vec3(0.0, 1.0, 0.0), n)), y = cross(n, x);
    mat3 m = mat3(x, y, n);
    wp = m * wp; wn = m * wn;
  }
  wp += place(cell, s.z);
  vMat.y = s.w;
  vec3 p = wp - u.cam.xyz;
  float z = dot(p, u.camF.xyz);
  vec2 c = vec2(dot(p, u.camR.xyz) / u.res.z, dot(p, u.camU.xyz)) * u.cam.w + u.jit.xy * z;
  gl_Position = vec4(c.x, c.y * FLIP_Y, ((FAR + NEAR) * z - 2.0 * FAR * NEAR) / (FAR - NEAR), z);
}
`,et=A+`
in vec3 wp;
in vec3 wn;
in vec2 loc;
flat in vec2 vMat;
layout(location = 0) out vec4 g0; // place on the mirror, number, material
layout(location = 1) out vec4 g1; // normal, how much it varies within the pixel
void main() {
  vec3 n = normalize(wn), dn = fwidth(n);
  g0 = vec4(loc * 0.5 + 0.5, vMat.y, vMat.x / 255.0);
  g1 = vec4(n, min(dot(dn, dn), 1.0));
}
`,tt=M+`
uniform sampler2D mapT;
uniform sampler2D noiseT; // tiling, four independent channels

/** The light itself, as a mirror shows it; nothing else does. rough: how far it is smeared. */
vec3 lamp(vec3 d, float rough) {
  float a2 = max(2.0 - 2.0 * dot(d, u.sun.xyz), 0.0), s = 0.011 + rough * 0.55;
  return vec3(u.sun.w * (0.02 * exp(-a2 * 5.0) + 0.03 * exp(-a2 * 24.0) + 0.14 * exp(-a2 * 260.0) + min(0.0030 / (s * s), 24.0) * exp(-a2 / (s * s))));
}

/** The face that a ray meets. t: how far away. */
vec3 space(vec3 o, vec3 d, float rough, float spread, out float t, out vec3 p, out int face) {
  d += vec3(equal(d, vec3(0.0))) * 1e-5;
  vec3 k = max((ROOM - o) / d, (vec3(-ROOM.x, 0.0, 0.0) - o) / d);
  t = min(k.x, min(k.y, k.z));
  p = o + d * t;
  face = t == k.y ? (d.y < 0.0 ? 0 : 1) : t == k.x ? (d.x < 0.0 ? 2 : 3) : d.z > 0.0 ? 4 : 5;
  if (face == 5) return vec3(0.0);
  float lod = clamp(log2(max(t * spread / 0.036, 1.0)) + rough * 8.0, 0.0, 5.0);
  vec3 e = textureLod(mapT, FACE[face].xy + clamp(onFace(p, face), 0.003, 0.997) * FACE[face].zw, lod).rgb;
  // the point where all light meets lights up its surroundings
  vec3 v = SPOT + vec3(0.0, 0.5, 0.0) - p;
  if (face == 0) e += u.hot.rgb * 0.5 / ((dot(v, v) + 0.4) * sqrt(dot(v, v) + 0.01));
  return e * (face == 0 ? u.floor.x * (0.8 + 0.4 * texture(noiseT, p.xz * 0.05).g) : 0.2) / PI;
}
vec3 seen(vec3 o, vec3 d, float rough, float spread) {
  float t; vec3 p; int face;
  return space(o, d, rough, spread, t, p, face);
}
`,nt=g+A+`
uniform sampler2D depthT;
/** What a point light at p (h: kept from getting too bright) leaves in the air along the ray. */
float glow(vec3 p, vec3 rd, float far, float h) {
  float m = dot(p, rd);
  h = sqrt(max(dot(p, p) - m * m, 0.0) + h * h);
  return (atan((far - m) / h) + atan(m / h)) / h;
}
void main() {
  vec3 ro = u.cam.xyz, ray = viewRay(plane(vUv));
  float rl = length(ray), raw = textureLod(depthT, vUv, 0.0).r;
  vec3 rd = ray / rl, k = max((ROOM - ro) / rd, (vec3(-ROOM.x, 0.0, 0.0) - ro) / rd);
  float room = min(k.x, min(k.y, k.z)), far = raw < 1.0 ? min(room, linearZ(raw) * rl) : room;
  vec3 e = (u.colA.rgb * glow(vec3(-HALF.x * 0.6, MID, 0.8) - ro, rd, far, 1.6) + u.colB.rgb * glow(vec3(HALF.x * 0.6, MID, 0.8) - ro, rd, far, 1.6)) * (0.006 + 0.012 * u.fx.w);
  float g = glow(SPOT + vec3(0.0, 0.2, 0.0) - ro, rd, far, 0.22);
  e += u.hot.rgb * g * g / (g + 1.6) * 0.0013; // falls off faster than plain haze, so that the dark stays dark
  fragColor = vec4(e * u.fx.x, far / rl);
}
`,rt=A+j+`
out vec2 lc;
out vec2 zs;
flat out vec3 col;
const vec2 CS[6] = vec2[6](vec2(0.0, -1.0), vec2(1.0, -1.0), vec2(1.0, 1.0), vec2(0.0, -1.0), vec2(1.0, 1.0), vec2(0.0, 1.0));
void main() {
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  lc = zs = vec2(0.0); col = vec3(0.0);
  int w = GRID.x / 2, i = gl_InstanceID % w, j = gl_InstanceID / w;
  ivec2 c = ivec2(i * 2 + (j * 7 + i * 3) % 2, j * 2 + (i * 5 + j) % 2);
  vec4 s = texelFetch(stateT, c, 0);
  vec3 p = place(c, s.z + 0.02), n = normalize(vec3(s.xy, 1.0)), L = u.sun.xyz;
  float nl = dot(n, L);
  vec3 d = 2.0 * nl * n - L;
  if (nl < 0.05 || d.z < 0.03) return;
  int face;
  float t = arrive(p, d, face);
  vec3 A = p - u.cam.xyz, B = p + d * t - u.cam.xyz;
  float za = dot(A, u.camF.xyz), zb = dot(B, u.camF.xyz);
  const float N = 0.5;
  if (za < N && zb < N) return;
  if (za < N) { A = mix(A, B, (N - za) / (zb - za)); za = N; }
  if (zb < N) { B = mix(B, A, (N - zb) / (za - zb)); zb = N; }
  vec2 a = vec2(dot(A, u.camR.xyz), dot(A, u.camU.xyz)) * u.cam.w / za, e = vec2(dot(B, u.camR.xyz), dot(B, u.camU.xyz)) * u.cam.w / zb;
  vec2 q = CS[gl_VertexID], dir = e - a;
  float l = length(dir);
  dir = l > 1e-5 ? dir / l : vec2(1.0, 0.0);
  float px = 4.0 / (u.rres.y * 0.4), r = mix(0.075 / za, (0.075 + t * 0.006) / zb, q.x) * u.cam.w, wide = max(r, px);
  vec2 at = mix(a, e, q.x) + vec2(-dir.y, dir.x) * q.y * wide;
  gl_Position = vec4(at.x / u.res.z, at.y * FLIP_Y, 0.0, 1.0);
  // depth is linear in 1 / z along the line on the screen
  zs = vec2(mix(1.0 / za, 1.0 / zb, q.x), q.x);
  lc = q;
  vec3 v = normalize(mix(A, B, 0.5));
  float cs = -dot(v, d), g = 0.42, hg = (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * cs, 1.5) / (4.0 * PI);
  float through = min(0.13 / max(sqrt(max(1.0 - cs * cs, 0.0)), 0.06), 1.5);
  col = tint(nl, p.xy) * u.sun.w * hg * through * 4.0 * 0.0024 * min(r / wide, 1.0) * u.fx.x;
}
`,it=A+`
in vec2 lc;
in vec2 zs;
flat in vec3 col;
out vec4 fragColor;
uniform sampler2D depthT;
uniform vec2 uSize;
void main() {
  float z = 1.0 / zs.x, d = linearZ(textureLod(depthT, gl_FragCoord.xy / uSize, 0.0).r);
  float k = exp(-3.0 * lc.y * lc.y) - 0.05;
  fragColor = vec4(col * max(k, 0.0) * step(z, d + 0.05) * smoothstep(0.5, 2.5, z), 0.0);
}
`,at=g+A+j+tt+`
uniform sampler2D g0T;
uniform sampler2D g1T;
uniform sampler2D depthT;
uniform sampler2D hazeT;

float ggx(float nh, float a) { float a2 = a * a, d = nh * nh * (a2 - 1.0) + 1.0; return a2 / (PI * d * d); }

/** The mirrors as the floor sees them: without edges, but each with its own angle; the glass loses them with height. */
vec3 wallInFloor(vec3 p, vec3 d) {
  ivec2 c = cellAt(p.xy);
  if (!onGrid(c)) return vec3(-1.0);
  vec4 s = texelFetch(stateT, c, 0);
  vec3 n = normalize(vec3(s.xy, 1.0)), r = reflect(d, n);
  r.z = abs(r.z);
  return (seen(vec3(p.xy, 0.05), r, 0.05, 0.004) + lamp(r, 0.11)) * tint(max(dot(n, -d), 0.0), p.xy) * 0.75 * exp(-0.4 * p.y);
}

void main() {
  vec2 q = plane(vUv) - u.jit.xy * vec2(u.res.z, 1.0);
  vec3 ray = viewRay(q), ro = u.cam.xyz, d = normalize(ray), c;
  float rl = length(ray), dz = textureLod(depthT, vUv, 0.0).r, spread = 1.3 / (u.cam.w * u.rres.y);
  float z;
  if (dz < 1.0) {
    z = linearZ(dz);
    vec4 g0 = textureLod(g0T, vUv, 0.0), g1 = textureLod(g1T, vUv, 0.0);
    int mat = int(g0.a * 255.0 + 0.5);
    vec3 p = ro + ray * z, n = normalize(g1.xyz), L = u.sun.xyz;
    ivec2 cell = clamp(cellAt(p.xy), ivec2(0), GRID - 1);
    if (mat == ${D.mirror}) {
      vec2 loc = g0.xy * 2.0 - 1.0;
      float id = g0.z;
      bool front = max(abs(loc.x), abs(loc.y)) < 0.93 && dot(n, normalize(vec3(texelFetch(stateT, cell, 0).xy, 1.0))) > 0.98;
      vec3 x = normalize(cross(vec3(0.0, 1.0, 0.0), n)), y = cross(n, x);
      float rough = u.tile.w;
      if (front) {
        // never quite flat, never quite clean, and no two hang exactly alike: a wall of mirrors, not a window
        vec2 own = fract(id * vec2(91.7, 37.3)) - 0.5;
        vec4 w = textureLod(noiseT, loc * 0.08 + id * vec2(17.3, 9.1), max(log2(z * spread * 180.0), 0.0));
        n = normalize(n + (x * (loc.x * 0.045 + own.x * 0.07) + y * (loc.y * 0.045 + own.y * 0.07)) * u.camR.w + (x * (w.r - 0.5) + y * (w.g - 0.5)) * 0.012);
        rough += 0.05 * smoothstep(0.55, 0.95, w.b);
        float br = textureLod(noiseT, vec2(loc.x * 0.02 + id * 3.1, loc.y * 0.9 + id * 7.7), max(log2(z * spread * 900.0), 0.0)).g - 0.5;
        n = normalize(n + y * br * 0.16 * u.tile.z);
      }
      rough = sqrt(min(rough * rough + g1.w * 0.12, 0.25));
      float nv = max(dot(n, -d), 0.02), sh = shaded(p + vec3(0.0, 0.0, 0.004));
      vec3 r = reflect(d, n), f0 = tint(nv, p.xy);
      r.z = max(r.z, 0.02);
      r = normalize(r);
      c = (seen(p, r, rough, 0.004) + lamp(r, rough)) * f0;
      // a wider, weaker lobe: the mirror glows before it blazes
      c += f0 * u.sun.w * ggx(max(dot(n, normalize(L - d)), 0.0), 0.16 + rough) * 0.014 * max(dot(n, L), 0.0) * sh;
      // the further a mirror stands out, the brighter it is
      if (u.camR.w > 0.5) c *= 0.22 + 3.2 * smoothstep(0.045, 0.2, texelFetch(stateT, cell, 0).z);
      if (!front) c *= 0.6;
    } else c = 0.05 * u.sun.w * tint(1.0, p.xy) * max(dot(n, L), 0.0) * shaded(p) / PI; // the pins
    // deep between the mirrors it is dark
    c *= exp(-max(texelFetch(stateT, cell, 0).z - 0.012 - p.z, 0.0) * 13.0);
  } else {
    float t; vec3 p; int face;
    c = space(ro, d, 0.0, spread, t, p, face);
    z = t / rl;
    if (face == 0) {
      // the floor is black glass
      vec4 w = texture(noiseT, p.xz * 0.21), w2 = texture(noiseT, p.xz * 0.035);
      float a = ign(gl_FragCoord.xy) * 6.2832, rr = u.floor.w * (0.35 + 1.2 * w2.g) * sqrt(ign(gl_FragCoord.yx + 31.0));
      vec3 n = normalize(vec3((w.r - 0.5) * 0.010 + cos(a) * rr, 1.0, (w.g - 0.5) * 0.010 + sin(a) * rr));
      vec3 r = reflect(d, n), m = vec3(-1.0);
      r.y = abs(r.y);
      if (r.z < 0.0) { vec3 k = p - r * (p.z / r.z); m = wallInFloor(k, r); }
      if (m.x < 0.0) m = seen(p, r, 0.03, 0.004);
      c += m * (0.09 + 0.91 * p5(1.0 - max(-d.y, 0.0))) * (0.55 + 0.6 * w2.r);
    }
  }
  // the haze is coarse: take it from the texels that lie as far away as this point
  vec2 o = vec2(ign(gl_FragCoord.xy + 17.0), ign(gl_FragCoord.yx + 43.0)) - 0.5;
  ivec2 hs = textureSize(hazeT, 0);
  vec2 hp = vUv * vec2(hs) - 0.5 + o * 0.9, hf = fract(hp);
  ivec2 h0 = ivec2(floor(hp));
  vec4 air = vec4(0.0);
  for (int i = 0; i < 4; i++) {
    ivec2 k = ivec2(i & 1, i >> 1);
    vec4 h = texelFetch(hazeT, clamp(h0 + k, ivec2(0), hs - 1), 0);
    float w = (k.x == 1 ? hf.x : 1.0 - hf.x) * (k.y == 1 ? hf.y : 1.0 - hf.y) + 0.001;
    air += vec4(h.rgb * clamp(z / h.a, 0.0, 2.0), 1.0) * w / (0.02 + abs(h.a - z) / z);
  }
  c += air.rgb / air.a;
  fragColor = vec4(min(c, vec3(90.0)), z);
}
`,N=Math.PI*2,P=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),F=(e,t,n)=>e+(t-e)*n,I=(e=0,t=1)=>e+Math.random()*(t-e),ot=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],st=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],ct=e=>Math.hypot(e[0],e[1],e[2]),lt=e=>{let t=ct(e)||1;return[e[0]/t,e[1]/t,e[2]/t]},ut=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function dt(){let e=new l,t=t=>{let n=e.idx.length;return t(),[n,e.idx.length-n]},n=ee*.86,r=()=>e.sweep([0,1,2,3,4,5].map(e=>{let t=e/5*N;return{p:[0,0,0],out:[Math.cos(t),Math.sin(t),0],up:[0,0,1]}}),[[.0065,-.3],[.0065,-.012]],D.steel,1),i=(t,n)=>{e.sweep(Array.from({length:t+1},(e,n)=>{let r=n/t*N;return{p:[0,0,0],out:[Math.cos(r),Math.sin(r),0],up:[0,0,1]}}),n,D.mirror)},a=n/2;return{mesh:e,near:[t(()=>{e.box([0,0,0],[n,n,.01],.0022,D.mirror),r()}),t(()=>{i(16,[[a,-.005],[a,.0026],[.05135,.005],[0,.005]]),r()})],far:[t(()=>e.box([0,0,0],[n,n,.01],0,D.mirror)),t(()=>i(12,[[a,-.005],[a,.005],[0,.005]]))]}}var en=[{name:`neon`,a:[1,.06,.42],b:[.04,.42,1],power:17,floor:.2,polish:.03,round:1,dichroic:0,brushed:0,rough:.012,haze:1,exposure:1},{name:`gold`,a:[1,.56,.16],b:[1,.2,.035],power:17,floor:.2,polish:.04,round:0,dichroic:0,brushed:1,rough:.03,haze:1,exposure:1},{name:`prism`,a:[.5,.15,1],b:[.08,.8,.65],power:15,floor:.2,polish:.03,round:1,dichroic:.95,brushed:0,rough:.01,haze:1,exposure:1},{name:`ice`,a:[.02,.2,1],b:[.1,.62,1],power:17,floor:.2,polish:.025,round:1,dichroic:0,brushed:0,rough:.012,haze:1,exposure:1},{name:`acid`,a:[.12,1,.36],b:[.02,.36,.9],power:14,floor:.2,polish:.03,round:1,dichroic:0,brushed:.4,rough:.015,haze:1,exposure:1},{name:`ember`,a:[1,.05,.03],b:[.5,.06,1],power:19,floor:.2,polish:.03,round:1,dichroic:0,brushed:0,rough:.015,haze:1,exposure:1}],tn=[{name:`stage`,calm:!0,weight:3,exposure:1,focus:[0,2,4],aperture:0,width:7.6,view:(e,t)=>({pos:[t*(4-2.4*e),6-.6*e,17.6-1.2*e],look:[0,1.7,4.6],foc:2.1})},{name:`plan`,calm:!0,weight:2.4,exposure:1,focus:[0,0,8],aperture:0,width:5,view:(e,t)=>({pos:[t*(2.2-1.6*e),9-.3*e,16-.8*e],look:[0,.4,6.6],foc:1.6})},{name:`wall`,on:`lens`,haze:.5,calm:!0,weight:2,exposure:.8,focus:[0,3.25,0],aperture:0,width:5,view:(e,t)=>({pos:[t*(2.6-1.4*e),1.9+.5*e,8.8-e],look:[t*.2,3.2,0],foc:2.1})},{name:`macro`,on:`lens`,close:!0,haze:.35,calm:!0,weight:1.6,exposure:1,focus:[0,3,.08],aperture:.03,width:.75,view:(e,t)=>({pos:[t*(2.75-.8*e),2.55+.15*e,1.55-.1*e],look:[t*1.45,3.05,0],foc:2.1})},{name:`skim`,on:`lens`,haze:.7,calm:!1,weight:1.6,exposure:1,focus:[0,3.6,.1],aperture:.014,width:2,view:(e,t)=>({pos:[t*(5-.7*e),2.1+.5*e,1.9+.2*e],look:[-t*.6,3.2,0],foc:1.7})},{name:`under`,haze:.7,calm:!1,weight:1.8,exposure:.7,focus:[0,3,2],aperture:0,width:3.4,view:(e,t)=>({pos:[t*(5.6-.8*e),.9+.5*e,8.2-.6*e],look:[-t*1.2,3,0],foc:1.45})},{name:`low`,calm:!0,weight:2,exposure:1,focus:[0,1.4,4],aperture:0,width:5,view:(e,t)=>({pos:[t*(2.6-1.6*e),1.9+.4*e,14.8-e],look:[0,2,2.4],foc:1.85})},{name:`side`,calm:!1,weight:1.8,exposure:1,focus:[0,2,5],aperture:0,width:4,view:(e,t)=>({pos:[t*8.6,3.6+.7*e,12.6-1.6*e],look:[-t*.8,1.6,3.8],foc:1.6})},{name:`reverse`,on:`back`,calm:!1,weight:1.4,exposure:1.1,focus:[0,3,14],aperture:0,width:6,view:(e,t)=>({pos:[t*(4.2-1.4*e),1.5+.3*e,5.8+.8*e],look:[0,3.8,20],foc:1.5})}],L=8,nn=128,rn=S/4,R=rn/2,an=(e,t)=>e.spec[Math.min(31,Math.floor((Math.floor(t/4)+.5)/rn*32))],on=(e,t)=>e.spec[Math.min(31,Math.floor(Math.abs(Math.floor(t/4)+.5-R)/R*32))],z=e=>(Math.floor(e/4)+.5)/R-1+(e%4-1.5)*.0125,B=new Float32Array(w),V=new Float32Array(w);for(let e=0;e<w;e++){let t=(e%S+.5)/S*2-1,n=(Math.floor(e/S)+.5)/C*2-1;B[e]=Math.atan2(n,t),V[e]=Math.hypot(t,n)/Math.SQRT2}var H=(e,t)=>{let n=P(t)*(e.length-1),r=Math.floor(n);return F(e[r],e[Math.min(e.length-1,r+1)],n-r)},U=[{name:`sea`,calm:!0,onlyCalm:!0,aim:(e,t,n,r,i,a)=>{let o=i.drift,s=Math.sin(e*4.1+o*.9+1.7*Math.sin(t*2.3+o*.6)),c=Math.sin(t*5.3-o*.7+1.9*Math.sin(e*2.9-o*.5)),l=Math.sin((e+t)*6.1+o*1.3),u=.75+.5*i.level;a[0]=e*6.6+u*(s+.5*l),a[1]=0,a[2]=L+t*4.6+u*(c-.5*l),a[3]=.05*(s*c+1)}},{name:`ring`,calm:!0,aim:(e,t,n,r,i,a)=>{let o=B[r*S+n],s=V[r*S+n],c=H(i.spec,Math.abs(o)/Math.PI),l=2.3+1.25*i.pulse+(s-.5)*.5+c*c*1.2*s,u=o+.25*Math.sin(i.turn*.7);a[0]=Math.cos(u)*l*1.25,a[1]=0,a[2]=L+Math.sin(u)*l,a[3]=.04+.16*c*s}},{name:`star`,calm:!1,aim:(e,t,n,r,i,a)=>{let o=B[r*S+n],s=V[r*S+n],c=Math.abs(((o*5/N+1.25)%1+1)%1-.5)*2,l=(1.5+(2.4+1.5*i.pulse)*c**1.4)*(.9+.2*s),u=o+i.turn*.5;a[0]=Math.cos(u)*l*1.15,a[1]=0,a[2]=L+Math.sin(u)*l,a[3]=.03+.16*c*s}},{name:`spectrum`,calm:!1,aim:(e,t,n,r,i,a)=>{let o=an(i,n);a[0]=z(n)*7.4,a[1]=0,a[2]=13.2-(r+.5)/C*(.35+8.8*o),a[3]=.02+.22*o}},{name:`wave`,calm:!0,aim:(e,t,n,r,i,a)=>{let o=H(i.wave,e*.5+.5),s=t-o*.8;a[0]=e*7.2,a[1]=0,a[2]=L-o*3.6+t*.2,a[3]=.02+.22*Math.exp(-s*s*28)}},{name:`spiral`,calm:!1,aim:(e,t,n,r,i,a)=>{let o=B[r*S+n],s=V[r*S+n],c=Math.round(o/N*3)/3*N,l=o-c,u=.5+s*(3.7+1.5*i.pulse),d=c+l*.16+s*3.4-i.turn;a[0]=Math.cos(d)*u*1.2,a[1]=0,a[2]=L+Math.sin(d)*u,a[3]=.02+.12*(1-s)}},{name:`scope`,calm:!1,aim:(e,t,n,r,i,a)=>{let o=(r*S+n)%i.left.length,s=i.left[o],c=i.right[o];a[0]=P((s-c)*9,-8,8),a[1]=0,a[2]=L-P((s+c)*4.2,-5,5),a[3]=.05}},{name:`lights`,calm:!0,aim:(e,t,n,r,i,a)=>{let o=Math.min(4,Math.floor(n/S*5)),s=Math.min(2,Math.floor(r/C*3)),c=i.spec[Math.min(31,(s*5+o)*2+1)],l=(e*.5+.5)*5-o-.5,u=(t*.5+.5)*3-s-.5,d=.3+1.1*(1-c);a[0]=(o-2)*3+l*2*Math.sqrt(1-2*u*u)*d,a[1]=0,a[2]=4.7+s*3.5+u*2*Math.sqrt(1-2*l*l)*d,a[3]=.02+.16*c}},{name:`organ`,calm:!1,on:`back`,aim:(e,t,n,r,i,a)=>{let o=on(i,n);a[0]=z(n)*8,a[1]=.6+(r+.5)/C*(.3+7*o),a[2]=x[2],a[3]=.02+.2*o}},{name:`halo`,calm:!0,on:`back`,aim:(e,t,n,r,i,a)=>{let o=B[r*S+n],s=V[r*S+n],c=H(i.spec,Math.abs(Math.abs(o)/Math.PI-.5)*2),l=2.6+.7*i.pulse+(s-.5)*.3+c*c*1.8*s;a[0]=Math.cos(o)*l*1.3,a[1]=4.6+Math.sin(o)*l,a[2]=x[2],a[3]=.04+.16*c*s}},{name:`bars`,calm:!1,on:`lens`,aim:(e,t,n,r,i,a)=>{W(P((on(i,n)*1.75-1-t)*9+.5),i,a)}},{name:`ripple`,calm:!0,on:`lens`,aim:(e,t,n,r,i,a)=>{let o=V[r*S+n],s=P(1.4-Math.abs(o-.3-.07*Math.sin(i.drift*.9+3*B[r*S+n]))*34),c=(e*.85+t*.35-1.15*Math.sin(i.drift*.45))*9;s=Math.max(s,Math.min(1,1.5*Math.exp(-c*c)));for(let e of i.rings){let t=(o-e.at)/(.02+.09*e.e);s=Math.max(s,Math.min(1,1.8*Math.exp(-t*t)))}W(s,i,a)}},{name:`trace`,calm:!0,on:`lens`,aim:(e,t,n,r,i,a)=>{let o=(t-H(i.wave,e*.5+.5)*.9)*6.5;W(Math.min(1,1.5*Math.exp(-o*o)),i,a)}},{name:`bloom`,calm:!1,on:`lens`,aim:(e,t,n,r,i,a)=>{let o=r*S+n;W(P((.12+.66*H(i.spec,Math.abs(B[o])/Math.PI)*(1+.5*i.pulse)-V[o])*14+.5)*P(V[o]*12-.8),i,a)}}];function W(e,t,n){let r=1-e;n[0]=t.eye[0],n[1]=t.eye[1]+5.5*r,n[2]=t.eye[2]+.5*r,n[3]=.02+.2*e,t.glare+=e}var G=async({container:l})=>{let g=await f(l,`pinmirrors`,{patch:{vs:le,fs:ue},geom:{vs:de,fs:et},haze:{fs:nt,textures:[`depthT`,`noiseT`]},beam:{vs:rt,fs:it},light:{fs:at,textures:[`g0T`,`g1T`,`depthT`,`hazeT`]},...s(A)},ce);if(!g.ok)return g.notice;let{gl:_,canvas:v,prog:x,ubo:ee,passes:E}=g,D=ee.data,oe=(e,t,n)=>{E.use(e),_.uniform1i(e.loc(t),n)};for(let e of[x.patch,x.geom,x.beam,x.light])oe(e,`stateT`,8);oe(x.light,`mapT`,9),oe(x.light,`noiseT`,10),oe(x.beam,`depthT`,11);let O=(e,t)=>{_.activeTexture(_.TEXTURE0+e),_.bindTexture(_.TEXTURE_2D,t),_.activeTexture(_.TEXTURE0)},k=_.createTexture();_.bindTexture(_.TEXTURE_2D,k),_.texImage2D(_.TEXTURE_2D,0,_.RGBA8,256,256,0,_.RGBA,_.UNSIGNED_BYTE,o(256)),_.generateMipmap(_.TEXTURE_2D),p(_,`trilinear`),_.texParameteri(_.TEXTURE_2D,_.TEXTURE_WRAP_S,_.REPEAT),_.texParameteri(_.TEXTURE_2D,_.TEXTURE_WRAP_T,_.REPEAT),O(10,k);let j=_.createTexture();_.bindTexture(_.TEXTURE_2D,j),_.texStorage2D(_.TEXTURE_2D,1,_.RGBA16F,S,C),p(_,`nearest`),O(8,j);let M={tex:_.createTexture(),fbo:_.createFramebuffer(),w:ie,h:ae};_.bindTexture(_.TEXTURE_2D,M.tex),_.texStorage2D(_.TEXTURE_2D,8,_.getExtension(`EXT_color_buffer_float`)?_.R11F_G11F_B10F:_.RGBA16F,ie,ae),p(_,`trilinear`),_.bindFramebuffer(_.FRAMEBUFFER,M.fbo),_.framebufferTexture2D(_.FRAMEBUFFER,_.COLOR_ATTACHMENT0,_.TEXTURE_2D,M.tex,0),O(9,M.tex);let{mesh:tt,near:L,far:rn}=dt(),R=[_.createBuffer(),_.createBuffer(),_.createBuffer()],an=E.vertexArray(()=>{_.bindBuffer(_.ARRAY_BUFFER,R[0]),_.bufferData(_.ARRAY_BUFFER,new Float32Array(tt.pos),_.STATIC_DRAW),_.enableVertexAttribArray(0),_.vertexAttribPointer(0,4,_.FLOAT,!1,0,0),_.bindBuffer(_.ARRAY_BUFFER,R[1]),_.bufferData(_.ARRAY_BUFFER,Int16Array.from(tt.nrm,e=>Math.round(P(e,-1,1)*32767)),_.STATIC_DRAW),_.enableVertexAttribArray(1),_.vertexAttribPointer(1,4,_.SHORT,!0,0,0),_.bindBuffer(_.ELEMENT_ARRAY_BUFFER,R[2]),_.bufferData(_.ELEMENT_ARRAY_BUFFER,new Uint16Array(tt.idx),_.STATIC_DRAW)}),on=E.vertexArray(()=>{}),z=2,B=2,H=1,W=1,G=1,sn=[],K=null,cn=null,ln,un,dn,er=0,tr=0,nr=!1,rr=new c(b.length);function ir(e,t){let n=_.createFramebuffer(),r=(r,i)=>{let a=_.createTexture();return _.bindTexture(_.TEXTURE_2D,a),_.texStorage2D(_.TEXTURE_2D,1,r,e,t),p(_,`nearest`),_.bindFramebuffer(_.FRAMEBUFFER,n),_.framebufferTexture2D(_.FRAMEBUFFER,i,_.TEXTURE_2D,a,0),a},i={fbo:n,g0:r(_.RGBA8,_.COLOR_ATTACHMENT0),g1:r(_.RGBA16F,_.COLOR_ATTACHMENT1),depth:r(_.DEPTH_COMPONENT24,_.DEPTH_ATTACHMENT),w:e,h:t};return _.drawBuffers([_.COLOR_ATTACHMENT0,_.COLOR_ATTACHMENT1]),i}function ar(){for(let e of sn)h(_,e);if(sn=[],K){_.deleteFramebuffer(K.fbo);for(let e of[K.g0,K.g1,K.depth])_.deleteTexture(e);K=null}}function or(){ar();let[,e,t]=b[rr.index];W=Math.max(2,Math.ceil(z*e)),G=Math.max(2,Math.ceil(B*e));let n=(e,t,n=`linear`)=>{let r=m(_,Math.ceil(e),Math.ceil(t),`rgba16f`,n);return sn.push(r),r};ln=[n(z*t,B*t),n(z*t,B*t)],K=ir(W,G),un=n(W*.4,G*.4),dn=n(W,G,`nearest`),nr=!1}let sr=[1,1,1];function cr(e,t,n){sr=[e,t,n];let r=Math.max(1,e),i=Math.max(1,t),o=Math.min(n,Math.sqrt(y/(r*i)))*b[rr.index][0];z=Math.max(2,Math.round(r*o)),B=Math.max(2,Math.round(i*o)),H=z/B,v.width=z,v.height=B,cn?.dispose(),cn=a(_,E,x,z,B),or()}let lr=new Float32Array(w),ur=new Float32Array(w),dr=new Float32Array(w),ei=new Float32Array(w),ti=new Float32Array(w),ni=new Float32Array(w),ri=new Float32Array(w),ii=new Float32Array(w),ai=new Float32Array(w),q=new Float32Array(w),oi=new Float32Array(w),J=new Float32Array(w*4);for(let e=0;e<w;e++)J[e*4+3]=Math.random();let si=[0,.8,.6],ci=[],li=0,ui=0,Y=new Float64Array(4);function di(e,t,n,r,i,a){let[o,s,c]=si,l=0,u=r>0?1-(1-r)**2:0,d=r>0?P((1-r)*2.5):0;t.glare=0;for(let r=i;r<C;r+=a){let i=(r+.5)/C*2-1,a=re+i*ne;for(let f=0,p=r*S;f<S;f++,p++){let m=(f+.5)/S*2-1,h=m*te;if(e.aim(m,i,f,r,t,Y),d>0){let e=J[p*4+3],t=e*N,n=.3+13*u*(.82+.18*(e*53%1));Y[0]=F(Y[0],T[0]+Math.cos(t)*n,d),Y[1]=F(Y[1],0,d),Y[2]=F(Y[2],Math.max(.6,T[2]+Math.sin(t)*n),d),Y[3]=F(Y[3],.28*(1-u),d)}let g=n>0?P(n*2.2-V[p]*1.13):0;if(g>0){let e=g*g*(3-2*g),t=J[p*4+3];Y[0]=F(Y[0],T[0]+(t-.5)*.24,e),Y[1]=F(Y[1],T[1],e),Y[2]=F(Y[2],T[2]+(t*37%1-.5)*.24,e),Y[3]=F(Y[3],.1*(m*m+i*i),e)}let _=Y[0]-h,v=Y[1]-a,y=Y[2],b=1/Math.sqrt(_*_+v*v+y*y);if(_=_*b+o,v=v*b+s,y=y*b+c,ri[p]=_/y,ii[p]=v/y,ai[p]=.05+Y[3],n>.01){let e=lr[p],t=ur[p],n=2*(e*o+t*s+c)/(e*e+t*t+1),r=n*e-o,i=n*t-s,u=n-c,d=T[0]-h,f=T[1]-a,m=T[2],g=d*r+f*i+m*u;d*d+f*f+m*m-g*g<.16&&l++}}}li=l*a/w,ui=t.glare*a/w}function ea(e,t){let n=1521*e,r=Math.exp(-e*1.7),i=26*e;for(let e=0,t=0;e<C;e++)for(let a=0;a<S;a++,t++){let o=q[t],s=a?q[t-1]:o,c=a<111?q[t+1]:o,l=e?q[t-S]:o,u=e<45?q[t+S]:o;oi[t]=(oi[t]+(s+c+l+u-4*o)*n-o*i)*r}for(let n of ci){let r=n.age*130,i=(n.age+e)*130;n.age+=e;for(let e=Math.ceil(r);e<i&&e<C;e++){let r=n.up?e:45-e,i=(Math.floor(r/3)%2?1:-1)*4.2*n.power*t;for(let e=0;e<S;e++)ti[r*S+e]+=i,ni[r*S+e]+=Math.abs(i)*.12}}let a=2.4*t,o=270*e,s=Math.exp(-e*13),c=190*e,l=Math.exp(-e*9);for(let t=0,n=0;t<C;t++)for(let r=0;r<S;r++,n++){q[n]+=oi[n]*e;let i=(r<111?q[n+1]:q[n])-(r?q[n-1]:q[n]),u=(t<45?q[n+S]:q[n])-(t?q[n-S]:q[n]);ei[n]=(ei[n]+(ri[n]-i*a-lr[n])*o)*s,ti[n]=(ti[n]+(ii[n]-u*a-ur[n])*o)*s,ni[n]=(ni[n]+(ai[n]+q[n]-dr[n])*c)*l,lr[n]=P(lr[n]+ei[n]*e,-1.3,1.3),ur[n]=P(ur[n]+ti[n]*e,-1.3,1.3),dr[n]=P(dr[n]+ni[n]*e,.03,.42)}}let ta=()=>$().on===`lens`?1:$().on===`back`?.28:.4;function na(e,t,n,r){let i=(e*.5+.5)*S,a=(t*.5+.5)*C;for(let e=0,t=0;e<C;e++)for(let o=0;o<S;o++,t++){let s=((o-i)**2+(e-a)**2)/(n*n);if(s>9)continue;let c=r*Math.exp(-s);oi[t]+=2.6*c,ei[t]+=(o-i)/n*3.4*c*ta(),ti[t]+=(e-a)/n*3.4*c*ta()}}function ra(e,t){for(let n=0,r=0;n<C;n++)for(let n=0;n<S;n++,r++){let i=e<0?n:111-n;if(i>9)continue;let a=t*Math.exp(-i*i/10);oi[r]+=2.2*a,ei[r]-=e*2.6*a*ta()}}function ia(e,t){for(let n=0;n<e;n++){let e=Math.floor(Math.random()*w);ei[e]+=I(-9,9)*t*ta(),ti[e]+=I(-9,9)*t*ta()}}let aa=new URLSearchParams(window.location.search),oa=(e,t)=>e.findIndex(e=>e.name===aa.get(t)),sa=d(tn,aa.get(`shot`),()=>tn[da].name,e=>{ao=no=0,co=-1,lo=uo=0,e>=0&&e!==da&&lc(e,rs>.5)}),ca=oa(U,`figure`),la=oa(en,`look`),ua=aa.get(`focus`)===`1`,da=Math.max(0,sa.index),eo=ca>=0?ca:U.findIndex(e=>e.on===tn[da].on&&e.name!==`sea`),to=la>=0?la:Math.floor(I(0,en.length)),no=0,ro=0,io=1,ao=0,oo=0,so=0,co=-1,lo=0,uo=0,es=0,ts=0,X=0,ns=0,rs=1,is=-1,as=0,os=0,ss=0,cs=!0,ls=99,us=[0,0],ds=1,Z=0,ec=0,tc=0,nc=0,rc=1,Q={turn:I(0,N),drift:I(0,100),eye:[0,3,9],rings:[],glare:0,pulse:0,level:0,spec:new Float32Array(32),wave:new Float32Array(nn),left:new Float32Array(1728),right:new Float32Array(1728)},ic=new Float32Array(32).fill(.1),ac=new Float32Array(32).fill(.5),$=()=>tn[da];function oc(e,t,n){let r=e.map((e,t)=>({x:e,i:t})).filter(({x:e,i:r})=>r!==t&&n(e)),i=Math.random()*r.reduce((e,t)=>e+(t.x.weight??1),0);for(let e of r)if((i-=e.x.weight??1)<=0)return e.i;return r[0]?.i??t}function sc(e){let t=Math.random()<.75;return oc(tn,da,n=>(!e||n.calm)&&(!t||n.on===`lens`!=($().on===`lens`)))}function cc(e){ca>=0||(eo=oc(U,eo,t=>t.on===$().on&&(e?t.calm:!t.onlyCalm)),oo=0)}function lc(e,t){let n=$().on;da=e,no=0,ao=0,ro=0,io=Math.random()<.5?-1:1,nr=!1,($().on!==n||oo>4)&&cc(t)}function uc(){so=0,la>=0||(to=(to+1+Math.floor(I(0,en.length-1)))%en.length,nr=!1)}function dc(e){ls=0,ns=1,ec=P((e.beat.confidence>=.3&&e.beat.period>0?e.beat.period:.5)*(e.beat.divisor===2?2:4),1.5,2.6),na(0,0,14,1.6),sa.held||lc(u(tn,[`stage`,`plan`],da),!1)}function el(e,n,r){let i=e.spectrum({fftSize:2048,smoothing:.7}),a=1-Math.exp(-r/.14),o=1-Math.exp(-r/1.5),s=1-Math.exp(-r/2.5);for(let r=0;r<32;r++){let c=Math.floor(2*260**(r/32)),l=Math.max(c+1,Math.floor(2*260**((r+1)/32))),u=e.silent?0:t(i,c,l)/255;ic[r]=u<ic[r]?u:ic[r]+(u-ic[r])*o,ac[r]=u>ac[r]?u:ac[r]+(u-ac[r])*s;let d=P((u-ic[r])/Math.max(.14,ac[r]-ic[r])*Math.min(1,u*2.5)*n);Q.spec[r]=d>Q.spec[r]?d:Q.spec[r]+(d-Q.spec[r])*a}let c=e.waveformFloat({fftSize:2048}),l=1;for(;l<700&&!(c[l-1]<0&&c[l]>=0);)l++;let u=1-Math.exp(-r/.055);for(let t=0;t<nn;t++){let r=0;for(let e=0;e<20;e++)r+=c[l+t*10+e]??0;let i=e.silent?.12*Math.sin(t*.09+Q.drift):P(r/20*n*1.7,-1,1);Q.wave[t]+=(i-Q.wave[t])*u}let d=e.stereo();for(let t=0;t<Q.left.length;t++){let r=t*.00364*2,i=e.silent?.35*Math.sin(r+Q.drift*.2):d.left[t]*n,a=e.silent?.35*Math.sin(r*2):d.right[t]*n;Q.left[t]+=(i-Q.left[t])*.6,Q.right[t]+=(a-Q.right[t])*.6}let f=0,p=0;for(let e=0;e<d.left.length;e+=4)f+=d.left[e]*d.left[e],p+=d.right[e]*d.right[e];let m=d.left.length/4;f=Math.sqrt(f/m),p=Math.sqrt(p/m);let h=(f+p)/2,g=1-Math.exp(-r/.08);us=[f,p].map((t,r)=>us[r]+((e.silent?0:P((h+(t-h)*2.5)*3*n,0,1.2))-us[r])*g)}function tl(t,r,i,a){let o=e=>Math.exp(-i/e),s=t.silent||t.beat.confidence<.3||es<.13;rs+=(+!!s-rs)*(1-o(.8));let c=t.silent?0:t.level.rms;es+=(Math.min(1,c*r*2.2)-es)*(1-o(.5)),ts+=(Math.min(1,c*r*2.2)-ts)*(1-o(.09)),is<0?c>0&&(is=as=c):(is+=(c-is)*(1-o(.3)),as+=(c-as)*(1-o(6)),os+=i);let l=as>.01?P((is/as-1.1)*3)*P((os-3)/3):0;ss+=(l-ss)*(1-o(l>ss?.15:.8)),ls+=i,ss>.6&&cs&&!s&&es>.28&&ls>12&&(cs=!1,dc(t)),ss<.25&&(cs=!0);let u=ec>0||ua;if(n(t)){let n=e(t),i=Math.min(1,n*r),o=t.beat.barBeat===0,s=t.beat.divisor===2?t.beat.barBeat===2:t.beat.barBeat%2==1;if(X=Math.max(X,i),Q.rings.length<6&&Q.rings.push({at:0,e:P(.35+i)}),n>=.5){if(ao++,ns=Math.max(ns,.35*i),u)na(0,0,12,.5*i);else{if(s){let e=Math.max(.15,(us[0]+us[1])/2);ra(-1,i*P(us[0]/e,.2,1.6)),ra(1,i*P(us[1]/e,.2,1.6))}else na((ds=-ds)*(o?0:I(.25,.65)),o?0:I(-.5,.5),o?8:5,i*(o?1.15:1));let e=(uo>0?2.6:es>.45?6.5:9)/P(a,.4,2);!sa.held&&ao>=3&&no>(o?e:e+2)?(so>32&&uc(),lc(sc(!1),!1)):(oo>(o?5:7)||U[eo].onlyCalm&&X>.5)&&cc(!1)}uo>0&&uo--}else i>.06&&na(I(-.6,.6),I(-.6,.6),7,.5*i)}let d=t.onsets.snare,f=t.onsets.hat;if(d.hit&&!u){let e=P(d.strength/1.5)*Math.min(1,r)*(s?.35:1);e>.3&&ci.length<3&&ci.push({age:0,up:Math.random()<.5,power:e*($().on?1:.55)})}for(let e=ci.length-1;e>=0;e--)ci[e].age>.5&&ci.splice(e,1);f.hit&&ia(Math.round(48*P(f.strength/1.5)*Math.min(1.5,r)),u?.4:1),X*=o(.18),ns*=o(.16),ec>0&&(ec-=i)<=0&&(uo=16,nc=.001,ns=1,na(0,0,10,1.8),ia(500,.8),uc(),cc(!1)),Z+=(+!!u-Z)*(1-o(u?.22:.06)),!u&&Z<.005&&(Z=0),nc>0&&(nc+=i/1.1)>=1&&(nc=0),Z===0&&(li=0),tc+=(li*li-tc)*(1-o(Z>.5?.25:.12)),Q.pulse=X,Q.level=ts;for(let e of Q.rings)e.at+=i*.95,e.e*=o(1.1);Q.rings.length&&Q.rings[0].at>1.3&&Q.rings.shift(),Q.turn+=i*a*(.1+.4*ts)*(1-.6*rs),Q.drift+=i*a*(.3+.45*ts),oo+=i,so+=i,s&&!u&&(uo=0,oo>14/Math.max(.3,a)&&cc(!0),!sa.held&&co<0&&no>18/Math.max(.3,a)&&(co=sc(!0))),co>=0?(lo+=i/.7)>=1&&(lc(co,s),co=-1):lo=Math.max(0,lo-i/.9)}function nl(e,t,n,a){let o=$(),s=en[to],c=o.view(Math.min(1.6,ro),io);Q.eye=c.pos;let l=[c.pos[0]+.02*Math.sin(e*.43)+ns*.014*Math.sin(e*47),c.pos[1]+.015*Math.sin(e*.57)+ns*.014*Math.cos(e*41),c.pos[2]],u=lt(ot(c.look,l)),d=lt(ut(u,[0,1,0])),f=ut(d,u),p=H*ct(ot(c.look,l))/o.width,m=Math.min(c.foc,Math.max(p,c.foc*.34))*P(n,.5,3)*(1+.01*X),h=tc,g=r(s.a,a),_=r(s.b,a),v=(o.on===`lens`?1.5/(1+10*ui):1)/(1+.6*h);rc+=(v-rc)*(1-Math.exp(-t/(v<rc?.1:.5)));let y=(e,t)=>D.set(t,se[e]);for(let e=0;e<4;e++)D.copyWithin(se.old+e*4,se.cam+e*4,se.cam+e*4+4);tr=(tr+1)%4096,y(`res`,[z,B,H,tr]),y(`rres`,[W,G,1/W,1/G]);let b=tr%12+1;y(`jit`,[(i(b,2)-.5)*2/W,(i(b,3)-.5)*2/G,+!!nr,e%1e3]),y(`cam`,[...l,m]),y(`camR`,[...d,o.on===`lens`?.16:1]),y(`camU`,[...f,0]),y(`camF`,[...u,0]),y(`sun`,[...si,s.power*(o.on===`lens`?1:.86+.42*X)]),y(`colA`,[...g,s.exposure*o.exposure*rc*1.15]),y(`colB`,[..._,.12+.03*X]),y(`lens`,[st(ot(o.focus,l),u),o.aperture,.16+.1*X,.035]),y(`fx`,[s.haze*(o.haze??1)*(1+2*Z),Q.drift*.025+.35,1-P(lo),X]);let x=Q.turn*.35;y(`sweep`,[Math.cos(x),Math.sin(x),Q.drift*.3,1.5]),y(`floor`,[s.floor,0,0,s.polish]),y(`tile`,[s.round,s.dichroic,s.brushed,s.rough]),y(`hot`,[...g.map((e,t)=>(.5+.5*Math.max(e,_[t]))*26*h),h])}function rl(e){let t=($().close?L:rn)[en[to].round];_.bindFramebuffer(_.FRAMEBUFFER,e.fbo),_.viewport(0,0,e.w,e.h),_.clearColor(0,0,0,0),_.clear(_.COLOR_BUFFER_BIT|_.DEPTH_BUFFER_BIT),_.enable(_.DEPTH_TEST),_.enable(_.CULL_FACE),_.frontFace(_.CW),E.use(x.geom),_.bindVertexArray(an),$().on!==`back`&&_.drawElementsInstanced(_.TRIANGLES,t[1],_.UNSIGNED_SHORT,t[0]*2,w),_.disable(_.CULL_FACE),_.disable(_.DEPTH_TEST)}return di(U[eo],Q,0,0,0,1),lr.set(ri),ur.set(ii),dr.set(ai),g.instance({camera:sa,resize:cr,frame({audio:e,settings:t,dt:n,time:r}){if(r>1.2&&rr.update(n)&&cr(...sr),!cn||!K)return;let i=t.sensitivity,a=t.speed;el(e,i,n),tl(e,i,n,a),no+=n,ro+=n*a*(.03+.035*es),si=lt([.16*Math.sin(Q.drift*.05),.8,.6]),di(U[eo],Q,Z,nc,tr&1,2);let o=Math.max(1,Math.ceil(n/.0175));for(let e=0;e<o;e++)ea(n/o,ta());for(let e=0;e<w;e++)J[e*4]=lr[e],J[e*4+1]=ur[e],J[e*4+2]=dr[e];_.activeTexture(_.TEXTURE0+8),_.bindTexture(_.TEXTURE_2D,j),_.texSubImage2D(_.TEXTURE_2D,0,0,0,S,C,_.RGBA,_.FLOAT,J),_.activeTexture(_.TEXTURE0),nl(r,n,t.scale,t.hueShift),ee.upload(),E.drawInstanced(M,x.patch,on,6,w,{clear:!0,additive:!0}),_.activeTexture(_.TEXTURE0+9),_.generateMipmap(_.TEXTURE_2D),_.activeTexture(_.TEXTURE0),rl(K),E.draw(un,x.haze,[K.depth,k]),O(11,K.depth),E.use(x.beam),_.uniform2f(x.beam.loc(`uSize`),un.w,un.h),E.drawInstanced(un,x.beam,on,6,w/4,{additive:!0}),E.draw(dn,x.light,[K.g0,K.g1,K.depth,un.tex]),er=1-er;let s=ln[er];E.draw(s,x.taa,[dn.tex,ln[1-er].tex]),nr=!0,cn.render(s,!!$().aperture)},dispose(){cn?.dispose(),ar(),h(_,M);for(let e of R)_.deleteBuffer(e);_.deleteTexture(k),_.deleteTexture(j)}})};v(`figure`,`Figure`,U.map(e=>e.name)),v(`look`,`Look`,en.map(e=>e.name)),_(`focus`,`Burning focus`,{help:`Keep the mirrors aimed at one bright point.`});export{G as default};