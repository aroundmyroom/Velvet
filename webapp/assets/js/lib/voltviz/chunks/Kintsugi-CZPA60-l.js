import{i as e,n as t,r as n,t as r}from"./audio-CJlcJ_wn.js";import{a as i,n as a,r as o,t as s}from"./webgl2-dIQP40bx.js";import{t as c}from"./options-B0yfKLTx.js";var l=-.1,u=.04,d=1024,f=.075,p=`
layout(std140) uniform U {
  vec4 view;   // half width, half height (plate units at zoom 1), units per px, zoom
  vec4 cam;    // pan x, y, roll, perspective
  vec4 ext;    // map half width, half height, units per map texel, crazing 0..1
  vec4 t;      // time, slow phase, pulse, drop
  vec4 au;     // kick, snare, hat, bass
  vec4 tone;   // glaze 0 celadon - 0.5 ink - 1 oxblood, artwork strength, brightness, extra gold width
  vec4 light;  // towards the light x, y; slope of the light; intensity
  vec4 pour;   // active, front y, -, ripple phase
  vec4 sweep;  // snare sweep: x, y, radius, amount
  vec4 plate;  // plate centre x, y, energy, hue turn (radians)
  vec4 wave[4];// shock waves: x, y, radius, amount
  vec4 spec[6];// 24 spectrum bars 0..1
  vec4 fin;    // exposure, bloom, grain, -
  vec4 res;    // canvas w, h, scene w, h
} u;
`,m=88,h=`
const float TAU = 6.2831853;
const float REACH = ${f.toFixed(4)};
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
`,g=`
vec2 mapUv(vec2 q) { return vec2(q.x / u.ext.x * 0.5 + 0.5, 0.5 - q.y / u.ext.y * 0.5); }
vec2 unmap(vec2 uv) { return vec2((uv.x - 0.5) * 2.0 * u.ext.x, (0.5 - uv.y) * 2.0 * u.ext.y); }
`,_=s+p+h+g+`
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
`,v=s+p+h+g+`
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
`,ee=s+p+h+g+`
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
`,y=p+`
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
`,b=`
in vec2 vP;
flat in vec4 vSeg;
flat in vec4 vAtt;
out vec4 fragColor;
float capsule() {
  vec2 pa = vP - vSeg.xy, ba = vSeg.zw - vSeg.xy;
  return length(pa - ba * clamp(dot(pa, ba) / max(dot(ba, ba), 1e-9), 0.0, 1.0));
}
`,te=b+`
const float REACH = ${f.toFixed(4)};
void main() {
  vec2 ba = vSeg.zw - vSeg.xy;
  float t = clamp(dot(vP - vSeg.xy, ba) / max(dot(ba, ba), 1e-9), 0.0, 1.0);
  float d = min(capsule() - mix(vAtt.x, vAtt.w, t), REACH);
  fragColor = vAtt.z < 1.5 ? vec4(d, REACH, 0.0, 1.0) : vec4(REACH, d, 0.0, 1.0);
}
`,ne=p+`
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
`,re=`
in vec2 vP;
flat in vec4 vSeg;
flat in vec4 vAtt;
out vec4 fragColor;
const float REACH = ${f.toFixed(4)};
float ray(float a) { vec2 d = vec2(cos(a), sin(a)); return length(vP - d * max(dot(vP, d), 0.0)); }
void main() {
  float r = length(vP);
  if (r > vAtt.y) discard;
  float a = ray(vSeg.z), b = ray(vSeg.w);
  float k = vAtt.z * smoothstep(vAtt.y, vAtt.y * 0.15, r) + 1e-5;
  float h = max(k - abs(a - b), 0.0) / k;
  fragColor = vec4(REACH, min(min(a, b) - h * h * k * 0.25 - vAtt.x, REACH), 0.0, 1.0);
}
`,ie=b+`
void main() {
  float d = max(capsule() - vAtt.x, 0.0) / vAtt.y;
  float f = clamp(1.0 - d, 0.0, 1.0);
  fragColor = vec4(vAtt.zw * f * f, 0.0, 1.0);
}
`,ae=`in vec2 vUv;
out vec4 fragColor;
void main() { fragColor = vec4(0.0); }
`,oe=p+`
layout(location = 0) in vec3 vtx; // position, shard id
flat out float vId;
void main() {
  vId = vtx.z;
  gl_Position = vec4(vtx.xy / u.ext.xy * vec2(1.0, FLIP_Y), 0.0, 1.0);
}
`,se=`flat in float vId;
out vec4 fragColor;
void main() { fragColor = vec4(vId, 0.0, 0.0, 1.0); }
`,x=`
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
`,ce=s+p+h+g+x+`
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
`,le=s+p+g+`
uniform highp sampler2D idT;
uniform highp sampler2D dataT;
void main() {
  int id = int(texelFetch(idT, ivec2(vUv * vec2(textureSize(idT, 0))), 0).r + 0.5);
  vec4 a = texelFetch(dataT, ivec2(id, 0), 0), b = texelFetch(dataT, ivec2(id, 1), 0);
  fragColor = vec4(b.x + dot(a.zw, unmap(vUv) - a.xy) - (1.0 - b.w) * 0.12, 0.0, 0.0, 1.0);
}
`,ue=s+`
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
`,de=e=>`${ue}void main() { fragColor = vec4(${e}, 1.0); }
`,et=`${ue}void main() { vec3 c = min(box4(vUv), 12.0); float l = max(c.r, max(c.g, c.b)); fragColor = vec4(c * smoothstep(0.55, 1.8, l), 1.0); }
`,tt=s+p+h+g+x+`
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
  // The print runs across the whole plate under the clear coat. Replacement shards
  // keep their own pattern, and the exposed clay and gold stay opaque.
  float transmission = 0.0;
  if (u.tone.y > 0.0 && !other) {
    float pigment = u.tone.y;
    float lamp = 0.39 + 0.58 * dif * fall * u.light.w;
    transmission = pigment * clamp(lamp * (1.19 - 0.40 * fog) * tone * (0.9 + 0.2 * sh.seed), 0.0, 0.85);
    transmission *= shade * edge * sh.there * (1.0 - gold) * (1.0 - 0.58 * cl) * (1.0 - rim);
    col *= 1.0 - 0.82 * pigment;
    // A soft strip of window light bends with the clear glaze and breaks at the seams.
    float windowX = dot(refl, L) + 0.018 * gb.w;
    float shine = band(windowX - 0.20, 0.057) * 0.073 + band(windowX - 0.12, 0.012) * 0.03;
    col += vec3(0.80, 0.91, 1.0) * shine * pigment * edge * shade * (1.0 - cl);
  }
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
  fragColor = vec4(max(col, 0.0), 1.0 - transmission);
}
`,nt=p+`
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
`,rt=`
in vec2 vQ;
flat in vec4 vA;
out vec4 fragColor;
void main() {
  float r = dot(vQ, vQ);
  if (r > 1.0) discard;
  float f = mix((1.0 - r) * (1.0 - r), 0.35 * smoothstep(1.0, 0.8, r) * (0.7 + 0.6 * r), vA.w);
  fragColor = vec4(mix(vec3(1.0, 0.60, 0.22), vec3(0.75, 0.72, 0.66), vA.z) * f * vA.x, 0.0); // additive dust preserves scene alpha
}
`,it=s+p+h+`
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
  vec4 scene = textureLod(sceneT, vUv, 0.0);
  vec3 col = scene.rgb;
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
  // Premultiplied canvas. Bright glints and molten gold obscure the print underneath.
  col = clamp(col, 0.0, 1.0);
  float peak = max(col.r, max(col.g, col.b));
  fragColor = vec4(col, 1.0 - max(0.0, 1.0 - scene.a) * (1.0 - peak));
}
`;function at(e){return()=>{e=e+0x6d2b79f5|0;let t=Math.imul(e^e>>>15,1|e);return(((t=t+Math.imul(t^t>>>7,61|t)^t)^t>>>14)>>>0)/4294967296}}var S=(e,t,n)=>Math.min(n,Math.max(t,e)),C=(e,t,n)=>t+(n-t)*e();function ot(e,t,n){let r=[],i=e=>n[0]*(e[1]-t[1])-n[1]*(e[0]-t[0]);for(let t=0;t<e.length;t++){let n=e[t],a=e[(t+1)%e.length],o=i(n),s=i(a);if(o>=0&&r.push(n),o>0&&s<0||o<0&&s>0){let e=o/(o-s);r.push([n[0]+(a[0]-n[0])*e,n[1]+(a[1]-n[1])*e])}}return r}function st(e){let t=0,n=0,r=0;for(let i=0;i<e.length;i++){let a=e[i],o=e[(i+1)%e.length],s=a[0]*o[1]-o[0]*a[1];t+=s,n+=(a[0]+o[0])*s,r+=(a[1]+o[1])*s}if(Math.abs(t)<1e-9)return{c:e[0]??[0,0],area:0,inr:0};let i=[n/(3*t),r/(3*t)],a=9;for(let t=0;t<e.length;t++){let n=e[t],r=e[(t+1)%e.length],o=Math.hypot(r[0]-n[0],r[1]-n[1]);o>1e-6&&(a=Math.min(a,Math.abs((r[0]-n[0])*(i[1]-n[1])-(r[1]-n[1])*(i[0]-n[0]))/o))}return{c:i,area:Math.abs(t)/2,inr:a}}function ct(e,t,n){let r=1/0,i=0,a=0;for(let o=0;o<e.length;o++){let s=e[o],c=e[(o+1)%e.length],l=c[0]-s[0],u=c[1]-s[1],d=n[0]*u-n[1]*l;if(Math.abs(d)<1e-9)continue;let f=((s[0]-t[0])*u-(s[1]-t[1])*l)/d,p=((s[0]-t[0])*n[1]-(s[1]-t[1])*n[0])/d;f>1e-6&&p>=-1e-6&&p<=1+1e-6&&f<r&&(r=f,i=Math.atan2(u,l),a=Math.min(p,1-p)*Math.hypot(l,u))}return[r,i,a]}function lt(e,t){for(let n=0;n<e.length;n++){let r=e[n],i=e[(n+1)%e.length];if((i[0]-r[0])*(t[1]-r[1])-(i[1]-r[1])*(t[0]-r[0])<-1e-9)return!1}return!0}var ut=3686400,dt=.8,en=144e4,tn=299e4,w=1.2,nn=430,rn=6.5,an=260,on=4096,sn=5.5,cn=[`celadon`,`ink`,`oxblood`],ln=async({container:s})=>{let c=await i(s,`kintsugi`,{glazeA:{fs:_},glazeB:{fs:v},glazeC:{fs:ee},seam:{vs:y,fs:te},pool:{vs:ne,fs:re},heat:{vs:y,fs:ie},fade:{fs:ae},shard:{vs:oe,fs:se},emit:{fs:ce,textures:[`seamT`,`heatT`,`idT`,`dataT`,`glazeC`]},height:{fs:le,textures:[`idT`,`dataT`]},bright:{fs:et,textures:[`src`]},down:{fs:de(`box4(vUv)`),textures:[`src`]},blurH:{fs:de(`blur(vUv, vec2(1.0, 0.0))`),textures:[`src`]},blurV:{fs:de(`blur(vUv, vec2(0.0, 1.0))`),textures:[`src`]},scene:{fs:tt,textures:[`seamT`,`heatT`,`idT`,`dataT`,`glazeA`,`glazeB`,`nextA`,`nextB`,`glow1`,`glow2`,`heightT`,`glazeC`,`nextC`]},dust:{vs:nt,fs:rt},final:{fs:it,screen:!0,textures:[`sceneT`,`bloom1`,`bloom2`]}},m,{alpha:!0});if(!c.ok)return c.notice;let{gl:p,canvas:h,prog:g,ubo:b,passes:x}=c;h.style.position=`relative`;let ue=(e,t,n,r,i)=>{p.enableVertexAttribArray(e),p.vertexAttribPointer(e,t,p.FLOAT,!1,n*4,r*4),p.vertexAttribDivisor(e,i)},ln=e=>{let t=p.createBuffer();return{buf:t,vao:x.vertexArray(()=>{p.bindBuffer(p.ARRAY_BUFFER,t),p.bufferData(p.ARRAY_BUFFER,e*32,p.DYNAMIC_DRAW),ue(0,4,8,0,1),ue(1,4,8,4,1)}),data:new Float32Array(e*8)}},un=ln(on),dn=ln(an),er=p.createBuffer(),tr=x.vertexArray(()=>{p.bindBuffer(p.ARRAY_BUFFER,er),ue(0,3,3,0,0)}),T=new Float32Array(d*3*4),E=p.createTexture();p.bindTexture(p.TEXTURE_2D,E),p.texStorage2D(p.TEXTURE_2D,1,p.RGBA32F,d,3),p.texParameteri(p.TEXTURE_2D,p.TEXTURE_MIN_FILTER,p.NEAREST),p.texParameteri(p.TEXTURE_2D,p.TEXTURE_MAG_FILTER,p.NEAREST);let D=2,nr=2,O=2,k=2,A=1.78,j=1,M=1,rr=1,ir=[],N,ar,or,sr,cr,P,lr,ur,dr,ei,ti,ni,ri,ii,ai,oi=2,si=1.2,ci=.002,li=!0,ui=[Math.random()*40,Math.random()*40],di=new URLSearchParams(window.location.search),ea=cn.indexOf(di.get(`glaze`)??``),ta=S(parseFloat(di.get(`damage`)??`0`)||0,0,1),F=at(Math.floor(Math.random()*2**32)),I=[],na=[],L=[],ra=[],R=[],z=[],B=0,ia=0,aa=0,V=.5,H=[.3,-.05],oa=(e,t=1)=>Math.abs(e[0])<A/M*t&&Math.abs(e[1])<j/M*t;function sa(e,t,n,r){let i=st(t),a=F()*Math.PI*2;return{id:e,pts:t,...i,seed:F(),dir:[Math.cos(a),Math.sin(a)],loose:n?1:.15,tx:n?.tx??0,ty:n?.ty??0,vx:0,vy:0,lift:n?n.lift+n.tx*(i.c[0]-n.c[0])+n.ty*(i.c[1]-n.c[1]):0,vl:0,grow:n&&n.kind<5?n.grow:0,kind:n&&n.kind<5?n.kind:0,there:1,freeAt:r,lostAt:1/0,backAt:1/0,backAs:0}}function ca(e,t,n){let r=[];for(let i of t){if(i.length<3||st(i).area<1e-5)continue;if(r.length&&I.length>=d)break;let t=sa(r.length?I.length:e.id,i,e,0);t.freeAt=n(t.c),I[t.id]=t,r.push(t)}return z.push(...r),r}let la=e=>e.there>.99&&e.lostAt===1/0&&e.kind<5;function ua(e,t,n,r,i,a,o,s=1){let c=Math.hypot(t[0]-e[0],t[1]-e[1]);if(c<1e-4)return;let l=n*s;na.push({a:e,b:t,w:n,w2:l,made:B});let u=S(Math.ceil(c/.035),1,120);for(let s=0;s<u;s++){let c=[e[0]+(t[0]-e[0])*(s/u),e[1]+(t[1]-e[1])*(s/u)],d=[e[0]+(t[0]-e[0])*((s+1)/u),e[1]+(t[1]-e[1])*((s+1)/u)],f=Math.hypot((c[0]+d[0])/2-r[0],(c[1]+d[1])/2-r[1]);oa(c,1.6)&&L.push({a:c,b:d,w:n+(l-n)*(s/u),w2:n+(l-n)*((s+1)/u),crackAt:B+f/sn,goldAt:B+i+f/a,heat:o,cracked:!1})}}function da(e,t,n,r,i,a){if(oa(e,1.5))for(let o of[n,n+Math.PI])Math.abs(Math.atan2(Math.sin(t-o),Math.cos(t-o)))<.25||F()<.2||R.push({c:e,a:t,b:o,w:r*.8,size:Math.min(C(F,.02,.085)*Math.min(1,r/.006),a*.75),at:i,step:0})}let eo=e=>t=>B+Math.hypot(t[0]-e[0],t[1]-e[1])/sn+.02;function to(e,t,n,r,i,a,o,s,c=!0){let l=e,u=t,d=n,f=null,p=0;for(let e=0;e<5&&d>.04;e++){let t=[l[0]+u[0]*.004,l[1]+u[1]*.004],n=I.find(e=>la(e)&&lt(e.pts,t));if(!n||n.area<.01)return;let[m,h,g]=ct(n.pts,t,u);if(!Number.isFinite(m))return;let _=[t[0]+u[0]*m,t[1]+u[1]*m],v=[ot(n.pts,t,u),ot(n.pts,t,[-u[0],-u[1]])];if(v.some(e=>st(e).inr<.014))return;ca(n,v,eo(i)),ua(l,_,r,i,a,o,s,.7);let ee=e=>B+a+Math.hypot(e[0]-i[0],e[1]-i[1])/o,y=Math.atan2(u[1],u[0]);if(f!==null&&da(l,y,f,r,ee(l),Math.min(m,p)),da(_,y+Math.PI,h,r,ee(_),Math.min(m,g)),e===0&&c){let[e,t,c]=ct(n.pts,l,[-u[0],-u[1]]);if(Number.isFinite(e)){let n=[l[0]-u[0]*e,l[1]-u[1]*e];ua(l,n,r,i,a,o,s,.7),da(n,y,t,r,ee(n),Math.min(e,c))}}f=h,p=g,d-=m,l=_;let b=C(F,-.3,.3);u=[u[0]*Math.cos(b)-u[1]*Math.sin(b),u[0]*Math.sin(b)+u[1]*Math.cos(b)],r*=.8}}function no(e,t,n,r,i,a,o,s){let c=I.find(t=>la(t)&&lt(t.pts,e));if(!c)return[];let l=F()*Math.PI*2,u=Array.from({length:t},(e,n)=>l+(n+C(F,-.3,.3))/t*Math.PI*2),d=u.map(e=>[Math.cos(e),Math.sin(e)]),f=d.map(t=>ct(c.pts,e,t)),p=f.map(e=>e[0]),m=Array.from({length:n},(e,t)=>u.map(()=>r*(.16+.84*((t+.5)/(n-.5))**1.2)*C(F,.8,1.2))),h=[];for(let r=0;r<t;r++){let l=(r+1)%t,f=ot(ot(c.pts,e,d[r]),e,[-d[l][0],-d[l][1]]);for(let t=0;t<n;t++){let n=m[t][r],c=m[t][l];if(n>p[r]*.94||c>p[l]*.94)break;if(F()<.16+.1*t)continue;let g=[e[0]+d[r][0]*n,e[1]+d[r][1]*n],_=[e[0]+d[l][0]*c,e[1]+d[l][1]*c],v=[_[0]-g[0],_[1]-g[1]],ee=ot(f,g,v),y=ot(f,g,[-v[0],-v[1]]);if(st(ee).area<2e-5||st(y).area<2e-5)continue;h.push(ee),f=y,ua(g,_,i*.66,e,a+.15*V,o,s);let b=Math.atan2(v[1],v[0]);da(g,b,u[r],i*.7,B+a+.3*V+n/o,Math.min(Math.hypot(...v),n,p[r]-n)),da(_,b+Math.PI,u[l],i*.7,B+a+.3*V+c/o,Math.min(Math.hypot(...v),c,p[l]-c))}h.push(f)}let g=ca(c,h,eo(e));return d.forEach((n,c)=>{let l=[e[0]+n[0]*p[c],e[1]+n[1]*p[c]];ua(e,l,i*C(F,.8,1.35),e,a,o,s,.45),da(l,u[c]+Math.PI,f[c][1],i*.8,B+a+p[c]/o,Math.min(p[c],f[c][2])),R.push({c:e,a:u[c],b:u[(c+1)%t],w:i,size:Math.min(C(F,.03,.06),p[c]*.75,p[(c+1)%t]*.75),at:B+a,step:0}),r*1.7>p[c]&&to(l,n,r*1.7-p[c],i*.7,e,a,o,s,!1)}),na.push({a:e,b:e,w:i*1.2,w2:i*1.2,made:B}),L.push({a:e,b:e,w:i*1.2,w2:i*1.2,crackAt:B,goldAt:B+a,heat:s,cracked:!1}),g}function ro(e,t){let n=I.reduce((e,t)=>e+(t.kind===5&&oa(t.c)?t.area:0),0)/(4*A*j/M**2),r=I.filter(e=>la(e)&&e.kind===0&&oa(e.c,.95)&&e.inr>.022&&e.area<.05).map(t=>({s:t,d:Math.hypot(t.c[0]-e[0],t.c[1]-e[1])+F()*.25})).sort((e,t)=>e.d-t.d).slice(0,t);for(let{s:e,d:t}of r)e.lostAt=B+t/sn+.08,e.backAs=e.inr<f*.75&&n<.12&&F()<.62?5:1+Math.floor(F()*4),e.backAt=e.lostAt+V*(e.backAs===5?C(F,1,3):C(F,3,8))}function io(e,t=.85){let n=null,r=-1;for(let i=0;i<40;i++){let i=[C(F,-t,t)*A/M,C(F,-t,t)*j/M],a=I.find(e=>la(e)&&lt(e.pts,i));if(!a||a.area<e)continue;let o=Math.min(1,Math.hypot(i[0]-H[0],i[1]-H[1])/.7),s=(Math.min(a.area,1.2)+.1)*(.4+o)*(.5+F());s>r&&(r=s,n=i)}return n}function ao(e){I=[],na=[],L=[],ra=[],R=[],z=[];let t=rn;I.push(sa(0,[[-6.5,-6.5],[t,-6.5],[t,t],[-6.5,t]],null,0)),z.push(I[0]),aa=.06,ia=0;let n=.55,r=.42,i=C(F,.35,.6)*A*(F()<.5?-1:1),a=C(F,-.3,.3)*j,o=C(F,1.1,2);oo([i,a],o,n,r),oo([i*.4,a*.5],o+C(F,1.1,1.9),n,r),oo([-i*.9,-a-.2*j],o+C(F,.7,1.4),n,r),e||so()}function oo(e,t,n,r){to(e,[Math.cos(t),Math.sin(t)],9,.0052,e,.4,n,r)}function so(){for(let e of L)e.crackAt=e.goldAt=B,e.heat=0;for(let e of R)e.at=-1e9;for(let e of I)e.loose=.22,e.freeAt=0,e.backAt<1/0&&(e.kind=e.backAs,e.lostAt=e.backAt=1/0,e.grow=e.kind===5?.09:0)}let co=()=>S((I.length-8)/nn,0,1);function lo(e){let t=0;for(;co()<e&&t++<400;){let e=t%9==1,n=io(e?.05:.012);if(!n)break;H=n,e?(no(n,9,3,.5,.0075,0,1,0),ro(n,2)):t%3==0?no(n,4,1,.16,.0055,0,1,0):to(n,[Math.cos(t),Math.sin(t)],.3,.005,n,0,1,0)}aa=e*.9,ia=e*230,so()}let uo=0,es=0,ts=0,ns=0,rs=0,U=0,is=-1,as=0,os=0,W=0,ss=0,cs=0,ls=0,us=99,ds=0,ec=99,tc=0,nc=0,rc=.1,ic=0,ac=0,G=0,K=-1,oc=0,sc,cc=[0,1,2,3].map(()=>({x:0,y:0,r:0,a:0})),lc=0,q={x:0,y:0,r:9,a:0},J=new Float32Array(24),uc=new Float32Array(24),dc=new Float32Array(24).fill(.3),el=[],Y=[],X=0,Z=0,tl=0,nl=.1,Q=1;function rl(e){let t=(e[0]-X)*Q,n=(e[1]-Z)*Q,r=Math.cos(-tl),i=Math.sin(-tl),a=t*r-n*i,o=t*i+n*r,s=1/(1+nl*o/j);return[a*s,o*s]}function il(e,t,n){let[r,i]=rl(e);for(let e=0;e<t&&Y.length<an;e++){let e=F()*Math.PI*2,t=n*F()**1.6,a=+(F()<.3);Y.push({x:r,y:i,vx:Math.cos(e)*t,vy:Math.sin(e)*t+n*.15,size:C(F,.0016,a?.005:.0038),life:0,span:C(F,.5,1.6),chip:a,far:0,tw:F()*6.28})}}function al(e,t){cc[lc]={x:e[0],y:e[1],r:.02,a:.35+.75*t},lc=(lc+1)%4;for(let n of I){if(!oa(n.c,1.2))continue;let r=n.c[0]-e[0],i=n.c[1]-e[1],a=Math.hypot(r,i)+.02,o=t*Math.exp(-a*2.2)*(.35+n.loose);n.vx+=r/a*o*-1.5,n.vy+=i/a*o*-1.5,n.vl+=o*.22}let n=4+Math.floor(F()*3),r=F()*6.28;for(let i=0;i<n;i++){let a=r+i/n*6.28+C(F,-.3,.3),o=e,s=3+Math.floor(t*5*F());for(let e=0;e<s;e++){a+=C(F,-.28,.28);let t=C(F,.025,.07),n=[o[0]+Math.cos(a)*t,o[1]+Math.sin(a)*t];el.push({a:o,b:n,at:B+e*.012,v:1.25}),o=n}}}function ol(e,t){let n=490-I.length,r=10+nn*(1-Math.exp(-ia/150))*1.06,i=t||e>=.5&&ec>=8&&I.length<r;nc=0;let a=V*(t?.9:.5),o=S(.75/V,.6,2.4),s=(i?io(.12,.55)??io(.04,.75):io(.018))??io(.004)??H;if(H=s,n>0&&i){ec=0;let n=t?1:.35+.4*e;no(s,Math.round(6+7*n),t?5:2+Math.round(F()),.28+.5*n,.0056+.0032*n,a,o,.95+.25*n),ro(s,t?6:I.length>60?2:1),il(s,t?110:34,t?2.1:1.1)}else if(n>0&&I.length<r+14){if(e>.6&&F()<.3)no(s,3+Math.floor(F()*2),1,.12,.0052,a,o,.9);else{let t=F()*6.28;to(s,[Math.cos(t),Math.sin(t)],.12+.5*e*F(),.0026+.0036*e*F(),s,a,o,.85)}il(s,8+Math.round(8*e),.7)}else il(s,6,.5);al(s,t?1.25:e)}function sl(){K>=0||(K=0,oc=0,ui[1]=Math.random()*40,ou(1))}function cl(t,i,a){let o=e=>Math.exp(-a/e),s=(e,t,n)=>e+(Math.min(1.4,t*i)-e)*(1-o(n));t.beat.confidence>.3&&t.beat.period>0&&(V=S(t.beat.period,.3,1.1));let c=t.silent?0:t.level.rms;U+=(Math.min(1,c*i*2.2)-U)*(1-o(.4)),is<0?c>0&&(is=as=c):(is+=(c-is)*(1-o(.3)),as+=(c-as)*(1-o(6)),os+=a);let l=as>.01?S((is/as-1.1)*3,0,1)*S((os-3)/3,0,1):0;if(W+=(l-W)*(1-o(l>W?.12:1.1)),ss=W>.5&&cs<=.5&&us>1.5?6:Math.max(0,ss-a),cs=W,ls+=a,us+=a,t.silent?tc+=a:(ia+=a*(.35+.65*Math.min(1,U*1.7)),tc=0),nc+=a,n(t)){let n=Math.min(1,e(t)*Math.sqrt(i));if(uo=Math.max(uo,n),ds++,ec++,K<0){let i=e(t)>=r,a=os>5&&(ss>0?us>4&&(i||ss<4.5):i&&us>10&&ls>3);i&&(ls=0),a&&(ss=0,us=0,ac=1),ol(n,a)}else cc[lc]={x:C(F,-1,1)*A,y:C(F,0,1)*j,r:.02,a:.5*n},lc=(lc+1)%4;ic+=.5*n}if(K<0&&!t.silent&&nc>7){nc=0;let e=io(.05);if(e){H=e;let t=F()*6.28;to(e,[Math.cos(t),Math.sin(t)],.5,.0046,e,V,.5,.6)}}if(t.onsets.snare.hit){let e=Math.min(1.1,(.35+.65*t.onsets.snare.strength)*Math.sqrt(i));Object.assign(q,{x:H[0],y:H[1],r:0,a:Math.max(q.a,e)})}t.onsets.hat.hit&&(aa=Math.min(1,aa+.0035*Math.min(1.5,i)*(1-aa))),uo*=o(.16),ic*=o(.22),ac*=o(.35),es=s(es,t.onsets.kick.envelope,.04),ts=s(ts,t.onsets.snare.envelope,.04),ns=s(ns,t.onsets.hat.envelope,.03),rs=s(rs,t.silent?0:t.bands.bass,.1);let u=t.bands,d=u.sub+u.bass,f=u.lowMid+u.mid,p=u.highMid+u.treble,m=d+f+p+.05,h=J[8]*.2+J[11]*.35+J[14]*.35,g=ea>=0?[-.15,.5,1.15][ea]:S(.5+1.5*(f/m-.36)-1.5*(p/m-.16)+.5*(U-.4)+.25*(h-.35),0,1);rc+=(g-rc)*(ea>=0?1:1-o(1.2)),K<0&&((I.length>=nn||ia>420)&&(oc+=a,is<as*.8||oc>24)&&sl(),tc>6&&co()>.04&&sl())}function ll(e,n,r){let i=e.spectrum({fftSize:2048,smoothing:.75}),a=1-Math.exp(-r/.2),o=1-Math.exp(-r/1.5),s=1-Math.exp(-r/2.5);for(let r=0;r<24;r++){let c=Math.floor(2*220**(r/24)),l=Math.max(c+1,Math.floor(2*220**((r+1)/24))),u=e.silent?0:t(i,c,l)/255;uc[r]=u<uc[r]?u:uc[r]+(u-uc[r])*o,dc[r]=u>dc[r]?u:dc[r]+(u-dc[r])*s;let d=S((u-uc[r])/Math.max(.12,dc[r]-uc[r])*Math.min(1,u*3)*n,0,1);J[r]=d>J[r]?J[r]+(d-J[r])*.6:J[r]+(d-J[r])*a}}let $=[],ul=[],dl=[],eu=(e,t)=>[...e.c,e.a,e.b,e.w,e.size*1.3,e.size*t,0];function tu(e){let t=Math.min(e,1/30);for(let n of I){if(B>n.freeAt){let r=S(.2/(Math.sqrt(n.area)+.06),.25,1.5),i=Math.min((.055+.17*rs*n.loose+.1*W*n.loose)*r,.016/Math.sqrt(n.area)),a=(n.dir[0]*i-n.tx)*190-n.vx*13,o=(n.dir[1]*i-n.ty)*190-n.vy*13;n.vx+=a*t,n.vy+=o*t,n.tx=S(n.tx+n.vx*t,-.4,.4),n.ty=S(n.ty+n.vy*t,-.4,.4);let s=((.012+.03*rs)*n.loose*r-n.lift)*150-n.vl*12;n.vl+=s*t,n.lift=S(n.lift+n.vl*t,-.05,.09),n.loose+=(.22-n.loose)*(1-Math.exp(-e/(V*14)))}B>n.lostAt&&(B<n.backAt?n.there=Math.max(0,n.there-e/.16):n.backAs===5?(n.grow===0&&$.push([n.c[0],n.c[1],n.c[0],n.c[1],n.inr*.9,n.inr+.05,1.15,0]),n.grow+=e/(V*2.2)*.085,n.grow>=.085&&(n.grow=.09,n.kind=5,n.there=1,n.lostAt=n.backAt=1/0,n.loose=.2)):(n.there===0&&(n.kind=n.backAs,n.lift=-.05,n.loose=.8),n.there=Math.min(1,n.there+e/.5),n.there>=1&&(n.lostAt=n.backAt=1/0)));let r=n.id*4,i=d*4+r,a=d*8+r;T[r]=n.c[0],T[r+1]=n.c[1],T[r+2]=n.tx,T[r+3]=n.ty,T[i]=n.lift,T[i+1]=n.grow,T[i+2]=n.kind,T[i+3]=n.there,T[a]=n.seed,T[a+1]=B>n.freeAt?S((n.loose-.22)/.78,0,1):0}}function nu(){let e=0;for(let t of L)!t.cracked&&B>=t.crackAt&&(t.cracked=!0,ul.push([...t.a,...t.b,t.w*.8,f,1,t.w2*.8])),t.cracked&&B>=t.goldAt?(ul.push([...t.a,...t.b,t.w,f,2,t.w2]),t.heat>0&&$.push([...t.a,...t.b,t.w+.004,.03,t.heat,0])):L[e++]=t;L.length=e,e=0;for(let t of R){let n=Math.min(1,(B-t.at)/(V*1.6));n>0&&n*24>=t.step&&(dl.push(eu(t,n)),t.step===0&&t.at>0&&$.push([...t.c,...t.c,.008,.045,1,0]),t.step=Math.floor(n*24)+1,n>=1)?ra.push(t):R[e++]=t}R.length=e,e=0;for(let t of el)B>=t.at?$.push([...t.a,...t.b,4e-4,.0068,0,t.v]):el[e++]=t;el.length=e}function ru(e){if(Y.length<an&&F()<e*(4+26*U)){let e=+(F()<.25);Y.push({x:C(F,-1,1)*A,y:C(F,-1,1)*j,vx:C(F,-.03,.03),vy:C(F,-.03,.02),size:e?C(F,.008,.02):C(F,.0012,.0032),life:0,span:C(F,3,7),chip:0,far:e,tw:F()*6.28})}let t=0;for(let n of Y){if(n.life+=e,n.life>n.span)continue;let r=Math.exp(-e*(n.span>2.5?.3:3.2));n.vx*=r,n.vy=n.vy*r-e*(n.span>2.5?0:.35+.5*n.chip),n.x+=n.vx*e,n.y+=n.vy*e;let i=n.life/n.span,a=Math.min(1,i*8)*(1-i)*(.55+.45*Math.sin(n.tw+n.life*(5+7*(1-n.far)))),o=Math.hypot(n.vx,n.vy);dn.data.set([n.x,n.y,n.size,(n.far?.07:n.span>2.5?.7:3.2*(1-.8*n.chip))*a*(.6+.8*U),Math.atan2(n.vy,n.vx),Math.min(5,o*4),n.chip,n.far],t*8),Y[t++]=n}Y.length=t}function iu(e,t,n,r){p.enable(p.BLEND);for(let i=0;i<n.length;i+=on){let a=n.slice(i,i+on);a.forEach((e,t)=>un.data.set(e,t*8)),p.bindBuffer(p.ARRAY_BUFFER,un.buf),p.bufferSubData(p.ARRAY_BUFFER,0,un.data,0,a.length*8),p.blendEquation(r),p.blendFunc(p.ONE,p.ONE),x.drawInstanced(e,t,un.vao,6,a.length)}p.blendEquation(p.FUNC_ADD),p.disable(p.BLEND),n.length=0}function au(e){let t=[];for(let n of e)for(let e=1;e<n.pts.length-1;e++)for(let r of[n.pts[0],n.pts[e],n.pts[e+1]])t.push(r[0],r[1],n.id);t.length&&(p.bindBuffer(p.ARRAY_BUFFER,er),p.bufferData(p.ARRAY_BUFFER,new Float32Array(t),p.STREAM_DRAW),x.drawInstanced(or,g.shard,tr,t.length/3,1))}function ou(e){for(let[t,n]of[[g.glazeA,P[e].a],[g.glazeB,P[e].b],[g.glazeC,P[e].c]])x.use(t),p.uniform1f(t.loc(`seed`),ui[e]),x.draw(n,t)}function su(e,t){p.bindFramebuffer(p.FRAMEBUFFER,e.fbo),p.clearColor(t,t,0,1),p.clear(p.COLOR_BUFFER_BIT)}function cu(){li=!1,su(N,f),su(ar,0),ou(0),K>=0&&ou(1);let e=[];for(let t of na)(B-t.made>.1||!L.length)&&e.push([...t.a,...t.b,t.w*.8,f,1,t.w2*.8],[...t.a,...t.b,t.w,f,2,t.w2]);for(let e of L)e.cracked=!1;iu(N,g.seam,e,p.MIN),iu(N,g.pool,ra.map(e=>eu(e,1)),p.MIN),au(I),z=[]}let lu=``,uu=0,du=null;function ed(e){if(e===lu||(lu=e,uu=0,du?.remove(),du=null,!e))return;let t=new Image;t.alt=``,t.style.cssText=`position:absolute;inset:0;width:100%;height:100%;object-fit:cover;pointer-events:none`,t.src=e,du=t}function td(e,t){if(!e.complete||!e.naturalWidth)return;e.isConnected||(/^https:\/\/sendspin-demo\.voltviz\.com\/artwork\/[56]\.png$/.test(e.src)&&(e.style.setProperty(`object-view-box`,`inset(2% 35% 57% 1%)`),e.style.objectPosition=`50% 20%`),h.before(e)),uu=Math.min(1,uu+t*1.6);let n=Math.cos(tl),r=Math.sin(tl),i=rr/(2*j),a=1/(1-nl),o=Math.max(Q*w/M,a*(n+Math.abs(r)*j/A)+Q*Math.abs(X)/A,a*(n+Math.abs(r)*A/j)+Q*Math.abs(Z)/j)/i,s=(e,t,n)=>[e*i,-t*i,0,n+t*nl/j];e.style.transform=`matrix3d(${[...s(n*o,-r*o,0),...s(-r*o,-n*o,0),0,0,1,0,...s(-Q*(n*X+r*Z),Q*(r*X-n*Z),1)].join(`,`)})`}function nd(e,t){let n=b.data;n.set([A,j,2*j/k,Q],0),n.set([X,Z,tl,nl],4),n.set([oi,si,ci,aa],8),n.set([e,G,uo,W],12),n.set([es,ts,ns,rs],16),n.set([rc,uu,.35+.65*U,.0105*co()**1.4],20);let r=2.35+.42*Math.sin(G*.21)+.12*Math.sin(G*.083);n.set([Math.cos(r),Math.sin(r),.42,.86+.16*U+.1*uo],24),n.set([+(K>=0),K>=0?si*1.35-K*si*2.75:0,0,G],28),n.set([q.x,q.y,q.r,q.a],32),n.set([l,u,U,t*Math.PI/180],36),cc.forEach((e,t)=>n.set([e.x,e.y,e.r,e.a],40+t*4)),n.set(J,56),n.set([1.22+.1*uo+.12*W,.75+.3*W,.035,0],80),n.set([D,nr,O,k],84)}let rd=!1;return c.instance({resize:function(e,t,n){let r=Math.max(1,e),i=Math.max(1,t);rr=i;let s=n;r*i*s*s>ut&&(s=Math.sqrt(ut/(r*i))),D=Math.max(2,Math.round(r*s)),nr=Math.max(2,Math.round(i*s)),h.width=D,h.height=nr;let c=Math.min(dt,Math.sqrt(en/(D*nr)));O=Math.max(2,Math.round(D*c)),k=Math.max(2,Math.round(nr*c));let l=D/nr;j=Math.sqrt(16/9/l),A=j*l;for(let e of ir)o(p,e);ir=[];let u=(e,t,n,r=`linear`)=>{let i=a(p,Math.ceil(e),Math.ceil(t),n,r);return ir.push(i),i},d=Math.min(1,Math.sqrt(tn/(O*k*w*w)))*w,f=O*d,m=k*d;N=u(f,m,`rg16f`),ar=u(f*.7,m*.7,`rg16f`),or=u(f,m,`r16f`,`nearest`),P=[0,1].map(()=>({a:u(f,m,`rgba16f`),b:u(f/2,m/2,`rgba16f`),c:u(f,m,`rgba16f`)})),sr=u(f/3,m/3,`rgba16f`),cr=u(f/3,m/3,`r16f`),lr=u(f/6,m/6,`rgba16f`),ur=u(f/6,m/6,`rgba16f`),dr=u(f/24,m/24,`rgba16f`),ei=u(f/24,m/24,`rgba16f`),ti=u(O,k,`rgba16f`),ni=u(O/4,k/4,`rgba16f`),ri=u(O/4,k/4,`rgba16f`),ii=u(O/16,k/16,`rgba16f`),ai=u(O/16,k/16,`rgba16f`),li=!0},frame({audio:e,settings:t,dt:n,time:r,metadata:i}){sc&&i?.title&&i.title!==sc&&co()>.04&&sl(),sc=i?.title,ed(i?.artwork_url?.trim()??``);let a=t.speed;Math.abs(M-t.scale)>.001&&(M=t.scale,li=!0),oi=A*w/M,si=j*w/M,ci=2*si/N.h,rd||(rd=!0,ao(ta===0),ta>0&&lo(ta)),ll(e,t.sensitivity,n),cl(e,t.sensitivity,n),B+=n*a,G+=n*a*(.5+.9*U);for(let e of cc)e.r+=n*a*(2.4-Math.min(1.2,e.r*.5)),e.a*=Math.exp(-n/.34);q.r+=n*a*4.2,q.a*=Math.exp(-n/.26),K>=0&&(K+=n*a/5.5)>=1&&(K=-1,P.reverse(),ui.reverse(),ao(!0),li=!0),X=.05*Math.sin(G*.11)+.01*ac*Math.sin(r*47),Z=.035*Math.sin(G*.083+1)+.01*ac*Math.cos(r*39),X/=M,Z/=M,tl=.035*Math.sin(G*.061),nl=.085+.03*Math.sin(G*.07),Q=M*(1.09+.05*Math.sin(G*.047)+.014*ic+.03*W),du&&td(du,n),tu(n*Math.min(1.5,a)),nu(),ru(n),nd(r,t.hueShift),b.upload(),li&&cu(),z.length&&(au(z),z=[]),ul.length&&iu(N,g.seam,ul,p.MIN),dl.length&&iu(N,g.pool,dl,p.MIN),p.enable(p.BLEND),p.blendColor(Math.exp(-n*a/2.1),Math.exp(-n*a/.55),1,1),p.blendFunc(p.ZERO,p.CONSTANT_COLOR),x.draw(ar,g.fade),p.disable(p.BLEND),$.length&&iu(ar,g.heat,$,p.MAX),p.bindTexture(p.TEXTURE_2D,E),p.texSubImage2D(p.TEXTURE_2D,0,0,0,d,3,p.RGBA,p.FLOAT,T),x.draw(cr,g.height,[or.tex,E]),x.draw(sr,g.emit,[N.tex,ar.tex,or.tex,E,P[0].c.tex]),x.draw(lr,g.down,[sr.tex]),x.draw(ur,g.blurH,[lr.tex]),x.draw(lr,g.blurV,[ur.tex]),x.draw(ei,g.down,[lr.tex]),x.draw(dr,g.blurH,[ei.tex]),x.draw(ei,g.blurV,[dr.tex]),x.draw(ti,g.scene,[N.tex,ar.tex,or.tex,E,P[0].a.tex,P[0].b.tex,P[1].a.tex,P[1].b.tex,lr.tex,ei.tex,cr.tex,P[0].c.tex,P[1].c.tex]),Y.length&&(p.bindBuffer(p.ARRAY_BUFFER,dn.buf),p.bufferSubData(p.ARRAY_BUFFER,0,dn.data,0,Y.length*8),x.drawInstanced(ti,g.dust,dn.vao,6,Y.length,{additive:!0})),x.draw(ri,g.bright,[ti.tex]),x.draw(ni,g.blurH,[ri.tex]),x.draw(ri,g.blurV,[ni.tex]),x.draw(ai,g.down,[ri.tex]),x.draw(ii,g.blurH,[ai.tex]),x.draw(ai,g.blurV,[ii.tex]),x.draw(null,g.final,[ti.tex,ri.tex,ai.tex])},dispose(){du?.remove();for(let e of ir)o(p,e);p.deleteTexture(E),p.deleteBuffer(un.buf),p.deleteBuffer(dn.buf),p.deleteBuffer(er)}})};c(`glaze`,`Glaze`,cn),c(`damage`,`Mended at the start`,[[`0`,`Whole plate`],[`0.3`,`A few cracks`],[`0.6`,`Many cracks`],[`1`,`Full of gold`]],{standard:`0`});export{ln as default};