import{i as e,n as t,r as n}from"./audio-CgCPTcQb.js";import{t as r}from"./mesh-C9wcCjMX.js";import{t as i}from"./shots-BIzrmdCf.js";import{a,i as o,n as s,r as c,t as l}from"./webgl2-Ddm7xMPO.js";var u=2073600,d=[[1,.67,.8],[1,.57,.7],[1,.48,.62],[.85,.5,.67],[.75,.5,.67]],f=[10.5,11,20],p=112,m=46,h=5152,g=.125,_=p*g/2,v=m*g/2,y=3.25,b=[0,0,8],x=.08,S=30,C=864,ee=704,w=[[0,0,576,576],[576,0,288,288],[576,288,288,144],[576,432,288,144],[0,576,288,128]],T={mirror:0,steel:1},te={res:1,rres:1,jit:1,cam:1,camR:1,camU:1,camF:1,old:1,oldR:1,oldU:1,oldF:1,sun:1,colA:1,colB:1,lens:1,fx:1,sweep:1,floor:1,tile:1,hot:1},ne={},re=0,E=`layout(std140) uniform U {
`;for(let[e,t]of Object.entries(te))ne[e]=re,re+=t*4,E+=`  vec4 ${e};\n`;E+=`} u;
`;var D=e=>e.toFixed(4),O=E+`
#define NEAR ${D(x)}
#define FAR ${D(S)}
const float PI = 3.14159265;
const vec3 ROOM = vec3(${f.map(D).join(`, `)});
const vec2 HALF = vec2(${D(_)}, ${D(v)});
const float MID = ${D(y)};
const float PITCH = ${D(g)};
const ivec2 GRID = ivec2(${p}, ${m});
const vec3 SPOT = vec3(${b.map(D).join(`, `)});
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
`,k=`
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
`,ie=`
const vec4 FACE[5] = vec4[5](${w.map(e=>`vec4(${D(e[0]/C)}, ${D(e[1]/ee)}, ${D(e[2]/C)}, ${D(e[3]/ee)})`).join(`, `)});
vec2 onFace(vec3 p, int face) {
  return face < 2 ? vec2(p.x / ROOM.x * 0.5 + 0.5, p.z / ROOM.z) : face < 4 ? vec2(p.z / ROOM.z, p.y / ROOM.y) : vec2(p.x / ROOM.x * 0.5 + 0.5, p.y / ROOM.y);
}
`,ae=O+k+ie+`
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
`,oe=`
in vec2 q;
in vec2 at;
flat in vec4 col;
out vec4 fragColor;
${E}
void main() {
  if (any(lessThan(at, vec2(0.0))) || any(greaterThan(at, vec2(1.0)))) discard;
  float w = col.w;
  vec2 e = smoothstep(vec2(1.0 + w), vec2(1.0 - w), abs(q));
  float k = mix(e.x * e.y, smoothstep(1.0 + w, 1.0 - w, length(q)), max(u.tile.x, sat1(w - 0.6)));
  // the same light on a larger spot (what the soft edge adds outside, it takes away inside)
  fragColor = vec4(col.rgb * k / max(1.0, w * w), 1.0);
}
`.replace(`void main`,`float sat1(float x) { return clamp(x, 0.0, 1.0); }
void main`),se=O+k+`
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
`,ce=O+`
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
`,le=ie+`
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
`,ue=l+O+`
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
`,de=O+k+`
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
`,fe=O+`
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
`,pe=l+O+k+le+`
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
    if (mat == ${T.mirror}) {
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
`,me=l+O+`
uniform sampler2D litT; // light, depth
uniform sampler2D histT;
vec3 pack(vec3 c) { return c / (1.0 + max(c.r, max(c.g, c.b))); }
vec3 unpack(vec3 c) { return c / max(1.0 - max(c.r, max(c.g, c.b)), 0.004); }
vec3 ycc(vec3 c) { return vec3(dot(c, vec3(0.25, 0.5, 0.25)), 0.5 * (c.r - c.b), dot(c, vec3(-0.25, 0.5, -0.25))); }
vec3 rgb(vec3 c) { float t = c.x - c.z; return vec3(t + c.y, c.x + c.z, t - c.y); }
void main() {
  vec2 at = (vUv + u.jit.xy * vec2(0.5, -0.5)) * u.rres.xy;
  ivec2 c0 = ivec2(floor(at)), hi = ivec2(u.rres.xy) - 1;
  vec3 sum = vec3(0.0), m1 = vec3(0.0), m2 = vec3(0.0);
  float ws = 0.0, best = 0.0, zn = FAR, z0 = FAR;
  const ivec2 O[5] = ivec2[5](ivec2(0), ivec2(1, 0), ivec2(-1, 0), ivec2(0, 1), ivec2(0, -1));
  for (int k = 0; k < 5; k++) {
    ivec2 i = clamp(c0 + O[k], ivec2(0), hi);
    vec2 d = vec2(c0 + O[k]) + 0.5 - at;
    vec4 t = texelFetch(litT, i, 0);
    zn = min(zn, t.a);
    if (k == 0) z0 = t.a;
    vec3 c = ycc(pack(t.rgb));
    float w = exp(-2.4 * dot(d, d));
    sum += c * w; ws += w; best = max(best, w);
    m1 += c; m2 += c * c;
  }
  vec3 cur = sum / ws;
  m1 /= 5.0;
  vec3 sd = sqrt(max(m2 / 5.0 - m1 * m1, 0.0)) * 1.25 + 0.0015;
  float coc = min(u.lens.y * abs(1.0 - u.lens.x / z0), 0.045);
  vec3 p = u.cam.xyz + viewRay(plane(vUv)) * zn - u.old.xyz;
  float z = dot(p, u.oldF.xyz);
  vec2 q = vec2(dot(p, u.oldR.xyz) / u.res.z, -dot(p, u.oldU.xyz)) * u.old.w / z;
  vec2 uv = q * 0.5 + 0.5;
  if (u.jit.z < 0.5 || z < NEAR || any(greaterThan(abs(q), vec2(1.0)))) { fragColor = vec4(unpack(rgb(cur)), coc); return; }
  // Catmull-Rom in five reads: a moving picture stays sharp
  vec2 size = vec2(textureSize(histT, 0)), s = uv * size, tc = floor(s - 0.5) + 0.5, f = s - tc;
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f)), w1 = 1.0 + f * f * (-2.5 + 1.5 * f), w2 = f * (0.5 + f * (2.0 - 1.5 * f)), w3 = f * f * (-0.5 + 0.5 * f);
  vec2 w12 = w1 + w2, a0 = (tc - 1.0) / size, a3 = (tc + 2.0) / size, a12 = (tc + w2 / w12) / size;
  vec4 mid = textureLod(histT, a12, 0.0);
  vec4 h = vec4(textureLod(histT, vec2(a12.x, a0.y), 0.0).rgb, 1.0) * (w12.x * w0.y)
         + vec4(textureLod(histT, vec2(a0.x, a12.y), 0.0).rgb, 1.0) * (w0.x * w12.y)
         + vec4(mid.rgb, 1.0) * (w12.x * w12.y)
         + vec4(textureLod(histT, vec2(a3.x, a12.y), 0.0).rgb, 1.0) * (w3.x * w12.y)
         + vec4(textureLod(histT, vec2(a12.x, a3.y), 0.0).rgb, 1.0) * (w12.x * w3.y);
  vec3 old = ycc(pack(max(h.rgb / h.a, 0.0)));
  vec3 dv = old - m1, k = abs(dv) / sd;
  float far = max(k.x, max(k.y, k.z));
  if (far > 1.0) old = m1 + dv / far;
  // the size of the blur settles in the same way, or the edges would be ragged
  fragColor = vec4(unpack(rgb(mix(old, cur, mix(0.05, 0.16, best)))), mix(mid.a, coc, 0.12));
}
`,he=l+`
uniform sampler2D srcT;
void main() { fragColor = textureLod(srcT, vUv, 0.0); }
`,ge=l+O+`
uniform sampler2D srcT;
void main() {
  vec4 m = textureLod(srcT, vUv, 0.0);
  float own = m.a, w = 1.0, a = ign(gl_FragCoord.xy) * 6.2832, r = max(own, 0.01);
  vec3 c = m.rgb;
  for (int i = 0; i < 16; i++) {
    float s = sqrt((float(i) + 0.5) / 16.0) * r;
    vec4 t = textureLod(srcT, vUv + vec2(cos(a) / u.res.z, sin(a)) * s * 0.5, 0.0);
    a += 2.39996;
    float k = smoothstep(s - 0.004, s + 0.002, t.a);
    c += t.rgb * k;
    w += k;
  }
  fragColor = vec4(c / w, 1.0);
}
`,_e=l+`
uniform sampler2D sceneT;
uniform vec2 uPx;
void main() {
  vec3 c = vec3(0.0);
  for (int i = 0; i < 4; i++) c += min(max(textureLod(sceneT, vUv + (vec2(i & 1, i >> 1) - 0.5) * uPx, 0.0).rgb - 0.7, 0.0), vec3(24.0));
  fragColor = vec4(c * 0.25, 1.0);
}
`,ve=l+`
uniform sampler2D src;
void main() {
  vec2 px = 1.0 / vec2(textureSize(src, 0));
  vec3 c = textureLod(src, vUv, 0.0).rgb * 4.0;
  c += textureLod(src, vUv + px * vec2(-1.0, -1.0), 0.0).rgb + textureLod(src, vUv + px * vec2(1.0, -1.0), 0.0).rgb;
  c += textureLod(src, vUv + px * vec2(-1.0, 1.0), 0.0).rgb + textureLod(src, vUv + px, 0.0).rgb;
  fragColor = vec4(c / 8.0, 1.0);
}
`,ye=l+`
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
`,be=l+`
uniform sampler2D src;
uniform float uStep;
void main() {
  float px = uStep / float(textureSize(src, 0).x), ws = 0.0;
  vec3 c = vec3(0.0);
  for (int i = -7; i <= 7; i++) {
    float w = exp(-0.11 * float(i * i));
    vec3 s = textureLod(src, vUv + vec2(float(i) * px, 0.0), 0.0).rgb;
    c += (uStep < 2.0 ? max(s - 1.0, 0.0) : s) * w;
    ws += w;
  }
  fragColor = vec4(c / ws, 1.0);
}
`,xe=l+O+`
uniform sampler2D sceneT;
uniform sampler2D softT;
uniform sampler2D bloomT;
uniform sampler2D flareT;
/** The film: Hejl and Burgess-Dawson's curve, display gamma included. */
vec3 film(vec3 x) { x = max(x - 0.002, 0.0); return (x * (6.2 * x + 0.5)) / (x * (6.2 * x + 1.7) + 0.06); }
void main() {
  vec2 q = (vUv - 0.5) * vec2(min(u.res.z, 1.8), 1.0);
  float r2 = dot(q, q);
  vec4 t = textureLod(sceneT, vUv, 0.0);
  vec3 c = t.rgb;
  // decided at full size: the edge of what is sharp stays sharp
  if (u.lens.y > 0.0) c = mix(c, textureLod(softT, vUv, 0.0).rgb, smoothstep(0.003, 0.012, t.a));
  c += textureLod(bloomT, vUv, 0.0).rgb * u.colB.w + textureLod(flareT, vUv, 0.0).rgb * u.lens.z;
  c *= u.colA.w * (1.0 - 0.5 * smoothstep(0.12, 1.0, r2));
  c = film(c);
  vec2 g = vUv * u.res.xy + fract(u.jit.w * vec2(7.13, 11.7)) * 613.0;
  float n = fract(fract(dot(g, vec2(0.7548777, 0.5698403))) * fract(dot(g, vec2(0.3819660, 0.2360680))) * 913.7) - 0.5;
  float y = dot(c, vec3(0.3, 0.6, 0.1));
  c += n * u.lens.w * (0.4 + 1.6 * y * (1.0 - y));
  fragColor = vec4(c * u.fx.z, 1.0);
}
`,A=Math.PI*2,j=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),M=(e,t,n)=>e+(t-e)*n,N=(e=0,t=1)=>e+Math.random()*(t-e),Se=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Ce=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],we=e=>Math.hypot(e[0],e[1],e[2]),Te=e=>{let t=we(e)||1;return[e[0]/t,e[1]/t,e[2]/t]},Ee=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function De(e,t){let n=1,r=0;for(;e>0;e=Math.floor(e/t))n/=t,r+=e%t*n;return r}function Oe(e){let t=new Uint8Array(e*e*4),n=new Float32Array(e*e);for(let r=0;r<4;r++){n.fill(0);for(let t=8,r=1;t<=64;t*=2,r*=.6){let i=Float32Array.from({length:t*t},()=>Math.random()),a=t/e;for(let o=0;o<e;o++){let s=o*a,c=Math.floor(s),l=s-c,u=l*l*(3-2*l),d=c*t,f=(c+1)%t*t;for(let s=0;s<e;s++){let c=s*a,l=Math.floor(c),p=c-l,m=p*p*(3-2*p),h=(l+1)%t;n[o*e+s]+=r*M(M(i[d+l],i[d+h],m),M(i[f+l],i[f+h],m),u)}}}let i=n.slice().sort(),a=i[Math.floor(i.length*.01)],o=i[Math.floor(i.length*.99)];for(let e=0;e<n.length;e++)t[e*4+r]=255*j((n[e]-a)/(o-a))}return t}function ke(e,t){if(!t)return e;let n=t*Math.PI/180,r=Math.cos(n),i=(1-r)/3,a=Math.sqrt(1/3)*Math.sin(n);return[Math.max(0,e[0]*(r+i)+e[1]*(i-a)+e[2]*(i+a)),Math.max(0,e[0]*(i+a)+e[1]*(r+i)+e[2]*(i-a)),Math.max(0,e[0]*(i-a)+e[1]*(i+a)+e[2]*(r+i))]}function Ae(){let e=new r,t=t=>{let n=e.idx.length;return t(),[n,e.idx.length-n]},n=g*.86,i=()=>e.sweep([0,1,2,3,4,5].map(e=>{let t=e/5*A;return{p:[0,0,0],out:[Math.cos(t),Math.sin(t),0],up:[0,0,1]}}),[[.0065,-.3],[.0065,-.012]],T.steel,1),a=(t,n)=>{e.sweep(Array.from({length:t+1},(e,n)=>{let r=n/t*A;return{p:[0,0,0],out:[Math.cos(r),Math.sin(r),0],up:[0,0,1]}}),n,T.mirror)},o=n/2;return{mesh:e,near:[t(()=>{e.box([0,0,0],[n,n,.01],.0022,T.mirror),i()}),t(()=>{a(16,[[o,-.005],[o,.0026],[.05135,.005],[0,.005]]),i()})],far:[t(()=>e.box([0,0,0],[n,n,.01],0,T.mirror)),t(()=>a(12,[[o,-.005],[o,.005],[0,.005]]))]}}var je=[{name:`neon`,a:[1,.06,.42],b:[.04,.42,1],power:17,floor:.2,polish:.03,round:1,dichroic:0,brushed:0,rough:.012,haze:1,exposure:1},{name:`gold`,a:[1,.56,.16],b:[1,.2,.035],power:17,floor:.2,polish:.04,round:0,dichroic:0,brushed:1,rough:.03,haze:1,exposure:1},{name:`prism`,a:[.5,.15,1],b:[.08,.8,.65],power:15,floor:.2,polish:.03,round:1,dichroic:.95,brushed:0,rough:.01,haze:1,exposure:1},{name:`ice`,a:[.02,.2,1],b:[.1,.62,1],power:17,floor:.2,polish:.025,round:1,dichroic:0,brushed:0,rough:.012,haze:1,exposure:1},{name:`acid`,a:[.12,1,.36],b:[.02,.36,.9],power:14,floor:.2,polish:.03,round:1,dichroic:0,brushed:.4,rough:.015,haze:1,exposure:1},{name:`ember`,a:[1,.05,.03],b:[.5,.06,1],power:19,floor:.2,polish:.03,round:1,dichroic:0,brushed:0,rough:.015,haze:1,exposure:1}],Me=[{name:`stage`,calm:!0,weight:3,exposure:1,focus:[0,2,4],aperture:0,width:7.6,view:(e,t)=>({pos:[t*(4-2.4*e),6-.6*e,17.6-1.2*e],look:[0,1.7,4.6],foc:2.1})},{name:`plan`,calm:!0,weight:2.4,exposure:1,focus:[0,0,8],aperture:0,width:5,view:(e,t)=>({pos:[t*(2.2-1.6*e),9-.3*e,16-.8*e],look:[0,.4,6.6],foc:1.6})},{name:`wall`,on:`lens`,haze:.5,calm:!0,weight:2,exposure:.8,focus:[0,3.25,0],aperture:0,width:5,view:(e,t)=>({pos:[t*(2.6-1.4*e),1.9+.5*e,8.8-e],look:[t*.2,3.2,0],foc:2.1})},{name:`macro`,on:`lens`,close:!0,haze:.35,calm:!0,weight:1.6,exposure:1,focus:[0,3,.08],aperture:.03,width:.75,view:(e,t)=>({pos:[t*(2.75-.8*e),2.55+.15*e,1.55-.1*e],look:[t*1.45,3.05,0],foc:2.1})},{name:`skim`,on:`lens`,haze:.7,calm:!1,weight:1.6,exposure:1,focus:[0,3.6,.1],aperture:.014,width:2,view:(e,t)=>({pos:[t*(5-.7*e),2.1+.5*e,1.9+.2*e],look:[-t*.6,3.2,0],foc:1.7})},{name:`under`,haze:.7,calm:!1,weight:1.8,exposure:.7,focus:[0,3,2],aperture:0,width:3.4,view:(e,t)=>({pos:[t*(5.6-.8*e),.9+.5*e,8.2-.6*e],look:[-t*1.2,3,0],foc:1.45})},{name:`low`,calm:!0,weight:2,exposure:1,focus:[0,1.4,4],aperture:0,width:5,view:(e,t)=>({pos:[t*(2.6-1.6*e),1.9+.4*e,14.8-e],look:[0,2,2.4],foc:1.85})},{name:`side`,calm:!1,weight:1.8,exposure:1,focus:[0,2,5],aperture:0,width:4,view:(e,t)=>({pos:[t*8.6,3.6+.7*e,12.6-1.6*e],look:[-t*.8,1.6,3.8],foc:1.6})},{name:`reverse`,on:`back`,calm:!1,weight:1.4,exposure:1.1,focus:[0,3,14],aperture:0,width:6,view:(e,t)=>({pos:[t*(4.2-1.4*e),1.5+.3*e,5.8+.8*e],look:[0,3.8,20],foc:1.5})}],P=8,Ne=128,Pe=p/4,Fe=Pe/2,Ie=(e,t)=>e.spec[Math.min(31,Math.floor((Math.floor(t/4)+.5)/Pe*32))],F=(e,t)=>e.spec[Math.min(31,Math.floor(Math.abs(Math.floor(t/4)+.5-Fe)/Fe*32))],I=e=>(Math.floor(e/4)+.5)/Fe-1+(e%4-1.5)*.0125,L=new Float32Array(h),R=new Float32Array(h);for(let e=0;e<h;e++){let t=(e%p+.5)/p*2-1,n=(Math.floor(e/p)+.5)/m*2-1;L[e]=Math.atan2(n,t),R[e]=Math.hypot(t,n)/Math.SQRT2}var z=(e,t)=>{let n=j(t)*(e.length-1),r=Math.floor(n);return M(e[r],e[Math.min(e.length-1,r+1)],n-r)},B=[{name:`sea`,calm:!0,onlyCalm:!0,aim:(e,t,n,r,i,a)=>{let o=i.drift,s=Math.sin(e*4.1+o*.9+1.7*Math.sin(t*2.3+o*.6)),c=Math.sin(t*5.3-o*.7+1.9*Math.sin(e*2.9-o*.5)),l=Math.sin((e+t)*6.1+o*1.3),u=.75+.5*i.level;a[0]=e*6.6+u*(s+.5*l),a[1]=0,a[2]=P+t*4.6+u*(c-.5*l),a[3]=.05*(s*c+1)}},{name:`ring`,calm:!0,aim:(e,t,n,r,i,a)=>{let o=L[r*p+n],s=R[r*p+n],c=z(i.spec,Math.abs(o)/Math.PI),l=2.3+1.25*i.pulse+(s-.5)*.5+c*c*1.2*s,u=o+.25*Math.sin(i.turn*.7);a[0]=Math.cos(u)*l*1.25,a[1]=0,a[2]=P+Math.sin(u)*l,a[3]=.04+.16*c*s}},{name:`star`,calm:!1,aim:(e,t,n,r,i,a)=>{let o=L[r*p+n],s=R[r*p+n],c=Math.abs(((o*5/A+1.25)%1+1)%1-.5)*2,l=(1.5+(2.4+1.5*i.pulse)*c**1.4)*(.9+.2*s),u=o+i.turn*.5;a[0]=Math.cos(u)*l*1.15,a[1]=0,a[2]=P+Math.sin(u)*l,a[3]=.03+.16*c*s}},{name:`spectrum`,calm:!1,aim:(e,t,n,r,i,a)=>{let o=Ie(i,n);a[0]=I(n)*7.4,a[1]=0,a[2]=13.2-(r+.5)/m*(.35+8.8*o),a[3]=.02+.22*o}},{name:`wave`,calm:!0,aim:(e,t,n,r,i,a)=>{let o=z(i.wave,e*.5+.5),s=t-o*.8;a[0]=e*7.2,a[1]=0,a[2]=P-o*3.6+t*.2,a[3]=.02+.22*Math.exp(-s*s*28)}},{name:`spiral`,calm:!1,aim:(e,t,n,r,i,a)=>{let o=L[r*p+n],s=R[r*p+n],c=Math.round(o/A*3)/3*A,l=o-c,u=.5+s*(3.7+1.5*i.pulse),d=c+l*.16+s*3.4-i.turn;a[0]=Math.cos(d)*u*1.2,a[1]=0,a[2]=P+Math.sin(d)*u,a[3]=.02+.12*(1-s)}},{name:`scope`,calm:!1,aim:(e,t,n,r,i,a)=>{let o=(r*p+n)%i.left.length,s=i.left[o],c=i.right[o];a[0]=j((s-c)*9,-8,8),a[1]=0,a[2]=P-j((s+c)*4.2,-5,5),a[3]=.05}},{name:`lights`,calm:!0,aim:(e,t,n,r,i,a)=>{let o=Math.min(4,Math.floor(n/p*5)),s=Math.min(2,Math.floor(r/m*3)),c=i.spec[Math.min(31,(s*5+o)*2+1)],l=(e*.5+.5)*5-o-.5,u=(t*.5+.5)*3-s-.5,d=.3+1.1*(1-c);a[0]=(o-2)*3+l*2*Math.sqrt(1-2*u*u)*d,a[1]=0,a[2]=4.7+s*3.5+u*2*Math.sqrt(1-2*l*l)*d,a[3]=.02+.16*c}},{name:`organ`,calm:!1,on:`back`,aim:(e,t,n,r,i,a)=>{let o=F(i,n);a[0]=I(n)*8,a[1]=.6+(r+.5)/m*(.3+7*o),a[2]=f[2],a[3]=.02+.2*o}},{name:`halo`,calm:!0,on:`back`,aim:(e,t,n,r,i,a)=>{let o=L[r*p+n],s=R[r*p+n],c=z(i.spec,Math.abs(Math.abs(o)/Math.PI-.5)*2),l=2.6+.7*i.pulse+(s-.5)*.3+c*c*1.8*s;a[0]=Math.cos(o)*l*1.3,a[1]=4.6+Math.sin(o)*l,a[2]=f[2],a[3]=.04+.16*c*s}},{name:`bars`,calm:!1,on:`lens`,aim:(e,t,n,r,i,a)=>{V(j((F(i,n)*1.75-1-t)*9+.5),i,a)}},{name:`ripple`,calm:!0,on:`lens`,aim:(e,t,n,r,i,a)=>{let o=R[r*p+n],s=j(1.4-Math.abs(o-.3-.07*Math.sin(i.drift*.9+3*L[r*p+n]))*34),c=(e*.85+t*.35-1.15*Math.sin(i.drift*.45))*9;s=Math.max(s,Math.min(1,1.5*Math.exp(-c*c)));for(let e of i.rings){let t=(o-e.at)/(.02+.09*e.e);s=Math.max(s,Math.min(1,1.8*Math.exp(-t*t)))}V(s,i,a)}},{name:`trace`,calm:!0,on:`lens`,aim:(e,t,n,r,i,a)=>{let o=(t-z(i.wave,e*.5+.5)*.9)*6.5;V(Math.min(1,1.5*Math.exp(-o*o)),i,a)}},{name:`bloom`,calm:!1,on:`lens`,aim:(e,t,n,r,i,a)=>{let o=r*p+n;V(j((.12+.66*z(i.spec,Math.abs(L[o])/Math.PI)*(1+.5*i.pulse)-R[o])*14+.5)*j(R[o]*12-.8),i,a)}}];function V(e,t,n){let r=1-e;n[0]=t.eye[0],n[1]=t.eye[1]+5.5*r,n[2]=t.eye[2]+.5*r,n[3]=.02+.2*e,t.glare+=e}var Le=async({container:r})=>{let l=await a(r,`pinmirrors`,{patch:{vs:ae,fs:oe},geom:{vs:se,fs:ce},haze:{fs:ue,textures:[`depthT`,`noiseT`]},beam:{vs:de,fs:fe},light:{fs:pe,textures:[`g0T`,`g1T`,`depthT`,`hazeT`]},taa:{fs:me,textures:[`litT`,`histT`]},half:{fs:he,textures:[`srcT`]},dof:{fs:ge,textures:[`srcT`]},first:{fs:_e,textures:[`sceneT`]},down:{fs:ve,textures:[`src`]},up:{fs:ye,textures:[`lower`,`same`]},flare:{fs:be,textures:[`src`]},final:{fs:xe,screen:!0,textures:[`sceneT`,`softT`,`bloomT`,`flareT`]}},re);if(!l.ok)return l.notice;let{gl:f,canvas:g,prog:x,ubo:S,passes:w}=l,T=S.data,te=(e,t,n)=>{w.use(e),f.uniform1i(e.loc(t),n)};for(let e of[x.patch,x.geom,x.beam,x.light])te(e,`stateT`,8);te(x.light,`mapT`,9),te(x.light,`noiseT`,10),te(x.beam,`depthT`,11);let E=(e,t)=>{f.activeTexture(f.TEXTURE0+e),f.bindTexture(f.TEXTURE_2D,t),f.activeTexture(f.TEXTURE0)},D=f.createTexture();f.bindTexture(f.TEXTURE_2D,D),f.texImage2D(f.TEXTURE_2D,0,f.RGBA8,256,256,0,f.RGBA,f.UNSIGNED_BYTE,Oe(256)),f.generateMipmap(f.TEXTURE_2D),o(f,`trilinear`),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_WRAP_S,f.REPEAT),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_WRAP_T,f.REPEAT),E(10,D);let O=f.createTexture();f.bindTexture(f.TEXTURE_2D,O),f.texStorage2D(f.TEXTURE_2D,1,f.RGBA16F,p,m),o(f,`nearest`),E(8,O);let k={tex:f.createTexture(),fbo:f.createFramebuffer(),w:C,h:ee};f.bindTexture(f.TEXTURE_2D,k.tex),f.texStorage2D(f.TEXTURE_2D,8,f.getExtension(`EXT_color_buffer_float`)?f.R11F_G11F_B10F:f.RGBA16F,C,ee),o(f,`trilinear`),f.bindFramebuffer(f.FRAMEBUFFER,k.fbo),f.framebufferTexture2D(f.FRAMEBUFFER,f.COLOR_ATTACHMENT0,f.TEXTURE_2D,k.tex,0),E(9,k.tex);let{mesh:ie,near:le,far:P}=Ae(),Pe=[f.createBuffer(),f.createBuffer(),f.createBuffer()],Fe=w.vertexArray(()=>{f.bindBuffer(f.ARRAY_BUFFER,Pe[0]),f.bufferData(f.ARRAY_BUFFER,new Float32Array(ie.pos),f.STATIC_DRAW),f.enableVertexAttribArray(0),f.vertexAttribPointer(0,4,f.FLOAT,!1,0,0),f.bindBuffer(f.ARRAY_BUFFER,Pe[1]),f.bufferData(f.ARRAY_BUFFER,Int16Array.from(ie.nrm,e=>Math.round(j(e,-1,1)*32767)),f.STATIC_DRAW),f.enableVertexAttribArray(1),f.vertexAttribPointer(1,4,f.SHORT,!0,0,0),f.bindBuffer(f.ELEMENT_ARRAY_BUFFER,Pe[2]),f.bufferData(f.ELEMENT_ARRAY_BUFFER,new Uint16Array(ie.idx),f.STATIC_DRAW)}),Ie=w.vertexArray(()=>{}),F=2,I=2,L=1,z=1,V=1,Le=[],Re=[],H=null,U,ze,Be,Ve,He,Ue,We,Ge,Ke=0,qe=0,Je=!1,W=0,Ye=0,Xe=0,Ze=0,Qe=0,$e=!1;function et(e,t){let n=f.createFramebuffer(),r=(r,i)=>{let a=f.createTexture();return f.bindTexture(f.TEXTURE_2D,a),f.texStorage2D(f.TEXTURE_2D,1,r,e,t),o(f,`nearest`),f.bindFramebuffer(f.FRAMEBUFFER,n),f.framebufferTexture2D(f.FRAMEBUFFER,i,f.TEXTURE_2D,a,0),a},i={fbo:n,g0:r(f.RGBA8,f.COLOR_ATTACHMENT0),g1:r(f.RGBA16F,f.COLOR_ATTACHMENT1),depth:r(f.DEPTH_COMPONENT24,f.DEPTH_ATTACHMENT),w:e,h:t};return f.drawBuffers([f.COLOR_ATTACHMENT0,f.COLOR_ATTACHMENT1]),i}function tt(){for(let e of Re)c(f,e);if(Re=[],H){f.deleteFramebuffer(H.fbo);for(let e of[H.g0,H.g1,H.depth])f.deleteTexture(e);H=null}}function nt(){tt();let[,e,t]=d[W];z=Math.max(2,Math.ceil(F*e)),V=Math.max(2,Math.ceil(I*e));let n=(e,t,n=`linear`)=>{let r=s(f,Math.ceil(e),Math.ceil(t),`rgba16f`,n);return Re.push(r),r};Be=[n(F*t,I*t),n(F*t,I*t)],H=et(z,V),We=n(z*.4,V*.4),Ge=n(z,V,`nearest`),Je=!1}function rt(e){if($e||(Ye+=e,++Xe<(W?90:40)))return;let t=Ye/Xe*1e3;Ye=Xe=0,t<20.5?Ze=0:Ze&&t>Ze*.95?(W-=Qe,$e=!0,at(...it)):W===d.length-1?$e=!0:(Ze=t,Qe=Math.min(t>27?2:1,d.length-1-W),W+=Qe,at(...it))}let it=[1,1,1];function at(e,t,n){it=[e,t,n];let r=Math.max(1,e),i=Math.max(1,t),a=Math.min(n,Math.sqrt(u/(r*i)))*d[W][0];F=Math.max(2,Math.round(r*a)),I=Math.max(2,Math.round(i*a)),L=F/I,g.width=F,g.height=I;for(let e of Le)c(f,e);Le=[];let o=(e,t=`rgba16f`)=>{let n=s(f,Math.ceil(F*e),Math.ceil(I*e),t);return Le.push(n),n};Ve=o(.5),He=o(.5),U=[4,8,16,32,64].map(e=>o(1/e)),ze=[4,8,16,32].map(e=>o(1/e)),Ue=[o(1/8),o(1/8)],nt()}let ot=new Float32Array(h),st=new Float32Array(h),ct=new Float32Array(h),lt=new Float32Array(h),ut=new Float32Array(h),dt=new Float32Array(h),ft=new Float32Array(h),pt=new Float32Array(h),mt=new Float32Array(h),G=new Float32Array(h),ht=new Float32Array(h),K=new Float32Array(h*4);for(let e=0;e<h;e++)K[e*4+3]=Math.random();let gt=[0,.8,.6],_t=[],vt=0,yt=0,q=new Float64Array(4);function bt(e,t,n,r,i,a){let[o,s,c]=gt,l=0,u=r>0?1-(1-r)**2:0,d=r>0?j((1-r)*2.5):0;t.glare=0;for(let r=i;r<m;r+=a){let i=(r+.5)/m*2-1,a=y+i*v;for(let f=0,m=r*p;f<p;f++,m++){let h=(f+.5)/p*2-1,g=h*_;if(e.aim(h,i,f,r,t,q),d>0){let e=K[m*4+3],t=e*A,n=.3+13*u*(.82+.18*(e*53%1));q[0]=M(q[0],b[0]+Math.cos(t)*n,d),q[1]=M(q[1],0,d),q[2]=M(q[2],Math.max(.6,b[2]+Math.sin(t)*n),d),q[3]=M(q[3],.28*(1-u),d)}let v=n>0?j(n*2.2-R[m]*1.13):0;if(v>0){let e=v*v*(3-2*v),t=K[m*4+3];q[0]=M(q[0],b[0]+(t-.5)*.24,e),q[1]=M(q[1],b[1],e),q[2]=M(q[2],b[2]+(t*37%1-.5)*.24,e),q[3]=M(q[3],.1*(h*h+i*i),e)}let y=q[0]-g,x=q[1]-a,S=q[2],C=1/Math.sqrt(y*y+x*x+S*S);if(y=y*C+o,x=x*C+s,S=S*C+c,ft[m]=y/S,pt[m]=x/S,mt[m]=.05+q[3],n>.01){let e=ot[m],t=st[m],n=2*(e*o+t*s+c)/(e*e+t*t+1),r=n*e-o,i=n*t-s,u=n-c,d=b[0]-g,f=b[1]-a,p=b[2],h=d*r+f*i+p*u;d*d+f*f+p*p-h*h<.16&&l++}}}vt=l*a/h,yt=t.glare*a/h}function xt(e,t){let n=1521*e,r=Math.exp(-e*1.7),i=26*e;for(let e=0,t=0;e<m;e++)for(let a=0;a<p;a++,t++){let o=G[t],s=a?G[t-1]:o,c=a<111?G[t+1]:o,l=e?G[t-p]:o,u=e<45?G[t+p]:o;ht[t]=(ht[t]+(s+c+l+u-4*o)*n-o*i)*r}for(let n of _t){let r=n.age*130,i=(n.age+e)*130;n.age+=e;for(let e=Math.ceil(r);e<i&&e<m;e++){let r=n.up?e:45-e,i=(Math.floor(r/3)%2?1:-1)*4.2*n.power*t;for(let e=0;e<p;e++)ut[r*p+e]+=i,dt[r*p+e]+=Math.abs(i)*.12}}let a=2.4*t,o=270*e,s=Math.exp(-e*13),c=190*e,l=Math.exp(-e*9);for(let t=0,n=0;t<m;t++)for(let r=0;r<p;r++,n++){G[n]+=ht[n]*e;let i=(r<111?G[n+1]:G[n])-(r?G[n-1]:G[n]),u=(t<45?G[n+p]:G[n])-(t?G[n-p]:G[n]);lt[n]=(lt[n]+(ft[n]-i*a-ot[n])*o)*s,ut[n]=(ut[n]+(pt[n]-u*a-st[n])*o)*s,dt[n]=(dt[n]+(mt[n]+G[n]-ct[n])*c)*l,ot[n]=j(ot[n]+lt[n]*e,-1.3,1.3),st[n]=j(st[n]+ut[n]*e,-1.3,1.3),ct[n]=j(ct[n]+dt[n]*e,.03,.42)}}let St=()=>$().on===`lens`?1:$().on===`back`?.28:.4;function Ct(e,t,n,r){let i=(e*.5+.5)*p,a=(t*.5+.5)*m;for(let e=0,t=0;e<m;e++)for(let o=0;o<p;o++,t++){let s=((o-i)**2+(e-a)**2)/(n*n);if(s>9)continue;let c=r*Math.exp(-s);ht[t]+=2.6*c,lt[t]+=(o-i)/n*3.4*c*St(),ut[t]+=(e-a)/n*3.4*c*St()}}function wt(e,t){for(let n=0,r=0;n<m;n++)for(let n=0;n<p;n++,r++){let i=e<0?n:111-n;if(i>9)continue;let a=t*Math.exp(-i*i/10);ht[r]+=2.2*a,lt[r]-=e*2.6*a*St()}}function Tt(e,t){for(let n=0;n<e;n++){let e=Math.floor(Math.random()*h);lt[e]+=N(-9,9)*t*St(),ut[e]+=N(-9,9)*t*St()}}let Et=new URLSearchParams(window.location.search),Dt=(e,t)=>e.findIndex(e=>e.name===Et.get(t)),Ot=Dt(Me,`shot`),kt=Dt(B,`figure`),At=Dt(je,`look`),jt=Et.get(`focus`)===`1`,Mt=Math.max(0,Ot),Nt=kt>=0?kt:B.findIndex(e=>e.on===Me[Mt].on&&e.name!==`sea`),Pt=At>=0?At:Math.floor(N(0,je.length)),Ft=0,It=0,Lt=1,Rt=0,zt=0,Bt=0,Vt=-1,Ht=0,Ut=0,Wt=0,Gt=0,J=0,Y=0,Kt=1,qt=-1,Jt=0,Yt=0,Xt=0,Zt=!0,Qt=99,X=[0,0],$t=1,Z=0,en=0,tn=0,nn=0,rn=1,Q={turn:N(0,A),drift:N(0,100),eye:[0,3,9],rings:[],glare:0,pulse:0,level:0,spec:new Float32Array(32),wave:new Float32Array(Ne),left:new Float32Array(1728),right:new Float32Array(1728)},an=new Float32Array(32).fill(.1),on=new Float32Array(32).fill(.5),$=()=>Me[Mt];function sn(e,t,n){let r=e.map((e,t)=>({x:e,i:t})).filter(({x:e,i:r})=>r!==t&&n(e)),i=Math.random()*r.reduce((e,t)=>e+(t.x.weight??1),0);for(let e of r)if((i-=e.x.weight??1)<=0)return e.i;return r[0]?.i??t}function cn(e){let t=Math.random()<.75;return sn(Me,Mt,n=>(!e||n.calm)&&(!t||n.on===`lens`!=($().on===`lens`)))}function ln(e){kt>=0||(Nt=sn(B,Nt,t=>t.on===$().on&&(e?t.calm:!t.onlyCalm)),zt=0)}function un(e,t){let n=$().on;Mt=e,Ft=0,Rt=0,It=0,Lt=Math.random()<.5?-1:1,Je=!1,($().on!==n||zt>4)&&ln(t)}function dn(){Bt=0,At>=0||(Pt=(Pt+1+Math.floor(N(0,je.length-1)))%je.length,Je=!1)}function fn(e){Qt=0,Y=1,en=j((e.beat.confidence>=.3&&e.beat.period>0?e.beat.period:.5)*(e.beat.divisor===2?2:4),1.5,2.6),Ct(0,0,14,1.6),Ot<0&&un(i(Me,[`stage`,`plan`],Mt),!1)}function pn(){Ut=16,nn=.001,Y=1,Ct(0,0,10,1.8),Tt(500,.8),dn(),ln(!1)}function mn(e,n,r){let i=e.spectrum({fftSize:2048,smoothing:.7}),a=1-Math.exp(-r/.14),o=1-Math.exp(-r/1.5),s=1-Math.exp(-r/2.5);for(let r=0;r<32;r++){let c=Math.floor(2*260**(r/32)),l=Math.max(c+1,Math.floor(2*260**((r+1)/32))),u=e.silent?0:t(i,c,l)/255;an[r]=u<an[r]?u:an[r]+(u-an[r])*o,on[r]=u>on[r]?u:on[r]+(u-on[r])*s;let d=j((u-an[r])/Math.max(.14,on[r]-an[r])*Math.min(1,u*2.5)*n);Q.spec[r]=d>Q.spec[r]?d:Q.spec[r]+(d-Q.spec[r])*a}let c=e.waveformFloat({fftSize:2048}),l=1;for(;l<700&&!(c[l-1]<0&&c[l]>=0);)l++;let u=1-Math.exp(-r/.055);for(let t=0;t<Ne;t++){let r=0;for(let e=0;e<20;e++)r+=c[l+t*10+e]??0;let i=e.silent?.12*Math.sin(t*.09+Q.drift):j(r/20*n*1.7,-1,1);Q.wave[t]+=(i-Q.wave[t])*u}let d=e.stereo();for(let t=0;t<Q.left.length;t++){let r=t*.00364*2,i=e.silent?.35*Math.sin(r+Q.drift*.2):d.left[t]*n,a=e.silent?.35*Math.sin(r*2):d.right[t]*n;Q.left[t]+=(i-Q.left[t])*.6,Q.right[t]+=(a-Q.right[t])*.6}let f=0,p=0;for(let e=0;e<d.left.length;e+=4)f+=d.left[e]*d.left[e],p+=d.right[e]*d.right[e];let m=d.left.length/4;f=Math.sqrt(f/m),p=Math.sqrt(p/m);let h=(f+p)/2,g=1-Math.exp(-r/.08);X=[f,p].map((t,r)=>X[r]+((e.silent?0:j((h+(t-h)*2.5)*3*n,0,1.2))-X[r])*g)}function hn(t,r,i,a){let o=e=>Math.exp(-i/e),s=t.silent||t.beat.confidence<.3||Wt<.13;Kt+=(+!!s-Kt)*(1-o(.8));let c=t.silent?0:t.level.rms;Wt+=(Math.min(1,c*r*2.2)-Wt)*(1-o(.5)),Gt+=(Math.min(1,c*r*2.2)-Gt)*(1-o(.09)),qt<0?c>0&&(qt=Jt=c):(qt+=(c-qt)*(1-o(.3)),Jt+=(c-Jt)*(1-o(6)),Yt+=i);let l=Jt>.01?j((qt/Jt-1.1)*3)*j((Yt-3)/3):0;Xt+=(l-Xt)*(1-o(l>Xt?.15:.8)),Qt+=i,Xt>.6&&Zt&&!s&&Wt>.28&&Qt>12&&(Zt=!1,fn(t)),Xt<.25&&(Zt=!0);let u=en>0||jt;if(n(t)){let n=e(t),i=Math.min(1,n*r),o=t.beat.barBeat===0,s=t.beat.divisor===2?t.beat.barBeat===2:t.beat.barBeat%2==1;if(J=Math.max(J,i),Q.rings.length<6&&Q.rings.push({at:0,e:j(.35+i)}),n>=.5){if(Rt++,Y=Math.max(Y,.35*i),u)Ct(0,0,12,.5*i);else{if(s){let e=Math.max(.15,(X[0]+X[1])/2);wt(-1,i*j(X[0]/e,.2,1.6)),wt(1,i*j(X[1]/e,.2,1.6))}else Ct(($t=-$t)*(o?0:N(.25,.65)),o?0:N(-.5,.5),o?8:5,i*(o?1.15:1));let e=(Ut>0?2.6:Wt>.45?6.5:9)/j(a,.4,2);Ot<0&&Rt>=3&&Ft>(o?e:e+2)?(Bt>32&&dn(),un(cn(!1),!1)):(zt>(o?5:7)||B[Nt].onlyCalm&&J>.5)&&ln(!1)}Ut>0&&Ut--}else i>.06&&Ct(N(-.6,.6),N(-.6,.6),7,.5*i)}let d=t.onsets.snare,f=t.onsets.hat;if(d.hit&&!u){let e=j(d.strength/1.5)*Math.min(1,r)*(s?.35:1);e>.3&&_t.length<3&&_t.push({age:0,up:Math.random()<.5,power:e*($().on?1:.55)})}for(let e=_t.length-1;e>=0;e--)_t[e].age>.5&&_t.splice(e,1);f.hit&&Tt(Math.round(48*j(f.strength/1.5)*Math.min(1.5,r)),u?.4:1),J*=o(.18),Y*=o(.16),en>0&&(en-=i,en<=0&&pn()),Z+=(+!!u-Z)*(1-o(u?.22:.06)),!u&&Z<.005&&(Z=0),nn>0&&(nn+=i/1.1)>=1&&(nn=0),Z===0&&(vt=0),tn+=(vt*vt-tn)*(1-o(Z>.5?.25:.12)),Q.pulse=J,Q.level=Gt;for(let e of Q.rings)e.at+=i*.95,e.e*=o(1.1);Q.rings.length&&Q.rings[0].at>1.3&&Q.rings.shift(),Q.turn+=i*a*(.1+.4*Gt)*(1-.6*Kt),Q.drift+=i*a*(.3+.45*Gt),zt+=i,Bt+=i,s&&!u&&(Ut=0,zt>14/Math.max(.3,a)&&ln(!0),Ot<0&&Vt<0&&Ft>18/Math.max(.3,a)&&(Vt=cn(!0))),Vt>=0?(Ht+=i/.7,Ht>=1&&(un(Vt,s),Vt=-1)):Ht=Math.max(0,Ht-i/.9)}function gn(e,t,n,r){let i=$(),a=je[Pt],o=i.view(Math.min(1.6,It),Lt);Q.eye=o.pos;let s=[o.pos[0]+.02*Math.sin(e*.43)+Y*.014*Math.sin(e*47),o.pos[1]+.015*Math.sin(e*.57)+Y*.014*Math.cos(e*41),o.pos[2]],c=Te(Se(o.look,s)),l=Te(Ee(c,[0,1,0])),u=Ee(l,c),d=L*we(Se(o.look,s))/i.width,f=Math.min(o.foc,Math.max(d,o.foc*.34))*j(n,.5,3)*(1+.01*J),p=tn,m=ke(a.a,r),h=ke(a.b,r),g=(i.on===`lens`?1.5/(1+10*yt):1)/(1+.6*p);rn+=(g-rn)*(1-Math.exp(-t/(g<rn?.1:.5)));let _=(e,t)=>T.set(t,ne[e]);for(let e=0;e<4;e++)T.copyWithin(ne.old+e*4,ne.cam+e*4,ne.cam+e*4+4);qe=(qe+1)%4096,_(`res`,[F,I,L,qe]),_(`rres`,[z,V,1/z,1/V]);let v=qe%12+1;_(`jit`,[(De(v,2)-.5)*2/z,(De(v,3)-.5)*2/V,+!!Je,e%1e3]),_(`cam`,[...s,f]),_(`camR`,[...l,i.on===`lens`?.16:1]),_(`camU`,[...u,0]),_(`camF`,[...c,0]),_(`sun`,[...gt,a.power*(i.on===`lens`?1:.86+.42*J)]),_(`colA`,[...m,a.exposure*i.exposure*rn*1.15]),_(`colB`,[...h,.12+.03*J]),_(`lens`,[Ce(Se(i.focus,s),c),i.aperture,.16+.1*J,.035]),_(`fx`,[a.haze*(i.haze??1)*(1+2*Z),Q.drift*.025+.35,1-j(Ht),J]);let y=Q.turn*.35;_(`sweep`,[Math.cos(y),Math.sin(y),Q.drift*.3,1.5]),_(`floor`,[a.floor,0,0,a.polish]),_(`tile`,[a.round,a.dichroic,a.brushed,a.rough]),_(`hot`,[...m.map((e,t)=>(.5+.5*Math.max(e,h[t]))*26*p),p])}function _n(e){let t=($().close?le:P)[je[Pt].round];f.bindFramebuffer(f.FRAMEBUFFER,e.fbo),f.viewport(0,0,e.w,e.h),f.clearColor(0,0,0,0),f.clear(f.COLOR_BUFFER_BIT|f.DEPTH_BUFFER_BIT),f.enable(f.DEPTH_TEST),f.enable(f.CULL_FACE),f.frontFace(f.CW),w.use(x.geom),f.bindVertexArray(Fe),$().on!==`back`&&f.drawElementsInstanced(f.TRIANGLES,t[1],f.UNSIGNED_SHORT,t[0]*2,h),f.disable(f.CULL_FACE),f.disable(f.DEPTH_TEST)}return bt(B[Nt],Q,0,0,0,1),ot.set(ft),st.set(pt),ct.set(mt),l.instance({resize:at,frame({audio:e,settings:t,dt:n,time:r}){if(r>1.2&&rt(n),!Le.length||!H)return;let i=t.sensitivity,a=t.speed;mn(e,i,n),hn(e,i,n,a),Ft+=n,It+=n*a*(.03+.035*Wt),gt=Te([.16*Math.sin(Q.drift*.05),.8,.6]),bt(B[Nt],Q,Z,nn,qe&1,2);let o=Math.max(1,Math.ceil(n/.0175));for(let e=0;e<o;e++)xt(n/o,St());for(let e=0;e<h;e++)K[e*4]=ot[e],K[e*4+1]=st[e],K[e*4+2]=ct[e];f.activeTexture(f.TEXTURE0+8),f.bindTexture(f.TEXTURE_2D,O),f.texSubImage2D(f.TEXTURE_2D,0,0,0,p,m,f.RGBA,f.FLOAT,K),f.activeTexture(f.TEXTURE0),gn(r,n,t.scale,t.hueShift),S.upload(),w.drawInstanced(k,x.patch,Ie,6,h,{clear:!0,additive:!0}),f.activeTexture(f.TEXTURE0+9),f.generateMipmap(f.TEXTURE_2D),f.activeTexture(f.TEXTURE0),_n(H),w.draw(We,x.haze,[H.depth,D]),E(11,H.depth),w.use(x.beam),f.uniform2f(x.beam.loc(`uSize`),We.w,We.h),w.drawInstanced(We,x.beam,Ie,6,h/4,{additive:!0}),w.draw(Ge,x.light,[H.g0,H.g1,H.depth,We.tex]),Ke=1-Ke;let s=Be[Ke];w.draw(s,x.taa,[Ge.tex,Be[1-Ke].tex]),Je=!0,$().aperture&&(w.draw(Ve,x.half,[s.tex]),w.draw(He,x.dof,[Ve.tex])),w.use(x.first),f.uniform2f(x.first.loc(`uPx`),.5/U[0].w,.5/U[0].h),w.draw(U[0],x.first,[s.tex]);for(let e=1;e<U.length;e++)w.draw(U[e],x.down,[U[e-1].tex]);for(let e=ze.length-1;e>=0;e--)w.draw(ze[e],x.up,[(ze[e+1]??U[e+1]).tex,U[e].tex]);w.use(x.flare),f.uniform1f(x.flare.loc(`uStep`),1),w.draw(Ue[0],x.flare,[U[1].tex]),f.uniform1f(x.flare.loc(`uStep`),5),w.draw(Ue[1],x.flare,[Ue[0].tex]),w.draw(null,x.final,[s.tex,He.tex,ze[0].tex,Ue[1].tex])},dispose(){for(let e of Le)c(f,e);tt(),c(f,k);for(let e of Pe)f.deleteBuffer(e);f.deleteTexture(D),f.deleteTexture(O)}})};export{Le as default};