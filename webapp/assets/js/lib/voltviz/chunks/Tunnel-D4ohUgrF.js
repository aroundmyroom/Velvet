import{i as e,n as t,r as n}from"./audio-CgCPTcQb.js";import{n as r,t as i}from"./mesh-C9wcCjMX.js";import{a,i as o,n as s,r as c,t as l}from"./webgl2-Ddm7xMPO.js";var u=2073600,d=[[1,.72,1,8,1],[1,.58,.88,6,1],[.92,.5,.8,6,1],[.82,.46,.75,5,1],[.75,.44,.72,4,0]],f=3,p=36,m=64,h=4.25,g=1.95,_=4.02,v=2.25,y=.64,b=.74,x=5.28,S=5,C=8,w=.14,T=108,E=2200,D=16,O={concrete:0,invert:1,walkway:2,steel:3,aluminium:4,darkMetal:5,concreteLight:6},ee={res:1,rres:1,jit:1,cam:1,camR:1,camU:1,camF:1,old:1,oldR:1,oldU:1,oldF:1,bend:1,travel:1,colA:1,colB:1,colC:1,mistCol:1,audio:1,fx:1,lens:1,fans:2},te={},k=0,A=`layout(std140) uniform U {
`;for(let[e,t]of Object.entries(ee))te[e]=k,k+=t*4,A+=`  vec4 ${e}${t>1?`[${t}]`:``};\n`;A+=`} u;
`;var j=A+`
#define NEAR ${w}
#define FAR ${T.toFixed(1)}
#define BAY_LEN ${f.toFixed(2)}
#define NUM_BAYS ${p}
#define LIGHT_W ${m}.0
#define BORE_R ${h.toFixed(2)}
#define BORE_CY ${g.toFixed(2)}
#define ARCH_R ${_.toFixed(2)}
#define FAN_Y ${x.toFixed(2)}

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
`,ne=j+`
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
`,re=j+`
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
    float stripe = onTop * smoothstep(0.08, 0.06, abs(abs(xL) - (float(${v}) + 0.16))) * (0.45 + 0.55 * ns.b);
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
`,ie=l+j+`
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
    float kerbCorner = smoothstep(0.0, 0.55, abs(abs(xL) - float(${v})) + yL * 1.1);
    ao *= 0.42 + 0.58 * kerbCorner;
    float railBed = smoothstep(0.0, 0.28, abs(abs(xL) - float(${b})) + yL * 1.6);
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
          vec3 bW = boreToWorld(vec3(sx * (float(${v}) - 0.05), 0.36, uBol), u.bend.xy);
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
`,ae=l+j+`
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
        for (int f = 0; f < ${C}; f++) {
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
`,oe=j+`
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
`,se=`
#define NEAR ${w}
#define FAR ${T.toFixed(1)}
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
`,ce=l+`
uniform sampler2D litT;
uniform sampler2D emitT;
void main() {
  fragColor = vec4(textureLod(litT, vUv, 0.0).rgb + textureLod(emitT, vUv, 0.0).rgb * 1.15, 1.0);
}
`,le=l+j+`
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
`,ue=l+`
uniform sampler2D srcT;
void main() { fragColor = textureLod(srcT, vUv, 0.0); }
`,de=l+j+`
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
`,fe=l+`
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
`,pe=l+`
uniform sampler2D src;
void main() {
  vec2 px = 1.0 / vec2(textureSize(src, 0));
  vec3 c = textureLod(src, vUv, 0.0).rgb * 4.0;
  c += textureLod(src, vUv + px * vec2(-1.0, -1.0), 0.0).rgb + textureLod(src, vUv + px * vec2(1.0, -1.0), 0.0).rgb;
  c += textureLod(src, vUv + px * vec2(-1.0,  1.0), 0.0).rgb + textureLod(src, vUv + px, 0.0).rgb;
  fragColor = vec4(c / 8.0, 1.0);
}
`,me=l+`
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
`,he=l+`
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
`,ge=l+j+`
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
`,_e=Math.PI*2,M=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),N=(e,t,n)=>e+(t-e)*n,ve=(e,t,n)=>{let r=M((n-e)/(t-e));return r*r*(3-2*r)},ye=(e=0,t=1)=>e+Math.random()*(t-e),be=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],P=(e,t,n)=>[N(e[0],t[0],n),N(e[1],t[1],n),N(e[2],t[2],n)],xe=e=>Math.hypot(e[0],e[1],e[2]),Se=e=>{let t=xe(e)||1;return[e[0]/t,e[1]/t,e[2]/t]},Ce=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function we(e,t){let n=1,r=0;for(;e>0;e=Math.floor(e/t))n/=t,r+=e%t*n;return r}function Te(e){let t=new Uint8Array(e*e*4),n=new Float32Array(e*e);for(let r=0;r<4;r++){n.fill(0);for(let t=8,r=1;t<=64;t*=2,r*=.55){let i=Float32Array.from({length:t*t},()=>Math.random()),a=t/e;for(let o=0;o<e;o++){let s=o*a,c=Math.floor(s),l=s-c,u=l*l*(3-2*l),d=c*t,f=(c+1)%t*t;for(let s=0;s<e;s++){let c=s*a,l=Math.floor(c),p=c-l,m=p*p*(3-2*p),h=(l+1)%t;n[o*e+s]+=r*N(N(i[d+l],i[d+h],m),N(i[f+l],i[f+h],m),u)}}}let i=n.slice().sort(),a=i[Math.floor(i.length*.01)],o=i[Math.floor(i.length*.99)];for(let e=0;e<n.length;e++)t[e*4+r]=255*M((n[e]-a)/(o-a))}return t}function Ee(e,t){if(!t)return e;let n=t*Math.PI/180,r=Math.cos(n),i=(1-r)/3,a=Math.sqrt(1/3)*Math.sin(n);return[M(e[0]*(r+i)+e[1]*(i-a)+e[2]*(i+a)),M(e[0]*(i+a)+e[1]*(r+i)+e[2]*(i-a)),M(e[0]*(i-a)+e[1]*(i+a)+e[2]*(r+i))]}function F(e,t,n,r,i){let a=n*n*(r+i*n),o=n*(2*r+3*i*n),s=1/Math.hypot(1,o);return[a+e*s,t,n-e*o*s]}function De(){let e=new i,t=e=>e.map(e=>({p:[0,0,e],out:[1,0,0],up:[0,1,0]})),n=(e,t)=>{let n=[];for(let r=0;r<=t;r++){let i=N(-1.9,1.9,r/t);n.push([Math.sin(i)*e,g+Math.cos(i)*e])}return n},a=n(h,28),o=n(4.305,28);e.sweep(t([0,.03]),o,O.concrete),e.sweep(t([.03,.07,.75,1.43,1.47]),a,O.concrete),e.sweep(t([1.47,1.53]),o,O.concrete),e.sweep(t([1.53,1.57,2.25,2.93,2.97]),a,O.concrete),e.sweep(t([2.97,3]),o,O.concrete);let s=[];for(let e=0;e<=8;e++)s.push([N(2.4,-2.4,e/8),0]);e.sweep(t([0,.6,1.2,1.8,2.4,3]),s,O.invert);for(let n of[-1,1]){let r=[[n*2.33,0],[n*2.33,.1],[n*v,.12],[n*v,.59],[n*2.3,y],[n*4.14,y]],i=n<0?r:[...r].reverse();e.sweep(t([0,.75,1.5,2.25,3]),i,O.walkway),e.box([n*2.24,.36,1.5],[.09,.14,.36],.015,O.darkMetal)}let c=e=>[[e-.068,.002],[e+.068,.002],[e+.068,.025],[e+.018,.036],[e+.018,.108],[e+.038,.118],[e+.036,.145],[e-.036,.145],[e-.038,.118],[e-.018,.108],[e-.018,.036],[e-.068,.025],[e-.068,.002]];for(let n of[-1,1]){e.sweep(t([0,.6,1.2,1.8,2.4,3]),c(n*b),O.steel);for(let t=0;t<4;t++){let r=.375+t*.75;e.box([n*b,.022,r],[.34,.044,.22],.008,O.concreteLight),e.box([n*.66,.048,r],[.05,.03,.08],.006,O.darkMetal),e.box([n*.82,.048,r],[.05,.03,.08],.006,O.darkMetal)}}for(let n of[-1,1]){let i=n*3.96,a=2.95;e.sweep(t([0,1,2,3]),r(i,3.0700000000000003,.045,8),O.aluminium),e.sweep(t([0,1,2,3]),r(i,2.83,.045,8),O.aluminium),e.box([n*3.98,a,1.5],[.1,.1,f],.012,O.darkMetal);for(let t of[.75,2.25])e.box([n*4.05,a,t],[.24,.32,.07],.01,O.darkMetal);e.sweep(t([0,1,2,3]),r(n*3.84,1.54,.028,8),O.steel);for(let t of[.75,2.25])e.box([n*3.96,1.54,t],[.24,.05,.05],.008,O.darkMetal)}let l=[];for(let e=0;e<=28;e++){let t=N(-1.88,1.88,e/28),n=Math.sin(t),r=Math.cos(t);l.push({p:[n*_,g+r*_,.45],out:[n,r,0],up:[0,0,1]})}e.sweep(l,[[.01,-.095],[.14,-.095],[.16,-.075],[.16,.075],[.14,.095],[.01,.095],[-.01,.075],[-.01,.052],[.045,.045],[.045,-.045],[-.01,-.052],[-.01,-.075],[.01,-.095]],O.aluminium);for(let t=0;t<=6;t++){let n=N(-1.6,1.6,t/6),r=4.18;e.box([Math.sin(n)*r,g+Math.cos(n)*r,.45],[.14,.14,.24],.015,O.darkMetal)}for(let t of[-1,1]){let n=t*.8,r=Math.sin(n),i=Math.cos(n),a=r*3.95,o=g+i*3.95;e.box([a,o,1.95],[.28,.2,.26],.022,O.darkMetal),e.box([r*4.15,g+i*4.15,1.95],[.14,.14,.12],.015,O.aluminium)}let u=new i,d=e=>{let t=[];for(let n=0;n<=e;n++){let r=n/e*_e;t.push({p:[0,x,1.5],out:[Math.cos(r),Math.sin(r),0],up:[0,0,1]})}return t};u.sweep(d(24),[[.48,-1.06],[.52,-1.12],[.56,-1.08],[.55,-.92],[.54,.92],[.55,1.08],[.52,1.12],[.48,1.06],[.47,.86],[.47,-.86],[.48,-1.06]],O.darkMetal);for(let e of[-.65,0,.65]){let t=[[.54,e-.04],[.59,e-.03],[.59,e+.03],[.54,e+.04],[.54,e-.04]];u.sweep(d(24),t,O.aluminium)}u.sweep(d(14),[[.01,-.58],[.1,-.5],[.16,-.34],[.18,-.1],[.18,.34],[.13,.52],[.01,.6]],O.darkMetal);for(let e of[-1,1])for(let t of[.85,2.15])u.tube([[e*.44,5.640000000000001,t],[e*.62,6.26,t]],.036,8,O.steel);for(let e=0;e<4;e++){let t=e/4*_e+Math.PI/4;u.tube([[Math.cos(t)*.16,x+Math.sin(t)*.16,1.85],[Math.cos(t)*.47,x+Math.sin(t)*.47,1.85]],.022,6,O.aluminium)}let p=new i;for(let e=0;e<7;e++){let t=e/7*_e,n=Math.cos(t),r=Math.sin(t),i=[n*.16,x+r*.16,1.38],a=[n*.31,x+r*.31,1.36],o=[n*.455,x+r*.455,1.35],s=-r,c=n,l=[i,a,o].map((e,t)=>{let n=.55-t*.12;return{p:e,out:[s*Math.cos(n),c*Math.cos(n),Math.sin(n)],up:[-s*Math.sin(n),-c*Math.sin(n),Math.cos(n)]}});p.sweep(l,[[-.065,-.012],[.065,-.01],[.068,.01],[-.065,.012],[-.065,-.012]],O.aluminium)}return{bay:e,fan:u,rotor:p}}var I=[{name:`sodium`,primary:[1,.48,.12],secondary:[.2,.64,1],bollard:[1,.36,.06],mist:[.16,.24,.36]},{name:`arctic`,primary:[.14,.78,1],secondary:[.3,.32,1],bollard:[.95,.76,.46],mist:[.1,.22,.34]},{name:`crimson`,primary:[1,.15,.08],secondary:[.7,.86,1],bollard:[1,.44,.07],mist:[.28,.12,.1]},{name:`violet`,primary:[.6,.16,1],secondary:[.1,.92,.82],bollard:[1,.4,.24],mist:[.18,.13,.34]}],Oe=[`rings`,`spectrum`,`stereo`,`chase`],ke=[{name:`rail`,weight:1.5,hold:16,calm:!0,rear:!1,foc:1.25,aperture:0,focusDist:18,exposure:1.25,width:8.5,view:(e,t,n,r)=>({pos:[t*.22*Math.sin(e*1.1),.58+.06*Math.cos(e*.9),0],look:F(t*.15,2.05,28,n,r)})},{name:`walkway`,weight:1.1,hold:12,calm:!1,rear:!1,foc:1.6,aperture:.013,focusDist:11,exposure:1.24,width:7.5,view:(e,t,n,r)=>({pos:[t*(2.82+.12*Math.sin(e*1.3)),1.62+.1*Math.cos(e*.8),0],look:F(-t*.55,2.15,24,n,r)})},{name:`crown`,weight:.9,hold:8,calm:!1,rear:!1,foc:1.08,aperture:0,focusDist:16,exposure:1.3,width:8,view:(e,t,n,r)=>({pos:[t*(.62+.18*Math.sin(e*1.4)),4.48+.12*Math.cos(e*1.1),0],look:F(0,3.05,26,n,r)})},{name:`skim`,weight:1.2,hold:12,calm:!0,rear:!1,foc:2.05,aperture:.018,focusDist:9.5,exposure:1.34,width:7.5,view:(e,t,n,r)=>({pos:[t*(.34+.16*Math.sin(e*.9)),.19+.02*Math.cos(e*1.2),0],look:F(t*.08,.88,22,n,r)})},{name:`rear`,weight:.95,hold:12,calm:!1,rear:!0,foc:1.25,aperture:0,focusDist:18,exposure:1.28,width:8.5,view:(e,t,n,r)=>({pos:[t*.28*Math.sin(+e),.86+.08*Math.cos(e*.9),0],look:F(0,2.05,-28,n,r)})},{name:`tele`,weight:1.15,hold:16,calm:!0,rear:!1,foc:2.85,aperture:.01,focusDist:32,exposure:1.2,width:7,view:(e,t,n,r)=>({pos:[t*(.48*Math.sin(e*.7)),1.78+.14*Math.cos(e*.6),0],look:F(0,2.18,44,n,r)})}],Ae=async({container:r})=>{let i=await a(r,`tunnel`,{geom:{vs:ne,fs:re},haze:{fs:ae,textures:[`depthT`,`noiseT`,`lightT`]},light:{fs:ie,textures:[`g0T`,`g1T`,`depthT`,`hazeT`,`reflT`,`lightT`]},emit:{vs:oe,fs:se},reflComp:{fs:ce,textures:[`litT`,`emitT`]},taa:{fs:le,textures:[`litT`,`histT`]},half:{fs:ue,textures:[`srcT`]},dof:{fs:de,textures:[`srcT`]},first:{fs:fe,textures:[`sceneT`,`emitT`]},down:{fs:pe,textures:[`src`]},up:{fs:me,textures:[`lower`,`same`]},flare:{fs:he,textures:[`src`]},final:{fs:ge,screen:!0,textures:[`sceneT`,`softT`,`emitT`,`bloomT`,`flareT`]}},k);if(!i.ok)return i.notice;let{gl:l,canvas:h,prog:_,ubo:v,passes:y}=i,b=v.data,x=(e,t,n)=>{y.use(e),l.uniform1i(e.loc(t),n)};x(_.geom,`noiseT`,8),x(_.emit,`depthT`,9);let w=l.createTexture();l.bindTexture(l.TEXTURE_2D,w),l.texImage2D(l.TEXTURE_2D,0,l.RGBA8,256,256,0,l.RGBA,l.UNSIGNED_BYTE,Te(256)),l.generateMipmap(l.TEXTURE_2D),o(l,`trilinear`),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_S,l.REPEAT),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_WRAP_T,l.REPEAT),l.activeTexture(l.TEXTURE0+8),l.bindTexture(l.TEXTURE_2D,w),l.activeTexture(l.TEXTURE0);let T=new Float32Array(1024),O=l.createTexture();l.bindTexture(l.TEXTURE_2D,O),l.texStorage2D(l.TEXTURE_2D,1,l.RGBA16F,m,4),o(l,`nearest`);let ee=De(),A=[],j=e=>{let t=l.createBuffer(),n=l.createBuffer(),r=l.createBuffer();return A.push(t,n,r),{vao:y.vertexArray(()=>{l.bindBuffer(l.ARRAY_BUFFER,t),l.bufferData(l.ARRAY_BUFFER,new Float32Array(e.pos),l.STATIC_DRAW),l.enableVertexAttribArray(0),l.vertexAttribPointer(0,4,l.FLOAT,!1,0,0),l.bindBuffer(l.ARRAY_BUFFER,n),l.bufferData(l.ARRAY_BUFFER,Int16Array.from(e.nrm,e=>Math.round(M(e,-1,1)*32767)),l.STATIC_DRAW),l.enableVertexAttribArray(1),l.vertexAttribPointer(1,4,l.SHORT,!0,0,0),l.bindBuffer(l.ELEMENT_ARRAY_BUFFER,r),l.bufferData(l.ELEMENT_ARRAY_BUFFER,new Uint32Array(e.idx),l.STATIC_DRAW)}),count:e.idx.length}},xe=j(ee.bay),Ae=j(ee.fan),je=j(ee.rotor),Me=y.vertexArray(()=>{}),L=new Float32Array(E*D),Ne=l.createBuffer();A.push(Ne);let Pe=y.vertexArray(()=>{l.bindBuffer(l.ARRAY_BUFFER,Ne),l.bufferData(l.ARRAY_BUFFER,L.byteLength,l.DYNAMIC_DRAW);for(let e=0;e<4;e++)l.enableVertexAttribArray(e),l.vertexAttribPointer(e,4,l.FLOAT,!1,64,e*16),l.vertexAttribDivisor(e,1)}),Fe=new URLSearchParams(window.location.search),Ie=ke.findIndex(e=>e.name===Fe.get(`shot`)),Le=I.findIndex(e=>e.name===Fe.get(`look`)),Re=Oe.indexOf(Fe.get(`pattern`)),ze=Fe.get(`bend`)===null?null:M(Number(Fe.get(`bend`)),0,1),Be=Fe.get(`quality`)===null?null:M(Math.round(Number(Fe.get(`quality`))),0,d.length-1),R=Be??0,Ve=0,He=0,Ue=0,We=0,Ge=Be!==null,z=2,B=2,Ke=1,qe=1,Je=1,Ye=[],Xe=[],Ze=[],Qe,$e,et,tt,nt,rt,it,V,at,ot,st,ct,H,lt,ut=0,dt=0,ft=!1;function pt(e,t){let n=l.createFramebuffer(),r=(r,i)=>{let a=l.createTexture();return l.bindTexture(l.TEXTURE_2D,a),l.texStorage2D(l.TEXTURE_2D,1,r,e,t),o(l,`nearest`),l.bindFramebuffer(l.FRAMEBUFFER,n),l.framebufferTexture2D(l.FRAMEBUFFER,i,l.TEXTURE_2D,a,0),a},i={fbo:n,g0:r(l.RGBA8,l.COLOR_ATTACHMENT0),g1:r(l.RGBA16F,l.COLOR_ATTACHMENT1),depth:r(l.DEPTH_COMPONENT24,l.DEPTH_ATTACHMENT),w:e,h:t};return l.drawBuffers([l.COLOR_ATTACHMENT0,l.COLOR_ATTACHMENT1]),l.bindFramebuffer(l.FRAMEBUFFER,null),Ze.push(i),i}function mt(){for(let e of Xe)c(l,e);for(let e of Ze)l.deleteFramebuffer(e.fbo),l.deleteTexture(e.g0),l.deleteTexture(e.g1),l.deleteTexture(e.depth);Xe=[],Ze=[]}function ht(){mt();let[,e,t]=d[R];qe=Math.max(2,Math.ceil(z*e)),Je=Math.max(2,Math.ceil(B*e));let n=Math.max(2,Math.ceil(z*t)),r=Math.max(2,Math.ceil(B*t)),i=(e,t,n,r=`linear`)=>{let i=s(l,e,t,n,r);return Xe.push(i),i};it=pt(qe,Je),V=pt(Math.max(2,Math.ceil(qe*.5)),Math.max(2,Math.ceil(Je*.5))),at=i(Math.max(2,Math.ceil(z*.28)),Math.max(2,Math.ceil(B*.28)),`rgba16f`),ot=i(qe,Je,`rgba16f`,`nearest`),st=i(V.w,V.h,`rgba16f`),ct=i(V.w,V.h,`rgba16f`),lt=[i(n,r,`rgba16f`),i(n,r,`rgba16f`)],H=i(V.w,V.h,`rgba16f`),l.deleteTexture(H.tex),H.tex=l.createTexture(),l.bindTexture(l.TEXTURE_2D,H.tex);let a=1+Math.floor(Math.log2(Math.max(H.w,H.h)));l.texStorage2D(l.TEXTURE_2D,a,l.RGBA16F,H.w,H.h),o(l,`trilinear`),l.bindFramebuffer(l.FRAMEBUFFER,H.fbo),l.framebufferTexture2D(l.FRAMEBUFFER,l.COLOR_ATTACHMENT0,l.TEXTURE_2D,H.tex,0),l.bindFramebuffer(l.FRAMEBUFFER,null),ft=!1}let gt=[1,1,1];function _t(e,t,n){gt=[e,t,n];let r=Math.max(1,e),i=Math.max(1,t),a=Math.min(n,Math.sqrt(u/(r*i)))*d[R][0];z=Math.max(2,Math.round(r*a)),B=Math.max(2,Math.round(i*a)),Ke=z/B,h.width=z,h.height=B;for(let e of Ye)c(l,e);Ye=[];let o=(e,t)=>{let n=s(l,Math.max(2,Math.ceil(z*e)),Math.max(2,Math.ceil(B*e)),t);return Ye.push(n),n};Qe=o(1,`rgba16f`),$e=o(.5,`rgba16f`),et=o(.5,`rgba16f`),tt=[2,4,8,16,32].map(e=>o(1/e,`rgba16f`)),nt=[2,4,8,16].map(e=>o(1/e,`rgba16f`)),rt=[o(1/8,`rgba16f`),o(1/8,`rgba16f`)],ht()}function vt(e){if(Ge||(Ve+=e,++He<(R?85:42)))return;let t=Ve/He*1e3;Ve=He=0,t<20.5?Ue=0:Ue&&t>Ue*.95?(R-=We,Ge=!0,_t(...gt)):R===d.length-1?Ge=!0:(Ue=t,We=Math.min(t>27?2:1,d.length-1-R),R+=We,_t(...gt))}let yt=Math.max(0,Ie),U=Math.max(0,Le),bt=U,xt=1,St=Math.max(0,Re),Ct=0,wt=0,Tt=0,Et=1,Dt=0,Ot=-1,kt=0,W=0,At=0,jt=6,Mt=0,Nt=.6,G=.0022,K=0,Pt=G,Ft=K,It=0,Lt=1.6,q=0,Rt=0,J=0,zt=0,Bt=0,Vt=0,Ht=0,Y=0,Ut=0,X=0,Wt=0,Z=0,Q=0,Gt=1,Kt=0,qt=0,Jt=-1,Yt=0,Xt=0,Zt=0,Qt=!0,$t=!1,en=99,tn=0,nn=0,rn=0,an=1,$=[],on=new Float32Array(32),sn=new Float32Array(32),cn=new Float32Array(32).fill(.3),ln=new Float32Array(96),un=new Float32Array(96),dn=Array.from({length:72},()=>({x:ye(-3.4,3.4),y:ye(.4,5.2),sWorld:ye(-10,75),vx:ye(-.18,.18),vy:ye(-.12,.14),size:ye(.012,.024),phase:ye(0,_e)})),fn=()=>ke[yt];function pn(e){yt=e,Ct=0,wt=0,kt=0,Et=Math.random()<.5?-1:1,ft=!1}function mn(e){let t=ke.map((e,t)=>({s:e,i:t})).filter(({s:t,i:n})=>n!==yt&&(!e||t.calm)),n=Math.random()*t.reduce((e,t)=>e+t.s.weight,0);for(let e of t)if((n-=e.s.weight)<=0)return e.i;return t[0].i}function hn(){$t=!1,Qt=!1,en=0,tn=.24,rn=8,Lt=14,Le<0&&(bt=U,U=(U+1+Math.floor(Math.random()*(I.length-1)))%I.length,xt=0),Re<0&&(St=(St+1)%Oe.length)}function gn(r,i,a,o){let s=e=>Math.exp(-a/e),c=r.silent,l=c?0:r.level.rms,u=M(l*i*2.4);q+=(u-q)*(1-s(.45)),Rt+=(u-Rt)*(1-s(.06));let d=c||r.beat.confidence<.3||q<.12;J+=(+!!d-J)*(1-s(.75));let p=c?0:M((r.bands.sub*.65+r.bands.bass*.55)*i),m=c?0:M((r.bands.lowMid*.45+r.bands.mid*.65)*i),h=c?0:M(r.bands.highMid*i),g=c?0:M(r.bands.treble*i);zt+=(p-zt)*(1-s(.07)),Bt+=(m-Bt)*(1-s(.08)),Vt+=(h-Vt)*(1-s(.08)),Ht+=(g-Ht)*(1-s(.05));let _=r.stereo(),v=0,y=0,b=_.left.length;for(let e=0;e<b;e+=4)v+=_.left[e]*_.left[e],y+=_.right[e]*_.right[e];let x=Math.sqrt(v/Math.max(1,b/4)),S=Math.sqrt(y/Math.max(1,b/4)),C=.5*(x+S),w=c?0:M((C+(x-C)*2.2)*2.5*i,0,1.3),T=c?0:M((C+(S-C)*2.2)*2.5*i,0,1.3);Y+=(w-Y)*(1-s(w>Y?.025:.14)),Ut+=(T-Ut)*(1-s(T>Ut?.025:.14));let E=1;for(;E<b*.5&&!(_.left[E-1]<0&&_.left[E]>=0);)E++;let D=Math.max(1,Math.floor((b-E-12)/96));for(let e=0;e<96;e++){let t=Math.min(b-4,E+e*D),n=(_.left[t]+_.left[t+1]+_.left[t+2]+_.left[t+3])*.25,r=(_.right[t]+_.right[t+1]+_.right[t+2]+_.right[t+3])*.25,a=c?0:M(n*i*1.45,-1,1),o=c?0:M(r*i*1.45,-1,1);ln[e]+=(a-ln[e])*.55,un[e]+=(o-un[e])*.55}let O=r.spectrum({fftSize:2048,smoothing:.72}),ee=1-s(.14),te=1-s(1.4),k=1-s(2.4);for(let e=0;e<32;e++){let n=Math.floor(2*240**(e/32)),r=Math.max(n+1,Math.floor(2*240**((e+1)/32))),a=c?0:t(O,n,r)/255;sn[e]=a<sn[e]?a:sn[e]+(a-sn[e])*te,cn[e]=a>cn[e]?a:cn[e]+(a-cn[e])*k;let o=M((a-sn[e])/Math.max(.14,cn[e]-sn[e])*Math.min(1,a*2.4)*i);on[e]=o>on[e]?o:on[e]+(o-on[e])*ee}Jt<0?l>0&&(Jt=Yt=l):(Jt+=(l-Jt)*(1-s(.3)),Yt+=(l-Yt)*(1-s(6)),Xt+=a);let A=Yt>.01?M((Jt/Yt-1.12)*3)*M((Xt-3)/3):0;if(Zt+=(A-Zt)*(1-s(A>Zt?.14:.85)),en+=a,Zt>.58&&Qt&&!d&&q>.25&&en>9&&($t=!0),Zt<.24&&(Qt=!0),tn>0&&(tn-=a,tn<=0&&(tn=0,nn=.16,Z=Math.max(Z,1.35),$.push({dist:86,power:2.2,age:0,reverse:!0}),$.push({dist:0,power:1.9,age:0,reverse:!1}))),n(r)){let t=e(r),n=M(t*i,0,1.25);if($t&&t>=.5?hn():(X=Math.max(X,n),Wt=Math.max(Wt,Math.min(.65,n*.6)),Mt=Math.max(Mt,n*(t>=.5?1.25:.4)),t>=.5&&(Z=Math.max(Z,.45+.65*n)),$.push({dist:3.5,power:(.95+1.55*n)*(t>=.5?1.35:.75),age:0,reverse:!1}),$.length>10&&$.shift()),t>=.5){wt++,Tt++,rn>0&&rn--;let e=r.beat.barBeat===0;if(Re<0&&e&&Tt>=24&&(St=(St+1)%Oe.length,Tt=0),Ie<0){let t=rn>0?8:fn().hold;wt>=(e?t:t+4)&&pn(mn(!1))}}}if(r.onsets.snare.hit&&!d){let e=M(r.onsets.snare.strength*.75*i,0,1.2);e>.25&&(Gt=-Gt,Q=Math.max(Q,e),Z=Math.max(Z,e*.22))}if(r.onsets.hat.hit&&!c){let e=M(r.onsets.hat.strength*.7*i,0,1);qt=Math.max(qt,e),Kt=(Kt+1.6+e*2.2)%1e3}Kt=(Kt+a*o*(1.5+8*Ht))%1e3,Ie<0&&(Ot<0&&d&&Ct>15/Math.max(.35,o)&&(Ot=mn(!0)),Ot>=0?(Dt+=a/.65,Dt>=1&&(pn(Ot),Ot=-1)):Dt=Math.max(0,Dt-a/.85));let j=3.2;!d&&r.beat.bpm>45&&r.beat.confidence>=.3?j=f*(M(r.beat.bpm,60,200)/60)*(rn>0?1.65:1):d||(j=6.5+7.5*q),j*=M(o,.1,3),jt+=(j-jt)*(1-s(.28)),At=W;let ne=jt+Mt*4.5*M(o,.2,2.5);W+=a*ne,Pt=G,Ft=K,Nt+=a*M(o,.15,2.5)*(.14+.18*Bt+.1*q);let re=ze===null?.9:ze,ie=Math.sin(Nt),ae=Math.cos(Nt),oe=(ie*.0029+Math.sign(ie||1)*55e-5*(1-Math.abs(ie)))*re,se=ae*22e-6*re;G+=(oe-G)*(1-s(.9)),K+=(se-K)*(1-s(.9));let ce=(1.6+6.5*q+(rn>0?8:0))*M(o,.2,3);Lt+=(ce-Lt)*(1-s(.55)),It=(It+a*Lt)%_e;let le=68*M(o,.35,2.4);for(let e of $)e.age+=a,e.dist+=(e.reverse?-1.45:1)*a*le;for(let e=$.length-1;e>=0;e--)($[e].age>2.2||$[e].dist>118||$[e].dist<-18)&&$.splice(e,1);X*=s(.095),Wt*=s(.045),Mt*=s(.11),Q*=s(.105),qt*=s(.085),Z*=s(.13),nn*=s(.18),xt=Math.min(1,xt+a/.85),Ct+=a,kt+=a*M(o,.2,2.5)*(.35+.45*q);for(let e of dn){e.x+=e.vx*a,e.y+=e.vy*a,(e.x<-3.5||e.x>3.5)&&(e.vx=-e.vx),(e.y<.35||e.y>5.3)&&(e.vy=-e.vy);let t=e.sWorld-W;fn().rear?t>4?e.sWorld-=78:t<-76&&(e.sWorld+=78):t<-4?e.sWorld+=78:t>76&&(e.sWorld-=78)}}let _n=0;function vn(e,t,n,r,i,a,o){if(_n>=E||a<.01&&o<.01)return;let s=_n++*D;L[s]=e[0],L[s+1]=e[1],L[s+2]=e[2],L[s+3]=n,L[s+4]=t[0],L[s+5]=t[1],L[s+6]=t[2],L[s+7]=r,L[s+8]=i[0],L[s+9]=i[1],L[s+10]=i[2],L[s+11]=a,L[s+12]=o,L[s+13]=0,L[s+14]=0,L[s+15]=0}function yn(e,t,n,r,i){_n=0,T.fill(0);let a=Oe[St],o=M(Math.sqrt(i),.72,1.55),s=tn>0?.04:1,c=fn().rear,u=(e,t,n,r,i,a)=>{let o=(t*m+e)*4;T[o]=n,T[o+1]=r,T[o+2]=i,T[o+3]=a},d=0;for(let i=0;i<p;i++){let l=e+i,p=l*f-W,m=p+.45,h=c?-m:m,_=0;for(let e of $){let t=h-e.dist,n=Math.exp(t>=0?-t*t/6.5:t/4.2),r=Math.exp(-e.age*.95);_+=e.power*n*r}let v=(l%32+32)%32,y=M(Math.floor(Math.max(0,h)/3),0,31),b=on[y],x=.09+.24*q,S=t,C=0,w=.65+1.13*M(.35+Bt*.45+Vt*.55),T=.72+.45*Y,E=.72+.45*Ut;if(a===`rings`)x=(v%4==0?.24:.045)*(.45+.55*q),S=v%4==0?P(t,n,.28):t;else if(a===`spectrum`)x=.045+b*1.15,S=P(t,n,M(y/26,0,1)),w=.65+1.18*M(b*.85+Vt*.35);else if(a===`stereo`){let e=v%2==0;x=.09+(e?Y:Ut)*.82,S=e?t:n,C=(e?-.48:.48)*(1-.5*X),w=1.05+.58*Bt,T=e?1.38:.22,E=e?.22:1.38}else{let e=Math.sin(l*.55-Kt*.45);x=.055+Math.max(0,e)*(.42+.65*q),C=Math.sin(l*.42+kt*1.4)*.75,w=.75+.82*M(Bt+X*.55),S=P(t,n,.5+.5*Math.cos(l*.35))}let D=(v%4==0?.48:.02)*(1+.45*X),O=P(r,t,.35),ee=X*Math.exp(-Math.max(0,h)*.055)*3.1,te=1-.55*Wt*ve(14,34,h),k=N(x*te+ee+_*3.8,D+_*1.35,J);k*=s,S=P(S,O,J);let A=_+ee*.35;A>.3&&(S=P(S,[1,1,1],M((A-.3)*.25,0,.62))),J>.5?(C=N(C,0,J),w=N(w,.72,J)):w=M(w+.35+.42*M(_),.75,1.82);let j=0,ne=0;if(Q>.02&&h>-1&&h<38&&v%2==0){let e=Math.exp(-Math.max(0,h)*.065),t=Q*e*2.6*s;Gt<0?j=t:ne=t}let re=(.5+.5*Math.sin(l*.85-Kt*1.1))**5,ie=N(.14+.22*q,.58,J),ae=ie+re*(.65+2.1*qt)*(.6+.6*Y)*(1-J*.6),oe=ie+(.5+.5*Math.sin(l*.85-Kt*1.1+1.4))**5*(.65+2.1*qt)*(.6+.6*Ut)*(1-J*.6),se=(.14+1.15*Y)*(1-J*.72)*s,ce=(.14+1.15*Ut)*(1-J*.72)*s;if(u(i,0,S[0],S[1],S[2],k),u(i,1,C,w,T,E),u(i,2,j,ne,ae,oe),u(i,3,se,ce,_,nn),h>0&&h<45&&(d+=k/(1+h*.08)),h>-3.5&&h<98){if(k>.025){let e=h<28?16:10,t=Math.max(-1.76,C-w),n=Math.min(1.76,C+w),r=3.9899999999999998,i=(.046+.018*M(_))*o,a=null,s=0;for(let o=0;o<=e;o++){let c=N(t,n,o/e),l=F(Math.sin(c)*r,g+Math.cos(c)*r,m,G,K),u=N(T,E,M((c+1)*.5)),d=Math.sin(o/e*Math.PI),f=k*u*(.38+.62*d**.35)*1.45;a&&vn(a,l,i,i,S,s,f),a=l,s=f}}if(j>.06||ne>.06){let e=p+1.95,t=P(n,[1,1,1],.72);for(let n=0;n<2;n++){let r=n===0?j:ne;if(r<=.06)continue;let i=(n===0?-1:1)*.8,a=3.83;vn(F(Math.sin(i)*a,g+Math.cos(i)*a,e-.09,G,K),F(Math.sin(i)*a,g+Math.cos(i)*a,e+.09,G,K),.085*o,.085*o,t,r*3.8,r*3.8)}}if(h<68){let e=p+1.5;for(let t=0;t<2;t++){let n=t===0?ae:oe;if(n<=.03)continue;let i=t===0?-1:1;vn(F(i*2.195,.36,e-.14,G,K),F(i*2.195,.36,e+.14,G,K),.024*o,.024*o,r,n*2.2,n*2.2)}}}}let h=(1-J*.78)*s;if(h>.03){let e=c?-1:1;for(let r=0;r<2;r++){let i=r===0?-1:1,a=r===0?ln:un,s=r===0?Y:Ut,c=r===0?t:n,l=null;for(let t=0;t<96;t++){let n=t/95,r=e*(.4+56*n**1.38),u=Math.sin(Math.min(1,n*7)*Math.PI*.5),d=a[t]*(.065+.145*s)*u,f=F(i*(3.91-Math.abs(d)*.28),2.95+d,r,G,K),p=(.28+1.45*s+.85*Math.abs(a[t]))*h*(1-.72*n);l&&vn(l,f,.017*o,.017*o,c,p,p),l=f}}}let _=(.28+.9*qt+.65*X)*s;for(let e of dn){let n=e.sWorld-W,r=c?-n:n;if(r<1.2||r>48)continue;let i=F(e.x,e.y,n,G,K),a=F(e.x,e.y,n+(c?-.07:.07),G,K),o=_*(.4+.6*Math.sin(e.phase+Kt*.7))*(1-r/50)*1.1;o>.06&&vn(i,a,e.size,e.size,P(t,[1,1,1],.55),o,o)}let v=1/(1+.012*Math.min(24,d));an+=(v-an)*.015,l.bindTexture(l.TEXTURE_2D,O),l.texSubImage2D(l.TEXTURE_2D,0,0,0,m,4,l.RGBA,l.FLOAT,T),l.bindBuffer(l.ARRAY_BUFFER,Ne),l.bufferSubData(l.ARRAY_BUFFER,0,L,0,_n*D)}let bn=new Float32Array(C),xn=0;function Sn(e,t,n,r){let i=fn(),a=i.view(kt,Et,G,K),o=Z*.032*Math.sin(e*53),s=Z*.026*Math.cos(e*47),c=.022*Math.sin(e*.47),l=.015*Math.cos(e*.63),u=[M(a.pos[0]+c+o,-3.35,3.35),M(a.pos[1]+l+s,.14,5.15),a.pos[2]],m=Se(be(a.look,u)),h=Se(Ce(m,[0,1,0])),g=Ce(h,m),_=Ke*12/i.width,v=M(Math.min(i.foc,Math.max(_,i.foc*.42))*(.68+.32*M(t,.5,3)),.55,4.2)*(1+.016*X),y=xt*xt*(3-2*xt),x=Ee(P(I[bt].primary,I[U].primary,y),n),w=Ee(P(I[bt].secondary,I[U].secondary,y),n),T=Ee(P(I[bt].bollard,I[U].bollard,y),n),E=Ee(P(I[bt].mist,I[U].mist,y),n);xn=0,bn.fill(9999);for(let e=0;e<p&&xn<C;e++){let t=r+e;(t%S+S)%S===2&&(bn[xn++]=t*f-W)}yn(r,x,w,T,t);for(let e=0;e<4;e++)b.copyWithin(te.old+e*4,te.cam+e*4,te.cam+e*4+4);let D=(e,t,n=0)=>b.set(t,te[e]+n*4);dt=(dt+1)%4096;let O=dt%12+1,[,,,ee,k]=d[R];D(`res`,[z,B,Ke,dt]),D(`rres`,[qe,Je,1/qe,1/Je]),D(`jit`,[(we(O,2)-.5)*2/qe,(we(O,3)-.5)*2/Je,+!!ft,e%1e3]),D(`cam`,[...u,v]),D(`camR`,[...h,0]),D(`camU`,[...g,0]),D(`camF`,[...m,0]),D(`bend`,[G,K,Pt,Ft]),D(`travel`,[W,W-At,r*f-W,It]),D(`colA`,[...x,i.exposure*an*(1+.45*X+.16*Q)]),D(`colB`,[...w,.14+.14*X+.1*Q]),D(`colC`,[...T,.2+.48*X+.65*Q+.75*nn]),D(`mistCol`,[...E,N(.052+.024*zt,.036,J)]),D(`audio`,[zt,q,X,Q]),D(`fx`,[nn,.038,1-M(Dt),k]),D(`lens`,[i.focusDist,i.aperture,ee,J]),D(`fans`,bn.subarray(0,4),0),D(`fans`,bn.subarray(4,8),1)}function Cn(e,t){y.use(_.geom),l.uniform1f(_.geom.loc(`uMirror`),+!!t),l.bindFramebuffer(l.FRAMEBUFFER,e.fbo),l.viewport(0,0,e.w,e.h),l.clearColor(0,0,0,0),l.enable(l.DEPTH_TEST),l.clear(l.COLOR_BUFFER_BIT|l.DEPTH_BUFFER_BIT),l.enable(l.CULL_FACE),l.frontFace(t?l.CCW:l.CW),l.uniform1i(_.geom.loc(`uMode`),0),l.bindVertexArray(xe.vao),l.drawElementsInstanced(l.TRIANGLES,xe.count,l.UNSIGNED_INT,0,p),xn>0&&(l.uniform1i(_.geom.loc(`uMode`),1),l.bindVertexArray(Ae.vao),l.drawElementsInstanced(l.TRIANGLES,Ae.count,l.UNSIGNED_INT,0,xn),l.uniform1i(_.geom.loc(`uMode`),2),l.bindVertexArray(je.vao),l.drawElementsInstanced(l.TRIANGLES,je.count,l.UNSIGNED_INT,0,xn)),l.bindVertexArray(Me),l.disable(l.CULL_FACE),l.disable(l.DEPTH_TEST)}function wn(e,t,n){y.use(_.emit),l.uniform1f(_.emit.loc(`uMirror`),+!!n),l.uniform3f(_.emit.loc(`uDepth`),1/e.w,1/e.h,1),l.activeTexture(l.TEXTURE0+9),l.bindTexture(l.TEXTURE_2D,t),y.drawInstanced(e,_.emit,Pe,6,_n,{clear:!0,additive:!0})}return i.instance({resize:_t,frame({audio:e,settings:t,dt:n,time:r}){let i=Math.min(n,.05);if(r>1.2&&vt(i),!Ye.length)return;gn(e,t.sensitivity,i,t.speed);let a=Math.floor(W/f),o=fn().rear?a-p+3:a-2;Sn(r,t.scale,t.hueShift,o),v.upload(),d[R][4]>0&&(Cn(V,!0),y.use(_.light),l.uniform1f(_.light.loc(`uMirror`),1),y.draw(st,_.light,[V.g0,V.g1,V.depth,at.tex,w,O]),wn(ct,V.depth,!0),y.draw(H,_.reflComp,[st.tex,ct.tex]),l.activeTexture(l.TEXTURE0),l.bindTexture(l.TEXTURE_2D,H.tex),l.generateMipmap(l.TEXTURE_2D)),Cn(it,!1),y.draw(at,_.haze,[it.depth,w,O]),y.use(_.light),l.uniform1f(_.light.loc(`uMirror`),0),y.draw(ot,_.light,[it.g0,it.g1,it.depth,at.tex,H.tex,O]),ut=1-ut;let s=lt[ut];y.draw(s,_.taa,[ot.tex,lt[1-ut].tex]),ft=!0,fn().aperture>0&&(y.draw($e,_.half,[s.tex]),y.draw(et,_.dof,[$e.tex])),wn(Qe,it.depth,!1),y.draw(tt[0],_.first,[s.tex,Qe.tex]);for(let e=1;e<tt.length;e++)y.draw(tt[e],_.down,[tt[e-1].tex]);for(let e=nt.length-1;e>=0;e--)y.draw(nt[e],_.up,[(nt[e+1]??tt[e+1]).tex,tt[e].tex]);y.use(_.flare),l.uniform1f(_.flare.loc(`uStep`),1),y.draw(rt[0],_.flare,[tt[2].tex]),l.uniform1f(_.flare.loc(`uStep`),4.5),y.draw(rt[1],_.flare,[rt[0].tex]),y.draw(null,_.final,[s.tex,et.tex,Qe.tex,nt[0].tex,rt[1].tex])},dispose(){for(let e of Ye)c(l,e);mt();for(let e of A)l.deleteBuffer(e);l.deleteTexture(w),l.deleteTexture(O)}})};export{Ae as default};