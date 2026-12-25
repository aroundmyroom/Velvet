import{n as e,r as t,t as n}from"./stage-z2AnL-_Y.js";import{a as r,i,n as a,o,r as s}from"./score-DsLvD03Q.js";var c=25,l=12,u=.235,d=.548,f=6.7,p=5.78;function m(){let e=new n(c),t=e.mesh,r=e=>{let n=[];for(let t=0;t<=16;t++){let r=.084+(Math.PI/2-.084)*t/16;n.push([u*Math.cos(r),e*u*Math.sin(r)])}e<0&&n.reverse(),t.lathe([0,0,0],n,44,0)};return r(-1),r(1),t.lathe([0,0,0],[[.234,-.02],[.228,-.016],[.228,.016],[.234,.02]],44,1),t.lathe([0,0,0],[[.051,.222],[.051,.245],[.034,.253],[.032,.271],[0,.272]],16,2),e}var h=`
void pose() {
  // A is the bob, B and C are its neighbours. The equator stays perpendicular to the wires.
  float co = sqrt(max(1.0 - B.w * B.w, 0.0));
  mat2 m = mat2(co, -B.w, B.w, co);
  world.yz = m * local.yz;
  normal.yz = m * normal.yz;
  world += A.xyz;
}
`,g=`
// Intersect the reflected ray with the neighbouring pendulum. The bobs move independently
// so both the position and the angle of the image in the silver change throughout a swing.
vec3 neighbour(vec3 col, vec3 r, vec3 centre) {
  vec3 d = centre - world;
  float t = dot(d, r);
  float h = ${u*u} - dot(d, d) + t * t;
  if (t <= 0.0 || h <= 0.0) return col;
  vec3 normal = (r * (t - sqrt(h)) - d) / ${u};
  float s = centre.z / ${p};
  float y = dot(normal.yz, vec2(sqrt(max(0.0, 1.0 - s*s)), -s));
  return 0.72 * studio(reflect(r, normal), 0.045) + light(A.w) * (0.03 + 2.7 * bell(y * 10.0));
}
vec3 shade(vec3 n, vec3 v) {
  vec3 led = light(A.w);
  vec3 r = reflect(-v, n);
  // The travelling warm and cold softboxes are reflected from the actual position
  // of this bob. Their reflections separate and come back together as the row swings.
  float key = softbox(r, u.key, vec2(0.52,0.115), 0.37 + 0.32 * sin(u.fx.w), 0.015);
  float fill = softbox(r, u.fill, vec2(0.37,0.063), -0.75, 0.009);
  vec3 c = metal(n, v, 0.016) * 0.24;
  float lat = abs(local.y);
  float f = 1.0 - sat(dot(n, v));
  if (mat > 1.5) return c * 0.5 + led * 0.12 + vec3(1.0,0.81,0.65) * key;
  if (mat > 0.5) {
    float groove = 0.7 + 0.3 * cos(atan(local.x, local.z) * 84.0);
    vec3 incoming = normalize(u.key.xyz - A.xyz);
    float arc = pow(max(0.0, dot(n, normalize(vec3(incoming.x, 0.0, incoming.z)))), 9.0);
    return c + C.w * mix(led, vec3(1), 0.12 * bell(lat * 148.0) + 0.29 * arc) * (1.4 + (3.4 + 8.0 * arc) * groove);
  }
  float seam = abs(lat - 0.026);
  c += led * C.w * (0.25 * bell(seam * 40.0) + 0.25 * bell(seam * 165.0));
  c += 0.32 * led * strip(r.y + 0.48, 0.05, 0.015);
  // The end bobs only have one neighbour to reflect.
  int i = int(round(A.x / ${d})) + ${l};
  if (i > 0) c = neighbour(c, r, B.xyz);
  if (i < 24) c = neighbour(c, r, C.xyz);
  c += mix(light(0.0),vec3(1.0),0.84) * key * 7.2 + mix(light(1.0),vec3(1.0),0.71) * fill * 6.7;
  c += mix(led, vec3(1.0), 0.82) * 0.34 * strip(r.z + 0.56, 0.015, 0.016);
  // Two floor hit points share one uniform. Rebuild the beam and its exit pupil
  // from that point, then intersect the chrome's reflection with the same ellipse.
  vec4 pair = u.bank[i / 2];
  vec2 foot = ((i & 1) == 0) ? pair.xy : pair.zw;
  vec2 delta = foot - A.xz;
  vec3 axis = normalize(vec3(delta.x,-A.y,delta.y));
  vec2 along = normalize(delta + vec2(0.0001,0.0));
  float aperture = max(0.0,1.0 - dot(n,axis));
  float glass = 1.0 - smoothstep(0.045,0.066,aperture);
  float iris = bell((aperture - 0.08) * 100.0);
  float len = world.y / max(0.0001,-r.y);
  vec2 hit = world.xz + len * r.xz - foot;
  float distance = length(vec2(dot(hit,along) * (-axis.y),dot(hit,vec2(-along.y,along.x))));
  float pool = r.y < 0.0 ? bell((distance - 0.24) * 14.0) + 0.29 * bell(3.1 * distance) : 0.0;
  c += led * (C.w * (0.034 + 0.18 * sq(max(-r.y,0.0)) + 2.45 * pool + 2.7 * iris) + 0.27 * sq(f));
  c += mix(led,vec3(1.0),0.48) * 6.3 * glass * C.w;
  c *= 1.0 - 0.78 * bell((lat - 0.035) * 390.0);
  return c * (0.65 + 0.38 * led);
}
`,_=[`wave`,`braid`,`echo`];t(_);var v=e(`pendulumwave`,()=>{let e=m(),t=Array.from({length:c},()=>[0,0,0]),n=new a(c),u=[],v=new Float32Array(c),y=0,b=0,x=0,S=!0,C=-.85,w=1.7;return{look:`dusk`,figures:_,shots:[{name:`stage`,eye:[7.6,5.6,11.6],aim:[.9,1.31,0],lens:2.58,width:5.55,arc:.13,portrait:{eye:[10.6,13.2,.42],aim:[1.32,1.31,0],lens:2.36,width:4.5,arc:.055}},{name:`end`,eye:[-11.3,3.35,.8],aim:[-3.4,1.23,0],lens:2.47,width:2.8,aperture:.008,arc:.09,portrait:{eye:[-12.14,3.98,.5],aim:[-3.1,1.17,0],lens:2.47,width:4.93,arc:.05}},{name:`macro`,eye:[2.4,1.67,4.9],aim:[0,1.32,0],lens:3.16,width:1.5,aperture:.012,focus:t[l]},{name:`plan`,eye:[-1.95,13.65,4.35],aim:[0,1,0],lens:2.65,width:5.25,portrait:{eye:[-2.4,14.6,.32],aim:[-.46,1,0],lens:1.71,width:3.92,arc:.08}},{name:`low`,eye:[-6.4,.68,9.5],aim:[-1.25,1.24,0],lens:2.63,width:4.3,portrait:{eye:[-8.45,.58,5.25],aim:[-2.25,1.56,0],lens:2.43,width:2.37,arc:.055}}],parts:[e],pose:h,shade:g,beamCount:75,animate(a,m,h){y+=a.step*(1.1+.68*a.bass+.35*a.mid);let g=1-Math.exp(-1.6*a.step);b=r(b,+(h===`echo`),g),x=r(x,+(h===`braid`),g),a.strike>0&&u.push({age:0,power:a.strike,from:a.count%3==0?l:a.count%2?0:24});for(let e of u)e.age+=a.step;for(;u.length>10||u[0]?.age>1.4;)u.shift();let _=o(a.dropAge/.37)*(1-o((a.dropAge-.79)/.48)),T=Math.exp(-(((a.dropAge-.97)/.33)**2));C+=a.step*(.87+.68*a.bass+.49*a.mid+1.44*a.snare+1.2*T),w+=a.step*(.72+.43*a.level+.68*a.kick);let E=[8.6*Math.sin(w),5.9+1.33*Math.cos(C),4.7*Math.cos(w)-2.48],D=[7.6*Math.sin(2.82-1.21*w),4.9+1.58*Math.cos(w),4.05*Math.sin(C)+.74];m.key.set([...E,1+.42*a.pulse]),m.fill.set([...D,.83+.68*a.hat]);for(let e=0;e<c;e++){let o=(e-l)/l,s=r(o,Math.abs(o)*1.5,b)*(1.18+.44*Math.sin(a.phase*.45))*Math.PI,c=y-s+e%2*Math.PI*x,m=(.32+a.bass*.12+.065*a.at(Math.abs(o))+.13*T)*Math.sin(c),h=0;for(let t of u){let n=t.age*29-Math.abs(e-t.from);h+=Math.exp(-n*n/4)*t.power}v[e]=h;let g=(m+.105*h*Math.cos(c))*(1-_);S&&(n.value[e]=g);let C=i(n.move(e,g,a.step,13,.72),-.64,.64),w=t[e];w[0]=(e-l)*d,w[1]=f-p*Math.cos(C),w[2]=p*Math.sin(C)}S=!1;for(let n=0;n<c;n++){let o=t[n],c=t[n-1]??o,u=t[n+1]??o,d=(n-l)/l,h=Math.sin(w+1.61*d),g=i(.5+.56*d+.41*h+.18*a.pan),y=a.at(Math.abs(d)),b=o[2]/p,x=Math.exp(-((o[2]*2.2)**2))+(n%4==a.count%4?a.hat:0),S=Math.exp(-(((d-.92*Math.sin(w))*4.3)**2)),O=Math.exp(-(((d+.94*Math.sin(1.17*w+.68))*4.7)**2)),k=v[n],A=.25+.31*y+.38*x+.39*a.snare*(n%2)+.87*T+.64*k+.35*(S+O);e.add(...o,g,...c,b,...u,A);for(let e of[-1,1])m.ray([o[0]+e*.012,o[1]+.247*(f-o[1])/p,o[2]-.247*b],[o[0]+e*.21,f,0],.011,g,.47+1.13*(S+O)+.31*x,.008,.04);S>.013&&m.beam(E,o,.085,.31,.03,S*.012,S*.092),O>.013&&m.beam(D,o,.064,.29,.98,O*.012,O*.078);let j=C+d*(2.76+.91*Math.sin(w*.64))+.16*k,M=Math.cos(C*.78-d*1.67+.42*a.pan),N=r(1.19*Math.sin(j)+.38*M+.22*a.pan,-1.34*d,_)+.86*T*d,P=r(.94*Math.cos(j+.44*M)+.41*b+.24*h,.12,_)+.47*T*(n%2?1:-1),F=[o[0]+N*o[1],0,o[2]+P*o[1]];m.bank[n*2]=F[0],m.bank[n*2+1]=F[2];let I=Math.hypot(1,N,P),L=Math.atan2(P,N),R=(.266+.074*o[1]*I)*(1+.09*a.kick+.12*T),z=A*(1.31+.4*k)/I**1.23;m.beam(o,F,.107,R,g,A*.48,.105*z),m.spot(F[0],F[2],R*I,R,L,g,1.12*z,.57),m.spot(F[0],F[2],1.93*R*I,1.93*R,L,g,.19*z);for(let e=0;e<9;e++){let t=e*s/9+a.phase*.71-L,n=Math.cos(t)*R*I*.63,r=Math.sin(t)*R*.63;m.spot(F[0]+Math.cos(L)*n-Math.sin(L)*r,F[2]+Math.sin(L)*n+Math.cos(L)*r,.19,.022,L+t+.21,g,z*(.12+a.high*.36))}}}}});export{v as default};