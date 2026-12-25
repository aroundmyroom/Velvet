import{a as e,n as t,r as n,t as r}from"./film-qzTn23sL.js";import{o as i,r as a,t as o}from"./score-DsLvD03Q.js";import{t as s}from"./shots-j3XGsknx.js";import{a as c,i as l,n as u,o as ee,r as d,t as f}from"./webgl2-dIQP40bx.js";import{t as p}from"./options-B0yfKLTx.js";var te=30,m=17,h=[.56,.43],ne=[.36,.345],re=7.2,g=5,_=3686400,ie=[[1,60],[.85,54],[.7,48],[.55,42]],v=[`res`,`cam`,`camR`,`camU`,`camF`,`lens`,`colA`,`colB`,`colH`,`jit`,`fx`,`lat`,`rain`,`fig`,`core`,`snr`,`hat`],ae=v.length,oe=ae+g,y=oe+16,b=Object.fromEntries(v.map((e,t)=>[e,t])),x=`
layout(std140) uniform U {
  vec4 ${v.join(`, `)};
  vec4 wave[${g}]; // x, z, radius, strength
  vec4 eq[16];
} u;
const float ROWS = ${te}.0;
uint hash(int x, int y, int z) {
  uint h = uint(x) * 0x8da6b343u ^ uint(y) * 0xd8163841u ^ uint(z) * 0xcb1ab31fu;
  h ^= h >> 15; h *= 0x2c1b3c6du; h ^= h >> 12; h *= 0x297a2d39u; h ^= h >> 15;
  return h;
}
float unit(uint h) { return float(h >> 8) / 16777216.0; }
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
float band(float t) { int i = int(clamp(t, 0.0, 0.999) * 64.0); return u.eq[i >> 2][i & 3]; }
// The lit row of one falling drop, and in y the length of its trail
vec2 drop(ivec2 w, int n) {
  uint h = hash(w.x, w.y, 11 + n);
  float len = mix(6.0, 23.0, unit(h));
  float cycle = ROWS + len + 24.0 * unit(h * 0x9e3779b1u);
  float at = u.rain.x * mix(0.6, 1.4, unit(h * 0x85ebca6bu)) + 977.0 * unit(h * 0xc2b2ae35u);
  return vec2(floor(ROWS - mod(at, cycle)), len);
}
`,S=x+`
uniform float uMirror; // 1: upside down, below the water
uniform float uHeight; // target height in pixels
out vec2 vQ;
flat out vec3 vC;
flat out vec3 vG; // atlas cell, mip level
flat out float vSoft;

float box(vec3 p, float r) { vec3 d = abs(p) - r; return length(max(d, 0.0)) + min(max(d.x, max(d.y, d.z)), 0.0); }

void main() {
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0); // a dark cell draws nothing
  vQ = vec2(0.0); vC = vec3(0.0); vG = vec3(0.0); vSoft = 0.0;

  int n = int(u.lat.z), cell = gl_VertexID / 6, r = gl_InstanceID;
  ivec2 w = ivec2(u.lat.xy) + ivec2(cell % n, cell / n);
  // walking: four columns out of nine are left open as an aisle
  if (u.lens.x == 1.0 && ((w.x + 2) % 9 + 9) % 9 < 4) return;
  float S = u.jit.x, H = u.jit.y, row = float(r);
  vec3 p = vec3((float(w.x) + 0.5) * S, (row + 0.75) * H, (float(w.y) + 0.5) * S);
  vec3 away = p - u.cam.xyz;
  if (dot(away, u.camF.xyz) < 0.3 && uMirror < 0.5) return;

  uint hc = hash(w.x, w.y, 0), hr = hash(w.x, w.y, r + 100);
  float own = unit(hc), id = unit(hr);
  bool island = u.lens.x > 1.5;
  if (island && length(p.xz) > ${re.toFixed(1)} * u.lat.w * (0.72 + 0.28 * own)) return;
  float level = band(own);

  // the rain: light that falls through the column
  float L = 0.0, W = 0.0, red = 0.0;
  if (unit(hc * 0x9e3779b1u) < u.rain.z) {
    for (int k = 0; k < 2; k++) {
      vec2 d = drop(w, k);
      float up = row - d.x;
      if (up < 0.0) continue;
      L += exp(-up * 3.8 / d.y) * (0.12 + 0.88 * id * id);
      if (up < 0.5) W += 1.0;
    }
  }
  L *= 0.5 + 1.1 * level;
  W *= 0.42 + 1.03 * level;

  // a solid hidden in the rain: the cells on its skin keep their light
  if (u.fig.x > 0.001) {
    vec3 q = p - vec3(0.0, 4.7 * u.lat.w, 0.0);
    float R = u.hat.w * u.lat.w;
    vec3 out3 = normalize(q);
    q.xz = mat2(u.core.x, -u.core.y, u.core.y, u.core.x) * q.xz;
    q.yz = mat2(u.core.z, -u.core.w, u.core.w, u.core.z) * q.yz;
    float ball = length(q) - R, cube = box(q, R * 0.78);
    float ring = length(vec2(length(q.xz) - R, q.y)) - R * 0.3;
    float s = u.fig.w < 1.0 ? mix(ball, cube, u.fig.w) : mix(cube, ring, u.fig.w - 1.0);
    s /= u.lat.w;
    float skin = exp(-s * s * 16.0) * (0.45 + 0.55 * smoothstep(-0.5, 0.6, -dot(out3, normalize(away))));
    // the solid is opaque: what stands behind it is dark
    vec3 c = vec3(0.0, 4.7 * u.lat.w, 0.0) - u.cam.xyz, dir = normalize(away);
    float along = dot(c, dir), miss = length(c - dir * along);
    float hidden = uMirror < 0.5 ? smoothstep(R * 1.02, R * 0.85, miss) * smoothstep(-0.3, 0.6, length(away) - along) : 0.0;
    skin *= 1.0 - hidden;
    float still = mix(1.0, s < 0.0 ? 0.0 : 0.34 * (1.0 - 0.94 * hidden), u.fig.x);
    L = L * still + skin * u.fig.x * (0.4 + 1.1 * id) * (0.7 + 1.2 * level);
    W = W * still + skin * u.fig.x * step(0.9, id) * 0.9;
  }

  // the crown: a round wall of code, as high as the spectrum (bass in front, treble behind)
  if (u.fig.y > 0.001) {
    float x = (length(p.xz) / u.lat.w - 4.9) / 0.27;
    float skin = exp(-x * x), top = 1.5 + 21.0 * band(abs(atan(p.x, p.z)) / 3.1416 * 0.92);
    float filled = smoothstep(top + 0.5, top - 0.5, row), edge = exp(-(row - top) * (row - top) * 1.6);
    // the near half stands in front of the far half
    float facing = 0.35 + 0.65 * smoothstep(0.4, -0.6, dot(normalize(p.xz), normalize(away.xz)));
    L = L * mix(1.0, 0.2, u.fig.y) + u.fig.y * skin * filled * facing * (0.22 + 1.1 * id) * (0.55 + 0.6 * row / top);
    W = W * mix(1.0, 0.25, u.fig.y) + u.fig.y * skin * edge * facing * 1.5;
  }

  // a corridor: only its two walls, with a pillar of light every seventh column
  bool wall = false;
  if (u.fig.z > 0.5) {
    wall = w.x == -4 || w.x == 3;
    bool roof = r == 9 && w.x > -4 && w.x < 3;
    if (!(wall && r < 10) && !roof) return;
    float pillar = (w.y % 7 + 7) % 7 == 0 ? 1.0 : 0.0;
    L = L * 1.25 + 0.09 + pillar * (0.35 + 0.8 * level);
    if (roof) { L *= 0.5; W *= 0.4; }
  }

  // kicks: a sphere of pressure that lights and moves every glyph it passes
  vec3 push = vec3(0.0);
  float air = 1.0 - 0.75 * max(u.fig.x, u.fig.y); // a figure keeps the space around it dark
  for (int k = 0; k < ${g}; k++) {
    vec4 q = u.wave[k];
    if (q.w < 0.004) continue;
    vec3 d = p - vec3(q.x, 1.6, q.y);
    float dist = length(d), x = (dist - q.z) / (island ? 0.34 : 0.62);
    float front = q.w * exp(-x * x);
    // seen from outside, the whole shell adds up along the line of sight: light fewer cells
    if (island) { L += front * 1.2 * air * step(0.72, id); W += front * front * 0.6 * air * step(0.9, id); }
    else { L += front * 1.7 * (0.35 + 0.65 * id); W += front * front * 0.75 * step(0.35, id); }
    push += d / max(dist, 0.3) * front * 0.55;
  }

  // snares: a corrupted layer, torn sideways
  float layer = u.snr.z * smoothstep(1.0, 0.7, abs(row - u.snr.x) / max(u.snr.y, 0.5));
  if (layer > 0.01) {
    float tear = unit(hash(r, int(u.snr.w), 5)) - 0.5;
    push += u.camR.xyz * tear * layer * 1.5;
    // the cells are repaired one by one: a cross-fade from red to green would turn brown
    if (unit(hr * 0x9e3779b1u) < layer * 2.6) {
      red = 1.0;
      L = max(L * 0.3, (0.25 + layer) * 1.2 * mix(0.35, 1.0, air) * step(island ? 0.74 : 0.45, id));
      W *= 0.2;
    }
  }

  // hats: single cells are overwritten
  if (u.hat.z > 0.01 && unit(hash(w.x + int(u.hat.x), r, w.y)) < u.hat.y) W += 1.6 * u.hat.z;

  L *= u.rain.w; W *= u.rain.w;
  // the far side of the island recedes, or its glyphs would drown the near ones
  float fog = island ? exp(-max(dot(away, u.camF.xyz) + dot(u.cam.xyz, u.camF.xyz) + 5.0, 0.0) * 0.15)
                     : exp(-length(away) * 0.07 / max(u.lat.w, 0.6));
  // the lattice ends in the dark, never at an edge
  float rim = float(n) * S * 0.5;
  vec2 mid = (vec2(u.lat.xy) + float(n) * 0.5) * S;
  vec2 e = abs(p.xz - mid) / rim;
  fog *= (island ? 1.0 : smoothstep(1.0, 0.78, max(e.x, e.y))) * smoothstep(ROWS, ROWS - 9.0, row);
  if ((L + W) * fog < 0.006) return;

  // the drop: everything flies apart, tumbling, and hangs there
  float burst = u.fx.y, turn = 0.0;
  if (burst > 0.001) {
    vec3 rnd = vec3(unit(hr * 0x9e3779b1u), unit(hr * 0x85ebca6bu), unit(hr * 0xc2b2ae35u)) - 0.5;
    vec3 c = p - vec3(0.0, 4.2, 0.0);
    p += (normalize(c + 0.01) * 1.25 + rnd * 2.6) * burst;
    p.y = max(p.y, 0.12);
    turn = rnd.x * 9.0 * burst;
  }
  p += push;

  away = p - u.cam.xyz;
  vec3 view = away;
  if (uMirror > 0.5) view.y = -p.y - u.cam.y;
  float z = dot(view, u.camF.xyz);
  if (z < 0.3) return;

  // Each glyph turns towards the camera around its own column. On a wall it lies flat.
  vec2 a = normalize(away.xz + 1e-4);
  vec3 right = wall ? vec3(0.0, 0.0, w.x < 0 ? -1.0 : 1.0) : vec3(-a.y, 0.0, a.x);
  vec3 up = vec3(0.0, 1.0, 0.0);
  float ct = cos(turn), st = sin(turn);
  vec3 r2 = right * ct + up * st;
  up = up * ct - right * st;

  // Smaller than a pixel: keep the size and lose light. Out of focus: grow and lose light.
  float half0 = H * 0.5, perM = uHeight * 0.5 / (u.cam.w * z), px = 2.0 * half0 * perM;
  float coc = u.camR.w * abs(1.0 - u.camF.w / z) * uHeight;
  float grow = max(1.0, 1.7 / px) + min(coc, uHeight * 0.05) / px;
  float gain = fog * smoothstep(0.3, 1.1, z) / (grow * grow);
  vSoft = smoothstep(0.25, 1.1, grow - 1.0);

  const vec2 Q[6] = vec2[6](vec2(-1, -1), vec2(1, -1), vec2(-1, 1), vec2(-1, 1), vec2(1, -1), vec2(1, 1));
  vec2 corner = Q[gl_VertexID % 6];
  vQ = vec2(corner.x, -corner.y) * grow;
  vec3 at = view;
  vec3 off = (r2 * corner.x + up * corner.y) * half0 * grow;
  if (uMirror > 0.5) off.y = -off.y;
  at += off;

  int glyph = int(hash(w.x, r, w.y + 57 * int(u.rain.y * (0.25 + 1.5 * id * id) + own * 60.0)) % 64u);
  vG = vec3(float(glyph & 7), float(glyph >> 3), clamp(log2(64.0 / max(px, 1.0)) + 1.4 * vSoft, 0.0, 3.0));

  float side = smoothstep(-0.75, 0.75, ((p.x - mid.x) * u.camR.x + (p.z - mid.y) * u.camR.z - (p.y - 4.0)) / 9.0);
  vec3 tint = mix(u.colA.rgb, u.colB.rgb, clamp(max(red, side * u.fx.x), 0.0, 1.0));
  vec3 head = mix(u.colH.rgb, u.colB.rgb, clamp(red * 0.7 + side * u.fx.x * 0.45, 0.0, 1.0));
  // dim code is deeper in colour than bright code, as phosphor is
  vC = (tint * L * mix(0.45, 1.0, min(L, 1.0)) * 1.5 + head * W * 3.4) * gain;

  float cx = dot(at, u.camR.xyz), cy = dot(at, u.camU.xyz), cz = max(dot(at, u.camF.xyz), 0.05);
  gl_Position = vec4(cx / u.res.z, cy * FLIP_Y, 0.0, cz * u.cam.w);
}
`,C=`
uniform sampler2D atlasT;
in vec2 vQ;
flat in vec3 vC;
flat in vec3 vG;
flat in float vSoft;
out vec4 fragColor;
void main() {
  vec2 q = vQ * 0.5 + 0.5;
  float ink = 0.0;
  if (q == clamp(q, 0.0, 1.0)) ink = textureLod(atlasT, (vG.xy + clamp(q, 0.02, 0.98)) / 8.0, vG.z).r;
  // far out of focus a glyph is only a soft disc
  if (vSoft > 0.0) {
    float grow = 1.0 + vSoft * 2.0;
    float disc = 0.42 * smoothstep(1.0, 0.55, length(vQ) / grow);
    ink = mix(ink, disc * grow * 0.7, vSoft);
  }
  fragColor = vec4(vC * ink, 0.0);
}
`,w=f+x+`
uniform sampler2D mirrorT;
vec3 look(vec2 uv) { return textureLod(mirrorT, clamp(uv, 0.001, 0.999), 0.0).rgb; }
void main() {
  vec2 sc = vec2((vUv.x * 2.0 - 1.0) * u.res.z, 1.0 - vUv.y * 2.0) * u.cam.w;
  vec3 ray = normalize(u.camF.xyz + sc.x * u.camR.xyz + sc.y * u.camU.xyz);
  // haze: the light of the rain in the air, thickest at the horizon
  vec3 haze = u.colA.rgb * u.colH.w * (0.25 + 0.75 * exp(-abs(ray.y) * 5.0));
  vec3 c = haze;
  if (ray.y < -0.002) {
    float t = -u.cam.y / ray.y;
    vec2 p = u.cam.xz + ray.xz * t;
    float near = exp(-t * 0.055), S = u.jit.x;
    vec2 slope = vec2(0.0);
    vec3 lit = vec3(0.0);
    // a slow swell, so that the reflection is never a perfect copy
    slope += 0.007 * vec2(sin(p.x * 1.7 + p.y * 0.6 + u.camU.w), cos(p.y * 1.9 - p.x * 0.5 - u.camU.w * 0.8));
    // the shock wave runs over the water too
    for (int k = 0; k < ${g}; k++) {
      vec4 q = u.wave[k];
      if (q.w < 0.004) continue;
      vec2 d = p - q.xy;
      float dist = max(length(d), 0.05), r = sqrt(max(q.z * q.z - 2.56, 0.0)), x = dist - r;
      float env = q.w * exp(-x * x * 1.6);
      slope += d / dist * env * 0.045 * sin(x * 6.0);
      lit += u.colA.rgb * env * 0.10;
    }
    // every drop that lands leaves a ring
    if (t < 16.0 && u.fig.z < 0.5 && (u.lens.x < 1.5 || length(p) < ${re.toFixed(1)} * u.lat.w)) {
      ivec2 w = ivec2(floor(p / S));
      for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
        ivec2 a = w + ivec2(i, j);
        if (unit(hash(a.x, a.y, 0) * 0x9e3779b1u) >= u.rain.z) continue;
        vec2 d = p - (vec2(a) + 0.5) * S;
        float past = -drop(a, 0).x; // rows since it hit the water
        if (past < 0.0 || past > 9.0) continue;
        float age = past / 9.0, dist = max(length(d), 0.01), x = (dist - age * S * 1.3) / (0.05 + 0.0025 * t);
        float ring = exp(-x * x) * (1.0 - age) * (1.0 - age);
        slope += d / dist * ring * 0.03;
        lit += u.colA.rgb * ring * 0.55 * u.rain.w;
      }
    }
    // the reflection, smeared towards the viewer as on any wet floor
    vec2 bend = vec2(dot(slope, u.camR.xz) / u.res.z, dot(slope, u.camF.xz)) * (0.35 + 0.9 * near);
    float smear = 0.004 + 0.017 * near;
    vec3 m = vec3(0.0);
    for (int k = 0; k < 7; k++) {
      float s = (float(k) - 2.0) / 4.0;
      m += look(vUv + bend + vec2(0.0, s * smear * 1.6));
    }
    float fresnel = 0.26 + 0.74 * pow(1.0 + ray.y, 4.0);
    c = haze * 0.55 + m / 7.0 * fresnel * 0.95 + lit * near;
  }
  fragColor = vec4(c, 0.0);
}
`,T=`0040 403122 212516.4003 2126.2021 030141 41431526.0141 2125 0545.0242 3036 3205.014145 4536 202306.0241 0544 1036.1002 1141 412516.1003 0242 322516.014145 0545.0242 1013 30331526.0011 0213 064441.0141 412206 2446.0342 4233 101546.0012 402516.1003 104132 322506 1234.0012 2022 412516.1030 0242 222516.1016 1344.0242 20231506.1131 0545.0141 412306 1245.2021 0141 412305 2326 3445.1106 3146.1015 1545 1342.0141 412516.031245.0141 2026 1304 3344.0141 4123 1235.1031 1233 0546.200546 3446.400516 1135.1040 0343 2025 2545.0241 4133 1126.014146 0343 0646.1030 0242 422516.1013 40431526.101306 3035 3544.1016 1643.01414505 0501.0301 0141 41431526.0112 064542.0110304145361605 0501.112026 1636.011030414206 0646.004022 224345361605.300444 3036.4000 0003 03334445361605.004016.0343 2125.0242 0444.2122 2425.400346.004306.0145 4105 2026.2026 0646`.split(`.`).map(e=>e.split(` `).map(e=>e.match(/../g).map(([e,t])=>[Number(e),Number(t)])));function E(){let e=document.createElement(`canvas`);e.width=e.height=512;let t=e.getContext(`2d`);t.fillRect(0,0,512,512),t.strokeStyle=`#fff`,t.lineWidth=5.6,t.lineCap=t.lineJoin=`round`;for(let e=0;e<64;e++){let n=e>=T.length||e%3==1,r=(e&7)*64+16,i=(e>>3)*64+11;t.beginPath();for(let a of T[e%T.length])a.forEach(([e,a],o)=>{let s=r+(n?4-e:e)*8,c=i+a*7;o?t.lineTo(s,c):t.moveTo(s,c)});t.stroke()}return e}var D={code:{code:[.05,1,.27],intruder:[1,.06,.09],head:[.72,1,.82],split:0},cyber:{code:[.02,.72,1],intruder:[1,.05,.14],head:[.8,.95,1],split:1},amber:{code:[1,.42,.04],intruder:[.2,.55,1],head:[1,.9,.7],split:0},ice:{code:[.32,.55,1],intruder:[1,.2,.75],head:[.9,.95,1],split:0}},O=[`rain`,`core`,`crown`],k=(e,t,n)=>[Math.sin(e)*t,n,Math.cos(e)*t],A=[{name:`aisle`,figures:[`rain`],lens:.6,focus:6.5,aperture:.007,walk:!0,place:(e,t)=>[[.12*t,1.75+.25*t,0],[.5*t,2.5,-8]]},{name:`hall`,figures:[`rain`],lens:.64,focus:5,aperture:.004,walk:!0,hall:!0,place:(e,t)=>[[.35*t,1.55,0],[-.25*t,1.75,-8]]},{name:`orbit`,figures:[`rain`,`core`,`crown`],lens:.5,focus:11,aperture:.006,place:(e,t)=>[k(e,13.2,2.7+.7*t),[0,4.2,0]]},{name:`rise`,figures:[`rain`,`core`],lens:.72,focus:6,aperture:.006,place:(e,t)=>[k(e,9.6+.5*t,.42),[0,5.4,0]]},{name:`skim`,figures:[`rain`,`crown`],lens:.42,focus:13,aperture:.012,place:(e,t)=>[k(e,15,.62+.14*t),[0,3.5,0]]},{name:`crane`,figures:[`crown`,`core`,`rain`],lens:.5,focus:14,aperture:.006,place:(e,t)=>[k(e,14.2,10.6+.9*t),[0,3.1,0]]},{name:`macro`,figures:[`rain`],lens:.3,focus:2.6,aperture:.022,place:(e,t)=>[k(e,3.4,2.4+.3*t),k(e+2.7,3,2.2)]}],j=e=>e[Math.floor(Math.random()*e.length)],{taa:M,...N}=n(x),P=async({container:n})=>{let f=await c(n,`coderain`,{...N,code:{vs:S,fs:C},floor:{fs:w,textures:[`mirrorT`]}},y*4);if(!f.ok)return f.notice;let{gl:p,canvas:v,prog:x,ubo:T,passes:k}=f,M=T.data,P=p.createTexture();p.bindTexture(p.TEXTURE_2D,P),p.texStorage2D(p.TEXTURE_2D,7,p.RGBA8,512,512),ee(p,P,E()),p.generateMipmap(p.TEXTURE_2D),l(p,`trilinear`);let se=k.vertexArray(()=>{}),F=new URLSearchParams(window.location.search),I=D[F.get(`look`)??``]??D.code,L=O.find(e=>e===F.get(`figure`)),ce=F.get(`drop`)===`1`,R=0,z=0,B=0,le=Math.random()*a,V=0,ue=Math.random()*100,de=0,H=L??`rain`,U=e=>{R=e,z=B=0,le=Math.random()*a,V=Math.floor(Math.random()*400)*-7*h[0],!L&&!A[R].figures.includes(H)&&(H=j(A[R].figures))},W=s(A,F.get(`shot`),()=>A[R].name,e=>{e>=0&&U(e)});U(Math.max(0,W.index));function et(e){if(L||(H=j(O.filter(e=>e!==H))),W.held){z=B=0;let{figures:e}=A[R];!L&&!e.includes(H)&&(H=j(e));return}let t=A.map((e,t)=>({s:e,i:t})).filter(({s:t,i:n})=>n!==R&&t.figures.includes(H)&&(!e||e.includes(t.name)));t.length?U(j(t).i):z=B=0}let G=new r(ie.length),K=null,q,J,tt=[1,1,1],Y=()=>{K&&(K.dispose(),d(p,q),d(p,J))};function nt(e,n,r){tt=[e,n,r],Y();let i=Math.max(1,e),a=Math.max(1,n),o=Math.min(r,Math.sqrt(_/(i*a)));v.width=Math.max(2,Math.round(i*o)),v.height=Math.max(2,Math.round(a*o));let s=ie[G.index][0],c=Math.ceil(v.width*s),l=Math.ceil(v.height*s);q=u(p,c,l,`rgba16f`),J=u(p,Math.ceil(c/2),Math.ceil(l/2),`rgba16f`),K=t(p,k,x,c,l)}function rt(e,t,n){k.use(x.code),p.uniform1f(x.code.loc(`uMirror`),+!!n),p.uniform1f(x.code.loc(`uHeight`),e.h),p.uniform1i(x.code.loc(`atlasT`),0),p.activeTexture(p.TEXTURE0),p.bindTexture(p.TEXTURE_2D,P),k.drawInstanced(e,x.code,se,t*t*6,n?m:te,{clear:n,additive:!0})}let it=new o,X=Array.from({length:g},()=>({x:0,z:0,r:0,s:0,age:9})),at=0,ot=Math.random()*500,st=0,ct=.5,lt=.5,ut=0,dt=0,en=0,tn=0,nn=0,rn=0,an=3,Z=0,on=6,sn=1.5,Q=0,cn=0,ln=0,un=0,$=(e,t,n,r,i)=>{M.set([t,n,r,i],b[e]*4)};return f.instance({camera:W,resize:nt,frame({audio:t,settings:n,dt:r,time:o}){G.update(r)&&nt(...tt);let s=it;s.update(t,r,n.sensitivity,n.speed,ce);let c=e=>1-Math.exp(-r/e);z+=r,s.strong&&B++,s.dropped?et([`orbit`,`rise`,`crane`]):s.dropAge>4&&(B>=24&&s.strong||z>(s.calm?24:32))&&et();let l=A[R],u=l.walk||n.scale<1?n.scale:1+(n.scale-1)*.28,ee=i(s.dropAge/.08)*(1-i((s.dropAge-2.1)/.7)),d=s.dropAge<2.8?ee:0;if(un=s.dropAge<3.2?(1-Math.exp(-s.dropAge*7))*(1+.12*s.dropAge)*(1-i((s.dropAge-2.1)/.8)):0,ot+=s.step*(s.calm?2.6+40*s.kick:5+5*s.level+34*s.kick)*(1-.97*d),st+=s.step*(.8+5*s.mid+9*s.hat),ct+=((l.walk?.55:.3)*(s.calm?.7:.8+.4*s.level)-ct)*c(1.2),lt+=((s.calm?.5:.5+.38*s.level)-lt)*c(.12),ue+=s.step,de+=s.step*(.4+s.bass),s.strike>0){let e=X[at=(at+1)%g],t=Math.random()*a,n=Math.random()*2.6;e.x=l.walk?(Math.random()-.5)*2:Math.sin(t)*n,e.z=l.walk?V-3.5-Math.random()*3:Math.cos(t)*n,e.r=.2,e.s=.35+.85*s.strike,e.age=0,s.strong&&s.count%8==0&&(rn=(rn+1)%3)}if(s.dropped)for(let e of X)e.s*=1.4;for(let e of X)e.age+=s.step,e.r+=s.step*(15-7*i(e.age)),e.s*=Math.exp(-s.step/.42);s.snap>0&&(Q=Math.max(Q,.4+.6*s.snap),on=l.hall?1+Math.random()*7:2+Math.random()*12,sn=(l.walk?1:.6)+Math.random()*(l.walk?1.6:.7),cn=Math.floor(Math.random()*1e3)),Q*=Math.exp(-r/.13),s.tick>0&&(ln=Math.floor(Math.random()*1e3)),en+=(+(H===`core`&&!l.hall)-en)*c(.5),tn+=(+(H===`crown`&&!l.hall)-tn)*c(.5),nn+=(rn-nn)*c(.35),Z+=(s.bass-Z)*c(.09),an=2.75+.55*Z+.45*s.kick,ut+=s.step*(.25+.6*s.mid),dt+=s.step*.17,le+=s.step*(.045+.05*s.level)+r*.62*d,(V-=s.step*(.9+1.7*s.level)*(1-.8*d))<-4e3&&(V+=3500*h[0]);let[f,p]=l.place(le,Math.sin(ue*.23));l.walk?(f[2]+=V,p[2]+=V):p[1]*=u;let te=1-.018*s.kick,m=p[0]-f[0],_=p[1]-f[1],y=p[2]-f[2],b=Math.hypot(m,_,y);m/=b,_/=b,y/=b;let S=Math.hypot(m,y),C=-y/S,w=m/S,E=v.width/v.height,D=l.lens*(E<1?(1/E)**.6:1)*te,[O,j]=l.walk?h:ne,N=O*u,P=l.walk?ie[G.index][1]:Math.ceil(2*re/O),se=l.walk?V-P*N*.4:0,F=Math.round(-P/2),L=Math.round(se/N-P/2),U=e(I.code,n.hueShift),W=e(I.intruder,n.hueShift),Y=e(I.head,n.hueShift);$(`res`,v.width,v.height,E,o),$(`cam`,f[0],f[1],f[2],D),$(`camR`,C,0,w,l.aperture),$(`camU`,-w*_,w*m-C*y,C*_,de),$(`camF`,m,_,y,l.focus),$(`lens`,l.hall?0:l.walk?1:2,0,.12+.2*s.pulse,.035),$(`colA`,U[0],U[1],U[2],1.05+.3*s.kick),$(`colB`,W[0],W[1],W[2],.13+.05*s.pulse),$(`colH`,Y[0],Y[1],Y[2],.006+.012*s.level+.02*s.kick),$(`jit`,N,j*u,0,o%61),$(`fx`,I.split,un,1,s.level),$(`lat`,F,L,P,u),$(`rain`,ot,st,ct,lt+(s.calm?.9:.32)*s.kick),$(`fig`,en,tn,+!!l.hall,nn),$(`core`,Math.cos(ut),Math.sin(ut),Math.cos(dt),Math.sin(dt)),$(`snr`,on,sn,Q,cn),$(`hat`,ln,.004+.012*s.high,s.hat,an),X.forEach((e,t)=>M.set([e.x,e.z,e.r,e.s],(ae+t)*4)),M.set(s.spectrum,oe*4),T.upload(),rt(J,P,!0),k.draw(q,x.floor,[J.tex]),rt(q,P,!1),K.render(q,!1)},dispose(){Y(),p.deleteTexture(P)}})};p(`look`,`Look`,Object.keys(D),{standard:`code`}),p(`figure`,`Figure`,O);export{P as default};