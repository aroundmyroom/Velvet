import{a as e,n as t,o as n,r,s as i,t as a}from"./cinema-CYfDaXch.js";import{a as o}from"./film-qzTn23sL.js";import{a as s,i as c,o as l,t as u}from"./score-DsLvD03Q.js";import{n as d}from"./vuNeedle-CWyb2MFi.js";import{a as f,i as p,t as m}from"./webgl2-dIQP40bx.js";import{t as h}from"./options-B0yfKLTx.js";var g=[1,.85,.72,.6,.5],_=1.36,v=.9,y=-1.34,b=2.6,x=[[0,-44],[10,-37.5],[31.6,-26.5],[44.7,-17],[56.2,-7.5],[70.8,2.5],[89.1,12.5],[100,17.5],[141.3,29.5],[177.8,38],[195,42]],S=.66,C=x[x.length-1][0];function w(e){let t=1;for(;t<x.length-1&&e>x[t][0];)t++;let[n,r]=x[t-1],[i,a]=x[t];return s(r,a,c((e-n)/(i-n)))*Math.PI/180}var T=1.22,E={0:{w:T,s:[[.24,T/2,0,T,0,T,1,0,1,0,0,T/2,0]]},1:{w:.42,s:[[0,0,.3,.4,0,.4,1]]},2:{w:T,s:[[.2,0,.24,0,0,T,0,T,.52,0,.52,0,1,T,1]]},3:{w:T,s:[[.2,0,.22,0,0,T,0,T,.48,.4,.48],[.2,.4,.48,T,.48,T,1,0,1,0,.78]]},5:{w:T,s:[[.02,T,0,.03,0,.03,.42,.3,.42],[.22,.03,.42,T,.42,T,1,0,1,0,.8]]},7:{w:T,s:[[.03,0,0,T,0,.4,1]]},"-":{w:.9,s:[[0,0,.5,.9,.5]]},"+":{w:1.1,s:[[0,0,.5,1.1,.5],[0,.55,-.05,.55,1.05]]},E:{w:1.1,s:[[0,1.1,0,0,0,0,1,1.1,1],[0,0,.5,.95,.5]]},F:{w:1.1,s:[[0,1.1,0,0,0,0,1],[0,0,.5,.95,.5]]},G:{w:T,s:[[.22,T,.22,T,0,0,0,0,1,T,1,T,.54,.65,.54]]},H:{w:T,s:[[0,0,0,0,1],[0,T,0,T,1],[0,0,.5,T,.5]]},I:{w:.1,s:[[0,.05,0,.05,1]]},L:{w:1.05,s:[[0,0,0,0,1,1.05,1]]},R:{w:T,s:[[.2,0,1,0,0,T,0,T,.56,0,.56],[0,.65,.56,T,1]]},T:{w:1.15,s:[[0,0,0,1.15,0],[0,.575,0,.575,1]]},U:{w:1.3,s:[[.26,0,0,0,1,1.3,1,1.3,0]]},V:{w:1.4,s:[[0,0,0,.62,1,.78,1,1.4,0]]}},D=2048,O=Math.round(D*v/_);function k(){let e=document.createElement(`canvas`);e.width=D,e.height=1515;let t=e.getContext(`2d`);t.fillStyle=`#000`,t.fillRect(0,0,e.width,e.height);let n=`#f00`,r=`#0f0`;function i(e,n,r,i,a,o=.36){let s=[...e].reduce((e,t)=>e+E[t].w+o,-o);t.save(),t.translate(n,r),t.scale(i,i),t.translate(-s/2,-.5),t.lineWidth=a,t.lineCap=`butt`,t.lineJoin=`miter`;for(let n of e){for(let[e,...r]of E[n].s){t.beginPath(),t.moveTo(r[0],r[1]);for(let n=2;n<r.length-2;n+=2)t.arcTo(r[n],r[n+1],r[n+2],r[n+3],e);t.lineTo(r[r.length-2],r[r.length-1]),t.stroke()}t.translate(E[n].w+o,0)}t.restore()}t.save();let a=D/(2*_);t.translate(D/2,O/2),t.scale(a,a);let o=-2.5100000000000002,s=e=>{let t=Math.sin(e),n=Math.cos(e),r=1.1700000000000002,i=r*n,a=-i+Math.sqrt(i*i-r*r+b*b);return{x:t*a,y:y+n*a,s:t,c:n}},c=(e,n,r)=>{let i=s(e),a=s(n);t.strokeStyle=r,t.lineWidth=.038,t.beginPath(),t.arc(0,2.5100000000000002,b,Math.atan2(-(i.y-o),i.x),Math.atan2(-(a.y-o),a.x)),t.stroke()},l=w(100);c(w(0),l-.018,n),c(l-.006,w(C),r);for(let[e,a]of[[`20`,10],[`10`,31.6],[`7`,44.7],[`5`,56.2],[`3`,70.8],[`1`,89.1],[`0`,100],[`3`,141.3],[`5`,177.8]]){let o=a>=100,c=a>170,l=s(w(a)),u=c?.15:.145;t.fillStyle=t.strokeStyle=o?r:n,t.lineWidth=c?.045:.017,t.beginPath(),t.moveTo(l.x,-l.y),t.lineTo(l.x+l.s*u,-(l.y+l.c*u)),t.stroke();let d=e===`1`?-.012:e===`0`?.03:0;i(e,l.x+l.s*.255+d,-(l.y+l.c*.255),.082,o?.15:.2)}for(let e of[0,30,50,70,100]){let r=s(w(e)),a=e?.125:.14;t.strokeStyle=n,t.globalAlpha=.72,i(String(e),r.x-r.s*a-(e===100?.03:0),-(r.y-r.c*a),.064,.14),t.globalAlpha=1}t.strokeStyle=n;let u=s(w(10)),d=s(w(177.8));return i(`-`,u.x-.245,-(u.y+.075),.085,.17),t.strokeStyle=r,i(`+`,d.x+.235,-(d.y+.065),.085,.16),t.strokeStyle=n,i(`VU`,0,.31,.125,.23,.6),t.restore(),t.strokeStyle=`#fff`,i(`LEFT`,D/4,1435,70,.15,.55),i(`RIGHT`,D*3/4,1435,70,.15,.55),e}var{glsl:A,offset:j,floats:M,film:N}=n({meter:2,lamp:2,tint:4,front:1}),P=e=>e.toFixed(4),F=m+A+`
uniform sampler2D printT, noiseT;
const vec2 H = vec2(${P(_)}, ${P(v)});
const float D = ${P(.34)}, PIVOT = ${P(y)}, REACH = ${P(1.66)};
const vec2 PEAK = vec2(0.63, -0.115);
const vec2 LABEL = vec2(${P(1435/1515)}, ${P(76.8/1515)}); // middle and half height on the sheet
vec2 gradX, gradY; // of a point on the dial, for the print

float box(vec2 p, vec2 h, float r) { vec2 q = abs(p) - h + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }

/** The light of the lamp on the paper. It has one colour: close by, the film turns it into cream. */
vec3 glow(vec2 p, vec4 lamp) {
  vec2 q = (p - vec2(0.14, -0.82)) * vec2(0.62, 1.0);
  float d2 = dot(q, q);
  return mix(u.tint[1].rgb, u.tint[0].rgb, exp(-0.95 * d2)) * lamp.x * (0.50 + 2.5 * exp(-2.1 * d2));
}

/** What passes through black: next to nothing, also where the lamp is brightest. */
vec3 dark(vec3 light) { return light * vec3(0.018, 0.024, 0.036) / (1.0 + 2.5 * max(light.r, max(light.g, light.b))); }

vec2 ink(vec2 p, float blur) {
  vec2 k = vec2(0.5 / H.x, -0.5 / H.y * ${P(O/1515)});
  vec2 at = vec2(p.x * k.x + 0.5, clamp(0.5 - p.y * 0.5 / H.y, 0.001, 0.997) * ${P(O/1515)});
  return textureGrad(printT, at, (gradX + vec2(blur, 0.0)) * k, (gradY + vec2(0.0, blur)) * k).rg;
}

/** Distance to the line of the needle, and the distance from the pivot. */
vec2 along(vec2 p, float angle) {
  vec2 e = vec2(sin(angle), cos(angle)), q = p - vec2(0.0, PIVOT);
  return vec2(q.x * e.y - q.y * e.x, dot(q, e));
}
/** Coverage of a line that swept over an angle while the shutter was open. */
float swept(vec2 a, float width, float soft, float sweep) {
  float wide = 0.5 * width, reach = 0.5 * abs(sweep) * max(a.y, 0.0);
  float s = soft + reach;
  return smoothstep(wide + s, wide - s * 0.6, abs(a.x)) * min(1.0, (width + soft) / (width + soft + 1.7 * reach));
}

vec3 dial(vec2 p, vec4 meter, vec4 lamp, float px, float blur) {
  vec4 n = texture(noiseT, p * 0.31), fine = texture(noiseT, p * 2.7 + 0.37);
  vec3 light = glow(p, lamp);
  // paper: a little uneven, with dust on it
  vec3 col = light * (0.93 + 0.10 * n.r + 0.035 * (fine.g - 0.5));
  col *= 1.0 - 0.5 * smoothstep(0.93, 0.985, texture(noiseT, p * 1.13 + 0.71).b * (0.62 + 0.38 * fine.a));
  vec2 i = ink(p, blur);
  // the lamp shines through the red ink, hardly through the black
  col = mix(col, light * u.tint[2].rgb, i.g * 0.96);
  col = mix(col, dark(light), i.r);
  // the shadow of the needle runs on where the needle ends
  vec2 a = along(p - vec2(0.012, 0.0), meter.z + 0.012);
  float rise = sat((a.y - 0.7) / 1.2);
  float shade = swept(a, 0.016 + 0.012 * rise, max(px, blur) + 0.007 + 0.020 * rise, meter.w);
  col *= 1.0 - 0.42 * shade * smoothstep(2.12, 1.45, a.y);
  // the red lamp
  float r = length(p - PEAK), w = max(px, blur) + 0.003;
  float disc = smoothstep(0.045 + w, 0.045 - w, r);
  col = mix(col, light * u.tint[2].rgb, disc * 0.96);
  vec3 red = u.tint[3].rgb * lamp.y;
  col = mix(col, red * 3.6 + vec3(0.5, 0.16, 0.05) * lamp.y * exp(-2600.0 * r * r), disc * sat(lamp.y * 1.6));
  col += red * (0.9 * exp(-16.0 * r) + 0.12 * exp(-4.0 * r)) * (1.0 - disc);
  col *= 1.0 - vec3(0.0, 0.55, 0.55) * sat(lamp.y) * exp(-9.0 * r) * (1.0 - disc) * step(u.tint[0].b, u.tint[0].r);
  // the walls keep the light from the edges
  vec2 e = H - abs(p);
  return col * (0.72 + 0.28 * smoothstep(0.0, 0.16, min(e.x, e.y)));
}

/** A window: what a ray sees that enters the box at p. */
vec3 window(vec2 p, vec3 d, vec4 meter, vec4 lamp, float px, float blur) {
  vec2 s = d.xy / -d.z, q = p + s * D, over = abs(q) - H;
  float out1 = max(over.x, over.y);
  vec3 col = vec3(0.0);
  if (out1 < px) col = dial(q, meter, lamp, px, blur);
  if (out1 > -px) {
    // the wall is a brushed mirror: it shows the dial upside down, in streaks
    vec2 m = mix(q, 2.0 * H * sign(q) - q, step(0.0, over));
    bool side = over.x > over.y;
    float hit = side ? (H.x - sign(s.x) * p.x) / max(abs(s.x), 1e-4) : (H.y - sign(s.y) * p.y) / max(abs(s.y), 1e-4);
    float deep = sat(hit / D), run = side ? p.y + s.y * hit : p.x + s.x * hit;
    vec4 streak = texture(noiseT, vec2(run * 0.10, deep * 0.55 + (side ? 0.3 : 0.0)));
    vec3 wall = glow(m, lamp) * (0.30 + 0.75 * streak.r * streak.g + 0.40 * exp(-sq((deep - 0.30) / 0.10)) + 0.25 * exp(-sq((deep - 0.72) / 0.07)));
    wall *= 1.0 - 0.5 * max(ink(m, 0.03).r, 0.0);
    wall *= 0.35 + 0.65 * smoothstep(1.0, 0.9, deep);
    col = mix(col, wall, smoothstep(-px, px, out1));
  }
  // the needle, above the paper
  vec2 n = p + s * (D - 0.09);
  if (max(abs(n.x) - H.x, abs(n.y) - H.y) < 0.0) {
    vec2 a = along(n, meter.z);
    float soft = max(px, blur * 0.7) * 0.9;
    float needle = swept(a, mix(0.022, 0.015, sat(a.y / REACH)), soft, meter.w) * smoothstep(REACH + soft, REACH - soft, a.y);
    col = mix(col, dark(glow(n, lamp)), needle);
  }
  // the cover over the movement stands in front of the lamp
  vec2 c = p + s * (D - 0.2);
  float slope = (abs(c.x) - 0.66 + (c.y + 0.6) * 0.9) * 0.743, top = c.y + 0.6 - 0.006 * texture(noiseT, c * vec2(0.6, 0.0)).r;
  float cover = max(slope, top), soft = max(px, blur) + 0.007;
  vec3 warm = glow(c, lamp);
  vec3 black = dark(warm) * (0.5 + 0.8 * smoothstep(-0.32, 0.0, c.y + 0.6)) + warm * 0.20 * exp(-abs(cover) / 0.010);
  col += warm * 0.35 * exp(-max(cover, 0.0) * 16.0) * smoothstep(-soft, soft, cover);
  col = mix(black, col, smoothstep(-soft, soft, cover));
  return col;
}

/** Two soft boxes in a dark studio, for everything that is polished. */
float studio(vec3 r, float soft) {
  vec2 q = r.xy / max(r.z, 0.05);
  float a = box(q - vec2(-0.75, 1.05), vec2(0.5, 0.20), 0.02), b = box(q - vec2(1.35, 0.55), vec2(0.10, 0.55), 0.02);
  return r.z < 0.05 ? 0.0 : smoothstep(soft, -soft, a) + 0.6 * smoothstep(soft, -soft, b);
}

void main() {
  vec2 s = plane(vUv);
  vec3 o = u.cam.xyz, d = viewRay(s);
  float unit = 2.0 / (u.cam.w * u.res.y), start = 0.0, gloss = 1.0, soft = 0.0;
  bool mirrored = false;

  // the table: a black mirror that gets softer with the distance to what it shows
  float t = d.y < -1e-4 ? (u.front.y - o.y) / d.y : 1e5;
  vec3 table = o + d * t;
  if (table.z > 0.0 && t < 1e4) {
    mirrored = true;
    start = t;
    vec4 n = texture(noiseT, table.xz * 0.23);
    float graze = sat(-normalize(d).y);
    gloss = (0.05 + 0.6 * pow(1.0 - graze, 4.0)) * (0.82 + 0.3 * n.r);
    o = table;
    d.y = -d.y;
    d.x += (n.g - 0.5) * 0.004;
  }
  float k = d.z < -1e-3 ? -o.z / d.z : 1e4;
  vec3 p = o + d * k, v = normalize(d);
  float depth = start + k, px = unit * depth;
  vec2 far = p.xy + d.xy / max(-d.z, 1e-3) * D;
  gradX = dFdx(far); gradY = dFdy(far);
  if (mirrored) soft = 0.006 + 0.11 * max(p.y - u.front.y, 0.0);
  // the edge of the table is a cut in the picture: no derivatives there
  float limit = px * 6.0;
  gradX = clamp(gradX, -limit, limit); gradY = clamp(gradY, -limit, limit);

  int i = distance(p.xy, u.meter[0].xy) < distance(p.xy, u.meter[1].xy) ? 0 : 1;
  vec4 meter = u.meter[i], lamp = u.lamp[i];
  vec2 q = p.xy - meter.xy;
  float e = max(px, soft), w = box(q, H, 0.05);

  // --- the front: black lacquer that catches a little of the light from the window
  vec4 brushed = texture(noiseT, vec2(p.x * 0.05, p.y * 1.3));
  vec2 near = clamp(q, -H, H);
  vec3 edgeLight = glow(near, lamp);
  vec3 r = reflect(v, vec3(0.0, 0.0, 1.0));
  vec3 col = vec3(0.0022) + edgeLight * 0.004 * exp(-1.6 * max(w, 0.0)) * (0.6 + 0.8 * brushed.r);
  col += vec3(1.0, 0.93, 0.85) * 0.010 * studio(r, 0.12);
  // the name of the channel below the window
  vec2 l = (q - vec2(0.0, -H.y - 0.155)) / vec2(0.55, 0.11);
  if (max(abs(l.x), abs(l.y)) < 1.0) {
    vec2 dk = vec2(0.24 / 0.55, -LABEL.y / 0.11);
    vec2 at = vec2(i == 0 ? 0.25 : 0.75, LABEL.x) + l * vec2(0.24, -LABEL.y);
    col += (u.tint[1].rgb * lamp.x * 0.42) * textureGrad(printT, at, (gradX + vec2(soft, 0.0)) * dk, (gradY + vec2(0.0, soft)) * dk).b;
  }
  // the frame of the window: black metal. Only the part above the glass looks down at the lamp
  float sideways = smoothstep(-0.02, 0.02, (abs(q.x) - H.x) - (abs(q.y) - H.y));
  vec4 grain = texture(noiseT, sideways > 0.5 ? vec2(q.y * 0.12, w * 2.6) : vec2(q.x * 0.12, w * 2.6 + 0.5));
  float lip = smoothstep(0.105 + e, 0.105 - e, w), chamfer = smoothstep(0.062 + e, 0.062 - e, w);
  vec3 frame = vec3(0.0035) + vec3(0.02) * exp(-sq((w - 0.1) / (0.003 + e))) * sat(q.y);
  col = mix(col, frame, lip);
  float above = smoothstep(-0.03, 0.03, (q.y - H.y) - (abs(q.x) - H.x)), below = smoothstep(-0.03, 0.03, (-q.y - H.y) - (abs(q.x) - H.x));
  vec3 metal = vec3(0.004) + edgeLight * mix(mix(0.022, 0.006, below), 0.075, above) * (0.35 + 1.3 * grain.r * grain.g);
  col = mix(col, metal, chamfer);

  // --- the window
  float blur = soft + (u.lens.y > 0.0 ? 0.0 : 0.0005);
  if (w < e) {
    vec3 seen = window(q, d, meter, lamp, e, blur);
    // the glass: a sheen, prints of fingers and dust in the light of the lamp
    vec4 smear = texture(noiseT, q * vec2(0.21, 0.27) + float(i) * 0.37), dust = texture(noiseT, q * 3.1 + float(i) * 0.21);
    vec3 n = normalize(vec3((smear.xy - 0.5) * 0.012 + q * 0.012, 1.0));
    float facing = sat(-dot(v, n)), fresnel = 0.045 + 0.955 * pow(1.0 - facing, 5.0);
    seen *= 1.0 - fresnel;
    seen += vec3(1.0, 0.94, 0.87) * studio(reflect(v, n), 0.05) * fresnel * 0.75;
    vec3 veil = glow(q * 0.7, lamp);
    seen += veil * (0.003 + 0.005 * smoothstep(0.45, 1.0, smear.b) + 0.10 * smoothstep(0.955, 1.0, dust.r * (0.7 + 0.3 * smear.a)));
    col = mix(col, seen, smoothstep(e, -e, w));
  }

  // --- the end of the front, and the dark behind it
  vec2 c = vec2(0.0, 0.5 * (u.front.y + u.front.z));
  float body = box(p.xy - c, vec2(u.front.x, u.front.z - c.y), 0.05);
  col += (edgeLight * 0.05 + 0.03) * exp(-sq((body + 0.012) / (0.004 + e))) * step(u.front.y + 0.06, p.y);
  float haze = exp(-1.1 * max(body, 0.0));
  col = mix(col, edgeLight * 0.010 * haze + 0.0006, smoothstep(-e, e, body));
  col *= gloss;
  if (mirrored) col += vec3(0.0010) + u.tint[1].rgb * 0.0035 * lamp.x;

  float coc = u.lens.y > 0.0 ? min(u.lens.y * abs(1.0 - u.lens.x / (depth + D * (w < 0.0 ? 1.0 : 0.0))), 0.03) : 0.0;
  fragColor = vec4(min(col, vec3(30.0)), coc);
}
`,I={amber:{near:[1,.245,.062],far:[1,.19,.052],ink:[.7,.31,.14],peak:[1,.05,.01]},ice:{near:[.14,.44,1],far:[.05,.26,1],ink:[2.6,.32,.34],peak:[1,.05,.03]},mint:{near:[.26,1,.3],far:[.1,.85,.24],ink:[3.2,.3,.25],peak:[1,.06,.01]},rose:{near:[1,.16,.22],far:[1,.055,.14],ink:[.45,.3,.95],peak:[1,.03,.06]}},L=[{name:`pair`,on:`both`,eye:[0,.22,9],aim:[0,-.1],span:6.15,sway:.5},{name:`slant`,on:`both`,eye:[-3.9,.75,5.6],aim:[-.35,-.12],span:6.3,aperture:.03,roll:-.02,sway:.5},{name:`low`,on:`both`,eye:[2.7,-.72,5.4],aim:[.3,-.12],span:6.3,aperture:.028,sway:.6},{name:`left`,on:0,eye:[.25,.12,6],aim:[0,-.02],span:3.55,sway:.4},{name:`right`,on:1,eye:[-.25,.12,6],aim:[0,-.02],span:3.55,sway:.4},{name:`macro`,on:`any`,eye:[.1,-.05,4.6],aim:[.26,-.1],span:2.55,sway:.3}],R=async({container:n})=>{let s=await f(n,`vumeter3d`,{...N,meter:{fs:F,textures:[`printT`,`noiseT`]}},M);if(!s.ok)return s.notice;let{gl:m,canvas:h,prog:y,ubo:b,passes:x}=s,T=b.data,E=e(m),D=a(m,h,x,y,{scales:g}),O=m.createTexture();m.bindTexture(m.TEXTURE_2D,O),m.texImage2D(m.TEXTURE_2D,0,m.RGBA8,m.RGBA,m.UNSIGNED_BYTE,k()),m.generateMipmap(m.TEXTURE_2D),p(m,`trilinear`);let A=m.getExtension(`EXT_texture_filter_anisotropic`);A&&m.texParameteri(m.TEXTURE_2D,A.TEXTURE_MAX_ANISOTROPY_EXT,8);let P=new URLSearchParams(window.location.search),R=t(L,P,{beats:32,seconds:20,drop:[`pair`,`pair`,`slant`]}),{look:z}=r(I,P),B=new u,V=w(0),H=[0,1].map(()=>({needle:new d(C),angle:V,red:0})),U=Math.random()*100,W=0,G=0,K=0,q=(e,t,n,r,i,a=0)=>{T.set([t,n,r,i],j[e]+a*4)};return s.instance({camera:R.views,resize:D.resize,frame({audio:e,settings:t,dt:n,time:r}){let a=B;D.adapt(n,r),a.update(e,n,t.sensitivity,t.speed,!1),R.advance(a)&&(W=1-W);let s=R.shot,u=e.stereo(),d=0;H.forEach((r,i)=>{let o=r.needle.update(i?u.right:u.left,e.silent?0:t.sensitivity,t.speed*.85,n),s=w(o),l=s-r.angle;r.angle=s;let f=c(o/100);d+=.5*o,r.red=Math.max(c((o-104)/14),a.strike>.3?a.strike*c(f*1.4):0,r.red*Math.exp(-n/.12));let p=c(l/Math.max(n,.001)/90,-.2,.2);T[j.meter+i*4+2]=s,T[j.meter+i*4+3]=p}),K+=(d-K)*(1-Math.exp(-n/1.2));let f=l((d-80)/60)*(.35+.65*c((d-K)/22+.15));G+=(f-G)*(1-Math.exp(-n/(f>G?.05:.16))),H.forEach((e,t)=>q(`lamp`,S*(1-.42*G),e.red,0,0,t));let p=h.width/h.height,m=p<1,g=m?0:1.53,C=m?1.1600000000000001:0;T.set([-g,C],j.meter),T.set([g,-C],j.meter+4),q(`front`,g+_+.22,-C-v-.27,C+v+.2,0),U+=a.step*(.2+.12*a.level);let k=s.on===`both`?-1:s.on===`any`?W:s.on,A=k<0?0:k?g:-g,M=k<0?0:k?-C:C,N=s.sway??0,P=[A+s.eye[0]+N*Math.sin(U),M+s.eye[1]+.22*N*Math.sin(U*.73+1),s.eye[2]*(k<0&&m?.8:1)],F=[A+s.aim[0]+.05*N*Math.sin(U*.9),M+s.aim[1],0],I=Math.hypot(P[0]-F[0],P[1]-F[1],P[2]),L=k<0&&m?3.3:s.span,V=k<0?m?4.6:2.6:L*.58,J=2*I*Math.min(p/L,1/V),Y=t.scale<1?t.scale:1+(t.scale-1)*.6;i(T,j,{eye:P,aim:F,focal:J*Y,roll:(s.roll??0)+.006*Math.sin(U*.6)});let X=([e,t,n])=>[e,t*(1-.15*G),n*(1-.25*G)],Z=e=>o(e,t.hueShift);q(`res`,h.width,h.height,p,r%1e3),T.set([1,1,1,1.75],j.colA),T.set([1,1,1,.025],j.colB),q(`lens`,I,s.aperture??0,.02,.035),q(`fx`,0,0,1,0),q(`jit`,0,0,0,r%61),[X(Z(z.near)),X(Z(z.far)),z.ink,Z(z.peak)].forEach((e,t)=>T.set([...e,1],j.tint+t*4)),b.upload(),x.draw(D.pic,y.meter,[O,E]),D.finish(!!s.aperture)},dispose(){D.dispose(),m.deleteTexture(O),m.deleteTexture(E)}})};h(`look`,`Look`,Object.keys(I),{standard:Object.keys(I)[0]});export{R as default};