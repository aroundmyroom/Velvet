import{i as e,r as t,t as n}from"./audio-CgCPTcQb.js";import{a as r,i,n as a,r as o,t as s}from"./webgl2-Ddm7xMPO.js";function c(e){let t=[],n=[];for(let r=0;r<e;r++){let i=Math.cos(Math.PI*(r+.75)/(e+.5)),a=0;for(let t=0;t<50;t++){let t=1,n=0;for(let r=0;r<e;r++)[t,n]=[((2*r+1)*i*t-r*n)/(r+1),t];a=e*(i*t-n)/(i*i-1);let r=t/a;if(i-=r,Math.abs(r)<1e-14)break}t.push(i),n.push(2/((1-i*i)*a*a))}return{x:t,w:n}}function l(e,t){let n=new Float64Array(e+1),r=new Float64Array(e+1),i=new Float64Array(e+1);n[0]=1,e>0&&(n[1]=t,r[1]=1);for(let a=1;a<e;a++)n[a+1]=((2*a+1)*t*n[a]-a*n[a-1])/(a+1),r[a+1]=r[a-1]+(2*a+1)*n[a],i[a+1]=i[a-1]+(2*a+1)*r[a];return[n,r,i]}function u(e,t){let n=new Float64Array(t*t);for(let e=0;e<t;e++)n[e*t+e]=1;for(let r=0;r<30;r++){let r=0,i=0;for(let n=0;n<t;n++){i+=e[n*t+n]**2;for(let i=n+1;i<t;i++)r+=e[n*t+i]**2}if(r<1e-18*i)break;for(let r=0;r<t;r++)for(let i=r+1;i<t;i++){let a=e[r*t+i];if(a*a<1e-24*Math.abs(e[r*t+r]*e[i*t+i]))continue;let o=(e[i*t+i]-e[r*t+r])/(2*a),s=(o<0?-1:1)/(Math.abs(o)+Math.hypot(1,o)),c=1/Math.hypot(1,s),l=s*c;for(let n=0;n<t;n++){let a=e[n*t+r],o=e[n*t+i];e[n*t+r]=c*a-l*o,e[n*t+i]=l*a+c*o}for(let a=0;a<t;a++){let o=e[r*t+a],s=e[i*t+a];e[r*t+a]=c*o-l*s,e[i*t+a]=l*o+c*s;let u=n[r*t+a],d=n[i*t+a];n[r*t+a]=c*u-l*d,n[i*t+a]=l*u+c*d}}}return n}function d(e,t,n=4*t){let{hx:r,hy:i,stiffness:[a,o,s,d]}=e,f=c(n),p=f.x.map(e=>l(t,e)),m=1/r,h=1/i,g=[],_=e.symmetricX?[[0,0],[0,1],[1,0],[1,1]]:[[null,0],[null,1]];for(let[c,l]of _){let _=[],v=[];for(let e=0;e<=t;e++)for(let n=l;n<=t;n+=2)(c===null||e%2===c)&&e+n<=1.4*t&&(_.push(e),v.push(n));let y=_.length,b=new Float64Array(y*y),x=new Float64Array(y*y),S=new Float64Array(y),C=new Float64Array(y),w=new Float64Array(y),T=new Float64Array(y);for(let t=0;t<n;t++)if(!(e.symmetricX&&f.x[t]<0))for(let c=0;c<n;c++){if(f.x[c]<0)continue;let l=Math.min(1,Math.max(0,.5-e.outline(f.x[t]*r,f.x[c]*i)*n*.35)),u=f.w[t]*f.w[c],g=u*Math.max(l,1e-5),E=u*Math.max(l,1e-9),[D,O,k]=p[t],[A,ee,te]=p[c];for(let e=0;e<y;e++){let t=_[e],n=v[e];S[e]=D[t]*A[n],C[e]=k[t]*A[n]*m*m,w[e]=D[t]*te[n]*h*h,T[e]=O[t]*ee[n]*m*h}for(let e=0;e<y;e++){let t=E*S[e],n=g*(a*C[e]+s*w[e]),r=g*(o*w[e]+s*C[e]),i=g*d*T[e];for(let a=0;a<=e;a++)x[e*y+a]+=t*S[a],b[e*y+a]+=n*C[a]+r*w[a]+i*T[a]}}for(let e=0;e<y;e++)for(let t=0;t<e;t++)b[t*y+e]=b[e*y+t];let E=new Float64Array(y*y);for(let e=0;e<y;e++)for(let t=0;t<=e;t++){let n=x[e*y+t];for(let r=0;r<t;r++)n-=E[e*y+r]*E[t*y+r];E[e*y+t]=e===t?Math.sqrt(Math.max(n,1e-14)):n/E[t*y+t]}for(let e=0;e<y;e++)for(let t=0;t<y;t++){let n=b[t*y+e];for(let r=0;r<t;r++)n-=E[t*y+r]*b[r*y+e];b[t*y+e]=n/E[t*y+t]}for(let e=0;e<y;e++)for(let t=0;t<y;t++){let n=b[e*y+t];for(let r=0;r<t;r++)n-=E[t*y+r]*b[e*y+r];b[e*y+t]=n/E[t*y+t]}let D=u(b,y);for(let e=0;e<y;e++){let n=b[e*y+e];if(!(n>.1))continue;let r=new Float64Array(y),i=new Float64Array((t+1)**2);for(let n=y-1;n>=0;n--){let a=D[e*y+n];for(let e=n+1;e<y;e++)a-=E[e*y+n]*r[e];r[n]=a/E[n*y+n],i[_[n]*(t+1)+v[n]]=r[n]}g.push({omega:Math.sqrt(n),coef:i,degree:t})}}return g.sort((e,t)=>e.omega-t.omega)}function f(e,t){let n=e.degree+1,r=new Float32Array(t*t),i=new Float64Array(t*n),a=Array.from({length:t},(n,r)=>l(e.degree,(r+.5)/t*2-1)[0]);for(let r=0;r<t;r++)for(let t=0;t<n;t++){let o=0;for(let i=0;i<n;i++)o+=a[r][i]*e.coef[i*n+t];i[r*n+t]=o}for(let e=0;e<t;e++)for(let o=0;o<t;o++){let s=0;for(let t=0;t<n;t++)s+=i[o*n+t]*a[e][t];r[e*t+o]=s}return r}var p=2073600,m=512,h=192,g=512,_=1024,v=128,y=6,b=4,x=24,S=320,C=1.3,w=4,T=80,E=[[1,1],[.85,.86],[.7,.74],[.5,.62]],D=`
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
  vec4 waves[${w}]; // x, y, age, strength
} u;
`,O=`
uniform sampler2D sdfT;
float outline(vec2 p) {
  vec2 box = u.plate.xy * ${C.toFixed(2)};
  // the texture ends at its box; further out the distance goes on
  return textureLod(sdfT, p / box * 0.5 + 0.5, 0.0).r + length(max(abs(p) - box, 0.0));
}
vec2 plateUv(vec2 p) { return p / u.plate.xy * 0.5 + 0.5; }
`,k=`
uvec3 pcg(uvec3 v) {
  v = v * 1664525u + 1013904223u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u;
  v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  return v;
}
vec3 rand3(uvec3 v) { return vec3(pcg(v)) / 4294967295.0; }
`,A=s+D+`
uniform sampler2D figT;
float tile(float t, vec2 uv) {
  vec2 cell = vec2(mod(t, ${y}.0), floor(t / ${y}.0));
  uv = clamp(uv, 0.5 / ${v}.0, 1.0 - 0.5 / ${v}.0);
  return textureLod(figT, (cell + uv) / vec2(${y}.0, ${b}.0), 0.0).r;
}
float w(vec2 uv) {
  float s = 0.0;
  for (int i = 0; i < 4; i++) if (abs(u.slotW[i]) > 0.001) s += u.slotW[i] * tile(u.slotT[i], uv);
  return s;
}
void main() {
  float e = 1.0 / ${v}.0;
  vec2 g = vec2(w(vUv + vec2(e, 0.0)) - w(vUv - vec2(e, 0.0)), w(vUv + vec2(0.0, e)) - w(vUv - vec2(0.0, e)));
  fragColor = vec4(w(vUv), g / (4.0 * e * u.plate.xy), 1.0);
}
`,ee=`
in vec2 vUv;
layout(location = 0) out vec4 outP;
layout(location = 1) out vec4 outV;
${D}${O}${k}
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
    vec2 px = vec2(1.5 / ${g}.0);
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
      for (int i = 0; i < ${w}; i++) {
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
`,te=D+`
uniform sampler2D posT;
uniform sampler2D velT;
uniform float uShadow;
void main() {
  ivec2 c = ivec2(gl_VertexID % ${m}, gl_VertexID / ${m});
  vec3 p = texelFetch(posT, c, 0).xyz;
  float st = texelFetch(velT, c, 0).w;
  bool skip = st < 0.0 || st > 1.0 || p.z < 0.0 || (uShadow < 0.5 && p.z > 0.07);
  vec2 q = p.xy - uShadow * u.light.xy / u.light.z * p.z;
  gl_Position = skip ? vec4(9.0, 9.0, 9.0, 1.0) : vec4(q / u.plate.xy, 0.0, 1.0);
  gl_PointSize = 1.0;
}
`,ne=`
out vec4 fragColor;
void main() { fragColor = vec4(1.0); }
`,re=s+D+`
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
`,ie=s+D+O+k+`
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

float gPx; // size of a pixel on the plate
/** Noise at s cells per unit, smoothed to the pixel. */
float noise(vec2 p, vec2 s) { return textureLod(noiseT, p * s / 256.0, log2(max(gPx * max(s.x, min(s.y, 300.0)), 1.0))).r; }
float noise(vec2 p, float s) { return noise(p, vec2(s)); }

float sandShadow(vec2 p) {
  vec2 uv = plateUv(p);
  vec2 d = vec2(1.2 / ${_}.0);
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

void main() {
  vec2 q = vec2(vUv.x * 2.0 - 1.0, 1.0 - vUv.y * 2.0) * vec2(u.res.z, 1.0);
  vec3 ro = u.camP.xyz, rd = normalize(u.camF.xyz * u.camP.w + u.camR.xyz * q.x + u.camU.xyz * q.y);
  float mat = u.plate.z, dark = u.light.w, lit = 1.0 - dark;
  vec3 L = u.light.xyz, col = vec3(0.0);
  vec3 key = vec3(1.0, 0.86, 0.68) * 2.1;
  float t = -ro.z / min(rd.z, -1e-3);
  vec3 p = ro + rd * t;
  float sd = outline(p.xy);
  float px = t / (u.camP.w * u.res.y * 0.5) / max(-rd.z, 0.25);

  gPx = px;

  // the table, seen past the plate
  if (sd > -px) {
  float T = u.sim.w;
  vec3 tp = ro + rd * (-(ro.z + T) / min(rd.z, -1e-3));
  vec2 sp = tp.xy + L.xy / L.z * T;
  float under = smoothstep(-0.16, 0.2, outline(sp)) * (0.35 + 0.65 * smoothstep(-0.35, 0.35, outline(tp.xy)));
  float pool = exp(-dot(tp.xy, tp.xy) * 0.16);
  vec3 tableC = mat > 2.5 ? wood(tp.xy * 0.5 + 3.0, vec3(0.075, 0.034, 0.016), vec3(0.028, 0.012, 0.006), 5.0, 6.0)
              : mat > 1.5 ? vec3(0.016, 0.019, 0.021) : mat > 0.5 ? vec3(0.030, 0.011, 0.010) : vec3(0.020, 0.024, 0.029);
  tableC *= 0.75 + 0.5 * noise(tp.xy, 130.0) * noise(tp.xy, 41.0);
  vec3 table = tableC * key * L.z * 1.5 * under * pool * (lit + 0.05);
  if (mat > 1.5 && mat < 2.5) table += vec3(1.0, 0.72, 0.4) * 0.11 * lit * exp(-max(outline(tp.xy), 0.0) * 3.5);
  table += tableC * u.glowA.rgb * dark * (0.25 + u.mus.z) * exp(-dot(tp.xy, tp.xy) * 0.6);
  col = table;
  }

  // the edge of the plate
  float thick = mat > 2.5 ? 0.035 : mat > 1.5 ? 0.05 : 0.028;
  if (sd > -px) {
    vec2 slide = rd.xy / min(rd.z, -1e-3) * -thick;
    for (int i = 1; i <= 5; i++) {
      vec2 e = p.xy + slide * float(i) / 5.0;
      if (outline(e) < 0.0) {
        vec2 n = normalize(vec2(outline(e + vec2(0.01, 0.0)) - outline(e - vec2(0.01, 0.0)), outline(e + vec2(0.0, 0.01)) - outline(e - vec2(0.0, 0.01))) + 1e-5);
        float dl = max(0.0, dot(n, L.xy)) * 1.4 + 0.08;
        vec3 c = mat > 2.5 ? vec3(0.46, 0.24, 0.09) : mat > 1.5 ? vec3(0.35, 0.62, 0.5) : mat > 0.5 ? vec3(0.03) : vec3(0.75, 0.5, 0.2);
        col = c * dl * key * 0.4 + (mat > 1.5 && mat < 2.5 ? vec3(0.28, 0.6, 0.46) * 0.5 : vec3(0.0));
        col *= lit;
        break;
      }
    }
  }

  if (sd < px) {
    vec3 F = textureLod(fieldT, plateUv(p.xy), 0.0).rgb;
    // the plate bends: exaggerated and slowed down, as under a stroboscope
    vec2 bend = F.yz * u.mus.x;
    for (int i = 0; i < ${w}; i++) {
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
    if (mat < 0.5) { // brushed brass
      float br = noise(p.xy, vec2(7.0, 520.0)) * 0.55 + noise(p.xy, vec2(19.0, 1300.0)) * 0.45;
      vec3 base = mix(vec3(0.70, 0.43, 0.15), vec3(0.95, 0.68, 0.33), br);
      float cloud = noise(p.xy, 2.3) * 0.6 + noise(p.xy, 6.1) * 0.4;
      base *= 0.62 + 0.5 * cloud;
      vec3 Rb = normalize(R + vec3(0.0, (br - 0.5) * 0.35, 0.0));
      c = base * (room(Rb) * 0.55 + key * dl * 0.075 * (0.8 + 0.4 * br)) * (0.35 + 0.65 * sh);
      c += base * key * pow(max(0.0, dot(normalize(L - rd), N)), 24.0) * 0.25 * sh;
    } else if (mat < 1.5) { // black lacquer
      float f = 0.045 + 0.95 * fres;
      c = room(R) * f * 1.25 + vec3(0.012, 0.009, 0.012) * key * dl * sh;
      c += vec3(0.55, 0.06, 0.02) * rim * 0.12; // the red ground shows at the worn rim
      c *= 0.5 + 0.5 * sh;
    } else if (mat < 2.5) { // glass over a light table
      float v = exp(-0.75 * dot(p.xy, p.xy));
      vec3 lamp = mix(vec3(0.95, 0.42, 0.13), vec3(1.0, 0.80, 0.50), v) * (0.22 + (0.85 + 0.15 * u.mus.w) * v);
      c = lamp * (0.35 + 0.65 * mix(1.0, sh, 0.55)) * (1.0 - 0.5 * dot(bend, vec2(0.8, 0.6)));
      c = mix(c, vec3(0.3, 0.62, 0.46) * 0.7, rim * 0.75);
      c += room(R) * (0.03 + 0.7 * fres);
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
  fragColor = vec4(min(col, vec3(12.0)), 1.0);
}
`,ae=D+O+`
uniform sampler2D posT;
uniform sampler2D velT;
uniform sampler2D heapT;
flat out vec4 vCol;    // lit colour, coverage
flat out vec4 vLight;  // key light in view space, share of the sphere's own shading
flat out vec4 vGlow;   // emission + glint, radius in pixels
flat out float vEdge;
void main() {
  ivec2 c = ivec2(gl_VertexID % ${m}, gl_VertexID / ${m});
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
  vec2 e = vec2(1.5 / ${g}.0);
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
  if (mat < 0.5) base *= mix(vec3(1.0), id3 < 0.12 ? vec3(0.62, 0.34, 0.2) : id3 > 0.9 ? vec3(1.15, 0.85, 0.7) : vec3(1.0, 0.97, 0.9), 0.9) * (0.72 + 0.45 * id2);
  else if (mat < 1.5) base *= 0.6 + 0.7 * id2;
  else base *= 0.45 + 1.1 * id3;
  if (below > 0.5) {
    diff = L.z * 0.6 * smoothstep(-0.1, 0.15, outline(p.xy + L.xy / L.z * (-p.z)));
    if (B.w > 1.0) cover *= smoothstep(1.0, 1.6, B.w);
  }
  vec3 fill = vec3(0.10, 0.12, 0.16) * (0.5 + 0.5 * depthIn);
  vec3 col = base * (key * diff + fill);
  if (mat > 1.5 && mat < 2.5) col = base * (key * diff * 0.35 + fill) ; // in front of the lamp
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
`,oe=`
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
`,se=s+`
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
`,ce=s+`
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
`,le=s+D+`
uniform sampler2D sceneT;
uniform sampler2D bloomT;
uniform sampler2D noiseT;
vec3 film(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main() {
  vec2 q = (vUv - 0.5) * vec2(min(u.res.z, 1.8), 1.0);
  vec3 c = textureLod(sceneT, vUv, 0.0).rgb + textureLod(bloomT, vUv, 0.0).rgb * u.glowB.w;
  vec2 hue = u.misc2.zw;
  c = max(c * hue.x + cross(vec3(0.57735), c) * hue.y + vec3(dot(c, vec3(1.0 / 3.0))) * (1.0 - hue.x), 0.0);
  c *= u.glowA.w * (1.0 - 0.55 * smoothstep(0.1, 1.0, dot(q, q)));
  c = pow(film(c), vec3(1.0 / 2.2));
  float n = textureLod(noiseT, vUv * u.res.xy * 0.75 / 256.0 + fract(u.camR.w * vec2(0.754877, 0.569840)), 0.0).r - 0.5;
  float y = dot(c, vec3(0.3, 0.6, 0.1));
  c += n * u.misc2.y * (0.5 + 1.5 * y * (1.0 - y));
  fragColor = vec4(c * u.sand.w, 1.0);
}
`,ue=Math.PI*2,j=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),M=(e,t,n)=>e+(t-e)*n,N=(e=0,t=1)=>e+Math.random()*(t-e),de=e=>e*e*(3-2*e),P=[1,1,.3,1.4],fe=[[-1.6,0],[-1.585,.2],[-1.53,.44],[-1.42,.67],[-1.26,.84],[-1.05,.93],[-.84,.94],[-.66,.9],[-.52,.845],[-.43,.835],[-.385,.81],[-.375,.74],[-.33,.655],[-.22,.575],[-.06,.53],[.1,.525],[.25,.56],[.36,.625],[.41,.69],[.43,.745],[.5,.745],[.62,.755],[.78,.765],[.96,.75],[1.15,.68],[1.32,.55],[1.43,.39],[1.49,.22],[1.52,0]],pe=[[.17,.25],[.225,.285],[.215,.33],[.12,.352],[-.1,.37],[-.31,.39],[-.415,.415],[-.44,.455],[-.4,.49]];function F(e,t){let n=[];for(let r=0;r+1<e.length;r++){let[i,a,o,s]=[e[Math.max(0,r-1)],e[r],e[r+1],e[Math.min(e.length-1,r+2)]];for(let e=0;e<t;e++){let r=e/t;n.push([0,1].map(e=>.5*(2*a[e]+(o[e]-i[e])*r+(2*i[e]-5*a[e]+4*o[e]-s[e])*r*r+(3*a[e]-i[e]-3*o[e]+s[e])*r*r*r)))}}return n.push(e[e.length-1]),n}function I(e,t,n){let r=1e9;for(let i=0;i+1<e.length;i++){let[a,o]=e[i],s=e[i+1][0]-a,c=e[i+1][1]-o,l=j(((t-a)*s+(n-o)*c)/(s*s+c*c||1));r=Math.min(r,(t-a-s*l)**2+(n-o-c*l)**2)}return Math.sqrt(r)}var L=F(fe,3),me=F(pe,3);function he(e,t){let n=Math.abs(t),r=-1;for(let t=0;t+1<L.length;t++){let[n,i]=[L[t],L[t+1]];e>=Math.min(n[0],i[0])&&e<Math.max(n[0],i[0])&&(r=Math.max(r,M(n[1],i[1],(e-n[0])/(i[0]-n[0]))))}let i=I(L,e,n)*(n<r?-1:1),a=Math.min(I(me,e,n)-.019+.008*Math.abs(e+.1),Math.hypot(e-.165,n-.262)-.036,Math.hypot(e+.392,n-.482)-.048);return Math.max(i,-a)}var ge=[{name:`brass`,hx:1,hy:1,symmetricX:!0,stiffness:P,degree:16,sand:[.66,.585,.475],exposure:1.05,outline:(e,t)=>Math.max(Math.abs(e),Math.abs(t))-1},{name:`lacquer`,hx:1,hy:1,symmetricX:!0,stiffness:P,degree:16,sand:[.88,.45,.1],exposure:1.1,outline:(e,t)=>Math.hypot(e,t)-1},{name:`glass`,hx:1.1,hy:1.1*.8660254,symmetricX:!0,stiffness:P,degree:16,sand:[.07,.06,.06],exposure:.95,outline:(e,t)=>Math.max(Math.abs(t),Math.abs(e)*.8660254+Math.abs(t)*.5)-1.1*.8660254},{name:`violin`,hx:1.62,hy:.96,symmetricX:!1,stiffness:[5,.6,.12,1.2],degree:13,sand:[.075,.045,.03],exposure:1,outline:he}];function _e(e,t){let n=d(t,t.degree).slice(2),r=[];for(let e=0;e<v;e+=2)for(let n=0;n<v;n+=2)t.outline(((n+.5)/v*2-1)*t.hx,((e+.5)/v*2-1)*t.hy)<-.02&&r.push(e*v+n);let i=[],a=0;for(let e of n){if(i.length>=48||e.omega>190)break;let n=e.omega-a<.004*e.omega;if(a=e.omega,n)continue;let o=f(e,v),s=r.map(e=>Math.abs(o[e])).sort((e,t)=>e-t)[Math.floor(r.length*.93)];for(let e=0;e<o.length;e++)o[e]=j(o[e]/s,-1.6,1.6);let c=r.filter(e=>Math.abs(o[e])<.07),l=c.length/r.length;if(l>.17||l<.03)continue;let u=e=>Math.hypot((o[e+1]-o[e-1])/(4/v)/t.hx,(o[e+v]-o[e-v])/(4/v)/t.hy);i.push({w:o,line:c,steep:r.reduce((e,t)=>e+(u(t)||0),0)/r.length})}let o=new Float32Array(768*v*b),s=[],c=[];for(let e=0;e<x;e++){let n=i[Math.round(e*(i.length-1)/23)],r=e%y*v,a=Math.floor(e/y)*v;for(let e=0;e<v;e++)o.set(n.w.subarray(e*v,(e+1)*v),(a+e)*v*y+r);s.push(n.steep),c.push(Array.from({length:40},()=>{let e=n.line[Math.floor(Math.random()*n.line.length)];return[((e%v+.5)/v*2-1)*t.hx,((Math.floor(e/v)+.5)/v*2-1)*t.hy]}))}let l=new Float32Array(S*S);for(let e=0;e<S;e++)for(let n=0;n<S;n++)l[e*S+n]=t.outline(((n+.5)/S*2-1)*t.hx*C,((e+.5)/S*2-1)*t.hy*C);return{spec:t,rim:Array.from({length:48},(e,n)=>{let r=n/48*ue,i=2;for(;i>.3&&t.outline(Math.cos(r)*i,Math.sin(r)*i)>0;)i-=.02;return[Math.cos(r)*i,Math.sin(r)*i]}),figures:R(e,768,512,o),outline:R(e,S,S,l),steep:s,lines:c}}function R(e,t,n,r){let a=e.createTexture();return e.bindTexture(e.TEXTURE_2D,a),e.texStorage2D(e.TEXTURE_2D,1,e.R16F,t,n),e.texSubImage2D(e.TEXTURE_2D,0,0,0,t,n,e.RED,e.FLOAT,r),i(e,`linear`),a}function ve(e,t,n){if(!e.getExtension(`EXT_color_buffer_float`))return a(e,t,n,`rgba16f`);let r=e.createTexture(),o=e.createFramebuffer();return e.bindTexture(e.TEXTURE_2D,r),e.texStorage2D(e.TEXTURE_2D,1,e.R11F_G11F_B10F,t,n),i(e,`linear`),e.bindFramebuffer(e.FRAMEBUFFER,o),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,r,0),e.bindFramebuffer(e.FRAMEBUFFER,null),{tex:r,fbo:o,w:t,h:n}}function ye(e){let t=e.createTexture();return e.bindTexture(e.TEXTURE_2D,t),e.texStorage2D(e.TEXTURE_2D,9,e.R8,256,256),e.texSubImage2D(e.TEXTURE_2D,0,0,0,256,256,e.RED,e.UNSIGNED_BYTE,Uint8Array.from({length:65536},()=>Math.random()*256)),e.generateMipmap(e.TEXTURE_2D),i(e,`trilinear`),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.REPEAT),t}function be(e){let t=!!e.getExtension(`EXT_color_buffer_float`),n=()=>{let n=e.createTexture();return e.bindTexture(e.TEXTURE_2D,n),e.texStorage2D(e.TEXTURE_2D,1,t?e.RGBA32F:e.RGBA16F,m,m),i(e,`nearest`),n},r=n(),a=n(),o=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,o),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,r,0),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT1,e.TEXTURE_2D,a,0),e.drawBuffers([e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1]),e.bindFramebuffer(e.FRAMEBUFFER,null),{fbo:o,pos:r,vel:a}}var z=[{name:`top`,el:84,fit:1.1,focal:2.6,aperture:.004,close:!1,beats:16,weight:3},{name:`tilt`,el:47,fit:.9,focal:2.4,aperture:.012,close:!1,beats:16,weight:3},{name:`low`,el:25,fit:.62,focal:2.1,aperture:.009,close:!1,beats:16,weight:2},{name:`macro`,el:32,fit:.23,focal:2.4,aperture:.01,close:!0,beats:8,weight:1.3},{name:`detail`,el:66,fit:.42,focal:2.6,aperture:.012,close:!0,beats:8,weight:1.3}],xe=[[[.03,.33,1],[1,.42,.1]],[[.45,.07,1],[.15,1,.75]],[[1,.16,.03],[1,.8,.35]],[[.02,.75,.42],[.95,1,.45]]],Se=5.2,Ce=.5,we=48,Te=110,Ee=async({container:i})=>{let s=await r(i,`cymatics`,{field:{fs:A,textures:[`figT`]},sim:{fs:ee,textures:[`sdfT`,`posT`,`velT`,`fieldT`,`heapT`]},splat:{vs:te,fs:ne,textures:[`posT`,`velT`]},blur:{fs:re,textures:[`src`]},plate:{fs:ie,textures:[`sdfT`,`fieldT`,`shadowT`,`heapT`,`noiseT`]},grain:{vs:ae,fs:oe,textures:[`sdfT`,`posT`,`velT`,`heapT`]},down:{fs:se,textures:[`src`]},up:{fs:ce,textures:[`lower`,`same`]},final:{fs:le,screen:!0,textures:[`sceneT`,`bloomT`,`noiseT`]}},T);if(!s.ok)return s.notice;let{gl:c,canvas:l,prog:u,ubo:d,passes:f}=s,v=d.data,y=new URLSearchParams(window.location.search),b=ge.findIndex(e=>e.name===y.get(`plate`)),x=z.findIndex(e=>e.name===y.get(`shot`)),S=y.has(`figure`)?j(Math.round(Number(y.get(`figure`))||0),0,23):-1,C=y.get(`dark`)===`1`,D=[];for(let e of ge)D.push(_e(c,e)),await new Promise(e=>setTimeout(e,0));let O=[be(c),be(c)],k=0,P=a(c,h,h,`rgba16f`),fe=a(c,g,g,`r16f`),pe=a(c,g,g,`r16f`),F=a(c,g,g,`r16f`),I=a(c,_,_,`r16f`),L=ye(c),me=[P,fe,pe,F,I],he=2,R=2,Ee=2,De=2,Oe=1,ke=[],B=null,V=[],Ae=[],H=0,je=0,Me=0,Ne=0,Pe=0,Fe=!1;function Ie(){for(let e of ke)o(c,e);ke=[],he=Math.max(2,Math.round(Ee*E[H][1])),R=Math.max(2,Math.round(De*E[H][1]));let e=e=>{let t=ve(c,Math.ceil(he/e),Math.ceil(R/e));return ke.push(t),t};B=e(1),V=[2,4,8,16,32].map(e),Ae=[2,4,8,16].map(e)}function Le(e,t,n){let r=Math.max(1,e),i=Math.max(1,t),a=Math.min(n,Math.sqrt(p/(r*i)));Ee=l.width=Math.max(2,Math.round(r*a)),De=l.height=Math.max(2,Math.round(i*a)),Oe=Ee/De,Ie()}function Re(e){if(Fe||(je+=e,++Me<120))return;let t=je/Me*1e3;je=Me=0,Ne&&(Pe=t>Ne*.97?Pe+1:0),Ne=0,Pe>=2?(H-=2,Fe=!0,Ie()):t<17.6||H===E.length-1||(Ne=t,H++,Ie())}let ze=b>=0?b:Math.floor(N(0,ge.length)),Be=-1,Ve=!0,He=0,Ue=0,U=0,W=S>=0?S:6,We=W,Ge=1,Ke=W,qe=0,Je=0,Ye=0,G=Math.max(0,x),Xe=0,Ze=0,Qe=[0,0],$e=0,et=0,tt=1,K=0,q=0,nt=0,J=0,rt=0,it=0,at=0,ot=0,st=0,ct=-1,lt=0,ut=0,dt=!0,ft=99,pt=0,mt=0,Y=+!!C,X=0,ht=Math.floor(N(0,xe.length)),gt=0,_t=0,vt=Array.from({length:w},()=>({x:0,y:0,age:9,s:0})),yt=0,Z=new Float32Array(we),Q=[],$=()=>D[ze];xt(G);function bt(e,t,n){vt[yt]={x:e,y:t,age:0,s:n},yt=(yt+1)%w}function xt(e){G=e,Xe=Ze=0,tt=Math.random()<.5?-1:1,et=0,$e=z[e].name===`top`?N(-.25,.25):N(-.7,.7),St()}function St(){let e=$().lines[W];Qe=e.reduce((e,t)=>{let n=e=>Math.abs(Math.hypot(e[0]/$().spec.hx,e[1]/$().spec.hy)-.4);return n(t)<n(e)?t:e},e[Math.floor(N(0,e.length))])}function Ct(e=!1){if(x>=0)return;let t=z.map((e,t)=>({s:e,i:t})).filter(({s:t,i:n})=>n!==G&&!(e&&t.close)),n=Math.random()*t.reduce((e,t)=>e+t.s.weight,0);xt((t.find(e=>(n-=e.s.weight)<=0)??t[0]).i)}function wt(){let e=[...Z.keys()].sort((e,t)=>Z[t]-Z[e]).slice(0,8),t=e.filter(t=>Z[t]>.35*Z[e[0]]).map(e=>j(Math.round(e/47*18+K*6),0,23)),n=t.find(e=>e!==W&&!Q.includes(e));if(Ke=t.find(e=>e!==n&&e!==W)??W,n!==void 0)return n;for(let e=2;;e++){let n=j(t[0]+Math.round(N(-e,e)),0,23);if(n!==W&&!Q.includes(n))return n}}function Tt(){Je=Ye=0,S>=0||(We=W,Q.push(W),Q.length>5&&Q.shift(),W=wt(),Ge=0,st=1,z[G].close&&(x<0?Ct(!0):St()))}function Et(){ft=0,pt=1,mt=1,_t=1,ht=(ht+1+Math.floor(N(0,xe.length-1)))%xe.length,X=32,x<0&&xt(Math.random()<.6?1:2),Ye=99}function Dt(){b>=0||Be>=0||(Be=(ze+1+Math.floor(N(0,ge.length-1)))%ge.length)}function Ot(e,t){let n=e.spectrum({fftSize:8192,smoothing:.5}),r=n.length/(e.sampleRate/2),i=Math.exp(-t/1.6);for(let a=0;a<we;a++){let o=Te*2**(a/12)*r,s=Math.floor(o*.975),c=Math.ceil(o*1.025),l=Math.ceil(o*.12),u=0,d=0;for(let e=s;e<=c;e++)u=Math.max(u,n[e]??0);for(let e=s-l;e<=c+l;e++)d+=n[e]??0;let f=e.silent?0:Math.max(0,u-d/(c-s+1+2*l))/255;Z[a]=Z[a]*i+f*u*t*.01}}function kt(r,i,a,o){let s=e=>Math.exp(-o/e),c=r.silent?0:r.level.rms,l=Math.min(1,c*i*2.2);K+=(l-K)*(1-s(.6)),q+=(l-q)*(1-s(l>q?.04:.16)),nt+=(+!!r.silent-nt)*(1-s(1.5)),rt=Math.min(1.2,r.onsets.hat.envelope*i);let u=r.silent||r.beat.confidence<.3||K<.13,{left:d,right:f}=r.stereo(),p=0,m=0;for(let e=0;e<d.length;e+=4)p+=d[e]*d[e],m+=f[e]*f[e];let h=p+m>1e-5?(Math.sqrt(m)-Math.sqrt(p))/(Math.sqrt(m)+Math.sqrt(p)):0;it+=(j(h*2.5,-1,1)-it)*(1-s(.15)),ct<0?c>0&&(ct=lt=c):(ct+=(c-ct)*(1-s(.3)),lt+=(c-lt)*(1-s(6)),ut+=o);let g=lt>.01&&ut>4?ct/lt:1;ft+=o,g<1.12&&(dt=!0),pt=0;let _=e(r),v=Math.min(1,_*i);if(t(r)){J=Math.max(J,v);let e=_>=n;if(bt(0,0,e?.45+.5*v:v*.7),e){let e=r.beat.barBeat===0;Ue++,Xe++,Ye++,_t=Math.max(_t,.25*v),g>1.3&&dt&&K>.28&&ft>12&&(dt=!1,Et()),X>0&&X--;let t=(t,n)=>n>=(e?t:t+3),n=K>.45&&r.beat.bpm<150?4:8;t(80,Ue)&&X<=0?Dt():t(z[G].beats,Xe)?Ct():t(n,Ye)&&Tt()}else Je>5&&Tt()}if(r.onsets.snare.hit&&!u&&r.onsets.snare.strength>.5){let e=$().lines[W],t=e[Math.floor(N(0,e.length))],n=.92/Math.max(.3,Math.hypot(t[0]/$().spec.hx,t[1]/$().spec.hy));bt(t[0]*n,t[1]*n,Math.min(.75,.3+.3*r.onsets.snare.strength*i))}u&&!r.silent&&Je>10&&Tt(),u&&(X=Math.min(X,ft>6?0:99),Ze>18/Math.max(.3,a)&&Ct(),He>75&&Dt()),J*=s(r.beat.period>0?j(r.beat.period*.32,.09,.18):.18),_t*=s(.2),st*=s(.7),mt*=s(.5);let y=C||X>0?1:0;Y+=(y-Y)*(1-s(y?.07:.6));for(let e of vt)e.age+=o,e.age>1.1&&(e.s=0);Ot(r,o),Je+=o,He+=o,Ze+=o,Ge=Math.min(1,Ge+o/.3),qe+=((Ke===W||u?0:.22)-qe)*(1-s(.5)),at=(at+o*a*(5+9*K))%ue,ot=(ot+o*a*(.06+.14*K))%ue,et+=o*a*.1*(.5+K),Be>=0?(U-=o/.6,U<=0&&(U=0,ze=Be,Be=-1,He=Ue=Ye=Je=0,Ve=!0,xt(Math.max(0,x)))):U=Math.min(1,U+o/.9)}function At(e,t,n,r,i){let{spec:a,steep:o,rim:s}=$(),c=z[G],l=de(Math.min(1,Ze/12)),u=(c.el+(c.close?4:5)*Math.sin(e*.11)-(c.name===`top`?0:3*l))*Math.PI/180,d=$e+tt*.35*Math.tanh(et)+(Oe<1?Math.PI/2:0),f=(e,t)=>s.reduce((n,r)=>Math.max(n,Math.abs(r[0]*e+r[1]*t)),0),p=f(Math.cos(d),Math.sin(d)),m=f(-Math.sin(d),Math.cos(d)),h=Math.max(m*Math.max(.55,Math.sin(u)),p/Oe)*c.fit*(1-.06*l)/j(n,.5,3),g=c.focal*h*(1-.015*J),_=_t*.006*g,y=c.close?[Qe[0]+.03*tt*Ze*h,Qe[1],.01]:[_*Math.sin(e*61),_*Math.cos(e*53),0],b=[Math.cos(u)*Math.sin(d),-Math.cos(u)*Math.cos(d),Math.sin(u)],x=[Math.cos(d),Math.sin(d),0],S=[-b[0],-b[1],-b[2]],C=[x[1]*S[2]-x[2]*S[1],x[2]*S[0]-x[0]*S[2],x[0]*S[1]-x[1]*S[0]],w=ot*.5+2.3,T=a.name===`glass`?.6:.42,E=a.exposure*M(1,1.25,Y)*(1+M(.2,.45,Y)*J),D=(.05*Math.min(1,q*1.4)+.12*J)*Math.sin(at)/Math.max(1,o[W]),O=Math.min(1.1,(i?.35:.1+.3*q)*(1-nt)+.65*J+.06*rt+.4*st);v.set([he,R,Oe,e%1e3],0),v.set([y[0]+b[0]*g,y[1]+b[1]*g,y[2]+b[2]*g,c.focal],4),v.set([...x,gt],8),v.set([...C,c.aperture],12),v.set([...S,g],16),v.set([a.hx,a.hy,ze,.0027*Math.sqrt(a.hx*a.hy)],20);let k=Math.sqrt(1-T*T);v.set([Math.cos(w)*k,Math.sin(w)*k,T,Y],24),v.set([t,O,Se,Ce],28),v.set([D,rt,q,J],32);let A=de(Ge);v.set([A,1-A,qe,0],36),v.set([W,We,Ke,0],40),v.set([...a.sand,de(j(U))],44),v.set([...xe[ht][0],E],48),v.set([...xe[ht][1],M(.16,.2,Y)],52),v.set([+!!Ve,pt,it*x[0],it*x[1]],56);let ee=r/360*ue;v.set([.5*Math.sin(ot),.045,Math.cos(ee),Math.sin(ee)],60),vt.forEach((e,t)=>v.set([e.x,e.y,e.age,e.s],64+t*4))}function jt(e,t,n,r,i,a,o){c.bindFramebuffer(c.FRAMEBUFFER,e),c.viewport(0,0,t,n),f.use(r),i.forEach((e,t)=>{c.activeTexture(c.TEXTURE0+t),c.bindTexture(c.TEXTURE_2D,e)}),o&&(c.clearColor(0,0,0,0),c.clear(c.COLOR_BUFFER_BIT)),c.enable(c.BLEND),c.blendFunc(c.ONE,o?c.ONE:c.ONE_MINUS_SRC_ALPHA),c.drawArrays(c.POINTS,0,a),c.disable(c.BLEND)}return s.instance({resize:Le,metadata:()=>{He>20&&Dt()},frame({audio:e,settings:t,dt:n,time:r}){if(r>3&&Re(n),!B)return;gt=(gt+1)%65536,kt(e,t.sensitivity,t.speed,n),At(r,Math.min(n,1/30)*j(.5+.5*t.speed,.4,1.6)*(1-.62*Math.min(1,mt)),t.scale,t.hueShift,e.silent),d.upload();let{figures:i,outline:a,spec:o}=$();f.draw(P,u.field,[i]);let s=O[k],l=O[k=1-k];f.draw({fbo:l.fbo,tex:l.pos,w:m,h:m},u.sim,[a,s.pos,s.vel,P.tex,F.tex]),Ve=!1;let p=gt%2==0;f.use(u.splat),c.uniform1f(u.splat.loc(`uShadow`),+!p),p?(jt(fe.fbo,g,g,u.splat,[l.pos,l.vel],m*m,!0),f.use(u.blur),c.uniform3f(u.blur.loc(`uStep`),1/g,0,1),f.draw(pe,u.blur,[fe.tex]),c.uniform3f(u.blur.loc(`uStep`),0,1/g,.0052/(o.hx*o.hy)),f.draw(F,u.blur,[pe.tex])):jt(I.fbo,_,_,u.splat,[l.pos,l.vel],m*m,!0),f.draw(B,u.plate,[a,P.tex,I.tex,F.tex,L]),jt(B.fbo,he,R,u.grain,[a,l.pos,l.vel,F.tex],Math.round(m*m*E[H][0]),!1),f.use(u.down),c.uniform1f(u.down.loc(`uThreshold`),M(1.1,.2,Y)),f.draw(V[0],u.down,[B.tex]),c.uniform1f(u.down.loc(`uThreshold`),0);for(let e=1;e<V.length;e++)f.draw(V[e],u.down,[V[e-1].tex]);for(let e=Ae.length-1;e>=0;e--)f.draw(Ae[e],u.up,[(Ae[e+1]??V[e+1]).tex,V[e].tex]);f.draw(null,u.final,[B.tex,Ae[0].tex,L])},dispose(){for(let e of[...ke,...me])o(c,e);c.deleteTexture(L);for(let e of O)c.deleteFramebuffer(e.fbo),c.deleteTexture(e.pos),c.deleteTexture(e.vel);for(let e of D)c.deleteTexture(e.figures),c.deleteTexture(e.outline)}})};export{Ee as default};