import{a as e,i as t,n,r,t as i}from"./webgl2-dIQP40bx.js";import{a,t as o}from"./film-qzTn23sL.js";import{i as s,o as c,t as l}from"./score-DsLvD03Q.js";import{t as u}from"./SmokeRings-BjnVRuuM.js";var d=new URL(`../assets/turbine-hall-DVQwP719.webp`,import.meta.url).href,f=`
layout(std140) uniform U {
  vec4 view;   // visible extent in plate pixels, render pixels per unit, portrait
  vec4 air;    // clock, circulation, snare turbulence, scale
  vec4 key;    // sunlight, intensity
  vec4 fill;   // skylight, level
  vec4 music;  // roof, left and rear windows, time since drop
  vec4 panes;  // treble bands per window bay
};
`,p=f+`
uniform highp sampler3D field;
uniform vec4 ring;   // centre, projected radius, age (-1 for wakes, -2 for dust)
uniform vec3 flow;   // seed, optical mass per sample, breakup
out vec2 dye;
const float TAU = 6.2831853;
vec3 eddy(vec3 p) {
  return textureLod(field,p/32.,0.).rgb - .5;
}

// Project a small soft parcel, conserving integrated extinction when its
// diameter is clamped for sampling. Target row zero is the top of the hall.
void parcel(vec2 p, float diameter, float mass, float warmth) {
  vec2 ndc = (p-vec2(672.,378.))*2./view.xy;
  gl_Position = vec4(ndc,0.,1.);
  gl_PointSize = clamp(diameter*view.z,3.,14.);
  float d = view.z/gl_PointSize;
  dye = vec2(1.,warmth) * (mass*d*d);
}

${u}
void vortex(vec2 uv, float fluff) {
  float a = TAU*uv.x, k = uv.y;
  vec2 axis = vec2(cos(a),sin(a));
  float age = ring.w, seed = flow.x, t = air.y;
  vec2 density;
  float skirt = k*k*k;
  vec3 q = vortexPoint(a,k,seed,t,flow.z,air.z,density);
  float yaw = .25+.66*smoothstep(2.,6.,age)+.11*sin(seed+.27*t);
  vec2 xz = mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw))*q.xz;
  float tilt = .083*sin(seed*3.+.24*t)-.134;
  vec2 pos = vec2(xz.x+tilt*q.y, q.y-.08*xz.y);
  pos *= ring.z/(1.+xz.y*ring.z*.00093);
  float sun = smoothstep(-.85,.65,axis.x+.38*axis.y+.42*density.y);
  sun = mix(sun,1.,.62*(1.-smoothstep(2.,4.,age)));
  float light = density.x+.46*sun*(1.-.28*skirt);
  float size = ring.z*(.037+.036*fluff+.025*skirt+.025*flow.z);
  parcel(ring.xy+pos,size,flow.y*light,sun);
}

// The narrow, twisted slipstream and two curling veils under it. The
// strands share a turbulent displacement field so folds stay together.
void wake(vec2 uv, float fluff) {
  float u = uv.x, k = uv.y-.5, t = air.x;
  vec2 p;
  float width, alpha;
  if (flow.x<0.) {
    p = vec2(45.+1000.*u,251.+113.*smoothstep(.29,.64,u));
    p.y += 22.*sin(29.*u+t*.88)+13.*sin(49.*u+t*.6);
    width = 34.+45.*(1.-smoothstep(.25,.55,u));
    alpha = smoothstep(.02,.25,u)*(1.-smoothstep(.66,1.,u));
  } else {
    float a = 5.4*u+.25*sin(t*.71+flow.x);
    vec2 arc = vec2(sin(a),cos(a));
    p = flow.x==0. ? vec2(585.,341.)+vec2(222.,175.)*smoothstep(.04,.82,u)+vec2(-21.,24.)*arc.yx
                   : vec2(921.,442.) + vec2(154.,93.)*arc*(1.-u);
    width = 54.;
    alpha = smoothstep(.02,.21,u)*(1.-smoothstep(.65,1.,u))*.68;
  }
  float angle = 13.*k+23.*u+t;
  vec3 q = vec3(p,0.)+vec3(sin(angle)*.4,cos(angle),sin(angle))*width*k*air.w;
  vec3 drift = vec3(t*.6,t*.25,flow.x*7.);
  vec3 n = eddy(q*.018+drift);
  vec3 m = eddy(q*.047+n-drift);
  vec3 f = eddy(q*.113+m+drift);
  q += width*(.52*n+.25*m+.09*f+.045*eddy(q*.32+f-drift));
  q.y += air.z*width*m.x;
  vec2 xy = (q.xy-vec2(672.,355.))*vec2(1.-.62*view.w,1.)+vec2(672.,355.);
  xy.y += view.w*(.18*(q.x-672.)+12.);
  float mass = flow.y*alpha*(.84+n.y+.45*m.x)*(1.-.49*view.w);
  parcel(xy,3.+5.*fluff,mass,smoothstep(135.,680.,q.x));
}

void main() {
  // A low-discrepancy sequence covers the sheet even at reduced budgets.
  float i = float(gl_VertexID);
  vec2 uv = fract(i*vec2(.754877666,.569840296));
  float fluff = fract(i*.438579);
  if (ring.w<-1.) {
    // Suspended dust is only visible where it crosses a shaft of sunlight.
    vec2 p = fract(uv+air.x*vec2(-.008,.015)*(fluff+.4))*vec2(1344.,756.);
    p += 17.*eddy(vec3(p*.011,air.x*.22)).xy;
    float shaft = p.x+.54*p.y-1110.;
    float light = exp2(-shaft*shaft*.000027);
    parcel(p,2.+4.*fluff,flow.y*light,1.);
  } else if (ring.w<0.) wake(uv,fluff);
  else vortex(uv,fluff);
}
`,m=`
in vec2 dye;
out vec4 fragColor;
void main() {
  vec2 p = gl_PointCoord*2.-1.;
  float g = max(0.,1.-dot(p,p));
  fragColor = vec4(dye*(g*g*g),0.,0.);
}
`,h=i+`
uniform sampler2D plate;
const vec2 extent = vec2(1344.,756.);
float pane(vec2 p) {
  vec2 uv = p/extent;
  if (min(uv.x,uv.y)<0. || max(uv.x,uv.y)>1.) return 0.;
  return smoothstep(.47,.91,textureLod(plate,uv,1.35).g);
}
void main() {
  vec2 p = vUv*extent;
  vec3 rays = vec3(0.);
  for (int i=0; i<96; i++) {
    float t = (float(i)+.5)*5.;
    vec2 roof = p + vec2(.57,-1.)*t;
    vec2 side = p - vec2(.95,.62)*t;
    vec2 end = p + vec2(1.,-.47)*t;
    if (roof.y<207. && roof.x>670. && roof.x<1010.) rays.r += pane(roof);
    if (side.x<650. && abs(side.y-.29*side.x-52.)<64.) rays.g += pane(side);
    if (end.x>900. && end.x<1125. && end.y>285. && end.y<393.) rays.b += pane(end);
  }
  float glow = textureLod(plate,vUv,4.).g + textureLod(plate,vUv,6.).g;
  fragColor = vec4(rays*vec3(.066,.08,.115),max(0.,glow-.58));
}
`,g=f+i+`
uniform sampler2D windows;
uniform sampler2D smoke;
float bell(float x) { return exp2(-x*x); }
void main() {
  vec2 p = (vUv-.5)*view.xy+vec2(672.,378.);
  vec2 uv = p/vec2(1344.,756.);
  float t = air.x*.29;
  float floorMask = smoothstep(410.,620.,p.y);
  float depth = clamp((1090.-p.x+.5*(p.y-345.))/965.,0.,1.);
  // The leading edge of the drop follows the pressure wave through the hall.
  float wave = bell((music.w-1.42*depth)*3.1);
  float roofX = p.x+.57*p.y;
  float rake = .078*sin(t)+.038*sin(t*.71);
  float shift = rake*max(0.,p.y-96.);
  vec4 rays = texture(windows,uv+vec2(shift/1344.,0.));
  vec4 fixedRays = texture(windows,uv);
  float sun = music.x*(.72+.28*sin(.018*roofX+t*2.))+.83*wave;
  // Back-project to the sloping bank of windows on the left. Crossfade
  // adjacent frequency bands at the columns, keeping each beam coherent.
  float bay = (p.x-1.53*(p.y-52.))/.556;
  float note = mix(mix(panes.x,panes.y,smoothstep(190.,300.,bay)),
                   mix(panes.z,panes.w,smoothstep(530.,590.,bay)),smoothstep(392.,481.,bay));
  float side = music.y*(.64+.16*cos(.011*bay-t*3.))+.58*note+.52*wave;
  float far = music.z+.58*wave;

  // Project the moving density towards the floor, widening the penumbra
  // with distance from the smoke. Ignore samples beyond a cropped frame.
  float shadow = 0.;
  for (int i=0; i<8; i++) {
    float h = (float(i)+.5)*.125;
    float dy = max(0.,p.y-310.)*(.76+.42*h)+18.*h;
    vec2 at = vUv+vec2((.57+rake+.18*(h-.5))*dy,-dy)/view.xy;
    vec2 edge = min(at,1.-at);
    shadow += smoothstep(0.,.04,min(edge.x,edge.y))*min(1.,texture(smoke,at).r);
  }
  float transmission = exp2(-shadow*.16);
  // The far end of the roof lights the existing pools between the machines.
  float pool = bell((roofX+shift-1100.)/148.);
  float direct = (.14+.8*pool+.48*rays.r)*sun*transmission;
  float cold = side*(.14+.72*fixedRays.g);
  float haze = (1.-.91*floorMask)*(.7+.3*smoothstep(0.,265.,p.y));
  float shafts = (.23*rays.r*sun*transmission+.13*fixedRays.b*far+.072*pool*sun)*haze;
  float sky = .15*fixedRays.g*side*haze;
  float halo = fixedRays.a*mix(side,mix(sun,far,smoothstep(180.,300.,p.y)),smoothstep(580.,720.,p.x));
  fragColor = vec4(direct+.4*far*fixedRays.b, cold, shafts+.16*halo, sky);
}
`,_=f+i+`
uniform sampler2D light;
uniform sampler2D plate;
uniform sampler2D smoke;
uniform highp sampler3D field;
void main() {
  vec2 p = (vUv-.5)*view.xy+vec2(672.,378.);
  vec3 room = texture(plate,p/vec2(1344.,756.)).rgb;
  // Soft focus across neighbouring parcels keeps the thin folds visible.
  vec3 curl = texture(field,vec3(p*.005,air.x*.036)).rgb-.5;
  vec3 fine = texture(field,vec3(p*.013,-air.x*.056)+curl*.055).rgb-.5;
  vec2 at = vUv+(2.6*curl.xy+1.25*fine.xy)/view.xy;
  vec2 d = vec2(.68)/view.xy;
  vec2 fog = .32*texture(smoke,at).rg + .17*(
     texture(smoke,at+d).rg + texture(smoke,at-d).rg
    +texture(smoke,at+vec2(d.x,-d.y)).rg + texture(smoke,at+vec2(-d.x,d.y)).rg);
  fog *= 1.+.32*curl.z+.24*fine.z;
  float lit = fog.g/max(.0001,fog.r);
  vec4 lamps = texture(light,vUv);
  vec3 warm = key.rgb*1.65-.67, cool = fill.rgb*2.7-1.29;
  // Scale diffuse light by the photographed surface. Bright metal and
  // sunlit concrete catch a stronger response than the pits and railings.
  float value = dot(room,vec3(.28,.6,.12));
  float reflectance = smoothstep(.06,.68,value);
  vec3 bounce = warm*lamps.r + cool*lamps.g;
  vec3 ambient = mix(vec3(.54,.62,.75),vec3(.84,.84,.83),fill.w);
  room *= ambient + (.12+.36*reflectance)*bounce;
  vec3 veil = warm*lamps.b + cool*lamps.a;
  room += (1.-min(room,vec3(1.)))*(veil+.014*cool);
  vec3 scatter = mix(fill.rgb,key.rgb,lit)*(.82+.11*lamps.r+.09*lamps.g)*key.w+.52*veil;
  float opacity = 1.-exp2(-fog.r);
  vec3 color = mix(room,scatter,opacity);
  // Roll off highlights so the steelwork stays legible at the peak.
  vec3 excess = max(color-.8,0.);
  color = min(color,vec3(.8))+.22*excess/(excess+.22);
  float grain = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  fragColor = vec4(color+(grain-.5)*.032,1.);
}
`,v=async({container:i})=>{let u=new Image;u.src=d,await u.decode();let f=await e(i,`TurbineHall`,{mist:{vs:p,fs:m},windows:{fs:h,textures:[`plate`]},light:{fs:g,textures:[`windows`,`smoke`]},composite:{fs:_,screen:!0,textures:[`plate`,`smoke`,`light`]}},24);if(!f.ok)return f.notice;let{gl:v,canvas:y,prog:b,ubo:x,passes:S}=f,C=v.createTexture();v.bindTexture(v.TEXTURE_2D,C),v.texImage2D(v.TEXTURE_2D,0,v.RGBA,v.RGBA,v.UNSIGNED_BYTE,u),v.generateMipmap(v.TEXTURE_2D),t(v,`trilinear`);let w=n(v,896,504,`rgba16f`);S.draw(w,b.windows,[C]);for(let e of[b.mist,b.composite])S.use(e),v.uniform1i(e.loc(`field`),3);v.activeTexture(v.TEXTURE3);let T=v.createTexture();v.bindTexture(v.TEXTURE_3D,T);let E=new Uint8Array(32**3*3),D=42;for(let e=0;e<E.length;e++)D=Math.imul(D,1664525)+0x3c6ef35f>>>0,E[e]=D>>>24;v.texImage3D(v.TEXTURE_3D,0,v.RGB8,32,32,32,0,v.RGB,v.UNSIGNED_BYTE,E),v.texParameteri(v.TEXTURE_3D,v.TEXTURE_MIN_FILTER,v.LINEAR),v.activeTexture(v.TEXTURE0);let O=new l,k=new URLSearchParams(location.search).get(`drop`)===`1`,A=b.mist.loc(`ring`),j=b.mist.loc(`flow`),M=[1,.76,.52],N=new o(M.length),P,F,I=0,L=0,R=0,z=0,B=0,V=0,H=.38,U=.28,W=.24;function G(){P&&r(v,P),F&&r(v,F);let e=Math.min(1,Math.sqrt(144e4*M[N.index]/(B*V)));P=n(v,Math.round(B*e),Math.round(V*e),`rg16f`),F=n(v,Math.ceil(P.w/2),Math.ceil(P.h/2),`rgba16f`)}return f.instance({resize(e,t,n){B=y.width=Math.max(1,Math.round(e*n)),V=y.height=Math.max(1,Math.round(t*n)),N=new o(M.length),G()},frame({audio:e,dt:t,settings:n}){N.update(t)&&G(),O.update(e,t,n.sensitivity,n.speed,k);let{level:r,mid:i,bass:o,high:l,pulse:u,kick:d,snare:f,hat:p,step:m,dropAge:h}=O,g=Math.max(u,.76*d);L+=m*(.48+.72*i+.44*r),R+=m*(.82+1.4*i+2.3*f),z+=(f-z)*(1-Math.exp(-t*13)),I+=m*(.24+r*.33+.42*g+.48*Math.exp(-h));let _=B/V,y=Math.min(1344,756*_),T=y/_,E=c((1.68-_)/1.24),D=s(n.scale,.5,3)**.65*(1-.24*E),K=x.data;K.set([y,T,P.w/y,E,L,R,z,D]),K.set(a([1.13,1.025,.9],n.hueShift),8),K[11]=.94+.074*r+.118*g+.045*l,K.set(a([.8,.83,.87],n.hueShift),12);let q=(e,n)=>e+(n-e)*(1-Math.exp(-t*(n>e?23:6)));H=q(H,.31+.43*o+1.12*g),U=q(U,.23+.52*l+.71*f),W=q(W,.24+.76*i+.44*p),K[15]=s(.21+r*.61+.34*H),K.set([H,U,W,h],16);for(let e=0;e<4;e++)K[20+e]=O.at(.56+.13*e);x.upload(),S.use(b.mist),v.bindFramebuffer(v.FRAMEBUFFER,P.fbo),v.viewport(0,0,P.w,P.h),v.clear(v.COLOR_BUFFER_BIT),v.enable(v.BLEND),v.blendFunc(v.ONE,v.ONE);let J=M[N.index];v.uniform4f(A,0,0,0,-2),v.uniform3f(j,0,3+l*4+p*7,0),v.drawArrays(v.POINTS,0,1500),v.uniform4f(A,0,0,0,-1);for(let e=-1;e<=1;e++){let t=Math.round((e<0?54e3:22500)*J),n=e<0?45700:21600;v.uniform3f(j,e,n*(1+l*.7+p*.62)/t,0),v.drawArrays(v.POINTS,0,t)}for(let e=0;e<8;e++){let t=Math.floor(I)-e,n=I-t,r=c(n/.63)*c((7.29-n)/1.12);if(!r)continue;let i=t*2.4%(Math.PI*2),a=1040-145*Math.expm1(.286*n),s=365-117*c((n-3.65)/3.1)+E*(.18*(a-672)+12)+(10+3*n)*Math.sin(i+.43*L)*.63,l=(h-n*.19)*3.2,u=Math.exp(-l*l),d=O.at(.89-.105*n),f=(21+4.32*Math.exp(.505*n))*(1+.105*Math.sin(i+.7))*D*(.94+.08*o+.071*g+.048*d+.39*u),p=c((n-6.15)/1.32),m=Math.ceil((3200+355*Math.min(148,f))*J),_=10.8*f*f*r*(.89+.21*d+.26*Math.cos(i));v.uniform4f(A,672+(a-672)*(1-.64*E),s,f,n),v.uniform3f(j,i,_/m,p+u*.57),v.drawArrays(v.POINTS,0,m)}v.disable(v.BLEND),S.draw(F,b.light,[w.tex,P.tex]),S.draw(null,b.composite,[C,P.tex,F.tex])},dispose(){P&&r(v,P),F&&r(v,F),r(v,w),v.deleteTexture(C),v.deleteTexture(T)}})};export{v as default};