import{i as e,r as t}from"./audio-CgCPTcQb.js";import{t as n}from"./mesh-C9wcCjMX.js";import{a as r,n as i,r as a,t as o}from"./webgl2-Ddm7xMPO.js";var s=2073600,c=128,l=512,u=128,d=512,f=512,p=4,m=.08,h=32,g=.86,_=1.04,v=1.36,ee=1.24,te=.092,ne=.1,re=1.32,y=0,b=1,x=2,ie=[1,.86,.74,.62],S=Math.PI*2,C=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),w=(e,t,n)=>e+(t-e)*n,ae=e=>e*e*(3-2*e),T=(e=0,t=1)=>e+Math.random()*(t-e),E=e=>e.toFixed(4),oe={res:1,outRes:1,cam:1,camR:1,camU:1,camF:1,colLow:1,colMid:1,colHigh:1,colCap:1,colWell:1,colAft:1,mus:1,mus2:1,fx:1,ph:1,waves:p},D={},O=0,k=`layout(std140) uniform U {
`;for(let[e,t]of Object.entries(oe))D[e]=O,O+=t*4,k+=t===1?`  vec4 ${e};\n`:`  vec4 ${e}[${t}];\n`;k+=`} u;
`;var A=k+`
#define NEAR ${E(m)}
#define FAR ${E(h)}
const float PI = 3.14159265;
const float TAU = 6.28318530;
const float R_WELL = ${E(g)};
const float R_RING_IN = ${E(_)};
const float R_RING_OUT = ${E(v)};
const float R_BAR_BASE = ${E(ee)};
const float BAR_Y = ${E(te)};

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
  float sig = max(s1.y, 1.6 / ${l}.0);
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
`,se=`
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
`,N=o+k+`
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
`,P=o+`
uniform sampler2D srcT;
uniform vec2 uDir;
void main() {
  vec2 px = uDir / vec2(textureSize(srcT, 0)) * 1.65;
  vec2 c = textureLod(srcT, vUv, 0.0).rg * 0.2270;
  c += (textureLod(srcT, vUv + px * 1.3846, 0.0).rg + textureLod(srcT, vUv - px * 1.3846, 0.0).rg) * 0.3162;
  c += (textureLod(srcT, vUv + px * 3.2308, 0.0).rg + textureLod(srcT, vUv - px * 3.2308, 0.0).rg) * 0.0703;
  fragColor = vec4(c, 0.0, 1.0);
}
`,ce=o+A+`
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
  float spokePhase = abs(fract(uA * float(${c}) + 0.5) - 0.5) * 2.0; // 0 at bar center, 1 between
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
  float spoke = abs(fract(uA * float(${c}) + 0.5) - 0.5) * 2.0;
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
  for (int i = 0; i < ${p}; i++) {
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

  float ang = u.camF.w + (float(id) + 0.5) / float(${c}) * TAU;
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
`,fe=A+`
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
  vec4 bL = textureLod(barT, vec2(uA - 1.0 / float(${c}), 0.25), 0.0);
  vec4 bR = textureLod(barT, vec2(uA + 1.0 / float(${c}), 0.25), 0.0);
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
`,pe=A+j+`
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
`,me=`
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
`,he=o+A+`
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
`,F=o+`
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
`,I=o+`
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
`,ge=o+A+`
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
`;function _e(){let e=new n,t=[[.85,.015],[.85,.095],[.885,.138],[1.028,.144],[_,.132],[1.095,.132],[1.11,.15],[1.3050000000000002,.15],[1.3450000000000002,.125],[v,.095],[v,.052],[1.318,.044],[1.318,.01],[.98,.01],[.85,.015]].reverse();e.lathe([0,0,0],t,128,y);let r=[[1.038,.134],[1.048,.156],[1.082,.156],[1.092,.134],[1.038,.134]].reverse();e.lathe([0,0,0],r,128,b);let i=[[1.338,.118],[1.354,.124],[1.366,.112],[1.364,.094],[1.346,.092],[1.338,.118]].reverse();e.lathe([0,0,0],i,128,b);let a=[[1.324,.014],[1.348,.018],[1.348,.044],[1.324,.048],[1.324,.014]].reverse();e.lathe([0,0,0],a,96,x);let o=[[-.016,0],[.016,0],[.02,.012],[.015,.046],[-.015,.046],[-.02,.012],[-.016,0]];for(let t=0;t<64;t++){let n=t/64*S,r=Math.cos(n),i=Math.sin(n),a=[-i,0,r],s=[0,1,0],c=1.2850000000000001,l=1.405,u=t%16==0,d=u?b:y,f=u?.125:.112;e.sweep([{p:[r*c,f,i*c],out:a,up:s},{p:[r*l,f-.014,i*l],out:a,up:s}],o,d,t/64)}return e}function ve(){let e=new n;return e.box([.5,0,0],[1,.072,.029],.007,0,0),e}var L={prism:{name:`prism`,low:[.1,.3,1],mid:[.02,.88,.86],high:[1,.34,.08],cap:[1,.84,.44],well:[.18,.95,1],afterglow:[.06,.42,.92],exposure:1.02,bloom:.26},argon:{name:`argon`,low:[.06,.38,1],mid:[.28,.82,1],high:[1,.56,.08],cap:[1,.88,.56],well:[.46,.88,1],afterglow:[.14,.48,.98],exposure:1.02,bloom:.25},neon:{name:`neon`,low:[.96,.06,.14],mid:[1,.36,.03],high:[.74,.14,1],cap:[1,.86,.46],well:[1,.66,.24],afterglow:[.92,.16,.08],exposure:1,bloom:.28},calm:{name:`calm`,low:[.04,.48,.64],mid:[.14,.84,.68],high:[.94,.74,.36],cap:[.96,.88,.64],well:[.3,.92,.78],afterglow:[.06,.46,.56],exposure:1,bloom:.22}},ye=[`prism`,`argon`,`neon`,`calm`],be={hero:{name:`hero`,pos:[0,3.8,4.25],look:[0,0,.05],focal:1.92,aperture:0,focusDist:5.7,orbitRate:.048,holdBeats:12,fitWidth:5.5,quietOk:!0},top:{name:`top`,pos:[0,5.25,.62],look:[0,0,0],focal:1.88,aperture:0,focusDist:5.3,orbitRate:.022,holdBeats:12,fitWidth:5.5,quietOk:!0},low:{name:`low`,pos:[0,.96,4.45],look:[0,.12,0],focal:2.08,aperture:.36,focusDist:3.35,orbitRate:.06,holdBeats:10,fitWidth:5.3,quietOk:!1},macro:{name:`macro`,pos:[1.5,.64,2.38],look:[.42,.1,1.12],focal:2.32,aperture:.56,focusDist:1.72,orbitRate:.045,holdBeats:8,fitWidth:3,quietOk:!1},orbit:{name:`orbit`,pos:[2.65,2.45,3.6],look:[0,.04,.04],focal:1.92,aperture:.16,focusDist:4.6,orbitRate:.16,holdBeats:12,fitWidth:5.5,quietOk:!0}},xe=[`hero`,`top`,`low`,`macro`,`orbit`],Se=[`stereo`,`crown`,`lissajous`];function Ce(e,t){return[e[0]-t[0],e[1]-t[1],e[2]-t[2]]}function we(e,t){return[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]]}function Te(e){let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]}function R(e,t,n){return[w(e[0],t[0],n),w(e[1],t[1],n),w(e[2],t[2],n)]}function Ee(e,t){let n=Math.cos(t),r=Math.sin(t);return[e[0]*n-e[2]*r,e[1],e[0]*r+e[2]*n]}function De(e){let t=new Uint8Array(262144),n=324508639,r=()=>(n=Math.imul(n,1664525)+0x3c6ef35f>>>0,n>>>24&255);for(let e=0;e<t.length;e++)t[e]=r();let i=e.createTexture();return e.bindTexture(e.TEXTURE_2D,i),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA8,256,256),e.texSubImage2D(e.TEXTURE_2D,0,0,0,256,256,e.RGBA,e.UNSIGNED_BYTE,t),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.REPEAT),i}var z=async({container:n})=>{let o=await r(n,`circular`,{beam:{vs:M,fs:se},phosphor:{fs:N,textures:[`beamT`,`prevT`]},wellBlur:{fs:P,textures:[`srcT`]},stage:{fs:ce,textures:[`barT`,`wellAccT`,`wellGlowT`,`noiseT`]},chassis:{vs:le,fs:ue,textures:[`barT`,`noiseT`]},rod:{vs:de,fs:fe,textures:[`barT`]},spark:{vs:pe,fs:me},dof:{fs:he,textures:[`sceneT`]},down:{fs:F,textures:[`srcT`]},up:{fs:I,textures:[`lowerT`,`sameT`]},final:{fs:ge,screen:!0,textures:[`sceneT`,`dofT`,`bloomT`,`noiseT`]}},O);if(!o.ok)return o.notice;let{gl:m,canvas:h,prog:g,ubo:_,passes:v}=o,y=_.data,b=new URLSearchParams(window.location.search),x=xe.includes(b.get(`shot`))?b.get(`shot`):null,E=ye.includes(b.get(`palette`))?b.get(`palette`):null,oe=Se.includes(b.get(`mode`))?b.get(`mode`):null,k=b.get(`drop`)===`1`,A=De(m),j=new Float32Array(1024),z=m.createTexture();m.bindTexture(m.TEXTURE_2D,z),m.texImage2D(m.TEXTURE_2D,0,m.RGBA16F,c,2,0,m.RGBA,m.FLOAT,j),m.texParameteri(m.TEXTURE_2D,m.TEXTURE_MIN_FILTER,m.LINEAR),m.texParameteri(m.TEXTURE_2D,m.TEXTURE_MAG_FILTER,m.LINEAR),m.texParameteri(m.TEXTURE_2D,m.TEXTURE_WRAP_S,m.REPEAT),m.texParameteri(m.TEXTURE_2D,m.TEXTURE_WRAP_T,m.CLAMP_TO_EDGE);function Oe(e){let t=m.createBuffer(),n=m.createBuffer(),r=m.createBuffer();return{vao:v.vertexArray(()=>{m.bindBuffer(m.ARRAY_BUFFER,t),m.bufferData(m.ARRAY_BUFFER,new Float32Array(e.pos),m.STATIC_DRAW),m.enableVertexAttribArray(0),m.vertexAttribPointer(0,4,m.FLOAT,!1,0,0),m.bindBuffer(m.ARRAY_BUFFER,n),m.bufferData(m.ARRAY_BUFFER,new Float32Array(e.nrm),m.STATIC_DRAW),m.enableVertexAttribArray(1),m.vertexAttribPointer(1,4,m.FLOAT,!1,0,0),m.bindBuffer(m.ELEMENT_ARRAY_BUFFER,r),m.bufferData(m.ELEMENT_ARRAY_BUFFER,new Uint32Array(e.idx),m.STATIC_DRAW)}),count:e.idx.length,dispose(){m.deleteBuffer(t),m.deleteBuffer(n),m.deleteBuffer(r)}}}let ke=Oe(_e()),Ae=Oe(ve()),B=new Float32Array(d*8),je=m.createBuffer(),Me=v.vertexArray(()=>{m.bindBuffer(m.ARRAY_BUFFER,je),m.bufferData(m.ARRAY_BUFFER,B.byteLength,m.DYNAMIC_DRAW),m.enableVertexAttribArray(0),m.vertexAttribPointer(0,4,m.FLOAT,!1,32,0),m.vertexAttribDivisor(0,1),m.enableVertexAttribArray(1),m.vertexAttribPointer(1,4,m.FLOAT,!1,32,16),m.vertexAttribDivisor(1,1)}),V=new Float32Array(f*12),Ne=m.createBuffer(),Pe=v.vertexArray(()=>{m.bindBuffer(m.ARRAY_BUFFER,Ne),m.bufferData(m.ARRAY_BUFFER,V.byteLength,m.DYNAMIC_DRAW),m.enableVertexAttribArray(0),m.vertexAttribPointer(0,4,m.FLOAT,!1,48,0),m.vertexAttribDivisor(0,1),m.enableVertexAttribArray(1),m.vertexAttribPointer(1,4,m.FLOAT,!1,48,16),m.vertexAttribDivisor(1,1),m.enableVertexAttribArray(2),m.vertexAttribPointer(2,4,m.FLOAT,!1,48,32),m.vertexAttribDivisor(2,1)}),Fe=i(m,l,l,`r16f`),Ie=i(m,l,l,`rg16f`),Le=i(m,l,l,`rg16f`),Re=i(m,u,u,`rg16f`),ze=i(m,u,u,`rg16f`),H=null,U=null,Be=null,Ve=0,He=0,Ue=0,W=1280,G=720,We=1;function K(){if(H){a(m,H.sceneT),m.deleteRenderbuffer(H.depthRb),a(m,H.dofT);for(let e of H.bloomDown)a(m,e);for(let e of H.bloomUp)a(m,e);H=null}}function Ge(){K();let e=Math.max(2,Math.round(W*We)),t=Math.max(2,Math.round(G*We)),n=Math.min(1,Math.sqrt(s/Math.max(1,e*t))),r=Math.max(2,Math.round(e*n)),a=Math.max(2,Math.round(t*n));h.width=r,h.height=a;let o=ie[He],c=Math.max(2,Math.round(r*o)),l=Math.max(2,Math.round(a*o)),u=i(m,c,l,`rgba16f`),d=m.createRenderbuffer();m.bindRenderbuffer(m.RENDERBUFFER,d),m.renderbufferStorage(m.RENDERBUFFER,m.DEPTH_COMPONENT24,c,l),m.bindFramebuffer(m.FRAMEBUFFER,u.fbo),m.framebufferRenderbuffer(m.FRAMEBUFFER,m.DEPTH_ATTACHMENT,m.RENDERBUFFER,d),m.bindFramebuffer(m.FRAMEBUFFER,null);let f=i(m,Math.max(2,c>>1),Math.max(2,l>>1),`rgba16f`),p=[],g=[],_=Math.max(2,c>>1),v=Math.max(2,l>>1);for(let e=0;e<5;e++)p.push(i(m,_,v,`rgba16f`)),e<4&&g.push(i(m,_,v,`rgba16f`)),_=Math.max(2,_>>1),v=Math.max(2,v>>1);H={sceneT:u,depthRb:d,dofT:f,bloomDown:p,bloomUp:g}}let Ke=new Float32Array(c),qe=new Float32Array(c),Je=new Float32Array(c),Ye=new Float32Array(c),Xe=new Float32Array(c),Ze=new Float32Array(c),Qe=new Float32Array(64),$e=new Float32Array(64),et=new Int32Array(64),tt=new Int32Array(64),nt=new Float32Array(64),rt=24e3;for(let e=0;e<64;e++){let t=45*(14e3/45)**(e/64),n=45*(14e3/45)**((e+1)/64),r=Math.max(1,Math.floor(t/rt*1024)),i=Math.max(r+1,Math.min(1023,Math.ceil(n/rt*1024)));et[e]=r,tt[e]=i,nt[e]=.84+.34*(e/63)**.75}let it=Array.from({length:f},()=>({x:0,y:0,z:0,vx:0,vy:0,vz:0,life:0,maxLife:1,size:.02,r:1,g:1,b:1,energy:0})),at=0,ot=Array.from({length:p},()=>({r:1.2,age:10,strength:0,hueBias:0})),st=0,ct=0,lt=0,ut=0,dt=0,q=0,J=0,ft=0,pt=0,mt=0,ht=0,gt=0,_t=0,vt=0,yt=0,Y=0,bt=0,xt=0,St=0,Ct=0,wt=!1,X=0,Tt=0,Et=0,Dt=k?.5:-1,Z=x??`hero`,Q=E??`prism`,Ot=oe??`stereo`,kt=0,At=0,$={low:[...L[Q].low],mid:[...L[Q].mid],high:[...L[Q].high],cap:[...L[Q].cap],well:[...L[Q].well],afterglow:[...L[Q].afterglow],exposure:L[Q].exposure,bloom:L[Q].bloom};function jt(e){let t=ae(C(e*2)),n=ae(C((e-.5)*2));return R(R($.low,$.mid,t),$.high,n)}function Mt(e,t,n,r){let i=it[at];at=(at+1)%f;let a=lt+(e+.5)/c*S+T(-.015,.015),o=Math.cos(a),s=Math.sin(a),l=ee+t+.03,u=T(.85,2.35)*(.7+.65*r);i.x=o*l,i.y=te+T(-.01,.03),i.z=s*l,i.vx=o*u+T(-.18,.18),i.vy=T(.35,1.35)*(.65+.5*r),i.vz=s*u+T(-.18,.18),i.maxLife=T(.45,1.15),i.life=i.maxLife,i.size=T(.014,.032)*(.85+.35*r);let d=jt(n);i.r=w(d[0],$.cap[0],.35),i.g=w(d[1],$.cap[1],.35),i.b=w(d[2],$.cap[2],.35),i.energy=T(2.2,4.8)*(.7+.7*r)}function Nt(e,t=0){let n=ot[st];st=(st+1)%p,n.r=1.31,n.age=0,n.strength=e,n.hueBias=t}function Pt(e){Tt=1,X=0,wt=!1,Et=8.5,J=1,pt+=7.5,Nt(1.55,.75);for(let t=0;t<56;t++){let n=Math.floor(t/56*c);Mt(n,ne+Ke[n]*re,j[n*4+2],1.35*C(e,.5,1.5))}x||(Z=Z===`low`?`hero`:`low`,kt=0,ut=T(-.25,.25)),E||(Q=Q===`neon`?`prism`:`neon`)}function Ft(){if(x)return;let e=xe.filter(e=>e!==Z&&(bt<.5||be[e].quietOk));Z=e[Math.floor(Math.random()*e.length)]??`hero`,kt=0,ut=T(-.35,.35)}function It(){oe||(Ot=Se[(Se.indexOf(Ot)+1)%Se.length]),E||(Q=bt>.55?`calm`:yt>.42&&_t>.45?`neon`:vt>_t*.95?`argon`:`prism`)}function Lt(e,t){let n=e.waveformFloat({fftSize:1024}),r=n.length,i=e.stereo(),a=e.silent||Y<.03,o=0,s=(e,t,n,r,i,a)=>{if(o>=d)return;let s=o*8;B[s]=e,B[s+1]=t,B[s+2]=n,B[s+3]=r,B[s+4]=i,B[s+5]=a,B[s+6]=0,B[s+7]=0,o++},c=C(t,.2,2.2)*(.82+.22*mt+.16*J),l=.0085+.003*J,u=(.011+.014*Y+.012*J)*(a?.65:1);if(a){let e=.46+.025*Math.sin(q*1.4);for(let t=0;t<96;t++){let n=t/96*S+q*.2,r=(t+1)/96*S+q*.2,i=e+.018*Math.sin(n*3+q),a=e+.018*Math.sin(r*3+q);s(Math.cos(n)*i,Math.sin(n)*i,Math.cos(r)*a,Math.sin(r)*a,.009,.008)}return o}if(Ot===`stereo`){let e=0,t=Math.min(r-260,512);for(let r=1;r<t;r++)if(n[r-1]<=0&&n[r]>0&&n[r+2]>n[r-1]){e=r;break}let i=0,a=0;for(let t=0;t<=220;t++){let r=t/220,o=(r*2-1)*.8,d=Math.sin(r*Math.PI),f=C((n[e+t]??0)*1.05*c*d**.45,-.72,.72);t>0&&s(i,a,o,f,u*(.65+.55*d),l),i=o,a=f}let o=.66+.04*J;for(let e=0;e<64;e++){let t=e/64*S,n=(e+1)/64*S;s(Math.cos(t)*o,Math.sin(t)*o,Math.cos(n)*o,Math.sin(n)*o,.0045+.006*J,.0075)}}else if(Ot===`crown`){let e=.5+.07*_t+.06*J,t=0,r=0;for(let i=0;i<=256;i++){let a=i%256,o=n[a]??0;if(a<32){let e=a/32;o=w(n[256+a]??o,o,e)}let d=a/256*S+q*.18,f=C(e+o*.42*c,.14,.84),p=Math.cos(d)*f,m=Math.sin(d)*f;i>0&&s(t,r,p,m,u*.95,l),t=p,r=m}}else{let e=i.left,t=i.right,n=Math.min(e.length,t.length),r=0;for(let i=0;i<Math.min(64,n);i++)r+=Math.abs(e[i]-t[i]);let a=r<.001,o=0,d=0;for(let r=0;r<=320;r++){let i=(e[r%n]??0)*1.15*c,f=(a?e[(r+18)%n]??0:t[r%n]??0)*1.15*c,p=a?i:(i-f)*.7071,m=a?f:(i+f)*.7071,h=Math.hypot(p,m),g=h>.8?.8/h:1,_=p*g,v=m*g;r>0&&s(o,d,_,v,u*.85,l*.92),o=_,d=v}}return o}return o.instance({resize(e,t,n){W=Math.max(1,e),G=Math.max(1,t),We=Math.min(2,Math.max(1,n)),Ge()},frame({audio:n,settings:r,dt:i,time:a}){let o=Math.min(i,1/24),s=C(r.sensitivity,.1,3),l=C(r.speed,.1,3),u=C(r.scale,.5,3),d=C((n.bands.sub*.65+n.bands.bass*.55)*s,0,1.4),ee=C((n.bands.lowMid*.45+n.bands.mid*.65)*s,0,1.4),te=C((n.bands.highMid*.55+n.bands.treble*.65)*s,0,1.4),b=C(n.level.rms*2.1*s,0,1.3),x=1-Math.exp(-o*12),ae=1-Math.exp(-o*3.5);_t+=(d-_t)*x,vt+=(ee-vt)*x,yt+=(te-yt)*x,Y+=(b-Y)*ae,xt=n.silent||n.beat.confidence<.28&&Y<.22?Math.min(12,xt+o):Math.max(0,xt-o*2.5);let oe=n.silent?1:xt>4?.72:0;bt+=(oe-bt)*(1-Math.exp(-o*1.4)),St+=(n.level.rms-St)*(1-Math.exp(-o/.3)),Ct+=(n.level.rms-Ct)*(1-Math.exp(-o/6)),Et=Math.max(0,Et-o),a>4&&Et<=0&&Ct>.02&&n.beat.confidence>=.42?St/Math.max(Ct,.01)>1.65&&St>.14?(wt=!0,X=Math.min(1,X+o*1.8)):X*=Math.exp(-o*2.5):X*=Math.exp(-o*3),k&&(Dt-=o,Dt<=0&&(Pt(s),Dt=4.2));let O=t(n),M=e(n);if(O){let e=C(M*(.75+.35*s),0,1.35);J=Math.max(J,e),pt+=e*5.2,Nt(.55+.85*e,e>.5?.45:0),M>=.5&&(kt++,At++,wt?Pt(s):(kt>=be[Z].holdBeats&&Ft(),At>0&&At%32==0&&It()))}if(n.onsets.kick.hit&&!O){let e=C(n.onsets.kick.strength*.65*s,0,.9);pt+=e*2.4,J=Math.max(J,e*.55)}if(n.onsets.snare.hit){let e=C(n.onsets.snare.strength*(.7+.35*s),0,1.25);mt=Math.max(mt,e),ht=lt+T(0,S)}if(n.onsets.hat.hit){let e=C(n.onsets.hat.strength*(.65+.35*s),0,1.2);gt=Math.max(gt,e);for(let t=0;t<10;t++){let t=Math.floor(Math.random()*c);Ze[t]=Math.max(Ze[t],e*T(.6,1))}}J*=Math.exp(-o/.135),mt*=Math.exp(-o/.17),gt*=Math.exp(-o/.085),Tt*=Math.exp(-o/.42);let se=-420*ft-24*pt;pt+=se*o,ft=C(ft+pt*o,-.35,1),lt=(lt+o*l*(.08+.16*vt+.1*J))%S,ut=(ut+o*l*be[Z].orbitRate*(.75+.45*Y))%S,dt=(dt+o*l*(.45+.25*Y))%S,q=(q+o*l*(.7+.5*vt))%S;for(let e of ot)e.strength>.004&&(e.age+=o,e.r+=o*(3.4+2.2*l),e.strength*=Math.exp(-o/.58));let N=L[E??(bt>.65?`calm`:Q)],P=1-Math.exp(-o*2.2);$.low=R($.low,N.low,P),$.mid=R($.mid,N.mid,P),$.high=R($.high,N.high,P),$.cap=R($.cap,N.cap,P),$.well=R($.well,N.well,P),$.afterglow=R($.afterglow,N.afterglow,P),$.exposure=w($.exposure,N.exposure,P),$.bloom=w($.bloom,N.bloom,P);let ce=n.spectrum({fftSize:2048,smoothing:.68}),le=0;for(let e=0;e<64;e++){let t=0,n=0,r=et[e],i=tt[e];for(let e=r;e<i;e++){let r=ce[e];t+=r,r>n&&(n=r)}let a=C(((t/Math.max(1,i-r)*.62+n*.38)/255*nt[e]*s-.14)/.86,0,1.3);$e[e]=C(a**2.05,0,1.1),le+=$e[e]}le/=64;for(let e=0;e<64;e++){let t=$e[Math.max(0,e-1)],n=$e[e],r=$e[Math.min(63,e+1)],i=t*.18+n*.64+r*.18,a=Math.max(0,i-le*.32)*1.28;Qe[e]=C(w(i,a,.65),0,1.12)}let ue=1-Math.exp(-o*28),de=1-Math.exp(-o*8.5),fe=0,pe=0;for(let e=0;e<c;e++){let t=(e-32+c)%c,r;if(Ot===`crown`){let e=t%32,n=e<16?e:31-e;r=Math.min(63,Math.floor(n/15*63))}else r=t<64?t:127-t;let i=r/63,a=C(Qe[r]*(1-.35*X)+(n.silent?0:.025*J),0,1.15),s=Ke[e];Ke[e]=s+(a-s)*(a>s?ue:de);let l=Ke[e];l>pe&&(pe=l,fe=e);let u=ne+l*re*(1+.14*J+.28*Tt),d=u+.042;d>=qe[e]?(qe[e]=d,Je[e]=.24,Ye[e]=0):Je[e]>0?Je[e]-=o:(Ye[e]+=2.35*o,qe[e]=Math.max(d,qe[e]-Ye[e]*o));let f=Math.max(0,a-s);Xe[e]=Math.max(Xe[e]*Math.exp(-o/.11),C(f*3.2+(O?M*.45*l:0),0,1.2)),Ze[e]*=Math.exp(-o/.09);let p=e*4;j[p]=u,j[p+1]=l,j[p+2]=i,j[p+3]=Xe[e];let m=(c+e)*4;j[m]=qe[e],j[m+1]=C(.14+(qe[e]-ne)/re*.95+Xe[e]*.35,.12,1.35),j[m+2]=Ye[e],j[m+3]=Ze[e]}if(O&&M>.22&&!n.silent){let e=Math.floor(6+M*14*C(s,.5,1.5));for(let t=0;t<e;t++){let e=(fe+Math.floor(T(-18,18))+c)%c;Ke[e]>.18&&Mt(e,j[e*4],j[e*4+2],M)}}if(n.onsets.snare.hit&&!n.silent)for(let e=0;e<8;e++){let e=Math.floor(T(0,c));j[e*4+2]>.35&&Ke[e]>.16&&Mt(e,j[e*4],j[e*4+2],n.onsets.snare.strength)}let me=0;for(let e=0;e<f;e++){let t=it[e];if(t.life<=0||(t.life-=o*l,t.life<=0))continue;t.vy-=2.4*o;let n=Math.exp(-o*1.15);t.vx*=n,t.vz*=n,t.x+=t.vx*o*l,t.y+=t.vy*o*l,t.z+=t.vz*o*l,t.y<.012&&(t.y=.012,t.vy=Math.abs(t.vy)*.35);let r=me*12;V[r]=t.x,V[r+1]=t.y,V[r+2]=t.z,V[r+3]=t.size,V[r+4]=t.vx,V[r+5]=t.vy,V[r+6]=t.vz,V[r+7]=C(t.life/t.maxLife,0,1),V[r+8]=t.r,V[r+9]=t.g,V[r+10]=t.b,V[r+11]=t.energy,me++}if(Ve+=i,U){if(m.clientWaitSync(U,0,0)===m.TIMEOUT_EXPIRED)return;m.deleteSync(U),U=null}Ve>.036&&He<ie.length-1?++Ue>28&&(He++,Ue=0,Ge()):Ve<.022&&Ue>0&&Ue--;let he=Ve;Ve=0,ct++,H||Ge();let F=H;m.bindTexture(m.TEXTURE_2D,z),m.texSubImage2D(m.TEXTURE_2D,0,0,0,c,2,m.RGBA,m.FLOAT,j);let I=be[Z],ge=F.sceneT.w/F.sceneT.h,_e=Ee(I.pos,ut),ve=Z===`macro`?Ee(I.look,ut):I.look,ye=u>=1?u**.58:u**.85,xe=ge<1?Math.max(ge,.52):1,Se=I.focal*xe*ye,De=Math.sin(dt)*.06,Oe=Math.cos(dt*.73)*.035+ft*.025,W=[_e[0]+De,Math.max(.28,_e[1]+Oe),_e[2]],G=Te(Ce(ve,W)),K=Te(we(G,Math.abs(G[1])>.96?[0,0,-1]:[0,1,0])),rt=we(K,G),at=r.hueShift*Math.PI/180,st=Math.cos(at),jt=Math.sin(at);y[D.res]=F.sceneT.w,y[D.res+1]=F.sceneT.h,y[D.res+2]=ge,y[D.res+3]=ct,y[D.outRes]=h.width,y[D.outRes+1]=h.height,y[D.outRes+2]=a,y[D.outRes+3]=We,y[D.cam]=W[0],y[D.cam+1]=W[1],y[D.cam+2]=W[2],y[D.cam+3]=Se,y[D.camR]=K[0],y[D.camR+1]=K[1],y[D.camR+2]=K[2],y[D.camR+3]=I.focusDist,y[D.camU]=rt[0],y[D.camU+1]=rt[1],y[D.camU+2]=rt[2],y[D.camU+3]=I.aperture,y[D.camF]=G[0],y[D.camF+1]=G[1],y[D.camF+2]=G[2],y[D.camF+3]=lt,y[D.colLow]=$.low[0],y[D.colLow+1]=$.low[1],y[D.colLow+2]=$.low[2],y[D.colLow+3]=$.exposure,y[D.colMid]=$.mid[0],y[D.colMid+1]=$.mid[1],y[D.colMid+2]=$.mid[2],y[D.colMid+3]=$.bloom+.16*Tt,y[D.colHigh]=$.high[0],y[D.colHigh+1]=$.high[1],y[D.colHigh+2]=$.high[2],y[D.colHigh+3]=st,y[D.colCap]=$.cap[0],y[D.colCap+1]=$.cap[1],y[D.colCap+2]=$.cap[2],y[D.colCap+3]=jt,y[D.colWell]=$.well[0],y[D.colWell+1]=$.well[1],y[D.colWell+2]=$.well[2],y[D.colWell+3]=Tt,y[D.colAft]=$.afterglow[0],y[D.colAft+1]=$.afterglow[1],y[D.colAft+2]=$.afterglow[2],y[D.colAft+3]=.025+.06*Y,y[D.mus]=J,y[D.mus+1]=ft,y[D.mus+2]=mt,y[D.mus+3]=gt,y[D.mus2]=_t,y[D.mus2+1]=vt,y[D.mus2+2]=yt,y[D.mus2+3]=Y,y[D.fx]=ht,y[D.fx+1]=X,y[D.fx+2]=Tt,y[D.fx+3]=bt,y[D.ph]=Math.exp(-he/.022),y[D.ph+1]=Math.exp(-he/.095),y[D.ph+2]=.32,y[D.ph+3]=.036;for(let e=0;e<p;e++){let t=D.waves+e*4;y[t]=ot[e].r,y[t+1]=ot[e].age,y[t+2]=ot[e].strength,y[t+3]=ot[e].hueBias}_.upload();let Rt=Lt(n,s);Rt>0&&(m.bindBuffer(m.ARRAY_BUFFER,je),m.bufferSubData(m.ARRAY_BUFFER,0,B.subarray(0,Rt*8))),v.drawInstanced(Fe,g.beam,Me,6,Rt,{clear:!0,additive:!0}),v.draw(Le,g.phosphor,[Fe.tex,Ie.tex]),[Ie,Le]=[Le,Ie],v.use(g.wellBlur),m.uniform2f(g.wellBlur.loc(`uDir`),1,0),v.draw(Re,g.wellBlur,[Ie.tex]),m.uniform2f(g.wellBlur.loc(`uDir`),0,1),v.draw(ze,g.wellBlur,[Re.tex]),m.bindFramebuffer(m.FRAMEBUFFER,F.sceneT.fbo),m.viewport(0,0,F.sceneT.w,F.sceneT.h),m.clearDepth(1),m.clear(m.DEPTH_BUFFER_BIT),m.enable(m.DEPTH_TEST),m.depthFunc(m.ALWAYS),m.depthMask(!0),v.draw(F.sceneT,g.stage,[z,Ie.tex,ze.tex,A]),m.depthFunc(m.LESS),m.enable(m.CULL_FACE),m.frontFace(m.CW),m.cullFace(m.BACK),v.use(g.chassis),m.activeTexture(m.TEXTURE0),m.bindTexture(m.TEXTURE_2D,z),m.activeTexture(m.TEXTURE1),m.bindTexture(m.TEXTURE_2D,A),m.bindVertexArray(ke.vao),m.drawElements(m.TRIANGLES,ke.count,m.UNSIGNED_INT,0),v.use(g.rod),m.activeTexture(m.TEXTURE0),m.bindTexture(m.TEXTURE_2D,z),m.bindVertexArray(Ae.vao),m.uniform1f(g.rod.loc(`uMode`),0),m.drawElementsInstanced(m.TRIANGLES,Ae.count,m.UNSIGNED_INT,0,c),m.uniform1f(g.rod.loc(`uMode`),1),m.drawElementsInstanced(m.TRIANGLES,Ae.count,m.UNSIGNED_INT,0,c),m.disable(m.CULL_FACE),me>0&&(m.bindBuffer(m.ARRAY_BUFFER,Ne),m.bufferSubData(m.ARRAY_BUFFER,0,V.subarray(0,me*12)),m.depthMask(!1),m.enable(m.BLEND),m.blendFunc(m.ONE,m.ONE),v.use(g.spark),m.bindVertexArray(Pe),m.drawArraysInstanced(m.TRIANGLES,0,6,me),m.disable(m.BLEND),m.depthMask(!0)),m.disable(m.DEPTH_TEST);let zt=I.aperture>.01;zt&&v.draw(F.dofT,g.dof,[F.sceneT.tex]),v.use(g.down);let Bt=F.sceneT.tex;for(let e=0;e<F.bloomDown.length;e++)m.uniform1f(g.down.loc(`uThreshold`),e===0?1.12:0),v.draw(F.bloomDown[e],g.down,[Bt]),Bt=F.bloomDown[e].tex;let Vt=F.bloomDown[F.bloomDown.length-1].tex;for(let e=F.bloomUp.length-1;e>=0;e--)v.draw(F.bloomUp[e],g.up,[Vt,F.bloomDown[e].tex]),Vt=F.bloomUp[e].tex;v.use(g.final),m.uniform1f(g.final.loc(`uUseDof`),+!!zt),v.draw(null,g.final,[F.sceneT.tex,F.dofT.tex,F.bloomUp[0].tex,A]),U=Be,Be=m.fenceSync(m.SYNC_GPU_COMMANDS_COMPLETE,0)},dispose(){U&&m.deleteSync(U),Be&&m.deleteSync(Be),K(),a(m,Fe),a(m,Ie),a(m,Le),a(m,Re),a(m,ze),m.deleteTexture(A),m.deleteTexture(z),ke.dispose(),Ae.dispose(),m.deleteBuffer(je),m.deleteBuffer(Ne)}})};export{z as default};