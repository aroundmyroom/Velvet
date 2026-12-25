import{i as e,r as t}from"./audio-CJlcJ_wn.js";import{$ as n,D as r,H as i,K as a,N as o,P as s,S as ee,T as te,U as ne,V as re,a as c,ct as l,et as u,g as ie,h as ae,lt as oe,n as d,r as f,st as se,t as ce,u as p,ut as m,x as le}from"./three-D-LfxOY5.js";var ue=[[{p:[0,0,0],s:[.5,2.6,.5]}],[{p:[0,0,0],s:[.42,2.2,.42]},{p:[0,1.2,0],s:[.8,.22,.6]},{p:[0,-1.2,0],s:[.8,.22,.6]}],[{p:[-.32,0,0],s:[.38,2.4,.5]},{p:[.32,.25,0],s:[.38,2,.5]}],[{p:[-.42,0,0],s:[.36,1.5,.55],rz:-32},{p:[.42,0,0],s:[.36,1.5,.55],rz:32}],[{p:[0,0,0],s:[.46,1.9,.5]},{p:[.5,.75,0],s:[1,.4,.5]}],[{p:[0,0,0],s:[1.1,.5,1]},{p:[0,.42,0],s:[.75,.38,.7]},{p:[0,.75,0],s:[.4,.3,.4]}],[{p:[0,-.2,0],s:[.32,1.8,.36]},{p:[-.28,.65,0],s:[.26,.9,.36],rz:-42},{p:[.28,.65,0],s:[.26,.9,.36],rz:42}],[{p:[0,-.62,0],s:[1.45,.3,.45]},{p:[-.58,.05,0],s:[.3,1.4,.45]},{p:[.58,.05,0],s:[.3,1.4,.45]}],[{p:[0,0,0],s:[1,1,1]},{p:[.52,.52,.25],s:[.4,.4,.4]}],[{p:[0,0,0],s:[.62,.62,1.7],rz:45}],[{p:[0,0,0],s:[1.6,.34,.8]},{p:[.3,.3,0],s:[.3,.5,.8],ry:0}]],de=20,et=60,tt=9,h=[.3,.5,1,1.6,1.6,.7,.2,.04,0],nt=[2,4,2,6,4],g=[{dark:`#001458`,main:`#0a62d0`,mid:`#868ee8`,lit:`#eeb6fb`,hot:`#fff0ff`,edge:`#fff0ff`,near:`#ffc4ff`,far:`#3a8cff`},{dark:`#2b0038`,main:`#c3168f`,mid:`#9a5cf0`,lit:`#5ff4ff`,hot:`#e6ffff`,edge:`#f0ffff`,near:`#9ef8ff`,far:`#ff3fae`},{dark:`#1c0045`,main:`#6a25ff`,mid:`#c040e8`,lit:`#ff5fb4`,hot:`#ffe2f2`,edge:`#ffeaf6`,near:`#ff8ccc`,far:`#8f4dff`},{dark:`#00241c`,main:`#00a884`,mid:`#7ee05a`,lit:`#e2ff3a`,hot:`#f4ffa0`,edge:`#f8ffd8`,near:`#f2ff8a`,far:`#10ffb0`},{dark:`#2e0c00`,main:`#e05000`,mid:`#ff8a30`,lit:`#ffc04a`,hot:`#ffe0a0`,edge:`#c8ffff`,near:`#6cf6ff`,far:`#ff5a10`},{dark:`#002033`,main:`#009fd6`,mid:`#b45adc`,lit:`#ff3d94`,hot:`#ffc0de`,edge:`#f0ffff`,near:`#ff86c4`,far:`#00c4ff`}],_=Object.keys(g[0]),rt=1.2,it=`varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,at=`
  attribute float aTone;
  varying vec3 vLocal;
  varying vec3 vSize;
  varying vec3 vNLocal;
  varying vec3 vNView;
  varying vec3 vView;
  varying float vTone;
  void main() {
    vLocal = position;
    vNLocal = normal;
    vTone = aTone;
    vSize = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
    mat4 mv = modelViewMatrix * instanceMatrix;
    // box normals lie along the scaled axes, so the plain matrix keeps their direction
    vNView = normalize(mat3(mv) * normal);
    vec4 vp = mv * vec4(position, 1.0);
    vView = vp.xyz;
    gl_Position = projectionMatrix * vp;
  }
