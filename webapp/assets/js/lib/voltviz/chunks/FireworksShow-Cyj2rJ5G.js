import{i as e,n as t,o as n,r}from"./audio-CJlcJ_wn.js";import{$ as i,G as a,H as o,P as s,U as c,W as l,ct as u,et as d,h as f,l as p,o as m,r as h,s as g,st as _,t as v,u as y}from"./three-D-LfxOY5.js";function b(){let e=document.createElement(`canvas`);e.width=64,e.height=64;let t=e.getContext(`2d`);if(t){let e=t.createRadialGradient(32,32,0,32,32,32);e.addColorStop(0,`rgba(255,255,255,1)`),e.addColorStop(.14,`rgba(255,255,255,0.55)`),e.addColorStop(.42,`rgba(255,255,255,0.095)`),e.addColorStop(1,`rgba(255,255,255,0)`),t.fillStyle=e,t.fillRect(0,0,64,64)}return new p(e)}var x=6,S=3e4,ee=Math.PI*2,te=`
  varying vec2 vUv;
  uniform vec3 lightColor[${x}];
  uniform vec2 center[${x}];
  uniform float horizon, clock, aspect, level, pulse;
  float hash(vec2 p) {
    vec3 a = fract(p.xyx * vec3(0.1031,0.1030,0.0973));
    a += dot(a, a.yzx + 33.33);
    return fract((a.x + a.y) * a.z);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
               mix(hash(i+vec2(0,1)),hash(i+1.),f.x), f.y);
  }
  void main() {
    float x = (vUv.x - .5) * aspect;
    float y = vUv.y - horizon;
    float h = abs(y);
    float ambient = exp(-h*4.);
    vec3 col = vec3(.009,.013,.043) + vec3(.054,.065,.132)*ambient;
    col += vec3(.044,.045,.080) * level + vec3(.055,.048,.067) * pulse;
    float wave = 0., offset = 0.;
    if (y < 0.) {
      vec2 p = vec2(x * 5., 62.) / (.062 + h);
      wave = noise(p + vec2(clock*.36,clock*2.7));
      wave = .62*wave + .38*noise(p*1.93 - vec2(clock*.24,clock*2.));
      offset = (wave - .5)*(.22 + h*2.);
      col *= .31 + .57*wave;
    }
    for (int i=0; i<${x}; i++) {
      vec2 diff = (vUv - center[i]) * vec2(aspect,1.);
      if (y >= 0.) {
        float d2 = dot(diff,diff);
        col += lightColor[i] * (.16 * exp(-d2*9.) + .25 * exp(-d2*110.));
      } else {
        float dx = diff.x + offset;
        float scatter = .032 + .59*smoothstep(.42,.79,wave) + 1.1*smoothstep(.61,.92,wave);
        col += lightColor[i] * scatter * (exp(-dx*dx*43.) + .88*exp(-dx*dx*380.)) * exp(-h*3.);
      }
    }
    if (y >= 0.) {
      float hill = .003 + .025*noise(vec2(x*8.,2.)) + .009*noise(vec2(x*55.,6.));
      if (y < hill) col = vec3(.008,.009,.021);
      if (y < .004 && hash(vec2(floor(x*260.),10.)) > .83) col += vec3(.81,.48,.21)*exp(-y*620.);
    }
    col += (hash(gl_FragCoord.xy)-.5)/255.;
    gl_FragColor = vec4(col,1.);
  }`,C=({container:p,width:C,height:w,dpr:ne})=>{let T=new i,E=new o(60,C/w,1,2e3);E.position.set(0,5,135);let D=v(p,C,w,ne,{antialias:!1,powerPreference:`high-performance`}),O=Array.from({length:x},()=>new y(0)),k=Array.from({length:x},()=>new _),A={lightColor:{value:O},center:{value:k},horizon:{value:.18},aspect:{value:C/w},clock:{value:0},pulse:{value:0},level:{value:0},hats:{value:0},pixels:{value:1}},j=new s(new c(2,2),new d({uniforms:A,depthTest:!1,depthWrite:!1,fragmentShader:te,vertexShader:`varying vec2 vUv;
      void main() { vUv = uv; gl_Position = vec4(position.xy,0.,1.); }`}));j.frustumCulled=!1,j.renderOrder=-1,T.add(j);let M=new g,N=new Float32Array(3e3);for(let e=0;e<1e3;e++)N[e*3]=(Math.random()-.5)*1e3,N[e*3+1]=30+Math.random()*500,N[e*3+2]=-200-Math.random()*500;M.setAttribute(`position`,new m(N,3));let re=new a({color:0xffffff,size:1,transparent:!0,opacity:.3}),ie=new l(M,re);T.add(ie);let P=new g,ae=new Float32Array(S*3),oe=new Float32Array(S*3),F=new Float32Array(S*3),se=new Float32Array(S),I=new Float32Array(S*4);P.setAttribute(`position`,new m(ae,3)),P.setAttribute(`velocity`,new m(oe,3)),P.setAttribute(`aColor`,new m(F,3)),P.setAttribute(`size`,new m(se,1)),P.setAttribute(`timing`,new m(I,4));let L=Object.values(P.attributes).filter(e=>e instanceof m);for(let e of L)e.setUsage(f);let R=b(),z=new d({uniforms:{...A,pointTexture:{value:R}},vertexShader:`
      attribute float size;
      attribute vec3 velocity, aColor;
      attribute vec4 timing;
      uniform float clock, pixels, hats, pulse, level;
      varying vec3 vColor;
      void main() {
        float age = clock - timing.x;
        float life = timing.y;
        float seed = timing.z;
        float delay = timing.w;
        if (age < delay || age >= life) { gl_Position = vec4(2.,2.,2.,1.); return; }
        float t = age - delay;
        bool willow = life > 2.4;
        // Exact solution for constant gravity and linear drag. Delayed samples
        // travel along the same curve as the head of each falling branch.
        float drag = willow ? 1.65 : 1.36;
        float travel = (1. - exp(-drag*t)) / drag;
        vec3 p = position + velocity * travel;
        p.y -= (willow ? 35. : 23.) * (t - travel) / drag;
        float fade = 1. - smoothstep(.16, 1., age/life);
        fade *= smoothstep(0., 7., p.y);
        float twinkle = .5 + .5*sin(seed*141. + t*(15. + seed*12.));
        float glitter = hats * smoothstep(.88,1.,twinkle);
        vec3 ink = aColor;
        if (willow) ink *= exp(-t*vec3(.04,.44,1.3));
        ink = mix(ink, vec3(1.,.96,.84), glitter*.76);
        vColor = ink * fade * (.64 + .32*twinkle + .39*level + .69*pulse + glitter);
        vec4 mvPosition = modelViewMatrix * vec4(p,1.);
        gl_PointSize = clamp(size * pixels * (1. + .53*glitter) / -mvPosition.z, 1., 70.);
        gl_Position = projectionMatrix * mvPosition;
      }`,fragmentShader:`
      uniform sampler2D pointTexture;
      varying vec3 vColor;
      void main() {
        float glow = texture2D(pointTexture,gl_PointCoord).a;
        gl_FragColor = vec4(vColor * glow, 1.);
      }`,blending:2,depthWrite:!1,transparent:!0}),B=new l(P,z);B.frustumCulled=!1,T.add(B);let V=0;function H(e,t,n,r,i,a=0,o=1,s=Math.random()){let c=V++%S;e.toArray(ae,3*c),t.toArray(oe,3*c),F[3*c]=n.r*o,F[3*c+1]=n.g*o,F[3*c+2]=n.b*o,se[c]=i,I[4*c]=A.clock.value,I[4*c+1]=r,I[4*c+2]=s,I[4*c+3]=a}let U=new u,W=new u,G=new y(1,.88,.65),ce=new y,K=new y,q=0;function le(e,t,n,r,i){W.copy(e).project(E),k[q].set(.5+W.x/2,.5+W.y/2),O[q].copy(t).multiplyScalar(1.3),q=(q+1)%x;let a=Math.random()*.95-.68,o=(Math.random()-.5)*1.1,s=n===`willow`;for(let c=0;c<i;c++){let l=n===`ring`?ee*c/i:Math.random()*ee,u=n===`double`&&c%3==0,d=2*Math.random()-1,f=Math.sqrt(1-d*d),p=Math.cos(l),m=Math.sin(l);U.set(f*p,f*m,d);let h=r*(1.25+.49*Math.random());n===`ring`?(U.set(p*Math.cos(o)-m*Math.sin(a)*Math.sin(o),m*Math.cos(a),p*Math.sin(o)+m*Math.sin(a)*Math.cos(o)),h=r*(1.64+.08*Math.random())):s?(U.y=Math.abs(U.y)*.78,h*=1.12):u&&(h*=.44),U.multiplyScalar(h);let g=Math.random(),_=s?2.55+g*.95:1.17+g*.92;K.copy(u?G:t).lerp(G,.16*g),H(e,U,K,_,(s?8:11)+10*g,0,1,g);let v=s?32:7;for(let t=1;t<v;t++){let n=t/v;H(e,U,K,_,6+g*3,(s?.84:.14)*n,(1-n)*(s?.66:.31),g)}}}let J=[],Y=0,ue=[0,-.53,.46,-.22,.59,-.39,.21],de=[.026,.94,.52,.106,.71,.015,.43];function X(e,t,n){let r=-23-Math.random()*54,i=(135-r)*.59*E.aspect,a=ue[Y%ue.length]*i*Math.min(1,E.aspect),o=(135-r)*(.48+Math.random()*.17),s=new u(a,o,r),c=new u(a*.72,0,r+15),l=e===`willow`?.102:de[Y%de.length];J.push({target:s,origin:c,age:0,duration:n,hue:l,shape:e,strength:t}),Y++}let Z=0,Q=0,$=new u,et=new y;return{resize(e,t,n){D.setPixelRatio(n),D.setSize(e,t),A.aspect.value=E.aspect=e/t,A.pixels.value=Math.min(t,e*1.45)*n/720*190,E.updateProjectionMatrix()},frame({audio:i,settings:a,dt:o}){let s=e=>Math.min(1,e*a.sensitivity),c=i.spectrum({fftSize:512,smoothing:.7}),l=s(t(c,0,6)/255),u=s(t(c,6,40)/255),d=s(t(c,40,150)/255),f=e(i),p=r(i),m=o*a.speed,h=V,g=a.hueShift/360,_=s(i.onsets.kick.envelope);A.clock.value+=m,A.hats.value=s(i.onsets.hat.envelope*.85)+d*.3,A.level.value=n(A.level.value,s(i.level.rms*3),.26,o),A.pulse.value=Math.max(A.pulse.value*Math.exp(-o*9),s(f),_*.8);let v=Math.exp(-1.72*o);for(let e of O)e.multiplyScalar(v);E.position.x=Math.sin(A.clock.value*.28)*5,E.position.y=5+_*.85,E.lookAt(0,68,-40),E.updateMatrixWorld(),A.horizon.value=.5+W.set(0,E.position.y,-40).project(E).y/2,Z-=o,Q-=o;let y=i.beat.confidence>=.3?i.beat.period:0,b=.89/Math.sqrt(a.speed);if(!i.silent&&p&&f>=.5&&Z<=0){let e=y>0?Math.max(1,Math.round(b/y))*y:b,t=i.beat.barBeat;X(t===0?`double`:t===1&&i.onsets.snare.since<.12?`ring`:t===3&&u>.32?`willow`:`peony`,s(f)*.65+l*.35,e),t===0&&l>.56&&E.aspect>1.1&&X(`peony`,.46*l,e),Z=.23,Q=.72}else!i.silent&&(u>.065||A.level.value>.06)&&(Q<=0||p&&Q<.42)&&(X(Y%3==1?`peony`:`willow`,.18+u*.55+s(f)*.24,b),Q=1.32-u*.57);ce.setHSL(.095+g,.96,.56);for(let e=J.length-1;e>=0;e--){let t=J[e],{target:n,origin:r,shape:s,duration:c}=t,l=t.age;t.age+=o,et.setHSL(t.hue+g,.98,.55);let d=c-t.age,f=!y&&(i.onsets.kick.hit||i.onsets.snare.hit);if(d<=0||p&&d<.075||f&&d<c*.21){let r=(38+t.strength*32)*Math.min(1,E.aspect)*Math.sqrt(a.scale),i=Math.floor((s===`willow`?100:s===`ring`?120:310)*(.72+u*.64));le(n,et,s,r,i),J.splice(e,1);continue}for(let e=Math.floor(l*145);e<Math.floor(t.age*145);e++){let t=e/(145*c);$.lerpVectors(r,n,t),$.y=n.y*t*(2-t),U.set((Math.random()-.5)*5,Math.random()*3,0),H($,U,ce,.25+Math.random()*.45,5+Math.random()*4)}let m=t.age/c;$.lerpVectors(r,n,m),$.y=n.y*m*(2-m),H($,U.set(0,0,0),G,.09,19)}if(V!==h){let e=h%S,t=Math.min(V-h,S-e);for(let n of L){n.addUpdateRange(e*n.itemSize,t*n.itemSize);let r=V-h-t;r>0&&n.addUpdateRange(0,r*n.itemSize),n.needsUpdate=!0}}P.setDrawRange(0,Math.min(S,V)),D.render(T,E)},dispose(){j.geometry.dispose(),j.material.dispose(),M.dispose(),re.dispose(),P.dispose(),R.dispose(),z.dispose(),h(D)}}};export{C as default};