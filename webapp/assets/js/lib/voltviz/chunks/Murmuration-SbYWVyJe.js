import{i as e,n as t,r as n}from"./audio-CgCPTcQb.js";import{a as r,i,n as a,r as o,t as s}from"./webgl2-Ddm7xMPO.js";var c=Math.PI*2,l=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),u=(e,t,n)=>e+(t-e)*n,d=e=>{let t=l(e);return t*t*(3-2*t)},f=(e,t,n=1)=>[e[0]+t[0]*n,e[1]+t[1]*n,e[2]+t[2]*n],p=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],m=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],h=e=>{let t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]};function g(e){let t=e;return()=>(t=t*16807%0x7fffffff,t/0x7fffffff)}var _=256,v=256,y=.05,b=9.5,x=.5,S=[64,32,48],ee=[8,6],C=[-210,0,40],te=[210,190,400],w=[-34,0,118],T=64,E=32,D=[9,16,6],O=.6;function ne(){let e=document.createElement(`canvas`);e.width=2048,e.height=T*Math.ceil(D[0]*D[1]*D[2]/E);let t=e.getContext(`2d`),n=[[.285,.004,-.012],[.235,.03,.002],[.19,.046,.006],[.1,.06,0],[0,.064,-.006],[-.1,.05,-.004],[-.18,.026,0]],r=0;for(let e=0;e<D[0];e++)for(let i=0;i<D[1];i++)for(let a=0;a<D[2];a++,r++){let o=(e+.5)/D[0]*Math.PI,s=(i+.5)/D[1]*c,u=[Math.cos(o),Math.sin(o)*Math.cos(s),Math.sin(o)*Math.sin(s)],d=[Math.sin(o),-Math.cos(o)*Math.cos(s),-Math.cos(o)*Math.sin(s)],f=[0,-Math.sin(s),Math.cos(s)],m=e=>[p(e,d),p(e,f)],h=(a-1)/(D[2]-1)*c,g=a?Math.sin(h)*.85+.1:.1,_=a?g+Math.sin(h-1.2)*.6:-.06,v=a?1-.22*l(-Math.cos(h)*-1):1,y=e=>{let t=(t,n)=>[t,e*(.04+(n-.04)*Math.cos(g)),.02+(n-.04)*Math.sin(g)],n=.21*v,r=t(0,n),i=(t,n)=>[t,r[1]+e*n*v*Math.cos(_),r[2]+n*v*Math.sin(_)];return{in:[t(.13,.03),t(.165,n*.6),t(.15,n),t(-.075,n),t(-.1,n*.5),t(-.115,.03)],out:[t(.15,n),i(.1,.13),i(-.02,.28),i(-.055,.285),i(-.085,.14),t(-.075,n)]}},b=[];for(let e of[1,-1]){let t=y(e);for(let[n,r]of[[t.in,g],[t.out,_]]){let t=p([0,-e*Math.sin(r),Math.cos(r)],u);b.push({pts:n,light:t>0?.35+.65*t:.16-.16*t})}}b.push({pts:[[-.12,.03,0],[-.33,.062,.004],[-.315,0,.004],[-.33,-.062,.004],[-.12,-.03,0]],light:u[2]>0?.6:.2});let x=e=>e.pts.reduce((e,t)=>e+p(t,u),0)/e.pts.length;b.sort((e,t)=>x(e)-x(t)),t.save(),t.beginPath(),t.rect(r%E*T+1,Math.floor(r/E)*T+1,62,62),t.clip(),t.translate((r%E+.5)*T,(Math.floor(r/E)+.5)*T),t.scale(T/2/O,-32/O);let S=e=>`rgb(${Math.round(255*l(e))},0,0)`,ee=()=>{t.fillStyle=S(.3+.25*u[2]);for(let e=0;e<n.length;e++){let[r,i,a]=n[e],o=m([r,0,a]);if(t.beginPath(),t.arc(o[0],o[1],i,0,c),t.fill(),!e)continue;let[s,l,u]=n[e-1],d=m([s,0,u]),f=Math.hypot(o[0]-d[0],o[1]-d[1]);if(f<.001)continue;let p=-(o[1]-d[1])/f,h=(o[0]-d[0])/f;t.beginPath(),t.moveTo(d[0]+p*l,d[1]+h*l),t.lineTo(o[0]+p*i,o[1]+h*i),t.lineTo(o[0]-p*i,o[1]-h*i),t.lineTo(d[0]-p*l,d[1]-h*l),t.fill()}},C=!1;for(let e of b)!C&&x(e)>.01&&(ee(),C=!0),t.fillStyle=t.strokeStyle=S(e.light),t.lineWidth=.012,t.beginPath(),e.pts.forEach((e,n)=>{let r=m(e);n?t.lineTo(r[0],r[1]):t.moveTo(r[0],r[1])}),t.closePath(),t.fill(),t.stroke();C||ee(),t.restore()}return e}var k=8192,re=256,A=200,j=3.2,M={az:7.5,el:1.28,r:.98};function ie(){let e=document.createElement(`canvas`);e.width=k,e.height=re;let t=e.getContext(`2d`),n=g(91),r=k/A;t.setTransform(r,0,0,-80,k/2,re);let i=e=>{t.fillStyle=t.strokeStyle=`rgb(${Math.round(e*255)},0,0)`},a=(e,n,r)=>{t.beginPath(),t.ellipse(e,n,r,r,0,0,c),t.fill()},o=(...e)=>{t.beginPath();for(let n=0;n<e.length;n+=2)t.lineTo(e[n],e[n+1]);t.closePath(),t.fill()};for(let[e,r,o]of[[.78,.26,.2],[.58,.36,.42],[.36,.42,.62]]){i(e),t.fillRect(-100,-.1,200,.16+r*.12);for(let i=-100;i<100;i+=.1){let s=Math.sin(i*.31+e*40)*.5+Math.sin(i*.83+e*11)*.35+Math.sin(i*2.3+e*7)*.25;if(s<o-.5)continue;let c=r*(.45+.4*(s-o+.5))*(.7+.5*n());for(let e=0;e<5;e++)a(i+(n()-.5)*.22,c*(.35+.65*n()),.035+.05*n());t.fillRect(i-.06,0,.16,c*.6)}}let s=(e,r,i,a,o,c)=>{let l=e+Math.cos(i)*a,u=r+Math.sin(i)*a;if(t.lineWidth=o,t.beginPath(),t.moveTo(e,r),t.lineTo(l,u),t.stroke(),c>0)for(let e=0,t=c>2?3:2;e<t;e++)s(l,u,i+(e-(t-1)/2)*.62+(n()-.5)*.4,a*(.66+.18*n()),o*.62,c-1)},l=(e,r)=>{t.lineCap=`round`,s(e,0,Math.PI/2+(n()-.5)*.12,r*.34,r*.05,5)},u=(e,r,i)=>{for(let o=0;o<r;o++){let r=e+o*.34,s=i*(.85+.25*n());for(let e=0;e<26;e++){let t=e/26;a(r+(n()-.5)*.09,s*(.16+.84*t),.075*Math.sin(Math.PI*Math.min(.94,.2+.8*t))+.012)}t.fillRect(r-.012,0,.024,s*.3)}},d=(e,n)=>{o(e-.75*n,0,e-.75*n,.16*n,e-.42*n,.52*n,e+.32*n,.52*n,e+.62*n,.16*n,e+.62*n,0),t.fillRect(e+.1*n,.4*n,.07*n,.22*n),o(e+.75*n,0,e+.75*n,.14*n,e+.98*n,.3*n,e+1.22*n,.14*n,e+1.22*n,0)};i(.5);for(let e of[-27,46]){for(let t=0;t<15;t++){let t=e+(n()-.5)*5,r=.16+.12*n(),i=.12+.1*n();o(t-r,0,t-r,i,t,i+.14,t+r,i,t+r,0)}t.fillRect(e-.09,0,.18,.78),o(e-.11,.76,e,1.42,e+.11,.76),t.fillRect(e-.006,1.4,.012,.12),o(e+.05,0,e+.05,.3,e+.15,.5,e+.62,.5,e+.7,.3,e+.7,0)}i(.22),d(-13.5,.9),d(24,1.05),d(-62,1),d(71,.9),u(-12.2,5,1),u(17.6,9,.95),u(-46,12,1.05),u(58,8,1);for(let[e,t]of[[-19.4,.95],[-15.4,.75],[-5.8,.8],[13.2,1.15],[26.2,.9],[33.5,1.2],[-36,1.2],[-39,.8],[52,1.1],[-71,1.2]])l(e,t);let f=M.az;o(f-.36,0,f-.3,.3,f+.3,.3,f+.36,0),o(f-.27,.28,f-.155,1.16,f+.155,1.16,f+.27,.28),o(f-.48,.4,f-.48,.44,f+.48,.44,f+.48,.4),t.beginPath(),t.ellipse(f+.01,1.16,.18,.22,0,0,Math.PI),t.fill();for(let e of[-1,1])t.lineWidth=.02,t.beginPath(),t.moveTo(f+e*.46,.42),t.lineTo(f+e*.2,.2),t.stroke();for(let e=0;e<9;e++)a(f+.75+n()*.8,.1+.2*n(),.12);return e}var N=2048,P=512;function ae(){let e=document.createElement(`canvas`);e.width=N,e.height=P;let t=e.getContext(`2d`),n=g(417);t.lineCap=`round`;for(let e=0;e<330;e++){let r=e/330,i=n()*N,a=P*(.42+.5*n()**.8),o=(n()-.35)*70,s=n()<.62,c=Array.from({length:3},()=>[.25+.5*n(),n()<.5?-1:1,40+60*n()]),l=Array.from({length:26},()=>[n(),n(),n()]);t.fillStyle=t.strokeStyle=`rgb(${Math.round(90*(1-r)+20*n())},0,0)`;for(let e of[-2048,0,N]){let n=i+e;if(n<-160||n>2208)continue;let r=e=>[n+o*e*e,P-a*e];t.lineWidth=2.6,t.beginPath(),t.moveTo(n,P),t.quadraticCurveTo(n,P-a*.55,...r(1)),t.stroke();for(let[e,n,i]of c){let[a,o]=r(e);t.beginPath(),t.moveTo(a,o+5),t.quadraticCurveTo(a+n*i*.5,o-i*.55,a+n*i,o-i*.12),t.quadraticCurveTo(a+n*i*.5,o-i*.4,a,o-4),t.fill()}if(s){t.lineWidth=1.5;for(let[e,n,i]of l){let[a,s]=r(.84+.17*e),c=12+22*n*(1.1-e),l=o>=0?1:-1;t.beginPath(),t.moveTo(a,s),t.quadraticCurveTo(a+l*c*.3,s-c*.8,a+l*c*(.5+.5*i),s-c*(.2+.5*i)),t.stroke()}}}}return e}var F={res:1,eye:1,right:1,up:1,fwd:1,path:1,wave:4,form:1,ctr:1,hawk:1,zen:1,mid:1,low:1,glow:1,cloud:1,land:1,sun:1,moon:1,lens:1,wind:1,fx:1,h0:1,h1:1,h2:1},oe={},se=0,I=`layout(std140) uniform U {
`;for(let e of Object.keys(F))oe[e]=se,se+=F[e]*4,I+=`  vec4 ${e}${F[e]>1?`[${F[e]}]`:``};\n`;I+=`} u;
`;var L=e=>Number.isInteger(e)?`${e}.0`:`${e}`,R=e=>`vec${e.length}(${e.map(L).join(`, `)})`,z=I+`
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
`,B=`
uniform sampler2D noiseT;
float vnoise(vec2 p) {
  vec2 i = floor(p), f = p - i;
  return textureLod(noiseT, (i + f * f * (3.0 - 2.0 * f) + 0.5) / 256.0, 0.0).r;
}
`,V=`
uniform sampler2D pathT; // rows: position + width, side + curl, other side + thickness; newest first
struct Place { float s, tau, v; };
Place place(vec4 h) {
  Place p;
  p.s = h.x + 0.028 * sin(h.x * 23.0) + 0.02 * sin(h.x * 51.0 + 1.0); // the body has lumps
  p.v = h.y * 2.0 - 1.0;
  p.tau = ${L(x)} + sat(p.s) * ${L(b)} + 0.75 * p.v * p.v + 0.3 * sin(p.v * 3.1 + p.s * 9.0);
  return p;
}
vec4 track(float tau, int row) {
  float x = clamp(tau / ${L(y)} - u.path.x, 0.0, ${L(254)});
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
  float tau = max(p.tau - ahead, ${L(y)});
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
    vec3 q = ${R(w)} + vec3(cos(a) * r, 1.0 + 74.0 * pow(air, 0.8) + 5.0 * air * (h.w - 0.5), sin(a) * r);
    q.x += 16.0 * sin(air * 4.0 + t * 0.4) * air;
    q.xz += (k.xy - 0.5) * vec2(54.0, 14.0) * pow(1.0 - air, 6.0); // they spread over the reeds
    p = mix(q, p, smoothstep(0.7, 1.0, air));
  }
  return p;
}
`,ce=`
const vec3 SKY0 = ${R(C)}, SKY1 = ${R(te)}, CELLS = ${R(S)};
const vec2 TILES = ${R(ee)};
`,le=z+ce+`
uniform sampler2D posT;
uniform sampler2D velT;
out vec3 vVel;
void main() {
  ivec2 id = ivec2(gl_VertexID % ${_}, gl_VertexID / ${_});
  vec4 p = texelFetch(posT, id, 0);
  vVel = texelFetch(velT, id, 0).xyz;
  vec3 c = floor((p.xyz - SKY0) / (SKY1 - SKY0) * CELLS);
  bool here = p.w > 0.02 && all(greaterThanEqual(c, vec3(0.0))) && all(lessThan(c, CELLS));
  vec2 at = (vec2(mod(c.z, TILES.x), floor(c.z / TILES.x)) * CELLS.xy + c.xy + 0.5) / (TILES * CELLS.xy);
  gl_Position = here ? vec4(at * 2.0 - 1.0, 0.0, 1.0) : vec4(3.0, 3.0, 0.0, 1.0);
  gl_PointSize = 1.0;
}
`,ue=`
in vec3 vVel;
out vec4 fragColor;
void main() { fragColor = vec4(vVel, 1.0); }
`,de=z+V+ce+`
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
  uint n = uint(id.y * ${_} + id.x);
  vec4 h = dice(n, 11u), k = dice(n, 29u);
  vec4 P = texelFetch(posT, id, 0), V = texelFetch(velT, id, 0);
  float dt = u.up.w, t = u.res.w;
  bool flies = float(n) / ${L(_*_)} < u.right.w;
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
`,fe=z+V+`
uniform sampler2D posT;
uniform sampler2D velT;
out vec2 vUv;
flat out vec4 vLook; // level of detail, coverage, haze, how soft the edge is close by (0 = far away)
const vec2 CORNER[4] = vec2[4](vec2(-1, -1), vec2(1, -1), vec2(-1, 1), vec2(1, 1));
void main() {
  int which = gl_VertexID / 4;
  bool hawk = which == ${_*_};
  ivec2 id = ivec2(which % ${_}, which / ${_});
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
  float i = clamp(floor(th / 3.14159265 * ${L(D[0])} + (k.z - 0.5) * 0.5), 0.0, ${L(D[0]-1)});
  float j = mod(floor(ph / TAU * ${L(D[1])} + 0.5 * (k.w - 0.5) + 32.0), ${L(D[1])});
  float cell = (i * ${L(D[1])} + j) * ${L(D[2])} + pose;

  // only the part of the cell that can hold the bird: it is longer across its wings
  vec2 q = min(vec2(0.37, 0.53) + 1.0 / wide, ${L(O*.97)}) * CORNER[gl_VertexID % 4];
  vUv = (vec2(mod(cell, ${L(E)}), floor(cell / ${L(E)})) + vec2(q.x, -q.y) / ${L(O*2)} + 0.5) / vec2(${L(E)}, ${L(Math.ceil(D[0]*D[1]*D[2]/E))});
  float far = 1.0 - exp(-length(d) * u.zen.w);
  vLook = vec4(max(0.0, log2(${L(T/O/2)} / wide) - 0.4), min(cover, 1.6), hawk ? far * 0.5 : far, 0.0);
  // larger than it was drawn: redraw the edge from the blurred drawing
  if (wide > 70.0) vLook = vec4(1.0 + min(blur / wide * 2.0, 1.5), 1.0, far, clamp(26.0 / wide + blur / wide * 1.6, 0.04, 0.5));
  at += (x2 * q.x + y2 * q.y) * wide * 2.0 / u.res.y * vec2(1.0 / u.res.z, 1.0);
  gl_Position = vec4(at.x, at.y * FLIP_Y, 0.0, 1.0);
}
`,pe=z+`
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
`,me=s+z+B+`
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
`,he=s+z+B+`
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
  if (el < ${L(j)}) {
    float az = degrees(atan(d.x, d.z));
    vec2 p = vec2(az / ${L(A)} + 0.5, 1.0 - el / ${L(j)});
    float deg = degrees(px);
    vec4 l = textureLod(lineT, p, max(0.0, log2(deg * ${L(k/A)})));
    vec2 q = vec2(az, el) - ${R([M.az,M.el])};
    if (dot(q, q) < ${L((M.r+.1)**2)}) { // four sails, each a spar with a frame on one side
      float cs = cos(u.wind.x), sn = sin(u.wind.x), sail = 0.0;
      q = mat2(cs, sn, -sn, cs) * q;
      for (int i = 0; i < 4; i++) {
        sail = max(sail, bar(q, vec2(0.0, ${L(M.r/2)}), vec2(0.014, ${L(M.r/2)}), deg));
        vec2 k = vec2(fract(q.x / 0.055) - 0.5, fract(q.y / 0.075) - 0.5);
        float mesh = max(smoothstep(0.30, 0.44, abs(k.x)), smoothstep(0.30, 0.44, abs(k.y)));
        sail = max(sail, bar(q, vec2(0.085, ${L(M.r*.58)}), vec2(0.075, ${L(M.r*.4)}), deg) * mix(mesh, 0.55, sat(deg * 25.0)));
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
  float lod = max(0.0, log2(px * k / h * ${L(P)}) - 0.3);
  vec4 c = textureLod(reedT, vec2(x / (h * ${L(N/P)}), 1.0 - clamp(y, 0.004, 0.996)), lod);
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
    vec2 a = reeds(d, ${L(w[2])} - 4.0, 3.4 * u.lens.w, px, 0.0);
    float x = d.x / max(d.z, 0.05) * ${L(w[2])} - (${L(w[0])});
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
`,ge=s+`
uniform sampler2D src;
void main() {
  vec2 px = 1.0 / vec2(textureSize(src, 0));
  vec3 c = textureLod(src, vUv, 0.0).rgb * 4.0;
  c += textureLod(src, vUv + px * vec2(-1.0, -1.0), 0.0).rgb + textureLod(src, vUv + px * vec2(1.0, -1.0), 0.0).rgb;
  c += textureLod(src, vUv + px * vec2(-1.0, 1.0), 0.0).rgb + textureLod(src, vUv + px, 0.0).rgb;
  fragColor = vec4(c / 8.0, 1.0);
}
`,_e=s+`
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
`,ve=s+z+`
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
`,H=[`gold`,`rose`,`ember`,`blue`,`moon`,`dawn`],ye={gold:{zen:[.085,.165,.26],mid:[.33,.34,.31],low:[.9,.42,.2],glow:[1.5,.52,.17],cloud:[.95,.66,.44],land:[.075,.07,.024],haze:55e-5,cover:.6,mist:.25,spread:1.3,stars:0,sun:[-21,4.6,1],moon:0,exposure:.62},rose:{zen:[.055,.115,.14],mid:[.23,.235,.22],low:[.52,.2,.145],glow:[.85,.3,.14],cloud:[.52,.29,.25],land:[.03,.033,.015],haze:5e-4,cover:.25,mist:.2,spread:1,stars:0,sun:[-21,-3,0],moon:0,exposure:.85},ember:{zen:[.028,.042,.095],mid:[.18,.095,.13],low:[.84,.2,.062],glow:[.95,.22,.05],cloud:[.72,.19,.095],land:[.018,.016,.01],haze:46e-5,cover:.85,mist:.15,spread:1.2,stars:.1,sun:[-21,-2.2,0],moon:0,exposure:.74},blue:{zen:[.015,.032,.066],mid:[.055,.105,.155],low:[.27,.21,.225],glow:[.4,.17,.11],cloud:[.085,.105,.165],land:[.01,.013,.013],haze:55e-5,cover:.4,mist:.55,spread:1,stars:.35,sun:[-21,-7,0],moon:.25,exposure:1.15},moon:{zen:[.007,.013,.032],mid:[.02,.041,.078],low:[.062,.1,.145],glow:[0,0,0],cloud:[.055,.075,.105],land:[.006,.008,.009],haze:59e-5,cover:.5,mist:.7,spread:1,stars:1,sun:[-21,-12,0],moon:1,exposure:1.5},dawn:{zen:[.1,.16,.23],mid:[.35,.3,.315],low:[.85,.5,.36],glow:[1.25,.65,.36],cloud:[.9,.56,.46],land:[.05,.055,.032],haze:8e-4,cover:.4,mist:1,spread:1.6,stars:0,sun:[19,2.2,.7],moon:0,exposure:.66}};function be(e,t,n){let r=r=>u(e[r],t[r],n),i=r=>[0,1,2].map(i=>u(e[r][i],t[r][i],n));return{zen:i(`zen`),mid:i(`mid`),low:i(`low`),glow:i(`glow`),cloud:i(`cloud`),land:i(`land`),haze:r(`haze`),cover:r(`cover`),mist:r(`mist`),spread:r(`spread`),stars:r(`stars`),moon:r(`moon`),exposure:r(`exposure`),sun:[0,1,2].map(r=>u(e.sun[r],t.sun[r],n))}}var xe=(e,t)=>{let n=e*Math.PI/180,r=t*Math.PI/180;return[Math.sin(n)*Math.cos(r),Math.sin(r),Math.cos(n)*Math.cos(r)]},U={wide:{at:[0,2.6,0],fov:41,horizon:-.8,follow:.22,reeds:0,wet:.22,aperture:0,sink:0,beats:24,weight:3,calm:!0},mirror:{at:[6,1.5,20],fov:47,horizon:-.26,follow:.15,reeds:0,wet:1,aperture:0,sink:6,beats:20,weight:2.4,calm:!0},tele:{at:[0,3,0],fov:20,horizon:-2,follow:1,reeds:0,wet:.2,aperture:0,sink:0,beats:12,weight:2,calm:!0},inside:{at:[0,0,0],fov:56,horizon:-9,follow:0,reeds:0,wet:.3,aperture:.05,sink:0,beats:8,weight:1.8,calm:!1},under:{at:[0,1.7,168],fov:62,horizon:-9,follow:1,reeds:0,wet:0,aperture:0,sink:12,beats:8,weight:1.2,calm:!1},reeds:{at:[-12,1.7,0],fov:30,horizon:-.62,follow:.3,reeds:1,wet:.5,aperture:0,sink:26,beats:16,weight:1.8,calm:!0}},Se=Object.keys(U),Ce=[`ribbon`,`ball`,`ring`,`roost`],we=2304e3,Te=[1,.85,.72,.6];function Ee(e){let t=!!e.getExtension(`EXT_color_buffer_float`),n=()=>{let n=e.createTexture();return e.bindTexture(e.TEXTURE_2D,n),e.texStorage2D(e.TEXTURE_2D,1,t?e.RGBA32F:e.RGBA16F,_,_),i(e,`nearest`),n},r=n(),a=n(),o=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,o),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,r,0),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT1,e.TEXTURE_2D,a,0),e.drawBuffers([e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1]),e.bindFramebuffer(e.FRAMEBUFFER,null),{pos:r,vel:a,target:{tex:r,fbo:o,w:_,h:_}}}var De=async({container:s,metadata:c})=>{let C=new URLSearchParams(location.search),te=Se.find(e=>e===C.get(`shot`)),w=H.findIndex(e=>e===C.get(`sky`)),T=Ce.find(e=>e===C.get(`form`)),E=await r(s,`murmuration`,{crowd:{vs:le,fs:ue,textures:[`posT`,`velT`]},fly:{fs:de,textures:[`pathT`,`posT`,`velT`,`gridT`]},birds:{vs:fe,fs:pe,textures:[`posT`,`velT`,`birdT`]},sky:{fs:me,textures:[`noiseT`]},land:{fs:he,textures:[`noiseT`,`skyT`,`flockT`,`lineT`,`reedT`]},down:{fs:ge,textures:[`src`]},up:{fs:_e,textures:[`lower`,`same`]},film:{fs:ve,screen:!0,textures:[`sceneT`,`bloomT`]}},se);if(!E.ok)return E.notice;let{gl:D,canvas:O,prog:k,ubo:re,passes:A}=E,j=(e,t,n=0)=>re.data.set(t,oe[e]+n*4),M=async(e,t)=>{let n=e(),r=D.createTexture();return D.bindTexture(D.TEXTURE_2D,r),D.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),D.texImage2D(D.TEXTURE_2D,0,D.RGBA8,D.RGBA,D.UNSIGNED_BYTE,n),D.pixelStorei(D.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),D.generateMipmap(D.TEXTURE_2D),i(D,`trilinear`),t&&D.texParameteri(D.TEXTURE_2D,D.TEXTURE_WRAP_S,D.REPEAT),await new Promise(e=>setTimeout(e)),r},N=await M(ne,!1),P=await M(ie,!0),F=await M(ae,!0),I=D.createTexture();{let e=g(5),t=new Uint8Array(65536).map(()=>e()*256);D.bindTexture(D.TEXTURE_2D,I),D.pixelStorei(D.UNPACK_ALIGNMENT,1),D.texImage2D(D.TEXTURE_2D,0,D.R8,256,256,0,D.RED,D.UNSIGNED_BYTE,t),D.pixelStorei(D.UNPACK_ALIGNMENT,4),i(D,`linear`),D.texParameteri(D.TEXTURE_2D,D.TEXTURE_WRAP_S,D.REPEAT),D.texParameteri(D.TEXTURE_2D,D.TEXTURE_WRAP_T,D.REPEAT)}let L=[Ee(D),Ee(D)],R=0,z=a(D,S[0]*ee[0],S[1]*ee[1],`rgba16f`),B=new Float32Array(v*3*4),V=D.createTexture();D.bindTexture(D.TEXTURE_2D,V),D.texStorage2D(D.TEXTURE_2D,1,D.RGBA32F,v,3),i(D,`nearest`);let ce,De,Oe,ke=[],W=[],Ae=[],je=[1,1,1],G=1.78,Me=2,Ne=2,Pe=0,Fe=!1,Ie=0,Le=0,Re=0;function ze(e,t,n){je=[e,t,n];let r=Math.max(1,e),i=Math.max(1,t),s=Math.min(n,Math.sqrt(we/(r*i)));Me=O.width=Math.max(2,Math.round(r*s)),Ne=O.height=Math.max(2,Math.round(i*s)),G=Me/Ne;for(let e of Ae)o(D,e);Ae=[];let c=(e,t)=>{let n=a(D,Math.ceil(Me*e),Math.ceil(Ne*e),t);return Ae.push(n),n},l=Te[Pe];ce=c(l,`rgba8`),Oe=c(l,`rgba16f`),De=c(.25,`rgba16f`),ke=[4,8,16,32,64].map(e=>c(1/e,`rgba16f`)),W=[4,8,16,32].map(e=>c(1/e,`rgba16f`))}function Be(e){if(Fe||(Ie+=e,++Le<(Pe?90:60)))return;let t=Ie/Le*1e3;Ie=Le=0,t<20.5?Re=0:Re&&t>Re*.95?(Pe--,Fe=!0,ze(...je)):Pe===Te.length-1?Fe=!0:(Re=t,Pe++,ze(...je))}let K={beat:.5,steady:0,kick:0,count:0,hit:0,bar:!1,pulse:0,hat:0,bass:0,energy:0,snareHit:0,melody:.4},q=-1,Ve=0,He=0,J=0,Ue=0,We=.05,Ge=0,Ke=0,qe=99,Je=0,Ye=.3,Xe=!1,Ze=.4,Qe=.6;function $e(r,i,a){let o=e=>Math.exp(-a/e),s=(e,t,n)=>e+(Math.min(1.3,t*i)-e)*(1-o(n)),c=r.silent?0:r.level.rms;r.beat.confidence>.3&&r.beat.period>0&&(K.beat=l(r.beat.period,.3,1.1)),K.hit=n(r)?l(e(r)*Math.sqrt(i),.06,1):0,K.hit&&K.count++,K.steady+=(d((r.silent?0:r.beat.confidence-.3)/.4)-K.steady)*(1-o(1.5)),K.kick=K.hit?r.beat.isBeat?K.hit*(.3+.7*K.steady)*(.5+.5*l(r.beat.strength*1.4)):K.hit*.3:0,K.bar=K.hit>0&&(r.beat.barKnown?r.beat.barBeat===0:K.count%4==0),K.pulse=Math.max(K.pulse*o(.13),K.hit),K.hat=s(K.hat,r.silent?0:r.onsets.hat.envelope,.03),K.snareHit=r.onsets.snare.hit?l(.4+.5*r.onsets.snare.strength)*Math.min(1.2,Math.sqrt(i))*(.25+.75*K.steady):0,K.bass=s(K.bass,r.silent?0:(r.bands.sub+r.bands.bass)*.5,.2),K.energy=s(K.energy,c*2.2,.45);let u=r.spectrum({fftSize:2048,smoothing:.8}),f=r.sampleRate/2048,p=0,m=0;for(let e=0;e<24;e++){let n=250*12**(e/24),r=Math.floor(n/f),i=t(u,r,Math.max(r+1,Math.floor(n*1.109/f)))/255;p+=i*i*i*e,m+=i*i*i}if(m>.02&&!r.silent){let e=p/m/24;Ze=Math.min(e,Ze+(e-Ze)*(1-o(5))),Qe=Math.max(e,Qe+(e-Qe)*(1-o(5))),K.melody+=(l((e-Ze)/Math.max(.1,Qe-Ze))-K.melody)*(1-o(.25))}else K.melody+=(.4-K.melody)*(1-o(1));q<0?c>0&&(q=J=Ve=c):(q+=(c-q)*(1-o(.3)),J+=(c-J)*(1-o(6)),Ue+=a),We=Math.max(.05,Math.max(We*o(150),J)),Ve+=(c-Ve)*(1-o(1.1)),He+=((r.silent?0:.5*r.beat.confidence+.5*r.beat.strength)-He)*(1-o(2.5)),Ye=d((Ve/We-.3)/.45)*l(.1+.5*l(J/.28)+.42*He)**1.5;let h=J>.01?l((q/J-1.1)*3)*l((Ue-3)/3):0;Ge+=(h-Ge)*(1-o(h>Ge?.12:1.1)),qe+=a,Xe=Ge>.5&&Ke<=.5&&qe>9&&Ue>8&&q>.2&&J<We*.8,Xe&&(qe=0),Ke=Ge,Je=r.silent?Je+a:0}let Y=Math.random()*200,et=Math.random()*40,tt=0,nt=0,rt=0,it=24,at=1,ot=0,st=[0,70,215],ct=[1,0,0],X=[0,1,0],lt=e=>{let t=l(G/1.78,.4,1.1),n=G<1?1.35:1;return[t*(92*Math.sin(e)+34*Math.sin(e*2.31+1)),(70-rt)*(n>1?1.15:1)+n*(20*Math.sin(e*1.7+.5)+15*Math.sin(e*.73+2))+nt,215+52*Math.sin(e*1.31+4)]};function ut(e,t){let n=lt(et),r=lt(et+.01);et+=e*t/(Math.hypot(r[0]-n[0],r[1]-n[1],r[2]-n[2])/.01+8);let i=lt(et),a=h(f(i,st,-1));Math.hypot(...f(i,st,-1))>1e-4&&(ct=h(f(ct,f(a,ct,-1),.5))),st=i,X=h(f(X,ct,-p(X,ct)));let o=m(ct,X),s=Math.cos(ot),c=Math.sin(ot);B.copyWithin(4,0,B.length-4);let l=(e,t)=>B.set(t,e*v*4);l(0,[...st,it]),l(1,[...f([X[0]*s,X[1]*s,X[2]*s],o,c),at]),l(2,[...f([o[0]*s,o[1]*s,o[2]*s],X,-c),2.4])}let dt=e=>{let t=l(e/y-tt/y,0,254),n=Math.floor(t),r=t-n;return[0,1,2].map(e=>u(B[n*4+e],B[n*4+4+e],r))};for(let e=0;e<v;e++)ut(y,22);let ft=Array.from({length:4},()=>({at:0,age:9,power:0})),pt=0,mt=0,ht=4,gt=0,_t=0,vt=0,yt=0,bt=0,xt=.6,St=.6,Ct=1,wt=0,Tt=.3,Et=w>=0?w:1,Dt=0,Z={p:[40,110,190],v:[10,0,0],fear:0,prey:4,dive:0},Q=te??`wide`,Ot=0,kt=0,At=.2,$={yaw:0,pitch:.28,p:[0,2.6,0],focus:200},jt=[0,70,215],Mt=0,Nt=!1,Pt=c?.title;function Ft(e){let t=Ye<.45,n=Se.filter(e=>e!==Q&&(!t||U[e].calm)),r=e;if(!r){let e=Math.random()*n.reduce((e,t)=>e+U[t].weight,0);r=n.find(t=>(e-=U[t].weight)<0)??`wide`}Q=te??r,Ot=kt=0,It(0)}function It(e){let t=U[Q],n=e?1-Math.exp(-e*1.5):1,r,i,a=t.at;if(Q===`inside`){let e=dt(7.6),t=dt(4.6);a=f(e,[0,3+1.5*Math.sin(Y*.6),0]);let n=h(f(t,a,-1));r=Math.atan2(n[0],n[2]),i=Math.asin(n[1])+.02}else{let e=h(f(jt,a,-1)),n=Math.tan(Lt(t)*Math.PI/360);r=Math.atan2(e[0],e[2])*t.follow,i=t.follow===1?Math.max(Math.asin(e[1]),Math.atan(n)):Math.atan(-t.horizon*n)+.12*t.follow*(Math.asin(e[1])-.3)}let o=Math.atan2(Math.sin(r-$.yaw),Math.cos(r-$.yaw));$.yaw+=o*n,$.pitch+=(i-$.pitch)*n,$.p=a}let Lt=e=>G>=1.5?e.fov:Math.min(G<1?66:80,2*Math.atan(Math.tan(e.fov*Math.PI/360)*(1.5/G)**.6)*180/Math.PI);function Rt(e){let t=Je>2.5||T===`roost`;kt+=e,bt+=e,Xe&&!t&&(_t=K.beat*4,yt=0,bt=0,Dt=1,ft.forEach(e=>{e.power=0}),Ft(G<1||Math.random()<.6?`wide`:`mirror`),wt=1.5),_t-=e,yt-=e,K.bar&&bt>45&&Ye>.5&&_t<=0&&yt<=0&&Math.random()<.3&&(yt=K.beat*16,bt=0),_t<0&&_t+e>=0&&Math.random()<.6&&(yt=K.beat*12);let n=(t,n,r,i)=>l(t+(n?e/r:-e/i));if(gt=n(gt,_t>0||T===`ball`,.28,1.6),vt=n(vt,yt>0||T===`ring`,2.5,2.5),K.hit){Ot++,pt=(pt+1)%ft.length;let e=1e9;for(let t=1.5;t<8;t+=.5){let n=Math.hypot(...f(dt(t),Z.p,-1));n<e&&(e=n,Z.prey=t)}ft[pt]={at:Z.prey,age:0,power:K.kick},Z.dive<=0&&K.kick>.5&&(Z.dive=Math.max(.5,K.beat*1.5)),wt=Math.max(wt,.5*K.kick)}for(let t of ft)t.age+=e;K.snareHit>.3&&(mt=Math.max(mt,K.snareHit),ht=2+5.5*Math.random()),mt*=Math.exp(-e/.32),wt*=Math.exp(-e/.5);let r=l(.42+.62*Ye,0,1);t?St=0:(Math.abs(r-St)>.22||r>.97&&St<r)&&(St=r),xt+=l(St-xt,-e*(t?.5:.06),e*.16),Ct+=(u(1.28,.62,l(K.bass*1.15))-Ct)*(1-Math.exp(-e/.2)),w<0&&(Dt=Math.max(0,Dt-e/2.5),Et=(Et+e/62+(Dt>0?e/2.8:0))%H.length);let i=U[Q].beats;!te&&(K.bar&&Ot>=i||kt>32)&&Ft()}function zt(e,t){let n=d((Je-1)/3);nt+=(l(K.melody-.42,-.5,.6)*46-nt)*(1-Math.exp(-e/.7)),rt+=(U[Q].sink-rt)*(1-Math.exp(-e/1.5));let r=l(K.energy);it+=(u(30,56,r)-it)*(1-Math.exp(-e/.4)),at=1.1*Math.sin(Y*.23)+1.2*(K.melody-.4),ot+=e*(.16+.5*r)*t;let i=u(13,27,r)*u(1,t,.8)*(1-.4*n);for(tt+=e;tt>=y;)tt-=y,ut(y,i);let a=[0,0,0];for(let e=0;e<8;e++)a=f(a,dt(x+(e+.5)/8*b*.85),1/8);a[0]*=1-.75*Math.max(gt,vt),jt=f(jt,f(a,jt,-1),1-Math.exp(-e/.5)),Z.dive-=e;let o=Z.dive>0&&gt<.1,s=Y*.8,c=o?dt(Math.max(.4,Z.prey-.3)):f(jt,[64*Math.cos(s),34+10*Math.sin(s*1.7),46*Math.sin(s)]),p=o?85:34,m=f(c,Z.p,-1),h=Math.hypot(...m)||1;Z.v=f(Z.v,f([m[0]/h*p,m[1]/h*p,m[2]/h*p],Z.v,-1),1-Math.exp(-e*(o?6:1.8))),Z.p=f(Z.p,Z.v,e),Z.fear+=((o?1:.25)*(1-n)-Z.fear)*(1-Math.exp(-e/.1))}function Bt(e,t,n){let r=Math.floor(Et)%H.length,i=be(ye[H[r]],ye[H[(r+1)%H.length]],w>=0?0:d((Et%1-.35)/.65)),a=U[Q],o=1/Math.tan(Lt(a)*Math.PI/360),s=.0016,c=$.yaw+s*Math.sin(Y*.83)+7e-4*Math.sin(Y*2.1),l=$.pitch+s*Math.sin(Y*.67+2),f=[Math.sin(c)*Math.cos(l),Math.sin(l),Math.cos(c)*Math.cos(l)],p=[Math.cos(c),0,-Math.sin(c)],h=m(f,p);At=a.wet,j(`res`,[O.width,O.height,G,Y]),j(`eye`,[...$.p,o]),j(`right`,[...p,xt]),j(`up`,[...h,e]),j(`fwd`,[...f,.92*u(1,n,.8)]),j(`path`,[tt/y,Ct,mt,ht]),ft.forEach((e,t)=>j(`wave`,[e.at,e.age,e.power,0],t)),j(`form`,[gt,vt,K.hat*.8,K.pulse]),j(`ctr`,[...jt,46+5*K.pulse]),j(`hawk`,[...Z.p,Z.fear]),j(`zen`,[...i.zen,i.haze]),j(`mid`,[...i.mid,i.cover]),j(`low`,[...i.low,i.mist]),j(`glow`,[...i.glow,i.spread]),j(`cloud`,[...i.cloud,i.stars]),j(`land`,[...i.land,At]),j(`sun`,[...xe(i.sun[0],i.sun[1]),i.sun[2]]),j(`moon`,[...xe(13,12+8*i.moon),i.moon]),j(`lens`,[Q===`inside`?16:200,a.aperture,a.reeds,Q===`under`||Q===`inside`?0:1]),j(`wind`,[Tt,wt,Z.v[0],Z.v[2]]),j(`fx`,[.04,Nt?d(Mt/.8)+.001:-1,i.exposure,.07]);let g=t*Math.PI/180,_=Math.cos(g),b=Math.sin(g),x=(1-_)/3,S=b*.57735;j(`h0`,[_+x,x-S,x+S]),j(`h1`,[x+S,_+x,x-S]),j(`h2`,[x-S,x+S,_+x]),re.upload(),D.bindTexture(D.TEXTURE_2D,V),D.texSubImage2D(D.TEXTURE_2D,0,0,0,v,3,D.RGBA,D.FLOAT,B)}let Vt=D.createBuffer(),Ht=A.vertexArray(()=>{let e=new Uint32Array(393222);for(let t=0;t<=_*_;t++)e.set([t*4,t*4+1,t*4+2,t*4+2,t*4+1,t*4+3],t*6);D.bindBuffer(D.ELEMENT_ARRAY_BUFFER,Vt),D.bufferData(D.ELEMENT_ARRAY_BUFFER,e,D.STATIC_DRAW)});function Ut(e,t,n,r){D.bindFramebuffer(D.FRAMEBUFFER,e.fbo),D.viewport(0,0,e.w,e.h),D.clearColor(0,0,0,0),D.clear(D.COLOR_BUFFER_BIT),A.use(t),n.forEach((e,t)=>{D.activeTexture(D.TEXTURE0+t),D.bindTexture(D.TEXTURE_2D,e)}),D.enable(D.BLEND),D.blendFunc(D.ONE,r?D.ONE_MINUS_SRC_ALPHA:D.ONE),D.bindVertexArray(Ht),r?D.drawElements(D.TRIANGLES,393222,D.UNSIGNED_INT,0):D.drawArrays(D.POINTS,0,_*_),D.disable(D.BLEND)}return Ft(te??`wide`),E.instance({resize:ze,metadata(e){e?.title&&e.title!==Pt&&(Pt&&(Dt=1,bt=99),Pt=e.title)},frame({audio:e,settings:t,dt:n}){let r=Math.min(n,1/24),i=t.speed,a=r*u(1,i,.6);Y+=a,Mt+=r,$e(e,t.sensitivity,r),Rt(r),zt(r,i),Tt+=r*(.5+1.3*K.energy)*u(1,i,.7),It(r),Bt(a,t.hueShift,t.scale);let o=L[R],s=L[1-R];Ut(z,k.crowd,[o.pos,o.vel],!1),A.draw(s.target,k.fly,[V,o.pos,o.vel,z.tex]),R=1-R,Nt=!0,Ut(ce,k.birds,[s.pos,s.vel,N],!0),A.draw(De,k.sky,[I]),A.draw(Oe,k.land,[I,De.tex,ce.tex,P,F]),ke.forEach((e,t)=>A.draw(e,k.down,[t?ke[t-1].tex:Oe.tex]));for(let e=W.length-1;e>=0;e--)A.draw(W[e],k.up,[e===W.length-1?ke[e+1].tex:W[e+1].tex,ke[e].tex]);A.draw(null,k.film,[Oe.tex,W[0].tex]),Mt>1.5&&Be(n)},dispose(){for(let e of[...Ae,z])o(D,e);for(let e of L)D.deleteFramebuffer(e.target.fbo),D.deleteTexture(e.pos),D.deleteTexture(e.vel);D.deleteBuffer(Vt);for(let e of[N,P,F,I,V])D.deleteTexture(e)}})};export{De as default};