`,ot=`
  uniform vec3 uDark;
  uniform vec3 uMain;
  uniform vec3 uMid;
  uniform vec3 uLit;
  uniform vec3 uHot;
  uniform vec3 uEdgeCol;
  uniform vec3 uKeyDir;
  uniform vec3 uFillDir;
  uniform float uKey;     // key light strength
  uniform float uEdge;    // edge line brightness
  uniform float uLine;    // edge line half width, device pixels
  uniform float uRim;     // inner rim glow width, device pixels
  uniform float uNear;    // camera distance of the cluster centre
  varying vec3 vLocal;
  varying vec3 vSize;
  varying vec3 vNLocal;
  varying vec3 vNView;
  varying vec3 vView;
  varying float vTone;

  void main() {
    vec3 n = normalize(vNView);
    if (!gl_FrontFacing) n = -n;

    // distance to the face's border, per tangent axis, in device pixels
    // (the pixel scale comes from the linear position: fwidth(abs(x)) collapses at a face's centre
    // line, which would dot it with pixels that lose the rim light)
    vec3 d = (0.5 - abs(vLocal)) * vSize + abs(vNLocal) * 1e4;
    vec3 px3 = d / max(fwidth(vLocal * vSize), vec3(1e-5));
    float px = min(px3.x, min(px3.y, px3.z));
    float line = 1.0 - smoothstep(uLine - 0.7, uLine + 0.7, px);
    float rim = exp(-px / uRim);

    // flat lighting: dark body, main-colour fill, a key light that whitens when hot
    float key = max(dot(n, uKeyDir), 0.0);
    float fill = max(dot(n, uFillDir), 0.0);
    float facing = max(n.z, 0.0);
    vec3 col = uDark * (0.3 + 0.9 * facing);
    col = mix(col, uMain, pow(fill, 1.5) * (0.35 + 0.6 * facing));
    // faces are either lit or main-coloured: a sharp ramp keeps the mix from turning muddy
    float pk = smoothstep(0.35, 0.85, key * uKey * (0.6 + 0.7 * vTone));
    // a gradient across every face (bounce light) so flat faces are not dead flat
    float g = clamp(0.5 + dot(vLocal, vec3(-0.7, 0.9, 0.5)), 0.0, 1.0);
    col *= 0.3 + 1.0 * g;
    // half-lit faces pass through the palette's bright mid colour instead of a dull mix
    col = mix(col, uMid * (0.8 + 0.3 * g), smoothstep(0.0, 0.5, pk));
    col = mix(col, uLit * (0.85 + 0.3 * g), smoothstep(0.5, 1.0, pk));
    col = mix(col, uHot, pk * smoothstep(0.55, 1.0, key * uKey) * 0.85);
    // neon: the edges bleed light into the faces
    col += (uLit * (0.35 + 0.6 * pk) + uMain * 0.2) * rim * 0.6;
    // far blocks sink into the dark
    float depth = clamp((-vView.z - uNear) / 6.0, -1.0, 1.0);
    col *= 1.0 - 0.35 * max(depth, 0.0);
    col = mix(col, uEdgeCol * uEdge, line);
    gl_FragColor = vec4(col, 1.0);
  }
`,st=`
  uniform sampler2D tScene; // the upper right quadrant of the screen (plus a small margin)
  uniform vec2 uCenter;      // mirror centre, on a whole pixel so the mirrored copies stay pixel-exact
  uniform vec4 uQuad;        // quadrant target: xy = its origin relative to the centre, zw = its size
  uniform float uSeg;        // wedge angle (PI / symmetry)
  varying vec2 vUv;
  void main() {
    vec2 p = gl_FragCoord.xy - uCenter;
    float r = length(p);
    float a = mod(atan(p.y, p.x), 2.0 * uSeg);
    a = uSeg - abs(a - uSeg);
    vec2 uv = (r * vec2(cos(a), sin(a)) - uQuad.xy) / uQuad.zw;
    vec2 inside = step(uv, vec2(1.0));
    gl_FragColor = vec4(texture2D(tScene, uv).rgb * inside.x * inside.y, 1.0);
  }
`,ct=`
  uniform sampler2D tSrc;
  uniform vec2 uTexel;   // 1 / source size
  varying vec2 vUv;
  void main() {
    vec3 s = texture2D(tSrc, vUv).rgb * 4.0;
    s += texture2D(tSrc, vUv + vec2(-1.0, -1.0) * uTexel).rgb;
    s += texture2D(tSrc, vUv + vec2(1.0, -1.0) * uTexel).rgb;
    s += texture2D(tSrc, vUv + vec2(-1.0, 1.0) * uTexel).rgb;
    s += texture2D(tSrc, vUv + vec2(1.0, 1.0) * uTexel).rgb;
    gl_FragColor = vec4(s / 8.0, 1.0);
  }
