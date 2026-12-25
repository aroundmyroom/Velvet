import{i as e,n as t,r as n}from"./audio-CJlcJ_wn.js";import{a as r,i,n as a,o,r as s,t as c}from"./webgl2-dIQP40bx.js";import{t as l}from"./options-B0yfKLTx.js";var u=`
struct Plane { vec4 c; vec4 u; vec4 v; vec4 rect; };
struct Blob { vec4 p; vec4 c; vec4 s; };
struct Ring { vec4 p; vec4 c; vec4 s; };
layout(std140) uniform U {
  vec4 res;   // w, h, 1/w, 1/h (render px)
  vec4 time;  // time, pulse, kick, snare
  vec4 cam;   // focal, focus distance, dof, exposure
  vec4 bg;    // rgb, -
  vec4 tint;  // rgb, led mask amount
  vec4 fx;    // trail decay, warp zoom, chromatic aberration, glitch
  vec4 fx2;   // warp x, warp y, led cell (px), flash
  Plane planes[2];
  Blob blobs[8];
  Ring ring;
  vec4 duoLo; // palette grade: shadow rgb, grade amount
  vec4 duoHi; // palette grade: highlight rgb, desaturation (build-ups)
  vec4 fx3;   // drop, mirror fold, invert flash, hat shimmer
  vec4 fx4;   // colour wash rgb (premultiplied), tracking tear
  vec4 fx5;   // bloom gain, halo scale, -, -
  vec4 eq;    // equalizer: amount, baseline y, max height, half width
  vec4 eqCol; // equalizer colour, peak-cap brightness
  vec4 spec[8];  // 32 bar heights 0..1
  vec4 peaks[8]; // 32 peak caps 0..1
} u;
`,d=c+u+`
uniform sampler2D atlas;

struct Hit { vec2 uv; float t; };

Hit hitPlane(Plane pl, vec3 d) {
  vec3 n = cross(pl.u.xyz, pl.v.xyz);
  float dn = dot(d, n);
  float t = dot(pl.c.xyz, n) / (abs(dn) < 1e-4 ? 1e-4 : dn);
  vec3 p = d * t - pl.c.xyz;
  vec2 l = vec2(dot(p, pl.u.xyz) / pl.u.w, dot(p, pl.v.xyz) / pl.v.w);
  Hit h;
  h.t = t;
  h.uv = pl.rect.xy + (vec2(l.x, -l.y) * 0.5 + 0.5) * pl.rect.zw;
  return h;
}

// Text on a plane with depth of field: a mip level for the blur size plus a small disc of taps.
float shadePlane(Plane pl, Hit h, float footprint) {
  if (pl.c.w <= 0.0 || h.t < 0.05) { return 0.0; }
  vec2 ts = vec2(textureSize(atlas, 0));
  float coc = u.cam.z * abs(h.t - u.cam.y) / max(h.t, 0.1);
  float blurUv = coc * (h.t / u.cam.x) / pl.u.w * 0.5 * pl.rect.z;
  float lod = clamp(log2(max(footprint * ts.x, blurUv * ts.x * 0.35) + 1e-4) - 0.5, 0.0, 6.5);
  vec2 lo = pl.rect.xy + 0.5 / ts;
  vec2 hi = pl.rect.xy + pl.rect.zw - 0.5 / ts;
  float a = 0.0;
  for (int k = 0; k < 8; k++) {
    float ang = float(k) * 2.39996;
    float r = sqrt((float(k) + 0.5) / 8.0);
    vec2 o = vec2(cos(ang), sin(ang) * ts.x / ts.y) * r * blurUv;
    a += textureLod(atlas, clamp(h.uv + o, lo, hi), lod).r;
  }
  return a / 8.0 * pl.c.w;
}

float sdRoundBox(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + vec2(r);
  return length(max(q, vec2(0.0))) + min(max(q.x, q.y), 0.0) - r;
}

// Blobs (rounded squares / circles with a hot core and a halo) and the outline shape.
vec3 shapes(vec2 sp) {
  vec3 col = vec3(0.0);
  for (int k = 0; k < 8; k++) {
    Blob b = u.blobs[k];
    if (b.c.w <= 0.0) { continue; }
    float cs = cos(b.s.z);
    float sn = sin(b.s.z);
    vec2 q = sp - b.p.xy;
    q = vec2(cs * q.x + sn * q.y, -sn * q.x + cs * q.y) / b.p.zw;
    float rr = b.s.x;
    float dd = length(max(abs(q) - vec2(1.0 - rr), vec2(0.0))) - rr;
    float hard = b.s.y;
    float core = 1.0 - smoothstep(-mix(0.9, 0.04, hard), 0.03, dd);
    float halo = exp(-max(dd, 0.0) * mix(3.0, 8.0, hard) / u.fx5.y);
    vec3 c = mix(b.c.rgb, vec3(1.0), core * 0.65);
    col += c * (core * 2.4 + halo * 0.32) * b.c.w;
  }
  Ring rg = u.ring;
  if (rg.c.w > 0.0) {
    float rd = sdRoundBox(sp - rg.p.xy, rg.p.zw, rg.s.x);
    float lq = abs(rd) / rg.s.y;
    float line = exp(-(lq * lq));
    float glow = exp(-abs(rd) / (rg.s.y * 9.0));
    col += rg.c.rgb * (line * 1.6 + glow * 0.22) * rg.c.w;
  }
  return col;
}

void main() {
  vec2 res = u.res.xy;
  // offscreen pass: gl_FragCoord is y-down here, like WebGPU's position
  vec2 sp = (gl_FragCoord.xy - 0.5 * res) / res.y * vec2(2.0, -2.0);
  vec3 d = normalize(vec3(sp, -u.cam.x));

  Hit h0 = hitPlane(u.planes[0], d);
  Hit h1 = hitPlane(u.planes[1], d);
  float f0 = length(fwidth(h0.uv));
  float f1 = length(fwidth(h1.uv));

  // Background: the scene colour, a soft falloff to the corners.
  vec3 col = u.bg.rgb * (1.15 - 0.45 * length(sp * vec2(0.6, 0.9)));

  // Far plane first (dimmer, usually out of focus), then the main one.
  col += vec3(1.0) * shadePlane(u.planes[1], h1, f1) * 1.6;
  col += vec3(1.0) * shadePlane(u.planes[0], h0, f0) * 1.7;

  // Shapes; in drops they fold onto their mirror image (the type is left alone, so it reads).
  vec3 sh = shapes(sp);
  if (u.fx3.y > 0.0) { sh = max(sh, shapes(vec2(-sp.x, sp.y)) * u.fx3.y); }
  col += sh;

  // LED equalizer: 32 segmented bars with a dim reflection and slowly falling peak caps.
  if (u.eq.x > 0.0) {
    float hw = u.eq.w;
    float fx = (sp.x + hw) / (2.0 * hw) * 32.0;
    if (fx >= 0.0 && fx < 32.0) {
      int bi = int(fx);
      float fr = fract(fx);
      float hgt = u.spec[bi / 4][bi % 4] * u.eq.z;
      float pk = u.peaks[bi / 4][bi % 4] * u.eq.z;
      float y = sp.y - u.eq.y;
      float segH = u.eq.z / 24.0;
      float seg = fract(y / segH);
      float colMask = smoothstep(0.08, 0.16, fr) * (1.0 - smoothstep(0.84, 0.92, fr));
      float segMask = smoothstep(0.1, 0.22, seg) * (1.0 - smoothstep(0.78, 0.9, seg));
      float lit = (y >= 0.0 && y <= hgt) ? 1.0 : 0.0;
      float refl = (y < 0.0 && -y <= hgt * 0.5) ? 0.2 * exp(y / (segH * 3.0)) : 0.0;
      float cap = (pk > segH && abs(y - pk - segH * 0.5) < segH * 0.35) ? 1.0 : 0.0;
      float top = clamp(y / max(u.eq.z, 1e-3), 0.0, 1.0);
      vec3 c = mix(u.eqCol.rgb, vec3(1.0), top * 0.7);
      col += c * colMask * (segMask * (lit + refl) * 1.6 + cap * u.eqCol.w) * u.eq.x;
    }
  }

  fragColor = vec4(col, 1.0);
}
`,f=c+u+`
uniform sampler2D cur;
uniform sampler2D prev;

void main() {
  vec3 s = textureLod(cur, vUv, 0.0).rgb;
  vec2 w = (vUv - 0.5) * u.fx.y + 0.5 + u.fx2.xy;
  vec3 p = min(textureLod(prev, w, 0.0).rgb, vec3(0.9)) * u.fx.x;
  fragColor = vec4(max(s, p), 1.0);
}
`,p=c+`
uniform sampler2D src;

vec3 tap(vec2 uv) { return textureLod(src, uv, 0.0).rgb; }

vec3 box4(vec2 uv) {
  vec2 px = 1.0 / vec2(textureSize(src, 0));
  return (tap(uv + px * vec2(-1.0, -1.0)) + tap(uv + px * vec2(1.0, -1.0))
        + tap(uv + px * vec2(-1.0, 1.0)) + tap(uv + px * vec2(1.0, 1.0))) * 0.25;
}

vec4 blur(vec2 uv, vec2 dir) {
  vec2 px = dir / vec2(textureSize(src, 0)) * 1.25;
  vec3 c = tap(uv) * 0.2270;
  c += (tap(uv + px * 1.3846) + tap(uv - px * 1.3846)) * 0.3162;
  c += (tap(uv + px * 3.2308) + tap(uv - px * 3.2308)) * 0.0703;
  return vec4(c, 1.0);
}
`,m=p+`
uniform sampler2D hud;
void main() {
  vec3 c = box4(vUv) + vec3(textureLod(hud, vUv, 0.0).r * 0.45);
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  fragColor = vec4(c * smoothstep(0.25, 1.6, l), 1.0);
}
`,h=`${p}void main() { fragColor = vec4(box4(vUv), 1.0); }
`,g=`${p}void main() { fragColor = blur(vUv, vec2(1.0, 0.0)); }
`,ee=`${p}void main() { fragColor = blur(vUv, vec2(0.0, 1.0)); }
`,_=c+u+`
float hash21(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

uniform sampler2D frameT;
uniform sampler2D hudT;
uniform sampler2D bloom1;
uniform sampler2D bloom2;

vec3 hdr(vec2 uv) {
  return textureLod(frameT, uv, 0.0).rgb
       + (textureLod(bloom1, uv, 0.0).rgb * 0.4
       + textureLod(bloom2, uv, 0.0).rgb * 0.75) * u.fx5.x;
}

void main() {
  // pass to the canvas: gl_FragCoord is y-up, flip it to WebGPU's y-down pixel position
  vec2 pos = vec2(gl_FragCoord.x, u.res.y - gl_FragCoord.y);
  float t = u.time.x;
  vec2 uv = vUv;

  // Glitch: on a hard snare, slices jump sideways and smear into blocks for a few frames.
  float g = u.fx.w;
  float r = hash21(vec2(floor(uv.y * 30.0), floor(t * 24.0)));
  if (r > 1.0 - 0.4 * g) {
    uv.x += (r - 0.5) * 0.1 * g;
    uv.y = mix(uv.y, (floor(uv.y * 18.0) + 0.5) / 18.0, g * 0.8);
  }

  // Tracking tear: a band rolling up the screen during build-ups.
  float band = fract(uv.y + t * 0.23);
  float inBand = smoothstep(0.0, 0.015, band) * (1.0 - smoothstep(0.04, 0.07, band)) * u.fx4.w;
  uv.x += inBand * (hash21(vec2(floor(uv.y * 240.0), floor(t * 30.0))) - 0.5) * 0.05;

  vec2 dir = uv - 0.5;
  float ca = u.fx.z * (0.35 + dot(dir, dir) * 3.0);
  vec3 col = vec3(hdr(uv + dir * ca).r, hdr(uv).g, hdr(uv - dir * ca).b);

  // Grade before the tone curve so highlights still burn out to white.
  col = 1.0 - exp(-col * u.tint.rgb * u.cam.w);

  // Palette grade (a duotone cast, like a filmed LED wall) and desaturation in build-ups.
  float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(col, mix(u.duoLo.rgb, u.duoHi.rgb, smoothstep(0.0, 1.0, luma)), u.duoLo.w);
  col = mix(col, vec3(luma), u.duoHi.w);
  col += vec3(inBand * 0.12);

  // Downbeats: a short inverted frame or a wash of the palette colour.
  col = mix(col, vec3(1.0) - col, u.fx3.z);
  col += u.fx4.rgb;

  // HUD: green = hatch that inverts what is under it, red = lines and labels (palette-tinted white).
  vec4 hud = textureLod(hudT, uv, 0.0);
  col = mix(col, vec3(1.0) - col, clamp(hud.g, 0.0, 1.0) * 0.8);
  col += hud.r * 0.95 * mix(vec3(1.0), u.duoHi.rgb, 0.3);
  col += vec3(u.fx2.w * 0.3);

  // LED wall: RGB sub-pixel columns and dark gaps between cells.
  float cell = u.fx2.z;
  vec2 lc = pos - floor(pos / cell) * cell;
  float ph = lc.x / cell;
  vec3 sub = vec3(
    0.5 + 0.5 * cos(6.2831853 * (ph - 0.1667)),
    0.5 + 0.5 * cos(6.2831853 * (ph - 0.5)),
    0.5 + 0.5 * cos(6.2831853 * (ph - 0.8333)));
  vec2 e = min(lc, vec2(cell) - lc) / cell;
  float gap = smoothstep(0.0, 0.2, min(e.x, e.y));
  vec3 mask = mix(vec3(0.42), vec3(1.0), sub) * mix(0.3, 1.0, gap) * 1.55;
  // hi-hats make single LED cells flicker
  float shimmer = 1.0 + u.fx3.w * (hash21(floor(pos / cell) + vec2(floor(t * 30.0) * 13.0, 0.0)) - 0.5);
  col = mix(col, col * mask * shimmer, u.tint.w);

  // Camera: vignette, a slow rolling refresh band, grain.
  float vig = smoothstep(1.25, 0.25, length(dir * vec2(1.6, 1.9)));
  col *= mix(0.45, 1.0, vig);
  col *= 1.0 - 0.06 * (0.5 + 0.5 * sin(uv.y * 5.0 - t * 1.3));
  col += vec3((hash21(pos + vec2(fract(t * 7.13) * 911.0, 0.0)) - 0.5) * 0.04);
  fragColor = vec4(clamp(col, vec3(0.0), vec3(1.0)), 1.0);
}
`,v=c+`
uniform sampler2D src;
uniform uint cellPx;

void main() {
  uvec2 id = uvec2(gl_FragCoord.xy);
  uvec2 dims = uvec2(textureSize(src, 0));
  uint c = cellPx;
  float s = 0.0;
  for (uint j = 0u; j < 4u; j++) {
    for (uint i = 0u; i < 4u; i++) {
      uvec2 p = uvec2(id.x * c + (i * c) / 4u + c / 8u, id.y * c + (j * c) / 4u + c / 8u);
      s += dot(texelFetch(src, ivec2(min(p, dims - 1u)), 0).rgb, vec3(0.2126, 0.7152, 0.0722));
    }
  }
  uint v = uint(clamp(s / 16.0, 0.0, 60.0) * 1000.0);
  // +0.1: exact whether the unorm conversion rounds (as GPUs do) or truncates
  fragColor = (vec4(uvec4(v, v >> 8u, v >> 16u, v >> 24u) & 255u) + 0.1) / 255.0;
}
`,y=[{name:`ultramarine`,bg:[.02,.08,.6],tint:[.95,.97,1.05],accent:[.7,.85,1],alt:[.45,.62,1],hot:[.92,.96,1],lo:[0,.03,.28],hi:[.92,.96,1],grade:.3},{name:`cobalt`,bg:[.004,.016,.07],tint:[.75,.95,1.1],accent:[.2,.85,1],alt:[.35,.5,1],hot:[.85,1,1],lo:[0,.02,.09],hi:[.78,1,1],grade:.45},{name:`violet`,bg:[.03,.008,.1],tint:[.95,.82,1.1],accent:[.72,.45,1],alt:[1,.35,.78],hot:[1,.9,1],lo:[.05,0,.13],hi:[1,.88,1],grade:.4},{name:`acid`,bg:[.006,.012,.004],tint:[.85,1.05,.7],accent:[.75,1,.2],alt:[.3,1,.6],hot:[.95,1,.85],lo:[0,.02,0],hi:[.92,1,.7],grade:.4},{name:`infrared`,bg:[.022,.006,.004],tint:[1.1,.8,.66],accent:[1,.42,.1],alt:[1,.16,.22],hot:[1,.95,.82],lo:[.07,0,0],hi:[1,.9,.76],grade:.4},{name:`mint`,bg:[.008,.022,.018],tint:[.72,1,.85],accent:[.45,1,.65],alt:[1,.55,.2],hot:[.9,1,.92],lo:[0,.03,.02],hi:[.85,1,.9],grade:.3},{name:`mono`,bg:[.02,.02,.024],tint:[1,1,1],accent:[.9,.92,1],alt:[1,.96,.82],hot:[1,1,1],lo:[0,0,0],hi:[1,1,1],grade:0}],b=[2,2,1.5,1,1,1,.75];function x(e,t=!1){let n=t?2:y.length,r=0;for(let t=0;t<n;t++)y[t].name!==e&&(r+=b[t]);let i=Math.random()*r;for(let t=0;t<n;t++)if(y[t].name!==e&&(i-=b[t])<=0)return y[t];return y[0]}function te(e,t,n){let r=(e,t)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n];return{name:t.name,bg:r(e.bg,t.bg),tint:r(e.tint,t.tint),accent:r(e.accent,t.accent),alt:r(e.alt,t.alt),hot:r(e.hot,t.hot),lo:r(e.lo,t.lo),hi:r(e.hi,t.hi),grade:e.grade+(t.grade-e.grade)*n}}var S=0,C=1,w=2;function ne(e,t,n){let r=(r,i,a)=>{let o=Math.cos(n),s=Math.sin(n),c=r*o-i*s,l=r*s+i*o,u=a,d=Math.cos(t),f=Math.sin(t),p=l*d-u*f,m=l*f+u*d;l=p,u=m;let h=Math.cos(e),g=Math.sin(e),ee=c*h+u*g,_=-c*g+u*h;return c=ee,u=_,[c,l,u]};return{u:r(1,0,0),v:r(0,1,0)}}var T=[{name:`drift`,beats:16,build:e=>{let t=Math.sin(e.phase*.21+e.seed*6),n=.5-e.local*.16,r=ne(.5+.07*t,-.1,.34),i=e.pulse*.1,a=t=>.035*Math.sin(e.phase*.6+t*2.1);return{planes:[{row:S,pos:[.3*e.ax+r.u[0]*n,.02+r.u[1]*n,-3.4+r.u[2]*n+i],yaw:.5+.07*t,pitch:-.1,roll:.34,h:.5*e.scale,intensity:1.15+.4*e.mid},{row:C,pos:[2.3*e.ax,1.35,-8.5],yaw:.55,pitch:0,roll:.35,h:.8*e.scale,intensity:.35}],blobs:[{x:-.4*e.ax+a(0),y:-.42+a(1),sx:.17*e.scale*(1+.3*e.kick),sy:.15*e.scale*(1+.3*e.kick),color:e.pal.accent,intensity:.8+.9*e.kick,round:.45,hard:.25},{x:-1.28*e.ax+a(2),y:.74+a(3),sx:.13*e.scale,sy:.12*e.scale,color:e.pal.hot,intensity:.8+.6*e.bass,round:.4,hard:.35},{x:-1.02*e.ax+a(4),y:.62+a(5),sx:.09*e.scale,sy:.085*e.scale,color:e.pal.alt,intensity:.7+.8*e.hat,round:.35,hard:.4}],ring:null,focus:3,dof:.16,trail:.72,drift:[3e-4,-2e-4],zoom:.999}}},{name:`count`,beats:8,build:e=>({planes:[{row:w,pos:[.05*Math.sin(e.phase*.17),-.05,-2.45+e.pulse*.12],yaw:.2*Math.sin(e.local*.31+e.seed*4),pitch:.06,roll:-.03,h:.95*e.scale,intensity:1.1+.3*e.mid},null],blobs:[{x:0,y:0,sx:1.1,sy:.65,color:e.pal.accent,intensity:.1+.15*e.bass,round:1,hard:0}],ring:null,focus:3,dof:.2,trail:.7,drift:[0,0],zoom:.998})},{name:`ritual`,beats:16,build:e=>{let t=-.62*e.ax,n=.04,r=[[-.14,.11],[-.03,.15],[-.15,-.04],[-.04,0],[.1,.1],[.03,-.14]],i=[e.bass,e.kick,e.mid,e.snare,e.hat,e.treble],a=e.scale*(1+.25*e.pulse);return{planes:[{row:S,pos:[.72*e.ax,-.05,-3.1+e.pulse*.1],yaw:.42+.05*Math.sin(e.phase*.2),pitch:-.06,roll:.22,h:.5*e.scale,intensity:1.1+.3*e.mid},null],blobs:[{x:t,y:n,sx:.32*e.scale,sy:.3*e.scale,color:e.pal.alt,intensity:.12+.2*e.bass,round:1,hard:0},...r.map(([r,o],s)=>({x:t+r*a+.008*Math.sin(e.phase*1.3+s),y:n+o*a,sx:.048*a,sy:.048*a,color:e.pal.hot,intensity:.55+.9*i[s],round:1,hard:.8}))],ring:null,focus:3,dof:.4,trail:.74,drift:[2e-4,0],zoom:.999}}},{name:`ticker`,beats:8,build:e=>{let t=.3*e.scale*e.aspect(S),n=2*t+3.2*e.ax;return{planes:[{row:S,pos:[t+1.6*e.ax-e.local*.55%n,.02,-2.4+e.pulse*.08],yaw:0,pitch:0,roll:0,h:.3*e.scale,intensity:1.3+.3*e.mid},null],blobs:[],ring:null,focus:3,dof:.05,trail:.8,drift:[0,0],zoom:1}}},{name:`blue`,beats:8,build:e=>{let t=1+.35*e.kick;return{planes:[{row:C,pos:[.85*e.ax,-.08,-3+e.pulse*.1],yaw:-.38,pitch:.05,roll:.06,h:.32*e.scale,intensity:1.15},null],blobs:[{x:-.2*e.ax,y:.05,sx:.2*e.scale*t,sy:.11*e.scale*t,color:e.pal.hot,intensity:.9+.5*e.bass,round:.95,hard:.6,rot:-.12}],ring:{x:-.2*e.ax,y:.05,hx:.36*e.scale*t,hy:.21*e.scale*t,radius:.21*e.scale*t,thickness:.005,color:e.pal.accent,intensity:.7},focus:3,dof:.2,trail:.7,drift:[0,0],zoom:.999}}},{name:`capsule`,beats:16,build:e=>({planes:[{row:S,pos:[.4*e.ax,-.06,-2.8+e.pulse*.1],yaw:.38+.06*Math.sin(e.phase*.25),pitch:.04,roll:-.08,h:.4*e.scale,intensity:1.2+.3*e.mid},null],blobs:[{x:-.72*e.ax,y:0,sx:.15*e.scale*(1+.3*e.kick),sy:.11*e.scale*(1+.3*e.kick),color:e.pal.hot,intensity:.8+.8*e.kick,round:.5,hard:.5}],ring:{x:-.18*e.ax,y:0,hx:.85*e.ax*e.scale,hy:.25*e.scale,radius:.25*e.scale,thickness:.007,color:e.pal.accent,intensity:1.1+.6*e.pulse},focus:3,dof:.3,trail:.72,drift:[2e-4,0],zoom:.999})},{name:`equalizer`,beats:16,build:e=>({planes:[{row:S,pos:[0,.66,-3.3+e.pulse*.1],yaw:.14*Math.sin(e.phase*.2),pitch:-.05,roll:0,h:.24*e.scale,intensity:1.1+.3*e.mid},null],blobs:[{x:0,y:-.25,sx:1.5*e.ax,sy:.45,color:e.pal.accent,intensity:.05+.12*e.bass,round:1,hard:0}],ring:null,focus:3,dof:.1,trail:.7,drift:[0,2e-4],zoom:1,eq:{amount:1,y:-.66,h:.95*e.scale,hw:1.5*e.ax}})},{name:`orbit`,beats:16,build:e=>{let t=.95*e.ax*e.scale,n=.42*e.scale,r=[];for(let i=0;i<8;i++){let a=e.phase*.5+i/8*Math.PI*2,o=Math.min(1.2,e.bands[i]),s=.75+.25*Math.sin(a),c=(.035+.08*o)*e.scale*s;r.push({x:Math.cos(a)*t,y:Math.sin(a)*n+.02,sx:c,sy:c,color:i%2?e.pal.alt:e.pal.accent,intensity:(.45+1.1*o)*s,round:i%3==0?.35:1,hard:.55})}let i=1+.12*e.kick;return{planes:[{row:S,pos:[0,0,-3+e.pulse*.12],yaw:.35*Math.sin(e.phase*.33),pitch:.08*Math.sin(e.phase*.21),roll:0,h:.36*e.scale,intensity:1.15+.3*e.mid},null],blobs:r,ring:{x:0,y:.02,hx:t*1.1*i,hy:n*i,radius:n*i,thickness:.004,color:e.pal.accent,intensity:.5+.9*e.kick},focus:3,dof:.12,trail:.78,drift:[0,0],zoom:.998}}}],re=[`elements`,`signal`,`my ritual`,`transmit`,`resonance`,`frequency`,`voltage`,`pulse`,`inner space`,`sequence`],ie=[`communication`,`transmission`,`synchronize`,`interference`];function ae(e){let t=[e?.title,e?.artist].filter(Boolean).join(` `).split(/[\s\-–—_/|,.:;()[\]]+/).map(e=>e.replace(/[^\p{L}\p{N}'&]/gu,``)).filter(e=>e.length>=2&&e.length<=14);return t.length?t.map(e=>e.toLowerCase()):re}function oe(e,t){if(!t)return e;let n=t*Math.PI/180,r=Math.cos(n),i=Math.sin(n),a=.299*e[0]+.587*e[1]+.114*e[2],o=.596*e[0]-.274*e[1]-.322*e[2],s=.211*e[0]-.523*e[1]+.312*e[2],c=o*r-s*i,l=o*i+s*r;return[Math.max(0,a+.956*c+.621*l),Math.max(0,a-.272*c-.647*l),Math.max(0,a-1.106*c+1.703*l)]}var se=200,ce=120,le=1300;function ue(e,t,n,r,i,a,o,s){let c=t*n,l=i;for(let t=0;t<4;t++){let t=0;for(let n=0;n<c;n++)e[n]>l&&t++;if(t<c*.22)break;l*=1.6}o.fill(0,0,c);let u=[],d=0;for(let i=0;i<c;i++){if(o[i]||e[i]<=l)continue;d++;let a=0,f=0;s[f++]=i,o[i]=d;let p=t,m=n,h=0,g=0;for(;a<f;){let r=s[a++],i=r%t,c=(r-i)/t;i<p&&(p=i),i>h&&(h=i),c<m&&(m=c),c>g&&(g=c),i>0&&!o[r-1]&&e[r-1]>l&&(o[r-1]=d,s[f++]=r-1),i<t-1&&!o[r+1]&&e[r+1]>l&&(o[r+1]=d,s[f++]=r+1),c>0&&!o[r-t]&&e[r-t]>l&&(o[r-t]=d,s[f++]=r-t),c<n-1&&!o[r+t]&&e[r+t]>l&&(o[r+t]=d,s[f++]=r+t)}let ee=f;if(ee<2||ee>c*.35)continue;let _=h-p+1,v=g-m+1,y=Math.min(8,Math.max(_>2.2*v&&_>=6?Math.round(_/(v*1.15)):1,Math.ceil(_/r))),b=Math.min(4,Math.ceil(v/r));for(let r=0;r<y*b;r++){let i=r%y,a=(r-i)/y;if(y*b>2&&(i+2*a)%3!=0)continue;let o=p+i*_/y,c=p+(i+1)*_/y,l=m+a*v/b,d=m+(a+1)*v/b,f=t,h=n,g=-1,x=-1,te=0,S=0,C=0,w=0;for(let n=0;n<ee;n++){let r=s[n],i=r%t;if(i<o||i>=c)continue;let a=(r-i)/t;if(a<l||a>=d)continue;let u=e[r];te+=u,S+=i*u,C+=a*u,w++,i<f&&(f=i),i>g&&(g=i),a<h&&(h=a),a>x&&(x=a)}w<2||u.push({x0:f,y0:h,x1:g+1,y1:x+1,cx:S/te+.5,cy:C/te+.5,score:te})}}u.sort((e,t)=>t.score-e.score);let f=[];for(let e of u){let t=e.x1-e.x0,n=e.y1-e.y0;if(f.some(r=>Math.hypot(r.cx-e.cx,r.cy-e.cy)<1.1*Math.max(t,n,r.x1-r.x0,r.y1-r.y0))||f.push(e),f.length>=a)break}return f}var de=260,et=3686400,E=2048,tt=1024,D=256,nt=7,rt=async({container:c,metadata:l})=>{let u=await r(c,`blobtracker`,{scene:{fs:d,textures:[`atlas`]},feedback:{fs:f,textures:[`cur`,`prev`]},down1:{fs:m,textures:[`src`,`hud`]},down:{fs:h,textures:[`src`]},blurH:{fs:g,textures:[`src`]},blurV:{fs:ee,textures:[`src`]},final:{fs:_,screen:!0,textures:[`frameT`,`hudT`,`bloom1`,`bloom2`]},detect:{fs:v,textures:[`src`]}},de);if(!u.ok)return u.notice;let{gl:p,canvas:b,prog:rt,ubo:it,passes:at}=u,ot=it.data,st=rt.detect.loc(`cellPx`),ct=new Uint32Array(24e3),O=[0,1].map(()=>({buf:p.createBuffer(),busy:!1,sync:null,gw:0,gh:0,cell:0,gen:0,seq:0})),k=p.createTexture();p.bindTexture(p.TEXTURE_2D,k),p.texStorage2D(p.TEXTURE_2D,nt,p.RGBA8,E,tt),i(p,`trilinear`);let lt=document.createElement(`canvas`);lt.width=E,lt.height=D;let ut=lt.getContext(`2d`,{willReadFrequently:!0}),dt=[E/4,E/4,E/4,E/4],en=[``,``,``,``],tn=!1,nn=`"Segoe UI", "SF Pro Display", "Helvetica Neue", Arial, sans-serif`;function A(e,t,n=!1){if(en[e]===t)return;en[e]=t;let r=ut;r.fillStyle=`#000`,r.fillRect(0,0,E,D);let i=n?214:164;r.font=`${n?700:800} ${i}px ${nn}`;let a=r.measureText(t).width;a>1960&&(i*=1960/a,r.font=`${n?700:800} ${i}px ${nn}`,a=r.measureText(t).width),r.fillStyle=`#fff`,r.textBaseline=`alphabetic`,r.fillText(t,44,D/2+i*(n?.36:.3)),dt[e]=Math.min(E,Math.ceil(a+88));let o=r.getImageData(0,0,E,D);p.bindTexture(p.TEXTURE_2D,k),p.texSubImage2D(p.TEXTURE_2D,0,0,e*D,E,D,p.RGBA,p.UNSIGNED_BYTE,o.data),tn=!0}let rn=e=>dt[e]/D,j=document.createElement(`canvas`),an=j.getContext(`2d`),on=document.createElement(`canvas`);on.width=on.height=11;{let e=on.getContext(`2d`);e.strokeStyle=`#0f0`,e.lineWidth=2,e.beginPath(),e.moveTo(-1,12),e.lineTo(12,-1),e.moveTo(-1,1),e.lineTo(1,-1),e.moveTo(10,12),e.lineTo(12,10),e.stroke()}let sn=an.createPattern(on,`repeat`),M=1,N=1,P=1,F=1,cn=1,I=1,L=1,R=1,ln=8,z=[],un,dn,er,B,tr,nr,rr,V=null,H,ir=new Int32Array(24e3),ar=new Int32Array(24e3),U=[],or=1,sr=0,cr=0;function lr(e,t,n,r){let i=r/cn,a=le*(1.15-.35*Math.min(1,Math.max(0,K)*3)),o=ue(e,t,n,Math.max(3,Math.round(F*.24/i)),a,7+Math.round(3*J),ir,ar).map(e=>({x0:e.x0*i,y0:e.y0*i,x1:e.x1*i,y1:e.y1*i,cx:e.cx*i,cy:e.cy*i,score:e.score})),s=new Set,c=Math.min(P,F)*.12;for(let e of o){let t=null,n=1/0;for(let r of U){if(s.has(r))continue;let i=Math.hypot(r.t.cx-e.cx,r.t.cy-e.cy);i<n&&i<c+(e.x1-e.x0)*.5&&(t=r,n=i)}if(t)t.t=e,t.age++,t.miss=0,s.add(t);else if(U.length<22){let t={id:or++,x0:e.x0,y0:e.y0,x1:e.x1,y1:e.y1,t:e,age:1,miss:0,scramble:0};U.push(t),s.add(t)}}for(let e=U.length-1;e>=0;e--){let t=U[e];s.has(t)||++t.miss>4&&U.splice(e,1)}}function ur(e){let t=O[0];t.busy&&(t=O[1]),t.busy||(at.draw(er,rt.detect,H.detect[e]),p.bindFramebuffer(p.READ_FRAMEBUFFER,er.fbo),p.bindBuffer(p.PIXEL_PACK_BUFFER,t.buf),p.bufferData(p.PIXEL_PACK_BUFFER,L*R*4,p.STREAM_READ),p.readPixels(0,0,L,R,p.RGBA,p.UNSIGNED_BYTE,0),p.bindBuffer(p.PIXEL_PACK_BUFFER,null),t.sync=p.fenceSync(p.SYNC_GPU_COMMANDS_COMPLETE,0),t.busy=!0,t.gw=L,t.gh=R,t.cell=ln,t.gen=sr,t.seq=++cr)}function dr(){let e=O[0].seq<=O[1].seq?0:1;for(let t=0;t<2;t++){let n=O[t^e];if(!n.busy||!n.sync)continue;let r=p.clientWaitSync(n.sync,0,0);if(r===p.TIMEOUT_EXPIRED||(p.deleteSync(n.sync),n.sync=null,n.busy=!1,r===p.WAIT_FAILED||n.gen!==sr))continue;let i=n.gw*n.gh;p.bindBuffer(p.PIXEL_PACK_BUFFER,n.buf),p.getBufferSubData(p.PIXEL_PACK_BUFFER,0,ct,0,i),p.bindBuffer(p.PIXEL_PACK_BUFFER,null),lr(ct,n.gw,n.gh,n.cell)}}let ei=ae(l),ti=0,ni=0,ri=0,ii=0,W=0,ai=0,oi=0,G=0,si=0,ci=0,li=0,ui=0,di=0,ea=Array(8).fill(0),ta=0,na=1,ra=0,ia=0,K=-1,q=0,aa=0,J=0,oa=0,sa=0,Y=0,ca=0,la=0,ua=1.8,X=new Float32Array(32),da=new Float32Array(32),Z=new Float32Array(32),eo=new Float32Array(32).fill(.3),to=y[0],no=y[0],ro=1,io=y.find(e=>e.name===new URLSearchParams(window.location.search).get(`palette`))??null,Q=0,ao=0,oo=Math.random(),so=6141,co=0,$=uo([...T.keys()]),lo=0;function uo(e){for(let t=e.length-1;t>0;t--){let n=Math.floor(Math.random()*(t+1));[e[t],e[n]]=[e[n],e[t]]}return e}let es=()=>String(so%1e4).padStart(4,`0`),ts=()=>ro>=1?no:te(to,no,ro);function ns(e,t){to=t?ts():e,no=e,ro=+!t}function rs(){let e=ei[ti%ei.length];return ti++,e}function is(e){Q=e,ao=0,ri=0,ii=0,ca=0,oo=Math.random();let t=T[e].name;ns(io??(t===`blue`?y[0]:x(no.name,t===`equalizer`)),!1),t===`count`&&A(w,es(),!0),t===`ticker`?A(S,ei===re?ie[Math.floor(Math.random()*ie.length)]:ei.slice(0,4).join(` `)):A(S,rs());let n=rs();A(C,t===`blue`?n.charAt(0).toUpperCase():n)}function as(){if(++lo>=$.length){let e=$[$.length-1];$=uo([...T.keys()]),$[0]===e&&$.push($.shift()),lo=0}is($[lo]),oi=.6}let os=new URLSearchParams(window.location.search),ss=T.findIndex(e=>e.name===os.get(`scene`));is(ss>=0?ss:$[0]);function cs(e,t,n,r,i){let a=ot,o=e=>oe(e,r);a.fill(0),a.set([M,N,1/M,1/N],0),a.set([n,W,G,si],4);let s=e.focus,c=e.planes[0];if(c){let e=ne(c.yaw,c.pitch,c.roll),t=.35*c.h*rn(c.row),n=n=>Math.hypot(c.pos[0]+n*e.u[0]*t,c.pos[1]+n*e.u[1]*t,c.pos[2]+n*e.u[2]*t);s=Math.min(n(-1),n(1))}let l=Math.min(1,Math.max(W,G*.6));ua=1.8*(1+.12*ta),a.set([ua,s,e.dof+.12*oa,1.05*(.85+.55*l)],8),a.set([...o(t.bg),0],12),a.set([...o(t.tint),1],16);let u=(e.trail+(.8-e.trail)*J*.6)**(i*60);a.set([u,e.zoom-W*.004-.005*J,.0016+.006*si+.003*W+.004*di+.004*J,ai],20);let d=Math.max(3,Math.min(10,Math.round(N/220)));a.set([e.drift[0],e.drift[1],d,oi],24);let f=.012*Math.sin(n*.9)+.006*Math.sin(n*2.3)+.0025*W*Math.sin(n*37)+.008*J*Math.sin(n*29),p=.01*Math.sin(n*.7+1)+.006*Math.cos(n*1.9)+.008*J*Math.cos(n*23);for(let t=0;t<2;t++){let n=e.planes[t],r=28+t*16;if(!n)continue;let i=ne(n.yaw,n.pitch,n.roll+ia),o=n.pos[2];a.set([n.pos[0]+f*-o,n.pos[1]+p*-o,o,n.intensity],r),a.set([...i.u,n.h*rn(n.row)],r+4),a.set([...i.v,n.h],r+8),a.set([0,n.row*D/tt,dt[n.row]/E,D/tt],r+12)}if(e.blobs.slice(0,8).forEach((e,t)=>{let n=60+t*12;a.set([e.x+f*1.8,e.y+p*1.8,e.sx,e.sy],n),a.set([...o(e.color),e.intensity],n+4),a.set([e.round,e.hard,e.rot??0,0],n+8)}),e.ring){let t=e.ring;a.set([t.x+f*1.8,t.y+p*1.8,t.hx,t.hy],156),a.set([...o(t.color),t.intensity],160),a.set([t.radius,t.thickness,0,0],164)}let m=Math.min(1,Math.max(0,(J-.5)*2.5));a.set([...o(t.lo),t.grade],168),a.set([...o(t.hi),.55*oa],172),a.set([J,m,sa,.4*Math.min(1,ci)],176);let h=o(t.accent);a.set([h[0]*Y,h[1]*Y,h[2]*Y,oa],180),a.set([.75+.35*Math.min(1,li),1+.3*Math.min(1,li),0,0],184),e.eq&&(a.set([e.eq.amount,e.eq.y+p*1.8,e.eq.h,e.eq.hw],188),a.set([...o(t.accent),1.4],192),a.set(X,196),a.set(da,228)),it.upload()}function ls(e){if(e[2]>-.05)return null;let t=e[0]/-e[2]*ua,n=e[1]/-e[2]*ua;return[P/2+t*F/2,F/2-n*F/2]}function us(e,t,n){let r=an;r.setTransform(1,0,0,1,0,0),r.globalCompositeOperation=`source-over`,r.globalAlpha=1,r.clearRect(0,0,j.width,j.height),r.setTransform(I,0,0,I,0,0),r.globalCompositeOperation=`lighter`,r.lineCap=`butt`;let i=e.planes[0];if(i&&(i.yaw!==0||i.roll!==0)){let e=ne(i.yaw,i.pitch,i.roll+ia),t=i.h*rn(i.row)*.5;for(let[n,a]of[[-1.7,.2],[2.1,.13],[-4.2,.08]]){let o=t=>[i.pos[0]+e.u[0]*t+e.v[0]*n*i.h,i.pos[1]+e.u[1]*t+e.v[1]*n*i.h,i.pos[2]+e.u[2]*t+e.v[2]*n*i.h],s=ls(o(-t)),c=ls(o(t));if(!s||!c)continue;let l=c[0]-s[0],u=c[1]-s[1],d=Math.hypot(l,u)||1,f=(P+F)*2;r.strokeStyle=`rgba(255,0,0,${a})`,r.lineWidth=1.2,r.beginPath(),r.moveTo(s[0]-l/d*f,s[1]-u/d*f),r.lineTo(c[0]+l/d*f,c[1]+u/d*f),r.stroke()}}let a=1-Math.exp(-t*16);for(let e of U)e.x0+=(e.t.x0-e.x0)*a,e.y0+=(e.t.y0-e.y0)*a,e.x1+=(e.t.x1-e.x1)*a,e.y1+=(e.t.y1-e.y1)*a,e.scramble=Math.max(0,e.scramble-t);let s=U.filter(e=>e.age>=3);for(n&&s.length&&(s[Math.floor(Math.random()*s.length)].scramble=.09);la>0&&s.length;la--)s[Math.floor(Math.random()*s.length)].scramble=.14;if(s.length>1){let e=[...s];e.sort((e,t)=>e.x0+e.x1-(t.x0+t.x1));let t=[e.shift()];for(;e.length;){let n=t[t.length-1],r=(n.x0+n.x1)/2,i=(n.y0+n.y1)/2,a=0,o=1/0;e.forEach((e,t)=>{let n=Math.hypot((e.x0+e.x1)/2-r,(e.y0+e.y1)/2-i);n<o&&(o=n,a=t)}),t.push(e.splice(a,1)[0])}let n=t.map(e=>[(e.x0+e.x1)/2,(e.y0+e.y1)/2]),i=(e,t)=>{let n=e[0]-t[0],r=e[1]-t[1],i=Math.hypot(n,r)||1,a=P+F;return[e[0]+n/i*a,e[1]+r/i*a]};r.strokeStyle=`rgba(255,0,0,${.7+.3*W})`,r.lineWidth=1.3,r.beginPath();let a=i(n[0],n[1]);r.moveTo(a[0],a[1]);for(let e of n)r.lineTo(e[0],e[1]);let o=i(n[n.length-1],n[n.length-2]);r.lineTo(o[0],o[1]),r.stroke()}let c=Math.round(Math.max(11,Math.min(20,F/44)));r.font=`500 ${c}px ui-monospace, "Cascadia Mono", "SF Mono", Consolas, monospace`,r.textBaseline=`bottom`;let l=3+Math.max(W,G*.6)*7+ta*6,u=[];for(let e of s){let t=Math.min(1,e.age/4)*(1-e.miss/5),n=Math.round(e.x0-l),i=Math.round(e.y0-l),a=Math.round(e.x1-e.x0+l*2),o=Math.round(e.y1-e.y0+l*2);r.globalAlpha=t,e.id%3!=0&&(sn.setTransform(new DOMMatrix().translateSelf(n,i)),r.fillStyle=sn,r.fillRect(n,i,a,o)),r.strokeStyle=`#f00`,r.lineWidth=1.3,r.strokeRect(n+.5,i+.5,a,o);let s=(e.x0+e.x1)/2,d=(e.y0+e.y1)/2,f=e.scramble>0?`x: ${Math.floor(Math.random()*1900)} y: ${Math.floor(Math.random()*1e3)}`:`x: ${Math.round(s)} y: ${Math.round(d)}`,p=n-c*.4,m=i-3,h=r.measureText(f).width;u.some(([e,t,n])=>p<e+n&&e<p+h&&Math.abs(t-m)<c)||(u.push([p,m,h,c]),r.fillStyle=`#f00`,r.fillText(f,p,m))}r.globalAlpha=1,o(p,V,j)}function ds(e){++ca%2?sa=Math.max(sa,.75*e):Y=Math.max(Y,.3*e),ca%2==0&&!io&&T[Q].name!==`blue`&&ns(x(no.name,T[Q].name===`equalizer`),!0)}function ec(t,r,i){let a=e=>Math.exp(-i/e),o=n(t);if(o){let n=e(t);W=Math.max(W,Math.min(1,n*r)),ta=Math.max(ta,Math.min(1,n*r)),so++,T[Q].name===`count`&&A(w,es(),!0),n>=.5&&(ao++,la=2,t.beat.isBeat&&t.beat.barBeat===0&&ds(n),ao===8&&T[Q].beats>=16&&A(S,rs()))}W*=a(.17),ta*=a(.12);let s=(e,t,n)=>e+(Math.min(1.5,t*r)-e)*(1-a(n));G=s(G,t.onsets.kick.envelope,.05),si=s(si,t.onsets.snare.envelope,.05),ci=s(ci,t.onsets.hat.envelope,.04),li=s(li,t.bands.bass,.12),ui=s(ui,t.bands.mid,.15),di=s(di,t.bands.treble,.1);let c=t.bands;[c.sub,c.bass,c.lowMid,c.mid,c.highMid,c.treble,t.onsets.kick.envelope,t.onsets.snare.envelope].forEach((e,t)=>{ea[t]=s(ea[t],e,.08)}),t.onsets.snare.hit&&(na=-na,ra=na*.06*Math.min(1,t.onsets.snare.strength*r)),ra*=a(.35),ia+=(ra-ia)*(1-a(.06));let l=t.silent?0:t.level.rms;K<0?l>0&&(K=q=l):(K+=(l-K)*(1-a(.3)),q+=(l-q)*(1-a(6)),aa+=i);let u=q>.01?Math.min(1,Math.max(0,(K/q-1.1)*3))*Math.min(1,Math.max(0,(aa-3)/3)):0;J+=(u-J)*(1-a(u>J?.15:.8));let d=+(!t.silent&&t.beat.confidence>=.3&&t.beat.strength<.35&&K>q*1.05);return oa+=(d-oa)*(1-a(1)),t.onsets.snare.hit&&t.beat.confidence>=.3&&t.onsets.snare.strength*r>.65-.25*J&&(ai=1),ai*=a(.07),oi*=a(.1),sa*=a(.08),Y*=a(.12),ro=Math.min(1,ro+i/.6),o}function tc(e,n,r){let i=e.spectrum({fftSize:1024,smoothing:.75}),a=1-Math.exp(-r/.12),o=1-Math.exp(-r/1.5),s=1-Math.exp(-r/2.5);for(let e=0;e<32;e++){let c=Math.floor(2*200**(e/32)),l=Math.max(c+1,Math.floor(2*200**((e+1)/32))),u=t(i,c,l)/255*(.9+e/60);Z[e]=u<Z[e]?u:Z[e]+(u-Z[e])*o,eo[e]=u>eo[e]?u:eo[e]+(u-eo[e])*s;let d=Math.max(.12,eo[e]-Z[e]),f=Math.min(1,Math.max(0,.08+(u-Z[e])/d*.92)*Math.min(1,u*3)*n);X[e]=f>X[e]?f:X[e]+(f-X[e])*a,da[e]=Math.max(X[e],da[e]-r*.45)}}return u.instance({resize:function(e,t,n){P=Math.max(1,e),F=Math.max(1,t);let r=n;P*F*r*r>et&&(r=Math.sqrt(et/(P*F))),cn=r,M=Math.max(2,Math.round(P*r)),N=Math.max(2,Math.round(F*r)),b.width=M,b.height=N,I=Math.min(r,1.5),j.width=Math.max(1,Math.round(P*I)),j.height=Math.max(1,Math.round(F*I)),ln=Math.max(Math.round(10*r),Math.ceil(M/se),Math.ceil(N/ce)),L=Math.ceil(M/ln),R=Math.ceil(N/ln),at.use(rt.detect),p.uniform1ui(st,ln);for(let e of z)s(p,e);z=[];let o=(e,t)=>{let n=a(p,e,t,`rgba16f`);return z.push(n),n};un=o(M,N),dn=[o(M,N),o(M,N)],B=o(Math.ceil(M/4),Math.ceil(N/4)),tr=o(Math.ceil(M/4),Math.ceil(N/4)),nr=o(Math.ceil(M/16),Math.ceil(N/16)),rr=o(Math.ceil(M/16),Math.ceil(N/16)),er=a(p,L,R,`rgba8`,`nearest`),z.push(er),V&&p.deleteTexture(V),V=p.createTexture(),p.bindTexture(p.TEXTURE_2D,V),p.texStorage2D(p.TEXTURE_2D,1,p.RGBA8,j.width,j.height),i(p,`linear`);let c=dn.map(e=>e.tex);H={scene:[k],feedback:[0,1].map(e=>[un.tex,c[1-e]]),down1:[0,1].map(e=>[c[e],V]),blurH1:[B.tex],blurV1:[tr.tex],down2:[B.tex],blurH2:[nr.tex],blurV2:[rr.tex],final:[0,1].map(e=>[c[e],V,B.tex,nr.tex]),detect:[0,1].map(e=>[c[e]])},U.length=0,sr++},metadata(e){ei=ae(e),ti=0},frame({audio:e,settings:t,dt:n,time:r}){dr();let i=t.sensitivity;ec(e,i,n);let a=e.onsets.hat.hit,o=e.silent?0:Math.min(1,e.level.rms*i*2),s=t.speed*(.35+o);ni+=n*s,ri+=n*s,ii+=n;let c=T[Q];ss<0&&(ao>=c.beats||ii>16/Math.max(.3,t.speed))&&as();let l=ts(),u=T[Q].build({phase:ni,local:ri,pulse:W,kick:G,snare:si,hat:ci,bass:li,mid:ui,treble:di,seed:oo,ax:Math.min(1,P/F/1.78),scale:t.scale,bands:ea,pal:l,aspect:rn});u.eq&&tc(e,i,n),cs(u,l,r,t.hueShift,n),us(u,n,a);let d=at,f=rt,m=1-co;tn&&=(p.bindTexture(p.TEXTURE_2D,k),p.generateMipmap(p.TEXTURE_2D),!1),d.draw(un,f.scene,H.scene),d.draw(dn[m],f.feedback,H.feedback[m]),ur(m),d.draw(B,f.down1,H.down1[m]),d.draw(tr,f.blurH,H.blurH1),d.draw(B,f.blurV,H.blurV1),d.draw(nr,f.down,H.down2),d.draw(rr,f.blurH,H.blurH2),d.draw(nr,f.blurV,H.blurV2),d.draw(null,f.final,H.final[m]),co=m},dispose(){for(let e of z)s(p,e);p.deleteTexture(k),V&&p.deleteTexture(V);for(let e of O)e.sync&&p.deleteSync(e.sync),p.deleteBuffer(e.buf)}})};l(`scene`,`Scene`,T.map(e=>e.name)),l(`palette`,`Colors`,y.map(e=>e.name));export{rt as default};