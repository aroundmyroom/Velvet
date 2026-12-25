import{a as e,c as t,i as n,r,s as i,t as a}from"./audio-CJlcJ_wn.js";import{a as o,n as s,r as c,t as l}from"./webgl2-dIQP40bx.js";import{t as u}from"./options-B0yfKLTx.js";var d=12,ee=17,f=l+`
layout(std140) uniform U {
  vec4 frame;    // extent in short sides, time step, turbulence phase
  vec4 hits;     // key, kick, snare, hat
  vec4 air;      // draft xy, turbulent speed, gust sign
  vec4 cool;     // RGB, light intensity
  vec4 warm;     // RGB, grain seed
  vec4 mouth[2]; // centre and unit tangent
  vec4 feed[2];  // radius, continuous flow, new cap, initial winding
  vec4 wave[8];
  vec4 core[${d}]; // position, circulation / 2pi, softening squared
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
`,p=f+`
vec2 curl(vec2 p) {
  vec4 c = corners(p);
  vec2 f = fract(p), u = f*f*(3.0-2.0*f);
  return perp(6.0*f*(1.0-f)*vec2(mix(c.y-c.x,c.w-c.z,u.y),mix(c.z-c.x,c.w-c.y,u.x)));
}
void main() {
  vec2 p = (vUv-0.5)*frame.xy;
  vec2 v = air.xy;
  for (int i=0; i<${d}; i++) {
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
`,m=f+`
uniform sampler2D fog;
uniform sampler2D flow;
vec2 trace(float dt) {
  vec2 halfStep = 0.5 * dt * texture(flow,vUv).xy;
  return vUv + dt * texture(flow,vUv + halfStep).xy;
}
`,h=m+`
void main() {
  fragColor = vec4(texture(fog,trace(-frame.z)).rg,0,1);
}
`,te=m+`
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
`,g=f+`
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
`,_=l+`
uniform sampler2D src;
void main() {
  vec2 h = 1.15/vec2(textureSize(src,0));
  vec3 sum = texture(src,vUv).rgb*2.0;
  sum += texture(src,vUv+h).rgb + texture(src,vUv-h).rgb;
  h.y = -h.y;
  sum += texture(src,vUv+h).rgb + texture(src,vUv-h).rgb;
  fragColor = vec4(sum/6.0,1);
}
`,v=f+`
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
`,y=e=>Math.min(1,Math.max(0,e)),b=(e,t,n,r)=>e+(t-e)*(1-Math.exp(-n/r));function ne(e,t,n,r){let i=Math.ceil(r*90),a=r/i;for(let r=0;r<i;r++)for(let r=0;r<2;r++){for(let i of e){let a=t,o=n;for(let t of e){if(i===t)continue;let e=r?i.mx-t.mx:i.x-t.x,n=r?i.my-t.my:i.y-t.y,s=t.spin/(e*e+n*n+t.soft);a-=n*s,o+=e*s}i.vx=a,i.vy=o}for(let t of e)r?(t.x+=t.vx*a,t.y+=t.vy*a,t.soft+=a*.0014,t.spin*=Math.exp(-a*.59)):(t.mx=t.x+t.vx*a*.5,t.my=t.y+t.vy*a*.5)}}var x=[`roll`,`drift`,`crosswind`,`collision`],re={copper:[202,.985,1.12,15,.987,1.65],moon:[214,.69,1.28,168,.26,1.3],orchid:[259,.89,1.38,349,.87,1.85]};function ie(e,t,n,r,i,a){for(let o=0;o<3;o++){let s=(n/60+5-2*o)%6,c=i*(1-r*y(Math.min(s,4-s)));e[t+o]+=(c-e[t+o])*a}}var S=async({container:l})=>{let u=await o(l,`liquidsmoke`,{flow:{fs:p},predict:{fs:h,textures:[`fog`,`flow`]},correct:{fs:te,textures:[`fog`,`flow`,`predicted`]},light:{fs:g,textures:[`fog`]},scatter:{fs:_,textures:[`src`]},finish:{fs:v,screen:!0,textures:[`lit`,`closeGlow`,`wideGlow`]}},116);if(!u.ok)return u.notice;let{gl:f,canvas:m,prog:S,ubo:ae,passes:C}=u,w=ae.data,T=new URLSearchParams(location.search),oe=x.find(e=>e===T.get(`scene`)),se=Object.keys(re).find(e=>e===T.get(`palette`)),E=oe??`roll`,ce=se??`copper`,D,O,k,le,ue,A=[],j=[],M=[],N=1,P=!1,F=!0,I=0,L=0,R=0,de=0,et=0,tt=0,z=0,nt=0,rt=0,it=0,at=1,B=0,V=0,H=0,ot=0,st=0,ct=100,lt=!0,U=10,W=0,ut=0,G=0,K=0,q=0,dt=0,J=0;function Y(){for(let e of j)c(f,e);j.length=A.length=M.length=0}return u.instance({resize(e,t,n){let r=Math.max(1,Math.round(e*n)),i=Math.max(1,Math.round(t*n));if(j.length&&r===m.width&&i===m.height)return;m.width=r,m.height=i,Y(),F=!0,N=Math.max(r,i)/Math.min(r,i);let a=Math.min(r,i,640,Math.sqrt(66e4/N),2048/N),o=(e,t=!1)=>{let n=s(f,Math.round(a*N*e),Math.round(a*e),t?`rgba16f`:`rg16f`);return j.push(n),n};D=o(1/3),O=o(1),k=o(1),le=o(1),ue=o(1,!0);for(let e=1;e<=5;e++)A.push(o(2**-e,!0));C.use(S.finish),P=i>r,f.uniform1i(S.finish.loc(`portrait`),+!!P)},frame({audio:o,settings:s,dt:c}){let{bands:l,beat:u,onsets:f,silent:p}=o,m=s.sensitivity,h=e=>p?0:y(e*m),te=r(o)?n(o):0,g=te>=a,_=.26+.74*y(u.confidence*2);z=Math.max(z*Math.exp(-c/.105),h(te)),nt=Math.max(nt*Math.exp(-c/.12),f.kick.hit?h(f.kick.strength)*_:0),f.snare.hit&&(at*=-1),rt=Math.max(rt*Math.exp(-c/.135),f.snare.hit?h(f.snare.strength)*_:0),it=Math.max(it*Math.exp(-c/.046),f.hat.hit?h(f.hat.strength)*_:0);let v=p?0:m;I=b(I,t((.45*l.sub+.55*l.bass)*v),c,.135),L=b(L,t((.4*l.lowMid+.6*l.mid)*v),c,.2),R=b(R,t(l.treble*1.4*v),c,.14);let x=o.spectrum({fftSize:2048,smoothing:.8}),T=e(320,o.sampleRate,x.length),j=Math.min(x.length,e(3200,o.sampleRate,x.length)),Y=0,en=0;for(let e=T;e<j;e++){let t=(x[e]/255)**3;Y+=t,en+=t*(e-T)/(j-T)}de=b(de,y(en/(Y+.001)*2)-.72,c,.28),B=b(B,i(o.level.rms,v),c,.065);let tn=Math.max(J,1-y(u.confidence*2.5)),nn=1-.28*_+1.47*z+.24*nt+tn*(B-.53)*1.12,X=Math.min(.06,c*s.speed*nn);et+=X*(.7+1.25*L+.64*R),tt+=X*(1.24+2.67*L),ut=(ut+13.77)%71;let rn=p?0:o.level.rms;ot===0&&rn>0&&(V=H=rn),H>0&&(ot+=c),V=b(V,rn,c,.24),H=b(H,rn,c,6),st=p||u.confidence<.3||V<.044?st+c:0,ct+=c;let an=V/Math.max(.015,H);an<1.08&&ct>8&&(lt=!0);let on=g&&ot>4&&lt&&an>1.36&&I>.36;oe||(on?(E=`collision`,ct=W=0,lt=!1):st>2.4?(E=`drift`,W=0):g&&st===0&&(E===`drift`||E===`collision`&&ct>3.6?(E=`roll`,W=0):u.barBeat===0&&++W>=4&&(E=E===`roll`&&R+L>.43?`crosswind`:`roll`,W=0))),se||(ce=E===`drift`?`moon`:E===`crosswind`?`orchid`:`copper`);let Z=F?1:1-Math.exp(-c/.18),sn=E===`crosswind`||E===`collision`;K+=(Number(sn)-K)*Z,J+=(Number(E===`drift`)-J)*Z,dt+=((E===`crosswind`?.145:0)-dt)*Z;let cn=sn?0:E===`drift`?P?-.07:N<1.2?-1.02:-1.36:-.46/N;q+=(cn-q)*Z;let ln=(1-K)*Math.cos(q)*(.205+.07*I),un=(1-K)*Math.sin(q)*(.205+.07*I),dn=Math.max(.5,Math.min(3,s.scale))**.48,Q=(.102+.07*I)*dn*(1-.25*K-.31*J),er=p?0:(.72+.39*L+.16*I)*(1-.11*J),tr=U;U+=X;let $=!p&&(F||on&&!oe||U>.57+.56*J&&g&&f.kick.since<.14||U>1.22+.58*J);if($){U=0,G=(.76+.55*z)*(1-.23*J);let e=o.waveformFloat({fftSize:256});for(let t=0;t<32;t++)w[36+t]=Math.max(-1,Math.min(1,e[t*8]*m))}let nr=.045+.085*J,rr=$?G*(F?1:z*.8):0;$&&(G-=rr);let ir=$?rr:G*(y(U/nr)-y(tr/nr));ne(M,ln,un,X);for(let e=0;e<2;e++){let t=1-2*e,n=(.09+.15*L+J*.24)*Math.sin(tt+e)+de*L*.62,r=q+n*(1-.8*K),i=t*Math.cos(r),a=t*Math.sin(r),o=t*(-N*(.31-.024*K)*(1-J)-J*(P?.38*N:.12)),s=t*(.16*(1-K)+(P?-.11:.15)*J+dt)+Math.sin(tt*.63+e)*.039,c=er*(e?K:1),l=$&&(e===0||sn);if(w.set([o,s,i,a],20+e*4),w.set([Q,c,e?ir*K:ir,F?1.5:.38],28+e*4),l){for(let e of[-1,1]){let t=e*Q*(.46+.31*I+.19*z+.33*K-.26*J);M.push({x:o-e*a*Q,y:s+e*i*Q,mx:0,my:0,vx:0,vy:0,spin:t,soft:(Q*.32)**2})}M.length>d&&M.splice(0,2)}}w.set([N,1,X,et],0),w.set([z,nt,rt,it],4),w.set([ln,un,.081+.088*R+.038*I-.023*J,at],8);let[ar,or,sr,cr,lr,ur]=re[ce];ie(w,12,ar+s.hueShift,or,sr,Z),ie(w,16,cr+s.hueShift,lr,ur,Z),w[15]=1+tn*(.32+3.14*B*B-1),w[19]=ut;for(let e=0;e<d;e++){let t=M[e],n=4*(ee+e);w[n]=t?.x??0,w[n+1]=t?.y??0,w[n+2]=t?.spin??0,w[n+3]=t?.soft??1}ae.upload(),C.draw(D,S.flow),C.draw(le,S.predict,[O.tex,D.tex]),C.draw(k,S.correct,[O.tex,D.tex,le.tex]),[O,k]=[k,O],C.draw(ue,S.light,[O.tex]);let dr=ue;for(let e of A)C.draw(e,S.scatter,[dr.tex]),dr=e;C.draw(null,S.finish,[ue.tex,A[1].tex,A[4].tex]),F=p&&F},dispose:Y})};u(`scene`,`Scene`,x),u(`palette`,`Colors`,Object.keys(re));export{S as default};