import{i as e,o as t,r as n}from"./audio-CJlcJ_wn.js";import{$ as r,P as i,U as a,V as o,Z as s,ct as c,et as l,r as u,st as d,t as f,u as p}from"./three-D-LfxOY5.js";var m=148,h=`
  void main() {
    gl_Position = vec4(position, 1.0);
  }
`,g=`
  precision highp float;

  uniform vec2 uResolution;
  uniform float uSpin;
  uniform float uPulse;
  uniform float uLightPhase;
  #define MAX_STEPS ${m}
  #define FOLD_STEPS 6
  uniform float uKifsScale;
  uniform float uKifsOffset;
  uniform float uTextureScale;
  uniform float uBrightness;
  uniform float uSphereRadius;
  uniform float uInnerRadius;
  uniform vec3 uSphereCenter;
  uniform vec3 uBaseColor;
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
    vec2 uvCenter = (2.0 * gl_FragCoord.xy - uResolution.xy) / min(uResolution.x, uResolution.y);

    vec3 rayOriginWorld = vec3(0.0, 0.0, 0.0);
    vec3 rayDirectionWorld = normalize(vec3(uvCenter * uZoom, -1.0));

    vec3 localRayOrigin = rayOriginWorld - uSphereCenter;
    vec3 localRayDirection = rayDirectionWorld;

    vec2 hitOuter = intersectSphere(localRayOrigin, localRayDirection, vec3(0.0), uSphereRadius);

    // Projected radius of a sphere seen from the camera, in screen coordinates.
    float radius = uSphereRadius / sqrt(dot(localRayOrigin, localRayOrigin) - uSphereRadius*uSphereRadius);
    float r = length(uvCenter) * uZoom / radius;
    float rim = abs(1.0 - r);
    vec3 light = sqrt(uBaseColor / 3.0);
    vec3 aura = light * (0.13 + 0.17 * uPulse) * exp(-rim * 10.);
    if (hitOuter.x < 0.0) {
      gl_FragColor = vec4(aura, 1.0);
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
    mat2 rotXY = rotate2D(uSpin * 0.15);
    mat2 rotXZ = rotate2D(uSpin * 0.10);
    float accumulatedScale = 0.1;
    for (int k = 0; k < 2 * FOLD_STEPS; k++) accumulatedScale *= uKifsScale;

    for (int i = 0; i < MAX_STEPS; i++) {
      if (currentDistance > hitInner.x && currentDistance < hitInner.y) {
        // Rounding can put a skipped sample just inside the sphere again.
        // Always advance, even when ceil returns the current index.
        int j = max(i + 1, int(ceil((hitInner.y - tStart) / stepSize)));
        i = j - 1;
        currentDistance = tStart + float(j) * stepSize;
        continue;
      }

      vec3 localPos = localRayOrigin + localRayDirection * currentDistance;
      float distFromCenter = length(localPos);

      float wallMask = smoothstep(uInnerRadius, uInnerRadius + 1.0, distFromCenter)
                     * (1.0 - smoothstep(uSphereRadius - 0.2, uSphereRadius, distFromCenter));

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
        vec3 lightIntensity = exp(sin(uLightPhase + spatialPhase)) / currentDensity;

        accumulatedColor.rgb += uBaseColor * lightIntensity * stepSize * uBrightness * wallMask;
      }

      currentDistance += stepSize;
    }

    // Separate the brightest branching filaments from the translucent wall.
    // The light rolls toward ice-white only where the folds overlap.
    vec3 energy = accumulatedColor.rgb;
    float peak = max(energy.r, max(energy.g, energy.b));
    vec3 plasma = tanh(energy * (0.78 + 0.74 * smoothstep(0.12, 0.75, peak)));
    plasma += light * smoothstep(0.47, 1.7, peak) * (0.38 + 0.32 * uPulse);
    plasma += light * (0.24 + 0.4 * uPulse) * exp(-rim * 65.);
    gl_FragColor = vec4(aura + plasma * smoothstep(0., 0.006, rim), 1.0);
  }
`,_=({container:_,width:v,height:y,dpr:b})=>{let x=Math.min(b,1)*.8,S=f(_,v,y,x,{antialias:!1,depth:!1,stencil:!1});S.outputColorSpace=s,S.autoClear=!1;let C=new r,w=new o(-1,1,1,-1,.1,10);w.position.z=1;let T=1.26,E=1.45,D=1.423,O=new p(`#7780ff`),k={h:0,s:0,l:0};O.getHSL(k);let A=Math.fround,j=Array.from({length:m},(e,t)=>{let n=A(A(2.6)+A(t*A(.356)));return new c(Math.tan(A(n+2.5)),Math.tan(A(n+1)),Math.tan(n)).normalize()}),M={uResolution:{value:new d(v*x,y*x)},uSpin:{value:0},uLightPhase:{value:0},uPulse:{value:0},uKifsScale:{value:T},uKifsOffset:{value:8.9},uTextureScale:{value:E},uBrightness:{value:D},uSphereRadius:{value:15},uInnerRadius:{value:14},uSphereCenter:{value:new c(0,0,-25)},uBaseColor:{value:new c},uZoom:{value:1},uReflectionAxes:{value:j}},N=new l({vertexShader:h,fragmentShader:g,uniforms:M,depthWrite:!1,depthTest:!1}),P=new i(new a(2,2),N);C.add(P);let F=new p,I=0,L=0,R=0,z=0;return{resize(e,t,n){x=Math.min(n,1)*.8,S.setPixelRatio(x),S.setSize(e,t),S.getDrawingBufferSize(M.uResolution.value)},frame({audio:r,settings:i,dt:a}){let{sub:o,bass:s,mid:c,lowMid:l,highMid:u,treble:d}=r.bands,f=e=>Math.min(1,e*i.sensitivity);I=t(I,f((o+s)/2),.2,a),L=t(L,f((l+c)/2),.15,a),R=t(R,f((u+d)/2),.15,a),z*=Math.exp(-a*9),n(r)&&(z=f(e(r))),M.uSpin.value+=a*i.speed*(1+L*.55),M.uLightPhase.value+=a*i.speed*5.5*(1+L*.5),M.uPulse.value=z,M.uKifsScale.value=T+I*.032+z*.012,M.uTextureScale.value=E+R*.15,M.uBrightness.value=D*(1.15+I*.45+z*.68),M.uZoom.value=1/(i.scale*(1+z*.038));let p=i.hueShift/360;F.setHSL((k.h+p+1)%1,k.s,k.l),M.uBaseColor.value.set(F.r*3,F.g*3,F.b*3),S.render(C,w)},dispose(){P.geometry.dispose(),N.dispose(),u(S)}}};export{_ as default};