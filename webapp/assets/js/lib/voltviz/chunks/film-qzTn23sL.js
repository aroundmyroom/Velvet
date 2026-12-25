import{n as e,r as t,t as n}from"./webgl2-dIQP40bx.js";var r=e=>Math.min(1,Math.max(0,e)),i=(e,t,n)=>e+(t-e)*n,a=class{constructor(e){this.levels=e,this.index=0,this.seconds=0,this.frames=0,this.before=0,this.steps=0,this.settled=!1}update(e){if(this.settled||(this.seconds+=e,++this.frames<(this.index?90:40)))return!1;let t=this.seconds/this.frames*1e3;return this.seconds=this.frames=0,t<20.5?(this.before=0,!1):this.before&&t>this.before*.95?(this.index-=this.steps,this.settled=!0,!0):this.index===this.levels-1?(this.settled=!0,!1):(this.before=t,this.steps=Math.min(t>27?2:1,this.levels-1-this.index),this.index+=this.steps,!0)}};function o(e,t){let n=1,r=0;for(;e>0;e=Math.floor(e/t))n/=t,r+=e%t*n;return r}function s(e){let t=new Uint8Array(e*e*4),n=new Float32Array(e*e);for(let a=0;a<4;a++){n.fill(0);for(let t=8,r=1;t<=64;t*=2,r*=.6){let a=Float32Array.from({length:t*t},()=>Math.random()),o=t/e;for(let s=0;s<e;s++){let c=s*o,l=Math.floor(c),u=c-l,d=u*u*(3-2*u),f=l*t,p=(l+1)%t*t;for(let c=0;c<e;c++){let l=c*o,u=Math.floor(l),m=l-u,h=m*m*(3-2*m),g=(u+1)%t;n[s*e+c]+=r*i(i(a[f+u],a[f+g],h),i(a[p+u],a[p+g],h),d)}}}let o=n.slice().sort(),s=o[Math.floor(o.length*.01)],c=o[Math.floor(o.length*.99)];for(let e=0;e<n.length;e++)t[e*4+a]=255*r((n[e]-s)/(c-s))}return t}function c(e,t){if(!t)return e;let n=t*Math.PI/180,r=Math.cos(n),i=(1-r)/3,a=Math.sqrt(1/3)*Math.sin(n);return[Math.max(0,e[0]*(r+i)+e[1]*(i-a)+e[2]*(i+a)),Math.max(0,e[0]*(i+a)+e[1]*(r+i)+e[2]*(i-a)),Math.max(0,e[0]*(i-a)+e[1]*(i+a)+e[2]*(r+i))]}var l=`
uniform sampler2D litT; // light, depth
uniform sampler2D histT;
vec3 pack(vec3 c) { return c / (1.0 + max(c.r, max(c.g, c.b))); }
vec3 unpack(vec3 c) { return c / max(1.0 - max(c.r, max(c.g, c.b)), 0.004); }
vec3 ycc(vec3 c) { return vec3(dot(c, vec3(0.25, 0.5, 0.25)), 0.5 * (c.r - c.b), dot(c, vec3(-0.25, 0.5, -0.25))); }
vec3 rgb(vec3 c) { float t = c.x - c.z; return vec3(t + c.y, c.x + c.z, t - c.y); }
void main() {
  vec2 at = (vUv + u.jit.xy * vec2(0.5, -0.5)) * u.rres.xy;
  ivec2 c0 = ivec2(floor(at)), hi = ivec2(u.rres.xy) - 1;
  vec3 sum = vec3(0.0), m1 = vec3(0.0), m2 = vec3(0.0);
  float ws = 0.0, best = 0.0, zn = FAR, z0 = FAR;
  const ivec2 O[5] = ivec2[5](ivec2(0), ivec2(1, 0), ivec2(-1, 0), ivec2(0, 1), ivec2(0, -1));
  for (int k = 0; k < 5; k++) {
    ivec2 i = clamp(c0 + O[k], ivec2(0), hi);
    vec2 d = vec2(c0 + O[k]) + 0.5 - at;
    vec4 t = texelFetch(litT, i, 0);
    zn = min(zn, t.a);
    if (k == 0) z0 = t.a;
    vec3 c = ycc(pack(t.rgb));
    float w = exp(-2.4 * dot(d, d));
    sum += c * w; ws += w; best = max(best, w);
    m1 += c; m2 += c * c;
  }
  vec3 cur = sum / ws;
  m1 /= 5.0;
  vec3 sd = sqrt(max(m2 / 5.0 - m1 * m1, 0.0)) * 1.25 + 0.0015;
  float coc = min(u.lens.y * abs(1.0 - u.lens.x / z0), 0.045);
  vec3 p = u.cam.xyz + viewRay(plane(vUv)) * zn;
#ifdef MOVING_GEOMETRY
  p = previousPosition(p);
#endif
  p -= u.old.xyz;
  float z = dot(p, u.oldF.xyz);
  vec2 q = vec2(dot(p, u.oldR.xyz) / u.res.z, -dot(p, u.oldU.xyz)) * u.old.w / z;
  vec2 uv = q * 0.5 + 0.5;
  if (u.jit.z < 0.5 || z < NEAR || any(greaterThan(abs(q), vec2(1.0)))) { fragColor = vec4(unpack(rgb(cur)), coc); return; }
  // Catmull-Rom in five reads: a moving picture stays sharp
  vec2 size = vec2(textureSize(histT, 0)), s = uv * size, tc = floor(s - 0.5) + 0.5, f = s - tc;
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f)), w1 = 1.0 + f * f * (-2.5 + 1.5 * f), w2 = f * (0.5 + f * (2.0 - 1.5 * f)), w3 = f * f * (-0.5 + 0.5 * f);
  vec2 w12 = w1 + w2, a0 = (tc - 1.0) / size, a3 = (tc + 2.0) / size, a12 = (tc + w2 / w12) / size;
  vec4 mid = textureLod(histT, a12, 0.0);
  vec4 h = vec4(textureLod(histT, vec2(a12.x, a0.y), 0.0).rgb, 1.0) * (w12.x * w0.y)
         + vec4(textureLod(histT, vec2(a0.x, a12.y), 0.0).rgb, 1.0) * (w0.x * w12.y)
         + vec4(mid.rgb, 1.0) * (w12.x * w12.y)
         + vec4(textureLod(histT, vec2(a3.x, a12.y), 0.0).rgb, 1.0) * (w3.x * w12.y)
         + vec4(textureLod(histT, vec2(a12.x, a3.y), 0.0).rgb, 1.0) * (w12.x * w3.y);
  vec3 old = ycc(pack(max(h.rgb / h.a, 0.0)));
  vec3 dv = old - m1, k = abs(dv) / sd;
  float far = max(k.x, max(k.y, k.z));
  if (far > 1.0) old = m1 + dv / far;
  // the size of the blur settles in the same way, or the edges would be ragged
  fragColor = vec4(unpack(rgb(mix(old, cur, mix(0.05, 0.16, best)))), mix(mid.a, coc, 0.12));
}
`,u=n+`
uniform sampler2D srcT;
void main() { fragColor = textureLod(srcT, vUv, 0.0); }
`,d=`
uniform sampler2D srcT;
void main() {
  vec4 m = textureLod(srcT, vUv, 0.0);
  float own = m.a, w = 1.0, a = ign(gl_FragCoord.xy) * 6.2832, r = max(own, 0.01);
  vec3 c = m.rgb;
  for (int i = 0; i < 16; i++) {
    float s = sqrt((float(i) + 0.5) / 16.0) * r;
    vec4 t = textureLod(srcT, vUv + vec2(cos(a) / u.res.z, sin(a)) * s * 0.5, 0.0);
    a += 2.39996;
    float k = smoothstep(s - 0.004, s + 0.002, t.a);
    c += t.rgb * k;
    w += k;
  }
  fragColor = vec4(c / w, 1.0);
}
`,f=n+`
uniform sampler2D sceneT;
uniform vec2 uPx;
void main() {
  vec3 c = vec3(0.0);
  for (int i = 0; i < 4; i++) c += min(max(textureLod(sceneT, vUv + (vec2(i & 1, i >> 1) - 0.5) * uPx, 0.0).rgb - 0.7, 0.0), vec3(24.0));
  fragColor = vec4(c * 0.25, 1.0);
}
`,p=n+`
uniform sampler2D src;
void main() {
  vec2 px = 1.0 / vec2(textureSize(src, 0));
  vec3 c = textureLod(src, vUv, 0.0).rgb * 4.0;
  c += textureLod(src, vUv + px * vec2(-1.0, -1.0), 0.0).rgb + textureLod(src, vUv + px * vec2(1.0, -1.0), 0.0).rgb;
  c += textureLod(src, vUv + px * vec2(-1.0, 1.0), 0.0).rgb + textureLod(src, vUv + px, 0.0).rgb;
  fragColor = vec4(c / 8.0, 1.0);
}
`,m=n+`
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
`,h=n+`
uniform sampler2D src;
uniform float uStep;
void main() {
  float px = uStep / float(textureSize(src, 0).x), ws = 0.0;
  vec3 c = vec3(0.0);
  for (int i = -7; i <= 7; i++) {
    float w = exp(-0.11 * float(i * i));
    vec3 s = textureLod(src, vUv + vec2(float(i) * px, 0.0), 0.0).rgb;
    c += (uStep < 2.0 ? max(s - 1.0, 0.0) : s) * w;
    ws += w;
  }
  fragColor = vec4(c / ws, 1.0);
}
`,g=`
uniform sampler2D sceneT;
uniform sampler2D softT;
uniform sampler2D bloomT;
uniform sampler2D flareT;
/** The film: Hejl and Burgess-Dawson's curve, display gamma included. */
vec3 film(vec3 x) { x = max(x - 0.002, 0.0); return (x * (6.2 * x + 0.5)) / (x * (6.2 * x + 1.7) + 0.06); }
void main() {
  vec2 q = (vUv - 0.5) * vec2(min(u.res.z, 1.8), 1.0);
  float r2 = dot(q, q);
  vec4 t = textureLod(sceneT, vUv, 0.0);
  vec3 c = t.rgb;
  // decided at full size: the edge of what is sharp stays sharp
  if (u.lens.y > 0.0) c = mix(c, textureLod(softT, vUv, 0.0).rgb, smoothstep(0.003, 0.012, t.a));
  c += textureLod(bloomT, vUv, 0.0).rgb * u.colB.w + textureLod(flareT, vUv, 0.0).rgb * u.lens.z;
  c *= u.colA.w * (1.0 - 0.5 * smoothstep(0.12, 1.0, r2));
  c = film(c);
  vec2 g = vUv * u.res.xy + fract(u.jit.w * vec2(7.13, 11.7)) * 613.0;
  float n = fract(fract(dot(g, vec2(0.7548777, 0.5698403))) * fract(dot(g, vec2(0.3819660, 0.2360680))) * 913.7) - 0.5;
  float y = dot(c, vec3(0.3, 0.6, 0.1));
  c += n * u.lens.w * (0.4 + 1.6 * y * (1.0 - y));
  fragColor = vec4(c * u.fx.z, 1.0);
}
`;function _(e){return{taa:{fs:n+e+l,textures:[`litT`,`histT`]},half:{fs:u,textures:[`srcT`]},dof:{fs:n+e+d,textures:[`srcT`]},first:{fs:f,textures:[`sceneT`]},down:{fs:p,textures:[`src`]},up:{fs:m,textures:[`lower`,`same`]},flare:{fs:h,textures:[`src`]},final:{fs:n+e+g,screen:!0,textures:[`sceneT`,`softT`,`bloomT`,`flareT`]}}}function v(n,r,i,a,o){let s=[],c=t=>{let r=e(n,Math.ceil(a/t),Math.ceil(o/t),`rgba16f`);return s.push(r),r},l=c(2),u=c(2),d=[4,8,16,32,64].map(c),f=[4,8,16,32].map(c),p=[c(8),c(8)];return{render(e,t){t&&(r.draw(l,i.half,[e.tex]),r.draw(u,i.dof,[l.tex])),r.use(i.first),n.uniform2f(i.first.loc(`uPx`),.5/d[0].w,.5/d[0].h),r.draw(d[0],i.first,[e.tex]);for(let e=1;e<d.length;e++)r.draw(d[e],i.down,[d[e-1].tex]);for(let e=f.length-1;e>=0;e--)r.draw(f[e],i.up,[(f[e+1]??d[e+1]).tex,d[e].tex]);r.use(i.flare),n.uniform1f(i.flare.loc(`uStep`),1),r.draw(p[0],i.flare,[d[1].tex]),n.uniform1f(i.flare.loc(`uStep`),5),r.draw(p[1],i.flare,[p[0].tex]),r.draw(null,i.final,[e.tex,u.tex,f[0].tex,p[1].tex])},dispose(){for(let e of s)t(n,e)}}}export{c as a,o as i,v as n,s as o,_ as r,a as t};