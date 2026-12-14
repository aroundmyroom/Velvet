import{i as e,r as t}from"./audio-CgCPTcQb.js";import{$ as n,B as r,H as i,N as a,Z as o,ct as s,et as c,r as l,st as u,t as d,u as f}from"./three-tQdUWBpP.js";var p=148,m=6,h=`
  void main() {
    gl_Position = vec4(position, 1.0);
  }
`,g=`
  precision highp float;

  uniform vec2 uResolution;
  uniform float uTime;
  #define MAX_STEPS ${p}
  #define FOLD_STEPS ${m}
  uniform float uKifsScale;
  uniform float uKifsOffset;
  uniform float uTextureScale;
  uniform float uBrightness;
  uniform float uSphereRadius;
  uniform float uInnerRadius;
  uniform vec3 uSphereCenter;
  uniform vec3 uBaseColor;
  uniform float uLightSpeed;
  uniform float uAutoRotationSpeed;
  uniform float uZoom;
  uniform vec3 uReflectionAxes[MAX_STEPS];

  mat2 rotate2D(float angle) {
    float s = sin(angle);
    float c = cos(angle);
    return mat2(c, -s, s, c);
  }

  vec2 intersectSphere(vec3 rayOrigin, vec3 rayDir, vec3 center, float radius) {
    vec3 oc = rayOrigin - center;
    float b = dot(oc, rayDir);
    float c = dot(oc, oc) - radius * radius;
    float h = b * b - c;
    if (h < 0.0) return vec2(-1.0);
    h = sqrt(h);
    return vec2(-b - h, -b + h);
  }

  void main() {
    vec2 uvCenter = (2.0 * gl_FragCoord.xy - uResolution.xy) / uResolution.y;

    vec3 rayOriginWorld = vec3(0.0, 0.0, 0.0);
    vec3 rayDirectionWorld = normalize(vec3(uvCenter * uZoom, -1.0));

    vec3 localRayOrigin = rayOriginWorld - uSphereCenter;
    vec3 localRayDirection = rayDirectionWorld;

    vec2 hitOuter = intersectSphere(localRayOrigin, localRayDirection, vec3(0.0), uSphereRadius);

    if (hitOuter.x < 0.0) {
      gl_FragColor = vec4(0.0, 0.0, 0.0, 1.0);
      return;
    }

    float tStart = max(0.0, hitOuter.x);
    float tEnd = hitOuter.y;

    float stepSize = (tEnd - tStart) / float(MAX_STEPS);
    float currentDistance = tStart;

    vec4 accumulatedColor = vec4(0.0);

    // Inside radius inner + 0.05 the wall mask is at most 0.0073, below the 0.01 cut-off, so
    // those steps add nothing: jump straight to the first step past that inner sphere.
    vec2 hitInner = intersectSphere(localRayOrigin, localRayDirection, vec3(0.0), uInnerRadius + 0.05);

    // Uniform-only rotations and fold scale, hoisted out of the loop
    mat2 rotXY = rotate2D(uTime * 0.15 * uAutoRotationSpeed);
    mat2 rotXZ = rotate2D(uTime * 0.10 * uAutoRotationSpeed);
    float accumulatedScale = 0.1;
    for (int k = 0; k < 2 * FOLD_STEPS; k++) accumulatedScale *= uKifsScale;

    for (int i = 0; i < MAX_STEPS; i++) {
      if (currentDistance > hitInner.x && currentDistance < hitInner.y) {
        int j = int(ceil((hitInner.y - tStart) / stepSize));
        i = j - 1;
        currentDistance = tStart + float(j) * stepSize;
        continue;
      }

      vec3 localPos = localRayOrigin + localRayDirection * currentDistance;
      float distFromCenter = length(localPos);

      float wallMask = smoothstep(uInnerRadius, uInnerRadius + 1.0, distFromCenter)
                     * smoothstep(uSphereRadius, uSphereRadius - 0.2, distFromCenter);

      if (wallMask > 0.01) {
        vec3 currentPos = localPos * uTextureScale;

        currentPos.xy *= rotXY;
        currentPos.xz *= rotXZ;

        currentPos = abs(currentPos);

        currentPos = reflect(-currentPos, uReflectionAxes[i]) - vec3(-2.6, -1.0, 0.2);

        if (currentPos.x < currentPos.z) {
          currentPos = currentPos.zyx;
        }

        for (int k = 0; k < FOLD_STEPS; k++) {
          currentPos *= uKifsScale;
          currentPos.y += uKifsOffset;

          if (currentPos.y > currentPos.z) currentPos = currentPos.xzy;

          currentPos *= uKifsScale;
          currentPos.y += uKifsOffset;

          if (currentPos.x < currentPos.y) currentPos = currentPos.yxz;
        }

        float currentDensity = max(length(currentPos.xz) / accumulatedScale, 0.001);

        vec3 spatialPhase = currentPos.xyz;
        vec3 lightIntensity = exp(sin(uTime * uLightSpeed + spatialPhase)) / currentDensity;

        accumulatedColor.rgb += uBaseColor * lightIntensity * stepSize * uBrightness * wallMask;
      }

      currentDistance += stepSize;
    }

    gl_FragColor.rgb = tanh(accumulatedColor.rgb);
    gl_FragColor.a = 1.0;

    vec3 localHitPoint = localRayOrigin + localRayDirection * hitOuter.x;
    vec3 surfaceNormalLocal = normalize(localHitPoint);
    float edgeHighlight = 0.7 - max(dot(-localRayDirection, surfaceNormalLocal), 0.5);
    gl_FragColor.rgb += uBaseColor * 0.08 * pow(edgeHighlight, 4.0);
  }
`,_=({container:m,width:_,height:v,dpr:y})=>{let b=Math.min(y,1)*.8,x=d(m,_,v,b,{antialias:!1,depth:!1,stencil:!1});x.outputColorSpace=o,x.autoClear=!1;let S=new n,C=new r(-1,1,1,-1,.1,10);C.position.z=1;let w=1.26,T=1.45,E=1.423,D=5.5,O=new f(`#7780ff`),k={h:0,s:0,l:0};O.getHSL(k);let A=Math.fround,j=Array.from({length:p},(e,t)=>{let n=A(A(2.6)+A(t*A(.356)));return new s(Math.tan(A(n+2.5)),Math.tan(A(n+1)),Math.tan(n)).normalize()}),M={uResolution:{value:new u(_*b,v*b)},uTime:{value:0},uKifsScale:{value:w},uKifsOffset:{value:8.9},uTextureScale:{value:T},uBrightness:{value:E},uSphereRadius:{value:15},uInnerRadius:{value:14},uSphereCenter:{value:new s(0,0,-25)},uBaseColor:{value:new s},uLightSpeed:{value:D},uAutoRotationSpeed:{value:1},uZoom:{value:1},uReflectionAxes:{value:j}},N=new c({vertexShader:h,fragmentShader:g,uniforms:M,depthWrite:!1,depthTest:!1}),P=new a(new i(2,2),N);S.add(P);let F=new f,I=0,L=0,R=0,z=0,B=1;return{resize(e,t,n){b=Math.min(n,1)*.8,x.setPixelRatio(b),x.setSize(e,t),M.uResolution.value.set(e*b,t*b)},frame({audio:n,settings:r,dt:i}){let a=performance.now(),o=n.spectrum({fftSize:2048,smoothing:.75}),s=o.length,c=n.sampleRate/2048,l=Math.min(Math.floor(60/c),s),u=Math.min(Math.floor(250/c),s),d=Math.min(Math.floor(2e3/c),s),f=Math.min(Math.floor(6e3/c),s),p=(e,t)=>{let n=0;for(let r=e;r<t;r++)n+=o[r];return t>e?n/((t-e)*255):0},m=p(0,l)*r.sensitivity,h=p(l,u)*r.sensitivity,g=p(u,d)*r.sensitivity,_=p(d,f)*r.sensitivity,v=p(f,s)*r.sensitivity;I+=((m+h)*.5-I)*.2,L+=(g-L)*.15,R+=((_+v)*.5-R)*.15,t(n)&&(z=a,B=e(n));let y=z>0?B*Math.max(0,1-(a-z)/200):0,b=i;M.uTime.value+=b*r.speed,M.uAutoRotationSpeed.value=+r.speed*(1+L*.3),M.uLightSpeed.value=D*r.speed*(1+L*.5),M.uKifsScale.value=w+I*.04+y*.03,M.uTextureScale.value=T+R*.25,M.uBrightness.value=E*(1+I*.6)+y*1.2;let O=Math.max(.5,Math.min(3,r.scale));M.uZoom.value=1/O;let A=r.hueShift/360;F.setHSL((k.h+A+1)%1,k.s,k.l),M.uBaseColor.value.set(F.r*3,F.g*3,F.b*3),x.render(S,C)},dispose(){P.geometry.dispose(),N.dispose(),l(x)}}};export{_ as default};