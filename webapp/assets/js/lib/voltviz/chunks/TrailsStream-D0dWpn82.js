import{i as e,n as t,r as n,t as r}from"./RenderPass-CFOxXSd_.js";import{n as i,t as a}from"./OutputPass-DSSBjYy5.js";import{$ as o,F as s,H as c,P as l,S as u,U as d,ct as f,et as p,f as m,it as h,q as g,r as _,st as v,t as ee,u as y,ut as te,x as ne}from"./three-D-LfxOY5.js";import{i as re,o as b,r as ie}from"./audio-CJlcJ_wn.js";var ae=100,oe=200,se=8,x=3.25,S=4.0131,C=.155,ce=.4,le=.294,ue=0,de=.1,et=70,w=.25,T=1.5,E=10,D=-150,tt=132.75,O=200,k=140,A=20,nt=[`#004c94`,`#2e89ff`,`#003994`,`#004bad`,`#ff5900`],rt=class extends m{constructor(e,t,n,r,i){super(),this.x=e,this.zStart=t,this.zBend=n,this.radius=r,this.yEnd=i,this.L_flat=Math.abs(t-(n+r)),this.L_arc=Math.PI*r*.5,this.L_up=Math.max(.1,i-r),this.totalLength=this.L_flat+this.L_arc+this.L_up}getPoint(e,t=new f){let n=e*this.totalLength,r=0,i=0;if(n<=this.L_flat)i=this.zStart-n;else if(n<=this.L_flat+this.L_arc){let e=(n-this.L_flat)/this.L_arc,t=e*e*(3-2*e),a=(e*.4+t*.6)*(Math.PI*.5);r=this.radius*(1-Math.cos(a)),i=this.zBend+this.radius-Math.sin(a)*this.radius}else r=this.radius+(n-(this.L_flat+this.L_arc)),i=this.zBend;return t.set(this.x,r,i)}},it=`
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  void main() {
    vUv = uv;
    vNormal = normalMatrix * normal;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`,at=`
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uSpeed;
  uniform float uOffset;
  uniform float uTailLength;
  uniform float uIntensityMultiplier;
  uniform float uBendUv;
  uniform float uIsReflection;
  uniform float uDotDensity;
  uniform float uDotSize;
  uniform float uDotPhase;
  uniform vec2 uSurge;
  uniform float uBrightness;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    float t = fract(uTime * uSpeed + uOffset);
    float dist = fract(t - vUv.x + 1.0);

    // A wave of light leaves the bend in both directions. Each lane
    // receives it at a slightly different time.
    float gap = abs(vUv.x - uBendUv) - uSurge.x + 0.04 * uOffset;
    float surge = exp(-700.0 * gap * gap) * uSurge.y;
    float baseAlpha = 1.0 - smoothstep(0.0, uTailLength, dist);
    baseAlpha = max(baseAlpha, surge * 0.82);
    // behind the tail everything below is zero and the additive blend would add nothing
    if (baseAlpha <= 0.0) discard;
    baseAlpha = pow(max(0.0, baseAlpha), 1.2);

    vec3 viewDir = normalize(vViewPosition);
    float fresnel = abs(dot(normalize(vNormal), viewDir));
    float edgeSoftness = smoothstep(0.0, 0.02, fresnel);
    baseAlpha *= edgeSoftness;
    if (baseAlpha <= 0.0) discard;  // edge-on: nothing to add either

    float core = pow(max(0.0, baseAlpha), 3.0) * 1.5;

    float movingUV = vUv.x - (uDotPhase * uSpeed) - uOffset;
    float signalPos = movingUV * uDotDensity;
    float dotId = floor(signalPos);
    float dotLocal = fract(signalPos);

    float distToCenter = length(vec2((dotLocal - 0.5) * 2.0, (fract(vUv.y + 0.5) - 0.5) * 6.0));
    float dotSize = max(0.001, uDotSize);
    float dotFinal = 0.0;
    if (distToCenter < dotSize) {  // outside the dot its shape is 0
      float dotShape = 1.0 - smoothstep(0.0, dotSize, distToCenter);
      dotFinal = dotShape * step(0.6, hash(vec2(dotId, uOffset))) * (sin(uTime * 4.0 + hash(vec2(dotId)) * 6.28) * 0.3 + 0.7) * baseAlpha;
    }

    if (uIsReflection > 0.5) {
      float refFade = 1.0 - smoothstep(uBendUv - 0.015, uBendUv, vUv.x);
      baseAlpha *= refFade;
      core *= refFade;
      dotFinal *= refFade * 0.1;
      baseAlpha = pow(max(0.0, baseAlpha), 0.5) * (0.7 + hash(vUv * 300.0 + uTime * 0.05) * 0.3);
      core *= 0.3;
    }

    vec3 trailColor = uColor * (baseAlpha + core * 1.5) * uIntensityMultiplier * uBrightness;
    vec3 rgb = trailColor / max(1.0 - clamp(dotFinal * 1.8, 0.0, 0.95), 0.001) + uColor * dotFinal * 2.5 * uIntensityMultiplier * uBrightness;

    // A short white-hot leading edge, with the original colour in the tail.
    float head = exp(-dist * 130.) + surge;
    rgb += (0.25 + sqrt(uColor)) * head * baseAlpha * uBrightness * (1. - uIsReflection);
    gl_FragColor = vec4(rgb, (baseAlpha + dotFinal) * uIntensityMultiplier);
  }
`,ot={uniforms:{tDiffuse:{value:null},resolution:{value:new v(1,1)},blurStrength:{value:2.45},tBloom:{value:null},blendRows:{value:0}},vertexShader:`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform vec2 resolution;
    uniform float blurStrength;
    uniform sampler2D tBloom;
    uniform float blendRows;
    varying vec2 vUv;
    void main() {
      float mask = 1.0 - smoothstep(0.0, 0.35, vUv.y);
      float radius = mask * blurStrength;
      if (radius < 0.1) {
        gl_FragColor = texture2D(tDiffuse, vUv);
        // above the rows the bloom was blended into, add it here (same texel centres, same sum)
        if (gl_FragCoord.y > blendRows) gl_FragColor += texture2D(tBloom, vUv);
      } else {
        vec4 color = vec4(0.0);
        float total = 0.0;
        const float GA = 2.3999632;
        for (int i = 0; i < 32; i++) {
          float f = float(i);
          float r = sqrt(f) * radius;
          float theta = f * GA;
          vec2 offset = vec2(cos(theta), sin(theta)) * (r / resolution);
          color += texture2D(tDiffuse, vUv + offset);
          total += 1.0;
        }
        gl_FragColor = color / total;
      }
    }
  `},j=.33,st=.335,M=.345,N=(e,t)=>{e.scissorTest=t!==null,t!==null&&e.scissor.set(0,0,e.width,Math.ceil(e.height*t))},P=new v(1,0),F=new v(0,1),ct=class extends i{constructor(t,n,r,i){super(t,n,r,i),this.quad=new e;for(let e of[this.materialHighPassFilter,...this.separableBlurMaterials,this.compositeMaterial])e.depthTest=!1,e.depthWrite=!1}render(e,t,n){let r=e.autoClear;e.autoClear=!1;let i=(t,n)=>{this.quad.material=t,e.setRenderTarget(n),this.quad.render(e)},a=this.highPassUniforms;a.tDiffuse.value=n.texture,a.luminosityThreshold.value=this.threshold,i(this.materialHighPassFilter,this.renderTargetBright);let o=this.renderTargetBright;for(let e=0;e<this.nMips;e++){let t=this.separableBlurMaterials[e];t.uniforms.colorTexture.value=o.texture,t.uniforms.direction.value=P,i(t,this.renderTargetsHorizontal[e]),t.uniforms.colorTexture.value=this.renderTargetsHorizontal[e].texture,t.uniforms.direction.value=F,i(t,this.renderTargetsVertical[e]),o=this.renderTargetsVertical[e]}let s=this.compositeMaterial.uniforms;s.bloomStrength.value=this.strength,s.bloomRadius.value=this.radius,s.bloomTintColors.value=this.bloomTintColors,i(this.compositeMaterial,this.renderTargetsHorizontal[0]),this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,N(n,j),i(this.blendMaterial,n),N(n,null),e.autoClear=r}dispose(){super.dispose(),this.quad.dispose()}},I=class extends n{constructor(...e){super(...e),this.scene={value:null}}render(e,t,n,r,i){this.scene.value=n.texture,this.uniforms.blendRows.value=Math.ceil(n.height*j),N(t,M),super.render(e,t,n,r,i),N(t,null)}},L=({container:e,width:n,height:i})=>{let f=new v,m=0,j=0,M=0,N=0,P=0,F=(e,t)=>Math.min(1.6,Math.sqrt(2304e3/(e*t))),L=F(n,i),R=ee(e,n,i,L,{antialias:!1,powerPreference:`high-performance`});R.setClearColor(0,1),R.toneMapping=1,R.toneMappingExposure=x;let z=new o;z.background=new y(0);let B=new c(55,n/i,1,2e3);B.position.set(0,A,k),B.lookAt(0,A,-50);let lt=new te(n,i,{type:u,format:g,depthBuffer:!1}),V=new t(R,lt);V.setPixelRatio(L);let H=new r(z,B);H.clear=!1,V.addPass(H);let U=new ct(new v(n,i),C,le,ue);V.addPass(U);let W=new I(ot);W.uniforms.resolution.value.set(n*L,i*L),W.uniforms.tBloom.value=U.renderTargetsHorizontal[0].texture,V.addPass(W);let G=new a;G.uniforms.tScene=W.scene,G.uniforms.tBloom={value:U.renderTargetsHorizontal[0].texture};let K=(e,t,n)=>{if(!e.includes(t))throw Error(`TrailsStream: OutputShader no longer contains "${t}"`);return e.replace(t,n)};G.material.fragmentShader=K(K(G.material.fragmentShader,`uniform sampler2D tDiffuse;`,`uniform sampler2D tDiffuse;
uniform sampler2D tScene;
uniform sampler2D tBloom;`),`gl_FragColor = texture2D( tDiffuse, vUv );`,`gl_FragColor = vUv.y < ${st.toFixed(3)}
      ? texture2D( tDiffuse, vUv ) : texture2D( tScene, vUv ) + texture2D( tBloom, vUv );`),V.addPass(G);let q=nt.map(e=>new y(e)),ut=q.map(e=>{let t={h:0,s:0,l:0};return e.getHSL(t),t}),J=q.map(e=>e.clone()),dt=()=>{let e=new d(1e3,1e3,1,1500);e.rotateX(-Math.PI*.5);let t=e.attributes.position.array;for(let e=0;e<t.length;e+=3)if(t[e+2]<D){let n=D-t[e+2],r=E*Math.PI*.5;if(n<r){let i=n/r,a=(i*.4+i*i*(3-2*i)*.6)*(Math.PI*.5);t[e+1]=E*(1-Math.cos(a)),t[e+2]=D-Math.sin(a)*E}else t[e+1]=E+(n-r),t[e+2]=-160}return e.computeVertexNormals(),e},Y=new s({color:0,transparent:!0,opacity:.85,depthWrite:!1,side:2}),X=new l(dt(),Y);X.position.set(0,-.5,-.5),X.renderOrder=1,z.add(X);let Z=new ne;z.add(Z);let en=282.75/(282.75+Math.PI*E*.5+190),Q=[];for(let e=0;e<ae;e++){let t=e/99*2-1,n=t,r=Math.sign(t)*Math.abs(t)**1.2,i=(n*.5+r*.5)*80;i+=(Math.random()-.5)*2;let a=Math.random()*.2+.1,o=e%5==2?4:Math.floor(Math.random()*4),s=Math.random()*.4+.3,c={uTime:{value:0},uColor:{value:q[o].clone()},uSurge:{value:f},uSpeed:{value:Math.random()*.5+.2},uOffset:{value:Math.random()},uTailLength:{value:s},uIntensityMultiplier:{value:1},uBendUv:{value:en},uIsReflection:{value:0},uDotDensity:{value:et},uDotSize:{value:w},uDotPhase:{value:T},uBrightness:{value:S}},u=new p({vertexShader:it,fragmentShader:at,uniforms:c,transparent:!0,depthWrite:!1,blending:2}),d=new rt(i,tt,-160,E,O),m=new h(d,oe,a,se,!1),g=new l(m,u),_=u.clone();_.uniforms.uIntensityMultiplier.value=.4,_.uniforms.uIsReflection.value=1,_.uniforms.uSurge.value=f;let v=new l(m,_);v.scale.y=-1,v.position.y=-1,Z.add(g,v),Q.push({mainMat:u,refMat:_,mainGeo:m,bin:Math.round(640**Math.abs(t)),energy:0,colorIdx:o,baseTailLength:s})}let $=0;return{resize(e,t){e!==0&&t!==0&&(B.aspect=e/t,B.updateProjectionMatrix(),L=F(e,t),R.setPixelRatio(L),R.setSize(e,t),V.setPixelRatio(L),V.setSize(e,t),U.setSize(e,t),W.uniforms.resolution.value.set(e*L,t*L))},frame({audio:e,settings:t,dt:n}){let r=e.spectrum({fftSize:2048,smoothing:.75}),{sub:i,bass:a,mid:o,treble:s,highMid:c}=e.bands,l=e=>Math.min(1,e*t.sensitivity);M=b(M,l((i+a)/2),.2,n),N=b(N,l(o),.15,n),P=b(P,l((c+s)/2),.15,n),j=b(j,l(e.level.rms*3),.24,n);let u=n*de*t.speed*(1+M*2.5);$+=u,m+=u*T*(1+P*2.5),f.x+=n*t.speed*1.46,f.y*=Math.exp(-n*4.2),ie(e)&&f.set(0,l(re(e))),U.strength=Math.min(ce,C+.11*j+.12*f.y);let d=S*(.49+.93*j+.61*f.y+.36*l(e.onsets.kick.envelope)),p=w*(1+P+l(e.onsets.hat.envelope)),h=.91+N*.65;ut.forEach((e,n)=>J[n].setHSL(e.h+t.hueShift/360,e.s,e.l));for(let e=0;e<Q.length;e++){let t=Q[e],i=t.mainMat.uniforms,a=t.refMat.uniforms,o=Math.min(.95,t.baseTailLength*h);i.uTime.value=$,a.uTime.value=$,t.energy=b(t.energy,l(r[t.bin]/255),.26,n);let s=d*(.42+1.22*t.energy**2);i.uBrightness.value=s,a.uBrightness.value=s,i.uDotPhase.value=m,a.uDotPhase.value=m,i.uDotSize.value=p,a.uDotSize.value=p,i.uTailLength.value=o,a.uTailLength.value=o,i.uColor.value.copy(J[t.colorIdx]),a.uColor.value.copy(J[t.colorIdx])}let g=Math.max(.25,Math.min(4,t.scale));B.position.z=k/g,B.lookAt(0,A,-50),V.render()},dispose(){X.geometry.dispose(),Y.dispose();for(let e of Q)e.mainGeo.dispose(),e.mainMat.dispose(),e.refMat.dispose();for(let e of V.passes)e.dispose();V.dispose(),_(R)}}};export{L as default};