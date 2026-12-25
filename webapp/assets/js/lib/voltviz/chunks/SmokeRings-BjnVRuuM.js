import{r as e}from"./options-B0yfKLTx.js";import{i as t,n,r,t as i}from"./stage-z2AnL-_Y.js";import{a,r as o}from"./score-DsLvD03Q.js";import{a as s,i as c}from"./mesh-CYj6Sb1A.js";import{t as l}from"./preload-helper-zXA_Xm6D.js";var u=`
vec3 vortexPoint(float a, float k, float seed, float t, float breakup, float gust, out vec2 density) {
  vec2 axis = vec2(cos(a),sin(a));
  float roll = t + seed + .32*sin(a*3.+seed+.37*t);
  // Differential rotation wraps a radial sheet into the core. The outer
  // edge lags behind and tears as it meets the cross-draft.
  float skirt = k*k*k;
  float winding = 17.*k + roll + 1.8*sin(roll*.7+4.*k);
  float minor = .017+.121*k+.175*skirt;
  vec2 slice = minor*vec2(cos(winding),sin(winding));
  float shed = skirt*skirt;
  slice.y += shed*(.24+.19*sin(4.*a+roll));
  float lobe = sin(a*3.+roll)*.021 + sin(a*5.-seed-.8*t)*.012;
  vec3 q = vec3(axis*(1.+slice.x+lobe),slice.y);
  vec3 drift = vec3(seed,.23*t,-.26*t);
  vec3 n = eddy(q*2.7+drift);
  vec3 m = eddy(q*7.+n*1.6-drift);
  vec3 f = eddy(q*18.+m*1.4+drift);
  float loose = .037+.32*skirt + breakup*(.18+.92*k);
  q += loose*(n+ .54*m + .22*f + .09*eddy(q*46.+f+drift));
  q.y += gust*sin(2.*a+seed+t)*(.14+skirt);
  density = vec2((.78+.39*n.x+.25*m.y)*(1.-.28*skirt), n.y);
  return q;
}
`,d=.86,f=.397,p=0,m=1,h=2,g=3;function _(e,t,n,r,i,a,o=24){let s=[];for(let e=0;e<=o;e++){let i=e*2*Math.PI/o;s.push({p:[0,n,r],up:[t,0,0],out:[0,Math.cos(i),Math.sin(i)]})}e.sweep(s,i,a)}function v(e,t,n,r){let i=e.vertices;e.box(t,n,r,p);for(let a=i*4;a<e.pos.length;a+=4)for(let i=0;i<3;i++)Math.abs(e.pos[a+i]-t[i])<n[i]*.5-r*.5&&(e.nrm[a+i]*=.28)}function y(e){v(e,[0,-.261,0],[.627,.416,.644],.095),v(e,[0,-.391,0],[.637,.037,.647],.018),e.box([0,-.565,0],[.547,.444,.455],.072,h);for(let t of[-1,1]){v(e,[t*.285,-.533,0],[.048,.404,.375],.021);for(let n=0;n<10;n++){let r=.268-.003*Math.max(0,n-6)**2;v(e,[0,-.456-.034*n,t*r],[.523,.016,.096],.006)}}e.lathe([0,0,0],[[.3,-.068],[.3,-.033],[.286,-.015],[.276,-.015],[.276,-.044]],48,p),e.lathe([0,0,0],[[.274,-.055],[.274,-.007],[.266,.001],[.241,.001],[.234,-.007],[.234,-.052]],48,m),e.lathe([0,0,0],[[.234,-.028],[.217,-.028],[.217,-.055]],48,h),e.lathe([0,0,0],[[.222,-.048],[.19,-.032],[.14,-.018],[.072,-.009],[0,-.006]],48,g);for(let t=0;t<4;t++){let n=(t+.5)*Math.PI/2,r=[.305*Math.cos(n),-.053,.305*Math.sin(n)];e.lathe(r,[[.017,-.002],[.017,.003],[.013,.007],[.008,.007],[.008,0]],8,m),e.lathe(r,[[.009,.002],[0,.002]],6,h)}}function b(e){e.lathe([0,0,0],[[.25,-.641],[.25,-.597],[.22,-.58]],32,m),v(e,[0,-.534,0],[.925,.148,.366],.031);for(let t of[-1,1]){let n=e.vertices;v(e,[t*.398,-.211,0],[.135,.59,.274],.027);for(let t=n*4;t<e.pos.length;t+=4)e.pos[t+2]*=1+.68*Math.max(0,-e.pos[t+1]);_(e,t,0,0,[[.116,.299],[.116,.339],[.152,.347],[.152,.451],[.142,.465],[0,.465]],p),_(e,t,0,0,[[.132,.462],[.132,.479],[.123,.487],[.113,.487],[.113,.48],[0,.48]],m),_(e,t,0,0,[[.108,.479],[.108,.488],[.101,.495],[0,.495]],p);for(let n of[-.103,.103])_(e,t,-.428,n,[[.023,.463],[.023,.47],[.018,.475],[.01,.475],[.01,.467],[0,.467]],m,8)}}function x(e){v(e,[0,-.729,0],[1.035,.188,.67],.04),v(e,[0,-.644,0],[.96,.036,.61],.012),e.box([0,-.659,0],[.998,.009,.64],.004,h);for(let t of[-1,1]){for(let n of[-1,1]){for(let r of[.27,.432]){let i=[];for(let e=0;e<=8;e++){let a=e*Math.PI/4;i.push({p:[t*r,-.73,n*.335],up:[0,0,n],out:[Math.cos(a),Math.sin(a),0]})}e.sweep(i,[[.02,-.002],[.02,.002],[.015,.007],[.009,.007],[.009,.001],[0,.001]],m)}e.box([t*.41,-.839,n*.242],[.126,.042,.116],.012,h)}e.box([0,-.73,t*.334],[.428,.106,.012],.005,h);for(let n=-5;n<=5;n++)v(e,[.036*n,-.73,t*.342],[.012,.103,.015],.004);e.box([t*.518,-.73,0],[.012,.083,.382],.005,h)}}function S(){let e=new i(4),t=new i(4),n=new i(4);y(e.mesh),b(t.mesh),x(n.mesh);let r=new i(2);return r.mesh.lathe([0,0,0],[[.065,-4],[.065,-.81]],12,m),{head:e,stand:t,base:n,ceiling:r}}var C=`
void pose() {
  vec3 axis = normalize(B.xyz);
  vec3 right = normalize(vec3(C.z,0.,-C.y));
  mat3 basis = mat3(right,axis,cross(right,axis));
  world = A.xyz + basis*local;
  normal = basis*normal;
}
`,w=`
vec3 shade(vec3 n,vec3 v) {
  vec3 lamp = light(A.w);
  float edge = p5(1.-sat(dot(v,n)));
  if (mat == ${g}.) {
    // Resolve the fine concentric steps only when they span enough pixels.
    float r = length(local.xz)/.222;
    float circles = (.5+.5*cos(r*105.)) * exp(-sq(32.*fwidth(r)));
    float iris = .09+.64*circles+.85*bell((r-.89)*32.)+.17*bell((r-.48)*13.);
    float reflection = bell((r-.78)*72.)*sat(dot(n,normalize(vec3(.24,.89,.31))));
    float core = bell(r*4.35);
    vec3 optic = lamp*(iris+core*6.8)+vec3(1.,1.,1.)*(1.82*core+.031*circles);
    return C.x*optic + 1.05*metal(n,v,.026) + .18*edge + .81*reflection;
  }
  // Textured moulding. Sample in part coordinates so the grain follows pan and tilt.
  vec2 uv = local.xy + vec2(.63,-.82)*local.z;
  vec3 grain = texture(noiseT,uv*16.).rgb-.5;
  bool steel = mat == ${m}.;
  float rough = steel ? .09 : .27;
  vec3 N = normalize(n+grain*(steel ? .024 : .093));
  vec3 r = reflect(-v,N);
  float key = sat(dot(N,normalize(vec3(-.25,.84,.48))));
  float sheen = bell((r.y-.51+.22*r.x)/(.088+rough));
  vec3 coat = vec3(.005+.012*key+.004*grain.b);
  coat += vec3(.91,.94,1.)*(sheen*(steel ? .11 : .013)+edge*.022);
  coat += metal(N,v,rough)*(steel ? .7 : .092);
  // A cool grazing light reveals the shoulders, with the opposite colour on the back edge.
  float rim = sat(dot(N,normalize(vec3(-.2,.46,-1.))));
  coat += light(1.-A.w)*(.042*rim*rim+.16*edge);
  coat += lamp*(.073*bell((r.z+.52)*6.)+.04*edge);
  coat += vec3(.12,.13,.15)*bell((r.y-.79)*19.)*(.54+.81*grain.r);
  // Tighten the shadows around the axle, below the barrel and under the rotating plate.
  float ao = 1.;
  if (B.w == 1.) {
    ao -= .72*bell(length(local.yz+vec2(${f},0.))/.245);
    float seat = bell((length(local.xz)-.25)/.061)*smoothstep(-.082,0.,local.y);
    coat += lamp*seat*C.x*.078;
  } else if (B.w == 2.) {
    ao -= .72*bell(local.x/.31)*smoothstep(-.62,-.48,local.y);
    ao -= .38*bell((length(local.yz)-.148)/.043);
  } else {
    ao -= .92*bell(length(local.xz)/.38);
  }
  // Spill from the other projectors glances off the housing and bearing caps.
  for (int j=0; j<4; j++) {
    vec4 origin = u.bank[2*j], axis = u.bank[2*j+1];
    vec3 d = origin.xyz-world;
    float dist = length(d);
    if (dist<1.6) continue;
    vec3 l = d/dist;
    float spill = .09+.91*pow(sat(dot(-l,axis.xyz)),12.);
    float glint = pow(sat(dot(r,l)),steel ? 32. : 10.);
    coat += light(axis.w)*origin.w*spill*(.054*sat(dot(N,l))+.32*glint);
  }
  return coat*max(.12,ao)*(mat == ${h}. ? .115 : 1.);
}
`,T=7,E=t+`
uniform sampler2D noiseT;
uniform float samples;
out vec3 energy;
vec3 eddy(vec3 p) {
  return textureLod(noiseT,(p.xy+p.z*vec2(.71,-.54))*.116,0.).rgb-.5;
}
${u}

// bank 0..7 holds the four lens positions, powers, axes and colours.
// Scatter most strongly through the centre of a beam and towards the eye.
vec3 illuminate(vec3 p) {
  vec3 eye = normalize(u.cam.xyz*vec3(1.,side,1.)-p);
  vec3 lightSum = vec3(0.);
  for (int j=0;j<4;j++) {
    vec4 origin = u.bank[2*j], axis = u.bank[2*j+1];
    vec3 d = p-origin.xyz;
    float along = max(dot(d,axis.xyz),0.);
    vec3 off = d-along*axis.xyz;
    float width = .20+.163*along;
    float r2 = dot(off,off)/sq(width);
    float core = exp(-2.8*r2);
    float incidence = sat(dot(axis.xyz,eye));
    float scatter = .66+1.6*incidence*incidence;
    float cone = .028+.15*exp(-.38*r2)+1.79*core;
    lightSum += light(axis.w)*origin.w*scatter*cone/(1.+.042*along*along);
  }
  return lightSum;
}

void main() {
  int j = gl_InstanceID;
  vec4 motion = u.bank[8];  // travel, roll, snare, drop age
  float i = float(gl_VertexID);
  vec2 uv = fract(i*vec2(.754877666,.569840296));
  float fluff = fract(i*.438579);
  float k = uv.y, t = motion.y;
  vec3 p;
  float diameter, mass;
  if (j<${T}) {
    vec4 ring = u.bank[10+j];
    float age = fract(motion.x)+float(j);
    float seed = mod(floor(motion.x)-float(j),83.)*2.4;
    float tear = smoothstep(5.35,7.,age);
    float wave = bell((motion.w-.17*age)*3.8);
    vec2 density;
    vec3 q = vortexPoint(2.*PI*uv.x,k,seed,t,.007+.44*tear+.19*wave,motion.z,density);
    q.yz = turn(.18*sin(seed+.46*t)+.18*motion.z)*q.yz;
    q.xz = turn(1.14+.15*sin(seed+.33*t))*q.xz;
    p = ring.xyz+q*ring.w;
    float fade = smoothstep(0.,.86,age)*(1.-smoothstep(5.67,7.,age));
    mass = 9.5*fade*density.x*sq(ring.w)*(1.+wave);
    diameter = ring.w*(.03+.036*fluff+.044*k*k);
  } else if (fluff<.085) {
    // Motes become visible for a moment as a beam crosses them.
    p = vec3(uv.x*10.-5.,fract(uv.y+t*.023)*5.,fract(i*.618034)*4.-2.);
    p += .21*eddy(p*.42+t*.047);
    mass = (.24+u.bank[9].x)*1.6;
    diameter = .018;
  } else {
    // A rolling veil is stretched between the rings along the draft.
    float x = 10.*(uv.x-.5), a = x*2.2+t+11.*k;
    float r = (.11+.51*k)*(.75+.25*cos(3.*x+t));
    p = vec3(x,2.3+r*sin(a)+.38*sin(1.37*x+t*.5),-.24*x+r*cos(a));
    vec3 n = eddy(p*1.63+vec3(t*.23,0.,0.));
    p += .29*n+.14*eddy(p*4.7+n-t*.12)+.056*eddy(p*9.+n);
    mass = 1.72*smoothstep(0.,.21,min(uv.x,1.-uv.x))*(1.+motion.z);
    diameter = .049+.084*fluff;
  }
  vec3 v = camera(p);
  gl_Position = project(v);
  float pixels = .5*u.rres.y*u.cam.w/max(v.z,NEAR)*(side<0. ? .5 : 1.);
  gl_PointSize = clamp(diameter*pixels,3.,17.);
  energy = illuminate(p)*mass*sq(pixels/gl_PointSize)/samples*u.fx.x;
  if (p.y<0. || v.z<.3) gl_Position = vec4(2.,2.,2.,1.);
}
`,D=`
in vec3 energy;
out vec4 fragColor;
void main(){
  vec2 d = gl_PointCoord*2.-1.;
  float g = max(0.,1.-dot(d,d));
  fragColor = vec4(energy*g*g*g,0.);
}
`,O=n(`smokerings`,()=>{let{head:e,stand:t,base:n,ceiling:r}=S(),i=.38,l=0,u=0,p=0;return{look:`aurora`,figures:[`drift`],shots:[{name:`stage`,eye:[-3.9,3.28,11.6],aim:[-.49,2.29,0],lens:3.31,width:5.87,arc:.1,portrait:{eye:[-9.7,8.6,4.7],aim:[0,2.15,0],lens:1.91,width:3.48,arc:.08}},{name:`low`,eye:[-4.8,1,8.35],aim:[-1.23,2.3,.1],lens:2.83,width:4.75,arc:.11},{name:`axis`,eye:[-9.5,2.8,2.5],aim:[0,2.33,0],lens:3.13,width:2.75,arc:.102},{name:`fixture`,eye:[3.05,1.1,2.4],aim:[3.64,1.33,-1.61],lens:2.45,width:2.12,arc:.052,portrait:{eye:[3.42,1.03,2.53],aim:[4.57,1.59,-1.61],lens:2.06,width:1.27,arc:.05}},{name:`rim`,eye:[-4.6,6.4,4.2],aim:[-.52,2.25,0],lens:2.92,width:2.84,arc:.17}],parts:[e,t,n,r],pose:C,shade:w,particles:{vs:E,fs:D,count:25800,instances:8},rayCount:8,beamCount:4,haze:.27,reflection:1.17,bloom:.167,animate(m,h){let g=Math.max(m.pulse,.76*m.kick);i+=m.step*(.31+.42*m.level+.68*g+.52*Math.exp(-m.dropAge)),l+=m.step*(.74+1.22*m.mid+1.91*m.snare),u+=m.step*(.41+.56*m.mid+.47*m.high+.73*g),p=a(p,m.snare,1-Math.exp(-13*m.step));let _=Math.exp(-(((m.dropAge-.62)*2.4)**2));for(let i=0;i<4;i++){let a=i%2?1:-1,l=i<2,p=[a*(l?4.3:5.02),l?4.93:d,l?-2.13:-1.61],v=u*(l?1:-.91)+i*o*.287,y=[a*(1.23+2.42*Math.sin(v))*(1-_),2.32+.51*Math.cos(v*1.51),.34*Math.cos(v)-a*.39],b=c(s(y,p)),x=[p[0]+b[0]*f,p[1]+b[1]*f,p[2]+b[2]*f],S=l?i:3-i,C=.64+.49*m.at(.13+i*.21)+(l?.78*g:.74*m.snare+.28*m.hat)+.78*_;e.add(...x,S,...b,1,C,b[0],b[2]),t.add(...p,S,0,l?-1:1,0,2,C,b[0],b[2]),n.add(...p,S,0,l?-1:1,0,0,C,0,1),l&&r.add(...p,S,0,-1,0,0,C,0,1),h.bank.set([...x,C,...b,S],8*i);let w=l?-x[1]/b[1]:7.82,T=[x[0]+w*b[0],l?0:x[1]+w*b[1],x[2]+w*b[2]],E=.2+.163*w;h.beam(x,T,.2,E,S,C*.095,l?C*.011:0),h.ray(x,T,.13,S,C*.11,.39*E,0);let D=[x[0]+b[0]*.36,x[1]+b[1]*.36,x[2]+b[2]*.36];h.ray(x,D,.17,S,.5*C,.14,0),l?h.spot(T[0],T[2],E/-b[1],E,Math.atan2(b[2],b[0]),S,.19*C,.085):h.spot(p[0],p[2],1.22,.84,0,S,.14*C)}h.bank.set([i,l,p,m.dropAge,m.hat],32);for(let e=0;e<T;e++){let t=i%1+e,n=(3.5-t)*1.62,r=Math.exp(-(((m.dropAge-.17*t)*3.8)**2)),a=m.at(.92-t*.122),o=2.36+.36*Math.sin(1.17*n+.41*l)+.17*a,s=.746+.052*t+.128*a+.085*m.bass+.14*g+.35*r;h.bank.set([n,o,-.24*n+.18*Math.cos(l*.3+t),s],40+4*e)}}}}),k=async e=>{if(new URLSearchParams(location.search).get(`scene`)===`hall`){let{default:t}=await l(async()=>{let{default:e}=await import(`./hall-XsLKgUyz.js`);return{default:e}},[],import.meta.url);return t(e)}return O(e)};[e(`scene`,`Turbine hall`,{value:`hall`,help:`A sunlit hall instead of the dark stage. Colors apply to the stage.`}),...r([])];export{k as default,u as t};