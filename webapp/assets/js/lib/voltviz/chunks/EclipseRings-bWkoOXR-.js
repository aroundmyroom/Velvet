import{n as e,r as t,t as n}from"./stage-z2AnL-_Y.js";import{a as r,i,n as a,o,r as s}from"./score-DsLvD03Q.js";var c=5,l=112,u=3.42,d=1.17;function f(){let e=new n(560),t=e.mesh;t.box([0,0,0],[.956,.118,.111],.012,0);for(let e of[-1,1])t.box([0,e*.061,0],[.88,.006,.032],0,1);return t.box([0,0,-.058],[.894,.072,.006],0,1),t.box([0,0,.057],[.81,.016,.004],0,2),e}var p=`
void pose() {
  if (mat > 2.5) {
    world = local * A.w + A.xyz;
    return;
  }
  mat3 basis = mat3(C.xyz, cross(B.xyz, C.xyz), B.xyz);
  world = basis * vec3(local.x * C.w, local.yz) + A.xyz;
  normal = basis * normal;
}
`,m=`
vec3 globe(vec3 n, vec3 v) {
  vec3 r = reflect(-v, n);
  vec3 p = world - A.xyz;
  float nv = sat(dot(n, v));
  float rim = sq(1.0 - nv);
  vec3 k = normalize(u.key.xyz - A.xyz), f = normalize(u.fill.xyz - A.xyz);
  float facing = dot(n, k), away = dot(n, f);
  vec3 sun = mix(light(0.94), vec3(1.0,0.82,0.5), 0.26);
  vec3 ember = light(0.07);
  vec3 c = mix(ember,sun,sat(facing * 1.6)) * (0.004 + 0.022 * rim);
  // A ring cut by an oblique ray appears thinner. Widen it by a pixel in the reflection.
  float px = 2.0 / (u.rres.y * u.cam.w * gl_FragCoord.w);
  for (int i = 0; i < ${c}; i++) {
    vec4 hoop = u.bank[i], axis = u.bank[i + ${c}];
    float den = dot(hoop.xyz, r);
    float d = -dot(hoop.xyz, p) / (den + 0.00001);
    if (d > 0.0 && d < 5.2) {
      vec3 hit = p + r * d;
      float radius = length(hit);
      vec3 h = hit / max(radius, 0.01);
      vec4 second = u.bank[i + 10];
      vec2 gain = u.bank[i + 15].xy;
      float primary = gain.x * exp(14.0 * (min(dot(h,axis.xyz),1.0)-1.0));
      float counter = gain.y * exp(21.0 * (min(dot(h,second.yzw),1.0)-1.0));
      float dist = (radius - hoop.w) * (0.16 + 0.84 * abs(den));
      float blur = 0.018 + px * (0.81 + d * 1.7);
      float band = strip(dist, 0.041, blur) + 0.08 * strip(dist, 0.16, blur);
      vec3 hot = 0.32 * light(axis.w) + 3.5 * primary * sun * u.key.w + 1.9 * counter * ember * u.fill.w;
      c += hot * second.x * band * (0.24 + 0.62 * rim);
    }
  }
  // The key moves behind the mirror. At grazing incidence only a crescent of the
  // outer lip catches it. Project onto the view plane to keep the cusp on the lit side.
  vec3 projected = k - v * dot(v, k);
  float alignment = dot(n, projected) / max(length(projected), 0.08);
  float crescent = sq(sat(0.5 + 0.5 * alignment));
  float cusp = exp(19.0 * (min(1.0, alignment) - 1.0));
  float opposite = sq(sat(0.16 + 0.86 * away));
  float penumbra = rim * rim + 2.7 * bell(7.5 * nv);
  c += (sun * u.key.w * (1.43 * crescent + 5.3 * cusp) + ember * (0.19 + 1.35 * opposite * u.fill.w))
    * penumbra * (0.72 + 0.93 * u.stage.x);
  c += sun * (0.15 * crescent * rim + 0.14 * cusp * rim + 0.027 * sq(sat(facing)));
  c += sun * softbox(r, u.key, vec2(0.23,0.045), 0.32, 0.018) * (1.12 + 2.05 * rim);
  c += ember * softbox(r, u.fill, vec2(0.4,0.023), -0.5, 0.02) * 0.97;
  return c;
}

vec3 shade(vec3 n, vec3 v) {
  if (mat > 2.5) return globe(n, v);
  vec3 led = light(A.w);
  float power = B.w;
  vec3 r = reflect(-v,n);
  float spark = softbox(r,u.key,vec2(0.54,0.075),0.17,0.022);
  float edge = softbox(r,u.fill,vec2(0.21,0.19),-0.64,0.03);
  vec3 gloss = 0.39 * metal(n, v, 0.018) + 3.9 * vec3(1.0,0.92,0.73) * spark + 2.95 * light(0.18) * edge;
  if (mat > 0.5) {
    float groove = 0.78 + 0.22 * cos(local.x * 31.4);
    vec3 core = mix(led, vec3(1), 0.068 * sat(power));
    return gloss * 0.52 + core * power * groove * (mat < 1.5 ? 4.9 : 2.4);
  }
  float inner = sat(0.5 - local.z * 9.0);
  float seam = bell((abs(local.x) - 0.42) * 55.0);
  float brush = texture(noiseT, vec2(local.x * 0.07, local.y * 4.0 + local.z * 3.2)).g;
  return gloss * (0.28 + 0.55 * led) * (0.61 + 0.52 * brush)
    + led * (0.012 + power * (0.038 + 0.13 * inner + 0.06 * seam));
}
`,h=[`orbit`,`fan`,`saturn`];t(h);var g=e(`eclipserings`,()=>{let e=f(),t=new n(1);t.mesh.sphere([0,0,0],1,84,3);let g=new a(c),_=new Float64Array(c),v=!0,y=0,b=0,x=0,S=2.05,C=-.28;return{look:`gold`,figures:h,shots:[{name:`stage`,eye:[1.82,4.65,12.26],aim:[0,3.05,0],lens:2.87,width:3.72,arc:.21},{name:`rim`,eye:[-4.6,2.42,4.21],aim:[0,3.47,0],lens:3.23,width:1.77,aperture:.016},{name:`low`,eye:[4.1,.52,9.56],aim:[0,2.79,0],lens:2.45,width:3.61},{name:`plan`,eye:[-.62,12.3,.5],aim:[0,3.39,0],lens:2.35,width:3.6,arc:.51},{name:`halo`,eye:[-3.78,6.9,8.2],aim:[0,3.08,0],lens:2.32,width:3.63}],parts:[t,e],pose:p,shade:m,beamCount:560,reflection:.79,haze:.8,bloom:.17,animate(n,a,f){let p=1-Math.exp(-1.9*n.step);y=r(y,+(f===`saturn`),p),b=r(b,+(f===`fan`),p),x+=n.step*(.25+.37*n.mid+.91*n.snare);let m=o(n.dropAge/.43)*(1-o((n.dropAge-.96)/.4)),h=Math.exp(-(((n.dropAge-1.27)/.29)**2)),w=d+.041*n.bass+.09*n.kick+.075*h;S+=n.step*(.58+.76*n.level+.42*n.mid+1.28*n.kick+1.73*h),C+=n.step*(.54+.68*n.bass+1.53*n.snare+.31*n.high);let T=S+.24*Math.sin(C)+.26*n.pan,E=4.99-C*1.11,D=5.37*Math.cos(T),O=3.83*Math.sin(T)+.7,k=-2.72+3.19*Math.sin(C*.77+.85),A=4.85*Math.cos(E),j=2.95*Math.sin(E+.31),M=3.84*Math.sin(E),N=.95+.74*n.pulse+1.28*h,P=.55+.68*n.snare+.33*n.high;a.key.set([D,u+O,k,N]),a.fill.set([A,u+j,M,P]);let F=1.31*C+.44*Math.sin(S*1.37)+.23*n.pan;t.add(0,u,0,w);for(let t=0;t<c;t++){let d=t/4,f=t%2?-1:1,p=n.at(d*.83+.042);_[t]+=f*n.step*(.31+.58*p+1.55*n.pulse+.64*n.snare);let S=r(.82*Math.sin(x*.58+t*1.93)+.15,.22,y+b)*(1-m),T=1.12+.76*Math.sin(.81*x+t*1.28)+.19*p,E=r(T,.16+d*2.83,b),I=r(r(E,d*.37+.18*Math.sin(x),y),Math.PI/2,m);v&&(g.value[t]=I),g.velocity[t]+=(1.29*n.strike+.79*n.snap)*f;let L=g.move(t,I,n.step,7.8+t*.7,.62),R=Math.cos(S),z=Math.sin(S),B=Math.cos(L),V=Math.sin(L),H=1.56+t*.377+.08*p+.074*n.pulse+.073*h,U=i(d+.18*Math.sin(x+t)),W=.29+.55*p+.32*n.kick+.52*h,G=(e,t,n)=>{let r=e*R-n*z,i=e*z*B+t*V+n*R*B;return[Math.atan2(i,r),o(3.9*Math.hypot(r,i)/Math.hypot(e,t,n))]},[K,q]=G(D,O,k),[J,Y]=G(A,j,M),X=Math.cos(K),Z=Math.sin(K),Q=Math.cos(J),$=Math.sin(J);a.bank.set([z*V,-B,R*V,H],4*t),a.bank.set([R*X+z*B*Z,V*Z,-z*X+R*B*Z,U],4*(c+t)),a.bank.set([W,R*Q+z*B*$,V*$,-z*Q+R*B*$],4*(10+t)),a.bank.set([q,Y],4*(15+t));for(let o=0;o<l;o++){let d=s*o/l,f=d+_[t],p=Math.cos(f),g=Math.sin(f),v=R*p+z*B*g,y=V*g,b=-z*p+R*B*g,x=-R*g+z*B*p,S=V*p,T=z*g+R*B*p,E=q*Math.exp((p*X+g*Z-1)*14),D=Y*Math.exp((p*Q+g*$-1)*21),O=o%14==0?.25+1.87*n.hat:0,k=W*(.068+.31*n.at((t+.5+.5*Math.sin(d))/c)+N*(2.26*E+1.84*E**6)+P*2.45*D+O+.17*m),A=r(r(i(U+.17*Math.cos(f+n.phase*.7)),.04,.89*D),.95,.87*E),j=[v*H,u+y*H,b*H];if(e.add(...j,A,v,y,b,k,x,S,T,s*H/l),k>.12&&o%2==0&&a.ray([v*w,u+y*w,b*w],j,.044,A,.009*k,.061,.065*k),y<.1&&a.spot(j[0],j[2],.73,.28,Math.atan2(b,v),A,.038*k/(.2+j[1])),o%2==0)for(let e=0;e<2;e++){let n=W*(e?D*D*P:E*E*N);if(n<.002)continue;let r=e?g*Q-p*$:g*X-p*Z,i=(e?3.48-.81*F:F)+.32*(t-2)+r*(1.31+1.7*h),o=.55+.67*(.5+.5*Math.sin(C+1.57*t+e*Math.PI))+.54*h,s=j[1]*o,c=s*Math.cos(i),l=s*Math.sin(i),u=[j[0]+c,0,j[2]+l],d=.08+.042*j[1],f=d*Math.hypot(1,o),m=e?.08:.92,_=n*(.74+.26*Math.cos(2.07*t+C*1.8))/(1+j[1]*.12);a.beam(j,u,.035,d,m,_*.265,_*.044),a.spot(u[0],u[2],f*2.2,d*1.35,i,m,1.14*_),a.spot(u[0],u[2],f*4.1,d*2.7,i,m,.131*_)}}}v=!1}}});export{g as default};