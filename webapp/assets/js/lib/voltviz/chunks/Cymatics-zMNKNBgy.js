import{t as e}from"./shots-j3XGsknx.js";import{i as t,r as n,t as r}from"./audio-CJlcJ_wn.js";import{a as i,i as a,n as o,r as s,t as c}from"./webgl2-dIQP40bx.js";import{r as l,t as u}from"./options-B0yfKLTx.js";function d(e){let t=[],n=[];for(let r=0;r<e;r++){let i=Math.cos(Math.PI*(r+.75)/(e+.5)),a=0;for(let t=0;t<50;t++){let t=1,n=0;for(let r=0;r<e;r++)[t,n]=[((2*r+1)*i*t-r*n)/(r+1),t];a=e*(i*t-n)/(i*i-1);let r=t/a;if(i-=r,Math.abs(r)<1e-14)break}t.push(i),n.push(2/((1-i*i)*a*a))}return{x:t,w:n}}function f(e,t){let n=new Float64Array(e+1),r=new Float64Array(e+1),i=new Float64Array(e+1);n[0]=1,e>0&&(n[1]=t,r[1]=1);for(let a=1;a<e;a++)n[a+1]=((2*a+1)*t*n[a]-a*n[a-1])/(a+1),r[a+1]=r[a-1]+(2*a+1)*n[a],i[a+1]=i[a-1]+(2*a+1)*r[a];return[n,r,i]}function p(e,t){let n=new Float64Array(t*t);for(let e=0;e<t;e++)n[e*t+e]=1;for(let r=0;r<30;r++){let r=0,i=0;for(let n=0;n<t;n++){i+=e[n*t+n]**2;for(let i=n+1;i<t;i++)r+=e[n*t+i]**2}if(r<1e-18*i)break;for(let r=0;r<t;r++)for(let i=r+1;i<t;i++){let a=e[r*t+i];if(a*a<1e-24*Math.abs(e[r*t+r]*e[i*t+i]))continue;let o=(e[i*t+i]-e[r*t+r])/(2*a),s=(o<0?-1:1)/(Math.abs(o)+Math.hypot(1,o)),c=1/Math.hypot(1,s),l=s*c;for(let n=0;n<t;n++){let a=e[n*t+r],o=e[n*t+i];e[n*t+r]=c*a-l*o,e[n*t+i]=l*a+c*o}for(let a=0;a<t;a++){let o=e[r*t+a],s=e[i*t+a];e[r*t+a]=c*o-l*s,e[i*t+a]=l*o+c*s;let u=n[r*t+a],d=n[i*t+a];n[r*t+a]=c*u-l*d,n[i*t+a]=l*u+c*d}}}return n}function m(e,t,n=4*t){let{hx:r,hy:i,stiffness:[a,o,s,c]}=e,l=d(n),u=l.x.map(e=>f(t,e)),m=1/r,h=1/i,g=[],_=e.symmetricX?[[0,0],[0,1],[1,0],[1,1]]:[[null,0],[null,1]];for(let[d,f]of _){let _=[],v=[];for(let e=0;e<=t;e++)for(let n=f;n<=t;n+=2)(d===null||e%2===d)&&e+n<=1.4*t&&(_.push(e),v.push(n));let y=_.length,b=new Float64Array(y*y),x=new Float64Array(y*y),S=new Float64Array(y),C=new Float64Array(y),w=new Float64Array(y),T=new Float64Array(y);for(let t=0;t<n;t++)if(!(e.symmetricX&&l.x[t]<0))for(let d=0;d<n;d++){if(l.x[d]<0)continue;let f=Math.min(1,Math.max(0,.5-e.outline(l.x[t]*r,l.x[d]*i)*n*.35)),p=l.w[t]*l.w[d],g=p*Math.max(f,1e-5),E=p*Math.max(f,1e-9),[D,ee,O]=u[t],[k,A,j]=u[d];for(let e=0;e<y;e++){let t=_[e],n=v[e];S[e]=D[t]*k[n],C[e]=O[t]*k[n]*m*m,w[e]=D[t]*j[n]*h*h,T[e]=ee[t]*A[n]*m*h}for(let e=0;e<y;e++){let t=E*S[e],n=g*(a*C[e]+s*w[e]),r=g*(o*w[e]+s*C[e]),i=g*c*T[e];for(let a=0;a<=e;a++)x[e*y+a]+=t*S[a],b[e*y+a]+=n*C[a]+r*w[a]+i*T[a]}}for(let e=0;e<y;e++)for(let t=0;t<e;t++)b[t*y+e]=b[e*y+t];let E=new Float64Array(y*y);for(let e=0;e<y;e++)for(let t=0;t<=e;t++){let n=x[e*y+t];for(let r=0;r<t;r++)n-=E[e*y+r]*E[t*y+r];E[e*y+t]=e===t?Math.sqrt(Math.max(n,1e-14)):n/E[t*y+t]}for(let e=0;e<y;e++)for(let t=0;t<y;t++){let n=b[t*y+e];for(let r=0;r<t;r++)n-=E[t*y+r]*b[r*y+e];b[t*y+e]=n/E[t*y+t]}for(let e=0;e<y;e++)for(let t=0;t<y;t++){let n=b[e*y+t];for(let r=0;r<t;r++)n-=E[t*y+r]*b[e*y+r];b[e*y+t]=n/E[t*y+t]}let D=p(b,y);for(let e=0;e<y;e++){let n=b[e*y+e];if(!(n>.1))continue;let r=new Float64Array(y),i=new Float64Array((t+1)**2);for(let n=y-1;n>=0;n--){let a=D[e*y+n];for(let e=n+1;e<y;e++)a-=E[e*y+n]*r[e];r[n]=a/E[n*y+n],i[_[n]*(t+1)+v[n]]=r[n]}g.push({omega:Math.sqrt(n),coef:i,degree:t})}}return g.sort((e,t)=>e.omega-t.omega)}function h(e,t){let n=e.degree+1,r=new Float32Array(t*t),i=new Float64Array(t*n),a=Array.from({length:t},(n,r)=>f(e.degree,(r+.5)/t*2-1)[0]);for(let r=0;r<t;r++)for(let t=0;t<n;t++){let o=0;for(let i=0;i<n;i++)o+=a[r][i]*e.coef[i*n+t];i[r*n+t]=o}for(let e=0;e<t;e++)for(let o=0;o<t;o++){let s=0;for(let t=0;t<n;t++)s+=i[o*n+t]*a[e][t];r[e*t+o]=s}return r}var g=2073600,_=512,v=192,y=512,b=1024,x=128,S=6,C=4,w=24,T=320,E=1.3,D=4,ee=80,O=[[1,1],[.85,.86],[.7,.74],[.5,.62]],k=`
layout(std140) uniform U {
  vec4 res;      // w, h, aspect, time
  vec4 camP;     // position, focal length
  vec4 camR;     // right, frame number
  vec4 camU;     // up, aperture
  vec4 camF;     // forward, focus distance
  vec4 plate;    // half size x, y, material, grain radius
  vec4 light;    // direction to the key light, dark (0 = studio, 1 = only the sand glows)
  vec4 sim;      // dt, vibration, gravity, table depth
  vec4 mus;      // flex (signed), hat, level, pulse
  vec4 slotW;    // weights of the figures that sound now
  vec4 slotT;    // their tiles
  vec4 sand;     // grain colour, fade
  vec4 glowA;    // glow of a slow grain, exposure
  vec4 glowB;    // glow of a fast grain, bloom
  vec4 misc;     // restart, throw (drop), tilt x, tilt y
  vec4 misc2;    // light sweep, grain noise, hue rotation (cos, sin)
  vec4 waves[${D}]; // x, y, age, strength
} u;
`,A=`
uniform sampler2D sdfT;
float outline(vec2 p) {
  vec2 box = u.plate.xy * ${E.toFixed(2)};
  // the texture ends at its box; further out the distance goes on
  return textureLod(sdfT, p / box * 0.5 + 0.5, 0.0).r + length(max(abs(p) - box, 0.0));
}
vec2 plateUv(vec2 p) { return p / u.plate.xy * 0.5 + 0.5; }

const float PIN_RADIUS = 0.021, PIN_SHAFT = 0.063;

// Trace towards the camera from the label or a grain. The top hemisphere
// joins the straight shaft at its equator, so the tip never overhangs.
bool spindleHit(vec3 p, vec3 view, out vec3 hit) {
  vec3 q = p - vec3(0.0, 0.0, PIN_SHAFT);
  float b = dot(q, view);
  float h = b * b + PIN_RADIUS * PIN_RADIUS - dot(q, q);
  if (h >= 0.0) {
    float t = sqrt(h) - b;
    hit = p + t * view;
    if (t >= 0.0 && hit.z >= PIN_SHAFT) return true;
  }
  float a = dot(view.xy, view.xy);
  b = dot(p.xy, view.xy);
  h = b * b + a * (PIN_RADIUS * PIN_RADIUS - dot(p.xy, p.xy));
  if (h < 0.0 || a < 1e-8) return false;
  float t = (sqrt(h) - b) / a;
  hit = p + t * view;
  return t >= 0.0 && hit.z >= 0.0 && hit.z <= PIN_SHAFT;
}
`,j=`
uvec3 pcg(uvec3 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return v;
}
vec3 rand3(uvec3 v) { return vec3(pcg(v)) / 4294967295.0; }
`,te=c+k+`
uniform sampler2D figT;
float tile(float t, vec2 uv) {
  vec2 cell = vec2(mod(t, ${S}.0), floor(t / ${S}.0));
  uv = clamp(uv, 0.5 / ${x}.0, 1.0 - 0.5 / ${x}.0);
  return textureLod(figT, (cell + uv) / vec2(${S}.0, ${C}.0), 0.0).r;
}
float w(vec2 uv) {
  float s = 0.0;
  for (int i = 0; i < 4; i++) if (abs(u.slotW[i]) > 0.001) s += u.slotW[i] * tile(u.slotT[i], uv);
  return s;
}
void main() {
  float e = 1.0 / ${x}.0;
  vec2 g = vec2(w(vUv + vec2(e, 0.0)) - w(vUv - vec2(e, 0.0)), w(vUv + vec2(0.0, e)) - w(vUv - vec2(0.0, e)));
  fragColor = vec4(w(vUv), g / (4.0 * e * u.plate.xy), 1.0);
}
`,ne=`
in vec2 vUv;
layout(location = 0) out vec4 outP;
layout(location = 1) out vec4 outV;
${k}${A}${j}
uniform sampler2D posT;
uniform sampler2D velT;
uniform sampler2D fieldT;
uniform sampler2D heapT;

vec3 sprinkle(uvec3 k) {
  // the best of a few places: on the plate, and rather where it stands still
  vec3 best = vec3(0.0);
  float least = 9.0;
  for (uint i = 0u; i < 5u; i++) {
    vec3 h = rand3(k + uvec3(0u, 0u, 7919u * (i + 1u)));
    vec3 p = vec3((h.xy * 2.0 - 1.0) * u.plate.xy * 0.97, 0.45 + 0.5 * h.z);
    float bad = outline(p.xy) < -0.02 ? abs(textureLod(fieldT, plateUv(p.xy), 0.0).r) : 5.0;
    if (bad < least) { least = bad; best = p; }
  }
  return best;
}

void main() {
  ivec2 c = ivec2(gl_FragCoord.xy);
  uvec3 key = uvec3(uvec2(c), uint(u.camR.w));
  vec3 h = rand3(key), h2 = rand3(key + uvec3(0u, 0u, 104729u));
  vec4 A = texelFetch(posT, c, 0), B = texelFetch(velT, c, 0);
  vec3 p = A.xyz, v = B.xyz;
  float id = A.w, st = B.w, dt = u.sim.x, r = u.plate.w;

  if (u.misc.x > 0.5) { // a new plate: pour the sand
    id = h.x;
    p = sprinkle(key);
    v = vec3(0.0);
    st = -0.001 - 1.3 * h2.x * h2.x;
  } else if (st < 0.0) {
    st += dt;
    if (st >= 0.0) st = 0.0;
  } else if (st > 1.0) {
    st -= dt;
    if (st <= 1.0) { p = sprinkle(key); v = vec3(0.0); st = -0.001 - 1.5 * h.x; }
  } else {
    float sd = outline(p.xy);
    bool above = p.z > -0.004;
    vec2 uv = plateUv(p.xy);
    vec2 px = vec2(1.5 / ${y}.0);
    float H = textureLod(heapT, uv, 0.0).r;
    float rest = r + H * fract(id * 7.13);
    if (sd < 0.0 && above && p.z <= rest + 0.006 && v.z <= 0.05) {
      // lying on the plate
      vec3 F = textureLod(fieldT, uv, 0.0).rgb;
      float a = u.sim.y * min(abs(F.x), 1.2);
      float move = smoothstep(0.03, 0.1, a);
      v = vec3(v.xy * exp(-dt * 24.0), 0.0);
      p.z += (rest - p.z) * min(1.0, dt * 22.0);
      // a heap steeper than sand can stand slides down
      vec2 gH = vec2(textureLod(heapT, uv + vec2(px.x, 0.0), 0.0).r - textureLod(heapT, uv - vec2(px.x, 0.0), 0.0).r,
                     textureLod(heapT, uv + vec2(0.0, px.y), 0.0).r - textureLod(heapT, uv - vec2(0.0, px.y), 0.0).r) / (4.0 * px * u.plate.xy);
      float slope = length(gH);
      p.xy -= gH / max(slope, 1e-4) * max(0.0, slope - 0.55) * dt * (0.05 + 0.35 * fract(id * 7.13));
      if (h.x < move * dt * 17.0) {
        // thrown up by the plate, and away from where it moves most
        vec2 g = F.yz * sign(F.x);
        vec2 to = -g / max(length(g), 0.6);
        v.z = sqrt(a) * (0.35 + 0.75 * h.y);
        float ang = 6.2832 * h.z;
        v.xy = (to * (0.2 + 0.75 * a) + vec2(cos(ang), sin(ang)) * 0.32 * a * h2.x + u.misc.zw * 0.3) * min(1.0, a * 3.0);
      }
      // blows: a ring that runs through the plate
      for (int i = 0; i < ${D}; i++) {
        vec4 w = u.waves[i];
        if (w.w < 0.01) continue;
        vec2 d = p.xy - w.xy;
        float l = length(d), f = (l - w.z * 4.2) / 0.11;
        float s = w.w * exp(-f * f) * exp(-l * 0.45) * (0.5 + 0.5 * min(1.0, abs(F.x) * 2.0));
        if (h2.y < s * dt * 60.0 * 0.8) {
          v.z = max(v.z, (0.45 + 0.95 * h2.z) * (0.35 + s) * 1.15);
          v.xy += d / max(l, 0.05) * 0.16 * s * h.y;
        }
      }
      if (u.misc.y > 0.0 && h2.x < 0.8) { // the drop
        float ang = 6.2832 * h.z;
        v = vec3(p.xy * 0.55 * h.y + vec2(cos(ang), sin(ang)) * 0.5 * h2.z * h2.z, (0.9 + 2.2 * h2.y * h2.y + 0.6 * h.x) * u.misc.y);
      }
    } else {
      v.z -= u.sim.z * dt;
      v.xy *= exp(-dt * 0.7);
    }
    vec3 q = p + v * dt;
    // The spindle keeps the center clear without changing the disc's vibration modes.
    if (u.plate.z == 1.0 && q.z >= 0.0 && length(q.xy) < PIN_RADIUS + r) {
      vec3 delta = vec3(q.xy, max(q.z - PIN_SHAFT, 0.0));
      float d = length(delta);
      if (d < PIN_RADIUS + r) {
        vec3 n = d > 1e-7 ? delta / d : vec3(1.0, 0.0, 0.0);
        q += n * (PIN_RADIUS + r - d);
        v -= n * (1.3 * min(dot(v, n), 0.0));
      }
    }
    float sq = outline(q.xy);
    if (above && sd < 0.0 && sq >= 0.0 && q.z < 0.1 && h.y < 0.93) { // most grains stay at the rim
      v.xy *= -0.35;
      q.xy = p.xy;
      sq = sd;
    }
    if (above && sq < 0.0 && q.z < rest) {
      q.z = rest;
      if (v.z < -0.55) { v.z *= -0.3; v.xy = v.xy * 0.45 + (h2.xy - 0.5) * 0.16; }
      else v = vec3(v.xy * 0.2, 0.0);
    }
    if (q.z < -u.sim.w + r) {
      q.z = -u.sim.w + r * (1.0 + id);
      v = vec3(0.0);
      st = 3.0 + 7.0 * h.z;
    }
    p = q;
  }
  outP = vec4(p, id);
  outV = vec4(v, st);
}
`,re=k+`
uniform sampler2D posT;
uniform sampler2D velT;
uniform float uShadow;
void main() {
  ivec2 c = ivec2(gl_VertexID % ${_}, gl_VertexID / ${_});
  vec3 p = texelFetch(posT, c, 0).xyz;
  float st = texelFetch(velT, c, 0).w;
  bool skip = st < 0.0 || st > 1.0 || p.z < 0.0 || (uShadow < 0.5 && p.z > 0.07);
  vec2 q = p.xy - uShadow * u.light.xy / u.light.z * p.z;
  gl_Position = skip ? vec4(9.0, 9.0, 9.0, 1.0) : vec4(q / u.plate.xy, 0.0, 1.0);
  gl_PointSize = 1.0;
}
`,ie=`
out vec4 fragColor;
void main() { fragColor = vec4(1.0); }
`,ae=c+k+`
uniform sampler2D src;
uniform vec3 uStep; // direction, gain
void main() {
  float s = 0.0, n = 0.0;
  for (int i = -4; i <= 4; i++) {
    float k = exp(-float(i * i) / 7.0);
    s += k * textureLod(src, vUv + uStep.xy * float(i), 0.0).r;
    n += k;
  }
  fragColor = vec4(s / n * uStep.z);
}
`,oe=c+k+A+j+`
// what a polished plate mirrors: long soft boxes over a dark studio
vec3 room(vec3 d) {
  vec2 e = d.xy / max(d.z, 0.08);
  float s = u.misc2.x;
  float a = exp(-pow(abs(e.x * 0.8 + e.y * 0.6 - 0.75 - s), 2.0) * 26.0);
  float b = exp(-pow(abs(e.x * 0.8 + e.y * 0.6 + 1.05 - s * 0.5), 2.0) * 60.0);
  float c = exp(-dot(e - vec2(-0.2 + s, 0.9), e - vec2(-0.2 + s, 0.9)) * 1.6);
  return vec3(1.0, 0.86, 0.68) * a * 1.5 + vec3(0.5, 0.7, 1.0) * b * 0.8 + vec3(0.9, 0.85, 0.8) * c * 0.35 + vec3(0.012, 0.014, 0.018) * (1.0 + d.z);
}

uniform sampler2D fieldT;
uniform sampler2D shadowT;
uniform sampler2D heapT;
uniform sampler2D noiseT;
uniform sampler2D labelT;
uniform bool uRemoteLabel;
uniform float uNeedle;

float gPx; // size of a pixel on the plate
/** Noise at s cells per unit, smoothed to the pixel. */
float noise(vec2 p, vec2 s) { return textureLod(noiseT, p * s / 256.0, log2(max(gPx * max(s.x, min(s.y, 300.0)), 1.0))).r; }
float noise(vec2 p, float s) { return noise(p, vec2(s)); }

float sandShadow(vec2 p) {
  vec2 uv = plateUv(p);
  vec2 d = vec2(1.2 / ${b}.0);
  float s = textureLod(shadowT, uv, 0.0).r * 2.0 + textureLod(shadowT, uv + d * vec2(1.0, 0.5), 0.0).r + textureLod(shadowT, uv + d * vec2(-0.5, 1.0), 0.0).r
          + textureLod(shadowT, uv + d * vec2(-1.0, -0.5), 0.0).r + textureLod(shadowT, uv + d * vec2(0.5, -1.0), 0.0).r;
  return exp(-s / 6.0 * 1.5);
}

vec3 wood(vec2 p, vec3 a, vec3 b, float rings, float stretch) {
  float w = p.y + 0.035 * (noise(p, vec2(0.9, 2.0)) - 0.5);
  float g = fract(w * rings + 0.25 * noise(vec2(p.x, w), vec2(0.6, rings * 0.5)));
  float late = smoothstep(0.35, 0.95, g) * (1.0 - smoothstep(0.95, 1.0, g));
  float fibre = noise(p, vec2(stretch, 260.0)) * 0.6 + noise(p, vec2(stretch * 3.0, 700.0)) * 0.4;
  return mix(a, b, late * 0.75) * (0.8 + 0.4 * fibre);
}

float stripe(float d, float halfWidth) {
  return 1.0 - smoothstep(halfWidth - gPx * 0.6, halfWidth + gPx * 0.6, abs(d));
}

// A turned metal knob with a fluted edge and a brushed face.
vec3 knob(vec2 p, float r, vec3 tint, vec3 L, vec3 base) {
  float d = length(p);
  base *= 0.25 + 0.75 * smoothstep(r, r * 1.7, length(p + L.xy * r * 0.4));
  if (d >= r) return base;
  float a = atan(p.y, p.x);
  float flute = 0.48 + 0.45 * sin(a * 54.0);
  float brush = 0.1 * noise(vec2(d, 0.0), 180.0);
  float sun = abs(dot(p / max(d, 0.001), L.xy));
  float shine = 0.07 + 0.5 * pow(sun, 6.0) + brush;
  if (d > 0.83 * r) shine = (0.18 + flute) * (0.14 + 1.6 * sun * sun);
  return tint * (shine + 0.8 * stripe(d - 0.83 * r, 0.003));
}

// Intersect the tuning knob's cap and cylindrical side from the top of the cabinet.
vec3 tuningKnob(vec2 p, vec2 ray, vec3 L, vec3 base) {
  const float r = 0.146;
  const vec3 brass = vec3(0.93, 0.53, 0.17);
  vec2 top = p + ray * 0.068;
  if (length(top) < r) return knob(top, r, brass, L, base);
  float a = max(dot(ray, ray), 0.00001);
  float b = dot(p, ray);
  float disc = b * b - a * (dot(p, p) - r * r);
  if (disc > 0.0) {
    float z = (sqrt(disc) - b) / a;
    if (z > 0.0 && z < 0.068) {
      vec2 n = (p + ray * z) / r;
      float flute = 0.6 + 0.38 * sin(54.0 * atan(n.y, n.x));
      return brass * flute * (0.13 + max(0.0, dot(n, L.xy))) * (0.42 + 8.0 * z);
    }
  }
  return base * (0.18 + 0.82 * smoothstep(r, r + 0.086, length(p + L.xy * 0.072)));
}

// Shadow and reflection bands along the parked pickup arm, to the right of the record.
vec3 turntable(vec2 p, vec3 L, vec3 base) {
  float r = length(p);
  if (r < 1.075) {
    float a = atan(p.y, p.x);
    float knurl = 0.56 + 0.44 * sin(a * 360.0);
    float shine = pow(abs(cos(a + 0.9 + u.misc2.x)), 8.0);
    return vec3(0.9, 0.73, 0.54) * (0.12 + shine) *
      (0.08 + stripe(r - 1.042, 0.019) * knurl + stripe(r - 1.015, 0.003) + stripe(r - 1.066, 0.004));
  }
  base *= 0.4 + 0.6 * smoothstep(1.075, 1.19, r);
  vec2 arm = p - vec2(1.25, 0.68);
  arm.x -= arm.y * 0.095;
  if (arm.y < 0.0 && arm.y > -1.07) {
    base *= 1.0 - 0.75 * stripe(arm.x - 0.055, 0.036);
    float band = stripe(arm.x + 0.011, 0.004) + 0.36 * stripe(arm.x - 0.015, 0.003);
    base = mix(base, vec3(0.9, 0.82, 0.74) * (0.055 + band), stripe(arm.x, 0.026));
  }
  vec2 head = arm + vec2(0.0, 1.12);
  if (abs(head.x) < 0.061 && abs(head.y) < 0.129) {
    base = vec3(0.022) + vec3(0.21, 0.115, 0.05) * stripe(head.x + 0.056, 0.003);
    base += vec3(0.5) * stripe(length(vec2(abs(head.x) - 0.033, head.y + 0.04)), 0.009);
  }
  return knob(arm, 0.148, vec3(0.47, 0.4, 0.32), L, base);
}

// Each overlapping hammer blow leaves a shallow cup with a glint on one lip.
vec2 hammer(vec2 p) {
  vec2 q = p * 33.0 + vec2(noise(p, 9.0), noise(p + 1.0, 9.0)) * 1.6;
  vec2 dent = vec2(0.0);
  for (int i = 0; i < 2; i++) for (int j = 0; j < 2; j++) {
    vec2 cell = floor(q) + vec2(i, j);
    vec3 h = rand3(uvec3(ivec2(cell) + 128, 12));
    vec2 v = cell + (h.xy - 0.5) * 0.46 - q;
    float d = dot(v, v) / (0.27 + 0.23 * h.z);
    dent += v * (1.0 - smoothstep(0.61, 1.0, d));
  }
  return dent * (1.0 - smoothstep(0.008, 0.028, gPx));
}

vec3 drum(vec2 p, float sd, vec3 N, vec3 rd, vec3 L, float sh) {
  // Dents break up the reflection. The high spots are rubbed bright and the valleys tarnish.
  float mottling = noise(p, 4.0) * 0.55 + noise(p, 13.0) * 0.28 + noise(p, 48.0) * 0.17;
  vec2 dents = hammer(p);
  float grain = noise(p, 260.0);
  vec3 n = normalize(N + vec3(dents * 0.36 + (grain - 0.5) * 0.08, 0.0));
  vec3 R = reflect(rd, n);
  vec3 bronze = mix(vec3(0.24, 0.079, 0.018), vec3(0.93, 0.48, 0.105), smoothstep(0.02, 0.96, mottling));
  float dl = max(0.0, dot(L, n));
  float polish = pow(max(0.0, dot(R, L)), 10.0);
  vec3 c = bronze * (vec3(1.0, 0.84, 0.64) * (0.085 + 0.61 * dl + 1.5 * polish) + room(R) * 0.48);
  c += vec3(1.0, 0.56, 0.18) * stripe(sd + 0.009, 0.002) * dl;
  return c * (0.77 + 0.43 * grain) * (0.21 + 0.79 * sh);
}

vec3 spindleSilver(vec3 hit, vec3 rd, vec3 key, float pixelWidth) {
  vec3 n = normalize(vec3(hit.xy, max(0.0, hit.z - PIN_SHAFT)));
  vec3 R = reflect(rd, n);
  // The straight sides reflect below the horizon. Wrap two tall studio lights
  // around the shaft and let the rounded tip pick up the overhead boxes.
  vec2 right = u.camR.xy;
  vec2 az = vec2(dot(R.xy, right), dot(R.xy, vec2(right.y, -right.x))) / max(length(R.xy), 0.001);
  float sweep = u.misc2.x;
  float a = length(az - normalize(vec2(-0.88 + sweep, 0.69)));
  float b = length(az - normalize(vec2(0.94, -0.25 + 0.6 * sweep)));
  float blur = 0.08 + min(0.2, pixelWidth / PIN_RADIUS);
  float cool = 2.6 * (1.0 - smoothstep(0.22 - blur, 0.22 + blur, a)) + 0.42 * exp(-2.2 * a * a);
  float warm = 1.5 * (1.0 - smoothstep(0.14 - blur, 0.14 + blur, b)) + 0.18 * exp(-3.0 * b * b);
  vec3 studio = vec3(0.82, 0.91, 1.0) * cool + vec3(1.0, 0.93, 0.81) * warm;
  vec3 overhead = room(R) + key * 1.8 * pow(max(0.0, dot(R, u.light.xyz)), 36.0);
  float rim = pow(1.0 - clamp(dot(n, -rd), 0.0, 1.0), 3.0);
  vec3 silver = vec3(0.032, 0.036, 0.042) + 0.65 * rim + mix(studio, overhead, smoothstep(-0.1, 0.42, R.z));
  return silver * (0.2 + 0.8 * smoothstep(0.0, 0.018, hit.z));
}

vec3 record(vec2 p, vec3 R, float dl, float fres, float sh, inout float reveal) {
  float r = length(p);
  vec2 radial = p / max(r, 0.001);
  // A pair of narrow highlights across the grooves. Fade the finest cuts out before they alias.
  vec2 axis = normalize(vec2(0.76, -0.65 + u.misc2.x) + R.xy * 0.5);
  float fan = pow(abs(dot(axis, radial)), 30.0);
  float grooves = 0.75 + 0.43 * sin(r * 1390.0) * (1.0 - smoothstep(0.001, 0.003, gPx));
  float bands = stripe((fract(r * 6.2) - 0.5) / 6.2, 0.0056);
  grooves *= (0.45 + noise(vec2(r, 0.0), 430.0)) * (1.0 - 0.75 * bands);
  vec3 c = vec3(0.005, 0.004, 0.005) + room(R) * (0.026 + 0.5 * fres);
  c += vec3(0.104, 0.154, 0.21) * fan * grooves + vec3(0.007) * grooves;
  c += vec3(0.065) * (stripe(r - 0.981, 0.003) + stripe(r - 0.355, 0.002));
  if (r < 0.315) {
    float paper = noise(p, 18.0) * 0.55 + noise(p, 190.0) * 0.45;
    c = mix(vec3(0.28, 0.022, 0.009), vec3(0.99, 0.156, 0.038), paper);
    // Print the cover on the paper, leaving a narrow rim around the artwork.
    float lod = log2(max(1.0, gPx * float(textureSize(labelT, 0).x) / 0.58));
    vec2 printPos = u.res.z < 1.0 ? vec2(p.y, -p.x) : p;
    vec4 ink = textureLod(labelT, 0.5 + printPos * vec2(1.0, -1.0) / 0.58, lod);
    float mask = stripe(r, 0.29);
    c = mix(c, ink.rgb * (0.8 + 0.4 * paper), ink.a * mask);
    if (uRemoteLabel) c *= 1.0 - mask;
    c *= 0.22 + 0.68 * dl;
    c += vec3(0.44, 0.25, 0.073) * (stripe(r - 0.29, 0.002) + stripe(r - 0.081, 0.002)) * paper;
    vec2 shadow = -u.light.xy * PIN_SHAFT / u.light.z;
    float along = clamp(dot(p, shadow) / dot(shadow, shadow), 0.0, 1.0);
    float d = length(p - shadow * along) - PIN_RADIUS;
    float shade = (0.36 + 0.64 * smoothstep(-0.006, 0.007 + 0.025 * along, d))
                * (0.18 + 0.82 * smoothstep(PIN_RADIUS, PIN_RADIUS + 0.012, r));
    c *= shade;
    // Let the browser composite display-only artwork under the paper, shadows and sand.
    if (uRemoteLabel) reveal = mask * shade * (0.25 + 0.75 * sh) * clamp(0.65 + 0.35 * dl + 0.15 * paper, 0.0, 1.0);
  }
  return c * (0.25 + 0.75 * sh);
}

vec3 radio(vec2 p, float sd, vec3 rd, vec3 R, float fres, float sh) {
  // The face, red pointer and scale sit at different depths beneath the grains.
  vec2 ray = rd.xy / sqrt(1.52 * 1.52 - dot(rd.xy, rd.xy));
  vec2 face = p + ray * 0.085;
  float v = noise(face, 5.0) * 0.6 + noise(face, 124.0) * 0.4;
  vec3 c = vec3(0.006, 0.057, 0.046) * (0.46 + 0.86 * v);
  float edge = -sd;
  c *= (0.48 + 0.52 * smoothstep(0.03, 0.26, edge));
  vec2 needle = p + ray * 0.042;
  float x = needle.x - uNeedle - 0.12 * needle.y;
  c *= 1.0 - 0.45 * stripe(x - 0.04, 0.016);
  c = mix(c, vec3(0.56, 0.024, 0.009) + vec3(0.34, 0.09, 0.04) * stripe(x + 0.007, 0.002), stripe(x, 0.012));
  vec2 scale = abs(p + ray * 0.016);
  float tick = abs(fract(scale.x * 32.0 + 0.5) - 0.5) / 32.0;
  float major = stripe((fract(scale.x * 8.0 + 0.5) - 0.5) / 8.0, 0.0075);
  float lengthY = 0.016 + 0.019 * major;
  if (scale.x < 0.952) c += vec3(0.73, 0.49, 0.22) * stripe(tick, 0.0017 + major * 0.0007)
      * stripe(scale.y - 0.745 + lengthY, lengthY);
  c *= 0.45 + 0.55 * sh;
  c *= 0.52 + 0.48 * sandShadow(face + u.light.xy * 0.065);
  c = mix(c, vec3(0.03, 0.21, 0.16) * (0.45 + 0.55 * sin(edge * 195.0)), stripe(edge - 0.04, 0.018));
  float lamp = length(vec2(abs(p.x) - u.plate.x + 0.085, p.y));
  c += vec3(1.0, 0.56, 0.15) * (3.4 * exp(-lamp * 29.0) + 0.44 * exp(-lamp * 5.7)) * (1.0 + u.mus.w * 0.7);
  c += room(R) * (0.029 + 0.46 * fres);
  if (edge < 0.025) c = vec3(0.86, 0.48, 0.15) * (0.12 + 0.55 * stripe(edge - 0.017, 0.003) + room(R));
  return c;
}

void main() {
  vec2 q = vec2(vUv.x * 2.0 - 1.0, 1.0 - vUv.y * 2.0) * vec2(u.res.z, 1.0);
  vec3 ro = u.camP.xyz, rd = normalize(u.camF.xyz * u.camP.w + u.camR.xyz * q.x + u.camU.xyz * q.y);
  float mat = u.plate.z, dark = u.light.w, lit = 1.0 - dark;
  float reveal = 0.0;
  vec3 L = u.light.xyz, col = vec3(0.0);
  vec3 key = vec3(1.0, 0.86, 0.68) * 2.1;
  float t = -ro.z / min(rd.z, -1e-3);
  vec3 p = ro + rd * t;
  float sd = outline(p.xy);
  float pixelWidth = t / (u.camP.w * u.res.y * 0.5);
  float px = pixelWidth / max(-rd.z, 0.25);

  gPx = px;

  // the table, seen past the plate
  if (sd > -px) {
    float T = u.sim.w;
    vec2 tp = ro.xy + rd.xy * (-(ro.z + T) / min(rd.z, -1e-3));
    vec2 sp = tp + L.xy / L.z * T;
    float under = smoothstep(-0.16, 0.2, outline(sp)) * (0.35 + 0.65 * smoothstep(-0.35, 0.35, outline(tp)));
    float pool = exp(-dot(tp, tp) * 0.16);
    vec3 tableC;
    if (mat > 2.5) {
      tableC = wood(tp * 0.5 + 3.0, vec3(0.075, 0.034, 0.016), vec3(0.028, 0.012, 0.006), 5.0, 6.0);
    } else if (mat > 0.5) {
      vec2 burl = tp + 0.19 * noise(tp, 3.4) + 0.053 * noise(tp, 12.0);
      tableC = wood(burl, vec3(0.091, 0.033, 0.014), vec3(0.042, 0.012, 0.005), 28.0, 18.0);
      tableC *= 0.41 + 0.95 * noise(burl, vec2(5.5, 65.0));
      if (mat < 1.5) tableC = turntable(tp, L, tableC);
      else {
        vec2 center = vec2(sign(tp.x) * 1.32, -0.75);
        tableC = tuningKnob(tp - center, rd.xy / min(rd.z, -0.001), L, tableC);
      }
    } else tableC = vec3(0.019, 0.025, 0.042);
    tableC *= 0.75 + 0.5 * noise(tp, 130.0) * noise(tp, 41.0);
    col = tableC * key * L.z * 1.5 * under * pool * (lit + 0.05);
    col += tableC * u.glowA.rgb * dark * (0.25 + u.mus.z) * exp(-dot(tp, tp) * 0.6);
  }

  // the edge of the plate
  float thick = mat > 2.5 ? 0.035 : mat > 1.5 ? 0.065 : mat > 0.5 ? 0.026 : 0.125;
  if (sd > -px) {
    vec2 slide = rd.xy / min(rd.z, -1e-3) * -thick;
    for (int i = 1; i <= 5; i++) {
      vec2 e = p.xy + slide * float(i) / 5.0;
      if (outline(e) < 0.0) {
        vec2 n = normalize(vec2(outline(e + vec2(0.01, 0.0)) - outline(e - vec2(0.01, 0.0)), outline(e + vec2(0.0, 0.01)) - outline(e - vec2(0.0, 0.01))) + 1e-5);
        float dl = max(0.0, dot(n, L.xy)) * 1.4 + 0.08;
        vec3 c = mat > 2.5 ? vec3(0.46, 0.24, 0.09) : mat > 1.5 ? vec3(0.66, 0.35, 0.095) : mat > 0.5 ? vec3(0.045) : vec3(0.48, 0.192, 0.048);
        col = c * dl * key * 0.4;
        if (mat < 0.5) col *= (0.9 - 0.14 * float(i)) * (0.5 + noise(e, 69.0));
        col *= lit;
        break;
      }
    }
  }

  if (sd < px) {
    vec3 F = textureLod(fieldT, plateUv(p.xy), 0.0).rgb;
    // the plate bends: exaggerated and slowed down, as under a stroboscope
    vec2 bend = F.yz * u.mus.x;
    for (int i = 0; i < ${D}; i++) {
      vec4 w = u.waves[i];
      if (w.w < 0.01) continue;
      vec2 d = p.xy - w.xy;
      float l = length(d), f = (l - w.z * 4.2) / 0.13;
      bend += d / max(l, 0.05) * f * exp(-f * f) * w.w * exp(-l * 0.5) * 0.16;
    }
    vec3 N = normalize(vec3(-bend, 1.0));
    float rim = smoothstep(0.018, 0.0, -sd);
    if (rim > 0.0) {
      vec2 n = vec2(outline(p.xy + vec2(0.01, 0.0)) - outline(p.xy - vec2(0.01, 0.0)), outline(p.xy + vec2(0.0, 0.01)) - outline(p.xy - vec2(0.0, 0.01))) * 50.0;
      N = normalize(N + vec3(n * rim * 0.7, 0.0));
    }
    vec3 R = reflect(rd, N);
    float fres = pow(1.0 - max(0.0, dot(-rd, N)), 5.0);
    float sh = sandShadow(p.xy), dl = max(0.0, dot(N, L));
    float ao = 1.0 / (1.0 + textureLod(heapT, plateUv(p.xy), 0.0).r * 45.0);
    vec3 c;
    if (mat < 0.5) {
      c = drum(p.xy, sd, N, rd, L, sh);
    } else if (mat < 1.5) {
      c = record(p.xy, R, dl, fres, sh, reveal);
    } else if (mat < 2.5) {
      c = radio(p.xy, sd, rd, R, fres, sh);
    } else { // spruce, varnished
      vec3 base = wood(p.xy, vec3(0.74, 0.37, 0.11), vec3(0.50, 0.20, 0.045), 62.0 - 14.0 * abs(p.y), 5.0);
      base *= (1.0 - 0.6 * smoothstep(-0.35, 0.0, sd) * (0.6 + 0.4 * noise(p.xy, 3.0))) * (0.8 + 0.35 * noise(p.xy + 4.0, 1.7));
      base *= 1.0 - 0.25 * smoothstep(0.02, 0.0, abs(p.y) - 0.004);
      float inlay = smoothstep(0.011, 0.007, abs(sd + 0.055)) - 0.9 * smoothstep(0.0045, 0.002, abs(sd + 0.055));
      inlay *= smoothstep(0.62, 0.66, max(abs(p.y), abs(p.x) * 0.62 + 0.02)); // not around the f-holes
      base = mix(base, vec3(0.03, 0.015, 0.01), clamp(inlay, 0.0, 1.0));
      c = base * key * (dl * 0.62 * sh + 0.07 * ao);
      c += room(R) * (0.035 + 0.6 * fres) * (0.4 + 0.6 * sh);
    }
    c *= lit;
    // in the dark the sand lights the plate around it
    float H = textureLod(heapT, plateUv(p.xy), 3.0).r;
    float fin = mat < 0.5 ? 0.5 : mat < 1.5 ? 0.16 : mat < 2.5 ? 0.3 : 0.4;
    c += dark * fin * (u.glowA.rgb * (0.02 + H * 2.5) * (0.35 + u.mus.z) + u.glowB.rgb * 0.05 * u.mus.w * abs(F.x));
    col = mix(c, col, smoothstep(-px, px, sd));
  }
  if (mat == 1.0 && length(p.xy) < 0.6) {
    vec3 hit;
    if (spindleHit(p, -rd, hit)) {
      reveal = 0.0;
      col = spindleSilver(hit, rd, key, pixelWidth) * lit;
    }
  }
  fragColor = vec4(min(col, vec3(12.0)), 1.0 - reveal * lit);
}
`,se=k+A+`
uniform sampler2D posT;
uniform sampler2D velT;
uniform sampler2D heapT;
flat out vec4 vCol;    // lit colour, coverage
flat out vec4 vLight;  // key light in view space, share of the sphere's own shading
flat out vec4 vGlow;   // emission + glint, radius in pixels
flat out float vEdge;
void main() {
  ivec2 c = ivec2(gl_VertexID % ${_}, gl_VertexID / ${_});
  vec4 A = texelFetch(posT, c, 0), B = texelFetch(velT, c, 0);
  vec3 p = A.xyz, v = B.xyz;
  vec3 rel = p - u.camP.xyz;
  float z = dot(rel, u.camF.xyz);
  vec2 ndc = vec2(dot(rel, u.camR.xyz) / u.res.z, dot(rel, u.camU.xyz)) * u.camP.w / max(z, 0.01);
  bool hide = B.w < 0.0 || z < 0.05 || abs(ndc.x) > 1.05 || abs(ndc.y) > 1.05;
  float below = step(p.z, -0.004);
  if (below > 0.5 && !hide) { // under the plate?
    vec2 x = u.camP.xy - rel.xy * (u.camP.z / min(rel.z, -1e-3));
    hide = outline(x) < 0.0;
  }
  vec2 uv = plateUv(p.xy);
  float H = textureLod(heapT, uv, 0.0).r;
  hide = hide || (below < 0.5 && p.z < H - 2.2 * u.plate.w); // buried in the heap
  if (!hide && u.plate.z == 1.0 && p.z < PIN_SHAFT + PIN_RADIUS && length(p.xy) < 0.6) {
    vec3 hit;
    hide = spindleHit(p, normalize(-rel), hit);
  }
  float id = A.w, id2 = fract(id * 7.13), id3 = fract(id * 91.7), mat = u.plate.z, dark = u.light.w;
  float pxScale = u.camP.w * u.res.y * 0.5 / z;
  float r = u.plate.w * (0.75 + 0.55 * id3) * pxScale;
  float coc = min(u.camU.w * abs(z / u.camF.w - 1.0) * pxScale, 0.022 * u.res.y);
  float R = max(r, 0.62) + coc;
  float cover = min(1.0, r * r / (0.62 * 0.62)) * min(1.0, pow(max(r, 0.62) / R, 2.0) * 1.35);
  // far out of focus a few grains stand for many: the cost per grain stays bounded
  float keep = min(1.0, 34.0 / (R * R));
  if (coc > r) {
    hide = hide || fract(id * 37.7) > keep;
    cover = 1.0 - pow(1.0 - min(cover, 0.98), 1.0 / keep);
  }
  if (hide) { gl_Position = vec4(9.0, 9.0, 9.0, 1.0); gl_PointSize = 1.0; return; }
  gl_Position = vec4(ndc.x, ndc.y * FLIP_Y, 0.0, 1.0);
  gl_PointSize = 2.0 * R + 1.5;
  vEdge = 0.5 + coc * 0.25;

  // light on the heap it lies on
  vec3 L = u.light.xyz;
  vec2 e = vec2(1.5 / ${y}.0);
  vec2 g = vec2(textureLod(heapT, uv + vec2(e.x, 0.0), 0.0).r - textureLod(heapT, uv - vec2(e.x, 0.0), 0.0).r,
                textureLod(heapT, uv + vec2(0.0, e.y), 0.0).r - textureLod(heapT, uv - vec2(0.0, e.y), 0.0).r) / (4.0 * e * u.plate.xy);
  float air = smoothstep(0.0, 0.03, p.z - H);
  vec3 N = normalize(vec3(-g * (1.0 - air), 0.9));
  float shade = 1.0;
  for (int i = 1; i <= 3; i++) {
    float s = 0.014 * float(i);
    float hh = textureLod(heapT, plateUv(p.xy + L.xy * s), 0.0).r;
    shade = min(shade, 1.0 - clamp((hh - max(p.z, H * 0.75) - L.z * s) * 90.0, 0.0, 0.75));
  }
  float depthIn = mix(0.55 + 0.45 * id2, 1.0, max(air, smoothstep(0.02, 0.0, H)));
  float diff = max(0.0, dot(N, L)) * shade * depthIn;
  vec3 key = vec3(1.0, 0.86, 0.68) * 2.1;
  vec3 base = u.sand.rgb;
  if (mat < 0.5) base *= (0.55 + 0.9 * id2) * (id3 > 0.94 ? vec3(2.9, 2.1, 1.7) : vec3(1.0));
  else if (mat < 1.5) base *= 0.24 + 1.1 * id2;
  else base *= 0.45 + 1.1 * id3;
  if (below > 0.5) {
    diff = L.z * 0.6 * smoothstep(-0.1, 0.15, outline(p.xy + L.xy / L.z * (-p.z)));
    if (B.w > 1.0) cover *= smoothstep(1.0, 1.6, B.w);
  }
  vec3 fill = vec3(0.10, 0.12, 0.16) * (0.5 + 0.5 * depthIn);
  vec3 col = base * (key * diff + fill);
  col *= 1.0 - dark;

  // a facet that catches the light: changes as the grain rolls
  float fl = fract(sin(dot(floor(p.xy * 260.0) + id * 91.0, vec2(12.9898, 78.233))) * 43758.5);
  float metal = mat < 0.5 ? 0.5 : mat < 1.5 ? 1.0 : mat < 2.5 ? 0.12 : 0.7;
  float glint = smoothstep(0.985 - 0.03 * u.mus.y, 1.0, fl) * metal * (0.5 + 1.6 * u.mus.y) * shade;
  vec3 glow = glint * mix(vec3(1.0, 0.9, 0.75), base, 0.4) * 5.0 * (1.0 - dark) * (1.0 - below);
  float sp = length(v);
  float heat = clamp(sp * 0.55 + p.z * 0.5 * air, 0.0, 1.3);
  vec3 em = mix(u.glowA.rgb, u.glowB.rgb, smoothstep(0.12, 0.95, heat));
  glow += dark * em * (0.03 + (0.06 + 1.5 * u.mus.z) * pow(id3, 7.0) * (0.35 + 0.65 * shade * depthIn) + 0.2 * glint + 0.75 * heat * heat) * mix(1.0, 0.25, below) * (0.6 + 0.4 * id2);
  vLight = vec4(dot(L, u.camR.xyz), dot(L, u.camU.xyz), -dot(L, u.camF.xyz), smoothstep(1.2, 4.0, r) * (1.0 - min(1.0, coc / max(r, 0.5))));
  vCol = vec4(col, cover);
  vGlow = vec4(glow, R);
}
`,ce=`
flat in vec4 vCol;
flat in vec4 vLight;
flat in vec4 vGlow;
flat in float vEdge;
out vec4 fragColor;
void main() {
  // rows run downwards in the target, gl_PointCoord upwards
  vec2 q = (gl_PointCoord * 2.0 - 1.0) * (vGlow.w + 0.75);
  float d = length(q);
  float a = vCol.a * smoothstep(vGlow.w + 0.75, vGlow.w - vEdge, d);
  if (a < 0.004) discard;
  vec3 c = vCol.rgb;
  if (vLight.w > 0.01) {
    vec2 n = q / vGlow.w;
    float nz = sqrt(max(0.05, 1.0 - dot(n, n)));
    float l = max(0.0, dot(vec3(n, nz), vLight.xyz));
    float sp = pow(max(0.0, dot(vec3(n, nz), normalize(vLight.xyz + vec3(0.0, 0.0, 1.0)))), 40.0);
    c = mix(c, c * (0.22 + 1.35 * l) + sp * (c * 2.0 + 0.1 * dot(c, vec3(0.4))), vLight.w);
  }
  fragColor = vec4((c + vGlow.rgb) * a, a);
}
`,le=c+`
uniform sampler2D src;
uniform float uThreshold;
void main() {
  vec2 px = 1.0 / vec2(textureSize(src, 0));
  vec3 c = textureLod(src, vUv, 0.0).rgb * 4.0;
  c += textureLod(src, vUv + px * vec2(-1.0, -1.0), 0.0).rgb + textureLod(src, vUv + px * vec2(1.0, -1.0), 0.0).rgb;
  c += textureLod(src, vUv + px * vec2(-1.0, 1.0), 0.0).rgb + textureLod(src, vUv + px, 0.0).rgb;
  c /= 8.0;
  float y = max(c.r, max(c.g, c.b));
  fragColor = vec4(c * max(0.0, y - uThreshold) / max(y, 1e-3), 1.0);
}
`,ue=c+`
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
`,de=c+k+`
uniform sampler2D sceneT;
uniform sampler2D bloomT;
uniform sampler2D noiseT;
vec3 film(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main() {
  vec2 q = (vUv - 0.5) * vec2(min(u.res.z, 1.8), 1.0);
  vec4 scene = textureLod(sceneT, vUv, 0.0);
  vec3 c = scene.rgb + textureLod(bloomT, vUv, 0.0).rgb * u.glowB.w;
  vec2 hue = u.misc2.zw;
  c = max(c * hue.x + cross(vec3(0.57735), c) * hue.y + vec3(dot(c, vec3(1.0 / 3.0))) * (1.0 - hue.x), 0.0);
  c *= u.glowA.w * (1.0 - 0.55 * smoothstep(0.1, 1.0, dot(q, q)));
  c = pow(film(c), vec3(1.0 / 2.2));
  float n = textureLod(noiseT, vUv * u.res.xy * 0.75 / 256.0 + fract(u.camR.w * vec2(0.754877, 0.569840)), 0.0).r - 0.5;
  float y = dot(c, vec3(0.3, 0.6, 0.1));
  c += n * u.misc2.y * (0.5 + 1.5 * y * (1.0 - y));
  fragColor = vec4(c * u.sand.w, mix(1.0, scene.a, u.sand.w));
}
`,et=Math.PI*2,M=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),tt=(e,t,n)=>e+(t-e)*n,N=(e=0,t=1)=>e+Math.random()*(t-e),nt=e=>e*e*(3-2*e),P=[1,1,.3,1.4],rt=[[-1.6,0],[-1.585,.2],[-1.53,.44],[-1.42,.67],[-1.26,.84],[-1.05,.93],[-.84,.94],[-.66,.9],[-.52,.845],[-.43,.835],[-.385,.81],[-.375,.74],[-.33,.655],[-.22,.575],[-.06,.53],[.1,.525],[.25,.56],[.36,.625],[.41,.69],[.43,.745],[.5,.745],[.62,.755],[.78,.765],[.96,.75],[1.15,.68],[1.32,.55],[1.43,.39],[1.49,.22],[1.52,0]],F=[[.17,.25],[.225,.285],[.215,.33],[.12,.352],[-.1,.37],[-.31,.39],[-.415,.415],[-.44,.455],[-.4,.49]];function it(e,t){let n=[];for(let r=0;r+1<e.length;r++){let[i,a,o,s]=[e[Math.max(0,r-1)],e[r],e[r+1],e[Math.min(e.length-1,r+2)]];for(let e=0;e<t;e++){let r=e/t;n.push([0,1].map(e=>.5*(2*a[e]+(o[e]-i[e])*r+(2*i[e]-5*a[e]+4*o[e]-s[e])*r*r+(3*a[e]-i[e]-3*o[e]+s[e])*r*r*r)))}}return n.push(e[e.length-1]),n}function at(e,t,n){let r=1e9;for(let i=0;i+1<e.length;i++){let[a,o]=e[i],s=e[i+1][0]-a,c=e[i+1][1]-o,l=M(((t-a)*s+(n-o)*c)/(s*s+c*c||1));r=Math.min(r,(t-a-s*l)**2+(n-o-c*l)**2)}return Math.sqrt(r)}var I=it(rt,3),ot=it(F,3),L=1.12,R=.94;function st(e,t,n){if(e<0)return Math.abs(Math.hypot(e,t)-.065)-.017;let r=Math.min(1,e/n);return Math.hypot(e-n*r,Math.abs(t)-.065-.031*r)-(.017-.007*r)}var ct=1.47,z=.83,B=[{name:`brass`,hx:L,hy:R,symmetricX:!0,stiffness:P,degree:16,sand:[.037,.025,.023],exposure:1.05,outline:function(e,t){e=Math.abs(e),t=Math.abs(t);let n=.46,r=e-L+n,i=t-R+n,a=Math.hypot(Math.max(0,r),Math.max(0,i))+Math.min(0,Math.max(r,i))-n;return Math.max(a,-st(e-.64,t-.19,.38),-st(t-.56,e-.2,.29))}},{name:`lacquer`,hx:1,hy:1,symmetricX:!0,stiffness:P,degree:16,sand:[.68,.238,.037],exposure:1.1,outline:(e,t)=>Math.hypot(e,t)-1},{name:`glass`,hx:ct,hy:z,symmetricX:!0,stiffness:P,degree:16,sand:[.72,.558,.37],exposure:.95,outline:(e,t)=>Math.max(Math.abs(t)-z,(Math.abs(e)-ct)*.8660254+Math.abs(t)*.5)},{name:`violin`,hx:1.62,hy:.96,symmetricX:!1,stiffness:[5,.6,.12,1.2],degree:13,sand:[.075,.045,.03],exposure:1,outline:function(e,t){let n=Math.abs(t),r=-1;for(let t=0;t+1<I.length;t++){let[n,i]=[I[t],I[t+1]];e>=Math.min(n[0],i[0])&&e<Math.max(n[0],i[0])&&(r=Math.max(r,tt(n[1],i[1],(e-n[0])/(i[0]-n[0]))))}let i=at(I,e,n)*(n<r?-1:1),a=Math.min(at(ot,e,n)-.019+.008*Math.abs(e+.1),Math.hypot(e-.165,n-.262)-.036,Math.hypot(e+.392,n-.482)-.048);return Math.max(i,-a)}}];function lt(e,t){let n=m(t,t.degree).slice(2),r=[];for(let e=0;e<x;e+=2)for(let n=0;n<x;n+=2)t.outline(((n+.5)/x*2-1)*t.hx,((e+.5)/x*2-1)*t.hy)<-.02&&r.push(e*x+n);let i=[],a=0;for(let e of n){if(i.length>=48||e.omega>190)break;let n=e.omega-a<.004*e.omega;if(a=e.omega,n)continue;let o=h(e,x),s=r.map(e=>Math.abs(o[e])).sort((e,t)=>e-t)[Math.floor(r.length*.93)];for(let e=0;e<o.length;e++)o[e]=M(o[e]/s,-1.6,1.6);let c=r.filter(e=>Math.abs(o[e])<.07),l=c.length/r.length;if(l>.17||l<.03)continue;let u=e=>Math.hypot((o[e+1]-o[e-1])/(4/x)/t.hx,(o[e+x]-o[e-x])/(4/x)/t.hy);i.push({w:o,line:c,steep:r.reduce((e,t)=>e+(u(t)||0),0)/r.length})}let o=new Float32Array(768*x*C),s=[],c=[];for(let e=0;e<w;e++){let n=i[Math.round(e*(i.length-1)/23)],r=e%S*x,a=Math.floor(e/S)*x;for(let e=0;e<x;e++)o.set(n.w.subarray(e*x,(e+1)*x),(a+e)*x*S+r);s.push(n.steep),c.push(Array.from({length:40},()=>{let e=n.line[Math.floor(Math.random()*n.line.length)];return[((e%x+.5)/x*2-1)*t.hx,((Math.floor(e/x)+.5)/x*2-1)*t.hy]}))}let l=new Float32Array(T*T);for(let e=0;e<T;e++)for(let n=0;n<T;n++)l[e*T+n]=t.outline(((n+.5)/T*2-1)*t.hx*E,((e+.5)/T*2-1)*t.hy*E);return{spec:t,rim:Array.from({length:48},(e,n)=>{let r=n/48*et,i=2;for(;i>.3&&t.outline(Math.cos(r)*i,Math.sin(r)*i)>0;)i-=.02;return[Math.cos(r)*i,Math.sin(r)*i]}),figures:V(e,768,512,o),outline:V(e,T,T,l),steep:s,lines:c}}function V(e,t,n,r){let i=e.createTexture();return e.bindTexture(e.TEXTURE_2D,i),e.texStorage2D(e.TEXTURE_2D,1,e.R16F,t,n),e.texSubImage2D(e.TEXTURE_2D,0,0,0,t,n,e.RED,e.FLOAT,r),a(e,`linear`),i}function ut(e,t,n){if(!e.getExtension(`EXT_color_buffer_float`))return o(e,t,n,`rgba16f`);let r=e.createTexture(),i=e.createFramebuffer();return e.bindTexture(e.TEXTURE_2D,r),e.texStorage2D(e.TEXTURE_2D,1,e.R11F_G11F_B10F,t,n),a(e,`linear`),e.bindFramebuffer(e.FRAMEBUFFER,i),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,r,0),e.bindFramebuffer(e.FRAMEBUFFER,null),{tex:r,fbo:i,w:t,h:n}}function dt(e){let t=e.createTexture();return e.bindTexture(e.TEXTURE_2D,t),e.texStorage2D(e.TEXTURE_2D,9,e.R8,256,256),e.texSubImage2D(e.TEXTURE_2D,0,0,0,256,256,e.RED,e.UNSIGNED_BYTE,Uint8Array.from({length:65536},()=>Math.random()*256)),e.generateMipmap(e.TEXTURE_2D),a(e,`trilinear`),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.REPEAT),t}function en(e,t){let n=e.createTexture(),r=``,i=null,o=null;function s(){e.bindTexture(e.TEXTURE_2D,n),e.texImage2D(e.TEXTURE_2D,0,e.SRGB8_ALPHA8,1,1,0,e.RGBA,e.UNSIGNED_BYTE,null)}s(),a(e,`trilinear`);function c(){i&&(i.onload=i.onerror=null),i=null,o?.remove(),o=null}return{tex:n,update:function(a){if(a===r||(c(),r=a,s(),!a))return;let l;try{l=new URL(a,document.baseURI)}catch{return}let u=l.protocol!==`data:`&&l.origin!==location.origin,d=new Image;i=d,u||(d.crossOrigin=`anonymous`),d.onerror=c,d.onload=()=>{c();let r=Math.min(d.naturalWidth,d.naturalHeight);if(!r||e.isContextLost())return;if(u){d.alt=``,d.style.cssText=`position:absolute;left:50%;top:50%;margin:-256px;width:512px;height:512px;max-width:none;object-fit:cover;pointer-events:none`,t.before(d),o=d;return}let i=document.createElement(`canvas`);i.width=i.height=Math.min(r,512);let a=i.getContext(`2d`);a&&(a.drawImage(d,(d.naturalWidth-r)/2,(d.naturalHeight-r)/2,r,r,0,0,i.width,i.height),e.bindTexture(e.TEXTURE_2D,n),e.texImage2D(e.TEXTURE_2D,0,e.SRGB8_ALPHA8,e.RGBA,e.UNSIGNED_BYTE,i),e.generateMipmap(e.TEXTURE_2D))},d.src=a},get remote(){return o},dispose(){c(),e.deleteTexture(n)}}}function tn(e,t,n,r,i,a,o,s){let c=t*n/2,l=.58/512,u=e=>e[0]*i[0]+e[1]*i[1]+e[2]*i[2],d=(e,t)=>[a[e]*c*l*t,-o[e]*c*l*t,0,s[e]*l*t],f=[...d(+!!r,1),...d(+!r,r?1:-1),0,0,1,0,-u(a)*c,u(o)*c,0,-u(s)];e.style.transform=`matrix3d(${f.join(`,`)})`}function nn(e){let t=!!e.getExtension(`EXT_color_buffer_float`),n=()=>{let n=e.createTexture();return e.bindTexture(e.TEXTURE_2D,n),e.texStorage2D(e.TEXTURE_2D,1,t?e.RGBA32F:e.RGBA16F,_,_),a(e,`nearest`),n},r=n(),i=n(),o=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,o),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,r,0),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT1,e.TEXTURE_2D,i,0),e.drawBuffers([e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1]),e.bindFramebuffer(e.FRAMEBUFFER,null),{fbo:o,pos:r,vel:i}}var H=[{name:`top`,el:84,fit:1.1,focal:2.6,aperture:.004,close:!1,beats:16,weight:3},{name:`tilt`,el:47,fit:.9,focal:2.4,aperture:.012,close:!1,beats:16,weight:3},{name:`low`,el:25,fit:.62,focal:2.1,aperture:.009,close:!1,beats:16,weight:2},{name:`macro`,el:32,fit:.23,focal:2.4,aperture:.01,close:!0,beats:8,weight:1.3},{name:`detail`,el:66,fit:.42,focal:2.6,aperture:.012,close:!0,beats:8,weight:1.3}],rn=[[[.03,.33,1],[1,.42,.1]],[[.45,.07,1],[.15,1,.75]],[[1,.16,.03],[1,.8,.35]],[[.02,.75,.42],[.95,1,.45]]],an=5.2,on=48,sn=110,U=async({container:a,metadata:c})=>{let l=await i(a,`cymatics`,{field:{fs:te,textures:[`figT`]},sim:{fs:ne,textures:[`sdfT`,`posT`,`velT`,`fieldT`,`heapT`]},splat:{vs:re,fs:ie,textures:[`posT`,`velT`]},blur:{fs:ae,textures:[`src`]},plate:{fs:oe,textures:[`sdfT`,`fieldT`,`shadowT`,`heapT`,`noiseT`,`labelT`]},grain:{vs:se,fs:ce,textures:[`sdfT`,`posT`,`velT`,`heapT`]},down:{fs:le,textures:[`src`]},up:{fs:ue,textures:[`lower`,`same`]},final:{fs:de,screen:!0,textures:[`sceneT`,`bloomT`,`noiseT`]}},ee,{alpha:!0});if(!l.ok)return l.notice;let{gl:u,canvas:d,prog:f,ubo:p,passes:m}=l,h=p.data,x=new URLSearchParams(window.location.search),S=B.findIndex(e=>e.name===x.get(`plate`)),C=e(H,x.get(`shot`),()=>H[q].name,e=>{si=0,e>=0&&e!==q&&rs(e)}),w=x.has(`figure`)?M(Math.round(Number(x.get(`figure`))||0),0,23):-1,T=x.get(`dark`)===`1`,E=[];for(let e of B)E.push(lt(u,e)),await new Promise(e=>setTimeout(e,0));let k=[nn(u),nn(u)],A=0,j=o(u,v,v,`rgba16f`),P=o(u,y,y,`r16f`),rt=o(u,y,y,`r16f`),F=o(u,y,y,`r16f`),it=o(u,b,b,`r16f`),at=dt(u);d.style.position=`relative`;let I=en(u,d),ot=[j,P,rt,F,it],L=2,R=2,st=2,ct=2,z=1,V=[],U=null,cn=!1,ln=1,W=[],un=[],G=0,dn=0,er=0,tr=0,nr=0,rr=!1;function ir(){return U&&s(u,U),cn?o(u,L,R,`rgba16f`):ut(u,L,R)}function ar(){for(let e of V)s(u,e);V=[],L=Math.max(2,Math.round(st*O[G][1])),R=Math.max(2,Math.round(ct*O[G][1]));let e=e=>{let t=ut(u,Math.ceil(L/e),Math.ceil(R/e));return V.push(t),t};U=ir(),W=[2,4,8,16,32].map(e),un=[2,4,8,16].map(e)}function or(e){if(rr||(dn+=e,++er<120))return;let t=dn/er*1e3;dn=er=0,tr&&(nr=t>tr*.97?nr+1:0),tr=0,nr>=2?(G-=2,rr=!0,ar()):t<17.6||G===O.length-1||(tr=t,G++,ar())}let sr=S>=0?S:Math.floor(N(0,B.length)),cr=-1,lr=!0,ur=0,dr=0,ei=0,K=w>=0?w:6,ti=K,ni=1,ri=K,ii=0,ai=0,oi=0,q=Math.max(0,C.index),si=0,ci=0,li=0,ui=[0,0],di=0,ea=0,ta=1,J=0,na=0,ra=0,Y=0,ia=0,aa=0,oa=0,sa=0,ca=0,la=-1,ua=0,da=0,eo=!0,to=99,no=0,ro=0,X=+!!T,Z=0,io=Math.floor(N(0,rn.length)),ao=0,oo=0,so=Array.from({length:D},()=>({x:0,y:0,age:9,s:0})),co=0,Q=new Float32Array(on),lo=.38,uo=0,es=c,ts=[],$=()=>E[sr];rs(q);function ns(e,t,n){so[co]={x:e,y:t,age:0,s:n},co=(co+1)%D}function rs(e){q=e,si=ci=li=0,ta=Math.random()<.5?-1:1,ea=0,di=H[e].name===`top`?N(-.25,.25):N(-.7,.7),is()}function is(){let e=$().lines[K];ui=e.reduce((e,t)=>{let n=e=>Math.abs(Math.hypot(e[0]/$().spec.hx,e[1]/$().spec.hy)-.4);return n(t)<n(e)?t:e},e[Math.floor(N(0,e.length))])}function as(e=!1){if(C.held)return;let t=H.map((e,t)=>({s:e,i:t})).filter(({s:t,i:n})=>n!==q&&!(e&&t.close)),n=Math.random()*t.reduce((e,t)=>e+t.s.weight,0);rs((t.find(e=>(n-=e.s.weight)<=0)??t[0]).i)}function os(){let e=[...Q.keys()].sort((e,t)=>Q[t]-Q[e]).slice(0,8),t=e.filter(t=>Q[t]>.35*Q[e[0]]).map(e=>M(Math.round(e/47*18+J*6),0,23)),n=t.find(e=>e!==K&&!ts.includes(e));if(ri=t.find(e=>e!==n&&e!==K)??K,n!==void 0)return n;for(let e=2;;e++){let n=M(t[0]+Math.round(N(-e,e)),0,23);if(n!==K&&!ts.includes(n))return n}}function ss(){ai=oi=0,w>=0||(ti=K,ts.push(K),ts.length>5&&ts.shift(),K=os(),ni=0,ca=1,H[q].close&&(C.held?is():as(!0)))}function cs(){to=0,no=1,ro=1,oo=1,io=(io+1+Math.floor(N(0,rn.length-1)))%rn.length,Z=32,C.held||rs(Math.random()<.6?1:2),oi=99}function ls(){S>=0||cr>=0||(cr=(sr+1+Math.floor(N(0,B.length-1)))%B.length)}function us(e,t){let n=e.spectrum({fftSize:8192,smoothing:.5}),r=n.length/(e.sampleRate/2),i=Math.exp(-t/1.6),a=0;for(let o=0;o<on;o++){let s=sn*2**(o/12)*r,c=Math.floor(s*.975),l=Math.ceil(s*1.025),u=Math.ceil(s*.12),d=0,f=0;for(let e=c;e<=l;e++)d=Math.max(d,n[e]??0);for(let e=c-u;e<=l+u;e++)f+=n[e]??0;let p=e.silent?0:Math.max(0,d-f/(l-c+1+2*u))/255;Q[o]=Q[o]*i+p*d*t*.01,Q[o]>Q[a]&&(a=o)}return a}function ds(e,i,a,o){let s=e=>Math.exp(-o/e),c=e.silent?0:e.level.rms,l=Math.min(1,c*i*2.2);J+=(l-J)*(1-s(.6)),na+=(l-na)*(1-s(l>na?.04:.16)),ra+=(+!!e.silent-ra)*(1-s(1.5)),ia=Math.min(1.2,e.onsets.hat.envelope*i);let u=e.silent||e.beat.confidence<.3||J<.13,{left:d,right:f}=e.stereo(),p=0,m=0;for(let e=0;e<d.length;e+=4)p+=d[e]*d[e],m+=f[e]*f[e];let h=p+m>1e-5?(Math.sqrt(m)-Math.sqrt(p))/(Math.sqrt(m)+Math.sqrt(p)):0;aa+=(M(h*2.5,-1,1)-aa)*(1-s(.15)),la<0?c>0&&(la=ua=c):(la+=(c-la)*(1-s(.3)),ua+=(c-ua)*(1-s(6)),da+=o);let g=ua>.01&&da>4?la/ua:1;to+=o,g<1.12&&(eo=!0),no=0;let _=t(e),v=Math.min(1,_*i);if(n(e)){Y=Math.max(Y,v);let t=_>=r;if(ns(0,0,t?.45+.5*v:v*.7),t){let t=e.beat.barBeat===0;dr++,si++,oi++,oo=Math.max(oo,.25*v),g>1.3&&eo&&J>.28&&to>12&&(eo=!1,cs()),Z>0&&Z--;let n=(e,n)=>n>=(t?e:e+3),r=J>.45&&e.beat.bpm<150?4:8;S<0&&n(80,dr)&&Z<=0?ls():!C.held&&n(H[q].beats,si)?as():n(r,oi)&&ss()}else ai>5&&ss()}if(e.onsets.snare.hit&&!u&&e.onsets.snare.strength>.5){let t=Math.min(.75,.3+.3*e.onsets.snare.strength*i);if($().spec.name===`brass`){let e=uo&1?-1:1,n=uo&4?-1:1;uo&2?ns(e*n*.2,e*.64,t):ns(e*.72,e*n*.19,t),uo=(uo+1)%8}else{let e=$().lines[K],n=e[Math.floor(N(0,e.length))],r=.92/Math.max(.3,Math.hypot(n[0]/$().spec.hx,n[1]/$().spec.hy));ns(n[0]*r,n[1]*r,t)}}u&&!e.silent&&ai>10&&ss(),u&&(Z=Math.min(Z,to>6?0:99),ci>18/Math.max(.3,a)&&as(),ur>75&&ls()),Y*=s(e.beat.period>0?M(e.beat.period*.32,.09,.18):.18),oo*=s(.2),ca*=s(.7),ro*=s(.5);let y=T||Z>0?1:0;X+=(y-X)*(1-s(y?.07:.6));for(let e of so)e.age+=o,e.age>1.1&&(e.s=0);let b=us(e,o);$().spec.name===`glass`&&!e.silent&&Q[b]>.001&&(lo+=((b/47-.5)*1.62-lo)*(1-s(.28))),ai+=o,ur+=o,ci+=o,(!C.held||li<16)&&(li+=o),ni=Math.min(1,ni+o/.3),ii+=((ri===K||u?0:.22)-ii)*(1-s(.5)),oa=(oa+o*a*(5+9*J))%et,sa=(sa+o*a*(.06+.14*J))%et,ea+=o*a*.1*(.5+J),cr>=0?(ei-=o/.6)<=0&&(ei=0,sr=cr,cr=-1,ur=dr=oi=ai=0,lr=!0,rs(Math.max(0,C.index))):ei=Math.min(1,ei+o/.9)}function ec(e,t,n,r,i){let{spec:a,steep:o,rim:s}=$(),c=H[q],l=nt(Math.min(1,ci/12)),u=(c.el+(c.close?4:5)*Math.sin(e*.11)-(c.name===`top`?0:3*l))*Math.PI/180,d=di+ta*.35*Math.tanh(ea),f=(a.name===`glass`?d*.35:d)+(z<1?Math.PI/2:0),p=(e,t)=>s.reduce((n,r)=>Math.max(n,Math.abs(r[0]*e+r[1]*t)),0),m=p(Math.cos(f),Math.sin(f)),g=p(-Math.sin(f),Math.cos(f)),_=c.name===`tilt`&&a.name!==`violin`,v=_?1.18:c.fit,y=Math.max(g*Math.max(.55,Math.sin(u)),m/z)*v*(1-.06*l)/M(n,.5,3),b=c.focal*y*(1-.015*Y),x=oo*.006*b,S=c.close?[ui[0]+.03*ta*li*y,ui[1],.01]:[x*Math.sin(e*61),x*Math.cos(e*53),0],C=[Math.cos(u)*Math.sin(f),-Math.cos(u)*Math.cos(f),Math.sin(u)];if(_){let e=g*g/b;S[0]+=C[0]*e,S[1]+=C[1]*e}let w=[Math.cos(f),Math.sin(f),0],T=[-C[0],-C[1],-C[2]],E=[w[1]*T[2]-w[2]*T[1],w[2]*T[0]-w[0]*T[2],w[0]*T[1]-w[1]*T[0]],D=sa*.5+2.3,ee=a.name===`glass`?.6:.42,O=a.exposure*tt(1,1.25,X)*(1+tt(.2,.45,X)*Y),k=(.05*Math.min(1,na*1.4)+.12*Y)*Math.sin(oa)/Math.max(1,o[K]),A=Math.min(1.1,(i?.35:.1+.3*na)*(1-ra)+.65*Y+.06*ia+.4*ca);h.set([L,R,z,e%1e3],0);let j=[S[0]+C[0]*b,S[1]+C[1]*b,S[2]+C[2]*b];I.remote&&tn(I.remote,ln,c.focal,z<1,j,w,E,T),h.set([...j,c.focal],4),h.set([...w,ao],8),h.set([...E,c.aperture],12),h.set([...T,b],16),h.set([a.hx,a.hy,sr,(a.name===`violin`?.0027:.0023)*Math.sqrt(a.hx*a.hy)],20);let te=Math.sqrt(1-ee*ee);h.set([Math.cos(D)*te,Math.sin(D)*te,ee,X],24);let ne=a.name===`violin`?.5:a.name===`brass`?.16:.072;h.set([t,A,an,ne],28),h.set([k,ia,na,Y],32);let re=nt(ni);h.set([re,1-re,ii,0],36),h.set([K,ti,ri,0],40),h.set([...a.sand,nt(M(ei))],44),h.set([...rn[io][0],O],48),h.set([...rn[io][1],tt(.16,.2,X)],52),h.set([+!!lr,no,aa*w[0],aa*w[1]],56);let ie=r/360*et;h.set([.5*Math.sin(sa),.045,Math.cos(ie),Math.sin(ie)],60),so.forEach((e,t)=>h.set([e.x,e.y,e.age,e.s],64+t*4))}function tc(e,t,n,r,i,a,o){u.bindFramebuffer(u.FRAMEBUFFER,e),u.viewport(0,0,t,n),m.use(r),i.forEach((e,t)=>{u.activeTexture(u.TEXTURE0+t),u.bindTexture(u.TEXTURE_2D,e)}),o&&(u.clearColor(0,0,0,0),u.clear(u.COLOR_BUFFER_BIT)),u.enable(u.BLEND),u.blendFunc(u.ONE,o?u.ONE:u.ONE_MINUS_SRC_ALPHA),u.drawArrays(u.POINTS,0,a),u.disable(u.BLEND)}return l.instance({camera:C,resize:function(e,t,n){let r=Math.max(1,e),i=Math.max(1,t);ln=i;let a=Math.min(n,Math.sqrt(g/(r*i)));st=d.width=Math.max(2,Math.round(r*a)),ct=d.height=Math.max(2,Math.round(i*a)),z=st/ct,ar()},frame({audio:e,settings:t,dt:n,time:r,metadata:i}){if(r>3&&or(n),!U)return;i!==es&&(ur>20&&(es?.title!==i?.title||es?.artist!==i?.artist)&&ls(),es=i),ao=(ao+1)%65536,ds(e,t.sensitivity,t.speed,n);let{figures:a,outline:o,spec:s}=$();I.update(s.name===`lacquer`?i?.artwork_url?.trim()??``:``),cn!==!!I.remote&&(cn=!!I.remote,m.use(f.plate),u.uniform1i(f.plate.loc(`uRemoteLabel`),Number(cn)),U=ir()),ec(r,Math.min(n,1/30)*M(.5+.5*t.speed,.4,1.6)*(1-.62*Math.min(1,ro)),t.scale,t.hueShift,e.silent),p.upload(),m.draw(j,f.field,[a]);let c=k[A],l=k[A=1-A];m.draw({fbo:l.fbo,tex:l.pos,w:_,h:_},f.sim,[o,c.pos,c.vel,j.tex,F.tex]),lr=!1;let d=ao%2==0;m.use(f.splat),u.uniform1f(f.splat.loc(`uShadow`),+!d),d?(tc(P.fbo,y,y,f.splat,[l.pos,l.vel],_*_,!0),m.use(f.blur),u.uniform3f(f.blur.loc(`uStep`),1/y,0,1),m.draw(rt,f.blur,[P.tex]),u.uniform3f(f.blur.loc(`uStep`),0,1/y,.0052/(s.hx*s.hy)),m.draw(F,f.blur,[rt.tex])):tc(it.fbo,b,b,f.splat,[l.pos,l.vel],_*_,!0),s.name===`glass`&&(m.use(f.plate),u.uniform1f(f.plate.loc(`uNeedle`),lo)),m.draw(U,f.plate,[o,j.tex,it.tex,F.tex,at,I.tex]),tc(U.fbo,L,R,f.grain,[o,l.pos,l.vel,F.tex],Math.round(_*_*O[G][0]),!1),m.use(f.down),u.uniform1f(f.down.loc(`uThreshold`),tt(1.1,.2,X)),m.draw(W[0],f.down,[U.tex]),u.uniform1f(f.down.loc(`uThreshold`),0);for(let e=1;e<W.length;e++)m.draw(W[e],f.down,[W[e-1].tex]);for(let e=un.length-1;e>=0;e--)m.draw(un[e],f.up,[(un[e+1]??W[e+1]).tex,W[e].tex]);m.draw(null,f.final,[U.tex,un[0].tex,at])},dispose(){U&&s(u,U);for(let e of[...V,...ot])s(u,e);u.deleteTexture(at),I.dispose();for(let e of k)u.deleteFramebuffer(e.fbo),u.deleteTexture(e.pos),u.deleteTexture(e.vel);for(let e of E)u.deleteTexture(e.figures),u.deleteTexture(e.outline)}})};u(`plate`,`Plate`,B.map(e=>e.name)),u(`figure`,`Figure`,Array.from({length:w},(e,t)=>[String(t),`Figure ${t+1}`]),{help:`Auto follows the strongest note.`}),l(`dark`,`Dark room`,{help:`Keep the room dark with only the glow of the plate.`});export{U as default};