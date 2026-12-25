import{a as e,i as t,n,o as r,r as i,t as a}from"./film-qzTn23sL.js";import{t as o}from"./mesh-CYj6Sb1A.js";import{t as s}from"./options-B0yfKLTx.js";import{t as c}from"./shots-j3XGsknx.js";import{a as l,i as u,n as d,r as f,t as p}from"./webgl2-dIQP40bx.js";import{a as m,i as h,o as g,t as _}from"./score-DsLvD03Q.js";var v={res:1,rres:1,jit:1,cam:1,camR:1,camU:1,camF:1,old:1,oldR:1,oldU:1,oldF:1,colA:1,colB:1,lens:1,fx:1,stage:1,key:1,fill:1,bank:20},y={},b=0,x=`layout(std140) uniform U {
`;for(let[e,t]of Object.entries(v))y[e]=b,b+=t*4,x+=`  vec4 ${e}${t===1?``:`[`+t+`]`};
`;var S=b,C=v.bank*4,w=x+`
} u;
const float NEAR = 0.045, FAR = 64.0, PI = 3.14159265;
float sat(float x) { return clamp(x, 0.0, 1.0); }
float sq(float x) { return x * x; }
float p5(float x) { float y = x * x; return y * y * x; }
float bell(float x) { return exp(-x * x); }
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p + 5.588238 * mod(u.res.w, 64.0), vec2(0.06711056, 0.00583715)))); }
vec2 plane(vec2 uv) { return vec2((uv.x * 2.0 - 1.0) * u.res.z, 1.0 - uv.y * 2.0); }
vec3 viewRay(vec2 q) { return (q.x * u.camR.xyz + q.y * u.camU.xyz) / u.cam.w + u.camF.xyz; }
vec3 light(float k) { return mix(u.colA.rgb, u.colB.rgb, smoothstep(0.0, 1.0, k)); }
mat2 turn(float t) { float c = cos(t), s = sin(t); return mat2(c, s, -s, c); }
`,T=w+`
uniform float side; // +1 facing the sculpture, -1 in the floor
vec3 camera(vec3 p) {
  p.y *= side;
  p -= u.cam.xyz;
  return vec3(dot(p, u.camR.xyz), dot(p, u.camU.xyz), dot(p, u.camF.xyz));
}
vec4 project(vec3 p) {
  vec2 q = p.xy * vec2(u.cam.w / u.res.z, u.cam.w) + p.z * u.jit.xy;
  return vec4(q.x, q.y * FLIP_Y, ((FAR + NEAR) * p.z - 2.0 * NEAR * FAR) / (FAR - NEAR), p.z);
}
`,E=e=>`
${e} vec3 world, normal, local;
flat ${e} float mat;
flat ${e} vec4 A, B, C;
`,ee=p+w+`
uniform sampler2D mirrorT;
uniform sampler2D noiseT;
void main() {
  vec2 q = plane(vUv) - u.jit.xy * vec2(u.res.z, 1.0);
  vec3 ray = viewRay(q);
  float z = ray.y < -0.0001 ? min(-u.cam.y / ray.y, FAR) : FAR;
  vec3 p = u.cam.xyz + ray * z;
  // Only a trace of air picks up the light away from the narrow beams.
  float t = max(0.0, dot(vec3(0.0, 1.8, 0.0) - u.cam.xyz, ray) / dot(ray, ray));
  vec3 air = u.cam.xyz + ray * min(t, z);
  vec3 col = light(0.5 + 0.11 * air.x) * u.fx.y * u.fx.x
    * exp(-0.043 * dot(air.xz, air.xz) - 0.18 * sq(air.y - 1.65)) * 0.024;
  if (z < FAR) {
    vec4 stone = texture(noiseT, p.xz * 0.065);
    vec2 fine = texture(noiseT, p.xz * vec2(0.28, 1.14)).rg;
    float fresnel = 0.22 + 0.67 * p5(1.0 + normalize(ray).y);
    float rad = 0.003 + 0.009 * stone.r;
    vec2 d = ((stone.rg - 0.5) * 0.003 + (fine - 0.5) * rad) * vec2(0.7 / u.res.z, 1.9);
    vec2 uv = vUv + d;
    vec2 w = vec2(0.0, rad * 0.55);
    vec3 refl = textureLod(mirrorT, uv, 0.0).rgb * 0.42;
    refl += (textureLod(mirrorT, uv - w, 0.0).rgb + textureLod(mirrorT, uv + w, 0.0).rgb) * 0.29;
    col += refl * u.stage.y * fresnel * (0.65 + 0.5 * stone.b) * (1.0 - smoothstep(10.0, 23.0, length(p.xz)));
    col += u.fx.x * light(0.5 + p.x * 0.16) * (0.013 + 0.014 * stone.a) * exp(-0.052 * dot(p.xz, p.xz));
  }
  fragColor = vec4(col, z);
}
`,D=T+`
layout(location = 0) in vec4 a;
layout(location = 1) in vec4 b;
layout(location = 2) in vec4 c;
const vec2 corners[6] = vec2[6](vec2(-1.0), vec2(1.0,-1.0), vec2(1.0), vec2(-1.0), vec2(1.0), vec2(-1.0,1.0));
out vec3 color;
`,te=D+`
out float across;
void main() {
  vec3 p = camera(a.xyz), q = camera(b.xyz);
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  color = vec3(0.0); across = 0.0;
  if (max(p.z, q.z) <= NEAR) return;
  vec2 corner = corners[gl_VertexID];
  float t = corner.x * 0.5 + 0.5;
  float cut = (NEAR - p.z) / (q.z - p.z + 1e-8);
  if (p.z < NEAR) t = mix(cut, 1.0, t);
  if (q.z < NEAR) t *= cut;
  vec3 point = mix(p, q, t);
  vec2 dir = q.xy * p.z - p.xy * q.z;
  dir /= max(1e-6, length(dir));
  float r = mix(a.w, b.w, t);
  float pixel = 2.0 * point.z / (u.rres.y * u.cam.w) * (side < 0.0 ? 2.0 : 1.0);
  float w = max(r, pixel * 1.6);
  point.xy += vec2(-dir.y, dir.x) * corner.y * w + dir * (corner.x * pixel * 0.23);
  gl_Position = project(point);
  color = light(c.x) * mix(c.y, c.z, t) * (r / w) * u.fx.x;
  across = corner.y;
}
`,ne=`
in float across;
in vec3 color;
out vec4 fragColor;
void main() {
  float a = max(exp(-5.4 * across * across) - 0.0045, 0.0);
  fragColor = vec4(color * a, 0.0);
}
`,re=D+`
flat out vec3 origin, axis, planeStep;
flat out vec4 radiiPower;
flat out vec2 bounds;
out vec3 sight;
void main() {
  vec3 p = camera(a.xyz), q = camera(b.xyz);
  vec3 delta = q - p;
  float len = length(delta);
  bool floorHit = b.y == 0.0;
  float stretch = floorHit ? len / a.y : 1.0;
  vec2 radius = vec2(a.w,b.w) * stretch;
  float margin = max(radius.x, radius.y);
  origin = p;
  axis = delta / len;
  planeStep = floorHit ? vec3(u.camR.y,u.camU.y,u.camF.y) * (-side/a.y) : axis / len;
  bounds = vec2(0.5 * len, 0.5 * len + margin);
  radiiPower = vec4(a.w, b.w, c.yz);
  color = light(c.x) * u.fx.x;
  vec2 corner = corners[gl_VertexID];
  if (max(p.z + radius.x, q.z + radius.y) < NEAR) {
    gl_Position = vec4(2.0,2.0,2.0,1.0);
    sight = vec3(0,0,1);
    return;
  }
  vec2 uv;
  if (min(p.z - radius.x, q.z - radius.y) <= NEAR) {
    uv = corner * vec2(u.res.z, 1.0) * (1.01 / u.cam.w);
  } else {
    vec2 h = p.xy / p.z, k = q.xy / q.z;
    vec2 extent = radius * sqrt(vec2(1.0) + vec2(dot(h,h),dot(k,k))) / (vec2(p.z,q.z) - radius);
    vec2 dir = k - h;
    dir = dot(dir,dir) > 1e-10 ? normalize(dir) : vec2(1,0);
    uv = mix(h, k, corner.x * 0.5 + 0.5)
       + max(extent.x,extent.y) * (dir * corner.x + vec2(-dir.y,dir.x) * corner.y);
  }
  sight = vec3(uv, 1.0);
  gl_Position = project(sight);
}
`,ie=w+`
flat in vec3 origin, axis, planeStep;
flat in vec4 radiiPower;
flat in vec2 bounds;
in vec3 color, sight;
out vec4 fragColor;
void main() {
  vec3 d = normalize(sight);
  // Clip a short ray segment between the lamp face and the actual receiving plane.
  float centre = dot(origin + axis * bounds.x, d);
  vec3 x = d * centre - origin;
  float a = dot(x, planeStep), b = dot(d, planeStep);
  vec2 planes = (vec2(0.0,1.0) - a) / (abs(b) < 1e-6 ? 1e-6 : b);
  float lo = max(max(-bounds.y, NEAR / d.z - centre), min(planes.x,planes.y));
  float hi = min(bounds.y, max(planes.x,planes.y));
  if (hi <= lo) discard;
  vec2 fraction = clamp(a + b * vec2(lo,hi), 0.0, 1.0);
  vec2 radii = mix(radiiPower.xx, radiiPower.yy, fraction);
  // Dividing the two ends by their local radii maps the cone to a unit cylinder.
  // The transformed line is still straight. Solve its chord, then invert that division.
  vec3 m = cross(x + d * lo, axis) / radii.x;
  vec3 v = cross(x + d * hi, axis) / radii.y - m;
  float inv = 1.0 / max(dot(v,v), 1e-10);
  float mid = -dot(m,v) * inv;
  vec3 nearest = m + v * mid;
  float h2 = 1.0 - dot(nearest, nearest);
  if (h2 <= 0.0) discard;
  float halfChord = sqrt(h2 * inv);
  vec2 u = clamp(mid + vec2(-halfChord,halfChord),0.0,1.0);
  if (u.y <= u.x) discard;
  vec2 hit = mix(vec2(lo), vec2(hi), u * radii.x / mix(radii.yy,radii.xx,u));
  float t = (hit.x + hit.y) * 0.5;
  float along = sat(a + b*t);
  float r = mix(radii.x,radii.y, (t - lo)/(hi - lo));
  float impact = length(m + v * sat(mid));
  float iris = bell((impact - 0.67) * 10.1);
  float scatter = 0.37 * bell(2.22 * impact) + 0.14 * bell(7.5 * impact)
    + (0.54 + 0.31 * iris) * (1.0 - smoothstep(0.50, 1.0, impact));
  float path = (hit.y - hit.x) / (2.0 * r);
  float amount = min(1.42, path * (0.43 + 0.57 * length(cross(d,axis))));
  fragColor = vec4(color * mix(radiiPower.z, radiiPower.w, along) * scatter * amount, 0.0);
  gl_FragDepth = FAR / (FAR - NEAR) * (1.0 - NEAR / ((centre + t) * d.z));
}
`,ae=D+`
out vec2 uv;
flat out float rim;
void main() {
  uv = corners[gl_VertexID];
  vec2 p = a.xy + turn(b.x) * (a.zw * uv);
  gl_Position = project(camera(vec3(p.x, 0.0, p.y)));
  color = light(b.y) * b.z * u.fx.x;
  rim = b.w;
}
`,oe=`
in vec2 uv;
in vec3 color;
flat in float rim;
out vec4 fragColor;
void main() {
  float r = length(uv);
  float k = exp(-5.7 * r * r) + rim * exp(-280.0 * (r - 0.65) * (r - 0.65));
  fragColor = vec4(color * k, 0.0);
}
`,O={neon:[[1,.016,.32],[.012,.39,1]],ember:[[1,.24,.019],[1,.008,.16]],lagoon:[[.008,.96,.65],[.034,.104,1]],aurora:[[.47,.028,1],[.004,.76,1]],dusk:[[1,.28,.047],[.012,.48,.9]],gold:[[1,.087,.012],[1,.68,.22]]},k=Object.keys(O),A=e=>[...e.length>1?[s(`figure`,`Figure`,e)]:[],s(`look`,`Colors`,k)],j=class{constructor(e){this.count=0,this.data=new Float32Array(e*12)}add(e,t,n,r,i=0,a=0,o=0,s=0,c=0,l=0,u=0,d=0){let f=this.data,p=this.count++*12;f[p]=e,f[p+1]=t,f[p+2]=n,f[p+3]=r,f[p+4]=i,f[p+5]=a,f[p+6]=o,f[p+7]=s,f[p+8]=c,f[p+9]=l,f[p+10]=u,f[p+11]=d}},M=class extends j{constructor(e,t=!1){super(e),this.twoSided=t,this.mesh=new o}},se=class{constructor(e,t){this.spots=new j(1024),this.bank=new Float32Array(C),this.key=new Float32Array(4),this.fill=new Float32Array(4),this.rays=new j(e),this.beams=new j(t)}ray(e,t,n,r,i,a,o){this.rays.add(e[0],e[1],e[2],n,t[0],t[1],t[2],a,r,i,o)}beam(e,t,n,r,i,a,o){this.beams.add(...e,n,...t,r,i,a,o)}spot(e,t,n,r,i,a,o,s=0){this.spots.add(e,t,n,r,i,a,o,s)}},N=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],P=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],F=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],I=e=>{let t=Math.hypot(...e)||1;return[e[0]/t,e[1]/t,e[2]/t]};function ce(t,n){let{shots:r,figures:i}=t,a=c(r,n.get(`shot`),()=>r[o].name,e=>{e>=0&&(o=e),f=0}),o=Math.max(0,a.index),s=o,l=i.indexOf(n.get(`figure`)??``),u=k.find(e=>e===n.get(`look`)),d=Math.max(0,l),f=0,p=0,h=0,_=u??t.look,v=_,y=()=>{v=_,_=k[(k.indexOf(_)+1+Math.floor(Math.random()*(k.length-1)))%k.length],h=0};return{views:a,advance(e,t,n){f+=e.step,p+=e.step,h+=e.step;let c=e.strong&&(t||!n||f>10);!a.held&&(c&&f>7||f>(e.calm?19:14)||e.dropped)&&(o=e.dropped?0:(o+1)%r.length,f=0),l<0&&(c&&p>11||p>22)&&(d=(d+1)%i.length,p=0),!u&&(h>38&&(c||h>50)||e.dropped&&h>8)&&y();let m=o!==s;return s=o,{shot:r[o],figure:i[d],cut:m}},colors(t){let n=g(h/2.4),r=r=>e(O[_][r].map((e,t)=>m(O[v][r][t],e,n)),t);return[r(0),r(1)]}}}function le(e,t,n,r){let{aim:i,eye:a,arc:o,width:s,lens:c}=n<.92&&e.portrait?e.portrait:e,l=(o??.19)*Math.sin(t.phase*.28),u=a[0]-i[0],d=a[2]-i[2],f=[i[0]+u*Math.cos(l)+d*Math.sin(l),a[1]+.098*Math.sin(t.phase*.43),i[2]+d*Math.cos(l)-u*Math.sin(l)],p=N(i,f),m=I(p),g=I(F(m,[0,1,0])),_=F(g,m),v=Math.hypot(...p),y=n*v/s;return{pos:f,forward:m,right:g,up:_,focal:h(y,c*.25,c)*h(r,.5,3)*(1+.012*t.pulse+.022*Math.sin(t.phase*.49)),focus:e.focus?P(N(e.focus,f),m):v}}var L=[[1,.9,1],[1,.75,.9],[1,.61,.8],[.87,.58,.76],[.75,.52,.72]];function R(e,o){return async({container:s})=>{let c=o(),p=new URLSearchParams(location.search),m=ce(c,p),g=p.get(`drop`)===`1`,v=new _,b=new se(c.rayCount??2048,c.beamCount??0),x={object:function(e,t){return{vs:T+E(`out`)+`
layout(location = 0) in vec4 aPos;
layout(location = 1) in vec4 aNormal;
layout(location = 2) in vec4 a;
layout(location = 3) in vec4 b;
layout(location = 4) in vec4 c;
${e}
void main() {
  A = a; B = b; C = c;
  world = local = aPos.xyz;
  normal = aNormal.xyz;
  mat = aPos.w;
  pose();
  gl_Position = project(camera(world));
}
`,fs:w+E(`in`)+`
uniform float side;
uniform sampler2D noiseT;
out vec4 fragColor;

// Reflected strip lights. A broad panel has a narrow hot filament inside it. Widen it as
// the normal varies over a pixel, preserving the energy of the narrowest lines in wide shots.
float strip(float x, float w, float rough) {
  float s = w + rough;
  return w / s * bell(x / s);
}
vec3 studio(vec3 r, float rough) {
  float y = r.y + r.x * 0.13, z = r.z - r.y * 0.15;
  float bar = strip(y - 0.42, 0.018, rough) * 2.4 + strip(y - 0.49, 0.10, rough) * 0.34;
  float edge = strip(z + 0.30, 0.024, rough) + 0.105 * strip(z + 0.34, 0.23, rough);
  float lower = strip(y + 0.32, 0.025, rough) * 0.46 + strip(y + 0.34, 0.22, rough) * 0.045;
  vec3 l = light(0.5 + 0.66 * r.x);
  return l * (0.008 + 0.035 * max(y, 0.0) + bar + lower)
    + light(0.5 - r.x) * edge * (0.22 + 1.25 * abs(r.x))
    + vec3(0.48 * strip(y - 0.57, 0.012, rough) * sat(1.0 - 2.0 * abs(z)));
}
vec3 metal(vec3 n, vec3 v, float rough) {
  vec3 dn = fwidth(n);
  float blur = sqrt(rough * rough + min(dot(dn, dn) * 0.24, 0.14));
  return studio(reflect(-v, n), blur) * (0.54 + 0.46 * p5(1.0 - sat(dot(v, n))));
}
// A moving studio strip reflected in the direction r. The ellipse is defined relative to
// the surface, so it travels differently on each mirror and correctly in the floor view.
float softbox(vec3 r, vec4 lamp, vec2 extent, float angle, float rough) {
  vec3 d = lamp.xyz - world;
  float dist = max(0.01, length(d));
  d /= dist;
  vec3 side = normalize(vec3(-d.z, 0.0, d.x) + vec3(1e-5, 0, 0));
  vec2 p = turn(angle) * vec2(dot(r, side), dot(r, cross(d, side)));
  vec2 blur = min(vec2(0.17), 0.38 * fwidth(p)) + rough;
  vec2 w = extent * (6.0 / (3.0 + dist)) + blur;
  vec2 q = p / w;
  float profile = exp(-sq(sq(q.x)) - sq(q.y));
  return lamp.w * smoothstep(0.58, 0.98, dot(d, r)) * (1.0 - blur.y / w.y) *
    (profile + 0.095 * exp(-0.31 * dot(q, q)));
}
${t}
void main() {
  vec3 eye = u.cam.xyz * vec3(1.0, side, 1.0), v = normalize(eye - world);
  vec3 n = normalize(normal);
  if (dot(n, v) < 0.0) n = -n;
  float z = 1.0 / gl_FragCoord.w;
  vec3 c = shade(n, v) * u.fx.x * exp(-0.022 * z);
  fragColor = vec4(clamp(c, 0.0, 120.0), z);
}
`}}(c.pose,c.shade),floor:{fs:ee,textures:[`mirrorT`,`noiseT`]},ray:{vs:te,fs:ne},spot:{vs:ae,fs:oe},...i(w)},C=await l(s,e,{...x,...c.beamCount&&{beam:{vs:re,fs:ie}},...c.particles&&{particles:c.particles}},S);if(!C.ok)return C.notice;let{gl:D,canvas:O,ubo:k,passes:A}=C,j=C.prog,M=D.createTexture();D.bindTexture(D.TEXTURE_2D,M),D.texImage2D(D.TEXTURE_2D,0,D.RGBA8,128,128,0,D.RGBA,D.UNSIGNED_BYTE,r(128)),D.generateMipmap(D.TEXTURE_2D),u(D,`trilinear`),D.texParameteri(D.TEXTURE_2D,D.TEXTURE_WRAP_S,D.REPEAT),D.texParameteri(D.TEXTURE_2D,D.TEXTURE_WRAP_T,D.REPEAT),A.use(j.object),D.uniform1i(j.object.loc(`noiseT`),7),D.activeTexture(D.TEXTURE7),D.bindTexture(D.TEXTURE_2D,M),D.activeTexture(D.TEXTURE0),j.particles&&(A.use(j.particles),D.uniform1i(j.particles.loc(`noiseT`),7));let N=[];function P(){let e=D.createBuffer();return N.push(e),e}function F(t,n){let r=P(),i=A.vertexArray(()=>{n&&([n.pos,n.nrm].forEach((e,t)=>{D.bindBuffer(D.ARRAY_BUFFER,P()),D.bufferData(D.ARRAY_BUFFER,new Float32Array(e),D.STATIC_DRAW),D.enableVertexAttribArray(t),D.vertexAttribPointer(t,4,D.FLOAT,!1,0,0)}),D.bindBuffer(D.ELEMENT_ARRAY_BUFFER,P()),D.bufferData(D.ELEMENT_ARRAY_BUFFER,new Uint32Array(n.idx),D.STATIC_DRAW)),D.bindBuffer(D.ARRAY_BUFFER,r),D.bufferData(D.ARRAY_BUFFER,t.data.byteLength,D.DYNAMIC_DRAW);for(let e=0;e<3;e++){let t=e+(n?2:0);D.enableVertexAttribArray(t),D.vertexAttribPointer(t,4,D.FLOAT,!1,48,e*16),D.vertexAttribDivisor(t,1)}});return{upload(){if(t.count){if(t.count*12>t.data.length)throw RangeError(`${e} exceeded its instance capacity`);D.bindBuffer(D.ARRAY_BUFFER,r),D.bufferSubData(D.ARRAY_BUFFER,0,t.data,0,t.count*12)}},draw(){t.count&&(D.bindVertexArray(i),n?D.drawElementsInstanced(D.TRIANGLES,n.idx.length,D.UNSIGNED_INT,0,t.count):D.drawArraysInstanced(D.TRIANGLES,0,6,t.count))}}}let I=c.parts.map(e=>F(e,e.mesh)),R=F(b.rays),z=F(b.spots),B=j.beam?{program:j.beam,...F(b.beams)}:null,V=c.reflection??1,H=[],U=[],W,G,K,q,J=new Map,Y=!1,X=0,Z=0,Q=[1,1,1];function ue(){for(let e of H)f(D,e);for(let e of U)D.deleteRenderbuffer(e);H.length=U.length=0}function de(e){ue(),Z=e;let[t,r,i]=Q,[a,o,s]=L[Z],c=Math.min(i,Math.sqrt(2073600/Math.max(1,t*r)))*a,l=Math.max(2,Math.round(t*c)),u=Math.max(2,Math.round(r*c));W&&O.width===l&&O.height===u||(O.width=l,O.height=u,W?.dispose(),W=n(D,A,j,l,u));let f=(e,t=!1)=>{let n=d(D,Math.ceil(l*e),Math.ceil(u*e),`rgba16f`);if(H.push(n),t){let e=D.createRenderbuffer();U.push(e),D.bindRenderbuffer(D.RENDERBUFFER,e),D.renderbufferStorage(D.RENDERBUFFER,D.DEPTH_COMPONENT24,n.w,n.h),D.bindFramebuffer(D.FRAMEBUFFER,n.fbo),D.framebufferRenderbuffer(D.FRAMEBUFFER,D.DEPTH_ATTACHMENT,D.RENDERBUFFER,e)}return n};G=f(o,!0),K=f(V?o/2:0,!!V),q=[f(s),f(s)],Y=!1}function et(e,t){D.bindFramebuffer(D.FRAMEBUFFER,e.fbo),D.viewport(0,0,e.w,e.h),D.clear(D.DEPTH_BUFFER_BIT|(t<0?D.COLOR_BUFFER_BIT:0)),t>0&&(A.draw(G,j.floor,[K.tex,M]),b.spots.count&&(D.enable(D.BLEND),D.blendFunc(D.ONE,D.ONE),A.use(j.spot),D.uniform1f(j.spot.loc(`side`),t),z.draw(),D.disable(D.BLEND))),D.enable(D.DEPTH_TEST),D.frontFace(t>0?D.CW:D.CCW),A.use(j.object),D.uniform1f(j.object.loc(`side`),t);for(let e=0;e<I.length;e++)c.parts[e].twoSided?D.disable(D.CULL_FACE):D.enable(D.CULL_FACE),I[e].draw();if(D.disable(D.CULL_FACE),b.rays.count||b.beams.count||c.particles){if(D.depthMask(!1),D.enable(D.BLEND),D.blendFunc(D.ONE,D.ONE),b.rays.count&&(A.use(j.ray),D.uniform1f(j.ray.loc(`side`),t),R.draw()),B&&b.beams.count&&(A.use(B.program),D.uniform1f(B.program.loc(`side`),t),B.draw()),c.particles&&j.particles){let{count:e,instances:n}=c.particles,r=Math.ceil(e*(t<0?.26:1)*(1-.13*Z));A.use(j.particles),D.uniform1f(j.particles.loc(`side`),t),D.uniform1f(j.particles.loc(`samples`),r),D.bindVertexArray(null),D.drawArraysInstanced(D.POINTS,0,r,n)}D.depthMask(!0),D.disable(D.BLEND)}D.bindVertexArray(null),D.disable(D.DEPTH_TEST)}let tt=k.data,$=(e,t)=>tt.set(t,y[e]);return C.instance({camera:m.views,resize(e,t,n){Q=[e,t,n],J.clear(),de(0)},frame({audio:e,settings:n,dt:r,time:i}){if(!W)return;v.update(e,r,h(n.sensitivity,.1,3),h(n.speed,.1,3),g);let{shot:o,figure:s,cut:l}=m.advance(v,e.beat.downbeat,e.beat.barKnown),u=J.get(o);u||(u=new a(L.length),u.index=J.get(c.shots[0])?.index??0,J.set(o,u)),i>1.2&&!l&&u.update(r),u.index!==Z&&de(u.index),b.rays.count=b.spots.count=b.beams.count=0;for(let e of c.parts)e.count=0;c.animate(v,b,s);for(let e of I)e.upload();R.upload(),B?.upload(),z.upload();let[d,f]=m.colors(n.hueShift),p=O.width/O.height,_=le(o,v,p,n.scale),x=X%12+1;tt.copyWithin(y.old,y.cam,y.cam+16),$(`res`,[O.width,O.height,p,X%4096]),$(`rres`,[G.w,G.h,1/G.w,1/G.h]),$(`jit`,[(2*t(x,2)-1)/G.w,(2*t(x,3)-1)/G.h,Y&&!l?1:0,i%1e3]),$(`cam`,[..._.pos,_.focal]),$(`camR`,_.right),$(`camU`,_.up),$(`camF`,_.forward),$(`colA`,[...d,(o.exposure??1)*(c.exposure??1)]),$(`colB`,[...f,(c.bloom??.145)*(1+.18*v.pulse)]),$(`lens`,[_.focus,o.aperture??0,.16+.13*v.pulse,.032]);let S=.56+.85*v.level+1.05*v.pulse+.37*v.kick;$(`fx`,[S,c.haze??1,1,v.phase]),$(`stage`,[v.pulse,V]),$(`key`,b.key),$(`fill`,b.fill),$(`bank`,b.bank),k.upload(),V&&et(K,-1),et(G,1);let C=q[X&1];A.draw(C,j.taa,[G.tex,q[1-(X&1)].tex]),W.render(C,!!o.aperture),X++,Y=!0},dispose(){ue(),W?.dispose();for(let e of N)D.deleteBuffer(e);D.deleteTexture(M)}})}}export{T as i,R as n,A as r,M as t};