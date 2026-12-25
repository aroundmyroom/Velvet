import{n as e,r as t,t as n}from"./stage-z2AnL-_Y.js";import{a as r,i,n as a,o,r as s}from"./score-DsLvD03Q.js";var c=[18,14,10],l=c.reduce((e,t)=>e+t),u=.73,d=3;function f(){let e=new n(l),t=[];for(let e=0;e<=30;e++){let n=e/30,r=.006+.68*Math.sin(Math.PI*n)**.74*(.32+n),i=.39*n**3-.21*Math.sin(Math.PI*n),a=Math.atan((1.17*n*n-.21*Math.PI*Math.cos(Math.PI*n))/d),o=.49*n-.17,s=Math.cos(a),c=Math.sin(a),l=r*Math.cos(o),u=r*Math.sin(o);t.push({p:[d*n,i,0],out:[-c*u,s*u,l],up:[-c*l,s*l,-u]})}return e.mesh.sweep(t,[[-1,.14],[-.74,-.07],[0,-.23],[.74,-.07],[1,.14],[.98,.2],[.84,.14],[.2,.016],[0,.085],[-.2,.016],[-.84,.14],[-.98,.2],[-1,.14]],0),e}var p=`
void pose() {
  if (mat > 0.5) {
    world = local * A.w + A.xyz;
    return;
  }
  // X runs up the petal, Y across the hinge, Z along the hinge pin.
  vec3 radial = vec3(B.x, 0.0, B.y), axis = vec3(-B.y, 0.0, B.x);
  vec3 up = vec3(0.0, 1.0, 0.0);
  mat3 m = mat3(radial * B.z + up * B.w, up * B.z - radial * B.w, axis);
  vec3 scale = vec3(A.z, A.z, A.w);
  world = m * (local * scale) + radial * A.x + up * A.y;
  normal = m * (normal / scale);
  // Recover the frame of the sweep at each vertex. The nearest point on the curved
  // centreline gives a continuous coordinate even where the glass twists near a tip.
  float t = sat(local.x / 3.0);
  for (int j=0; j<3; j++) {
    float y = 0.39 * t * t * t - 0.21 * sin(t * PI);
    float slope = (1.17 * t * t - 0.21 * PI * cos(PI * t)) / 3.0;
    t = sat(t + (local.x - 3.0 * t + slope * (local.y - y)) / (3.0 * (1.0 + slope*slope)));
  }
  float angle = 0.49 * t - 0.17;
  float height = 0.39 * t * t * t - 0.21 * sin(t * PI);
  float slope = (1.17 * t * t - 0.21 * PI * cos(PI * t)) / 3.0;
  float w = 0.006 + 0.68 * pow(max(sin(t * PI), 0.0), 0.74) * (0.32 + t);
  float coord = (cos(angle) * local.z + sin(angle) * (local.y - height) * sqrt(1.0 + slope*slope)) / w;
  local = vec3(t,coord,local.z);
}
`,m=`
vec3 shade(vec3 n, vec3 v) {
  vec3 lamp = light(C.x);
  if (mat > 0.5) {
    float edge = 1.0 - sat(dot(n, v));
    return metal(n, v, 0.025) + C.y * mix(lamp, vec3(1.0), 0.34 * sq(1.0 - edge)) * (0.65 + 1.5 * edge);
  }
  float t = local.x, coord = local.y;
  float q = abs(coord), px = min(0.55, fwidth(coord));
  float facing = sat(dot(n,v));
  vec3 radial = vec3(B.x,0.0,B.y);
  vec3 transverse = vec3(-B.y,0.0,B.x);
  float fold = dot(n,transverse);
  // A soft key through the etched face, with a second bounce from the centre.
  // Pigment is fixed to each petal. There is no view-dependent spectral split.
  vec3 k = normalize(u.key.xyz-world);
  vec3 f = normalize(u.fill.xyz-world);
  vec3 centre = normalize(vec3(0,1.8,0)-world);
  float wrap = 0.5 + 0.5 * dot(k,n);
  float translucent = sq(sat(-dot(n,f))) * smoothstep(0.3,1.0,t);
  float through = sq(abs(dot(n,centre)));
  vec3 body = mix(lamp, vec3(1.0,0.9,0.82),0.027);
  vec3 ivory = mix(lamp,vec3(1.0,0.94,0.92),0.26);
  vec4 pore = texture(noiseT, vec2(t*1.8 + B.x, coord*0.42 + B.y));
  float satin = 0.926 + 0.15 * pore.r;
  float grain = 0.91 + 0.17 * texture(noiseT, local.xz * vec2(0.51,0.64)).b;
  float deep = 1.0 - 0.48 * bell((q-0.21)*6.4);
  float front = C.w * bell(7.7 * (t - C.z));
  float drive = 0.62 + 0.41 * C.y + 0.56 * front;
  // A shallow frosted body with soft folds. The roots are in the shadow of the next crown.
  float shade = 0.51 + 0.43 * smoothstep(-0.2,0.2,fold) + 0.25 * wrap;
  float depth = mix(0.18,1.0,smoothstep(0.1,0.93,t));
  float lightness = (0.018 + 0.27 * wrap * wrap + 0.16 * through + 0.13 * translucent);
  vec3 glass = body * satin * grain * drive * shade * lightness * deep;
  glass += lamp * (0.014 + 0.047 * C.y) * (0.44 + 0.56 * q);
  glass += ivory * (0.009 + 0.061 * drive) * sq(1.0-facing);
  glass += lamp * (0.02 + 0.14 * through) * (0.19 + C.y) * (0.34 + 1.14 * front);
  // Delicate paired cuts follow the petal's growth. Feather strokes taper as they
  // approach the edge. Derivatives keep the engraving stable in the widest view.
  float stem = strip(coord,0.014 + 0.019*(1.0-t),px*0.67);
  float line = t*8.15 - 1.77 * pow(max(q,0.001),1.57) - 0.62 * q + 0.042 * sin(13.0*q + 9.0*t);
  float branch = strip(fract(line+0.5) - 0.5, 0.041, 0.58 * fwidth(line));
  branch *= smoothstep(0.02,0.095,q) * (1.0 - smoothstep(0.48,0.98,q)) * smoothstep(0.12,0.48,t);
  float filament = stem * 0.86 + branch * 0.26;
  glass += ivory * (0.16 + C.y + 1.59 * front) * filament;
  glass += lamp * 0.19 * (C.y + 0.77 * front) * bell(q * 7.0);
  glass += lamp * (0.074 + 0.15 * front) * bell((q-0.83)*11.0) * (0.45 + 0.7*t);
  // The cut lip alone is polished. A travelling line of transmitted light follows
  // the bevel without casting a broad highlight across the sandblasted faces.
  float bevel = smoothstep(0.935 - 0.18*px,0.995 + 0.12*px,q);
  float edge = strip(q-0.973,0.014,px*0.44);
  float sparkle = softbox(reflect(-v,n),u.key,vec2(0.58,0.081),0.69,0.032);
  float glow = (0.28 + 0.84 * C.y + 1.24 * front) * (0.72 + 0.41 * wrap + 0.38 * dot(k,radial));
  glass += ivory * (bevel * 0.72 + 2.17 * edge + pow(t,16.0)*0.83) * glow;
  glass += vec3(1.0,0.94,0.91) * sparkle * (bevel + edge) * 0.84;
  return glass * depth;
}
`,h=[`lotus`,`spiral`,`crown`];t(h);var g=e(`prismbloom`,()=>{let e=f(),t=new n(80);t.mesh.sphere([0,0,0],1,12,1);let g=new a(l),_=0,v=0,y=!0,b=2,x=0;return{look:`neon`,figures:h,shots:[{name:`stage`,eye:[3.4,5.2,9.4],aim:[0,1.25,0],lens:2.95,width:3.9,portrait:{eye:[3.3,7.24,8.6],aim:[0,1.08,0],lens:2.41,width:4.13}},{name:`plan`,eye:[0,10.1,.3],aim:[0,.96,0],lens:2.35,width:3.8,arc:.52},{name:`low`,eye:[-4.7,1.9,7.6],aim:[0,1.4,0],lens:3,width:3.15},{name:`macro`,eye:[1.8,4.1,3.9],aim:[0,1.6,.3],lens:3.15,width:1.35,aperture:.03},{name:`side`,eye:[-5.8,7.1,4.9],aim:[0,1,0],lens:2.21,width:3.45,arc:.34}],parts:[e,t],pose:p,shade:m,bloom:.139,reflection:.72,haze:.68,animate(n,a,l){_+=n.step*(.11+.24*n.mid+.69*n.snare),v=r(v,l===`spiral`?1:l===`crown`?-1:0,1-Math.exp(-3.2*n.step)),n.strike>0&&(b=0,x=n.strike),b=Math.min(2,b+n.step*2.6);let f=o(n.dropAge*6),p=f*(1-o((n.dropAge-.53)*3.4)),m=Math.exp(-(((n.dropAge-.93)*4.1)**2)),h=n.phase*.53-1.15;a.key.set([5.7*Math.cos(h),6.1,5.7*Math.sin(h),.83+.42*n.hat]),a.fill.set([-3.4*Math.cos(h),3.2,-3.4*Math.sin(h),.74]);let S=0;for(let t=0;t<c.length;t++){let l=c[t],p=t%2?-1:1,h=.48-t*.143,C=u+t*.13,w=1-.155*t,T=f*(1-o((n.dropAge-.44-.09*t)*3.4));for(let o=0;o<l;o++,S++){let c=(o+.5*t)/l*s+p*_*(1-t*.15),u=Math.cos(c),f=Math.sin(c),E=n.at(Math.abs(o*2/l-1)),D=Math.sin(c*(3+t)-n.phase*1.05+t*1.1),O=r(D*.09,v>0?Math.sin(c*2+n.phase*1.46)*.27:.28*Math.cos(o*Math.PI),Math.abs(v)),k=.105+t*.373+O+.16*E-n.bass*.07,A=r(k,1.2+t*.104,T)-.115*m;y&&(g.value[S]=A),g.velocity[S]-=n.strike*(2.65+.6*t);let j=i(g.move(S,A,n.step,9+t*3.5,.53),-.16,1.43),M=Math.cos(j),N=Math.sin(j),P=.5+.54*Math.sin(c+.87*t+n.phase*.34)+.07*D,F=i(P),I=b-(2-t)*.108,L=.13+.09*D+.41*E*E+.08*t+.44*m+n.hat*(o%4==1?.57:.05);e.add(h,C,w,w*(.92+.13*t),u,f,M,N,F,L,I,x);let R=h+w*(d*M-.39*N),z=C+w*(d*N+.39*M),B=[u*R,z,f*R],V=R+z*(.65-N*.49)+.8*m,H=L*(1.1+1.45*x*Math.exp(-((I-1)**2)*28));for(let e=-2;e<=2;e++){let t=c+e*.045+.13*N*p,n=Math.cos(t)*V,r=Math.sin(t)*V,o=i(F+.064*e);a.ray(B,[n,0,r],.032,o,.072*H,.23,.013*H),a.spot(n,r,.85+N,.15+.075*N,t,o,H*.48)}}}y=!1;for(let e=0;e<80;e++){let r=Math.sqrt((e+.5)/80),i=e*2.399963-_,o=1.17+(.78+.46*n.mid+.7*p)*(1-r*r*.71)+.16*Math.sin(i*3+n.phase)+n.pulse*.21,s=Math.cos(i)*r*.54,c=Math.sin(i)*r*.54,l=.5+.35*Math.sin(i+n.phase);t.add(s,o,c,.024+.022*n.at(r),0,0,0,0,l,3.6+4.3*n.hat+8*m),a.ray([s*.44,u,c*.44],[s,o,c],.011,l,.4,.018,1.5)}a.spot(0,0,4.2,4.2,0,.5,.095+.3*m)}}});export{g as default};