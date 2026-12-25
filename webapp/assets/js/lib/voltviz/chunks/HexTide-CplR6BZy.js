import{n as e,r as t,t as n}from"./stage-z2AnL-_Y.js";import{a as r,i,o as a,r as o}from"./score-DsLvD03Q.js";var s=72,c=52,l=3744,u=.284,d=u*Math.sqrt(.75),f=u*.96/Math.sqrt(3),p=1.12;function m(){let e=new n(l),t=e.mesh,r=Math.PI/6;return t.lathe([0,0,0],[[f,-1],[f,-.019]],6,0,0,r,r+o),t.lathe([0,0,0],[[f,-.019],[f*.94,0]],6,1,0,r,r+o),t.lathe([0,0,0],[[f*.94,0],[0,0]],6,2,0,r,r+o),e}var h=`
void pose() {
  world += A.xyz;
  if (local.y < -0.5) world.y = 0.0;
  else world.y += dot(local.xz, B.xy);
  if (mat > 0.5) normal = normalize(normal - vec3(B.x, 0.0, B.y) * normal.y);
}
`,g=`
vec3 shade(vec3 n, vec3 v) {
  // The normals on the six sides of a lathe vary continuously. Use a plane normal on
  // each glass face, then a smooth one for the much smaller bevel.
  vec3 face = normalize(cross(dFdy(world), dFdx(world)));
  if (dot(face, v) < 0.0) face = -face;
  vec3 led = light(A.w);
  float e = B.z;
  float fade = 1.0 - smoothstep(0.56, 1.16, length(A.xz * vec2(0.101, 0.142)));
  float h = max(0.0, A.y + dot(world.xz - A.xz, B.xy) - world.y);
  vec3 c;
  if (mat < 0.5) {
    // When the cap rises, light travels down the flutes in the newly exposed glass.
    float falloff = exp(-h * (7.5 - 2.3 * min(e, 1.0)));
    float cut = dot(vec2(-face.z, face.x), local.xz);
    float flute = 0.74 + 0.26 * cos(212.0 * cut);
    c = metal(face, v, 0.045) * 0.12 + led * (0.023 + e * (0.08 + flute * 0.48));
    c += led * (0.12 + e * 2.9) * bell((h - 0.032) * 108.0);
    c *= falloff;
  } else if (mat < 1.5) {
    c = metal(face, v, 0.028) * 0.74 + led * (0.026 + e * 1.4 + C.z * 1.25);
  } else {
    // A slightly cambered cap reflects the long ceiling panels. The turned-in border
    // picks up a second reflection with a different normal.
    vec2 p = abs(local.xz);
    float edge = max(p.x, dot(p, vec2(0.5, 0.8660254))) / 0.128;
    vec2 dust = texture(noiseT, world.xz * 0.28).rg - 0.5;
    n.xz += local.xz * (0.44 + 1.1 * smoothstep(0.86, 0.99, edge)) + dust * 0.028;
    n = normalize(n);
    vec3 r = reflect(-v, n);
    float rough = 0.015 + 0.045 * B.w;
    float key = strip(r.z - 0.32 * r.x + 0.59, 0.025, rough);
    float panel = strip(r.x + 0.18 * r.z + 0.26, 0.029, rough);
    float glint = strip(r.z - r.x * 0.72 + 0.38, 0.012, rough * 0.56);
    float spot = 0.10 + 1.6 * bell(2.4 * (r.x + 0.23));
    float fall = 0.18 + 0.82 * smoothstep(0.0, 0.42, A.y - C.x + 0.25);
    vec3 spec = light(sat(A.w + r.x * 0.26));
    c = spec * (0.004 + e * 0.038 + 0.15 * panel + 0.73 * key);
    c += metal(n, v, rough) * (0.19 + 0.37 * e);
    c *= fall;
    c += led * (0.008 * B.w + e * (0.01 + 0.16 * C.y + 0.16 * smoothstep(0.8, 0.98, edge)));
    c += mix(vec3(1.0), led, 0.80) * (0.12 + 0.88 * fall) * (glint * spot * 1.29 + C.z * (0.48 + 1.35 * glint));
    c *= 1.0 - 0.62 * bell((edge - 0.87) * 55.0);
  }
  return c * fade * fade;
}
`,_=class{constructor(){this.x=new Float32Array(l),this.z=new Float32Array(l),this.r=new Float32Array(l),this.angle=new Float32Array(l),this.h=new Float32Array(l),this.v=new Float32Array(l);for(let e=0,t=0;e<c;e++)for(let n=0;n<s;n++,t++){let r=this.x[t]=(n-s/2+.25+.5*(e&1))*u,i=this.z[t]=(e-25.5)*d;this.r[t]=Math.hypot(r,i),this.angle[t]=Math.atan2(i,r)}}strike(e,t,n,r){for(let i=0;i<l;i++){let a=((this.x[i]-e)**2+(this.z[i]-t)**2)/(r*r);a<7&&(this.v[i]+=n*(1-.47*a)*Math.exp(-a))}}step(e){let t=Math.max(1,Math.ceil(e*72)),n=e/t,{h:r,v:a}=this,o=Math.exp(-2.8*n);for(let e=0;e<t;e++){for(let e=1;e<51;e++){let t=e&1?1:-1;for(let i=1,c=e*s+1;i<71;i++,c++){let e=r[c-1]+r[c+1]+r[c-s]+r[c+s]+r[c-s+t]+r[c+s+t]-6*r[c];a[c]=(a[c]+(e*490-17*r[c])*n)*o}}for(let e=0;e<l;e++)r[e]=i(r[e]+a[e]*n,-.75,1.65)}}},v=[`ripple`,`interference`,`spectrum`];t(v);var y=e(`hextide`,()=>{let e=m(),t=new _,n=Float32Array.from({length:l},()=>Math.random()),o=new Float32Array(l),c=new Float32Array(l),u=new Float32Array(l),d=0,f=0,y=0,b=0;return{look:`lagoon`,figures:v,shots:[{name:`stage`,eye:[3.1,6.4,8.6],aim:[0,1.04,0],lens:2.67,width:3.92,portrait:{eye:[2.8,10.5,6.1],aim:[0,1.08,.64],lens:2.41,width:3.36}},{name:`skim`,eye:[-4.3,2.16,5.36],aim:[0,1.12,0],lens:2.01,width:2.75,aperture:.014,portrait:{eye:[-2.84,2.89,6.6],aim:[0,1.08,1.25],lens:2.25,width:2.13,arc:.14}},{name:`plan`,eye:[0,13.5,.21],aim:[0,1.1,0],lens:2.4,width:4.1,arc:.51,exposure:1.83},{name:`macro`,eye:[1.32,2.48,2.62],aim:[0,1,0],lens:2.4,width:1.31,aperture:.022},{name:`slope`,eye:[-6.5,5.4,4.2],aim:[0,1.1,0],lens:2.18,width:3.6}],parts:[e],pose:h,shade:g,reflection:0,haze:.15,bloom:.19,exposure:1.18,animate(m,h,g){let _=1-Math.exp(-2.6*m.step);if(d=r(d,+(g===`interference`),_),f=r(f,+(g===`spectrum`),_),y+=m.step*(1.36+.67*m.bass),m.strike>0){let e=m.count%4?2.48*Math.sin(m.count*2.4)+m.pan*1.3:0;t.strike(e,1.63*Math.sin(m.count*1.8),18*m.strike,.77)}m.snap>0&&(t.strike(-3.65,-1.6,12*m.snap,.58),t.strike(3.65,1.6,12*m.snap,.58)),m.tick&&(b=Math.random()),m.dropped&&t.strike(0,0,28,1.52),t.step(m.step);let v=7.8*(1-Math.exp(-1.5*m.dropAge)),x=1-.72*Math.exp(-m.dropAge*1.75);for(let e=0;e<l;e++){let s=t.x[e],l=t.z[e],h=t.r[e],g=t.angle[e],_=h+.13*Math.sin(g*3+m.phase)+.14*Math.sin(s*1.13+l),b=u[e]=m.at(r(Math.abs(g/Math.PI),Math.min(1,Math.abs(s)/7),f)),S=Math.cos(2.94*_-y*1.9-.45*b),C=Math.sin(2.3*s+y)*Math.sin(2.1*l-1.23*y),w=Math.cos(2.27*l+1.18*y+s*.32-2.7*b),T=r(r(S,C,d),w,f),E=Math.exp(-(((h-v)*2.1)**2))*(1-a((m.dropAge-.7)/1.2)),D=t.h[e]*.8+E*1.16,O=(.5+.5*T)**5*(.32+.56*b),k=(n[e]-.5)*(.075+.12*m.high);o[e]=i(p+x*((.16+.18*b)*T+.31*O+k)+D+f*b*.65,.13,3.3),c[e]=Math.max(0,x*O+1.2*D+.13*Math.abs(t.v[e])+E*1.6)}let S=Math.cos(m.phase*.39),C=Math.sin(m.phase*.39);for(let r=51;r>=0;r--){let a=r&1?1:-1;for(let l=71,d=r*s+l;l>=0;l--,d--){let f=t.x[d],p=t.z[d],g=o[d],_=l===0||r===0||l===71||r===51,v=_?0:i((o[d+1]-o[d-1])*.44,-.45,.45),y=_?0:i((o[d+s]+o[d+s+a]-o[d-s]-o[d-s+a])*.25,-.45,.45),x=_?g:Math.max(o[d-1],o[d+1],o[d-s],o[d+s],o[d-s+a],o[d+s+a]),w=.5+.53*Math.sin((f*S+p*C)*.58+.33*m.phase-.16*t.r[d]),T=Math.abs(n[d]-b)<.015?m.hat:0,E=c[d]*(.53+.74*n[d]);if(e.add(f,g,p,w,v,y,E,n[d],x,u[d],T),E>.28&&n[d]>.59&&t.r[d]<5.6){let e=.12+Math.min(2.21,.74*E+.43*m.high+.62*m.pulse);h.ray([f,g,p],[f-v,g+e,p-y],.195,w,E*(.092+.076*m.pulse),.44,0)}}}}}});export{y as default};