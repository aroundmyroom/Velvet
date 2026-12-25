import{t as e}from"./shots-j3XGsknx.js";import{i as t,n,r}from"./audio-CJlcJ_wn.js";import{a as i,i as a,n as o,r as s,t as c}from"./webgl2-dIQP40bx.js";import{t as l}from"./options-B0yfKLTx.js";var u=Math.PI*2,d=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),f=(e,t,n)=>e+(t-e)*n,p=e=>{let t=d(e);return t*t*(3-2*t)},m=(e,t,n=1)=>[e[0]+t[0]*n,e[1]+t[1]*n,e[2]+t[2]*n],h=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],g=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],_=e=>{let t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]};function v(e){let t=e;return()=>(t=t*16807%0x7fffffff)/0x7fffffff}var y=256,b=256,x=.05,S=9.5,ee=.5,te=[64,32,48],ne=[8,6],re=[-210,0,40],ie=[210,190,400],C=[-34,0,118],w=64,T=32,E=[9,16,6],D=.6;function ae(){let e=document.createElement(`canvas`);e.width=2048,e.height=w*Math.ceil(E[0]*E[1]*E[2]/T);let t=e.getContext(`2d`),n=[[.285,.004,-.012],[.235,.03,.002],[.19,.046,.006],[.1,.06,0],[0,.064,-.006],[-.1,.05,-.004],[-.18,.026,0]],r=0;for(let e=0;e<E[0];e++)for(let i=0;i<E[1];i++)for(let a=0;a<E[2];a++,r++){let o=(e+.5)/E[0]*Math.PI,s=(i+.5)/E[1]*u,c=[Math.cos(o),Math.sin(o)*Math.cos(s),Math.sin(o)*Math.sin(s)],l=[Math.sin(o),-Math.cos(o)*Math.cos(s),-Math.cos(o)*Math.sin(s)],f=[0,-Math.sin(s),Math.cos(s)],p=e=>[h(e,l),h(e,f)],m=(a-1)/(E[2]-1)*u,g=a?Math.sin(m)*.85+.1:.1,_=a?g+Math.sin(m-1.2)*.6:-.06,v=a?1-.22*d(-Math.cos(m)*-1):1,y=e=>{let t=(t,n)=>[t,e*(.04+(n-.04)*Math.cos(g)),.02+(n-.04)*Math.sin(g)],n=.21*v,r=t(0,n),i=(t,n)=>[t,r[1]+e*n*v*Math.cos(_),r[2]+n*v*Math.sin(_)];return{in:[t(.13,.03),t(.165,n*.6),t(.15,n),t(-.075,n),t(-.1,n*.5),t(-.115,.03)],out:[t(.15,n),i(.1,.13),i(-.02,.28),i(-.055,.285),i(-.085,.14),t(-.075,n)]}},b=[];for(let e of[1,-1]){let t=y(e);for(let[n,r]of[[t.in,g],[t.out,_]]){let t=h([0,-e*Math.sin(r),Math.cos(r)],c);b.push({pts:n,light:t>0?.35+.65*t:.16-.16*t})}}b.push({pts:[[-.12,.03,0],[-.33,.062,.004],[-.315,0,.004],[-.33,-.062,.004],[-.12,-.03,0]],light:c[2]>0?.6:.2});let x=e=>e.pts.reduce((e,t)=>e+h(t,c),0)/e.pts.length;b.sort((e,t)=>x(e)-x(t)),t.save(),t.beginPath(),t.rect(r%T*w+1,Math.floor(r/T)*w+1,62,62),t.clip(),t.translate((r%T+.5)*w,(Math.floor(r/T)+.5)*w),t.scale(w/2/D,-32/D);let S=e=>`rgb(${Math.round(255*d(e))},0,0)`,ee=()=>{t.fillStyle=S(.3+.25*c[2]);for(let e=0;e<n.length;e++){let[r,i,a]=n[e],o=p([r,0,a]);if(t.beginPath(),t.arc(o[0],o[1],i,0,u),t.fill(),!e)continue;let[s,c,l]=n[e-1],d=p([s,0,l]),f=Math.hypot(o[0]-d[0],o[1]-d[1]);if(f<.001)continue;let m=-(o[1]-d[1])/f,h=(o[0]-d[0])/f;t.beginPath(),t.moveTo(d[0]+m*c,d[1]+h*c),t.lineTo(o[0]+m*i,o[1]+h*i),t.lineTo(o[0]-m*i,o[1]-h*i),t.lineTo(d[0]-m*c,d[1]-h*c),t.fill()}},te=!1;for(let e of b)!te&&x(e)>.01&&(ee(),te=!0),t.fillStyle=t.strokeStyle=S(e.light),t.lineWidth=.012,t.beginPath(),e.pts.forEach((e,n)=>{let r=p(e);n?t.lineTo(r[0],r[1]):t.moveTo(r[0],r[1])}),t.closePath(),t.fill(),t.stroke();te||ee(),t.restore()}return e}var oe=8192,O=256,k=200,se=3.2,A={az:7.5,el:1.28,r:.98};function ce(){let e=document.createElement(`canvas`);e.width=oe,e.height=O;let t=e.getContext(`2d`),n=v(91),r=oe/k;t.setTransform(r,0,0,-80,oe/2,O);let i=e=>{t.fillStyle=t.strokeStyle=`rgb(${Math.round(e*255)},0,0)`},a=(e,n,r)=>{t.beginPath(),t.ellipse(e,n,r,r,0,0,u),t.fill()},o=(...e)=>{t.beginPath();for(let n=0;n<e.length;n+=2)t.lineTo(e[n],e[n+1]);t.closePath(),t.fill()};for(let[e,r,o]of[[.78,.26,.2],[.58,.36,.42],[.36,.42,.62]]){i(e),t.fillRect(-100,-.1,200,.16+r*.12);for(let i=-100;i<100;i+=.1){let s=Math.sin(i*.31+e*40)*.5+Math.sin(i*.83+e*11)*.35+Math.sin(i*2.3+e*7)*.25;if(s<o-.5)continue;let c=r*(.45+.4*(s-o+.5))*(.7+.5*n());for(let e=0;e<5;e++)a(i+(n()-.5)*.22,c*(.35+.65*n()),.035+.05*n());t.fillRect(i-.06,0,.16,c*.6)}}let s=(e,r,i,a,o,c)=>{let l=e+Math.cos(i)*a,u=r+Math.sin(i)*a;if(t.lineWidth=o,t.beginPath(),t.moveTo(e,r),t.lineTo(l,u),t.stroke(),c>0)for(let e=0,t=c>2?3:2;e<t;e++)s(l,u,i+(e-(t-1)/2)*.62+(n()-.5)*.4,a*(.66+.18*n()),o*.62,c-1)},c=(e,r)=>{t.lineCap=`round`,s(e,0,Math.PI/2+(n()-.5)*.12,r*.34,r*.05,5)},l=(e,r,i)=>{for(let o=0;o<r;o++){let r=e+o*.34,s=i*(.85+.25*n());for(let e=0;e<26;e++){let t=e/26;a(r+(n()-.5)*.09,s*(.16+.84*t),.075*Math.sin(Math.PI*Math.min(.94,.2+.8*t))+.012)}t.fillRect(r-.012,0,.024,s*.3)}},d=(e,n)=>{o(e-.75*n,0,e-.75*n,.16*n,e-.42*n,.52*n,e+.32*n,.52*n,e+.62*n,.16*n,e+.62*n,0),t.fillRect(e+.1*n,.4*n,.07*n,.22*n),o(e+.75*n,0,e+.75*n,.14*n,e+.98*n,.3*n,e+1.22*n,.14*n,e+1.22*n,0)};i(.5);for(let e of[-27,46]){for(let t=0;t<15;t++){let t=e+(n()-.5)*5,r=.16+.12*n(),i=.12+.1*n();o(t-r,0,t-r,i,t,i+.14,t+r,i,t+r,0)}t.fillRect(e-.09,0,.18,.78),o(e-.11,.76,e,1.42,e+.11,.76),t.fillRect(e-.006,1.4,.012,.12),o(e+.05,0,e+.05,.3,e+.15,.5,e+.62,.5,e+.7,.3,e+.7,0)}i(.22),d(-13.5,.9),d(24,1.05),d(-62,1),d(71,.9),l(-12.2,5,1),l(17.6,9,.95),l(-46,12,1.05),l(58,8,1);for(let[e,t]of[[-19.4,.95],[-15.4,.75],[-5.8,.8],[13.2,1.15],[26.2,.9],[33.5,1.2],[-36,1.2],[-39,.8],[52,1.1],[-71,1.2]])c(e,t);let f=A.az;o(f-.36,0,f-.3,.3,f+.3,.3,f+.36,0),o(f-.27,.28,f-.155,1.16,f+.155,1.16,f+.27,.28),o(f-.48,.4,f-.48,.44,f+.48,.44,f+.48,.4),t.beginPath(),t.ellipse(f+.01,1.16,.18,.22,0,0,Math.PI),t.fill();for(let e of[-1,1])t.lineWidth=.02,t.beginPath(),t.moveTo(f+e*.46,.42),t.lineTo(f+e*.2,.2),t.stroke();for(let e=0;e<9;e++)a(f+.75+n()*.8,.1+.2*n(),.12);return e}var j=2048,M=512;function le(){let e=document.createElement(`canvas`);e.width=j,e.height=M;let t=e.getContext(`2d`),n=v(417);t.lineCap=`round`;for(let e=0;e<330;e++){let r=e/330,i=n()*j,a=M*(.42+.5*n()**.8),o=(n()-.35)*70,s=n()<.62,c=Array.from({length:3},()=>[.25+.5*n(),n()<.5?-1:1,40+60*n()]),l=Array.from({length:26},()=>[n(),n(),n()]);t.fillStyle=t.strokeStyle=`rgb(${Math.round(90*(1-r)+20*n())},0,0)`;for(let e of[-2048,0,j]){let n=i+e;if(n<-160||n>2208)continue;let r=e=>[n+o*e*e,M-a*e];t.lineWidth=2.6,t.beginPath(),t.moveTo(n,M),t.quadraticCurveTo(n,M-a*.55,...r(1)),t.stroke();for(let[e,n,i]of c){let[a,o]=r(e);t.beginPath(),t.moveTo(a,o+5),t.quadraticCurveTo(a+n*i*.5,o-i*.55,a+n*i,o-i*.12),t.quadraticCurveTo(a+n*i*.5,o-i*.4,a,o-4),t.fill()}if(s){t.lineWidth=1.5;for(let[e,n,i]of l){let[a,s]=r(.84+.17*e),c=12+22*n*(1.1-e),l=o>=0?1:-1;t.beginPath(),t.moveTo(a,s),t.quadraticCurveTo(a+l*c*.3,s-c*.8,a+l*c*(.5+.5*i),s-c*(.2+.5*i)),t.stroke()}}}}return e}var N={res:1,eye:1,right:1,up:1,fwd:1,path:1,wave:4,form:1,ctr:1,hawk:1,zen:1,mid:1,low:1,glow:1,cloud:1,land:1,sun:1,moon:1,lens:1,wind:1,fx:1,h0:1,h1:1,h2:1},ue={},de=0,P=`layout(std140) uniform U {
`;for(let e of Object.keys(N))ue[e]=de,de+=N[e]*4,P+=`  vec4 ${e}${N[e]>1?`[${N[e]}]`:``};
`;P+=`} u;
`;var F=e=>Number.isInteger(e)?`${e}.0`:`${e}`,I=e=>`vec${e.length}(${e.map(F).join(`, `)})`,L=P+`
const float TAU = 6.2831853;
float sat(float x) { return clamp(x, 0.0, 1.0); }
float hash21(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
/** Four numbers 0..1 that belong to a bird. */
vec4 dice(uint id, uint salt) {
  uvec4 v = uvec4(id, id ^ 0x9e3779b9u, salt, id * 7u + salt) * 1664525u + 1013904223u;
  v.x += v.y * v.w; v.y += v.z * v.x; v.z += v.x * v.y; v.w += v.y * v.z;
  v ^= v >> 16u;
  v.x += v.y * v.w; v.y += v.z * v.x; v.z += v.x * v.y; v.w += v.y * v.z;
  return vec4(v) / 4294967295.0;
}
`,R=`
uniform sampler2D noiseT;
float vnoise(vec2 p) {
  vec2 i = floor(p), f = p - i;
  return textureLod(noiseT, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 256.0, 0.0).r;
}
`,et=`
uniform sampler2D pathT; // rows: position + width, side + curl, other side + thickness; newest first
struct Place { float s, tau, v; };
Place place(vec4 h) {
  Place p;
  p.s = h.x + 0.028 * sin(h.x * 23.0) + 0.02 * sin(h.x * 51.0 + 1.0); // the body has lumps
  p.v = h.y * 2.0 - 1.0;
  p.tau = ${F(ee)} + sat(p.s) * ${F(S)} + 0.75 * p.v * p.v + 0.3 * sin(p.v * 3.1 + p.s * 9.0);
  return p;
}
vec4 track(float tau, int row) {
  float x = clamp(tau / ${F(x)} - u.path.x, 0.0, ${F(254)});
  int i = int(x);
  return mix(texelFetch(pathT, ivec2(i, row), 0), texelFetch(pathT, ivec2(i + 1, row), 0), x - float(i));
}
/** The front of a kick at a point of the body: 0..1. */
float front(float tau) {
  float g = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 w = u.wave[i];
    float q = max(abs(tau - w.x) - w.y * 60.0, 0.0) / 0.8; // everything behind the front is hit
    g += w.z * exp(-q * q) * exp(-max(w.y - abs(tau - w.x) / 60.0, 0.0) * 8.5);
  }
  return min(g, 1.4);
}
/** The place in the ribbon at time t, for a bird that is "ahead" seconds further along the path. */
vec3 ribbon(vec4 h, vec4 k, float t, float ahead) {
  Place p = place(h);
  float tau = max(p.tau - ahead, ${F(x)});
  vec4 a = track(tau, 0), b = track(tau, 1), c = track(tau, 2);
  float s = sat(p.s), ends = smoothstep(-0.03, 0.2, s) * (1.0 - 0.72 * smoothstep(0.62, 1.0, s));
  float w = a.w * (0.22 + 0.78 * ends) * u.path.y * (1.0 + 0.3 * sin(s * 11.0 + t * 0.31));
  // the sheet: an arc that opens and closes along the body, with a ripple, turned around the path
  float curl = b.w + 1.5 * sin(s * 7.3 - t * 0.37) + 0.8 * sin(s * 15.1 + t * 0.23);
  curl = abs(curl) < 0.05 ? 0.05 : curl;
  vec2 q = vec2(sin(curl * p.v) / curl, (1.0 - cos(curl * p.v)) / curl - 0.4 * (1.0 - cos(curl)) / curl);
  q.y += 0.20 * sin(p.v * 4.2 + s * 13.0 - t * 0.8);
  q.x += 0.10 * sin(p.v * 2.6 - s * 9.0 + t * 0.5);
  float tw = s * 2.7 + 0.8 * sin(t * 0.19 + s * 5.0);
  q = mat2(cos(tw), sin(tw), -sin(tw), cos(tw)) * q * w;
  // the snare opens a gap along the middle
  float near = exp(-pow((p.tau - u.path.w) / 2.6, 2.0));
  q += normalize(vec2(cos(tw), sin(tw))) * sign(p.v) * u.path.z * near * (5.0 + 0.42 * w);
  vec3 at = a.xyz + b.xyz * q.x + c.xyz * q.y;
  // nobody flies exactly in line; a few fly alone
  float loose = k.w < 0.05 ? 6.0 : k.w < 0.2 ? 2.0 : 0.8;
  vec3 r = vec3(h.zw, k.x) * 2.0 - 1.0;
  return at + r * abs(r) * c.w * loose + vec3(sin(t * 0.7 + k.y * 60.0), sin(t * 0.9 + k.z * 60.0), sin(t * 0.8 + k.x * 60.0)) * 0.5 * loose;
}
/** Where the bird belongs: in the ribbon, the ball or the ring, or on its way to the reeds. */
vec3 goal(vec4 h, vec4 k, float air, float t, float ahead) {
  vec3 p = ribbon(h, k, t, ahead);
  float ball = smoothstep(k.x * 0.5, k.x * 0.5 + 0.5, u.form.x), ring = smoothstep(k.y * 0.6, k.y * 0.6 + 0.4, u.form.y);
  if (ball > 0.0) {
    float y = h.x * 2.0 - 1.0, a = h.y * TAU + t * 0.55 * (1.0 + 0.5 * y), r = sqrt(1.0 - y * y);
    vec3 d = vec3(r * cos(a), y, r * sin(a));
    float bump = 1.0 + 0.13 * sin(d.x * 4.0 + t) * sin(d.y * 5.0 - t * 0.7) + 0.1 * sin(d.z * 5.0 + t * 1.3);
    p = mix(p, u.ctr.xyz + d * u.ctr.w * bump * (0.93 + 0.1 * h.z) * vec3(1.15, 0.8, 1.0), ball);
  }
  if (ring > 0.0) {
    float a = h.x * TAU + t * 0.42, e = h.y * 2.0 - 1.0, b = a * 2.0 + t * 0.5, w = 15.0 * (1.0 + 0.4 * sin(a * 3.0 - t * 0.6)) * u.path.y;
    float R = 52.0 * (1.0 + 0.1 * sin(a * 2.0 + t * 0.4)) + e * cos(b) * w, y = e * sin(b) * w + 7.0 * sin(a * 2.0 - t * 0.33);
    vec3 q = vec3(cos(a) * R, y + sin(a) * R * 0.62, sin(a) * R * 0.7);
    p = mix(p, u.ctr.xyz + q + (vec3(h.zw, k.z) - 0.5) * 3.0, ring);
  }
  if (air < 1.0) { // the funnel over the reeds: wide at the top, a drain at the bottom
    float r = 1.5 + 30.0 * pow(air, 1.9) * (0.5 + 0.5 * h.y), a = h.z * TAU + air * 7.0 + t * 0.9;
    vec3 q = ${I(C)} + vec3(cos(a) * r, 1.0 + 74.0 * pow(air, 0.8) + 5.0 * air * (h.w - 0.5), sin(a) * r);
    q.x += 16.0 * sin(air * 4.0 + t * 0.4) * air;
    q.xz += (k.xy - 0.5) * vec2(54.0, 14.0) * pow(1.0 - air, 6.0); // they spread over the reeds
    p = mix(q, p, smoothstep(0.7, 1.0, air));
  }
  return p;
}
`,tt=`
const vec3 SKY0 = ${I(re)}, SKY1 = ${I(ie)}, CELLS = ${I(te)};
const vec2 TILES = ${I(ne)};
`,nt=L+tt+`
uniform sampler2D posT;
uniform sampler2D velT;
out vec3 vVel;
void main() {
  ivec2 id = ivec2(gl_VertexID % ${y}, gl_VertexID / ${y});
  vec4 p = texelFetch(posT, id, 0);
  vVel = texelFetch(velT, id, 0).xyz;
  vec3 c = floor((p.xyz - SKY0) / (SKY1 - SKY0) * CELLS);
  bool here = p.w > 0.02 && all(greaterThanEqual(c, vec3(0.0))) && all(lessThan(c, CELLS));
  vec2 at = (vec2(mod(c.z, TILES.x), floor(c.z / TILES.x)) * CELLS.xy + c.xy + 0.5) / (TILES * CELLS.xy);
  gl_Position = here ? vec4(at * 2.0 - 1.0, 0.0, 1.0) : vec4(3.0, 3.0, 0.0, 1.0);
  gl_PointSize = 1.0;
}
`,rt=`
in vec3 vVel;
out vec4 fragColor;
void main() { fragColor = vec4(vVel, 1.0); }
`,it=L+et+tt+`
uniform sampler2D posT;
uniform sampler2D velT;
uniform sampler2D gridT;
layout(location = 0) out vec4 oPos; // position, how far it is in the air (0 = in the reeds)
layout(location = 1) out vec4 oVel; // velocity, bank

vec4 crowd(vec3 p) {
  vec3 c = clamp((p - SKY0) / (SKY1 - SKY0) * CELLS - 0.5, vec3(0.0), CELLS - 1.001);
  float z = floor(c.z);
  vec2 q = clamp(c.xy + 0.5, vec2(0.5), CELLS.xy - 0.5), size = TILES * CELLS.xy;
  vec4 a = textureLod(gridT, (vec2(mod(z, TILES.x), floor(z / TILES.x)) * CELLS.xy + q) / size, 0.0);
  z = min(z + 1.0, CELLS.z - 1.0);
  return mix(a, textureLod(gridT, (vec2(mod(z, TILES.x), floor(z / TILES.x)) * CELLS.xy + q) / size, 0.0), c.z - floor(c.z));
}
void main() {
  ivec2 id = ivec2(gl_FragCoord.xy);
  uint n = uint(id.y * ${y} + id.x);
  vec4 h = dice(n, 11u), k = dice(n, 29u);
  vec4 P = texelFetch(posT, id, 0), V = texelFetch(velT, id, 0);
  float dt = u.up.w, t = u.res.w;
  bool flies = float(n) / ${F(y*y)} < u.right.w;
  if (u.fx.y < 0.0) { // the first frame
    oPos = vec4(goal(h, k, flies ? 1.0 : 0.0, t, 0.0), flies ? 1.0 : 0.0);
    oVel = vec4((goal(h, k, oPos.w, t + 0.05, 0.05) - oPos.xyz) * 20.0, 0.0);
    return;
  }
  // up from the reeds in a stream, down again in a longer one
  float air = P.w;
  if (flies) air += air < 0.02 ? 0.03 * step(0.96, fract(h.z * 91.7 + t * (0.3 + 0.3 * h.x))) : dt / (2.2 + 3.5 * h.w);
  else air -= dt / (6.0 + 9.0 * h.w);
  air = sat(air);
  if (!flies && air <= 0.0) { oPos = vec4(goal(h, k, 0.0, t, 0.0), 0.0); oVel = vec4(0.0, 1.0, 4.0, 0.0); return; }

  vec3 here = goal(h, k, air, t, 0.0), next = goal(h, k, air, t + 0.06, 0.06);
  vec3 want = (next - here) / 0.06 + (here - P.xyz) * (1.5 + 1.2 * u.form.x);
  float top = 42.0 + 60.0 * u.form.x, l = length(want);
  want *= min(1.0, top / max(l, 1e-3));
  vec3 acc = (want - V.xyz) * (3.6 + 3.0 * u.form.x);

  // the neighbours: keep their speed, keep your distance
  vec4 g = crowd(P.xyz);
  if (g.w > 2.0) {
    acc += (g.xyz / g.w - V.xyz) * 1.1 * (1.0 - u.form.x);
    vec3 e = (SKY1 - SKY0) / CELLS;
    vec3 slope = vec3(crowd(P.xyz + vec3(e.x, 0, 0)).w - crowd(P.xyz - vec3(e.x, 0, 0)).w,
                      crowd(P.xyz + vec3(0, e.y, 0)).w - crowd(P.xyz - vec3(0, e.y, 0)).w,
                      crowd(P.xyz + vec3(0, 0, e.z)).w - crowd(P.xyz - vec3(0, 0, e.z)).w);
    acc -= slope / (g.w + 30.0) * smoothstep(60.0, 240.0, g.w) * 9.0;
  }
  // away from the falcon
  vec3 away = P.xyz - u.hawk.xyz;
  acc += normalize(away + 1e-3) * u.hawk.w * 420.0 * exp(-dot(away, away) / 130.0);
  acc += (vec3(hash21(vec2(id) + t), hash21(vec2(id) - t), hash21(vec2(id.yx) + t * 1.3)) - 0.5) * 14.0;
  l = length(acc);
  acc *= min(1.0, 170.0 / max(l, 1e-3));

  vec3 v = V.xyz + acc * dt;
  vec3 p = P.xyz + v * dt;
  if (p.y < 1.2 && air > 0.1) { p.y = 1.2; v.y = abs(v.y); }
  vec3 fw = normalize(v + vec3(0, 0, 1e-4)), rt = normalize(cross(vec3(0, 1, 0), fw) + 1e-5);
  float bank = clamp(atan(dot(acc, rt) / 13.0), -1.35, 1.35);
  oPos = vec4(p, air);
  oVel = vec4(v, mix(V.w, bank, 1.0 - exp(-dt * 7.0)));
}
`,at=L+et+`
uniform sampler2D posT;
uniform sampler2D velT;
out vec2 vUv;
flat out vec4 vLook; // level of detail, coverage, haze, how soft the edge is close by (0 = far away)
const vec2 CORNER[4] = vec2[4](vec2(-1, -1), vec2(1, -1), vec2(-1, 1), vec2(1, 1));
void main() {
  int which = gl_VertexID / 4;
  bool hawk = which == ${y*y};
  ivec2 id = ivec2(which % ${y}, which / ${y});
  uint n = uint(which);
  vec4 h = dice(n, 11u), k = dice(n, 29u);
  vec4 P = hawk ? vec4(u.hawk.xyz, 1.0) : texelFetch(posT, id, 0);
  vec4 V = hawk ? vec4(u.wind.zw, 0.0, 0.0).xzyw : texelFetch(velT, id, 0);
  Place pl = place(h);
  float g = hawk ? 0.0 : front(pl.tau) * (1.0 - u.form.x) * smoothstep(0.6, 1.0, P.w);
  vec3 fw = normalize(V.xyz + vec3(1e-4, 0, 0)), rt = normalize(cross(vec3(0, 1, 0), fw)), up = cross(fw, rt);
  // in the wave they all roll over, and show their wings
  float edge = smoothstep(0.72, 1.0, abs(pl.v)), bank = V.w + g * 1.5 * (k.x > 0.5 ? 1.0 : 0.8) + u.form.z * edge * sin(u.res.w * 31.0 + k.y * TAU) * 1.1;
  vec3 r2 = rt * cos(bank) - up * sin(bank), u2 = up * cos(bank) + rt * sin(bank);
  P.xyz += up * g * 8.0;

  vec3 d = P.xyz - u.eye.xyz;
  vec3 c = vec3(dot(d, u.right.xyz), dot(d, u.up.xyz), dot(d, u.fwd.xyz));
  vec2 at = vec2(c.x / u.res.z, c.y) * u.eye.w / max(c.z, 0.01);
  if (c.z < 1.5 || max(abs(at.x), abs(at.y)) > 1.0 + 1.2 / c.z || (!hawk && (P.w < 0.025 || k.x * k.x > c.z / 24.0 || c.z < 4.0))) { gl_Position = vec4(3.0, 3.0, 0.0, 1.0); vUv = vec2(0.0); vLook = vec4(0.0); return; }
  float px = u.eye.w * u.res.y * 0.5 / c.z;                   // pixels per metre here
  float size = u.fwd.w * (0.86 + 0.28 * k.z) * (1.0 + 0.75 * g) * (hawk ? 2.7 : 1.0);
  float span = size * px, blur = u.lens.y * abs(1.0 / u.lens.x - 1.0 / c.z) * u.res.y;
  float wide = sqrt(span * span + blur * blur * 1.6), cover = span * span / (wide * wide);
  if (wide < 2.4) { cover *= wide * wide / 5.76; wide = 2.4; }
  cover *= 1.0 + 0.5 * g;

  vec3 v = -d / length(d);
  float cs = clamp(dot(v, fw), -1.0, 1.0);
  float th = acos(cs), ph = atan(dot(v, u2), dot(v, r2));
  vec3 X = normalize(fw - v * cs), Y = -sin(ph) * r2 + cos(ph) * u2;
  vec2 x2 = vec2(dot(X, u.right.xyz), dot(X, u.up.xyz)), y2 = vec2(dot(Y, u.right.xyz), dot(Y, u.up.xyz));
  // starlings beat their wings in bursts, and more while they climb
  float rate = hawk ? 5.0 : 9.0 + 3.0 * k.x, beat = u.res.w * rate + k.y * 17.0;
  bool glide = (hawk ? 0.55 : 0.18) > 0.5 + 0.5 * sin(u.res.w * (1.1 + k.z) + k.w * 40.0) + 0.02 * V.y - 0.6 * g;
  float pose = glide ? 0.0 : 1.0 + mod(floor(fract(beat) * 5.0), 5.0);
  float i = clamp(floor(th / 3.14159265 * ${F(E[0])} + (k.z - 0.5) * 0.5), 0.0, ${F(E[0]-1)});
  float j = mod(floor(ph / TAU * ${F(E[1])} + 0.5 * (k.w - 0.5) + 32.0), ${F(E[1])});
  float cell = (i * ${F(E[1])} + j) * ${F(E[2])} + pose;

  // only the part of the cell that can hold the bird: it is longer across its wings
  vec2 q = min(vec2(0.37, 0.53) + 1.0 / wide, ${F(D*.97)}) * CORNER[gl_VertexID % 4];
  vUv = (vec2(mod(cell, ${F(T)}), floor(cell / ${F(T)})) + vec2(q.x, -q.y) / ${F(D*2)} + 0.5) / vec2(${F(T)}, ${F(Math.ceil(E[0]*E[1]*E[2]/T))});
  float far = 1.0 - exp(-length(d) * u.zen.w);
  vLook = vec4(max(0.0, log2(${F(w/D/2)} / wide) - 0.4), min(cover, 1.6), hawk ? far * 0.5 : far, 0.0);
  // larger than it was drawn: redraw the edge from the blurred drawing
  if (wide > 70.0) vLook = vec4(1.0 + min(blur / wide * 2.0, 1.5), 1.0, far, clamp(26.0 / wide + blur / wide * 1.6, 0.04, 0.5));
  at += (x2 * q.x + y2 * q.y) * wide * 2.0 / u.res.y * vec2(1.0 / u.res.z, 1.0);
  gl_Position = vec4(at.x, at.y * FLIP_Y, 0.0, 1.0);
}
`,ot=L+`
uniform sampler2D birdT;
in vec2 vUv;
flat in vec4 vLook;
out vec4 fragColor;
void main() {
  vec4 c = textureLod(birdT, vUv, vLook.x);
  float a = min(c.a * vLook.y, 1.0);
  if (vLook.w > 0.0) a = smoothstep(0.45 - vLook.w, 0.45 + vLook.w, c.a);
  fragColor = vec4(c.r / max(c.a, 0.01) * a, vLook.z * a, 0.0, a);
}
`,st=c+L+R+`
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.1; a *= 0.5; } return s; }
void main() {
  vec2 n = vec2(vUv.x * 2.0 - 1.0, 1.0 - vUv.y * 2.0);
  vec3 d = normalize(u.fwd.xyz * u.eye.w + u.right.xyz * n.x * u.res.z + u.up.xyz * n.y);
  d.y = abs(d.y);
  float e = d.y;
  vec3 c = mix(u.low.xyz, u.mid.xyz, smoothstep(0.0, 0.26, e));
  c = mix(c, u.zen.xyz, smoothstep(0.16, 0.85, e));
  float a = max(dot(d, u.sun.xyz), 0.0);
  vec3 light = u.glow.xyz * (0.55 * pow(a, 5.0) * exp(-e * 3.0) + 0.8 * pow(a, 40.0 / u.glow.w) + 1.6 * pow(a, 700.0));
  float m = max(dot(d, u.moon.xyz), 0.0);
  light += vec3(0.75, 0.88, 1.0) * u.moon.w * (0.05 * pow(m, 12.0) + 0.20 * pow(m, 180.0) + 0.8 * pow(m, 2600.0));
  c += light;
  // high, thin cloud, stretched by the wind and seen at an angle
  vec2 q = d.xz / (e + 0.10);
  q = mat2(0.96, 0.28, -0.28, 0.96) * q * vec2(0.55, 1.5) + vec2(u.res.w * 0.006, 0.0);
  float w = fbm(q * 1.3 + 0.7 * fbm(q * 0.7)), veil = fbm(q * vec2(0.5, 3.3) + 9.0);
  float k = smoothstep(0.66 - 0.36 * u.mid.w, 1.02 - 0.2 * u.mid.w, w * 0.72 + veil * 0.45) * smoothstep(0.015, 0.14, e) * u.mid.w;
  vec3 lit = u.cloud.xyz * (0.55 + 0.7 * pow(a, 3.0)) + light * 0.7;
  c = mix(c, lit, k * 0.75);
  fragColor = vec4(c, k);
}
`,ct=c+L+R+`
uniform sampler2D skyT;
uniform sampler2D flockT;
uniform sampler2D lineT;
uniform sampler2D reedT;

vec2 onScreen(vec3 d) {
  float z = max(dot(d, u.fwd.xyz), 0.05);
  return vec2(dot(d, u.right.xyz) / u.res.z, -dot(d, u.up.xyz)) * u.eye.w / z * 0.5 + 0.5;
}
float bar(vec2 p, vec2 a, vec2 b, float soft) { vec2 q = max(abs(p - a) - b, 0.0); return 1.0 - smoothstep(0.0, soft, length(q)); }

/** The birds: dark, with the air between us and them, and some light from where the sun went. */
vec3 birds(vec3 c, vec3 d, vec3 air, vec4 b) {
  if (b.a < 0.004) return c;
  vec2 t = b.xy / b.a;
  float back = pow(max(dot(d, u.sun.xyz), 0.0), 6.0);
  vec3 ink = u.zen.xyz * 0.05 * (0.3 + t.x) + air * 0.035 * t.x + u.glow.xyz * 0.05 * t.x * back;
  return mix(c, mix(ink, air, sat(t.y)), b.a);
}
/** Everything beyond the fields, in a direction above the horizon. */
vec3 beyond(vec3 d, float px, bool mirrored) {
  vec2 uv = onScreen(d);
  vec3 c = textureLod(skyT, clamp(uv, 0.002, 0.998), 0.0).rgb;
  vec3 low = c;
  float cloud = textureLod(skyT, clamp(uv, 0.002, 0.998), 0.0).a;
  // stars, the moon, the sun
  if (u.cloud.w > 0.01) {
    vec2 g = vec2(atan(d.x, d.z), asin(d.y)) * 190.0, i = floor(g);
    float r = hash21(i);
    vec2 o = fract(g) - 0.5 - 0.35 * (vec2(hash21(i + 7.0), hash21(i + 13.0)) * 2.0 - 1.0);
    float s = step(0.962, r) * exp(-dot(o, o) * 170.0) * (0.12 + 3.5 * pow(fract(r * 371.0), 9.0));
    c += s * u.cloud.w * (1.0 - cloud) * smoothstep(0.03, 0.35, d.y) * (0.75 + 0.25 * sin(u.res.w * 3.0 + r * 900.0));
  }
  float m = length(cross(d, u.moon.xyz));
  if (u.moon.w > 0.01 && m < 0.06 && dot(d, u.moon.xyz) > 0.0) {
    vec3 x = normalize(cross(vec3(0, 1, 0), u.moon.xyz)), y = cross(u.moon.xyz, x);
    vec2 q = vec2(dot(d, x), dot(d, y)) / 0.021;
    float r2 = dot(q, q), disc = 1.0 - smoothstep(1.0 - px * 60.0, 1.0 + px * 60.0, sqrt(r2));
    if (disc > 0.0) {
      float z = sqrt(max(1.0 - r2, 0.0)), seas = vnoise(q * 1.7 + 4.0) * 0.6 + vnoise(q * 4.1 + 1.0) * 0.3 + vnoise(q * 9.0) * 0.15;
      float lit = smoothstep(-0.05, 0.35, dot(vec3(q, z), normalize(vec3(-0.55, 0.15, 0.82))));
      c = mix(c, vec3(1.5, 1.42, 1.25) * (0.5 + 0.6 * smoothstep(0.62, 0.36, seas)) * lit + c * 0.6, disc * min(u.moon.w, 1.0) * (1.0 - 0.6 * cloud));
    }
  }
  float s = length(cross(d, u.sun.xyz));
  if (u.sun.w > 0.0 && dot(d, u.sun.xyz) > 0.0) c += u.glow.xyz * u.sun.w * (1.0 - smoothstep(0.0155, 0.0175, s)) * 9.0;

  // the far side of the polder
  float el = degrees(asin(clamp(d.y, 0.0, 1.0)));
  if (el < ${F(se)}) {
    float az = degrees(atan(d.x, d.z));
    vec2 p = vec2(az / ${F(k)} + 0.5, 1.0 - el / ${F(se)});
    float deg = degrees(px);
    vec4 l = textureLod(lineT, p, max(0.0, log2(deg * ${F(oe/k)})));
    vec2 q = vec2(az, el) - ${I([A.az,A.el])};
    if (dot(q, q) < ${F((A.r+.1)**2)}) { // four sails, each a spar with a frame on one side
      float cs = cos(u.wind.x), sn = sin(u.wind.x), sail = 0.0;
      q = mat2(cs, sn, -sn, cs) * q;
      for (int i = 0; i < 4; i++) {
        sail = max(sail, bar(q, vec2(0.0, ${F(A.r/2)}), vec2(0.014, ${F(A.r/2)}), deg));
        vec2 k = vec2(fract(q.x / 0.055) - 0.5, fract(q.y / 0.075) - 0.5);
        float mesh = max(smoothstep(0.30, 0.44, abs(k.x)), smoothstep(0.30, 0.44, abs(k.y)));
        sail = max(sail, bar(q, vec2(0.085, ${F(A.r*.58)}), vec2(0.075, ${F(A.r*.4)}), deg) * mix(mesh, 0.55, sat(deg * 25.0)));
        q = vec2(q.y, -q.x);
      }
      l = mix(l, vec4(0.2, 0.0, 0.0, 1.0), sail);
    }
    if (l.a > 0.0) {
      float haze = sat(l.r / l.a * 0.85 + 0.10 + u.low.w * 0.5 * exp(-el * 2.0));
      c = mix(c, mix(u.land.xyz * 0.25, low, haze), l.a);
    }
  }
  if (mirrored && uv.y > 0.0 && uv.x > 0.0 && uv.x < 1.0) {
    vec2 o = vec2(0.0, 1.5) / u.res.xy;
    c = birds(c, d, low, 0.4 * textureLod(flockT, uv, 0.0) + 0.3 * textureLod(flockT, uv + o, 0.0) + 0.3 * textureLod(flockT, uv - o, 0.0));
  }
  return c;
}
/** One row of reeds, z metres away and h high; returns coverage and tone. */
vec2 reeds(vec3 d, float z, float h, float px, float seed) {
  vec2 fl = normalize(u.fwd.xz);
  float ahead = dot(d.xz, fl);
  if (ahead < 0.05) return vec2(0.0);
  float k = z / ahead, y = (u.eye.y + d.y * k) / h;
  if (y > 1.02 || y < 0.0) return vec2(0.0);
  float x = dot(d.xz, vec2(fl.y, -fl.x)) * k + atan(fl.x, fl.y) * z + seed, t = u.res.w;
  float gust = sin(t * 0.7 + x * 0.35) * 0.5 + sin(t * 1.9 + x * 1.1) * 0.3 + sin(t * 5.1 + x * 2.7) * 0.07 + u.wind.y * 1.2 * sin(t * 9.0 + x * 1.7);
  x += (0.05 + 0.05 * gust) * h * y * y;
  float lod = max(0.0, log2(px * k / h * ${F(M)}) - 0.3);
  vec4 c = textureLod(reedT, vec2(x / (h * ${F(j/M)}), 1.0 - clamp(y, 0.004, 0.996)), lod);
  return vec2(c.a, c.r / max(c.a, 0.01));
}
void main() {
  vec2 n = vec2(vUv.x * 2.0 - 1.0, 1.0 - vUv.y * 2.0);
  vec3 v = u.fwd.xyz * u.eye.w + u.right.xyz * n.x * u.res.z + u.up.xyz * n.y;
  float px = 2.0 / (u.res.y * length(v)); // the size of a pixel, in radians
  vec3 d = normalize(v), r = d;
  float water = 0.0, far = 1.0;
  vec3 field = vec3(0.0);
  bool ground = d.y < 0.0;
  if (ground) {
    float k = u.eye.y / max(-d.y, 1e-4);
    vec2 p = u.eye.xz + d.xz * k;
    float foot = px * k, deep = foot / max(-d.y, 1e-3); // a pixel on the ground, across and away
    far = 1.0 - exp(-k * 0.0012 * (1.0 + 1.6 * u.low.w) / (1.0 + u.eye.y * 0.02));
    float over = foot + deep * abs(d.x / max(d.z, 0.1)); // and sideways
    // the polder: long strips of grass between ditches, and one wide canal
    float lane = abs(fract(p.x / 38.0 + 0.27) - 0.5) * 38.0, wob = mix(vnoise(p * vec2(0.6, 0.11)), 0.5, sat(deep * 0.12)) * 0.5;
    float bank = 18.25 - wob * 0.8, ditch = smoothstep(bank - over, bank + over + 0.05, lane) * min(1.0, 1.4 / over);
    float mid = -9.0 + 14.0 * sin(p.y * 0.006 + 0.6) + p.y * 0.07, cd = abs(p.x - mid) - 6.5 - 1.6 * mix(vnoise(p * vec2(0.23, 0.12)), 0.5, sat(deep * 0.1));
    float canal = 1.0 - smoothstep(-over, over + 0.05, cd);
    float low = vnoise(p * vec2(0.055, 0.035) + 3.0) * 0.62 + vnoise(p * vec2(0.17, 0.11)) * 0.27 + vnoise(p * vec2(0.9, 0.5)) * 0.11;
    float wet = u.land.w, flood = smoothstep(0.80 - wet * 0.62 - 0.012, 0.80 - wet * 0.62 + 0.02 + min(deep * 0.02, 0.2), low) * step(0.01, wet);
    water = max(max(ditch, canal), flood);
    // grass: tufts close by, strips of mown and rough further off
    if (water < 0.996) {
    float fine = mix(vnoise(p * vec2(9.0, 4.0)), 0.5, sat(deep * 3.0)), rough = mix(vnoise(p * vec2(1.3, 0.5)), 0.5, sat(deep * 0.35));
    float strip = hash21(vec2(floor(p.x / 38.0 + 0.27), floor(p.y / 150.0)));
    field = u.land.xyz * (0.45 + 0.55 * fine) * (0.6 + 0.7 * rough) * (0.75 + 0.6 * strip);
    float edge = exp(-abs(cd) * 0.9) * (1.0 - canal) + exp(-abs(lane - bank) * 1.6) * 0.7;
    field *= 1.0 - 0.55 * sat(edge);
    }
    if (water > 0.004) {
    // ripples; less of them far away, where they would only make noise
    vec2 q = p * vec2(1.1, 2.2) + vec2(0.0, u.res.w * 0.6);
    float calm = 1.0 / (1.0 + deep * 1.2);
    vec2 rip = (vec2(vnoise(q * 1.7), vnoise(q * 1.7 + 19.0)) + 0.5 * vec2(vnoise(q * 4.3 + u.res.w * 0.5), vnoise(q * 4.3 - 9.0)) - 0.75) * (0.022 + 0.05 * u.wind.y) * calm;
    r = normalize(vec3(d.x + rip.x, abs(d.y) + abs(rip.y) * 0.8 + 0.0006, d.z));
    }
  }
  vec3 c = vec3(0.0);
  if (!ground || water > 0.004) c = beyond(r, px, ground);
  if (ground) {
    float f = 0.06 + 0.94 * pow(1.0 - sat(-d.y), 5.0);
    c = c * f * 0.94 + u.zen.xyz * 0.02;
    c = mix(field, c, water);
    vec3 haze = textureLod(skyT, clamp(onScreen(normalize(vec3(d.x, 0.004, d.z))), 0.002, 0.998), 0.0).rgb;
    c = mix(c, haze, far);
  }
  // mist over the fields
  float m = u.low.w / (1.0 + u.eye.y * 0.06) * exp(-abs(d.y) * 34.0);
  if (m > 0.004) {
  m *= (0.55 + 0.6 * vnoise(vec2(atan(d.x, d.z) * 9.0 + u.res.w * 0.02, d.y * 60.0)));
  c = mix(c, textureLod(skyT, clamp(onScreen(normalize(vec3(d.x, 0.02, d.z))), 0.002, 0.998), 0.0).rgb, sat(m) * 0.8);
  }
  vec4 b = textureLod(flockT, vUv, 0.0);
  if (b.a > 0.0) c = birds(c, d, textureLod(skyT, clamp(onScreen(vec3(d.x, max(d.y, 0.01), d.z)), 0.002, 0.998), 0.0).rgb, b);
  // reeds: the bed where the birds sleep, and the ones beside the camera
  vec3 dark = u.zen.xyz * 0.035 + u.low.xyz * 0.012;
  if (u.lens.w > 0.0 && abs(d.y) < 0.05) {
    vec2 a = reeds(d, ${F(C[2])} - 4.0, 3.4 * u.lens.w, px, 0.0);
    float x = d.x / max(d.z, 0.05) * ${F(C[2])} - (${F(C[0])});
    a.x *= smoothstep(36.0, 26.0, abs(x) + 7.0 * vnoise(vec2(x * 0.2, 1.0)));
    c = mix(c, mix(dark + u.low.xyz * 0.10 * a.y, u.low.xyz, 0.09), a.x);
  }
  if (u.lens.z > 0.0) {
    vec2 a = reeds(d, 11.0, 2.9 * u.lens.z, px, 3.0), b = reeds(d, 6.5, 2.35 * u.lens.z, px, 41.0);
    float rim = pow(max(dot(d, u.sun.xyz), 0.0), 8.0);
    c = mix(c, dark + (u.low.xyz * 0.16 + u.glow.xyz * 0.22 * rim) * a.y, a.x);
    c = mix(c, dark * 0.7 + (u.low.xyz * 0.10 + u.glow.xyz * 0.16 * rim) * b.y, b.x);
  }
  fragColor = vec4(min(c, 24.0), 1.0);
}
`,lt=c+`
uniform sampler2D src;
void main() {
  vec2 px = 1.0 / vec2(textureSize(src, 0));
  vec3 c = textureLod(src, vUv, 0.0).rgb * 4.0;
  c += textureLod(src, vUv + px * vec2(-1.0, -1.0), 0.0).rgb + textureLod(src, vUv + px * vec2(1.0, -1.0), 0.0).rgb;
  c += textureLod(src, vUv + px * vec2(-1.0, 1.0), 0.0).rgb + textureLod(src, vUv + px, 0.0).rgb;
  fragColor = vec4(c / 8.0, 1.0);
}
`,ut=c+`
uniform sampler2D lower;
uniform sampler2D same;
void main() {
  vec2 px = 0.5 / vec2(textureSize(lower, 0));
  vec3 c = textureLod(lower, vUv + px * vec2(-2.0, 0.0), 0.0).rgb + textureLod(lower, vUv + px * vec2(2.0, 0.0), 0.0).rgb
         + textureLod(lower, vUv + px * vec2(0.0, -2.0), 0.0).rgb + textureLod(lower, vUv + px * vec2(0.0, 2.0), 0.0).rgb;
  c += 2.0 * (textureLod(lower, vUv + px * vec2(-1.0, -1.0), 0.0).rgb + textureLod(lower, vUv + px * vec2(1.0, -1.0), 0.0).rgb
            + textureLod(lower, vUv + px * vec2(-1.0, 1.0), 0.0).rgb + textureLod(lower, vUv + px, 0.0).rgb);
  fragColor = vec4(textureLod(same, vUv, 0.0).rgb * 0.4 + c / 12.0 * 0.7, 1.0);
}
`,dt=c+L+`
uniform sampler2D sceneT;
uniform sampler2D bloomT;
vec3 film(vec3 x) { x = max(x - 0.002, 0.0); return (x * (6.2 * x + 0.5)) / (x * (6.2 * x + 1.7) + 0.06); }
void main() {
  vec2 q = (vUv - 0.5) * vec2(min(u.res.z, 1.8), min(1.0 / u.res.z, 1.8));
  vec3 c = textureLod(sceneT, vUv, 0.0).rgb;
  c = mix(c, textureLod(bloomT, vUv, 0.0).rgb, u.fx.w);
  c *= u.fx.z * (1.0 - 0.42 * smoothstep(0.12, 1.15, dot(q, q)));
  c = max(vec3(dot(u.h0.xyz, c), dot(u.h1.xyz, c), dot(u.h2.xyz, c)), 0.0);
  c = max(mix(vec3(dot(c, vec3(0.25, 0.65, 0.1))), c, 1.22), 0.0);
  c = film(c * abs(u.fx.y));
  vec2 g = vUv * u.res.xy + fract(u.res.w * vec2(7.13, 11.7)) * 613.0;
  float n = fract(fract(dot(g, vec2(0.7548777, 0.5698403))) * fract(dot(g, vec2(0.3819660, 0.2360680))) * 913.7) - 0.5;
  float y = dot(c, vec3(0.3, 0.6, 0.1));
  c += n * u.fx.x * (0.4 + 1.6 * y * (1.0 - y));
  fragColor = vec4(c, 1.0);
}
`,z=[`gold`,`rose`,`ember`,`blue`,`moon`,`dawn`],en={gold:{zen:[.085,.165,.26],mid:[.33,.34,.31],low:[.9,.42,.2],glow:[1.5,.52,.17],cloud:[.95,.66,.44],land:[.075,.07,.024],haze:55e-5,cover:.6,mist:.25,spread:1.3,stars:0,sun:[-21,4.6,1],moon:0,exposure:.62},rose:{zen:[.055,.115,.14],mid:[.23,.235,.22],low:[.52,.2,.145],glow:[.85,.3,.14],cloud:[.52,.29,.25],land:[.03,.033,.015],haze:5e-4,cover:.25,mist:.2,spread:1,stars:0,sun:[-21,-3,0],moon:0,exposure:.85},ember:{zen:[.028,.042,.095],mid:[.18,.095,.13],low:[.84,.2,.062],glow:[.95,.22,.05],cloud:[.72,.19,.095],land:[.018,.016,.01],haze:46e-5,cover:.85,mist:.15,spread:1.2,stars:.1,sun:[-21,-2.2,0],moon:0,exposure:.74},blue:{zen:[.015,.032,.066],mid:[.055,.105,.155],low:[.27,.21,.225],glow:[.4,.17,.11],cloud:[.085,.105,.165],land:[.01,.013,.013],haze:55e-5,cover:.4,mist:.55,spread:1,stars:.35,sun:[-21,-7,0],moon:.25,exposure:1.15},moon:{zen:[.007,.013,.032],mid:[.02,.041,.078],low:[.062,.1,.145],glow:[0,0,0],cloud:[.055,.075,.105],land:[.006,.008,.009],haze:59e-5,cover:.5,mist:.7,spread:1,stars:1,sun:[-21,-12,0],moon:1,exposure:1.5},dawn:{zen:[.1,.16,.23],mid:[.35,.3,.315],low:[.85,.5,.36],glow:[1.25,.65,.36],cloud:[.9,.56,.46],land:[.05,.055,.032],haze:8e-4,cover:.4,mist:1,spread:1.6,stars:0,sun:[19,2.2,.7],moon:0,exposure:.66}};function tn(e,t,n){let r=r=>f(e[r],t[r],n),i=r=>[0,1,2].map(i=>f(e[r][i],t[r][i],n));return{zen:i(`zen`),mid:i(`mid`),low:i(`low`),glow:i(`glow`),cloud:i(`cloud`),land:i(`land`),haze:r(`haze`),cover:r(`cover`),mist:r(`mist`),spread:r(`spread`),stars:r(`stars`),moon:r(`moon`),exposure:r(`exposure`),sun:[0,1,2].map(r=>f(e.sun[r],t.sun[r],n))}}var nn=(e,t)=>{let n=e*Math.PI/180,r=t*Math.PI/180;return[Math.sin(n)*Math.cos(r),Math.sin(r),Math.cos(n)*Math.cos(r)]},B={wide:{at:[0,2.6,0],fov:41,horizon:-.8,follow:.22,reeds:0,wet:.22,aperture:0,sink:0,beats:24,weight:3,calm:!0},mirror:{at:[6,1.5,20],fov:47,horizon:-.26,follow:.15,reeds:0,wet:1,aperture:0,sink:6,beats:20,weight:2.4,calm:!0},tele:{at:[0,3,0],fov:20,horizon:-2,follow:1,reeds:0,wet:.2,aperture:0,sink:0,beats:12,weight:2,calm:!0},inside:{at:[0,0,0],fov:56,horizon:-9,follow:0,reeds:0,wet:.3,aperture:.05,sink:0,beats:8,weight:1.8,calm:!1},under:{at:[0,1.7,168],fov:62,horizon:-9,follow:1,reeds:0,wet:0,aperture:0,sink:12,beats:8,weight:1.2,calm:!1},reeds:{at:[-12,1.7,0],fov:30,horizon:-.62,follow:.3,reeds:1,wet:.5,aperture:0,sink:26,beats:16,weight:1.8,calm:!0}},rn=Object.keys(B),an=[`ribbon`,`ball`,`ring`,`roost`],on=2304e3,sn=[1,.85,.72,.6];function cn(e){let t=!!e.getExtension(`EXT_color_buffer_float`),n=()=>{let n=e.createTexture();return e.bindTexture(e.TEXTURE_2D,n),e.texStorage2D(e.TEXTURE_2D,1,t?e.RGBA32F:e.RGBA16F,y,y),a(e,`nearest`),n},r=n(),i=n(),o=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,o),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,r,0),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT1,e.TEXTURE_2D,i,0),e.drawBuffers([e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1]),e.bindFramebuffer(e.FRAMEBUFFER,null),{pos:r,vel:i,target:{tex:r,fbo:o,w:y,h:y}}}var ln=async({container:c,metadata:l})=>{let u=new URLSearchParams(location.search),re=e(rn,u.get(`shot`),()=>Z,(e,t)=>{ns=rs=0,t&&t!==Z&&cs(t)}),ie=z.findIndex(e=>e===u.get(`sky`)),C=an.find(e=>e===u.get(`form`)),w=await i(c,`murmuration`,{crowd:{vs:nt,fs:rt,textures:[`posT`,`velT`]},fly:{fs:it,textures:[`pathT`,`posT`,`velT`,`gridT`]},birds:{vs:at,fs:ot,textures:[`posT`,`velT`,`birdT`]},sky:{fs:st,textures:[`noiseT`]},land:{fs:ct,textures:[`noiseT`,`skyT`,`flockT`,`lineT`,`reedT`]},down:{fs:lt,textures:[`src`]},up:{fs:ut,textures:[`lower`,`same`]},film:{fs:dt,screen:!0,textures:[`sceneT`,`bloomT`]}},de);if(!w.ok)return w.notice;let{gl:T,canvas:E,prog:D,ubo:oe,passes:O}=w,k=(e,t,n=0)=>oe.data.set(t,ue[e]+n*4),se=async(e,t)=>{let n=e(),r=T.createTexture();return T.bindTexture(T.TEXTURE_2D,r),T.pixelStorei(T.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),T.texImage2D(T.TEXTURE_2D,0,T.RGBA8,T.RGBA,T.UNSIGNED_BYTE,n),T.pixelStorei(T.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),T.generateMipmap(T.TEXTURE_2D),a(T,`trilinear`),t&&T.texParameteri(T.TEXTURE_2D,T.TEXTURE_WRAP_S,T.REPEAT),await new Promise(e=>setTimeout(e)),r},A=await se(ae,!1),j=await se(ce,!0),M=await se(le,!0),N=T.createTexture();{let e=v(5),t=new Uint8Array(65536).map(()=>e()*256);T.bindTexture(T.TEXTURE_2D,N),T.pixelStorei(T.UNPACK_ALIGNMENT,1),T.texImage2D(T.TEXTURE_2D,0,T.R8,256,256,0,T.RED,T.UNSIGNED_BYTE,t),T.pixelStorei(T.UNPACK_ALIGNMENT,4),a(T,`linear`),T.texParameteri(T.TEXTURE_2D,T.TEXTURE_WRAP_S,T.REPEAT),T.texParameteri(T.TEXTURE_2D,T.TEXTURE_WRAP_T,T.REPEAT)}let P=[cn(T),cn(T)],F=0,I=o(T,te[0]*ne[0],te[1]*ne[1],`rgba16f`),L=new Float32Array(b*3*4),R=T.createTexture();T.bindTexture(T.TEXTURE_2D,R),T.texStorage2D(T.TEXTURE_2D,1,T.RGBA32F,b,3),a(T,`nearest`);let et,tt,ln,un=[],V=[],dn=[],er=[1,1,1],H=1.78,tr=2,nr=2,rr=0,ir=!1,ar=0,or=0,sr=0;function cr(e,t,n){er=[e,t,n];let r=Math.max(1,e),i=Math.max(1,t),a=Math.min(n,Math.sqrt(on/(r*i)));tr=E.width=Math.max(2,Math.round(r*a)),nr=E.height=Math.max(2,Math.round(i*a)),H=tr/nr;for(let e of dn)s(T,e);dn=[];let c=(e,t)=>{let n=o(T,Math.ceil(tr*e),Math.ceil(nr*e),t);return dn.push(n),n},l=sn[rr];et=c(l,`rgba8`),ln=c(l,`rgba16f`),tt=c(.25,`rgba16f`),un=[4,8,16,32,64].map(e=>c(1/e,`rgba16f`)),V=[4,8,16,32].map(e=>c(1/e,`rgba16f`))}function lr(e){if(ir||(ar+=e,++or<(rr?90:60)))return;let t=ar/or*1e3;ar=or=0,t<20.5?sr=0:sr&&t>sr*.95?(rr--,ir=!0,cr(...er)):rr===sn.length-1?ir=!0:(sr=t,rr++,cr(...er))}let U={beat:.5,steady:0,kick:0,count:0,hit:0,bar:!1,pulse:0,hat:0,bass:0,energy:0,snareHit:0,melody:.4},W=-1,ur=0,dr=0,G=0,ei=0,ti=.05,ni=0,ri=0,ii=99,ai=0,oi=.3,si=!1,ci=.4,li=.6;function ui(e,i,a){let o=e=>Math.exp(-a/e),s=(e,t,n)=>e+(Math.min(1.3,t*i)-e)*(1-o(n)),c=e.silent?0:e.level.rms;e.beat.confidence>.3&&e.beat.period>0&&(U.beat=d(e.beat.period,.3,1.1)),U.hit=r(e)?d(t(e)*Math.sqrt(i),.06,1):0,U.hit&&U.count++,U.steady+=(p((e.silent?0:e.beat.confidence-.3)/.4)-U.steady)*(1-o(1.5)),U.kick=U.hit?e.beat.isBeat?U.hit*(.3+.7*U.steady)*(.5+.5*d(e.beat.strength*1.4)):U.hit*.3:0,U.bar=U.hit>0&&(e.beat.barKnown?e.beat.barBeat===0:U.count%4==0),U.pulse=Math.max(U.pulse*o(.13),U.hit),U.hat=s(U.hat,e.silent?0:e.onsets.hat.envelope,.03),U.snareHit=e.onsets.snare.hit?d(.4+.5*e.onsets.snare.strength)*Math.min(1.2,Math.sqrt(i))*(.25+.75*U.steady):0,U.bass=s(U.bass,e.silent?0:(e.bands.sub+e.bands.bass)*.5,.2),U.energy=s(U.energy,c*2.2,.45);let l=e.spectrum({fftSize:2048,smoothing:.8}),u=e.sampleRate/2048,f=0,m=0;for(let e=0;e<24;e++){let t=250*12**(e/24),r=Math.floor(t/u),i=n(l,r,Math.max(r+1,Math.floor(t*1.109/u)))/255;f+=i*i*i*e,m+=i*i*i}if(m>.02&&!e.silent){let e=f/m/24;ci=Math.min(e,ci+(e-ci)*(1-o(5))),li=Math.max(e,li+(e-li)*(1-o(5))),U.melody+=(d((e-ci)/Math.max(.1,li-ci))-U.melody)*(1-o(.25))}else U.melody+=(.4-U.melody)*(1-o(1));W<0?c>0&&(W=G=ur=c):(W+=(c-W)*(1-o(.3)),G+=(c-G)*(1-o(6)),ei+=a),ti=Math.max(.05,Math.max(ti*o(150),G)),ur+=(c-ur)*(1-o(1.1)),dr+=((e.silent?0:.5*e.beat.confidence+.5*e.beat.strength)-dr)*(1-o(2.5)),oi=p((ur/ti-.3)/.45)*d(.1+.5*d(G/.28)+.42*dr)**1.5;let h=G>.01?d((W/G-1.1)*3)*d((ei-3)/3):0;ni+=(h-ni)*(1-o(h>ni?.12:1.1)),ii+=a,(si=ni>.5&&ri<=.5&&ii>9&&ei>8&&W>.2&&G<ti*.8)&&(ii=0),ri=ni,ai=e.silent?ai+a:0}let K=Math.random()*200,di=Math.random()*40,ea=0,ta=0,na=0,ra=24,ia=1,aa=0,oa=[0,70,215],q=[1,0,0],J=[0,1,0],sa=e=>{let t=d(H/1.78,.4,1.1),n=H<1?1.35:1;return[t*(92*Math.sin(e)+34*Math.sin(e*2.31+1)),(70-na)*(n>1?1.15:1)+n*(20*Math.sin(e*1.7+.5)+15*Math.sin(e*.73+2))+ta,215+52*Math.sin(e*1.31+4)]};function ca(e,t){let n=sa(di),r=sa(di+.01);di+=e*t/(Math.hypot(r[0]-n[0],r[1]-n[1],r[2]-n[2])/.01+8);let i=sa(di),a=_(m(i,oa,-1));Math.hypot(...m(i,oa,-1))>1e-4&&(q=_(m(q,m(a,q,-1),.5))),oa=i,J=_(m(J,q,-h(J,q)));let o=g(q,J),s=Math.cos(aa),c=Math.sin(aa);L.copyWithin(4,0,L.length-4);let l=(e,t)=>L.set(t,e*b*4);l(0,[...oa,ra]),l(1,[...m([J[0]*s,J[1]*s,J[2]*s],o,c),ia]),l(2,[...m([o[0]*s,o[1]*s,o[2]*s],J,-c),2.4])}let la=e=>{let t=d(e/x-ea/x,0,254),n=Math.floor(t),r=t-n;return[0,1,2].map(e=>f(L[n*4+e],L[n*4+4+e],r))};for(let e=0;e<b;e++)ca(x,22);let ua=Array.from({length:4},()=>({at:0,age:9,power:0})),da=0,eo=0,to=4,no=0,Y=0,ro=0,io=0,ao=0,oo=.6,so=.6,co=1,lo=0,uo=.3,es=ie>=0?ie:1,ts=0,X={p:[40,110,190],v:[10,0,0],fear:0,prey:4,dive:0},Z=re.held??`wide`,ns=0,rs=0,is=.2,Q={yaw:0,pitch:.28,p:[0,2.6,0],focus:200},$=[0,70,215],as=0,os=!1,ss=l?.title;function cs(e){let t=oi<.45,n=rn.filter(e=>e!==Z&&(!t||B[e].calm)),r=e;if(!r){let e=Math.random()*n.reduce((e,t)=>e+B[t].weight,0);r=n.find(t=>(e-=B[t].weight)<0)??`wide`}Z=re.held??r,ns=rs=0,ls(0)}function ls(e){let t=B[Z],n=e?1-Math.exp(-e*1.5):1,r,i,a=t.at;if(Z===`inside`){let e=la(7.6),t=la(4.6);a=m(e,[0,3+1.5*Math.sin(K*.6),0]);let n=_(m(t,a,-1));r=Math.atan2(n[0],n[2]),i=Math.asin(n[1])+.02}else{let e=_(m($,a,-1)),n=Math.tan(us(t)*Math.PI/360);r=Math.atan2(e[0],e[2])*t.follow,i=t.follow===1?Math.max(Math.asin(e[1]),Math.atan(n)):Math.atan(-t.horizon*n)+.12*t.follow*(Math.asin(e[1])-.3)}let o=Math.atan2(Math.sin(r-Q.yaw),Math.cos(r-Q.yaw));Q.yaw+=o*n,Q.pitch+=(i-Q.pitch)*n,Q.p=a}let us=e=>H>=1.5?e.fov:Math.min(H<1?66:80,2*Math.atan(Math.tan(e.fov*Math.PI/360)*(1.5/H)**.6)*180/Math.PI);function ds(e){let t=ai>2.5||C===`roost`;rs+=e,ao+=e,si&&!t&&(Y=U.beat*4,io=0,ao=0,ts=1,ua.forEach(e=>{e.power=0}),cs(H<1||Math.random()<.6?`wide`:`mirror`),lo=1.5),Y-=e,io-=e,U.bar&&ao>45&&oi>.5&&Y<=0&&io<=0&&Math.random()<.3&&(io=U.beat*16,ao=0),Y<0&&Y+e>=0&&Math.random()<.6&&(io=U.beat*12);let n=(t,n,r,i)=>d(t+(n?e/r:-e/i));if(no=n(no,Y>0||C===`ball`,.28,1.6),ro=n(ro,io>0||C===`ring`,2.5,2.5),U.hit){ns++,da=(da+1)%ua.length;let e=1e9;for(let t=1.5;t<8;t+=.5){let n=Math.hypot(...m(la(t),X.p,-1));n<e&&(e=n,X.prey=t)}ua[da]={at:X.prey,age:0,power:U.kick},X.dive<=0&&U.kick>.5&&(X.dive=Math.max(.5,U.beat*1.5)),lo=Math.max(lo,.5*U.kick)}for(let t of ua)t.age+=e;U.snareHit>.3&&(eo=Math.max(eo,U.snareHit),to=2+5.5*Math.random()),eo*=Math.exp(-e/.32),lo*=Math.exp(-e/.5);let r=d(.42+.62*oi,0,1);t?so=0:(Math.abs(r-so)>.22||r>.97&&so<r)&&(so=r),oo+=d(so-oo,-e*(t?.5:.06),e*.16),co+=(f(1.28,.62,d(U.bass*1.15))-co)*(1-Math.exp(-e/.2)),ie<0&&(ts=Math.max(0,ts-e/2.5),es=(es+e/62+(ts>0?e/2.8:0))%z.length);let i=B[Z].beats;!re.held&&(U.bar&&ns>=i||rs>32)&&cs()}function ec(e,t){let n=p((ai-1)/3);ta+=(d(U.melody-.42,-.5,.6)*46-ta)*(1-Math.exp(-e/.7)),na+=(B[Z].sink-na)*(1-Math.exp(-e/1.5));let r=d(U.energy);ra+=(f(30,56,r)-ra)*(1-Math.exp(-e/.4)),ia=1.1*Math.sin(K*.23)+1.2*(U.melody-.4),aa+=e*(.16+.5*r)*t;let i=f(13,27,r)*f(1,t,.8)*(1-.4*n);for(ea+=e;ea>=x;)ea-=x,ca(x,i);let a=[0,0,0];for(let e=0;e<8;e++)a=m(a,la(ee+(e+.5)/8*S*.85),1/8);a[0]*=1-.75*Math.max(no,ro),$=m($,m(a,$,-1),1-Math.exp(-e/.5)),X.dive-=e;let o=X.dive>0&&no<.1,s=K*.8,c=o?la(Math.max(.4,X.prey-.3)):m($,[64*Math.cos(s),34+10*Math.sin(s*1.7),46*Math.sin(s)]),l=o?85:34,u=m(c,X.p,-1),h=Math.hypot(...u)||1;X.v=m(X.v,m([u[0]/h*l,u[1]/h*l,u[2]/h*l],X.v,-1),1-Math.exp(-e*(o?6:1.8))),X.p=m(X.p,X.v,e),X.fear+=((o?1:.25)*(1-n)-X.fear)*(1-Math.exp(-e/.1))}function tc(e,t,n){let r=Math.floor(es)%z.length,i=tn(en[z[r]],en[z[(r+1)%z.length]],ie>=0?0:p((es%1-.35)/.65)),a=B[Z],o=1/Math.tan(us(a)*Math.PI/360),s=.0016,c=Q.yaw+s*Math.sin(K*.83)+7e-4*Math.sin(K*2.1),l=Q.pitch+s*Math.sin(K*.67+2),u=[Math.sin(c)*Math.cos(l),Math.sin(l),Math.cos(c)*Math.cos(l)],d=[Math.cos(c),0,-Math.sin(c)],m=g(u,d);is=a.wet,k(`res`,[E.width,E.height,H,K]),k(`eye`,[...Q.p,o]),k(`right`,[...d,oo]),k(`up`,[...m,e]),k(`fwd`,[...u,.92*f(1,n,.8)]),k(`path`,[ea/x,co,eo,to]),ua.forEach((e,t)=>k(`wave`,[e.at,e.age,e.power,0],t)),k(`form`,[no,ro,U.hat*.8,U.pulse]),k(`ctr`,[...$,46+5*U.pulse]),k(`hawk`,[...X.p,X.fear]),k(`zen`,[...i.zen,i.haze]),k(`mid`,[...i.mid,i.cover]),k(`low`,[...i.low,i.mist]),k(`glow`,[...i.glow,i.spread]),k(`cloud`,[...i.cloud,i.stars]),k(`land`,[...i.land,is]),k(`sun`,[...nn(i.sun[0],i.sun[1]),i.sun[2]]),k(`moon`,[...nn(13,12+8*i.moon),i.moon]),k(`lens`,[Z===`inside`?16:200,a.aperture,a.reeds,Z===`under`||Z===`inside`?0:1]),k(`wind`,[uo,lo,X.v[0],X.v[2]]),k(`fx`,[.04,os?p(as/.8)+.001:-1,i.exposure,.07]);let h=t*Math.PI/180,_=Math.cos(h),v=Math.sin(h),y=(1-_)/3,S=v*.57735;k(`h0`,[_+y,y-S,y+S]),k(`h1`,[y+S,_+y,y-S]),k(`h2`,[y-S,y+S,_+y]),oe.upload(),T.bindTexture(T.TEXTURE_2D,R),T.texSubImage2D(T.TEXTURE_2D,0,0,0,b,3,T.RGBA,T.FLOAT,L)}let nc=T.createBuffer(),rc=O.vertexArray(()=>{let e=new Uint32Array(393222);for(let t=0;t<=y*y;t++)e.set([t*4,t*4+1,t*4+2,t*4+2,t*4+1,t*4+3],t*6);T.bindBuffer(T.ELEMENT_ARRAY_BUFFER,nc),T.bufferData(T.ELEMENT_ARRAY_BUFFER,e,T.STATIC_DRAW)});function ic(e,t,n,r){T.bindFramebuffer(T.FRAMEBUFFER,e.fbo),T.viewport(0,0,e.w,e.h),T.clearColor(0,0,0,0),T.clear(T.COLOR_BUFFER_BIT),O.use(t),n.forEach((e,t)=>{T.activeTexture(T.TEXTURE0+t),T.bindTexture(T.TEXTURE_2D,e)}),T.enable(T.BLEND),T.blendFunc(T.ONE,r?T.ONE_MINUS_SRC_ALPHA:T.ONE),T.bindVertexArray(rc),r?T.drawElements(T.TRIANGLES,393222,T.UNSIGNED_INT,0):T.drawArrays(T.POINTS,0,y*y),T.disable(T.BLEND)}return cs(re.held??`wide`),w.instance({camera:re,resize:cr,metadata(e){e?.title&&e.title!==ss&&(ss&&(ts=1,ao=99),ss=e.title)},frame({audio:e,settings:t,dt:n}){let r=Math.min(n,1/24),i=t.speed,a=r*f(1,i,.6);K+=a,as+=r,ui(e,t.sensitivity,r),ds(r),ec(r,i),uo+=r*(.5+1.3*U.energy)*f(1,i,.7),ls(r),tc(a,t.hueShift,t.scale);let o=P[F],s=P[1-F];ic(I,D.crowd,[o.pos,o.vel],!1),O.draw(s.target,D.fly,[R,o.pos,o.vel,I.tex]),F=1-F,os=!0,ic(et,D.birds,[s.pos,s.vel,A],!0),O.draw(tt,D.sky,[N]),O.draw(ln,D.land,[N,tt.tex,et.tex,j,M]),un.forEach((e,t)=>O.draw(e,D.down,[t?un[t-1].tex:ln.tex]));for(let e=V.length-1;e>=0;e--)O.draw(V[e],D.up,[e===V.length-1?un[e+1].tex:V[e+1].tex,un[e].tex]);O.draw(null,D.film,[ln.tex,V[0].tex]),as>1.5&&lr(n)},dispose(){for(let e of[...dn,I])s(T,e);for(let e of P)T.deleteFramebuffer(e.target.fbo),T.deleteTexture(e.pos),T.deleteTexture(e.vel);T.deleteBuffer(nc);for(let e of[A,j,M,N,R])T.deleteTexture(e)}})};l(`sky`,`Sky`,z),l(`form`,`Flock`,an);export{ln as default};