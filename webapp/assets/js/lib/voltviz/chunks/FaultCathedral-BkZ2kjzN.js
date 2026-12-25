import{a as e,i as t,n,r,t as i}from"./webgl2-dIQP40bx.js";import{a,i as o,n as s,o as c,r as l,t as u}from"./film-qzTn23sL.js";import{t as d}from"./shots-j3XGsknx.js";import{i as f,n as p,o as m,t as h}from"./score-DsLvD03Q.js";import{a as g,i as _,r as v,t as y}from"./mesh-CYj6Sb1A.js";var b=[[1,.92,.45],[1,.76,.35],[.9,.69,.31],[.8,.61,.28],[.7,.55,.25]];function ee(e,t){let n=e.createRenderbuffer();return e.bindRenderbuffer(e.RENDERBUFFER,n),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,t.w,t.h),e.bindFramebuffer(e.FRAMEBUFFER,t.fbo),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,n),n}function x(e,t,n){let r=[];function i(t,n){let i=e.createBuffer();e.bindBuffer(t,i),e.bufferData(t,n,e.STATIC_DRAW),r.push(i)}let a=t.vertexArray(()=>{[n.pos,n.nrm].forEach((t,n)=>{i(e.ARRAY_BUFFER,new Float32Array(t)),e.vertexAttribPointer(n,4,e.FLOAT,!1,0,0),e.enableVertexAttribArray(n)}),i(e.ELEMENT_ARRAY_BUFFER,new Uint32Array(n.idx))}),o=n.idx.length;return{draw(t=1){e.bindVertexArray(a),e.drawElementsInstanced(e.TRIANGLES,o,e.UNSIGNED_INT,0,t),e.bindVertexArray(null)},dispose(){for(let t of r)e.deleteBuffer(t)}}}function S(e,t,i,a,o,c,l){let[u,d,f]=b[l],p=Math.min(c,Math.sqrt(2073600/Math.max(1,a*o)))*u,m=e.canvas.width=Math.max(2,Math.round(a*p)),h=e.canvas.height=Math.max(2,Math.round(o*p)),g=s(e,t,i,m,h),_=t=>n(e,Math.ceil(m*t),Math.ceil(h*t),`rgba16f`),v=_(d),y=ee(e,v),x=_(d),S=_(f),C=[_(1),_(1)];return{scene:v,haze:S,finish(e,n=!1){t.draw(x,i.air,[v.tex,S.tex]);let r=C[e&1];t.draw(r,i.taa,[x.tex,C[1-(e&1)].tex]),g.render(r,n)},dispose(){g.dispose();for(let t of[v,x,S,...C])r(e,t);e.deleteRenderbuffer(y)}}}function C(){let e=new y,t=[],n=7463,r=()=>(n=Math.imul(1664525,n)+0x3c6ef35f>>>0)/4294967296,i=()=>2*r()-1;function a(t,n,r,i,a){let o=_(v(g(n,t),g(r,t))),s=e.vertices;for(let s of[t,n,r])e.pos.push(...s,i),e.nrm.push(...o,a);e.idx.push(s,s+1,s+2)}function o(e,t,n,r=3){if(!r)return[e,t];let a=t[0]-e[0],s=t[1]-e[1],c=n*i(),l=[e[0]+a*.5-s*c,e[1]+s*.5+a*c];return[...o(e,l,n,r-1).slice(0,-1),...o(l,t,n,r-1)]}let s=Array.from({length:5},(e,t)=>[-27,-16,-10,-5.3,0,5.3,10,16,27].map((e,n)=>[e+i()*(n===4?.74:1.15),t===0?-.75:t===4?34:t*8+1.6*i()])),c=s.slice(1).map((e,t)=>e.map((e,n)=>o(s[t][n],e,n===4?.1:.014,n===4?5:3))),l=s.map(e=>e.slice(1).map((t,n)=>o(e[n],t,.018)));for(let e=0;e<4;e++)for(let n=0;n<8;n++){let o=[l[e][n],c[e][n+1],[...l[e+1][n]].reverse(),[...c[e][n]].reverse()].flatMap(e=>e.slice(0,-1)),u=[s[e][n],s[e][n+1],s[e+1][n],s[e+1][n+1]],[d,f]=[0,1].map(e=>u.reduce((t,n)=>t+n[e],0)/4),p=t.length;t.push([d,f]);let m=1.35+r()*.65,h=i()*.07,g=o.map(([e,t])=>{let n=d-e,a=f-t,o=Math.abs(e)<2,s=(r,i)=>[e+n*r,t+a*r,i],c=m+h*n+i()*.024,l=o?Math.min(1,(4.8-Math.abs(a))*.42):0,u=Math.max(0,l)*(.76+.2*Math.sin(t*7)+.1*i());return[s(.002,0),s(.007+.013*u,c*(.88-.57*u)),s(.013+r()*.012+.121*u,c-.047-u*(.21+.23*r())),s(.026+r()*.016+.171*u,c)]});for(let e=0;e<g.length;e++){let t=g[e],n=g[(e+1)%g.length];a([d,f,m],t[3],n[3],1,p),a([d,f,0],n[0],t[0],2,p);for(let e=0;e<3;e++)a(t[e],n[e],t[e+1],2,p),a(n[e],n[e+1],t[e+1],2,p)}}for(let t of[-1,1]){e.box([t*18.5,16,-2.2],[22,38,1.4],0,4),e.box([t*24,16,29],[2,34,63],0,4);let n=t*9.8;for(let[t,r,i]of[[.28,3.25,.56],[.79,2.92,.46],[1.12,2.7,.2],[23.65,2.72,.6],[24.36,3.18,.82],[28.4,3.58,7.3]])e.box([n,t,4.3],[r,i,r],.045,4,.52);for(let t=0;t<5;t++)e.box([n,1.22+4.43*(t+.5),4.3],[2.4,4.43,2.4],.05,4,t*.23);for(let t of[-.97,.97])e.box([n+t,12.31,5.51],[.18,22.18,.11],.021,4);for(let n=0;n<7;n++){let i=6.6+8*n,a=t*16;for(let[t,n,o]of[[.35,4.65,.7],[.88,4.25,.36],[1.32,3.9,.54],[25.9,3.85,.8],[26.65,4.3,.7],[27.6,4.9,1.2],[30.1,5.3,4]])e.box([a,t,i],[n,o,n],.065,4,r());for(let t=0;t<5;t++)e.box([a,1.59+(t+.5)*4.79,i],[3.4,4.79,3.4],.066,4,r());e.box([a,29.8,i+4],[4.1,4.2,8],.08,4),e.box([t*21,2.92,i],[5,5.85,8],.045,4),e.box([t*20.7,5.98,i],[5.6,.28,8],.04,3),e.box([t*18.14,7.18,i],[.085,.08,8],0,5);for(let n=0;n<4;n++)e.box([t*18.14,6.65,i+2*n-4],[.052,1.09,.052],0,5)}for(let n=0;n<32;n++){let i=6.12*(n+1)/32;e.box([t*17,i/2,10+n*.38],[2.96,i,.38],.018,3,r())}}for(let t=0;t<7;t++)e.box([0,30.75,t*8+6.6],[48,3.5,3.7],.11,4),e.box([0,32.5,t*8+4],[48,1.2,8],.04,4);e.box([0,16,56],[49,34,2],0,4),e.box([0,-.42,26],[49,.54,60],0,4);for(let t=0;t<20;t++)for(let n=-6;n<=6;n++)e.box([4*n,-.11,t*3+.5],[3.99,.22,2.99],.018,3,r());for(let e=0;e<640;e++){let t=.016+.38*r()**5,n=i()*21,o=1.75+r()**2*(t<.1?11:2.45),s=[n+t*i()*.44,t*(.32+r()),o+t*i()*.5],c=Array.from({length:5},(e,i)=>{let a=i*Math.PI*.4;return[n+t*Math.cos(a),t*(.04+r()*.27),o-t*Math.sin(a)]});for(let t=0;t<5;t++){let n=c[t],r=c[(t+1)%5],i=[n[0],-.02,n[2]],o=[r[0],-.02,r[2]],l=e=>[e[0]*.38+s[0]*.62,s[1]*.86+e[1]*.14,e[2]*.38+s[2]*.62],u=l(n),d=l(r);a(s,u,d,6,e),a(u,n,r,6,e),a(u,r,d,6,e),a(n,i,r,6,e),a(i,o,r,6,e)}}return{mesh:e,pivots:t}}var w={res:1,rres:1,jit:1,cam:1,camR:1,camU:1,camF:1,old:1,oldR:1,oldU:1,oldF:1,colA:1,colB:1,lens:1,fx:1,sun:1,music:1,joint:32,burst:8},T={},E=0,D=`layout(std140) uniform U {
`;for(let[e,t]of Object.entries(w))T[e]=E,E+=t*4,D+=`  vec4 `+e+(t===1?``:`[`+t+`]`)+`;
`;var te=E,O=D+`
} u;

const float NEAR=0.07, FAR=96.0;
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))+.618*u.res.w);}
vec2 plane(vec2 uv){return vec2((2.*uv.x-1.)*u.res.z,1.-2.*uv.y);}
vec3 viewRay(vec2 q){return (q.x*u.camR.xyz+q.y*u.camU.xyz)/u.cam.w+u.camF.xyz;}

// Orthographic projection along the incoming light. z is distance along
// the nave, so a shaft ends at the first piece of masonry it encounters.
vec3 solar(vec3 p){
  return vec3((p.xy-u.sun.xy*p.z)*vec2(1./52.,1./36.)+vec2(.5,.04), (p.z+5.)/64.);
}
`,k=O+`

vec4 project(vec3 p){
  vec3 d=p-u.cam.xyz;
  float z=dot(d,u.camF.xyz);
  vec2 q=vec2(dot(d,u.camR.xyz)/u.res.z,dot(d,u.camU.xyz))*u.cam.w+u.jit.xy*z;
  return vec4(q.x, -q.y, ((FAR+NEAR)*z-2.*NEAR*FAR)/(FAR-NEAR),z);
}

`,A=k+`
layout(location=0) in vec4 pos;
layout(location=1) in vec4 nor;
void pose(out vec3 p,out vec3 n){
  p=pos.xyz; n=nor.xyz;
  if(pos.w<2.5){
    vec4 h=u.joint[int(nor.w)];
    mat2 hinge=mat2(h.z,h.w,-h.w,h.z);
    p.xz=hinge*(p.xz-vec2(h.x,0.7))+vec2(h.x+h.y,.7);
    n.xz=hinge*n.xz;
  }
}
`,ne=A+`
void main(){
  vec3 p,n;
  pose(p,n);
  gl_Position=vec4(solar(p)*2.-1.,1.);
}
`,re=O+`
out vec4 fragColor;
void main(){
  // Stepped overhangs on the outside of the light well. A moving sun
  // projects different parts of the opening onto the receiving surface.
  vec2 q=(gl_FragCoord.xy/u.sun.zw-vec2(.5,.04))*vec2(52.,36.);
  float y=q.y+.14*q.x+u.sun.y*5.+1.3*sin(u.fx.y*1.7);
  float mask=.59*sin(y*1.54+.7*sin(.44*y))+.39*cos(2.26*y)+.14*sin(7.*y);
  float aperture=.024+.51*smoothstep(.23,.89,mask)+.16*smoothstep(.89,1.,sin(1.63*y));
  aperture+=1.17*exp(-sq((y-7.5+.54*mask)/1.44))+.67*exp(-sq((y-21.7)/2.2));
  aperture+=.68*exp(-sq((q.y-3.1)/3.7))+.67*exp(-sq((y-12.4)/.61));
  fragColor=vec4(gl_FragCoord.z,aperture,0.,1.);
}
`,ie=A+`
out vec3 world,normal,local;
flat out vec2 surface;
void main(){
  pose(world,normal);
  local=pos.xyz;
  surface=vec2(pos.w,nor.w);
  gl_Position=project(world);
}
`,j=`
uniform highp sampler2D shadowT;
float visible(vec3 q){
  if(any(greaterThan(abs(q.xy-.5),vec2(.499))))return 0.;
  vec2 m=textureLod(shadowT,q.xy,0.).rg;
  return step(q.z,m.x)*m.y;
}
`,ae=O+j+`
uniform sampler2D stoneT;
in vec3 world,normal,local;
flat in vec2 surface;
out vec4 fragColor;
float irradiance(vec3 p,vec3 n){
  vec3 q=solar(p+n*.115);
  vec2 px=1./vec2(textureSize(shadowT,0));
  q.z-=.0008;
  float sum=0.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)
    sum+=visible(q+vec3(vec2(i,j)*px,0.));
  return sum/9.;
}
void main(){
  vec3 p=world,n=normalize(normal),v=normalize(u.cam.xyz-p);
  float mat=surface.x,id=surface.y;
  bool stone=mat<2.5, floorTile=mat==3.;
  vec3 a=abs(n);
  vec2 uv=a.y>max(a.x,a.z)?local.xz:(a.x>a.z?local.zy:local.xy);
  uv*=stone?.13:.168;
  uv+=fract(id*vec2(.427,.791));
  // Cross two scales of limestone. Different registration on each block
  // keeps the grain fixed to the stone while it turns.
  float grit=texture(stoneT,uv,-.82).g;
  float detail=texture(stoneT,uv*3.1,-.74).g;
  float base=texture(stoneT,uv.yx*.426).r;
  float tone=clamp(.63+(grit-.56)*1.94+(base-.62)*1.11+(detail-.56)*1.49,.08,1.29);
  float shade=.86+.25*fract(id*17.73);
  float albedo=shade*tone*(stone?1.12:floorTile?.92:mat==4.?.61:.79);
  if(mat==2.) albedo*=.86;
  // Paired chisel cuts across several courses on the face of the portal.
  if(mat==1.){
    vec2 g=vec2(abs(local.x),local.y);
    float v=abs(g.y-10.4);
    float d=abs(v-.92*g.x);
    float groove=abs(d-.11);
    float edge=max(.008,fwidth(d)*.7);
    float mark=smoothstep(.83,1.42,g.x)*(1.-smoothstep(6.7,7.2,g.x));
    albedo*=1.-mark*.85*(1.-smoothstep(.012,.036+edge,groove));
    albedo+=mark*.23*exp(-sq((groove-.055)/edge));
  }
  vec3 l=-normalize(vec3(u.sun.xy,1.));
  vec3 h=normalize(l+v);
  float nl=max(0.,dot(n,l));
  float lit=nl>0.?irradiance(p,n):0.;
  // The deep joints face a bright light well. Their rough returns catch
  // diffuse light even at a glancing angle to the sun.
  float gap=abs(p.x)-u.music.x;
  float leak=exp(-.51*max(0.,gap)-.53*max(0.,p.z-1.6));
  float facing=mat==2.?max(0.,-sign(p.x)*n.x):0.;
  float well=leak*(.12+.89*facing+max(0.,-n.z)*.62);
  // Raking light from the aperture washes across the joints and picks out
  // one edge of each rib. Light falls off towards the back of the gallery.
  float rake=sat(dot(n,normalize(vec3(-p.x,4.-p.y,1.-p.z))));
  float portal=exp(-.095*abs(p.x)-.11*max(0.,p.z-2.));
  well+=portal*(.032+.68*rake*rake);
  float bounce=exp(-.072*p.z-.084*abs(p.x)-.034*p.y);
  float ao=.39+.61*smoothstep(-.05,1.8,p.y);
  if(floorTile){
    ao=(.25+.75*smoothstep(1.4,3.8,p.z))*(.48+.52*smoothstep(0.,2.8,abs(abs(p.x)-16.)-1.6));
    // Two pairs of narrow inlaid bronze rails along the processional path.
    float line=min(abs(abs(abs(p.x)-4.25)-.19),abs(abs(p.z-5.8)-.24));
    float rail=1.-smoothstep(.026,.062+fwidth(line),line);
    albedo=mix(albedo,.42,.29)*(1.-.72*rail);
    float reflected=exp(-abs(p.x-u.cam.x*p.z/max(1.,u.cam.z))*.72);
    well+=reflected*(.38+.62*rail)*exp(-.057*p.z);
  }
  if(mat==4.){
    float sideLight=exp(-.084*abs(p.z-6.));
    well+=sideLight*(.008+.098*sat(-n.x*sign(p.x))+.024*max(0.,-n.z));
    albedo*=.72;
  }
  float indirect=(.026+.036*bounce)*ao*(.58+.42*sat(n.y+.68));
  if(mat==5.) indirect+=.042;
  float spec=pow(max(0.,dot(n,h)),floorTile?52.:17.)*(.032+.21*base);
  vec3 c=albedo*u.colB.rgb*indirect*mix(.44,1.12,sat(n.y*.27+n.z*.45+.52));
  c+=u.colA.rgb*(albedo*(well*.66+bounce*.056)*ao*(.42+.37*u.music.x)+
       (albedo*(.86*nl+.08)+spec)*lit)*u.fx.x;
  fragColor=vec4(c,1./gl_FragCoord.w);
}
`,oe=i+O+j+`
uniform sampler2D sceneT,noiseT;
void main(){
  vec3 ray=viewRay(plane(vUv));
  float z=textureLod(sceneT,vUv,0.).a;
  float jitter=ign(gl_FragCoord.xy);
  // Restrict the integration to the interval in front of the light well.
  float endZ=min(z,(u.cam.z+.3)/max(.001,-ray.z));
  float stepZ=endZ/40.;
  vec3 d=ray*stepZ, p=u.cam.xyz+d*jitter;
  vec3 q=solar(p),dq=solar(d)-solar(vec3(0));
  float sum=0.;
  for(int i=0;i<40;i++){
    sum+=visible(q);
    q+=dq;
  }
  float len=length(ray);
  float g=sat(-dot(ray/len,normalize(vec3(u.sun.xy,1.))));
  float mist=sum*len*stepZ*(.054+.033*g*g+.045*pow(g,16.));
  mist=mist/(1.+4.8*mist);
  // A low cloud rolls along the foot of the wall after each impact.
  float t=clamp((3.7-u.cam.z)/min(-.001,ray.z),0.,z);
  vec3 b=u.cam.xyz+ray*t;
  vec2 uv=b.xy*.12-vec2(.045,.09)*u.fx.w;
  vec2 f=textureLod(noiseT,uv*.27,0.).xy;
  float smoke=textureLod(noiseT,uv*.77+.24*f,0.).z;
  float rise=u.music.y+.55*u.music.z;
  float fog=exp(-abs(b.x)*.31-abs(b.z-3.7)*.95-max(0.,b.y)*1.1/(.4+rise+f.x));
  float dust=fog*smoke*(.35+rise);
  mist*=.66+.6*f.y;
  fragColor=vec4(mist,dust,1.-exp(-.009*len*z),z);
}
`,se=i+O+`
uniform sampler2D sceneT,hazeT;
float horizon(vec2 uv,float z,float r){
  float dz=z-textureLod(sceneT,uv,0.).a;
  return clamp(dz/r,-1.,1.)*(1.-smoothstep(1.,4.,abs(dz)));
}
void main(){
  vec4 s=textureLod(sceneT,vUv,0.);
  // Filter the undersampled shafts before the temporal resolve. Use
  // depth to avoid smearing light around foreground pillars.
  vec2 px=1./vec2(textureSize(hazeT,0));
  vec3 fog=2.*textureLod(hazeT,vUv,0.).rgb;
  float weight=2.;
  for(int i=0;i<4;i++){
    vec2 d=vec2(i%2,i/2)*2.-1.;
    vec4 tap=textureLod(hazeT,vUv+.95*d*px,0.);
    float w=1./(1.+sq(tap.a-s.a));
    fog+=tap.rgb*w;
    weight+=w;
  }
  fog/=weight;
  float r=min(.48,s.a*.028);
  vec2 d=u.cam.w*r*vec2(1./u.res.z,1.)*.5/s.a;
  float ao=0.;
  for(int i=0;i<5;i++){
    float a=2.4*float(i);
    vec2 h=d*vec2(cos(a),sin(a))*(.35+.24*float(i));
    ao+=sat(horizon(vUv+h,s.a,r)+horizon(vUv-h,s.a,r)-.07);
  }
  vec3 c=s.rgb*(1.-ao*.18);
  c=mix(c,.038*u.colB.rgb,fog.z);
  c+=u.colA.rgb*u.fx.x*(fog.x+fog.y*(.38+1.6*fog.x));
  fragColor=vec4(c,s.a);
}
`,ce=k+j+`
out vec3 tint;
flat out vec2 chip;
float hash(float n){return fract(sin(n)*43758.5453);}
void main(){
  float i=float(gl_VertexID)+1.;
  vec3 r=vec3(hash(i*1.27),hash(i*7.52),hash(i*23.75));
  float t=u.fx.w;
  vec3 p=vec3(25.,21.,27.)*r-vec3(12.5,0.,-1.8);
  p+=vec3(.39*sin(t*.4+i),.34*cos(t*.62+i),.35*sin(t*.6+i));
  float radius=.011+.025*hash(i*41.7);
  float energy=.29+1.24*hash(211.*i)+1.2*u.music.w;
  chip=vec2(0.);
  if(gl_VertexID<384){
    vec4 b=u.burst[gl_VertexID/48];
    float age=b.x;
    float vy=r.y*1.7;
    float land=(vy+sqrt(vy*vy+19.62*b.z))/9.81;
    float bounce=max(0.,age-land);
    p=vec3(b.y+(r.x-.5)*(.31+age*2.7),b.z+age*(vy-4.905*age),2.04+r.z*(.24+age*1.1));
    if(bounce>0.)p.y=bounce*(.22*land*9.81-4.905*bounce);
    radius=(.018+.064*hash(i*3.))*b.w;
    chip=vec2(1.,age*(r.z-.5)*15.+i);
    if(p.y<0. || age>3.){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
  }
  gl_Position=project(p);
  float px=radius*u.cam.w*u.rres.y/max(.2,gl_Position.w);
  gl_PointSize=clamp(px,1.,9.);
  tint=u.colA.rgb*u.fx.x*energy*(.002+visible(solar(p)))*min(1.,px*px);
}
`,le=`
in vec3 tint;
flat in vec2 chip;
out vec4 fragColor;
void main(){
  vec2 v=gl_PointCoord*2.-1.;
  if(chip.x>0.){
    vec2 dir=vec2(cos(chip.y),sin(chip.y));
    vec2 p=vec2(dot(v,dir),dot(v,vec2(-dir.y,dir.x)));
    if(abs(p.x+.21*p.y)+1.4*abs(p.y)>.91) discard;
    fragColor=vec4(vec3(.012)+tint*(p.y>.0?.078:.015),1./gl_FragCoord.w);
  } else fragColor=vec4(tint*max(0.,1.-dot(v,v)),0.);
}
`,ue=new URL(`../assets/limestone-D5tEGdOg.webp`,import.meta.url).href,M=[{name:`side`,eye:[-11.6,1.48,12.5],aim:[7,5.65,5.98],lens:1.79,drift:.78},{name:`nave`,eye:[0,2.4,34],aim:[0,12.5,0],lens:1.62,drift:.55},{name:`floor`,eye:[6.7,.52,16],aim:[-1.4,6,1],lens:1.43,drift:1.3},{name:`gallery`,eye:[12.4,13,31],aim:[-2,6.7,7],lens:1.51,drift:.98},{name:`rift`,eye:[-4.8,5,7.8],aim:[.14,8.3,1.2],lens:1.87,drift:.65}],N=[0,1,4,3,0,2,1,3,2,4],P=async({container:i})=>{let s=new Image;s.src=ue,await s.decode();let y=await e(i,`FaultCathedral`,{shadow:{vs:ne,fs:re},wall:{vs:ie,fs:ae,textures:[`shadowT`,`stoneT`]},haze:{fs:oe,textures:[`sceneT`,`noiseT`,`shadowT`]},air:{fs:se,textures:[`sceneT`,`hazeT`]},dust:{vs:ce,fs:le,textures:[`shadowT`]},...l(O)},te);if(!y.ok)return y.notice;let{gl:w,canvas:E,prog:D,passes:k,ubo:A}=y,{mesh:j,pivots:P}=C(),F=x(w,k,j);function I(e){let n=w.createTexture();return w.bindTexture(w.TEXTURE_2D,n),e?w.texImage2D(w.TEXTURE_2D,0,w.RGBA,w.RGBA,w.UNSIGNED_BYTE,e):w.texImage2D(w.TEXTURE_2D,0,w.RGBA8,128,128,0,w.RGBA,w.UNSIGNED_BYTE,c(128)),w.generateMipmap(w.TEXTURE_2D),t(w,`trilinear`),w.texParameteri(w.TEXTURE_2D,w.TEXTURE_WRAP_S,w.MIRRORED_REPEAT),w.texParameteri(w.TEXTURE_2D,w.TEXTURE_WRAP_T,w.MIRRORED_REPEAT),n}let L=I(s),R=I(),z=n(w,1280,896,`rg16f`,`nearest`),de=ee(w,z),B,V=new u(b.length),et=[1,1,1],H=!1,U=0;function tt(){B?.dispose(),B=S(w,k,D,...et,V.index),H=!1}let nt=new URLSearchParams(location.search),rt=nt.get(`drop`)===`1`,W=new h,it=new p(33),G=0,K=0,q=0,J=0,Y=.28,at=0,X=0;function Z(e){K=0,e<0||e===G||(H=!1,G=e)}let Q=d(M,nt.get(`shot`),()=>M[G].name,Z);G=Math.max(0,Q.index);let $=A.data;for(let e=0;e<8;e++)$[T.burst+e*4]=4;function ot(e,t){let{eye:n,aim:r,lens:i,drift:a}=M[G],o=J*.16,s=W.kick*.024+W.snare*.009,c=[n[0]+a*Math.sin(o),n[1]+.09*Math.sin(o*.7)+s,n[2]+a*Math.sin(o*1.28)],l=1-m((e-.52)/.86),u=Math.max(l,.6*m((t-1)/2)),d=[r[0]*(1-.93*u),r[1]+1.8*l,r[2]*(1-u)],f=_(g(d,c)),p=_(v(f,[0,1,0]));$.copyWithin(T.old,T.cam,T.cam+16),$.set([...c,i*(1-.19*l)*t**.58],T.cam),$.set(p,T.camR),$.set(v(p,f),T.camU),$.set(f,T.camF)}function st(){let e=W;J+=e.step,Y+=e.step*(.098+.26*e.mid+.14*e.at(.42));let t=m(e.dropAge/.38)*(1-m((e.dropAge-1.3)/3.1)),n=it.move(32,.49*e.bass+.26*e.mid+1.12*t,e.step,5.6),r=.34+.102*Math.sin(e.phase*.85)+n+.12*e.kick;for(let n=0;n<32;n++){let[i,a]=P[n],o=Math.sign(i),s=e.at((n%13+1)/15),c=.045*Math.sin(e.phase+n*2.4)+o*(.18*s+t*.14),l=it.move(n,c,e.step,4+s*3),u=r*Math.min(1,(26-Math.abs(i))/18),d=Math.abs(i)>5?(.3*s+.11*e.snare)*(1+Math.sin(.89*e.phase+a*.21+o)):0;$.set([i,o*(u+d),Math.cos(l),Math.sin(l)],T.joint+n*4),e.dropped&&Math.abs(i)<4&&$.set([0,o*r,a,1.4],T.burst+4*(at++%8))}for(let t=0;t<8;t++)$[T.burst+t*4]+=e.step;if(e.strike>0){let t=e.count%2?1:-1;$.set([0,t*r,1.2+5.4*Math.random(),e.strike],T.burst+4*(at++%8))}X=Math.min(1.7,X*Math.exp(-e.step/.82)+.54*e.strike+.25*e.snap+ +!!e.dropped),$.set([r,X,t,e.hat],T.music);let i=.91+.45*e.level+1.84*e.pulse+.41*e.kick+.85*t;$.set([i,Y,1,J],T.fx),$.set([(.72*Math.sin(Y)+.13*e.pan)*(1-t*.92),-.66-.15*Math.cos(Y*1.41)-.072*e.mid,z.w,z.h],T.sun)}let ct=new Float32Array([1,1,1,1]),lt=new Float32Array([0,0,0,64]);function ut(e,t){if(w.bindFramebuffer(w.FRAMEBUFFER,e.fbo),w.viewport(0,0,e.w,e.h),!t)for(let e=0;e<3;e++)lt[e]=$[T.colA+e]*6;w.clearBufferfv(w.COLOR,0,t?ct:lt),w.clear(w.DEPTH_BUFFER_BIT),k.use(t?D.shadow:D.wall),t||(w.activeTexture(w.TEXTURE0),w.bindTexture(w.TEXTURE_2D,z.tex),w.activeTexture(w.TEXTURE1),w.bindTexture(w.TEXTURE_2D,L),w.enable(w.CULL_FACE),w.frontFace(w.CW)),w.enable(w.DEPTH_TEST),F.draw(),w.disable(w.CULL_FACE),t||(w.activeTexture(w.TEXTURE0),w.bindTexture(w.TEXTURE_2D,z.tex),k.use(D.dust),w.drawArrays(w.POINTS,0,384),w.enable(w.BLEND),w.blendFunc(w.ONE,w.ONE),w.depthMask(!1),w.drawArrays(w.POINTS,384,9500),w.depthMask(!0),w.disable(w.BLEND)),w.disable(w.DEPTH_TEST)}return y.instance({camera:Q,resize(e,t,n){et=[e,t,n],V=new u(b.length),tt()},frame({audio:e,dt:t,time:n,settings:r}){if(!B)return;n>1&&V.update(t)&&tt();let{scene:i,haze:s}=B;if(W.update(e,t,f(r.sensitivity,.1,3),f(r.speed,.1,3),rt),K+=W.step,!Q.held){if(W.dropped)Z(1);else if(K>(W.calm?19:14)||K>7&&W.strong&&(!e.beat.barKnown||e.beat.downbeat)){do q=(q+1)%N.length;while(N[q]===G);Z(N[q])}}st();let c=E.width/E.height;ot(c,f(r.scale,.5,3));let l=U%12+1;$.set([E.width,E.height,c,U%4096],T.res),$.set([i.w,i.h,1/i.w,1/i.h],T.rres),$.set([(2*o(l,2)-1)/i.w,(2*o(l,3)-1)/i.h,+H,n%1e3],T.jit),$.set([...a([1,.608,.316],r.hueShift),1],T.colA),$.set([...a([.79,.84,1],r.hueShift),.082],T.colB),$.set([8,0,.019,.026],T.lens),A.upload(),ut(z,!0),ut(i,!1),k.draw(s,D.haze,[i.tex,R,z.tex]),B.finish(U),U++,H=!0},dispose(){B?.dispose(),r(w,z),w.deleteRenderbuffer(de),F.dispose(),w.deleteTexture(L),w.deleteTexture(R)}})};export{P as default};