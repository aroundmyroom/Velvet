import{i as e,r as t}from"./audio-CgCPTcQb.js";import{a as n,i as r,n as i,o as a,r as o,t as s}from"./webgl2-Ddm7xMPO.js";var c=`
layout(std140) uniform U {
  vec4 res;  // render w, h, aspect, px per scope unit
  vec4 scr;  // screen half width, half height (clip units, x times aspect), corner radius, curvature
  vec4 gr;   // scope unit in clip units, graticule half width, half height (units), time
  vec4 ph;   // fluorescence decay, afterglow decay, afterglow weight, glass scatter
  vec4 colF; // fluorescence rgb, exposure
  vec4 colS; // afterglow rgb, bloom gain
  vec4 colG; // graticule rgb, graticule level
  vec4 fx;   // bezel reflection, readout level, grain, -
} u;
`,l=`
float hash21(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
`,u=c+`
layout(location = 0) in vec4 s0;
layout(location = 1) in vec4 s1;
out vec2 lc;
out vec2 k;

const vec2 CS[6] = vec2[6](vec2(0.0, -1.0), vec2(1.0, -1.0), vec2(1.0, 1.0), vec2(0.0, -1.0), vec2(1.0, 1.0), vec2(0.0, 1.0));

void main() {
  vec2 a = s0.xy;
  vec2 d = s0.zw - a;
  float sig = max(s1.y, 0.7 / u.res.w); // at least 0.7 px, so thin traces stay antialiased
  float L = length(d);
  vec2 dir = vec2(1.0, 0.0);
  if (L > 1e-6) { dir = d / L; }
  vec2 nrm = vec2(-dir.y, dir.x);
  float r = sig * 3.6;
  vec2 c = CS[gl_VertexID];
  float along = mix(-r, L + r, c.x);
  float across = c.y * r;
  vec2 p = (a + dir * along + nrm * across) * u.gr.x;
  // the WGSL clip position, flipped for the y-down offscreen target (see lib/webgl2.ts)
  gl_Position = vec4(p.x / u.res.z, p.y * FLIP_Y, 0.0, 1.0);
  lc = vec2(along, across) / sig;
  k = vec2(L / sig, s1.x / sig);
}
`,d=`
in vec2 lc;
in vec2 k;
out vec4 fragColor;

float erf(float x) { // Abramowitz-Stegun 7.1.26
  float t = 1.0 / (1.0 + 0.3275911 * abs(x));
  float y = 1.0 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * exp(-x * x);
  return sign(x) * y;
}

// The spot integrated along the segment: a line's core is energy / length, a dot's peak
// energy / (sqrt(2 pi) sigma).
void main() {
  float x = lc.x;
  float y = lc.y;
  float len = k.x;
  float I;
  if (len < 0.02) { I = 0.39894 * exp(-0.5 * (x * x + y * y)); }
  else { I = exp(-0.5 * y * y) * 0.5 * (erf(x * 0.70711) - erf((x - len) * 0.70711)) / len; }
  fragColor = vec4(I * k.y, 0.0, 0.0, 1.0);
}
`,f=s+c+`
uniform sampler2D beam;
uniform sampler2D prev;

void main() {
  ivec2 ip = ivec2(gl_FragCoord.xy);
  float b = texelFetch(beam, ip, 0).r;
  vec2 p = texelFetch(prev, ip, 0).rg;
  float f = p.x * u.ph.x + b * (1.0 - u.ph.x);
  float s = min(p.y * u.ph.y + b * (1.0 - u.ph.y), 60.0);
  fragColor = vec4(f, s, 0.0, 1.0);
}
`,p=s+`
uniform sampler2D src;
vec2 tap(vec2 uv) { return textureLod(src, uv, 0.0).rg; }
vec2 box4(vec2 uv) {
  vec2 px = 1.0 / vec2(textureSize(src, 0));
  return (tap(uv + px * vec2(-1.0, -1.0)) + tap(uv + px * vec2(1.0, -1.0))
        + tap(uv + px * vec2(-1.0, 1.0)) + tap(uv + px * vec2(1.0, 1.0))) * 0.25;
}
vec4 blur(vec2 uv, vec2 dir) {
  vec2 px = dir / vec2(textureSize(src, 0)) * 1.4;
  vec2 c = tap(uv) * 0.2270;
  c += (tap(uv + px * 1.3846) + tap(uv - px * 1.3846)) * 0.3162;
  c += (tap(uv + px * 3.2308) + tap(uv - px * 3.2308)) * 0.0703;
  return vec4(c, 0.0, 1.0);
}
`,m=`${p}void main() { fragColor = vec4(box4(vUv), 0.0, 1.0); }\n`,h=`${p}void main() { fragColor = blur(vUv, vec2(1.0, 0.0)); }\n`,g=`${p}void main() { fragColor = blur(vUv, vec2(0.0, 1.0)); }\n`,_=s+c+l+`
uniform sampler2D acc;
uniform sampler2D bloom1;
uniform sampler2D bloom2;
uniform sampler2D hud;

// clip position (x times aspect) -> texture uv
vec2 toUv(vec2 c) { return vec2(c.x / u.res.z * 0.5 + 0.5, 0.5 - c.y * 0.5); }
vec2 glow(vec2 uv) {
  return textureLod(bloom1, uv, 0.0).rg * 0.55 + textureLod(bloom2, uv, 0.0).rg * 0.9;
}
float rrect(vec2 p, vec2 h, float r) {
  vec2 q = abs(p) - h + r;
  return length(max(q, vec2(0.0))) + min(max(q.x, q.y), 0.0) - r;
}
float lineCov(float d, float hw, float px) { return 1.0 - smoothstep(hw - px * 0.5, hw + px * 0.5, d); }

// The graticule in scope units (one division = 0.25): a frame, division lines, and the centre
// axes with minor ticks. px = one pixel in units.
float graticule(vec2 g, float px) {
  vec2 ext = u.gr.yz;
  vec2 e = abs(g) - ext;
  if (e.x > px * 2.0 || e.y > px * 2.0) { return 0.0; }
  float hw = px * 0.55;
  vec2 m = abs(fract(g / 0.25 + 0.5) - 0.5) * 0.25;
  // division lines are dotted, like an etched Tek graticule
  vec2 dots = abs(fract(g / 0.05 + 0.5) - 0.5) * 0.05;
  float L = max(lineCov(m.x, hw, px) * lineCov(dots.y, px * 1.1, px), lineCov(m.y, hw, px) * lineCov(dots.x, px * 1.1, px)) * 0.7;
  L = max(L, max(lineCov(abs(g.x), hw, px), lineCov(abs(g.y), hw, px)) * 0.75);
  float tick = 0.022;
  vec2 t = abs(fract(g / 0.05 + 0.5) - 0.5) * 0.05;
  if (abs(g.y) < tick) { L = max(L, lineCov(t.x, hw, px)); }
  if (abs(g.x) < tick) { L = max(L, lineCov(t.y, hw, px)); }
  L = max(L, max(lineCov(abs(e.x), hw * 1.4, px) * step(e.y, 0.0), lineCov(abs(e.y), hw * 1.4, px) * step(e.x, 0.0)));
  return L;
}

void main() {
  // the pixel centre, y down (WGSL @builtin(position)); this pass draws to the y-up canvas
  vec2 fragPos = vec2(gl_FragCoord.x, u.res.y - gl_FragCoord.y);
  float asp = u.res.z;
  vec2 p = vec2((vUv.x - 0.5) * 2.0 * asp, (0.5 - vUv.y) * 2.0);
  vec2 hs = u.scr.xy;
  float pxc = 2.0 / u.res.y;
  float sd = rrect(p, hs, u.scr.z);
  vec2 n = p / hs;
  float r2 = dot(n, n) * 0.5;
  // the faceplate bulges a little: the middle of the picture is magnified
  vec2 c = p * (1.0 - u.scr.w * (1.0 - r2));
  vec2 uv = toUv(c);

  // phosphor light: the coating is grainy, which shows in the bright parts
  float grain = 0.88 + 0.24 * hash21(floor(fragPos / 1.5) + 0.37);
  vec2 L = textureLod(acc, uv, 0.0).rg;
  vec2 G = glow(uv) * u.colS.w;
  float txt = textureLod(hud, uv, 0.0).r * u.fx.y;
  float fast = (L.x + G.x * 0.45) * grain + txt;
  float slow = (L.y * grain + G.y) * u.ph.z;
  vec3 col = u.colF.rgb * fast + u.colS.rgb * slow;
  // the graticule, edge-lit and lit by the glow of the trace
  float grat = graticule(c / u.gr.x, pxc / u.gr.x);
  col += u.colG.rgb * grat * (u.colG.w + 0.9 * (G.x + G.y));
  // light scattered in the glass: the whole screen glows faintly with what is on it
  col += u.colS.rgb * u.ph.w * (1.0 - 0.55 * r2);
  // the unlit faceplate
  col += vec3(0.006, 0.009, 0.008) * (1.0 - 0.5 * r2);
  col = vec3(1.0) - exp(-col * u.colF.w);
  // a soft sheen of the room on the glass
  vec2 sh = n - vec2(-0.5, 0.62);
  col += vec3(0.018, 0.02, 0.022) * exp(-dot(sh, sh) * 2.2);
  col *= mix(0.72, 1.0, smoothstep(1.15, 0.25, r2));

  // the bezel: dark plastic, lit a little from above, with the screen reflected in its lip
  // (only computed where it shows: inside the screen mix() would return col unchanged)
  float inside = smoothstep(pxc, -pxc, sd);
  if (inside < 1.0) {
    vec2 q = abs(p) - hs;
    vec2 m = p;
    if (q.y > q.x) { m.y = sign(p.y) * (hs.y - (abs(p.y) - hs.y) * 2.6); }
    else { m.x = sign(p.x) * (hs.x - (abs(p.x) - hs.x) * 2.6); }
    float dist = max(sd, 0.0);
    vec2 R = glow(toUv(m)) * u.colS.w;
    vec3 bez = vec3(0.018, 0.019, 0.021) * (0.75 + 0.5 * (1.0 - vUv.y));
    bez += (u.colF.rgb * R.x + u.colS.rgb * R.y * u.ph.z) * u.fx.x * exp(-dist / 0.022);
    bez += vec3(0.06) * exp(-abs(sd - pxc * 2.0) / (pxc * 1.2)) * (0.35 + 0.65 * (1.0 - vUv.y));
    bez = vec3(1.0) - exp(-bez * 1.3);
    col = mix(bez, col, inside);
  }

  // grain (camera noise) and a little dither against banding
  vec2 gs = fragPos + vec2(floor(u.gr.w * 30.0) * 37.0, 0.0);
  col += (hash21(gs) - 0.5) * u.fx.z;
  col += (hash21(gs + 17.0) - 0.5) / 255.0;
  fragColor = vec4(clamp(col, vec3(0.0), vec3(1.0)), 1.0);
}
`,v=[{name:`p31`,fast:[.3,1,.42],slow:[.1,.78,.2],grat:[.5,.66,.56]},{name:`p7`,fast:[.55,.76,1],slow:[.68,.92,.16],grat:[.5,.58,.68]},{name:`p11`,fast:[.22,.95,.88],slow:[.06,.55,.66],grat:[.46,.64,.66]},{name:`p3`,fast:[1,.64,.16],slow:[.92,.36,.04],grat:[.68,.56,.42]}];function y(e,t){if(!t)return e;let n=t*Math.PI/180,r=Math.cos(n),i=Math.sin(n),a=.299*e[0]+.587*e[1]+.114*e[2],o=.596*e[0]-.274*e[1]-.322*e[2],s=.211*e[0]-.523*e[1]+.312*e[2],c=o*r-s*i,l=o*i+s*r;return[Math.max(0,a+.956*c+.621*l),Math.max(0,a-.272*c-.647*l),Math.max(0,a-1.106*c+1.703*l)]}var b=1400,x=Math.PI*2;function S(e){let t=e.length,n=new Float64Array(t);for(let r=1;r<t;r++){let t=e[r-1],i=e[r];n[r]=n[r-1]+Math.hypot(i[0]-t[0],i[1]-t[1],i[2]-t[2],i[3]-t[3])}let r=n[t-1],i=new Float32Array(b*4),a=1;for(let o=0;o<b;o++){let s=o/b*r;for(;a<t-1&&n[a]<s;)a++;let c=n[a]-n[a-1],l=c>0?(s-n[a-1])/c:0;for(let t=0;t<4;t++)i[o*4+t]=e[a-1][t]+(e[a][t]-e[a-1][t])*l}return i}function C(e,t){let n=[];for(let r=0;r<e.length;r++)for(let i=r+1;i<e.length;i++){let a=Math.hypot(...e[r].map((t,n)=>t-e[i][n]));Math.abs(a-t)<.001&&n.push([r,i])}let r=e.map(()=>[]);n.forEach(([e,t],n)=>{r[e].push(n),r[t].push(n)});let i=new Uint8Array(n.length),a=[],o=t=>{a.push(e[t]);for(let s of r[t])i[s]||(i[s]=1,o(n[s][0]===t?n[s][1]:n[s][0]),a.push(e[t]))};return o(0),a}function w(e,t=2400){let n=[];for(let r=0;r<=t;r++)n.push(e(r/t*x));return n}var ee=null;function te(){if(ee)return ee;let e=[];for(let t=0;t<8;t++)e.push([t&1?1:-1,t&2?1:-1,t&4?1:-1,0]);let t=[];for(let e=0;e<16;e++)t.push([e&1?1:-1,e&2?1:-1,e&4?1:-1,e&8?1:-1]);let n=(1+Math.sqrt(5))/2,r=[];for(let e of[-1,1])for(let t of[-1,1])r.push([0,e,t*n,0],[e,t*n,0,0],[t*n,0,e,0]);let i=(e,t)=>e.map(e=>e.map(e=>e*t)),a=.72/Math.hypot(1,n);return ee=[{name:`cube`,label:`CUBE`,pts:S(i(C(e,2),.5)),four:0},{name:`tesseract`,label:`TESSERACT`,pts:S(i(C(t,2),.4)),four:1},{name:`icosa`,label:`ICOSAHEDRON`,pts:S(i(C(r,2),a)),four:0},{name:`coil`,label:`TOROID`,pts:S(w(e=>{let t=.56+.19*Math.cos(22*e);return[t*Math.cos(e),t*Math.sin(e),.19*Math.sin(22*e),0]},4e3)),four:0},{name:`knot`,label:`TORUS KNOT 2,5`,pts:S(w(e=>{let t=.5+.2*Math.cos(5*e);return[t*Math.cos(2*e),t*Math.sin(2*e),.2*Math.sin(5*e),0]})),four:0},{name:`spring`,label:`HELIX`,pts:S([...w(e=>{let t=e/x;return[-.8+1.6*t,.28*Math.cos(x*11*t),.28*Math.sin(x*11*t),0]},3e3),[.8,0,0,0],[-.8,0,0,0],[-.8,.28,0,0]]),four:0},{name:`yarn`,label:`LOXODROME`,pts:S(w(e=>{let t=e<Math.PI,n=t?e:x-e,r=t?0:Math.PI/14,i=14*n+r;return[.62*Math.sin(n)*Math.cos(i),.62*Math.cos(n),.62*Math.sin(n)*Math.sin(i),0]},4e3)),four:0},{name:`lissajous`,label:`LISSAJOUS 3:4:5`,pts:S(w(e=>[.6*Math.sin(3*e+Math.PI/2),.6*Math.sin(4*e),.6*Math.sin(5*e),0])),four:0}]}var T=[{name:`yt`,calm:!0,loud:!0,beats:32,persist:.2},{name:`xy`,calm:!0,loud:!1,beats:32,persist:.45},{name:`vector`,calm:!0,loud:!0,beats:48,persist:.14},{name:`dots`,calm:!1,loud:!0,beats:32,persist:.1},{name:`sparks`,calm:!1,loud:!0,beats:32,persist:.3},{name:`polar`,calm:!0,loud:!0,beats:32,persist:.26}],E=0,ne=1,re=2,ie=3,ae=4,oe=5,se=[`bass`,`full`,`dual`,`stereo`],D=[.1,.2,.5,1,2,5],ce=32,le=3686400,ue=12e3,de=560,fe=150,O=1800,pe=2.5066283,me=2.6;function he(e){let t=new Float32Array(e*3),n=Math.PI*(3-Math.sqrt(5));for(let r=0;r<e;r++){let i=1-2*(r+.5)/e,a=Math.sqrt(1-i*i),o=r*n;t.set([a*Math.cos(o),i,a*Math.sin(o)],r*3)}return t}var k=async({container:s})=>{let c=await n(s,`oscilloscope`,{beam:{vs:u,fs:d},phos:{fs:f,textures:[`beam`,`prev`]},down:{fs:m,textures:[`src`]},blurH:{fs:h,textures:[`src`]},blurV:{fs:g,textures:[`src`]},final:{fs:_,screen:!0,textures:[`acc`,`bloom1`,`bloom2`,`hud`]}},ce);if(!c.ok)return c.notice;let{gl:l,canvas:p,prog:S,ubo:C,passes:w}=c,ee=C.data,k=new Float32Array(ue*8),ge=l.createBuffer(),_e=w.vertexArray(()=>{l.bindBuffer(l.ARRAY_BUFFER,ge),l.bufferData(l.ARRAY_BUFFER,k.byteLength,l.DYNAMIC_DRAW);for(let e=0;e<2;e++)l.enableVertexAttribArray(e),l.vertexAttribPointer(e,4,l.FLOAT,!1,32,e*16),l.vertexAttribDivisor(e,1)}),A=document.createElement(`canvas`),ve=A.getContext(`2d`),j=2,M=2,ye=1,be=1,xe=1,N=1,P=1,F=1,I=1,Se=[],Ce,we,Te,Ee,De,Oe,ke=null,Ae=``,je=0;function Me(e,t,n){let a=Math.max(1,e),s=Math.max(1,t),c=n;a*s*c*c>le&&(c=Math.sqrt(le/(a*s))),j=Math.max(2,Math.round(a*c)),M=Math.max(2,Math.round(s*c)),ye=j/M,p.width=j,p.height=M,be=Math.min(c,1.5),A.width=Math.max(1,Math.round(a*be)),A.height=Math.max(1,Math.round(s*be)),xe=Math.max(.2,ye-.075*Math.min(1,ye)),N=.925,P=.9*Math.min(N,xe),F=Math.max(1,Math.floor(xe/P*.97*4))/4,I=Math.max(1,Math.floor(N/P*.97*4))/4;for(let e of Se)o(l,e);Se=[];let u=(e,t,n=`rg16f`)=>{let r=i(l,e,t,n);return Se.push(r),r};Ce=u(j,M,`r16f`),we=[u(j,M),u(j,M)],Te=u(Math.ceil(j/4),Math.ceil(M/4)),Ee=u(Math.ceil(j/4),Math.ceil(M/4)),De=u(Math.ceil(j/16),Math.ceil(M/16)),Oe=u(Math.ceil(j/16),Math.ceil(M/16)),l.deleteTexture(ke),ke=l.createTexture(),l.bindTexture(l.TEXTURE_2D,ke),l.texStorage2D(l.TEXTURE_2D,1,l.RGBA8,A.width,A.height),r(l,`linear`),Ae=``}let Ne=0,Pe=0,Fe=.004,Ie=1,Le=0,Re=0;function L(e,t,n,r,i,a=Fe){if(Ne>=ue||i<=0)return;let o=Ne++*8;k[o]=e+Le,k[o+1]=t+Re,k[o+2]=n+Le,k[o+3]=r+Re,k[o+4]=i*Ie*me,k[o+5]=a,Pe+=i*Ie}let ze=(e,t,n,r=Fe)=>L(e,t,e,t,n*r*pe,r),R=2048,Be=new Float32Array(R),z=new Float32Array(R),Ve=new Float32Array(R),He=new Float32Array(R),Ue=new Float32Array(R),We=new Float32Array(R),Ge=Be,Ke=Be,qe=!1,B=400,Je=0,Ye=48e3,V=[],Xe=new Float32Array(48),Ze=!1,Qe=!1,$e=3,et=3,tt=0;function nt(e,t){let n=e.stereo();Ge=n.left,Ke=n.right;let r=Ye=e.sampleRate||48e3,i=1-Math.exp(-x*170/r),a=1-Math.exp(-x*5e3/r),o=1-Math.exp(-x*1100/r),s=0,c=0,l=0,u=0,d=0,f=0,p=0;for(let e=0;e<48;e++)s+=(Ge[e]+Ke[e])*.5;s/=48,c=s,l=s,u=s;for(let e=0;e<R;e++){let t=(Ge[e]+Ke[e])*.5,n=(Ge[e]-Ke[e])*.5;Be[e]=t,He[e]=n,s+=i*(t-s),c+=i*(s-c),z[e]=c,l+=a*(t-l),Ve[e]=l,u+=o*(t-u),d+=o*(n-d),Ue[e]=u,We[e]=d,f+=n*n,p+=t*t}qe=Ge!==Ke&&f>p*.004;let m=0;for(let e=0;e<R;e++)m+=z[e]*z[e];Je=Math.sqrt(m/R);let h=.25*Je+.0015;V.length=0;let g=!1;for(let e=64;e<R;e++){let t=z[e];t<-h?g=!0:g&&t>=0&&z[e-1]<0&&(V.push(e-1+-z[e-1]/(t-z[e-1])),g=!1)}if(V.length>=3){let e=[];for(let t=1;t<V.length;t++)e.push(V[t]-V[t-1]);e.sort((e,t)=>e-t);let n=Math.min(r/30,Math.max(r/600,e[e.length>>1]));B=Math.exp(Math.log(B)+(Math.log(n)-Math.log(B))*(1-Math.exp(-t/.35)))}}function rt(e){let t=-1,n=1/0,r=R-e-2;for(let i=V.length-1;i>=0;i--){let a=V[i];if(a>r)continue;if(!Ze){t=a;break}let o=0;for(let t=0;t<48;t++){let n=z[Math.min(2047,Math.floor(a+t/48*e))]-Xe[t];o+=n*n}if(o<n&&(n=o,t=a),V.length-i>10)break}Qe=t>=0,t<0&&(t=Math.max(0,r));for(let n=0;n<48;n++)Xe[n]=z[Math.min(2047,Math.floor(t+n/48*e))];return Ze=Qe,t}function it(e,t,n,r,i,a){let o=Math.ceil(t),s=o-t,c=2*F/n,l=Math.min(n,2047-o),u=-F+s*c,d=i+e[o]*r;for(let t=1;t<=l;t++){let n=-F+(t+s)*c,l=i+e[o+t]*r;L(u,d,n,l,a*c),u=n,d=l}}let at=new URLSearchParams(window.location.search),H=T.findIndex(e=>e.name===at.get(`mode`)),ot=v.find(e=>e.name===at.get(`phosphor`))??null,st=te().findIndex(e=>e.name===at.get(`shape`)),ct=se.find(e=>e===at.get(`variant`))??null,U=H>=0?H:E,lt=0,ut=0,dt=0,ft=0,W=`bass`,pt=2,mt=`phase`,ht=ot??v[0],G=0,gt=0,_t=0,vt=0,yt=0,bt=0,xt=0,K=0,St=-1,Ct=0,wt=0,Tt=0,Et=!0,Dt=-1e9,q=0,Ot=0,kt=0,At=0,jt=0,Mt=0,Nt=0,J=1,Pt=st>=0?st:0,Ft=Pt,It=0,Lt=he(de),Rt=he(fe),zt=new Float32Array(40),Y=new Float32Array(b*3),X={x:new Float32Array(O),y:new Float32Array(O),vx:new Float32Array(O),vy:new Float32Array(O),px:new Float32Array(O),py:new Float32Array(O),life:new Float32Array(O),max:new Float32Array(O),sig:new Float32Array(O),br:new Float32Array(O)},Bt=0,Vt=0;function Ht(e,t){U=e,lt=0,ut=0,dt=0,ft=1,U===E&&(W=ct??(t?[`dual`,`full`,`stereo`][Math.floor(Math.random()*3)]:se[Math.floor(Math.random()*2)])),U===ne&&(mt=at.get(`variant`)===`ms`||at.get(`variant`)!==`phase`&&Math.random()<.5?`ms`:`phase`),U===oe&&(pt=[1,2,3,5][Math.floor(Math.random()*4)]),U===re&&st<0&&Ut(!0),U===ae&&(Bt=0)}function Ut(e){let t=te(),n=Math.floor(Math.random()*t.length);n===Ft&&(n=(n+1)%t.length),Pt=e?n:Ft,Ft=n,J=+!!e}function Wt(e,t,n=!1){Dt=t;let r=e.silent||e.beat.confidence<.3||K<.16,i=T.map((e,t)=>t).filter(e=>e!==U&&(n?T[e].loud&&e!==ne:r?T[e].calm:T[e].loud));Ht(i[Math.floor(Math.random()*i.length)],n||!r)}H>=0&&Ht(H,!1),ft=0;function Gt(n,r,i,a,o){let s=e=>Math.exp(-i/e);if(t(n)){let t=e(n);G=Math.max(G,Math.min(1,t*r)),t>=.5&&(ut++,n.beat.isBeat&&n.beat.barBeat===0&&(dt++,gt=Math.max(gt,.6*t),U===re&&st<0&&dt%4==0&&Ut(!1)),H<0&&ut>=T[U].beats&&Wt(n,a))}G*=s(.15),gt*=s(.2);let c=(e,t,n)=>e+(Math.min(1.5,t*r)-e)*(1-s(n));_t=c(_t,n.onsets.kick.envelope,.05),vt=c(vt,n.onsets.snare.envelope,.05),yt=c(yt,n.onsets.hat.envelope,.04),bt=c(bt,n.bands.bass,.12),xt=c(xt,n.bands.treble,.1),K+=((n.silent?0:Math.min(1,n.level.rms*r*2))-K)*(1-s(.4)),n.onsets.snare.hit&&(Nt+=1.2*Math.min(1,n.onsets.snare.strength*r)*o*(Math.random()<.5?-1:1)),Nt*=s(.35),Mt+=i*Nt;let l=n.silent?0:n.level.rms;St<0?l>0&&(St=Ct=l):(St+=(l-St)*(1-s(.3)),Ct+=(l-Ct)*(1-s(6)),wt+=i);let u=Ct>.01?Math.min(1,Math.max(0,(St/Ct-1.1)*3))*Math.min(1,Math.max(0,(wt-3)/3)):0;Tt+=(u-Tt)*(1-s(u>Tt?.15:.8)),Tt>.6&&Et&&H<0&&a-Dt>6&&(Et=!1,Wt(n,a,!0)),Tt<.25&&(Et=!0)}let Z=``,Q=[],$=``;function Kt(e,t,n,r){let i=F*8,a=4.2*B/r/i*1e3,o=0;for(;o<D.length-1&&D[o+1]<=a*1.2&&D[o+1]*i*r/1e3<R*.72;)o++;o!==et&&(et=o,tt=0),(tt>.6||!Ze)&&($e=et);let s=Math.max(16,Math.round(D[$e]*i*r/1e3)),c=rt(s),l=.95*e*t,u=W===`dual`||W===`stereo`?I*.5:0,d=l*1.15;W===`bass`?(it(z,c,s,d,0,n),Q=[{name:`CH1`,y:0,vdiv:.25/d}]):W===`full`?(it(Ve,c,s,l*.8,0,n),Q=[{name:`CH1`,y:0,vdiv:.25/l}]):W===`dual`?(it(z,c,s,d*.8,u,n),it(Ve,c,s,l*.7,-u,n*.8),Q=[{name:`CH1`,y:u,vdiv:.25/(d*.8)},{name:`CH2`,y:-u,vdiv:.25/(l*.7)}]):(it(Ge,c,s,l*.7,u,n),it(Ke,c,s,l*.7,-u,n),Q=[{name:`CH1`,y:u,vdiv:.25/(l*.7)},{name:`CH2`,y:-u,vdiv:.25/(l*.7)}]),$=`M ${D[$e]<1?`${D[$e]*1e3}µs`:`${D[$e].toFixed(2)}ms`}`,Z=W===`bass`?`Y-T  BW 170Hz`:W===`dual`?`Y-T  CH1 BW 170Hz`:W===`stereo`?`Y-T  L / R`:`Y-T`}function qt(e,t,n){let r=1248,i=.9*e*t*(1+.08*G),a=n*.006,o=0,s=0;if(qe&&mt===`ms`){for(let e=0;e<800;e++){let t=r+e,n=We[t]*i*2.2,c=Ue[t]*i*.75;e&&L(o,s,n,c,a),o=n,s=c}Z=`X-Y  M/S`}else{let e=Math.max(3,Math.min(600,Math.round(B/4))),t=e=>z[e]*1.2+(Ue[e]-z[e])*.55+(qe?We[e]*.5:0);for(let n=0;n<800;n++){let c=r+n,l=t(c)*i,u=t(c-e)*i,d=(l-u)*Math.SQRT1_2*1.4,f=(l+u)*Math.SQRT1_2*.85;n&&L(o,s,d,f,a),o=d,s=f}Z=`X-Y  CH2 = CH1 −${(e/Ye*1e3).toFixed(1)}ms`}Q=[{name:`CH1`,y:0,vdiv:.25/i},{name:`CH2`,y:0,vdiv:.25/i}],$=`X-Y`}function Jt(e,t,n,r,i){let a=te(),o=a[Pt],s=a[Ft];J=Math.min(1,J+e*r/1.1);let c=J*J*(3-2*J),l=o.four+(s.four-o.four)*c,u=e*r*(.25+.7*K);q+=u*.9,Ot=.42*Math.sin(q*.37)+.2,kt=Mt*.6,At+=u*.8,jt+=u*.45;let d=Math.cos(q),f=Math.sin(q),p=Math.cos(Ot),m=Math.sin(Ot),h=Math.cos(kt),g=Math.sin(kt),_=Math.cos(At),v=Math.sin(At),y=Math.cos(jt),x=Math.sin(jt),S=1.15*n*(1+.1*G+.04*_t);for(let e=0;e<b;e++){let t=e*4,n=o.pts[t]+(s.pts[t]-o.pts[t])*c,r=o.pts[t+1]+(s.pts[t+1]-o.pts[t+1])*c,i=o.pts[t+2]+(s.pts[t+2]-o.pts[t+2])*c,a=o.pts[t+3]+(s.pts[t+3]-o.pts[t+3])*c;if(l>0){let e=n*_-a*v,t=n*v+a*_,o=i*y-t*x,s=i*x+t*y,c=1.5/(2.2-s);n+=(e*c-n)*l,i+=(o*c-i)*l,r+=(r*c-r)*l,a=s}let u=n*d+i*f,b=-n*f+i*d,C=r*p-b*m,w=r*m+b*p,ee=u*h-C*g,te=u*g+C*h,T=2.6/(3-w);Y[e*3]=ee*T*S,Y[e*3+1]=te*T*S,Y[e*3+2]=w}let C=.032*t*(.3+.8*Math.min(1,K*2)),w=0;for(let e=0;e<b;e++){let t=(e+1)%b;w+=Math.hypot(Y[t*3]-Y[e*3],Y[t*3+1]-Y[e*3+1])}let ee=i*.75*(w/b),T=0,E=0,ne=0,re=0,ie=0;for(let e=0;e<=b;e++){let t=e%b,n=(t+b-1)%b,r=(t+1)%b,i=Y[r*3]-Y[n*3],a=Y[r*3+1]-Y[n*3+1],o=Math.hypot(i,a),s=Be[648+t]*C,c=Y[t*3]+(o>1e-5?-a/o*s:0),l=Y[t*3+1]+(o>1e-5?i/o*s:0),u=Y[t*3+2];e===0?(T=c,E=l):e===b?L(ne,re,T,E,ee*(.62+.3*(u+ie)*.5)):L(ne,re,c,l,ee*(.62+.3*(u+ie)*.5)),ne=c,re=l,ie=u}Q=[{name:`CH1`,y:0,vdiv:.25/C/4},{name:`CH2`,y:0,vdiv:.25/C/4}],$=`X-Y`,Z=`VECTOR  ${c<.5?o.label:s.label}`}function Yt(e,t,n,r,i,a){let o=e.spectrum({fftSize:1024,smoothing:.6}),s=1-Math.exp(-t/.1);for(let e=0;e<40;e++){let t=Math.floor(2*150**(e/40)),r=Math.max(t+1,Math.floor(2*150**((e+1)/40))),i=0;for(let e=t;e<r;e++)i+=o[e];let a=Math.min(1.4,i/(r-t)/255*(1+e/50)*n);zt[e]=a>zt[e]?a:zt[e]+(a-zt[e])*s}q+=t*i*(.3+.8*K);let c=.4+.15*Math.sin(q*.31),l=Math.cos(q),u=Math.sin(q),d=Math.cos(c),f=Math.sin(c),p=Math.cos(Mt*.5),m=Math.sin(Mt*.5),h=.62*r*(1+.08*G),g=(e,t,n,r,i)=>{let a=e[t*3]*n,o=e[t*3+1]*n,s=e[t*3+2]*n,c=a*l+s*u,h=-a*u+s*l,g=o*d-h*f,_=o*f+h*d,v=c*p-g*m,y=c*m+g*p,b=2.6/(3-_),x=1+1.3*Math.abs(_+.15)*i,S=.45+.55*Math.max(0,Math.min(1,(_/Math.max(n,.01)+1)*.5));ze(v*b,y*b,r*S/x,Fe*x*.8)};for(let e=0;e<de;e++){let t=Math.abs(Lt[e*3+1]),n=Math.min(39,Math.floor(t*39.99)),r=yt>.25&&(e*7919+Math.floor(lt*30))%13==0?1.8:1;g(Lt,e,h*(1+.42*zt[n]),a*.38*r,1)}let _=h*.3*(1+.3*_t+.15*G);for(let e=0;e<fe;e++)g(Rt,e,_,a*.42,.4);Q=[{name:`CH1`,y:0,vdiv:.1},{name:`CH2`,y:0,vdiv:.1}],$=`X-Y  Z-AXIS`,Z=`DOTS  SPECTRUM SPHERE`}function Xt(n,r,i,a,o){let s=(e,t)=>{for(let n=0;n<e&&Bt<O;n++){let e=Bt++,n=.28+.4*xt,r=Math.PI/2+(Math.random()-.5)*2*n*(Math.random()<.8?.5:1),i=(.7+1.5*Math.random()**.7)*(.75+.45*t)*Math.sqrt(a)*I;X.x[e]=X.px[e]=(Math.random()-.5)*.16,X.y[e]=X.py[e]=-I*1.02,X.vx[e]=Math.cos(r)*i,X.vy[e]=Math.sin(r)*i,X.max[e]=X.life[e]=1.2+1.6*Math.random(),X.sig[e]=.8+2.6*Math.random()**3,X.br[e]=.35+.55*Math.random()}};Vt+=r*(12+150*K)*i;let c=Math.floor(Vt);Vt-=c,s(c,bt),t(n)&&s(Math.round(90*e(n)*i),.6+bt);let l=1.25*I,u=Math.exp(-r*.55);for(let e=0;e<Bt;e++){if(X.life[e]-=r,X.life[e]<=0||X.y[e]<-I*1.3){let t=--Bt;for(let n of Object.values(X))n[e]=n[t];e--;continue}X.px[e]=X.x[e],X.py[e]=X.y[e],X.vy[e]-=l*r,X.vx[e]*=u,X.vy[e]*=u,X.x[e]+=X.vx[e]*r,X.y[e]+=X.vy[e]*r;let t=X.life[e]/X.max[e],n=yt>.2?.55+.9*Math.random():1,i=Fe*X.sig[e]*1.3,a=o*X.br[e]*Math.min(1,t*3)*n/X.sig[e];L(X.px[e],X.py[e],X.x[e],X.y[e],a*i*pe,i)}Q=[{name:`CH1`,y:0,vdiv:.2}],$=`X-Y  Z-AXIS`,Z=`DOTS  PHOSPHOR SPARKS`}function Zt(e,t,n,r,i){let a=pt;for(;a>1&&a*B>R*.45;)a--;let o=Math.max(64,Math.min(921,Math.round(a*B))),s=rt(o);q+=e*r*(.15+.5*K);let c=.6*n*(1+.08*G),l=.3*t;for(let e=0;e<3;e++){let t=s-e*o;if(t<0)break;let n=c*(1-.24*e),r=i*.55**e,a=Math.ceil(t),u=0,d=0;for(let t=0;t<=o;t++){let i=Math.min(2047,a+t%o),s=z[i]*1.3+(Ue[i]-z[i])*.5,c=q*(e%2?-1:1)+x*t/o,f=Math.max(0,n+s*l*(1-.2*e)),p=Math.cos(c)*f,m=Math.sin(c)*f;t&&L(u,d,p,m,r*(x*n/o)),u=p,d=m}}Q=[{name:`CH1`,y:0,vdiv:.25/l}],$=`POLAR  ${a}×T`,Z=`POLAR  Z-MOD`}let Qt=0;function $t(e,t){if(e<Qt&&Ae)return;Qt=e+.25;let n=t.beat.confidence>=.3&&t.beat.bpm>0?`${t.beat.bpm.toFixed(1)} BPM`:`---.- BPM`,r=U===E||U===oe?t.silent?`READY`:Qe?`TRIG'D`:`AUTO`:`XY`,i=e=>e>=1?`${e.toFixed(2)}V`:`${Math.round(e*1e3)}mV`,o=[n,r,Z,$,j,M,...Q.map(e=>`${e.name}${i(e.vdiv)}${e.y.toFixed(2)}`)].join(`|`);if(o===Ae)return;Ae=o;let s=A.width,c=A.height,u=e=>(e/ye*.5+.5)*s,d=e=>(.5-e*.5)*c,f=ve;f.setTransform(1,0,0,1,0,0),f.clearRect(0,0,s,c);let p=I*P,m=-F*P,h=(N-p)*c*.5,g=Math.max(9,Math.min(h*.34,17*be));f.font=`400 ${g}px ui-monospace, "Cascadia Mono", Consolas, monospace`,f.fillStyle=`#fff`,f.textBaseline=`middle`;let _=d((N+p)*.5),v=d(-(N+p)*.5),y=u(m),b=u(-m);f.textAlign=`left`,f.fillText(Q.map(e=>`${e.name} ${i(e.vdiv)}`).join(`   `),y,_),f.fillText(`${$}`,y,v),f.textAlign=`right`,f.fillText(r,b,_),f.fillText(n,b,v),f.textAlign=`center`,f.fillText(Z,(y+b)/2,v),U===E&&Q.forEach((e,t)=>{let n=d(e.y*P),r=y-g*.35;f.beginPath(),f.moveTo(r,n),f.lineTo(r-g*.55,n-g*.38),f.lineTo(r-g*.55,n+g*.38),f.closePath(),f.fill(),f.textAlign=`right`,f.fillText(String(t+1),r-g*.7,n)}),a(l,ke,A)}function en(e,t,n,r){let i=ee,a=T[U].persist*(r?1.5:1);i.set([j,M,ye,P*M*.5],0),i.set([xe,N,.09,.045],4),i.set([P,F,I,e],8),i.set([Math.exp(-n/.03),Math.exp(-n/a),.85,It],12),i.set([...y(ht.fast,t),1.5*(1+.25*gt)],16),i.set([...y(ht.slow,t),1.3+.5*Math.min(1,bt)+.5*gt],20),i.set([...y(ht.grat,t),.16],24),i.set([.6,.5,.012,0],28)}return c.instance({resize:Me,frame({audio:e,settings:t,dt:n,time:r}){let i=t.sensitivity,a=t.scale,o=t.speed;Gt(e,i,n,r,o),nt(e,n),lt+=n,tt+=n,J=Math.min(1,J),H<0&&lt>32/Math.max(.3,o)&&Wt(e,r);let s=e.silent||e.beat.confidence<.3||K<.16;Ne=0,Pe=0,ft=Math.max(0,ft-n/.08),Ie=1-ft,Fe=(.0042+.0035*vt)*Math.max(.8,Math.min(1.6,a));let c=.0035*Math.max(0,yt-.15);Le=(Math.random()-.5)*c,Re=(Math.random()-.5)*c;let u=(.9+.85*G+.35*gt)*(e.silent?.6:1);switch(U){case E:Kt(i,a,u,Ye);break;case ne:qt(i,a,u);break;case re:Jt(n,i,a,o,u);break;case ie:Yt(e,n,i,a,o,u);break;case ae:Xt(e,n,i,a,u);break;default:Zt(n,i,a,o,u)}It+=(Math.min(.06,Pe*.004)-It)*(1-Math.exp(-n/.1)),$t(r,e),en(r,t.hueShift,n,s),C.upload(),Ne&&(l.bindBuffer(l.ARRAY_BUFFER,ge),l.bufferSubData(l.ARRAY_BUFFER,0,k,0,Ne*8));let d=w,f=S;d.drawInstanced(Ce,f.beam,_e,6,Ne,{clear:!0,additive:!0});let p=1-je;d.draw(we[p],f.phos,[Ce.tex,we[je].tex]),d.draw(Te,f.down,[we[p].tex]),d.draw(Ee,f.blurH,[Te.tex]),d.draw(Te,f.blurV,[Ee.tex]),d.draw(De,f.down,[Te.tex]),d.draw(Oe,f.blurH,[De.tex]),d.draw(De,f.blurV,[Oe.tex]),d.draw(null,f.final,[we[p].tex,Te.tex,De.tex,ke]),je=p},dispose(){for(let e of Se)o(l,e);l.deleteTexture(ke),l.deleteBuffer(ge)}})};export{k as default};