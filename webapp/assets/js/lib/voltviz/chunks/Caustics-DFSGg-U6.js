import{i as e,n as t,r as n}from"./audio-CJlcJ_wn.js";import{n as r,t as i}from"./shots-j3XGsknx.js";import{a,i as o,n as s,r as c,t as l}from"./webgl2-dIQP40bx.js";import{t as u}from"./options-B0yfKLTx.js";var d=2073600,f=[[1,.8],[1,.68],[1,.58],[.85,.58],[.75,.58]],p=384,m=216,h=1440,ee=810,g=128,te=16,ne=4.2,_=16/p*.62/ne,re={res:1,cam:1,camR:1,camU:1,camF:1,opt:1,fig0:1,fig1:1,turn:1,snd:1,lampA:1,lampB:1,front:1,colA:2,colB:2,water:2,floor:2,mat:2,lens:1},ie={},ae=0,v=`layout(std140) uniform U {
`;for(let[e,t]of Object.entries(re))ie[e]=ae,ae+=t*4,v+=`  vec4 ${e}${t>1?`[${t}]`:``};
`;v+=`} u;
`;var y=e=>e.toFixed(4),b=v+`
const float PI = 3.14159265;
const vec2 POOL = vec2(${y(16)}, ${y(9)});
const float DEPTH = ${y(3)};
float sat(float x) { return clamp(x, 0.0, 1.0); }
float p5(float x) { float y = x * x; return y * y * x; }
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
/** 0 where the old look still is, 1 where the wave front has passed. */
float fresh(vec2 p) { return smoothstep(u.front.z + u.front.w, u.front.z - u.front.w, length(p - u.front.xy)); }
`,oe=l+b+`
uniform highp sampler2D waveT;
uniform vec4 uStep;            // dt, (c dt / dx)^2 / dt, drag, number of drops
uniform vec4 uDrop[16]; // x, z, radius, power
uniform vec4 uChop;            // direction, place, power
uniform vec4 uEdge;            // left, right, time of the pulse
vec2 at(ivec2 c) { return texelFetch(waveT, clamp(c, ivec2(0), textureSize(waveT, 0) - 1), 0).xy; }
void main() {
  ivec2 c = ivec2(gl_FragCoord.xy);
  vec2 s = at(c);
  vec2 a = at(c + ivec2(1, 0)) + at(c - ivec2(1, 0)) + at(c + ivec2(0, 1)) + at(c - ivec2(0, 1));
  vec2 b = at(c + ivec2(1, 1)) + at(c - ivec2(1, 1)) + at(c + ivec2(1, -1)) + at(c + ivec2(-1, 1));
  vec2 lap = (4.0 * a + b - 20.0 * s) / 6.0;
  float v = s.y + lap.x * uStep.y + lap.y * 0.07;
  vec2 p = (vUv - 0.5) * POOL;
  int n = int(uStep.w);
  for (int i = 0; i < n; i++) {
    vec4 d = uDrop[i];
    vec2 q = (p - d.xy) / d.z;
    float r2 = dot(q, q);
    if (r2 < 12.0) v -= d.w * (1.0 - r2) * exp(-r2);
  }
  if (uChop.w > 0.0) {
    // long crests across the pool, as if it was struck with the edge of a hand
    float k = (dot(p, uChop.xy) - uChop.z) / 0.3;
    v += uChop.w * k * exp(-k * k) * (0.6 + 0.4 * sin(dot(p, vec2(-uChop.y, uChop.x)) * 2.1 + uChop.z * 7.0));
  }
  float l = (p.x + 0.5 * POOL.x) / 0.4, r = (0.5 * POOL.x - p.x) / 0.4;
  v += uEdge.x * exp(-l * l) + uEdge.y * exp(-r * r);
  v *= uStep.z;
  fragColor = vec4(clamp((s.x + v * uStep.x) * (1.0 - 0.35 * uStep.x), -0.6, 0.6), clamp(v, -8.0, 8.0), 0.0, 1.0);
}
`,se=l+b+`
uniform highp sampler2D waveT;
uniform sampler2D dataT;
const float W = 0.2;
float ridge(float d, float w) { return w * w * exp(-0.5 * d * d / (w * w)); }
float row(float x, float r) { return texture(dataT, vec2(x, (r + 0.5) / ${y(te)})).r; }
float spec(float x) { return row(clamp(x, 0.004, 0.996), ${y(14)}); }

/** Standing waves in n directions: triangles, squares, or patterns that never repeat. */
float mandala(vec2 p, float n, float s) {
  float h = 0.0, k = 2.0 * PI / (1.5 - 0.25 * u.snd.x), m = 0.0;
  for (float i = 0.0; i < n; i++) {
    float a = u.turn.x * 0.35 + PI * i / n;
    float q = dot(p, vec2(cos(a), sin(a)));
    h += cos(q * k);
    m += cos(q * k * 2.0 + PI * 0.5 * s);
  }
  return s * (h * 3.8 / (n * k * k) + m * 0.5 * u.snd.w / (n * k * k));
}
/** The spectrum bent into rings, low notes below, mirrored left and right. */
float rings(vec2 p, float s) {
  float a = abs(atan(p.x, p.y)) / PI, r = length(p), v = spec(a), h = 0.0;
  for (float i = 0.0; i < 3.0; i++) h += ridge(r - (0.75 + i * 1.25 + (0.35 + 0.3 * i) * v + 0.25 * u.snd.y), W - 0.02 * i);
  return h * s * 1.25;
}
/** The waveform of this moment in front, the past behind it. */
float waves(vec2 p, float s) {
  float y = (p.y + 0.5 * POOL.y) / 0.72 - u.turn.w, r0 = floor(y + 0.5), h = 0.0;
  for (float i = -1.0; i <= 1.0; i++) {
    float r = r0 + i, age = ${y(13)} - r;
    if (r < 0.0 || age < 0.0) continue;
    float x = p.x / 15.0 + 0.5, v = row(x, r), dv = (row(x + 0.004, r) - row(x - 0.004, r)) / (0.008 * 15.0) * 0.85;
    h += ridge((y - r) * 0.72 - v * 0.85, 0.16) / (1.0 + 0.5 * dv * dv) * (1.0 - 0.6 * age / ${y(14)});
  }
  return h * s * 1.7;
}
/** A hundred lenses, each with a note: loud ones burn a star on the floor. */
float lenses(vec2 p, float s) {
  const vec2 G = vec2(0.98, 0.85);
  float h = 0.0, y0 = floor(p.y / G.y + 0.5);
  for (float j = -1.0; j <= 1.0; j++) {
    float y = y0 + j, o = 0.5 * mod(abs(y), 2.0), x = floor(p.x / G.x - o + 0.5) + o;
    vec2 c = vec2(x, y) * G, d = p - c;
    float v = spec(length(c) / 7.2);
    h += 0.04 * pow(max(1.0 - dot(d, d) / 0.24, 0.0), 3.0) * (0.1 + 1.25 * v);
  }
  return h * (0.35 + 0.8 * s);
}
float spiral(vec2 p, float n, float s) {
  float r = length(p), a = atan(p.y, p.x), k = 2.0 * PI / 1.35;
  return s * 1.5 / (k * k) * cos(n * a + k * r - u.turn.x * 5.0) * smoothstep(0.25, 1.3, r);
}
/** A flower that opens on the beat, with its echoes around it. */
float flower(vec2 p, float n, float s) {
  float r = length(p), a = atan(p.x, p.y) + u.turn.x * 0.4, c = abs(cos(0.5 * n * a));
  float R = 0.9 + (0.8 + 0.7 * u.snd.y) * sqrt(c), h = 0.0;
  for (float i = 0.0; i < 3.0; i++) h += ridge((r - R * (0.5 + 0.75 * i)) / (1.0 + 0.5 * (1.0 - c)), 0.19);
  return h * s * 1.25;
}
float drawing(vec4 g, vec2 p) {
  int id = int(g.x);
  if (g.y < 0.01 || id == 0) return 0.0;
  float s = abs(g.z), h;
  if (id == 1) h = mandala(p, g.w, g.z);
  else if (id == 2) h = rings(p, s);
  else if (id == 3) h = waves(p, s);
  else if (id == 4) h = lenses(p, s);
  else if (id == 5) h = spiral(p, g.w, g.z);
  else h = flower(p, g.w, s);
  return h * g.y;
}
void main() {
  vec2 p = (vUv - 0.5) * POOL;
  float h = texelFetch(waveT, ivec2(gl_FragCoord.xy), 0).x;
  // the swell: nine waves of nearly the same length, from all sides, so that they make cells of light
  float t = u.turn.y, sw = 0.0;
  for (int i = 0; i < 9; i++) {
    float k = 2.7 + 0.31 * float((i * 4) % 9), a = float(i) * 2.39996 + 0.5;
    sw += sin(dot(p, vec2(cos(a), sin(a))) * k + t * sqrt(k) * 0.75 + float(i * i)) / (k * k);
  }
  h += sw * 0.62 * u.turn.z;
  fragColor = vec4(h + drawing(u.fig0, p) + drawing(u.fig1, p), 0.0, 0.0, 1.0);
}
`,ce=l+b+`
uniform highp sampler2D heightT;
float at(ivec2 c) { return texelFetch(heightT, clamp(c, ivec2(0), textureSize(heightT, 0) - 1), 0).x; }
void main() {
  ivec2 c = ivec2(gl_FragCoord.xy);
  float a = at(c + ivec2(-1, -1)), b = at(c + ivec2(0, -1)), d = at(c + ivec2(1, -1)), e = at(c + ivec2(-1, 0)), g = at(c + ivec2(1, 0));
  float h = at(c + ivec2(-1, 1)), i = at(c + ivec2(0, 1)), j = at(c + ivec2(1, 1)), m = at(c);
  vec2 dx = POOL / vec2(textureSize(heightT, 0));
  vec2 s = vec2(d + 2.0 * g + j - a - 2.0 * e - h, h + 2.0 * i + j - a - 2.0 * b - d) / (8.0 * dx);
  // water stands square against a wall: no light leaves the pool
  s *= smoothstep(0.0, 0.5, 0.5 * POOL - abs((vUv - 0.5) * POOL));
  fragColor = vec4(s, m, 1.0);
}
`,le=b+`
uniform sampler2D slopeT;
out vec2 from;
flat out vec3 tone;
void main() {
  ivec2 n = textureSize(slopeT, 0), c = ivec2(gl_VertexID % n.x, gl_VertexID / n.x);
  vec2 uv = vec2(c) / vec2(n - 1);
  float k = u.opt.x > 0.5 ? 1.0 + (float(gl_InstanceID) - 1.0) * u.opt.y : 1.0;
  vec2 to = uv + texelFetch(slopeT, c, 0).xy * k / POOL;
  from = uv * vec2(${y(h)}, ${y(ee)});
  tone = u.opt.x > 0.5 ? vec3(equal(ivec3(gl_InstanceID), ivec3(0, 1, 2))) : vec3(1.0);
  gl_Position = vec4(to * 2.0 - 1.0 + u.res.w * vec2(0.5, 0.25) * 2.0 / vec2(${y(h)}, ${y(ee)}), 0.0, 1.0);
}
`,ue=`
in vec2 from;
flat in vec3 tone;
out vec4 fragColor;
void main() {
  // half now and half in the next frame: smoother edges, and a trace of motion blur
  // how much surface shines on this texel; where the light folds over, that would be endless
  vec2 a = dFdx(from), b = dFdy(from);
  fragColor = vec4(tone * 0.5 * min(abs(a.x * b.y - a.y * b.x), 26.0), 1.0);
}
`,de=b+`
uniform sampler2D mapT;   // light on the floor, mirrored beyond the edges
uniform sampler2D slopeT; // slope x, z, height
/** The slope at p; the mirrored pools lean the other way. */
vec3 slope(vec2 p) {
  vec2 t = p / POOL + 0.5, s = 1.0 - 2.0 * mod(floor(t), 2.0);
  return textureLod(slopeT, t, 0.0).xyz * vec3(s, 1.0);
}
/** Where a ray from the camera goes: from the surface or the camera, through the water. */
struct Path { vec3 a; vec3 d; float len; float air; vec3 n; bool up; bool turned; float pass; vec3 away; };
Path trace(vec3 ro, vec3 d, float bend, vec2 fine) {
  Path w;
  w.turned = false; w.up = false; w.pass = 1.0; w.away = vec3(0.0); w.n = vec3(0.0, 1.0, 0.0); w.air = 0.0;
  if (ro.y > 0.0) {
    float t = ro.y / max(-d.y, 0.02);
    vec3 p = ro + d * t;
    vec3 s = slope(p.xz);
    p.xz += d.xz / max(-d.y, 0.25) * -s.z * 0.5;
    s = slope(p.xz);
    w.n = normalize(vec3(-(s.xy * bend + fine), 1.0).xzy);
    w.air = t;
    w.a = vec3(p.x, 0.0, p.z);
    w.away = reflect(d, w.n);
    w.pass = 1.0 - (0.02 + 0.98 * p5(1.0 - sat(dot(w.n, -d))));
    w.d = refract(d, w.n, 0.75);
    w.d.y = min(w.d.y, -0.05);
    w.len = DEPTH / -w.d.y;
  } else {
    w.a = ro; w.d = d;
    if (d.y > 0.0) { w.up = true; w.len = -ro.y / max(d.y, 0.004); }
    else w.len = (ro.y + DEPTH) / max(-d.y, 0.004);
  }
  return w;
}
`,et=l+de+`
void main() {
  vec2 q = vec2((vUv.x * 2.0 - 1.0) * u.res.z, 1.0 - vUv.y * 2.0);
  vec3 rd = normalize((q.x * u.camR.xyz + q.y * u.camU.xyz) / u.cam.w + u.camF.xyz);
  Path w = trace(u.cam.xyz, rd, 0.0, vec2(0.0));
  float far = min(w.len, 13.0), sum = 0.0;
  ivec2 b = ivec2(gl_FragCoord.xy) & 3;
  int k = ((b.x ^ b.y) & 1) * 8 + (b.y & 1) * 4 + (((b.x ^ b.y) >> 1) & 1) * 2 + ((b.y >> 1) & 1); // every step once in 4 x 4 texels
  float off = (float(k) + 0.5) / 16.0;
  const float N = 10.0;
  vec3 A = vec3(0.0), B = vec3(0.0);
  for (float i = 0.0; i < N; i++) {
    // closer together near the camera
    float x = (i + off) / N, t = far * x * (0.35 + 0.65 * x), dt = far * (0.35 + 1.3 * x) / N;
    vec3 p = w.a + w.d * t;
    float deep = sat(-p.y / DEPTH), up = (p.y + DEPTH);
    float lod = mix(5.5, 2.0, deep);
    vec2 a = p.xz - u.lampA.xz / u.lampA.y * up * 0.75, c = p.xz - u.lampB.xz / u.lampB.y * up * 0.75;
    float ia = textureLod(mapT, a / POOL + 0.5, lod).g, ib = textureLod(mapT, (c + vec2(0.31, 0.22)) / POOL + 0.5, lod).g;
    float fr = fresh(p.xz);
    vec3 sig = mix(u.water[1].rgb, u.water[0].rgb, fr);
    vec3 tr = exp(-sig * (t + deep * DEPTH * 0.5)) * dt;
    // only what is brighter than its surroundings makes a shaft
    A += tr * mix(u.colA[1].rgb, u.colA[0].rgb, fr) * (0.015 + max(ia - 0.9, 0.0));
    B += tr * mix(u.colB[1].rgb, u.colB[0].rgb, fr) * (0.015 + max(ib - 0.9, 0.0));
  }
  // water throws light forwards: shafts blaze when you look towards their lamp
  vec3 la = -normalize(u.lampA.xyz * vec3(0.75, 1.0, 0.75)), lb = -normalize(u.lampB.xyz * vec3(0.75, 1.0, 0.75));
  float ca = dot(w.d, la), cb = dot(w.d, lb);
  vec3 c = A * (0.26 + 0.9 * pow(sat(-ca), 5.0)) + B * (0.26 + 0.9 * pow(sat(-cb), 5.0));
  if (u.cam.y > 0.0) c *= smoothstep(-0.02, -0.12, rd.y);
  fragColor = vec4(c * 0.05 * u.opt.w * mix(u.water[1].w, u.water[0].w, fresh(w.a.xz)), 1.0);
}
`,tt=l+`
uniform sampler2D src;
void main() {
  // the jitter repeats every 4 texels: this average removes it exactly
  vec2 px = 1.0 / vec2(textureSize(src, 0));
  vec3 c = textureLod(src, vUv + px * vec2(-0.5, -0.5), 0.0).rgb + textureLod(src, vUv + px * vec2(1.5, -0.5), 0.0).rgb
         + textureLod(src, vUv + px * vec2(-0.5, 1.5), 0.0).rgb + textureLod(src, vUv + px * 1.5, 0.0).rgb;
  fragColor = vec4(c * 0.25, 1.0);
}
`,nt=l+de+`
uniform sampler2D noiseT;
uniform sampler2D glowT;

/** The lamps above the water, as a mirror or the surface shows them. */
vec3 sky(vec3 d, float fr, float haze) {
  vec3 a = mix(u.colA[1].rgb, u.colA[0].rgb, fr), b = mix(u.colB[1].rgb, u.colB[0].rgb, fr);
  float x = max(2.0 - 2.0 * dot(d, u.lampA.xyz), 0.0), y = max(2.0 - 2.0 * dot(d, u.lampB.xyz), 0.0);
  return a * (16.0 * exp(-x * 900.0) + haze * (0.4 * exp(-x * 60.0) + 0.05 * exp(-x * 4.0)))
       + b * (16.0 * exp(-y * 900.0) + haze * (0.4 * exp(-y * 60.0) + 0.05 * exp(-y * 4.0)))
       + (a + b) * 0.012 * sat(1.0 - abs(d.y));
}

void main() {
  vec2 q = vec2((vUv.x * 2.0 - 1.0) * u.res.z, 1.0 - vUv.y * 2.0);
  vec3 ro = u.cam.xyz, rd = normalize((q.x * u.camR.xyz + q.y * u.camU.xyz) / u.cam.w + u.camF.xyz);
  // ripples too small for the simulation, fading with the distance
  vec2 sp = ro.xz + rd.xz * abs(ro.y) / max(abs(rd.y), 0.02);
  vec4 m1 = texture(noiseT, sp * 0.17 + u.turn.y * vec2(0.021, 0.013)), m2 = texture(noiseT, sp * 0.31 - u.turn.y * vec2(0.017, 0.026));
  vec2 fine = (m1.rg + m2.ba - 1.0) * 0.05 * (0.4 + u.snd.w + 0.6 * u.snd.x);
  Path w = trace(ro, rd, u.opt.z, fine);
  vec3 above = vec3(0.0);
  float fr;
  if (w.up) {
    // from below: a round window on the world above, and around it the mirrored floor
    vec3 p = w.a + w.d * w.len, s = slope(p.xz);
    float calm = exp(-w.len * 0.05);
    vec3 n = normalize(vec3((s.xy * u.opt.z + fine) * calm, -1.0).xzy);
    vec3 r = refract(w.d, n, 1.3333), m = reflect(w.d, n);
    float ci = sat(dot(n, -w.d)), open = dot(r, r) > 0.0 ? 1.0 - (0.02 + 0.98 * p5(1.0 - sat(abs(dot(r, n))))) : 0.0;
    fr = fresh(p.xz);
    vec3 sig = mix(u.water[1].rgb, u.water[0].rgb, fr);
    if (open > 0.0) {
      // rings of light stand over the pool, so that you can see how the water bends them
      vec3 rr = normalize(r);
      float q = length(rr.xz), band = exp(-30.0 * pow(sin(q * 7.0 - u.turn.y * 0.6), 2.0));
      vec3 ring = mix(mix(u.colA[1].rgb, u.colA[0].rgb, fr), mix(u.colB[1].rgb, u.colB[0].rgb, fr), smoothstep(-0.7, 0.7, rr.x));
      above = (sky(rr, fr, 1.0) + ring * band * 0.5 * (0.4 + u.snd.x)) * open * exp(-sig * w.len);
    }
    m.y = min(m.y, -0.03);
    w.turned = true;
    w.pass = 1.0 - open;
    w.a = p; w.d = m;
    w.air = w.len; // what lies behind it, in water
    w.len = DEPTH / -m.y;
  }
  vec3 p = w.a + w.d * w.len;
  float wet = w.len + (w.turned ? w.air : 0.0);
  vec2 fw = max(abs(dFdx(p.xz)), abs(dFdy(p.xz)));
  float px = max(fw.x, fw.y);
  fr = fresh(p.xz);
  vec4 cA = mix(u.colA[1], u.colA[0], fr), cB = mix(u.colB[1], u.colB[0], fr), wat = mix(u.water[1], u.water[0], fr);
  vec4 flo = mix(u.floor[1], u.floor[0], fr), mat = mix(u.mat[1], u.mat[0], fr);

  // the floor
  vec4 n0 = texture(noiseT, p.xz * 0.11), n1 = texture(noiseT, p.xz * 0.9);
  vec3 base = flo.rgb * (0.75 + 0.5 * n0.r);
  vec2 lean = vec2(0.0);
  float shine = mat.z * (0.6 + 0.8 * n1.g);
  if (mat.x > 0.01) {
    // glass mosaic: no two stones alike
    const float S = 0.19;
    vec2 g = p.xz / S + (n0.gb - 0.5) * 0.35, c = floor(g), l = abs(fract(g) - 0.5);
    float id = hash(c), id2 = hash(c + 71.3), soft = px / S;
    float joint = mix(smoothstep(0.5, 0.43 - soft * 0.5, max(l.x, l.y)), 0.75, sat(soft * 1.6));
    float near = sat(1.4 - soft * 1.6);
    vec3 stone = base * (1.0 + near * (id - 0.5) * 1.1) * mix(vec3(1.0), vec3(0.7, 1.05, 1.25), step(0.78, id2) * near);
    base = mix(base, mix(base * 0.35, stone, joint), mat.x);
    lean = (vec2(id, id2) - 0.5) * 0.22 * near * mat.x;
  }
  if (mat.y > 0.01) {
    // sand, combed by the water
    float a = p.x * 1.1 + p.z * 4.6 + (n0.r + n0.g) * 5.0;
    float near = sat(1.3 - px * 9.0);
    base *= 1.0 + mat.y * (0.34 * sin(a) * near + (n1.b - 0.5) * 0.5);
    lean.y += 0.25 * cos(a) * near * mat.y;
  }

  // the light that the water has drawn there, twice: once for each lamp
  vec2 dx = dFdx(p.xz) / POOL, dy = dFdy(p.xz) / POOL;
  vec2 apart = cB.w * vec2(0.8, 0.6);
  vec3 la = textureGrad(mapT, (p.xz + apart) / POOL + 0.5, dx, dy).rgb, lb = textureGrad(mapT, (p.xz - apart) / POOL + 0.5, dx, dy).rgb;
  // the eye follows the bright lines: plain light stays in the background
  la = la * mat.w + la * la * la / (la * la + 20.0) * cA.w;
  lb = lb * mat.w + lb * lb * lb / (lb * lb + 20.0) * cA.w;
  float crest = (length(p.xz - u.front.xy) - u.front.z) / (0.25 + 0.05 * u.front.z);
  la *= 1.0 + u.snd.z * 2.5 * exp(-crest * crest);
  lb *= 1.0 + u.snd.z * 2.5 * exp(-crest * crest);
  vec3 La = cA.rgb * la * (1.0 + dot(lean, u.lampA.xz) * 3.0), Lb = cB.rgb * lb * (1.0 + dot(lean, u.lampB.xz) * 3.0);
  vec3 c = base * (La + Lb);
  // polish, and grains that happen to face you
  vec3 h = normalize(vec3(lean.x, 1.0, lean.y));
  float ga = pow(sat(dot(reflect(w.d, h), normalize(u.lampA.xyz))), 40.0), gb = pow(sat(dot(reflect(w.d, h), normalize(u.lampB.xyz))), 40.0);
  c += (La * ga + Lb * gb) * shine * 0.3;
  if (flo.w > 0.01) {
    vec2 g = p.xz * 34.0, i = floor(g);
    float e = hash(i), d = length(fract(g) - 0.5 - 0.3 * (vec2(hash(i + 3.1), hash(i + 9.7)) - 0.5));
    float tw = pow(0.5 + 0.5 * sin(e * 400.0 + u.turn.y * 1.7 + dot(rd.xz, vec2(60.0, 47.0))), 12.0);
    c += (La + Lb) * flo.w * step(0.93, e) * tw * smoothstep(0.35, 0.1, d) * sat(1.3 - px * 34.0) * 1.2;
  }

  // through the water, back to the eye
  c *= exp(-wat.rgb * (wet + DEPTH * 0.5)) * w.pass;
  if (wet > 12.0) c *= exp(-(wet - 12.0) * 0.2);
  c += above;
  if (ro.y > 0.0) {
    c += sky(w.away, fresh(w.a.xz), sat(w.air * 0.12 - 0.6)) * (1.0 - w.pass) * smoothstep(0.95, 0.7, dot(w.n, -rd));
    c *= exp(-max(w.air - 9.0, 0.0) * 0.09);
  }
  if (ro.y > 0.0) c = mix(c, sky(rd, fr, 0.6) * 0.25, smoothstep(-0.05, 0.0, rd.y));
  c += textureLod(glowT, vUv, 0.0).rgb;
  fragColor = vec4(min(c, vec3(80.0)), 1.0);
}
`,rt=l+`
uniform sampler2D sceneT;
uniform vec2 uPx;
void main() {
  vec3 c = vec3(0.0);
  for (int i = 0; i < 4; i++) c += min(max(textureLod(sceneT, vUv + (vec2(i & 1, i >> 1) - 0.5) * uPx, 0.0).rgb - 0.7, 0.0), vec3(24.0));
  fragColor = vec4(c * 0.25, 1.0);
}
`,it=l+`
uniform sampler2D src;
void main() {
  vec2 px = 1.0 / vec2(textureSize(src, 0));
  vec3 c = textureLod(src, vUv, 0.0).rgb * 4.0;
  c += textureLod(src, vUv + px * vec2(-1.0, -1.0), 0.0).rgb + textureLod(src, vUv + px * vec2(1.0, -1.0), 0.0).rgb;
  c += textureLod(src, vUv + px * vec2(-1.0, 1.0), 0.0).rgb + textureLod(src, vUv + px, 0.0).rgb;
  fragColor = vec4(c / 8.0, 1.0);
}
`,at=l+`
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
`,ot=l+`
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
`,st=l+b+`
uniform sampler2D sceneT;
uniform sampler2D bloomT;
uniform sampler2D flareT;
/** The film: Hejl and Burgess-Dawson's curve, display gamma included. */
vec3 film(vec3 x) { x = max(x - 0.002, 0.0); return (x * (6.2 * x + 0.5)) / (x * (6.2 * x + 1.7) + 0.06); }
void main() {
  vec2 q = (vUv - 0.5) * vec2(min(u.res.z, 1.8), 1.0);
  vec3 c = textureLod(sceneT, vUv, 0.0).rgb;
  c += textureLod(bloomT, vUv, 0.0).rgb * u.lampB.w + textureLod(flareT, vUv, 0.0).rgb * u.lens.x;
  c *= u.lampA.w * (1.0 - 0.5 * smoothstep(0.12, 1.0, dot(q, q)));
  c = film(c);
  vec2 g = vUv * u.res.xy + fract(u.lens.w * vec2(7.13, 11.7)) * 613.0;
  float n = fract(fract(dot(g, vec2(0.7548777, 0.5698403))) * fract(dot(g, vec2(0.3819660, 0.2360680))) * 913.7) - 0.5;
  float y = dot(c, vec3(0.3, 0.6, 0.1));
  c += n * u.lens.y * (0.4 + 1.6 * y * (1.0 - y));
  fragColor = vec4(c * u.lens.z, 1.0);
}
`,ct=Math.PI*2,x=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),S=(e,t,n)=>e+(t-e)*n,C=(e=0,t=1)=>e+Math.random()*(t-e),lt=e=>{let t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]},ut=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function dt(e){let t=new Uint8Array(e*e*4),n=new Float32Array(e*e);for(let r=0;r<4;r++){n.fill(0);for(let t=8,r=1;t<=64;t*=2,r*=.6){let i=Float32Array.from({length:t*t},()=>Math.random()),a=t/e;for(let o=0;o<e;o++){let s=o*a,c=Math.floor(s),l=s-c,u=l*l*(3-2*l),d=c*t,f=(c+1)%t*t;for(let s=0;s<e;s++){let c=s*a,l=Math.floor(c),p=c-l,m=p*p*(3-2*p),h=(l+1)%t;n[o*e+s]+=r*S(S(i[d+l],i[d+h],m),S(i[f+l],i[f+h],m),u)}}}let i=n.slice().sort(),a=i[Math.floor(i.length*.01)],o=i[Math.floor(i.length*.99)];for(let e=0;e<n.length;e++)t[e*4+r]=255*x((n[e]-a)/(o-a))}return t}function en(e,t){if(!t)return e;let n=t*Math.PI/180,r=Math.cos(n),i=(1-r)/3,a=Math.sqrt(1/3)*Math.sin(n);return[Math.max(0,e[0]*(r+i)+e[1]*(i-a)+e[2]*(i+a)),Math.max(0,e[0]*(i+a)+e[1]*(r+i)+e[2]*(i-a)),Math.max(0,e[0]*(i-a)+e[1]*(i+a)+e[2]*(r+i))]}var w=[{name:`neon`,a:[5,.25,2.1],b:[.2,1.9,5],contrast:1,ambient:.05,apart:.16,prism:0,water:[.05,.05,.03],glow:1,floor:[.2,.2,.23],sparkle:.5,mosaic:0,sand:0,polish:1},{name:`noon`,a:[4.4,4,3.3],b:[.9,1.7,2.1],contrast:.9,ambient:.28,apart:.03,prism:.09,water:[.3,.055,.035],glow:.7,floor:[.3,.56,.6],sparkle:0,mosaic:1,sand:0,polish:.5},{name:`gold`,a:[5,2.5,.6],b:[3.4,.8,.12],contrast:1,ambient:.05,apart:.1,prism:0,water:[.03,.06,.12],glow:.9,floor:[.36,.3,.22],sparkle:1,mosaic:0,sand:1,polish:.4},{name:`prism`,a:[3.4,3.4,3.4],b:[.5,.35,1.5],contrast:1.1,ambient:.04,apart:.02,prism:.2,water:[.05,.04,.03],glow:.7,floor:[.24,.24,.26],sparkle:.8,mosaic:0,sand:0,polish:1},{name:`lagoon`,a:[.15,3.6,2.3],b:[.1,.7,4.6],contrast:1,ambient:.06,apart:.2,prism:0,water:[.2,.03,.04],glow:1.2,floor:[.3,.36,.36],sparkle:.4,mosaic:1,sand:0,polish:.8},{name:`ember`,a:[5.4,.7,.1],b:[2.3,.1,2.6],contrast:1,ambient:.05,apart:.14,prism:0,water:[.02,.08,.08],glow:1,floor:[.34,.3,.3],sparkle:.7,mosaic:0,sand:.5,polish:.8}],T=[{name:`top`,whole:!0,calm:!0,weight:3,exposure:1,shafts:.35,chop:.35,wide:.6,view:(e,t,n)=>({pos:[.02,4.1-.7*e,0],look:[0,-3,0],up:[Math.sin(t*.1*n),0,-Math.cos(t*.1*n)],foc:1.62})},{name:`near`,whole:!0,calm:!0,weight:2,exposure:1,shafts:.3,chop:.4,wide:.7,view:(e,t,n)=>({pos:[t*.5*(1-e),1.7-.3*e,.4],look:[t*.2,-3,0],up:[Math.sin(t*.5+.2*n),0,-Math.cos(t*.5+.2*n)],foc:1.62})},{name:`tilt`,whole:!0,calm:!0,weight:2.4,exposure:1.1,shafts:.6,chop:.4,wide:.6,view:(e,t)=>({pos:[t*(2.4-1.6*e),3.3-.4*e,6-.8*e],look:[0,-2.4,.2],up:[0,1,0],foc:1.75})},{name:`skim`,calm:!1,weight:1.6,exposure:1.25,shafts:.8,chop:.5,wide:.7,view:(e,t)=>({pos:[t*(3.4-1.4*e),.95+.25*e,5-.6*e],look:[-t*.6,-1.9,.2],up:[0,1,0],foc:1.5})},{name:`under`,whole:!0,calm:!0,weight:2.4,exposure:1.1,shafts:1,chop:.45,wide:.6,view:(e,t)=>({pos:[t*(2.6-1.5*e),-.9-.25*e,5.4-e],look:[0,-2.5,-.4],up:[0,1,0],foc:1.2})},{name:`deep`,calm:!0,weight:1.8,exposure:1.1,shafts:1,chop:.45,wide:.6,view:(e,t)=>({pos:[t*(3.2-1.4*e),-2.55+.2*e,4.6-.6*e],look:[-t*.4,-1.6,-1],up:[0,1,0],foc:1.15})},{name:`up`,calm:!0,weight:1.2,exposure:1.25,shafts:.35,chop:1,wide:.6,view:(e,t,n)=>({pos:[t*.5*(1-e),-2.9+.3*e,.5-.3*e],look:[0,0,0],up:[Math.sin(t*.1*n),0,-Math.cos(.1*n)],foc:.95})}],E=[{name:`sea`,id:0,calm:!0,weight:1},{name:`mandala`,id:1,calm:!0,weight:2.5,sides:[3,4,5,6,7]},{name:`rings`,id:2,calm:!0,weight:1.5},{name:`waves`,id:3,calm:!0,weight:1.5},{name:`lenses`,id:4,calm:!1,weight:1.3},{name:`spiral`,id:5,calm:!0,weight:1.3,sides:[2,3,5]},{name:`flower`,id:6,calm:!1,weight:1.5,sides:[5,6,8]}],D=async({container:u})=>{let re=await a(u,`caustics`,{wave:{fs:oe,textures:[`waveT`]},height:{fs:se,textures:[`waveT`,`dataT`]},slope:{fs:ce,textures:[`heightT`]},caustic:{vs:le,fs:ue},halve:{fs:l+`void main() { fragColor = vec4(0.0); }`},glow:{fs:et,textures:[`mapT`,`slopeT`]},soft:{fs:tt,textures:[`src`]},scene:{fs:nt,textures:[`mapT`,`slopeT`,`noiseT`,`glowT`]},first:{fs:rt,textures:[`sceneT`]},down:{fs:it,textures:[`src`]},up:{fs:at,textures:[`lower`,`same`]},flare:{fs:ot,textures:[`src`]},final:{fs:st,screen:!0,textures:[`sceneT`,`bloomT`,`flareT`]}},ae);if(!re.ok)return re.notice;let{gl:v,canvas:y,prog:b,ubo:de,passes:D}=re,O=de.data,tn=!!v.getExtension(`EXT_color_buffer_float`),nn=v.getExtension(`EXT_texture_filter_anisotropic`);function rn(e,t,n,r,i=1){let a=v.createTexture(),s=v.createFramebuffer();return v.bindTexture(v.TEXTURE_2D,a),v.texStorage2D(v.TEXTURE_2D,i,n,e,t),o(v,r),v.texParameteri(v.TEXTURE_2D,v.TEXTURE_WRAP_S,v.MIRRORED_REPEAT),v.texParameteri(v.TEXTURE_2D,v.TEXTURE_WRAP_T,v.MIRRORED_REPEAT),v.bindFramebuffer(v.FRAMEBUFFER,s),v.framebufferTexture2D(v.FRAMEBUFFER,v.COLOR_ATTACHMENT0,v.TEXTURE_2D,a,0),v.clearColor(0,0,0,0),v.clear(v.COLOR_BUFFER_BIT),{tex:a,fbo:s,w:e,h:t}}let an=[0,1].map(()=>rn(p,m,tn?v.RG32F:v.RGBA16F,`nearest`)),on=rn(p,m,tn?v.R32F:v.RGBA16F,`nearest`),k=rn(p,m,v.RGBA16F,`linear`),A=rn(h,ee,tn?v.R11F_G11F_B10F:v.RGBA16F,`trilinear`,8);nn&&v.texParameteri(v.TEXTURE_2D,nn.TEXTURE_MAX_ANISOTROPY_EXT,8);let sn=v.createTexture();v.bindTexture(v.TEXTURE_2D,sn),v.texImage2D(v.TEXTURE_2D,0,v.RGBA8,256,256,0,v.RGBA,v.UNSIGNED_BYTE,dt(256)),v.generateMipmap(v.TEXTURE_2D),o(v,`trilinear`),v.texParameteri(v.TEXTURE_2D,v.TEXTURE_WRAP_S,v.REPEAT),v.texParameteri(v.TEXTURE_2D,v.TEXTURE_WRAP_T,v.REPEAT);let cn=new Float32Array(2048),ln=v.createTexture();v.bindTexture(v.TEXTURE_2D,ln),v.texStorage2D(v.TEXTURE_2D,1,v.R16F,g,te),o(v,`linear`);let un=v.createBuffer(),dn=D.vertexArray(()=>{let e=new Uint32Array(494070);for(let t=0,n=0;t<215;t++)for(let r=0;r<383;r++){let i=t*p+r,a=i+1,o=i+p,s=o+1;e.set(r+t&1?[i,a,o,a,s,o]:[i,a,s,i,s,o],n),n+=6}v.bindBuffer(v.ELEMENT_ARRAY_BUFFER,un),v.bufferData(v.ELEMENT_ARRAY_BUFFER,e,v.STATIC_DRAW)}),er=D.vertexArray(()=>{}),j=2,M=2,tr=1,N=[],nr,rr,ir,P,ar,F,I=0,or=0,sr=0,cr=0,lr=0,ur=!1;function dr(e){if(ur||e>.09||(or+=e,sr++,or<2))return;let t=or/sr*1e3;or=sr=0,cr&&t>cr*.95?(I-=lr,ur=!0,ti(...ei)):t<18.2||I>=f.length-1?(cr&&(ur=t<18.2),cr=0):(cr=t,lr=t>26&&I<f.length-2?2:1,I+=lr,ti(...ei))}let ei=[1,1,1];function ti(e,t,n){ei=[e,t,n];let r=Math.max(1,e),i=Math.max(1,t),a=Math.min(n,Math.sqrt(d/(r*i)))*f[I][0];j=Math.max(2,Math.round(r*a)),M=Math.max(2,Math.round(i*a)),tr=j/M,y.width=j,y.height=M;for(let e of N)c(v,e);N=[];let o=(e,t=`rgba16f`)=>{let n=s(v,Math.ceil(j*e),Math.ceil(M*e),t);return N.push(n),n};nr=o(f[I][1]),rr=o(.25),ir=o(.25),P=[4,8,16,32,64].map(e=>o(1/e)),ar=[4,8,16,32].map(e=>o(1/e)),F=[o(1/8),o(1/8)]}let ni=0,ri=0,ii=0,ai=1,L=[],R=[1,0,0,0],z=[0,0];function B(e,t,n,r){L.length<64&&L.push(e,t,n,r)}function oi(e){ri=Math.min(ri+e,_*8),D.use(b.wave),v.uniform4f(b.wave.loc(`uStep`),_,.3844/_,Math.exp(-.006765873015873016),L.length/4),L.length&&v.uniform4fv(b.wave.loc(`uDrop`),L),v.uniform4fv(b.wave.loc(`uChop`),R),v.uniform4f(b.wave.loc(`uEdge`),z[0],z[1],0,0);for(let e=!0;ri>=_;ri-=_)D.draw(an[1-ni],b.wave,[an[ni].tex]),ni=1-ni,e&&(e=!1,v.uniform4f(b.wave.loc(`uStep`),_,.3844/_,Math.exp(-.006765873015873016),0),v.uniform4f(b.wave.loc(`uChop`),1,0,0,0),v.uniform4f(b.wave.loc(`uEdge`),0,0,0,0),L.length=0,R[3]=z[0]=z[1]=0)}let si=new URLSearchParams(window.location.search),ci=(e,t)=>e.findIndex(e=>e.name===si.get(t)),li=i(T,si.get(`shot`),()=>T[V].name,e=>{ua=sa=0,K=-1,eo=0,e>=0&&e!==V&&ds(e)}),ui=ci(E,`figure`),di=ci(w,`look`),ea=si.get(`drop`)===`1`,V=Math.max(0,li.index),ta=ui>=0?ui:1,H=di>=0?di:Math.floor(C(0,w.length)),na=H,U={x:0,z:0,r:99,speed:5},ra=6,ia=0,aa=6,oa=0,W=1,sa=0,ca=0,la=1,ua=0,G=0,da=0,K=-1,eo=0,q=0,J=0,Y=0,to=1,no=-1,ro=0,io=0,ao=0,oo=!0,so=99,co=[0,0],lo=0,uo=1,es=0,ts=C(0,ct),ns=C(0,100),rs=0,is=0,X=1,as=0,Z=new Float32Array(64),Q=new Float32Array(64).fill(.1),os=new Float32Array(64).fill(.5),$=new Float32Array(g),ss=()=>T[V];function cs(e,t,n){let r=e.map((e,t)=>({x:e,i:t})).filter(({x:e,i:r})=>r!==t&&n(e)),i=Math.random()*r.reduce((e,t)=>e+t.x.weight,0);for(let e of r)if((i-=e.x.weight)<=0)return e.i;return r[0]?.i??t}let ls=e=>cs(T,V,t=>!e||t.calm);function us(e){G=0;let t=ui>=0?ui:cs(E,ta,t=>e?t.calm:t.id>0);ia=ta,aa=ra,oa=lo,W=0,ta=t;let n=E[t].sides;n&&(ra=n[Math.floor(C(0,n.length))])}function ds(e){V=e,sa=ca=ua=0,la=Math.random()<.5?-1:1}function ec(e,t,n){U.r<12||(da=0,na=H,di<0&&(H=(H+1+Math.floor(C(0,w.length-1)))%w.length),U.x=e,U.z=t,U.r=0,U.speed=n)}function tc(){so=0,B(0,0,.75,7.5),X=.2,as=1,U.r=99,ec(0,0,ne),li.held||ds(r(T,[`top`,`tilt`,`under`],V)),us(!1),oa=0,W=-1.2}function nc(e,n,r){let i=e.spectrum({fftSize:2048,smoothing:.7}),a=1-Math.exp(-r/.16),o=1-Math.exp(-r/1.5),s=1-Math.exp(-r/2.5);for(let r=0;r<64;r++){let c=Math.floor(2*260**(r/64)),l=Math.max(c+1,Math.floor(2*260**((r+1)/64))),u=e.silent?0:t(i,c,l)/255;Q[r]=u<Q[r]?u:Q[r]+(u-Q[r])*o,os[r]=u>os[r]?u:os[r]+(u-os[r])*s;let d=x((u-Q[r])/Math.max(.14,os[r]-Q[r])*Math.min(1,u*2.5)*n);Z[r]=d>Z[r]?d:Z[r]+(d-Z[r])*a}let{left:c,right:l}=e.stereo(),u=0,d=0,f=.02,p=0;for(let e=0;e<c.length;e+=4)u+=c[e]*c[e],d+=l[e]*l[e],f=Math.max(f,Math.abs(c[e]+l[e])/2);co=e.silent?[0,0]:[Math.sqrt(u*4/c.length),Math.sqrt(d*4/c.length)];for(let e=1;e<700;e++)if(c[e-1]+l[e-1]<=0&&c[e]+l[e]>0){p=e;break}let m=e.silent?0:Math.min(1,f*n*2.2)/f*.5;for(let e=0;e<g;e++){let t=0;for(let n=0;n<10;n++)t+=c[p+e*10+n]+l[p+e*10+n];$[e]=t/20*2*m}for(let e=0;e<12;e++)for(let e=1,t=$[0];e<127;e++){let n=$[e];$[e]=(t+2*n+$[e+1])/4,t=n}}function rc(e,t){for(rs+=e*t*(.5+3.2*J);rs>=1;)--rs,cn.copyWithin(0,g,1792);cn.set($,1664);for(let e=0;e<g;e++){let t=e/127*63,n=Math.floor(t);cn[1792+e]=S(Z[n],Z[Math.min(63,n+1)],t-n)}v.bindTexture(v.TEXTURE_2D,ln),v.texSubImage2D(v.TEXTURE_2D,0,0,0,g,te,v.RED,v.FLOAT,cn)}function ic(r,i,a,o){let s=e=>Math.exp(-a/e),c=r.silent||r.beat.confidence<.3||q<.13;to+=(+!!c-to)*(1-s(.8));let l=r.silent?0:r.level.rms;q+=(Math.min(1,l*i*2.2)-q)*(1-s(.5)),J+=(Math.min(1,l*i*2.2)-J)*(1-s(.09)),is+=(t(Z,40,64)-is)*(1-s(.1)),no<0?l>0&&(no=ro=l):(no+=(l-no)*(1-s(.3)),ro+=(l-ro)*(1-s(6)),io+=a);let u=ro>.01?x((no/ro-1.1)*3)*x((io-3)/3):0;if(ao+=(u-ao)*(1-s(u>ao?.15:.8)),so+=a,(ao>.6&&oo&&!c&&q>.28&&so>12||ea&&so>7)&&(oo=!1,tc()),ao<.25&&(oo=!0),n(r)){let t=e(r),n=Math.min(1.2,t*i),a=r.beat.barBeat===0,s=r.beat.divisor===2?r.beat.barBeat===2:r.beat.barBeat%2==1;if(Y=Math.max(Y,n),es=Math.max(es,n),uo=-uo,t>=.5){if(ua++,so>.6){if(a)B(0,0,.5,1.15*n);else{let e=as>.3?6:s?2:3,t=s?3.2:2.3,i=ts+r.beat.barBeat*.8;for(let r=0;r<e;r++)B(Math.cos(i+r/e*ct)*t*1.3,Math.sin(i+r/e*ct)*t,.4,.6*n)}if(s){let e=Math.max(.15,(co[0]+co[1])/2);z[0]=.5*n*x(co[0]/e,.2,1.6),z[1]=.5*n*x(co[1]/e,.2,1.6)}}let e=(q>.45?6.5:9)/x(o,.4,2);a&&da>18&&ec(0,0,5.5),!li.held&&ua>=3&&sa>(a?e:e+2)?(ds(ls(!1)),G>10&&us(!1)):(G>(a?10:13)||E[ta].id===0&&G>2)&&us(!1)}else n>.06&&B(C(-4,4),C(-2.4,2.4),.45,1.1*n)}let d=r.onsets.snare,f=r.onsets.hat;if(d.hit){let e=x(d.strength/1.5)*Math.min(1,i)*(c?.35:1),t=(Math.random()<.5?1:-1)*C(.5,.9);e>.25&&(R[0]=Math.cos(t),R[1]=Math.sin(t),R[2]=C(-3.5,3.5),R[3]=1.1*e)}if(f.hit){let e=x(f.strength/1.5)*Math.min(1.3,i);for(let t=0;t<3;t++)B(C(-7,7),C(-4,4),.2,.5*e)}c&&Math.random()<a*.35&&B(C(-4,4),C(-2.5,2.5),.3,.8),Y*=s(.18),es*=s(.3),as*=s(2.5),X+=(1-X)*(1-s(.5));let p=c?.75*Math.sin(ns*.55):uo*(.55+.2*J+.45*es);lo+=(p-lo)*(1-s(c?.5:.045)),W=Math.min(1,W+a/.5),ts+=a*o*(.08+.35*J)*(1-.6*to),ns+=a*o*(.55+.6*J)*X,U.r+=a*U.speed*X,G+=a,da+=a,c&&(G>16/Math.max(.3,o)&&us(!0),da>45&&ec(C(-3,3),C(-2,2),1.6),!li.held&&K<0&&sa>20/Math.max(.3,o)&&(K=ls(!0))),K>=0?(eo+=a/.7)>=1&&(ds(K),K=-1):eo=Math.max(0,eo-a/.9)}function ac(e,t,n){let r=ss(),i=r.view(Math.min(1.6,ca),la,ts),a=[i.pos[0]+.02*Math.sin(e*.43),i.pos[1]+.015*Math.sin(e*.57),i.pos[2]],o=lt([i.look[0]-a[0],i.look[1]-a[1],i.look[2]-a[2]]),s=lt(ut(o,i.up)),c=ut(s,o),l=i.foc*x(tr/1.6,r.wide,1)*x(t,.5,3)*(1+.012*Y),u=(e,...t)=>O.set(t,ie[e]),d=E[ta];u(`res`,j,M,tr,(ii=1-ii)-.5),u(`cam`,...a,l),u(`camR`,...s,0),u(`camU`,...c,0),u(`camF`,...o,2/(l*M));let f=S(w[na].prism,w[H].prism,x(U.r/5));ai=f>0?3:1,u(`opt`,+(f>0),f,r.chop,r.shafts*(1+.5*Y+as)),u(`fig0`,d.id,Math.max(0,W),lo,ra),u(`fig1`,E[ia].id,x(1-W),oa,aa),u(`turn`,ts,ns,d.id?S(.1,.25,to):1,rs),u(`snd`,J,Y,as,is);let p=.3*Math.sin(ns*.08);u(`lampA`,...lt([.34+.2*p,1,-.42]),r.exposure*(.92+.12*Y)),u(`lampB`,...lt([-.42,1,-.2+.3*p]),.11+.03*Y),u(`front`,U.x,U.z,U.r,.35+.06*Math.min(U.r,10)),[w[H],w[na]].forEach((e,t)=>{let r=e=>ie[e]+t*4;O.set([...en(e.a,n),e.contrast],r(`colA`)),O.set([...en(e.b,n),e.apart],r(`colB`)),O.set([...e.water,e.glow],r(`water`)),O.set([...en(e.floor,n),e.sparkle],r(`floor`)),O.set([e.mosaic,e.sand,e.polish,e.ambient],r(`mat`))}),u(`lens`,.14+.08*Y,.035,1-x(eo),e%1e3)}return re.instance({camera:li,resize:ti,frame({audio:e,settings:t,dt:n,time:r}){if(r>1.2&&dr(n),!N.length)return;let i=t.sensitivity,a=t.speed;nc(e,i,n),ic(e,i,n,a),rc(n,a),sa+=n,ca+=n*a*(.03+.04*q),ac(r,t.scale,t.hueShift),de.upload(),oi(Math.min(n,1/24)*X*x(a,.3,2)),D.draw(on,b.height,[an[ni].tex,ln]),D.draw(k,b.slope,[on.tex]),v.enable(v.BLEND),v.blendColor(.5,.5,.5,.5),v.blendFunc(v.ONE,v.CONSTANT_COLOR),D.draw(A,b.halve),v.blendFunc(v.ONE,v.ONE),D.use(b.caustic),v.activeTexture(v.TEXTURE0),v.bindTexture(v.TEXTURE_2D,k.tex),v.bindVertexArray(dn),v.drawElementsInstanced(v.TRIANGLES,494070,v.UNSIGNED_INT,0,ai),v.bindVertexArray(er),v.disable(v.BLEND),v.bindTexture(v.TEXTURE_2D,A.tex),v.generateMipmap(v.TEXTURE_2D),D.draw(rr,b.glow,[A.tex,k.tex]),D.draw(ir,b.soft,[rr.tex]),D.draw(nr,b.scene,[A.tex,k.tex,sn,ir.tex]),D.use(b.first),v.uniform2f(b.first.loc(`uPx`),.5/P[0].w,.5/P[0].h),D.draw(P[0],b.first,[nr.tex]);for(let e=1;e<P.length;e++)D.draw(P[e],b.down,[P[e-1].tex]);for(let e=ar.length-1;e>=0;e--)D.draw(ar[e],b.up,[(ar[e+1]??P[e+1]).tex,P[e].tex]);D.use(b.flare),v.uniform1f(b.flare.loc(`uStep`),1),D.draw(F[0],b.flare,[P[1].tex]),v.uniform1f(b.flare.loc(`uStep`),5),D.draw(F[1],b.flare,[F[0].tex]),D.draw(null,b.final,[nr.tex,ar[0].tex,F[1].tex])},dispose(){for(let e of[...N,...an,on,k,A])c(v,e);v.deleteTexture(sn),v.deleteTexture(ln),v.deleteBuffer(un)}})};u(`figure`,`Figure`,E.map(e=>e.name)),u(`look`,`Look`,w.map(e=>e.name));export{D as default};