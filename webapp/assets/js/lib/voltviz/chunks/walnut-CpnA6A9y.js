import{i as e,n as t,r as n,t as r}from"./webgl2-dIQP40bx.js";import{i,n as a,r as o,t as s}from"./film-qzTn23sL.js";import{a as c,i as l}from"./score-DsLvD03Q.js";import{s as u}from"./cinema-CYfDaXch.js";var d=class{constructor(e,t,n=.36){this.fall=t,this.hold=n,this.value=new Float32Array(e),this.low=new Float32Array(e).fill(1),this.high=new Float32Array(e)}update(e,t,n){let r=Math.exp(-n/5),i=Math.exp(-n/3),a=Math.exp(-n/this.fall);for(let n=0;n<t;n++){let o=0;for(let r=0;r<4;r++)o=Math.max(o,e.at(.015+(n+r/4)/t*.85));let s=this.high[n]=Math.max(o,c(o,this.high[n],r)),u=this.low[n]=Math.min(o,c(o,this.low[n],i)),d=l((o-u)/Math.max(s-u,.12));this.value[n]=Math.max((.98-this.hold)*d**1.5*Math.min(1,s*1.4)+this.hold*o**2.2,this.value[n]*a)}}},f={rres:1,old:1,oldR:1,oldU:1,oldF:1},p=e=>({taa:o(`const float NEAR = 1.0, FAR = 200.0;
${e}`).taa}),m=[[1,1],[1,.75],[1,.54],[1,.46],[.84,.48],[.75,.46]],h=[.4,.4];function g(e,r,o,c,l,d){let f=new s(m.length),p=e.getExtension(`WEBGL_debug_renderer_info`),g=/swiftshader|llvmpipe|basic render/i.test(String(e.getParameter(p?p.UNMASKED_RENDERER_WEBGL:e.RENDERER))),_=[1,1,1],v,y,b=[],x=0,S=!1,C=!1,w=Math.random()*100,T=(e,...t)=>{l.set(t,d[e])};function E(){v?.dispose();for(let t of[y,...b])t&&n(e,t)}function D(){E();let[n,i]=g?h:m[f.index],[s,l,u]=_,d=Math.min(u,Math.sqrt(2073600/Math.max(1,s*l)))*n,p=r.width=Math.max(2,Math.round(s*d)),x=r.height=Math.max(2,Math.round(l*d));y=t(e,Math.ceil(p*i),Math.ceil(x*i),`rgba16f`),b=[0,1].map(()=>t(e,p,x,`rgba16f`)),v=a(e,o,c,p,x),S=!1}return{get aspect(){return r.width/r.height},get tall(){return r.width/r.height<.95},resize(e,t,n){_=[e,t,n],D()},adapt(e,t){t>1.5&&f.update(e)&&D()},shoot(e,t,{step:n,time:a,scale:o,tallest:s,lowest:c}){w+=n;let{aspect:f,tall:p}=this,m=p&&e.tall?e.tall:e,h=e.sway??0,{aim:g}=m,_=[m.eye[0]+h*Math.sin(w),Math.max(c,m.eye[1]+.3*h*Math.sin(w*.71+1)),m.eye[2]],v=Math.hypot(_[0]-g[0],_[1]-g[1],_[2]-g[2]),b=o<1?o:1+(o-1)*.6,E=2*v*Math.min(f/m.span,1/Math.min(m.span*.62,s))*b;l.copyWithin(d.old,d.cam,d.cam+16),u(l,d,{eye:_,aim:g,focal:E,roll:(e.roll??0)+.004*Math.sin(w*.6)});let D=p?g:e.focus??g,O=d.camF,k=x%16+1;C=!!e.aperture,T(`res`,r.width,r.height,f,a%1e3),T(`rres`,y.w,y.h,1/y.w,1/y.h),T(`jit`,(2*i(k,2)-1)/y.w,(2*i(k,3)-1)/y.h,S&&!t?1:0,a%61),T(`lens`,D.reduce((e,t,n)=>e+(t-_[n])*l[O+n],0),e.aperture??0,.012,.03)},draw(e,t){o.draw(y,e,t);let n=b[x&1];o.draw(n,c.taa,[y.tex,b[1-(x&1)].tex]),v.render(n,C),x++,S=!0},dispose:E}}var _={wall:1,slats:1,strip:1,bands:8},v=`
const float WALLZ = -34.0, SLATZ = -32.8, PITCH = 1.1;
float burn(float v) { return (0.12 + 1.85 * v * v) * u.wall.y; }
/** The wall is soft before the lens blurs it, or its samples show as grains in the lamps. */
float hazy(float px) { return px + 0.05 + 4.5 * u.lens.y; }
/** Light of the lamps in the ceiling, in arches down the wall. */
float arches(vec2 p) {
  float x = mod(p.x + 9.5, 19.0) - 9.5, down = max(19.0 - p.y, 0.1);
  return exp(-sq(x / (0.6 + 0.30 * down))) * exp(-0.13 * down) * 1.5;
}
float wallAt(vec3 o, vec3 d) { return (SLATZ - o.z) / min(d.z, -1e-3); }
`,y=`
/** The strips, unevenly spread in the gaps between the slats; the row repeats out of sight. */
const float STRIPS[5] = float[](3.0, 9.0, -12.0, -19.0, 21.0);
float aside(int i, float x) { float d = x / PITCH - STRIPS[i]; return (d - 68.0 * round(d / 68.0)) * PITCH; }
float level(int i) { return u.bands[i >> 2][i & 3]; }
float strip(float x) {
  float sum = 0.0;
  for (int i = 0; i < 5; i++) sum += burn(level(i)) * exp(-abs(aside(i, x)) / 2.2);
  return sum;
}
vec3 beyond(vec3 o, vec3 d, float px) {
  vec2 p = o.xy + d.xy * wallAt(o, d);
  px = hazy(px);
  float s = p.x / PITCH, id = floor(s), f = s - id - 0.5, w = px / PITCH + 0.02, slat = smoothstep(0.34 + w, 0.34 - w, abs(f));
  float tone = fract(sin(id * 127.1) * 43758.5), wide = 0.075 + px, line = 0.0, face = 0.0, edge = 0.0;
  for (int i = 0; i < 5; i++) {
    float x = aside(i, p.x), a = abs(x), v = level(i), mine = burn(v);
    line += mine * 0.075 / wide * exp(-sq(x / wide));
    // the fronts of the slats catch the haze of light, their sides look into the strip; a loud band reaches further
    face += mine * (0.30 / (a + 0.45) * exp(-a / (1.6 + 2.4 * v)));
    edge += mine * exp(-a / 1.3) * smoothstep(0.10, 0.34, -f * sign(x));
  }
  vec4 g = texture(woodT, vec2(p.y * 0.031 + tone * 7.0, id * 0.137 + f * 0.05));
  vec3 wood = g.rgb * g.rgb * 3.4 * (0.75 + 0.45 * tone) * mix(vec3(1.0), u.slats.rgb, 0.25);
  vec3 c = wood * (u.strip.rgb * (face * 0.75 + edge * 0.45) + vec3(0.030, 0.021, 0.017) * u.wall.x + vec3(1.0, 0.70, 0.45) * 0.030 * arches(p) * u.wall.x);
  vec3 gap = vec3(0.0010, 0.0008, 0.0008) + u.strip.rgb * face * 0.012;
  return mix(gap, c, slat) + mix(u.strip.rgb, vec3(1.0, 0.8, 0.55), 0.18) * line * 1.25;
}
`,b=`
float crest(float x) { return 9.5 + 1.65 * sin(x * 0.262 + 2.0) + 0.35 * sin(x * 0.097); }
float trough(float x) { return 4.1 + 1.20 * sin(x * 0.262 + 2.15) + 0.30 * sin(x * 0.081 + 1.0); }
/** Every stretch of the strips burns on its own band, the bass in the middle. */
float band(float x) {
  float b = 31.0 - abs(mod(abs(x) * 1.05, 62.0) - 31.0), f = fract(b);
  int i = int(b), k = min(i + 1, 31);
  return mix(u.bands[i >> 2][i & 3], u.bands[k >> 2][k & 3], f);
}
float strip(float x) { return burn(band(x)); }
vec3 beyond(vec3 o, vec3 d, float px) {
  px = hazy(px);
  vec2 p = o.xy + d.xy * wallAt(o, d);
  float up = p.y - crest(p.x), low = trough(p.x) - p.y, over = max(up, low);
  if (over < 0.0) {
    // the plaster in the opening; the strips are behind the edges of the slats
    p = o.xy + d.xy * (WALLZ - o.z) / min(d.z, -1e-3);
    float a = max(crest(p.x) - p.y, 0.0), b = max(p.y - trough(p.x), 0.0), rough = texture(noiseT, p * 0.11).r;
    float glow = 0.13 / (a + 0.09 + px) + 0.13 / (b + 0.09 + px) + 0.12 * (exp(-a / 0.9) + exp(-b / 0.9)) - 0.05;
    vec3 c = vec3(0.70, 0.62, 0.54) * (u.strip.rgb * glow * strip(p.x) * 0.50 + vec3(0.0085, 0.0062, 0.0050) * u.wall.x * (1.0 + 1.2 * arches(p)));
    return c * (0.94 + 0.12 * rough);
  }
  float s = p.x / PITCH, id = floor(s), f = s - id - 0.5, w = px / PITCH, v = band((id + 0.5) * PITCH), mine = burn(v);
  float slat = smoothstep(0.32 + w, 0.32 - w, abs(f)), tone = fract(sin(id * 127.1) * 43758.5);
  vec4 g = texture(woodT, vec2(p.y * 0.031 + tone * 7.0, id * 0.137 + f * 0.05));
  vec3 wood = g.rgb * g.rgb * 3.4 * (0.70 + 0.55 * tone) * mix(vec3(1.0), u.slats.rgb, 0.25);
  // light grazes along the slat from its cut end, as at the foot of an organ pipe; a loud band reaches further
  float round1 = sqrt(max(1.0 - sq(f / 0.36), 0.0)), graze = 0.34 / (over + 0.30) + 0.26 * exp(-over / (1.0 + 4.5 * v));
  vec3 c = wood * (u.strip.rgb * mine * graze * (0.35 + 0.65 * round1) + vec3(1.0, 0.70, 0.45) * 0.055 * arches(p) * (0.6 + 0.4 * round1) * u.wall.x + vec3(0.006, 0.005, 0.005) * u.wall.x);
  // a soft sheen down the middle, and the lit rim of the cut
  c += u.strip.rgb * mine * (0.050 * exp(-sq((f + 0.10) / 0.07)) * exp(-over / 3.2) + 0.025 / (0.05 + px) * exp(-over / (0.05 + px)));
  vec3 dark = vec3(0.0010, 0.0008, 0.0008) + u.strip.rgb * mine * 0.10 * exp(-over / 0.45);
  return mix(dark, c, slat);
}
`,x=e=>v+(e===`strips`?y:b),S=[0,3,8,15,23],C=[1,.43,.13],w=class{constructor(e){this.kind=e,this.levels=new d(32,.16,.12),this.bands=new Float32Array(32),this.fuse=1}update(e,t,n,r,{room:i,tint:a,tone:o}){this.levels.update(e,32,t);let s=e.dropAge<1.1;this.fuse+=((s?.03:1)-this.fuse)*(1-Math.exp(-t/(s?.03:.35)));let c=this.fuse*(.4+.2*e.level+.38*e.kick),{bands:l}=this,u=this.levels.value,d=this.kind===`strips`?S.length:32;this.kind===`strips`?S.forEach((e,t)=>{let n=u.subarray(e,S[t+1]??32);l[t]=n.reduce((e,t)=>e+t,0)/n.length}):u.forEach((e,t)=>{let n=0;for(let e=-3;e<=3;e++)n+=u[Math.min(Math.max(t+e,0),31)]/7;l[t]=Math.min(Math.max(e+1.8*(e-n)-.06,0),1.1)});let f=l.reduce((e,t)=>e+t*t,0)/d;return n.set([i,c,0,0],r.wall),n.set([...a,0],r.slats),n.set([...o(C),c*(.12+1.85*f)],r.strip),n.set(l,r.bands),c}},T=r+`
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = p * 2.03 + 17.1; a *= 0.5; } return s; }
void main() {
  vec2 p = vUv * vec2(28.0, 14.0);
  // the board is cut through the rings of the tree at a low angle: long arches and tight lines
  float lean = fbm(p * vec2(0.045, 0.13) + 3.0), wobble = fbm(p * vec2(0.22, 1.1) + 21.0);
  float rings = p.y * 1.5 + 9.0 * lean + 0.55 * wobble, ring = fract(rings), year = hash(vec2(floor(rings), 5.0));
  float late = smoothstep(0.15, 0.93, ring) * smoothstep(1.0, 0.95, ring);
  // fibres: very long, very thin, never quite straight
  float y = p.y + 0.12 * wobble;
  float fibre = 0.55 * vnoise(vec2(p.x * 0.55, y * 52.0)) + 0.3 * vnoise(vec2(p.x * 1.3 + 9.0, y * 105.0)) + 0.15 * vnoise(vec2(p.x * 3.1, y * 190.0));
  float broad = fbm(vec2(p.x * 0.07, y * 0.55) + 40.0);
  vec3 c = mix(vec3(0.120, 0.050, 0.022), vec3(0.270, 0.132, 0.062), smoothstep(0.25, 0.72, broad * 0.75 + 0.25 * year));
  c = mix(c, vec3(0.036, 0.015, 0.008), (0.35 + 0.45 * year) * late);
  c *= 0.40 + 1.20 * fibre;
  // chatoyance: soft bands across the grain where the fibres lean
  c *= 0.86 + 0.28 * fbm(p * vec2(0.8, 0.16) + 9.0);
  // open pores: hair-thin dashes along the fibres
  float pore = smoothstep(0.74, 0.86, vnoise(vec2(p.x * 2.6 + 50.0 * hash(vec2(floor(y * 70.0), 1.0)), y * 70.0)));
  c *= 1.0 - 0.72 * pore * (1.0 - 0.6 * late);
  fragColor = vec4(sqrt(c), (0.70 + 0.30 * fibre) * (1.0 - 0.5 * pore));
}
`;function E(t,n,r){let i=t.createTexture(),a=t.createFramebuffer();t.bindTexture(t.TEXTURE_2D,i),t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,2048,1024,0,t.RGBA,t.UNSIGNED_BYTE,null),t.bindFramebuffer(t.FRAMEBUFFER,a),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,i,0),n.draw({tex:i,fbo:a,w:2048,h:1024},r),t.deleteFramebuffer(a),t.bindTexture(t.TEXTURE_2D,i),t.generateMipmap(t.TEXTURE_2D),e(t,`trilinear`),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.MIRRORED_REPEAT),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.MIRRORED_REPEAT);let o=t.getExtension(`EXT_texture_filter_anisotropic`);return o&&t.texParameteri(t.TEXTURE_2D,o.TEXTURE_MAX_ANISOTROPY_EXT,8),i}export{x as a,p as c,w as i,d as l,E as n,f as o,_ as r,g as s,T as t};