import{a as e,i as t,n,r}from"./audio-CgCPTcQb.js";import{a as i,n as a,r as o,t as s}from"./webgl2-Ddm7xMPO.js";var{sin:c,cos:l,exp:u,sqrt:d,abs:f,max:p,min:m,PI:h}=Math,g=2*h,_=e=>m(1,p(0,e)),v=(e,t,n)=>e+(t-e)*n;function ee(e){return e=_(e),e*e*(3-2*e)}function y(){let e=481516;return()=>(e=Math.imul(e,1664525)+0x3c6ef35f>>>0)/4294967296}var b=`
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
`,te=s+b+`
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
`,x=b+`
layout(location=0) in vec3 position;
layout(location=1) in vec3 colour;
layout(location=2) in float glass;
out vec3 light;
void main(){
  gl_Position = project(position);
  light = colour*(1.+u.fx.y*.48) + glass*wing(position.x);
}
`,ne=`
in vec3 light;
out vec4 fragColor;
void main(){fragColor=vec4(light,1.);}
`,S=b+`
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
`,C=`
in vec2 uv;
in vec3 light;
out vec4 fragColor;
void main(){
  float d = dot(uv,uv);
  float profile = exp(-1.6*d)+.084*exp(-.235*d);
  fragColor=vec4(light*profile,0.);
}
`,w=s+b+`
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
`,T=s+`
uniform sampler2D src;
uniform float threshold;
void main(){
  vec2 d=1./vec2(textureSize(src,0)), e=vec2(d.x,-d.y);
  vec3 c=texture(src,vUv).rgb*.5+.125*(texture(src,vUv+d).rgb+texture(src,vUv-d).rgb+
    texture(src,vUv+e).rgb+texture(src,vUv-e).rgb);
  fragColor=vec4(max(c-threshold,0.),1.);
}
`,re=s+`
uniform sampler2D base;
uniform sampler2D smallTex;
void main(){
  vec2 d=.72/vec2(textureSize(smallTex,0)), e=vec2(d.x,-d.y);
  vec3 b=texture(smallTex,vUv+d).rgb+texture(smallTex,vUv-d).rgb+
    texture(smallTex,vUv+e).rgb+texture(smallTex,vUv-e).rgb;
  fragColor=vec4(texture(base,vUv).rgb+.235*b,1.);
}
`,E=s+b+`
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
`;function ie(e){let t=y();function n(t,n,r){let i=e.createTexture();return e.bindTexture(e.TEXTURE_2D,i),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,t,n,0,e.RGBA,e.UNSIGNED_BYTE,r),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.generateMipmap(e.TEXTURE_2D),i}let r=n(256,256,Uint8Array.from({length:262144},()=>t()*256)),i=4096,a=document.createElement(`canvas`);a.width=i,a.height=400;let o=a.getContext(`2d`);o.globalCompositeOperation=`lighter`;for(let e=0;e<3;e++){o.fillStyle=[`red`,`lime`,`blue`][e];for(let n=0;n<385;n++){let n=t()*i,r=t()<.072,a=(r?112:43)*t()+28,s=(2-e)*44+17*c(n*.015+e)+a*(.4+.67*f(c(n/660))),u=r?7+t()*9:19+t()*32;o.fillRect(n-u*.48,0,u*.96,s*.72),o.beginPath(),o.ellipse(n,s*.63,u,s*.36,0,0,g),o.fill();for(let e=0;e<62;e++){let e=t()*g,r=t()*6+1,i=n+(u+9*t())*l(e),a=s*(.63+.36*c(e))+t()*11;for(let e=0;e<3;e++)o.fillRect(i+t()*9-4,a+t()*10-4,2,2);o.beginPath(),o.arc(i,a,r,0,g),o.fill()}}}let s=n(i,400,new Uint8Array(o.getImageData(0,0,i,400).data.buffer));return e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),a.width=a.height=0,{noise:r,woods:s}}function D(){let e=y(),t=[],n=[],r=[.004,.004,.009],i=[.28,.091,.022];function a(e,n,r,i,a,o=0){for(let s of[e,n,r,e,r,i])t.push(...s,...a,o)}function o(e,t,n,r,i,o){a([e,n,i],[t,n,i],[t,r,i],[e,r,i],o)}function s(e,t,r,i,a=1){n.push(e,t,r,4*a,1.43*a,.36*a,i)}for(let t=0;t<480;t++){let t=e()*260-130,r=e()**4;n.push(t,.7+e()**2*3,-28-e()*12,r,.25*r,.1*r,.56+e()*.65)}o(-150,150,0,1.05,23,r),o(-150,150,.9,1,23.1,[.078,.027,.014]);for(let e=-18;e<=18;e++){if(f(e)<5)continue;let t=e*7.4;o(t-.09,t+.09,1,2.4,23.1,r),s(t,2.38,23.2,1.23);for(let e=-4;e<=4;e++)s(t+e*.76,1.08,23.2,.62,.18/(1+e*e*.35))}o(-31,31,0,2.7,25,r),o(-30,30,2.56,2.69,25.1,i),o(-31,31,.27,.39,25.1,[.09,.035,.01]);for(let t=-16;t<=16;t++){let n=t*1.78,i=.018+.26*e()**2,u=[i,i*.31,i*.062];o(n-.59,n+.59,.73,1.66,25.12,u);for(let e=0;e<8;e++){let t=e*h/8,r=(e+1)*h/8;a([n+.59*l(t),1.66,25.12],[n+.59*l(r),1.66,25.12],[n+.59*l(r),1.66+.6*c(r),25.12],[n+.59*l(t),1.66+.6*c(t),25.12],u)}o(n-.053,n+.053,.73,2.26,25.2,r),t%2==0&&s(n+.86,2.55,25.35,.93,.6)}for(let t=-3;t<=3;t++){let n=Math.sign(t),o=f(t),u=t*7.42,d=14+.86*o,p=[9.4,8.2,6.3,4.4][o],m=[9.5,8,7.5,7.4][o],g=24-o*4;function _(e,t,r=0){let i=h*e,a=l(t*1.55);return[u+m*a*l(i)-n*t*t*3.1,2.7+p*c(t*1.55),d+(8-o*.83)*a*c(i)+r]}for(let t=0;t<g;t++)for(let n=0;n<8;n++){let o=t/g,l=(t+1)/g,u=n/8,d=(n+1)/8,f=(.008+.17*e()**2)*(1-u)**2,p=(.024+.085*e())*(.24+u)*(.16+.96*c(o*h)**6);a(_(o,u),_(l,u),_(l,d),_(o,d),[f+.005,f*.35+.011,.024],p),a(_(o,u,.05),_(o+.009,u,.05),_(o+.009,d,.05),_(o,d,.05),r),t%2==0&&a(_(o,u,.09),_(o+.004,u,.09),_(o+.004,d,.09),_(o,d,.09),i,.13),a(_(o,u,.1),_(l,u,.1),_(l,u+.012,.1),_(o,u+.012,.1),n===0?i:r,.024),t%3==0&&n%2==0&&s(..._(o,u,.22),.77,.52)}}for(let e=0;e<64;e++){let t=g*e/64;s(2.16*l(t),12.92+.19*c(t),14+2.16*c(t),.83,.56)}s(0,12.76,14,3.5,2);for(let t=-55;t<=55;t++){let n=t*.55,r=.29+e()**2*.63*(.5+.5*l(t*.51));o(n-.38,n+.38,.12,r,25.9,[.002,.003,.006]),t%6==0&&s(n,.43,26,.76,.35)}return{triangles:new Float32Array(t),bulbs:n}}function O(...e){let t=[[e[0],e[1]]],n=[0],r=0;for(let i=0;i+7<e.length;i+=6)for(let a=1;a<=64;a++){let o=a/64,s=1-o,c=t=>s*s*s*e[t]+3*s*o*(s*e[t+2]+o*e[t+4])+o*o*o*e[t+6],l=c(i),u=c(i+1),d=t[t.length-1];r+=Math.hypot(l-d[0],u-d[1]),n.push(r),t.push([l,u])}return e=>{let i=e*r,a=1;for(;a<n.length-1&&n[a]<i;)a++;let o=t[a-1],s=t[a],c=(i-n[a-1])/(n[a]-n[a-1]);return[v(o[0],s[0],c),v(o[1],s[1],c)]}}function k(e,t,n,r,i=0){return a=>{let o=n*l(a*g),s=r*c(a*g);return[e+o*l(i)-s*c(i),t+o*c(i)+s*l(i)]}}function A(){return[O(2,2,5,22,18,28,29,24,35,21,32,14,27,10,36,15,45,13,51,9),O(51,9,59,3,50,-6,39,-6,27,-6,20,-2,14,1,10,3,7,2,3,1),O(5,4,12,22,25,26,29,20,32,15,23,10,16,6),k(18,13,6.6,3.7,.76),k(18,13,3.8,1.52,.76),O(6,3,10,9,11,15,19,19),O(11,4,20,5,26,9,35,10),O(5,8,7,19,12,22,17,23),O(28,6,36,9,41,9,46,8),O(34,4,41,6,46,5,49,5),O(37,1,43,3,46,2,48,2),O(38,-2,42,-2,45,-1,48,0),O(18,2,26,3,32,2,38,3),O(4,-1,12,-1,19,-7,31,-8,39,-9,41,-14,37,-17),O(37,-17,26,-25,19,-13,15,-16,11,-20,17,-24,8,-25,4,-26,3,-23,.1,-23),O(.1,-23,5,-19,1,-17,5,-12,8,-9,11,-11,11,-7,11,-5,6,-3,3,-3),k(24,-12,6.8,3,-.25),k(24,-12,3.2,1.38,-.25),O(12,-5,19,-8,20,-8,24,-8),O(14,-12,17,-15,21,-16,25,-17),O(24,-17,26,-18,31,-18,35,-16),O(11,-9,12,-14,7,-15,7,-21),O(2,-6,7,-8,3,-12,2,-14),O(30,-10,33,-10,36,-11,36,-12),O(31,-13,33,-14,35,-14,36,-13),O(8,-16,11,-20,11,-22,7,-23),O(5,-5,8,-7,8,-11,3,-18),O(.2,24,6,19,4,12,1,6),O(.2,5,6,4,6,-3,.2,-6),O(.2,3,3,2,3,-2,.2,-3),O(0,-29,-7,-17,12,-14,2,-4,2,7,11,10,18,13)]}function j(){return[O(1,-13,5,4,15,25,34,23,47,22,49,12,45,6),O(45,6,39,-3,24,0,25,10,26,20,39,19,40,12,41,6,34,4,31,9),O(3,-9,11,8,17,24,37,21),k(16,3,7.2,3.3,1.04),k(16,3,4,1.46,1.04),O(5,-12,10,-9,17,-6,22,3),O(12,-9,22,-6,23,5,24,12),O(16,11,24,19,27,20,30,19),O(40,20,45,18,45,13,44,10),O(41,15,42,12,42,9,38,6),O(43,7,39,2,35,3,33,3),O(32,3,28,6,26,8,27,11),O(29,9,30,16,38,16,37,10),O(2,-16,19,1,39,-13,57,3),O(57,3,50,-12,43,-17,28,-19,17,-21,14,-20,10,-22,7,-24,3,-23,1,-21),O(1,-21,14,-13,40,-21,53,-1),k(25,-12,7,2.95,.11),k(25,-12,3.4,1.25,.11),O(5,-16,10,-13,13,-13,17,-12),O(6,-18,12,-15,15,-15,19,-15),O(13,-11,19,-8,21,-8,25,-8),O(25,-8,33,-8,36,-8,40,-7),O(33,-11,38,-11,41,-9,45,-7),O(34,-13,39,-13,42,-11,43,-10),O(30,-16,34,-16,36,-15,39,-14),O(21,-18,24,-17,27,-17,29,-17),O(37,-9,43,-6,50,-5,55,1),O(.2,23,8,14,5,5,.3,1),O(.1,19,3,14,3,8,.1,5),O(.1,-1,.6,-6,.7,-10,.2,-14),O(.1,-29,1,-19,4,-9,12,-5,15,0,14,1,16,3)]}function M(){let e=[],t=A(),n=j(),r=[],i=[],a=0,o=0,s=0;function c(c,l,u){for(let d=0;d<c;d++){let f=(d+.5)/c,[p,m]=u(f);e.push({x:p,y:m,bank:a,row:l,t:f,band:o}),r.push(t[s](f)),i.push(n[s](f))}s++,l===2&&o++}return c(63,0,O(1.7,1.7,18,16,43,24.5,59,24,62,24,63,22,61,20)),c(79,1,O(61,20,54,14,58,11,52,10,48,9,52,5,46,5,42,5,45,1,39,1,25,-.2,14,3,2,-1)),c(40,2,O(8,5,28,17,45,21,58,22)),c(28,4,k(38,11.1,5.6,3.85,.29)),c(15,3,k(38,11.1,3.1,1.95,.29)),c(21,2,O(5,1.6,15,7,23,7,30,10.6)),c(23,2,O(9,1.6,18,3.8,27,3,36,5.5)),c(15,2,O(22,9.3,29,12,29,14,35,16.3)),c(10,2,O(44.5,14,51,17,52,19,55,20)),c(9,2,O(45,11,50,12,50,14,55,15)),c(8,2,O(43,7,46,7,49,9,51,10)),c(7,2,O(36,4,38,4,39,4,43,5)),c(16,3,O(58,19,50,16,54,6,40,3)),a=1,c(41,0,O(2,-2.3,14,1.4,29,-2.4,41,-.5)),c(54,1,O(41,-.5,42,-7,36,-6,36,-9,36,-13,31,-12,30,-15,28,-21,23,-14,20,-21,17,-28,9,-25,8,-20)),c(45,0,O(8,-20,18,-28,20,-13,13,-14,8,-15,11,-10,7,-10,3,-10,4,-6,2,-3)),c(28,4,k(23,-8.4,5.4,4,-.17)),c(15,3,k(23,-8.4,3.1,2,-.17)),c(13,2,O(4,-3,9,-4,10,-8,15,-9)),c(11,2,O(6,-2,10,-2,13,-3,17,-5.7)),c(10,2,O(9,-9,14,-10,14,-13,18,-13)),c(12,2,O(18,-3,24,-2,27,-4,31,-3)),c(9,2,O(27,-4,32,-4,34,-3,39,-2)),c(7,2,O(30,-7,33,-7,34,-6,38,-5)),c(6,2,O(29,-10,31,-10,32,-10,34,-9)),c(7,2,O(24,-14,26,-14,29,-13,31,-12)),c(17,3,O(38,-3,33,-13,25,-12,19,-18)),a=2,c(26,6,O(.9,5,4,15,15,20,14,14,13,12,10,13,11,15)),c(22,5,O(.18,5,3.2,5,.9,1,1.56,-2,1.4,-5,1.3,-10,.13,-13)),c(11,3,O(.15,2,.56,-2,.38,-5,.16,-9)),a=3,c(32,7,O(0,-29,10,-25,-7,-13,1,-7,6,-3,17,-9,23,-8)),{slots:e,positions:[e.map(({x:e,y:t})=>[e,t]),r,i]}}var N=[[[.055,1,.62],[.016,.26,1],[.46,.06,1],[1,.32,.034],[1,.047,.067]],[[1,.145,.045],[.98,.034,.32],[.36,.055,1],[1,.61,.12],[.36,.68,1]],[[.39,.75,1],[.043,.31,1],[.4,.15,1],[1,.54,.32],[.13,1,.81]]];function P(i,a){let{slots:o,positions:s}=M(),g=new Float32Array(i.length+o.length*14);g.set(i);let y=[`lagoon`,`ember`,`frost`].indexOf(a.get(`palette`)??``),b=[`moth`,`orchid`,`seed`].indexOf(a.get(`figure`)??``),te=[`lake`,`bank`,`canopy`].indexOf(a.get(`shot`)??``),x=a.get(`drop`)===`1`,ne=a.get(`rest`)===`1`,S=p(0,b),C=S,w=0,T=1,re=0,E=p(0,te),ie=0,D=0,O=0,k=0,A=0,j=0,P=0,F=0,I=10,L=0,R=!1,z=2,ae=N[0].map(e=>e.slice()),B=0,V=0,H=0,U=0,oe=0,se=0,ce=0,le=1,ue=1,de=0,fe=0,pe=new Float32Array(16),me=[[38,11.1,23,-8.4],[18,13,24,-12],[16,3,25,-12]];function he({audio:a,dt:M,settings:he},ge,W){let{sensitivity:_e,speed:ve,hueShift:ye,scale:be}=he,{kick:xe,snare:Se,hat:G}=a.onsets,K=!a.silent&&!ne,q=M*ve;B+=q;let J=e=>K?_(e*_e):0,Y=(e,t,n)=>v(e,t,1-u(-M/n));le=Y(le,+!!K,K?.22:1.6),H=Y(H,J((a.bands.bass+a.bands.sub)*.6),.21),U=Y(U,J((a.bands.mid+a.bands.lowMid)*.8),.16);let Ce=a.spectrum({fftSize:2048,smoothing:.64}),we=0,Te=0;for(let t=0;t<16;t++){let r=e(70*1.35**t,a.sampleRate,Ce.length),i=e(70*1.35**(t+1),a.sampleRate,Ce.length),o=n(Ce,r,p(r+1,i))/255;pe[t]=Y(pe[t],J(o*1.38),.052),t>=4&&t<=12&&(we+=o,Te+=o*(t-4))}ce=Y(ce,we>.1?J(Te/(we*6)):0,.25),V*=u(-M/.094),K&&r(a)&&(V=p(V,J(t(a))),t(a)>=.5&&fe++);let Ee=K?a.level.rms:0;K?(j=F?Y(j,Ee,.3):Ee,P=F?Y(P,Ee,6):Ee,F+=M,I+=M,L=p(0,L-M),j<1.12*P&&(R=!1),!R&&j>1.36*P&&P>.009&&F>4&&(R=!0,I>10&&(L=4))):(L=F=0,R=!1,z=2);let De=K&&r(a)&&t(a)>=.5,Oe=De&&(a.beat.barKnown?a.beat.downbeat:fe%4==0),ke=L>0&&(xe.hit&&xe.strength>=.75||De&&xe.since<.08);if(ke&&(z=I=L=0),z+=M/p(1.25,4*a.beat.period),x&&K&&(z=.32+.32*c(B*2.7)),Oe&&(k++,A++),T=m(1,T+q/3.65),T===1&&(S=C),K){if(D+=q,O+=q,b<0&&T===1&&!ke&&(Oe&&(k>=8||D>13)&&D>=9||D>21)){if(S===1){let e=H>.72&&U>.42&&w===0&&re===0;C=w===2||e?0:2,re=Number(e)}else w=S,C=1;T=D=k=0}te<0&&T===1&&(ke||Oe&&A>=4&&O>5||O>19)&&(E=ke?0:[2,0,1,0][ie++%4],A=O=0)}Se.hit&&(ue*=-1),G.hit&&(de=(de+3)%11);let Ae=a.beat.confidence<.3?.31:1,je=J(G.envelope**3*m(1,G.strength))*Ae,Me=J(xe.envelope*m(1,xe.strength))*Ae,Ne=J(m(1,Se.strength))*Ae;oe+=q*(.52*le+1.68*H+.5*U),se=(se+q*(.19+.55*U))%1;let Pe=_((1.36-W)*1.25),X=be<1?v(.67,1,be*2-1):1+.058*(be-1),Fe=E===1,Z=E===2,Ie=p(Z?93:Fe?112:102,(Z?143:154)*p(1,X*.975)/W),Le=(Fe?-.36:Z?.2:0)+.057*c(B*.16),Re=v(Z?.93:Fe?.83:.803,Z?.71:.655,Pe),ze=p(44.2,Ie*(.423-.135*Pe)),Be=(Fe?.062:Z?-.023:0)*(1-Pe),Ve=z<1?_(_e)*(1-ee((z-.7)/.3)):0;ge.set([W,B,c(Le),l(Le),Z?285:355,Z?16:Fe?1.6:4,Ie,Re,Be,X,H,Me+Ve,l(ye*h/180),c(ye*h/180)],2);let Q=i.length,$=ae,He=N[y<0?C:y];for(let e=0;e<$.length;e++)for(let t=0;t<3;t++)$[e][t]=Y($[e][t],He[e][t],F<M*2?.001:.66);for(let e of[-1,1]){let t=0,n=0,r=0;for(let i=0;i<o.length;i++){let{bank:a,row:p,t:m,band:y}=o[i],b=s[S][i],te=s[C][i],x=ee((T-.049*a-.07*m)/.78),ne=4*x*(1-x),w=v(b[0],te[0],x),re=v(b[1],te[1],x),E=_(w/(a===1?47:61)),ie=v(Number(S===0),Number(C===0),x),D=.105+(.105+.255*H)*c(oe-E*.98-a*.56)+ne*(a===0?.37:-.43),O=w,k=re,A=0;a<2&&(O=w*l(D),k+=E*((1.4+1.6*ie)*c(oe-.95*E-a*.47)-1.35*H),k+=ne*(a===0?2.3:-2.3)*E,A=w*c(D)+(a===1?2:-2)),p===6&&(k+=m*(2+3*ie)*(ce-.5)),a===3&&(O+=c(4*m+B)*1.4*c(h*m),k=v((13.5-ze)/X,k,ee(m*2.7)),A=14*(1-m));let j=p===0||p===1,M=p===7,N=p===3||p===5||M,P=p===4||p===6,F=N?$[3]:p===1?$[1]:$[0],I=p===2,L=I?.5+.48*c(h*m):p===0?.28*(1-E):0,R=a===1?$[2]:$[1],ae=I?ee((pe[y]-.85*m)*6):0,U=I?(.32+1.3*ae)*(1-.9*V):j?2.36+6*V:P?2.34:2.55,he=(j?V*.32:0)+((j||P)&&(i+de)%11==0?je*3.4:0),ge=(ue>0?E:1-E)-Se.since/.22,W=a<2&&f(ge)<.35?Ne*u(-ge*ge*118):0,_e=(m-se)*17,ve=(m-xe.since/.28)*9;M&&(U=.035+7*u(-_e*_e)+13*Me*u(-ve*ve)),p===5&&(U+=6*Me);let ye=a===Math.floor(fe/4)%2&&p===3?V*5:0;U=(U+ye)*(j?.089+.911*le:le);let be=U*(1-.88*W)*(1-ne*(j?.16:.86)),G=0;if(Ve>0){let e=a===0?0:2,t=w-v(me[S][e],me[C][e],x),n=re-v(me[S][e+1],me[C][e+1],x),r=(d(t*t+n*n)-52*z)*.16;G=Ve*((p===4?5:0)+10*u(-r*r))}let K=be*(v(F[0],R[0],L)+he)+6*W*$[4][0],q=be*(v(F[1],R[1],L)+he)+6*W*$[4][1],J=be*(v(F[2],R[2],L)+he)+6*W*$[4][2];t+=K+G,n+=q+G*.41,r+=J+G*.04,g[Q++]=e*O*X,g[Q++]=ze+k*X,g[Q++]=A*X,g[Q++]=K+G,g[Q++]=q+G*.41,g[Q++]=J+G*.04,g[Q++]=(I?1.26:M?1.92:1.54)*d(X)}let i=.36/o.length;ge.set([t*i,n*i,r*i,0],e<0?16:20)}}return{data:g,update:he}}var F=async({container:e})=>{let t=await i(e,`disneydroneshow`,{sky:{fs:te,textures:[`noiseMap`,`woods`]},house:{vs:x,fs:ne},leds:{vs:S,fs:C},lake:{fs:w,textures:[`image`,`noiseMap`]},down:{fs:T,textures:[`src`]},up:{fs:re,textures:[`base`,`smallTex`]},film:{fs:E,screen:!0,textures:[`scene`,`glow`]}},24);if(!t.ok)return t.notice;let{gl:n,canvas:r,passes:s,prog:c,ubo:l}=t,{noise:u,woods:f}=ie(n),{triangles:h,bulbs:g}=D(),_=P(g,new URLSearchParams(location.search)),v=[];function ee(e,t){let r=n.createBuffer();return v.push(r),{buffer:r,vao:s.vertexArray(()=>{n.bindBuffer(n.ARRAY_BUFFER,r),n.bufferData(n.ARRAY_BUFFER,e,t?n.DYNAMIC_DRAW:n.STATIC_DRAW);for(let e=0;e<3;e++)n.enableVertexAttribArray(e),n.vertexAttribPointer(e,e===2?1:3,n.FLOAT,!1,28,12*e),n.vertexAttribDivisor(e,Number(t))}),count:e.length/7}}let y=ee(h,!1),b=ee(_.data,!0),O=[],k=[],A=[],j=[],M,N;function F(){O.forEach(e=>o(n,e)),k.forEach(e=>n.deleteRenderbuffer(e)),O.length=k.length=A.length=j.length=0}function I(e,t=!1){let i=a(n,Math.ceil(r.width/e),Math.ceil(r.height/e),`rgba16f`);if(O.push(i),t){let e=n.createRenderbuffer();k.push(e),n.bindRenderbuffer(n.RENDERBUFFER,e),n.renderbufferStorage(n.RENDERBUFFER,n.DEPTH_COMPONENT16,i.w,i.h),n.bindFramebuffer(n.FRAMEBUFFER,i.fbo),n.framebufferRenderbuffer(n.FRAMEBUFFER,n.DEPTH_ATTACHMENT,n.RENDERBUFFER,e),n.bindFramebuffer(n.FRAMEBUFFER,null)}return i}let L=0,R=0,z=0;function ae(){F(),M=I(1,!0),N=I(2+L,!0);for(let e=0;e<5;e++){let t=(L===2?3:2)*2**e;A.push(I(t)),e<4&&j.push(I(t))}}function B(e,t){for(let e of[c.sky,c.house,c.leds])s.use(e),n.uniform1f(e.loc(`mirror`),Number(t));if(n.uniform2f(c.leds.loc(`pixels`),e.w,e.h),s.draw(e,c.sky,[u,f]),!t){n.enable(n.SCISSOR_TEST);let t=Math.floor(l.data[9]*e.h);n.scissor(0,t,e.w,e.h-t),s.draw(e,c.lake,[N.tex,u]),n.disable(n.SCISSOR_TEST)}n.enable(n.DEPTH_TEST),n.clear(n.DEPTH_BUFFER_BIT),s.drawInstanced(e,c.house,y.vao,y.count,1),n.depthMask(!1),s.drawInstanced(e,c.leds,b.vao,6,b.count,{additive:!0}),n.depthMask(!0),n.disable(n.DEPTH_TEST)}return t.instance({resize(e,t,n){let i=m(n,d(33e5/p(1,e*t)));r.width=p(2,Math.round(e*i)),r.height=p(2,Math.round(t*i)),L=z=R=0,ae()},frame(e){e.time>2&&L<2&&(R+=e.dt,++z>=90&&(R/z>.021&&(L++,ae()),R=z=0)),l.data[0]=r.width,l.data[1]=r.height,_.update(e,l.data,r.width/r.height),l.upload(),n.bindBuffer(n.ARRAY_BUFFER,b.buffer),n.bufferSubData(n.ARRAY_BUFFER,0,_.data),B(N,!0),B(M,!1);let t=M;s.use(c.down);for(let e of A)n.uniform1f(c.down.loc(`threshold`),t===M?.047:0),s.draw(e,c.down,[t.tex]),t=e;for(let e=j.length-1;e>=0;e--)s.draw(j[e],c.up,[A[e].tex,t.tex]),t=j[e];s.draw(null,c.film,[M.tex,t.tex])},dispose(){F(),n.deleteTexture(u),n.deleteTexture(f),v.forEach(e=>n.deleteBuffer(e))}})};export{F as default};