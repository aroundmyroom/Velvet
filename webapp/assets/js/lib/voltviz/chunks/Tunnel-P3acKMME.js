import{t as e}from"./shots-j3XGsknx.js";import{i as t,n,r}from"./audio-CJlcJ_wn.js";import{n as i,t as a}from"./mesh-CYj6Sb1A.js";import{a as o,i as s,n as c,r as l,t as u}from"./webgl2-dIQP40bx.js";import{t as d}from"./options-B0yfKLTx.js";var f=2073600,p=[[1,.72,1,8,1],[1,.58,.88,6,1],[.92,.5,.8,6,1],[.82,.46,.75,5,1],[.75,.44,.72,4,0]],m=3,h=36,g=64,_=4.25,v=1.95,y=4.02,b=2.25,x=.64,S=.74,C=5.28,w=5,T=8,E=.14,D=2200,ee=16,O={concrete:0,invert:1,walkway:2,steel:3,aluminium:4,darkMetal:5,concreteLight:6},te={res:1,rres:1,jit:1,cam:1,camR:1,camU:1,camF:1,old:1,oldR:1,oldU:1,oldF:1,bend:1,travel:1,colA:1,colB:1,colC:1,mistCol:1,audio:1,fx:1,lens:1,fans:2},k={},ne=0,A=`layout(std140) uniform U {
`;for(let[e,t]of Object.entries(te))k[e]=ne,ne+=t*4,A+=`  vec4 ${e}${t>1?`[${t}]`:``};
`;A+=`} u;
`;var j=A+`
#define NEAR ${E}
#define FAR ${108 .toFixed(1)}
#define BAY_LEN ${m.toFixed(2)}
#define NUM_BAYS ${h}
#define LIGHT_W ${g}.0
#define BORE_R ${_.toFixed(2)}
#define BORE_CY ${v.toFixed(2)}
#define ARCH_R ${y.toFixed(2)}
#define FAN_Y ${C.toFixed(2)}

const float PI = 3.14159265;
float sat(float x) { return clamp(x, 0.0, 1.0); }
float p5(float x) { float y = x * x; return y * y * x; }
float linearZ(float d) { return 2.0 * NEAR * FAR / (FAR + NEAR - (d * 2.0 - 1.0) * (FAR - NEAR)); }
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p + 5.588238 * mod(u.res.w, 64.0), vec2(0.06711056, 0.00583715)))); }
vec2 plane(vec2 uv) { return vec2((uv.x * 2.0 - 1.0) * u.res.z, 1.0 - uv.y * 2.0); }
vec3 viewRay(vec2 q) { return (q.x * u.camR.xyz + q.y * u.camU.xyz) / u.cam.w + u.camF.xyz; }

// Horizontal X-Z centerline curve: x(u) = u^2 * (k1 + k2 * u), flat in Y so floor stays planar at y = 0.
float cx(float u, vec2 k) { return u * u * (k.x + k.y * u); }
float cxD(float u, vec2 k) { return u * (2.0 * k.x + 3.0 * k.y * u); }

vec3 boreToWorld(vec3 loc, vec2 k) {
  float u = loc.z;
  float sl = cxD(u, k);
  float invL = inversesqrt(1.0 + sl * sl);
  float c = invL, s = sl * invL;
  return vec3(cx(u, k) + loc.x * c, loc.y, u - loc.x * s);
}

vec3 boreNormToWorld(vec3 n, float u, vec2 k) {
  float sl = cxD(u, k);
  float invL = inversesqrt(1.0 + sl * sl);
  float c = invL, s = sl * invL;
  return normalize(vec3(n.x * c + n.z * s, n.y, -n.x * s + n.z * c));
}

// Exact 2-step inverse from world (x, y, z) -> bore-local (xL, yL, u_rel)
vec3 worldToBore(vec3 p, vec2 k) {
  float u = p.z;
  for (int i = 0; i < 2; i++) {
    float sl = cxD(u, k);
    float invL = inversesqrt(1.0 + sl * sl);
    float c = invL, s = sl * invL;
    float dx = p.x - cx(u, k), dz = p.z - u;
    u += dx * s + dz * c;
  }
  float sl = cxD(u, k);
  float invL = inversesqrt(1.0 + sl * sl);
  float c = invL, s = sl * invL;
  float dx = p.x - cx(u, k), dz = p.z - u;
  return vec3(dx * c - dz * s, p.y, u);
}

float fanPos(int idx) {
  return idx < 4 ? u.fans[0][idx] : u.fans[1][idx - 4];
}
`,re=j+`
layout(location = 0) in vec4 aPos; // bore-local x, y, z (0..BAY_LEN), material
layout(location = 1) in vec4 aNrm; // bore-local normal xyz, baked ao / extra

uniform int uMode;      // 0 = tunnel bay, 1 = jet-fan shroud, 2 = spinning jet-fan rotor
uniform float uMirror;  // 1.0 = planar floor reflection pass

out vec3 vBore;         // bore-local (xL, yL, s_world)
out vec3 vWorld;        // world position
out vec3 vNorm;         // world normal
flat out float vMat;
out float vExtra;

void main() {
  vec3 loc = aPos.xyz;
  vec3 nrm = aNrm.xyz;
  float baseU = 0.0;

  if (uMode == 0) {
    baseU = u.travel.z + float(gl_InstanceID) * BAY_LEN;
  } else {
    baseU = fanPos(gl_InstanceID);
    if (baseU > 5000.0) {
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      return;
    }
    if (uMode == 2) {
      // Spin rotor blades around the fan axis (0, FAN_Y)
      float ang = u.travel.w + float(gl_InstanceID) * 1.37;
      float ca = cos(ang), sa = sin(ang);
      vec2 rel = vec2(loc.x, loc.y - FAN_Y);
      loc.x = rel.x * ca - rel.y * sa;
      loc.y = FAN_Y + rel.x * sa + rel.y * ca;
      vec2 rn = nrm.xy;
      nrm.x = rn.x * ca - rn.y * sa;
      nrm.y = rn.x * sa + rn.y * ca;
    }
  }

  float uRel = baseU + loc.z;
  vec3 boreP = vec3(loc.x, loc.y, uRel);
  vec3 wp = boreToWorld(boreP, u.bend.xy);
  vec3 wn = boreNormToWorld(nrm, uRel, u.bend.xy);

  vBore = vec3(loc.x, loc.y, uRel + u.travel.x);
  vWorld = wp;
  vNorm = wn;
  vMat = aPos.w;
  vExtra = aNrm.w;

  vec3 p = wp;
  if (uMirror > 0.5) p.y = -p.y;
  p -= u.cam.xyz;
  float z = dot(p, u.camF.xyz);
  vec2 c = vec2(dot(p, u.camR.xyz) / u.res.z, dot(p, u.camU.xyz)) * u.cam.w + u.jit.xy * z;
  gl_Position = vec4(c.x, c.y * FLIP_Y, ((FAR + NEAR) * z - 2.0 * FAR * NEAR) / (FAR - NEAR), z);
}
`,ie=j+`
in vec3 vBore;
in vec3 vWorld;
in vec3 vNorm;
flat in float vMat;
in float vExtra;

uniform float uMirror;
uniform sampler2D noiseT;

layout(location = 0) out vec4 g0; // sqrt(albedo/f0), material/255
layout(location = 1) out vec4 g1; // world normal xyz, roughness

#define M(x) (mat > float(x) - 0.5 && mat < float(x) + 0.5)
float seen(float w, float px) { return smoothstep(0.75, 0.25, px / max(w, 1e-4)); }

void main() {
  if (uMirror > 0.5 && vWorld.y < 0.002) discard;

  vec3 n = normalize(vNorm);
  float mat = vMat;
  float px = length(fwidth(vWorld));
  vec3 col = vec3(0.04);
  float rough = 0.65;

  float sW = vBore.z;
  float xL = vBore.x;
  float yL = vBore.y;
  float th = atan(xL, yL - BORE_CY); // 0 at crown, ±PI/2 at springline

  if (M(${O.concrete})) {
    // Precast bolted TBM tunnel lining rings: 1.5m rings, 6 segments around arch, groundwater seepage
    vec2 uv = vec2(th * 1.1, sW * 0.48);
    vec4 ns = texture(noiseT, uv);
    vec4 drip = texture(noiseT, vec2(th * 0.65, sW * 1.35));
    vec4 fine = texture(noiseT, vec2(th * 14.0, sW * 1.8));
    float ringSeam = abs(fract(sW / 1.5) - 0.5) * 2.0;
    float segSeam = abs(fract(th / 0.58 + floor(sW / 1.5) * 0.35) - 0.5) * 2.0;
    float seam = max(smoothstep(0.945, 0.99, ringSeam), smoothstep(0.96, 0.992, segSeam)) * seen(0.04, px);

    // Circular bolt pockets near segmental seams
    vec2 bCell = vec2(fract(th / 0.58 + floor(sW / 1.5) * 0.35) - 0.5, fract(sW / 1.5) - 0.5);
    float bDist = length((abs(bCell) - vec2(0.36, 0.36)) * vec2(2.4, 1.5));
    float bolt = smoothstep(0.095, 0.03, bDist) * seen(0.08, px);

    // Realistic vertical groundwater seepage streaks running down the lining rings
    float wet = smoothstep(0.48, 0.78, ns.r * 0.45 + drip.b * 0.55) * smoothstep(0.15, 1.15, abs(th));

    col = mix(vec3(0.044, 0.048, 0.055), vec3(0.086, 0.090, 0.098), ns.g * 0.55 + fine.r * 0.45);
    col *= mix(1.0, 0.52, wet);
    col *= 1.0 - 0.72 * seam - 0.50 * bolt;
    rough = mix(0.74 + 0.16 * fine.g, 0.16 + 0.10 * fine.r, wet);
    rough = mix(rough, 0.94, sat(seam + bolt));

    // Formwork grain micro-normal
    vec3 tang = boreNormToWorld(vec3(cos(th), -sin(th), 0.0), vBore.z - u.travel.x, u.bend.xy);
    vec3 bitg = boreNormToWorld(vec3(0.0, 0.0, 1.0), vBore.z - u.travel.x, u.bend.xy);
    float bump = seen(0.035, px);
    n = normalize(n + (tang * (fine.r - 0.5) + bitg * (fine.b - 0.5)) * 0.16 * bump);
  } else if (M(${O.invert})) {
    // Flooded flat concrete invert slab (y = 0) with standing water channels & bass ripples
    vec2 pUv = vec2(xL * 0.18, sW * 0.07);
    vec4 ns = texture(noiseT, pUv);
    vec4 fine = texture(noiseT, vec2(xL * 1.4, sW * 0.8));

    // Standing water pools heaviest in central trough and outer drainage channels
    float channel = smoothstep(0.65, 0.15, abs(xL)) * 0.50 + smoothstep(2.05, 1.15, abs(xL)) * 0.30;
    float wet = smoothstep(0.24, 0.50, ns.b * 0.70 + channel + 0.16);

    // Expansion joints across invert every 3m + sleek narrow center cast-iron drain slot
    float joint = smoothstep(0.978, 0.996, abs(fract(sW / 3.0) - 0.5) * 2.0) * seen(0.025, px);
    float inSlot = step(abs(xL), 0.13);
    float grateBar = inSlot * smoothstep(0.65, 0.86, abs(fract(sW * 6.0) - 0.5) * 2.0) * seen(0.03, px);

    col = mix(vec3(0.018, 0.021, 0.025), vec3(0.042, 0.045, 0.050), fine.r * 0.6 + ns.g * 0.4);
    col *= mix(1.0, 0.38, wet);
    col *= 1.0 - 0.72 * joint;
    col = mix(col, vec3(0.010, 0.011, 0.013), inSlot * (1.0 - grateBar) * 0.75);
    rough = mix(0.42 + 0.20 * fine.g, 0.018 + 0.024 * fine.r, wet);
    rough = mix(rough, 0.85, sat(joint));
    rough = mix(rough, 0.32, grateBar);

    // Bass-driven capillary ripples on standing water + dry concrete grit
    float ripAmp = (0.003 + 0.032 * u.audio.x + 0.024 * u.audio.z) * wet * seen(0.05, px);
    float t = u.jit.w;
    vec2 r1 = texture(noiseT, vec2(xL * 0.45, sW * 0.35 - t * 0.16)).rg - 0.5;
    vec2 r2 = texture(noiseT, vec2(xL * 0.95 + t * 0.08, sW * 0.75 + t * 0.11)).ba - 0.5;
    float ringPh = sin(length(vec2(xL * 1.4, fract(sW * 0.25) * 4.0 - 2.0)) * 18.0 - t * 9.5);
    vec2 dryGrit = (fine.rg - 0.5) * 0.045 * (1.0 - wet) * seen(0.03, px);
    vec2 slopeXZ = dryGrit + (r1 * 0.7 + r2 * 0.5 + vec2(ringPh, ringPh * 0.7) * 0.32) * ripAmp;
    n = normalize(vec3(slopeXZ.x, 1.0, slopeXZ.y));
  } else if (M(${O.walkway})) {
    // Raised chamfered concrete walkways: formwork joints, damp base wicking & worn safety stripe
    vec4 ns = texture(noiseT, vec2(xL * 0.45 + yL * 1.2, sW * 0.22));
    vec4 fine = texture(noiseT, vec2(xL * 2.4 + yL * 3.0, sW * 1.4));
    float seam = smoothstep(0.96, 0.992, abs(fract(sW / 1.5) - 0.5) * 2.0) * seen(0.03, px);
    float wick = smoothstep(0.32, 0.04, yL) * (0.65 + 0.35 * ns.b); // moisture wicking up from flooded floor
    float wet = sat(smoothstep(0.50, 0.76, ns.r) + wick * 0.75);
    col = mix(vec3(0.036, 0.040, 0.046), vec3(0.072, 0.076, 0.082), ns.g * 0.55 + fine.r * 0.45);
    float onTop = step(0.5, n.y);
    float stripe = onTop * smoothstep(0.08, 0.06, abs(abs(xL) - (float(${b}) + 0.16))) * (0.45 + 0.55 * ns.b);
    col = mix(col, vec3(0.24, 0.16, 0.03), stripe * 0.65);
    col *= mix(1.0, 0.44, wet);
    col *= 1.0 - 0.65 * seam;
    rough = mix(0.66 + 0.16 * fine.g, 0.14 + 0.08 * fine.r, wet);
    rough = mix(rough, 0.92, seam);
    // Subtle formwork vertical bump on kerb wall
    vec3 bitg = boreNormToWorld(vec3(0.0, 0.0, 1.0), vBore.z - u.travel.x, u.bend.xy);
    n = normalize(n + (vec3(0.0, fine.r - 0.5, 0.0) + bitg * (fine.b - 0.5)) * 0.12 * seen(0.03, px));
  } else if (M(${O.steel})) {
    // Brushed steel rails, handrails, fan hanger struts
    vec4 fine = texture(noiseT, vec2(xL * 3.0 + yL * 3.0, sW * 0.5));
    col = vec3(0.74, 0.76, 0.80);
    // Top of rail head is burnished smooth by wheels -> bright specular ribbons
    float railHead = step(0.85, n.y) * step(yL, 0.25);
    rough = mix(0.28 + 0.12 * fine.r, 0.11 + 0.06 * fine.g, railHead);
  } else if (M(${O.aluminium})) {
    // Anodized dark brushed aluminium luminaire arches & cable trays
    vec4 fine = texture(noiseT, vec2(th * 6.0, sW * 1.8));
    col = vec3(0.46, 0.49, 0.54);
    rough = 0.26 + 0.14 * fine.r;
  } else if (M(${O.darkMetal})) {
    // Matte gunmetal steel jet-fan shrouds, xenon casings, bollard hoods, rail clips
    vec4 fine = texture(noiseT, vec2(xL * 1.6 + yL * 1.6, sW * 1.2));
    col = vec3(0.17, 0.18, 0.20);
    rough = 0.40 + 0.16 * fine.g;
  } else {
    // MAT.concreteLight: sleeper plinths and structural flanges
    vec4 fine = texture(noiseT, vec2(xL * 1.5, sW * 1.0));
    col = mix(vec3(0.055, 0.058, 0.064), vec3(0.095, 0.098, 0.105), fine.r);
    rough = 0.68 + 0.14 * fine.g;
  }

  // Geometric specular antialiasing: widen roughness on thin sub-pixel bevels
  vec3 dn = fwidth(n);
  rough = sqrt(sqrt(min(1.0, pow(rough, 4.0) + min(0.38 * dot(dn, dn), 0.22))));

  g0 = vec4(sqrt(max(col, 0.0)), mat / 255.0);
  g1 = vec4(n, rough);
}
`,ae=u+j+`
uniform sampler2D g0T;
uniform sampler2D g1T;
uniform sampler2D depthT;
uniform sampler2D hazeT;
uniform sampler2D reflT;
uniform sampler2D lightT; // 64 x 4 RGBA16F per-bay lighting state

uniform float uMirror;

bool isMetal(float mat) { return mat > 2.5 && mat < 5.5; }

float ggx(float nh, float nl, float nv, float a) {
  float a2 = a * a;
  float d = nh * nh * (a2 - 1.0) + 1.0;
  float k = a * 0.5;
  return a2 / (PI * d * d) * 0.25 / ((nl * (1.0 - k) + k) * (nv * (1.0 - k) + k));
}

vec3 envTerm(vec3 f0, float rough, float nv) {
  vec4 r = rough * vec4(-1.0, -0.0275, -0.572, 0.022) + vec4(1.0, 0.0425, 1.04, -0.04);
  float a = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y;
  vec2 ab = vec2(-1.04, 1.04) * a + r.zw;
  return f0 * ab.x + ab.y;
}

vec4 bayRow(int idx, int row) {
  if (idx < 0 || idx >= NUM_BAYS) return vec4(0.0);
  return texelFetch(lightT, ivec2(idx, row), 0);
}

void main() {
  vec2 q = plane(vUv) - u.jit.xy * vec2(u.res.z, 1.0);
  vec3 ray = viewRay(q);
  vec3 ro = u.cam.xyz;
  if (uMirror > 0.5) { ray.y = -ray.y; ro.y = -ro.y; }

  float d = textureLod(depthT, vUv, 0.0).r;
  float z = linearZ(d);
  vec3 c = vec3(0.0);

  if (d < 0.9999) {
    vec4 g0 = textureLod(g0T, vUv, 0.0);
    vec4 g1 = textureLod(g1T, vUv, 0.0);
    float mat = floor(g0.a * 255.0 + 0.5);
    vec3 col = g0.rgb * g0.rgb;
    vec3 n = normalize(g1.xyz);
    float rough = g1.w;
    vec3 p = ro + ray * z;
    vec3 v = -normalize(ray);
    float nv = max(dot(n, v), 1e-3);

    bool met = isMetal(mat);
    vec3 f0 = met ? col : vec3(0.04);
    vec3 alb = met ? vec3(0.0) : col;
    float a = max(rough * rough, 0.0025);

    // Transform world hit back to bore-local (xL, yL, uRel)
    vec3 bore = worldToBore(p, u.bend.xy);
    float xL = bore.x, yL = bore.y, uRel = bore.z;
    float th = atan(xL, yL - BORE_CY);

    // Structural analytical ambient occlusion (kerb undercuts, rail bed, wall-walkway crease)
    float ao = 1.0;
    float kerbCorner = smoothstep(0.0, 0.55, abs(abs(xL) - float(${b})) + yL * 1.1);
    ao *= 0.42 + 0.58 * kerbCorner;
    float railBed = smoothstep(0.0, 0.28, abs(abs(xL) - float(${S})) + yL * 1.6);
    ao *= 0.62 + 0.38 * railBed;
    // Slight shadow tucked under arch luminaire housing ribs
    float bayF = fract((uRel - u.travel.z) / BAY_LEN);
    float archSeam = smoothstep(0.0, 0.09, abs(bayF - 0.15));
    ao *= 0.72 + 0.28 * archSeam;

    // Nearest 4 bays around uRel
    int bCenter = int(floor((uRel - u.travel.z) / BAY_LEN));
    vec3 bounceCol = vec3(0.0);

    for (int k = -1; k <= 2; k++) {
      int bi = bCenter + k;
      if (bi < 0 || bi >= NUM_BAYS) continue;

      vec4 r0 = bayRow(bi, 0); // arch RGB, power
      vec4 r1 = bayRow(bi, 1); // thetaCenter, thetaHalfSpan, leftWeight, rightWeight
      vec4 r2 = bayRow(bi, 2); // xenonL, xenonR, bollardL, bollardR
      vec4 r3 = bayRow(bi, 3); // conduitL, conduitR, archGlow, dropFlash

      float uBay = u.travel.z + float(bi) * BAY_LEN;
      float uArch = uBay + 0.45;

      // 1. Curved 210° architectural luminaire arch (representative closest point on lit arc!)
      if (r0.w > 0.003) {
        float tLo = max(-1.78, r1.x - r1.y);
        float tHi = min(1.78, r1.x + r1.y);
        float tNear = clamp(th, tLo, tHi);
        // For flat invert floor, shift representative point slightly higher toward the specular angle
        if (mat > 0.5 && mat < 1.5) {
          tNear = clamp(th * 0.65, tLo, tHi);
        }
        vec3 archLoc = vec3(sin(tNear) * (ARCH_R - 0.08), BORE_CY + cos(tNear) * (ARCH_R - 0.08), uArch);
        vec3 archW = boreToWorld(archLoc, u.bend.xy);
        vec3 L = archW - p;
        float d2 = dot(L, L) + 0.55;
        vec3 lDir = L * inversesqrt(d2);
        // Stereo L/R weight smoothly across arch angle
        float sideW = mix(r1.z, r1.w, smoothstep(-0.9, 0.9, tNear));
        float nl = max(dot(n, lDir), 0.0);
        // Soft wrap diffuse because the arch is a wide curved area light
        float wrap = sat((dot(n, lDir) + 0.22) / 1.22);
        vec3 h = normalize(lDir + v);
        float nh = max(dot(n, h), 0.0);
        float hv = max(dot(h, v), 0.0);
        vec3 F = f0 + (1.0 - f0) * p5(1.0 - hv);
        vec3 spec = F * ggx(nh, max(nl, 0.04), nv, max(a, 0.035));
        // Reduce diffuse slightly on pure floor reflection pass to avoid double-lighting
        float atten = r0.w * sideW / (d2 + 0.8);
        vec3 lCol = mix(r0.rgb, vec3(1.0), 0.14 * sat(r0.w * 0.08));
        c += (alb / PI * wrap + spec * nl) * lCol * atten * 8.5;
        bounceCol += r0.rgb * (r0.w * sideW / (abs(uRel - uArch) * 0.35 + 1.8));
      }

      // 2. Shoulder xenon directional strobe banks (10 & 2 o'clock)
      if (r2.x > 0.01 || r2.y > 0.01) {
        float uXen = uBay + 1.95;
        for (int side = 0; side < 2; side++) {
          float xp = side == 0 ? r2.x : r2.y;
          if (xp <= 0.01) continue;
          float sx = side == 0 ? -1.0 : 1.0;
          vec3 xLoc = vec3(sx * 2.86, 4.74, uXen);
          vec3 xW = boreToWorld(xLoc, u.bend.xy);
          vec3 L = xW - p;
          float d2 = dot(L, L) + 0.35;
          vec3 lDir = L * inversesqrt(d2);
          // Aimed diagonally down & across bore
          vec3 aim = boreNormToWorld(normalize(vec3(-sx * 0.62, -0.78, 0.18)), uXen, u.bend.xy);
          float cone = smoothstep(0.32, 0.82, dot(-lDir, aim));
          float nl = max(dot(n, lDir), 0.0);
          if (nl > 0.0 && cone > 0.0) {
            vec3 h = normalize(lDir + v);
            vec3 F = f0 + (1.0 - f0) * p5(1.0 - max(dot(h, v), 0.0));
            vec3 spec = F * ggx(max(dot(n, h), 0.0), nl, nv, max(a, 0.025));
            vec3 xCol = mix(u.colB.rgb, vec3(1.0), 0.62);
            c += (alb / PI + spec) * nl * cone * xp / d2 * 18.0 * xCol;
          }
        }
      }

      // 3. Walkway kerb marker bollards (left & right at z = 1.5m)
      if (r2.z > 0.01 || r2.w > 0.01) {
        float uBol = uBay + 1.50;
        for (int side = 0; side < 2; side++) {
          float bp = side == 0 ? r2.z : r2.w;
          if (bp <= 0.01) continue;
          float sx = side == 0 ? -1.0 : 1.0;
          vec3 bW = boreToWorld(vec3(sx * (float(${b}) - 0.05), 0.36, uBol), u.bend.xy);
          vec3 L = bW - p;
          float d2 = dot(L, L) + 0.18;
          if (d2 < 24.0) {
            vec3 lDir = L * inversesqrt(d2);
            float nl = max(dot(n, lDir), 0.0);
            vec3 h = normalize(lDir + v);
            vec3 spec = f0 * ggx(max(dot(n, h), 0.0), max(nl, 0.05), nv, max(a, 0.06));
            c += (alb / PI + spec) * nl * bp / d2 * 2.2 * u.colC.rgb;
          }
        }
      }

      // 4. Stereo wall fiber-optic conduit glow
      if (r3.x > 0.02 || r3.y > 0.02) {
        float sx = xL < 0.0 ? -1.0 : 1.0;
        float cp = xL < 0.0 ? r3.x : r3.y;
        if (cp > 0.02) {
          vec3 cW = boreToWorld(vec3(sx * 3.92, 2.95, clamp(uRel, uBay, uBay + BAY_LEN)), u.bend.xy);
          vec3 L = cW - p;
          float d2 = dot(L, L) + 0.25;
          if (d2 < 16.0) {
            vec3 lDir = L * inversesqrt(d2);
            float nl = sat((dot(n, lDir) + 0.3) / 1.3);
            vec3 cCol = xL < 0.0 ? u.colA.rgb : u.colB.rgb;
            c += (alb / PI + f0 * 0.25) * nl * cp / d2 * 1.4 * cCol;
          }
        }
      }
    }

    // Subtle local inter-reflection ambient bounce inside the concrete tube (keeps ribs readable)
    vec3 ambLight = bounceCol * 0.065 + u.mistCol.rgb * (0.045 + 0.08 * u.audio.y);
    c += (alb * 0.7 + envTerm(f0, rough, nv) * 0.55) * ambLight * ao;

    // Exact mipmapped planar floor reflection on wet concrete invert (mat == 1)
    if (uMirror < 0.5 && u.fx.w > 0.5 && mat > 0.5 && mat < 1.5) {
      vec2 reflOff = vec2(dot(n, u.camR.xyz), -dot(n, u.camU.xyz) + dot(vec3(0.0, 1.0, 0.0), u.camU.xyz))
                   * vec2(0.55 / u.res.z, 0.85) * u.cam.w;
      float lod = rough * 7.5;
      vec3 refl = textureLod(reflT, clamp(vUv + reflOff, vec2(0.002), vec2(0.998)), lod).rgb;
      c += refl * envTerm(vec3(0.045), rough, nv) * 1.35 * ao;
    }

    // Distance atmospheric extinction toward luminous mist around the bend
    float fogExt = exp(-z * u.mistCol.w * 0.45);
    c *= mix(0.25, 1.0, fogExt);
    c *= 0.45 + 0.55 * ao;
  }

  // Add jittered volumetric mist scattering (averaged smoothly by TAA)
  if (uMirror < 0.5) {
    vec2 hOff = (vec2(ign(gl_FragCoord.xy + 19.0), ign(gl_FragCoord.yx + 47.0)) - 0.5) * 1.7 / vec2(textureSize(hazeT, 0));
    c += textureLod(hazeT, clamp(vUv + hOff, vec2(0.0), vec2(1.0)), 0.0).rgb;
  }

  fragColor = vec4(min(c, vec3(90.0)), z);
}
`,oe=u+j+`
uniform sampler2D depthT;
uniform sampler2D noiseT;
uniform sampler2D lightT;

vec4 bayRow(int idx, int row) {
  if (idx < 0 || idx >= NUM_BAYS) return vec4(0.0);
  return texelFetch(lightT, ivec2(idx, row), 0);
}

void main() {
  float d = textureLod(depthT, vUv, 0.0).r;
  float zMax = min(linearZ(d), 96.0);
  vec2 q = plane(vUv);
  vec3 ray = viewRay(q);
  vec3 rd = normalize(ray);
  float rayLen = length(ray);
  vec3 ro = u.cam.xyz;

  int steps = int(u.lens.z + 0.5);
  float jitter = ign(gl_FragCoord.xy);
  float dens = u.mistCol.w;

  vec3 acc = vec3(0.0);
  float trans = 1.0;

  // Exponentially spaced steps so near shafts and distant curved mist both resolve cleanly
  float zPrev = 0.6;
  for (int i = 0; i < 8; i++) {
    if (i >= steps) break;
    float t0 = float(i) / float(steps);
    float t1 = float(i + 1) / float(steps);
    float zA = mix(0.6, zMax, t0 * t0);
    float zB = mix(0.6, zMax, t1 * t1);
    float zS = mix(zA, zB, jitter);
    float ds = (zB - zA) * rayLen;

    vec3 p = ro + ray * zS;
    vec3 bore = worldToBore(p, u.bend.xy);
    float xL = bore.x, yL = bore.y, uRel = bore.z;

    // Slowly drifting humid tunnel fog noise
    float nFog = texture(noiseT, vec2(xL * 0.07 + u.jit.w * 0.012, (uRel + u.travel.x) * 0.028)).r;
    float locDens = dens * (0.65 + 0.70 * nFog) * (1.0 + 0.55 * u.audio.x);

    int bi = int(floor((uRel - u.travel.z) / BAY_LEN));
    vec3 scatter = u.mistCol.rgb * (0.014 + 0.018 * u.audio.y);

    // Accumulate light from nearest 2 arches + xenons
    for (int k = 0; k <= 1; k++) {
      int idx = bi + k;
      if (idx < 0 || idx >= NUM_BAYS) continue;
      vec4 r0 = bayRow(idx, 0);
      vec4 r2 = bayRow(idx, 2);
      float uArch = u.travel.z + float(idx) * BAY_LEN + 0.45;
      float du = uRel - uArch;
      // Radial distance from bore ring (mist glows softly near perimeter and fills the crown)
      float rCyl = length(vec2(xL, yL - BORE_CY));
      float dArch = abs(rCyl - ARCH_R) * 0.65 + abs(du) * 0.95;
      float fall = 1.0 / (dArch * dArch + 2.2);

      // Analytical overhead jet-fan shroud silhouette shadowing!
      float fanShad = 1.0;
      if (yL > 3.6 && abs(xL) < 0.95) {
        for (int f = 0; f < ${T}; f++) {
          float fs = fanPos(f);
          if (fs > 5000.0) break;
          float df = uRel - (fs + 1.5);
          if (abs(df) < 2.2 && abs(uArch - (fs + 1.5)) < 4.5) {
            float radF = length(vec2(xL, yL - FAN_Y));
            fanShad *= smoothstep(0.45, 0.85, radF);
          }
        }
      }

      scatter += r0.rgb * r0.w * fall * 0.34 * fanShad;
      if (r2.x + r2.y > 0.02) {
        float xFall = 1.0 / (abs(uRel - (uArch + 1.5)) * 1.1 + 1.4);
        scatter += mix(u.colB.rgb, vec3(1.0), 0.55) * (r2.x + r2.y) * xFall * 0.24 * fanShad;
      }
    }

    // Subtle forward glow around the distant misty bend so the far tunnel never hits a black void
    float farGlow = smoothstep(28.0, 92.0, zS);
    scatter += mix(u.mistCol.rgb, u.colA.rgb, 0.48) * (0.04 + 0.18 * u.audio.y + 0.48 * u.audio.z) * farGlow;

    float stepExt = exp(-locDens * ds * 0.32);
    acc += scatter * (1.0 - stepExt) * trans;
    trans *= stepExt;
    zPrev = zB;
  }

  // Seamless atmospheric horizon mist at the open far end of the tube (matches wall fog density)
  if (d >= 0.999) {
    vec3 endMist = mix(u.mistCol.rgb, u.colA.rgb, 0.42) * (0.06 + 0.24 * u.audio.y + 0.55 * u.audio.z);
    acc += endMist * trans;
  }

  // Beat-reactive volumetric haze bloom (keeps deep concrete shadows contrasty even on huge drops)
  acc *= 1.0 + 0.90 * u.audio.z + 0.50 * u.audio.w;

  fragColor = vec4(min(acc, vec3(20.0)), 1.0 - trans);
}
`,se=j+`
layout(location = 0) in vec4 s0; // pA.xyz, widthA
layout(location = 1) in vec4 s1; // pB.xyz, widthB
layout(location = 2) in vec4 s2; // col.rgb, energyA
layout(location = 3) in vec4 s3; // energyB, flags (0=world, 1=flare), pad, pad

uniform float uMirror;

out vec2 vLc;
out float vLen;
out vec3 vCol;
out vec2 vE;
out float vZ;

const vec2 CS[6] = vec2[6](
  vec2(0.0, -1.0), vec2(1.0, -1.0), vec2(1.0, 1.0),
  vec2(0.0, -1.0), vec2(1.0, 1.0), vec2(0.0, 1.0)
);

void main() {
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  vLc = vec2(0.0); vLen = 1.0; vCol = vec3(0.0); vE = vec2(0.0); vZ = 0.0;

  vec3 pa = s0.xyz, pb = s1.xyz;
  if (uMirror > 0.5) {
    if (pa.y < 0.0 && pb.y < 0.0) return;
    pa.y = -pa.y;
    pb.y = -pb.y;
  }
  pa -= u.cam.xyz;
  pb -= u.cam.xyz;
  float za = dot(pa, u.camF.xyz);
  float zb = dot(pb, u.camF.xyz);
  if (za < NEAR && zb < NEAR) return;
  if (za > FAR && zb > FAR) return;
  if (za < NEAR) { pa = mix(pa, pb, (NEAR - za) / max(zb - za, 1e-4)); za = NEAR; }
  if (zb < NEAR) { pb = mix(pb, pa, (NEAR - zb) / max(za - zb, 1e-4)); zb = NEAR; }

  float foc = u.cam.w;
  vec2 a = vec2(dot(pa, u.camR.xyz), dot(pa, u.camU.xyz)) * foc / za;
  vec2 b = vec2(dot(pb, u.camR.xyz), dot(pb, u.camU.xyz)) * foc / zb;
  float sa = s0.w * foc / za;
  float sb = s1.w * foc / zb;

  float sig = 0.5 * (sa + sb);
  float px = (uMirror > 0.5 ? 2.6 : 1.15) / u.res.y;
  float thin = min(1.0, sig / px);
  sig = clamp(sig, px, 0.045);

  // Subtle out-of-focus widening on shallow-DOF shots
  float zMid = 0.5 * (za + zb);
  float coc = uMirror > 0.5 ? 0.0 : min(u.lens.y * abs(1.0 - u.lens.x / max(zMid, 0.2)), 0.032) * 0.45;
  float wide = sqrt(sig * sig + coc * coc);
  thin *= sig / wide;
  sig = wide;

  vec2 d = b - a;
  float L = length(d);
  vec2 dir = L > 1e-6 ? d / L : vec2(1.0, 0.0);
  vec2 nrm = vec2(-dir.y, dir.x);
  float r = sig * 3.0;
  vec2 c = CS[gl_VertexID];
  float along = mix(-r, L + r, c.x);
  float across = c.y * r;
  vec2 p = a + dir * along + nrm * across;

  gl_Position = vec4(p.x / u.res.z, p.y * FLIP_Y, 0.0, 1.0);
  vLc = vec2(along, across) / sig;
  vLen = L / sig;
  vCol = s2.rgb;
  float att = mix(0.32, 1.0, thin) * (thin < 1.0 ? sqrt(thin) : 1.0);
  // Distance fog softly attenuates far emissives into the misty bend
  float fog = exp(-zMid * u.mistCol.w * 0.34);
  vE = vec2(s2.w, s3.x) * att * mix(0.22, 1.0, fog);
  vZ = mix(za, zb, c.x);
}
`,ce=`
#define NEAR ${E}
#define FAR ${108 .toFixed(1)}
in vec2 vLc;
in float vLen;
in vec3 vCol;
in vec2 vE;
in float vZ;

out vec4 fragColor;

uniform sampler2D depthT;
uniform vec3 uDepth; // 1/targetW, 1/targetH, 1=test

float erfA(float x) {
  float t = 1.0 / (1.0 + 0.3275911 * abs(x));
  float y = 1.0 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * exp(-x * x);
  return sign(x) * y;
}
float capsule(vec2 p, float L) {
  return exp(-0.5 * p.y * p.y) * 0.5 * (erfA(p.x * 0.70711) - erfA((p.x - L) * 0.70711));
}

void main() {
  float I = capsule(vLc, vLen);
  float t = clamp(vLc.x / max(vLen, 1e-3), 0.0, 1.0);
  float e = I * mix(vE.x, vE.y, t);
  if (uDepth.z > 0.5 && vZ > 0.0) {
    float d = textureLod(depthT, gl_FragCoord.xy * uDepth.xy, 0.0).r;
    float z = 2.0 * NEAR * FAR / (FAR + NEAR - (d * 2.0 - 1.0) * (FAR - NEAR));
    // Soft tolerance so tubes nested inside aluminium housings never self-occlude harshly
    e *= smoothstep(-0.32, 0.05, z - vZ);
  }
  // White-hot HDR core + saturated palette halo at edges
  vec3 col = vCol * e * 1.15 + mix(vCol, vec3(1.0), 0.88) * e * e * smoothstep(0.18, 1.5, e) * 1.25;
  fragColor = vec4(min(col, vec3(32.0)), 1.0);
}
`,le=u+`
uniform sampler2D litT;
uniform sampler2D emitT;
void main() {
  fragColor = vec4(textureLod(litT, vUv, 0.0).rgb + textureLod(emitT, vUv, 0.0).rgb * 1.15, 1.0);
}
`,ue=u+j+`
uniform sampler2D litT;
uniform sampler2D histT;

vec3 pack(vec3 c) { return c / (1.0 + max(c.r, max(c.g, c.b))); }
vec3 unpack(vec3 c) { return c / max(1.0 - max(c.r, max(c.g, c.b)), 0.004); }
vec3 ycc(vec3 c) { return vec3(dot(c, vec3(0.25, 0.5, 0.25)), 0.5 * (c.r - c.b), dot(c, vec3(-0.25, 0.5, -0.25))); }
vec3 rgb(vec3 c) { float t = c.x - c.z; return vec3(t + c.y, c.x + c.z, t - c.y); }

void main() {
  vec2 at = (vUv + u.jit.xy * vec2(0.5, -0.5)) * u.rres.xy;
  ivec2 c0 = ivec2(floor(at)), hi = ivec2(u.rres.xy) - 1;
  vec3 sum = vec3(0.0), m1 = vec3(0.0), m2 = vec3(0.0);
  float ws = 0.0, best = 0.0, zn = FAR;

  const ivec2 O[5] = ivec2[5](ivec2(0), ivec2(1, 0), ivec2(-1, 0), ivec2(0, 1), ivec2(0, -1));
  for (int k = 0; k < 5; k++) {
    ivec2 i = clamp(c0 + O[k], ivec2(0), hi);
    vec2 d = vec2(c0 + O[k]) + 0.5 - at;
    vec4 t = texelFetch(litT, i, 0);
    zn = min(zn, t.a);
    vec3 c = ycc(pack(t.rgb));
    float w = exp(-2.4 * dot(d, d));
    sum += c * w; ws += w; best = max(best, w);
    m1 += c; m2 += c * c;
  }

  vec3 cur = sum / ws;
  m1 /= 5.0;
  vec3 sd = sqrt(max(m2 / 5.0 - m1 * m1, 0.0)) * 1.2 + 0.002;
  float coc = min(u.lens.y * abs(1.0 - u.lens.x / max(zn, 0.2)), 0.026);

  // Exact world + spline-travel reprojection: wall point at u_now was at u_old = u_now + deltaS
  vec3 pNow = u.cam.xyz + viewRay(plane(vUv)) * zn;
  vec3 boreNow = worldToBore(pNow, u.bend.xy);
  vec3 boreOld = vec3(boreNow.x, boreNow.y, boreNow.z + u.travel.y);
  vec3 pOld = boreToWorld(boreOld, u.bend.zw) - u.old.xyz;

  float z = dot(pOld, u.oldF.xyz);
  vec2 q = vec2(dot(pOld, u.oldR.xyz) / u.res.z, -dot(pOld, u.oldU.xyz)) * u.old.w / max(z, 0.001);
  vec2 uv = q * 0.5 + 0.5;

  if (u.jit.z < 0.5 || z < NEAR || any(greaterThan(abs(q), vec2(1.0)))) {
    fragColor = vec4(unpack(rgb(cur)), coc);
    return;
  }

  // 5-tap Catmull-Rom keeps fast-moving concrete ribs sharp
  vec2 size = vec2(textureSize(histT, 0)), s = uv * size, tc = floor(s - 0.5) + 0.5, f = s - tc;
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
  vec2 w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
  vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f));
  vec2 w3 = f * f * (-0.5 + 0.5 * f);
  vec2 w12 = w1 + w2, a0 = (tc - 1.0) / size, a3 = (tc + 2.0) / size, a12 = (tc + w2 / w12) / size;

  vec4 h = vec4(textureLod(histT, vec2(a12.x, a0.y), 0.0).rgb, 1.0) * (w12.x * w0.y)
         + vec4(textureLod(histT, vec2(a0.x, a12.y), 0.0).rgb, 1.0) * (w0.x * w12.y)
         + vec4(textureLod(histT, a12, 0.0).rgb, 1.0) * (w12.x * w12.y)
         + vec4(textureLod(histT, vec2(a3.x, a12.y), 0.0).rgb, 1.0) * (w3.x * w12.y)
         + vec4(textureLod(histT, vec2(a12.x, a3.y), 0.0).rgb, 1.0) * (w12.x * w3.y);

  vec3 old = ycc(pack(max(h.rgb / h.a, 0.0)));
  vec3 dv = old - m1, k = abs(dv) / sd;
  float far = max(k.x, max(k.y, k.z));
  if (far > 1.0) old = m1 + dv / far;

  // Responsive blend so fast beat luminance swings stay razor-punchy without ghosting
  float blend = sat(mix(0.16, 0.34, best) + 0.42 * sat(u.audio.z + u.audio.w));
  fragColor = vec4(unpack(rgb(mix(old, cur, blend))), coc);
}
`,de=u+`
uniform sampler2D srcT;
void main() { fragColor = textureLod(srcT, vUv, 0.0); }
`,et=u+j+`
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
  fragColor = vec4(c / w, smoothstep(0.0025, 0.008, own));
}
`,tt=u+`
uniform sampler2D sceneT;
uniform sampler2D emitT;
void main() {
  vec2 px = 1.0 / vec2(textureSize(emitT, 0));
  vec3 e = 0.25 * (
    textureLod(emitT, vUv + px * vec2(-1.0, -1.0), 0.0).rgb +
    textureLod(emitT, vUv + px * vec2( 1.0, -1.0), 0.0).rgb +
    textureLod(emitT, vUv + px * vec2(-1.0,  1.0), 0.0).rgb +
    textureLod(emitT, vUv + px * vec2( 1.0,  1.0), 0.0).rgb
  );
  vec3 s = textureLod(sceneT, vUv, 0.0).rgb;
  fragColor = vec4(min(e * 0.95 + max(s - 0.55, 0.0) * 0.72, vec3(24.0)), 1.0);
}
`,nt=u+`
uniform sampler2D src;
void main() {
  vec2 px = 1.0 / vec2(textureSize(src, 0));
  vec3 c = textureLod(src, vUv, 0.0).rgb * 4.0;
  c += textureLod(src, vUv + px * vec2(-1.0, -1.0), 0.0).rgb + textureLod(src, vUv + px * vec2(1.0, -1.0), 0.0).rgb;
  c += textureLod(src, vUv + px * vec2(-1.0,  1.0), 0.0).rgb + textureLod(src, vUv + px, 0.0).rgb;
  fragColor = vec4(c / 8.0, 1.0);
}
`,rt=u+`
uniform sampler2D lower;
uniform sampler2D same;
void main() {
  vec2 px = 0.5 / vec2(textureSize(lower, 0));
  vec3 c = textureLod(lower, vUv + px * vec2(-2.0, 0.0), 0.0).rgb + textureLod(lower, vUv + px * vec2(2.0, 0.0), 0.0).rgb
         + textureLod(lower, vUv + px * vec2(0.0, -2.0), 0.0).rgb + textureLod(lower, vUv + px * vec2(0.0, 2.0), 0.0).rgb;
  c += 2.0 * (textureLod(lower, vUv + px * vec2(-1.0, -1.0), 0.0).rgb + textureLod(lower, vUv + px * vec2(1.0, -1.0), 0.0).rgb
            + textureLod(lower, vUv + px * vec2(-1.0,  1.0), 0.0).rgb + textureLod(lower, vUv + px, 0.0).rgb);
  fragColor = vec4(textureLod(same, vUv, 0.0).rgb + c / 12.0 * 0.85, 1.0);
}
`,it=u+`
uniform sampler2D src;
uniform float uStep;
void main() {
  float px = uStep / float(textureSize(src, 0).x);
  vec3 c = vec3(0.0);
  float ws = 0.0;
  for (int i = -7; i <= 7; i++) {
    float w = exp(-0.10 * float(i * i));
    vec3 s = textureLod(src, vUv + vec2(float(i) * px, 0.0), 0.0).rgb;
    c += (uStep < 2.0 ? max(s - 0.9, 0.0) : s) * w;
    ws += w;
  }
  fragColor = vec4(c / ws, 1.0);
}
`,at=u+j+`
uniform sampler2D sceneT;
uniform sampler2D softT;
uniform sampler2D emitT;
uniform sampler2D bloomT;
uniform sampler2D flareT;

vec3 film(vec3 x) {
  x = max(x - 0.002, 0.0);
  return (x * (6.2 * x + 0.5)) / (x * (6.2 * x + 1.7) + 0.06);
}

void main() {
  vec2 q = vUv - 0.5;
  vec2 qa = q * vec2(min(u.res.z, 1.8), 1.0);
  float r2 = dot(qa, qa);
  vec2 ca = q * r2 * 0.0022;

  vec3 c = textureLod(sceneT, vUv, 0.0).rgb;
  if (r2 > 0.09) {
    c.r = textureLod(sceneT, vUv + ca, 0.0).r;
    c.b = textureLod(sceneT, vUv - ca, 0.0).b;
  }
  if (u.lens.y > 0.001) {
    vec4 s = textureLod(softT, vUv, 0.0);
    c = mix(c, s.rgb, s.a);
  }

  c += textureLod(emitT, vUv, 0.0).rgb * 1.15;
  c += textureLod(bloomT, vUv, 0.0).rgb * u.colB.w;
  c += textureLod(flareT, vUv, 0.0).rgb * mix(u.colA.rgb, u.colB.rgb, 0.45) * u.colC.w;

  // Exposure + natural anamorphic vignette
  c *= u.colA.w * (1.0 - 0.48 * smoothstep(0.14, 1.05, r2));
  // Subtle drop flash highlight glow without washing out dark concrete shadows
  c += mix(u.colA.rgb, vec3(1.0), 0.55) * u.fx.x * (0.28 + 0.72 * sat(dot(c, vec3(0.3, 0.6, 0.1))));

  c = film(c);

  // Subtle 35mm film grain (prevents dark concrete gradient banding)
  vec2 g = vUv * u.res.xy + fract(u.jit.w * vec2(7.13, 11.7)) * 613.0;
  float n = fract(fract(dot(g, vec2(0.7548777, 0.5698403))) * fract(dot(g, vec2(0.3819660, 0.2360680))) * 913.7) - 0.5;
  float luma = dot(c, vec3(0.3, 0.6, 0.1));
  c += n * u.fx.y * (0.45 + 1.55 * luma * (1.0 - luma));

  fragColor = vec4(c * u.fx.z, 1.0);
}
`,ot=Math.PI*2,M=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),N=(e,t,n)=>e+(t-e)*n,st=(e,t,n)=>{let r=M((n-e)/(t-e));return r*r*(3-2*r)},ct=(e=0,t=1)=>e+Math.random()*(t-e),lt=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],P=(e,t,n)=>[N(e[0],t[0],n),N(e[1],t[1],n),N(e[2],t[2],n)],ut=e=>Math.hypot(e[0],e[1],e[2]),dt=e=>{let t=ut(e)||1;return[e[0]/t,e[1]/t,e[2]/t]},en=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function tn(e,t){let n=1,r=0;for(;e>0;e=Math.floor(e/t))n/=t,r+=e%t*n;return r}function nn(e){let t=new Uint8Array(e*e*4),n=new Float32Array(e*e);for(let r=0;r<4;r++){n.fill(0);for(let t=8,r=1;t<=64;t*=2,r*=.55){let i=Float32Array.from({length:t*t},()=>Math.random()),a=t/e;for(let o=0;o<e;o++){let s=o*a,c=Math.floor(s),l=s-c,u=l*l*(3-2*l),d=c*t,f=(c+1)%t*t;for(let s=0;s<e;s++){let c=s*a,l=Math.floor(c),p=c-l,m=p*p*(3-2*p),h=(l+1)%t;n[o*e+s]+=r*N(N(i[d+l],i[d+h],m),N(i[f+l],i[f+h],m),u)}}}let i=n.slice().sort(),a=i[Math.floor(i.length*.01)],o=i[Math.floor(i.length*.99)];for(let e=0;e<n.length;e++)t[e*4+r]=255*M((n[e]-a)/(o-a))}return t}function rn(e,t){if(!t)return e;let n=t*Math.PI/180,r=Math.cos(n),i=(1-r)/3,a=Math.sqrt(1/3)*Math.sin(n);return[M(e[0]*(r+i)+e[1]*(i-a)+e[2]*(i+a)),M(e[0]*(i+a)+e[1]*(r+i)+e[2]*(i-a)),M(e[0]*(i-a)+e[1]*(i+a)+e[2]*(r+i))]}function F(e,t,n,r,i){let a=n*n*(r+i*n),o=n*(2*r+3*i*n),s=1/Math.hypot(1,o);return[a+e*s,t,n-e*o*s]}function an(){let e=new a,t=e=>e.map(e=>({p:[0,0,e],out:[1,0,0],up:[0,1,0]})),n=(e,t)=>{let n=[];for(let r=0;r<=t;r++){let i=N(-1.9,1.9,r/t);n.push([Math.sin(i)*e,v+Math.cos(i)*e])}return n},r=n(_,28),o=n(4.305,28);e.sweep(t([0,.03]),o,O.concrete),e.sweep(t([.03,.07,.75,1.43,1.47]),r,O.concrete),e.sweep(t([1.47,1.53]),o,O.concrete),e.sweep(t([1.53,1.57,2.25,2.93,2.97]),r,O.concrete),e.sweep(t([2.97,3]),o,O.concrete);let s=[];for(let e=0;e<=8;e++)s.push([N(2.4,-2.4,e/8),0]);e.sweep(t([0,.6,1.2,1.8,2.4,3]),s,O.invert);for(let n of[-1,1]){let r=[[n*2.33,0],[n*2.33,.1],[n*b,.12],[n*b,.59],[n*2.3,x],[n*4.14,x]],i=n<0?r:[...r].reverse();e.sweep(t([0,.75,1.5,2.25,3]),i,O.walkway),e.box([n*2.24,.36,1.5],[.09,.14,.36],.015,O.darkMetal)}let c=e=>[[e-.068,.002],[e+.068,.002],[e+.068,.025],[e+.018,.036],[e+.018,.108],[e+.038,.118],[e+.036,.145],[e-.036,.145],[e-.038,.118],[e-.018,.108],[e-.018,.036],[e-.068,.025],[e-.068,.002]];for(let n of[-1,1]){e.sweep(t([0,.6,1.2,1.8,2.4,3]),c(n*S),O.steel);for(let t=0;t<4;t++){let r=.375+t*.75;e.box([n*S,.022,r],[.34,.044,.22],.008,O.concreteLight),e.box([n*.66,.048,r],[.05,.03,.08],.006,O.darkMetal),e.box([n*.82,.048,r],[.05,.03,.08],.006,O.darkMetal)}}for(let n of[-1,1]){let r=n*3.96,a=2.95;e.sweep(t([0,1,2,3]),i(r,3.0700000000000003,.045,8),O.aluminium),e.sweep(t([0,1,2,3]),i(r,2.83,.045,8),O.aluminium),e.box([n*3.98,a,1.5],[.1,.1,m],.012,O.darkMetal);for(let t of[.75,2.25])e.box([n*4.05,a,t],[.24,.32,.07],.01,O.darkMetal);e.sweep(t([0,1,2,3]),i(n*3.84,1.54,.028,8),O.steel);for(let t of[.75,2.25])e.box([n*3.96,1.54,t],[.24,.05,.05],.008,O.darkMetal)}let l=[];for(let e=0;e<=28;e++){let t=N(-1.88,1.88,e/28),n=Math.sin(t),r=Math.cos(t);l.push({p:[n*y,v+r*y,.45],out:[n,r,0],up:[0,0,1]})}e.sweep(l,[[.01,-.095],[.14,-.095],[.16,-.075],[.16,.075],[.14,.095],[.01,.095],[-.01,.075],[-.01,.052],[.045,.045],[.045,-.045],[-.01,-.052],[-.01,-.075],[.01,-.095]],O.aluminium);for(let t=0;t<=6;t++){let n=N(-1.6,1.6,t/6),r=4.18;e.box([Math.sin(n)*r,v+Math.cos(n)*r,.45],[.14,.14,.24],.015,O.darkMetal)}for(let t of[-1,1]){let n=t*.8,r=Math.sin(n),i=Math.cos(n),a=r*3.95,o=v+i*3.95;e.box([a,o,1.95],[.28,.2,.26],.022,O.darkMetal),e.box([r*4.15,v+i*4.15,1.95],[.14,.14,.12],.015,O.aluminium)}let u=new a,d=e=>{let t=[];for(let n=0;n<=e;n++){let r=n/e*ot;t.push({p:[0,C,1.5],out:[Math.cos(r),Math.sin(r),0],up:[0,0,1]})}return t};u.sweep(d(24),[[.48,-1.06],[.52,-1.12],[.56,-1.08],[.55,-.92],[.54,.92],[.55,1.08],[.52,1.12],[.48,1.06],[.47,.86],[.47,-.86],[.48,-1.06]],O.darkMetal);for(let e of[-.65,0,.65]){let t=[[.54,e-.04],[.59,e-.03],[.59,e+.03],[.54,e+.04],[.54,e-.04]];u.sweep(d(24),t,O.aluminium)}u.sweep(d(14),[[.01,-.58],[.1,-.5],[.16,-.34],[.18,-.1],[.18,.34],[.13,.52],[.01,.6]],O.darkMetal);for(let e of[-1,1])for(let t of[.85,2.15])u.tube([[e*.44,5.640000000000001,t],[e*.62,6.26,t]],.036,8,O.steel);for(let e=0;e<4;e++){let t=e/4*ot+Math.PI/4;u.tube([[Math.cos(t)*.16,C+Math.sin(t)*.16,1.85],[Math.cos(t)*.47,C+Math.sin(t)*.47,1.85]],.022,6,O.aluminium)}let f=new a;for(let e=0;e<7;e++){let t=e/7*ot,n=Math.cos(t),r=Math.sin(t),i=[n*.16,C+r*.16,1.38],a=[n*.31,C+r*.31,1.36],o=[n*.455,C+r*.455,1.35],s=-r,c=n,l=[i,a,o].map((e,t)=>{let n=.55-t*.12;return{p:e,out:[s*Math.cos(n),c*Math.cos(n),Math.sin(n)],up:[-s*Math.sin(n),-c*Math.sin(n),Math.cos(n)]}});f.sweep(l,[[-.065,-.012],[.065,-.01],[.068,.01],[-.065,.012],[-.065,-.012]],O.aluminium)}return{bay:e,fan:u,rotor:f}}var I=[{name:`sodium`,primary:[1,.48,.12],secondary:[.2,.64,1],bollard:[1,.36,.06],mist:[.16,.24,.36]},{name:`arctic`,primary:[.14,.78,1],secondary:[.3,.32,1],bollard:[.95,.76,.46],mist:[.1,.22,.34]},{name:`crimson`,primary:[1,.15,.08],secondary:[.7,.86,1],bollard:[1,.44,.07],mist:[.28,.12,.1]},{name:`violet`,primary:[.6,.16,1],secondary:[.1,.92,.82],bollard:[1,.4,.24],mist:[.18,.13,.34]}],on=[`rings`,`spectrum`,`stereo`,`chase`],sn=[{name:`rail`,weight:1.5,hold:16,calm:!0,rear:!1,foc:1.25,aperture:0,focusDist:18,exposure:1.25,width:8.5,view:(e,t,n,r)=>({pos:[t*.22*Math.sin(e*1.1),.58+.06*Math.cos(e*.9),0],look:F(t*.15,2.05,28,n,r)})},{name:`walkway`,weight:1.1,hold:12,calm:!1,rear:!1,foc:1.6,aperture:.013,focusDist:11,exposure:1.24,width:7.5,view:(e,t,n,r)=>({pos:[t*(2.82+.12*Math.sin(e*1.3)),1.62+.1*Math.cos(e*.8),0],look:F(-t*.55,2.15,24,n,r)})},{name:`crown`,weight:.9,hold:8,calm:!1,rear:!1,foc:1.08,aperture:0,focusDist:16,exposure:1.3,width:8,view:(e,t,n,r)=>({pos:[t*(.62+.18*Math.sin(e*1.4)),4.48+.12*Math.cos(e*1.1),0],look:F(0,3.05,26,n,r)})},{name:`skim`,weight:1.2,hold:12,calm:!0,rear:!1,foc:2.05,aperture:.018,focusDist:9.5,exposure:1.34,width:7.5,view:(e,t,n,r)=>({pos:[t*(.34+.16*Math.sin(e*.9)),.19+.02*Math.cos(e*1.2),0],look:F(t*.08,.88,22,n,r)})},{name:`rear`,weight:.95,hold:12,calm:!1,rear:!0,foc:1.25,aperture:0,focusDist:18,exposure:1.28,width:8.5,view:(e,t,n,r)=>({pos:[t*.28*Math.sin(+e),.86+.08*Math.cos(e*.9),0],look:F(0,2.05,-28,n,r)})},{name:`tele`,weight:1.15,hold:16,calm:!0,rear:!1,foc:2.85,aperture:.01,focusDist:32,exposure:1.2,width:7,view:(e,t,n,r)=>({pos:[t*(.48*Math.sin(e*.7)),1.78+.14*Math.cos(e*.6),0],look:F(0,2.18,44,n,r)})}],cn=async({container:i})=>{let a=await o(i,`tunnel`,{geom:{vs:re,fs:ie},haze:{fs:oe,textures:[`depthT`,`noiseT`,`lightT`]},light:{fs:ae,textures:[`g0T`,`g1T`,`depthT`,`hazeT`,`reflT`,`lightT`]},emit:{vs:se,fs:ce},reflComp:{fs:le,textures:[`litT`,`emitT`]},taa:{fs:ue,textures:[`litT`,`histT`]},half:{fs:de,textures:[`srcT`]},dof:{fs:et,textures:[`srcT`]},first:{fs:tt,textures:[`sceneT`,`emitT`]},down:{fs:nt,textures:[`src`]},up:{fs:rt,textures:[`lower`,`same`]},flare:{fs:it,textures:[`src`]},final:{fs:at,screen:!0,textures:[`sceneT`,`softT`,`emitT`,`bloomT`,`flareT`]}},ne);if(!a.ok)return a.notice;let{gl:u,canvas:d,prog:_,ubo:y,passes:b}=a,x=y.data,S=(e,t,n)=>{b.use(e),u.uniform1i(e.loc(t),n)};S(_.geom,`noiseT`,8),S(_.emit,`depthT`,9);let C=u.createTexture();u.bindTexture(u.TEXTURE_2D,C),u.texImage2D(u.TEXTURE_2D,0,u.RGBA8,256,256,0,u.RGBA,u.UNSIGNED_BYTE,nn(256)),u.generateMipmap(u.TEXTURE_2D),s(u,`trilinear`),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_WRAP_S,u.REPEAT),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_WRAP_T,u.REPEAT),u.activeTexture(u.TEXTURE0+8),u.bindTexture(u.TEXTURE_2D,C),u.activeTexture(u.TEXTURE0);let E=new Float32Array(1024),O=u.createTexture();u.bindTexture(u.TEXTURE_2D,O),u.texStorage2D(u.TEXTURE_2D,1,u.RGBA16F,g,4),s(u,`nearest`);let te=an(),A=[],j=e=>{let t=u.createBuffer(),n=u.createBuffer(),r=u.createBuffer();return A.push(t,n,r),{vao:b.vertexArray(()=>{u.bindBuffer(u.ARRAY_BUFFER,t),u.bufferData(u.ARRAY_BUFFER,new Float32Array(e.pos),u.STATIC_DRAW),u.enableVertexAttribArray(0),u.vertexAttribPointer(0,4,u.FLOAT,!1,0,0),u.bindBuffer(u.ARRAY_BUFFER,n),u.bufferData(u.ARRAY_BUFFER,Int16Array.from(e.nrm,e=>Math.round(M(e,-1,1)*32767)),u.STATIC_DRAW),u.enableVertexAttribArray(1),u.vertexAttribPointer(1,4,u.SHORT,!0,0,0),u.bindBuffer(u.ELEMENT_ARRAY_BUFFER,r),u.bufferData(u.ELEMENT_ARRAY_BUFFER,new Uint32Array(e.idx),u.STATIC_DRAW)}),count:e.idx.length}},ut=j(te.bay),cn=j(te.fan),ln=j(te.rotor),un=b.vertexArray(()=>{}),L=new Float32Array(D*ee),dn=u.createBuffer();A.push(dn);let er=b.vertexArray(()=>{u.bindBuffer(u.ARRAY_BUFFER,dn),u.bufferData(u.ARRAY_BUFFER,L.byteLength,u.DYNAMIC_DRAW);for(let e=0;e<4;e++)u.enableVertexAttribArray(e),u.vertexAttribPointer(e,4,u.FLOAT,!1,64,e*16),u.vertexAttribDivisor(e,1)}),tr=new URLSearchParams(window.location.search),nr=e(sn,tr.get(`shot`),()=>sn[no].name,e=>{so=oo=0,es=-1,uo=0,e>=0&&e!==no&&ru(e)}),rr=I.findIndex(e=>e.name===tr.get(`look`)),ir=on.indexOf(tr.get(`pattern`)),ar=tr.get(`bend`)===null?null:M(Number(tr.get(`bend`)),0,1),or=tr.get(`quality`)===null?null:M(Math.round(Number(tr.get(`quality`))),0,p.length-1),R=or??0,sr=0,cr=0,lr=0,ur=0,dr=or!==null,z=2,B=2,ei=1,ti=1,ni=1,ri=[],ii=[],ai=[],oi,si,ci,V,li,ui,di,H,ea,ta,na,ra,U,ia,aa=0,oa=0,sa=!1;function ca(e,t){let n=u.createFramebuffer(),r=(r,i)=>{let a=u.createTexture();return u.bindTexture(u.TEXTURE_2D,a),u.texStorage2D(u.TEXTURE_2D,1,r,e,t),s(u,`nearest`),u.bindFramebuffer(u.FRAMEBUFFER,n),u.framebufferTexture2D(u.FRAMEBUFFER,i,u.TEXTURE_2D,a,0),a},i={fbo:n,g0:r(u.RGBA8,u.COLOR_ATTACHMENT0),g1:r(u.RGBA16F,u.COLOR_ATTACHMENT1),depth:r(u.DEPTH_COMPONENT24,u.DEPTH_ATTACHMENT),w:e,h:t};return u.drawBuffers([u.COLOR_ATTACHMENT0,u.COLOR_ATTACHMENT1]),u.bindFramebuffer(u.FRAMEBUFFER,null),ai.push(i),i}function la(){for(let e of ii)l(u,e);for(let e of ai)u.deleteFramebuffer(e.fbo),u.deleteTexture(e.g0),u.deleteTexture(e.g1),u.deleteTexture(e.depth);ii=[],ai=[]}function ua(){la();let[,e,t]=p[R];ti=Math.max(2,Math.ceil(z*e)),ni=Math.max(2,Math.ceil(B*e));let n=Math.max(2,Math.ceil(z*t)),r=Math.max(2,Math.ceil(B*t)),i=(e,t,n,r=`linear`)=>{let i=c(u,e,t,n,r);return ii.push(i),i};di=ca(ti,ni),H=ca(Math.max(2,Math.ceil(ti*.5)),Math.max(2,Math.ceil(ni*.5))),ea=i(Math.max(2,Math.ceil(z*.28)),Math.max(2,Math.ceil(B*.28)),`rgba16f`),ta=i(ti,ni,`rgba16f`,`nearest`),na=i(H.w,H.h,`rgba16f`),ra=i(H.w,H.h,`rgba16f`),ia=[i(n,r,`rgba16f`),i(n,r,`rgba16f`)],U=i(H.w,H.h,`rgba16f`),u.deleteTexture(U.tex),U.tex=u.createTexture(),u.bindTexture(u.TEXTURE_2D,U.tex);let a=1+Math.floor(Math.log2(Math.max(U.w,U.h)));u.texStorage2D(u.TEXTURE_2D,a,u.RGBA16F,U.w,U.h),s(u,`trilinear`),u.bindFramebuffer(u.FRAMEBUFFER,U.fbo),u.framebufferTexture2D(u.FRAMEBUFFER,u.COLOR_ATTACHMENT0,u.TEXTURE_2D,U.tex,0),u.bindFramebuffer(u.FRAMEBUFFER,null),sa=!1}let da=[1,1,1];function eo(e,t,n){da=[e,t,n];let r=Math.max(1,e),i=Math.max(1,t),a=Math.min(n,Math.sqrt(f/(r*i)))*p[R][0];z=Math.max(2,Math.round(r*a)),B=Math.max(2,Math.round(i*a)),ei=z/B,d.width=z,d.height=B;for(let e of ri)l(u,e);ri=[];let o=(e,t)=>{let n=c(u,Math.max(2,Math.ceil(z*e)),Math.max(2,Math.ceil(B*e)),t);return ri.push(n),n};oi=o(1,`rgba16f`),si=o(.5,`rgba16f`),ci=o(.5,`rgba16f`),V=[2,4,8,16,32].map(e=>o(1/e,`rgba16f`)),li=[2,4,8,16].map(e=>o(1/e,`rgba16f`)),ui=[o(1/8,`rgba16f`),o(1/8,`rgba16f`)],ua()}function to(e){if(dr||(sr+=e,++cr<(R?85:42)))return;let t=sr/cr*1e3;sr=cr=0,t<20.5?lr=0:lr&&t>lr*.95?(R-=ur,dr=!0,eo(...da)):R===p.length-1?dr=!0:(lr=t,ur=Math.min(t>27?2:1,p.length-1-R),R+=ur,eo(...da))}let no=Math.max(0,nr.index),W=Math.max(0,rr),ro=W,io=1,ao=Math.max(0,ir),oo=0,so=0,co=0,lo=1,uo=0,es=-1,ts=0,G=0,ns=0,rs=6,is=0,as=.6,K=.0022,q=0,os=K,ss=q,cs=0,ls=1.6,J=0,us=0,Y=0,ds=0,ec=0,tc=0,nc=0,rc=0,ic=0,X=0,ac=0,Z=0,Q=0,oc=1,sc=0,cc=0,lc=-1,uc=0,dc=0,el=0,tl=!0,nl=!1,rl=99,il=0,al=0,ol=0,sl=1,$=[],cl=new Float32Array(32),ll=new Float32Array(32),ul=new Float32Array(32).fill(.3),dl=new Float32Array(96),eu=new Float32Array(96),tu=Array.from({length:72},()=>({x:ct(-3.4,3.4),y:ct(.4,5.2),sWorld:ct(-10,75),vx:ct(-.18,.18),vy:ct(-.12,.14),size:ct(.012,.024),phase:ct(0,ot)})),nu=()=>sn[no];function ru(e){no=e,oo=0,so=0,ts=0,lo=Math.random()<.5?-1:1,sa=!1}function iu(e){let t=sn.map((e,t)=>({s:e,i:t})).filter(({s:t,i:n})=>n!==no&&(!e||t.calm)),n=Math.random()*t.reduce((e,t)=>e+t.s.weight,0);for(let e of t)if((n-=e.s.weight)<=0)return e.i;return t[0].i}function au(){nl=!1,tl=!1,rl=0,il=.24,ol=8,ls=14,rr<0&&(ro=W,W=(W+1+Math.floor(Math.random()*(I.length-1)))%I.length,io=0),ir<0&&(ao=(ao+1)%on.length)}function ou(e,i,a,o){let s=e=>Math.exp(-a/e),c=e.silent,l=c?0:e.level.rms,u=M(l*i*2.4);J+=(u-J)*(1-s(.45)),us+=(u-us)*(1-s(.06));let d=c||e.beat.confidence<.3||J<.12;Y+=(+!!d-Y)*(1-s(.75));let f=c?0:M((e.bands.sub*.65+e.bands.bass*.55)*i),p=c?0:M((e.bands.lowMid*.45+e.bands.mid*.65)*i),h=c?0:M(e.bands.highMid*i),g=c?0:M(e.bands.treble*i);ds+=(f-ds)*(1-s(.07)),ec+=(p-ec)*(1-s(.08)),tc+=(h-tc)*(1-s(.08)),nc+=(g-nc)*(1-s(.05));let _=e.stereo(),v=0,y=0,b=_.left.length;for(let e=0;e<b;e+=4)v+=_.left[e]*_.left[e],y+=_.right[e]*_.right[e];let x=Math.sqrt(v/Math.max(1,b/4)),S=Math.sqrt(y/Math.max(1,b/4)),C=.5*(x+S),w=c?0:M((C+(x-C)*2.2)*2.5*i,0,1.3),T=c?0:M((C+(S-C)*2.2)*2.5*i,0,1.3);rc+=(w-rc)*(1-s(w>rc?.025:.14)),ic+=(T-ic)*(1-s(T>ic?.025:.14));let E=1;for(;E<b*.5&&!(_.left[E-1]<0&&_.left[E]>=0);)E++;let D=Math.max(1,Math.floor((b-E-12)/96));for(let e=0;e<96;e++){let t=Math.min(b-4,E+e*D),n=(_.left[t]+_.left[t+1]+_.left[t+2]+_.left[t+3])*.25,r=(_.right[t]+_.right[t+1]+_.right[t+2]+_.right[t+3])*.25,a=c?0:M(n*i*1.45,-1,1),o=c?0:M(r*i*1.45,-1,1);dl[e]+=(a-dl[e])*.55,eu[e]+=(o-eu[e])*.55}let ee=e.spectrum({fftSize:2048,smoothing:.72}),O=1-s(.14),te=1-s(1.4),k=1-s(2.4);for(let e=0;e<32;e++){let t=Math.floor(2*240**(e/32)),r=Math.max(t+1,Math.floor(2*240**((e+1)/32))),a=c?0:n(ee,t,r)/255;ll[e]=a<ll[e]?a:ll[e]+(a-ll[e])*te,ul[e]=a>ul[e]?a:ul[e]+(a-ul[e])*k;let o=M((a-ll[e])/Math.max(.14,ul[e]-ll[e])*Math.min(1,a*2.4)*i);cl[e]=o>cl[e]?o:cl[e]+(o-cl[e])*O}lc<0?l>0&&(lc=uc=l):(lc+=(l-lc)*(1-s(.3)),uc+=(l-uc)*(1-s(6)),dc+=a);let ne=uc>.01?M((lc/uc-1.12)*3)*M((dc-3)/3):0;if(el+=(ne-el)*(1-s(ne>el?.14:.85)),rl+=a,el>.58&&tl&&!d&&J>.25&&rl>9&&(nl=!0),el<.24&&(tl=!0),il>0&&(il-=a)<=0&&(il=0,al=.16,Z=Math.max(Z,1.35),$.push({dist:86,power:2.2,age:0,reverse:!0}),$.push({dist:0,power:1.9,age:0,reverse:!1})),r(e)){let n=t(e),r=M(n*i,0,1.25);if(nl&&n>=.5?au():(X=Math.max(X,r),ac=Math.max(ac,Math.min(.65,r*.6)),is=Math.max(is,r*(n>=.5?1.25:.4)),n>=.5&&(Z=Math.max(Z,.45+.65*r)),$.push({dist:3.5,power:(.95+1.55*r)*(n>=.5?1.35:.75),age:0,reverse:!1}),$.length>10&&$.shift()),n>=.5){so++,co++,ol>0&&ol--;let t=e.beat.barBeat===0;if(ir<0&&t&&co>=24&&(ao=(ao+1)%on.length,co=0),!nr.held){let e=ol>0?8:nu().hold;so>=(t?e:e+4)&&ru(iu(!1))}}}if(e.onsets.snare.hit&&!d){let t=M(e.onsets.snare.strength*.75*i,0,1.2);t>.25&&(oc=-oc,Q=Math.max(Q,t),Z=Math.max(Z,t*.22))}if(e.onsets.hat.hit&&!c){let t=M(e.onsets.hat.strength*.7*i,0,1);cc=Math.max(cc,t),sc=(sc+1.6+t*2.2)%1e3}sc=(sc+a*o*(1.5+8*nc))%1e3,nr.held||(es<0&&d&&oo>15/Math.max(.35,o)&&(es=iu(!0)),es>=0?(uo+=a/.65)>=1&&(ru(es),es=-1):uo=Math.max(0,uo-a/.85));let A=3.2;!d&&e.beat.bpm>45&&e.beat.confidence>=.3?A=m*(M(e.beat.bpm,60,200)/60)*(ol>0?1.65:1):d||(A=6.5+7.5*J),A*=M(o,.1,3),rs+=(A-rs)*(1-s(.28)),ns=G;let j=rs+is*4.5*M(o,.2,2.5);G+=a*j,os=K,ss=q,as+=a*M(o,.15,2.5)*(.14+.18*ec+.1*J);let re=ar===null?.9:ar,ie=Math.sin(as),ae=Math.cos(as),oe=(ie*.0029+Math.sign(ie||1)*55e-5*(1-Math.abs(ie)))*re,se=ae*22e-6*re;K+=(oe-K)*(1-s(.9)),q+=(se-q)*(1-s(.9));let ce=(1.6+6.5*J+(ol>0?8:0))*M(o,.2,3);ls+=(ce-ls)*(1-s(.55)),cs=(cs+a*ls)%ot;let le=68*M(o,.35,2.4);for(let e of $)e.age+=a,e.dist+=(e.reverse?-1.45:1)*a*le;for(let e=$.length-1;e>=0;e--)($[e].age>2.2||$[e].dist>118||$[e].dist<-18)&&$.splice(e,1);X*=s(.095),ac*=s(.045),is*=s(.11),Q*=s(.105),cc*=s(.085),Z*=s(.13),al*=s(.18),io=Math.min(1,io+a/.85),oo+=a,ts+=a*M(o,.2,2.5)*(.35+.45*J);for(let e of tu){e.x+=e.vx*a,e.y+=e.vy*a,(e.x<-3.5||e.x>3.5)&&(e.vx=-e.vx),(e.y<.35||e.y>5.3)&&(e.vy=-e.vy);let t=e.sWorld-G;nu().rear?t>4?e.sWorld-=78:t<-76&&(e.sWorld+=78):t<-4?e.sWorld+=78:t>76&&(e.sWorld-=78)}}let su=0;function cu(e,t,n,r,i,a,o){if(su>=D||a<.01&&o<.01)return;let s=su++*ee;L[s]=e[0],L[s+1]=e[1],L[s+2]=e[2],L[s+3]=n,L[s+4]=t[0],L[s+5]=t[1],L[s+6]=t[2],L[s+7]=r,L[s+8]=i[0],L[s+9]=i[1],L[s+10]=i[2],L[s+11]=a,L[s+12]=o,L[s+13]=0,L[s+14]=0,L[s+15]=0}function lu(e,t,n,r,i){su=0,E.fill(0);let a=on[ao],o=M(Math.sqrt(i),.72,1.55),s=il>0?.04:1,c=nu().rear,l=(e,t,n,r,i,a)=>{let o=(t*g+e)*4;E[o]=n,E[o+1]=r,E[o+2]=i,E[o+3]=a},d=0;for(let i=0;i<h;i++){let u=e+i,f=u*m-G,p=f+.45,h=c?-p:p,g=0;for(let e of $){let t=h-e.dist,n=Math.exp(t>=0?-t*t/6.5:t/4.2),r=Math.exp(-e.age*.95);g+=e.power*n*r}let _=(u%32+32)%32,y=M(Math.floor(Math.max(0,h)/3),0,31),b=cl[y],x=.09+.24*J,S=t,C=0,w=.65+1.13*M(.35+ec*.45+tc*.55),T=.72+.45*rc,E=.72+.45*ic;if(a===`rings`)x=(_%4==0?.24:.045)*(.45+.55*J),S=_%4==0?P(t,n,.28):t;else if(a===`spectrum`)x=.045+b*1.15,S=P(t,n,M(y/26,0,1)),w=.65+1.18*M(b*.85+tc*.35);else if(a===`stereo`){let e=_%2==0;x=.09+(e?rc:ic)*.82,S=e?t:n,C=(e?-.48:.48)*(1-.5*X),w=1.05+.58*ec,T=e?1.38:.22,E=e?.22:1.38}else{let e=Math.sin(u*.55-sc*.45);x=.055+Math.max(0,e)*(.42+.65*J),C=Math.sin(u*.42+ts*1.4)*.75,w=.75+.82*M(ec+X*.55),S=P(t,n,.5+.5*Math.cos(u*.35))}let D=(_%4==0?.48:.02)*(1+.45*X),ee=P(r,t,.35),O=X*Math.exp(-Math.max(0,h)*.055)*3.1,te=1-.55*ac*st(14,34,h),k=N(x*te+O+g*3.8,D+g*1.35,Y);k*=s,S=P(S,ee,Y);let ne=g+O*.35;ne>.3&&(S=P(S,[1,1,1],M((ne-.3)*.25,0,.62))),Y>.5?(C=N(C,0,Y),w=N(w,.72,Y)):w=M(w+.35+.42*M(g),.75,1.82);let A=0,j=0;if(Q>.02&&h>-1&&h<38&&_%2==0){let e=Math.exp(-Math.max(0,h)*.065),t=Q*e*2.6*s;oc<0?A=t:j=t}let re=(.5+.5*Math.sin(u*.85-sc*1.1))**5,ie=N(.14+.22*J,.58,Y),ae=ie+re*(.65+2.1*cc)*(.6+.6*rc)*(1-Y*.6),oe=ie+(.5+.5*Math.sin(u*.85-sc*1.1+1.4))**5*(.65+2.1*cc)*(.6+.6*ic)*(1-Y*.6),se=(.14+1.15*rc)*(1-Y*.72)*s,ce=(.14+1.15*ic)*(1-Y*.72)*s;if(l(i,0,S[0],S[1],S[2],k),l(i,1,C,w,T,E),l(i,2,A,j,ae,oe),l(i,3,se,ce,g,al),h>0&&h<45&&(d+=k/(1+h*.08)),h>-3.5&&h<98){if(k>.025){let e=h<28?16:10,t=Math.max(-1.76,C-w),n=Math.min(1.76,C+w),r=3.9899999999999998,i=(.046+.018*M(g))*o,a=null,s=0;for(let o=0;o<=e;o++){let c=N(t,n,o/e),l=F(Math.sin(c)*r,v+Math.cos(c)*r,p,K,q),u=N(T,E,M((c+1)*.5)),d=Math.sin(o/e*Math.PI),f=k*u*(.38+.62*d**.35)*1.45;a&&cu(a,l,i,i,S,s,f),a=l,s=f}}if(A>.06||j>.06){let e=f+1.95,t=P(n,[1,1,1],.72);for(let n=0;n<2;n++){let r=n===0?A:j;if(r<=.06)continue;let i=(n===0?-1:1)*.8,a=3.83;cu(F(Math.sin(i)*a,v+Math.cos(i)*a,e-.09,K,q),F(Math.sin(i)*a,v+Math.cos(i)*a,e+.09,K,q),.085*o,.085*o,t,r*3.8,r*3.8)}}if(h<68){let e=f+1.5;for(let t=0;t<2;t++){let n=t===0?ae:oe;if(n<=.03)continue;let i=t===0?-1:1;cu(F(i*2.195,.36,e-.14,K,q),F(i*2.195,.36,e+.14,K,q),.024*o,.024*o,r,n*2.2,n*2.2)}}}}let f=(1-Y*.78)*s;if(f>.03){let e=c?-1:1;for(let r=0;r<2;r++){let i=r===0?-1:1,a=r===0?dl:eu,s=r===0?rc:ic,c=r===0?t:n,l=null;for(let t=0;t<96;t++){let n=t/95,r=e*(.4+56*n**1.38),u=Math.sin(Math.min(1,n*7)*Math.PI*.5),d=a[t]*(.065+.145*s)*u,p=F(i*(3.91-Math.abs(d)*.28),2.95+d,r,K,q),m=(.28+1.45*s+.85*Math.abs(a[t]))*f*(1-.72*n);l&&cu(l,p,.017*o,.017*o,c,m,m),l=p}}}let p=(.28+.9*cc+.65*X)*s;for(let e of tu){let n=e.sWorld-G,r=c?-n:n;if(r<1.2||r>48)continue;let i=F(e.x,e.y,n,K,q),a=F(e.x,e.y,n+(c?-.07:.07),K,q),o=p*(.4+.6*Math.sin(e.phase+sc*.7))*(1-r/50)*1.1;o>.06&&cu(i,a,e.size,e.size,P(t,[1,1,1],.55),o,o)}let _=1/(1+.012*Math.min(24,d));sl+=(_-sl)*.015,u.bindTexture(u.TEXTURE_2D,O),u.texSubImage2D(u.TEXTURE_2D,0,0,0,g,4,u.RGBA,u.FLOAT,E),u.bindBuffer(u.ARRAY_BUFFER,dn),u.bufferSubData(u.ARRAY_BUFFER,0,L,0,su*ee)}let uu=new Float32Array(T),du=0;function ed(e,t,n,r){let i=nu(),a=i.view(ts,lo,K,q),o=Z*.032*Math.sin(e*53),s=Z*.026*Math.cos(e*47),c=.022*Math.sin(e*.47),l=.015*Math.cos(e*.63),u=[M(a.pos[0]+c+o,-3.35,3.35),M(a.pos[1]+l+s,.14,5.15),a.pos[2]],d=dt(lt(a.look,u)),f=dt(en(d,[0,1,0])),g=en(f,d),_=ei*12/i.width,v=M(Math.min(i.foc,Math.max(_,i.foc*.42))*(.68+.32*M(t,.5,3)),.55,4.2)*(1+.016*X),y=io*io*(3-2*io),b=rn(P(I[ro].primary,I[W].primary,y),n),S=rn(P(I[ro].secondary,I[W].secondary,y),n),C=rn(P(I[ro].bollard,I[W].bollard,y),n),E=rn(P(I[ro].mist,I[W].mist,y),n);du=0,uu.fill(9999);for(let e=0;e<h&&du<T;e++){let t=r+e;(t%w+w)%w===2&&(uu[du++]=t*m-G)}lu(r,b,S,C,t);for(let e=0;e<4;e++)x.copyWithin(k.old+e*4,k.cam+e*4,k.cam+e*4+4);let D=(e,t,n=0)=>x.set(t,k[e]+n*4);oa=(oa+1)%4096;let ee=oa%12+1,[,,,O,te]=p[R];D(`res`,[z,B,ei,oa]),D(`rres`,[ti,ni,1/ti,1/ni]),D(`jit`,[(tn(ee,2)-.5)*2/ti,(tn(ee,3)-.5)*2/ni,+!!sa,e%1e3]),D(`cam`,[...u,v]),D(`camR`,[...f,0]),D(`camU`,[...g,0]),D(`camF`,[...d,0]),D(`bend`,[K,q,os,ss]),D(`travel`,[G,G-ns,r*m-G,cs]),D(`colA`,[...b,i.exposure*sl*(1+.45*X+.16*Q)]),D(`colB`,[...S,.14+.14*X+.1*Q]),D(`colC`,[...C,.2+.48*X+.65*Q+.75*al]),D(`mistCol`,[...E,N(.052+.024*ds,.036,Y)]),D(`audio`,[ds,J,X,Q]),D(`fx`,[al,.038,1-M(uo),te]),D(`lens`,[i.focusDist,i.aperture,O,Y]),D(`fans`,uu.subarray(0,4),0),D(`fans`,uu.subarray(4,8),1)}function td(e,t){b.use(_.geom),u.uniform1f(_.geom.loc(`uMirror`),+!!t),u.bindFramebuffer(u.FRAMEBUFFER,e.fbo),u.viewport(0,0,e.w,e.h),u.clearColor(0,0,0,0),u.enable(u.DEPTH_TEST),u.clear(u.COLOR_BUFFER_BIT|u.DEPTH_BUFFER_BIT),u.enable(u.CULL_FACE),u.frontFace(t?u.CCW:u.CW),u.uniform1i(_.geom.loc(`uMode`),0),u.bindVertexArray(ut.vao),u.drawElementsInstanced(u.TRIANGLES,ut.count,u.UNSIGNED_INT,0,h),du>0&&(u.uniform1i(_.geom.loc(`uMode`),1),u.bindVertexArray(cn.vao),u.drawElementsInstanced(u.TRIANGLES,cn.count,u.UNSIGNED_INT,0,du),u.uniform1i(_.geom.loc(`uMode`),2),u.bindVertexArray(ln.vao),u.drawElementsInstanced(u.TRIANGLES,ln.count,u.UNSIGNED_INT,0,du)),u.bindVertexArray(un),u.disable(u.CULL_FACE),u.disable(u.DEPTH_TEST)}function nd(e,t,n){b.use(_.emit),u.uniform1f(_.emit.loc(`uMirror`),+!!n),u.uniform3f(_.emit.loc(`uDepth`),1/e.w,1/e.h,1),u.activeTexture(u.TEXTURE0+9),u.bindTexture(u.TEXTURE_2D,t),b.drawInstanced(e,_.emit,er,6,su,{clear:!0,additive:!0})}return a.instance({camera:nr,resize:eo,frame({audio:e,settings:t,dt:n,time:r}){let i=Math.min(n,.05);if(r>1.2&&to(i),!ri.length)return;ou(e,t.sensitivity,i,t.speed);let a=Math.floor(G/m),o=nu().rear?a-h+3:a-2;ed(r,t.scale,t.hueShift,o),y.upload(),p[R][4]>0&&(td(H,!0),b.use(_.light),u.uniform1f(_.light.loc(`uMirror`),1),b.draw(na,_.light,[H.g0,H.g1,H.depth,ea.tex,C,O]),nd(ra,H.depth,!0),b.draw(U,_.reflComp,[na.tex,ra.tex]),u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,U.tex),u.generateMipmap(u.TEXTURE_2D)),td(di,!1),b.draw(ea,_.haze,[di.depth,C,O]),b.use(_.light),u.uniform1f(_.light.loc(`uMirror`),0),b.draw(ta,_.light,[di.g0,di.g1,di.depth,ea.tex,U.tex,O]),aa=1-aa;let s=ia[aa];b.draw(s,_.taa,[ta.tex,ia[1-aa].tex]),sa=!0,nu().aperture>0&&(b.draw(si,_.half,[s.tex]),b.draw(ci,_.dof,[si.tex])),nd(oi,di.depth,!1),b.draw(V[0],_.first,[s.tex,oi.tex]);for(let e=1;e<V.length;e++)b.draw(V[e],_.down,[V[e-1].tex]);for(let e=li.length-1;e>=0;e--)b.draw(li[e],_.up,[(li[e+1]??V[e+1]).tex,V[e].tex]);b.use(_.flare),u.uniform1f(_.flare.loc(`uStep`),1),b.draw(ui[0],_.flare,[V[2].tex]),u.uniform1f(_.flare.loc(`uStep`),4.5),b.draw(ui[1],_.flare,[ui[0].tex]),b.draw(null,_.final,[s.tex,ci.tex,oi.tex,li[0].tex,ui[1].tex])},dispose(){for(let e of ri)l(u,e);la();for(let e of A)u.deleteBuffer(e);u.deleteTexture(C),u.deleteTexture(O)}})};d(`look`,`Look`,I.map(e=>e.name)),d(`pattern`,`Lights`,on),d(`bend`,`Bends`,[[`0`,`Straight`],[`0.5`,`Gentle`],[`0.9`,`Normal`]],{standard:`0.9`});export{cn as default};