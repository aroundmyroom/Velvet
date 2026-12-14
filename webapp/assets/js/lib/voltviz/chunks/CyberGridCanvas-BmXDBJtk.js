import{i as e,r as t}from"./audio-CgCPTcQb.js";import{a as n,i as r,n as i,r as a,t as o}from"./webgl2-Ddm7xMPO.js";var s=48,c=24,l=4,u=32,d=64,f=17,p=21,ee=81,te=548,m=8,h=3686400,g=`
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
  vec4 ring[${l}];   // x, y, radius, strength
  vec4 pkt[${s}];    // previous xy, current xy
  vec4 pktS[${s/4}];   // strengths
  vec4 spark[${c}]; // x, y, strength, -
  vec4 eq[${u/4}];
  vec4 peak[${u/4}];
  vec4 wave[${d/4}];
} u;
`,_=`
const float N = ${m}.0;
float hash21(vec2 p) { p = fract(p * vec2(234.34, 435.345)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
float lum(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
// the frontier between the two factions: > 0 is intrusion (red) territory
float frontier(vec2 p) {
  float ph = u.fr2.z;
  return dot(p - u.fr1.xy, u.fr2.xy) * u.fr1.z
    + 0.16 * sin(p.x * 0.31 + ph) * sin(p.y * 0.37 - ph * 0.8)
    + 0.08 * sin((p.x - p.y) * 0.9 + ph * 1.7) + u.fr1.w;
}
`,v=o+g+_+`
uniform sampler2D prev;
float sdSeg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h);
}
float arr(vec4 a[${u/4}], int i) { return a[i >> 2][i & 3]; }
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
  for (int i = 0; i < ${l}; i++) {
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
  for (int i = 0; i < ${s}; i++) {
    float s = u.pktS[i >> 2][i & 3];
    if (s <= 0.0) continue;
    vec4 g = u.pkt[i];
    float d = sdSeg(p, g.xy, g.zw);
    float a = s * (1.0 - smoothstep(th * 0.5, th * 1.4, d));
    add += (fac * 2.4 + W * 0.9) * a;
  }
  // hat sparks: single white LEDs
  for (int i = 0; i < ${c}; i++) {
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
    int band = int(clamp((cx - floor(x0)) / max(1.0, floor(x1) - floor(x0)) * ${u}.0, 0.0, 31.0));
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
    float yA = mid + floor(waveAt(int((cx - x0) / span * ${d}.0)) * amp + 0.5);
    float yB = mid + floor(waveAt(int((cx - 1.0 - x0) / span * ${d}.0)) * amp + 0.5);
    float L = 0.0;
    if (abs(p.y - yA) < th) L = 1.0;
    if (abs(p.x - cx) < th && p.y > min(yA, yB) - th && p.y < max(yA, yB) + th) L = 1.0;
    // the same trace again below, in the other colour, from the second half of the window
    float yC = mid + floor(waveAt(int((cx - x0) / span * ${d}.0 + 1.0)) * amp * 0.6 + 0.5);
    add += mix(u.colA.rgb, W, 0.25) * L * u.lk.y * 2.2;
    if (abs(p.y - yC - 2.0) < th) add += u.colB.rgb * u.lk.y * 0.8;
  }
  fragColor = vec4(max(old, add), 1.0);
}
`,y=o+g+_+`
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
`,ne=o+`
uniform sampler2D src;
vec3 tap(vec2 uv) { return textureLod(src, uv, 0.0).rgb; }
`,re=ne+`
void main() {
  vec2 px = 0.5 / vec2(textureSize(src, 0));
  vec3 c = tap(vUv + vec2(-px.x, -px.y)) + tap(vUv + vec2(px.x, -px.y)) + tap(vUv + vec2(-px.x, px.y)) + tap(vUv + px);
  fragColor = vec4(min(c * 0.25, vec3(40.0)), 1.0);
}
`,ie=ne+`
uniform vec2 dir;
void main() {
  vec2 px = dir / vec2(textureSize(src, 0));
  vec3 c = tap(vUv) * 0.2270;
  c += (tap(vUv + px * 1.3846) + tap(vUv - px * 1.3846)) * 0.3162;
  c += (tap(vUv + px * 3.2308) + tap(vUv - px * 3.2308)) * 0.0703;
  fragColor = vec4(c, 1.0);
}
`,ae=o+g+_+`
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
`,oe={cyber:{a:[0,.78,1],b:[1,.06,.17],haze:[.1,.14,.34],pilot:[.32,.4,.62]},ice:{a:[.72,.9,1],b:[.12,.3,1],haze:[.16,.22,.42],pilot:[.4,.45,.6]},toxic:{a:[.2,1,.32],b:[1,.12,.8],haze:[.16,.08,.22],pilot:[.35,.45,.4]}};function se(e,t){if(!t)return e;let n=t*Math.PI/180,r=Math.cos(n),i=Math.sin(n),a=1/3,o=Math.sqrt(a),s=r+(1-r)*a,c=a*(1-r)-o*i,l=a*(1-r)+o*i;return[Math.max(0,e[0]*s+e[1]*c+e[2]*l),Math.max(0,e[0]*l+e[1]*s+e[2]*c),Math.max(0,e[0]*c+e[1]*l+e[2]*s)]}var b=(e,t=0,n=1)=>e<t?t:e>n?n:e,x=(e,t)=>1-Math.exp(-e/t),S=(e,t)=>e+Math.random()*(t-e),C=(e,t)=>Math.floor(S(e,t+1)),w=[`traffic`,`lockdown`,`eq`,`scope`],ce=[`front`,`angle`,`close`],le={traffic:{rings:1,packets:1,panels:1,sparks:1,bias:0,tau:.07,eq:0,scope:0,seam:1},lockdown:{rings:1.3,packets:.75,panels:1.6,sparks:1.2,bias:.45,tau:.06,eq:0,scope:0,seam:1.4},eq:{rings:.55,packets:.25,panels:.4,sparks:.7,bias:-.05,tau:.06,eq:1,scope:0,seam:.5},scope:{rings:.4,packets:.3,panels:0,sparks:.6,bias:-.25,tau:.05,eq:0,scope:1,seam:.6}},ue=async({container:o})=>{let g=await n(o,`cybergridcanvas`,{content:{fs:v,textures:[`prev`]},wall:{fs:y,textures:[`content`,`panel`]},down:{fs:re,textures:[`src`]},blur:{fs:ie,textures:[`src`]},final:{fs:ae,screen:!0,textures:[`wall`,`bloomA`,`bloomB`]}},te);if(!g.ok)return g.notice;let{gl:_,canvas:ne,prog:ue,ubo:de,passes:fe}=g,T=de.data,pe=ue.blur.loc(`dir`),me=new URLSearchParams(window.location.search),he=me.get(`look`),ge=me.get(`shot`),_e=oe[me.get(`palette`)??``]??oe.cyber,ve=me.get(`hold`)===`1`,ye=me.get(`back`)!==`0`,be=he&&w.includes(he)?he:null,xe=ge&&ce.includes(ge)?ge:null,E=2,D=2,O=16/9,Se=[],Ce,we,k,Te,Ee,A,De;function Oe(e,t,n){let r=Math.max(1,e),o=Math.max(1,t),s=n;r*o*s*s>h&&(s=Math.sqrt(h/(r*o))),E=Math.max(2,Math.round(r*s)),D=Math.max(2,Math.round(o*s)),O=E/D,ne.width=E,ne.height=D;for(let e of Se)a(_,e);let c=(e,t)=>i(_,Math.max(1,Math.ceil(e)),Math.max(1,Math.ceil(t)),`rgba16f`);Ce=c(E,D),we=c(E/2,D/2),k=c(E/4,D/4),Te=c(E/4,D/4),Ee=c(E/8,D/8),A=c(E/16,D/16),De=c(E/16,D/16),Se=[Ce,we,k,Te,Ee,A,De],ke=``}let j=2,M=2,N=28,P=16,ke=``,Ae=[],je=0,Me=null,F=new Float32Array(4),Ne=new Float32Array(4),Pe=new Float32Array(4),Fe=new Uint8Array(16);function Ie(e){N=b(28*Math.sqrt(O/(16/9))/e,6,64),P=N/O;let t=`${Math.round(N*4)}:${O.toFixed(3)}`;if(t!==ke){ke=t,j=Math.ceil(N*1.6)+2,M=Math.ceil(P*1.6)+2;for(let e of Ae)a(_,e);Ae=[0,1].map(()=>i(_,j*m+1,M*m+1,`rgba16f`)),_.deleteTexture(Me),Me=_.createTexture(),_.bindTexture(_.TEXTURE_2D,Me),_.texStorage2D(_.TEXTURE_2D,1,_.RGBA8,j,M),r(_,`nearest`),F=new Float32Array(j*M),Ne=new Float32Array(j*M),Pe=new Float32Array(j*M),Fe=new Uint8Array(j*M*4),U=0,qe=0;for(let e of Ge)e.s=0;K=null}}let I={p:[0,0,1],f:[0,0,-1],r:[1,0,0],u:[0,-1,0],tanH:.36,focus:1,dof:0},L={x0:0,y0:0,x1:1,y1:1};function R(e,t,n,r,i,a){let o=r-e,s=i-t,c=a-n,l=Math.hypot(o,s,c)||1;o/=l,s/=l,c/=l;let u=-c,d=0,f=o,p=Math.hypot(u,d,f)||1;u/=p,d/=p,f/=p;let ee=s*f-c*d,te=c*u-o*f,m=o*d-s*u;I.p=[e,t,n],I.f=[o,s,c],I.r=[u,d,f],I.u=[ee,te,m],I.focus=l}function Le(){let e=1/0,t=1/0,n=-1/0,r=-1/0;for(let[i,a]of[[-1,-1],[1,-1],[-1,1],[1,1]]){let o=i*O*I.tanH,s=a*I.tanH,c=I.f[0]+o*I.r[0]+s*I.u[0],l=I.f[1]+o*I.r[1]+s*I.u[1],u=Math.min(-.05,I.f[2]+o*I.r[2]+s*I.u[2]),d=-I.p[2]/u,f=I.p[0]+c*d,p=I.p[1]+l*d;e=Math.min(e,f),n=Math.max(n,f),t=Math.min(t,p),r=Math.max(r,p)}L.x0=b(e,0,j),L.x1=b(n,0,j),L.y0=b(t,0,M),L.y1=b(r,0,M),L.x1-L.x0<2&&(L.x0=Math.max(0,L.x0-1),L.x1=Math.min(j,L.x1+1)),L.y1-L.y0<2&&(L.y0=Math.max(0,L.y0-1),L.y1=Math.min(M,L.y1+1))}let Re=xe??`front`,z=1,B=Math.random()*100;function ze(e){let t=j/2,n=M/2,r=P/2/I.tanH,i=1-.012*e;if(Re===`front`){let e=Math.sin(B*.021)*.03,a=r*(1+.035*Math.sin(B*.05))*i,o=t+Math.sin(B*.031)*.6,s=n+Math.sin(B*.023)*.4;R(o+Math.sin(e)*a,s,Math.cos(e)*a,o,s,0),I.dof=0}else if(Re===`angle`){let e=z*(.44+.05*Math.sin(B*.03)),a=r*.86*i,o=t+z*N*.08+Math.sin(B*.027)*.8,s=n;R(o+Math.sin(e)*a,s+a*.07,Math.cos(e)*a,o,s,0),I.dof=.05}else{let e=r*.34*i,a=t+Math.sin(B*.045)*N*.3,o=n+Math.sin(B*.033)*P*.25,s=Math.sin(B*.04)*.12;R(a+Math.sin(s)*e,o-e*.05,Math.cos(s)*e,a,o,0),I.dof=.012}Le()}let V={mx:0,my:0,invL:1,bias:0,nx:.78,ny:.62,ph:0},Be=(e,t)=>((e-V.mx)*V.nx+(t-V.my)*V.ny)*V.invL+.16*Math.sin(e*.31+V.ph)*Math.sin(t*.37-V.ph*.8)+.08*Math.sin((e-t)*.9+V.ph*1.7)+V.bias,H={x:new Float32Array(s),y:new Float32Array(s),px:new Float32Array(s),py:new Float32Array(s),dir:new Uint8Array(s),v:new Float32Array(s),life:new Float32Array(s),s:new Float32Array(s)},U=0,Ve=[1,0,-1,0],W=[0,1,0,-1];function He(e,t,n,r,i,a){if(U>=s)return;let o=U++;H.x[o]=H.px[o]=e,H.y[o]=H.py[o]=t,H.dir[o]=n,H.v[o]=r,H.life[o]=i,H.s[o]=a}function G(e){let t=--U;H.x[e]=H.x[t],H.y[e]=H.y[t],H.px[e]=H.px[t],H.py[e]=H.py[t],H.dir[e]=H.dir[t],H.v[e]=H.v[t],H.life[e]=H.life[t],H.s[e]=H.s[t]}function Ue(e){for(let t=U-1;t>=0;t--){H.life[t]-=e;let n=H.x[t],r=H.y[t];H.px[t]=n,H.py[t]=r;let i=H.dir[t],a=Ve[i],o=W[i],s=a===0?r:n,c=a+o>0?Math.floor(s+1e-4)+1:Math.ceil(s-1e-4)-1,l=Math.abs(c-s),u=H.v[t]*e;if(u>=l){a===0?H.y[t]=c:H.x[t]=c;let e=Math.random();e<.32&&(H.dir[t]=i+(e<.16?1:3)&3)}else a===0?H.y[t]=r+o*u:H.x[t]=n+a*u;let d=H.x[t],f=H.y[t];(H.life[t]<=0||d<L.x0-2||d>L.x1+2||f<L.y0-2||f>L.y1+2)&&G(t)}}let We=e=>[C(Math.ceil(L.x0),Math.floor(L.x1)),e===void 0?C(Math.ceil(L.y0),Math.floor(L.y1)):b(Math.round(e+S(-2,2)),Math.ceil(L.y0),Math.floor(L.y1))],Ge=Array.from({length:l},()=>({x:0,y:0,r:0,s:0,s0:0,age:0})),K=null;function Ke(e,t=0){let n=null;for(let e=0;e<12;e++){let[t,r]=K&&e<8?[b(K[0]+C(-3,3),Math.ceil(L.x0),Math.floor(L.x1)),b(K[1]+C(-2,2),Math.ceil(L.y0),Math.floor(L.y1))]:We();if(Be(t,r)>.05){n=[t,r];break}n||=[t,r]}K=n;let r=Ge[0];for(let e of Ge)if((e.s<=0||e.age>r.age)&&(r=e,e.s<=0))break;Object.assign(r,{x:K[0],y:K[1],r:-t,s:e,s0:e,age:0})}let q={x:new Float32Array(c),y:new Float32Array(c),s:new Float32Array(c)},qe=0,Je=0;function Ye(e){let t=qe<c?qe++:0;if(qe>=c){let e=9;for(let n=0;n<c;n++)q.s[n]<e&&(e=q.s[n],t=n)}let[n,r]=We(),i=Math.random()<.5,a=(C(0,7)+.5)/m;q.x[t]=i?n+a:n,q.y[t]=i?r:r+a,q.s[t]=e}function Xe(e){let t=C(2,4),n=C(1,3),r=C(Math.ceil(L.x0),Math.max(Math.ceil(L.x0),Math.floor(L.x1)-t)),i=C(Math.ceil(L.y0),Math.max(Math.ceil(L.y0),Math.floor(L.y1)-n)),a=+(Be(r+t/2,i+n/2)>0);for(let o=i;o<Math.min(M,i+n);o++)for(let n=r;n<Math.min(j,r+t);n++){let t=o*j+n;F[t]=Math.max(F[t],e),Pe[t]=1,Ne[t]=a}}let Ze=0,J=0,Y=0,Qe=.5,$e=0,et=0,tt=0,nt=.5,rt=0,it=9,at=0,ot=-1,st=0,ct=0,lt=0,ut=!0,dt=99,X=0,Z=0,ft=0,pt=-9,mt=0,ht=0,gt=0,Q=be??`traffic`,_t=0,vt=0,yt=0,bt=0,xt=.13,St=new Float32Array(u),Ct=new Float32Array(u),wt=new Float32Array(d);function Tt(e,t,n){let r=e.spectrum({fftSize:2048,smoothing:.6}),i=(e.sampleRate||48e3)/2,a=r.length,o=0,s=0;for(let e=0;e<u;e++){let c=40*350**(e/u),l=40*350**((e+1)/u),d=Math.max(1,Math.floor(c/i*a)),f=Math.max(d+1,Math.ceil(l/i*a)),p=0;for(let e=d;e<f&&e<a;e++)p+=r[e];let ee=b(b((p/(f-d)/255-.5)/.48)**1.4*t*.85);St[e]+=(ee-St[e])*x(n,ee>St[e]?.02:.09),Ct[e]=Math.max(Ct[e]-n*.45,St[e]),o+=ee*e,s+=ee}let c=s>.05?o/s/31:.5;nt+=(c-nt)*x(n,.25)}let Et=new Float32Array(2048);function Dt(e,t){let n=e.waveformFloat({fftSize:2048}),r=1-Math.exp(-2*Math.PI*300/(e.sampleRate||48e3)),i=n[0],a=n[0];for(let e=0;e<n.length;e++)i+=r*(n[e]-i),a+=r*(i-a),Et[e]=a;let o=64;for(let e=65;e<1024;e++)if(Et[e-1]<0&&Et[e]>=0){o=e;break}let s=1024/d;for(let e=0;e<d;e++){let r=Math.tanh(Et[Math.min(n.length-1,o+Math.floor(e*s))]*t*1.3);wt[e]+=(r-wt[e])*.45}}function Ot(e){if(be)return;let t=Y>et*1.1,n;if(n=e?[`scope`,`eq`]:J>.45&&t?[`lockdown`,`traffic`,`traffic`,`eq`]:t?[`traffic`,`lockdown`,`eq`]:[`eq`,`scope`,`traffic`],n=n.filter(e=>e!==Q),n.length||(n=w.filter(e=>e!==Q)),Q=n[Math.floor(Math.random()*n.length)],vt=0,_t=0,!xe&&Math.random()<.7){let e=(Q===`scope`||Q===`eq`?[`front`,`front`,`angle`,`close`]:[`front`,`angle`,`angle`,`close`]).filter(e=>e!==Re);Re=e[Math.floor(Math.random()*e.length)],z=Math.random()<.5?-1:1}}let $=(e,t,n,r,i)=>{let a=e*4;T[a]=t,T[a+1]=n,T[a+2]=r,T[a+3]=i};return g.instance({resize:Oe,frame({audio:n,settings:r,dt:i,time:a}){let o=r.sensitivity,u=r.speed;Ie(r.scale);let d=le[Q],te=n.silent,h=n.bands,g=te?0:n.level.rms;J+=(Math.min(1,g*o*2.2)-J)*x(i,.5),Ze+=(Math.min(1,g*o*2.2)-Ze)*x(i,.07),Y+=(b(h.bass*o*1.2)-Y)*x(i,.18),Qe+=(Y-Qe)*x(i,4),$e+=(b(h.sub*o*1.2)-$e)*x(i,.25),et+=(b((h.lowMid*.3+h.mid*.5+h.highMid*.2)*o*1.6)-et)*x(i,.2),tt+=(b(h.treble*o*2.2)-tt)*x(i,.1),Tt(n,o,i),Dt(n,o);let v=te||n.beat.confidence<.3&&J<.22,y=te||J<.02;yt=v?yt+i:0,ot<0?g>0&&(ot=st=g):(ot+=(g-ot)*x(i,.3),st+=(g-st)*x(i,6),ct+=i);let ne=st>.01?b((ot/st-1.1)*3)*b((ct-3)/3):0;lt+=(ne-lt)*x(i,ne>lt?.15:.8),dt+=i,lt>.6&&ut&&!v&&J>.25&&dt>10&&X===0&&(ut=!1,X=1,Z=0),lt<.25&&(ut=!0);let re=t(n),ie=re?e(n):0,ae=re&&ie>=.5,oe=0;if(re?oe=ie:n.onsets.kick.hit&&n.beat.confidence<.3&&it>.25&&(oe=.35*b(n.onsets.kick.strength/1.5)),it+=i,oe>0&&it>.2){let e=b(oe*o);it=0,rt=Math.max(rt,e),X!==2&&(Ke(e*d.rings),Q===`lockdown`&&Ke(e*.8,.9))}if(rt*=Math.exp(-i/.16),X===1)Z+=i,ae?(X=2,Z=0):Z>2&&(X=0);else if(X===2){Z+=i;let e=n.beat.period>.2?n.beat.period:.45;if(ae&&Z>e*.6||Z>1.2){X=0,dt=0,at=1,be||(Q=`lockdown`,vt=0,_t=0),xe||(Re=`front`);for(let e=0;e<40;e++){let[e,t]=We();He(e,t,C(0,3),S(12,22)*u,S(1.5,3),1.2)}Ke(1.3),Ke(1.1,1.2)}}if(ft+=(+(X===2)-ft)*x(i,X===2?.03:.12),at*=Math.exp(-i/.09),ae&&_t++,vt+=i,!ve&&!be&&X===0){let e=!n.beat.barKnown||n.beat.barBeat===0;(ae&&e&&_t>=32||ae&&vt>50||yt>6&&Q!==`scope`&&Q!==`eq`&&vt>8||!v&&vt>70)&&Ot(v)}let w=le[Q],ce=n.onsets.snare;if(ce.hit&&w.panels>0&&X!==2){let e=b((.45+.25*Math.min(2,ce.strength))*o)*(v?.5:1);Xe(e),Q===`lockdown`&&Math.random()<.6&&Xe(e*.8)}let me=Math.exp(-i/.42),he=Math.exp(-i/.1);for(let e=0;e<F.length;e++)F[e]*=me,Pe[e]*=he;if(n.onsets.hat.hit)for(let e=0,t=1+Math.round(tt*4);e<t;e++)Ye(S(.6,1)*w.sparks);for(Je+=i*tt*tt*40*w.sparks*(v?.4:1);Je>1;)--Je,Ye(S(.3,.8));let ge=Math.exp(-i/.06);for(let e=0;e<qe;e++)q.s[e]*=ge;let Se=y?0:(.4+et*7)*w.packets*(v?.5:1);if(Math.random()<Se*i){let[e,t]=We(L.y1-nt*(L.y1-L.y0)*1.2);He(e,t,C(0,3),(6+et*12)*u*S(.8,1.25),S(1.2,2.8),S(.8,1.1))}Ue(Math.min(i,.05)),re&&n.beat.barBeat===0&&!v&&ie>.3&&(pt=L.y0-1,mt=(L.y1-L.y0+2)/Math.max(.3,(n.beat.period||.45)*.9),ht=.9),gt+=i,y&&gt>4&&(gt=0,pt=L.y0-1,mt=(L.y1-L.y0+2)/2.2,ht=.35),pt+=mt*i,pt>L.y1+1&&(ht=0);for(let e of Ge)e.s<=0||(e.age+=i,e.r+=i*15*(.75+.25*u),e.s=e.s0*Math.exp(-e.age/.55),e.s<.02&&(e.s=0));bt+=i*u*(.12+.3*J),B+=i*u*(.6+J);let Oe=(Y-Qe)*1.4+(Y-.65)*.2+w.bias+(v?-.1:0);V.bias+=(Oe-V.bias)*x(i,.35),V.ph=bt,xt+=(w.tau*(.6+et*.8)-xt)*x(i,.3),ze(rt),V.mx=(L.x0+L.x1)/2,V.my=(L.y0+L.y1)/2,V.invL=1/Math.max(1,Math.hypot(L.x1-L.x0,L.y1-L.y0)*.5);let N=Math.hypot(1,.8);V.nx=1/N,V.ny=.8/N;let P=r.hueShift,ke=se(_e.a,P),R=se(_e.b,P),Le=se(_e.haze,P),z=se(_e.pilot,P),Be=y?.05:.006,Ve=at*3.5;$(0,E,D,O,a),$(1,j,M,j*m+1,M*m+1),$(2,I.p[0],I.p[1],I.p[2],I.tanH),$(3,I.f[0],I.f[1],I.f[2],3),$(4,I.r[0],I.r[1],I.r[2],I.focus),$(5,I.u[0],I.u[1],I.u[2],I.dof),$(6,ke[0],ke[1],ke[2],y?0:.003),$(7,R[0],R[1],R[2],y?0:(.03+.22*Y)*(v?.5:1)),$(8,Le[0],Le[1],Le[2],1-.94*ft),$(9,z[0]*Be+Ve,z[1]*Be+Ve,z[2]*Be+Ve,ye?.6+.8*$e:0),$(10,V.mx,V.my,V.invL,V.bias),$(11,V.nx,V.ny,V.ph,y?.05:.45*w.seam*(.5+J)),$(12,Math.exp(-i/xt),i*1.6,pt,ht),$(13,w.eq,w.scope,Q===`scope`?1:.8,rt*(v?.5:1)),$(14,L.x0,L.y0,L.x1,L.y1),$(15,1.05*(.7+.42*Ze)*(1+.18*rt),.55,.5+.4*J,.035),$(16,.006,.42,0,1);for(let e=0;e<l;e++){let t=Ge[e];$(f+e,t.x,t.y,t.r,t.s)}for(let e=0;e<s;e++)if(e<U){$(p+e,H.px[e],H.py[e],H.x[e],H.y[e]);let t=b(H.life[e]/.5);T[276+e]=H.s[e]*t}else T[276+e]=0;for(let e=0;e<c;e++)$(ee+e,q.x[e],q.y[e],e<qe?q.s[e]:0,0);T.set(St,420),T.set(Ct,452),T.set(wt,484),de.upload();for(let e=0;e<F.length;e++){let t=e*4;Fe[t]=Math.min(255,F[e]*255),Fe[t+1]=Ne[e]*255,Fe[t+2]=Math.min(255,Pe[e]*F[e]*255),Fe[t+3]=255}_.bindTexture(_.TEXTURE_2D,Me),_.texSubImage2D(_.TEXTURE_2D,0,0,0,j,M,_.RGBA,_.UNSIGNED_BYTE,Fe);let W=fe,G=ue,K=1-je;W.draw(Ae[K],G.content,[Ae[je].tex]),je=K,W.draw(Ce,G.wall,[Ae[je].tex,Me]),W.draw(we,G.down,[Ce.tex]),W.draw(k,G.down,[we.tex]),W.use(G.blur),_.uniform2f(pe,1,0),W.draw(Te,G.blur,[k.tex]),_.uniform2f(pe,0,1),W.draw(k,G.blur,[Te.tex]),W.draw(Ee,G.down,[k.tex]),W.draw(A,G.down,[Ee.tex]),W.use(G.blur),_.uniform2f(pe,1.6,0),W.draw(De,G.blur,[A.tex]),_.uniform2f(pe,0,1.6),W.draw(A,G.blur,[De.tex]),W.draw(null,G.final,[Ce.tex,k.tex,A.tex])},dispose(){for(let e of Se)a(_,e);for(let e of Ae)a(_,e);_.deleteTexture(Me)}})};export{ue as default};