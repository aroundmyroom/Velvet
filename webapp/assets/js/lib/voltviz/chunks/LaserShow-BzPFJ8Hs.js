import{i as e,r as t}from"./audio-CgCPTcQb.js";import{$ as n,B as r,H as i,N as a,R as o,X as s,et as c,lt as l,n as u,r as d,st as ee,t as te,u as f,ut as p,y as m}from"./three-tQdUWBpP.js";var h=24,g=48,_=3,v=6,ne=4.5,y=0,b=1,x=2,S=[`#ff1f7a`,`#9160ff`,`#4775ff`],re=`#2b58ff`,C=`#110b22`,ie=`#240d2a`,w=[{a:106.9,c:x,i:.9},{a:96.5,c:y,i:.55},{a:127,c:y,i:.9},{a:130.5,c:y,i:.7},{a:12.5,c:b,i:.85},{a:6,c:y,i:.45},{a:2.8,c:b,i:.55},{a:172,c:b,i:.6},{a:181.5,c:y,i:1.25},{a:190.5,c:b,i:.75},{a:201,c:b,i:.7},{a:210,c:x,i:.8},{a:226,c:y,i:.65},{a:243.5,c:y,i:1},{a:252,c:x,i:.9},{a:263,c:b,i:.6},{a:282.7,c:x,i:.9},{a:291,c:b,i:.6},{a:304,c:y,i:.95},{a:318,c:y,i:.9},{a:331,c:y,i:.75},{a:344,c:y,i:.85},{a:351.5,c:b,i:.8},{a:355,c:y,i:.6}],T=[1,4],E=Array.from({length:g},(e,t)=>{let n=`xyz`[w[t%h].c];return`    beam(uBeam[${t}], ${t<h?`vl`:`vr`}, roomC.${n}, colC.${n});`}).join(`
`),ae=`void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }`,D=289,O=`
  // lattice hash on small, wrapped coordinates: a hash of large values differs between the
  // neighbouring cells sharing a corner on some GPUs (FMA / rounding), which shows as seams
  float lattice(vec2 i) {
    vec3 p3 = fract(vec3(mod(i, ${D}.0).xyx) * 0.1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }
`,oe=`
  ${O}
  void main() {
    vec2 i = floor(gl_FragCoord.xy);
    gl_FragColor = vec4(lattice(i), lattice(i + vec2(1.0, 0.0)), lattice(i + vec2(0.0, 1.0)), lattice(i + vec2(1.0, 1.0)));
  }
`,se=`
  #define BEAMS ${g}
  #define FANS ${v}
  uniform vec2 uResolution;   // device pixels
  uniform vec4 uEmit;         // left xy, right xy (device pixels, y up)
  uniform vec4 uBeam[BEAMS];  // dir.xy, 0.6 and 0.4 x intensity (first half: left emitter)
  uniform vec3 uPal[3];       // beam colours
  uniform vec4 uFan[FANS];    // dir.xy, half width (rad), intensity
  uniform float uFanCos2[FANS]; // squared cos of the angle beyond which a fan adds nothing
  uniform vec3 uFanCol;
  uniform vec3 uBgTop;
  uniform vec3 uBgBottom;
  uniform float uUnit;        // device pixels per reference pixel (reference = 1250 px tall)
  uniform float uGlow;        // halo gain (bass, mids)
  uniform float uCore;        // white in the beam cores (highs)
  uniform float uFog;         // fog brightness (level)
  uniform float uFlare;       // emitter flare (beat)
  uniform float uDrift;       // fog drift phase
  uniform float uSeed;
  uniform highp sampler2D uLattice;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  ${O}
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
  #ifdef BAKED_LATTICE
    // the four lattice hashes of each wrapped cell, baked once by latticeShader (the same code, so
    // the same values): one fetch instead of four hashes. Nearest texel centre with REPEAT
    // wrapping: the texture does the mod 289.
    vec4 c = texture(uLattice, (i + 0.5) * (1.0 / ${D}.0));
  #else
    vec4 c = vec4(lattice(i), lattice(i + vec2(1.0, 0.0)), lattice(i + vec2(0.0, 1.0)), lattice(i + vec2(1.0, 1.0)));
  #endif
    return mix(mix(c.x, c.y, u.x), mix(c.z, c.w, u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
    for (int i = 0; i < 5; i++) { v += a * noise(p); p = r * p * 2.03 + 17.1; a *= 0.5; }
    return v;
  }
  // coarse fbm for the domain warp (the fine octaves would be smeared away anyway)
  float fbm3(vec2 p) {
    return 0.5 * noise(p) + 0.25 * noise(p * 2.03 + 17.1) + 0.125 * noise(p * 4.1 - 9.3) + 0.0625;
  }

  // per-pixel constants of the beams, set once in main (the divisions are reciprocals on the math unit)
  const float LOG2E = 1.442695;
  float frontLo, frontInv, frontOff, fadeK, roomK, nearD, openInv, halo1K, halo2K, coreK, hazeK, glow1, glow2, hazeA;
  float white;

  void beam(vec4 b, vec2 v, inout float room, inout float col) {
    float t = dot(v, b.xy);
    if (t <= frontLo) return;  // behind the emitter: front = 0, nothing to add
    float d = abs(v.x * b.y - v.y * b.x);
    float x = clamp(t * frontInv + frontOff, 0.0, 1.0);
    float k = (x * x * (3.0 - 2.0 * x)) * (b.z + b.w * exp2(t * fadeK));
    room += k * exp2(d * roomK);
    if (d > nearD) return;  // far from this beam: nothing visible left to add
    // halos and haze open up over the first ~80 px, so the converging beams keep the emitter a point
    float o = clamp(t * openInv, 0.0, 1.0);
    float open = 0.2 + 0.8 * (o * o * (3.0 - 2.0 * o));
    float core = exp2(d * d * coreK) * (0.45 + 0.55 * open);
    // halo (x uGlow) and haze, with their gains folded into per-pixel constants
    float halo = exp2(d * halo1K) * glow1 + exp2(d * halo2K) * glow2 + exp2(d * hazeK) * hazeA;
    col += k * (core * 1.6 + halo * open);
    white += k * core;
  }

  void main() {
    vec2 p = gl_FragCoord.xy;
    float u = uUnit;
    float lw = max(u, 0.75);  // never thinner than a device pixel can antialias

    // drifting smoke, domain-warped (shared by the fans, the beam haze and the room)
    vec2 q = p / (330.0 * u);
    vec2 w = vec2(fbm3(q + vec2(uDrift * 0.6, 3.1)), fbm3(q + vec2(5.2, -uDrift * 0.4)));
    float smoke = fbm(q * 1.3 + w * 1.6 + vec2(uDrift * 0.25, uDrift * 0.1));
    float fog = smoothstep(0.25, 0.85, smoke);

    vec3 roomC = vec3(0.0), colC = vec3(0.0);
    white = 0.0;
    frontLo = -1.5 * lw; frontInv = 1.0 / (4.5 * lw); frontOff = 1.5 * lw * frontInv;
    fadeK = -LOG2E / (1400.0 * u); roomK = -LOG2E / (260.0 * u); nearD = 110.0 * u;
    openInv = 1.0 / (80.0 * u); halo1K = -LOG2E / (3.5 * u); halo2K = -LOG2E / (12.0 * u);
    coreK = -LOG2E / (lw * lw * 2.2); hazeK = -LOG2E / (34.0 * u);
    glow1 = 0.9 * uGlow; glow2 = 0.35 * uGlow; hazeA = 0.07 * (0.35 + 0.9 * fog);

    // thin beams, unrolled: constant indices keep the beam uniforms in registers
    vec2 vl = p - uEmit.xy, vr = p - uEmit.zw;
${E}
    mat3 pal = mat3(uPal[0], uPal[1], uPal[2]);
    vec3 room = pal * roomC;
    vec3 col = pal * colC + vec3(white * uCore);

    // smoky sheet fans
    for (int i = 0; i < FANS; i++) {
      vec4 f = uFan[i];
      if (f.w <= 0.001) continue;
      vec2 v = p - (i < FANS / 2 ? uEmit.xy : uEmit.zw);
      float t = dot(v, f.xy);
      // outside the wedge (angle > 1.6 half widths, tested with a margin) nothing is added
      float r2 = dot(v, v);
      if (t <= 0.0 || t * t < r2 * uFanCos2[i]) continue;
      float r = sqrt(r2);
      float s = v.x * f.y - v.y * f.x;
      float da = abs(atan(s, t));
      float hw = f.z;
      float inside = smoothstep(hw, hw * 0.82, da) * smoothstep(0.0, 6.0 * u, t);
      float edgeD = r * abs(da - hw);
      float edge = exp(-edgeD * edgeD / (lw * lw * 4.0)) * 1.0 + exp(-edgeD / (6.0 * u)) * 0.45;
      edge *= smoothstep(0.0, 6.0 * u, t) * step(da, hw * 1.6);
      float body = inside * (0.75 + 1.2 * fog) * (0.65 + 0.35 * smoothstep(0.0, hw, da));
      float near = 0.7 + 0.3 * exp(-r / (900.0 * u));
      col += f.w * near * (uFanCol * (body * 1.8 + edge * 1.5) + vec3(edge * 0.4));
      room += f.w * uFanCol * inside * 0.6;
    }

    // emitter flares
    float starK = -LOG2E / (0.9 * lw), starX = -LOG2E / (26.0 * u), starY = -LOG2E / (18.0 * u);
    for (int i = 0; i < 2; i++) {
      vec2 v = p - (i == 0 ? uEmit.xy : uEmit.zw);
      float r = length(v);
      float dot0 = exp(-r / (1.1 * u)) * 1.0 + exp(-r / (8.0 * u)) * 0.06;
      vec2 a = abs(v);
      float star = exp2(a.y * starK + a.x * starX) + exp2(a.x * starK + a.y * starY);
      col += uFlare * (vec3(1.0, 0.75, 0.95) * dot0 + vec3(0.9, 0.6, 1.0) * star * 0.12);
    }

    // the room: gradient, fog lit by the beams, vignette
    float y = gl_FragCoord.y / uResolution.y;
    vec3 bg = mix(uBgBottom, uBgTop, smoothstep(0.05, 0.95, y));
    bg *= 0.75 + 0.5 * fog;
    bg += room * (0.007 + 0.016 * fog) * uFog;
    vec2 c = gl_FragCoord.xy / uResolution - 0.5;
    float vig = 1.0 - 0.45 * dot(c, c);

    vec3 hdr = col;
    vec3 outc = bg * vig + (1.0 - exp(-hdr * 1.1));
    outc += (hash(gl_FragCoord.xy + uSeed) - 0.5) / 255.0;
    gl_FragColor = vec4(outc, 1.0);
  }
`,k=Math.PI/180,ce=e=>(e%360+540)%360-180,A=({container:y,width:b,height:x,dpr:E})=>{let O=te(y,b,x,E,{antialias:!1}),A=new n,le=new r(-1,1,1,-1,0,1),j={uResolution:{value:new ee(b*E,x*E)},uEmit:{value:new l},uBeam:{value:Array.from({length:g},()=>new l)},uPal:{value:S.map(()=>new f)},uFan:{value:Array.from({length:v},()=>new l)},uFanCos2:{value:Array(v).fill(1)},uFanCol:{value:new f},uBgTop:{value:new f},uBgBottom:{value:new f},uUnit:{value:1},uGlow:{value:1},uCore:{value:.18},uFog:{value:1},uFlare:{value:1},uDrift:{value:0},uSeed:{value:0},uLattice:{value:null}},ue=new c({uniforms:j,vertexShader:ae,fragmentShader:se,depthTest:!1,depthWrite:!1}),M=new a(new i(2,2),ue);M.frustumCulled=!1,A.add(M);let N=null,de=()=>{if(!N)return;let e=new c({vertexShader:ae,fragmentShader:oe,depthTest:!1,depthWrite:!1});M.material=e,O.setRenderTarget(N),O.render(A,le),O.setRenderTarget(null),M.material=ue,e.dispose()};O.extensions.has(`EXT_color_buffer_float`)&&(N=new p(D,D,{type:m,minFilter:o,magFilter:o,depthBuffer:!1,wrapS:s,wrapT:s}),de(),j.uLattice.value=N.texture,ue.defines.BAKED_LATTICE=``);let fe=()=>de();O.domElement.addEventListener(`webglcontextrestored`,fe);let P=e=>new f().setStyle(e,``),pe=S.map(P),me=P(re),he=P(C),ge=P(ie),_e=NaN,ve=e=>{if(e===_e)return;_e=e;let t=e/360;pe.forEach((e,n)=>j.uPal.value[n].copy(e).offsetHSL(t,0,0)),j.uFanCol.value.copy(me).offsetHSL(t,0,0),j.uBgTop.value.copy(he).offsetHSL(t,0,0),j.uBgBottom.value.copy(ge).offsetHSL(t,0,0)},F=w.map(e=>e.a),ye=new Float64Array(h),I=0,L=0,R=0,be=0,z=0,xe=0,Se=0,B=0,V=0,H=0,U=0,W=1,G=0,K=0,q=0,Ce=0,we=0,J=0,Te=0,Ee=0,Y=0,X=Array.from({length:_},(e,t)=>({k:T[t]??-1,w:+(t<T.length),on:t<T.length,since:t})),Z=null,De=_,Oe=0,Q=0,ke=()=>{if(Z)return;let e=X.findIndex(e=>!e.on&&e.w===0),t=X.filter(e=>e.on);if(e<0||!t.length)return;let n=X.indexOf(t.reduce((e,t)=>t.since<e.since?t:e)),r=X.filter(e=>e.k>=0).map(e=>e.k),i=Array.from({length:h},(e,t)=>t).filter(e=>!r.includes(e)),a=i.filter(e=>r.every(t=>Math.abs(ce(F[e]-F[t]))>=25)),o=a.length?a:i;Object.assign(X[e],{k:o[Math.floor(Math.random()*o.length)],on:!0,since:De++}),Z={from:n,to:e},Q=0},$=new Float64Array(h),Ae=[0,1],je=[2,3],Me=()=>J>.02?1:J<-.02?-1:0,Ne=()=>{let e=Me(),t=(e>0?je:e<0?Ae:[0,1,2,3]).filter(e=>e!==I);return t[Math.floor(Math.random()*t.length)]},Pe=e=>{let t=Me();return t===0||(t>0?je:Ae).includes(e)},Fe=(e,t,n)=>{let r=.3*Math.min(1.25,.85+.15*n);return{lx:e*(.5-r),rx:e*(.5+r),y:t*.5}};return{resize(e,t,n){O.setPixelRatio(n),O.setSize(e,t),j.uResolution.value.set(e*n,t*n)},frame({audio:n,settings:r,dt:i,width:a,height:o,dpr:s}){let c=r.sensitivity,l=Math.min(1,n.bands.bass*c);B+=(l-B)*Math.min(1,i*8);let u=Math.min(1,n.level.rms*2.5*c),d=n.bands,ee=(.4*d.lowMid+.6*d.mid)*c,te=(.6*d.highMid+.4*d.treble)*c,f=Math.min(1,i*6),p=Math.min(1,i/4);K+=(ee-K)*f,q+=(te-q)*f,Ce+=(K-Ce)*p,we+=(q-we)*p,J+=(q-.7*K+.04-J)*p;let m=Math.max(0,Math.min(1,(K-.58)/.25+3*(K-Ce))),g=Math.max(0,Math.min(1,(q-.3)/.3+3*(q-we)));V+=(.85+.55*B+.35*m-V)*Math.min(1,i*10);let v=!n.silent&&n.beat.confidence>=.3;if(R=v?0:R+i,R>3&&I!==0&&(I=0,L=0),t(n)){let t=e(n);H=Math.max(H,t),U=t,W=-W,Y+=.08+.1*g,t>=.5&&++Oe%4==0&&ke(),t>=.5&&++L%8==0&&(L%16==0||!Pe(I))&&(I=Ne(),L=0)}if(n.onsets.hat.hit){let e=2+Math.round(4*g);for(let t=0;t<e;t++){let e=Math.floor(Math.random()*h);$[e]=Math.max($[e],.5+.5*g)}}let y=Math.exp(-i/.09);for(let e=0;e<h;e++)$[e]*=y;H*=Math.exp(-i/.15),U*=Math.exp(-i/.2),Q+=i,!n.silent&&Q>(v?8:4)&&ke();let b=i/.35;for(let e of X)e.w=e.on?Math.min(1,e.w+b):Math.max(0,e.w-b);if(Z){let e=X[Z.from];e.on&&X[Z.to].w>=1&&(e.on=!1),!e.on&&e.w===0&&(e.k=-1,Z=null)}G=Math.max(G*Math.exp(-i/.15),n.onsets.snare.envelope);let x=r.speed*(.3+B);be+=i*x*.9,z+=i*x*1.4,xe+=i*x*.7,Se+=i*r.speed*(.06+.1*u),Te+=i*r.speed*(1.2+2.5*m),Y+=i*r.speed*.05,Ee+=(Y-Ee)*Math.min(1,i/.06);let{lx:S,rx:re,y:C}=Fe(a,o,r.scale);for(let e=0;e<h;e++){let t;if(I===1)t=e<16?20+55*Math.sin(z*.8)+(e/15-.5)*(60+40*B+50*m):180+((e-16)/7-.5)*50+18*Math.sin(z*1.1+1);else if(I===2){let n=Math.min(a,o)*(.28+.06*Math.sin(z*.5)),r=e/h*Math.PI*2+xe;t=Math.atan2(o*.5+n*Math.sin(r)-C,a*.5+n*Math.cos(r)-S)/k}else t=I===3?e<18?(e/17-.5)*(34+22*m)+24*Math.sin(z*.9):180+(e-20.5)*9-12*Math.sin(z*.9):w[e].a+2.5*Math.sin(be+e*.9)*(e%2?1:-1);t+=m*3.5*Math.sin(Te-e*.55),ye[e]=t+U*3.5*W*(e%2?1:-1)}let ie=1-Math.exp(-i/.13);for(let e=0;e<h;e++)F[e]+=ce(ye[e]-F[e])*ie;ve(r.hueShift);let T=Math.min(1,n.onsets.kick.envelope*c),E=Math.min(1,Math.max(H*c,T*.7)),ae=.6+1*E,D=Ee%1;for(let e=0;e<h;e++){let t=w[e],n=((F[e]/360-D)%1+1.5)%1-.5,r=Math.exp(-(n*n)/.006),i=1-.45*g+1.3*g*r,a=t.i*ae*i*(1+.5*$[e]),o=F[e]*k,s=Math.cos(o),c=Math.sin(o);j.uBeam.value[e].set(s,c,.6*a,.4*a),j.uBeam.value[e+h].set(-s,c,.6*a,.4*a)}let oe=.6+.1*u+.45*T+.3*E+.15*m,se=ne*(.9+.2*m)+.5*Math.min(1,G*c);X.forEach((e,t)=>{let n=e.w*e.w*(3-2*e.w);if(e.k<0||n<=0){j.uFan.value[t].w=0,j.uFan.value[t+_].w=0;return}let r=(.4+(se-.4)*n)*k,i=oe*Math.sqrt(n),a=F[e.k]*k;j.uFan.value[t].set(Math.cos(a),Math.sin(a),r,i),j.uFan.value[t+_].set(-Math.cos(a),Math.sin(a),r,i),j.uFanCos2.value[t]=j.uFanCos2.value[t+_]=Math.cos(1.7*r)**2}),j.uResolution.value.set(a*s,o*s),j.uEmit.value.set(S*s,C*s,re*s,C*s),j.uUnit.value=o*s/1250*(.75+.25*r.scale),j.uGlow.value=V*(1-.25*g),j.uCore.value=.18+.45*g,j.uFog.value=.7+.8*u,j.uFlare.value=.85+.6*E,j.uDrift.value=Se,j.uSeed.value=(j.uSeed.value+.618)%64,O.render(A,le)},dispose(){u(A),O.domElement.removeEventListener(`webglcontextrestored`,fe),N?.dispose(),d(O)}}};export{A as default};