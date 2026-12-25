import{t as e}from"./shots-j3XGsknx.js";import{i as t,r as n,t as r}from"./audio-CJlcJ_wn.js";import{a as i,i as a,n as o,r as s,t as c}from"./webgl2-dIQP40bx.js";import{t as l}from"./options-B0yfKLTx.js";var u=2073600,d=57600,f=230400,ee=57600,p=128,m=16384,h=64,g=14,_=124,v=[[1,1],[.86,.78],[.74,.56],[.62,.35]],y=[`vortex`,`tunnel`,`incense`,`jets`],b=[`wide`,`macro`,`low`,`drift`],te=[{name:`amber`,key:[1,.5,.14],rim:[.14,.66,1],smokeA:[1,.8,.62],smokeB:[.64,.86,1],exposure:1.05,bloom:.3},{name:`ember`,key:[1,.38,.05],rim:[.24,.96,.22],smokeA:[1,.74,.46],smokeB:[.58,.98,.56],exposure:1.02,bloom:.3},{name:`sodium`,key:[1,.62,.1],rim:[.3,.38,1],smokeA:[1,.84,.58],smokeB:[.68,.74,1],exposure:1.05,bloom:.28},{name:`neon`,key:[1,.18,.48],rim:[.06,.9,.84],smokeA:[1,.68,.82],smokeB:[.62,.98,.96],exposure:1.04,bloom:.3},{name:`silver`,key:[.98,.96,.92],rim:[.58,.74,.96],smokeA:[.95,.95,.95],smokeB:[.8,.88,.98],exposure:1.06,bloom:.26}],x=`
layout(std140) uniform U {
  vec4 res;          // renderW, renderH, aspect, time
  vec4 world;        // worldW, worldH, invVelW, invVelH
  vec4 dyeRes;       // invDyeW, invDyeH, invTrW, invTrH
  vec4 sim;          // simDt, vortStrength, buoyancy, dissipation
  vec4 cam;          // panX, panY, zoom, tiltAngle
  vec4 obs;          // obsX, obsY, obsRadius, obsSpin
  vec4 keyLight;     // posX, posY, aimAngle, coneCos
  vec4 rimLight;     // posX, posY, aimAngle, coneCos
  vec4 keyCol;       // r, g, b, intensity
  vec4 rimCol;       // r, g, b, intensity
  vec4 smokeColA;    // r, g, b, exposure
  vec4 smokeColB;    // r, g, b, bloomAmt
  vec4 audio0;       // beatPulse, snarePulse, hatPulse, bass
  vec4 audio1;       // mid, treble, level, waveAmp
  vec4 fx;           // hueCos, hueSin, frameIdx, hazeAmt
  vec4 modeInfo;     // modeIdx, dropFlash, scaleFactor, moteSpeed
  vec4 shearPos;     // x, y, dirX, dirY
  vec4 shearPar;     // width, force, dyeAmt, pigment
  vec4 dropRing;     // cx, cy, radius, force
  vec4 emitPos[4];   // x, y, dirX, dirY
  vec4 emitPar[4];   // radius, velMag, dyeAmt, pigment
  vec4 emitExtra[4]; // temp, wispRatio, wavePhase, active
} u;
`,S=`
vec2 uvToWorld(vec2 uv) { return (uv - 0.5) * u.world.xy; }
vec2 worldToUv(vec2 p) { return p / u.world.xy + 0.5; }
vec2 safeNorm(vec2 v) { float l = length(v); return l > 1e-4 ? v / l : vec2(1.0, 0.0); }

float obsSdf(vec2 p) {
  if (u.obs.z <= 0.001) return 10.0;
  return length(p - u.obs.xy) - u.obs.z;
}

/** Luminance-preserving RGB hue rotation around the (1,1,1) axis. */
vec3 hueRotate(vec3 c, float ca, float sa) {
  const vec3 k = vec3(0.57735027);
  return max(vec3(0.0), c * ca + cross(k, c) * sa + k * dot(k, c) * (1.0 - ca));
}

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 hash23(vec3 p3) {
  p3 = fract(p3 * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

/** Theatrical Fresnel light cone intensity at world point p. */
float coneMask(vec2 p, vec4 lt, float sharpness) {
  vec2 d = p - lt.xy;
  float dist = length(d);
  vec2 dir = d / max(dist, 1e-4);
  vec2 aim = vec2(cos(lt.z), sin(lt.z));
  float cs = dot(dir, aim);
  float cone = smoothstep(lt.w, min(0.999, lt.w + sharpness), cs);
  // Crisp theatrical Fresnel hot-spot + barn-door edge roll-off
  float core = smoothstep(lt.w + sharpness * 0.35, 0.996, cs);
  float atten = 1.0 / (0.55 + dist * dist * 0.88);
  return (cone * 0.65 + core * 0.45) * atten;
}
`,ne=c+x+S+`
uniform sampler2D velT;
void main() {
  vec2 px = u.world.zw;
  float vR = textureLod(velT, vUv + vec2(px.x, 0.0), 0.0).y;
  float vL = textureLod(velT, vUv - vec2(px.x, 0.0), 0.0).y;
  float vD = textureLod(velT, vUv + vec2(0.0, px.y), 0.0).x;
  float vU = textureLod(velT, vUv - vec2(0.0, px.y), 0.0).x;
  float h = u.world.x * px.x;
  float curl = (vR - vL - (vD - vU)) / max(2.0 * h, 1e-4);
  fragColor = vec4(curl, 0.0, 0.0, 1.0);
}
`,re=c+x+S+`
uniform sampler2D velT;
uniform sampler2D curlT;
uniform sampler2D dyeT;
uniform sampler2D audioT;

void main() {
  vec2 p = uvToWorld(vUv);
  float sd = obsSdf(p);
  if (sd < 0.0) {
    // Solid obstacle interior: zero velocity (no-slip)
    fragColor = vec4(0.0);
    return;
  }

  float dt = u.sim.x;
  vec2 vel0 = textureLod(velT, vUv, 0.0).xy;
  // Midpoint semi-Lagrangian backtrace
  vec2 midUv = vUv - (vel0 * 0.5 * dt) / u.world.xy;
  vec2 velMid = textureLod(velT, clamp(midUv, 0.001, 0.999), 0.0).xy;
  vec2 backUv = vUv - (velMid * dt) / u.world.xy;
  vec2 v = textureLod(velT, clamp(backUv, 0.001, 0.999), 0.0).xy;

  // Mild viscous damping (keeps motion silky without stalling)
  v *= exp(-dt * 0.24);

  // Vorticity confinement (restores fine curling energy)
  vec2 px = u.world.zw;
  float cL = abs(textureLod(curlT, vUv - vec2(px.x, 0.0), 0.0).r);
  float cR = abs(textureLod(curlT, vUv + vec2(px.x, 0.0), 0.0).r);
  float cU = abs(textureLod(curlT, vUv - vec2(0.0, px.y), 0.0).r);
  float cD = abs(textureLod(curlT, vUv + vec2(0.0, px.y), 0.0).r);
  float cC = textureLod(curlT, vUv, 0.0).r;
  vec2 grad = vec2(cR - cL, cD - cU);
  float gLen = length(grad);
  if (gLen > 1e-4) {
    vec2 N = grad / gLen;
    float h = u.world.x * px.x;
    // Verified for y-down: (N.y * curl, -N.x * curl) amplifies vortex spin
    v += vec2(N.y * cC, -N.x * cC) * (u.sim.y * h * dt);
  }

  // Thermal buoyancy (y-down: hot smoke rises in -y, heavy cool fog settles faintly)
  vec4 dye = textureLod(dyeT, vUv, 0.0);
  float temp = dye.b;
  float dense = dye.r;
  v.y += (-u.sim.z * temp + 0.025 * dense) * dt;

  // Gentle ambient tunnel breeze in wind-tunnel mode
  if (abs(u.modeInfo.x - 1.0) < 0.25) {
    vec2 windDir = u.res.z >= 1.0 ? vec2(1.0, 0.0) : vec2(0.0, -1.0);
    float windTarget = (0.34 + 0.28 * u.audio0.w + 0.22 * u.audio0.x) * u.modeInfo.z;
    v += (windDir * windTarget - v * abs(windDir)) * (dt * 1.15);
  }

  // Subtle hat micro-vorticity ripples along active shear edges
  if (u.audio0.z > 0.02) {
    float edge = smoothstep(0.04, 0.45, dense + dye.g);
    float ang = sin(p.x * 29.0 + u.res.w * 4.7) * cos(p.y * 29.0 - u.res.w * 3.9);
    v += vec2(cos(ang * 6.283), sin(ang * 6.283)) * (edge * u.audio0.z * 0.55 * dt);
  }

  // Active audio nozzles (with vortex-ring dipole shear at edges + waveform deflection)
  for (int i = 0; i < 4; i++) {
    vec4 ex = u.emitExtra[i];
    if (ex.w < 0.01) continue;
    vec4 ep = u.emitPos[i];
    vec4 pr = u.emitPar[i];
    vec2 dir = safeNorm(ep.zw);
    vec2 perp = vec2(-dir.y, dir.x);
    vec2 rel = p - ep.xy;
    float along = dot(rel, dir);
    float across = dot(rel, perp);
    float rad = max(pr.x, 0.012);
    // Elongated nozzle throat along jet axis
    float d2 = (along * along) / (rad * rad * 2.2) + (across * across) / (rad * rad);
    if (d2 < 9.0) {
      float w = exp(-d2) * ex.w;
      // Waveform pleating perpendicular to nozzle axis
      float wfU = clamp(0.5 + across / (rad * 3.2) + ex.z, 0.02, 0.98);
      float wf = (textureLod(audioT, vec2(wfU, 0.5), 0.0).r - 0.5) * 2.0 * u.audio1.w;
      vec2 jetV = dir * pr.y + perp * (wf * pr.y * 0.38);
      // Add slight vortex-ring shear curl at flanks of the jet
      float flank = (across / rad) * exp(-d2 * 0.85);
      jetV += dir * (-0.18 * pr.y * flank * flank) + perp * (0.24 * pr.y * flank * smoothstep(-rad, rad, along));
      v += jetV * (w * dt * 7.5);
    }
  }

  // Snare cross-frame Kelvin-Helmholtz shear slice (organic wavy curl, never a straight bar)
  if (u.shearPar.y > 0.01) {
    vec2 sDir = safeNorm(u.shearPos.zw);
    vec2 sPerp = vec2(-sDir.y, sDir.x);
    vec2 rel = p - u.shearPos.xy;
    float along = dot(rel, sDir);
    float across = dot(rel, sPerp) - sin(along * 8.5 + u.res.w * 2.3) * 0.045;
    float sw = max(u.shearPar.x, 0.02);
    float band = exp(-(across * across) / (sw * sw)) * exp(-(along * along) / 0.16);
    float kRoll = sin(along * 16.0 + u.res.w * 2.5) * 0.65;
    v += (sDir * 0.85 + sPerp * kRoll) * (u.shearPar.y * band * dt * 7.5);
  }

  // Drop shock-ring (negative force = split-beat vacuum pull; positive = radial shock eruption)
  if (abs(u.dropRing.w) > 0.01) {
    vec2 rel = p - u.dropRing.xy;
    float r = length(rel);
    vec2 rDir = rel / max(r, 1e-4);
    float dr = (r - u.dropRing.z) / 0.085;
    float ring = exp(-dr * dr);
    vec2 swirl = vec2(-rDir.y, rDir.x) * 0.32;
    v += (rDir + swirl) * (u.dropRing.w * ring * dt * 10.0);
  }

  // Magnus boundary spin around cylinder in tunnel mode (driven by snare!)
  if (u.obs.z > 0.001 && sd < 0.055) {
    float rimW = exp(-sd * sd / (0.022 * 0.022));
    vec2 tang = safeNorm(p - u.obs.xy);
    tang = vec2(-tang.y, tang.x);
    v += tang * (u.obs.w * rimW * dt * 6.0);
  }

  // Hard speed clamp for unconditional stability (no viscous border braking so smoke exits cleanly)
  float spd = length(v);
  if (spd > 3.6) v *= 3.6 / spd;

  fragColor = vec4(v, 0.0, 1.0);
}
`,ie=c+x+S+`
uniform sampler2D velT;
void main() {
  vec2 p = uvToWorld(vUv);
  if (obsSdf(p) < 0.0) { fragColor = vec4(0.0); return; }

  vec2 px = u.world.zw;
  vec2 vC = textureLod(velT, vUv, 0.0).xy;
  vec2 vL = obsSdf(uvToWorld(vUv - vec2(px.x, 0.0))) < 0.0 ? -vC : textureLod(velT, vUv - vec2(px.x, 0.0), 0.0).xy;
  vec2 vR = obsSdf(uvToWorld(vUv + vec2(px.x, 0.0))) < 0.0 ? -vC : textureLod(velT, vUv + vec2(px.x, 0.0), 0.0).xy;
  vec2 vU = obsSdf(uvToWorld(vUv - vec2(0.0, px.y))) < 0.0 ? -vC : textureLod(velT, vUv - vec2(0.0, px.y), 0.0).xy;
  vec2 vD = obsSdf(uvToWorld(vUv + vec2(0.0, px.y))) < 0.0 ? -vC : textureLod(velT, vUv + vec2(0.0, px.y), 0.0).xy;

  // Open boundary outflow
  if (vUv.x < px.x * 1.5) vL.x = 0.0;
  if (vUv.x > 1.0 - px.x * 1.5) vR.x = 0.0;
  if (vUv.y < px.y * 1.5) vU.y = 0.0;
  if (vUv.y > 1.0 - px.y * 1.5) vD.y = 0.0;

  float h = u.world.x * px.x;
  float div = 0.5 * ((vR.x - vL.x) + (vD.y - vU.y)) / max(h, 1e-4);
  fragColor = vec4(div, 0.0, 0.0, 1.0);
}
`,C=c+x+S+`
uniform sampler2D pressT;
uniform sampler2D divT;
void main() {
  vec2 p = uvToWorld(vUv);
  if (obsSdf(p) < 0.0) { fragColor = vec4(0.0); return; }

  vec2 px = u.world.zw;
  float pC = textureLod(pressT, vUv, 0.0).r;
  float pL = obsSdf(uvToWorld(vUv - vec2(px.x, 0.0))) < 0.0 ? pC : textureLod(pressT, vUv - vec2(px.x, 0.0), 0.0).r;
  float pR = obsSdf(uvToWorld(vUv + vec2(px.x, 0.0))) < 0.0 ? pC : textureLod(pressT, vUv + vec2(px.x, 0.0), 0.0).r;
  float pU = obsSdf(uvToWorld(vUv - vec2(0.0, px.y))) < 0.0 ? pC : textureLod(pressT, vUv - vec2(0.0, px.y), 0.0).r;
  float pD = obsSdf(uvToWorld(vUv + vec2(0.0, px.y))) < 0.0 ? pC : textureLod(pressT, vUv + vec2(0.0, px.y), 0.0).r;

  float div = textureLod(divT, vUv, 0.0).r;
  float h = u.world.x * px.x;
  float nextP = 0.25 * (pL + pR + pU + pD - div * h * h);
  // Subtle pressure damping keeps warm-start drift-free over hours
  fragColor = vec4(nextP * 0.996, 0.0, 0.0, 1.0);
}
`,ae=c+x+S+`
uniform sampler2D velT;
uniform sampler2D pressT;
void main() {
  vec2 p = uvToWorld(vUv);
  if (obsSdf(p) < 0.0) { fragColor = vec4(0.0); return; }

  vec2 px = u.world.zw;
  float pC = textureLod(pressT, vUv, 0.0).r;
  float pL = obsSdf(uvToWorld(vUv - vec2(px.x, 0.0))) < 0.0 ? pC : textureLod(pressT, vUv - vec2(px.x, 0.0), 0.0).r;
  float pR = obsSdf(uvToWorld(vUv + vec2(px.x, 0.0))) < 0.0 ? pC : textureLod(pressT, vUv + vec2(px.x, 0.0), 0.0).r;
  float pU = obsSdf(uvToWorld(vUv - vec2(0.0, px.y))) < 0.0 ? pC : textureLod(pressT, vUv - vec2(0.0, px.y), 0.0).r;
  float pD = obsSdf(uvToWorld(vUv + vec2(0.0, px.y))) < 0.0 ? pC : textureLod(pressT, vUv + vec2(0.0, px.y), 0.0).r;

  float h = u.world.x * px.x;
  vec2 gradP = 0.5 * vec2(pR - pL, pD - pU) / max(h, 1e-4);
  vec2 v = textureLod(velT, vUv, 0.0).xy - gradP;
  fragColor = vec4(v, 0.0, 1.0);
}
`,oe=c+x+S+`
uniform sampler2D dyeT;
uniform sampler2D velT;
void main() {
  float dt = u.sim.x;
  vec2 v = textureLod(velT, vUv, 0.0).xy;
  vec2 backUv = clamp(vUv - (v * dt) / u.world.xy, 0.0005, 0.9995);
  fragColor = textureLod(dyeT, backUv, 0.0);
}
`,se=c+x+S+`
uniform sampler2D dyeT;
uniform sampler2D dyeHatT;
uniform sampler2D velT;
uniform sampler2D audioT;

void main() {
  vec2 p = uvToWorld(vUv);
  float sd = obsSdf(p);
  if (sd < -0.002) {
    fragColor = vec4(0.0);
    return;
  }

  float dt = u.sim.x;
  vec2 v = textureLod(velT, vUv, 0.0).xy;
  vec2 backUv = clamp(vUv - (v * dt) / u.world.xy, 0.0005, 0.9995);
  vec2 fwdUv  = clamp(vUv + (v * dt) / u.world.xy, 0.0005, 0.9995);

  vec4 phiHat  = textureLod(dyeHatT, vUv, 0.0);
  vec4 phiPrev = textureLod(dyeT, vUv, 0.0);
  vec4 phiBack = textureLod(dyeHatT, fwdUv, 0.0);

  // MacCormack error correction with strict local min/max clamp around backtrace cell
  vec2 dpx = u.dyeRes.xy;
  vec2 cell = floor(backUv / dpx - 0.5) * dpx + 0.5 * dpx;
  vec4 n00 = textureLod(dyeT, cell, 0.0);
  vec4 n10 = textureLod(dyeT, cell + vec2(dpx.x, 0.0), 0.0);
  vec4 n01 = textureLod(dyeT, cell + vec2(0.0, dpx.y), 0.0);
  vec4 n11 = textureLod(dyeT, cell + dpx, 0.0);
  vec4 mn = min(min(n00, n10), min(n01, n11));
  vec4 mx = max(max(n00, n10), max(n01, n11));

  vec4 dye = clamp(phiHat + 0.5 * (phiPrev - phiBack), mn, mx);

  // Disciplined mode-aware dissipation (vortex keeps crisp negative space; tunnel & incense travel full frame!)
  float diss = u.sim.w;
  dye.r *= exp(-dt * (0.28 + diss * 0.52)); // dense fog body
  dye.g *= exp(-dt * (0.38 + diss * 0.58)); // crisp paper-thin ribbons
  dye.b *= exp(-dt * 2.05);                 // thermal buoyancy + core heat

  // Smooth open border sink outside camera crop
  vec2 edge = min(vUv, 1.0 - vUv);
  float border = smoothstep(0.0, 0.055, min(edge.x, edge.y));
  dye.rgb *= mix(0.65, 1.0, border);

  // Inject audio-modulated, waveform-pleated smoke from nozzles
  for (int i = 0; i < 4; i++) {
    vec4 ex = u.emitExtra[i];
    if (ex.w < 0.01) continue;
    vec4 ep = u.emitPos[i];
    vec4 pr = u.emitPar[i];
    if (pr.z < 0.001) continue;

    vec2 dir = safeNorm(ep.zw);
    vec2 perp = vec2(-dir.y, dir.x);
    vec2 rel = p - ep.xy;
    float along = dot(rel, dir);
    float across = dot(rel, perp);
    float rad = max(pr.x, 0.008);

    // Waveform pleat + fine filamentation so injected smoke enters as crisp layered ribbons, not solid blobs!
    float wfU = clamp(0.5 + across / (rad * 2.8) + ex.z, 0.02, 0.98);
    vec2 aud = textureLod(audioT, vec2(wfU, 0.5), 0.0).rg;
    float pleat = (aud.x - 0.5) * 2.0 * u.audio1.w * rad * 0.52;
    float aShift = across - pleat;

    float dBody = exp(-((along * along) / (rad * rad * 1.15) + (aShift * aShift) / (rad * rad * 0.58)));
    // Fine internal ribbon striation (creates crisp multi-layer curls immediately on roll-up)
    float stria = 0.35 + 0.65 * pow(max(0.0, 0.5 + 0.5 * cos(aShift / (rad * 0.22) * 3.14159 + aud.y * 4.0)), 1.8);
    float dRibbon = exp(-((along * along) / (rad * rad * 0.72) + (aShift * aShift) / (rad * rad * 0.32))) * stria;

    float addAmt = pr.z * ex.w * dt * 6.0;
    float addBody = addAmt * dBody * (1.0 - ex.y * 0.48);
    float addWisp = addAmt * dRibbon * (0.85 + ex.y * 1.45);
    float addTemp = ex.x * dBody * ex.w * dt * 4.6;

    float prevSum = dye.r + dye.g + 1e-4;
    float newSum = addBody + addWisp;
    dye.r += addBody;
    dye.g += addWisp;
    dye.b += addTemp;
    // Density-weighted pigment advection (keeps warm and cool streams distinct!)
    dye.a = mix(dye.a, pr.w, clamp(newSum / (prevSum + newSum), 0.0, 1.0));
  }

  // Subtle wavy snare wisp accent (tears existing smoke rather than painting a straight line)
  if (u.shearPar.z > 0.01) {
    vec2 sDir = safeNorm(u.shearPos.zw);
    vec2 sPerp = vec2(-sDir.y, sDir.x);
    vec2 rel = p - u.shearPos.xy;
    float along = dot(rel, sDir);
    float across = dot(rel, sPerp) - sin(along * 8.5 + u.res.w * 2.3) * 0.045;
    float sw = max(u.shearPar.x * 0.34, 0.008);
    float breaks = 0.5 + 0.5 * sin(along * 22.0 + u.res.w * 4.0);
    float fil = exp(-(across * across) / (sw * sw)) * exp(-(along * along) / 0.11) * breaks;
    float addW = u.shearPar.z * fil * dt * 3.4;
    float prevSum = dye.r + dye.g + 1e-4;
    dye.g += addW;
    dye.b += addW * 0.45;
    dye.a = mix(dye.a, u.shearPar.w, clamp(addW / (prevSum + addW), 0.0, 1.0));
  }

  // Drop incandescent shock-ring smoke eruption
  if (u.dropRing.w > 0.05) {
    float r = length(p - u.dropRing.xy);
    float dr = (r - u.dropRing.z) / 0.042;
    float ring = exp(-dr * dr);
    float ang = atan(p.y - u.dropRing.y, p.x - u.dropRing.x);
    float petal = 0.65 + 0.35 * sin(ang * 7.0 + u.res.w * 3.0);
    float addR = ring * petal * u.dropRing.w * dt * 3.8;
    dye.r += addR * 0.7;
    dye.g += addR * 1.1;
    dye.b += addR * 1.9;
    dye.a = mix(dye.a, 0.5 + 0.5 * sin(ang * 3.0), clamp(addR, 0.0, 0.75));
  }

  // Softly taper density near obstacle edge
  if (u.obs.z > 0.001) {
    dye.rgb *= smoothstep(0.0, 0.008, sd);
  }

  // Clamp density so chamber never saturates into featureless soup
  dye.r = clamp(dye.r, 0.0, 2.2);
  dye.g = clamp(dye.g, 0.0, 2.4);
  dye.b = clamp(dye.b, 0.0, 2.6);
  dye.a = clamp(dye.a, 0.0, 1.0);

  fragColor = dye;
}
`,ce=c+x+S+`
uniform sampler2D dyeT;

float ign(vec2 px) {
  return fract(52.9829189 * fract(dot(px, vec2(0.06711056, 0.00583715))));
}

float marchLight(vec2 p, vec2 lightPos, float jitter, int steps) {
  vec2 toL = lightPos - p;
  float dist = length(toL);
  vec2 dir = toL / max(dist, 1e-4);
  // March across the studio chamber up to the light origin
  float marchLen = min(dist, max(u.world.x, u.world.y) * 1.05);
  float ds = marchLen / float(steps);
  float tau = 0.0;
  for (int i = 0; i < 12; i++) {
    if (i >= steps) break;
    float t = (float(i) + jitter) * ds;
    vec2 sp = p + dir * t;
    // Solid obstacle casts a sharp dramatic shadow shaft!
    if (u.obs.z > 0.001) {
      float osd = obsSdf(sp);
      if (osd < 0.015) {
        tau += smoothstep(0.015, -0.006, osd) * 5.2;
      }
    }
    vec2 suv = worldToUv(sp);
    if (suv.x < 0.0 || suv.x > 1.0 || suv.y < 0.0 || suv.y > 1.0) break;
    vec2 d = textureLod(dyeT, suv, 0.0).rg;
    tau += (d.r * 2.85 + d.g * 1.45) * ds;
  }
  return exp(-tau * 2.65);
}

void main() {
  vec2 p = uvToWorld(vUv);
  float j = ign(gl_FragCoord.xy + fract(u.fx.z * 0.618034) * 17.0);
  float tKey = marchLight(p, u.keyLight.xy, j, 12);
  float tRim = marchLight(p, u.rimLight.xy, fract(j + 0.5), 10);
  fragColor = vec4(tKey, tRim, 0.0, 1.0);
}
`,le=c+x+`
uniform sampler2D trT;
void main() {
  vec2 px = u.dyeRes.zw * 1.35;
  vec2 c = textureLod(trT, vUv, 0.0).rg * 0.36;
  c += textureLod(trT, vUv + vec2( px.x,  px.y), 0.0).rg * 0.16;
  c += textureLod(trT, vUv + vec2(-px.x,  px.y), 0.0).rg * 0.16;
  c += textureLod(trT, vUv + vec2( px.x, -px.y), 0.0).rg * 0.16;
  c += textureLod(trT, vUv + vec2(-px.x, -px.y), 0.0).rg * 0.16;
  fragColor = vec4(c, 0.0, 1.0);
}
`,ue=c+x+S+`
uniform sampler2D moteT;
uniform sampler2D velT;

void main() {
  ivec2 ip = ivec2(gl_FragCoord.xy);
  vec4 m = texelFetch(moteT, ip, 0);
  vec2 p = m.xy;
  float life = m.z;
  float seed = m.w;

  float dt = u.sim.x;
  vec2 rnd = hash23(vec3(vec2(ip), u.fx.z * 0.37 + 1.17));

  bool respawn = (seed <= 0.0001) || (life <= 0.0) ||
                 (abs(p.x) > u.world.x * 0.54) || (abs(p.y) > u.world.y * 0.54);

  if (respawn) {
    seed = 0.05 + 0.95 * hash12(vec2(ip) + vec2(u.fx.z * 0.13, 7.1));
    life = 0.35 + 0.65 * rnd.y;
    // 85% spawn right inside active nozzles so motes ride the fresh smoke plumes;
    // 15% float organically throughout the studio Fresnel beams
    if (rnd.x < 0.85) {
      int idx = int(floor(fract(seed * 19.3 + u.fx.z * 0.03) * 4.0)) & 3;
      // Find an active nozzle
      vec4 ep = u.emitPos[idx];
      vec4 ex = u.emitExtra[idx];
      if (ex.w < 0.05) { ep = u.emitPos[0]; ex = u.emitExtra[0]; }
      vec2 jitter = (hash23(vec3(vec2(ip), u.fx.z + 41.3)) - 0.5) * 0.12;
      p = ep.xy + jitter;
    } else {
      vec2 sp = hash23(vec3(vec2(ip), u.fx.z + 93.7)) - 0.5;
      p = sp * u.world.xy * 0.96;
    }
  } else {
    vec2 uv = worldToUv(p);
    vec2 v = textureLod(velT, clamp(uv, 0.001, 0.999), 0.0).xy;
    // Gentle Brownian shimmer + fluid streamline advection
    float phase = seed * 62.83 + u.res.w * (1.2 + seed * 1.8);
    vec2 drift = vec2(cos(phase), sin(phase * 1.13)) * 0.012;
    p += (v * u.modeInfo.w + drift) * dt;
    // Push out of solid obstacle cleanly
    if (u.obs.z > 0.001) {
      vec2 rel = p - u.obs.xy;
      float r = length(rel);
      if (r < u.obs.z + 0.006) p = u.obs.xy + (rel / max(r, 1e-4)) * (u.obs.z + 0.008);
    }
    life -= dt * (0.14 + 0.24 * fract(seed * 7.31));
  }

  fragColor = vec4(p, life, seed);
}
`,de=c+x+S+`
uniform sampler2D dyeT;
uniform sampler2D trT;
uniform sampler2D velT;

/** Camera transform: maps screen vUv (0..1) into chamber world coordinates. */
vec2 screenToChamber(vec2 uv) {
  vec2 c = (uv - 0.5) * u.world.xy;
  float ca = cos(u.cam.w), sa = sin(u.cam.w);
  c = vec2(c.x * ca - c.y * sa, c.x * sa + c.y * ca);
  c = c / max(u.cam.z, 0.5) + u.cam.xy;
  return c;
}

/** Fast 4-tap Catmull-Rom / bicubic-sharpened dye reconstruction for razor-sharp wisps at 4K. */
vec4 sampleDyeCrisp(vec2 uv) {
  vec2 px = u.dyeRes.xy;
  vec4 c = textureLod(dyeT, uv, 0.0);
  vec4 blur = 0.25 * (
    textureLod(dyeT, uv + vec2( px.x,  0.0), 0.0) +
    textureLod(dyeT, uv + vec2(-px.x,  0.0), 0.0) +
    textureLod(dyeT, uv + vec2( 0.0,  px.y), 0.0) +
    textureLod(dyeT, uv + vec2( 0.0, -px.y), 0.0)
  );
  // Unsharp mask constrained to non-negative prevents overshoot ringing while sharpening thin folds
  return max(vec4(0.0), c + (c - blur) * 0.55);
}

void main() {
  vec2 p = screenToChamber(vUv);
  vec2 uv = worldToUv(p);

  // Studio gel lights rotated by hueShift
  vec3 kCol = hueRotate(u.keyCol.rgb, u.fx.x, u.fx.y) * u.keyCol.a;
  vec3 rCol = hueRotate(u.rimCol.rgb, u.fx.x, u.fx.y) * u.rimCol.a;
  vec3 sColA = hueRotate(u.smokeColA.rgb, u.fx.x, u.fx.y);
  vec3 sColB = hueRotate(u.smokeColB.rgb, u.fx.x, u.fx.y);

  // Out-of-bounds dark studio backdrop
  float inBounds = smoothstep(0.0, 0.015, min(min(uv.x, 1.0 - uv.x), min(uv.y, 1.0 - uv.y)));

  // Smooth volumetric transmittance (r = key light reaching p, g = rim light reaching p)
  vec2 tr = textureLod(trT, clamp(uv, 0.002, 0.998), 0.0).rg;

  // Theatrical Fresnel light cones shining through studio ambient haze (carved by real shadow shafts!)
  float kCone = coneMask(p, u.keyLight, 0.14);
  float rCone = coneMask(p, u.rimLight, 0.11);

  // Pitch-black velvet darkroom studio backdrop + disciplined volumetric light shafts
  vec3 bg = vec3(0.0005, 0.0007, 0.0012);
  float haze = u.fx.w;
  vec3 beamAir = kCol * (kCone * tr.r * haze * 1.15)
               + rCol * (rCone * tr.g * haze * 0.92);
  // Subtle tight glow right at the offscreen Fresnel fixture edge (no muddy corner wash!)
  float kGlow = exp(-length(p - u.keyLight.xy) * 4.4) * 0.045;
  float rGlow = exp(-length(p - u.rimLight.xy) * 4.8) * 0.035;
  vec3 col = bg + beamAir + kCol * kGlow + rCol * rGlow;

  // Sample crisp smoke density & relief gradient
  vec4 dye = sampleDyeCrisp(clamp(uv, 0.001, 0.999)) * inBounds;
  float dBody = dye.r;
  float dWisp = dye.g;
  float temp  = dye.b;
  float pig   = clamp(dye.a, 0.0, 1.0);

  float rho = dBody * 1.08 + dWisp * 0.92;
  if (rho > 0.0015) {
    // Sobel / central-difference sculptural relief normal on the smoke folds
    vec2 px = u.dyeRes.xy * 1.35;
    vec4 dR = textureLod(dyeT, clamp(uv + vec2(px.x, 0.0), 0.001, 0.999), 0.0);
    vec4 dL = textureLod(dyeT, clamp(uv - vec2(px.x, 0.0), 0.001, 0.999), 0.0);
    vec4 dD = textureLod(dyeT, clamp(uv + vec2(0.0, px.y), 0.001, 0.999), 0.0);
    vec4 dU = textureLod(dyeT, clamp(uv - vec2(0.0, px.y), 0.001, 0.999), 0.0);
    float gX = ((dR.r + dR.g * 1.35) - (dL.r + dL.g * 1.35));
    float gY = ((dD.r + dD.g * 1.35) - (dU.r + dU.g * 1.35));
    float gradMag = length(vec2(gX, gY));
    vec3 N = normalize(vec3(-gX * 3.4, -gY * 3.4, 0.36));

    // Light vectors in studio 2.5D space (lights sit slightly behind/beside smoke plane for silver-lining!)
    vec3 Lk = normalize(vec3(u.keyLight.xy - p, 0.45));
    vec3 Lr = normalize(vec3(u.rimLight.xy - p, 0.32));

    // High-contrast sculptural chiaroscuro diffuse shading (deep dark shadow undersides!)
    float diffK = smoothstep(-0.18, 0.95, dot(N, Lk));
    float diffR = smoothstep(-0.15, 0.95, dot(N, Lr));

    // Beer-powder self-shadowing: thick billow cores stay deeply shadowed while crests catch light
    float powder = 0.24 + 0.76 * (1.0 - exp(-rho * 2.4)) * exp(-rho * 0.38);

    // Photographic silver-lining forward scatter: paper-thin edges & sharp curl crests glow brightly!
    float thinEdge = rho * exp(-rho * 1.65) * 2.3 + smoothstep(0.035, 0.38, gradMag) * (0.38 + 0.72 * dWisp);
    float wispBoost = dWisp / max(rho, 0.02);

    // Saturated dual-gel albedo (keeps rich Amber/Ice/Ember colors without desaturating to white)
    vec3 albedo = mix(sColA, sColB, pig);

    // Key Fresnel illumination on smoke (deep cast shadows + luminous backlit silk curls!)
    float kLightAmt = (0.065 + 0.935 * kCone) * (0.065 + 0.935 * tr.r);
    vec3 keyLit = kCol * kLightAmt * (
      albedo * (0.20 + 0.95 * diffK) * powder +
      mix(albedo, vec3(1.0), 0.42) * thinEdge * (0.58 + 0.58 * wispBoost)
    );

    // Rim Slit illumination on smoke (crisp grazing backlight)
    float rLightAmt = (0.06 + 0.94 * rCone) * (0.065 + 0.935 * tr.g);
    vec3 rimLit = rCol * rLightAmt * (
      albedo * (0.18 + 0.92 * diffR) * powder +
      mix(albedo, vec3(1.0), 0.48) * thinEdge * (0.66 + 0.62 * wispBoost)
    );

    // Velvety dark charcoal ambient fill so unlit smoke reads as sculptural silhouette
    vec3 ambLit = albedo * vec3(0.005, 0.007, 0.011) * (0.25 + 0.75 * tr.r);

    // Thermal core incandescence (focused only on genuinely hot newly fired cores & drop shock-ring)
    float heat = smoothstep(0.75, 2.05, temp);
    vec3 heatCol = mix(kCol * 1.3, vec3(1.0, 0.88, 0.68), smoothstep(0.4, 1.0, heat));
    vec3 incand = heatCol * (heat * heat * (0.65 + 0.95 * u.modeInfo.y));

    vec3 smokeRadiance = keyLit + rimLit + ambLit + incand;

    // Beer-Lambert opacity over the pitch-black studio & shadowed light shafts
    float alpha = 1.0 - exp(-rho * 1.65);
    col = mix(col, smokeRadiance + beamAir * (0.22 * tr.r), clamp(alpha, 0.0, 0.985));
  }

  // Wind-tunnel solid aerodynamic cylinder silhouette (machined matte carbon rod end-on with crisp rim crescents!)
  if (u.obs.z > 0.001) {
    float sd = obsSdf(p);
    float pxWorld = (u.world.y / max(u.res.y, 1.0)) / max(u.cam.z, 0.5);
    if (sd < pxWorld * 3.0) {
      vec2 rel = (p - u.obs.xy) / u.obs.z;
      float r = length(rel);
      vec2 edgeDir = rel / max(r, 1e-4);
      vec2 toKey = normalize(u.keyLight.xy - u.obs.xy);
      vec2 toRim = normalize(u.rimLight.xy - u.obs.xy);

      // Matte anodized dark charcoal end-cap with subtle brushed radial lathe texture
      float lathe = 0.85 + 0.15 * sin(r * 46.0);
      vec3 cylCol = vec3(0.004, 0.005, 0.007) * lathe;

      // Crisp chamfered metallic rim crescent facing Key & Rim Fresnel fixtures
      float bevel = smoothstep(0.76, 0.96, r) * (1.0 - smoothstep(0.965, 1.0, r));
      float rimK = pow(max(0.0, dot(edgeDir, toKey)), 2.2);
      float rimR = pow(max(0.0, dot(edgeDir, toRim)), 2.4);
      cylCol += kCol * (rimK * bevel * 1.15 + pow(rimK, 6.0) * smoothstep(0.88, 0.97, r) * 0.9);
      cylCol += rCol * (rimR * bevel * 1.25 + pow(rimR, 6.0) * smoothstep(0.88, 0.97, r) * 0.95);
      // Faint recessed center bore detail
      float bore = smoothstep(0.28, 0.24, r);
      cylCol *= (1.0 - bore * 0.55);

      float mask = 1.0 - smoothstep(-pxWorld, pxWorld, sd);
      col = mix(col, cylCol, mask);
    }
  }

  fragColor = vec4(min(col, vec3(10.0)), 1.0);
}
`,et=x+S+`
uniform sampler2D moteT;
uniform sampler2D velT;
uniform sampler2D trT;
uniform sampler2D dyeT;

out vec2 vLocal;
out vec3 vCol;

const vec2 QUAD[6] = vec2[6](
  vec2(-1.0, -1.0), vec2(1.0, -1.0), vec2(1.0, 1.0),
  vec2(-1.0, -1.0), vec2(1.0,  1.0), vec2(-1.0, 1.0)
);

void main() {
  int id = gl_InstanceID;
  ivec2 ip = ivec2(id % ${p}, id / ${p});
  vec4 m = texelFetch(moteT, ip, 0);
  vec2 p = m.xy;
  float life = m.z;
  float seed = m.w;

  if (life <= 0.005 || seed <= 0.001) {
    gl_Position = vec4(9.0, 9.0, 0.0, 1.0);
    vLocal = vec2(0.0);
    vCol = vec3(0.0);
    return;
  }

  vec2 uv = worldToUv(p);
  vec2 v = textureLod(velT, clamp(uv, 0.001, 0.999), 0.0).xy;
  vec2 tr = textureLod(trT, clamp(uv, 0.001, 0.999), 0.0).rg;
  vec4 dye = textureLod(dyeT, clamp(uv, 0.001, 0.999), 0.0);

  // Transform chamber point through virtual camera into screen NDC
  vec2 c = (p - u.cam.xy) * u.cam.z;
  float ca = cos(-u.cam.w), sa = sin(-u.cam.w);
  vec2 camP = vec2(c.x * ca - c.y * sa, c.x * sa + c.y * ca);
  vec2 ndc = camP / (0.5 * u.world.xy); // (-1..1, y-down)

  if (abs(ndc.x) > 1.08 || abs(ndc.y) > 1.08) {
    gl_Position = vec4(9.0, 9.0, 0.0, 1.0);
    vLocal = vec2(0.0);
    vCol = vec3(0.0);
    return;
  }

  // Rotate velocity into screen space for crisp streamline motion-blur streaks
  vec2 sv = vec2(v.x * ca - v.y * sa, v.x * sa + v.y * ca);
  float spd = length(sv);
  vec2 dir = spd > 0.02 ? (sv / spd) : vec2(1.0, 0.0);
  vec2 perp = vec2(-dir.y, dir.x);

  // Size measured in device pixels so motes are pinpoint-sharp on 1080p and 4K!
  float basePx = mix(0.85, 2.0, fract(seed * 13.7)) * (0.85 + 0.35 * u.audio0.z);
  float stretchPx = basePx + min(spd * 5.2, 9.5) * (0.7 + 0.5 * u.audio0.z);

  vec2 q = QUAD[gl_VertexID];
  vec2 pxOffset = (dir * (q.x * stretchPx) + perp * (q.y * basePx));
  vec2 ndcOff = (pxOffset * 2.0) / max(u.res.xy, vec2(1.0));

  // Offscreen target uses FLIP_Y = -1 (y-down matches NDC y directly when multiplied by -FLIP_Y?
  // Wait: in FULLSCREEN_VS, p.y = +1 -> vUv.y = 0 (top), gl_Position.y = p.y * (-1) = -1 (bottom of GL tex).
  // Here ndc.y = -1 is TOP (vUv.y = 0), ndc.y = +1 is BOTTOM (vUv.y = 1).
  // So GL clip y for offscreen (FLIP_Y = -1) is simply ndc.y!
  // Let's verify: ndc.y = -1 (top) -> gl_Position.y = -1 -> texel row 0 = vUv.y = 0 (top)! Exact!
  gl_Position = vec4(ndc.x + ndcOff.x, (ndc.y + ndcOff.y) * (-FLIP_Y), 0.0, 1.0);
  vLocal = q;

  // Backlit illumination: motes sparkle inside the Fresnel cones and glint on hi-hats!
  float kCone = coneMask(p, u.keyLight, 0.14);
  float rCone = coneMask(p, u.rimLight, 0.11);
  vec3 kCol = hueRotate(u.keyCol.rgb, u.fx.x, u.fx.y) * u.keyCol.a;
  vec3 rCol = hueRotate(u.rimCol.rgb, u.fx.x, u.fx.y) * u.rimCol.a;

  float twinkle = 0.55 + 0.45 * sin(u.res.w * (5.5 + seed * 9.0) + seed * 120.0);
  float hatGlint = 1.0 + u.audio0.z * (1.8 + 2.4 * step(0.68, fract(seed * 29.1 + floor(u.res.w * 8.0) * 0.17)));
  float fade = smoothstep(0.0, 0.14, life) * smoothstep(1.0, 0.78, life);
  float isEmber = step(0.84, fract(seed * 5.71));

  // Warm embers glow even slightly outside beams; dust motes strictly need light beam + transmittance
  vec3 dustLit = kCol * (kCone * tr.r) + rCol * (rCone * tr.g);
  vec3 emberLit = mix(kCol, vec3(1.0, 0.84, 0.55), 0.45) * (0.45 + 0.9 * dye.b + 0.8 * u.audio0.x);
  vec3 cMote = mix(dustLit * 1.15, emberLit * 1.55, isEmber);

  // Subtle boost when riding through wisps; smoke stays the star, motes glint on hi-hats!
  float smokeRide = 0.25 + 1.05 * smoothstep(0.02, 0.42, dye.r + dye.g);
  vCol = cMote * (fade * twinkle * hatGlint * smokeRide * 0.34);
}
`,tt=`
in vec2 vLocal;
in vec3 vCol;
out vec4 fragColor;
void main() {
  float r2 = dot(vLocal, vLocal);
  if (r2 > 1.0) discard;
  float g = exp(-r2 * 4.2) * (1.0 - r2);
  fragColor = vec4(vCol * g, 0.0);
}
`,nt=c+`
uniform sampler2D srcT;
uniform float uThreshold;
void main() {
  vec2 px = 1.0 / vec2(textureSize(srcT, 0));
  vec3 a = textureLod(srcT, vUv + px * vec2(-1.0, -1.0), 0.0).rgb;
  vec3 b = textureLod(srcT, vUv + px * vec2( 1.0, -1.0), 0.0).rgb;
  vec3 c = textureLod(srcT, vUv + px * vec2(-1.0,  1.0), 0.0).rgb;
  vec3 d = textureLod(srcT, vUv + px * vec2( 1.0,  1.0), 0.0).rgb;
  vec3 e = textureLod(srcT, vUv, 0.0).rgb;
  vec3 col = e * 0.5 + (a + b + c + d) * 0.125;
  if (uThreshold > 0.0) {
    float l = max(max(col.r, col.g), col.b);
    float knee = 0.45;
    float soft = clamp((l - uThreshold + knee) / (2.0 * knee), 0.0, 1.0);
    soft = soft * soft * knee;
    float contrib = max(l - uThreshold, soft) / max(l, 1e-4);
    col *= contrib;
  }
  fragColor = vec4(col, 1.0);
}
`,rt=c+`
uniform sampler2D loT;
uniform sampler2D hiT;
uniform float uWeight;
void main() {
  vec2 px = 1.0 / vec2(textureSize(loT, 0));
  vec3 lo = textureLod(loT, vUv, 0.0).rgb * 0.25;
  lo += (textureLod(loT, vUv + vec2( px.x,  0.0), 0.0).rgb +
         textureLod(loT, vUv + vec2(-px.x,  0.0), 0.0).rgb +
         textureLod(loT, vUv + vec2( 0.0,  px.y), 0.0).rgb +
         textureLod(loT, vUv + vec2( 0.0, -px.y), 0.0).rgb) * 0.125;
  lo += (textureLod(loT, vUv + vec2( px.x,  px.y), 0.0).rgb +
         textureLod(loT, vUv + vec2(-px.x,  px.y), 0.0).rgb +
         textureLod(loT, vUv + vec2( px.x, -px.y), 0.0).rgb +
         textureLod(loT, vUv + vec2(-px.x, -px.y), 0.0).rgb) * 0.0625;
  vec3 hi = textureLod(hiT, vUv, 0.0).rgb;
  fragColor = vec4(hi + lo * uWeight, 1.0);
}
`,it=c+x+S+`
uniform sampler2D sceneT;
uniform sampler2D bloomT;

vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  vec2 q = vUv - 0.5;
  float r2 = dot(q, q);

  // Subtle radial lateral chromatic aberration (~1.1 px at corners)
  vec2 ca = q * (0.0022 * r2);
  vec3 col = vec3(
    textureLod(sceneT, clamp(vUv + ca, 0.001, 0.999), 0.0).r,
    textureLod(sceneT, vUv, 0.0).g,
    textureLod(sceneT, clamp(vUv - ca, 0.001, 0.999), 0.0).b
  );

  // Add dual-scale HDR bloom
  vec3 blm = textureLod(bloomT, vUv, 0.0).rgb;
  col += blm * u.smokeColB.a;

  // Exposure + subtle beat micro-lift
  col *= u.smokeColA.a * (1.0 + 0.12 * u.audio0.x + 0.18 * u.modeInfo.y);

  // ACES filmic tone curve + sRGB gamma
  col = aces(col);
  col = pow(col, vec3(1.0 / 2.2));

  // Theatrical darkroom optical vignette
  float vig = 1.0 - smoothstep(0.24, 0.92, r2 * 1.65) * 0.42;
  col *= vig;

  // Animated 35mm fine film grain (eliminates dark gradient banding in Fresnel cones)
  vec2 px = vUv * u.res.xy;
  float gr = hash12(px + vec2(fract(u.fx.z * 0.381966) * 251.0, fract(u.fx.z * 0.618034) * 197.0)) - 0.5;
  col += gr * 0.036;

  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`,w=(e,t=0,n=1)=>e<t?t:e>n?n:e,T=(e,t,n)=>e+(t-e)*n;function at(e){try{return new URLSearchParams(window.location.search).get(e)}catch{return null}}var E=async({container:c})=>{let l=await i(c,`fluidsmoke`,{curl:{fs:ne,textures:[`velT`]},vel:{fs:re,textures:[`velT`,`curlT`,`dyeT`,`audioT`]},div:{fs:ie,textures:[`velT`]},press:{fs:C,textures:[`pressT`,`divT`]},proj:{fs:ae,textures:[`velT`,`pressT`]},dyeFwd:{fs:oe,textures:[`dyeT`,`velT`]},dyeAdv:{fs:se,textures:[`dyeT`,`dyeHatT`,`velT`,`audioT`]},trans:{fs:ce,textures:[`dyeT`]},transBlur:{fs:le,textures:[`trT`]},moteSim:{fs:ue,textures:[`moteT`,`velT`]},scene:{fs:de,textures:[`dyeT`,`trT`,`velT`]},moteDraw:{vs:et,fs:tt,textures:[`moteT`,`velT`,`trT`,`dyeT`]},bloomDown:{fs:nt,textures:[`srcT`]},bloomUp:{fs:rt,textures:[`loT`,`hiT`]},final:{fs:it,screen:!0,textures:[`sceneT`,`bloomT`]}},_);if(!l.ok)return l.notice;let{gl:x,canvas:S,prog:E,ubo:ot,passes:D}=l,O=ot.data,st=at(`mode`),ct=at(`palette`),lt=at(`drop`)===`1`,ut=st!==null&&y.includes(st),dt=te.findIndex(e=>e.name===ct),en=dt>=0,tn=e(b,at(`shot`),()=>ni,(e,t)=>{t&&(ni=t)}),nn=new Uint8Array(128);nn.fill(128);let rn=x.createTexture();x.bindTexture(x.TEXTURE_2D,rn),x.texStorage2D(x.TEXTURE_2D,1,x.RG8,h,1),a(x,`linear`),x.texSubImage2D(x.TEXTURE_2D,0,0,0,h,1,x.RG,x.UNSIGNED_BYTE,nn);let an=1,on=1,sn=1,cn=1,ln=1,k=1.778,A=1,un=0,dn=0,er=0,j=null,M=null,tr=null,nr=null,N=null,P=null,F=null,rr=null,ir=null,I=null,ar=null,L=null,or=null,R=null,z=[],sr=[];L||=o(x,p,p,`rgba16f`,`nearest`),or||=o(x,p,p,`rgba16f`,`nearest`);function cr(){R&&=(s(x,R),null);for(let e of z)s(x,e);for(let e of sr)s(x,e);z=[],sr=[]}function lr(){for(let e of[j,M,tr,nr,N,P,F,rr,ir,I,ar])e&&s(x,e);j=M=tr=nr=N=P=F=rr=ir=I=ar=null}let ur=0;function dr(e,t,n){sn=Math.max(1,e),cn=Math.max(1,t),ln=Math.min(n,2);let r=Math.max(1,Math.round(sn*ln)),i=Math.max(1,Math.round(cn*ln)),a=Math.min(1,Math.sqrt(u/(r*i)));S.width=Math.max(1,Math.round(r*a)),S.height=Math.max(1,Math.round(i*a));let s=v[un][0];an=Math.max(64,Math.round(S.width*s)),on=Math.max(64,Math.round(S.height*s));let c=an/on;k=c>=1?c:1,A=c>=1?1:1/c,cr(),R=o(x,an,on,`rgba16f`,`linear`);let l=an,p=on;for(let e=0;e<4;e++)l=Math.max(8,l>>1),p=Math.max(8,p>>1),z.push(o(x,l,p,`rgba16f`,`linear`));for(let e=0;e<3;e++)sr.push(o(x,z[e].w,z[e].h,`rgba16f`,`linear`));if(!j||Math.abs(c-ur)>.04){lr(),ur=c;let e=Math.max(64,Math.round(Math.sqrt(d*c))),t=Math.max(64,Math.round(Math.sqrt(d/c))),n=Math.max(128,Math.round(Math.sqrt(f*c))),r=Math.max(128,Math.round(Math.sqrt(f/c))),i=Math.max(64,Math.round(Math.sqrt(ee*c))),a=Math.max(64,Math.round(Math.sqrt(ee/c)));j=o(x,e,t,`rg16f`,`linear`),M=o(x,e,t,`rg16f`,`linear`),tr=o(x,e,t,`r16f`,`linear`),nr=o(x,e,t,`r16f`,`nearest`),N=o(x,e,t,`r16f`,`linear`),P=o(x,e,t,`r16f`,`linear`),F=o(x,n,r,`rgba16f`,`linear`),rr=o(x,n,r,`rgba16f`,`linear`),ir=o(x,n,r,`rgba16f`,`linear`),I=o(x,i,a,`rg16f`,`linear`),ar=o(x,i,a,`rg16f`,`linear`),ci=.55}}function ei(e){e>.025?(dn++,er=0,dn>45&&un<v.length-1&&(un++,dn=0,dr(sn,cn,ln))):e<.0155?(er++,dn=0,er>180&&un>0&&(un--,er=0,dr(sn,cn,ln))):dn=Math.max(0,dn-1)}let B=ut?st:`vortex`,V=en?dt:0,ti=V,H=1,ni=tn.held??`wide`,ri=0,ii=0,ai=1,oi=0,si=0,ci=.55,li=0,ui=0,di=0,U=0,ea=0,W=0,ta=0,G=0,K=.5,na=0,q=0,J=0,ra=0,Y=0,ia=0,X=0,aa=0,Z=0,oa=0,sa=0,ca=1,la=0,ua=0,da=1,eo=0,to=0,no=.12,ro=lt?0:4,io=!1,Q=0,ao=0,oo=!1,so=0,$=[[-.5,.2,1,-.3],[.5,-.2,-1,.3],[-.5,-.2,1,.2],[.5,.2,-1,-.2]],co=[[.045,.8,.5,0],[.045,.8,.5,1],[.035,.4,0,.3],[.035,.4,0,.7]],lo=[[.5,.5,0,1],[.5,.5,.25,1],[.5,.5,.5,0],[.5,.5,.75,0]],uo=0;function es(){Q=1,ao=0,io=!1,ro=8.5}function ts(e,t){ut||(B=e<.12?`incense`:e>.55?B===`vortex`?`jets`:B===`jets`?`tunnel`:`vortex`:t>.52?B===`tunnel`?`vortex`:`tunnel`:B===`vortex`?`tunnel`:`vortex`),en||(ti=V,V=(V+1+ +(t>.58))%te.length,H=0)}function ns(e,i,a,o,s){let c=w(i,.1,3),l=w(a,.1,3),u=w(e.bands.sub*c,0,1.4),d=w(e.bands.bass*c,0,1.4),f=w((e.bands.lowMid*.4+e.bands.mid*.6)*c,0,1.4),ee=w((e.bands.highMid*.5+e.bands.treble*.5)*c,0,1.4),p=w(e.level.rms*c*1.6,0,1.4),m=Math.min(1,o*11);ea+=(u-ea)*m,U+=(d-U)*m,W+=(f-W)*m,ta+=(ee-ta)*m,G+=(p-G)*Math.min(1,o*8);let g=e.spectrum({fftSize:2048,smoothing:.72}),_=e.waveform({fftSize:512}),v=e.sampleRate*.5||22050,y=Math.max(1,Math.round(250/v*g.length)),S=Math.min(g.length-1,Math.round(4500/v*g.length)),ne=0,re=0;for(let e=y;e<=S;e++){let t=g[e];ne+=t,re+=t*(e-y)}let ie=ne>30?w(re/(ne*Math.max(1,S-y)),0,1):.5;K+=(ie-K)*Math.min(1,o*6);let C=e.stereo(),ae=0,oe=0;for(let e=0;e<C.left.length;e+=32)ae+=C.left[e]*C.left[e],oe+=C.right[e]*C.right[e];let se=(oe-ae)/Math.max(ae+oe,1e-5);na+=(w(se*2.2,-1,1)-na)*Math.min(1,o*7);for(let e=0;e<h;e++){let t=Math.floor(e/h*_.length),n=Math.min(g.length-1,Math.floor(g.length**+(e/h)-1));nn[e*2]=_[t],nn[e*2+1]=g[n]}x.bindTexture(x.TEXTURE_2D,rn),x.texSubImage2D(x.TEXTURE_2D,0,0,0,h,1,x.RG,x.UNSIGNED_BYTE,nn),X+=o*l*(.28+W*1.15+K*.45),aa+=o*l*(.16+W*.55+G*.25),Z+=o*l*(.22+G*.35),q*=Math.exp(-o/.105),J*=Math.exp(-o/.13),ra*=Math.exp(-o/.12),Y*=Math.exp(-o/.065),ua*=Math.exp(-o/.14),eo*=Math.exp(-o/.35),so*=Math.exp(-o/.28);let ce=n(e),le=t(e);if(ce){let t=w(le*(.75+.35*c),0,1.3);q=Math.max(q,t);let n=le>=r,i=e.beat.bpm>135;n?(li++,!i||li%2==0?(J=Math.max(J,t),ui=1-ui):J=Math.max(J,t*.48),io?es():(!tn.held&&li%16==0&&(ni=b[(b.indexOf(ni)+1)%b.length]),li%32==0&&ts(G,K))):J=Math.max(J,t*.55)}if(e.onsets.kick.hit&&!ce){let t=w(e.onsets.kick.strength*.35*c,0,.7);J=Math.max(J,t*.65),q=Math.max(q,t*.35)}if(e.onsets.snare.hit){let t=w(e.onsets.snare.strength*.45*c,.2,1.2),n=e.beat.confidence<.3?.55:1;ra=Math.max(ra,t*n),di=1-di;let r=di===0?-1:1,i=(r>0?.28:Math.PI-.28)+(K-.5)*.45;oa=r*-.18*k,sa=(di===0?-.1:.1)*A,ca=Math.cos(i),la=Math.sin(i),ua=w(t*n,.3,1.15),da=di===0?.92:.08,eo=r*(2.6+t*1.4)}if(e.onsets.hat.hit){let t=w(e.onsets.hat.strength*.4*c,.15,1);Y=Math.max(Y,t)}else Y=Math.max(Y,w(e.onsets.hat.envelope*.45*c,0,.6));e.silent||G<.08&&e.beat.confidence<.3?(ia+=o,!ut&&ia>3.2&&B!==`incense`&&(B=`incense`)):(!ut&&ia>3.2&&B===`incense`&&G>.22&&le>=.5&&(B=U>.45?`vortex`:`tunnel`),ia=Math.max(0,ia-o*2)),to+=(e.level.rms-to)*Math.min(1,o/.3),no+=(e.level.rms-no)*Math.min(1,o/6),ro=Math.max(0,ro-o),lt&&!oo&&s>1.8?(oo=!0,es()):s>5&&ro<=0&&!io&&Q===0&&to>no*1.48+.06&&U>.38&&!e.silent&&(io=!0),Q===1?(ao+=o)>=.14&&(Q=2,ao=0,so=1,ut||(B=B===`jets`?`vortex`:`jets`),en||(ti=V,V=(V+1)%te.length,H=0)):Q===2&&(ao+=o)>=.65&&(Q=0,ao=0),H<1&&(H=Math.min(1,H+o*1.4)),ci>0&&(ci=Math.max(0,ci-o))}function rs(e,t,n){let r=w(e,.5,3),i=r**.45,a=A>k,o=Math.min(k,A),s=ci>0?1.15:0,c=[[0,0,1,0],[0,0,-1,0],[0,0,1,0],[0,0,-1,0]],l=[[.04,0,0,0],[.04,0,0,1],[.03,0,0,.3],[.03,0,0,.7]],u=[[.5,.5,0,0],[.5,.5,.25,0],[.5,.5,.5,0],[.5,.5,.75,0]],d=Math.sin(X)*.28+(K-.5)*.38,f=w(1-na*.35,.65,1.35),ee=w(1+na*.35,.65,1.35),p=0;if(B===`vortex`){let e=a?k*.26:k*.36,t=a?A*.34:A*.14,r=(a?-1.18:-.22)+d*.45,o=(a?1.96:Math.PI-.22)-d*.45,p=.74+U*.78+J*1.28+s*.9,m=(n?.36:.42+G*.46+J*1.12)+s*.92,h=.038*i*(1+.16*ea),g=ui===0?1.18:.85;c[0]=[-e,t,Math.cos(r),Math.sin(r)],l[0]=[h,p*g*f,m*g*f,.08],u[0]=[.65+J*.9,.65,0,1];let _=ui===1?1.18:.85;c[1]=[e,-t,Math.cos(o),Math.sin(o)],l[1]=[h,p*_*ee,m*_*ee,.92],u[1]=[.55+ra*.7,.72,.33,1],c[2]=[Math.sin(X*.7)*.16*k,A*.38,Math.sin(d)*.4,-1],l[2]=[.022*i,.42+W*.6,(.28+W*.55)*(n?.3:1),.5],u[2]=[.85,.95,.6,.7]}else if(B===`tunnel`){p=.108*o*w(i,.65,1.55);let e=.98+U*.68+J*.98+s*.85,t=(n?.48:.58+G*.44+J*.85)+s*.9,r=.021*i,d=[-.19,-.065,.065,.19];for(let n=0;n<4;n++){let i=d[n]*o+Math.sin(X+n*.9)*.025;a?c[n]=[i,A*.44,Math.sin(X*.6+n)*.06,-1]:c[n]=[-k*.44,i,1,Math.sin(X*.6+n)*.06],l[n]=[r,e*(.9+n%2*.15),t,n%2==0?.12:.88],u[n]=[.35+J*.4,.92,n*.22,1]}}else if(B===`incense`){let e=Math.sin(Z)*.08*k,t=.48+W*.32+J*.45+s*.55,n=.92+G*.45+J*.55+s*.85,r=.02*i;c[0]=[-.15*k+e,A*.34,.12+Math.sin(X)*.22,-1],l[0]=[r,t*1.08,n*1.08,.12],u[0]=[1.35+J*.65,1,0,1],c[1]=[.15*k-e*.7,A*.34,-.12-Math.sin(X*.85)*.22,-1],l[1]=[r*.94,t*.96,n*.92,.88],u[1]=[1.15+ra*.5,1,.45,.95]}else{let e=k*.34,t=A*.3,r=[[-e,t],[e,-t],[-e,-t],[e,t]],a=.78+U*.85+J*1.15+s*.85,o=(n?.35:.44+G*.48+J*.92)+s*.85,d=.036*i,p=.34+.22*Math.sin(X);for(let e=0;e<4;e++){let[t,n]=r[e],i=Math.hypot(t,n)||1,s=-t/i*Math.cos(p)- -n/i*Math.sin(p),m=-t/i*Math.sin(p)+-n/i*Math.cos(p),h=e<2||G>.22||J>.25||ci>0?1:.45;c[e]=[t,n,s,m],l[e]=[d,a*(e%2==0?f:ee),o*h,e%2==0?.1:.9],u[e]=[.6+J*.8,.78,e*.24,h]}}let m=Math.min(1,t*5.2);for(let e=0;e<4;e++){for(let t=0;t<4;t++)$[e][t]=T($[e][t],c[e][t],m),co[e][t]=T(co[e][t],l[e][t],m),lo[e][t]=T(lo[e][t],u[e][t],m);let t=Math.hypot($[e][2],$[e][3]);t>1e-4?($[e][2]/=t,$[e][3]/=t):($[e][2]=1,$[e][3]=0)}uo=T(uo,p,Math.min(1,t*3.8));let h=0,g=0,_=1.08,v=0,y=w(.84+.16*r,.84,1.32);ni===`wide`?(_=1.08*y,h=Math.sin(Z*.4)*.022*k,g=Math.cos(Z*.35)*.014*A,v=Math.sin(Z*.25)*.022):ni===`macro`?(_=1.42*y,h=Math.sin(Z*.55)*.08*k,g=Math.cos(Z*.48)*.05*A,v=Math.sin(Z*.35)*.04):ni===`low`?(_=1.16*y,h=-.04*k+Math.sin(Z*.4)*.03*k,g=.07*A,v=-.045):(_=(1.12+.14*Math.sin(Z*.45))*y,h=Math.sin(Z*.65)*.09*k,g=Math.cos(Z*.52)*.06*A,v=Math.sin(Z*.4)*.055);let b=Math.min(1,t*2.4);ri=T(ri,h,b),ii=T(ii,g,b),ai=T(ai,_,b),oi=T(oi,v,b)}function is(e,t,n,r){let i=an/on,a=te[ti],o=te[V],s=H*H*(3-2*H),c=(e,t)=>[T(e[0],t[0],s),T(e[1],t[1],s),T(e[2],t[2],s)],l=c(a.key,o.key),u=c(a.rim,o.rim),d=c(a.smokeA,o.smokeA),f=c(a.smokeB,o.smokeB),ee=T(a.exposure,o.exposure,s),p=T(a.bloom,o.bloom,s),m=-k*.56+Math.sin(aa*.7)*.1*k,h=-A*.56+Math.cos(aa*.5)*.06*A,g=.06*k+Math.sin(aa*.9)*.12*k,_=.04*A+(K-.5)*.16*A,v=Math.atan2(_-h,g-m),b=k*.58+Math.cos(aa*.65)*.08*k,x=A*.54+Math.sin(aa*.55)*.08*A,S=-.04*k-Math.sin(aa*.8)*.1*k,ne=-.04*A-(K-.5)*.14*A,re=Math.atan2(ne-x,S-b),ie=Q===1?.2:1,C=(.68+U*.34+q*1.45+so*1.15)*ie,ae=(.56+W*.32+ra*1.55+Y*.26+so*.9)*ie,oe=A>k,se=oe?0:-k*.14,ce=oe?A*.14:0,le=.05,ue=0;Q===1?(le=.22,ue=-1.6):Q===2&&(le=.05+ao*.92,ue=Math.max(0,1-ao/.65)*2.8);let de=r%360*Math.PI/180,et=y.indexOf(B),tt=(B===`incense`?11:B===`tunnel`?18:21)+W*10+Y*7,nt=B===`incense`?.56:.22+U*.14,rt=B===`incense`?.05:B===`tunnel`?.14+G*.1:.4+G*.24,it=ai*(1+q*.035+so*.06);O.set([an,on,i,e%1e3],0),O.set([k,A,1/j.w,1/j.h],4),O.set([1/F.w,1/F.h,1/I.w,1/I.h],8),O.set([t,tt,nt,rt],12),O.set([ri,ii,it,oi],16),O.set([se,ce,uo,eo],20),O.set([m,h,v,.81],24),O.set([b,x,re,.85],28),O.set([l[0],l[1],l[2],C],32),O.set([u[0],u[1],u[2],ae],36),O.set([d[0],d[1],d[2],ee],40),O.set([f[0],f[1],f[2],p],44),O.set([q,ra,Y,U],48),O.set([W,ta,G,w(.45+G*1.1,.25,1.6)],52),O.set([Math.cos(de),Math.sin(de),si,.013+U*.011+q*.022],56),O.set([et,so,w(n,.5,3),.92+ta*.35],60),O.set([oa,sa,ca,la],64),O.set([.055,ua*2.1,ua*.36,da],68),O.set([0,0,le,ue],72);for(let e=0;e<4;e++)O.set($[e],76+e*4),O.set(co[e],92+e*4),O.set(lo[e],108+e*4)}function as(e,t,n,r){x.bindFramebuffer(x.FRAMEBUFFER,e.fbo),x.viewport(0,0,e.w,e.h),D.use(t);for(let e=0;e<n.length;e++)x.activeTexture(x.TEXTURE0+e),x.bindTexture(x.TEXTURE_2D,n[e]);x.enable(x.BLEND),x.blendFunc(x.ONE,x.ONE),x.drawArraysInstanced(x.TRIANGLES,0,6,r),x.disable(x.BLEND)}return l.instance({camera:tn,resize:dr,frame({audio:e,settings:t,dt:n,time:r}){if(r>3&&ei(n),!R||!j||!M||!F||!rr||!ir||!N||!P||!tr||!nr||!I||!ar||!L||!or)return;si=(si+1)%65536;let i=Math.min(n,1/30),a=w(t.speed,.1,3),o=i*w(.45+.55*a,.25,1.9);ns(e,t.sensitivity,a,i,r),rs(t.scale,i,e.silent),is(r,o,t.scale,t.hueShift),ot.upload(),D.draw(tr,E.curl,[j.tex]),D.draw(M,E.vel,[j.tex,tr.tex,F.tex,rn]),[j,M]=[M,j],D.draw(nr,E.div,[j.tex]);for(let e=0;e<g;e++)D.draw(P,E.press,[N.tex,nr.tex]),[N,P]=[P,N];D.draw(M,E.proj,[j.tex,N.tex]),[j,M]=[M,j],D.draw(ir,E.dyeFwd,[F.tex,j.tex]),D.draw(rr,E.dyeAdv,[F.tex,ir.tex,j.tex,rn]),[F,rr]=[rr,F],D.draw(I,E.trans,[F.tex]),D.draw(ar,E.transBlur,[I.tex]),D.draw(or,E.moteSim,[L.tex,j.tex]),[L,or]=[or,L],D.draw(R,E.scene,[F.tex,ar.tex,j.tex]);let s=Math.round(m*v[un][1]);as(R,E.moteDraw,[L.tex,j.tex,ar.tex,F.tex],s),D.use(E.bloomDown),x.uniform1f(E.bloomDown.loc(`uThreshold`),1.05),D.draw(z[0],E.bloomDown,[R.tex]),x.uniform1f(E.bloomDown.loc(`uThreshold`),0);for(let e=1;e<z.length;e++)D.draw(z[e],E.bloomDown,[z[e-1].tex]);D.use(E.bloomUp);for(let e=sr.length-1;e>=0;e--)x.uniform1f(E.bloomUp.loc(`uWeight`),e===0?.65:.85),D.draw(sr[e],E.bloomUp,[(sr[e+1]??z[e+1]).tex,z[e].tex]);D.draw(null,E.final,[R.tex,sr[0].tex])},dispose(){cr(),lr(),L&&=(s(x,L),null),or&&=(s(x,or),null),x.deleteTexture(rn)}})};l(`mode`,`Scene`,y),l(`palette`,`Colors`,te.map(e=>e.name));export{E as default};