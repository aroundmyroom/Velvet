import{i as e,o as t,r as n}from"./audio-CJlcJ_wn.js";import{$ as r,E as i,H as a,P as o,T as s,a as c,et as l,r as u,t as d,u as f}from"./three-D-LfxOY5.js";var p=50,m=64,h=`
  attribute vec2 offset;
  uniform float bands[${m}];
  uniform float time, hue, scale, pulse, front;
  varying vec3 tint, face, local;
  varying float power, height, distanceToEye;
  void main() {
    float r = length(offset);
    float bin = r * 63.0 / 35.36;
    float level = mix(bands[int(bin)], bands[int(bin)+1], fract(bin));
    float wave = 0.5 + 0.5 * sin(r * 0.58 - time * 2.4);
    float crest = pulse * exp(-0.15 * (r-front)*(r-front));
    power = level + crest * 0.5;
    height = 0.26 + scale * (wave * (0.48 + level) + level * (12.0 - 0.17*r) + 2.3 * crest);
    vec3 pos = vec3(offset.x + position.x, position.y * height, offset.y + position.z);
    vec4 view = modelViewMatrix * vec4(pos, 1.);
    distanceToEye = -view.z;
    gl_Position = projectionMatrix * view;
    face = normal;
    local = position;
    float h = r * 0.029 - time * 0.055 + hue + 0.72;
    tint = 0.5 + 0.5 * cos(6.283185 * (h + vec3(0., -0.3333, 0.3333)));
    tint = tint * tint;
  }
`,g=`
  varying vec3 tint, face, local;
  varying float power, height, distanceToEye;
  void main() {
    float below = (1.0 - local.y) * height;
    float cap = 1.0 - smoothstep(0.015, 0.07 + fwidth(below), below);
    float top = max(face.y, 0.);
    float edge = 0.43 - max(abs(local.x), abs(local.z));
    float bevel = top * (1. - smoothstep(0., 0.025 + fwidth(edge), edge));
    float light = 0.18 + 0.1 * abs(face.z) + 0.045 * face.x;
    float wall = light * (0.12 + 0.88 * local.y * local.y) + 0.22 * exp(-below * 1.5);
    float emission = mix(wall, 1., cap) + 0.25 * bevel;
    vec3 color = (0.035 + tint) * emission * (0.22 + 1.28 * power);
    color += (0.045 + 0.32 * power * power) * (0.8 * cap + bevel);
    color *= 1.0 - smoothstep(41., 95., distanceToEye) * 0.78;
    gl_FragColor = vec4(color + vec3(0.0016, 0.0004, 0.006), 1.);
    #include <colorspace_fragment>
  }
`,_=({container:_,width:v,height:y,dpr:b})=>{let x=d(_,v,y,b),S=new r;S.background=new f(`#070218`);let C=new a(53,v/y,.1,200),w=new i,T=new c(.86,1,.86);T.translate(0,.5,0),w.setIndex(T.index),w.setAttribute(`position`,T.attributes.position),w.setAttribute(`normal`,T.attributes.normal);let E=new Float32Array(5e3);for(let e=0;e<2500;e++)E[2*e]=e%p-24.5,E[2*e+1]=Math.floor(e/p)-24.5;w.setAttribute(`offset`,new s(E,2)),w.instanceCount=2500;let D=new Float32Array(m),O=Uint16Array.from({length:65},(e,t)=>Math.ceil(750**(t/m))),k={bands:{value:D},time:{value:0},hue:{value:0},scale:{value:1},pulse:{value:0},front:{value:0}},A=new l({uniforms:k,vertexShader:h,fragmentShader:g}),j=new o(w,A);return j.frustumCulled=!1,S.add(j),{resize(e,t,n){x.setPixelRatio(n),x.setSize(e,t),C.aspect=e/t,C.updateProjectionMatrix()},frame({audio:r,settings:i,dt:a}){let o=k.time.value+=a*i.speed,s=r.spectrum({fftSize:2048,smoothing:.62});for(let e=0;e<m;e++){let n=O[e],r=O[e+1]+1,o=0;for(let e=n;e<r;e++)o+=s[e]**2;let c=Math.min(1,Math.sqrt(o/(r-n))/255*i.sensitivity);D[e]=t(D[e],c*c,c*c>D[e]?.55:.16,a)}k.hue.value=i.hueShift/360,k.scale.value=Math.sqrt(i.scale),k.front.value+=a*i.speed*57,k.pulse.value*=Math.exp(-a*2.7),n(r)&&(k.front.value=0,k.pulse.value=Math.min(1,e(r)*i.sensitivity));let c=.56+o*.15,l=44*Math.max(1,1.25/C.aspect)**.58;C.position.set(Math.sin(c)*l,24+4*Math.sin(o*.24),Math.cos(c)*l),C.lookAt(0,3.2*k.scale.value,0),x.render(S,C)},dispose(){w.dispose(),A.dispose(),u(x)}}};export{_ as default};