`,lt=`
  uniform sampler2D tSrc;
  uniform vec2 uTexel;   // 1 / source size
  uniform vec3 uTint;
  varying vec2 vUv;
  void main() {
    vec2 h = uTexel * 0.5;
    vec3 s = texture2D(tSrc, vUv + vec2(-2.0 * h.x, 0.0)).rgb;
    s += texture2D(tSrc, vUv + vec2(2.0 * h.x, 0.0)).rgb;
    s += texture2D(tSrc, vUv + vec2(0.0, -2.0 * h.y)).rgb;
    s += texture2D(tSrc, vUv + vec2(0.0, 2.0 * h.y)).rgb;
    s += texture2D(tSrc, vUv + vec2(-h.x, -h.y)).rgb * 2.0;
    s += texture2D(tSrc, vUv + vec2(h.x, -h.y)).rgb * 2.0;
    s += texture2D(tSrc, vUv + vec2(-h.x, h.y)).rgb * 2.0;
    s += texture2D(tSrc, vUv + vec2(h.x, h.y)).rgb * 2.0;
    gl_FragColor = vec4(s / 12.0 * uTint, 1.0);
  }
`,ut=`
  uniform sampler2D tImage;
  uniform sampler2D tGlow;
  uniform float uGlow;
  uniform vec3 uGlowTint;
  uniform float uFlash;
  uniform vec3 uFlashCol;
  uniform float uSeed;
  varying vec2 vUv;

  float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  // linear up to 0.75, then a soft shoulder to 1
  vec3 shoulder(vec3 c) {
    vec3 k = vec3(0.75);
    return mix(c, k + 0.25 * (1.0 - exp(-(c - k) / 0.25)), step(k, c));
  }
  void main() {
    vec3 img = texture2D(tImage, vUv).rgb;
    // the glow saturates softly (hue kept), so the gaps inside the snowflake fill with blue light
    // instead of burning out while the halo outside can still reach far
    vec3 glow = texture2D(tGlow, vUv).rgb * uGlowTint * uGlow;
    float gm = max(glow.r, max(glow.g, glow.b));
    glow *= gm > 1e-4 ? 0.8 * (1.0 - exp(-gm / 0.8)) / gm : 1.0;
    // an outer glow: it fills the dark around and between the blocks, lit faces keep their colour
    float lum = dot(img, vec3(0.3, 0.5, 0.2));
    vec3 c = img + glow * (1.0 - smoothstep(0.02, 0.3, lum));
    // a cut flashes the glow around the blocks, the dark stays dark
    c += uFlashCol * uFlash * 2.2 * dot(glow, vec3(0.33));
    // red / green that does not fit spills into the other channels (hot pink -> white); a hot blue
    // stays blue instead of turning cyan
    float over = max(max(c.r, c.g) - 1.0, 0.0);
    c = shoulder(c + over * 0.35);
    c += (hash(gl_FragCoord.xy + uSeed) - 0.5) / 255.0;
    gl_FragColor = vec4(c, 1.0);
  }
