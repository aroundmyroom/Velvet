import{a as e,i as t,r as n,t as r}from"./audio-CgCPTcQb.js";import{a as i,n as a,r as o,t as s}from"./webgl2-Ddm7xMPO.js";var c=12,ee=17,l=s+`
layout(std140) uniform U {
  vec4 frame;    // extent in short sides, time step, turbulence phase
  vec4 hits;     // key, kick, snare, hat
  vec4 air;      // draft xy, turbulent speed, gust sign
  vec4 cool;     // RGB, light intensity
  vec4 warm;     // RGB, grain seed
  vec4 mouth[2]; // centre and unit tangent
  vec4 feed[2];  // radius, continuous flow, new cap, initial winding
  vec4 wave[8];
  vec4 core[${c}]; // position, circulation / 2pi, softening squared
};
vec2 perp(vec2 d) { return vec2(-d.y, d.x); }
float sq(float a) { return a*a; }
float bell(float a) { return exp2(-a*a); }
float hash(vec2 p) {
  vec3 q = fract(p.xyx * vec3(0.1031,0.1030,0.0973));
  q += dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
vec4 corners(vec2 p) {
  vec2 i = floor(p);
  return vec4(hash(i),hash(i+vec2(1,0)),hash(i+vec2(0,1)),hash(i+1.0));
}
float noise(vec2 p) {
  vec4 c = corners(p);
  vec2 f = fract(p);
  f = f*f*(3.0-2.0*f);
  return mix(mix(c.x,c.y,f.x), mix(c.z,c.w,f.x), f.y);
}
`,u=l+`
vec2 curl(vec2 p) {
  vec4 c = corners(p);
  vec2 f = fract(p), u = f*f*(3.0-2.0*f);
  return perp(6.0*f*(1.0-f)*vec2(mix(c.y-c.x,c.w-c.z,u.y),mix(c.z-c.x,c.w-c.y,u.x)));
}
void main() {
  vec2 p = (vUv-0.5)*frame.xy;
  vec2 v = air.xy;
  for (int i=0; i<${c}; i++) {
    vec2 d = p-core[i].xy;
    v += perp(d)*(core[i].z/(dot(d,d)+core[i].w));
  }
  float t = frame.w;
  vec2 q = p*7.0 + vec2(-t*0.9,t*0.36);
  v += air.z*(curl(q)+0.7*curl(2.4*q+vec2(t,-t))
           +0.51*curl(5.4*q+1.7*t)+0.4*curl(11.9*q-2.3*t));
  for (int j=0; j<2; j++) {
    vec2 axis = mouth[j].zw;
    vec2 d = p-mouth[j].xy;
    vec2 uv = vec2(dot(d,axis),dot(d,perp(axis))) / feed[j].x;
    float jet = bell(uv.y*1.65)*bell((uv.x+0.25)*0.63);
    float peel = bell((uv.x-2.6)*0.49)*bell(uv.y-0.95*air.w);
    v += feed[j].y*(axis*jet*(0.29+0.78*hits.y) + perp(axis)*peel*air.w*hits.z*0.88);
  }
  fragColor = vec4(v/frame.xy,0,1);
}
`,d=l+`
uniform sampler2D fog;
uniform sampler2D flow;
vec2 trace(float dt) {
  vec2 halfStep = 0.5 * dt * texture(flow,vUv).xy;
  return vUv + dt * texture(flow,vUv + halfStep).xy;
}
`,te=d+`
void main() {
  fragColor = vec4(texture(fog,trace(-frame.z)).rg,0,1);
}
`,f=d+`
uniform sampler2D predicted;
float sampleWave(int i) { return wave[i/4][i%4]; }
float pleat(float t) {
  float k = clamp(t*31.0,0.0,30.999);
  return mix(sampleWave(int(k)),sampleWave(int(k)+1),fract(k));
}

// Launch a curved membrane across the two cores. A little inverse winding
// starts the sheet already rolled around the lip, particularly on first play.
vec2 cap(vec2 p, float winding) {
  vec2 pole = vec2(0,sign(p.y));
  vec2 r = p-pole;
  float angle = -smoothstep(0.0,0.42,abs(p.y))*pole.y*winding/(0.18+dot(r,r));
  vec2 q = pole + cos(angle)*r + sin(angle)*perp(r);
  float n = noise(3.6*q+frame.w);
  float x = q.x-0.43+0.23*sq(q.y)+0.13*pleat(0.5+q.y*0.28)+0.12*(n-0.5);
  float w = 0.8+0.45*n;
  float veil = 0.14*bell(x*5.2) + 0.64*bell(x*32.0*w) + 0.22*bell((x+0.28)*30.0);
  float silk = bell((x-0.12-0.11*n)*38.0)+0.3*bell((x+0.19)*32.0);
  return vec2(veil,0.45*silk)*bell(q.y*0.62)*(0.4+0.94*n)*(1.0-smoothstep(1.45,1.92,abs(q.y)));
}
vec2 source(int j, vec2 p) {
  vec2 axis = mouth[j].zw;
  vec2 d = p-mouth[j].xy;
  vec2 q = vec2(dot(d,axis),dot(d,perp(axis)))/feed[j].x;
  if (abs(q.x)>3.6 || abs(q.y)>2.7) return vec2(0);
  float t = frame.w + float(j)*19.0;
  float n = noise(q*vec2(2.5,4.0)-vec2(t*4.0,t*0.3));
  float y = q.y+0.115*sin(q.x*3.4-t*3.0)+0.095*(n-0.5);
  float tail = bell((q.x+1.22)*1.9);
  float veil = 0.09*bell(3.4*y)+0.3*bell(30.0*(y+0.22+0.08*n));
  float silk = bell(28.0*y)+0.35*bell(17.0*(y-0.17-0.09*n));
  float tear = hits.z*bell(q.x-1.6)*bell(19.0*(y-air.w*0.8));
  vec2 smoke = vec2(veil,0.5*silk)*tail*(0.32+n)*(1.0+1.8*hits.y);
  smoke.y += 1.8*tear;
  smoke *= frame.z*6.8*feed[j].y;
  if (feed[j].z>0.0) smoke += feed[j].z*cap(q,feed[j].w);
  return j==0 ? smoke : mix(smoke,smoke.yx,0.88);
}
void main() {
  vec2 back = trace(-frame.z);
  vec2 size = vec2(textureSize(fog,0));
  vec2 base = (floor(back*size-0.5)+0.5)/size;
  vec2 a = texture(fog,base).rg;
  vec2 b = textureOffset(fog,base,ivec2(1,0)).rg;
  vec2 c = textureOffset(fog,base,ivec2(0,1)).rg;
  vec2 d = textureOffset(fog,base,ivec2(1,1)).rg;
  // MacCormack correction limited to the four donors at the departure point.
  vec2 error = texture(fog,vUv).rg - texture(predicted,trace(frame.z)).rg;
  vec2 s = texture(predicted,vUv).rg + 0.49*error;
  s = clamp(s,min(min(a,b),min(c,d)),max(max(a,b),max(c,d)));
  vec2 edge = min(back,1.0-back)*frame.xy;
  s *= smoothstep(0.0,0.002,min(edge.x,edge.y));
  s *= exp(-frame.z*vec2(0.76,1.21));
  vec2 p = (vUv-0.5)*frame.xy;
  if (feed[0].y>0.0) s += source(0,p);
  if (feed[1].y>0.0) s += source(1,p);
  fragColor = vec4(min(s,vec2(1.45)),0,1);
}
`,ne=l+`
uniform sampler2D fog;
float depth(vec2 p) { return dot(texture(fog,p).rg,vec2(1.0)); }
void main() {
  vec2 dye = texture(fog,vUv).rg;
  float m = dye.x+dye.y;
  vec2 ray = vec2(0.54,-0.84)/frame.xy;
  float nearKey = depth(vUv+ray*0.003);
  float nearFill = depth(vUv-ray*0.003);
  float path = nearKey*0.42+depth(vUv+ray*0.011)*0.72+
               depth(vUv+ray*0.026)*0.92+depth(vUv+ray*0.065)*0.8;
  float transmission = exp2(-5.4*path);
  vec2 texel = 1.0/vec2(textureSize(fog,0));
  vec2 grad = vec2(depth(vUv+vec2(texel.x,0))-depth(vUv-vec2(texel.x,0)),
                   depth(vUv+vec2(0,texel.y))-depth(vUv-vec2(0,texel.y)));
  float edge = length(grad);
  float slope = clamp(4.5*(nearFill-nearKey),-0.85,1.5);
  float crest = max(0.0,m-0.5*(nearKey+nearFill));
  float rim = min(1.0,10.0*crest + 3.8*edge);
  // Very thin scattered light peaks where the density changes fastest.
  float lace = edge/(0.014 + m);
  float veil = 0.73 + 0.82*min(1.0,lace*1.35);
  vec3 body = cool.rgb*dye.x + warm.rgb*dye.y;
  float key = (0.19+1.35*transmission)*(1.0+0.8*slope);
  vec3 light = body*veil*(0.105+key*(0.78+4.0*hits.x));
  light += warm.rgb*m*(0.018+hits.z*0.48)*max(0.0,-slope);
  light += mix(body,vec3(m),0.48)*rim*(0.66+1.2*hits.x+hits.w*2.35);
  light += vec3(0.9,0.94,1.0)*m*m*(0.015+0.38*rim);
  float glint = hits.x*hits.x;
  light += glint*sqrt(body)*0.43*(0.6+transmission);
  fragColor = vec4(light*cool.w,1);
}
`,p=s+`
uniform sampler2D src;
void main() {
  vec2 h = 1.15/vec2(textureSize(src,0));
  vec3 sum = texture(src,vUv).rgb*2.0;
  sum += texture(src,vUv+h).rgb + texture(src,vUv-h).rgb;
  h.y = -h.y;
  sum += texture(src,vUv+h).rgb + texture(src,vUv-h).rgb;
  fragColor = vec4(sum/6.0,1);
}
`,m=l+`
uniform sampler2D lit;
uniform bool portrait;
uniform sampler2D closeGlow;
uniform sampler2D wideGlow;

// Catmull-Rom reconstruction. Combine the two inner taps with linear
// filtering, skipping the four tiny corner weights and renormalising.
vec3 reconstruct(vec2 uv) {
  vec2 sz = vec2(textureSize(lit,0));
  vec2 pos = uv*sz, centre = floor(pos-0.5)+0.5, f = pos-centre;
  vec2 a = -0.5*f*(1.0-f)*(1.0-f);
  vec2 b = -0.5*f*f*(1.0-f);
  vec2 middle = 1.0-a-b;
  vec2 sampleAt = (centre+(f+a-2.0*b)/middle)/sz;
  vec2 left = (centre-1.0)/sz, right = (centre+2.0)/sz;
  vec3 c = texture(lit,sampleAt).rgb*middle.x*middle.y;
  c += middle.y*(a.x*texture(lit,vec2(left.x,sampleAt.y)).rgb
               + b.x*texture(lit,vec2(right.x,sampleAt.y)).rgb);
  c += middle.x*(a.y*texture(lit,vec2(sampleAt.x,left.y)).rgb
               + b.y*texture(lit,vec2(sampleAt.x,right.y)).rgb);
  return max(vec3(0), c/(1.0-(a.x+b.x)*(a.y+b.y)));
}
void main() {
  // Rotate the entire light sheet into the long axis in portrait.
  vec2 uv = !portrait ? vUv : vec2(1.0-vUv.y,vUv.x);
  vec3 c = reconstruct(uv);
  vec3 close = texture(closeGlow,uv).rgb;
  vec3 wide = texture(wideGlow,uv).rgb;
  c += 0.32*max(c-close,vec3(0));
  c += 0.09*close + 0.16*wide;
  vec2 d = vUv-0.5;
  c *= (1.0-0.98*dot(d,d))*1.57;
  c = max(c,vec3(0.0));
  c = (c*(2.51*c+0.03))/(c*(2.43*c+0.59)+0.14);
  c = sqrt(c) + vec3(0.006,0.011,0.022);
  c += (hash(gl_FragCoord.xy+warm.w)-0.5)*(0.012+0.026*min(1.0,c.g));
  fragColor = vec4(c,1);
}
`,h=e=>Math.min(1,Math.max(0,e)),g=(e,t,n,r)=>e+(t-e)*(1-Math.exp(-n/r));function re(e,t,n,r){let i=Math.ceil(r*90),a=r/i;for(let r=0;r<i;r++)for(let r=0;r<2;r++){for(let i of e){let a=t,o=n;for(let t of e){if(i===t)continue;let e=r?i.mx-t.mx:i.x-t.x,n=r?i.my-t.my:i.y-t.y,s=t.spin/(e*e+n*n+t.soft);a-=n*s,o+=e*s}i.vx=a,i.vy=o}for(let t of e)r?(t.x+=t.vx*a,t.y+=t.vy*a,t.soft+=a*.0014,t.spin*=Math.exp(-a*.59)):(t.mx=t.x+t.vx*a*.5,t.my=t.y+t.vy*a*.5)}}var _=[`roll`,`drift`,`crosswind`,`collision`],ie={copper:[202,.985,1.12,15,.987,1.65],moon:[214,.69,1.28,168,.26,1.3],orchid:[259,.89,1.38,349,.87,1.85]};function ae(e,t,n,r,i,a){for(let o=0;o<3;o++){let s=(n/60+5-2*o)%6,c=i*(1-r*h(Math.min(s,4-s)));e[t+o]+=(c-e[t+o])*a}}var v=async({container:s})=>{let l=await i(s,`liquidsmoke`,{flow:{fs:u},predict:{fs:te,textures:[`fog`,`flow`]},correct:{fs:f,textures:[`fog`,`flow`,`predicted`]},light:{fs:ne,textures:[`fog`]},scatter:{fs:p,textures:[`src`]},finish:{fs:m,screen:!0,textures:[`lit`,`closeGlow`,`wideGlow`]}},116);if(!l.ok)return l.notice;let{gl:d,canvas:v,prog:y,ubo:oe,passes:b}=l,x=oe.data,S=new URLSearchParams(location.search),se=_.find(e=>e===S.get(`scene`)),ce=Object.keys(ie).find(e=>e===S.get(`palette`)),C=se??`roll`,le=ce??`copper`,w,T,E,ue,D,O=[],k=[],A=[],j=1,M=!1,N=!0,P=0,F=0,I=0,de=0,fe=0,pe=0,L=0,R=0,me=0,he=0,ge=1,z=0,B=0,V=0,_e=0,H=0,U=100,ve=!0,W=10,G=0,ye=0,K=0,q=0,J=0,be=0,Y=0;function xe(){for(let e of k)o(d,e);k.length=O.length=A.length=0}return l.instance({resize(e,t,n){let r=Math.max(1,Math.round(e*n)),i=Math.max(1,Math.round(t*n));if(k.length&&r===v.width&&i===v.height)return;v.width=r,v.height=i,xe(),N=!0,j=Math.max(r,i)/Math.min(r,i);let o=Math.min(r,i,640,Math.sqrt(66e4/j),2048/j),s=(e,t=!1)=>{let n=a(d,Math.round(o*j*e),Math.round(o*e),t?`rgba16f`:`rg16f`);return k.push(n),n};w=s(1/3),T=s(1),E=s(1),ue=s(1),D=s(1,!0);for(let e=1;e<=5;e++)O.push(s(2**-e,!0));b.use(y.finish),M=i>r,d.uniform1i(y.finish.loc(`portrait`),+!!M)},frame({audio:i,settings:a,dt:o}){let{bands:s,beat:l,onsets:u,silent:d}=i,te=a.sensitivity,f=e=>d?0:h(e*te),ne=n(i)?t(i):0,p=ne>=r,m=.26+.74*h(l.confidence*2);L=Math.max(L*Math.exp(-o/.105),f(ne)),R=Math.max(R*Math.exp(-o/.12),u.kick.hit?f(u.kick.strength)*m:0),u.snare.hit&&(ge*=-1),me=Math.max(me*Math.exp(-o/.135),u.snare.hit?f(u.snare.strength)*m:0),he=Math.max(he*Math.exp(-o/.046),u.hat.hit?f(u.hat.strength)*m:0),P=g(P,f(.45*s.sub+.55*s.bass),o,.135),F=g(F,f(.4*s.lowMid+.6*s.mid),o,.2),I=g(I,f(s.treble*1.8),o,.14);let _=i.spectrum({fftSize:2048,smoothing:.8}),v=e(320,i.sampleRate,_.length),S=Math.min(_.length,e(3200,i.sampleRate,_.length)),k=0,xe=0;for(let e=v;e<S;e++){let t=(_[e]/255)**3;k+=t,xe+=t*(e-v)/(S-v)}de=g(de,h(xe/(k+.001)*2)-.72,o,.28),z=g(z,f(i.level.rms*5),o,.065);let Se=Math.max(Y,1-h(l.confidence*2.5)),Ce=1-.28*m+1.47*L+.24*R+Se*(z-.53)*1.12,X=Math.min(.06,o*a.speed*Ce);fe+=X*(.7+1.25*F+.64*I),pe+=X*(1.24+2.67*F),ye=(ye+13.77)%71;let we=d?0:i.level.rms;_e===0&&we>0&&(B=V=we),V>0&&(_e+=o),B=g(B,we,o,.24),V=g(V,we,o,6),H=d||l.confidence<.3||B<.044?H+o:0,U+=o;let Te=B/Math.max(.015,V);Te<1.08&&U>8&&(ve=!0);let Ee=p&&_e>4&&ve&&Te>1.36&&P>.36;se||(Ee?(C=`collision`,U=G=0,ve=!1):H>2.4?(C=`drift`,G=0):p&&H===0&&(C===`drift`||C===`collision`&&U>3.6?(C=`roll`,G=0):l.barBeat===0&&++G>=4&&(C=C===`roll`&&I+F>.43?`crosswind`:`roll`,G=0))),ce||(le=C===`drift`?`moon`:C===`crosswind`?`orchid`:`copper`);let Z=N?1:1-Math.exp(-o/.18),De=C===`crosswind`||C===`collision`;q+=(Number(De)-q)*Z,Y+=(Number(C===`drift`)-Y)*Z,be+=((C===`crosswind`?.145:0)-be)*Z;let Oe=De?0:C===`drift`?M?-.07:j<1.2?-1.02:-1.36:-.46/j;J+=(Oe-J)*Z;let ke=(1-q)*Math.cos(J)*(.205+.07*P),Ae=(1-q)*Math.sin(J)*(.205+.07*P),je=Math.max(.5,Math.min(3,a.scale))**.48,Q=(.102+.07*P)*je*(1-.25*q-.31*Y),Me=d?0:(.72+.39*F+.16*P)*(1-.11*Y),Ne=W;W+=X;let $=!d&&(N||Ee&&!se||W>.57+.56*Y&&p&&u.kick.since<.14||W>1.22+.58*Y);if($){W=0,K=(.76+.55*L)*(1-.23*Y);let e=i.waveformFloat({fftSize:256});for(let t=0;t<32;t++)x[36+t]=Math.max(-1,Math.min(1,e[t*8]*te))}let Pe=.045+.085*Y,Fe=$?K*(N?1:L*.8):0;$&&(K-=Fe);let Ie=$?Fe:K*(h(W/Pe)-h(Ne/Pe));re(A,ke,Ae,X);for(let e=0;e<2;e++){let t=1-2*e,n=(.09+.15*F+Y*.24)*Math.sin(pe+e)+de*F*.62,r=J+n*(1-.8*q),i=t*Math.cos(r),a=t*Math.sin(r),o=t*(-j*(.31-.024*q)*(1-Y)-Y*(M?.38*j:.12)),s=t*(.16*(1-q)+(M?-.11:.15)*Y+be)+Math.sin(pe*.63+e)*.039,ee=Me*(e?q:1),l=$&&(e===0||De);if(x.set([o,s,i,a],20+e*4),x.set([Q,ee,e?Ie*q:Ie,N?1.5:.38],28+e*4),l){for(let e of[-1,1]){let t=e*Q*(.46+.31*P+.19*L+.33*q-.26*Y);A.push({x:o-e*a*Q,y:s+e*i*Q,mx:0,my:0,vx:0,vy:0,spin:t,soft:(Q*.32)**2})}A.length>c&&A.splice(0,2)}}x.set([j,1,X,fe],0),x.set([L,R,me,he],4),x.set([ke,Ae,.081+.088*I+.038*P-.023*Y,ge],8);let[Le,Re,ze,Be,Ve,He]=ie[le];ae(x,12,Le+a.hueShift,Re,ze,Z),ae(x,16,Be+a.hueShift,Ve,He,Z),x[15]=1+Se*(.32+3.14*z*z-1),x[19]=ye;for(let e=0;e<c;e++){let t=A[e],n=4*(ee+e);x[n]=t?.x??0,x[n+1]=t?.y??0,x[n+2]=t?.spin??0,x[n+3]=t?.soft??1}oe.upload(),b.draw(w,y.flow),b.draw(ue,y.predict,[T.tex,w.tex]),b.draw(E,y.correct,[T.tex,w.tex,ue.tex]),[T,E]=[E,T],b.draw(D,y.light,[T.tex]);let Ue=D;for(let e of O)b.draw(e,y.scatter,[Ue.tex]),Ue=e;b.draw(null,y.finish,[D.tex,O[1].tex,O[4].tex]),N=d&&N},dispose:xe})};export{v as default};