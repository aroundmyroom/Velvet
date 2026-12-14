import{n as e,r as t,t as n}from"./RenderPass-d_R6XGwJ.js";import{i as r}from"./audio-CgCPTcQb.js";import{$ as i,N as a,V as o,Z as s,ct as c,et as l,j as u,nt as d,r as f,t as p,u as m}from"./three-tQdUWBpP.js";var h=`
  varying vec3 vLocalPosition;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  void main() {
    vLocalPosition = position;
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`,g=`
  uniform float uTime;
  uniform vec3 uLocalCamPos;
  uniform vec3 uPrimaryColor;
  uniform vec3 uSecondaryColor;
  uniform float uDensity;
  // The four plane rotations of a fractal step (see stepRotation()) are linear and uniform-only,
  // so they arrive as one matrix.
  uniform mat3 uStepRot;

  varying vec3 vLocalPosition;
  varying vec3 vNormal;
  varying vec3 vViewPosition;

  // Fractal shape parameters (constant for this visualizer)
  const float FRACTAL_SCALE = 0.97;
  const float FRACTAL_DECAY = -16.7;
  const float SMOOTHNESS = 0.031;
  const float ASYMMETRY = 0.55;
  const vec3 ASYM_OFFSET = vec3(0.05, -0.02, 0.03) * ASYMMETRY;

  // pos: the sample point (anchor) already rotated and offset for the first step
  float evaluateStructure(vec3 anchor, vec3 pos) {
    float densityAcc = 0.0;

    for (int step = 0; step < 4; ++step) {
      if (step > 0) pos = uStepRot * pos + ASYM_OFFSET;

      vec3 foldedSq = pos * pos + SMOOTHNESS;
      vec3 foldedPos = sqrt(foldedSq);
      // = dot(foldedPos, foldedPos) >= 3 * SMOOTHNESS, so no division guard is needed
      float magnitudeSq = foldedSq.x + foldedSq.y + foldedSq.z;

      pos = foldedPos * (FRACTAL_SCALE / magnitudeSq) - FRACTAL_SCALE;

      float ySq = pos.y * pos.y;
      float zSq = pos.z * pos.z;
      float yz2 = 2.0 * pos.y * pos.z;
      pos.yz = vec2(ySq - zSq, yz2);

      pos = vec3(pos.z, pos.x, pos.y);

      densityAcc += exp(FRACTAL_DECAY * abs(dot(pos, anchor)));
    }

    return densityAcc * 0.5;
  }

  vec2 getVolumeBounds(vec3 origin, vec3 dir, float radius) {
    float b = dot(origin, dir);
    float c = dot(origin, origin) - radius * radius;
    float discriminant = b * b - c;
    if (discriminant < 0.0) return vec2(-1.0);
    float root = sqrt(discriminant);
    return vec2(-b - root, -b + root);
  }

  vec3 traceEnergy(vec3 origin, vec3 dir, vec2 limits) {
    float currentDepth = limits.x;
    float marchStep = 0.02;
    float fieldVal = 0.0;
    // Emission is mix(secondary, primary, blend) * weight, so the 0.99-decayed sum equals
    // secondary * sum(weight) + (primary - secondary) * sum(blend * weight): two scalar sums.
    float weightAcc = 0.0;
    float blendAcc = 0.0;
    // A sample's first fractal step is uStepRot * (origin + depth * dir) + offset: linear in depth
    vec3 rotOrigin = uStepRot * origin + ASYM_OFFSET;
    vec3 rotDir = uStepRot * dir;

    for (int i = 0; i < 48; i++) {
      currentDepth += marchStep * exp(-2.0 * fieldVal);
      if (currentDepth > limits.y) break;

      vec3 samplePoint = origin + currentDepth * dir;
      fieldVal = evaluateStructure(samplePoint, rotOrigin + currentDepth * rotDir);

      float weight = fieldVal * 1.8 + fieldVal * fieldVal;
      weightAcc = 0.99 * weightAcc + weight;
      blendAcc = 0.99 * blendAcc + smoothstep(0.0, 0.4, fieldVal) * weight;
    }

    return (0.08 * uDensity) * (uSecondaryColor * weightAcc + (uPrimaryColor - uSecondaryColor) * blendAcc);
  }

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    float facingRatio = max(dot(normal, viewDir), 0.0);
    float edgeAA = smoothstep(0.0, 0.05, facingRatio);
    // edgeAA scales both colour and alpha, so at 0 (every back face, plus grazing front faces)
    // the additive blend adds nothing: skip the raymarch.
    if (edgeAA <= 0.0) discard;

    vec3 rayOrig = uLocalCamPos;
    vec3 rayDir = normalize(vLocalPosition - uLocalCamPos);

    float t = uTime * 0.1;
    float s = sin(t);
    float c = cos(t);
    mat2 rotXZ = mat2(c, s, -s, c);
    rayOrig.xz *= rotXZ;
    rayDir.xz *= rotXZ;

    vec2 limits = getVolumeBounds(rayOrig, rayDir, 2.0);
    if (limits.x < 0.0) discard;

    vec3 volumeColor = traceEnergy(rayOrig, rayDir, limits);

    vec3 finalColor = 0.5 * log(1.0 + volumeColor);
    finalColor = clamp(finalColor, 0.0, 1.0);
    finalColor *= edgeAA;

    float maxLuma = max(finalColor.r, max(finalColor.g, finalColor.b));
    float alpha = clamp(maxLuma * 1.5, 0.0, 1.0) * edgeAA;

    gl_FragColor = vec4(finalColor, alpha);
  }
`,_=`
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  void main() {
    vNormal = normalize(normalMatrix * normal);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vViewPosition = -mvPosition.xyz;
    gl_Position = projectionMatrix * mvPosition;
  }
`,v=`
  uniform vec3 uColor;
  uniform float uGlow;
  uniform float uLevel;
  varying vec3 vNormal;
  varying vec3 vViewPosition;
  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewPosition);
    float vdn = max(dot(normal, viewDir), 0.0);
    float edgeFade = smoothstep(0.0, 0.15, vdn);
    float innerFadePoint = clamp(1.0 - uLevel, 0.0, 0.99);
    float centerFade = smoothstep(1.0, innerFadePoint, vdn);
    float alpha = edgeFade * centerFade * uGlow;
    gl_FragColor = vec4(uColor, alpha);
  }
`,y={uniforms:{tDiffuse:{value:null},uAmount:{value:.025}},vertexShader:`
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,fragmentShader:`
    uniform sampler2D tDiffuse;
    uniform float uAmount;
    varying vec2 vUv;
    void main() {
      vec4 baseColor = texture2D(tDiffuse, vUv);
      float luma = max(baseColor.r, max(baseColor.g, baseColor.b));
      float mask = smoothstep(0.01, 0.1, luma);
      vec2 offset = (vUv - 0.5) * uAmount;
      float r = texture2D(tDiffuse, vUv + offset).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, vUv - offset).b;
      vec3 aberratedColor = vec3(r, g, b);
      gl_FragColor = vec4(mix(baseColor.rgb, aberratedColor, mask), 1.0);
    }
  `},b=.55;function x(e,t){let n=Math.cos(e),r=Math.sin(e),i=Math.cos(.5*b),a=Math.sin(.5*b),o=Math.cos(.3*b),s=Math.sin(.3*b),c=t.elements;for(let e=0;e<3;e++){let t=+(e===0),l=+(e===1),u=+(e===2),d;d=t*n+l*r,l=l*n-t*r,t=d,d=l*n+u*r,u=u*n-l*r,l=d,d=t*i+u*a,u=u*i-t*a,t=d,d=l*o+u*s,u=u*o-l*s,l=d,c[e*3]=t,c[e*3+1]=l,c[e*3+2]=u}}var S=({container:b,width:S,height:C,dpr:w})=>{let T=0,E=p(b,S,C,Math.min(w,1),{antialias:!1});E.outputColorSpace=s;let D=new i;D.background=new m(0);let O=new o(45,S/C,.1,100);O.position.set(0,0,6);let k=new m(`#00b3ff`),A=new m(`#2e9aff`),j={h:0,s:0,l:0},M={h:0,s:0,l:0};k.getHSL(j),A.getHSL(M);let N=.15,P=.025,F={uTime:{value:0},uLocalCamPos:{value:new c},uPrimaryColor:{value:k.clone()},uSecondaryColor:{value:A.clone()},uDensity:{value:3},uStepRot:{value:new u}},I=new l({vertexShader:h,fragmentShader:g,uniforms:F,transparent:!0,side:2,depthWrite:!1,blending:2}),L={uColor:{value:k.clone()},uGlow:{value:N},uLevel:{value:1}},R=new l({vertexShader:_,fragmentShader:v,uniforms:L,transparent:!0,side:0,depthWrite:!1,blending:2}),z=new d(2,64,64),B=new a(z,I);D.add(B);let V=new a(z,R);V.scale.set(1.03,1.03,1.03),B.add(V);let H=new e(E);H.setPixelRatio(Math.min(w,1)),H.setSize(S,C),H.addPass(new n(D,O));let U=new t(y);U.uniforms.uAmount.value=P,H.addPass(U);let W=new c,G=new m,K=new m,q=0,J=0,Y=0;return{resize(e,t,n){E.setPixelRatio(Math.min(n,1)),H.setPixelRatio(Math.min(n,1)),E.setSize(e,t),H.setSize(e,t),O.aspect=e/t,O.updateProjectionMatrix()},frame({audio:e,settings:t,dt:n}){let i=e.spectrum({fftSize:2048,smoothing:.7}),a=i.length,o=e.sampleRate/2048,s=Math.min(Math.floor(60/o),a),c=Math.min(Math.floor(250/o),a),l=Math.min(Math.floor(2e3/o),a),u=Math.min(Math.floor(6e3/o),a),d=(e,t)=>{let n=0;for(let r=e;r<t;r++)n+=i[r];return t>e?n/((t-e)*255):0},f=d(0,s)*t.sensitivity,p=d(s,c)*t.sensitivity,m=d(c,l)*t.sensitivity,h=d(l,u)*t.sensitivity,g=d(u,a)*t.sensitivity;q+=((f+p)*.5-q)*.2,J+=(m-J)*.15,Y+=((h+g)*.5-Y)*.15,T=Math.max(T,r(e)),T*=.88;let _=n;F.uTime.value+=_*(.5+J*.6)*t.speed,F.uDensity.value=3*(1+q*.8+T*1.5);let v=.43*(1+J*1.2);x(F.uTime.value*v,F.uStepRot.value),L.uGlow.value=N+q*.6+T*.8,U.uniforms.uAmount.value=P+Y*.04+T*.06;let y=t.hueShift/360;G.setHSL((j.h+y)%1,j.s,j.l),K.setHSL((M.h+y)%1,M.s,M.l),F.uPrimaryColor.value.copy(G),F.uSecondaryColor.value.copy(K),L.uColor.value.copy(G);let b=t.scale*(1+q*.08+T*.15);B.scale.setScalar(b);let S=.89*t.speed;B.rotation.y+=_*S,B.rotation.x+=_*S*.5,B.updateMatrixWorld(),W.copy(O.position),B.worldToLocal(W),F.uLocalCamPos.value.copy(W),H.render()},dispose(){z.dispose(),I.dispose(),R.dispose();for(let e of H.passes)e.dispose();H.dispose(),f(E)}}};export{S as default};