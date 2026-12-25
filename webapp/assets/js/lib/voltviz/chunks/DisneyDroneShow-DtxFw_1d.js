import{t as e}from"./shots-j3XGsknx.js";import{a as t,i as n,n as r,r as i}from"./audio-CJlcJ_wn.js";import{a,n as o,r as s,t as c}from"./webgl2-dIQP40bx.js";import{r as l,t as u}from"./options-B0yfKLTx.js";var{sin:d,cos:f,exp:p,sqrt:m,abs:h,max:g,min:_,PI:v}=Math,y=2*v,b=e=>_(1,g(0,e)),x=(e,t,n)=>e+(t-e)*n;function S(e){return(e=b(e))*e*(3-2*e)}function C(){let e=481516;return()=>(e=Math.imul(e,1664525)+0x3c6ef35f>>>0)/4294967296}var w=`
layout(std140) uniform U {
  vec4 res;   // output pixels, aspect, time
  vec4 cam;   // sin/cos heading, radius, elevation
  vec4 lens;  // field height at flight plane, waterline, x shift, fleet size
  vec4 fx;    // low end, roof pulse, cos/sin hue
  vec4 leftLight;
  vec4 rightLight;
} u;
uniform float mirror;
vec3 wing(float x) { return mix(u.leftLight.rgb,u.rightLight.rgb,smoothstep(-18.,18.,x)); }
float shore() { return mix(u.lens.y, .94, mirror); }
vec4 project(vec3 p) {
  float d = u.cam.z - dot(p.xz, u.cam.xy);
  vec2 q = vec2(dot(p.xz, vec2(u.cam.y,-u.cam.x)), -p.y);
  q.y += (1.-2.*mirror)*u.cam.w*(1.-d/u.cam.z);
  q *= u.cam.z/u.lens.x;
  q.x = q.x/u.res.z + u.lens.z*d;
  q.y += (shore()-.5)*d;
  return vec4(2.*q, d-120., d);
}
`,T=c+w+`
uniform sampler2D noiseMap;
uniform sampler2D woods;
float n(vec2 p) { return textureLod(noiseMap, p/256.,0.).r; }
void main() {
  vec2 p = vec2((vUv.x-.5-u.lens.z)*u.res.z, shore()-vUv.y)*u.lens.x;
  float y = max(p.y,0.);
  float t = u.res.w;
  vec2 uv = vec2(p.x+u.cam.x*85.+t*.18,y)*vec2(.045,.15);
  float low = n(uv);
  float cloud = .46*low + .26*n(uv*2.3+low) + .16*n(uv*5.2) + .08*n(uv*12.) + .04*n(uv*30.);
  float fog = exp(-y*.048);
  vec3 c = vec3(.002,.004,.013) + vec3(.009,.021,.055)*exp(-y*.021);
  c += vec3(.031,.024,.065)*fog + vec3(.105,.043,.027)*exp(-y*.12);
  c *= .58 + .72*cloud + .38*smoothstep(.35,.68,cloud);
  c += vec3(.052,.026,.038)*smoothstep(.46,.79,cloud)*exp(-y*.047);
  vec2 cell = vec2(p.x+u.cam.x*245.,y)*.38;
  vec3 s = textureLod(noiseMap,(floor(cell)+.5)/256.,0.).rgb;
  vec2 r = fract(cell)-.12-.76*s.xy;
  c += step(.76,s.z)*exp(-dot(r,r)*340.)*smoothstep(8.,40.,y)*(.025+.14*s.x*s.x);
  // Three stands of trees at different distances behind the island.
  vec3 tree = texture(woods,vec2((p.x+u.cam.x*62.)/260.+.5,clamp(y/25.,.001,.999))).rgb;
  c = mix(c,vec3(.026,.019,.046)*(.55+cloud),tree.r);
  tree = texture(woods,vec2((p.x+u.cam.x*34.)/260.+.5,clamp(y/25.,.001,.999))).rgb;
  c = mix(c,vec3(.013,.013,.028)*(.55+low),tree.g);
  tree = texture(woods,vec2((p.x-u.cam.x*12.)/260.+.5,clamp(y/25.,.001,.999))).rgb;
  c = mix(c,vec3(.002,.003,.008)+.004*wing(p.x),tree.b);
  c += (vec3(.028,.01,.006)+.009*wing(p.x))*exp(-abs(y-3.)*.28)*(.32+low);
  fragColor=vec4(c,1.);
}
`,ee=w+`
layout(location=0) in vec3 position;
layout(location=1) in vec3 colour;
layout(location=2) in float glass;
out vec3 light;
void main(){
  gl_Position = project(position);
  light = colour*(1.+u.fx.y*.48) + glass*wing(position.x);
}
`,E=`
in vec3 light;
out vec4 fragColor;
void main(){fragColor=vec4(light,1.);}
`,D=w+`
layout(location=0) in vec3 position;
layout(location=1) in vec3 colour;
layout(location=2) in float size;
uniform vec2 pixels;
out vec2 uv;
out vec3 light;
void main(){
  const vec2 corners[6] = vec2[6](vec2(-1,-1),vec2(1,-1),vec2(-1,1),vec2(-1,1),vec2(1,-1),vec2(1,1));
  vec4 p = project(position);
  float radius = size * min(pixels.y/900.,pixels.x/1170.) * u.cam.z/p.w;
  float width = max(radius,mix(.72,.93,mirror));
  uv = corners[gl_VertexID]*5.;
  light = colour*min(1.,pow(radius/width,1.45))*(1.+mirror*.65);
  p.xy += uv*width*2./pixels*p.w;
  gl_Position = p;
}
`,te=`
in vec2 uv;
in vec3 light;
out vec4 fragColor;
void main(){
  float d = dot(uv,uv);
  float profile = exp(-1.6*d)+.084*exp(-.235*d);
  fragColor=vec4(light*profile,0.);
}
`,O=c+w+`
uniform sampler2D image;
uniform sampler2D noiseMap;
void main(){
  float h=(vUv.y-u.lens.y)*u.lens.x;
  float t=u.res.w;
  float near = sqrt(max(.01,h));
  vec2 p=vec2((vUv.x-.5)*u.res.z*u.lens.x/(1.+near*.36),near*32.);
  vec2 a=textureLod(noiseMap,(p*vec2(.32,1.)+t*vec2(.47,2.1))/256.,0.).xy-.5;
  vec2 b=textureLod(noiseMap,(p*vec2(.85,2.4)-t*vec2(.7,3.8))/256.,0.).xy-.5;
  vec2 c=textureLod(noiseMap,(p*vec2(.1,.32)+t*vec2(.2,-.81))/256.,0.).xy-.5;
  vec2 slope = a + .66*b + .8*c;
  float chop=(.21+near*.53)*(.8+.55*u.fx.x);
  float x=vUv.x + slope.x*chop*.24/(u.res.z*u.lens.x);
  float y=h+slope.y*chop*3.1;
  vec3 water=vec3(.0025,.004,.010)*(.84+.32*c.x+.25*b.x);
  // A narrow reflection for the lamps and a broad vertical lobe from
  // facets steep enough to catch the lights high above the house.
  vec3 lamp=vec3(0.), sky=vec3(0.);
  for(int j=-2;j<=2;j++){
    float s=float(j);
    lamp+=textureLod(image,vec2(x,.94-(y+s*.39*chop)/u.lens.x),0.).rgb;
    float high=h*(2.5+.7*u.fx.x)+slope.y*chop*7.+s*1.6;
    sky+=textureLod(image,vec2(x+.0009*s,.94-high/u.lens.x),0.).rgb;
  }
  water += lamp*.115*exp(-h*.036) + sky*.055*smoothstep(2.,11.,h);
  water *= .81+.38*a.x+.5*b.y;
  fragColor=vec4(water,1.);
}
`,k=c+`
uniform sampler2D src;
uniform float threshold;
void main(){
  vec2 d=1./vec2(textureSize(src,0)), e=vec2(d.x,-d.y);
  vec3 c=texture(src,vUv).rgb*.5+.125*(texture(src,vUv+d).rgb+texture(src,vUv-d).rgb+
    texture(src,vUv+e).rgb+texture(src,vUv-e).rgb);
  fragColor=vec4(max(c-threshold,0.),1.);
}
`,A=c+`
uniform sampler2D base;
uniform sampler2D smallTex;
void main(){
  vec2 d=.72/vec2(textureSize(smallTex,0)), e=vec2(d.x,-d.y);
  vec3 b=texture(smallTex,vUv+d).rgb+texture(smallTex,vUv-d).rgb+
    texture(smallTex,vUv+e).rgb+texture(smallTex,vUv-e).rgb;
  fragColor=vec4(texture(base,vUv).rgb+.235*b,1.);
}
`,j=c+w+`
uniform sampler2D scene;
uniform sampler2D glow;
void main(){
  vec2 q = vUv-.5;
  vec3 c=texture(scene,vUv).rgb+texture(glow,vUv).rgb*.47;
  c*=1.-.62*smoothstep(.035,.55,dot(q,q));
  c=max(c*u.fx.z+cross(vec3(.57735),c)*u.fx.w+dot(c,vec3(1./3.))*(1.-u.fx.z),0.);
  c=(c*(6.2*c+.5))/(c*(6.2*c+1.7)+.06);
  float g=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))+fract(u.res.w*7.1)));
  fragColor=vec4(c+.027*(g-.5),1.);
}
`;function M(e){let t=C();function n(t,n,r){let i=e.createTexture();return e.bindTexture(e.TEXTURE_2D,i),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,t,n,0,e.RGBA,e.UNSIGNED_BYTE,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.generateMipmap(e.TEXTURE_2D),i}let r=n(256,256,Uint8Array.from({length:262144},()=>t()*256)),i=4096,a=document.createElement(`canvas`);a.width=i,a.height=400;let o=a.getContext(`2d`);o.globalCompositeOperation=`lighter`;for(let e=0;e<3;e++){o.fillStyle=[`red`,`lime`,`blue`][e];for(let n=0;n<385;n++){let n=t()*i,r=t()<.072,a=(r?112:43)*t()+28,s=(2-e)*44+17*d(n*.015+e)+a*(.4+.67*h(d(n/660))),c=r?7+t()*9:19+t()*32;o.fillRect(n-c*.48,0,c*.96,s*.72),o.beginPath(),o.ellipse(n,s*.63,c,s*.36,0,0,y),o.fill();for(let e=0;e<62;e++){let e=t()*y,r=t()*6+1,i=n+(c+9*t())*f(e),a=s*(.63+.36*d(e))+t()*11;for(let e=0;e<3;e++)o.fillRect(i+t()*9-4,a+t()*10-4,2,2);o.beginPath(),o.arc(i,a,r,0,y),o.fill()}}}let s=n(i,400,new Uint8Array(o.getImageData(0,0,i,400).data.buffer));return e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),a.width=a.height=0,{noise:r,woods:s}}function N(){let e=C(),t=[],n=[],r=[.004,.004,.009],i=[.28,.091,.022];function a(e,n,r,i,a,o=0){for(let s of[e,n,r,e,r,i])t.push(...s,...a,o)}function o(e,t,n,r,i,o){a([e,n,i],[t,n,i],[t,r,i],[e,r,i],o)}function s(e,t,r,i,a=1){n.push(e,t,r,4*a,1.43*a,.36*a,i)}for(let t=0;t<480;t++){let t=e()*260-130,r=e()**4;n.push(t,.7+e()**2*3,-28-e()*12,r,.25*r,.1*r,.56+e()*.65)}o(-150,150,0,1.05,23,r),o(-150,150,.9,1,23.1,[.078,.027,.014]);for(let e=-18;e<=18;e++){if(h(e)<5)continue;let t=e*7.4;o(t-.09,t+.09,1,2.4,23.1,r),s(t,2.38,23.2,1.23);for(let e=-4;e<=4;e++)s(t+e*.76,1.08,23.2,.62,.18/(1+e*e*.35))}o(-31,31,0,2.7,25,r),o(-30,30,2.56,2.69,25.1,i),o(-31,31,.27,.39,25.1,[.09,.035,.01]);for(let t=-16;t<=16;t++){let n=t*1.78,i=.018+.26*e()**2,c=[i,i*.31,i*.062];o(n-.59,n+.59,.73,1.66,25.12,c);for(let e=0;e<8;e++){let t=e*v/8,r=(e+1)*v/8;a([n+.59*f(t),1.66,25.12],[n+.59*f(r),1.66,25.12],[n+.59*f(r),1.66+.6*d(r),25.12],[n+.59*f(t),1.66+.6*d(t),25.12],c)}o(n-.053,n+.053,.73,2.26,25.2,r),t%2==0&&s(n+.86,2.55,25.35,.93,.6)}for(let t=-3;t<=3;t++){let n=Math.sign(t),o=h(t),c=t*7.42,l=14+.86*o,u=[9.4,8.2,6.3,4.4][o],p=[9.5,8,7.5,7.4][o],m=24-o*4;function g(e,t,r=0){let i=v*e,a=f(t*1.55);return[c+p*a*f(i)-n*t*t*3.1,2.7+u*d(t*1.55),l+(8-o*.83)*a*d(i)+r]}for(let t=0;t<m;t++)for(let n=0;n<8;n++){let o=t/m,c=(t+1)/m,l=n/8,u=(n+1)/8,f=(.008+.17*e()**2)*(1-l)**2,p=(.024+.085*e())*(.24+l)*(.16+.96*d(o*v)**6);a(g(o,l),g(c,l),g(c,u),g(o,u),[f+.005,f*.35+.011,.024],p),a(g(o,l,.05),g(o+.009,l,.05),g(o+.009,u,.05),g(o,u,.05),r),t%2==0&&a(g(o,l,.09),g(o+.004,l,.09),g(o+.004,u,.09),g(o,u,.09),i,.13),a(g(o,l,.1),g(c,l,.1),g(c,l+.012,.1),g(o,l+.012,.1),n===0?i:r,.024),t%3==0&&n%2==0&&s(...g(o,l,.22),.77,.52)}}for(let e=0;e<64;e++){let t=y*e/64;s(2.16*f(t),12.92+.19*d(t),14+2.16*d(t),.83,.56)}s(0,12.76,14,3.5,2);for(let t=-55;t<=55;t++){let n=t*.55,r=.29+e()**2*.63*(.5+.5*f(t*.51));o(n-.38,n+.38,.12,r,25.9,[.002,.003,.006]),t%6==0&&s(n,.43,26,.76,.35)}return{triangles:new Float32Array(t),bulbs:n}}function P(...e){let t=[[e[0],e[1]]],n=[0],r=0;for(let i=0;i+7<e.length;i+=6)for(let a=1;a<=64;a++){let o=a/64,s=1-o,c=t=>s*s*s*e[t]+3*s*o*(s*e[t+2]+o*e[t+4])+o*o*o*e[t+6],l=c(i),u=c(i+1),d=t[t.length-1];r+=Math.hypot(l-d[0],u-d[1]),n.push(r),t.push([l,u])}return e=>{let i=e*r,a=1;for(;a<n.length-1&&n[a]<i;)a++;let o=t[a-1],s=t[a],c=(i-n[a-1])/(n[a]-n[a-1]);return[x(o[0],s[0],c),x(o[1],s[1],c)]}}function F(e,t,n,r,i=0){return a=>{let o=n*f(a*y),s=r*d(a*y);return[e+o*f(i)-s*d(i),t+o*d(i)+s*f(i)]}}function I(){return[P(2,2,5,22,18,28,29,24,35,21,32,14,27,10,36,15,45,13,51,9),P(51,9,59,3,50,-6,39,-6,27,-6,20,-2,14,1,10,3,7,2,3,1),P(5,4,12,22,25,26,29,20,32,15,23,10,16,6),F(18,13,6.6,3.7,.76),F(18,13,3.8,1.52,.76),P(6,3,10,9,11,15,19,19),P(11,4,20,5,26,9,35,10),P(5,8,7,19,12,22,17,23),P(28,6,36,9,41,9,46,8),P(34,4,41,6,46,5,49,5),P(37,1,43,3,46,2,48,2),P(38,-2,42,-2,45,-1,48,0),P(18,2,26,3,32,2,38,3),P(4,-1,12,-1,19,-7,31,-8,39,-9,41,-14,37,-17),P(37,-17,26,-25,19,-13,15,-16,11,-20,17,-24,8,-25,4,-26,3,-23,.1,-23),P(.1,-23,5,-19,1,-17,5,-12,8,-9,11,-11,11,-7,11,-5,6,-3,3,-3),F(24,-12,6.8,3,-.25),F(24,-12,3.2,1.38,-.25),P(12,-5,19,-8,20,-8,24,-8),P(14,-12,17,-15,21,-16,25,-17),P(24,-17,26,-18,31,-18,35,-16),P(11,-9,12,-14,7,-15,7,-21),P(2,-6,7,-8,3,-12,2,-14),P(30,-10,33,-10,36,-11,36,-12),P(31,-13,33,-14,35,-14,36,-13),P(8,-16,11,-20,11,-22,7,-23),P(5,-5,8,-7,8,-11,3,-18),P(.2,24,6,19,4,12,1,6),P(.2,5,6,4,6,-3,.2,-6),P(.2,3,3,2,3,-2,.2,-3),P(0,-29,-7,-17,12,-14,2,-4,2,7,11,10,18,13)]}function L(){return[P(1,-13,5,4,15,25,34,23,47,22,49,12,45,6),P(45,6,39,-3,24,0,25,10,26,20,39,19,40,12,41,6,34,4,31,9),P(3,-9,11,8,17,24,37,21),F(16,3,7.2,3.3,1.04),F(16,3,4,1.46,1.04),P(5,-12,10,-9,17,-6,22,3),P(12,-9,22,-6,23,5,24,12),P(16,11,24,19,27,20,30,19),P(40,20,45,18,45,13,44,10),P(41,15,42,12,42,9,38,6),P(43,7,39,2,35,3,33,3),P(32,3,28,6,26,8,27,11),P(29,9,30,16,38,16,37,10),P(2,-16,19,1,39,-13,57,3),P(57,3,50,-12,43,-17,28,-19,17,-21,14,-20,10,-22,7,-24,3,-23,1,-21),P(1,-21,14,-13,40,-21,53,-1),F(25,-12,7,2.95,.11),F(25,-12,3.4,1.25,.11),P(5,-16,10,-13,13,-13,17,-12),P(6,-18,12,-15,15,-15,19,-15),P(13,-11,19,-8,21,-8,25,-8),P(25,-8,33,-8,36,-8,40,-7),P(33,-11,38,-11,41,-9,45,-7),P(34,-13,39,-13,42,-11,43,-10),P(30,-16,34,-16,36,-15,39,-14),P(21,-18,24,-17,27,-17,29,-17),P(37,-9,43,-6,50,-5,55,1),P(.2,23,8,14,5,5,.3,1),P(.1,19,3,14,3,8,.1,5),P(.1,-1,.6,-6,.7,-10,.2,-14),P(.1,-29,1,-19,4,-9,12,-5,15,0,14,1,16,3)]}function R(e){let t=C(),n=[];for(let r=0;r<e;r++){let e=t(),r,i;e<.5?(r=[0,15,0],i=20):e<.75?(r=[-22,37,0],i=10):(r=[22,37,0],i=10);let a=t()*y,o=Math.acos(2*t()-1),s=Math.cbrt(t())*i;n.push([r[0]+s*d(o)*f(a),r[1]-21+s*d(o)*d(a),r[2]+s*f(o)])}let r=[],i=[],a=[];for(let n=0;n<e;n++){let e=t(),n,o;if(e<.4)n=(t()-.5)*50,o=t()*20-20;else{let r=e>=.9,i=r?Math.floor(t()*3):e<.6?0:e<.75?1:2,a=t();n=[0,-18,18][i]+(t()-.5)*(i?8:12)*(r?1-a:1);let s=i?15:25;o=r?s+a*(i?15:20):s*a}r.push([n,(o-12.5)*.84,(t()-.5)*10]);let s=t()*y,c=t()*3,l=16*d(s)**3,u=13*f(s)-5*f(2*s)-2*f(3*s)-f(4*s);i.push([l*1.8+(t()-.5)*c,u*1.8+4+(t()-.5)*c,(t()-.5)*15]);let p=t()*v*12,m=p*2,h=(t()-.5)*3,g=d(p)*m+h;a.push([(f(p)*m+h)*.74,g*.35+(t()-.5)*2,g*.48])}return[n,r,i,a]}function z(){let e=[],t=I(),n=L(),r=[],i=[],a=0,o=0,s=0;function c(c,l,u){for(let d=0;d<c;d++){let f=(d+.5)/c,[p,m]=u(f);e.push({x:p,y:m,bank:a,row:l,t:f,band:o}),r.push(t[s](f)),i.push(n[s](f))}s++,l===2&&o++}c(63,0,P(1.7,1.7,18,16,43,24.5,59,24,62,24,63,22,61,20)),c(79,1,P(61,20,54,14,58,11,52,10,48,9,52,5,46,5,42,5,45,1,39,1,25,-.2,14,3,2,-1)),c(40,2,P(8,5,28,17,45,21,58,22)),c(28,4,F(38,11.1,5.6,3.85,.29)),c(15,3,F(38,11.1,3.1,1.95,.29)),c(21,2,P(5,1.6,15,7,23,7,30,10.6)),c(23,2,P(9,1.6,18,3.8,27,3,36,5.5)),c(15,2,P(22,9.3,29,12,29,14,35,16.3)),c(10,2,P(44.5,14,51,17,52,19,55,20)),c(9,2,P(45,11,50,12,50,14,55,15)),c(8,2,P(43,7,46,7,49,9,51,10)),c(7,2,P(36,4,38,4,39,4,43,5)),c(16,3,P(58,19,50,16,54,6,40,3)),a=1,c(41,0,P(2,-2.3,14,1.4,29,-2.4,41,-.5)),c(54,1,P(41,-.5,42,-7,36,-6,36,-9,36,-13,31,-12,30,-15,28,-21,23,-14,20,-21,17,-28,9,-25,8,-20)),c(45,0,P(8,-20,18,-28,20,-13,13,-14,8,-15,11,-10,7,-10,3,-10,4,-6,2,-3)),c(28,4,F(23,-8.4,5.4,4,-.17)),c(15,3,F(23,-8.4,3.1,2,-.17)),c(13,2,P(4,-3,9,-4,10,-8,15,-9)),c(11,2,P(6,-2,10,-2,13,-3,17,-5.7)),c(10,2,P(9,-9,14,-10,14,-13,18,-13)),c(12,2,P(18,-3,24,-2,27,-4,31,-3)),c(9,2,P(27,-4,32,-4,34,-3,39,-2)),c(7,2,P(30,-7,33,-7,34,-6,38,-5)),c(6,2,P(29,-10,31,-10,32,-10,34,-9)),c(7,2,P(24,-14,26,-14,29,-13,31,-12)),c(17,3,P(38,-3,33,-13,25,-12,19,-18)),a=2,c(26,6,P(.9,5,4,15,15,20,14,14,13,12,10,13,11,15)),c(22,5,P(.18,5,3.2,5,.9,1,1.56,-2,1.4,-5,1.3,-10,.13,-13)),c(11,3,P(.15,2,.56,-2,.38,-5,.16,-9)),a=3,c(32,7,P(0,-29,10,-25,-7,-13,1,-7,6,-3,17,-9,23,-8));let l=[e.map(({x:e,y:t})=>[e,t]),r,i].map(e=>[-1,1].flatMap(t=>e.map(([e,n])=>[t*e,n,0])));return l.push(...R(e.length*2)),{slots:e,positions:l}}var B=[`lagoon`,`ember`,`frost`,`gold`,`blue`,`pink`,`violet`],V=[[[.055,1,.62],[.016,.26,1],[.46,.06,1],[1,.32,.034],[1,.047,.067]],[[1,.145,.045],[.98,.034,.32],[.36,.055,1],[1,.61,.12],[.36,.68,1]],[[.39,.75,1],[.043,.31,1],[.4,.15,1],[1,.54,.32],[.13,1,.81]],[[1,.61,.14],[1,.87,.42],[1,.34,.05],[1,.91,.69],[1,.49,.08]],[[.09,.44,1],[.03,.86,1],[.16,.15,1],[.44,.9,1],[1,.62,.18]],[[1,.02,.12],[1,.04,.36],[.84,.02,.19],[1,.24,.45],[1,.75,.53]],[[.54,.08,1],[.94,.04,.86],[.26,.12,1],[.85,.44,1],[.26,.92,1]]],H=[`moth`,`orchid`,`seed`],U=[`mickey`,`castle`,`heart`,`spiral`],W=[...H,...U],ne=[`moth`,...U,`seed`,`orchid`].map(e=>W.indexOf(e));function G(a,o){let{slots:s,positions:c}=z(),l=new Float32Array(a.length+s.length*14);l.set(a);let u=B.indexOf(o.get(`palette`)??``),y=W.indexOf(o.get(`figure`)??``),C=[`lake`,`bank`,`canopy`],w=e(C,o.get(`shot`),()=>C[k],e=>{e>=0&&(k=e),P=M=0}),T=o.get(`drop`)===`1`,ee=o.get(`rest`)===`1`,E=g(0,y),D=E,te=1,O=0,k=g(0,w.index),A=0,j=0,M=0,N=0,P=0,F=0,I=0,L=0,R=10,U=0,G=!1,K=2,re=V[0].map(e=>e.slice()),ie=0,q=0,ae=0,oe=0,se=0,ce=0,le=0,ue=1,de=1,et=0,tt=0,nt=new Float32Array(16),rt=[[38,11.1,23,-8.4],[18,13,24,-12],[16,3,25,-12]];return{data:l,update:function({audio:e,dt:o,settings:C},z,B){let{sensitivity:W,speed:it,hueShift:at,scale:ot}=C,{kick:st,snare:ct,hat:lt}=e.onsets,J=!e.silent&&!ee,Y=o*it;ie+=Y;let X=e=>J?b(e*W):0,Z=(e,t,n)=>x(e,t,1-p(-o/n));ue=Z(ue,+!!J,J?.22:1.6),ae=Z(ae,X((e.bands.bass+e.bands.sub)*.6),.21),oe=Z(oe,X((e.bands.mid+e.bands.lowMid)*.8),.16);let ut=e.spectrum({fftSize:2048,smoothing:.64}),dt=0,en=0;for(let n=0;n<16;n++){let i=t(70*1.35**n,e.sampleRate,ut.length),a=t(70*1.35**(n+1),e.sampleRate,ut.length),o=r(ut,i,g(i+1,a))/255;nt[n]=Z(nt[n],X(o*1.38),.052),n>=4&&n<=12&&(dt+=o,en+=o*(n-4))}le=Z(le,dt>.1?X(en/(dt*6)):0,.25),q*=p(-o/.094),J&&i(e)&&(q=g(q,X(n(e))),n(e)>=.5&&tt++);let tn=J?e.level.rms:0;J?(F=L?Z(F,tn,.3):tn,I=L?Z(I,tn,6):tn,L+=o,R+=o,U=g(0,U-o),F<1.12*I&&(G=!1),!G&&F>1.36*I&&I>.009&&L>4&&(G=!0,R>10&&(U=4))):(U=L=0,G=!1,K=2);let nn=J&&i(e)&&n(e)>=.5,rn=nn&&(e.beat.barKnown?e.beat.downbeat:tt%4==0),an=U>0&&(st.hit&&st.strength>=.75||nn&&st.since<.08);an&&(K=R=U=0),K+=o/g(1.25,4*e.beat.period),T&&J&&(K=.32+.32*d(ie*2.7)),rn&&(N++,P++),(te=_(1,te+Y/3.65))===1&&(E=D),J&&(j+=Y,M+=Y,y<0&&te===1&&!an&&(rn&&(N>=8||j>13)&&j>=9||j>21)&&(O=(O+1)%ne.length,D=ne[O],te=j=N=0),!w.held&&te===1&&(an||rn&&P>=4&&M>5||M>19)&&(k=an?0:[2,0,1,0][A++%4],P=M=0)),ct.hit&&(de*=-1),lt.hit&&(et=(et+3)%11);let on=e.beat.confidence<.3?.31:1,sn=X(lt.envelope**3*_(1,lt.strength))*on,cn=X(st.envelope*_(1,st.strength))*on,ln=X(_(1,ct.strength))*on;se+=Y*(.52*ue+1.68*ae+.5*oe),ce=(ce+Y*(.19+.55*oe))%1;let un=b((1.36-B)*1.25),dn=ot<1?x(.67,1,ot*2-1):1+.058*(ot-1),er=k===1,Q=k===2,tr=g(Q?93:er?112:102,(Q?143:154)*g(1,dn*.975)/B),nr=(er?-.36:Q?.2:0)+.057*d(ie*.16),rr=x(Q?.93:er?.83:.803,Q?.71:.655,un),ir=g(44.2,tr*(.423-.135*un)),ar=(er?.062:Q?-.023:0)*(1-un),or=K<1?b(W)*(1-S((K-.7)/.3)):0;z.set([B,ie,d(nr),f(nr),Q?285:355,Q?16:er?1.6:4,tr,rr,ar,dn,ae,cn+or,f(at*v/180),d(at*v/180)],2);let sr=a.length,$=re,cr=V[u<0?D:u];for(let e=0;e<$.length;e++)for(let t=0;t<3;t++)$[e][t]=Z($[e][t],cr[e][t],L<o*2?.001:.66);let lr=Number(E>=H.length),ur=Number(D>=H.length),dr=0;for(let e of[-1,1]){let t=0,n=0,r=0;for(let i=0;i<s.length;i++){let{bank:a,row:o,t:u,band:g}=s[i],_=c[E][dr],y=c[D][dr++],C=S((te-.049*a-.07*u)/.78),w=x(lr,ur,C),T=1-w,ee=4*C*(1-C),O=x(_[0],y[0],C),k=x(_[1],y[1],C),A=b(h(O)/x(a===1?47:61,32,w)),j=x(Number(E===0),Number(D===0),C),M=.105+(.105+.255*ae)*d(se-A*.98-a*.56)+ee*(a===0?.37:-.43),N=O,P=k,F=x(_[2],y[2],C);a<2&&(N=O*f(M*T),P+=T*A*((1.4+1.6*j)*d(se-.95*A-a*.47)-1.35*ae),P+=ee*(a===0?2.3:-2.3)*A,F+=T*(h(O)*d(M)+(a===1?2:-2))),o===6&&(P+=T*u*(2+3*j)*(le-.5)),a===3&&(N+=e*T*d(4*u+ie)*1.4*d(v*u),P=x(P,(13.5-ir)/dn,T*(1-S(u*2.7))),F+=T*14*(1-u));let I=x(1,.96+.034*ae+.055*q,w);N*=I,P*=I;let L=o===0||o===1,R=o===7,z=o===3||o===5||R,B=o===4||o===6,V=z?$[3]:o===1?$[1]:$[0],H=o===2,U=H?.5+.48*d(v*u):o===0?.28*(1-A):0,W=a===1?$[2]:$[1],ne=H?S((nt[g]-.85*u)*6):0,G=H?(.32+1.3*ne)*(1-.9*q):L?2.36+6*q:B?2.34:2.55,re=(L?q*.32:0)+((L||B)&&(i+et)%11==0?sn*3.4:0),oe=(de>0?A:1-A)-ct.since/.22,it=a<2&&h(oe)<.35?ln*p(-oe*oe*118):0,at=(u-ce)*17,ot=(u-st.since/.28)*9;R&&(G=.035+7*p(-at*at)+13*cn*p(-ot*ot)),o===5&&(G+=6*cn);let lt=a===Math.floor(tt/4)%2&&o===3?q*5:0;if(G=(G+lt)*(L?.089+.911*ue:ue),w>0){let e=.4*d(ie*2.1+i*7.3)+.65*nt[i%nt.length];G=x(G,.08+ue*(1.19+e+3.8*q+cn),w)}let J=G*(1-.88*it)*(1-ee*(L?.16:.86)),Y=0;if(or>0){let t=a===0?0:2,n=O-e*x(rt[E]?.[t]??0,rt[D]?.[t]??0,C),r=k-x(rt[E]?.[t+1]??0,rt[D]?.[t+1]??0,C),i=(m(n*n+r*r)-52*K)*.16;Y=or*((o===4?5:0)+10*p(-i*i))}let X=J*(x(V[0],W[0],U)+re)+6*it*$[4][0],Z=J*(x(V[1],W[1],U)+re)+6*it*$[4][1],ut=J*(x(V[2],W[2],U)+re)+6*it*$[4][2];t+=X+Y,n+=Z+Y*.41,r+=ut+Y*.04,l[sr++]=N*dn,l[sr++]=ir+P*dn,l[sr++]=F*dn,l[sr++]=X+Y,l[sr++]=Z+Y*.41,l[sr++]=ut+Y*.04,l[sr++]=(H?1.26:R?1.92:1.54)*m(dn)}let i=.36/s.length;z.set([t*i,n*i,r*i,0],e<0?16:20)}},camera:w}}var K=async({container:e})=>{let t=await a(e,`disneydroneshow`,{sky:{fs:T,textures:[`noiseMap`,`woods`]},house:{vs:ee,fs:E},leds:{vs:D,fs:te},lake:{fs:O,textures:[`image`,`noiseMap`]},down:{fs:k,textures:[`src`]},up:{fs:A,textures:[`base`,`smallTex`]},film:{fs:j,screen:!0,textures:[`scene`,`glow`]}},24);if(!t.ok)return t.notice;let{gl:n,canvas:r,passes:i,prog:c,ubo:l}=t,{noise:u,woods:d}=M(n),{triangles:f,bulbs:p}=N(),h=G(p,new URLSearchParams(location.search)),v=[];function y(e,t){let r=n.createBuffer();return v.push(r),{buffer:r,vao:i.vertexArray(()=>{n.bindBuffer(n.ARRAY_BUFFER,r),n.bufferData(n.ARRAY_BUFFER,e,t?n.DYNAMIC_DRAW:n.STATIC_DRAW);for(let e=0;e<3;e++)n.enableVertexAttribArray(e),n.vertexAttribPointer(e,e===2?1:3,n.FLOAT,!1,28,12*e),n.vertexAttribDivisor(e,Number(t))}),count:e.length/7}}let b=y(f,!1),x=y(h.data,!0),S=[],C=[],w=[],P=[],F,I;function L(){S.forEach(e=>s(n,e)),C.forEach(e=>n.deleteRenderbuffer(e)),S.length=C.length=w.length=P.length=0}function R(e,t=!1){let i=o(n,Math.ceil(r.width/e),Math.ceil(r.height/e),`rgba16f`);if(S.push(i),t){let e=n.createRenderbuffer();C.push(e),n.bindRenderbuffer(n.RENDERBUFFER,e),n.renderbufferStorage(n.RENDERBUFFER,n.DEPTH_COMPONENT16,i.w,i.h),n.bindFramebuffer(n.FRAMEBUFFER,i.fbo),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.RENDERBUFFER,e),n.bindFramebuffer(n.FRAMEBUFFER,null)}return i}let z=0,B=0,V=0;function H(){L(),F=R(1,!0),I=R(2+z,!0);for(let e=0;e<5;e++){let t=(z===2?3:2)*2**e;w.push(R(t)),e<4&&P.push(R(t))}}function U(e,t){for(let e of[c.sky,c.house,c.leds])i.use(e),n.uniform1f(e.loc(`mirror`),Number(t));if(n.uniform2f(c.leds.loc(`pixels`),e.w,e.h),i.draw(e,c.sky,[u,d]),!t){n.enable(n.SCISSOR_TEST);let t=Math.floor(l.data[9]*e.h);n.scissor(0,t,e.w,e.h-t),i.draw(e,c.lake,[I.tex,u]),n.disable(n.SCISSOR_TEST)}n.enable(n.DEPTH_TEST),n.clear(n.DEPTH_BUFFER_BIT),i.drawInstanced(e,c.house,b.vao,b.count,1),n.depthMask(!1),i.drawInstanced(e,c.leds,x.vao,6,x.count,{additive:!0}),n.depthMask(!0),n.disable(n.DEPTH_TEST)}return t.instance({camera:h.camera,resize(e,t,n){let i=_(n,m(33e5/g(1,e*t)));r.width=g(2,Math.round(e*i)),r.height=g(2,Math.round(t*i)),z=V=B=0,H()},frame(e){e.time>2&&z<2&&(B+=e.dt,++V>=90&&(B/V>.021&&(z++,H()),B=V=0)),l.data[0]=r.width,l.data[1]=r.height,h.update(e,l.data,r.width/r.height),l.upload(),n.bindBuffer(n.ARRAY_BUFFER,x.buffer),n.bufferSubData(n.ARRAY_BUFFER,0,h.data),U(I,!0),U(F,!1);let t=F;i.use(c.down);for(let e of w)n.uniform1f(c.down.loc(`threshold`),t===F?.047:0),i.draw(e,c.down,[t.tex]),t=e;for(let e=P.length-1;e>=0;e--)i.draw(P[e],c.up,[w[e].tex,t.tex]),t=P[e];i.draw(null,c.film,[F.tex,t.tex])},dispose(){L(),n.deleteTexture(u),n.deleteTexture(d),v.forEach(e=>n.deleteBuffer(e))}})};u(`figure`,`Figure`,W),u(`palette`,`Colors`,B),l(`rest`,`Resting drones`,{help:`Keep the drones calm, as in a silent moment.`});export{K as default};