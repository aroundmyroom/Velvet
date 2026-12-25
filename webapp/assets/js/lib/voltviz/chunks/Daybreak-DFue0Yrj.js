import{i as e,n as t,r as n}from"./audio-CJlcJ_wn.js";import{a as r,n as i,r as a,t as o}from"./webgl2-dIQP40bx.js";import{t as s}from"./options-B0yfKLTx.js";var c=`
layout(std140) uniform U {
  vec4 res;   // render w, h, aspect, world units per render px
  vec4 fres;  // field w, h, world units per field px, -
  vec4 a;     // time, phase, kick, snare
  vec4 b;     // hat, bass, mid, treble
  vec4 cam;   // world point at the frame centre (x, y), zoom, roll
  vec4 sc;    // scene id, seed, defocus, flare
  vec4 fx;    // exposure, chromatic aberration, feedback blend, light-trail ghost
  vec4 fx2;   // feedback zoom, black (inserts), grain, gate weave
  vec4 fx3;   // overlays in screen space (inserts), overlay glow (world), stars, twinkle
  vec4 fx4;   // bloom gain, fog, energy, drop
  vec4 ramp[6]; // gradient map stops: rgb, position
  vec4 ovCol; // overlay colour, primitive count
  vec4 sp[16];  // scene parameters
  vec4 spec[8]; // 32 spectrum bars 0..1
  vec4 ov[24];  // 12 overlay primitives: (type, x, y, size), (p1, p2, p3, alpha)
} u;
`,l=`
const float TAU = 6.2831853;

mat2 rot2(float a) { float c = cos(a); float s = sin(a); return mat2(c, s, -s, c); }
float h11(float x) { return fract(sin(x * 91.3458) * 47453.5453); }
float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float sq(float x) { return x * x; }
// coverage of a shape with signed distance d and edge softness w (blur)
float cover(float d, float w) { return smoothstep(w, -w, d); }
float sdSeg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a; vec2 ba = b - a;
  return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0));
}
float sdBox(vec2 p, vec2 b) {
  vec2 d = abs(p) - b;
  return length(max(d, vec2(0.0))) + min(max(d.x, d.y), 0.0);
}
`,u=`
vec2 screenPos(vec2 uv) { return vec2((uv.x - 0.5) * 2.0 * u.res.z, (0.5 - uv.y) * 2.0); }
vec2 world(vec2 uv) { return rot2(u.cam.w) * screenPos(uv) / u.cam.z + u.cam.xy; }
`,d=o+c+l+u+`
float vnoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); vec2 w = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), w.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), w.x), w.y);
}
float fbm(vec2 p) {
  float v = 0.0; float a = 0.5; vec2 q = p;
  for (int i = 0; i < 4; i++) { v += a * vnoise(q); q = rot2(0.6) * q * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
  return v;
}
float specBar(int i) { int k = clamp(i, 0, 31); return u.spec[k / 4][k % 4]; }

// Haze behind everything: dark navy with lighter, slowly drifting patches.
float fog(vec2 p) {
  float t = u.a.x * 0.025;
  float n = fbm(p * 0.85 + vec2(t, -t * 0.7) + u.sc.y * 10.0);
  return u.fx4.y * (0.25 + 2.2 * n * n * n);
}

// soft glows (out-of-focus lights): sp[first..last) = (x, y, radius, intensity)
float glows(vec2 p, int first, int last) {
  float L = 0.0;
  for (int k = first; k < last; k++) {
    vec4 b = u.sp[k];
    if (b.w <= 0.0) { continue; }
    float d = length(p - b.xy) / b.z;
    L += b.w * exp(-d * d * 2.2);
  }
  return L;
}

// A wedge of light from the origin along angle ang (half-angle hw), fading out towards len.
float wedge(vec2 q, float ang, float hw, float len, float w) {
  float r = length(q);
  float da = atan(q.y, q.x) - ang;
  da -= TAU * roundEven(da / TAU);
  if (abs(da) > 1.4) { return 0.0; }
  float d = r * sin(abs(da)) - sin(hw) * r;
  return cover(d, w + r * 0.015) * (1.0 - smoothstep(len * 0.4, len, r)) / (1.0 + r * 0.9);
}

// 0 burst: rays from a sun (lengths follow the spectrum), a folded ribbon, a moon.
float hairpin(vec2 q, float R, float tail) {
  if (q.x > 0.0) { return max(abs(abs(q.y) - R), q.x - tail); }
  return abs(length(q) - R);
}
float sceneBurst(vec2 p, float px) {
  vec2 c = u.sp[0].xy;
  vec2 q = p - c;
  float r = length(q);
  float a = atan(q.y, q.x);
  int n = int(u.sp[1].x);
  float blur = u.sc.z;
  float L = 0.0;
  for (int i = 0; i < n; i++) {
    float fi = float(i) + u.sc.y * 31.0;
    float h1 = h11(fi * 1.37 + 0.1);
    float h2 = h11(fi * 2.71 + 0.3);
    float h3 = h11(fi * 3.93 + 0.7);
    float ang = u.sp[1].y + (float(i) + (h1 - 0.5) * 0.7) * TAU / float(n);
    float da = a - ang;
    da -= TAU * roundEven(da / TAU);
    if (abs(da) > 1.0) { continue; }
    float thin = h2 > 0.8 ? 1.0 : 0.0; // a few hair-thin threads of light
    float hw = mix(u.sp[1].w * (0.45 + 0.9 * h3), 0.0035, thin);
    float len = u.sp[1].z * (0.5 + 0.8 * h1) * (0.55 + 0.8 * specBar(i * 32 / n)) * (1.0 + 0.6 * thin);
    float d = r * sin(abs(da)) - hw * r - 0.003;
    float w = px + blur + r * 0.02;
    float along = 1.0 - smoothstep(len * 0.3, len, r);
    float fib = 0.7 + 0.3 * vnoise(vec2(da * 70.0 + fi * 5.0, r * 5.0 - u.a.y * 2.0));
    L += cover(d, w) * along * fib * mix(0.8 + 0.6 * h3, 2.0, thin) * 1.5 / (1.0 + r * 1.3);
  }
  float core = u.sp[0].z;
  L += u.sc.w * (6.0 * exp(-r * r / (core * core)) + 0.5 / (1.0 + r * r * 40.0));
  vec4 hp = u.sp[2];
  vec4 hq = u.sp[3];
  if (hq.x > 0.0) {
    vec2 qh = rot2(-hq.z) * (p - hp.xy);
    float d = hairpin(qh, hp.z, hq.y) - hp.w;
    L += hq.x * cover(d, px + blur + hq.w) * (0.75 + 0.45 * vnoise(qh * 7.0));
  }
  vec4 m = u.sp[4];
  if (m.w > 0.0) {
    vec2 qm = p - m.xy;
    float dm = length(qm) - m.z;
    float lit = smoothstep(-m.z, m.z * 0.6, dot(qm, normalize(c - m.xy)));
    L += m.w * (cover(dm, px * 1.5 + blur * 0.3) * (0.2 + 1.3 * lit) + 0.12 * exp(-max(dm, 0.0) * 30.0));
  }
  return L;
}

// 1 stars: concave stars with uneven spikes at different depths, glows, out-of-focus slabs.
float starSd(vec2 q, float size, float ra, int n, float seed) {
  float d = length(q) - size * 0.27;
  for (int j = 0; j < n; j++) {
    float h = h11(seed * 17.0 + float(j) * 3.1);
    float ang = ra + (float(j) + (h - 0.5) * 0.4) * TAU / float(n);
    vec2 dir = vec2(cos(ang), sin(ang));
    float len = size * (0.75 + 0.9 * h) * (j == 0 ? 1.8 : 1.0);
    float t = dot(q, dir);
    if (t > 0.0) {
      // beyond the tip: the distance to the tip, so blurred spikes fade out instead of ending flat
      float perp = abs(q.x * dir.y - q.y * dir.x);
      d = min(d, t >= len ? length(q - dir * len) : perp - size * 0.28 * sq(1.0 - t / len));
    }
  }
  return d;
}
float sceneStars(vec2 p, float px) {
  float L = glows(p, 10, 14);
  for (int k = 14; k < 16; k++) {
    vec4 s = u.sp[k];
    if (s.w <= 0.0) { continue; }
    vec2 qq = rot2(-s.z) * (p - s.xy);
    L += s.w * cover(sdBox(qq, vec2(1.6, 0.13)), 0.09 + u.sc.z);
  }
  for (int k = 0; k < 5; k++) {
    vec4 A = u.sp[k * 2];
    vec4 B = u.sp[k * 2 + 1];
    if (B.w <= 0.0) { continue; }
    vec2 q = p - A.xy;
    float d = starSd(q, A.z, A.w, int(B.x), B.y);
    L += B.w * cover(d, px + B.z + u.sc.z) * (0.8 + 0.8 * exp(-length(q) / (A.z * 0.35)));
  }
  return L;
}

// 2 ribbons: twisting bands (thin where they turn edge-on) sweeping through the frame.
float sceneRibbons(vec2 p, float px) {
  float L = glows(p, 12, 16);
  for (int i = 0; i < 4; i++) {
    vec4 A = u.sp[i * 3];
    vec4 B = u.sp[i * 3 + 1];
    vec4 C = u.sp[i * 3 + 2];
    if (C.z <= 0.0) { continue; }
    vec2 q = rot2(-C.w) * p;
    float arg = A.z * q.x + A.w;
    float yc = A.x + A.y * sin(arg);
    float slope = A.y * A.z * cos(arg);
    float dy = (q.y - yc) / sqrt(1.0 + slope * slope);
    float tw = cos(B.y * q.x + B.z);
    float th = B.x * (0.1 + 0.9 * abs(tw));
    float d = max(abs(dy) - th, max(C.x - q.x, q.x - C.y));
    float shade = 0.5 + 0.5 * abs(tw) + 0.3 * smoothstep(-th, th, dy * sign(tw));
    L += C.z * cover(d, px + B.w + u.sc.z) * shade;
  }
  return L;
}

// 3 beacon: cones of light from one bright point, a broad beam from off-frame, lens ghosts.
float sceneBeacon(vec2 p, float px) {
  vec4 ap = u.sp[0];
  vec2 q = p - ap.xy;
  float r = length(q);
  float L = 0.0;
  for (int k = 1; k < 5; k++) {
    vec4 c = u.sp[k];
    if (c.w > 0.0) { L += c.w * wedge(q, c.x, c.y, c.z, px + u.sc.z); }
  }
  vec4 bm = u.sp[5];
  vec4 bm2 = u.sp[6];
  if (bm2.y > 0.0) { L += bm2.y * wedge(p - bm.xy, bm.z, bm.w, bm2.x, px + bm2.z + u.sc.z); }
  vec2 toC = u.cam.xy - ap.xy;
  for (int g = 0; g < 4; g++) {
    float hg = h11(float(g) + u.sc.y * 3.0);
    float tg = 1.3 + float(g) * 0.45 + hg * 0.3;
    float gr = 0.03 + 0.12 * hg;
    float d = length(p - (ap.xy + toC * tg)) - gr;
    L += 0.07 * ap.z * cover(d, 0.01 + 0.25 * gr);
  }
  L += ap.z * (5.0 * exp(-r * r / (ap.w * ap.w)) + 0.4 / (1.0 + r * r * 50.0));
  return L;
}

// 4 fan: blades turning around a hub (twisted with the radius), floating discs.
float sceneFan(vec2 p, float px) {
  vec4 c = u.sp[0];
  vec2 q = p - c.xy;
  float r = length(q);
  int n = int(u.sp[1].x);
  float L = 0.0;
  float a = atan(q.y, q.x) - c.w * r;
  for (int i = 0; i < n; i++) {
    float h = h11(float(i) * 5.3 + u.sc.y * 17.0);
    float da = a - (c.z + float(i) * TAU / float(n));
    da -= TAU * roundEven(da / TAU);
    if (abs(da) > 1.4) { continue; }
    float l = u.sp[1].z * (0.6 + 0.6 * h);
    float d = r * sin(abs(da)) - sin(u.sp[1].y * (0.6 + 0.6 * h)) * r * (1.0 - 0.35 * r / l);
    L += u.sp[1].w * cover(max(d, max(r - l, 0.035 - r)), px + u.sc.z + 0.004 + r * 0.012) * (1.35 - 0.7 * r / l);
  }
  for (int k = 2; k < 6; k += 2) {
    vec4 E = u.sp[k];
    vec4 F = u.sp[k + 1];
    if (F.y <= 0.0) { continue; }
    vec2 qe = rot2(-F.x) * (p - E.xy);
    float d = (length(qe / E.zw) - 1.0) * min(E.z, E.w);
    L += F.y * cover(d, px + F.z + u.sc.z) * (0.65 + 0.5 * qe.y / E.w);
  }
  L += u.sc.w * (4.0 * exp(-r * r / 0.0016) + 0.3 / (1.0 + r * r * 60.0));
  return L;
}

// 5 nebula: slow clouds (calm passages), glows that bloom on soft kicks.
float sceneNebula(vec2 p, float px) {
  float t = u.a.y * 0.12 + u.a.x * 0.015;
  vec2 w = vec2(fbm(p * 0.8 + vec2(t, 1.3)), fbm(p * 0.8 + vec2(4.1, -t)));
  float n = fbm(p * 1.3 + w * 1.7 + u.sc.y * 7.0);
  float L = 0.08 + u.sp[1].x * pow(n, 2.6);
  for (int k = 2; k < 5; k++) {
    vec4 g = u.sp[k];
    float d = length(p - g.xy) / g.z;
    L += g.w * exp(-d * d * 2.0) * (0.4 + n);
  }
  return L;
}

// 6 horizon: a white plain under a low sun with a cross-shaped flare, a house on the horizon.
float sceneHorizon(vec2 p, float px) {
  vec4 H = u.sp[0];
  vec4 S = u.sp[1];
  float hy = H.x;
  vec2 sun = H.yz;
  float dy = p.y - hy;
  float sky = 0.1 + 0.9 * exp(-max(dy, 0.0) * 3.0) * (0.6 + 0.4 * exp(-abs(p.x - sun.x) * 1.5));
  float z = 0.35 / max(-dy, 0.004);
  float stripe = 0.5 + 0.5 * sin(z * 2.2 - S.y);
  float track = abs(abs((p.x - sun.x * 0.6) * z) - 0.9);
  float ground = (0.55 + 0.9 * exp(dy * 2.5)) * (0.75 + 0.25 * stripe * smoothstep(40.0, 4.0, z));
  ground *= 1.0 - 0.4 * cover(track - 0.05, 0.03 + px * z) * smoothstep(60.0, 8.0, z);
  float L = mix(sky, ground, cover(dy, px + u.sc.z * 0.5));
  float ds = length(p - sun);
  L += S.x * (5.0 * exp(-ds * ds / (H.w * H.w)) + 0.6 / (1.0 + ds * ds * 25.0));
  L += S.x * (0.9 * exp(-abs(p.y - sun.y) * 90.0) * exp(-abs(p.x - sun.x) * 1.0)
            + 0.7 * exp(-abs(p.x - sun.x) * 110.0) * exp(-abs(p.y - sun.y) * 2.2));
  // the house: a dark silhouette with one lit window
  vec2 hq = (p - vec2(S.z, hy)) / S.w;
  float body = sdBox(hq - vec2(0.0, 0.5), vec2(0.6, 0.5));
  float roof = max((hq.y - 1.6 + 0.8 * abs(hq.x)) * 0.78, 1.0 - hq.y);
  L = mix(L, 0.04, 0.95 * cover(min(body, roof) * S.w, px));
  L += 2.5 * cover(sdBox(hq - vec2(0.18, 0.45), vec2(0.13, 0.13)) * S.w, px);
  return L;
}

void main() {
  vec2 p = world(vUv);
  float px = u.fres.z / u.cam.z;
  float L = fog(p);
  switch (int(u.sc.x)) {
    case 0: L += sceneBurst(p, px); break;
    case 1: L += sceneStars(p, px); break;
    case 2: L += sceneRibbons(p, px); break;
    case 3: L += sceneBeacon(p, px); break;
    case 4: L += sceneFan(p, px); break;
    case 5: L += sceneNebula(p, px); break;
    case 6: L = sceneHorizon(p, px) + L * 0.3; break;
    default: break;
  }
  fragColor = vec4(L, 0.0, 0.0, 1.0);
}
`,f=o+c+`
uniform sampler2D cur;
uniform sampler2D prev;

void main() {
  float s = textureLod(cur, vUv, 0.0).r;
  float pr = textureLod(prev, (vUv - 0.5) * u.fx2.x + 0.5, 0.0).r;
  fragColor = vec4(max(mix(s, pr, u.fx.z), min(pr, 3.0) * u.fx.w), 0.0, 0.0, 1.0);
}
`,p=o+`
uniform sampler2D src;
float tap(vec2 uv) { return textureLod(src, uv, 0.0).r; }
float box4(vec2 uv) {
  vec2 px = 1.0 / vec2(textureSize(src, 0));
  return (tap(uv + px * vec2(-1.0, -1.0)) + tap(uv + px * vec2(1.0, -1.0))
        + tap(uv + px * vec2(-1.0, 1.0)) + tap(uv + px * vec2(1.0, 1.0))) * 0.25;
}
float blur(vec2 uv, vec2 dir) {
  vec2 px = dir / vec2(textureSize(src, 0)) * 1.3;
  float c = tap(uv) * 0.2270;
  c += (tap(uv + px * 1.3846) + tap(uv - px * 1.3846)) * 0.3162;
  c += (tap(uv + px * 3.2308) + tap(uv - px * 3.2308)) * 0.0703;
  return c;
}
`,m=e=>`${p}void main() { fragColor = vec4(${e}, 0.0, 0.0, 1.0); }
`,h=`${p}void main() { float c = box4(vUv); fragColor = vec4(c * smoothstep(0.45, 2.0, c), 0.0, 0.0, 1.0); }
`,g=m(`box4(vUv)`),ee=m(`blur(vUv, vec2(1.0, 0.0))`),te=m(`blur(vUv, vec2(0.0, 1.0))`),ne=o+c+l+u+`
uniform sampler2D fieldT;
uniform sampler2D bloom1;
uniform sampler2D bloom2;

float light(vec2 uv) {
  return textureLod(fieldT, uv, 0.0).r
       + (textureLod(bloom1, uv, 0.0).r * 0.5
       + textureLod(bloom2, uv, 0.0).r * 0.85) * u.fx4.x;
}
float tone(float L) { return 1.0 - exp(-max(L, 0.0) * u.fx.x); }
// the gradient map: light 0..1 through the palette stops
vec3 ramp(float v) {
  vec3 c = u.ramp[0].rgb;
  for (int k = 1; k < 6; k++) { c = mix(c, u.ramp[k].rgb, smoothstep(u.ramp[k - 1].w, u.ramp[k].w, v)); }
  return c;
}

// Thin line work. Returns (core coverage, glow).
vec2 overlays(vec2 p, float px) {
  float core = 0.0;
  float glow = 0.0;
  int n = int(u.ovCol.w);
  for (int k = 0; k < n; k++) {
    vec4 A = u.ov[k * 2];
    vec4 B = u.ov[k * 2 + 1];
    float s = A.w;
    // Skip a primitive far from this pixel: its core is 0 there and its glow below 1e-13
    // (exp(-30)), so the image is unchanged. A circle around the primitive bounds its distance
    // from below (the plus uses an L-inf distance: up to sqrt(2) smaller; the sparkle's is no
    // distance: never skipped).
    int ty = int(A.x);
    if (ty != 5) {
      vec2 bc = A.yz;
      float br = s;
      if (ty == 4) { float hl = (B.x - 1.0) * s * 0.875; bc.x += hl; br = hl + s * 0.7072; }
      else if (ty == 6) { bc = (A.yz + B.xy) * 0.5; br = length(B.xy - A.yz) * 0.5; }
      else if (ty == 7) { float hl = (B.x - 1.0) * s * 1.7; bc.x += hl; br = hl + s; }
      // an arc is never closer than its full circle
      float dmin = ty == 1 ? abs(length(p - bc) - s) : (length(p - bc) - br) * (ty == 2 ? 0.7071 : 1.0);
      float hwMax = px * 0.7 * ((ty == 1 || ty == 6 || ty == 7) ? B.z : 1.0);
      if (dmin - hwMax > max(30.0 * u.fx3.y, 0.5 * px)) { continue; }
    }
    vec2 q = p - A.yz;
    float d = 1e3;
    float wmul = 1.0;
    float lit = 1.0;
    switch (int(A.x)) {
      case 1: { // arc: radius s, start angle p1, length p2, width p3
        float t = atan(q.y, q.x) - B.x;
        t -= TAU * floor(t / TAU);
        if (B.y >= TAU || t <= B.y) { d = abs(length(q) - s); }
        else {
          vec2 e0 = s * vec2(cos(B.x), sin(B.x));
          vec2 e1 = s * vec2(cos(B.x + B.y), sin(B.x + B.y));
          d = min(length(q - e0), length(q - e1));
        }
        wmul = B.z;
        break;
      }
      case 2: { // plus: size s, rotation p1
        vec2 a = abs(rot2(-B.x) * q);
        d = min(max(a.x - s, a.y), max(a.y - s, a.x));
        break;
      }
      case 3: { // arrow pointing along p1
        vec2 a = rot2(-B.x) * q;
        d = min(sdSeg(a, vec2(-s, 0.0), vec2(s, 0.0)),
            min(sdSeg(a, vec2(s, 0.0), vec2(s * 0.4, s * 0.45)), sdSeg(a, vec2(s, 0.0), vec2(s * 0.4, -s * 0.45))));
        break;
      }
      case 4: { // row of p1 squares, square p2 filled
        float spc = s * 1.75;
        float kk = clamp(roundEven(q.x / spc), 0.0, B.x - 1.0);
        float bx = sdBox(q - vec2(kk * spc, 0.0), vec2(s * 0.5));
        d = kk == B.y ? bx : abs(bx);
        break;
      }
      case 5: { // four-point sparkle
        vec2 a = abs(rot2(-B.x) * q) / s;
        d = (pow(a.x, 0.6667) + pow(a.y, 0.6667) - 1.0) * s * 0.45;
        break;
      }
      case 6: { // segment to (p1, p2), width p3
        d = sdSeg(p, A.yz, B.xy);
        wmul = B.z;
        break;
      }
      case 7: { // row of p1 rings, the first p2 lit
        float spc = s * 3.4;
        float kk = clamp(roundEven(q.x / spc), 0.0, B.x - 1.0);
        d = abs(length(q - vec2(kk * spc, 0.0)) - s);
        lit = kk < B.y ? 1.0 : 0.1;
        wmul = B.z;
        break;
      }
      default: break;
    }
    float a = B.w * lit;
    float hw = px * 0.7 * wmul;
    core += a * clamp((hw - d) / px + 0.5, 0.0, 1.0);
    glow += a * exp(-max(d - hw, 0.0) / u.fx3.y) * 0.55;
  }
  return vec2(min(core, 1.0), glow);
}

// A sparse starfield (crisp, at full resolution), twinkling, faster on hi-hats.
float stars(vec2 p, float px) {
  float g = 0.05;
  vec2 cell = floor(p / g);
  float h = hash21(cell + 3.1);
  if (h < 0.84) { return 0.0; }
  vec2 o = (vec2(hash21(cell + 7.7), hash21(cell + 1.9)) * 0.7 + 0.15) * g;
  float d = length(p - cell * g - o);
  float tw = 0.6 + 0.4 * sin(u.a.x * (1.3 + 4.0 * h) + h * 50.0) + u.fx3.w * (hash21(cell + floor(u.a.x * 20.0)) - 0.3);
  return smoothstep(px * 1.6, 0.0, d) * max(tw, 0.0) * (0.35 + 3.5 * (h - 0.84));
}

void main() {
  float t = u.a.x;
  vec2 uv = vUv + vec2(0.0, u.fx2.w);
  vec2 dir = uv - 0.5;
  float ca = u.fx.y * (0.25 + dot(dir, dir) * 2.0);
  float lr = tone(light(uv + dir * ca));
  float lg = tone(light(uv));
  float lb = tone(light(uv - dir * ca));
  vec3 col = vec3(ramp(lr).r, ramp(lg).g, ramp(lb).b);

  vec2 p = world(uv);
  float px = u.res.w / u.cam.z;
  // (skipped where the stars are faded out completely: same image, less work)
  if (lg < 0.5 && u.fx3.z > 0.0) { col += u.ovCol.rgb * stars(p, px) * u.fx3.z * (1.0 - smoothstep(0.2, 0.5, lg)); }
  col *= 1.0 - u.fx2.y; // inserts: a black frame
  vec2 ov;
  if (u.fx3.x > 0.5) { ov = overlays(screenPos(uv), u.res.w); } else { ov = overlays(p, px); }
  col += u.ovCol.rgb * (ov.x + ov.y);

  // The film gate: rounded corners, a soft dark edge, vignette.
  float asp = u.res.z;
  vec2 fq = abs(dir) * 2.0 * vec2(asp, 1.0);
  float rr = 0.12;
  float fd = length(max(fq - vec2(asp, 1.0) + rr + 0.012, vec2(0.0))) - rr;
  col *= smoothstep(0.0, -0.035, fd);
  col *= mix(0.4, 1.0, smoothstep(1.75, 0.35, length(dir * vec2(1.45, 1.85))));

  // grain (24 fps, strongest in the mid-tones) and a little dither against banding;
  // pixel coordinates top-down, like WebGPU's @builtin(position) (this pass draws to the canvas)
  vec2 gs = vec2(gl_FragCoord.x, u.res.y - gl_FragCoord.y) + vec2(floor(t * 24.0) * 37.0, 0.0);
  float l = dot(col, vec3(0.3, 0.55, 0.15));
  col += (hash21(gs) - 0.5) * u.fx2.z * (0.35 + 0.65 * (1.0 - abs(l * 2.0 - 1.0)));
  col += (hash21(gs + 17.0) - 0.5) / 255.0;
  fragColor = vec4(clamp(col, vec3(0.0), vec3(1.0)), 1.0);
}
`,re=[0,.16,.34,.52,.72,1],_=[{name:`dawn`,weight:3,stops:[[.004,.006,.03],[.05,.075,.25],[.2,.26,.58],[.58,.52,.64],[.95,.72,.47],[1,.97,.9]]},{name:`ultramarine`,weight:2,stops:[[.002,.004,.03],[.01,.04,.3],[.06,.2,.85],[.35,.55,1],[.76,.88,1],[.97,.99,1]]},{name:`glacier`,weight:1.5,stops:[[0,.008,.018],[0,.07,.15],[.04,.32,.48],[.28,.72,.82],[.74,.96,1],[.97,1,1]]},{name:`rose`,weight:1,stops:[[.018,.002,.03],[.12,.03,.2],[.42,.15,.45],[.86,.45,.6],[1,.78,.72],[1,.97,.93]]},{name:`ember`,weight:1,stops:[[.01,.002,.002],[.13,.015,.02],[.46,.06,.04],[.9,.33,.08],[1,.73,.32],[1,.97,.86]]},{name:`verdigris`,weight:1,stops:[[0,.014,.014],[.02,.1,.1],[.08,.32,.3],[.45,.6,.42],[.95,.85,.55],[1,.98,.9]]},{name:`silver`,weight:.6,stops:[[.008,.008,.01],[.07,.075,.09],[.25,.26,.3],[.55,.56,.6],[.86,.86,.88],[1,1,1]]}];function ie(e){let t=_.filter(t=>t.name!==e),n=Math.random()*t.reduce((e,t)=>e+t.weight,0);for(let e of t)if((n-=e.weight)<=0)return e;return t[0]}function ae(e,t){if(!t)return e;let n=t*Math.PI/180,r=Math.cos(n),i=Math.sin(n),a=.299*e[0]+.587*e[1]+.114*e[2],o=.596*e[0]-.274*e[1]-.322*e[2],s=.211*e[0]-.523*e[1]+.312*e[2],c=o*r-s*i,l=o*i+s*r;return[Math.max(0,a+.956*c+.621*l),Math.max(0,a-.272*c-.647*l),Math.max(0,a-1.106*c+1.703*l)]}var v=Math.PI*2,y={ARC:1,PLUS:2,ARROW:3,SQUARES:4,SPARKLE:5,SEGMENT:6,RINGS:7},oe=12;function se(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5>>>0;let e=t;return e=Math.imul(e^e>>>15,e|1),(((e^=e+Math.imul(e^e>>>7,e|61))^e>>>14)>>>0)/4294967296}}var b=(e,t,n)=>t+(n-t)*e(),x=e=>e()<.5?-1:1,S=[function(){let e=0,t=0,n=22,r=.04,i=0,a=1,o=0,s=1,c=0,l=0,u=0,d=[];return{name:`burst`,beats:16,calm:!1,enter(f){e=b(f,-.35,.15),t=b(f,-.12,.15),n=16+Math.floor(f()*11),r=b(f,.035,.065),i=f()*v,a=x(f),o=+(f()<.65),s=x(f),c=+(f()<.6),l=b(f,.3,.75),u=b(f,.5,.75),d=[0,1,2].map(()=>[b(f,-1,1),b(f,-.8,.8),f()*10])},frame(f,p,m){let h=e+.04*Math.sin(f.local*.37),g=t+.03*Math.cos(f.local*.29),ee=i+a*(f.local*.06+f.spin*.35);p.set([h,g,(.035+.02*f.bass)*f.scale,0],0),p.set([n,ee,(1.3+.45*f.kick+.3*f.pulse)*f.scale,r],4),o&&(p.set([s*f.ax*.72+.1*Math.sin(f.local*.4),g-.05,.22*f.scale,(.045+.012*f.mid)*f.scale],8),p.set([.9+.4*f.mid,1.4,(s<0?Math.PI:0)+.15*Math.sin(f.local*.3),.004],12)),c&&p.set([l*f.ax,u,.035*f.scale,1.1],16),m(y.ARC,h,g,(.3+.06*f.kick)*f.scale,-f.spin*.2+.6,v*.78,1,.45),m(y.PLUS,h+.44*f.scale,g-.2*f.scale,.018,0,0,1,.75);for(let[e,t,n]of d)m(y.SPARKLE,e*f.ax,t,.022,.2,0,1,Math.max(0,.25+.6*Math.sin(f.t*1.7+n)+.8*f.hat));return{flare:1+1.6*f.kick+.8*f.pulse,fog:.16,defocus:.004,stars:.7,spectrum:!0}}}}(),function(){let e=[],t=[],n=[],r=[];return{name:`stars`,beats:16,calm:!0,enter(i){let a=3+Math.floor(i()*3);e=Array.from({length:a},(e,t)=>({x:b(i,-1.1,1.1),y:b(i,-.7,.7),size:t===0?b(i,.3,.45):b(i,.1,.3),rot:i()*v,rs:b(i,.05,.2)*x(i),n:4+Math.floor(i()*3),seed:i()*100,blur:t===0?.002:b(i,.01,.07),i:b(i,.9,1.4),vx:b(i,-.06,.06),vy:b(i,-.04,.04)})),t=[0,1,2,3].map(()=>[b(i,-1.3,1.3),b(i,-.8,.8),b(i,.25,.55),b(i,.2,.55)]),n=i()<.6?[b(i,-.6,.6),b(i,-.7,.7),b(i,-.9,.9),b(i,.5,.9)]:[0,0,0,0],r=[0,1,2,3].map(()=>[b(i,-1,1),b(i,-.85,.85),i()*10])},frame(i,a,o){let s=i.ax+.5,c=(e,t)=>((e+t)%(2*t)+2*t)%(2*t)-t;e.forEach((e,t)=>{let n=c(e.x*i.ax+e.vx*i.local,s),r=c(e.y+e.vy*i.local,1.4);a.set([n,r,e.size*i.scale*(1+.14*i.kick+.06*i.pulse),e.rot+e.rs*i.local+i.spin*.5*(t%2?1:-1)],t*8),a.set([e.n,e.seed,e.blur,e.i*(.85+.3*i.snare)],t*8+4)}),t.forEach((e,t)=>a.set([e[0]*i.ax+.05*Math.sin(i.local*.3+t),e[1],e[2]*(1+.25*i.bass),e[3]*(.8+.6*i.mid)],(10+t)*4)),a.set([n[0]+.3*Math.sin(i.local*.1),n[1],n[2],n[3]],56);for(let[e,t,n]of r)o(y.SPARKLE,e*i.ax,t,.02,0,0,1,Math.max(0,.2+.6*Math.sin(i.t*2.1+n)+.9*i.hat));o(y.PLUS,r[0][0]*i.ax*.6,r[1][1]*.6,.016,0,0,1,.7);let l=i.sceneTime%5/5;if(l<.25){let e=l/.25,t=-i.ax*.9+e*i.ax*1.4,n=.6-e*.5;o(y.SEGMENT,t,n,0,t+.3,n-.1,.8,Math.sin(e*Math.PI)*.8)}return{flare:1,fog:.17,defocus:0,stars:1}}}}(),function(){let e=[],t=[],n=-2.4;return{name:`ribbons`,beats:16,calm:!0,enter(r){let i=b(r,-.4,.4),a=3+Math.floor(r()*2);e=Array.from({length:a},(e,t)=>({y:-.55+1.1*(t+b(r,.2,.8))/a,amp:b(r,.04,.16),f:b(r,1.4,3),ph:r()*v,th:b(r,.05,.11),tf:b(r,1.2,3.5),tp:r()*v,blur:t===1?.002:b(r,.01,.06),x0:b(r,-2.5,-.5),len:b(r,1.2,2.6),i:b(r,.9,1.4),slant:i+b(r,-.08,.08),v:b(r,.25,.5)})),t=[0,1,2,3].map(()=>[b(r,-1.3,1.3),b(r,-.8,.8),b(r,.3,.6),b(r,.2,.5)]),n=b(r,-2.6,-2)},frame(r,i,a){let o=2*r.ax+3;return e.forEach((e,t)=>{let n=((e.x0+e.v*r.local+o/2)%o+o)%o-o/2-.5;i.set([e.y,e.amp*(1+.5*r.bass),e.f,e.ph+r.local*.9],t*12),i.set([e.th*r.scale*(1+.25*r.kick),e.tf,e.tp+r.local*(.5+.6*r.mid)+r.spin*.3,e.blur],t*12+4),i.set([n,n+e.len*r.scale,e.i,e.slant],t*12+8)}),t.forEach((e,t)=>i.set([e[0]*r.ax,e[1]+.05*Math.sin(r.local*.4+t),e[2],e[3]*(.8+.6*r.mid)],(12+t)*4)),a(y.ARC,0,n,2.75,1+r.local*.02,1.1,1,.35),a(y.ARC,.4,n-.2,2.9,1.2+r.local*.015,.9,1,.2),a(y.PLUS,-.55*r.ax,.55,.016,0,0,1,.6),{flare:1,fog:.17,defocus:0,stars:.6}}}}(),function(){let e=0,t=0,n=[],r=[],i=0;return{name:`beacon`,beats:8,calm:!1,enter(a){e=b(a,-.2,.2),t=b(a,-.15,.15);let o=a()<.5?Math.PI/2:-Math.PI/2;n=[[o-b(a,.25,.5),b(a,.06,.14),b(a,1.8,2.6),b(a,1,1.35)],[o+b(a,.25,.5),b(a,.06,.14),b(a,1.8,2.6),b(a,1,1.35)],[o+Math.PI+b(a,-.5,.5),b(a,.08,.18),b(a,1.2,2),b(a,.8,1.1)],a()<.5?[o+Math.PI+b(a,.6,1.1)*x(a),b(a,.03,.07),b(a,1.5,2.4),1]:[0,0,0,0]],r=[x(a)*1.6,b(a,.6,1.1),0,b(a,.12,.2)],r[2]=Math.atan2(t-r[1],e-r[0])+b(a,-.3,.3),i=a()*v},frame(a,o,s){let c=e+.05*Math.sin(a.local*.3),l=t+.03*Math.cos(a.local*.4);return o.set([c,l,1+1.5*a.kick+.6*a.pulse,.03*a.scale],0),n.forEach((e,t)=>{o.set([e[0]+.25*Math.sin(a.local*.5+i+t*1.7)*.6+a.spin*.12,e[1],e[2]*a.scale*(1+.3*a.kick),e[3]],4+t*4)}),o.set([r[0]*a.ax,r[1],r[2]+.1*Math.sin(a.local*.2),r[3]],20),o.set([3.2,.55+.3*a.bass,.05,0],24),s(y.SQUARES,c+.07,l+.05,.02,4,a.barBeat,1,.85),s(y.ARC,c+.6,l-.42,.73,1.9+a.local*.05,1.3,1,.4),s(y.ARROW,c-.32,l+.04,.03,Math.PI,0,1,.65),{flare:1,fog:.15,defocus:.002,stars:.6}}}}(),function(){let e=0,t=0,n=6,r=.16,i=1.9,a=1,o=0,s=1,c=[];return{name:`fan`,beats:16,calm:!1,enter(l){e=b(l,-.25,.25),t=b(l,-.15,.15),n=4+Math.floor(l()*4),r=b(l,.13,.24),i=b(l,1.6,2.3),a=b(l,.15,.55)*x(l),o=l()*v,s=x(l),c=[0,1].map(()=>[b(l,.45,.9),l()*v,b(l,.18,.32),b(l,.06,.11),b(l,.01,.06)])},frame(l,u,d){let f=o+s*(l.local*.35+l.spin*.8);u.set([e,t,f,a],0),u.set([n,r,i*l.scale*(1+.15*l.bass),.7+.3*l.kick],4),c.forEach((n,r)=>{let i=n[1]+s*l.local*.25;u.set([e+Math.cos(i)*n[0]*l.ax*.8,t+Math.sin(i)*n[0]*.55,n[2]*l.scale,n[3]*l.scale],8+r*8),u.set([i*.5,.95,n[4],0],12+r*8)});let p=(.42+.05*l.kick)*l.scale;d(y.ARC,e,t,p,0,v,1,.38),d(y.ARC,e,t,p*1.12,f*.5,.5,1,.5);for(let n=0;n<2;n++){let r=f*.5+n*Math.PI+.9;d(y.ARROW,e+Math.cos(r)*p*1.3,t+Math.sin(r)*p*1.3,.03,r+(s>0?Math.PI/2:-Math.PI/2),0,1,.6)}return d(y.PLUS,e,t,.022,f*.25,0,1,.5),{flare:1+1.2*l.kick+.5*l.pulse,fog:.15,defocus:.003,stars:.4}}}}(),function(){let e=0,t=[[0,0,.3,0],[0,0,.3,0],[0,0,.3,0]],n=Math.random;return{name:`nebula`,beats:16,calm:!0,enter(e){n=e;for(let e of t)e[3]=0},frame(r,i,a){if(i.set([0,0,0,0,.75+.45*r.mid+.3*r.bass,0,0,0],0),r.kickHit){let i=t[e++%t.length];i[0]=b(n,-r.ax*.8,r.ax*.8),i[1]=b(n,-.6,.6),i[2]=b(n,.2,.45),i[3]=.9}return t.forEach((e,t)=>{e[3]*=Math.exp(-r.dt/.5),i.set(e,8+t*4)}),a(y.PLUS,-.6*r.ax,.35,.016,0,0,1,.5),a(y.ARC,.5*r.ax,-.3,.12,r.local*.3,4.5,1,.3),{flare:1,fog:.12,defocus:0,stars:1.3}}}}(),function(){let e=0,t=0;return{name:`horizon`,beats:16,calm:!0,enter(n){e=b(n,-.6,.6),t=b(n,-.35,.35)},frame(n,r,i){let a=-.18+.03*Math.sin(n.local*.2);return r.set([a,e*n.ax,a+.3,(.05+.02*n.bass)*n.scale],0),r.set([1+1.2*n.kick+.5*n.pulse,n.local*3,t*n.ax,.055*n.scale],4),i(y.PLUS,e*n.ax,a+.3,.05+.02*n.kick,0,0,.8,.35),{flare:1,fog:.12,defocus:0,stars:.9}}}}()],ce=[(e,t,n)=>{n(y.ARC,-.25,-.05,.6,2.2,.15+3.6*e,2.4,1),n(y.ARC,.25,.2,.32,-.6,.1+1.8*e,1.6,.8)},(e,t,n)=>{let r=Math.min(.035,t/22);n(y.RINGS,-12*r*1.7,0,r,13,Math.ceil(e*13),2.2,1)},(e,t,n)=>{for(let r=0;r<3;r++){let i=e*2.6-1.3+r*.2,a=i*t*.6,o=-i*.9+(r-1)*.12;n(y.SEGMENT,a-.35,o-.5,0,a+.35,o+.5,2.2,r===1?1:.6)}},(e,t,n)=>{n(y.ARC,0,0,.1,Math.PI/2,.3+5.2*e,2,1),n(y.ARROW,0,0,.05,Math.PI/4+e*Math.PI*.5,0,2,1)}],le=260,ue=3686400,de=.7,et=144e4,C=async({container:o})=>{let s=await r(o,`daybreak`,{field:{fs:d},feedback:{fs:f,textures:[`cur`,`prev`]},down1:{fs:h,textures:[`src`]},down:{fs:g,textures:[`src`]},blurH:{fs:ee,textures:[`src`]},blurV:{fs:te,textures:[`src`]},final:{fs:ne,screen:!0,textures:[`fieldT`,`bloom1`,`bloom2`]}},le);if(!s.ok)return s.notice;let{gl:c,canvas:l,prog:u,ubo:p,passes:m}=s,v=p.data,y=2,b=2,x=2,C=2,w=1,T=[],tt,E,D,nt,O,rt,k=0,A=0,it=0,at=0,j=0,M=0,N=0,P=0,F=0,I=0,L=0,R=0,z=0,B=0,ot=1,st=0,ct=0,V=-1,H=0,lt=0,U=0,W=0,ut=!0,dt=0,en=0,G=0,tn=Math.random(),nn=0,K=null,rn=-1,an=-1e9,on=0,q=new Float32Array(32),J=new Float32Array(32),Y=new Float32Array(32).fill(.3),sn=new URLSearchParams(window.location.search),cn=_.find(e=>e.name===sn.get(`palette`))??null,X=S.findIndex(e=>e.name===sn.get(`scene`)),ln=cn??_[0],Z=ln,Q=1,un=!0,dn=()=>Q>=1?Z:function(e,t,n){let r=n*n*(3-2*n);return{name:t.name,weight:t.weight,stops:e.stops.map((e,n)=>e.map((e,i)=>e+(t.stops[n][i]-e)*r))}}(ln,Z,Q);function er(e,t){ln=t?dn():e,Z=e,Q=+!t}function tr(e){G=e,en=0,dt=0,A=0,tn=Math.random(),S[e].enter(se(Math.floor(tn*2**32))),!cn&&!un&&er(ie(Z.name),!0),un=!1}function nr(e,t=!1){let n=S.map((e,t)=>t).filter(n=>n!==G&&(t?!S[n].calm||S[n].name===`stars`:!e||S[n].calm));return n[Math.floor(Math.random()*n.length)]}function rr(e,t,n=!1){let r=e.silent||e.beat.confidence<.3||B<.18;(n||!r&&t-an>8&&Math.random()<.45)&&function(e,t){let n=Math.floor(Math.random()*ce.length);n===rn&&(n=(n+1)%ce.length),rn=n,an=e,K={type:n,t:0,dur:Math.min(.75,Math.max(.3,t||.5))}}(t,e.beat.period),tr(nr(r,n))}tr(X>=0?X:0);function ir(t,r,i,a,o){let s=e=>Math.exp(-i/e),c=n(t);if(c){let n=e(t);j=Math.max(j,Math.min(1,n*r)),M=Math.max(M,Math.min(1,n*r)),n>=.5&&(en++,t.beat.isBeat&&t.beat.barBeat===0&&(dt++,N=Math.max(N,.55*n),dt%4==0&&!cn&&er(ie(Z.name),!0)),X<0&&!K&&en>=S[G].beats&&rr(t,a))}j*=s(.17),M*=s(.12),N*=s(.16);let l=(e,t,n)=>e+(Math.min(1.5,t*r)-e)*(1-s(n));if(P=l(P,t.onsets.kick.envelope,.05),F=l(F,t.onsets.snare.envelope,.05),I=l(I,t.onsets.hat.envelope,.04),L=l(L,t.bands.bass,.12),R=l(R,t.bands.mid,.15),z=l(z,t.bands.treble,.1),B+=((t.silent?0:Math.min(1,t.level.rms*r*2))-B)*(1-s(.4)),t.onsets.snare.hit){let e=Math.min(1,t.onsets.snare.strength*r);at+=.9*e*o,ot=-ot,st=ot*.04*e}at*=s(.3),it+=i*at,st*=s(.35),ct+=(st-ct)*(1-s(.06));let u=t.silent?0:t.level.rms;V<0?u>0&&(V=H=u):(V+=(u-V)*(1-s(.3)),H+=(u-H)*(1-s(6)),lt+=i);let d=H>.01?Math.min(1,Math.max(0,(V/H-1.1)*3))*Math.min(1,Math.max(0,(lt-3)/3)):0;U+=(d-U)*(1-s(d>U?.15:.8));let f=+(!t.silent&&t.beat.confidence>=.3&&t.beat.strength<.35&&V>H*1.05);return W+=(f-W)*(1-s(1)),U>.6&&ut&&X<0&&!K&&a-an>6&&(ut=!1,rr(t,a,!0)),U<.25&&(ut=!0),Q=Math.min(1,Q+i/.8),c}function ar(e,n,r){let i=e.spectrum({fftSize:1024,smoothing:.75}),a=1-Math.exp(-r/.12),o=1-Math.exp(-r/1.5),s=1-Math.exp(-r/2.5);for(let e=0;e<32;e++){let r=Math.floor(2*200**(e/32)),c=Math.max(r+1,Math.floor(2*200**((e+1)/32))),l=t(i,r,c)/255*(.9+e/60);J[e]=l<J[e]?l:J[e]+(l-J[e])*o,Y[e]=l>Y[e]?l:Y[e]+(l-Y[e])*s;let u=Math.max(.12,Y[e]-J[e]),d=Math.min(1,Math.max(0,.08+(l-J[e])/u*.92)*Math.min(1,l*3)*n);q[e]=d>q[e]?d:q[e]+(d-q[e])*a}}let $=0,or=(e,t,n,r,i=0,a=0,o=1,s=1)=>{$>=oe||s<=.002||(v.set([e,t,n,r,i,a,o,s],164+$*8),$++)};function sr(e,t,n,r,i){let a=v;a.set([y,b,w,2/b],0),a.set([x,C,2/C,0],4),a.set([n,k,P,F],8),a.set([I,L,R,z],12);let o=(e.zoom??1)*(1+.06*M+.04*U),s=.03*Math.sin(n*.31)+.012*U*Math.sin(n*31),c=.02*Math.sin(n*.27+1)+.012*U*Math.cos(n*27);a.set([s,c,o,ct+.015*Math.sin(n*.21)],16);let l=e.defocus+.07*Math.exp(-A/.22)+.035*W;a.set([G,tn,l,e.flare*(1+.6*N)],20);let u=1.1*(1+.26*j)*(1+1.3*N)*(1-.18*W)*(1+.15*U),d=.0012+.004*F+.002*j+.004*U+.003*z,f=(.32+.25*U)**(i*60),p=(.82*U)**(i*60);a.set([u,d,f,p],24),a.set([1-.012*U,on,.075+.03*U,7e-4*Math.sin(n*23)*(1+2*U)],28),a.set([+!!K,K?.03:.004,e.stars,Math.min(1,I)],32),a.set([.9+.4*Math.min(1,L),e.fog,B,U],36),t.stops.forEach((e,t)=>a.set([...ae(e,r),re[t]],40+t*4)),a.set([...ae(t.stops[5],r),$],64),a.set(q,132)}return s.instance({resize:function(e,t,n){let r=Math.max(1,e),o=Math.max(1,t),s=n;r*o*s*s>ue&&(s=Math.sqrt(ue/(r*o))),y=Math.max(2,Math.round(r*s)),b=Math.max(2,Math.round(o*s)),w=y/b,l.width=y,l.height=b;let u=de;y*b*u*u>et&&(u=Math.sqrt(et/(y*b))),x=Math.max(2,Math.round(y*u)),C=Math.max(2,Math.round(b*u));for(let e of T)a(c,e);T=[];let d=(e,t)=>{let n=i(c,e,t,`r16f`);return T.push(n),n};tt=d(x,C),E=[d(x,C),d(x,C)],D=d(Math.ceil(x/4),Math.ceil(C/4)),nt=d(Math.ceil(x/4),Math.ceil(C/4)),O=d(Math.ceil(x/16),Math.ceil(C/16)),rt=d(Math.ceil(x/16),Math.ceil(C/16))},frame({audio:e,settings:t,dt:n,time:r}){let i=t.sensitivity,a=ir(e,i,n,r,t.speed);k+=n*t.speed*(.45+.9*B),A+=n,X<0&&!K&&A>24/Math.max(.3,t.speed)&&rr(e,r),K&&(K.t+=n,a&&K.t>.22||K.t>K.dur)&&(K=null),on+=(+!!K-on)*(1-Math.exp(-n/(K?.015:.04)));let o=v.subarray(68,132);o.fill(0),v.fill(0,164),$=0;let s=S[G].frame({t:r,dt:n,local:k,sceneTime:A,spin:it,pulse:j,kick:P,snare:F,hat:I,bass:L,mid:R,treble:z,energy:B,drop:U,barBeat:e.beat.barBeat,kickHit:e.onsets.kick.hit,ax:w,scale:t.scale},o,or);K&&($=0,v.fill(0,164),ce[K.type](Math.min(1,K.t/K.dur),w,or)),s.spectrum&&ar(e,i,n),sr(s,dn(),r,t.hueShift,n),p.upload();let c=m,l=u,d=1-nn;c.draw(tt,l.field),c.draw(E[d],l.feedback,[tt.tex,E[nn].tex]),c.draw(D,l.down1,[E[d].tex]),c.draw(nt,l.blurH,[D.tex]),c.draw(D,l.blurV,[nt.tex]),c.draw(O,l.down,[D.tex]),c.draw(rt,l.blurH,[O.tex]),c.draw(O,l.blurV,[rt.tex]),c.draw(null,l.final,[E[d].tex,D.tex,O.tex]),nn=d},dispose(){for(let e of T)a(c,e)}})};s(`scene`,`Scene`,S.map(e=>e.name)),s(`palette`,`Colors`,_.map(e=>e.name));export{C as default};