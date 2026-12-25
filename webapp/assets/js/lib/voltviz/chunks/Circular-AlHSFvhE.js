import{t as e}from"./shots-j3XGsknx.js";import{i as t,r as n}from"./audio-CJlcJ_wn.js";import{t as r}from"./mesh-CYj6Sb1A.js";import{a as i,n as a,r as o,t as s}from"./webgl2-dIQP40bx.js";import{t as c}from"./options-B0yfKLTx.js";var l=2073600,u=128,d=512,f=128,p=512,m=512,h=4,g=1.04,_=1.36,v=1.24,ee=.092,te=.1,ne=1.32,y=0,re=1,b=2,ie=[1,.86,.74,.62],x=Math.PI*2,S=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),C=(e,t,n)=>e+(t-e)*n,ae=e=>e*e*(3-2*e),w=(e=0,t=1)=>e+Math.random()*(t-e),T=e=>e.toFixed(4),E={res:1,outRes:1,cam:1,camR:1,camU:1,camF:1,colLow:1,colMid:1,colHigh:1,colCap:1,colWell:1,colAft:1,mus:1,mus2:1,fx:1,ph:1,waves:h},D={},O=0,k=`layout(std140) uniform U {
`;for(let[e,t]of Object.entries(E))D[e]=O,O+=t*4,k+=t===1?`  vec4 ${e};
`:`  vec4 ${e}[${t}];
`;k+=`} u;
`;var A=k+`
#define NEAR ${T(.08)}
#define FAR ${T(32)}
const float PI = 3.14159265;
const float TAU = 6.28318530;
const float R_WELL = ${T(.86)};
const float R_RING_IN = ${T(g)};
const float R_RING_OUT = ${T(_)};
const float R_BAR_BASE = ${T(v)};
const float BAR_Y = ${T(ee)};

float sat(float x) { return clamp(x, 0.0, 1.0); }
float p5(float x) { float y = x * x; return y * y * x; }

vec2 screenPlane(vec2 uv) { return vec2((uv.x * 2.0 - 1.0) * u.res.z, 1.0 - uv.y * 2.0); }
vec3 viewRay(vec2 q) { return normalize((q.x * u.camR.xyz + q.y * u.camU.xyz) / u.cam.w + u.camF.xyz); }

float depthFromZ(float z) {
  float ndc = ((FAR + NEAR) * z - 2.0 * FAR * NEAR) / max((FAR - NEAR) * z, 1e-4);
  return clamp(ndc * 0.5 + 0.5, 0.0, 1.0);
}

float cocFromZ(float z) {
  if (u.camU.w < 0.001) return 0.0;
  return clamp(u.camU.w * abs(z - u.camR.w) / max(z, 0.12), 0.0, 1.0);
}

/** Smooth 3-stop physical lamp palette colour for normalized frequency band t in [0, 1]. */
vec3 bandColor(float t) {
  float a = sat(t * 2.0);
  float b = sat((t - 0.5) * 2.0);
  vec3 c = mix(u.colLow.rgb, u.colMid.rgb, smoothstep(0.0, 1.0, a));
  return mix(c, u.colHigh.rgb, smoothstep(0.0, 1.0, b));
}

/** Analytical photographic studio environment: crisp softbox strips over a deep dark studio. */
vec3 studioEnv(vec3 R, float rough) {
  float y = R.y;
  float spread = 0.04 + rough * 0.55;
  // Main raking warm-white studio softbox (catches bevels & chamfers without washing out flat titanium)
  vec3 d1 = normalize(vec3(-0.56, 0.68, -0.47));
  float s1 = smoothstep(0.962 - spread * 0.36, 0.996 - spread * 0.05, dot(R, d1));
  // Cool right-front strip softbox for crisp bevel glints
  vec3 d2 = normalize(vec3(0.74, 0.50, 0.44));
  float s2 = smoothstep(0.92 - spread * 0.42, 0.992 - spread * 0.06, dot(R, d2));
  // Rim strip behind the ring
  vec3 d3 = normalize(vec3(0.06, 0.44, -0.89));
  float s3 = smoothstep(0.90 - spread * 0.45, 0.990 - spread * 0.06, dot(R, d3));
  vec3 env = mix(vec3(0.005, 0.007, 0.011), vec3(0.020, 0.024, 0.034), smoothstep(-0.1, 0.85, y));
  env += vec3(1.10, 1.03, 0.94) * s1 * (0.78 / (1.0 + rough * 4.0));
  env += vec3(0.62, 0.82, 1.15) * s2 * (0.58 / (1.0 + rough * 3.5));
  env += vec3(0.76, 0.86, 1.05) * s3 * (0.38 / (1.0 + rough * 3.6));
  return env;
}

float ggxD(float ndh, float a) {
  float a2 = a * a;
  float d = ndh * ndh * (a2 - 1.0) + 1.0;
  return a2 / (PI * d * d + 1e-5);
}
`,j=`
vec4 projectWorld(vec3 wp, out float z) {
  vec3 p = wp - u.cam.xyz;
  z = dot(p, u.camF.xyz);
  vec2 c = vec2(dot(p, u.camR.xyz) / u.res.z, dot(p, u.camU.xyz)) * u.cam.w;
  return vec4(c.x, c.y * FLIP_Y, ((FAR + NEAR) * z - 2.0 * FAR * NEAR) / (FAR - NEAR), z);
}
`,M=k+`
layout(location = 0) in vec4 s0; // a.xy, b.xy in [-1, 1] well space
layout(location = 1) in vec4 s1; // energy, sigma, -, -
out vec2 lc;
out vec2 k;
const vec2 CS[6] = vec2[6](
  vec2(0.0, -1.0), vec2(1.0, -1.0), vec2(1.0, 1.0),
  vec2(0.0, -1.0), vec2(1.0, 1.0), vec2(0.0, 1.0)
);
void main() {
  vec2 a = s0.xy;
  vec2 d = s0.zw - a;
  float sig = max(s1.y, 1.6 / ${d}.0);
  float L = length(d);
  vec2 dir = L > 1e-5 ? d / L : vec2(1.0, 0.0);
  vec2 nrm = vec2(-dir.y, dir.x);
  float r = sig * 3.5;
  vec2 c = CS[gl_VertexID];
  float along = mix(-r, L + r, c.x);
  float across = c.y * r;
  vec2 p = a + dir * along + nrm * across;
  gl_Position = vec4(p.x, p.y * FLIP_Y, 0.0, 1.0);
  lc = vec2(along, across) / sig;
  k = vec2(L / sig, s1.x / sig);
}
`,N=`
in vec2 lc;
in vec2 k;
out vec4 fragColor;
float erfApprox(float x) {
  float t = 1.0 / (1.0 + 0.3275911 * abs(x));
  float y = 1.0 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * exp(-x * x);
  return sign(x) * y;
}
void main() {
  float x = lc.x, y = lc.y, len = k.x;
  float I = len < 0.02
    ? 0.39894 * exp(-0.5 * (x * x + y * y))
    : exp(-0.5 * y * y) * 0.5 * (erfApprox(x * 0.70711) - erfApprox((x - len) * 0.70711)) / len;
  fragColor = vec4(I * k.y, 0.0, 0.0, 1.0);
}
`,oe=s+k+`
uniform sampler2D beamT;
uniform sampler2D prevT;
void main() {
  ivec2 ip = ivec2(gl_FragCoord.xy);
  float b = texelFetch(beamT, ip, 0).r;
  vec2 p = texelFetch(prevT, ip, 0).rg;
  float f = min(p.x * u.ph.x + b * (1.0 - u.ph.x), 30.0);
  float s = min(p.y * u.ph.y + b * (1.0 - u.ph.y), 40.0);
  fragColor = vec4(f, s, 0.0, 1.0);
}
`,se=s+`
uniform sampler2D srcT;
uniform vec2 uDir;
void main() {
  vec2 px = uDir / vec2(textureSize(srcT, 0)) * 1.65;
  vec2 c = textureLod(srcT, vUv, 0.0).rg * 0.2270;
  c += (textureLod(srcT, vUv + px * 1.3846, 0.0).rg + textureLod(srcT, vUv - px * 1.3846, 0.0).rg) * 0.3162;
  c += (textureLod(srcT, vUv + px * 3.2308, 0.0).rg + textureLod(srcT, vUv - px * 3.2308, 0.0).rg) * 0.0703;
  fragColor = vec4(c, 0.0, 1.0);
}
`,ce=s+A+`
uniform sampler2D barT;      // 128 x 2 RGBA16F (REPEAT in S, CLAMP in T)
uniform sampler2D wellAccT;  // 512 x 512 RG16F
uniform sampler2D wellGlowT; // 128 x 128 RG16F
uniform sampler2D noiseT;    // 256 x 256 RGBA8 tiling

vec4 sampleBarRow0(float uAngle) { return textureLod(barT, vec2(uAngle, 0.25), 0.0); }
vec4 sampleBarRow1(float uAngle) { return textureLod(barT, vec2(uAngle, 0.75), 0.0); }

/** Crisp etched polar graticule in well coordinates p in [-1, 1]. */
float polarGraticule(vec2 p, float px) {
  float r = length(p);
  if (r > 0.96) return 0.0;
  float hw = max(px * 0.6, 0.0022);
  float aa = max(px * 0.9, 0.0018);
  // Concentric rings at 0.28, 0.56, 0.84
  float dRing = min(abs(r - 0.28), min(abs(r - 0.56), abs(r - 0.84)));
  float g = (1.0 - smoothstep(hw, hw + aa, dRing)) * 0.62;
  // Crosshair axes
  float dAx = min(abs(p.x), abs(p.y));
  g = max(g, (1.0 - smoothstep(hw * 0.85, hw * 0.85 + aa, dAx)) * 0.52 * smoothstep(0.92, 0.84, r));
  // Fine radial ticks along the 0.84 outer well ring (every 15 degrees, 24 ticks)
  float ang = atan(p.y, p.x);
  float seg = abs(fract(ang / (TAU / 24.0) + 0.5) - 0.5) * (TAU / 24.0) * max(r, 0.1);
  float tickBand = smoothstep(0.78, 0.80, r) * smoothstep(0.90, 0.88, r);
  float ticks = (1.0 - smoothstep(hw, hw + aa, seg)) * tickBand * (0.45 + 0.85 * u.mus.w);
  // Subtle micro ticks along X/Y axes
  float axTick = abs(fract(max(abs(p.x), abs(p.y)) / 0.14 + 0.5) - 0.5) * 0.14;
  float axBand = step(min(abs(p.x), abs(p.y)), 0.022) * smoothstep(0.86, 0.80, r);
  ticks = max(ticks, (1.0 - smoothstep(hw, hw + aa, axTick)) * axBand * 0.45);
  return max(g, ticks);
}

/** Evaluate O(1) light reflection of all 128 optical rods & peak caps at hit point (r, theta). */
vec3 evalPolarRods(vec2 xz, float angSpread, float sharpness) {
  float r = length(xz);
  if (r < R_BAR_BASE - 0.14 || r > R_BAR_BASE + 2.2) return vec3(0.0);
  float th = atan(xz.y, xz.x);
  float uA = fract((th - u.camF.w) / TAU);

  // Sample exact bar + subtle neighbours for glossy width
  vec4 b0 = sampleBarRow0(uA);
  vec4 bL = sampleBarRow0(uA - angSpread);
  vec4 bR = sampleBarRow0(uA + angSpread);
  vec4 p0 = sampleBarRow1(uA);

  float barLen = b0.x;
  float barE = b0.y;
  float bandT = b0.z;
  float tipR = R_BAR_BASE + barLen;

  // Individual spoke modulation so crisp reflections show separated bars
  float spokePhase = abs(fract(uA * float(${u}) + 0.5) - 0.5) * 2.0; // 0 at bar center, 1 between
  float spokeMask = mix(1.0, smoothstep(0.72, 0.18, spokePhase), sharpness);

  // Radial span of the rod
  float along = (r - R_BAR_BASE) / max(barLen, 0.02);
  float inRod = smoothstep(-0.03, 0.03, r - R_BAR_BASE) * smoothstep(0.06 + (1.0 - sharpness) * 0.12, -0.02, r - tipR);
  vec3 c0 = bandColor(bandT);
  // Deep saturated body with bright tip highlight
  vec3 rodCol = mix(c0 * 0.42, mix(c0 * 1.15, vec3(1.0, 0.96, 0.90), 0.35 * sat(barE)), smoothstep(0.35, 1.0, sat(along)));
  vec3 col = rodCol * inRod * spokeMask * (0.14 + 0.95 * barE) * (1.0 + 0.35 * b0.w);

  // Broad blurred neighbour spill on rougher lacquer
  float avgLen = 0.5 * (bL.x + bR.x);
  float avgE = 0.5 * (bL.y + bR.y);
  vec3 cAvg = 0.5 * (bandColor(bL.z) + bandColor(bR.z));
  float broadSpan = smoothstep(-0.15, 0.08, r - R_BAR_BASE) * smoothstep(0.28, -0.05, r - (R_BAR_BASE + avgLen));
  col += cAvg * broadSpan * (0.06 + 0.38 * avgE) * (1.0 - 0.58 * sharpness);

  // Floating peak-hold cap reflection
  float peakR = R_BAR_BASE + p0.x;
  float capMask = exp(-pow((r - peakR) / (0.036 + (1.0 - sharpness) * 0.045), 2.0)) * spokeMask;
  col += mix(u.colCap.rgb, vec3(1.0), 0.25) * capMask * p0.y * 0.95;

  return col;
}

void main() {
  vec2 q = screenPlane(vUv);
  vec3 ro = u.cam.xyz;
  vec3 rd = viewRay(q);

  // Studio dark cyclorama backdrop (subtle tight horizon haze over deep obsidian studio void)
  float hor = smoothstep(-0.02, 0.36, rd.y);
  vec3 bg = mix(vec3(0.006, 0.008, 0.013), vec3(0.002, 0.003, 0.005), hor);
  float backGlow = exp(-pow((rd.y - 0.015) * 11.5, 2.0)) * exp(-rd.x * rd.x * 1.8);
  bg += u.colLow.rgb * backGlow * (0.014 + 0.036 * u.mus2.x + 0.075 * u.fx.z);

  if (rd.y >= -0.0015) {
    gl_FragDepth = 0.99999;
    fragColor = vec4(bg, cocFromZ(FAR));
    return;
  }

  // Intersect main plinth plane y = 0
  float tPlinth = -ro.y / rd.y;
  vec3 hit = ro + rd * tPlinth;
  float r = length(hit.xz);

  // Fade distant table smoothly into dark studio void
  float distFade = exp(-r * r * 0.026);
  float zHit = dot(hit - ro, u.camF.xyz);

  // Check recessed center phosphor well (r < R_WELL + 0.03)
  if (r < R_WELL + 0.02) {
    // Slightly concave optical glass surface at y = 0.068 - 0.026*(1 - r^2/R_WELL^2)
    // Approximate intersection on y = 0.062 plane for crisp parallax
    float tGlass = (0.062 - ro.y) / rd.y;
    vec3 gHit = ro + rd * tGlass;
    float gr = length(gHit.xz);
    if (gr < R_WELL) {
      float rn = gr / R_WELL;
      // Concave optical dome normal
      vec3 N = normalize(vec3(-gHit.x * 0.22, 1.0, -gHit.z * 0.22));
      vec3 R = reflect(rd, N);
      float fres = 0.04 + 0.96 * p5(1.0 - max(0.0, dot(-rd, N)));

      // Refract slightly down to phosphor coating (depth ~0.042m)
      vec3 refr = refract(rd, N, 1.0 / 1.48);
      vec2 bed = gHit.xz + refr.xz * (-0.042 / min(refr.y, -0.25));
      // Rotate well coordinates with subtle drift (keep stereo upright relative to ring orientation)
      vec2 wPos = bed / (R_WELL * 0.96);
      // Flip Z so +Z is down on screen in top/hero views, +X is right
      vec2 wUv = vec2(wPos.x * 0.5 + 0.5, 0.5 - wPos.y * 0.5);

      vec2 acc = textureLod(wellAccT, wUv, 0.0).rg;
      vec2 glw = textureLod(wellGlowT, wUv, 0.0).rg;

      // Subtle phosphor micro-grain
      float grain = 0.92 + 0.16 * textureLod(noiseT, wUv * 7.0, 0.0).r;
      float fast = (acc.x + glw.x * 0.22) * grain;
      float slow = (acc.y * grain + glw.y * 0.38) * u.ph.z;

      // Deep dark concave CRT phosphor bed albedo + radial aperture vignette
      vec3 wellCol = vec3(0.0025, 0.0045, 0.0065) * (1.0 - 0.55 * rn * rn);
      // Crisp phosphor emission: saturated trace with white-hot core ONLY at beam centerline
      vec3 fastC = mix(u.colWell.rgb, vec3(1.0, 0.98, 0.95), sat(fast * 0.32));
      wellCol += fastC * fast * (0.85 + 0.22 * u.mus.x) + u.colAft.rgb * slow * 0.48;
      // Subtle internal glass scatter
      wellCol += u.colAft.rgb * u.colAft.w * 0.45 * (1.0 - 0.60 * rn * rn);

      // Edge-lit etched polar graticule
      float pxWell = max(length(fwidth(wPos)), 0.0025);
      float grat = polarGraticule(wPos, pxWell);
      float gratLit = 0.085 + 0.36 * (glw.x + glw.y) + 0.14 * u.mus.x;
      wellCol += mix(u.colWell.rgb, vec3(0.85, 0.95, 1.0), 0.35) * grat * gratLit;

      // Studio softbox reflection on concave glass + inner bezel rim bounce
      wellCol += studioEnv(R, 0.08) * fres * 0.45;
      // Inner recessed bevel shadow near rim
      float rimAO = smoothstep(1.0, 0.80, rn);
      wellCol *= 0.30 + 0.70 * rimAO;
      // Subtle rim glow bleeding from the inner collar
      wellCol += u.colMid.rgb * smoothstep(0.78, 1.0, rn) * (0.02 + 0.10 * u.mus.x + 0.28 * u.fx.y);

      float zG = dot(gHit - ro, u.camF.xyz);
      gl_FragDepth = depthFromZ(zG);
      fragColor = vec4(wellCol, cocFromZ(zG));
      return;
    }
  }

  // Obsidian-lacquered studio plinth shading
  vec4 n1 = textureLod(noiseT, hit.xz * 0.38, 0.0);
  vec4 n2 = textureLod(noiseT, hit.xz * 2.9, 0.0);
  // Subtle micro-brushed radial lacquer texture
  float ang = atan(hit.z, hit.x);
  float micro = (n1.r * 0.6 + n2.g * 0.4) - 0.5;
  float rough = clamp(0.11 + 0.07 * n1.b + 0.04 * n2.r, 0.06, 0.28);
  vec3 N = normalize(vec3(micro * 0.018, 1.0, ((n2.b - 0.5) * 0.018)));
  vec3 R = reflect(rd, N);
  float ndv = max(0.0, dot(-rd, N));
  float fres = 0.045 + 0.955 * p5(1.0 - ndv);

  // Base dark obsidian lacquer + overhead studio reflection
  vec3 col = vec3(0.005, 0.006, 0.009) + studioEnv(R, rough) * fres * (0.34 * distFade);

  // Mirror view ray to rod plane y = BAR_Y for crisp specular reflection of all 128 optical rods
  float tRefl = (BAR_Y - 0.0) / max(R.y, 0.04);
  vec2 reflXZ = hit.xz + R.xz * min(tRefl, 6.0);
  float reflFade = smoothstep(5.5, 0.4, tRefl) * distFade;
  vec3 specRod = evalPolarRods(reflXZ, 0.006 + rough * 0.03, 0.86 - rough * 1.4);
  // Soft diffuse/glossy light pool directly underneath each rod on the table
  vec3 poolRod = evalPolarRods(hit.xz, 0.022, 0.24);
  col += specRod * fres * 1.05 * reflFade + poolRod * 0.24 * distFade;

  // Contact AO shadow directly under the machined ring housing and under extended bars
  float ringAO = 1.0 - 0.85 * smoothstep(R_RING_OUT + 0.12, R_RING_OUT - 0.04, r) * smoothstep(R_WELL - 0.05, R_RING_IN, r);
  float uA = fract((ang - u.camF.w) / TAU);
  vec4 localBar = sampleBarRow0(uA);
  float spoke = abs(fract(uA * float(${u}) + 0.5) - 0.5) * 2.0;
  float underBar = smoothstep(0.55, 0.15, spoke) * smoothstep(R_BAR_BASE, R_BAR_BASE + 0.06, r) * smoothstep(R_BAR_BASE + localBar.x + 0.03, R_BAR_BASE + localBar.x - 0.04, r);
  float ao = ringAO * (1.0 - 0.42 * underBar);
  col *= ao;

  // Warm under-chassis sub/bass corona spilling out onto the dark obsidian plinth
  float coronaDist = max(0.0, r - R_RING_OUT);
  float corona = exp(-coronaDist * 2.6) * smoothstep(R_RING_IN, R_RING_OUT + 0.02, r);
  vec3 coronaCol = mix(u.colLow.rgb, u.colCap.rgb, 0.35 * u.fx.y);
  col += coronaCol * corona * (0.06 + 0.48 * u.mus2.x + 0.42 * u.mus.x + 0.95 * u.fx.y) * distFade;

  // Etched metallic calibration hairlines & degree ticks on the dark plinth
  float pxW = max(length(fwidth(hit.xz)), 0.002);
  float dMark = min(abs(r - 1.52), min(abs(r - 2.12), abs(r - 2.74)));
  float ringLine = 1.0 - smoothstep(pxW * 0.65, pxW * 1.45, dMark);
  float degTick = abs(fract(ang / (TAU / 72.0) + 0.5) - 0.5) * (TAU / 72.0) * max(r, 0.2);
  float tickM = (1.0 - smoothstep(pxW * 0.6, pxW * 1.35, degTick)) * smoothstep(2.68, 2.71, r) * smoothstep(2.86, 2.83, r);
  float etch = max(ringLine * 0.55, tickM * 0.75) * smoothstep(0.06, 0.01, pxW);

  // Expanding kick shockwave rings racing across the plinth (crisp specular lacquer ripple)
  vec3 waveGlow = vec3(0.0);
  for (int i = 0; i < ${h}; i++) {
    vec4 w = u.waves[i];
    if (w.z < 0.005) continue;
    float d = r - w.x;
    float width = 0.0045 + w.y * 0.016;
    float band = exp(-d * d / width);
    float tail = exp(-max(0.0, -d) * 5.2) * step(d, 0.03) * 0.18;
    vec3 wCol = mix(u.colMid.rgb, u.colCap.rgb, w.w);
    waveGlow += wCol * (band + tail) * w.z * exp(-w.y * 0.85);
  }
  col += waveGlow * (0.20 + 0.95 * fres) * distFade;
  // Calibration hairlines catch rod light, shockwaves, and hi-hats
  vec3 etchLit = vec3(0.025, 0.032, 0.044) + poolRod * 0.55 + waveGlow * 1.4 + u.colCap.rgb * u.mus.w * 0.22;
  col += etchLit * etch * distFade;

  // Blend smoothly into studio backdrop at far table edge
  col = mix(bg, col, smoothstep(0.02, 0.25, distFade));

  gl_FragDepth = depthFromZ(zHit);
  fragColor = vec4(min(col, vec3(18.0)), cocFromZ(zHit));
}
`,le=A+j+`
layout(location = 0) in vec4 aPos; // xyz, material
layout(location = 1) in vec4 aNrm; // nrm xyz, extra
out vec3 vPos;
out vec3 vNrm;
flat out float vMat;
out float vZ;

void main() {
  // Rotate chassis slowly with ringAngle and apply subtle kick spring recoil
  float ca = cos(u.camF.w), sa = sin(u.camF.w);
  vec3 p = aPos.xyz;
  vec3 n = aNrm.xyz;
  vec3 wp = vec3(p.x * ca - p.z * sa, p.y + u.mus.y * 0.028, p.x * sa + p.z * ca);
  vec3 wn = vec3(n.x * ca - n.z * sa, n.y, n.x * sa + n.z * ca);
  vPos = wp;
  vNrm = wn;
  vMat = aPos.w;
  float z;
  gl_Position = projectWorld(wp, z);
  vZ = z;
}
`,ue=A+`
uniform sampler2D barT;
uniform sampler2D noiseT;
in vec3 vPos;
in vec3 vNrm;
flat in float vMat;
in float vZ;
out vec4 fragColor;

void main() {
  vec3 V = normalize(u.cam.xyz - vPos);
  vec3 N = normalize(vNrm);
  // Subtle lathe-turned radial micro-brushing normal modulation
  float r = length(vPos.xz);
  float ang = atan(vPos.z, vPos.x);
  float brush = textureLod(noiseT, vec2(r * 26.0, ang * 2.0), 0.0).r - 0.5;
  float fine = textureLod(noiseT, vPos.xz * 12.0, 0.0).g - 0.5;
  vec3 radDir = vec3(cos(ang), 0.0, sin(ang));
  vec3 tanDir = vec3(-sin(ang), 0.0, cos(ang));
  N = normalize(N + radDir * brush * 0.055 + tanDir * fine * 0.025);

  float ndv = max(0.001, dot(N, V));
  vec3 R = reflect(-V, N);

  // Sample local optical rod light spilling back onto the titanium & brass housing
  float uA = fract((ang - u.camF.w) / TAU);
  vec4 b = textureLod(barT, vec2(uA, 0.25), 0.0);
  vec3 rodCol = bandColor(b.z) * (0.18 + 1.35 * b.y);
  // Direction from housing point outward toward the glowing rod
  vec3 Lrod = normalize(vec3(radDir.x, 0.22, radDir.z));
  float ndlRod = max(0.0, dot(N, Lrod));
  vec3 Hrod = normalize(Lrod + V);

  // Key overhead studio softbox directional component
  vec3 Lkey = normalize(vec3(-0.38, 0.86, -0.34));
  float ndlKey = max(0.0, dot(N, Lkey));
  vec3 Hkey = normalize(Lkey + V);

  vec3 col = vec3(0.0);

  if (vMat < 0.5) {
    // Dark obsidian-anodized titanium chassis
    vec3 f0 = vec3(0.10, 0.115, 0.145) * (0.86 + 0.28 * brush);
    float rough = clamp(0.28 + 0.10 * fine, 0.20, 0.48);
    // Keep narrow specular highlights anti-aliased on curved chamfers
    vec3 dn = fwidth(N);
    rough = clamp(rough + sqrt(dot(dn, dn)) * 0.35, 0.20, 0.65);
    vec3 F = f0 + (1.0 - f0) * p5(1.0 - ndv);
    vec3 env = studioEnv(R, rough);
    float specKey = ggxD(max(0.0, dot(N, Hkey)), rough) * 0.16 * ndlKey;
    float specRod = ggxD(max(0.0, dot(N, Hrod)), rough + 0.08) * 0.24 * ndlRod;
    col = vec3(0.010, 0.012, 0.017) * (0.25 + 0.75 * ndlKey) + env * F * 0.68 + F * specKey * vec3(1.05, 1.0, 0.94);
    col += rodCol * (vec3(0.03) * ndlRod + F * specRod * 1.15);
  } else if (vMat < 1.5) {
    // Precision brushed warm brass trim ring
    vec3 f0 = vec3(0.88, 0.66, 0.32) * (0.85 + 0.28 * brush);
    float rough = clamp(0.20 + 0.08 * fine, 0.14, 0.38);
    vec3 dn = fwidth(N);
    rough = clamp(rough + sqrt(dot(dn, dn)) * 0.32, 0.14, 0.55);
    vec3 F = f0 + (1.0 - f0) * p5(1.0 - ndv);
    vec3 env = studioEnv(R, rough);
    float specKey = ggxD(max(0.0, dot(N, Hkey)), rough) * 0.24 * ndlKey;
    float specRod = ggxD(max(0.0, dot(N, Hrod)), rough + 0.06) * 0.32 * ndlRod;
    col = env * F * 0.95 + F * specKey * vec3(1.05, 1.0, 0.92) + rodCol * F * specRod * 1.1;
  } else {
    // Under-chassis glowing collar slot (sub/bass + beat surge + drop build-up charge)
    float pulse = 0.22 + 1.4 * u.mus2.x + 1.2 * u.mus.x + 2.8 * u.fx.y + 3.5 * u.fx.z;
    vec3 cSlot = mix(u.colLow.rgb, vec3(1.0, 0.94, 0.84), sat(0.25 * u.mus.x + 0.65 * u.fx.y + 0.8 * u.fx.z));
    col = cSlot * pulse;
  }

  // Snare tangential white-gold arc racing around the outer bezel chamfer
  if (u.mus.z > 0.01 && r > R_RING_IN) {
    float dAng = atan(sin(ang - u.fx.x), cos(ang - u.fx.x));
    float arc = exp(-dAng * dAng * 4.5) * smoothstep(R_RING_IN, R_RING_OUT, r);
    float rim = smoothstep(0.06, 0.14, vPos.y);
    col += mix(u.colCap.rgb, vec3(1.0, 0.97, 0.90), 0.6) * arc * rim * u.mus.z * 2.8;
  }

  // Subtle drop build-up inner rim glow
  if (u.fx.y > 0.01 && r < R_RING_IN + 0.08) {
    col += mix(u.colMid.rgb, vec3(1.0), 0.5) * u.fx.y * 1.4;
  }

  fragColor = vec4(min(col, vec3(16.0)), cocFromZ(vZ));
}
`,de=A+j+`
layout(location = 0) in vec4 aPos; // local x in [0,1] along rod, y height, z width, part(0=rod, 1=cap)
layout(location = 1) in vec4 aNrm; // local normal xyz, extra
uniform sampler2D barT;
uniform float uMode; // 0 = quartz rods, 1 = floating peak-hold caps

out vec3 vPos;
out vec3 vNrm;
out vec2 vLocal;    // x: 0..1 along rod, y: local height
flat out vec4 vBar; // length, energy, bandT, flash
flat out vec4 vPeak;// peakPos, peakEnergy, vel, twinkle
out float vZ;

void main() {
  int id = gl_InstanceID;
  vec4 b = texelFetch(barT, ivec2(id, 0), 0);
  vec4 p = texelFetch(barT, ivec2(id, 1), 0);

  float ang = u.camF.w + (float(id) + 0.5) / float(${u}) * TAU;
  float ca = cos(ang), sa = sin(ang);
  vec3 rad = vec3(ca, 0.0, sa);
  vec3 tanV = vec3(-sa, 0.0, ca);

  float rBase = R_BAR_BASE + u.mus.y * 0.055; // crisp radial kick pop!
  float len = b.x;
  float locX = aPos.x;

  // Preserve crisp chamfer proportions at the rod base and tip regardless of stretched length
  float distAlong;
  if (uMode < 0.5) {
    float tipZone = 0.024;
    if (locX < 0.08) distAlong = (locX / 0.08) * min(tipZone, len * 0.25);
    else if (locX > 0.92) distAlong = len - ((1.0 - locX) / 0.08) * min(tipZone, len * 0.25);
    else distAlong = mix(min(tipZone, len * 0.25), len - min(tipZone, len * 0.25), (locX - 0.08) / 0.84);
  } else {
    // Floating peak-hold cap: compact 0.052m bevelled jewel sitting just past peakPos
    float capLen = 0.052;
    distAlong = p.x + locX * capLen;
  }

  // Slight width taper outward for optical elegance
  float wScale = uMode < 0.5 ? (1.0 - 0.14 * locX) : 1.06;
  float hScale = uMode < 0.5 ? (1.0 + 0.18 * b.y) : 1.08;
  float yOff = BAR_Y + u.mus.y * 0.032 + (uMode > 0.5 ? 0.004 : 0.0);

  vec3 wp = rad * (rBase + distAlong) + tanV * (aPos.z * wScale) + vec3(0.0, yOff + aPos.y * hScale, 0.0);
  vec3 wn = normalize(rad * aNrm.x + tanV * aNrm.z + vec3(0.0, aNrm.y, 0.0));

  vPos = wp;
  vNrm = wn;
  vLocal = vec2(locX, aPos.y);
  vBar = b;
  vPeak = p;
  float z;
  gl_Position = projectWorld(wp, z);
  vZ = z;
}
`,et=A+`
uniform sampler2D barT;
uniform float uMode; // 0 = quartz rod, 1 = peak cap

in vec3 vPos;
in vec3 vNrm;
in vec2 vLocal;
flat in vec4 vBar;
flat in vec4 vPeak;
in float vZ;
out vec4 fragColor;

void main() {
  vec3 V = normalize(u.cam.xyz - vPos);
  vec3 N = normalize(vNrm);
  float ndv = max(0.001, dot(N, V));
  vec3 R = reflect(-V, N);
  float fres = 0.05 + 0.95 * p5(1.0 - ndv);

  // Studio softbox reflection on bevelled quartz facets
  vec3 dn = fwidth(N);
  float rough = clamp(0.08 + sqrt(dot(dn, dn)) * 0.35, 0.06, 0.45);
  vec3 glassSpec = studioEnv(R, rough) * fres;

  vec3 baseCol = bandColor(vBar.z);

  if (uMode > 0.5) {
    // Floating jewelled peak-hold cap: crisp white-gold incandescent filament inside quartz prism
    float peakE = vPeak.y;
    vec3 capCore = mix(baseCol, u.colCap.rgb, 0.58);
    capCore = mix(capCore, vec3(1.0, 0.98, 0.94), sat(peakE * 0.42));
    float bodyGlow = (0.22 + 1.55 * peakE) * (1.0 + 0.45 * u.mus.x);
    vec3 col = capCore * bodyGlow * (0.68 + 0.42 * (1.0 - fres)) + glassSpec * 1.05;
    fragColor = vec4(min(col, vec3(14.0)), cocFromZ(vZ));
    return;
  }

  // Optical quartz light-guide rod
  float t = sat(vLocal.x);
  float energy = vBar.y;
  float flash = vBar.w;

  // Precision optical micro-graduations along the quartz rod (visible in macro/hero, cleanly filtered at distance)
  float worldLen = t * vBar.x;
  float fw = max(fwidth(worldLen), 0.001);
  float gradPhase = abs(fract(worldLen / 0.075 + 0.5) - 0.5) * 0.075;
  float gradLine = (1.0 - smoothstep(0.0022, 0.0022 + fw * 1.4, gradPhase)) * smoothstep(0.025, 0.006, fw);

  // Neighbour rod light bleed (sample adjacent bars via angle)
  float ang = atan(vPos.z, vPos.x);
  float uA = fract((ang - u.camF.w) / TAU);
  vec4 bL = textureLod(barT, vec2(uA - 1.0 / float(${u}), 0.25), 0.0);
  vec4 bR = textureLod(barT, vec2(uA + 1.0 / float(${u}), 0.25), 0.0);
  vec3 bleed = 0.5 * (bandColor(bL.z) * bL.y + bandColor(bR.z) * bR.y);

  // Smoked-quartz edge-lit optical profile:
  // Deeply saturated jewel body from socket to mid-rod, climbing to incandescent white-hot ONLY at active tips!
  float tipHot = smoothstep(0.58, 1.0, t);
  float sideFacet = abs(N.y); // top facet vs darker chamfered sides for unmistakable 3D bar relief
  float coreMask = smoothstep(0.88, 0.18, abs(vLocal.y / 0.040)) * (0.45 + 0.55 * ndv);
  vec3 ionCol = mix(baseCol * 0.58, baseCol * 1.22, smoothstep(0.15, 0.95, t));
  // Reserve white-hot ionization for the hottest tips, peak hits, and drops
  float hotness = sat((energy - 0.32) * 1.15 + flash * 0.65 + u.fx.z * 0.95) * tipHot;
  ionCol = mix(ionCol, vec3(1.0, 0.96, 0.90), hotness * 0.72 * coreMask);

  // Restrained pilot-lamp glow when quiet, rich saturated HDR glow on music, crisp surge on beat
  float pilot = 0.08 + 0.08 * (1.0 - u.fx.w);
  float lum = pilot + energy * (0.72 + 1.05 * tipHot) + flash * 0.85 + u.mus.x * 0.55 * energy + u.fx.z * 1.6;

  // Etched graduation bands catch internal light like real frosted quartz markings
  float etchBoost = 1.0 + gradLine * (0.34 + 0.42 * energy);

  // Hi-hat high-frequency specular twinkle along bevel edges
  float bevel = smoothstep(0.45, 0.92, fres);
  float twinkle = vPeak.w * bevel * (0.75 + 2.2 * u.mus.w);

  // Faceted 3D relief: side chamfers read deeper & richer than the bright top/core
  float facetShade = mix(0.62, 1.0, sideFacet * 0.6 + 0.4 * coreMask);
  vec3 col = ionCol * lum * etchBoost * facetShade;
  col += glassSpec * (0.72 + 0.45 * (1.0 - sat(energy * 0.6)));
  col += bleed * bevel * 0.28;
  col += vec3(1.0, 0.97, 0.90) * twinkle;

  // Dark machined socket recess shadow right at the base (t < 0.08)
  col *= 0.35 + 0.65 * smoothstep(0.0, 0.11, t);

  fragColor = vec4(min(col, vec3(18.0)), cocFromZ(vZ));
}
`,tt=A+j+`
layout(location = 0) in vec4 aP; // world pos xyz, size
layout(location = 1) in vec4 aV; // velocity xyz, life (1 -> 0)
layout(location = 2) in vec4 aC; // color rgb, energy

out vec2 vUv;
flat out vec3 vCol;
flat out float vCoc;

const vec2 Q[6] = vec2[6](
  vec2(-1.0, -1.0), vec2(1.0, -1.0), vec2(1.0, 1.0),
  vec2(-1.0, -1.0), vec2(1.0, 1.0), vec2(-1.0, 1.0)
);

void main() {
  float life = aV.w;
  if (life <= 0.005) {
    gl_Position = vec4(9.0, 9.0, 9.0, 1.0);
    vUv = vec2(0.0); vCol = vec3(0.0); vCoc = 0.0;
    return;
  }
  vec3 wp = aP.xyz;
  float z;
  vec4 clip = projectWorld(wp, z);
  if (z < NEAR + 0.02) {
    gl_Position = vec4(9.0, 9.0, 9.0, 1.0);
    vUv = vec2(0.0); vCol = vec3(0.0); vCoc = 0.0;
    return;
  }

  float coc = cocFromZ(z);
  float baseR = aP.w * (0.42 + 0.58 * life);
  // Subtle photographic bokeh expansion clamped so near-camera sparks stay delicate round orbs
  float bokehAdd = min(coc * 0.022 * clamp(z * 0.45, 0.25, 1.4), 0.032);
  float radius = baseR + bokehAdd;

  // Stretch along 3D velocity vector when in focus; fade cleanly to circular bokeh when defocused
  vec3 vel = aV.xyz;
  float spd = length(vel);
  vec3 dirW = spd > 0.05 ? vel / spd : u.camR.xyz;
  vec3 viewDir = normalize(u.cam.xyz - wp);
  vec3 sideW = normalize(cross(viewDir, dirW) + vec3(1e-4, 0.0, 0.0));
  vec3 stretchW = normalize(cross(sideW, viewDir));
  float stretchAmt = 1.0 - smoothstep(0.08, 0.42, coc);
  float stretchLen = radius + spd * 0.020 * stretchAmt;

  vec2 c = Q[gl_VertexID];
  vec3 cornerW = wp + stretchW * (c.x * stretchLen) + sideW * (c.y * radius);
  float cz;
  gl_Position = projectWorld(cornerW, cz);
  vUv = c;
  // Energy conservation: soft bokeh orbs spread energy cleanly without blowing out
  float areaScale = (baseR * baseR) / max(radius * radius, baseR * baseR);
  float brightness = aC.w * life * life * (0.14 + 0.86 * areaScale);
  vCol = mix(aC.rgb, vec3(1.0, 0.97, 0.92), 0.40 * life * stretchAmt) * brightness;
  vCoc = coc;
}
`,P=`
in vec2 vUv;
flat in vec3 vCol;
flat in float vCoc;
out vec4 fragColor;
void main() {
  float d = length(vUv);
  if (d > 1.0) discard;
  // Sharp hot core in focus, smooth photographic bokeh disc when defocused
  float sharp = exp(-d * d * 5.2) * (1.0 - d * d);
  float bokeh = smoothstep(1.0, 0.76, d) * (0.72 + 0.38 * smoothstep(0.45, 0.92, d));
  float m = mix(sharp, bokeh, vCoc);
  fragColor = vec4(vCol * m, 0.0);
}
`,F=s+A+`
uniform sampler2D sceneT;
// 12-tap Poisson-like disc for photographic bokeh
const vec2 TAPS[12] = vec2[12](
  vec2(-0.326, -0.406), vec2(-0.840, -0.074), vec2(-0.696,  0.457),
  vec2(-0.203,  0.621), vec2( 0.962, -0.195), vec2( 0.473, -0.480),
  vec2( 0.519,  0.767), vec2( 0.185, -0.893), vec2( 0.507,  0.064),
  vec2( 0.896,  0.412), vec2(-0.322, -0.933), vec2(-0.792, -0.598)
);
void main() {
  vec4 center = textureLod(sceneT, vUv, 0.0);
  float coc = center.a;
  vec2 px = vec2(1.0 / u.res.z, 1.0) * (0.019 * (0.25 + 0.75 * coc));
  vec3 acc = center.rgb * 0.5;
  float wSum = 0.5;
  for (int i = 0; i < 12; i++) {
    vec4 s = textureLod(sceneT, clamp(vUv + TAPS[i] * px, vec2(0.002), vec2(0.998)), 0.0);
    // Weight samples that are actually blurred so sharp foreground stays crisp
    float w = 0.25 + 0.75 * max(coc, s.a);
    acc += s.rgb * w;
    wSum += w;
  }
  fragColor = vec4(acc / wSum, coc);
}
`,nt=s+`
uniform sampler2D srcT;
uniform float uThreshold;
void main() {
  vec2 px = 1.0 / vec2(textureSize(srcT, 0));
  vec3 c = textureLod(srcT, vUv, 0.0).rgb * 4.0;
  c += textureLod(srcT, vUv + px * vec2(-1.0, -1.0), 0.0).rgb
     + textureLod(srcT, vUv + px * vec2( 1.0, -1.0), 0.0).rgb
     + textureLod(srcT, vUv + px * vec2(-1.0,  1.0), 0.0).rgb
     + textureLod(srcT, vUv + px * vec2( 1.0,  1.0), 0.0).rgb;
  c *= 0.125;
  float y = max(c.r, max(c.g, c.b));
  fragColor = vec4(c * max(0.0, y - uThreshold) / max(y, 1e-3), 1.0);
}
`,rt=s+`
uniform sampler2D lowerT;
uniform sampler2D sameT;
void main() {
  vec2 px = 0.5 / vec2(textureSize(lowerT, 0));
  vec3 c = textureLod(lowerT, vUv + px * vec2(-2.0,  0.0), 0.0).rgb
         + textureLod(lowerT, vUv + px * vec2( 2.0,  0.0), 0.0).rgb
         + textureLod(lowerT, vUv + px * vec2( 0.0, -2.0), 0.0).rgb
         + textureLod(lowerT, vUv + px * vec2( 0.0,  2.0), 0.0).rgb;
  c += 2.0 * (textureLod(lowerT, vUv + px * vec2(-1.0, -1.0), 0.0).rgb
            + textureLod(lowerT, vUv + px * vec2( 1.0, -1.0), 0.0).rgb
            + textureLod(lowerT, vUv + px * vec2(-1.0,  1.0), 0.0).rgb
            + textureLod(lowerT, vUv + px * vec2( 1.0,  1.0), 0.0).rgb);
  fragColor = vec4(textureLod(sameT, vUv, 0.0).rgb + c * (0.85 / 12.0), 1.0);
}
`,it=s+A+`
uniform sampler2D sceneT;
uniform sampler2D dofT;
uniform sampler2D bloomT;
uniform sampler2D noiseT;
uniform float uUseDof;

vec3 acesFilm(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  vec2 d = vUv - 0.5;
  float r2 = dot(d, d);

  // Subtle lateral chromatic aberration toward corners (photographic lens character)
  vec2 ca = d * (0.0022 * r2);
  vec4 sc = textureLod(sceneT, vUv, 0.0);
  vec3 c = vec3(
    textureLod(sceneT, vUv + ca, 0.0).r,
    sc.g,
    textureLod(sceneT, vUv - ca, 0.0).b
  );

  // Blend half-res photographic CoC DoF smoothly on macro/low shots
  if (uUseDof > 0.5) {
    vec4 df = textureLod(dofT, vUv, 0.0);
    float blurAmt = smoothstep(0.08, 0.72, max(sc.a, df.a * 0.65));
    c = mix(c, df.rgb, blurAmt);
  }

  // Dual-filter HDR bloom
  vec3 blm = textureLod(bloomT, vUv, 0.0).rgb;
  c += blm * u.colMid.w;

  // Brief anamorphic horizontal lens flare streak on drops / massive hits
  if (u.colWell.w > 0.005) {
    vec3 streak = vec3(0.0);
    for (int i = -3; i <= 3; i++) {
      float off = float(i) * 0.042;
      streak += textureLod(bloomT, clamp(vec2(vUv.x + off, vUv.y), vec2(0.005), vec2(0.995)), 0.0).rgb * exp(-abs(float(i)) * 0.55);
    }
    c += streak * u.colWell.w * mix(u.colMid.rgb, vec3(0.85, 0.94, 1.0), 0.5) * 0.22;
  }

  // Hue shift via exact Rodrigues rotation around (1,1,1)/sqrt(3) in linear HDR space
  vec2 hue = vec2(u.colHigh.w, u.colCap.w);
  c = max(c * hue.x + cross(vec3(0.57735027), c) * hue.y + vec3(dot(c, vec3(0.33333333))) * (1.0 - hue.x), 0.0);

  // Exposure + gentle studio vignette
  vec2 qv = d * vec2(min(u.res.z, 1.75), 1.0);
  c *= u.colLow.w * (1.0 - 0.42 * smoothstep(0.14, 0.96, dot(qv, qv)));

  // ACES filmic tone curve + gamma
  c = pow(acesFilm(c), vec3(1.0 / 2.2));

  // Fine photographic film grain (eliminates dark gradient banding)
  float n = textureLod(noiseT, vUv * u.outRes.xy * 0.75 / 256.0 + fract(u.res.w * vec2(0.754877, 0.569840)), 0.0).r - 0.5;
  float y = dot(c, vec3(0.299, 0.587, 0.114));
  c += n * u.ph.w * (0.55 + 1.45 * y * (1.0 - y));

  fragColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}
`;function at(){let e=new r,t=[[.85,.015],[.85,.095],[.885,.138],[1.028,.144],[g,.132],[1.095,.132],[1.11,.15],[1.3050000000000002,.15],[1.3450000000000002,.125],[_,.095],[_,.052],[1.318,.044],[1.318,.01],[.98,.01],[.85,.015]].reverse();e.lathe([0,0,0],t,128,y);let n=[[1.038,.134],[1.048,.156],[1.082,.156],[1.092,.134],[1.038,.134]].reverse();e.lathe([0,0,0],n,128,re);let i=[[1.338,.118],[1.354,.124],[1.366,.112],[1.364,.094],[1.346,.092],[1.338,.118]].reverse();e.lathe([0,0,0],i,128,re);let a=[[1.324,.014],[1.348,.018],[1.348,.044],[1.324,.048],[1.324,.014]].reverse();e.lathe([0,0,0],a,96,b);let o=[[-.016,0],[.016,0],[.02,.012],[.015,.046],[-.015,.046],[-.02,.012],[-.016,0]];for(let t=0;t<64;t++){let n=t/64*x,r=Math.cos(n),i=Math.sin(n),a=[-i,0,r],s=[0,1,0],c=1.2850000000000001,l=1.405,u=t%16==0,d=u?re:y,f=u?.125:.112;e.sweep([{p:[r*c,f,i*c],out:a,up:s},{p:[r*l,f-.014,i*l],out:a,up:s}],o,d,t/64)}return e}var I={prism:{name:`prism`,low:[.1,.3,1],mid:[.02,.88,.86],high:[1,.34,.08],cap:[1,.84,.44],well:[.18,.95,1],afterglow:[.06,.42,.92],exposure:1.02,bloom:.26},argon:{name:`argon`,low:[.06,.38,1],mid:[.28,.82,1],high:[1,.56,.08],cap:[1,.88,.56],well:[.46,.88,1],afterglow:[.14,.48,.98],exposure:1.02,bloom:.25},neon:{name:`neon`,low:[.96,.06,.14],mid:[1,.36,.03],high:[.74,.14,1],cap:[1,.86,.46],well:[1,.66,.24],afterglow:[.92,.16,.08],exposure:1,bloom:.28},calm:{name:`calm`,low:[.04,.48,.64],mid:[.14,.84,.68],high:[.94,.74,.36],cap:[.96,.88,.64],well:[.3,.92,.78],afterglow:[.06,.46,.56],exposure:1,bloom:.22}},ot=[`prism`,`argon`,`neon`,`calm`],st={hero:{name:`hero`,pos:[0,3.8,4.25],look:[0,0,.05],focal:1.92,aperture:0,focusDist:5.7,orbitRate:.048,holdBeats:12,fitWidth:5.5,quietOk:!0},top:{name:`top`,pos:[0,5.25,.62],look:[0,0,0],focal:1.88,aperture:0,focusDist:5.3,orbitRate:.022,holdBeats:12,fitWidth:5.5,quietOk:!0},low:{name:`low`,pos:[0,.96,4.45],look:[0,.12,0],focal:2.08,aperture:.36,focusDist:3.35,orbitRate:.06,holdBeats:10,fitWidth:5.3,quietOk:!1},macro:{name:`macro`,pos:[1.5,.64,2.38],look:[.42,.1,1.12],focal:2.32,aperture:.56,focusDist:1.72,orbitRate:.045,holdBeats:8,fitWidth:3,quietOk:!1},orbit:{name:`orbit`,pos:[2.65,2.45,3.6],look:[0,.04,.04],focal:1.92,aperture:.16,focusDist:4.6,orbitRate:.16,holdBeats:12,fitWidth:5.5,quietOk:!0}},ct=[`hero`,`top`,`low`,`macro`,`orbit`],lt=[`stereo`,`crown`,`lissajous`];function ut(e,t){return[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]]}function dt(e){let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]}function L(e,t,n){return[C(e[0],t[0],n),C(e[1],t[1],n),C(e[2],t[2],n)]}function en(e,t){let n=Math.cos(t),r=Math.sin(t);return[e[0]*n-e[2]*r,e[1],e[0]*r+e[2]*n]}function tn(e){let t=new Uint8Array(262144),n=324508639,r=()=>(n=Math.imul(n,1664525)+0x3c6ef35f>>>0)>>>24&255;for(let e=0;e<t.length;e++)t[e]=r();let i=e.createTexture();return e.bindTexture(e.TEXTURE_2D,i),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA8,256,256),e.texSubImage2D(e.TEXTURE_2D,0,0,0,256,256,e.RGBA,e.UNSIGNED_BYTE,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.REPEAT),i}var nn=async({container:s})=>{let c=await i(s,`circular`,{beam:{vs:M,fs:N},phosphor:{fs:oe,textures:[`beamT`,`prevT`]},wellBlur:{fs:se,textures:[`srcT`]},stage:{fs:ce,textures:[`barT`,`wellAccT`,`wellGlowT`,`noiseT`]},chassis:{vs:le,fs:ue,textures:[`barT`,`noiseT`]},rod:{vs:de,fs:et,textures:[`barT`]},spark:{vs:tt,fs:P},dof:{fs:F,textures:[`sceneT`]},down:{fs:nt,textures:[`srcT`]},up:{fs:rt,textures:[`lowerT`,`sameT`]},final:{fs:it,screen:!0,textures:[`sceneT`,`dofT`,`bloomT`,`noiseT`]}},O);if(!c.ok)return c.notice;let{gl:g,canvas:_,prog:y,ubo:re,passes:b}=c,T=re.data,E=new URLSearchParams(window.location.search),k=e(ct,E.get(`shot`),()=>Z,(e,t)=>{ts=0,t&&t!==Z&&(Z=t,K=0)}),A=ot.includes(E.get(`palette`))?E.get(`palette`):null,j=lt.includes(E.get(`mode`))?E.get(`mode`):null,nn=E.get(`drop`)===`1`,rn=tn(g),R=new Float32Array(1024),an=g.createTexture();g.bindTexture(g.TEXTURE_2D,an),g.texImage2D(g.TEXTURE_2D,0,g.RGBA16F,u,2,0,g.RGBA,g.FLOAT,R),g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR),g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR),g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.REPEAT),g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);function on(e){let t=g.createBuffer(),n=g.createBuffer(),r=g.createBuffer();return{vao:b.vertexArray(()=>{g.bindBuffer(g.ARRAY_BUFFER,t),g.bufferData(g.ARRAY_BUFFER,new Float32Array(e.pos),g.STATIC_DRAW),g.enableVertexAttribArray(0),g.vertexAttribPointer(0,4,g.FLOAT,!1,0,0),g.bindBuffer(g.ARRAY_BUFFER,n),g.bufferData(g.ARRAY_BUFFER,new Float32Array(e.nrm),g.STATIC_DRAW),g.enableVertexAttribArray(1),g.vertexAttribPointer(1,4,g.FLOAT,!1,0,0),g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,r),g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint32Array(e.idx),g.STATIC_DRAW)}),count:e.idx.length,dispose(){g.deleteBuffer(t),g.deleteBuffer(n),g.deleteBuffer(r)}}}let sn=on(at()),cn=on(function(){let e=new r;return e.box([.5,0,0],[1,.072,.029],.007,0,0),e}()),z=new Float32Array(p*8),ln=g.createBuffer(),un=b.vertexArray(()=>{g.bindBuffer(g.ARRAY_BUFFER,ln),g.bufferData(g.ARRAY_BUFFER,z.byteLength,g.DYNAMIC_DRAW),g.enableVertexAttribArray(0),g.vertexAttribPointer(0,4,g.FLOAT,!1,32,0),g.vertexAttribDivisor(0,1),g.enableVertexAttribArray(1),g.vertexAttribPointer(1,4,g.FLOAT,!1,32,16),g.vertexAttribDivisor(1,1)}),B=new Float32Array(m*12),dn=g.createBuffer(),er=b.vertexArray(()=>{g.bindBuffer(g.ARRAY_BUFFER,dn),g.bufferData(g.ARRAY_BUFFER,B.byteLength,g.DYNAMIC_DRAW),g.enableVertexAttribArray(0),g.vertexAttribPointer(0,4,g.FLOAT,!1,48,0),g.vertexAttribDivisor(0,1),g.enableVertexAttribArray(1),g.vertexAttribPointer(1,4,g.FLOAT,!1,48,16),g.vertexAttribDivisor(1,1),g.enableVertexAttribArray(2),g.vertexAttribPointer(2,4,g.FLOAT,!1,48,32),g.vertexAttribDivisor(2,1)}),tr=a(g,d,d,`r16f`),nr=a(g,d,d,`rg16f`),rr=a(g,d,d,`rg16f`),ir=a(g,f,f,`rg16f`),ar=a(g,f,f,`rg16f`),V=null,H=null,or=null,sr=0,cr=0,lr=0,U=1280,ur=720,dr=1;function ei(){if(V){o(g,V.sceneT),g.deleteRenderbuffer(V.depthRb),o(g,V.dofT);for(let e of V.bloomDown)o(g,e);for(let e of V.bloomUp)o(g,e);V=null}}function ti(){ei();let e=Math.max(2,Math.round(U*dr)),t=Math.max(2,Math.round(ur*dr)),n=Math.min(1,Math.sqrt(l/Math.max(1,e*t))),r=Math.max(2,Math.round(e*n)),i=Math.max(2,Math.round(t*n));_.width=r,_.height=i;let o=ie[cr],s=Math.max(2,Math.round(r*o)),c=Math.max(2,Math.round(i*o)),u=a(g,s,c,`rgba16f`),d=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,d),g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT24,s,c),g.bindFramebuffer(g.FRAMEBUFFER,u.fbo),g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,d),g.bindFramebuffer(g.FRAMEBUFFER,null);let f=a(g,Math.max(2,s>>1),Math.max(2,c>>1),`rgba16f`),p=[],m=[],h=Math.max(2,s>>1),v=Math.max(2,c>>1);for(let e=0;e<5;e++)p.push(a(g,h,v,`rgba16f`)),e<4&&m.push(a(g,h,v,`rgba16f`)),h=Math.max(2,h>>1),v=Math.max(2,v>>1);V={sceneT:u,depthRb:d,dofT:f,bloomDown:p,bloomUp:m}}let W=new Float32Array(u),G=new Float32Array(u),ni=new Float32Array(u),ri=new Float32Array(u),ii=new Float32Array(u),ai=new Float32Array(u),oi=new Float32Array(64),si=new Float32Array(64),ci=new Int32Array(64),li=new Int32Array(64),ui=new Float32Array(64),di=24e3;for(let e=0;e<64;e++){let t=45*(14e3/45)**(e/64),n=45*(14e3/45)**((e+1)/64),r=Math.max(1,Math.floor(t/di*1024)),i=Math.max(r+1,Math.min(1023,Math.ceil(n/di*1024)));ci[e]=r,li[e]=i,ui[e]=.84+.34*(e/63)**.75}let ea=Array.from({length:m},()=>({x:0,y:0,z:0,vx:0,vy:0,vz:0,life:0,maxLife:1,size:.02,r:1,g:1,b:1,energy:0})),ta=0,na=Array.from({length:h},()=>({r:1.2,age:10,strength:0,hueBias:0})),ra=0,ia=0,aa=0,K=0,oa=0,q=0,J=0,sa=0,ca=0,la=0,ua=0,da=0,eo=0,to=0,no=0,Y=0,ro=0,io=0,ao=0,oo=0,so=!1,X=0,co=0,lo=0,uo=nn?.5:-1,Z=k.held??`hero`,Q=A??`prism`,es=j??`stereo`,ts=0,ns=0,$={low:[...I[Q].low],mid:[...I[Q].mid],high:[...I[Q].high],cap:[...I[Q].cap],well:[...I[Q].well],afterglow:[...I[Q].afterglow],exposure:I[Q].exposure,bloom:I[Q].bloom};function rs(e,t,n,r){let i=ea[ta];ta=(ta+1)%m;let a=aa+(e+.5)/u*x+w(-.015,.015),o=Math.cos(a),s=Math.sin(a),c=v+t+.03,l=w(.85,2.35)*(.7+.65*r);i.x=o*c,i.y=ee+w(-.01,.03),i.z=s*c,i.vx=o*l+w(-.18,.18),i.vy=w(.35,1.35)*(.65+.5*r),i.vz=s*l+w(-.18,.18),i.maxLife=w(.45,1.15),i.life=i.maxLife,i.size=w(.014,.032)*(.85+.35*r);let d=function(e){let t=ae(S(e*2)),n=ae(S((e-.5)*2));return L(L($.low,$.mid,t),$.high,n)}(n);i.r=C(d[0],$.cap[0],.35),i.g=C(d[1],$.cap[1],.35),i.b=C(d[2],$.cap[2],.35),i.energy=w(2.2,4.8)*(.7+.7*r)}function is(e,t=0){let n=na[ra];ra=(ra+1)%h,n.r=1.31,n.age=0,n.strength=e,n.hueBias=t}function as(e){co=1,X=0,so=!1,lo=8.5,J=1,ca+=7.5,is(1.55,.75);for(let t=0;t<56;t++){let n=Math.floor(t/56*u);rs(n,te+W[n]*ne,R[n*4+2],1.35*S(e,.5,1.5))}k.held||(Z=Z===`low`?`hero`:`low`,ts=0,K=w(-.25,.25)),A||(Q=Q===`neon`?`prism`:`neon`)}function os(){if(k.held)return;let e=ct.filter(e=>e!==Z&&(ro<.5||st[e].quietOk));Z=e[Math.floor(Math.random()*e.length)]??`hero`,ts=0,K=w(-.35,.35)}function ss(){j||(es=lt[(lt.indexOf(es)+1)%lt.length]),A||(Q=ro>.55?`calm`:no>.42&&eo>.45?`neon`:to>eo*.95?`argon`:`prism`)}function cs(e,t){let n=e.waveformFloat({fftSize:1024}),r=n.length,i=e.stereo(),a=e.silent||Y<.03,o=0,s=(e,t,n,r,i,a)=>{if(o>=p)return;let s=o*8;z[s]=e,z[s+1]=t,z[s+2]=n,z[s+3]=r,z[s+4]=i,z[s+5]=a,z[s+6]=0,z[s+7]=0,o++},c=S(t,.2,2.2)*(.82+.22*la+.16*J),l=.0085+.003*J,u=(.011+.014*Y+.012*J)*(a?.65:1);if(a){let e=.46+.025*Math.sin(q*1.4);for(let t=0;t<96;t++){let n=t/96*x+q*.2,r=(t+1)/96*x+q*.2,i=e+.018*Math.sin(n*3+q),a=e+.018*Math.sin(r*3+q);s(Math.cos(n)*i,Math.sin(n)*i,Math.cos(r)*a,Math.sin(r)*a,.009,.008)}return o}if(es===`stereo`){let e=0,t=Math.min(r-260,512);for(let r=1;r<t;r++)if(n[r-1]<=0&&n[r]>0&&n[r+2]>n[r-1]){e=r;break}let i=0,a=0;for(let t=0;t<=220;t++){let r=t/220,o=(r*2-1)*.8,d=Math.sin(r*Math.PI),f=S((n[e+t]??0)*1.05*c*d**.45,-.72,.72);t>0&&s(i,a,o,f,u*(.65+.55*d),l),i=o,a=f}let o=.66+.04*J;for(let e=0;e<64;e++){let t=e/64*x,n=(e+1)/64*x;s(Math.cos(t)*o,Math.sin(t)*o,Math.cos(n)*o,Math.sin(n)*o,.0045+.006*J,.0075)}}else if(es===`crown`){let e=.5+.07*eo+.06*J,t=0,r=0;for(let i=0;i<=256;i++){let a=i%256,o=n[a]??0;if(a<32){let e=a/32;o=C(n[256+a]??o,o,e)}let d=a/256*x+q*.18,f=S(e+o*.42*c,.14,.84),p=Math.cos(d)*f,m=Math.sin(d)*f;i>0&&s(t,r,p,m,u*.95,l),t=p,r=m}}else{let e=i.left,t=i.right,n=Math.min(e.length,t.length),r=0;for(let i=0;i<Math.min(64,n);i++)r+=Math.abs(e[i]-t[i]);let a=r<.001,o=0,d=0;for(let r=0;r<=320;r++){let i=(e[r%n]??0)*1.15*c,f=(a?e[(r+18)%n]??0:t[r%n]??0)*1.15*c,p=a?i:(i-f)*.7071,m=a?f:(i+f)*.7071,h=Math.hypot(p,m),g=h>.8?.8/h:1,_=p*g,v=m*g;r>0&&s(o,d,_,v,u*.85,l*.92),o=_,d=v}}return o}return c.instance({camera:k,resize(e,t,n){U=Math.max(1,e),ur=Math.max(1,t),dr=Math.min(2,Math.max(1,n)),ti()},frame({audio:e,settings:r,dt:i,time:a}){let o=Math.min(i,1/24),s=S(r.sensitivity,.1,3),c=S(r.speed,.1,3),l=S(r.scale,.5,3),d=S((e.bands.sub*.65+e.bands.bass*.55)*s,0,1.4),f=S((e.bands.lowMid*.45+e.bands.mid*.65)*s,0,1.4),p=S((e.bands.highMid*.55+e.bands.treble*.65)*s,0,1.4),v=S(e.level.rms*2.1*s,0,1.3),ee=1-Math.exp(-o*12),ae=1-Math.exp(-o*3.5);eo+=(d-eo)*ee,to+=(f-to)*ee,no+=(p-no)*ee,Y+=(v-Y)*ae,io=e.silent||e.beat.confidence<.28&&Y<.22?Math.min(12,io+o):Math.max(0,io-o*2.5);let E=e.silent?1:io>4?.72:0;ro+=(E-ro)*(1-Math.exp(-o*1.4)),ao+=(e.level.rms-ao)*(1-Math.exp(-o/.3)),oo+=(e.level.rms-oo)*(1-Math.exp(-o/6)),lo=Math.max(0,lo-o),a>4&&lo<=0&&oo>.02&&e.beat.confidence>=.42?ao/Math.max(oo,.01)>1.65&&ao>.14?(so=!0,X=Math.min(1,X+o*1.8)):X*=Math.exp(-o*2.5):X*=Math.exp(-o*3),nn&&(uo-=o)<=0&&(as(s),uo=4.2);let O=n(e),k=t(e);if(O){let e=S(k*(.75+.35*s),0,1.35);J=Math.max(J,e),ca+=e*5.2,is(.55+.85*e,e>.5?.45:0),k>=.5&&(ts++,ns++,so?as(s):(ts>=st[Z].holdBeats&&os(),ns>0&&ns%32==0&&ss()))}if(e.onsets.kick.hit&&!O){let t=S(e.onsets.kick.strength*.65*s,0,.9);ca+=t*2.4,J=Math.max(J,t*.55)}if(e.onsets.snare.hit){let t=S(e.onsets.snare.strength*(.7+.35*s),0,1.25);la=Math.max(la,t),ua=aa+w(0,x)}if(e.onsets.hat.hit){let t=S(e.onsets.hat.strength*(.65+.35*s),0,1.2);da=Math.max(da,t);for(let e=0;e<10;e++){let e=Math.floor(Math.random()*u);ai[e]=Math.max(ai[e],t*w(.6,1))}}J*=Math.exp(-o/.135),la*=Math.exp(-o/.17),da*=Math.exp(-o/.085),co*=Math.exp(-o/.42);let j=-420*sa-24*ca;ca+=j*o,sa=S(sa+ca*o,-.35,1),aa=(aa+o*c*(.08+.16*to+.1*J))%x,K=(K+o*c*st[Z].orbitRate*(.75+.45*Y))%x,oa=(oa+o*c*(.45+.25*Y))%x,q=(q+o*c*(.7+.5*to))%x;for(let e of na)e.strength>.004&&(e.age+=o,e.r+=o*(3.4+2.2*c),e.strength*=Math.exp(-o/.58));let M=I[A??(ro>.65?`calm`:Q)],N=1-Math.exp(-o*2.2);$.low=L($.low,M.low,N),$.mid=L($.mid,M.mid,N),$.high=L($.high,M.high,N),$.cap=L($.cap,M.cap,N),$.well=L($.well,M.well,N),$.afterglow=L($.afterglow,M.afterglow,N),$.exposure=C($.exposure,M.exposure,N),$.bloom=C($.bloom,M.bloom,N);let oe=e.spectrum({fftSize:2048,smoothing:.68}),se=0;for(let e=0;e<64;e++){let t=0,n=0,r=ci[e],i=li[e];for(let e=r;e<i;e++){let r=oe[e];t+=r,r>n&&(n=r)}let a=S(((t/Math.max(1,i-r)*.62+n*.38)/255*ui[e]*s-.14)/.86,0,1.3);si[e]=S(a**2.05,0,1.1),se+=si[e]}se/=64;for(let e=0;e<64;e++){let t=si[Math.max(0,e-1)],n=si[e],r=si[Math.min(63,e+1)],i=t*.18+n*.64+r*.18,a=Math.max(0,i-se*.32)*1.28;oi[e]=S(C(i,a,.65),0,1.12)}let ce=1-Math.exp(-o*28),le=1-Math.exp(-o*8.5),ue=0,de=0;for(let t=0;t<u;t++){let n=(t-32+u)%u,r;if(es===`crown`){let e=n%32,t=e<16?e:31-e;r=Math.min(63,Math.floor(t/15*63))}else r=n<64?n:127-n;let i=r/63,a=S(oi[r]*(1-.35*X)+(e.silent?0:.025*J),0,1.15),s=W[t];W[t]=s+(a-s)*(a>s?ce:le);let c=W[t];c>de&&(de=c,ue=t);let l=te+c*ne*(1+.14*J+.28*co),d=l+.042;d>=G[t]?(G[t]=d,ni[t]=.24,ri[t]=0):ni[t]>0?ni[t]-=o:(ri[t]+=2.35*o,G[t]=Math.max(d,G[t]-ri[t]*o));let f=Math.max(0,a-s);ii[t]=Math.max(ii[t]*Math.exp(-o/.11),S(f*3.2+(O?k*.45*c:0),0,1.2)),ai[t]*=Math.exp(-o/.09);let p=t*4;R[p]=l,R[p+1]=c,R[p+2]=i,R[p+3]=ii[t];let m=(u+t)*4;R[m]=G[t],R[m+1]=S(.14+(G[t]-te)/ne*.95+ii[t]*.35,.12,1.35),R[m+2]=ri[t],R[m+3]=ai[t]}if(O&&k>.22&&!e.silent){let e=Math.floor(6+k*14*S(s,.5,1.5));for(let t=0;t<e;t++){let e=(ue+Math.floor(w(-18,18))+u)%u;W[e]>.18&&rs(e,R[e*4],R[e*4+2],k)}}if(e.onsets.snare.hit&&!e.silent)for(let t=0;t<8;t++){let t=Math.floor(w(0,u));R[t*4+2]>.35&&W[t]>.16&&rs(t,R[t*4],R[t*4+2],e.onsets.snare.strength)}let et=0;for(let e=0;e<m;e++){let t=ea[e];if(t.life<=0||(t.life-=o*c,t.life<=0))continue;t.vy-=2.4*o;let n=Math.exp(-o*1.15);t.vx*=n,t.vz*=n,t.x+=t.vx*o*c,t.y+=t.vy*o*c,t.z+=t.vz*o*c,t.y<.012&&(t.y=.012,t.vy=Math.abs(t.vy)*.35);let r=et*12;B[r]=t.x,B[r+1]=t.y,B[r+2]=t.z,B[r+3]=t.size,B[r+4]=t.vx,B[r+5]=t.vy,B[r+6]=t.vz,B[r+7]=S(t.life/t.maxLife,0,1),B[r+8]=t.r,B[r+9]=t.g,B[r+10]=t.b,B[r+11]=t.energy,et++}if(sr+=i,H){if(g.clientWaitSync(H,0,0)===g.TIMEOUT_EXPIRED)return;g.deleteSync(H),H=null}sr>.036&&cr<ie.length-1?++lr>28&&(cr++,lr=0,ti()):sr<.022&&lr>0&&lr--;let tt=sr;sr=0,ia++,V||ti();let P=V;g.bindTexture(g.TEXTURE_2D,an),g.texSubImage2D(g.TEXTURE_2D,0,0,0,u,2,g.RGBA,g.FLOAT,R);let F=st[Z],nt=P.sceneT.w/P.sceneT.h,rt=en(F.pos,K),it=Z===`macro`?en(F.look,K):F.look,at=l>=1?l**.58:l**.85,ot=nt<1?Math.max(nt,.52):1,ct=F.focal*ot*at,lt=Math.sin(oa)*.06,tn=Math.cos(oa*.73)*.035+sa*.025,on=[rt[0]+lt,Math.max(.28,rt[1]+tn),rt[2]],U=dt(function(e,t){return[e[0]-t[0],e[1]-t[1],e[2]-t[2]]}(it,on)),ur=dt(ut(U,Math.abs(U[1])>.96?[0,0,-1]:[0,1,0])),ei=ut(ur,U),di=r.hueShift*Math.PI/180,ta=Math.cos(di),ra=Math.sin(di);T[D.res]=P.sceneT.w,T[D.res+1]=P.sceneT.h,T[D.res+2]=nt,T[D.res+3]=ia,T[D.outRes]=_.width,T[D.outRes+1]=_.height,T[D.outRes+2]=a,T[D.outRes+3]=dr,T[D.cam]=on[0],T[D.cam+1]=on[1],T[D.cam+2]=on[2],T[D.cam+3]=ct,T[D.camR]=ur[0],T[D.camR+1]=ur[1],T[D.camR+2]=ur[2],T[D.camR+3]=F.focusDist,T[D.camU]=ei[0],T[D.camU+1]=ei[1],T[D.camU+2]=ei[2],T[D.camU+3]=F.aperture,T[D.camF]=U[0],T[D.camF+1]=U[1],T[D.camF+2]=U[2],T[D.camF+3]=aa,T[D.colLow]=$.low[0],T[D.colLow+1]=$.low[1],T[D.colLow+2]=$.low[2],T[D.colLow+3]=$.exposure,T[D.colMid]=$.mid[0],T[D.colMid+1]=$.mid[1],T[D.colMid+2]=$.mid[2],T[D.colMid+3]=$.bloom+.16*co,T[D.colHigh]=$.high[0],T[D.colHigh+1]=$.high[1],T[D.colHigh+2]=$.high[2],T[D.colHigh+3]=ta,T[D.colCap]=$.cap[0],T[D.colCap+1]=$.cap[1],T[D.colCap+2]=$.cap[2],T[D.colCap+3]=ra,T[D.colWell]=$.well[0],T[D.colWell+1]=$.well[1],T[D.colWell+2]=$.well[2],T[D.colWell+3]=co,T[D.colAft]=$.afterglow[0],T[D.colAft+1]=$.afterglow[1],T[D.colAft+2]=$.afterglow[2],T[D.colAft+3]=.025+.06*Y,T[D.mus]=J,T[D.mus+1]=sa,T[D.mus+2]=la,T[D.mus+3]=da,T[D.mus2]=eo,T[D.mus2+1]=to,T[D.mus2+2]=no,T[D.mus2+3]=Y,T[D.fx]=ua,T[D.fx+1]=X,T[D.fx+2]=co,T[D.fx+3]=ro,T[D.ph]=Math.exp(-tt/.022),T[D.ph+1]=Math.exp(-tt/.095),T[D.ph+2]=.32,T[D.ph+3]=.036;for(let e=0;e<h;e++){let t=D.waves+e*4;T[t]=na[e].r,T[t+1]=na[e].age,T[t+2]=na[e].strength,T[t+3]=na[e].hueBias}re.upload();let ls=cs(e,s);ls>0&&(g.bindBuffer(g.ARRAY_BUFFER,ln),g.bufferSubData(g.ARRAY_BUFFER,0,z.subarray(0,ls*8))),b.drawInstanced(tr,y.beam,un,6,ls,{clear:!0,additive:!0}),b.draw(rr,y.phosphor,[tr.tex,nr.tex]),[nr,rr]=[rr,nr],b.use(y.wellBlur),g.uniform2f(y.wellBlur.loc(`uDir`),1,0),b.draw(ir,y.wellBlur,[nr.tex]),g.uniform2f(y.wellBlur.loc(`uDir`),0,1),b.draw(ar,y.wellBlur,[ir.tex]),g.bindFramebuffer(g.FRAMEBUFFER,P.sceneT.fbo),g.viewport(0,0,P.sceneT.w,P.sceneT.h),g.clearDepth(1),g.clear(g.DEPTH_BUFFER_BIT),g.enable(g.DEPTH_TEST),g.depthFunc(g.ALWAYS),g.depthMask(!0),b.draw(P.sceneT,y.stage,[an,nr.tex,ar.tex,rn]),g.depthFunc(g.LESS),g.enable(g.CULL_FACE),g.frontFace(g.CW),g.cullFace(g.BACK),b.use(y.chassis),g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,an),g.activeTexture(g.TEXTURE1),g.bindTexture(g.TEXTURE_2D,rn),g.bindVertexArray(sn.vao),g.drawElements(g.TRIANGLES,sn.count,g.UNSIGNED_INT,0),b.use(y.rod),g.activeTexture(g.TEXTURE0),g.bindTexture(g.TEXTURE_2D,an),g.bindVertexArray(cn.vao),g.uniform1f(y.rod.loc(`uMode`),0),g.drawElementsInstanced(g.TRIANGLES,cn.count,g.UNSIGNED_INT,0,u),g.uniform1f(y.rod.loc(`uMode`),1),g.drawElementsInstanced(g.TRIANGLES,cn.count,g.UNSIGNED_INT,0,u),g.disable(g.CULL_FACE),et>0&&(g.bindBuffer(g.ARRAY_BUFFER,dn),g.bufferSubData(g.ARRAY_BUFFER,0,B.subarray(0,et*12)),g.depthMask(!1),g.enable(g.BLEND),g.blendFunc(g.ONE,g.ONE),b.use(y.spark),g.bindVertexArray(er),g.drawArraysInstanced(g.TRIANGLES,0,6,et),g.disable(g.BLEND),g.depthMask(!0)),g.disable(g.DEPTH_TEST);let us=F.aperture>.01;us&&b.draw(P.dofT,y.dof,[P.sceneT.tex]),b.use(y.down);let ds=P.sceneT.tex;for(let e=0;e<P.bloomDown.length;e++)g.uniform1f(y.down.loc(`uThreshold`),e===0?1.12:0),b.draw(P.bloomDown[e],y.down,[ds]),ds=P.bloomDown[e].tex;let ec=P.bloomDown[P.bloomDown.length-1].tex;for(let e=P.bloomUp.length-1;e>=0;e--)b.draw(P.bloomUp[e],y.up,[ec,P.bloomDown[e].tex]),ec=P.bloomUp[e].tex;b.use(y.final),g.uniform1f(y.final.loc(`uUseDof`),+!!us),b.draw(null,y.final,[P.sceneT.tex,P.dofT.tex,P.bloomUp[0].tex,rn]),H=or,or=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0)},dispose(){H&&g.deleteSync(H),or&&g.deleteSync(or),ei(),o(g,tr),o(g,nr),o(g,rr),o(g,ir),o(g,ar),g.deleteTexture(rn),g.deleteTexture(an),sn.dispose(),cn.dispose(),g.deleteBuffer(ln),g.deleteBuffer(dn)}})};c(`mode`,`Figure`,lt),c(`palette`,`Colors`,ot);export{nn as default};