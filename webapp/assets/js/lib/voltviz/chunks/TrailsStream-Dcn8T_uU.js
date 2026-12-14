import{i as e,n as t,r as n,t as r}from"./RenderPass-d_R6XGwJ.js";import{n as i,t as a}from"./OutputPass-BcYwMPIW.js";import{$ as o,H as s,N as c,P as l,S as u,V as d,ct as f,et as p,f as m,it as h,q as g,r as _,st as v,t as y,u as b,ut as ee,x}from"./three-tQdUWBpP.js";var S=100,C=200,w=8,te=3.6505,T=4.0131,E=.2,ne=.4,re=.294,ie=0,D=3.5,ae=.1,oe=70,O=.25,k=1.5,A=10,j=-150,se=132.75,ce=200,M=140,N=20,P=[`#004c94`,`#2e89ff`,`#003994`,`#004bad`,`#ff5900`],le=class extends m{constructor(e,t,n,r,i){super(),this.x=e,this.zStart=t,this.zBend=n,this.radius=r,this.yEnd=i,this.L_flat=Math.abs(t-(n+r)),this.L_arc=Math.PI*r*.5,this.L_up=Math.max(.1,i-r),this.totalLength=this.L_flat+this.L_arc+this.L_up}getPoint(e,t=new f){let n=e*this.totalLength,r=0,i=0;if(n<=this.L_flat)i=this.zStart-n;else if(n<=this.L_flat+this.L_arc){let e=(n-this.L_flat)/this.L_arc,t=e*e*(3-2*e),a=(e*.4+t*.6)*(Math.PI*.5);r=this.radius*(1-Math.cos(a)),i=this.zBend+this.radius-Math.sin(a)*this.radius}else r=this.radius+(n-(this.L_flat+this.L_arc)),i=this.zBend;return t.set(this.x,r,i)}},ue=`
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
`,de=`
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
  uniform float uDotSpeed;
  uniform float uBrightness;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
  }

  void main() {
    float t = fract(uTime * uSpeed + uOffset);
    float dist = fract(t - vUv.x + 1.0);

    float baseAlpha = smoothstep(uTailLength, 0.0, dist);
    // behind the tail everything below is zero and the additive blend would add nothing
    if (baseAlpha <= 0.0) discard;
    baseAlpha = pow(max(0.0, baseAlpha), 1.2);

    vec3 viewDir = normalize(vViewPosition);
    float fresnel = abs(dot(normalize(vNormal), viewDir));
    float edgeSoftness = smoothstep(0.0, 0.02, fresnel);
    baseAlpha *= edgeSoftness;
    if (baseAlpha <= 0.0) discard;  // edge-on: nothing to add either

    float core = pow(max(0.0, baseAlpha), 3.0) * 1.5;

    float movingUV = vUv.x - (uTime * uSpeed * uDotSpeed) - uOffset;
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

    gl_FragColor = vec4(rgb, (baseAlpha + dotFinal) * uIntensityMultiplier);
  }
`,fe={uniforms:{tDiffuse:{value:null},resolution:{value:new v(1,1)},blurStrength:{value:D},tBloom:{value:null},blendRows:{value:0}},vertexShader:`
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
  `},F=.33,pe=.335,I=.345,L=(e,t)=>{e.scissorTest=t!==null,t!==null&&e.scissor.set(0,0,e.width,Math.ceil(e.height*t))},R=new v(1,0),z=new v(0,1),me=class extends i{constructor(t,n,r,i){super(t,n,r,i),this.quad=new e;for(let e of[this.materialHighPassFilter,...this.separableBlurMaterials,this.compositeMaterial])e.depthTest=!1,e.depthWrite=!1}render(e,t,n){let r=e.autoClear;e.autoClear=!1;let i=(t,n)=>{this.quad.material=t,e.setRenderTarget(n),this.quad.render(e)},a=this.highPassUniforms;a.tDiffuse.value=n.texture,a.luminosityThreshold.value=this.threshold,i(this.materialHighPassFilter,this.renderTargetBright);let o=this.renderTargetBright;for(let e=0;e<this.nMips;e++){let t=this.separableBlurMaterials[e];t.uniforms.colorTexture.value=o.texture,t.uniforms.direction.value=R,i(t,this.renderTargetsHorizontal[e]),t.uniforms.colorTexture.value=this.renderTargetsHorizontal[e].texture,t.uniforms.direction.value=z,i(t,this.renderTargetsVertical[e]),o=this.renderTargetsVertical[e]}let s=this.compositeMaterial.uniforms;s.bloomStrength.value=this.strength,s.bloomRadius.value=this.radius,s.bloomTintColors.value=this.bloomTintColors,i(this.compositeMaterial,this.renderTargetsHorizontal[0]),this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,L(n,F),i(this.blendMaterial,n),L(n,null),e.autoClear=r}dispose(){super.dispose(),this.quad.dispose()}},he=class extends n{constructor(...e){super(...e),this.scene={value:null}}render(e,t,n,r,i){this.scene.value=n.texture,this.uniforms.blendRows.value=Math.ceil(n.height*F),L(t,I),super.render(e,t,n,r,i),L(t,null)}},B=({container:e,width:n,height:i})=>{let f=0,m=0,D=0,F=0,I=1.6,L=y(e,n,i,I,{antialias:!1,powerPreference:`high-performance`});L.setClearColor(0,1),L.toneMapping=1,L.toneMappingExposure=te;let R=new o;R.background=new b(0);let z=new d(55,n/i,1,2e3);z.position.set(0,N,M),z.lookAt(0,N,-50);let B=new ee(n*I,i*I,{type:u,format:g,depthBuffer:!1}),V=new t(L,B);V.setPixelRatio(I);let H=new r(R,z);H.clear=!1,V.addPass(H);let U=new me(new v(n,i),E,re,ie);V.addPass(U);let W=new he(fe);W.uniforms.resolution.value.set(n*I,i*I),W.uniforms.tBloom.value=U.renderTargetsHorizontal[0].texture,V.addPass(W);let G=new a;G.uniforms.tScene=W.scene,G.uniforms.tBloom={value:U.renderTargetsHorizontal[0].texture};let K=(e,t,n)=>{if(!e.includes(t))throw Error(`TrailsStream: OutputShader no longer contains "${t}"`);return e.replace(t,n)};G.material.fragmentShader=K(K(G.material.fragmentShader,`uniform sampler2D tDiffuse;`,`uniform sampler2D tDiffuse;
uniform sampler2D tScene;
uniform sampler2D tBloom;`),`gl_FragColor = texture2D( tDiffuse, vUv );`,`gl_FragColor = vUv.y < ${pe.toFixed(3)}
      ? texture2D( tDiffuse, vUv ) : texture2D( tScene, vUv ) + texture2D( tBloom, vUv );`),V.addPass(G);let q=P.map(e=>new b(e)),ge=q.map(e=>{let t={h:0,s:0,l:0};return e.getHSL(t),t}),J=new b,_e=()=>{let e=new s(1e3,1e3,1,1500);e.rotateX(-Math.PI*.5);let t=e.attributes.position.array;for(let e=0;e<t.length;e+=3)if(t[e+2]<j){let n=j-t[e+2],r=A*Math.PI*.5;if(n<r){let i=n/r,a=(i*.4+i*i*(3-2*i)*.6)*(Math.PI*.5);t[e+1]=A*(1-Math.cos(a)),t[e+2]=j-Math.sin(a)*A}else t[e+1]=A+(n-r),t[e+2]=-160}return e.computeVertexNormals(),e},Y=new l({color:0,transparent:!0,opacity:.85,depthWrite:!1,side:2}),X=new c(_e(),Y);X.position.set(0,-.5,-.5),X.renderOrder=1,R.add(X);let Z=new x;R.add(Z);let ve=282.75/(282.75+Math.PI*A*.5+190),Q=[];for(let e=0;e<S;e++){let t=e/99*2-1,n=t,r=Math.sign(t)*Math.abs(t)**1.2,i=(n*.5+r*.5)*80;i+=(Math.random()-.5)*2;let a=Math.random()*.2+.1,o=Math.floor(Math.random()*P.length),s=Math.random()*.4+.3,l={uTime:{value:0},uColor:{value:q[o].clone()},uColorIndex:{value:o},uSpeed:{value:Math.random()*.5+.2},uOffset:{value:Math.random()},uTailLength:{value:s},uIntensityMultiplier:{value:1},uBendUv:{value:ve},uIsReflection:{value:0},uDotDensity:{value:oe},uDotSize:{value:O},uDotSpeed:{value:k},uBrightness:{value:T}},u=new p({vertexShader:ue,fragmentShader:de,uniforms:l,transparent:!0,depthWrite:!1,blending:2}),d=new le(i,se,-160,A,ce),f=new h(d,C,a,w,!1),m=new c(f,u),g=u.clone();g.uniforms.uIntensityMultiplier.value=.4,g.uniforms.uIsReflection.value=1;let _=new h(d,C,a,w,!1),v=new c(_,g);v.scale.y=-1,v.position.y=-1,Z.add(m,v),Q.push({mainMat:u,refMat:g,mainGeo:f,refGeo:_,colorIdx:o,baseTailLength:s})}let $=0;return{resize(e,t){e!==0&&t!==0&&(z.aspect=e/t,z.updateProjectionMatrix(),L.setSize(e,t),V.setSize(e,t),U.setSize(e,t),W.uniforms.resolution.value.set(e*I,t*I))},frame({audio:e,settings:t,dt:n}){let r=e.spectrum({fftSize:2048,smoothing:.75}),i=r.length,a=e.sampleRate/2048,o=Math.min(Math.floor(60/a),i),s=Math.min(Math.floor(250/a),i),c=Math.min(Math.floor(2e3/a),i),l=Math.min(Math.floor(6e3/a),i),u=(e,t)=>{if(t<=e)return 0;let n=0;for(let i=e;i<t;i++)n+=r[i];return n/((t-e)*255)},d=u(0,o)*t.sensitivity,p=u(o,s)*t.sensitivity,h=u(s,c)*t.sensitivity,g=u(c,l)*t.sensitivity,_=u(l,i)*t.sensitivity;f+=(d-f)*.25,m+=(p-m)*.2,D+=(h-D)*.15,F+=((g+_)*.5-F)*.15,$+=n*ae*t.speed*(1+m*2.5),U.strength=Math.min(ne,E+f*.2);let v=T*(1+f*.9),y=k*(1+F*2.5),b=O*(1+m*.6),ee=1+D*.9,x=t.hueShift/360,S=ge.map(e=>(J.setHSL(((e.h+x)%1+1)%1,e.s,e.l),J.clone()));for(let e=0;e<Q.length;e++){let t=Q[e],n=t.mainMat.uniforms,r=t.refMat.uniforms,i=Math.min(.95,t.baseTailLength*ee);n.uTime.value=$,r.uTime.value=$,n.uBrightness.value=v,r.uBrightness.value=v,n.uDotSpeed.value=y,r.uDotSpeed.value=y,n.uDotSize.value=b,r.uDotSize.value=b,n.uTailLength.value=i,r.uTailLength.value=i,n.uColor.value.copy(S[t.colorIdx]),r.uColor.value.copy(S[t.colorIdx])}let C=Math.max(.25,Math.min(4,t.scale));z.position.z=M/C,z.lookAt(0,N,-50),V.render()},dispose(){X.geometry.dispose(),Y.dispose();for(let e of Q)e.mainGeo.dispose(),e.refGeo.dispose(),e.mainMat.dispose(),e.refMat.dispose();for(let e of V.passes)e.dispose();V.dispose(),B.dispose(),_(L)}}};export{B as default};