`,dt=({container:dt,width:v,height:en,dpr:y})=>{let b=ce(dt,v,en,y,{antialias:!1});b.autoClear=!1;let x=Math.max(1,Math.round(v*y)),S=Math.max(1,Math.round(en*y)),tn=new n,C=new i(32,v/en,2,30),w=new le;tn.add(w);let T={uDark:{value:new p},uMain:{value:new p},uMid:{value:new p},uLit:{value:new p},uHot:{value:new p},uEdgeCol:{value:new p},uKeyDir:{value:new l(-.55,.55,.62).normalize()},uFillDir:{value:new l(.45,-.3,.85).normalize()},uKey:{value:1},uEdge:{value:1},uLine:{value:1},uRim:{value:8},uNear:{value:14}},nn=new c(1,1,1),rn=new Float32Array(et);nn.setAttribute(`aTone`,new te(rn,1));let an=new u({uniforms:T,vertexShader:at,fragmentShader:ot,side:2}),E=new r(nn,an,et);E.instanceMatrix.setUsage(ae),E.frustumCulled=!1,w.add(E);let on={type:ee,depthBuffer:!1},D=new m(1,1,{type:ee,samples:4}),sn=new oe,O=new se,cn=()=>{O.set(Math.floor(x/2),Math.floor(S/2));let e=x-O.x+4,t=S-O.y+4;D.setSize(e,t),sn.set(-4,-4,e,t),C.setViewOffset(x,S,O.x-4,0,e,t)},k=new m(x,S,on),A=Array.from({length:tt},()=>new m(1,1,on)),ln=()=>{let e=x,t=S;for(let n of A)e=Math.max(1,e>>1),t=Math.max(1,t>>1),n.setSize(e,t)};ln(),cn();let un=new n,dn=new re(-1,1,1,-1,0,1),j=new s(new ne(2,2));j.frustumCulled=!1,un.add(j);let M=(e,t,n=!1)=>new u({uniforms:t,vertexShader:it,fragmentShader:e,depthTest:!1,depthWrite:!1,blending:n?2:0,transparent:n}),N=M(st,{tScene:{value:D.texture},uCenter:{value:O},uQuad:{value:sn},uSeg:{value:Math.PI/2}}),P=M(ct,{tSrc:{value:null},uTexel:{value:new se}}),F=M(lt,{tSrc:{value:null},uTexel:{value:new se},uTint:{value:new p}},!0),I=M(ut,{tImage:{value:k.texture},tGlow:{value:A[0].texture},uGlow:{value:1},uGlowTint:{value:new p},uFlash:{value:0},uFlashCol:{value:new p},uSeed:{value:0}}),L=(e,t)=>{j.material=e,b.setRenderTarget(t),b.render(un,dn)},R=e=>Object.fromEntries(_.map(t=>[t,e(t)])),er=g.map(e=>R(t=>new p().setStyle(e[t],``))),tr=R(e=>er[0][e].clone()),nr=R(()=>new p),z=R(()=>new p),rr=0,B=1,ir=()=>{for(let e of _)nr[e].copy(tr[e]);rr=(rr+1+Math.floor(Math.random()*(g.length-1)))%g.length,B=0},ar=e=>{let t=Math.max(0,Math.log2(2**(e+1)*600/S)-1),n=Math.min(h.length-2,Math.floor(t)),r=Math.min(1,t-n);return h[n]+(h[n+1]-h[n])*r},V=Array.from({length:tt},()=>new p),or=Array.from({length:8},()=>new p),H=NaN,sr=(e,t)=>{let n=B<1;if(!n&&e===H)return;if(H=e,n){B=Math.min(1,B+t/rt);let e=B*B*(3-2*B);for(let t of _)tr[t].copy(nr[t]).lerp(er[rr][t],e)}let r=e/360;for(let e of _)z[e].copy(tr[e]).offsetHSL(r,0,0);T.uDark.value.copy(z.dark),T.uMain.value.copy(z.main),T.uMid.value.copy(z.mid),T.uLit.value.copy(z.lit),T.uHot.value.copy(z.hot),T.uEdgeCol.value.copy(z.edge),I.uniforms.uFlashCol.value.copy(z.near);let{near:i,far:a}=z;V.forEach((e,t)=>{let n=Math.log2(2**(t+1)*600/S);e.copy(i).lerp(a,Math.min(1,Math.max(0,(n-1)/3))),e.multiplyScalar(Math.max(.001,ar(t))/Math.max(e.r,e.g,e.b))}),or.forEach((e,t)=>{let n=V[t],r=V[t+1];e.setRGB(r.r/Math.max(n.r,.001),r.g/Math.max(n.g,.001),r.b/Math.max(n.b,.001))}),I.uniforms.uGlowTint.value.copy(V[0])},U=[],W=2,G=14,cr=1,K=3.5,q=0,lr=new o,ur=new o,dr=new a,ei=new a,ti=new ie,ni=new l,ri=new l,J=(e,t)=>e+Math.random()*(t-e),ii=[0,Math.PI/2,Math.PI,-Math.PI/2],ai=()=>{W=q===0?2:nt[(q+Math.floor(Math.random()*3))%nt.length],q>0&&ir(),q++,G=J(12.5,15.5),cr=J(.75,1.3);let e=Math.min(de,12+W),t=W<=2?1:W>=6?.8:.9;U.length=0;for(let n=0;n<e;n++){let e=ue[Math.floor(Math.random()*ue.length)],r=()=>ii[Math.floor(Math.random()*4)],i=new a().setFromEuler(ti.set(r()+J(-.25,.25),r()+J(-.25,.25),r()+(Math.random()<.3?Math.PI/4:0)));U.push({boxes:e.map((e,t)=>new o().compose(ni.set(...e.p),dr.setFromEuler(ti.set(0,(e.ry??0)*Math.PI/180,(e.rz??0)*Math.PI/180)),ri.set(...e.s).multiplyScalar(1+.04*t))),r:n<3?J(.3,1.1):J(.9,2.7),theta:J(0,Math.PI*2),z:J(-1.6,1.6),size:J(.65,1.25)*t,base:i,axis:new l(J(-1,1),J(-1,1),J(-1,1)).normalize(),spin:J(.25,.7)*(Math.random()<.5?-1:1),wobble:J(0,Math.PI*2),tone:Math.random()})}let n=0;for(let e of U)for(let t=0;t<e.boxes.length;t++)rn[n++]=e.tone;E.count=n,K=0;for(let e of U){let t=Math.max(...e.boxes.map(e=>{let t=e.elements;return Math.hypot(t[12],t[13],t[14])+.5*Math.hypot(Math.hypot(t[0],t[1],t[2]),Math.hypot(t[4],t[5],t[6]),Math.hypot(t[8],t[9],t[10]))}));K=Math.max(K,e.r+t*e.size)}nn.getAttribute(`aTone`).needsUpdate=!0};ai();let Y=0,oi=0,si=0,ci=0,li=1,X=0,ui=1,Z=0,Q=0,di=0,$=0;return{resize(e,t,n){b.setPixelRatio(n),b.setSize(e,t),x=Math.max(1,Math.round(e*n)),S=Math.max(1,Math.round(t*n)),k.setSize(x,S),ln(),H=NaN,C.aspect=e/t,cn()},frame({audio:n,settings:r,dt:i,width:a,height:o}){let s=r.sensitivity,ee=Math.min(1,n.bands.bass*s);X+=(ee-X)*Math.min(1,i*8);let te=Math.min(1,n.level.rms*2.5*s),ne=Math.min(1,n.onsets.kick.envelope*s),re=Math.min(1,n.onsets.hat.envelope*s);if($+=i,t(n)){let t=e(n);Z=Math.max(Z,Math.min(1,t*s)),t>=.5&&++di%16==0&&(ai(),Q=1,$=0)}$>20/Math.max(.3,r.speed)&&(ai(),Q=.6,$=0,di=0),n.onsets.snare.hit&&(li=-li,ci+=(.12+.18*Math.min(1,n.onsets.snare.strength*.5))*li),Z*=Math.exp(-i/.16),Q*=Math.exp(-i/.2),si+=(ci-si)*(1-Math.exp(-i/.12));let c=r.speed*(.35+.9*X);Y+=i*c,oi+=i*c*.12,ui+=(.9+.5*X+.35*te-ui)*Math.min(1,i*8);let l=Math.tan(C.fov*Math.PI/360),u=Math.min(1,a/o)*G*l*1.25/K;w.scale.setScalar(u*r.scale*(1+.09*Z)),w.rotation.set(.35*Math.sin(Y*.23),.45*Math.sin(Y*.17+1),oi+si),C.position.set(0,0,G),C.lookAt(0,0,0);let ie=0,ae=1+.06*X+.05*Z;for(let e of U){let t=e.r*ae;ni.set(t*Math.cos(e.theta),t*Math.sin(e.theta),e.z+.3*Math.sin(Y*.5+e.wobble)),ei.setFromAxisAngle(e.axis,Y*e.spin+.35*Math.sin(Y*.7+e.wobble)),dr.copy(ei).multiply(e.base),lr.compose(ni,dr,ri.setScalar(e.size));for(let t of e.boxes)E.setMatrixAt(ie++,ur.multiplyMatrices(lr,t))}E.instanceMatrix.needsUpdate=!0,sr(r.hueShift,i);let oe=S/700,d=Math.min(1,Math.max(Z,ne*.6));T.uKey.value=cr*(.85+.6*d+.8*Q),T.uEdge.value=1.4+.5*re+.4*d,T.uLine.value=Math.max(1,1.3*oe),T.uRim.value=7*oe,T.uNear.value=G,N.uniforms.uSeg.value=Math.PI/W,I.uniforms.uGlow.value=.8*ui*(1+.5*d+1.5*Q),I.uniforms.uFlash.value=Q,I.uniforms.uSeed.value=(I.uniforms.uSeed.value+.618)%64,b.setRenderTarget(D),b.setClearColor(0,1),b.clear(),b.render(tn,C),L(N,k);let f=k;for(let e of A)P.uniforms.tSrc.value=f.texture,P.uniforms.uTexel.value.set(1/f.width,1/f.height),L(P,e),f=e;for(let e=7;e>=0;e--){let t=A[e+1];F.uniforms.tSrc.value=t.texture,F.uniforms.uTexel.value.set(1/t.width,1/t.height),F.uniforms.uTint.value.copy(or[e]),L(F,A[e])}L(I,null)},dispose(){d(tn);for(let e of[N,P,F,I])e.dispose();j.geometry.dispose(),D.dispose(),k.dispose();for(let e of A)e.dispose();f(b)}}};export{dt as default};