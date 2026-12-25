import{t as e}from"./shots-j3XGsknx.js";import{i as t,r as n}from"./audio-CJlcJ_wn.js";import{a as r,i,n as a,r as o,t as s}from"./webgl2-dIQP40bx.js";import{r as c,t as l}from"./options-B0yfKLTx.js";var u=48,d=24,f=4,p=32,m=64,ee=17,te=21,ne=81,h=548,re=8,g=3686400,_=`
layout(std140) uniform U {
  vec4 res;    // W, H, aspect, time
  vec4 lat;    // cells C, R, content texture w, h
  vec4 camP;   // camera position, tan(half fov)
  vec4 camF;   // forward, back-lattice depth
  vec4 camR;   // right, focus distance
  vec4 camU;   // up, depth-of-field amount
  vec4 colA;   // data colour, cyan base level
  vec4 colB;   // intrusion colour, red base level
  vec4 colH;   // haze colour, dimmer (blackout)
  vec4 allOn;  // light added to every LED (standby pilot, strobe), back-lattice gain
  vec4 fr1;    // frontier: centre x, y, 1 / half diagonal, bias
  vec4 fr2;    // frontier: normal x, y, phase, seam gain
  vec4 cfx;    // content decay factor, linear decay step, scan y, scan strength
  vec4 lk;     // eq gain, scope gain, scope amplitude, kick envelope
  vec4 vis;    // visible lattice bounds x0, y0, x1, y1
  vec4 fin;    // exposure, bloom narrow, bloom wide, grain
  vec4 fin2;   // chromatic aberration, vignette, white flash, panel gain
  vec4 ring[${f}];   // x, y, radius, strength
  vec4 pkt[${u}];    // previous xy, current xy
  vec4 pktS[${u/4}];   // strengths
  vec4 spark[${d}]; // x, y, strength, -
  vec4 eq[${p/4}];
  vec4 peak[${p/4}];
  vec4 wave[${m/4}];
} u;
`,ie=`
const float N = ${re}.0;
float hash21(vec2 p) { p = fract(p * vec2(234.34, 435.345)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
// the frontier between the two factions: > 0 is intrusion (red) territory
float frontier(vec2 p) {
  float ph = u.fr2.z;
  return dot(p - u.fr1.xy, u.fr2.xy) * u.fr1.z
    + 0.16 * sin(p.x * 0.31 + ph) * sin(p.y * 0.37 - ph * 0.8)
    + 0.08 * sin((p.x - p.y) * 0.9 + ph * 1.7) + u.fr1.w;
}
`,ae=s+_+ie+`
uniform sampler2D prev;
float sdSeg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h);
}
float arr(vec4 a[${p/4}], int i) { return a[i >> 2][i & 3]; }
float waveAt(int i) { i = clamp(i, 0, 63); return u.wave[i >> 2][i & 3]; }
void main() {
  ivec2 tx = ivec2(gl_FragCoord.xy);
  vec2 p = vec2(tx) / N; // lattice position of this texel
  // LED persistence: an exponential fall, then a linear one, so bright trails end
  vec3 old = max(texelFetch(prev, tx, 0).rgb * u.cfx.x - u.cfx.y, 0.0);
  float f = frontier(p);
  float red = smoothstep(-0.03, 0.03, f);
  vec3 fac = mix(u.colA.rgb, u.colB.rgb, red);
  vec3 W = vec3(1.0);
  float th = 0.75 / N; // half thickness of a drawn line: one LED
  vec3 add = vec3(0.0);

  // territory: the red side glows dimly (bass), and pumps on the kick; the cyan side is dark
  // intrusion: bar segments on the red side are 'infected' (more of them with more bass); they
  // flip slowly, each on its own clock, and pump with the kick
  vec2 cell = floor(p);
  float hs = hash21(cell + 0.37);
  float clk = floor(u.fr2.z * 0.9 + hs * 7.0);
  float inf = step(hash21(cell + clk * 1.618), u.colB.w);
  add += u.colB.rgb * red * (0.005 + inf * (0.12 + 1.4 * u.colB.w + 0.8 * u.lk.w));
  add += u.colA.rgb * (1.0 - red) * u.colA.w;
  // the contested seam: LEDs along the frontier flicker between the factions
  float seam = exp(-abs(f) * 22.0) * u.fr2.w;
  float fl = hash21(floor(p * N) + floor(u.res.w * 14.0));
  add += mix(u.colA.rgb, u.colB.rgb, step(0.5, fl)) * seam * (0.4 + 0.9 * fl);

  // kick wavefronts
  for (int i = 0; i < ${f}; i++) {
    vec4 r = u.ring[i];
    if (r.w <= 0.0) continue;
    // a square wavefront: it follows the lattice, so whole bar segments flash as it passes a line
    vec2 q = abs(p - r.xy);
    float d = max(q.x, q.y) - r.z;
    const float w = 0.3;
    float a = r.w * exp(-d * d / (w * w));
    add += mix(fac, W, 0.45 + 0.4 * exp(-r.z * 0.25)) * a * 3.2;
  }
  // data packets: a segment from the previous to the current head (the trail is the decay)
  for (int i = 0; i < ${u}; i++) {
    float s = u.pktS[i >> 2][i & 3];
    if (s <= 0.0) continue;
    vec4 g = u.pkt[i];
    float d = sdSeg(p, g.xy, g.zw);
    float a = s * (1.0 - smoothstep(th * 0.5, th * 1.4, d));
    add += (fac * 2.4 + W * 0.9) * a;
  }
  // hat sparks: single white LEDs
  for (int i = 0; i < ${d}; i++) {
    vec4 s = u.spark[i];
    if (s.z <= 0.0) continue;
    vec2 d = p - s.xy;
    add += (W * 3.2 + fac) * s.z * exp(-dot(d, d) / (th * th * 0.6));
  }
  // the scan line on the one
  if (u.cfx.w > 0.0) {
    float d = p.y - u.cfx.z;
    add += mix(fac, W, 0.4) * u.cfx.w * exp(-d * d / 0.012);
  }
  // EQ: each cell column is a band, filled from the bottom in whole cells, with a peak-hold row
  if (u.lk.x > 0.0) {
    float x0 = u.vis.x, x1 = u.vis.z, y1 = floor(u.vis.w) - 1.0;
    float h = max(1.0, y1 - ceil(u.vis.y) - 1.0);
    float cx = floor(p.x);
    int band = int(clamp((cx - floor(x0)) / max(1.0, floor(x1) - floor(x0)) * ${p}.0, 0.0, 31.0));
    float lv = ceil(arr(u.eq, band) * h);
    float pk = ceil(arr(u.peak, band) * h);
    float y = y1 - p.y; // cells above the floor
    if (y > -th && y < lv + th && p.x >= x0 && p.x <= x1) {
      // a segment meter: the rungs (horizontal bars) are the segments, the rails glow dimly
      float k = clamp(y / h, 0.0, 1.0);
      vec3 c = mix(u.colA.rgb, u.colB.rgb, smoothstep(0.45, 0.95, k));
      float rung = step(abs(p.y - floor(p.y + 0.5)), th);
      add += (c * 1.5 + W * 0.2) * u.lk.x * mix(0.03, 1.0, rung);
    }
    if (pk > 0.5 && abs(y - pk) < th && p.x >= x0 && p.x <= x1) add += (W * 2.0 + fac) * u.lk.x;
  }
  // SCOPE: the waveform as a stepped trace that runs along the bars
  if (u.lk.y > 0.0) {
    float x0 = u.vis.x, x1 = u.vis.z;
    float mid = floor((u.vis.y + u.vis.w) * 0.5);
    float amp = u.lk.z * (u.vis.w - u.vis.y) * 0.34;
    float cx = floor(p.x);
    float span = max(1.0, x1 - x0);
    float yA = mid + floor(waveAt(int((cx - x0) / span * ${m}.0)) * amp + 0.5);
    float yB = mid + floor(waveAt(int((cx - 1.0 - x0) / span * ${m}.0)) * amp + 0.5);
    float L = 0.0;
    if (abs(p.y - yA) < th) L = 1.0;
    if (abs(p.x - cx) < th && p.y > min(yA, yB) - th && p.y < max(yA, yB) + th) L = 1.0;
    // the same trace again below, in the other colour, from the second half of the window
    float yC = mid + floor(waveAt(int((cx - x0) / span * ${m}.0 + 1.0)) * amp * 0.6 + 0.5);
    add += mix(u.colA.rgb, W, 0.25) * L * u.lk.y * 2.2;
    if (abs(p.y - yC - 2.0) < th) add += u.colB.rgb * u.lk.y * 0.8;
  }
  fragColor = vec4(max(old, add), 1.0);
}
`,oe=s+_+ie+`
uniform sampler2D content;
uniform sampler2D panel;
const float HW = 0.042; // half width of a bar, in cells
vec3 sampleC(vec2 lp) { return textureLod(content, (lp * N + 0.5) / u.lat.zw, 0.0).rgb; }
vec4 panelAt(ivec2 c) { return texelFetch(panel, clamp(c, ivec2(0), ivec2(u.lat.xy) - 1), 0); }
vec3 pcol(vec4 p) { return mix(u.colA.rgb, u.colB.rgb, p.g); }

// one bar: t along it, d across it (cells), k the line it lies on
vec3 bar(float t, float d, float k, bool horiz, float pxE, float dotMix, vec3 extra) {
  const float P = 1.0 / N;
  float r = HW * 0.8;
  vec3 o = vec3(0.0);
  float sg = max(r * 0.32, pxE * 0.6);
  float cg = r * 0.32 / sg;
  if (dotMix > 0.001) {
    float ledT = (floor(t * N) + 0.5) * P;
    float lt = t - ledT;
    vec3 L = sampleC(horiz ? vec2(ledT, k) : vec2(k, ledT)) + extra;
    float dc = length(vec2(max(abs(lt) - P * 0.26, 0.0), d)) - r;
    float cover = 1.0 - smoothstep(-pxE, pxE, dc);
    float rr = (lt * lt + d * d) / (r * r);
    float diff = cover * (0.35 + 0.65 * exp(-rr * 0.8));
    float core = exp(-(lt * lt + d * d) / (2.0 * sg * sg)) * cg * cg;
    o += (L * diff + vec3(lum(L)) * core * 1.8) * dotMix;
  }
  if (dotMix < 0.999) {
    vec3 L = sampleC(horiz ? vec2(t, k) : vec2(k, t)) + extra;
    float cover = 1.0 - smoothstep(-pxE, pxE, abs(d) - r);
    float diff = cover * (0.4 + 0.6 * exp(-d * d / (r * r) * 0.8));
    float core = exp(-d * d / (2.0 * sg * sg)) * cg;
    o += (L * diff * 0.7 + vec3(lum(L)) * core * 0.8) * (1.0 - dotMix);
  }
  return o;
}

void main() {
  vec2 sc = vec2((vUv.x * 2.0 - 1.0) * u.res.z, 1.0 - vUv.y * 2.0) * u.camP.w;
  vec3 rd = normalize(u.camF.xyz + sc.x * u.camR.xyz + sc.y * u.camU.xyz);
  vec2 C = u.lat.xy;
  vec3 col = vec3(0.0);

  // --- the back lattice: coarser, dim, out of focus, seen through the open cells
  vec3 back = vec3(0.0);
  if (u.allOn.w > 0.0 && rd.z < -1e-4) {
    float t2 = (-u.camF.w - u.camP.z) / rd.z;
    vec2 P2 = u.camP.xy + rd.xy * t2;
    vec2 g2 = P2 * 0.5 + 0.25;
    vec2 dd = abs(g2 - floor(g2 + 0.5));
    float bw = 0.018 + 0.03 + length(fwidth(g2)) * 0.5;
    vec2 pr = exp(-dd * dd / (2.0 * bw * bw));
    float lines = max(pr.x, pr.y);
    float inside = step(-1.0, P2.x) * step(P2.x, C.x + 1.0) * step(-1.0, P2.y) * step(P2.y, C.y + 1.0);
    vec3 L = textureLod(content, (P2 * N + 0.5) / u.lat.zw, 0.0).rgb;
    back = (vec3(0.006, 0.007, 0.011) + L * 0.1 + u.allOn.rgb * 0.5) * lines * inside * u.allOn.w;
  }

  // --- the front lattice
  float t = -u.camP.z / min(rd.z, -1e-4);
  vec2 g = u.camP.xy + rd.xy * t;
  vec2 fw = fwidth(g);
  float px = max(max(fw.x, fw.y), 1e-5); // cells per pixel
  float blur = u.camU.w * abs(t - u.camR.w) / u.camR.w;
  float pxE = px * 0.75 + blur;
  float inWall = step(-HW * 3.0, g.x) * step(g.x, C.x + HW * 3.0) * step(-HW * 3.0, g.y) * step(g.y, C.y + HW * 3.0);
  // below ~3 px between LEDs the dots merge into a continuous bar (no shimmer at small sizes)
  float dotMix = smoothstep(2.4, 4.0, (1.0 / N) / (px + blur * 1.5));

  float ky = floor(g.y + 0.5), kx = floor(g.x + 0.5);
  float dy = g.y - ky, dx = g.x - kx;
  vec3 extra = u.allOn.rgb;
  vec3 spill = textureLod(content, (g * N + 0.5) / u.lat.zw, 0.0).rgb;

  // bar housings and the node plates (they hide the back lattice)
  float hH = 1.0 - smoothstep(-pxE, pxE, abs(dy) - HW * 1.3);
  float hV = 1.0 - smoothstep(-pxE, pxE, abs(dx) - HW * 1.3);
  float plate = 1.0 - smoothstep(-pxE, pxE, max(abs(dx), abs(dy)) - HW * 2.1);
  float occ = max(max(hH, hV), plate) * inWall;
  vec3 housing = vec3(0.011, 0.013, 0.018) * (1.0 + 2.0 * plate) + spill * 0.06 + u.allOn.rgb * 0.25;

  // backlit panels in the cells (snares)
  ivec2 cell = ivec2(floor(g));
  vec4 pn = panelAt(cell);
  vec2 qc = fract(g) - 0.5;
  float inner = 0.5 - HW * 1.6;
  float dE = inner - max(abs(qc.x), abs(qc.y));
  float inside = smoothstep(-pxE, pxE, dE) * inWall;
  float I = pn.r * u.fin2.w;
  vec3 pc = pcol(pn);
  vec3 panelL = pc * I * inside * (0.14 + 0.5 * exp(-dot(qc, qc) * 7.0))
    + pc * I * inside * exp(-max(dE, 0.0) / (0.025 + pxE)) * 0.9
    + vec3(I * I * 0.25) * inside * exp(-dot(qc, qc) * 14.0);

  // the bars bordering a freshly lit panel flash
  vec3 exH = extra, exV = extra;
  if (abs(dy) < HW * 2.5) {
    vec4 a = panelAt(ivec2(cell.x, int(ky) - 1)), b = panelAt(ivec2(cell.x, int(ky)));
    exH += (pcol(a) * a.b + pcol(b) * b.b) * 2.2;
  }
  if (abs(dx) < HW * 2.5) {
    vec4 a = panelAt(ivec2(int(kx) - 1, cell.y)), b = panelAt(ivec2(int(kx), cell.y));
    exV += (pcol(a) * a.b + pcol(b) * b.b) * 2.2;
  }

  vec3 led = vec3(0.0);
  if (abs(dy) < HW * 3.0 + pxE * 2.0) led += bar(g.x, dy, ky, true, pxE, dotMix, exH);
  if (abs(dx) < HW * 3.0 + pxE * 2.0) led += bar(g.y, dx, kx, false, pxE, dotMix, exV);
  // where two bars cross, two fixtures overlap: the node flares
  vec3 nodeL = sampleC(vec2(kx, ky)) + extra;
  float nr = (dx * dx + dy * dy) / (HW * HW);
  vec3 node = nodeL * exp(-nr * 0.35) * 0.45 + vec3(lum(nodeL)) * exp(-nr * 0.9) * 0.5;

  col = mix(back * (1.0 - min(1.0, I * 1.5) * inside), housing, occ) + (led + node + panelL) * inWall;
  // haze in front of the wall, lit by what is on it
  col += spill * 0.035 * inWall;
  col *= u.colH.w;
  fragColor = vec4(col, 1.0);
}
`,se=s+`
uniform sampler2D src;
vec3 tap(vec2 uv) { return textureLod(src, uv, 0.0).rgb; }
`,ce=se+`
void main() {
  vec2 px = 0.5 / vec2(textureSize(src, 0));
  vec3 c = tap(vUv + vec2(-px.x, -px.y)) + tap(vUv + vec2(px.x, -px.y)) + tap(vUv + vec2(-px.x, px.y)) + tap(vUv + px);
  fragColor = vec4(min(c * 0.25, vec3(40.0)), 1.0);
}
`,v=se+`
uniform vec2 dir;
void main() {
  vec2 px = dir / vec2(textureSize(src, 0));
  vec3 c = tap(vUv) * 0.2270;
  c += (tap(vUv + px * 1.3846) + tap(vUv - px * 1.3846)) * 0.3162;
  c += (tap(vUv + px * 3.2308) + tap(vUv - px * 3.2308)) * 0.0703;
  fragColor = vec4(c, 1.0);
}
`,le=s+_+ie+`
uniform sampler2D wall;
uniform sampler2D bloomA;
uniform sampler2D bloomB;
vec3 aces(vec3 x) { return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
void main() {
  vec2 uv = vUv;
  vec2 cc = uv - 0.5;
  float r2 = dot(cc * vec2(u.res.z, 1.0), cc * vec2(u.res.z, 1.0));
  vec2 ca = cc * u.fin2.x * r2;
  vec3 col;
  col.r = textureLod(wall, uv - ca, 0.0).r;
  col.g = textureLod(wall, uv, 0.0).g;
  col.b = textureLod(wall, uv + ca, 0.0).b;
  vec3 bA = textureLod(bloomA, uv, 0.0).rgb;
  vec3 bB = textureLod(bloomB, uv, 0.0).rgb;
  col += bA * u.fin.y;
  // the wide level is light scattered in the haze: tinted towards the haze colour
  col += mix(bB, u.colH.rgb * lum(bB) * 3.0, 0.45) * u.fin.z;
  col *= u.fin.x;
  col += vec3(u.fin2.z);
  col = aces(col);
  col *= 1.0 - u.fin2.y * smoothstep(0.15, 0.9, r2);
  vec2 fp = vUv * u.res.xy;
  float n = hash21(fp + fract(u.res.w * 7.31) * 97.0) - 0.5;
  col += n * u.fin.w * (0.35 + col);
  col += (hash21(fp.yx + 13.7) - 0.5) / 255.0;
  fragColor = vec4(max(col, 0.0), 1.0);
}
`,y={cyber:{a:[0,.78,1],b:[1,.06,.17],haze:[.1,.14,.34],pilot:[.32,.4,.62]},ice:{a:[.72,.9,1],b:[.12,.3,1],haze:[.16,.22,.42],pilot:[.4,.45,.6]},toxic:{a:[.2,1,.32],b:[1,.12,.8],haze:[.16,.08,.22],pilot:[.35,.45,.4]}};function ue(e,t){if(!t)return e;let n=t*Math.PI/180,r=Math.cos(n),i=Math.sin(n),a=1/3,o=Math.sqrt(a),s=r+(1-r)*a,c=a*(1-r)-o*i,l=a*(1-r)+o*i;return[Math.max(0,e[0]*s+e[1]*c+e[2]*l),Math.max(0,e[0]*l+e[1]*s+e[2]*c),Math.max(0,e[0]*c+e[1]*l+e[2]*s)]}var b=(e,t=0,n=1)=>e<t?t:e>n?n:e,x=(e,t)=>1-Math.exp(-e/t),S=(e,t)=>e+Math.random()*(t-e),C=(e,t)=>Math.floor(S(e,t+1)),de=[`traffic`,`lockdown`,`eq`,`scope`],et=[`front`,`angle`,`close`],tt={traffic:{rings:1,packets:1,panels:1,sparks:1,bias:0,tau:.07,eq:0,scope:0,seam:1},lockdown:{rings:1.3,packets:.75,panels:1.6,sparks:1.2,bias:.45,tau:.06,eq:0,scope:0,seam:1.4},eq:{rings:.55,packets:.25,panels:.4,sparks:.7,bias:-.05,tau:.06,eq:1,scope:0,seam:.5},scope:{rings:.4,packets:.3,panels:0,sparks:.6,bias:-.25,tau:.05,eq:0,scope:1,seam:.6}},nt=async({container:s})=>{let c=await r(s,`cybergridcanvas`,{content:{fs:ae,textures:[`prev`]},wall:{fs:oe,textures:[`content`,`panel`]},down:{fs:ce,textures:[`src`]},blur:{fs:v,textures:[`src`]},final:{fs:le,screen:!0,textures:[`wall`,`bloomA`,`bloomB`]}},h);if(!c.ok)return c.notice;let{gl:l,canvas:_,prog:ie,ubo:se,passes:nt}=c,w=se.data,rt=ie.blur.loc(`dir`),T=new URLSearchParams(window.location.search),it=T.get(`look`),at=y[T.get(`palette`)??``]??y.cyber,ot=T.get(`hold`)===`1`,st=T.get(`back`)!==`0`,ct=it&&de.includes(it)?it:null,lt=e(et,T.get(`shot`),()=>B,(e,t)=>{t&&(B=t)}),E=2,D=2,ut=16/9,dt=[],en,tn,O,nn,rn,an,on,k=2,A=2,j=28,M=16,N=``,P=[],sn=0,F=null,I=new Float32Array(4),cn=new Float32Array(4),ln=new Float32Array(4),L=new Uint8Array(16);function un(e){j=b(28*Math.sqrt(ut/(16/9))/e,6,64),M=j/ut;let t=`${Math.round(j*4)}:${ut.toFixed(3)}`;if(t!==N){N=t,k=Math.ceil(j*1.6)+2,A=Math.ceil(M*1.6)+2;for(let e of P)o(l,e);P=[0,1].map(()=>a(l,k*re+1,A*re+1,`rgba16f`)),l.deleteTexture(F),F=l.createTexture(),l.bindTexture(l.TEXTURE_2D,F),l.texStorage2D(l.TEXTURE_2D,1,l.RGBA8,k,A),i(l,`nearest`),I=new Float32Array(k*A),cn=new Float32Array(k*A),ln=new Float32Array(k*A),L=new Uint8Array(k*A*4),ir=0,ei=0;for(let e of ur)e.s=0;G=null}}let R={p:[0,0,1],f:[0,0,-1],r:[1,0,0],u:[0,-1,0],tanH:.36,focus:1,dof:0},z={x0:0,y0:0,x1:1,y1:1};function dn(e,t,n,r,i,a){let o=r-e,s=i-t,c=a-n,l=Math.hypot(o,s,c)||1;o/=l,s/=l,c/=l;let u=-c,d=0,f=o,p=Math.hypot(u,d,f)||1;u/=p,d/=p,f/=p;let m=s*f-c*d,ee=c*u-o*f,te=o*d-s*u;R.p=[e,t,n],R.f=[o,s,c],R.r=[u,d,f],R.u=[m,ee,te],R.focus=l}function er(){let e=1/0,t=1/0,n=-1/0,r=-1/0;for(let[i,a]of[[-1,-1],[1,-1],[-1,1],[1,1]]){let o=i*ut*R.tanH,s=a*R.tanH,c=R.f[0]+o*R.r[0]+s*R.u[0],l=R.f[1]+o*R.r[1]+s*R.u[1],u=Math.min(-.05,R.f[2]+o*R.r[2]+s*R.u[2]),d=-R.p[2]/u,f=R.p[0]+c*d,p=R.p[1]+l*d;e=Math.min(e,f),n=Math.max(n,f),t=Math.min(t,p),r=Math.max(r,p)}z.x0=b(e,0,k),z.x1=b(n,0,k),z.y0=b(t,0,A),z.y1=b(r,0,A),z.x1-z.x0<2&&(z.x0=Math.max(0,z.x0-1),z.x1=Math.min(k,z.x1+1)),z.y1-z.y0<2&&(z.y0=Math.max(0,z.y0-1),z.y1=Math.min(A,z.y1+1))}let B=lt.held??`front`,tr=1,V=Math.random()*100;function nr(e){let t=k/2,n=A/2,r=M/2/R.tanH,i=1-.012*e;if(B===`front`){let e=Math.sin(V*.021)*.03,a=r*(1+.035*Math.sin(V*.05))*i,o=t+Math.sin(V*.031)*.6,s=n+Math.sin(V*.023)*.4;dn(o+Math.sin(e)*a,s,Math.cos(e)*a,o,s,0),R.dof=0}else if(B===`angle`){let e=tr*(.44+.05*Math.sin(V*.03)),a=r*.86*i,o=t+tr*j*.08+Math.sin(V*.027)*.8,s=n;dn(o+Math.sin(e)*a,s+a*.07,Math.cos(e)*a,o,s,0),R.dof=.05}else{let e=r*.34*i,a=t+Math.sin(V*.045)*j*.3,o=n+Math.sin(V*.033)*M*.25,s=Math.sin(V*.04)*.12;dn(a+Math.sin(s)*e,o-e*.05,Math.cos(s)*e,a,o,0),R.dof=.012}er()}let H={mx:0,my:0,invL:1,bias:0,nx:.78,ny:.62,ph:0},rr=(e,t)=>((e-H.mx)*H.nx+(t-H.my)*H.ny)*H.invL+.16*Math.sin(e*.31+H.ph)*Math.sin(t*.37-H.ph*.8)+.08*Math.sin((e-t)*.9+H.ph*1.7)+H.bias,U={x:new Float32Array(u),y:new Float32Array(u),px:new Float32Array(u),py:new Float32Array(u),dir:new Uint8Array(u),v:new Float32Array(u),life:new Float32Array(u),s:new Float32Array(u)},ir=0,ar=[1,0,-1,0],or=[0,1,0,-1];function sr(e,t,n,r,i,a){if(ir>=u)return;let o=ir++;U.x[o]=U.px[o]=e,U.y[o]=U.py[o]=t,U.dir[o]=n,U.v[o]=r,U.life[o]=i,U.s[o]=a}function W(e){let t=--ir;U.x[e]=U.x[t],U.y[e]=U.y[t],U.px[e]=U.px[t],U.py[e]=U.py[t],U.dir[e]=U.dir[t],U.v[e]=U.v[t],U.life[e]=U.life[t],U.s[e]=U.s[t]}function cr(e){for(let t=ir-1;t>=0;t--){U.life[t]-=e;let n=U.x[t],r=U.y[t];U.px[t]=n,U.py[t]=r;let i=U.dir[t],a=ar[i],o=or[i],s=a===0?r:n,c=a+o>0?Math.floor(s+1e-4)+1:Math.ceil(s-1e-4)-1,l=Math.abs(c-s),u=U.v[t]*e;if(u>=l){a===0?U.y[t]=c:U.x[t]=c;let e=Math.random();e<.32&&(U.dir[t]=i+(e<.16?1:3)&3)}else a===0?U.y[t]=r+o*u:U.x[t]=n+a*u;let d=U.x[t],f=U.y[t];(U.life[t]<=0||d<z.x0-2||d>z.x1+2||f<z.y0-2||f>z.y1+2)&&W(t)}}let lr=e=>[C(Math.ceil(z.x0),Math.floor(z.x1)),e===void 0?C(Math.ceil(z.y0),Math.floor(z.y1)):b(Math.round(e+S(-2,2)),Math.ceil(z.y0),Math.floor(z.y1))],ur=Array.from({length:f},()=>({x:0,y:0,r:0,s:0,s0:0,age:0})),G=null;function dr(e,t=0){let n=null;for(let e=0;e<12;e++){let[t,r]=G&&e<8?[b(G[0]+C(-3,3),Math.ceil(z.x0),Math.floor(z.x1)),b(G[1]+C(-2,2),Math.ceil(z.y0),Math.floor(z.y1))]:lr();if(rr(t,r)>.05){n=[t,r];break}n||=[t,r]}G=n;let r=ur[0];for(let e of ur)if((e.s<=0||e.age>r.age)&&(r=e,e.s<=0))break;Object.assign(r,{x:G[0],y:G[1],r:-t,s:e,s0:e,age:0})}let K={x:new Float32Array(d),y:new Float32Array(d),s:new Float32Array(d)},ei=0,ti=0;function ni(e){let t=ei<d?ei++:0;if(ei>=d){let e=9;for(let n=0;n<d;n++)K.s[n]<e&&(e=K.s[n],t=n)}let[n,r]=lr(),i=Math.random()<.5,a=(C(0,7)+.5)/re;K.x[t]=i?n+a:n,K.y[t]=i?r:r+a,K.s[t]=e}function ri(e){let t=C(2,4),n=C(1,3),r=C(Math.ceil(z.x0),Math.max(Math.ceil(z.x0),Math.floor(z.x1)-t)),i=C(Math.ceil(z.y0),Math.max(Math.ceil(z.y0),Math.floor(z.y1)-n)),a=+(rr(r+t/2,i+n/2)>0);for(let o=i;o<Math.min(A,i+n);o++)for(let n=r;n<Math.min(k,r+t);n++){let t=o*k+n;I[t]=Math.max(I[t],e),ln[t]=1,cn[t]=a}}let ii=0,q=0,J=0,ai=.5,oi=0,si=0,ci=0,li=.5,ui=0,di=9,ea=0,ta=-1,na=0,ra=0,ia=0,aa=!0,oa=99,Y=0,X=0,sa=0,ca=-9,la=0,ua=0,da=0,Z=ct??`traffic`,eo=0,to=0,no=0,ro=0,io=.13,ao=new Float32Array(p),oo=new Float32Array(p),so=new Float32Array(m);function co(e,t,n){let r=e.spectrum({fftSize:2048,smoothing:.6}),i=(e.sampleRate||48e3)/2,a=r.length,o=0,s=0;for(let e=0;e<p;e++){let c=40*350**(e/p),l=40*350**((e+1)/p),u=Math.max(1,Math.floor(c/i*a)),d=Math.max(u+1,Math.ceil(l/i*a)),f=0;for(let e=u;e<d&&e<a;e++)f+=r[e];let m=b(b((f/(d-u)/255-.5)/.48)**1.4*t*.85);ao[e]+=(m-ao[e])*x(n,m>ao[e]?.02:.09),oo[e]=Math.max(oo[e]-n*.45,ao[e]),o+=m*e,s+=m}let c=s>.05?o/s/31:.5;li+=(c-li)*x(n,.25)}let Q=new Float32Array(2048);function lo(e,t){let n=e.waveformFloat({fftSize:2048}),r=1-Math.exp(-2*Math.PI*300/(e.sampleRate||48e3)),i=n[0],a=n[0];for(let e=0;e<n.length;e++)i+=r*(n[e]-i),a+=r*(i-a),Q[e]=a;let o=64;for(let e=65;e<1024;e++)if(Q[e-1]<0&&Q[e]>=0){o=e;break}let s=1024/m;for(let e=0;e<m;e++){let r=Math.tanh(Q[Math.min(n.length-1,o+Math.floor(e*s))]*t*1.3);so[e]+=(r-so[e])*.45}}function uo(e){let t=J>si*1.1,n;n=e?[`scope`,`eq`]:q>.45&&t?[`lockdown`,`traffic`,`traffic`,`eq`]:t?[`traffic`,`lockdown`,`eq`]:[`eq`,`scope`,`traffic`],(n=n.filter(e=>e!==Z)).length||(n=de.filter(e=>e!==Z)),Z=n[Math.floor(Math.random()*n.length)]}function es(e){if(ct||uo(e),to=0,eo=0,!lt.held&&Math.random()<.7){let e=(Z===`scope`||Z===`eq`?[`front`,`front`,`angle`,`close`]:[`front`,`angle`,`angle`,`close`]).filter(e=>e!==B);B=e[Math.floor(Math.random()*e.length)],tr=Math.random()<.5?-1:1}}let $=(e,t,n,r,i)=>{let a=e*4;w[a]=t,w[a+1]=n,w[a+2]=r,w[a+3]=i};return c.instance({camera:lt,resize:function(e,t,n){let r=Math.max(1,e),i=Math.max(1,t),s=n;r*i*s*s>g&&(s=Math.sqrt(g/(r*i))),E=Math.max(2,Math.round(r*s)),D=Math.max(2,Math.round(i*s)),ut=E/D,_.width=E,_.height=D;for(let e of dt)o(l,e);let c=(e,t)=>a(l,Math.max(1,Math.ceil(e)),Math.max(1,Math.ceil(t)),`rgba16f`);en=c(E,D),tn=c(E/2,D/2),O=c(E/4,D/4),nn=c(E/4,D/4),rn=c(E/8,D/8),an=c(E/16,D/16),on=c(E/16,D/16),dt=[en,tn,O,nn,rn,an,on],N=``},frame({audio:e,settings:r,dt:i,time:a}){let o=r.sensitivity,s=r.speed;un(r.scale);let c=tt[Z],p=e.silent,m=e.bands,h=p?0:e.level.rms;q+=(Math.min(1,h*o*2.2)-q)*x(i,.5),ii+=(Math.min(1,h*o*2.2)-ii)*x(i,.07),J+=(b(m.bass*o*1.2)-J)*x(i,.18),ai+=(J-ai)*x(i,4),oi+=(b(m.sub*o*1.2)-oi)*x(i,.25),si+=(b((m.lowMid*.3+m.mid*.5+m.highMid*.2)*o*1.6)-si)*x(i,.2),ci+=(b(m.treble*o*2.2)-ci)*x(i,.1),co(e,o,i),lo(e,o);let g=p||e.beat.confidence<.3&&q<.22,_=p||q<.02;no=g?no+i:0,ta<0?h>0&&(ta=na=h):(ta+=(h-ta)*x(i,.3),na+=(h-na)*x(i,6),ra+=i);let ae=na>.01?b((ta/na-1.1)*3)*b((ra-3)/3):0;ia+=(ae-ia)*x(i,ae>ia?.15:.8),oa+=i,ia>.6&&aa&&!g&&q>.25&&oa>10&&Y===0&&(aa=!1,Y=1,X=0),ia<.25&&(aa=!0);let oe=n(e),ce=oe?t(e):0,v=oe&&ce>=.5,le=0;if(oe?le=ce:e.onsets.kick.hit&&e.beat.confidence<.3&&di>.25&&(le=.35*b(e.onsets.kick.strength/1.5)),di+=i,le>0&&di>.2){let e=b(le*o);di=0,ui=Math.max(ui,e),Y!==2&&(dr(e*c.rings),Z===`lockdown`&&dr(e*.8,.9))}if(ui*=Math.exp(-i/.16),Y===1)X+=i,v?(Y=2,X=0):X>2&&(Y=0);else if(Y===2){X+=i;let t=e.beat.period>.2?e.beat.period:.45;if(v&&X>t*.6||X>1.2){Y=0,oa=0,ea=1,ct||(Z=`lockdown`,to=0,eo=0),lt.held||(B=`front`);for(let e=0;e<40;e++){let[e,t]=lr();sr(e,t,C(0,3),S(12,22)*s,S(1.5,3),1.2)}dr(1.3),dr(1.1,1.2)}}if(sa+=(+(Y===2)-sa)*x(i,Y===2?.03:.12),ea*=Math.exp(-i/.09),v&&eo++,to+=i,!ot&&Y===0){let t=!e.beat.barKnown||e.beat.barBeat===0;(v&&t&&eo>=32||v&&to>50||no>6&&Z!==`scope`&&Z!==`eq`&&to>8||!g&&to>70)&&es(g)}let y=tt[Z],de=e.onsets.snare;if(de.hit&&y.panels>0&&Y!==2){let e=b((.45+.25*Math.min(2,de.strength))*o)*(g?.5:1);ri(e),Z===`lockdown`&&Math.random()<.6&&ri(e*.8)}let et=Math.exp(-i/.42),T=Math.exp(-i/.1);for(let e=0;e<I.length;e++)I[e]*=et,ln[e]*=T;if(e.onsets.hat.hit)for(let e=0,t=1+Math.round(ci*4);e<t;e++)ni(S(.6,1)*y.sparks);for(ti+=i*ci*ci*40*y.sparks*(g?.4:1);ti>1;)--ti,ni(S(.3,.8));let it=Math.exp(-i/.06);for(let e=0;e<ei;e++)K.s[e]*=it;let dt=_?0:(.4+si*7)*y.packets*(g?.5:1);if(Math.random()<dt*i){let[e,t]=lr(z.y1-li*(z.y1-z.y0)*1.2);sr(e,t,C(0,3),(6+si*12)*s*S(.8,1.25),S(1.2,2.8),S(.8,1.1))}cr(Math.min(i,.05)),oe&&e.beat.barBeat===0&&!g&&ce>.3&&(ca=z.y0-1,la=(z.y1-z.y0+2)/Math.max(.3,(e.beat.period||.45)*.9),ua=.9),da+=i,_&&da>4&&(da=0,ca=z.y0-1,la=(z.y1-z.y0+2)/2.2,ua=.35),(ca+=la*i)>z.y1+1&&(ua=0);for(let e of ur)e.s<=0||(e.age+=i,e.r+=i*15*(.75+.25*s),e.s=e.s0*Math.exp(-e.age/.55),e.s<.02&&(e.s=0));ro+=i*s*(.12+.3*q),V+=i*s*(.6+q);let j=(J-ai)*1.4+(J-.65)*.2+y.bias+(g?-.1:0);H.bias+=(j-H.bias)*x(i,.35),H.ph=ro,io+=(y.tau*(.6+si*.8)-io)*x(i,.3),nr(ui),H.mx=(z.x0+z.x1)/2,H.my=(z.y0+z.y1)/2,H.invL=1/Math.max(1,Math.hypot(z.x1-z.x0,z.y1-z.y0)*.5);let M=Math.hypot(1,.8);H.nx=1/M,H.ny=.8/M;let N=r.hueShift,dn=ue(at.a,N),er=ue(at.b,N),tr=ue(at.haze,N),rr=ue(at.pilot,N),ar=_?.05:.006,or=ea*3.5;$(0,E,D,ut,a),$(1,k,A,k*re+1,A*re+1),$(2,R.p[0],R.p[1],R.p[2],R.tanH),$(3,R.f[0],R.f[1],R.f[2],3),$(4,R.r[0],R.r[1],R.r[2],R.focus),$(5,R.u[0],R.u[1],R.u[2],R.dof),$(6,dn[0],dn[1],dn[2],_?0:.003),$(7,er[0],er[1],er[2],_?0:(.03+.22*J)*(g?.5:1)),$(8,tr[0],tr[1],tr[2],1-.94*sa),$(9,rr[0]*ar+or,rr[1]*ar+or,rr[2]*ar+or,st?.6+.8*oi:0),$(10,H.mx,H.my,H.invL,H.bias),$(11,H.nx,H.ny,H.ph,_?.05:.45*y.seam*(.5+q)),$(12,Math.exp(-i/io),i*1.6,ca,ua),$(13,y.eq,y.scope,Z===`scope`?1:.8,ui*(g?.5:1)),$(14,z.x0,z.y0,z.x1,z.y1),$(15,1.05*(.7+.42*ii)*(1+.18*ui),.55,.5+.4*q,.035),$(16,.006,.42,0,1);for(let e=0;e<f;e++){let t=ur[e];$(ee+e,t.x,t.y,t.r,t.s)}for(let e=0;e<u;e++)if(e<ir){$(te+e,U.px[e],U.py[e],U.x[e],U.y[e]);let t=b(U.life[e]/.5);w[276+e]=U.s[e]*t}else w[276+e]=0;for(let e=0;e<d;e++)$(ne+e,K.x[e],K.y[e],e<ei?K.s[e]:0,0);w.set(ao,420),w.set(oo,452),w.set(so,484),se.upload();for(let e=0;e<I.length;e++){let t=e*4;L[t]=Math.min(255,I[e]*255),L[t+1]=cn[e]*255,L[t+2]=Math.min(255,ln[e]*I[e]*255),L[t+3]=255}l.bindTexture(l.TEXTURE_2D,F),l.texSubImage2D(l.TEXTURE_2D,0,0,0,k,A,l.RGBA,l.UNSIGNED_BYTE,L);let W=nt,G=ie,Q=1-sn;W.draw(P[Q],G.content,[P[sn].tex]),sn=Q,W.draw(en,G.wall,[P[sn].tex,F]),W.draw(tn,G.down,[en.tex]),W.draw(O,G.down,[tn.tex]),W.use(G.blur),l.uniform2f(rt,1,0),W.draw(nn,G.blur,[O.tex]),l.uniform2f(rt,0,1),W.draw(O,G.blur,[nn.tex]),W.draw(rn,G.down,[O.tex]),W.draw(an,G.down,[rn.tex]),W.use(G.blur),l.uniform2f(rt,1.6,0),W.draw(on,G.blur,[an.tex]),l.uniform2f(rt,0,1.6),W.draw(an,G.blur,[on.tex]),W.draw(null,G.final,[en.tex,O.tex,an.tex])},dispose(){for(let e of dt)o(l,e);for(let e of P)o(l,e);l.deleteTexture(F)}})};l(`look`,`Look`,[[`traffic`,`Traffic`],[`lockdown`,`Lockdown`],[`eq`,`Equalizer`],[`scope`,`Scope`]]),l(`palette`,`Colors`,Object.keys(y),{standard:`cyber`}),c(`back`,`Second grid`,{value:`0`,standard:!0,help:`A second grid of lights behind the first one.`}),c(`hold`,`Hold still`,{help:`Keep the first look and camera instead of changing with the music.`});export{nt as default};