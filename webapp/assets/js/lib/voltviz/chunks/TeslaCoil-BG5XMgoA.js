import{t as e}from"./shots-j3XGsknx.js";import{i as t,n,r}from"./audio-CJlcJ_wn.js";import{n as i,t as a}from"./mesh-CYj6Sb1A.js";import{a as o,i as s,n as c,r as l,t as u}from"./webgl2-dIQP40bx.js";import{t as d}from"./options-B0yfKLTx.js";var f={lacquer:0,aluminium:1,winding:2,copper:3,porcelain:4,brass:5,tin:6,wood:7,gold:8,velvet:9,plaster:10,floor:11,lamp:12,rubber:13,dark:14},p=[`floor`,`organ`,`sides`,`auditorium`,`coil`,`earth`,`rods`,`ladder`,`globe`],m={y:3.05,R:.62,r:.2},h=[0,1.62,.5],g=.27,_=[0,1.75,0],v=3.1,y=1.45,b=e=>[.16+.74*e**1.7,1+2.75*e],x=Math.PI*2,S=(e,t)=>Array.from({length:e},(e,n)=>t(n));function C(e){e.lathe([0,0,0],[[0,0],[.98,0],[.98,.05],[.94,.09],[.94,.14]],72,f.lacquer),e.lathe([0,0,0],[[.95,.14],[.965,.15],[.965,.17],[.95,.18]],72,f.brass),e.lathe([0,0,0],[[.92,.18],[.92,.36],[.95,.4],[.95,.46],[.935,.475],[0,.475]],72,f.lacquer),e.tube(S(353,e=>{let t=e/352,n=.4+.5*t,r=t*8*x;return[Math.cos(r)*n,.6+.16*t*t,Math.sin(r)*n]}),.019,10,f.copper);for(let t=0;t<8;t++){let n=t/8*x+.2,r=Math.cos(n),i=Math.sin(n),a=[r,0,i],o=[-i,0,r];e.sweep([-1,1].map(e=>({p:[o[0]*.016*e,.475,o[2]*.016*e],out:a,up:[0,1,0]})),[[.36,0],[.94,0],[.94,.275],[.36,.11],[.36,0]],f.lacquer);for(let t of[-1,1])e.sweep([[.36,.11],[.94,.275]].map(([e,n])=>({p:[r*e+o[0]*.016*t,.475,i*e+o[2]*.016*t],out:[o[0]*t,0,o[2]*t],up:[0,n,0]})),[[0,0],[0,1]],f.lacquer)}e.lathe([0,0,0],[[.3,.475],[.3,.56],[.285,.58],[.25,.58]],56,f.lacquer),e.lathe([0,0,0],[[.25,.58],[.25,2.66]],64,f.winding),e.lathe([0,0,0],[[.25,2.66],[.275,2.665],[.275,2.74],[.26,2.76],[.12,2.76]],56,f.lacquer),e.lathe([0,0,0],[[.12,2.76],[.15,2.79],[.12,2.82],[.15,2.85],[.12,2.88],[.15,2.91],[.1,2.94],[.1,3.02]],40,f.porcelain),e.lathe([0,m.y,0],i(m.R,0,m.r,40),112,f.aluminium),e.lathe([0,m.y,0],[[0,-.035],[.46,-.035]],64,f.aluminium),e.lathe([0,m.y,0],[[.46,.035],[.14,.035],[.13,.05],[.11,.075],[0,.085]],64,f.aluminium),e.tube(S(40,e=>{let t=e/39;return[.3*Math.sin(t*5)*t,.022,-.9-t*5]}),.022,8,f.rubber)}function w(e){let t=[h[0],0,h[2]];e.lathe(t,[[0,0],[.54,0],[.54,.04],[.5,.08],[.5,.17],[.47,.2],[.36,.2],[.36,.29],[.33,.32],[0,.32]],64,f.lacquer),e.lathe(t,[[.5,.1],[.512,.11],[.512,.135],[.5,.145]],64,f.brass);let n=[[.1,.32]];for(let e=0;e<7;e++){let t=.35+e*.085;n.push([.1,t],[.17,t+.01],[.178,t+.022],[.17,t+.032],[.1,t+.055])}n.push([.1,.96],[0,.96]),e.lathe(t,n,48,f.porcelain),e.lathe(t,[[.11,.95],[.11,.98],[.07,1],[.05,1.04],[.045,1.2],[.05,1.28],[.09,1.33],[.1,1.36],[.07,1.38]],48,f.brass),e.sphere(h,g,72,f.brass)}function T(e){for(let t=0;t<6;t++){let n=(t+.5)/6*x,r=[Math.cos(n)*v,0,Math.sin(n)*v];e.lathe(r,[[0,0],[.2,0],[.2,.03],[.17,.06],[.06,.08],[.03,.14],[.024,.2],[.024,1.29],[.04,1.3199999999999998],[.03,1.3699999999999999]],32,f.brass),e.sphere([r[0],y,r[2]],.1,40,f.brass)}}function ee(e){e.box([0,.15,0],[1.2,.26,.7],.02,f.lacquer),e.box([0,.02,0],[1.28,.04,.78],.01,f.brass),e.box([0,.29,0],[1.1,.02,.6],.006,f.brass);for(let t of[-1,1]){let n=[[.07,.3]];for(let e=0;e<6;e++){let t=.32+e*.09;n.push([.07,t],[.125,t+.014],[.13,t+.026],[.125,t+.036],[.07,t+.06])}n.push([.07,.88],[0,.88]),e.lathe([t*.16,0,0],n,40,f.porcelain),e.lathe([t*.16,0,0],[[.075,.87],[.075,.91],[.04,.93],[.04,.98]],32,f.brass),e.tube([[t*.16,.95,0],...S(40,e=>{let[n,r]=b(e/39);return[t*n,r,0]})],.024,14,f.copper);let[r,i]=b(1);e.sphere([t*r,i+.03,0],.062,32,f.brass)}}function te(e){e.lathe([0,0,0],[[0,0],[.62,0],[.62,.05],[.57,.1],[.56,.3],[.5,.42],[.34,.52],[.28,.62],[.3,.72],[.36,.79]],72,f.lacquer),e.lathe([0,0,0],[[.36,.78],[.385,.8],[.385,.83],[.35,.85]],72,f.brass),e.lathe([0,0,0],[[.565,.1],[.58,.11],[.58,.13],[.565,.14]],72,f.brass),e.lathe([0,0,0],[[.05,.8],[.035,.9],[.028,1.5],[.05,1.6]],32,f.brass),e.sphere(_,.17,56,f.brass)}function ne(e,t,n,r,i,a,o=Math.PI/2){let s=i*3.2,c=i>.13?28:18,l=Math.min(1,Math.abs(t)/10);e.lathe([t,n,r],[[i*.28,0],[i,s],[i,a],[i*.93,a],[i*.93,a-i]],c,f.tin,l);let u=Math.cos(o),d=Math.sin(o),p=i*.62,m=Math.sqrt(i*i-p*p),h=[u,0,d],g=[-d,0,u],_=(i,a,o,c=0)=>{let f=e=>({p:[t+u*i+g[0]*e[0],n+s+e[1],r+d*i+g[2]*e[0]],out:h,up:[-u*c,1,-d*c]});e.sweep([f(a[0]),f(a[1])],[[0,0],[0,a[2][1]-a[1][1]]],o,l)},v=i*.42;_(m+i*.3,[[-p*.94,0],[p*.94,0],[p,v]],f.dark),_(m+i*.36,[[-p,v],[p,v],[p,v+i*.8]],f.tin,.42),_(m+i*.36,[[-p,-i*.5],[p,-i*.5],[p,0]],f.tin,-.3);for(let a of[-1,1]){let o=e=>({p:[t+u*e+g[0]*p*a,n+s-i*.25,r+d*e+g[2]*p*a],out:[g[0]*a,0,g[2]*a],up:[0,1,0]});e.sweep([o(m*.9),o(m+i*.62)],[[.004,0],[.004,v+i*.4]],f.rubber,l),e.sweep([o(m*.9),o(m+i*.62)],[[-.004,v+i*.4],[-.004,0]],f.rubber,l)}}var re=-8.5,E=1.5;function D(e){e.box([0,5.5,-9.25],[21,11,.1],0,f.wood);let t=(t,r,i,a,o)=>{for(let n=0;n<i;n++){let s=Math.PI*((n+.5)/i),c=Math.abs(n-(i-1)/2)/((i-1)/2);ne(e,t+Math.cos(s)*(r-a),1.62,re+Math.sin(s)*(r-a),a,o*(1-.14*c)-.5,s)}let s=(n,r)=>e.lathe([t,0,re],n,48,r,0,0,Math.PI),c=E+o;s([[r+.02,0],[r+.02,.12],[r-.02,.16],[r-.02,1.28],[r+.05,1.3599999999999999],[r+.14,1.46],[r+.14,1.6],[r+.1,1.62],[0,1.62]],f.wood),s([[r+.145,E],[r+.16,1.515],[r+.16,1.545],[r+.145,1.56]],f.gold),s([[0,c],[r+.02,c],[r+.02,c+.1],[r+.1,c+.2],[r+.22,c+.28],[r+.22,c+.4],[r+.1,c+.46],[0,c+.6]],f.wood),s([[r+.03,c+.02],[r+.045,c+.035],[r+.045,c+.07],[r+.03,c+.085]],f.gold),s([[r+.22,c+.3],[r+.24,c+.32],[r+.24,c+.36],[r+.22,c+.38]],f.gold);for(let n of[-1,1])e.box([t+n*(r+.02),E+o/2,-8.52],[.14,o,.2],.02,f.wood);for(let e=0;e<5;e++){let i=Math.PI*((e+.5)/5),a=Math.PI*r/5-.12;n([t+Math.cos(i)*r,.72,re+Math.sin(i)*r],a,.8,i)}},n=(t,n,r,i)=>{let a=[Math.cos(i),0,Math.sin(i)],o=[-a[2],0,a[0]],s=(e,n)=>[t[0]+o[0]*e+a[0]*.01,t[1]+n,t[2]+o[2]*e+a[2]*.01],c=[s(-n/2,-r/2),s(n/2,-r/2),s(n/2,r/2),s(-n/2,r/2)];c.forEach((t,n)=>e.tube([t,c[(n+1)%4]],.018,6,f.gold))},r=(t,r,i,a,o,s)=>{let c=r-t,l=(t+r)/2,u=Math.abs(c);for(let n=0;n<i;n++){let r=(n+.5)/i;ne(e,t+c*r,1.62,-8.3,s,a+(o-a)*r*r)}e.box([l,E/2-.1,-8.4],[u,1.3,.5],.01,f.wood),e.box([l,E,-8.34],[u,.24,.74],.04,f.wood),e.tube([[t,1.53,-7.965],[r,1.53,-7.965]],.02,8,f.gold);let d=Math.max(1,Math.round(u/.9));for(let e=0;e<d;e++)n([t+c*(e+.5)/d,.66,-8.15],u/d-.16,.8,Math.PI/2);e.tube(S(20,e=>{let n=e/19;return[t+c*n,1.7+a+(o-a)*n*n+.12,-8.34]}),.055,10,f.wood),e.tube(S(20,e=>{let n=e/19;return[t+c*n,1.7+a+(o-a)*n*n+.15,-8.285]}),.016,6,f.gold)};t(0,1.12,7,.2,5.9);for(let e of[-1,1])r(e*1.2,e*3.1,10,4.1,3.1,.082),t(e*3.9,.74,5,.16,5),r(e*4.7,e*6.9,12,3.2,4.4,.08),t(e*8.1,1.14,7,.21,7.2)}function ie(e){for(let t of[-1,1]){e.box([t*10.4,6,-2],[.2,12,15],0,f.wood);for(let n=0;n<6;n++){let r=-8+n*2.5;e.box([t*10.2,5.5,r],[.3,11,.42],.03,f.wood),e.box([t*10.16,.5,r],[.34,1,.52],.03,f.wood),e.box([t*10.14,3.4,r],[.3,.12,.5],.03,f.gold)}for(let n=0;n<5;n++){let r=-6.75+n*2.5,i=t*10.27,a=[[i,1.2,r-.8],[i,1.2,r+.8],[i,3.1,r+.8],[i,3.1,r-.8]];a.forEach((t,n)=>e.tube([t,a[(n+1)%4]],.02,6,f.gold))}}}function ae(e,t,n){let r=9.2+t,i=8+t,a=[];for(let t=6;t<11;t+=n)a.push([-r,e,t]);let o=Math.round(Math.PI*(r+i)/2/n);for(let t=0;t<=o;t++){let n=Math.PI*(1-t/o);a.push([Math.cos(n)*r,e,11+Math.sin(n)*i])}for(let t=11-n;t>=6;t-=n)a.push([r,e,t]);return a.map((e,t)=>{let n=a[Math.max(0,t-1)],r=a[Math.min(a.length-1,t+1)],i=Math.hypot(r[0]-n[0],r[2]-n[2]);return{p:e,out:[(r[2]-n[2])/i,0,-(r[0]-n[0])/i],up:[0,1,0]}})}function O(e){let t=[],n=(n,r)=>{e.sphere(n,r,12,f.lamp,t.length*.618%1),t.push(n)},r=e.vertices;for(let t=0;t<3;t++){let r=ae(2.7+t*2.5,t*.35,.24);e.sweep(r,[[-2.6,-.1],[-.05,-.1],[0,-.06],[.06,.02],[.13,.16],[.15,.34],[.11,.52],[.04,.66]],f.plaster),e.sweep(r,[[.04,.66],[.11,.67],[.12,.7],[.11,.73],[.04,.74]],f.gold),e.sweep(r,[[.06,-.04],[.085,-.02],[.085,.01],[.06,.03]],f.gold),e.sweep(r,[[.06,.735],[.04,.8],[-.04,.82],[-.14,.8],[-.14,.3]],f.velvet);for(let t=4;t<r.length-4;t+=5){let{p:i,out:a}=r[t],o=(e,t)=>[i[0]+a[0]*e,i[1]+t,i[2]+a[2]*e];e.tube([o(.12,.22),o(.22,.2),o(.26,.3),o(.26,.37)],.012,6,f.gold),n(o(.26,.42),.052)}}let a=ae(0,2.6,.5);e.sweep(a,S(14,e=>[0,-1+e]),f.velvet);for(let t=2;t<a.length;t+=6){let{p:n,out:r}=a[t];e.lathe([n[0]+r[0]*.1,0,n[2]+r[2]*.1],[[.17,-1],[.15,11.4],[.24,11.7],[.24,12]],14,f.plaster)}e.lathe([0,12,11],[[0,1.7],[1.6,1.6],[4.2,1.2],[6.8,.3],[7,.02],[14,0]],72,f.plaster),e.lathe([0,12,11],i(6.9,0,.12,10),90,f.gold),e.lathe([0,12,11],i(4.2,1.15,.07,10),90,f.gold);let o=[0,9.6,11];e.tube([[0,13.6,11],[0,9,11]],.03,8,f.gold);for(let[t,r,a]of[[1.75,0,24],[1.2,.55,16],[.65,1.05,9]]){e.lathe([o[0],o[1]+r,o[2]],i(t,0,.03,8),64,f.gold);for(let e=0;e<a;e++){let i=e/a*x;n([o[0]+Math.cos(i)*t,o[1]+r+.13,o[2]+Math.sin(i)*t],.06)}}for(let t=0;t<11;t++){let n=8.6+t*.98,r=-1+.085*t,i=Math.min(7.6,7.6*Math.sqrt(Math.max(0,1-((n-9)/11.5)**2)));e.box([0,r-.05,n+.1],[20,.1,1],0,f.dark);let a=Math.floor(i*2/.6);for(let t=0;t<a;t++){let i=(t-(a-1)/2)*.6;Math.abs(i)<.5||(e.box([i,r+.62,n+.2],[.5,.62,.1],.04,f.velvet),e.box([i,r+.42,n-.02],[.46,.12,.42],.04,f.velvet),e.box([i-.28,r+.4,n],[.05,.5,.44],.02,f.wood))}}k(e,r,t)}function k(e,t,n){for(let r=t;r<e.vertices;r++){let t=r*4;if(e.pos[t+3]===f.lamp)continue;let i=e.pos[t],a=e.pos[t+1],o=e.pos[t+2],s=e.nrm[t],c=e.nrm[t+1],l=e.nrm[t+2],u=0;for(let e of n){let t=e[0]-i,n=e[1]-a,r=e[2]-o,d=t*t+n*n+r*r+.02;if(d>60)continue;let f=t*s+n*c+r*l;f>0&&(u+=f/(d*Math.sqrt(d)))}e.nrm[t+3]=Math.min(1,u/12)}}function oe(){let e=new a,t={},n={floor:e=>{e.box([0,-.5,-1.25],[20.8,1,16.5],.03,f.floor)},organ:D,sides:ie,auditorium:O,coil:C,earth:w,rods:T,ladder:ee,globe:te};for(let r of p){let i=e.idx.length;n[r](e),t[r]=[i,e.idx.length-i]}return{mesh:e,ranges:t}}var se=2073600,ce=[[1,.7,1],[1,.56,.85],[1,.47,.75],[.85,.5,.8],[.76,.5,.8]],le=6e3,ue=16,de=4,et=20,A=.12,tt=128,nt={res:1,rres:1,jit:1,cam:1,camR:1,camU:1,camF:1,old:1,oldR:1,oldU:1,oldF:1,colA:1,colB:1,fx:1,mood:1,lens:1,aux:1,prop:1,column:8,disc:3,lp:de,segA:et,segB:et,spec:8},rt={},it=0,j=`layout(std140) uniform U {
`;for(let[e,t]of Object.entries(nt))rt[e]=it,it+=t*4,j+=`  vec4 ${e}${t>1?`[${t}]`:``};
`;j+=`} u;
`;var M=j+`
#define NEAR ${A}
#define FAR ${48 .toFixed(1)}
const float PI = 3.14159265;
float sat(float x) { return clamp(x, 0.0, 1.0); }
float p5(float x) { float y = x * x; return y * y * x; }
float linearZ(float d) { return 2.0 * NEAR * FAR / (FAR + NEAR - (d * 2.0 - 1.0) * (FAR - NEAR)); }
float bar(float i) { int k = int(clamp(i, 0.0, 31.0)); return u.spec[k >> 2][k & 3]; }
/** The band of the organ pipe at x, smooth between two bands. */
float pipeBar(float x) { float b = abs(x) * 2.9, f = fract(b); return mix(bar(b), bar(b + 1.0), f); }
/** Interleaved gradient noise: well spread over a pixel's neighbours and over time. */
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p + 5.588238 * mod(u.res.w, 64.0), vec2(0.06711056, 0.00583715)))); }
vec2 plane(vec2 uv) { return vec2((uv.x * 2.0 - 1.0) * u.res.z, 1.0 - uv.y * 2.0); }
/** A view ray with length 1 along the view axis: ro + ray * z is the point at depth z. */
vec3 viewRay(vec2 q) { return (q.x * u.camR.xyz + q.y * u.camU.xyz) / u.cam.w + u.camF.xyz; }
`,at=M+`
layout(location = 0) in vec4 aPos; // position, material
layout(location = 1) in vec4 aNrm; // normal, free value
uniform vec3 uOffset;
uniform float uMirror;
out vec3 wp;
out vec3 lp;
out vec3 wn;
flat out float vMat;
out float extra;
void main() {
  lp = aPos.xyz;
  wp = aPos.xyz + uOffset;
  wn = aNrm.xyz;
  vMat = aPos.w;
  extra = aNrm.w;
  vec3 p = wp;
  if (uMirror > 0.5) p.y = -p.y;
  p -= u.cam.xyz;
  float z = dot(p, u.camF.xyz);
  vec2 c = vec2(dot(p, u.camR.xyz) / u.res.z, dot(p, u.camU.xyz)) * u.cam.w + u.jit.xy * z;
  gl_Position = vec4(c.x, c.y * FLIP_Y, ((FAR + NEAR) * z - 2.0 * FAR * NEAR) / (FAR - NEAR), z);
}
`,ot=`
uniform sampler2D noiseT; // tiling, four independent channels
#define BIG texture(noiseT, w.xz * 0.11 + w.y * 0.07)
#define M(x) (mat > float(x) - 0.5 && mat < float(x) + 0.5)
/** How much of a structure with this width (metres) survives at this distance. */
float seen(float w, float px) { return smoothstep(0.7, 0.25, px / w); }
void material(vec3 w, vec3 p, float extra, float px, inout float mat, inout vec3 n, out vec3 col, out float rough) {
  col = vec3(0.02); rough = 0.4;
  if (M(${f.lacquer})) {
    col = vec3(0.012, 0.011, 0.012);
    rough = 0.09 + 0.1 * texture(noiseT, p.xy * 1.3 + p.z).r;
  } else if (M(${f.aluminium})) {
    // spun on a lathe: fine grooves around the axis
    float r = length(p.xz);
    float across = atan(p.y - ${m.y.toFixed(2)}, r - ${m.R.toFixed(2)});
    float g = texture(noiseT, vec2(across * 4.5, 0.31 + atan(p.z, p.x) * 0.02)).g - 0.5;
    vec3 rad = normalize(vec3(p.x, 0.0, p.z) + 1e-5);
    vec3 t = normalize(vec3(0.0, 1.0, 0.0) * dot(n, rad) - rad * n.y); // across the grooves
    n = normalize(n + t * g * 0.045 * seen(0.01, px));
    col = vec3(0.86, 0.87, 0.89);
    rough = 0.15 + 0.08 * BIG.r;
  } else if (M(${f.winding})) {
    // enamelled wire, turn on turn, under varnish
    float f = fract(p.y * 48.0) * 2.0 - 1.0;
    float s = seen(0.021, px);
    n = normalize(n * sqrt(max(1.0 - f * f * 0.75 * s, 0.05)) + vec3(0.0, f * 0.8 * s, 0.0));
    col = vec3(0.95, 0.45, 0.2) * mix(0.75, 0.25 + 0.75 * (1.0 - f * f), s) * (0.8 + 0.4 * texture(noiseT, vec2(p.y * 0.8, 0.2)).b);
    rough = mix(0.5, 0.36, s);
  } else if (M(${f.copper})) {
    col = vec3(0.93, 0.5, 0.31); rough = 0.17 + 0.14 * BIG.g;
  } else if (M(${f.porcelain})) {
    col = vec3(0.5, 0.45, 0.38); rough = 0.12;
  } else if (M(${f.brass})) {
    col = vec3(0.9, 0.67, 0.31);
    rough = 0.07 + 0.1 * texture(noiseT, w.xy * 0.9 + w.z * 0.7).r;
  } else if (M(${f.tin})) {
    // hammered pipe metal, every pipe with a tone of its own
    vec4 h = texture(noiseT, vec2(atan(n.z, n.x) * 0.4 + extra * 7.0, p.y * 0.45 + extra * 3.0));
    n = normalize(n + vec3(h.r - 0.5, (h.g - 0.5) * 0.5, h.b - 0.5) * 0.07);
    col = vec3(0.66, 0.62, 0.55) * (0.82 + 0.3 * fract(extra * 91.7));
    rough = 0.27 + 0.1 * h.a;
  } else if (M(${f.wood})) {
    vec2 g = abs(n.y) > 0.7 ? w.zx : vec2(w.x + w.z, w.y);
    float grain = texture(noiseT, g * vec2(1.9, 0.11)).r * 0.65 + texture(noiseT, g * vec2(7.0, 0.3)).g * 0.35;
    col = mix(vec3(0.03, 0.011, 0.004), vec3(0.15, 0.06, 0.022), grain);
    rough = 0.3 + 0.2 * grain;
  } else if (M(${f.gold})) {
    col = vec3(1.0, 0.72, 0.3); rough = 0.24 + 0.2 * BIG.b;
  } else if (M(${f.velvet})) {
    col = vec3(0.16, 0.008, 0.012) * (0.7 + 0.6 * BIG.r); rough = 0.95;
  } else if (M(${f.plaster})) {
    col = vec3(0.42, 0.34, 0.25) * (0.8 + 0.4 * BIG.g); rough = 0.7;
  } else if (M(${f.floor})) {
    // black boards, varnished long ago, wet in patches
    float id = floor(w.x / 0.19), f = abs(fract(w.x / 0.19) - 0.5) * 2.0;
    vec4 b = texture(noiseT, vec2(id * 0.137, id * 0.071) + 0.5 / 256.0);
    float grain = texture(noiseT, vec2(w.x * 5.0, w.z * 0.16) + b.xy).r;
    float seam = smoothstep(0.955, 0.985, f) * seen(0.012, px) + smoothstep(0.995, 0.999, abs(fract(w.z / 3.1 + b.z) - 0.5) * 2.0) * seen(0.012, px);
    float wet = smoothstep(0.38, 0.62, texture(noiseT, w.xz * 0.055).b);
    col = mix(vec3(0.022, 0.018, 0.016), vec3(0.055, 0.042, 0.034), grain * 0.7 + b.a * 0.3) * mix(1.0, 0.45, wet);
    vec2 r1 = texture(noiseT, w.xz * 0.16).rg * 2.0 - 1.0;
    n = vec3(0.0, 1.0, 0.0);
    n.xz += mix((b.xy - 0.5) * 0.01 + (vec2(grain, 0.5) - 0.5) * 0.008, r1 * 0.0035, wet);
    n = normalize(n);
    rough = mix(0.16 + 0.12 * grain, 0.04, wet);
    col *= 1.0 - 0.85 * sat(seam);
    rough = mix(rough, 0.8, sat(seam));
    if (u.prop.w > 0.5) { // a ring of brass around the single coil
      float d = length(w.xz), k = smoothstep(0.012 + px, 0.012, min(abs(d - 3.46), abs(d - 3.54)));
      float a = atan(w.z, w.x) / (2.0 * PI) * 48.0, ray = abs(fract(a) - 0.5) * 2.0 * d * PI / 48.0;
      k = max(k, smoothstep(0.012 + px, 0.012, ray) * step(3.46, d) * step(d, 3.54));
      if (k > 0.5) { mat = float(${f.brass}); col = vec3(0.85, 0.62, 0.28); rough = 0.2; }
    }
  } else if (M(${f.rubber})) {
    col = vec3(0.015); rough = 0.45;
  } else if (M(${f.dark})) {
    col = vec3(0.006); rough = 0.8;
  }
}
`,st=`
bool baked(float mat, float z) { return z > 5.6 && (mat > 7.5 && mat < 10.5); }
`,ct=M+st+`
in vec3 wp;
in vec3 lp;
in vec3 wn;
flat in float vMat;
in float extra;
uniform float uMirror;
layout(location = 0) out vec4 g0; // colour (square root), material
layout(location = 1) out vec4 g1; // normal, roughness
${ot}
void main() {
  if (uMirror > 0.5 && wp.y < 0.0) discard;
  vec3 n = normalize(wn), col;
  float rough, mat = vMat;
  float px = length(fwidth(wp));
  material(wp, lp, extra, px, mat, n, col, rough);
  // corners that are smaller than a pixel glitter: widen their highlight instead
  vec3 dn = fwidth(n);
  rough = sqrt(sqrt(min(1.0, pow(rough, 4.0) + min(0.35 * dot(dn, dn), 0.2))));
  g0 = vec4(sqrt(col), mat / 255.0);
  g1 = vec4(n, rough);
  if (M(${f.lamp})) g0.rgb = vec3(extra);
  else if (baked(mat, wp.z)) g1.w = extra; // these know their roughness, so the baked light takes its place
}
`,lt=`
bool metal(float mat) { return mat > 0.5 && mat < 3.5 || mat > 4.5 && mat < 6.5 || mat > 7.5 && mat < 8.5; }
float ggx(float nh, float nl, float nv, float a) {
  float a2 = a * a, d = nh * nh * (a2 - 1.0) + 1.0, k = a * 0.5;
  return a2 / (PI * d * d) * 0.25 / ((nl * (1.0 - k) + k) * (nv * (1.0 - k) + k));
}
// Karis' fit of the environment term
vec3 envTerm(vec3 f0, float rough, float nv) {
  vec4 r = rough * vec4(-1.0, -0.0275, -0.572, 0.022) + vec4(1.0, 0.0425, 1.04, -0.04);
  float a = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y;
  vec2 ab = vec2(-1.04, 1.04) * a + r.zw;
  return f0 * ab.x + ab.y;
}
/** The footlights of the organ: a row of lamps on its sill, each as bright as its band. */
vec4 footlight(vec3 p) { vec3 l = vec3(0.0, 1.72 - p.y, -7.0 - p.z); float d = length(l) + 0.12; return vec4(l / d, 1.0 / d); }
`,ut=`
layout(location = 0) in vec4 aPos;
layout(location = 1) in vec4 aNrm;
uniform vec3 uOffset, uS, uT, uF;
out vec3 wp;
out vec3 lp;
out vec3 wn;
flat out float vMat;
out float extra;
void main() {
  lp = aPos.xyz; wp = aPos.xyz + uOffset; wn = aNrm.xyz; vMat = aPos.w; extra = aNrm.w;
  vec3 p = wp - vec3(0.0, 2.4, 0.0);
  float z = dot(p, uF);
  gl_Position = vec4(dot(p, uS), dot(p, uT), (z * 48.1 - 9.6) / 47.9, z);
}
`,dt=M+`
in vec3 wp;
in vec3 lp;
in vec3 wn;
flat in float vMat;
in float extra;
out vec4 fragColor;
${ot}
${lt}
void main() {
  vec3 n = normalize(wn), col;
  float rough, mat = vMat;
  material(wp, lp, extra, 0.2, mat, n, col, rough);
  float y = dot(col, vec3(0.35, 0.5, 0.15)) * (metal(mat) ? 0.45 : 1.0);
  vec3 l = vec3(0.0, 3.6, 0.0) - wp;
  float arc = y * max(dot(n, normalize(l)), 0.0) * 1.0 / (dot(l, l) + 1.0) + 0.002 * y;
  float lamp = M(${f.lamp}) ? 26.0 : y * extra * float(12) * 0.3;
  if (wp.z < -6.0) { vec4 f = footlight(wp); lamp = y * max(dot(n, f.xyz), 0.0) * f.w * 1.6; }
  fragColor = vec4(lamp, arc, 0.0, 1.0);
}
`,en=`
// Soft shadows of the round things on the stage. l: from the point to the light, not normalised.
// COLS and DISCS say how many of them count: the tall ones of the coils come first.
float shadow(vec3 p, vec3 l, float size) {
  float s = 1.0, a = dot(l.xz, l.xz) + 1e-5, len = length(l);
  for (int i = 0; i < COLS; i++) {
    vec4 c = u.column[i];
    if (c.z <= 0.0) continue;
    vec2 o = c.xy - p.xz;
    float t = clamp(dot(o, l.xz) / a, 0.0, 1.0);
    float d = length(o - l.xz * t), y = p.y + l.y * t;
    float pen = 0.015 + size * t / max(1.0 - t, 0.15);
    float k = smoothstep(pen, -pen, d - c.z) * smoothstep(pen, -pen, y - c.w);
    s *= 1.0 - k * smoothstep(0.15, 0.5, t * len) * smoothstep(1.0, 0.93, t);
  }
  for (int i = 0; i < DISCS; i++) {
    vec4 c = u.disc[i];
    if (c.w <= 0.0) continue;
    float t = (c.y - p.y) / (abs(l.y) < 1e-4 ? 1e-4 : l.y);
    if (t <= 0.0 || t >= 1.0) continue;
    float pen = 0.03 + size * t / max(1.0 - t, 0.15);
    s *= 1.0 - smoothstep(pen, -pen, length(p.xz + l.xz * t - c.xz) - c.w) * smoothstep(0.15, 0.4, t * len);
  }
  return s;
}
// Two spotlights over the organ, aimed at the coils from behind: they draw the outlines.
const vec3 SPOT = vec3(5.2, 9.5, -5.6);
vec4 spot(vec3 p, float s) { // direction to the light, strength
  vec3 at = vec3(SPOT.x * s, SPOT.yz), l = at - p;
  float d = length(l);
  l /= d;
  vec3 ax = normalize(at - vec3(u.prop.x > 50.0 ? 0.0 : u.prop.x * s, 1.9, u.prop.y));
  return vec4(l, smoothstep(0.955, 0.992, dot(l, ax)) * smoothstep(0.4, 3.0, d) * 40.0 / (d * d));
}
`,tn=u+M+`#define COLS 8
#define DISCS 3
`+en+`
uniform sampler2D depthT;
uniform sampler2D g1T;
vec3 at(vec2 uv) { return viewRay(plane(uv)) * linearZ(textureLod(depthT, uv, 0.0).r); }
void main() {
  float d = textureLod(depthT, vUv, 0.0).r, z = linearZ(d);
  if (d >= 1.0) { fragColor = vec4(1.0); return; }
  vec3 p = viewRay(plane(vUv)) * z, n = textureLod(g1T, vUv, 0.0).xyz;
  float r = min(0.55 * u.cam.w / z * 0.5, 0.16);
  float a = ign(gl_FragCoord.xy) * 6.2832, o = 0.0;
  for (int i = 0; i < 7; i++) {
    float s = (float(i) + 0.5) / 7.0;
    vec2 q = vec2(cos(a), sin(a)) * r * s;
    a += 2.39996;
    vec3 v = at(vUv + q * vec2(1.0 / u.res.z, 1.0)) - p;
    float d2 = dot(v, v);
    o += max(dot(v, n) - 0.003 * z, 0.0) / (d2 + 0.02) * smoothstep(0.5, 0.1, d2);
  }
  p += u.cam.xyz;
  vec4 c = vec4(max(0.0, 1.0 - o * 0.34), 1.0, 1.0, 1.0);
  vec3 l = u.lp[0].xyz - p;
  if (u.lp[0].w > 0.05 && dot(n, l) > -0.4 * length(l)) c.g = shadow(p, l, 0.12);
  l = u.lp[1].xyz - p;
  if (u.lp[1].w > 0.05 && dot(n, l) > -0.4 * length(l)) c.b = shadow(p, l, 0.12);
  if (u.lens.w > 0.01) {
    vec4 s0 = spot(p, -1.0), s1 = spot(p, 1.0), s = s0.w > s1.w ? s0 : s1;
    if (s.w > 0.001) c.a = shadow(p, s.xyz * 12.0, 0.01);
  }
  fragColor = c;
}
`,nn=u+M+`#define COLS 2
#define DISCS 2
`+en+`
uniform sampler2D depthT;
uniform sampler2D noiseT;
void main() {
  vec3 ro = u.cam.xyz, ray = viewRay(plane(vUv));
  float rl = length(ray);
  vec3 rd = ray / rl;
  float t = min(linearZ(textureLod(depthT, vUv, 0.0).r) * rl, 26.0);
  const int N = 7;
  float j = ign(gl_FragCoord.xy), dt = t / float(N);
  vec2 w = vec2(0.0), v = vec2(0.0);
  float beam = 0.0, dens = 0.0;
  for (int i = 0; i < N; i++) {
    float s = (float(i) + j) * dt;
    vec3 p = ro + rd * s;
    float d = texture(noiseT, p.xz * 0.06 + vec2(p.y * 0.07, -p.y * 0.05) + u.jit.w * vec2(0.005, 0.003)).r;
    d = 0.35 + 2.2 * d * d;
    dens += d;
    vec3 l0 = u.lp[0].xyz - p, l1 = u.lp[1].xyz - p;
    vec2 g = 1.0 / (vec2(dot(l0, l0), dot(l1, l1)) + 0.3);
    w += g;
    v += g * d * vec2(shadow(p, l0, 0.05), shadow(p, l1, 0.05));
    if (u.lens.w > 0.01) for (float q = -1.0; q < 2.0; q += 2.0) {
      vec4 sp = spot(p, q);
      if (sp.w > 0.001) beam += sp.w * d * shadow(p, sp.xyz * 12.0, 0.01);
    }
  }
  dens /= float(N);
  // the light of a point on the whole way, in closed form; the steps above only shade it
  vec3 c = vec3(0.0);
  float s = 0.0;
  for (int i = 0; i < ${de}; i++) {
    float pw = u.lp[i].w;
    if (pw < 0.004) continue;
    vec3 l = u.lp[i].xyz - ro;
    float b = dot(l, rd), h = sqrt(max(dot(l, l) - b * b, 0.0) + 0.06);
    s += pw * (atan((t - b) / h) + atan(b / h)) / h * (i == 0 ? v.x / w.x : i == 1 ? v.y / w.y : dens);
  }
  c += mix(u.colA.rgb, vec3(1.0), 0.06) * s * 0.0028;
  c += mix(u.colB.rgb, vec3(1.0), 0.55) * beam * dt * 0.0016 * u.lens.w;
  fragColor = vec4(c * u.aux.z, 1.0);
}
`,rn=u+M+st+lt+`#define COLS 0
#define DISCS 0
`+en+`
uniform sampler2D g0T;
uniform sampler2D g1T;
uniform sampler2D depthT;
uniform sampler2D occT;
uniform sampler2D hazeT;
uniform sampler2D reflT;
uniform samplerCube envT;
uniform float uMirror;

/** The hall in a mirror: the box of the hall corrects for where the mirror stands. */
vec3 hallLight(vec3 p, vec3 r, float rough) {
  vec3 t = max((vec3(10.3, 12.5, 18.5) - p) / r, (vec3(-10.3, -1.0, -8.0) - p) / r);
  vec3 d = p + r * min(t.x, min(t.y, t.z)) - vec3(0.0, 2.4, 0.0);
  vec2 e = textureLod(envT, d, rough * 6.5).rg;
  return e.r * u.colB.rgb * u.mood.z + e.g * mix(u.colA.rgb, vec3(1.0), 0.2) * u.mood.w;
}

/**
 * What a photographer hangs around polished metal: two long soft boxes over the stage and a low
 * glow from the stalls. Only mirrors see them.
 */
vec3 studio(vec3 r, float rough) {
  float s = 0.06 + rough * 0.5;
  float box = 0.0;
  for (float q = -1.0; q < 2.0; q += 2.0) {
    vec3 d = normalize(vec3(0.62 * q, 0.72, 0.3));
    vec3 x = normalize(vec3(0.25, 0.1 * q, -1.0));
    x = normalize(x - d * dot(x, d));
    vec3 y = cross(d, x);
    float z = dot(r, d);
    if (z <= 0.0) continue;
    vec2 k = abs(vec2(dot(r, x), dot(r, y)) / z);
    box += smoothstep(0.95 + s, 0.95 - s, k.x) * smoothstep(0.15 + s, 0.15 - s, k.y);
  }
  float low = smoothstep(-0.25, 0.25, r.y) * smoothstep(0.75, 0.2, r.y) * smoothstep(-0.2, 0.9, r.z);
  vec3 cold = mix(u.colA.rgb, vec3(1.0), 0.55);
  return cold * box * (0.5 + 0.2 * u.mood.w) / (1.0 + rough * 2.0) + mix(cold, u.colB.rgb, 0.5) * low * 0.1;
}

vec3 arcLight(float power) { return mix(u.colA.rgb, vec3(1.0), 0.1 + 0.3 * sat(power * 0.15)); }

vec3 shade(vec3 p, vec3 v, vec3 n, vec3 col, float rough, float mat, float extra, vec4 occ) {
  float ao = occ.r;
  if (mat > float(${f.lamp}) - 0.5 && mat < float(${f.lamp}) + 0.5)
    return mix(u.colB.rgb, vec3(1.0), 0.35) * (7.0 + 22.0 * bar(col.r * 31.0)) * u.mood.z;
  bool met = metal(mat), cloth = mat > 8.5 && mat < 9.5;
  vec3 f0 = met ? col : vec3(0.04), alb = met ? vec3(0.0) : col;
  float a = max(rough * rough, 0.002), nv = max(dot(n, v), 1e-3);
  // (the floor has its own mirror; pipes, wood and gold leaf are too rough to show a bolt's course)
  bool glossy = rough < 0.3 && uMirror < 0.5 && mat < 5.5;
  vec3 r = reflect(-v, n), c = vec3(0.0);
  vec3 fr = f0 + (1.0 - f0) * p5(1.0 - nv) * (1.0 - rough);

  for (int i = 0; i < ${de}; i++) {
    float w = u.lp[i].w;
    vec3 l = u.lp[i].xyz - p;
    float d2 = dot(l, l) + 0.06;
    float s = i == 0 ? occ.g : i == 1 ? occ.b : 1.0;
    l /= sqrt(d2);
    float nl = cloth ? sat(dot(n, l) * 0.6 + 0.4) : max(dot(n, l), 0.0);
    vec3 e = alb / PI;
    if (!glossy && i < 2 && mat != float(${f.floor})) { vec3 h = normalize(l + v); e += (f0 + (1.0 - f0) * p5(1.0 - max(dot(h, v), 0.0))) * ggx(max(dot(n, h), 0.0), nl, nv, max(a, 0.05)); }
    c += e * s * nl * w / d2 * 5.0 * arcLight(w);
  }
  if (glossy) {
    // polished: the bolts themselves, piece by piece, where the mirrored ray passes them
    vec3 s = vec3(0.0);
    for (int i = 0; i < ${et}; i++) {
      if (u.segA[i].w <= 0.0) break;
      vec3 A = u.segA[i].xyz - p, ab = u.segB[i].xyz - u.segA[i].xyz;
      float rb = dot(r, ab), ra = dot(r, A), bb = dot(ab, ab);
      float k = clamp((rb * ra - dot(ab, A)) / max(bb - rb * rb, 1e-5), 0.0, 1.0);
      vec3 q = A + ab * k;
      float t = dot(r, q);
      if (t < 0.01) continue;
      float g = length(q - r * t) / t, sg = a * 0.75 + u.segB[i].w / t + 0.0025;
      float e = u.segA[i].w / (max(t, 0.05) * sg) * exp(-g * g / (sg * sg));
      s += e * mix(u.colA.rgb, vec3(1.0), sat(e * 0.12));
    }
    c += min(s * 0.3, vec3(40.0)) * fr;
  }
  // the spots
  vec4 sp = spot(p, -1.0), sq = spot(p, 1.0);
  if (sq.w > sp.w) sp = sq;
  if (sp.w * u.lens.w > 0.001) {
    float nl = max(dot(n, sp.xyz), 0.0);
    vec3 h = normalize(sp.xyz + v);
    vec3 e = alb / PI + (f0 + (1.0 - f0) * p5(1.0 - max(dot(h, v), 0.0))) * ggx(max(dot(n, h), 0.0), nl, nv, max(a, 0.03));
    c += e * nl * sp.w * occ.a * mix(u.colB.rgb, vec3(1.0), 0.55) * u.lens.w;
  }
  // the lamps
  if (p.z < -3.5) {
    vec4 f = footlight(p);
    f.w *= smoothstep(-3.5, -6.0, p.z);
    float nl = max(dot(n, f.xyz), 0.0), b = pipeBar(p.x);
    vec3 h = normalize(f.xyz + v);
    vec3 e = alb / PI + f0 * ggx(max(dot(n, h), 0.0), nl, nv, max(a, 0.12)) + f0 * 0.16;
    c += e * nl * f.w * (0.16 + 3.4 * b * b) * u.colB.rgb * u.mood.z;
  }
  c += (alb / PI + f0 * 0.1) * extra * float(12) * 0.75 * u.colB.rgb * u.mood.z;
  // what the hall sends back
  float open = mix(ao, 1.0, 0.5 * ao);
  if (mat < float(${f.floor}) - 0.5 || mat > float(${f.floor}) + 0.5) c += envTerm(f0, rough, nv) * (hallLight(p, r, mat == float(${f.winding}) ? 0.8 : rough) + (rough < 0.3 && mat < 5.5 ? studio(r, rough) : vec3(0.0))) * open;
  if (!met) c += col * hallLight(p, n, 1.0) * (ao + (cloth ? 6.0 * pow(1.0 - nv, 3.0) : 0.0));
  return c * (0.35 + 0.65 * ao);
}

void main() {
  vec2 q = plane(vUv) - u.jit.xy * vec2(u.res.z, 1.0);
  vec3 ray = viewRay(q), ro = u.cam.xyz;
  if (uMirror > 0.5) { ray.y = -ray.y; ro.y = -ro.y; }
  float d = textureLod(depthT, vUv, 0.0).r;
  vec3 c = vec3(0.0);
  float z = linearZ(d);
  if (d < 1.0) {
    vec4 g0 = textureLod(g0T, vUv, 0.0), g1 = textureLod(g1T, vUv, 0.0);
    float mat = floor(g0.a * 255.0 + 0.5);
    vec3 p = ro + ray * z, v = -normalize(ray), n = normalize(g1.xyz);
    float extra = 0.0, rough = g1.w;
    if (baked(mat, p.z)) { extra = g1.w; rough = mat < 8.5 ? 0.32 : mat < 9.5 ? 0.95 : 0.7; }
    vec4 occ = uMirror > 0.5 ? vec4(1.0) : textureLod(occT, vUv, 0.0);
    bool lamp = mat > float(${f.lamp}) - 0.5 && mat < float(${f.lamp}) + 0.5;
    c = shade(p, v, n, lamp ? g0.rgb : g0.rgb * g0.rgb, rough, mat, extra, occ);
    if (mat > float(${f.floor}) - 0.5 && mat < float(${f.floor}) + 0.5) {
      // the reflection was drawn for a flat floor; its ripples shift and blur it
      float nv = max(dot(n, v), 1e-3);
      vec2 o = vec2(dot(n, u.camR.xyz), -dot(n, u.camU.xyz) + dot(vec3(0.0, 1.0, 0.0), u.camU.xyz)) * vec2(0.5 / u.res.z, 0.8) * u.cam.w;
      float lod = rough * 9.0;
      vec3 m = textureLod(reflT, vUv + o, lod).rgb;
      c += m * envTerm(vec3(0.04), rough, nv) * 1.15 * occ.r;
    }
  }
  if (uMirror < 0.5) {
    // (its noise is another one next frame: the antialiasing averages it)
    vec2 o = vec2(ign(gl_FragCoord.xy + 17.0), ign(gl_FragCoord.yx + 43.0)) - 0.5;
    c += textureLod(hazeT, vUv + o * 2.0 / vec2(textureSize(hazeT, 0)), 0.0).rgb;
    if (u.prop.z > 0.5) {
      // the glass of the plasma globe
      vec3 o = ro - vec3(0.0, 1.75, 0.0), rd = normalize(ray);
      float b = dot(o, rd), h = b * b - dot(o, o) + 1.0;
      if (h > 0.0) {
        vec3 n = o + rd * (-b - sqrt(h)), back = -(o + rd * (-b + sqrt(h)));
        float f = 0.04 + 0.96 * p5(1.0 - abs(dot(n, rd)));
        vec3 p = n + vec3(0.0, 1.75, 0.0);
        c = c * (1.0 - f) + hallLight(p, reflect(rd, n), 0.03) * f * 1.6 + hallLight(p, reflect(rd, back), 0.05) * f * 0.35;
        c += u.colA.rgb * pow(1.0 - abs(dot(n, rd)), 3.0) * (0.04 + 0.3 * u.mood.y + 0.2 * u.mood.x);
      }
    }
  }
  fragColor = vec4(min(c, vec3(120.0)), z);
}
`,an=u+M+`
uniform sampler2D litT; // light, depth
uniform sampler2D histT;
vec3 pack(vec3 c) { return c / (1.0 + max(c.r, max(c.g, c.b))); }
vec3 unpack(vec3 c) { return c / max(1.0 - max(c.r, max(c.g, c.b)), 0.004); }
vec3 ycc(vec3 c) { return vec3(dot(c, vec3(0.25, 0.5, 0.25)), 0.5 * (c.r - c.b), dot(c, vec3(-0.25, 0.5, -0.25))); }
vec3 rgb(vec3 c) { float t = c.x - c.z; return vec3(t + c.y, c.x + c.z, t - c.y); }
void main() {
  vec2 at = (vUv + u.jit.xy * vec2(0.5, -0.5)) * u.rres.xy; // where this point was drawn
  ivec2 c0 = ivec2(floor(at)), hi = ivec2(u.rres.xy) - 1;
  vec3 sum = vec3(0.0), m1 = vec3(0.0), m2 = vec3(0.0);
  float ws = 0.0, best = 0.0, zn = FAR;
  const ivec2 O[5] = ivec2[5](ivec2(0), ivec2(1, 0), ivec2(-1, 0), ivec2(0, 1), ivec2(0, -1));
  for (int k = 0; k < 5; k++) {
    ivec2 i = clamp(c0 + O[k], ivec2(0), hi);
    vec2 d = vec2(c0 + O[k]) + 0.5 - at;
    vec4 t = texelFetch(litT, i, 0);
    zn = min(zn, t.a);
    vec3 c = ycc(pack(t.rgb));
    float w = exp(-2.4 * dot(d, d));
    sum += c * w; ws += w; best = max(best, w);
    m1 += c; m2 += c * c;
  }

  vec3 cur = sum / ws;
  m1 /= 5.0;
  vec3 sd = sqrt(max(m2 / 5.0 - m1 * m1, 0.0)) * 1.25 + 0.0015;
  float coc = min(u.lens.y * abs(1.0 - u.lens.x / zn), 0.045);
  vec3 p = u.cam.xyz + viewRay(plane(vUv)) * zn - u.old.xyz;
  float z = dot(p, u.oldF.xyz);
  vec2 q = vec2(dot(p, u.oldR.xyz) / u.res.z, -dot(p, u.oldU.xyz)) * u.old.w / z;
  vec2 uv = q * 0.5 + 0.5;
  if (u.jit.z < 0.5 || z < NEAR || any(greaterThan(abs(q), vec2(1.0)))) { fragColor = vec4(unpack(rgb(cur)), coc); return; }
  // Catmull-Rom in five reads: a moving picture stays sharp
  vec2 size = vec2(textureSize(histT, 0)), s = uv * size, tc = floor(s - 0.5) + 0.5, f = s - tc;
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f)), w1 = 1.0 + f * f * (-2.5 + 1.5 * f), w2 = f * (0.5 + f * (2.0 - 1.5 * f)), w3 = f * f * (-0.5 + 0.5 * f);
  vec2 w12 = w1 + w2, a0 = (tc - 1.0) / size, a3 = (tc + 2.0) / size, a12 = (tc + w2 / w12) / size;
  vec4 h = vec4(textureLod(histT, vec2(a12.x, a0.y), 0.0).rgb, 1.0) * (w12.x * w0.y)
         + vec4(textureLod(histT, vec2(a0.x, a12.y), 0.0).rgb, 1.0) * (w0.x * w12.y)
         + vec4(textureLod(histT, a12, 0.0).rgb, 1.0) * (w12.x * w12.y)
         + vec4(textureLod(histT, vec2(a3.x, a12.y), 0.0).rgb, 1.0) * (w3.x * w12.y)
         + vec4(textureLod(histT, vec2(a12.x, a3.y), 0.0).rgb, 1.0) * (w12.x * w3.y);
  vec3 old = ycc(pack(max(h.rgb / h.a, 0.0)));
  vec3 dv = old - m1, k = abs(dv) / sd;
  float far = max(k.x, max(k.y, k.z));
  if (far > 1.0) old = m1 + dv / far;
  float blend = mix(0.03, 0.11, best);
  fragColor = vec4(unpack(rgb(mix(old, cur, blend))), coc);
}
`,on=u+`
uniform sampler2D srcT;
void main() { fragColor = textureLod(srcT, vUv, 0.0); }
`,sn=u+M+`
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
  fragColor = vec4(c / w, smoothstep(0.0025, 0.007, own));
}
`,cn=M+`
layout(location = 0) in vec4 s0;
layout(location = 1) in vec4 s1;
layout(location = 2) in vec4 s2;
layout(location = 3) in vec4 s3;
uniform float uMirror;
out vec2 lc;
out vec2 k;
out vec2 e;
out vec2 hd; // heat, depth

const vec2 CS[6] = vec2[6](vec2(0.0, -1.0), vec2(1.0, -1.0), vec2(1.0, 1.0), vec2(0.0, -1.0), vec2(1.0, 1.0), vec2(0.0, 1.0));

vec3 turb(vec3 p, float a) {
  float t = u.aux.y;
  return p + a * vec3(sin(p.y * 5.1 + t * 7.0) + 0.6 * sin(p.x * 11.0 - t * 11.0 + p.z * 3.0),
                      sin(p.x * 4.3 - t * 6.0) + 0.6 * sin(p.z * 9.0 + t * 9.0 + p.y * 4.0),
                      sin(p.x * 6.2 + t * 8.0 + p.y * 5.0));
}

void main() {
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  lc = vec2(0.0); k = vec2(1.0); e = vec2(0.0); hd = vec2(0.0);
  vec2 a, b;
  float sa = s0.w, sb = s1.w, za = 0.0, zb = 0.0, foc = u.cam.w;
  if (s2.z > 0.5) {
    if (uMirror > 0.5) return;
    a = s0.xy; b = s1.xy;
  } else {
    vec3 pa = turb(s0.xyz, s3.x), pb = turb(s1.xyz, s3.x);
    if (uMirror > 0.5) { pa.y = -pa.y; pb.y = -pb.y; }
    pa -= u.cam.xyz; pb -= u.cam.xyz;
    za = dot(pa, u.camF.xyz); zb = dot(pb, u.camF.xyz);
    if (za < NEAR && zb < NEAR) return;
    if (za < NEAR) { pa = mix(pa, pb, (NEAR - za) / (zb - za)); za = NEAR; }
    if (zb < NEAR) { pb = mix(pb, pa, (NEAR - zb) / (za - zb)); zb = NEAR; }
    a = vec2(dot(pa, u.camR.xyz), dot(pa, u.camU.xyz)) * foc / za;
    b = vec2(dot(pb, u.camR.xyz), dot(pb, u.camU.xyz)) * foc / zb;
    sa *= foc / za; sb *= foc / zb;
  }
  float sig = 0.5 * (sa + sb);
  float px = (uMirror > 0.5 ? 2.4 : 1.05) / u.res.y;
  float thin = min(1.0, sig / px);   // below a pixel: keep the width, lose the light
  sig = clamp(sig, px, s2.z > 0.5 ? 0.02 : 0.0085);
  // out of focus: the same light over a wider line
  float coc = s2.z > 0.5 || uMirror > 0.5 ? 0.0 : min(u.lens.y * abs(1.0 - u.lens.x / mix(za, zb, 0.5)), 0.03) * 0.45;
  float wide = sqrt(sig * sig + coc * coc);
  thin *= sig / wide;
  sig = wide;
  vec2 d = b - a;
  float L = length(d);
  vec2 dir = L > 1e-6 ? d / L : vec2(1.0, 0.0);
  vec2 nrm = vec2(-dir.y, dir.x);
  float r = sig * 3.2;
  vec2 c = CS[gl_VertexID];
  float along = mix(-r, L + r, c.x);
  float across = c.y * r;
  vec2 p = a + dir * along + nrm * across;
  gl_Position = vec4(p.x / u.res.z, p.y * FLIP_Y, 0.0, 1.0);
  lc = vec2(along, across) / sig;
  k = vec2(L / sig, 0.0);
  e = s2.xy * mix(0.3, 1.0, thin) * (thin < 1.0 ? sqrt(thin) : 1.0);
  hd = vec2(s2.w, mix(za, zb, c.x));
}
`,ln=`
#define NEAR ${A}
#define FAR ${48 .toFixed(1)}
in vec2 lc;
in vec2 k;
in vec2 e;
in vec2 hd;
out vec4 fragColor;
uniform sampler2D depthT;
uniform vec3 uDepth; // 1 / target size, 1 with a depth test

float erf(float x) { // Abramowitz-Stegun 7.1.26
  float t = 1.0 / (1.0 + 0.3275911 * abs(x));
  float y = 1.0 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * exp(-x * x);
  return sign(x) * y;
}
// The Gaussian spot integrated along the segment, so joints neither gap nor glow.
float line(vec2 p, float L) { return exp(-0.5 * p.y * p.y) * 0.5 * (erf(p.x * 0.70711) - erf((p.x - L) * 0.70711)); }

void main() {
  float I = line(lc, k.x);
  I *= mix(e.x, e.y, clamp(lc.x / max(k.x, 1e-3), 0.0, 1.0));
  if (uDepth.z > 0.5 && hd.y > 0.0) {
    float d = textureLod(depthT, gl_FragCoord.xy * uDepth.xy, 0.0).r;
    float z = 2.0 * NEAR * FAR / (FAR + NEAR - (d * 2.0 - 1.0) * (FAR - NEAR));
    I *= smoothstep(-0.3, -0.1, z - hd.y);
  }
  fragColor = vec4(I, I * hd.x, 0.0, 1.0);
}
`,un=`
// The colour of an arc: the gas at the edges, white where it is hot; cooling metal when heat > 0.
vec3 arcColour(vec2 a) {
  float h = clamp(a.y / max(a.x, 1e-4), 0.0, 1.0), x = a.x;
  vec3 gas = u.colA.rgb * x * 1.25 + mix(u.colA.rgb, vec3(1.0), 0.85) * x * x * smoothstep(0.2, 1.6, x) * 1.5;
  vec3 ember = vec3(1.0, 0.3, 0.06) * x + vec3(1.0, 0.75, 0.4) * x * x * 0.6;
  return mix(gas, ember, h);
}
`,dn=u+M+un+`
uniform sampler2D litT;
uniform sampler2D arcT;
void main() {
  fragColor = vec4(textureLod(litT, vUv, 0.0).rgb + arcColour(min(textureLod(arcT, vUv, 0.0).rg, vec2(9.0))), 1.0);
}
`,er=u+M+`
uniform sampler2D arcT;
uniform sampler2D prevT;
uniform sampler2D noiseT;
void main() {
  vec2 px = 0.5 / vec2(textureSize(arcT, 0));
  vec2 a = 0.25 * (textureLod(arcT, vUv + px * vec2(-1.0, -1.0), 0.0).rg + textureLod(arcT, vUv + px * vec2(1.0, -1.0), 0.0).rg
                 + textureLod(arcT, vUv + px * vec2(-1.0, 1.0), 0.0).rg + textureLod(arcT, vUv + px, 0.0).rg);
  vec2 n = texture(noiseT, vUv * vec2(0.9 * u.res.z, 0.9) + vec2(0.0, u.jit.w * 0.05)).rg - 0.5;
  vec2 o = vUv + (vec2(0.0, 1.0) + n * vec2(2.6, 1.4)) * u.aux.w;
  vec2 p = (textureLod(prevT, o + px * vec2(-2.4, -2.6), 0.0).rg + textureLod(prevT, o + px * vec2(1.8, -3.2), 0.0).rg
          + textureLod(prevT, o + px * vec2(-1.8, 3.2), 0.0).rg + textureLod(prevT, o + px * vec2(2.4, 2.6), 0.0).rg) * 0.25 * u.aux.x;
  fragColor = vec4(max(min(a, vec2(8.0)), p - 0.0005), 0.0, 1.0);
}
`,tr=u+M+un+`
uniform sampler2D hallT;
uniform sampler2D arcT;
void main() {
  vec2 px = 1.0 / vec2(textureSize(arcT, 0));
  vec2 a = 0.25 * (textureLod(arcT, vUv + px * vec2(-1.0, -1.0), 0.0).rg + textureLod(arcT, vUv + px * vec2(1.0, -1.0), 0.0).rg
                 + textureLod(arcT, vUv + px * vec2(-1.0, 1.0), 0.0).rg + textureLod(arcT, vUv + px, 0.0).rg);
  vec3 s = textureLod(hallT, vUv, 0.0).rgb;
  fragColor = vec4(arcColour(min(a, vec2(6.0))) + min(max(s - 0.4, 0.0) * 0.8, vec3(30.0)), 1.0);
}
`,nr=u+`
uniform sampler2D src;
void main() {
  vec2 px = 1.0 / vec2(textureSize(src, 0));
  vec3 c = textureLod(src, vUv, 0.0).rgb * 4.0;
  c += textureLod(src, vUv + px * vec2(-1.0, -1.0), 0.0).rgb + textureLod(src, vUv + px * vec2(1.0, -1.0), 0.0).rgb;
  c += textureLod(src, vUv + px * vec2(-1.0, 1.0), 0.0).rgb + textureLod(src, vUv + px, 0.0).rgb;
  fragColor = vec4(c / 8.0, 1.0);
}
`,rr=u+`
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
`,ir=u+`
uniform sampler2D src;
uniform float uStep;
void main() {
  float px = uStep / float(textureSize(src, 0).x);
  vec3 c = vec3(0.0);
  float ws = 0.0;
  for (int i = -7; i <= 7; i++) {
    float w = exp(-0.11 * float(i * i));
    vec3 s = textureLod(src, vUv + vec2(float(i) * px, 0.0), 0.0).rgb;
    c += (uStep < 2.0 ? max(s - 1.2, 0.0) : s) * w;
    ws += w;
  }
  fragColor = vec4(c / ws, 1.0);
}
`,ar=u+M+`
uniform sampler2D glowT;
uniform sampler2D bloomT;
uniform sampler2D flareT;
void main() {
  vec2 g = min(textureLod(glowT, vUv, 0.0).rg, vec2(0.9));
  vec3 c = mix(u.colA.rgb * (0.5 + g.x), vec3(1.0, 0.35, 0.1), g.y / max(g.x, 1e-3)) * g.x * u.fx.z;
  c += textureLod(bloomT, vUv, 0.0).rgb * u.colB.w;
  c += textureLod(flareT, vUv, 0.0).rgb * mix(u.colA.rgb, vec3(0.6), 0.2) * u.lens.z;
  fragColor = vec4(c, 1.0);
}
`,or=u+M+un+`
uniform sampler2D hallT;
uniform sampler2D softT;
uniform sampler2D arcT;
uniform sampler2D veilT;

/** The film: Hejl and Burgess-Dawson's curve, display gamma included. */
vec3 film(vec3 x) { x = max(x - 0.002, 0.0); return (x * (6.2 * x + 0.5)) / (x * (6.2 * x + 1.7) + 0.06); }
void main() {
  vec2 q = vUv - 0.5;
  float r2 = dot(q * vec2(min(u.res.z, 1.8), 1.0), q * vec2(min(u.res.z, 1.8), 1.0));
  // a little lateral colour at the edges of the lens
  vec2 ca = q * r2 * 0.002;
  vec3 c = textureLod(hallT, vUv, 0.0).rgb;
  if (r2 > 0.09) { c.r = textureLod(hallT, vUv + ca, 0.0).r; c.b = textureLod(hallT, vUv - ca, 0.0).b; }
  if (u.lens.y > 0.0) { vec4 s = textureLod(softT, vUv, 0.0); c = mix(c, s.rgb, s.a); }
  c += arcColour(textureLod(arcT, vUv, 0.0).rg) * 1.5;
  c += textureLod(veilT, vUv, 0.0).rgb;
  c *= u.colA.w * (1.0 - 0.55 * smoothstep(0.12, 1.0, r2));
  c += mix(u.colA.rgb, vec3(1.0), 0.5) * u.fx.x;
  c = film(c);
  vec2 g = vUv * u.res.xy + fract(u.jit.w * vec2(7.13, 11.7)) * 613.0;
  float n = fract(fract(dot(g, vec2(0.7548777, 0.5698403))) * fract(dot(g, vec2(0.3819660, 0.2360680))) * 913.7) - 0.5;
  float y = dot(c, vec3(0.3, 0.6, 0.1));
  c += n * u.fx.y * (0.4 + 1.6 * y * (1.0 - y));
  fragColor = vec4(c * u.fx.w, 1.0);
}
`,sr=Math.PI*2,N=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),P=(e,t,n)=>e+(t-e)*n,F=(e=0,t=1)=>e+Math.random()*(t-e),I=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],L=(e,t,n)=>[e[0]+t[0]*n,e[1]+t[1]*n,e[2]+t[2]*n],R=(e,t,n)=>[P(e[0],t[0],n),P(e[1],t[1],n),P(e[2],t[2],n)],cr=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],lr=e=>Math.hypot(e[0],e[1],e[2]),z=e=>{let t=lr(e)||1;return[e[0]/t,e[1]/t,e[2]/t]},ur=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],dr=()=>z([F(-1,1),F(-1,1),F(-1,1)]);function B(e,t){let n=e=>{let n=Math.sin((e+t*57.3)*127.1)*43758.5453;return(n-Math.floor(n))*2-1},r=Math.floor(e),i=e-r,a=i*i*(3-2*i);return n(r)+(n(r+1)-n(r))*a}function ei(e,t){let n=1,r=0;for(;e>0;e=Math.floor(e/t))n/=t,r+=e%t*n;return r}function ti(e){let t=new Uint8Array(e*e*4),n=new Float32Array(e*e);for(let r=0;r<4;r++){n.fill(0);for(let t=8,r=1;t<=64;t*=2,r*=.55){let i=Float32Array.from({length:t*t},()=>Math.random()),a=t/e;for(let o=0;o<e;o++){let s=o*a,c=Math.floor(s),l=s-c,u=l*l*(3-2*l),d=c*t,f=(c+1)%t*t;for(let s=0;s<e;s++){let c=s*a,l=Math.floor(c),p=c-l,m=p*p*(3-2*p),h=(l+1)%t;n[o*e+s]+=r*P(P(i[d+l],i[d+h],m),P(i[f+l],i[f+h],m),u)}}}let i=n.slice().sort(),a=i[Math.floor(i.length*.01)],o=i[Math.floor(i.length*.99)];for(let e=0;e<n.length;e++)t[e*4+r]=255*N((n[e]-a)/(o-a))}return t}function ni(e,t){if(!t)return e;let n=t*Math.PI/180,r=Math.cos(n),i=(1-r)/3,a=Math.sqrt(1/3)*Math.sin(n);return[N(e[0]*(r+i)+e[1]*(i-a)+e[2]*(i+a)),N(e[0]*(i+a)+e[1]*(r+i)+e[2]*(i-a)),N(e[0]*(i-a)+e[1]*(i+a)+e[2]*(r+i))]}var ri=[{name:`nitrogen`,arc:[.22,.24,1],lamp:[1,.46,.13]},{name:`argon`,arc:[.6,.16,1],lamp:[1,.5,.18]},{name:`xenon`,arc:[.1,.5,1],lamp:[1,.36,.12]},{name:`neon`,arc:[1,.2,.06],lamp:[.95,.62,.34]},{name:`mercury`,arc:[.08,.9,.62],lamp:[1,.44,.18]}];function ii(e,t,n,r){let i=[e,t],a=lr(I(t,e))*n;for(let e=0;e<r;e++){let e=[i[0]];for(let t=1;t<i.length;t++){let n=z(ur(z(I(i[t],i[t-1])),dr()));e.push(L(R(i[t-1],i[t],F(.38,.62)),n,a*F(.2,1)),i[t])}i=e,a*=.55}return i}function ai(e,t,n,r,i,a,o,s,c){let l=t.length-1,u=e=>c?1-.85*e:1;for(let o=0;o<l;o++){let s=o/l,d=(o+1)/l;e.push({a:t[o],b:t[o+1],wa:n*u(s),wb:n*u(d),ea:r*u(s),eb:r*(d===1&&c?0:u(d)),ta:P(i,a,s),tb:P(i,a,d)})}if(s<=0)return;let d=lr(I(t[l],t[0]));for(let c=0;c<o;c++){let c=1+Math.floor(F(.08,.85)*(l-1)),f=c/l,p=z(L(z(I(t[Math.min(l,c+3)],t[Math.max(0,c-3)])),dr(),F(.6,1.1))),m=d*(1-f*.6)*F(.16,.42);ai(e,ii(t[c],L(t[c],p,m),.16,s>1?4:3),n*.5,r*u(f)*F(.3,.55),P(i,a,f),P(i,a,f)+(a-i)*.5,Math.ceil(o*.4),s-1,!0)}}var oi=(e,t)=>e.filter((n,r)=>r%t===0||r===e.length-1),si=3.3,ci=-1.4,li=m.y,ui=m.R+m.r,V=[`floor`,`organ`,`sides`],di=[{name:`stage`,calm:!0,weight:3,coils:2,sphere:!0,exposure:1,focus:[0,2,0],aperture:0,spots:1,parts:V,width:4.6,view:(e,t)=>({pos:[t*(1.5-e),1.55+.3*e,10-2*e],look:[0,2.5,-1],foc:2.75})},{name:`low`,calm:!0,weight:2,coils:2,sphere:!0,exposure:1,focus:[0,1.6,0],aperture:0,spots:1,parts:V,width:5,view:(e,t)=>({pos:[t*(2.7-.9*e),.34+.12*e,5.4-.6*e],look:[-t*.15,2,-1],foc:1.75})},{name:`front`,calm:!0,weight:2,coils:2,sphere:!0,exposure:1.1,focus:[0,2.6,-1.4],aperture:.017,spots:0,parts:[`floor`,`auditorium`],width:5.5,view:(e,t)=>({pos:[t*(1.3-.9*e),1.5+.2*e,-6.9+.5*e],look:[0,2.85,0],foc:1.75})},{name:`solo`,calm:!1,weight:2,coils:1,sphere:!1,exposure:1,focus:[0,2.7,.5],aperture:0,spots:1,parts:[...V,`rods`],width:2.9,view:(e,t)=>{let n=t*(.5-.6*e);return{pos:[Math.sin(n)*6.3,.75+.5*e,Math.cos(n)*6.3],look:[0,2.45,0],foc:1.95}}},{name:`crown`,calm:!1,weight:1.6,coils:1,sphere:!1,exposure:1.05,focus:[0,3.1,0],aperture:0,spots:.7,parts:[`floor`,`rods`],width:3.4,view:(e,t)=>{let n=t*(.4+.8*e);return{pos:[Math.sin(n)*2.2,9.4-.8*e,Math.cos(n)*2.2],look:[0,2.2,0],foc:1.95}}},{name:`ladder`,calm:!1,weight:1.8,coils:2,sphere:!1,exposure:1,focus:[0,2.3,0],aperture:.014,spots:.8,parts:[...V,`ladder`],width:1.7,view:(e,t)=>({pos:[t*(1.9-.9*e),1.1+.25*e,5.6-.6*e],look:[0,2.25,0],foc:2.05})},{name:`rim`,calm:!0,weight:1.6,coils:1,sphere:!1,exposure:1,focus:[.35,3.1,.75],aperture:.03,spots:.8,parts:[...V,`rods`],width:.9,view:(e,t)=>{let n=.5+t*(.35-.5*e);return{pos:[Math.sin(n)*2.35,3.42+.12*e,Math.cos(n)*2.35],look:[.1,3.12,0],foc:1.95}}},{name:`impact`,calm:!1,weight:1.6,coils:2,sphere:!0,exposure:.95,focus:[0,1.65,.75],aperture:.026,spots:.8,parts:V,width:.95,view:(e,t)=>({pos:[t*(1.15-.5*e),1.32+.12*e,2.75-.25*e],look:[0,1.78,.4],foc:1.9})},{name:`globe`,calm:!0,onlyCalm:!0,weight:2,coils:0,sphere:!1,exposure:1.1,focus:[0,1.75,.6],aperture:.022,spots:.5,parts:[...V,`globe`],width:1.25,view:(e,t)=>{let n=t*(.3-.5*e);return{pos:[Math.sin(n)*4.4,1.5+.1*e,Math.cos(n)*4.4],look:[0,1.62,0],foc:2.6}}}],ea=async({container:i})=>{let a=await o(i,`teslacoil`,{geom:{vs:at,fs:ct},env:{vs:ut,fs:dt},occ:{fs:tn,textures:[`depthT`,`g1T`]},haze:{fs:nn,textures:[`depthT`,`noiseT`]},light:{fs:rn,textures:[`g0T`,`g1T`,`depthT`,`occT`,`hazeT`,`reflT`]},refl:{fs:dn,textures:[`litT`,`arcT`]},taa:{fs:an,textures:[`litT`,`histT`]},half:{fs:on,textures:[`srcT`]},dof:{fs:sn,textures:[`srcT`]},arc:{vs:cn,fs:ln},glow:{fs:er,textures:[`arcT`,`prevT`,`noiseT`]},first:{fs:tr,textures:[`hallT`,`arcT`]},down:{fs:nr,textures:[`src`]},up:{fs:rr,textures:[`lower`,`same`]},flare:{fs:ir,textures:[`src`]},veil:{fs:ar,textures:[`glowT`,`bloomT`,`flareT`]},final:{fs:or,screen:!0,textures:[`hallT`,`softT`,`arcT`,`veilT`]}},it);if(!a.ok)return a.notice;let{gl:u,canvas:d,prog:f,ubo:p,passes:x}=a,S=p.data,C=(e,t,n)=>{x.use(e),u.uniform1i(e.loc(t),n)};C(f.arc,`depthT`,8),C(f.light,`envT`,9),C(f.geom,`noiseT`,10),C(f.env,`noiseT`,10);let w=u.createTexture();u.bindTexture(u.TEXTURE_2D,w),u.texImage2D(u.TEXTURE_2D,0,u.RGBA8,256,256,0,u.RGBA,u.UNSIGNED_BYTE,ti(256)),u.generateMipmap(u.TEXTURE_2D),s(u,`trilinear`),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_WRAP_S,u.REPEAT),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_WRAP_T,u.REPEAT),u.activeTexture(u.TEXTURE0+10),u.bindTexture(u.TEXTURE_2D,w),u.activeTexture(u.TEXTURE0);let{mesh:T,ranges:ee}=oe(),te=[u.createBuffer(),u.createBuffer(),u.createBuffer()],ne=x.vertexArray(()=>{u.bindBuffer(u.ARRAY_BUFFER,te[0]),u.bufferData(u.ARRAY_BUFFER,new Float32Array(T.pos),u.STATIC_DRAW),u.enableVertexAttribArray(0),u.vertexAttribPointer(0,4,u.FLOAT,!1,0,0),u.bindBuffer(u.ARRAY_BUFFER,te[1]),u.bufferData(u.ARRAY_BUFFER,Int16Array.from(T.nrm,e=>Math.round(N(e,-1,1)*32767)),u.STATIC_DRAW),u.enableVertexAttribArray(1),u.vertexAttribPointer(1,4,u.SHORT,!0,0,0),u.bindBuffer(u.ELEMENT_ARRAY_BUFFER,te[2]),u.bufferData(u.ELEMENT_ARRAY_BUFFER,new Uint32Array(T.idx),u.STATIC_DRAW)});function re(e,t){x.use(e),u.enable(u.DEPTH_TEST),u.clear(u.COLOR_BUFFER_BIT|u.DEPTH_BUFFER_BIT),u.bindVertexArray(ne);for(let[n,r,i]of t)u.uniform3f(e.loc(`uOffset`),r,0,i),u.drawElements(u.TRIANGLES,ee[n][1],u.UNSIGNED_INT,ee[n][0]*4);u.disable(u.DEPTH_TEST)}let E=u.createTexture();{u.activeTexture(u.TEXTURE0+9),u.bindTexture(u.TEXTURE_CUBE_MAP,E),u.texStorage2D(u.TEXTURE_CUBE_MAP,Math.log2(tt)+1,u.RGBA16F,tt,tt),u.texParameteri(u.TEXTURE_CUBE_MAP,u.TEXTURE_MIN_FILTER,u.LINEAR_MIPMAP_LINEAR),u.texParameteri(u.TEXTURE_CUBE_MAP,u.TEXTURE_MAG_FILTER,u.LINEAR),u.activeTexture(u.TEXTURE0);let e=u.createFramebuffer(),t=u.createRenderbuffer();u.bindRenderbuffer(u.RENDERBUFFER,t),u.renderbufferStorage(u.RENDERBUFFER,u.DEPTH_COMPONENT24,tt,tt),u.bindFramebuffer(u.FRAMEBUFFER,e),u.framebufferRenderbuffer(u.FRAMEBUFFER,u.DEPTH_ATTACHMENT,u.RENDERBUFFER,t),u.viewport(0,0,tt,tt),u.clearColor(0,0,0,0),[[[0,0,-1],[0,-1,0],[1,0,0]],[[0,0,1],[0,-1,0],[-1,0,0]],[[1,0,0],[0,0,1],[0,1,0]],[[1,0,0],[0,0,-1],[0,-1,0]],[[1,0,0],[0,-1,0],[0,0,1]],[[-1,0,0],[0,-1,0],[0,0,-1]]].forEach(([e,t,n],r)=>{u.framebufferTexture2D(u.FRAMEBUFFER,u.COLOR_ATTACHMENT0,u.TEXTURE_CUBE_MAP_POSITIVE_X+r,E,0),x.use(f.env),u.uniform3f(f.env.loc(`uS`),...e),u.uniform3f(f.env.loc(`uT`),...t),u.uniform3f(f.env.loc(`uF`),...n),re(f.env,[[`floor`,0,0],[`organ`,0,0],[`sides`,0,0],[`auditorium`,0,0]])}),u.deleteFramebuffer(e),u.deleteRenderbuffer(t),u.activeTexture(u.TEXTURE0+9),u.generateMipmap(u.TEXTURE_CUBE_MAP),u.activeTexture(u.TEXTURE0)}let D=new Float32Array(le*ue),ie=u.createBuffer(),ae=x.vertexArray(()=>{u.bindBuffer(u.ARRAY_BUFFER,ie),u.bufferData(u.ARRAY_BUFFER,D.byteLength,u.DYNAMIC_DRAW);for(let e=0;e<4;e++)u.enableVertexAttribArray(e),u.vertexAttribPointer(e,4,u.FLOAT,!1,64,e*16),u.vertexAttribDivisor(e,1)}),O=2,k=2,A=1,j=1,M=1,ot=1,st=1,lt=[],en=[],un=[],V,ea,H,ta,na,ra,ia,aa,oa,sa,ca,la,ua,da,eo,to,U,no=0,ro=0,io=!1,ao=0,oo=0,so=0,co=0,lo=0,uo=!1;function es(e,t){let n=u.createFramebuffer(),r=(r,i)=>{let a=u.createTexture();return u.bindTexture(u.TEXTURE_2D,a),u.texStorage2D(u.TEXTURE_2D,1,r,e,t),s(u,`nearest`),u.bindFramebuffer(u.FRAMEBUFFER,n),u.framebufferTexture2D(u.FRAMEBUFFER,i,u.TEXTURE_2D,a,0),a},i={fbo:n,g0:r(u.RGBA8,u.COLOR_ATTACHMENT0),g1:r(u.RGBA16F,u.COLOR_ATTACHMENT1),depth:r(u.DEPTH_COMPONENT24,u.DEPTH_ATTACHMENT),w:e,h:t};return u.drawBuffers([u.COLOR_ATTACHMENT0,u.COLOR_ATTACHMENT1]),un.push(i),i}function ts(){for(let e of en)l(u,e);for(let e of un)u.deleteFramebuffer(e.fbo),u.deleteTexture(e.g0),u.deleteTexture(e.g1),u.deleteTexture(e.depth);en=[],un=[]}function ns(){ts();let[,e,t]=ce[ao];j=Math.max(2,Math.ceil(O*e)),M=Math.max(2,Math.ceil(k*e));let n=(e,t,n=`linear`)=>{let r=c(u,Math.ceil(j*e),Math.ceil(M*e),t,n);return en.push(r),r};ot=Math.ceil(O*t),st=Math.ceil(k*t),na=[0,1].map(()=>{let e=c(u,ot,st,`rgba16f`);return en.push(e),e}),sa=es(j,M),ca=es(Math.ceil(j/2),Math.ceil(M/2)),la=n(.5,`rgba8`),ua=n(.27,`rgba16f`),da=n(1,`rgba16f`,`nearest`),eo=n(.5,`rgba16f`),to=n(.5,`rg16f`),U=n(.5,`rgba16f`),u.deleteTexture(U.tex),U.tex=u.createTexture(),u.bindTexture(u.TEXTURE_2D,U.tex),u.texStorage2D(u.TEXTURE_2D,1+Math.floor(Math.log2(Math.max(U.w,U.h))),u.RGBA16F,U.w,U.h),s(u,`trilinear`),u.bindFramebuffer(u.FRAMEBUFFER,U.fbo),u.framebufferTexture2D(u.FRAMEBUFFER,u.COLOR_ATTACHMENT0,u.TEXTURE_2D,U.tex,0),io=!1}function rs(e){if(uo||(oo+=e,++so<(ao?90:40)))return;let t=oo/so*1e3;oo=so=0,t<20.5?co=0:co&&t>co*.95?(ao-=lo,uo=!0,as(...is)):ao===ce.length-1?uo=!0:(co=t,lo=Math.min(t>27?2:1,ce.length-1-ao),ao+=lo,as(...is))}let is=[1,1,1];function as(e,t,n){is=[e,t,n];let r=Math.max(1,e),i=Math.max(1,t),a=Math.min(n,Math.sqrt(se/(r*i)))*ce[ao][0];O=Math.max(2,Math.round(r*a)),k=Math.max(2,Math.round(i*a)),A=O/k,d.width=O,d.height=k;for(let e of lt)l(u,e);lt=[];let o=(e,t)=>{let n=c(u,Math.ceil(O*e),Math.ceil(k*e),t);return lt.push(n),n};V=o(1,`rg16f`),ra=o(.5,`rgba16f`),ia=o(.5,`rgba16f`),aa=o(.5,`rgba16f`),ea=[o(.5,`rg16f`),o(.5,`rg16f`)],H=[2,4,8,16,32,64].map(e=>o(1/e,`rgba16f`)),ta=[2,4,8,16,32].map(e=>o(1/e,`rgba16f`)),oa=[o(1/8,`rgba16f`),o(1/8,`rgba16f`)],ns()}let W=[],os=[],ss=0,cs=[],ls=(e,t)=>{t>.004&&cs.push({p:e,w:t})},G=[],us=(e,t,n,r)=>{n>.01&&G.push({a:e,b:t,e:n,w:r})};function ds(e,t,n,r,i,a,o=0,s=0,c=0){if(ss>=le||i<.004&&a<.004)return;let l=ss++*ue;D[l]=e[0],D[l+1]=e[1],D[l+2]=e[2],D[l+3]=n,D[l+4]=t[0],D[l+5]=t[1],D[l+6]=t[2],D[l+7]=r,D[l+8]=i,D[l+9]=a,D[l+10]=s,D[l+11]=c,D[l+12]=o}function ec(e,t){W.length>90&&W.splice(0,1),W.push({segs:e,age:0,grow:.03,life:.2,power:1,flicker:.5,seed:F(0,100),rise:0,turb:.012,light:[],glow:0,course:[],shine:0,heat:!1,screen:!1,...t})}function tc(e,t,n,r){for(let i=0;i<n&&os.length<420;i++){let n=z(L(t,dr(),F(.5,1.3))),i=F(1,4.6)*(.6+.5*r);os.push({p:[...e],v:[n[0]*i,n[1]*i+F(0,1.2),n[2]*i],age:0,life:F(.35,1.25),e:F(.7,2.2)})}}function K(e,t,n,r=.02,i=null){let a=[],o=ii(e,t,.13,6);ai(a,o,r,4.6,0,1,7,2,!1),ai(a,ii(e,t,.17,5),r*.4,1,0,1,2,1,!1),n>.8&&ai(a,ii(e,t,.22,5),r*.28,.7,0,1,1,1,!1),ec(a,{power:n,life:.15+.11*n,grow:.02,flicker:.75,rise:.2,light:[R(e,t,.25),R(e,t,.8)],glow:9*n,course:oi(o,8),shine:r*90*n}),tc(t,i?z(I(t,i)):[0,1,0],Math.round(26*n),n)}function nc(e,t,n,r,i=.011){let a=[],o=ii(e,L(e,t,n),.15,5);ai(a,o,i,1.5,0,1,4,n>.9?2:1,!0),ec(a,{power:r,life:F(.07,.16),rise:.4,grow:.05,light:[L(e,t,n*.35)],glow:+r*Math.min(1.5,n),course:oi(o.slice(0,21),10),shine:.5*r})}function rc(e){let t=[],n=Math.hypot(A,1),r=0,i=[F(-.35,.35)*A,F(-.3,.3),0],a=(e,i,o,s,c,l,u)=>{let d=[5,9,16,34][u],f=0;for(let p=0;p<d&&t.length<r;p++){f=f*.8+F(-.22,.22),i+=f*.5;let r=i+F(-.55,.55),m=o/d*F(.5,1.5),h=[e[0]+Math.cos(r)*m,e[1]+Math.sin(r)*m,0],g=p/d,_=l+m/n,v=s*(1-1.1/d),y=c*(1-.9/d);t.push({a:e,b:h,wa:s,wb:v,ea:c,eb:y,ta:l,tb:_}),u>0&&Math.random()<.42&&a(h,i+(Math.random()<.5?1:-1)*F(.4,.9),o*(1-g*.7)*F(.2,.5),v*.6,y*.62,_,u-1),e=h,l=_,s=v,c=y}},o=F(0,sr);for(let e=0;e<7;e++)r+=430,a(i,o+(e+F(-.3,.3))/7*sr,n*F(.6,1.05),.0034,2,0,3);ec(t,{power:e,life:.75,grow:.3,flicker:.12,heat:!0,screen:!0,turb:0})}let ic=new URLSearchParams(window.location.search),ac=e(di,ic.get(`shot`),()=>di[sc].name,e=>{lc=cc=0,tl=-1,el=0,e>=0&&e!==sc&&ad(e)}),oc=ri.find(e=>e.name===ic.get(`gas`))??ri[0],sc=Math.max(0,ac.index),cc=0,lc=0,uc=1,dc=0,el=0,tl=-1,nl=0,q=0,J=0,Y=0,rl=0,il=0,al=0,ol=1,sl=1,cl=0,ll=[0,0],ul=-1,dl=0,eu=0,tu=0,nu=!0,ru=99,iu=0,X=0,au=1,ou=0,su=1,cu=new Float32Array(32),lu=new Float32Array(32),uu=new Float32Array(32).fill(.3),du=[0,0],Z=[],ed=[0,1,2].map(()=>new Float32Array(112)),td=0,Q=()=>di[sc],nd=e=>Q().coils===2?e*si:0,rd=()=>Q().coils===2?ci:0,$=(e,t,n=0)=>{let r=m.R+Math.sqrt(Math.max(0,m.r**2-n*n));return[nd(e)+Math.cos(t)*r,li+n,rd()+Math.sin(t)*r]},id=e=>L(h,z([e*F(.5,1),F(.3,1),F(-.5,Q().name===`impact`?.8:.4)]),g);function ad(e){sc=e,cc=0,lc=0,dc=0,uc=Math.random()<.5?-1:1,Z.length=0,W=W.filter(e=>e.screen),os=[],io=!1,u.clearColor(0,0,0,0);for(let e of ea??[])u.bindFramebuffer(u.FRAMEBUFFER,e.fbo),u.clear(u.COLOR_BUFFER_BIT)}function od(e,t){let n=di.map((e,t)=>({s:e,i:t})).filter(({s:n,i:r})=>r!==sc&&n.name!==t&&(e?n.calm:!n.onlyCalm)),r=Math.random()*n.reduce((e,t)=>e+t.s.weight,0);for(let e of n)if((r-=e.s.weight)<=0)return e.i;return n[0].i}function sd(e,t,n){let r=Q().name,i=au=-au;if(e===`kick`&&(al=Math.max(al,t)),Q().sphere){let a=e=>$(e,e>0?Math.PI-F(-.5,.9):F(-.5,.9),.1);if(e===`kick`)K(a(n?1:i),id(n?1:i),t*1.35,.028,h),n&&K(a(-1),id(-1),t*1.35,.028,h);else if(r===`impact`||Math.random()<.6)K($(-1,F(-.4,.4),.15),$(1,Math.PI+F(-.4,.4),.15),t*.9,.016,[nd(1),li,rd()]);else{let e=F(.3,1.2);K($(i,i>0?e:Math.PI-e),[nd(i)+i*F(.6,2.2),.02,F(.2,1.8)],t*.9,.016)}}else if(r===`solo`||r===`crown`||r===`rim`){let r=n?3:e===`kick`?1:2,i=Math.floor(F(0,6));for(let n=0;n<r;n++){let r=(i+n*2)*(sr/6)+Math.PI/6;if(e===`kick`){let e=[Math.cos(r)*v,y,Math.sin(r)*v],n=L(e,z([-Math.cos(r),.9,-Math.sin(r)]),.1);K($(1,r+F(-.2,.2),F(-.05,.12)),n,t*1.15,.022,e)}else K($(1,r+.5),[Math.cos(r+.5)*F(1.8,3),.02,Math.sin(r+.5)*F(1.8,3)],t*.8,.014)}}else if(r===`ladder`){let[r,a]=b(1);if(e===`kick`){for(let e of Z)e.e=Math.max(e.e,1.2+1.4*t);for(let e of Z)if(e.h<1){let[n,r]=b(e.h);for(let e of[-1,1])tc([e*n,r,0],[-e*.3,.6,.4],7,t*.7)}}else K([-r,a+.08,0],[r,a+.08,0],t,.016,[r+.1,a,0]);n&&K($(i,i>0?Math.PI:0),[i*r,a+.08,0],t*1.1,.022,[i*r,a,0])}il=Math.max(il,t*(n?1:.4))}function cd(e,n,i,a){let o=e=>Math.exp(-i/e),s=e.silent||e.beat.confidence<.3||q<.13;su+=(+!!s-su)*(1-o(.8));let c=e.stereo(),l=0,u=0;for(let e=0;e<c.left.length;e+=4)l+=c.left[e]*c.left[e],u+=c.right[e]*c.right[e];let d=c.left.length/4;l=Math.sqrt(l/d),u=Math.sqrt(u/d);let f=(l+u)/2,p=[f+(l-f)*2,f+(u-f)*2].map(t=>e.silent?0:N(t*2.4*n,0,1.2));ll=[0,1].map(e=>ll[e]+(p[e]-ll[e])*(1-o(p[e]>ll[e]?.03:.14)));let m=e.silent?0:e.level.rms;q+=(Math.min(1,m*n*2.2)-q)*(1-o(.5)),J+=(Math.min(1,m*n*2.2)-J)*(1-o(.07)),ul<0?m>0&&(ul=dl=m):(ul+=(m-ul)*(1-o(.3)),dl+=(m-dl)*(1-o(6)),eu+=i);let h=dl>.01?N((ul/dl-1.1)*3)*N((eu-3)/3):0;if(tu+=(h-tu)*(1-o(h>tu?.15:.8)),ru+=i,tu>.6&&nu&&!s&&q>.28&&ru>8&&(nu=!1,ru=0,rl=.03,il=1.6,nl=16,rc(1),ac.held||ad(od(!1,`crown`)),sd(`kick`,1,!0)),tu<.25&&(nu=!0),sl+=((ru<1.1?.03:1)-sl)*(1-o(ru<1.1?.03:1)),r(e)){let r=t(e),i=Math.min(1,r*n);Y=Math.max(Y,i);let a=e.beat.barBeat===0,o=e.beat.divisor===2?e.beat.barBeat===2:e.beat.barBeat%2==1;if(r>=.5){if(lc++,sd(`kick`,.55+.45*i,a&&lc>1&&q>.3),o&&e.onsets.snare.since<.06&&sd(`snare`,.7*i,!1),!ac.held){let e=nl>0?4:Q().name===`rim`||Q().name===`impact`?8:q>.45?16:24;lc>=(a?e:e+4)&&ad(od(!1))}nl>0&&nl--}else if(i>.08&&Q().coils&&Q().name!==`crown`){let e=au=-au;nc($(e,e>0?Math.PI+F(-.4,.4):F(-.4,.4)),z([-e,F(-.1,.5),F(0,.5)]),.5+1.6*i,.4+i)}Q().name===`ladder`&&Z.length<5&&Z.push({h:0,seed:F(0,100),e:.5+i})}else e.onsets.snare.hit&&ld(e.onsets.snare.strength)>.5&&!s&&sd(`snare`,.45+.25*ld(e.onsets.snare.strength),!1);if(Y*=o(.18),rl*=o(.1),il*=o(.16),al*=o(.13),iu=(iu+i*a)%1e3,X+=i*a*(.8+2.2*J),ou+=i*a*(.04+.12*q),Q().coils&&Q().name!==`crown`){let t=Q().name===`rim`;for(let r=0;r<Q().coils;r++){let a=Q().coils===2?ll[r]:J,o=r?1:-1;du[r]+=i*(1.6+34*a*a+8*a);let s=e.onsets.hat.hit?2+Math.round((t?5:2)*Math.min(1,n*e.onsets.hat.strength)):0;for(du[r]=Math.min(du[r],4);du[r]>=1;)du[r]--,ud(o,.22+(Q().name===`solo`?3:1.75)*a*F(.35,1),.35+.75*a,t?.006:void 0);for(let e=0;e<s;e++)ud(o,F(.2,.45),.8,t?.004:.007)}}ac.held||(s&&(nl=0),tl<0&&s&&cc>16/Math.max(.3,a)&&(tl=od(!0)),tl<0&&!s&&Q().onlyCalm&&Y>.5&&ad(0),tl>=0?(el+=i/.7)>=1&&(ad(tl),tl=-1):el=Math.max(0,el-i/.9))}let ld=e=>N(e/1.5);function ud(e,t,n,r){let i=Q().name===`rim`&&Math.random()<.7?Math.PI/2-.4+F(-1.2,1.2):F(0,sr),a=F(-.35,.8),o=z([Math.cos(i)+(ll[1]-ll[0])*.6,a,Math.sin(i)]);nc($(e,i,.16*Math.sign(a)*Math.min(1,Math.abs(a)*2)),o,t,n,r)}function dd(e,t,r){let i=e.spectrum({fftSize:2048,smoothing:.7}),a=1-Math.exp(-r/.16),o=1-Math.exp(-r/1.5),s=1-Math.exp(-r/2.5);for(let r=0;r<32;r++){let c=Math.floor(2*260**(r/32)),l=Math.max(c+1,Math.floor(2*260**((r+1)/32))),u=e.silent?0:n(i,c,l)/255;lu[r]=u<lu[r]?u:lu[r]+(u-lu[r])*o,uu[r]=u>uu[r]?u:uu[r]+(u-uu[r])*s;let d=N((u-lu[r])/Math.max(.14,uu[r]-lu[r])*Math.min(1,u*2.5)*t);cu[r]=d>cu[r]?d:cu[r]+(d-cu[r])*a}}function ef(e,t,n){let r=e.waveformFloat({fftSize:2048});(td+=n)>.028&&(td=0,ed[2].set(ed[1]),ed[1].set(ed[0]));let i=1;for(;i<1200&&!(r[i-1]<0&&r[i]>=0);)i++;let a=ed[0];for(let n=0;n<112;n++){let o=0;for(let e=0;e<14;e++)o+=r[i+n*5+e]??0;a[n]=e.silent?0:N(o/14*t*1.6,-1,1)}}function tf(e,t,n,r,i,a){ed.forEach((o,s)=>{let c=null,l=e;for(let u=0;u<112;u++){let d=u/111,f=Math.sin(Math.PI*d),p=.05*B(d*9+X*1.3,s+1)+.028*B(d*31-X*3,s+4)+.016*B(d*90+X*8,s+6),m=[P(e[0],t[0],d),P(e[1],t[1],d)+n*4*d*(1-d)*(1+.05*s)+f*(o[u]*r*(1-.18*s)+p),P(e[2],t[2],d)+f*(.08*s+.1*B(d*7-X,s+8))];c&&ds(c,m,a/(1+s),a/(1+s),i/(1+s*1.2),i/(1+s*1.2)),!s&&u%14==13&&(us(l,m,i*.7,.02),l=m),c=m}}),ls(R(e,t,.3),i*.5),ls([(e[0]+t[0])/2,(e[1]+t[1])/2+n,(e[2]+t[2])/2],i*.7)}function nf(e,t,n,r,i,a,o,s,c){let l=z(I(t,e)),u=z(ur(l,Math.abs(l[1])>.9?[1,0,0]:[0,1,0])),d=ur(l,u),f=lr(I(t,e)),p=e;for(let l=1;l<=r;l++){let m=l/r,h=Math.min(1,3*m)*Math.min(1,3*(1-m)+ +(c<.02))*f*a,g=e=>B(m*4+X*1.6,i+e)+.5*B(m*10-X*3.1,i+e+3)+.28*B(m*25+X*6,i+e+5),_=L(L(L(R(e,t,m),n,4*m*(1-m)),u,g(0)*h),d,g(11)*h),v=P(s,c,(l-1)/r),y=P(s,c,m);ds(p,_,o*(.5+v*.5),o*(.5+y*.5),v,y),p=_}}function rf(e,t,n){let r=Q().name,i=.85+.15*B(X*14,3);if(Q().coils===2&&r!==`ladder`){let e=i*(.34+.75*su*Math.min(1,J*2+.15)+.5*J);tf($(-1,0,.1),$(1,Math.PI,.1),1.05,.8,e*(1-.78*Math.min(1,al)),.015)}if(r===`ladder`){let r=e.beat.period>0&&e.beat.confidence>=.3?1/(2*e.beat.period):.45;Z.length||Z.push({h:0,seed:F(0,100),e:.5});for(let e of Z){e.h+=t*r*Math.min(2,Math.max(.5,n)),e.e+=(.55+.6*J-e.e)*(1-Math.exp(-t/.2));let a=Math.min(1,e.h),[o,s]=b(a),c=e.h>1?N(1-(e.h-1)*5):Math.min(1,e.h*12),l=.06+.3*a*a+Math.max(0,e.h-1)*4,u=e.e*c*2*i;nf([-o,s,0],[o,s,0],[0,l,0],34,e.seed,.06+.05*a,.018,u,u),nf([-o,s,0],[o,s,0],[0,l*1.5,.05],24,e.seed+40,.1,.008,u*.4,u*.4),us([-o,s,0],[0,s+l,0],u,.03),us([0,s+l,0],[o,s,0],u,.03),ls([0,s+l,.1],u*1.5)}for(let e=Z.length-1;e>=0;e--)Z[e].h>1.2&&Z.splice(e,1)}else if(r===`crown`){for(let e=0;e<44;e++){let t=Math.abs(e-22)/22,n=cu[Math.min(31,Math.floor(t*31))],r=e/44*sr+ou+.05*B(X*.7,e),a=$(1,r),o=ui+.16+n*n*2.6*(.9+.1*i)+.1*Y,s=[Math.cos(r)*o,li-.25*n+.1*B(X,e+60),Math.sin(r)*o],c=.3+1.4*n;if(nf(a,s,[0,.1*n,0],14,e,.13,.017,c,.02),e%2==0&&us(a,R(a,s,.6),c*.6,.02),n>.35){let t=R(a,s,.5),n=(e%2?1:-1)*.22;nf(t,[Math.cos(r+n)*o*.92,li,Math.sin(r+n)*o*.92],[0,0,0],8,e+90,.14,.01,c*.5,0)}}for(let e=0;e<3;e++)ls([Math.cos(ou+e*2.1)*1.4,li+.3,Math.sin(ou+e*2.1)*1.4],.8+3.2*J)}else if(r===`globe`){let e=X*.22;for(let t=0;t<13;t++){let n=cu[Math.min(31,2+t*2)],r=z([B(e+t*7.1,1)*1.4+Math.cos(t*2.4),B(e+t*3.3,2)*1.2+t/13*2-1,B(e+t*5.7,3)*1.4+Math.sin(t*2.4)]);r=z(R(r,z([.25+.2*Math.sin(e*2),.2,.9]),N(Y*1.3)*.75));let a=L(_,r,.17),o=L(_,r,.985),s=i*(.35+1.05*n+.6*Y);nf(a,o,[0,.13,0],26,t+20,.085,.01,s,s*.75),us(a,R(a,o,.7),s*.5,.012);let c=z(ur(r,[.3,1,.1]));for(let e=-1;e<=1;e+=2)nf(L(_,r,.72),L(_,z(L(r,c,.16*e)),.985),[0,.03,0],7,t+50+e,.12,.006,s*.45,s*.4);t%5==0&&ls(L(_,r,.6),s*.6)}ls(_,.5+1.2*J+Y)}}function af(e){for(let t of W){t.age+=e;let n=t.age/t.grow,r=Math.max(0,t.age-t.grow),i=1-t.flicker*(.5+.5*B(t.age*34,t.seed))*Math.min(1,r*30),a=t.power*i*Math.exp(-r/t.life),o=t.rise*t.age,s=t.heat?N(r/.9):0,c=n<1.6;for(let e of t.segs){if(n<e.ta)continue;let i=a*(c?1+1.2*Math.max(0,1-Math.abs(n-e.tb)*7):1)*(t.heat?Math.exp(-r*.5*Math.max(0,2-e.ea)):1);if(t.screen)ds(e.a,e.b,e.wa,e.wb,e.ea*i,e.eb*i,0,1,s);else{let n=Math.min(1,e.ta),r=Math.min(1,e.tb),a=o*4*n*(1-n*.75),s=o*4*r*(1-r*.75);ds([e.a[0],e.a[1]+a,e.a[2]],[e.b[0],e.b[1]+s,e.b[2]],e.wa,e.wb,e.ea*i,e.eb*i,t.turb*Math.min(1,t.age*8))}}for(let e of t.light)ls(e,t.glow*a/t.light.length);for(let e=1;e<t.course.length;e++)n>e/t.course.length&&us(t.course[e-1],t.course[e],t.shine*a,.02)}W=W.filter(e=>e.age<e.grow+e.life*(e.heat?4.5:5))}function of(e){let t=Math.min(e,.04);for(let e of os){e.age+=t,e.v[1]-=9.8*t;let n=Math.exp(-t*1.1);e.v=[e.v[0]*n,e.v[1]*n,e.v[2]*n],e.p=L(e.p,e.v,t),e.p[1]<.015&&e.v[1]<0&&(e.p[1]=.015,e.v=[e.v[0]*.6,-e.v[1]*F(.25,.5),e.v[2]*.6]);let r=1-e.age/e.life;r>0&&ds(e.p,L(e.p,e.v,-1/45),.0055,.003,e.e*r*r*2.2,e.e*r*r*.5,0,0,1)}os=os.filter(e=>e.age<e.life)}function sf(e,t,n,r){let i=Q(),a=i.view(Math.min(1.6,dc),uc),o=[a.pos[0]+.02*Math.sin(e*.43)+il*.02*Math.sin(e*47),Math.max(.2,a.pos[1]+.015*Math.sin(e*.57)+il*.018*Math.cos(e*41)),a.pos[2]],s=z(I(a.look,o)),c=z(ur(s,[0,1,0])),l=ur(c,s),u=A*lr(I(a.look,o))/i.width,d=Math.min(a.foc,Math.max(u,a.foc*.3))*N(n,.5,3)*(1+.012*Y),f=ni(oc.arc,r),p=ni(oc.lamp,r);cs.sort((e,t)=>t.w-e.w);let m=cs.reduce((e,t)=>e+t.w,0);cl+=(Math.min(16,m)-cl)*(1-Math.exp(-t/.02));let _=1/(1+.028*Math.min(20,m));ol+=(_-ol)*(1-Math.exp(-t/(_<ol?.06:.45)));let b=(e,t,n=0)=>S.set(t,rt[e]+n*4);for(let e=0;e<4;e++)S.copyWithin(rt.old+e*4,rt.cam+e*4,rt.cam+e*4+4);ro=(ro+1)%4096,b(`res`,[O,k,A,ro]),b(`rres`,[j,M,1/j,1/M]);let x=ro%12+1;b(`jit`,[(ei(x,2)-.5)*2/j,(ei(x,3)-.5)*2/M,+!!io,e%1e3]),b(`cam`,[...o,d]),b(`camR`,[...c,0]),b(`camU`,[...l,0]),b(`camF`,[...s,0]),b(`colA`,[...f,i.exposure*ol*(1+.12*tu)*1.45]),b(`colB`,[...p,.11+.03*Y]),b(`fx`,[rl,.035,i.name===`ladder`?.12:.3,1-N(el)]),b(`mood`,[q,Y,sl*(.6+.3*q+.25*Y),cl]),b(`lens`,[cr(I(i.focus,o),s),i.aperture,.25+.3*Y,i.spots*(.5+.35*q+.3*Y)*(.3+.7*sl)]),b(`aux`,[Math.exp(-t/.15),iu,.8,t*.09]),b(`prop`,[i.coils===2?si:i.coils===1?0:99,rd(),+(i.name===`globe`),+(i.coils===1)]);let C=[],w=[];for(let e of i.coils===2?[-1,1]:i.coils===1?[1]:[])C.push([nd(e),rd(),.25,2.85]),w.push([nd(e),li,rd(),ui]);for(;C.length<2;)C.push([0,0,0,0]),w.push([0,0,0,0]);for(let e of i.coils===2?[-1,1]:i.coils===1?[1]:[])C.push([nd(e),rd(),.95,.47]);if(i.sphere&&(C.push([h[0],h[2],.14,.96],[h[0],h[2],.5,.2]),w.push([...h,g])),i.parts.includes(`rods`))for(let e=0;e<6;e++){let t=(e+.5)/6*sr;C.push([Math.cos(t)*v,Math.sin(t)*v,.045,y])}i.name===`globe`&&C.push([0,0,.5,.45],[0,0,.32,.8]),i.name===`ladder`&&C.push([0,0,.45,.28]);for(let e=0;e<nt.column;e++)b(`column`,C[e]??[0,0,0,0],e);for(let e=0;e<nt.disc;e++)b(`disc`,w[e]??[0,0,0,0],e);for(let e=0;e<de;e++){let t=cs[e];b(`lp`,t?[...t.p,Math.min(9,t.w)]:[0,0,0,0],e)}G.sort((e,t)=>t.e-e.e);let T=Math.min(et,G.length);for(let e=0;e<T;e++)b(`segA`,[...G[e].a,G[e].e],e),b(`segB`,[...G[e].b,G[e].w],e);T<et&&b(`segA`,[0,0,0,0],T),b(`spec`,cu)}function cf(e,t){let n=Q(),r=n.parts.filter(e=>!(t&&e===`floor`)).map(e=>[e,0,0]);n.coils===2?r.unshift([`coil`,-3.3,ci],[`coil`,si,ci]):n.coils===1&&r.unshift([`coil`,0,0]),n.sphere&&r.unshift([`earth`,0,0]),x.use(f.geom),u.uniform1f(f.geom.loc(`uMirror`),+!!t),u.bindFramebuffer(u.FRAMEBUFFER,e.fbo),u.viewport(0,0,e.w,e.h),u.clearColor(0,0,0,0),u.enable(u.CULL_FACE),u.frontFace(t?u.CCW:u.CW),re(f.geom,r),u.disable(u.CULL_FACE)}function lf(e,t){x.use(f.arc),u.uniform1f(f.arc.loc(`uMirror`),+!!t),u.uniform3f(f.arc.loc(`uDepth`),1/e.w,1/e.h,1),u.activeTexture(u.TEXTURE0+8),u.bindTexture(u.TEXTURE_2D,(t?ca:sa).depth),x.drawInstanced(e,f.arc,ae,6,ss,{clear:!0,additive:!0})}function uf(e,t,n){x.use(f.light),u.uniform1f(f.light.loc(`uMirror`),+!!n),x.draw(e,f.light,[t.g0,t.g1,t.depth,...n?[w,w,w]:[la.tex,ua.tex,U.tex]])}return a.instance({camera:ac,resize:as,frame({audio:e,settings:t,dt:n,time:r}){if(r>1.2&&rs(n),!lt.length)return;let i=t.sensitivity,a=t.speed;ss=0,cs.length=0,G.length=0,dd(e,i,n),ef(e,i,n),cd(e,i,n,a),cc+=n,dc+=n*a*(.035+.04*q),rf(e,n,a),af(n),of(n),sf(r,n,t.scale,t.hueShift),p.upload(),u.bindBuffer(u.ARRAY_BUFFER,ie),u.bufferSubData(u.ARRAY_BUFFER,0,D,0,ss*ue),cf(ca,!0),uf(eo,ca,!0),lf(to,!0),x.draw(U,f.refl,[eo.tex,to.tex]),u.activeTexture(u.TEXTURE0),u.bindTexture(u.TEXTURE_2D,U.tex),u.generateMipmap(u.TEXTURE_2D),cf(sa,!1),x.draw(la,f.occ,[sa.depth,sa.g1]),x.draw(ua,f.haze,[sa.depth,w]),uf(da,sa,!1),no=1-no;let o=na[no];x.draw(o,f.taa,[da.tex,na[1-no].tex]),io=!0,Q().aperture&&(x.draw(ra,f.half,[o.tex]),x.draw(ia,f.dof,[ra.tex])),lf(V,!1),x.draw(ea[no],f.glow,[V.tex,ea[1-no].tex,w]),x.draw(H[0],f.first,[o.tex,V.tex]);for(let e=1;e<H.length;e++)x.draw(H[e],f.down,[H[e-1].tex]);for(let e=ta.length-1;e>=0;e--)x.draw(ta[e],f.up,[(ta[e+1]??H[e+1]).tex,H[e].tex]);x.use(f.flare),u.uniform1f(f.flare.loc(`uStep`),1),x.draw(oa[0],f.flare,[H[2].tex]),u.uniform1f(f.flare.loc(`uStep`),5),x.draw(oa[1],f.flare,[oa[0].tex]),x.draw(aa,f.veil,[ea[no].tex,ta[0].tex,oa[1].tex]),x.draw(null,f.final,[o.tex,ia.tex,V.tex,aa.tex])},dispose(){for(let e of lt)l(u,e);ts();for(let e of[...te,ie])u.deleteBuffer(e);u.deleteTexture(w),u.deleteTexture(E)}})};d(`gas`,`Gas`,ri.map(e=>e.name),{standard:ri[0].name});export{ea as default};