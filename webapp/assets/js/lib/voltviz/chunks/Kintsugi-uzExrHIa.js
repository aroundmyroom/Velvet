import{i as e,n as t,r as n,t as r}from"./audio-CgCPTcQb.js";import{a as i,n as a,r as o,t as s}from"./webgl2-Ddm7xMPO.js";var c=1024,l=.075,u=`
layout(std140) uniform U {
  vec4 view;   // half width, half height (plate units at zoom 1), units per px, zoom
  vec4 cam;    // pan x, y, roll, perspective
  vec4 ext;    // map half width, half height, units per map texel, crazing 0..1
  vec4 t;      // time, slow phase, pulse, drop
  vec4 au;     // kick, snare, hat, bass
  vec4 tone;   // glaze 0 celadon - 0.5 ink - 1 oxblood, -, brightness, extra gold width
  vec4 light;  // towards the light x, y; slope of the light; intensity
  vec4 pour;   // active, front y, -, ripple phase
  vec4 sweep;  // snare sweep: x, y, radius, amount
  vec4 plate;  // plate centre x, y, energy, hue turn (radians)
  vec4 wave[4];// shock waves: x, y, radius, amount
  vec4 spec[6];// 24 spectrum bars 0..1
  vec4 fin;    // exposure, bloom, grain, -
  vec4 res;    // canvas w, h, scene w, h
} u;
`,d=88,f=`
const float TAU = 6.2831853;
const float REACH = ${l.toFixed(4)};
float hash21(vec2 p) { vec3 a = fract(vec3(p.xyx) * 0.1031); a += dot(a, a.yzx + 33.33); return fract((a.x + a.y) * a.z); }
vec2 hash22(vec2 p) { return vec2(hash21(p), hash21(p + 41.7)); }
mat2 rot2(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p), w = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), w.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), w.x), w.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { v += a * vnoise(p); p = rot2(0.63) * p * 2.07 + vec2(3.1, 7.7); a *= 0.5; }
  return v;
}
`,p=`
vec2 mapUv(vec2 q) { return vec2(q.x / u.ext.x * 0.5 + 0.5, 0.5 - q.y / u.ext.y * 0.5); }
vec2 unmap(vec2 uv) { return vec2((uv.x - 0.5) * 2.0 * u.ext.x, (0.5 - uv.y) * 2.0 * u.ext.y); }
`,m=s+u+f+p+`
// distance to the border of a jittered cell pattern
float cells(vec2 p) {
  vec2 ip = floor(p), fp = fract(p);
  vec2 near = vec2(0.0); float best = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 g = vec2(float(x), float(y));
    vec2 d = g + hash22(ip + g) - fp;
    float l = dot(d, d);
    if (l < best) { best = l; near = d; }
  }
  float b = 9.0;
  for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
    vec2 g = vec2(float(x), float(y));
    vec2 d = g + hash22(ip + g) - fp;
    vec2 e = d - near;
    if (dot(e, e) > 1e-4) b = min(b, dot(0.5 * (near + d), normalize(e)));
  }
  return b;
}

uniform float seed;
void main() {
  vec2 p = unmap(vUv);
  vec2 s = p + seed * vec2(17.3, 9.1);
  // the warp that makes straight cuts into cracks: a lazy bend, a wander and a fine jag
  vec2 w = (vec2(vnoise(s * 1.7), vnoise(s * 1.7 + 31.0)) - 0.5) * 0.15
         + (vec2(vnoise(s * 6.3 + 5.0), vnoise(s * 6.3 + 57.0)) - 0.5) * 0.034
         + (vec2(vnoise(s * 27.0 + 3.0), vnoise(s * 27.0 + 71.0)) - 0.5) * 0.0085
         + (vec2(vnoise(s * 80.0), vnoise(s * 80.0 + 19.0)) - 0.5) * 0.0024;
  vec2 c = s + (vec2(vnoise(s * 5.0 + 11.0), vnoise(s * 5.0 + 83.0)) - 0.5) * 0.16
             + (vec2(vnoise(s * 21.0), vnoise(s * 21.0 + 13.0)) - 0.5) * 0.022;
  float c1 = cells(rot2(0.4) * c * vec2(4.4, 5.6)) / 5.0;
  float c2 = cells(rot2(1.1) * c * vec2(12.5, 10.5) + 7.0) / 11.5;
  fragColor = vec4(w, c1, c2);
}
`,h=s+u+f+p+`
uniform float seed;
void main() {
  vec2 s = unmap(vUv) + seed * vec2(17.3, 9.1);
  vec2 f = vec2(fbm(s * 0.9 + 2.0), fbm(s * 0.9 + 19.0));
  float thick = fbm(s * vec2(1.6, 1.2) + f * 1.6);
  float start = clamp(fbm(s * 1.5 + 40.0) * 1.5 - 0.22 + 0.12 * (vnoise(s * 9.0) - 0.5), 0.0, 1.0);
  float field = fbm(s * 1.05 + f * 2.2 + 90.0);
  float wavy = (vnoise(s * 6.0) * 1.2 + vnoise(s * 15.0) * 0.8 + vnoise(s * 44.0) * 0.55) - 1.27; // slope
  fragColor = vec4(thick, start, field, wavy);
}
`,g=s+u+f+p+`
uniform float seed;
void main() {
  vec2 p = unmap(vUv) + seed * vec2(17.3, 9.1);
  vec2 cg = p * 17.0, ci = floor(cg), co = hash22(ci + 7.0);
  float big = hash21(ci + 3.0); big *= big * big;
  float speck = step(0.62, hash21(ci)) * smoothstep(1.0, 0.45, length(fract(cg) - 0.2 - 0.6 * co) / (0.025 + 0.085 * big));
  float tone = (0.94 + 0.12 * vnoise(rot2(0.7) * p * vec2(60.0, 41.0))) * (1.0 - 0.7 * speck);
  float width = 0.0062 * (vnoise(p * 10.0) - 0.5) + 0.0024 * (vnoise(p * 37.0) - 0.5);
  vec2 g = p * 46.0;
  vec2 slope = (vnoise(g) - vec2(vnoise(g + vec2(0.7, 0.0)), vnoise(g + vec2(0.0, 0.7)))) * 0.15;
  g = p * vec2(150.0, 210.0);
  slope += (vec2(vnoise(g), vnoise(g + 37.0)) - 0.5) * 0.07; // burnished powder
  fragColor = vec4(tone, width * 100.0, slope);
}
`,_=u+`
layout(location = 0) in vec4 seg;  // a, b
layout(location = 1) in vec4 att;  // half width, margin around it; seam: 1 crack / 2 gold, half width at b; heat: x, y
out vec2 vP;
flat out vec4 vSeg;
flat out vec4 vAtt;
void main() {
  vec2 d = seg.zw - seg.xy;
  float l = length(d);
  vec2 t = l > 1e-5 ? d / l : vec2(1.0, 0.0);
  vec2 n = vec2(-t.y, t.x);
  vec2 c = vec2(gl_VertexID == 1 || gl_VertexID == 3 || gl_VertexID == 4 ? 1.0 : 0.0,
                gl_VertexID == 2 || gl_VertexID == 4 || gl_VertexID == 5 ? 1.0 : 0.0);
  float r = att.x + att.y;
  vec2 q = mix(seg.xy - t * r, seg.zw + t * r, c.x) + n * r * (c.y * 2.0 - 1.0);
  vP = q;
  vSeg = seg;
  vAtt = att;
  gl_Position = vec4(q / u.ext.xy * vec2(1.0, FLIP_Y), 0.0, 1.0);
}
`,v=`
in vec2 vP;
flat in vec4 vSeg;
flat in vec4 vAtt;
out vec4 fragColor;
float capsule() {
  vec2 pa = vP - vSeg.xy, ba = vSeg.zw - vSeg.xy;
  return length(pa - ba * clamp(dot(pa, ba) / max(dot(ba, ba), 1e-9), 0.0, 1.0));
}
`,ee=v+`
const float REACH = ${l.toFixed(4)};
void main() {
  vec2 ba = vSeg.zw - vSeg.xy;
  float t = clamp(dot(vP - vSeg.xy, ba) / max(dot(ba, ba), 1e-9), 0.0, 1.0);
  float d = min(capsule() - mix(vAtt.x, vAtt.w, t), REACH);
  fragColor = vAtt.z < 1.5 ? vec4(d, REACH, 0.0, 1.0) : vec4(REACH, d, 0.0, 1.0);
}
`,y=u+`
layout(location = 0) in vec4 seg;
layout(location = 1) in vec4 att;  // half width, size, roundness, -
out vec2 vP;
flat out vec4 vSeg;
flat out vec4 vAtt;
void main() {
  vec2 c = vec2(gl_VertexID == 1 || gl_VertexID == 3 || gl_VertexID == 4 ? 1.0 : -1.0,
                gl_VertexID == 2 || gl_VertexID == 4 || gl_VertexID == 5 ? 1.0 : -1.0);
  vP = c * att.y;
  vSeg = seg;
  vAtt = att;
  gl_Position = vec4((seg.xy + vP) / u.ext.xy * vec2(1.0, FLIP_Y), 0.0, 1.0);
}
`,b=`
in vec2 vP;
flat in vec4 vSeg;
flat in vec4 vAtt;
out vec4 fragColor;
const float REACH = ${l.toFixed(4)};
float ray(float a) { vec2 d = vec2(cos(a), sin(a)); return length(vP - d * max(dot(vP, d), 0.0)); }
void main() {
  float r = length(vP);
  if (r > vAtt.y) discard;
  float a = ray(vSeg.z), b = ray(vSeg.w);
  float k = vAtt.z * smoothstep(vAtt.y, vAtt.y * 0.15, r) + 1e-5;
  float h = max(k - abs(a - b), 0.0) / k;
  fragColor = vec4(REACH, min(min(a, b) - h * h * k * 0.25 - vAtt.x, REACH), 0.0, 1.0);
}
`,te=v+`
void main() {
  float d = max(capsule() - vAtt.x, 0.0) / vAtt.y;
  float f = clamp(1.0 - d, 0.0, 1.0);
  fragColor = vec4(vAtt.zw * f * f, 0.0, 1.0);
}
`,ne=`in vec2 vUv;
out vec4 fragColor;
void main() { fragColor = vec4(0.0); }
`,re=u+`
layout(location = 0) in vec3 vtx; // position, shard id
flat out float vId;
void main() {
  vId = vtx.z;
  gl_Position = vec4(vtx.xy / u.ext.xy * vec2(1.0, FLIP_Y), 0.0, 1.0);
}
`,ie=`flat in float vId;
out vec4 fragColor;
void main() { fragColor = vec4(vId, 0.0, 0.0, 1.0); }
`,ae=`
float band(float d, float w) { d /= w; return exp(-d * d); }
// how far the gold reaches (negative: inside gold); grow widens it per shard, brush varies it
float goldDist(float dG, float grow, float open, float brush) {
  if (dG > REACH * 0.98 && grow <= REACH * 0.8) return dG;
  float near = smoothstep(REACH, 0.0, dG);
  return dG - (dG < REACH * 0.98 || grow > REACH * 0.8 ? grow : 0.0) - (u.tone.w + brush * 0.01 - 0.0020 * open) * near;
}
float excite(vec2 q, float heat) {
  float e = heat;
  for (int i = 0; i < 4; i++) {
    vec4 w = u.wave[i];
    if (w.w > 0.015) { e += w.w * 0.85 * band(length(q - w.xy) - w.z, 0.11 + 0.10 * w.z); }
  }
  float r = length(q - u.sweep.xy);
  e += u.sweep.w * (0.9 * band(r - u.sweep.z, 0.24) + 0.16);
  return e;
}
vec3 molten(float e) {
  e = max(e, 0.0);
  return mix(vec3(1.0, 0.17, 0.012), vec3(1.0, 0.46, 0.10), smoothstep(0.2, 1.3, e)) * e * e * (0.7 + 1.2 * e);
}
`,oe=s+u+f+p+ae+`
uniform sampler2D seamT;
uniform sampler2D heatT;
uniform highp sampler2D idT;
uniform highp sampler2D dataT;
uniform sampler2D glazeC;
void main() {
  vec2 q = unmap(vUv);
  float dG = textureLod(seamT, vUv, 0.0).g;
  int id = int(texelFetch(idT, ivec2(vUv * vec2(textureSize(idT, 0))), 0).r + 0.5);
  float d = goldDist(dG, texelFetch(dataT, ivec2(id, 1), 0).y, texelFetch(dataT, ivec2(id, 2), 0).y,
    textureLod(glazeC, vUv, 0.0).y);
  float m = smoothstep(0.006, -0.004, d);
  fragColor = vec4(m > 0.0 ? molten(min(excite(q, textureLod(heatT, vUv, 0.0).r), 1.35)) * m : vec3(0.0), 1.0);
}
`,se=s+u+p+`
uniform highp sampler2D idT;
uniform highp sampler2D dataT;
void main() {
  int id = int(texelFetch(idT, ivec2(vUv * vec2(textureSize(idT, 0))), 0).r + 0.5);
  vec4 a = texelFetch(dataT, ivec2(id, 0), 0), b = texelFetch(dataT, ivec2(id, 1), 0);
  fragColor = vec4(b.x + dot(a.zw, unmap(vUv) - a.xy) - (1.0 - b.w) * 0.12, 0.0, 0.0, 1.0);
}
`,x=s+`
uniform sampler2D src;
vec3 tap(vec2 uv) { return textureLod(src, uv, 0.0).rgb; }
vec3 box4(vec2 uv) {
  vec2 px = 1.0 / vec2(textureSize(src, 0));
  return (tap(uv + px * vec2(-1.0, -1.0)) + tap(uv + px * vec2(1.0, -1.0))
        + tap(uv + px * vec2(-1.0, 1.0)) + tap(uv + px * vec2(1.0, 1.0))) * 0.25;
}
vec3 blur(vec2 uv, vec2 dir) {
  vec2 px = dir / vec2(textureSize(src, 0));
  return tap(uv) * 0.2270 + (tap(uv + px * 1.3846) + tap(uv - px * 1.3846)) * 0.3162
       + (tap(uv + px * 3.2308) + tap(uv - px * 3.2308)) * 0.0703;
}
`,ce=e=>`${x}void main() { fragColor = vec4(${e}, 1.0); }\n`,le=`${x}void main() { vec3 c = min(box4(vUv), 12.0); float l = max(c.r, max(c.g, c.b)); fragColor = vec4(c * smoothstep(0.55, 1.8, l), 1.0); }\n`,ue=s+u+f+p+ae+`
uniform sampler2D seamT;
uniform sampler2D heatT;
uniform highp sampler2D idT;
uniform highp sampler2D dataT;
uniform sampler2D glazeA;
uniform sampler2D glazeB;
uniform sampler2D nextA;
uniform sampler2D nextB;
uniform sampler2D glow1;
uniform sampler2D glow2;
uniform sampler2D heightT;
uniform sampler2D glazeC;
uniform sampler2D nextC;

vec2 toPlate(vec2 s) {
  s /= 1.0 - u.cam.w * s.y / u.view.y;
  return rot2(u.cam.z) * s / u.view.w + u.cam.xy;
}

float box(vec2 p, vec2 b, float soft) {
  vec2 d = abs(p) - b;
  return smoothstep(soft, -soft, length(max(d, 0.0)) + min(max(d.x, d.y), 0.0));
}
// The studio around the plate, looked up by the direction a ray leaves the surface in:
// a large window low on the light's side, a cold strip opposite, darkness between.
vec3 studio(vec2 r, float rough) {
  vec2 l = u.light.xy;
  vec2 q = vec2(dot(r, l), dot(r, vec2(-l.y, l.x)));
  float s = 0.085 + rough * 0.45;
  float win = box(q - vec2(0.60, 0.02), vec2(0.20, 0.34), s);
  win *= 1.0 - 0.75 * (1.0 - smoothstep(0.006, 0.02 + s * 0.8, abs(q.y - 0.02))) * smoothstep(0.3, 0.0, rough);
  float strip = box(q - vec2(-0.62, -0.1), vec2(0.035, 0.5), s * 0.8);
  vec3 c = vec3(0.86, 0.94, 1.0) * win * 2.7 + vec3(0.42, 0.62, 0.9) * strip * 1.1;
  float sky = smoothstep(-0.25, 0.75, q.x);
  c += vec3(0.05, 0.055, 0.065) + vec3(0.33, 0.34, 0.34) * sky * sky;
  return c * u.light.w;
}

struct Shard { vec2 c; vec2 tilt; float lift; float grow; float kind; float there; float seed; float open; };
Shard shard(int id) {
  vec4 a = texelFetch(dataT, ivec2(id, 0), 0), b = texelFetch(dataT, ivec2(id, 1), 0), c = texelFetch(dataT, ivec2(id, 2), 0);
  return Shard(a.xy, a.zw, b.x, b.y, b.z, b.w, c.x, c.y);
}
int shardAt(vec2 q) { return int(texelFetch(idT, ivec2(clamp(mapUv(q), 0.0, 0.9999) * vec2(textureSize(idT, 0))), 0).r + 0.5); }
float spectrum(float x) {
  x = clamp(x, 0.0, 1.0) * 23.0;
  int i = int(x); int j = min(i + 1, 23);
  return mix(u.spec[i / 4][i % 4], u.spec[j / 4][j % 4], smoothstep(0.0, 1.0, fract(x)));
}

// the painted shards of other pots; returns the colour, a = how matte it is
vec3 foreign(float kind, vec2 p, float seed, float px) {
  p = rot2(seed * TAU) * p;
  float aa = px * 1.2;
  if (kind < 1.5) { // blue and white: overlapping waves (seigaiha)
    vec2 g = p * 13.0;
    float best = 9.0;
    for (int k = 0; k < 3; k++) {
      float row = floor(g.y * 2.0) - float(k) + 1.0;
      vec2 c = vec2((floor(g.x - 0.5 * mod(row, 2.0)) + 0.5) + 0.5 * mod(row, 2.0), row * 0.5);
      float r = length(g - c);
      if (r < 0.56 && g.y > c.y - 0.02) { best = r; }
    }
    float w = abs(fract(best * 5.4) - 0.5) / 5.4;
    float line = smoothstep(0.018 + aa * 13.0, 0.018, 0.092 - w - 0.028);
    return mix(vec3(0.30, 0.33, 0.33), vec3(0.010, 0.030, 0.15), line * 0.92);
  }
  if (kind < 2.5) { // cream slip with iron brushwork
    float b = vnoise(vec2(p.x * 11.0, p.y * 70.0)) * 0.6 + 0.4 * vnoise(p * 9.0);
    float stroke = smoothstep(0.10, 0.02, abs(p.y * 5.0 + 0.35 * sin(p.x * 11.0 + seed * 9.0)) - 0.10);
    return mix(vec3(0.28, 0.215, 0.13), vec3(0.045, 0.018, 0.010), stroke * smoothstep(0.25, 0.6, b));
  }
  if (kind < 3.5) { // turquoise
    return mix(vec3(0.006, 0.07, 0.085), vec3(0.03, 0.17, 0.16), vnoise(p * 8.0));
  }
  // indigo with a white hemp-leaf grid (asanoha)
  vec2 g = p * 17.0; float l = 1.0;
  for (int k = 0; k < 6; k++) {
    vec2 d = vec2(cos(float(k) * TAU / 12.0), sin(float(k) * TAU / 12.0));
    float per = k % 2 == 0 ? 1.0 : 0.57735;
    l = min(l, abs(fract(dot(g, d) / per + 0.5) - 0.5) * per);
  }
  return mix(vec3(0.02, 0.03, 0.11), vec3(0.26, 0.29, 0.34), smoothstep(0.035 + aa * 11.0, 0.03, l) * 0.8);
}

float pourDist(vec2 p) { // > 0 where the new glaze has arrived
  float x = p.x * 1.3 + u.pour.w * 0.1;
  float f = (vnoise(vec2(x * 1.3, 3.0)) - 0.5) * 0.5 + (vnoise(vec2(x * 4.2, 9.0)) - 0.5) * 0.24
          + 0.05 * sin(p.x * 3.0 + u.pour.w);
  return p.y - u.pour.y + f;
}

void main() {
  vec2 s = vec2((vUv.x - 0.5) * 2.0 * u.view.x, (0.5 - vUv.y) * 2.0 * u.view.y);
  vec2 p = toPlate(s);
  float px = u.view.z / u.view.w;
  vec2 muv = mapUv(p);

  // which plate: the old one or the glaze that is pouring over it
  float pd = u.pour.x > 0.0 ? pourDist(p) : -1.0;
  bool fresh = pd > 0.0;
  vec4 ga = fresh ? textureLod(nextA, muv, 0.0) : textureLod(glazeA, muv, 0.0);
  vec4 gb = fresh ? textureLod(nextB, muv, 0.0) : textureLod(glazeB, muv, 0.0);
  vec2 muv2 = mapUv(p.yx * vec2(-1.0, 1.0) * 0.7 + 0.13); // the other axis of the waviness
  float wavy2 = textureLod(glazeB, muv2, 0.0).w;
  vec2 q = p + ga.xy;
  vec2 quv = mapUv(q);
  float tone = fresh ? textureLod(nextC, muv, 0.0).x : textureLod(glazeC, muv, 0.0).x;
  vec4 brush = textureLod(glazeC, quv, 0.0);

  // seams: distances and their direction
  vec2 seam = vec2(REACH), grad = vec2(0.0), gradC = vec2(0.0);
  float dG = REACH;
  Shard sh = Shard(q, vec2(0.0), 0.0, 0.0, 0.0, 1.0, 0.5, 0.0);
  vec2 hot = vec2(0.0);
  if (!fresh) {
    seam = textureLod(seamT, quv, 0.0).rg;
    sh = shard(shardAt(q));
    dG = goldDist(seam.g, sh.grow, sh.open, brush.y);
    if (seam.r < 0.026 || dG < px) { // slopes matter only at the broken edges and on the gold
      vec2 e = vec2(1.4 * max(u.ext.z, px), 0.0);
      vec2 x1 = textureLod(seamT, mapUv(q + e.xy), 0.0).rg, x0 = textureLod(seamT, mapUv(q - e.xy), 0.0).rg;
      vec2 y1 = textureLod(seamT, mapUv(q + e.yx), 0.0).rg, y0 = textureLod(seamT, mapUv(q - e.yx), 0.0).rg;
      grad = vec2(x1.g - x0.g, y1.g - y0.g) / (2.0 * e.x);
      gradC = vec2(x1.r - x0.r, y1.r - y0.r) / (2.0 * e.x);
    }
    hot = textureLod(heatT, quv, 0.0).rg;
  }
  float gold = smoothstep(px, -px, dG);
  float gap = seam.r - 0.0045 * sh.open;         // loose shards stand apart
  float fissure = smoothstep(px, -px, gap) * step(seam.r, REACH * 0.98);

  // --- the surface: slope = gradient of its height -------------------------------------------
  vec2 rp = p - u.plate.xy;
  float r = length(rp) + 1e-4;
  vec2 rd = rp / r;
  float fog = clamp(gb.x, 0.0, 1.0);
  // thrown on a wheel: a shallow dish, a step where the well begins, faint finger rings
  vec2 slope = rd * (0.045 * r + 0.30 * band(r - 1.42, 0.10) - 0.13 * band(r - 1.66, 0.08)
    + 0.006 * sin(r * 74.0 + fog * 5.0));
  slope += vec2(gb.w, wavy2) * 0.016;
  // shock waves in the glaze
  float ring = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 w = u.wave[i];
    if (w.w > 0.015) {
      vec2 d = q - w.xy; float l = length(d) + 1e-4; float x = (l - w.z) / (0.05 + 0.05 * w.z);
      float a = w.w * exp(-x * x);
      slope += d / l * a * x * 0.20;
      ring += a;
    }
  }
  slope += sh.tilt;
  float edge = fresh ? 1.0 : smoothstep(0.0, 0.016, gap);
  slope -= gradC * (1.0 - edge) * 0.22 * (1.0 - gold) * step(seam.r, REACH * 0.98); // rounded shard edges
  float rim = 0.0;
  if (u.pour.x > 0.0 && fresh) { // the thick lip of the pouring glaze
    rim = exp(-pd * 11.0);
    slope += vec2(0.25 * (vnoise(vec2(p.x * 6.0, 4.0)) - 0.5), 1.0) * rim * 0.42 + vec2(0.0, 0.05 * sin(pd * 26.0 - u.pour.w * 3.0)) * exp(-pd * 3.0);
  }

  // --- light ---------------------------------------------------------------------------------
  vec2 L = u.light.xy;
  float shade = 1.0;
  if (!fresh) {
    float h0 = sh.lift + dot(sh.tilt, q - sh.c) - (1.0 - sh.there) * 0.12;
    float occ = 0.0;
    float jit = hash21(floor(vUv * u.res.zw)) * 0.35 + 0.75;
    for (int i = 1; i <= 4; i++) {
      float st = 0.0048 * float(i * i) * jit + 0.003;
      occ = max(occ, (1.0 - 0.13 * float(i)) * smoothstep(0.0, 0.016, textureLod(heightT, mapUv(q + L * st), 0.0).r - h0 - st * u.light.z));
    }
    shade = 1.0 - 0.82 * occ;
  }
  if (u.pour.x > 0.0 && !fresh) shade *= 0.35 + 0.65 * smoothstep(0.0, 0.16, -pd);
  vec3 n = normalize(vec3(-slope, 1.0));
  vec3 ld = normalize(vec3(L, u.light.z * 1.5));
  float dif = max(dot(n, ld), 0.0);
  vec2 refl = s * 0.36 - 2.0 * slope;
  float graze = min(length(s) * 0.30 + length(slope) * 0.8, 1.0);
  float fres = 0.052 + 0.22 * graze * graze * graze;

  // --- glaze ---------------------------------------------------------------------------------
  float fld = gb.z + 0.42 * (sh.seed - 0.5);
  // one way from celadon through ink to oxblood, so green and red never mix to mud
  float way = clamp(u.tone.x + (fld - 0.5) * 0.34, 0.0, 1.0);
  float deep = smoothstep(0.2, 0.8, fog);
  vec3 cel = mix(vec3(0.030, 0.078, 0.052), vec3(0.005, 0.021, 0.016), deep);
  vec3 inkc = mix(vec3(0.010, 0.018, 0.032), vec3(0.0015, 0.003, 0.008), deep);
  vec3 oxc = mix(vec3(0.130, 0.0070, 0.0045), vec3(0.028, 0.0008, 0.0012), deep);
  vec3 glaze = mix(mix(cel, inkc, smoothstep(0.12, 0.50, way)), oxc, smoothstep(0.50, 0.88, way));
  // the spectrum lights the finger rings from within
  float sv = spectrum(r / 1.95);
  glaze *= 1.0 + sv * (0.42 + 0.22 * band(fract(r * 9.0 - 0.35 * fog) - 0.5, 0.28)) * u.tone.z;
  glaze *= tone * (0.80 + 0.40 * sh.seed);

  bool other = sh.kind > 0.5 && sh.kind < 4.5 && !fresh;
  if (other) glaze = foreign(sh.kind, q - sh.c, sh.seed, px);

  // crazing: opens where the glaze is under most tension, and glints while it does
  float front = u.ext.w * 1.25 - gb.y - (other ? 0.2 : 0.0);
  float w1 = smoothstep(0.0, 0.22, front), w2 = smoothstep(0.18, 0.5, front);
  if (fresh) { w1 = 0.0; w2 = 0.0; }
  float cl = max(smoothstep(0.0011 + px * 0.9, 0.0002, ga.z) * w1, smoothstep(0.0008 + px * 0.8, 0.0, ga.w) * w2 * 0.7);
  float creep = cl * (0.05 + 1.1 * band(front - 0.12, 0.13) );
  glaze = mix(glaze, glaze * 0.28 + vec3(0.006, 0.004, 0.002), cl * 0.75);

  // the lamp stands low on one side: the plate falls off into the dark
  float fall = mix(0.42, 1.25, smoothstep(-1.7, 1.5, dot(s, L)));
  vec3 col = glaze * (dif * 2.6 * fall * u.light.w * vec3(1.0, 0.95, 0.86) + 0.16 * vec3(0.95, 1.0, 1.0)) * shade;
  float gloss = 1.0 - 0.55 * cl;
  col += studio(refl, 0.0) * fres * gloss * mix(0.45, 1.0, shade) * edge;
  col += vec3(0.95, 0.85, 0.62) * creep * u.au.z * 0.13 * (0.35 + shade);
  if (rim > 0.0) col += glaze * rim * 1.2;

  // the broken edge shows the pale clay under the glaze; below it the gap is dark
  if (!fresh) {
    float chip = smoothstep(0.0035 + 0.0015 + 0.02 * brush.z, 0.0, gap) * (1.0 - fissure) * step(seam.r, REACH * 0.98);
    float lit = 0.35 + 0.9 * max(dot(gradC, -L), 0.0);
    col = mix(col, vec3(0.30, 0.25, 0.19) * lit * shade * u.light.w, chip * (0.25 + 0.6 * sh.open));
    col = mix(col, vec3(0.004, 0.003, 0.003), fissure);
    // hairlines that heal by themselves
    float hair = smoothstep(0.12, 0.5, hot.g);
    col = mix(col, col * 0.12, hair * 0.85);
    col += vec3(1.0, 0.62, 0.28) * smoothstep(0.62, 1.0, hot.g) * 0.8;
    // an empty place: the dark lacquer bed under a lost shard
    float hole = (1.0 - sh.there) * (1.0 - fissure);
    float depth = smoothstep(0.0, 0.03, seam.r);
    col = mix(col, vec3(0.016, 0.006, 0.004) * (0.4 + depth) + studio(refl * 1.6 + 0.2, 0.25) * 0.008, smoothstep(0.1, 0.8, hole));
  }

  vec3 g1 = fresh ? vec3(0.0) : textureLod(glow1, quv, 0.0).rgb;
  // --- light of the molten gold on the glaze ---------------------------------------------------
  if (!fresh) {
    vec3 g2 = textureLod(glow2, quv, 0.0).rgb;
    vec3 around = g1 * 0.45 + g2 * 0.9;
    col += around * (glaze * 3.2 + 0.020) * (0.4 + 0.6 * edge) * (1.0 - fissure);
  }

  // --- gold ------------------------------------------------------------------------------------
  if (gold > 0.0) {
    float in1 = clamp(-dG / 0.0085, 0.0, 1.0);
    vec2 gd = length(grad) > 0.2 ? normalize(grad) : vec2(0.0);
    vec2 gs = gd * (1.0 - in1) * -0.95 + sh.tilt * 0.6;   // a raised bead, flat inside
    gs += brush.zw;
    vec3 gn = normalize(vec3(-gs, 1.0));
    vec3 tint = mix(vec3(0.95, 0.50, 0.13), vec3(1.0, 0.62, 0.23), 0.5 + brush.y * 1.4);
    vec3 metal = studio(s * 0.36 - 2.0 * gs, 0.12) * 0.62 + pow(max(dot(gn, ld), 0.0), 2.6) * 0.46 * u.light.w + 0.010;
    metal *= tint * mix(0.55, 1.0, shade);
    float e = min(excite(q, hot.r), 1.35);
    metal += molten(e) * (0.75 + 0.5 * in1) + tint * g1 * 0.5;
    // the lacquer line under the edge of the gold
    col *= 1.0 - 0.5 * smoothstep(0.010, 0.0, dG);
    col = mix(col, metal, gold);
  } else {
    col *= 1.0 - 0.45 * smoothstep(0.007, 0.0, dG) * (fresh ? 0.0 : 1.0);
  }
  col += vec3(1.0, 0.85, 0.6) * ring * 0.012;
  fragColor = vec4(max(col, 0.0), 1.0);
}
`,de=u+`
layout(location = 0) in vec4 pos;  // x, y, size, brightness
layout(location = 1) in vec4 att;  // angle, stretch, chip 0..1, defocus
out vec2 vQ;
flat out vec4 vA;
void main() {
  vec2 c = vec2(gl_VertexID == 1 || gl_VertexID == 3 || gl_VertexID == 4 ? 1.0 : -1.0,
                gl_VertexID == 2 || gl_VertexID == 4 || gl_VertexID == 5 ? 1.0 : -1.0);
  vQ = c;
  vA = vec4(pos.w, att.yzw);
  float ca = cos(att.x), sa = sin(att.x);
  vec2 o = mat2(ca, sa, -sa, ca) * (c * vec2(1.0 + att.y, 1.0)) * pos.z;
  gl_Position = vec4((pos.xy + o) / u.view.xy * vec2(1.0, FLIP_Y), 0.0, 1.0);
}
`,fe=`
in vec2 vQ;
flat in vec4 vA;
out vec4 fragColor;
void main() {
  float r = dot(vQ, vQ);
  if (r > 1.0) discard;
  float f = mix((1.0 - r) * (1.0 - r), 0.35 * smoothstep(1.0, 0.8, r) * (0.7 + 0.6 * r), vA.w);
  fragColor = vec4(mix(vec3(1.0, 0.60, 0.22), vec3(0.75, 0.72, 0.66), vA.z) * f * vA.x, 1.0);
}
`,pe=s+u+f+`
uniform sampler2D sceneT;
uniform sampler2D bloom1;
uniform sampler2D bloom2;
vec3 film(vec3 x) { // a soft shoulder that keeps the hue of bright gold
  x = max(x, 0.0);
  float m = max(x.r, max(x.g, x.b)) + 1e-5;
  vec3 a = (x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14);
  float k = (m * (2.51 * m + 0.03)) / (m * (2.43 * m + 0.59) + 0.14);
  return clamp(mix(a, x / m * k, 0.45), 0.0, 1.0);
}
void main() {
  vec2 c = vUv - 0.5;
  vec3 col = textureLod(sceneT, vUv, 0.0).rgb;
  col += u.fin.y * (textureLod(bloom1, vUv, 0.0).rgb * 0.30 + textureLod(bloom2, vUv, 0.0).rgb * 0.45);
  col *= u.fin.x * (1.0 - 0.62 * smoothstep(0.16, 0.95, dot(c, c) * 2.3));
  col = film(col);
  col = pow(col, vec3(1.0 / 2.2));
  if (u.plate.w != 0.0) { // hue setting: turn around the grey axis
    float ca = cos(u.plate.w), sa = sin(u.plate.w); vec3 k = vec3(0.57735);
    col = col * ca + cross(k, col) * sa + k * dot(k, col) * (1.0 - ca);
  }
  float g = hash21(floor(vUv * u.res.xy) + fract(u.t.x * 5.17) * 713.0) - 0.5;
  col += g * u.fin.z * (0.5 + col);
  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;function me(e){return()=>{e=e+0x6d2b79f5|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}var S=(e,t,n)=>Math.min(n,Math.max(t,e)),C=(e,t,n)=>t+(n-t)*e();function he(e,t,n){let r=[],i=e=>n[0]*(e[1]-t[1])-n[1]*(e[0]-t[0]);for(let t=0;t<e.length;t++){let n=e[t],a=e[(t+1)%e.length],o=i(n),s=i(a);if(o>=0&&r.push(n),o>0&&s<0||o<0&&s>0){let e=o/(o-s);r.push([n[0]+(a[0]-n[0])*e,n[1]+(a[1]-n[1])*e])}}return r}function ge(e){let t=0,n=0,r=0;for(let i=0;i<e.length;i++){let a=e[i],o=e[(i+1)%e.length],s=a[0]*o[1]-o[0]*a[1];t+=s,n+=(a[0]+o[0])*s,r+=(a[1]+o[1])*s}if(Math.abs(t)<1e-9)return{c:e[0]??[0,0],area:0,inr:0};let i=[n/(3*t),r/(3*t)],a=9;for(let t=0;t<e.length;t++){let n=e[t],r=e[(t+1)%e.length],o=Math.hypot(r[0]-n[0],r[1]-n[1]);o>1e-6&&(a=Math.min(a,Math.abs((r[0]-n[0])*(i[1]-n[1])-(r[1]-n[1])*(i[0]-n[0]))/o))}return{c:i,area:Math.abs(t)/2,inr:a}}function _e(e,t,n){let r=1/0,i=0,a=0;for(let o=0;o<e.length;o++){let s=e[o],c=e[(o+1)%e.length],l=c[0]-s[0],u=c[1]-s[1],d=n[0]*u-n[1]*l;if(Math.abs(d)<1e-9)continue;let f=((s[0]-t[0])*u-(s[1]-t[1])*l)/d,p=((s[0]-t[0])*n[1]-(s[1]-t[1])*n[0])/d;f>1e-6&&p>=-1e-6&&p<=1+1e-6&&f<r&&(r=f,i=Math.atan2(u,l),a=Math.min(p,1-p)*Math.hypot(l,u))}return[r,i,a]}function ve(e,t){for(let n=0;n<e.length;n++){let r=e[n],i=e[(n+1)%e.length];if((i[0]-r[0])*(t[1]-r[1])-(i[1]-r[1])*(t[0]-r[0])<-1e-9)return!1}return!0}var ye=3686400,be=.8,xe=144e4,Se=299e4,Ce=1.2,we=430,Te=6.5,Ee=260,De=4096,Oe=5.5,ke=async({container:s})=>{let u=await i(s,`kintsugi`,{glazeA:{fs:m},glazeB:{fs:h},glazeC:{fs:g},seam:{vs:_,fs:ee},pool:{vs:y,fs:b},heat:{vs:_,fs:te},fade:{fs:ne},shard:{vs:re,fs:ie},emit:{fs:oe,textures:[`seamT`,`heatT`,`idT`,`dataT`,`glazeC`]},height:{fs:se,textures:[`idT`,`dataT`]},bright:{fs:le,textures:[`src`]},down:{fs:ce(`box4(vUv)`),textures:[`src`]},blurH:{fs:ce(`blur(vUv, vec2(1.0, 0.0))`),textures:[`src`]},blurV:{fs:ce(`blur(vUv, vec2(0.0, 1.0))`),textures:[`src`]},scene:{fs:ue,textures:[`seamT`,`heatT`,`idT`,`dataT`,`glazeA`,`glazeB`,`nextA`,`nextB`,`glow1`,`glow2`,`heightT`,`glazeC`,`nextC`]},dust:{vs:de,fs:fe},final:{fs:pe,screen:!0,textures:[`sceneT`,`bloom1`,`bloom2`]}},d);if(!u.ok)return u.notice;let{gl:f,canvas:p,prog:v,ubo:ae,passes:x}=u,ke=(e,t,n,r,i)=>{f.enableVertexAttribArray(e),f.vertexAttribPointer(e,t,f.FLOAT,!1,n*4,r*4),f.vertexAttribDivisor(e,i)},Ae=e=>{let t=f.createBuffer();return{buf:t,vao:x.vertexArray(()=>{f.bindBuffer(f.ARRAY_BUFFER,t),f.bufferData(f.ARRAY_BUFFER,e*32,f.DYNAMIC_DRAW),ke(0,4,8,0,1),ke(1,4,8,4,1)}),data:new Float32Array(e*8)}},je=Ae(De),Me=Ae(Ee),Ne=f.createBuffer(),Pe=x.vertexArray(()=>{f.bindBuffer(f.ARRAY_BUFFER,Ne),ke(0,3,3,0,0)}),w=new Float32Array(c*3*4),T=f.createTexture();f.bindTexture(f.TEXTURE_2D,T),f.texStorage2D(f.TEXTURE_2D,1,f.RGBA32F,c,3),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MIN_FILTER,f.NEAREST),f.texParameteri(f.TEXTURE_2D,f.TEXTURE_MAG_FILTER,f.NEAREST);let E=2,D=2,O=2,k=2,A=1.78,j=1,M=1,Fe=[],N,P,Ie,Le,Re,F,I,ze,Be,Ve,He,Ue,We,Ge,Ke,qe=2,Je=1.2,Ye=.002,Xe=!0,Ze=[Math.random()*40,Math.random()*40];function Qe(e,t,n){let r=Math.max(1,e),i=Math.max(1,t),s=n;r*i*s*s>ye&&(s=Math.sqrt(ye/(r*i))),E=Math.max(2,Math.round(r*s)),D=Math.max(2,Math.round(i*s)),p.width=E,p.height=D;let c=Math.min(be,Math.sqrt(xe/(E*D)));O=Math.max(2,Math.round(E*c)),k=Math.max(2,Math.round(D*c));let l=E/D;j=Math.sqrt(16/9/l),A=j*l;for(let e of Fe)o(f,e);Fe=[];let u=(e,t,n,r=`linear`)=>{let i=a(f,Math.ceil(e),Math.ceil(t),n,r);return Fe.push(i),i},d=Math.min(1,Math.sqrt(Se/(O*k*Ce*Ce)))*Ce,m=O*d,h=k*d;N=u(m,h,`rg16f`),P=u(m*.7,h*.7,`rg16f`),Ie=u(m,h,`r16f`,`nearest`),F=[0,1].map(()=>({a:u(m,h,`rgba16f`),b:u(m/2,h/2,`rgba16f`),c:u(m,h,`rgba16f`)})),Le=u(m/3,h/3,`rgba16f`),Re=u(m/3,h/3,`r16f`),I=u(m/6,h/6,`rgba16f`),ze=u(m/6,h/6,`rgba16f`),Be=u(m/24,h/24,`rgba16f`),Ve=u(m/24,h/24,`rgba16f`),He=u(O,k,`rgba16f`),Ue=u(O/4,k/4,`rgba16f`),We=u(O/4,k/4,`rgba16f`),Ge=u(O/16,k/16,`rgba16f`),Ke=u(O/16,k/16,`rgba16f`),Xe=!0}let $e=new URLSearchParams(window.location.search),et=[`celadon`,`ink`,`oxblood`].indexOf($e.get(`glaze`)??``),tt=S(parseFloat($e.get(`damage`)??`0`)||0,0,1),L=me(Math.floor(Math.random()*2**32)),R=[],nt=[],z=[],rt=[],B=[],V=[],H=0,it=0,U=0,W=.5,G=[.3,-.05],at=(e,t=1)=>Math.abs(e[0])<A/M*t&&Math.abs(e[1])<j/M*t;function ot(e,t,n,r){let i=ge(t),a=L()*Math.PI*2;return{id:e,pts:t,...i,seed:L(),dir:[Math.cos(a),Math.sin(a)],loose:n?1:.15,tx:n?.tx??0,ty:n?.ty??0,vx:0,vy:0,lift:n?n.lift+n.tx*(i.c[0]-n.c[0])+n.ty*(i.c[1]-n.c[1]):0,vl:0,grow:n&&n.kind<5?n.grow:0,kind:n&&n.kind<5?n.kind:0,there:1,freeAt:r,lostAt:1/0,backAt:1/0,backAs:0}}function st(e,t,n){let r=[];for(let i of t){if(i.length<3||ge(i).area<1e-5)continue;if(r.length&&R.length>=c)break;let t=ot(r.length?R.length:e.id,i,e,0);t.freeAt=n(t.c),R[t.id]=t,r.push(t)}return V.push(...r),r}let ct=e=>e.there>.99&&e.lostAt===1/0&&e.kind<5;function lt(e,t,n,r,i,a,o,s=1){let c=Math.hypot(t[0]-e[0],t[1]-e[1]);if(c<1e-4)return;let l=n*s;nt.push({a:e,b:t,w:n,w2:l,made:H});let u=S(Math.ceil(c/.035),1,120);for(let s=0;s<u;s++){let c=[e[0]+(t[0]-e[0])*(s/u),e[1]+(t[1]-e[1])*(s/u)],d=[e[0]+(t[0]-e[0])*((s+1)/u),e[1]+(t[1]-e[1])*((s+1)/u)],f=Math.hypot((c[0]+d[0])/2-r[0],(c[1]+d[1])/2-r[1]);at(c,1.6)&&z.push({a:c,b:d,w:n+(l-n)*(s/u),w2:n+(l-n)*((s+1)/u),crackAt:H+f/Oe,goldAt:H+i+f/a,heat:o,cracked:!1})}}function ut(e,t,n,r,i,a){if(at(e,1.5))for(let o of[n,n+Math.PI])Math.abs(Math.atan2(Math.sin(t-o),Math.cos(t-o)))<.25||L()<.2||B.push({c:e,a:t,b:o,w:r*.8,size:Math.min(C(L,.02,.085)*Math.min(1,r/.006),a*.75),at:i,step:0})}let dt=e=>t=>H+Math.hypot(t[0]-e[0],t[1]-e[1])/Oe+.02;function ft(e,t,n,r,i,a,o,s,c=!0){let l=e,u=t,d=n,f=null,p=0;for(let e=0;e<5&&d>.04;e++){let t=[l[0]+u[0]*.004,l[1]+u[1]*.004],n=R.find(e=>ct(e)&&ve(e.pts,t));if(!n||n.area<.01)return;let[m,h,g]=_e(n.pts,t,u);if(!Number.isFinite(m))return;let _=[t[0]+u[0]*m,t[1]+u[1]*m],v=[he(n.pts,t,u),he(n.pts,t,[-u[0],-u[1]])];if(v.some(e=>ge(e).inr<.014))return;st(n,v,dt(i)),lt(l,_,r,i,a,o,s,.7);let ee=e=>H+a+Math.hypot(e[0]-i[0],e[1]-i[1])/o,y=Math.atan2(u[1],u[0]);if(f!==null&&ut(l,y,f,r,ee(l),Math.min(m,p)),ut(_,y+Math.PI,h,r,ee(_),Math.min(m,g)),e===0&&c){let[e,t,c]=_e(n.pts,l,[-u[0],-u[1]]);if(Number.isFinite(e)){let n=[l[0]-u[0]*e,l[1]-u[1]*e];lt(l,n,r,i,a,o,s,.7),ut(n,y,t,r,ee(n),Math.min(e,c))}}f=h,p=g,d-=m,l=_;let b=C(L,-.3,.3);u=[u[0]*Math.cos(b)-u[1]*Math.sin(b),u[0]*Math.sin(b)+u[1]*Math.cos(b)],r*=.8}}function pt(e,t,n,r,i,a,o,s){let c=R.find(t=>ct(t)&&ve(t.pts,e));if(!c)return[];let l=L()*Math.PI*2,u=Array.from({length:t},(e,n)=>l+(n+C(L,-.3,.3))/t*Math.PI*2),d=u.map(e=>[Math.cos(e),Math.sin(e)]),f=d.map(t=>_e(c.pts,e,t)),p=f.map(e=>e[0]),m=Array.from({length:n},(e,t)=>u.map(()=>r*(.16+.84*((t+.5)/(n-.5))**1.2)*C(L,.8,1.2))),h=[];for(let r=0;r<t;r++){let l=(r+1)%t,f=he(he(c.pts,e,d[r]),e,[-d[l][0],-d[l][1]]);for(let t=0;t<n;t++){let n=m[t][r],c=m[t][l];if(n>p[r]*.94||c>p[l]*.94)break;if(L()<.16+.1*t)continue;let g=[e[0]+d[r][0]*n,e[1]+d[r][1]*n],_=[e[0]+d[l][0]*c,e[1]+d[l][1]*c],v=[_[0]-g[0],_[1]-g[1]],ee=he(f,g,v),y=he(f,g,[-v[0],-v[1]]);if(ge(ee).area<2e-5||ge(y).area<2e-5)continue;h.push(ee),f=y,lt(g,_,i*.66,e,a+.15*W,o,s);let b=Math.atan2(v[1],v[0]);ut(g,b,u[r],i*.7,H+a+.3*W+n/o,Math.min(Math.hypot(...v),n,p[r]-n)),ut(_,b+Math.PI,u[l],i*.7,H+a+.3*W+c/o,Math.min(Math.hypot(...v),c,p[l]-c))}h.push(f)}let g=st(c,h,dt(e));return d.forEach((n,c)=>{let l=[e[0]+n[0]*p[c],e[1]+n[1]*p[c]];lt(e,l,i*C(L,.8,1.35),e,a,o,s,.45),ut(l,u[c]+Math.PI,f[c][1],i*.8,H+a+p[c]/o,Math.min(p[c],f[c][2])),B.push({c:e,a:u[c],b:u[(c+1)%t],w:i,size:Math.min(C(L,.03,.06),p[c]*.75,p[(c+1)%t]*.75),at:H+a,step:0}),r*1.7>p[c]&&ft(l,n,r*1.7-p[c],i*.7,e,a,o,s,!1)}),nt.push({a:e,b:e,w:i*1.2,w2:i*1.2,made:H}),z.push({a:e,b:e,w:i*1.2,w2:i*1.2,crackAt:H,goldAt:H+a,heat:s,cracked:!1}),g}function mt(e,t){let n=R.reduce((e,t)=>e+(t.kind===5&&at(t.c)?t.area:0),0)/(4*A*j/M**2),r=R.filter(e=>ct(e)&&e.kind===0&&at(e.c,.95)&&e.inr>.022&&e.area<.05).map(t=>({s:t,d:Math.hypot(t.c[0]-e[0],t.c[1]-e[1])+L()*.25})).sort((e,t)=>e.d-t.d).slice(0,t);for(let{s:e,d:t}of r)e.lostAt=H+t/Oe+.08,e.backAs=e.inr<l*.75&&n<.12&&L()<.62?5:1+Math.floor(L()*4),e.backAt=e.lostAt+W*(e.backAs===5?C(L,1,3):C(L,3,8))}function ht(e,t=.85){let n=null,r=-1;for(let i=0;i<40;i++){let i=[C(L,-t,t)*A/M,C(L,-t,t)*j/M],a=R.find(e=>ct(e)&&ve(e.pts,i));if(!a||a.area<e)continue;let o=Math.min(1,Math.hypot(i[0]-G[0],i[1]-G[1])/.7),s=(Math.min(a.area,1.2)+.1)*(.4+o)*(.5+L());s>r&&(r=s,n=i)}return n}function gt(e){R=[],nt=[],z=[],rt=[],B=[],V=[];let t=Te;R.push(ot(0,[[-6.5,-6.5],[t,-6.5],[t,t],[-6.5,t]],null,0)),V.push(R[0]),U=.06,it=0;let n=.55,r=.42,i=C(L,.35,.6)*A*(L()<.5?-1:1),a=C(L,-.3,.3)*j,o=C(L,1.1,2);_t([i,a],o,n,r),_t([i*.4,a*.5],o+C(L,1.1,1.9),n,r),_t([-i*.9,-a-.2*j],o+C(L,.7,1.4),n,r),e||vt()}function _t(e,t,n,r){ft(e,[Math.cos(t),Math.sin(t)],9,.0052,e,.4,n,r)}function vt(){for(let e of z)e.crackAt=e.goldAt=H,e.heat=0;for(let e of B)e.at=-1e9;for(let e of R)e.loose=.22,e.freeAt=0,e.backAt<1/0&&(e.kind=e.backAs,e.lostAt=e.backAt=1/0,e.grow=e.kind===5?.09:0)}let yt=()=>S((R.length-8)/we,0,1);function bt(e){let t=0;for(;yt()<e&&t++<400;){let e=t%9==1,n=ht(e?.05:.012);if(!n)break;G=n,e?(pt(n,9,3,.5,.0075,0,1,0),mt(n,2)):t%3==0?pt(n,4,1,.16,.0055,0,1,0):ft(n,[Math.cos(t),Math.sin(t)],.3,.005,n,0,1,0)}U=e*.9,it=e*230,vt()}let xt=0,St=0,Ct=0,wt=0,Tt=0,K=0,Et=-1,Dt=0,Ot=0,q=0,kt=0,At=0,jt=0,Mt=99,Nt=0,Pt=99,Ft=0,It=0,Lt=.1,Rt=0,zt=0,J=0,Y=-1,Bt=0,Vt,Ht=[0,1,2,3].map(()=>({x:0,y:0,r:0,a:0})),Ut=0,X={x:0,y:0,r:9,a:0},Z=new Float32Array(24),Wt=new Float32Array(24),Gt=new Float32Array(24).fill(.3),Kt=[],Q=[],qt=0,Jt=0,Yt=0,Xt=.1,Zt=1;function Qt(e){let t=(e[0]-qt)*Zt,n=(e[1]-Jt)*Zt,r=Math.cos(-Yt),i=Math.sin(-Yt),a=t*r-n*i,o=t*i+n*r,s=1/(1+Xt*o/j);return[a*s,o*s]}function $t(e,t,n){let[r,i]=Qt(e);for(let e=0;e<t&&Q.length<Ee;e++){let e=L()*Math.PI*2,t=n*L()**1.6,a=+(L()<.3);Q.push({x:r,y:i,vx:Math.cos(e)*t,vy:Math.sin(e)*t+n*.15,size:C(L,.0016,a?.005:.0038),life:0,span:C(L,.5,1.6),chip:a,far:0,tw:L()*6.28})}}function en(e,t){Ht[Ut]={x:e[0],y:e[1],r:.02,a:.35+.75*t},Ut=(Ut+1)%4;for(let n of R){if(!at(n.c,1.2))continue;let r=n.c[0]-e[0],i=n.c[1]-e[1],a=Math.hypot(r,i)+.02,o=t*Math.exp(-a*2.2)*(.35+n.loose);n.vx+=r/a*o*-1.5,n.vy+=i/a*o*-1.5,n.vl+=o*.22}let n=4+Math.floor(L()*3),r=L()*6.28;for(let i=0;i<n;i++){let a=r+i/n*6.28+C(L,-.3,.3),o=e,s=3+Math.floor(t*5*L());for(let e=0;e<s;e++){a+=C(L,-.28,.28);let t=C(L,.025,.07),n=[o[0]+Math.cos(a)*t,o[1]+Math.sin(a)*t];Kt.push({a:o,b:n,at:H+e*.012,v:1.25}),o=n}}}function tn(e,t){let n=490-R.length,r=10+we*(1-Math.exp(-it/150))*1.06,i=t||e>=.5&&Pt>=8&&R.length<r;It=0;let a=W*(t?.9:.5),o=S(.75/W,.6,2.4),s=(i?ht(.12,.55)??ht(.04,.75):ht(.018))??ht(.004)??G;if(G=s,n>0&&i){Pt=0;let n=t?1:.35+.4*e;pt(s,Math.round(6+7*n),t?5:2+Math.round(L()),.28+.5*n,.0056+.0032*n,a,o,.95+.25*n),mt(s,t?6:R.length>60?2:1),$t(s,t?110:34,t?2.1:1.1)}else if(n>0&&R.length<r+14){if(e>.6&&L()<.3)pt(s,3+Math.floor(L()*2),1,.12,.0052,a,o,.9);else{let t=L()*6.28;ft(s,[Math.cos(t),Math.sin(t)],.12+.5*e*L(),.0026+.0036*e*L(),s,a,o,.85)}$t(s,8+Math.round(8*e),.7)}else $t(s,6,.5);en(s,t?1.25:e)}function nn(){Y>=0||(Y=0,Bt=0,Ze[1]=Math.random()*40,hn(1))}function rn(){Y=-1,F.reverse(),Ze.reverse(),gt(!0),Xe=!0}function an(t,i,a){let o=e=>Math.exp(-a/e),s=(e,t,n)=>e+(Math.min(1.4,t*i)-e)*(1-o(n));t.beat.confidence>.3&&t.beat.period>0&&(W=S(t.beat.period,.3,1.1));let c=t.silent?0:t.level.rms;K+=(Math.min(1,c*i*2.2)-K)*(1-o(.4)),Et<0?c>0&&(Et=Dt=c):(Et+=(c-Et)*(1-o(.3)),Dt+=(c-Dt)*(1-o(6)),Ot+=a);let l=Dt>.01?S((Et/Dt-1.1)*3,0,1)*S((Ot-3)/3,0,1):0;if(q+=(l-q)*(1-o(l>q?.12:1.1)),kt=q>.5&&At<=.5&&Mt>1.5?6:Math.max(0,kt-a),At=q,jt+=a,Mt+=a,t.silent?Ft+=a:(it+=a*(.35+.65*Math.min(1,K*1.7)),Ft=0),It+=a,n(t)){let n=Math.min(1,e(t)*Math.sqrt(i));if(xt=Math.max(xt,n),Nt++,Pt++,Y<0){let i=e(t)>=r,a=Ot>5&&(kt>0?Mt>4&&(i||kt<4.5):i&&Mt>10&&jt>3);i&&(jt=0),a&&(kt=0,Mt=0,zt=1),tn(n,a)}else Ht[Ut]={x:C(L,-1,1)*A,y:C(L,0,1)*j,r:.02,a:.5*n},Ut=(Ut+1)%4;Rt+=.5*n}if(Y<0&&!t.silent&&It>7){It=0;let e=ht(.05);if(e){G=e;let t=L()*6.28;ft(e,[Math.cos(t),Math.sin(t)],.5,.0046,e,W,.5,.6)}}if(t.onsets.snare.hit){let e=Math.min(1.1,(.35+.65*t.onsets.snare.strength)*Math.sqrt(i));Object.assign(X,{x:G[0],y:G[1],r:0,a:Math.max(X.a,e)})}t.onsets.hat.hit&&(U=Math.min(1,U+.0035*Math.min(1.5,i)*(1-U))),xt*=o(.16),Rt*=o(.22),zt*=o(.35),St=s(St,t.onsets.kick.envelope,.04),Ct=s(Ct,t.onsets.snare.envelope,.04),wt=s(wt,t.onsets.hat.envelope,.03),Tt=s(Tt,t.silent?0:t.bands.bass,.1);let u=t.bands,d=u.sub+u.bass,f=u.lowMid+u.mid,p=u.highMid+u.treble,m=d+f+p+.05,h=Z[8]*.2+Z[11]*.35+Z[14]*.35,g=et>=0?[-.15,.5,1.15][et]:S(.5+1.5*(f/m-.36)-1.5*(p/m-.16)+.5*(K-.4)+.25*(h-.35),0,1);Lt+=(g-Lt)*(et>=0?1:1-o(1.2)),Y<0&&((R.length>=we||it>420)&&(Bt+=a,(Et<Dt*.8||Bt>24)&&nn()),Ft>6&&yt()>.04&&nn())}function on(e,n,r){let i=e.spectrum({fftSize:2048,smoothing:.75}),a=1-Math.exp(-r/.2),o=1-Math.exp(-r/1.5),s=1-Math.exp(-r/2.5);for(let r=0;r<24;r++){let c=Math.floor(2*220**(r/24)),l=Math.max(c+1,Math.floor(2*220**((r+1)/24))),u=e.silent?0:t(i,c,l)/255;Wt[r]=u<Wt[r]?u:Wt[r]+(u-Wt[r])*o,Gt[r]=u>Gt[r]?u:Gt[r]+(u-Gt[r])*s;let d=S((u-Wt[r])/Math.max(.12,Gt[r]-Wt[r])*Math.min(1,u*3)*n,0,1);Z[r]=d>Z[r]?Z[r]+(d-Z[r])*.6:Z[r]+(d-Z[r])*a}}let $=[],sn=[],cn=[],ln=(e,t)=>[...e.c,e.a,e.b,e.w,e.size*1.3,e.size*t,0];function un(e){let t=Math.min(e,1/30);for(let n of R){if(H>n.freeAt){let r=S(.2/(Math.sqrt(n.area)+.06),.25,1.5),i=Math.min((.055+.17*Tt*n.loose+.1*q*n.loose)*r,.016/Math.sqrt(n.area)),a=(n.dir[0]*i-n.tx)*190-n.vx*13,o=(n.dir[1]*i-n.ty)*190-n.vy*13;n.vx+=a*t,n.vy+=o*t,n.tx=S(n.tx+n.vx*t,-.4,.4),n.ty=S(n.ty+n.vy*t,-.4,.4);let s=((.012+.03*Tt)*n.loose*r-n.lift)*150-n.vl*12;n.vl+=s*t,n.lift=S(n.lift+n.vl*t,-.05,.09),n.loose+=(.22-n.loose)*(1-Math.exp(-e/(W*14)))}H>n.lostAt&&(H<n.backAt?n.there=Math.max(0,n.there-e/.16):n.backAs===5?(n.grow===0&&$.push([n.c[0],n.c[1],n.c[0],n.c[1],n.inr*.9,n.inr+.05,1.15,0]),n.grow+=e/(W*2.2)*.085,n.grow>=.085&&(n.grow=.09,n.kind=5,n.there=1,n.lostAt=n.backAt=1/0,n.loose=.2)):(n.there===0&&(n.kind=n.backAs,n.lift=-.05,n.loose=.8),n.there=Math.min(1,n.there+e/.5),n.there>=1&&(n.lostAt=n.backAt=1/0)));let r=n.id*4,i=c*4+r,a=c*8+r;w[r]=n.c[0],w[r+1]=n.c[1],w[r+2]=n.tx,w[r+3]=n.ty,w[i]=n.lift,w[i+1]=n.grow,w[i+2]=n.kind,w[i+3]=n.there,w[a]=n.seed,w[a+1]=H>n.freeAt?S((n.loose-.22)/.78,0,1):0}}function dn(){let e=0;for(let t of z)!t.cracked&&H>=t.crackAt&&(t.cracked=!0,sn.push([...t.a,...t.b,t.w*.8,l,1,t.w2*.8])),t.cracked&&H>=t.goldAt?(sn.push([...t.a,...t.b,t.w,l,2,t.w2]),t.heat>0&&$.push([...t.a,...t.b,t.w+.004,.03,t.heat,0])):z[e++]=t;z.length=e,e=0;for(let t of B){let n=Math.min(1,(H-t.at)/(W*1.6));n>0&&n*24>=t.step&&(cn.push(ln(t,n)),t.step===0&&t.at>0&&$.push([...t.c,...t.c,.008,.045,1,0]),t.step=Math.floor(n*24)+1,n>=1)?rt.push(t):B[e++]=t}B.length=e,e=0;for(let t of Kt)H>=t.at?$.push([...t.a,...t.b,4e-4,.0068,0,t.v]):Kt[e++]=t;Kt.length=e}function fn(e){if(Q.length<Ee&&L()<e*(4+26*K)){let e=+(L()<.25);Q.push({x:C(L,-1,1)*A,y:C(L,-1,1)*j,vx:C(L,-.03,.03),vy:C(L,-.03,.02),size:e?C(L,.008,.02):C(L,.0012,.0032),life:0,span:C(L,3,7),chip:0,far:e,tw:L()*6.28})}let t=0;for(let n of Q){if(n.life+=e,n.life>n.span)continue;let r=Math.exp(-e*(n.span>2.5?.3:3.2));n.vx*=r,n.vy=n.vy*r-e*(n.span>2.5?0:.35+.5*n.chip),n.x+=n.vx*e,n.y+=n.vy*e;let i=n.life/n.span,a=Math.min(1,i*8)*(1-i)*(.55+.45*Math.sin(n.tw+n.life*(5+7*(1-n.far)))),o=Math.hypot(n.vx,n.vy);Me.data.set([n.x,n.y,n.size,(n.far?.07:n.span>2.5?.7:3.2*(1-.8*n.chip))*a*(.6+.8*K),Math.atan2(n.vy,n.vx),Math.min(5,o*4),n.chip,n.far],t*8),Q[t++]=n}Q.length=t}function pn(e,t,n,r){f.enable(f.BLEND);for(let i=0;i<n.length;i+=De){let a=n.slice(i,i+De);a.forEach((e,t)=>je.data.set(e,t*8)),f.bindBuffer(f.ARRAY_BUFFER,je.buf),f.bufferSubData(f.ARRAY_BUFFER,0,je.data,0,a.length*8),f.blendEquation(r),f.blendFunc(f.ONE,f.ONE),x.drawInstanced(e,t,je.vao,6,a.length)}f.blendEquation(f.FUNC_ADD),f.disable(f.BLEND),n.length=0}function mn(e){let t=[];for(let n of e)for(let e=1;e<n.pts.length-1;e++)for(let r of[n.pts[0],n.pts[e],n.pts[e+1]])t.push(r[0],r[1],n.id);t.length&&(f.bindBuffer(f.ARRAY_BUFFER,Ne),f.bufferData(f.ARRAY_BUFFER,new Float32Array(t),f.STREAM_DRAW),x.drawInstanced(Ie,v.shard,Pe,t.length/3,1))}function hn(e){for(let[t,n]of[[v.glazeA,F[e].a],[v.glazeB,F[e].b],[v.glazeC,F[e].c]])x.use(t),f.uniform1f(t.loc(`seed`),Ze[e]),x.draw(n,t)}function gn(e,t){f.bindFramebuffer(f.FRAMEBUFFER,e.fbo),f.clearColor(t,t,0,1),f.clear(f.COLOR_BUFFER_BIT)}function _n(){Xe=!1,gn(N,l),gn(P,0),hn(0),Y>=0&&hn(1);let e=[];for(let t of nt)(H-t.made>.1||!z.length)&&e.push([...t.a,...t.b,t.w*.8,l,1,t.w2*.8],[...t.a,...t.b,t.w,l,2,t.w2]);for(let e of z)e.cracked=!1;pn(N,v.seam,e,f.MIN),pn(N,v.pool,rt.map(e=>ln(e,1)),f.MIN),mn(R),V=[]}function vn(e,t){let n=ae.data;n.set([A,j,2*j/k,Zt],0),n.set([qt,Jt,Yt,Xt],4),n.set([qe,Je,Ye,U],8),n.set([e,J,xt,q],12),n.set([St,Ct,wt,Tt],16),n.set([Lt,0,.35+.65*K,.0105*yt()**1.4],20);let r=2.35+.42*Math.sin(J*.21)+.12*Math.sin(J*.083);n.set([Math.cos(r),Math.sin(r),.42,.86+.16*K+.1*xt],24),n.set([+(Y>=0),Y>=0?Je*1.35-Y*Je*2.75:0,0,J],28),n.set([X.x,X.y,X.r,X.a],32),n.set([-.1,.04,K,t*Math.PI/180],36),Ht.forEach((e,t)=>n.set([e.x,e.y,e.r,e.a],40+t*4)),n.set(Z,56),n.set([1.22+.1*xt+.12*q,.75+.3*q,.035,0],80),n.set([E,D,O,k],84)}let yn=!1;return u.instance({resize:Qe,metadata(e){e?.title!==Vt&&(Vt&&e?.title&&yt()>.04&&nn(),Vt=e?.title)},frame({audio:e,settings:t,dt:n,time:r}){let i=t.speed;Math.abs(M-t.scale)>.001&&(M=t.scale,Xe=!0),qe=A*Ce/M,Je=j*Ce/M,Ye=2*Je/N.h,yn||(yn=!0,gt(tt===0),tt>0&&bt(tt)),on(e,t.sensitivity,n),an(e,t.sensitivity,n),H+=n*i,J+=n*i*(.5+.9*K);for(let e of Ht)e.r+=n*i*(2.4-Math.min(1.2,e.r*.5)),e.a*=Math.exp(-n/.34);X.r+=n*i*4.2,X.a*=Math.exp(-n/.26),Y>=0&&(Y+=n*i/5.5,Y>=1&&rn()),qt=.05*Math.sin(J*.11)+.01*zt*Math.sin(r*47),Jt=.035*Math.sin(J*.083+1)+.01*zt*Math.cos(r*39),qt/=M,Jt/=M,Yt=.035*Math.sin(J*.061),Xt=.085+.03*Math.sin(J*.07),Zt=M*(1.09+.05*Math.sin(J*.047)+.014*Rt+.03*q),un(n*Math.min(1.5,i)),dn(),fn(n),vn(r,t.hueShift),ae.upload(),Xe&&_n(),V.length&&(mn(V),V=[]),sn.length&&pn(N,v.seam,sn,f.MIN),cn.length&&pn(N,v.pool,cn,f.MIN),f.enable(f.BLEND),f.blendColor(Math.exp(-n*i/2.1),Math.exp(-n*i/.55),1,1),f.blendFunc(f.ZERO,f.CONSTANT_COLOR),x.draw(P,v.fade),f.disable(f.BLEND),$.length&&pn(P,v.heat,$,f.MAX),f.bindTexture(f.TEXTURE_2D,T),f.texSubImage2D(f.TEXTURE_2D,0,0,0,c,3,f.RGBA,f.FLOAT,w),x.draw(Re,v.height,[Ie.tex,T]),x.draw(Le,v.emit,[N.tex,P.tex,Ie.tex,T,F[0].c.tex]),x.draw(I,v.down,[Le.tex]),x.draw(ze,v.blurH,[I.tex]),x.draw(I,v.blurV,[ze.tex]),x.draw(Ve,v.down,[I.tex]),x.draw(Be,v.blurH,[Ve.tex]),x.draw(Ve,v.blurV,[Be.tex]),x.draw(He,v.scene,[N.tex,P.tex,Ie.tex,T,F[0].a.tex,F[0].b.tex,F[1].a.tex,F[1].b.tex,I.tex,Ve.tex,Re.tex,F[0].c.tex,F[1].c.tex]),Q.length&&(f.bindBuffer(f.ARRAY_BUFFER,Me.buf),f.bufferSubData(f.ARRAY_BUFFER,0,Me.data,0,Q.length*8),x.drawInstanced(He,v.dust,Me.vao,6,Q.length,{additive:!0})),x.draw(We,v.bright,[He.tex]),x.draw(Ue,v.blurH,[We.tex]),x.draw(We,v.blurV,[Ue.tex]),x.draw(Ke,v.down,[We.tex]),x.draw(Ge,v.blurH,[Ke.tex]),x.draw(Ke,v.blurV,[Ge.tex]),x.draw(null,v.final,[He.tex,We.tex,Ke.tex])},dispose(){for(let e of Fe)o(f,e);f.deleteTexture(T),f.deleteBuffer(je.buf),f.deleteBuffer(Me.buf),f.deleteBuffer(Ne)}})};export{ke as default};