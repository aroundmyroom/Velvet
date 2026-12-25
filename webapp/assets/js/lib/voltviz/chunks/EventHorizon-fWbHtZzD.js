import{a as e,i as t,n,o as r,r as i,s as ee,t as a}from"./cinema-CYfDaXch.js";import{a as te}from"./film-qzTn23sL.js";import{o,r as s,t as c}from"./score-DsLvD03Q.js";import{a as l,i as ne,n as u,r as d,t as f}from"./webgl2-dIQP40bx.js";import{t as p}from"./options-B0yfKLTx.js";var m=384,h=224,g=4,_=6,v=3,y=64,b=128,re=60,ie=.3,ae=27.3,x=2.55,S=11.5,oe=[1,.85,.72,.6,.5],{glsl:C,offset:w,floats:T,film:se}=r({hole:1,disc:1,flow:1,jet:1,sky:1,wave:g,clump:_,ripple:v,beat:1,face:1}),E=C+`
const float PI = 3.14159265, TURN = ${(3*Math.PI).toFixed(6)};
// The paths spread out without limit next to the critical angle: spend the texture there.
float toLaunch(float x) {
  float s = 2.0 * x - 1.0, c = u.hole.y;
  return s < 0.0 ? c + c * s * s * s : c + (PI - c) * s * s * s;
}
float fromLaunch(float a) {
  float c = u.hole.y, s = a < c ? -pow((c - a) / c, 0.333333) : pow((a - c) / (PI - c), 0.333333);
  return 0.5 + 0.5 * s;
}
`,ce=f+E+`
void main() {
  float launch = clamp(toLaunch((vUv.x * ${m}.0 - 0.5) / 383.0), 0.0004, PI - 0.0004), turn = vUv.y * TURN;
  float w = 1.0 / u.hole.x, dw = w * sqrt(1.0 - w) / tan(launch);
  int n = int(ceil(turn / 0.045));
  float h = turn / float(n);
  for (int i = 0; i < n; i++) {
    dw += 0.5 * h * (1.5 * w * w - w);
    w += h * dw;
    dw += 0.5 * h * (1.5 * w * w - w);
    if (w > 1.15 || w < -0.3) break;
  }
  fragColor = vec4(clamp(w, -0.3, 1.15), 0.0, 0.0, 1.0);
}
`,le=f+E+`
void main() {
  float launch = clamp(toLaunch((vUv.x * ${m}.0 - 0.5) / 383.0), 0.0004, PI - 0.0004);
  float w = 1.0 / u.hole.x, dw = w * sqrt(1.0 - w) / tan(launch), turn = 0.0;
  const float h = 0.03;
  for (int i = 0; i < 420; i++) {
    float before = w;
    dw += 0.5 * h * (1.5 * w * w - w);
    w += h * dw;
    dw += 0.5 * h * (1.5 * w * w - w);
    if (w > 1.15) break;
    if (w < 0.0) { turn += h * before / (before - w); break; }
    turn += h;
  }
  fragColor = vec4(w > 0.0 ? 9.0 : turn - (PI - launch), 0.0, 0.0, 1.0);
}
`,D=f+E+`
uniform sampler2D pathT;
uniform sampler2D bendT;
uniform sampler2D noiseT;
uniform sampler2D soundT;

float hash(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
/** The sound that is now at this radius: bass to the left and right of the hole, treble in front and behind. */
float sound(float r, float angle) {
  float age = log(${24.75.toFixed(2)} / (${ae.toFixed(1)} - r)) / ${ie};
  float side = abs(sin(angle - u.face.x + 0.45 * age));
  float x = 1.0 - side;
  return textureLod(soundT, vec2((0.5 + x * 63.0) / ${y}.0, (u.beat.w - 1.0 - max(age, 0.0) * ${re}.0) / ${b}.0), 0.0).r;
}
float along(float x, float turn) { return textureLod(pathT, vec2((x * 383.0 + 0.5) / ${m}.0, turn / TURN), 0.0).r; }

// --- the sky behind everything ---
vec3 stars(vec3 d, float px, float cells, float seed) {
  vec3 a = abs(d);
  float m = max(a.x, max(a.y, a.z));
  vec2 q = a.x == m ? d.yz / d.x : a.y == m ? d.xz / d.y : d.xy / d.z;
  float face = a.x == m ? sign(d.x) : a.y == m ? 2.0 * sign(d.y) : 3.0 * sign(d.z);
  vec2 g = q * cells, id = floor(g);
  vec3 key = vec3(id, face * 17.0 + seed);
  float bright = hash(key);
  if (bright < 0.62) return vec3(0.0);
  vec2 at = 0.2 + 0.6 * vec2(hash(key + 7.1), hash(key + 3.7));
  float r = length(g - id - at) / cells, w = max(px * 0.85, 0.00042);
  float mag = pow((bright - 0.62) / 0.38, 7.0);
  float e = exp(-r * r / (w * w)) * (0.05 + 2.6 * mag) * min(1.0, sq(0.0011 / w));
  float shine = fract(hash(key + 11.0) + u.sky.y);
  e *= 1.0 + 6.0 * u.sky.z * step(0.86, shine);
  float tone = hash(key + 5.0);
  return e * mix(vec3(1.0, 0.72, 0.5), vec3(0.62, 0.78, 1.0), tone);
}
vec3 heaven(vec3 d, float px) {
  vec3 c = stars(d, px, 38.0, 1.0) + stars(d.yzx, px, 74.0, 9.0) * 0.55;
  float milky = exp(-9.0 * sq(dot(d, normalize(vec3(0.32, 0.86, -0.4)))));
  float lod = clamp(log2(px * 300.0), 1.0, 6.0);
  float n = textureLod(noiseT, d.xy * 0.42 + d.z * 0.21, lod).r, m = textureLod(noiseT, d.zx * 0.93 - d.y * 0.37, lod).g;
  float dust = smoothstep(0.25, 0.9, m);
  float wisp = textureLod(noiseT, d.yz * 2.3 + d.x * 1.1, lod + 1.0).b;
  c += u.sky.w * milky * n * n * (1.0 - 0.8 * dust) * (0.25 + 1.1 * wisp) * (0.12 * u.colB.rgb + vec3(0.09, 0.1, 0.14));
  return c * u.sky.x;
}

// --- the gas ---
/** Streaks of gas at one flow phase: the inner parts have run ahead. */
float streaks(float r, float angle, float seconds, float lod, float seed) {
  float turned = (angle - seconds * 5.2 / (r * sqrt(r))) / (2.0 * PI);
  vec2 q = vec2(turned, r * 0.105 + seed);
  float broad = textureLod(noiseT, q * vec2(2.0, 1.4), lod).r;
  float fine = textureLod(noiseT, q * vec2(5.0, 4.3) + 0.31, lod + 2.0).g;
  float thread = textureLod(noiseT, q * vec2(3.0, 13.0) + 0.67, lod + 3.0).b;
  return broad * 0.5 + fine * 0.28 + thread * 0.32;
}
/** Light and opacity of the disc where the path meets it. slab: -1..1 through its thickness. */
vec4 gas(vec3 p, float r, vec3 toEye, float slab, float px) {
  float rin = u.disc.z;
  float edge = smoothstep(rin, rin + 0.55, r) * smoothstep(${S.toFixed(1)}, ${(S*.55).toFixed(2)}, r);
  if (edge < 0.002) return vec4(0.0);
  float angle = atan(p.z, p.x) + u.flow.w;
  float lod = clamp(log2(px * 27.0), 0.0, 5.0);
  float a = streaks(r, angle, u.flow.x, lod, slab * 0.03);
  float b = streaks(r, angle, u.flow.y, lod, slab * 0.03 + 0.43);
  float n = mix(a, b, u.flow.z);
  // keep the contrast where the two phases overlap
  n = 0.5 + (n - 0.5) * (1.0 + 0.45 * (1.0 - abs(2.0 * u.flow.z - 1.0)));
  float t = (r - ${x.toFixed(2)}) / ${8.95.toFixed(2)};
  float tone = sound(r, atan(p.z, p.x));
  float heat = pow(${x.toFixed(2)} / r, 1.25);

  float extra = 0.0;
  for (int i = 0; i < ${g}; i++) {
    vec4 q = u.wave[i];
    float x = (r - q.x) / q.z;
    extra += q.y * exp(-x * x) * (0.35 + 0.9 * n);
  }
  for (int i = 0; i < ${_}; i++) {
    vec4 q = u.clump[i];
    float x = (r - q.x) / 0.42, y = mod(angle - q.y + PI, 2.0 * PI) - PI;
    // the tail lags behind, along the shear
    y += (r - q.x) * q.w * 0.42;
    y /= y < 0.0 ? q.w : 0.13;
    extra += q.z * exp(-x * x - y * y);
  }

  // sound and heat thicken the gas
  float dense = edge * smoothstep(0.3 + 0.16 * t, 0.94, n + 0.22 * (1.0 - t) + 0.36 * tone + 0.1 * min(extra, 1.5) - 0.06);
  // the gas on one side comes towards the lens at up to half the speed of light
  float speed = sqrt(0.5 / max(r - 1.0, 0.6));
  vec3 dir = vec3(-p.z, 0.0, p.x) / r;
  float shift = sqrt(max(1.0 - 1.5 / r, 0.04)) / (1.0 - speed * dot(dir, toEye));
  float glint = u.beat.z * min(u.disc.x, 1.0) * smoothstep(0.64, 0.84, textureLod(noiseT, vec2(angle * 5.7296, r * 0.9) + u.sky.y * vec2(7.0, 3.0), max(0.0, lod - 1.0)).b);
  float power = heat * (0.09 + 0.16 * t + (2.6 + 2.2 * t) * tone * sqrt(tone)) * u.disc.x + extra * (0.6 + 0.6 * heat) + 1.1 * glint;
  float beam = pow(shift, 2.2);
  float hot = max(0.0, (heat * 0.78 + 0.34 * extra + 0.42 * tone - 0.08 + 0.5 * glint + 0.5 * (n - 0.55)) * shift);
  vec3 col = mix(u.colB.rgb * (0.4 + 0.6 * hot), u.colA.rgb, smoothstep(0.1, 0.62, hot));
  col = mix(col, vec3(1.0, 0.96, 0.9) * dot(u.colA.rgb, vec3(0.45, 0.45, 0.35)) * 1.7, smoothstep(0.7, 1.7, hot) * 0.7);
  float body = mix(1.0, 0.55, abs(slab));
  float e = dense * power * beam * (0.12 + 2.1 * n * n * n);
  // the brightest gas keeps its streaks: compress it before the film does
  e = e * 3.0 / (1.0 + 0.24 * e);
  return vec4(col * e, sat(dense * 1.25 * u.disc.y * body));
}

void main() {
  vec3 d = normalize(viewRay(plane(vUv)));
  float R = u.hole.x;
  vec3 e1 = u.cam.xyz / R;
  float ca = -dot(d, e1);
  vec3 side = d + e1 * ca;
  float sa = length(side), launch = atan(sa, ca);
  // gravitational waves: rings that push the light out and pull it in as they pass
  float at = launch / u.hole.y, push = 0.0;
  for (int i = 0; i < ${v}; i++) {
    float y = (at - u.ripple[i].x) / u.ripple[i].y;
    push += u.ripple[i].z * y * exp(-y * y);
  }
  launch = max(launch + push * u.hole.y, 1e-4);
  vec3 e2 = side / max(sa, 1e-5);
  float x = fromLaunch(launch), pixel = u.hole.w;

  // where the plane of this path cuts the disc: cos(turn - tilt) = 0, every half turn
  float A = max(length(vec2(e1.y, e2.y)), 1e-4), tilt = atan(e2.y, e1.y);
  float first = mod(tilt + 0.5 * PI, PI);
  vec3 col = vec3(0.0);
  float through = 1.0, before = 1.0;
  for (int k = 0; k < 2; k++) {
    int layers = k == 0 ? 3 : 1;
    for (int j = 0; j < layers; j++) {
      float slab = k == 0 ? float(j - 1) : 0.0;
      float open = slab * u.disc.w / A;
      if (abs(open) > 0.98) continue;
      float turn = first + float(k) * PI + asin(open);
      if (turn < 0.004 || turn > TURN - 0.02) continue;
      float w = along(x, turn);
      if (w < ${(1/S).toFixed(5)} || w > 0.45) continue;
      float r = 1.0 / w, dr = -(along(x, turn + 0.02) - along(x, turn - 0.02)) / 0.04 * r * r;
      vec3 out3 = cos(turn) * e1 + sin(turn) * e2, on = cos(turn) * e2 - sin(turn) * e1;
      vec3 travel = normalize(dr * out3 + r * on);
      float far = length(out3 * r - u.cam.xyz) + float(k) * 3.0;
      vec4 g = gas(out3 * r, r, -travel, slab, pixel * far / (0.25 + 0.75 * abs(travel.y)));
      float share = layers == 3 ? 0.5 : 1.0;
      col += through * g.rgb * share * (1.0 + float(k) * (0.6 + 2.2 * u.beat.y));
      through *= 1.0 - g.a * share;
    }
    if (k == 0) before = through;
  }
  // Light that went around once more is a line thinner than a pixel, right at the critical angle.
  float line = (launch - u.hole.y * 1.002) / (pixel * 0.8 + u.hole.y * 0.0012);
  col += sq(through) * mix(u.colA.rgb, vec3(1.0), 0.25) * exp(-line * line) * (0.25 + 0.9 * u.beat.x + 3.5 * u.beat.y) * (0.3 + u.disc.x);

  // the sky, bent; nothing comes back from inside the critical angle
  float px = fwidth(launch), lit = smoothstep(-0.5 * px, 0.7 * px, launch - u.hole.y);
  if (lit > 0.0) {
    float bend = textureLod(bendT, vec2((x * 383.0 + 0.5) / ${m}.0, 0.5), 0.0).r;
    float turn = PI - launch + bend;
    vec3 to = cos(turn) * e1 + sin(turn) * e2;
    float spread = clamp(length(fwidth(to)) * 0.7, pixel, 0.3);
    if (bend < 7.0) col += through * lit * heaven(to, spread);
  }

  // the jets: two narrow cones of light along the axis
  if (u.jet.x > 0.002) {
    float den = max(1.0 - d.y * d.y, 1e-4), s = dot(d.xz, -u.cam.xz) / den;
    if (s > 0.0) {
      vec3 p = u.cam.xyz + d * s;
      float h = abs(p.y), w = 0.12 + 0.05 * h, r = length(p.xz);
      float reach = smoothstep(u.jet.y, u.jet.y * 0.4, h);
      // seen from the side a cone has a left and a right: two strands wind around each other
      float at = dot(p.xz, normalize(vec2(-d.z, d.x))) / w;
      float wind = 0.3 * sin(h * 0.62 - u.jet.z * 34.0) * smoothstep(0.5, 6.0, h);
      float gust = textureLod(noiseT, vec2(h * 0.03 - u.jet.z, at * 0.045 + 0.2 * sign(p.y)), 1.0).r;
      float core = 0.75 * exp(-9.0 * sq(at - wind)) + 0.4 * exp(-14.0 * sq(at + 1.3 * wind)), halo = exp(-1.6 * sq(r / w));
      float e = u.jet.x * reach * (core * (0.5 + 1.3 * gust) + 0.34 * halo * gust) * (0.3 + 2.2 / (1.0 + 0.45 * h));
      // the lower jet stands behind the disc, both start outside the shadow
      e *= smoothstep(1.0, 3.4, h) * (p.y * u.cam.y > 0.0 ? 1.0 : before) * smoothstep(0.05, 0.4, den);
      col += e * mix(u.colB.rgb, vec3(0.75, 0.88, 1.0), 0.35 + 0.65 * core);
    }
  }
  // the air around the hole does not exist, but the lens is not perfect
  col += u.colA.rgb * u.jet.w * exp(-3.4 * abs(launch - u.hole.y) / u.hole.y) * 0.011;
  fragColor = vec4(min(col, vec3(60.0)), 0.0);
}
`,O={gargantua:{hot:[1,.56,.2],cool:[1,.13,.02],sky:1},quasar:{hot:[.36,.66,1],cool:[.24,.1,1],sky:1},magnetar:{hot:[1,.3,.52],cool:[.36,.05,.95],sky:.9},absinthe:{hot:[.45,1,.52],cool:[.01,.46,.5],sky:.9}},ue=[{name:`tilt`,r:23,up:11,focal:2.05,roll:-.16,fall:.05},{name:`edge`,r:21,up:3.4,focal:2.2,roll:.06,fall:.04},{name:`high`,r:24,up:37,focal:2.1,roll:.24,fall:.03},{name:`dive`,r:8.6,up:8,focal:.92,roll:-.3,fall:.07},{name:`over`,r:27,up:76,focal:2.3,roll:.1,fall:.03},{name:`rim`,r:14,up:6.5,focal:2.3,roll:.12,off:[3.1,.7],fall:.03},{name:`far`,r:40,up:17,focal:2.05,roll:-.42,fall:.05}],de=9,k=async({container:r})=>{let f=await l(r,`eventhorizon`,{...se,path:{fs:ce},bend:{fs:le},scene:{fs:D,textures:[`pathT`,`bendT`,`noiseT`,`soundT`]}},T);if(!f.ok)return f.notice;let{gl:p,canvas:S,prog:C,ubo:E,passes:k}=f,A=E.data,et=e(p),j=u(p,m,h,`r16f`),M=u(p,m,1,`r16f`),N=p.createTexture();p.bindTexture(p.TEXTURE_2D,N),p.texImage2D(p.TEXTURE_2D,0,p.R8,y,b,0,p.RED,p.UNSIGNED_BYTE,new Uint8Array(8192)),ne(p,`linear`),p.texParameteri(p.TEXTURE_2D,p.TEXTURE_WRAP_T,p.REPEAT);let P=a(p,S,k,C,{scales:oe}),F=new URLSearchParams(window.location.search),tt=F.get(`drop`)===`1`,I=n(ue,F,{beats:32,seconds:21,drop:[`tilt`,`far`,`high`]}),L=i(O,F),nt=new c,R=Array.from({length:g},()=>({r:0,s:0})),z=Array.from({length:_},()=>({r:4,a:0,s:0,len:.2})),B=Array.from({length:v},()=>({at:0,s:0})),V=new Float32Array(y),rt=new Uint8Array(y),H=0,U=0,W=0,it=0,at=0,ot=0,st=0,G=0,K=Math.random()*s,q=Math.random()*50,J=0,ct=0,lt=0,ut=0,dt=.5,Y=L.look,X=Y,Z=1,Q=(e,t,n,r,i)=>{A.set([t,n,r,i],w[e])};return f.instance({camera:I.views,resize:P.resize,frame({audio:e,settings:n,dt:r,time:i}){P.adapt(r,i);let a=nt;a.update(e,r,n.sensitivity,n.speed,tt),I.advance(a)&&(ut=0,K+=1+Math.random()*4);let s=I.shot,c=a.dropAge<3?o(a.dropAge/.34)*(1-o((a.dropAge-.55)/1.6)):0,l=a.dropAge>.5?o((a.dropAge-.5)/.12)*Math.exp(-(a.dropAge-.5)/3.6):0;a.dropped&&(Y=L.look,L.next(),X=L.look,Z=0),Z=Math.min(1,Z+a.step/1.2),U=Math.max(a.strike**.75,U*Math.exp(-r/.15)),W+=(U-W)*(1-Math.exp(-r/.022)),st+=a.step*(.22+.4*a.level+4.6*U);let ne=a.step*(.42+2*U);if(G+=a.step*.05,dt+=((a.calm?.34:.32+.7*a.level)-dt)*(1-Math.exp(-r/.25)),a.strike>0){let e=R[at=(at+1)%g];e.r=2.4499999999999997,e.s=.8+2.4*a.strike;let t=B[it=(it+1)%v];t.at=.9,t.s=.1+.3*a.strike}if(a.dropAge>=.55&&a.dropAge-a.step<.55){for(let e of R)e.r=x,e.s=0;R[0].s=6;for(let e of B)e.s=0;B[0].at=.9,B[0].s=1}for(let e of R)e.r+=ne*ie*(ae-e.r),e.s*=Math.exp(-a.step/.6);for(let e of B)e.at+=a.step*(7+2.2*e.at),e.s*=Math.exp(-a.step/.3);if(a.snap>.1){let e=Math.PI/2-K+G+(Math.random()-.5)*1.8;for(let t of[-1,1]){let n=z[ot=(ot+1)%_];n.r=3.6+Math.random()*3,n.a=e+t*1.2,n.s=1.6+3.4*a.snap,n.len=.16}}for(let e of z)e.a+=a.step*5.2/e.r**1.5,e.len=Math.min(2.4,e.len+a.step*1.1),e.s*=Math.exp(-a.step/.55);a.tick>0&&(lt=Math.random());let u=Math.max(l*2.4,a.calm?0:.6*o((a.level-.45)/.35)*U);J+=(u-J)*(1-Math.exp(-r/(u>J?.05:.3))),ct+=a.step*(.32+.5*U+.5*l);for(let e=0;e<y;e++){let t=0;for(let n=-2;n<=2;n++)t+=a.spectrum[Math.min(63,Math.max(0,e+n))]*(3-Math.abs(n))/9;V[e]+=(t-V[e])*(1-Math.exp(-r/1.6)),rt[e]=255*Math.min(1,.34*t+2.8*Math.max(0,t-V[e]))}let d=Math.floor(H);H+=ne*re,p.bindTexture(p.TEXTURE_2D,N);for(let e=Math.max(d+1,Math.floor(H)-b+1);e<=Math.floor(H);e++)p.texSubImage2D(p.TEXTURE_2D,0,0,e%b,y,1,p.RED,p.UNSIGNED_BYTE,rt);K+=a.step*(.035+.03*a.level),q+=a.step,ut+=a.step*(s.fall??0);let f=n.scale,m=Math.max(4.2,s.r*(1-.17*(1-Math.exp(-ut)))*(1-.06*W)*(1+.1*c)),h=(s.up+1.4*Math.sin(q*.17))*Math.PI/180,oe=[Math.sin(K)*Math.cos(h)*m,Math.sin(h)*m,Math.cos(K)*Math.cos(h)*m],[T,se]=s.off??[0,0],ce=[Math.cos(K)*T,se,-Math.sin(K)*T],le=S.width/S.height,D=t(s.focal,le,1.45)*(f<1?f:1+(f-1)*.6);ee(A,w,{eye:oe,aim:ce,focal:D,roll:s.roll+.05*Math.sin(q*.11)});let O=(e,t)=>e.map((e,n)=>e+(t[n]-e)*o(Z)),ue=te(O(Y.hot,X.hot),n.hueShift),F=te(O(Y.cool,X.cool),n.hueShift),$=st/de%1,en=($+.5)%1;Q(`res`,S.width,S.height,le,i%1e3),A.set([...ue,1.02+.3*U],w.colA),A.set([...F,.1+.07*U],w.colB),Q(`lens`,0,0,.1+.16*a.pulse+.2*l,.034),Q(`fx`,0,0,1,0),Q(`jit`,0,0,0,i%61);let tn=Math.asin(Math.min(1,1.5*Math.sqrt(3)*Math.sqrt(1-1/m)/m));Q(`hole`,m,tn,f,2/(P.pic.h*D)),Q(`disc`,dt*(1-.94*c)+1.1*l*(1-c)+.7*U,1-.8*c,x+.4*W+3.5*c,.018+.04*a.bass),Q(`flow`,($-.35)*de,(en-.35)*de,Math.abs(2*$-1),G),Q(`jet`,J,7+30*Math.min(1,J),ct,.4+a.level+1.4*a.kick),Q(`sky`,1.05*X.sky,lt,a.hat,.42+.2*a.mid),R.forEach((e,t)=>A.set([e.r,e.s,.3+.07*(e.r-x),0],w.wave+t*4)),z.forEach((e,t)=>A.set([e.r,e.a,e.s,e.len],w.clump+t*4)),B.forEach((e,t)=>A.set([e.at,.4+.12*e.at,e.s,0],w.ripple+t*4)),Q(`beat`,U,a.snare,a.hat,H%b),Q(`face`,Math.PI/2-K,0,0,0),E.upload(),k.draw(j,C.path),k.draw(M,C.bend),k.draw(P.pic,C.scene,[j.tex,M.tex,et,N]),P.finish()},dispose(){P.dispose(),d(p,j),d(p,M),p.deleteTexture(et),p.deleteTexture(N)}})};p(`look`,`Look`,Object.keys(O));export{k as default};