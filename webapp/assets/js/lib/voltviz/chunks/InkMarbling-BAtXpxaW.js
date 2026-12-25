import{a as e,n as t,o as n,r,s as i,t as a}from"./cinema-CYfDaXch.js";import{a as o}from"./film-qzTn23sL.js";import{a as ee,i as te,o as ne,r as re,t as s}from"./score-DsLvD03Q.js";import{a as c,i as l,n as u,r as d,t as f}from"./webgl2-dIQP40bx.js";import{t as p}from"./options-B0yfKLTx.js";var m=14,h=1.96,g=1.12,_=[2560,1464],v=[1,.85,.7,.58],y=3,{glsl:b,offset:x,floats:ie,film:ae}=n({bath:1,lamp:1,gold:1,ripple:y,op:42}),S=b+`
uniform ivec2 uRange; // the strokes to walk back through: from, to
const vec2 HALF = vec2(${h}, ${g});
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }

/** Walks p back through the strokes. Ink that is met on the way adds to ink (rgb, gold); the rest is left. */
void marble(inout vec2 p, inout vec4 ink, inout float left) {
  for (int i = 13; i >= 0; i--) {
    if (i < uRange.x || i >= uRange.y) continue;
    vec4 a = u.op[i * 3], b = u.op[i * 3 + 1], c = u.op[i * 3 + 2];
    if (a.x < 0.5) { // a drop: centre, radius; colour, gold
      vec2 v = p - a.yz;
      float d = length(v), s = d - a.w, w = max(fwidth(d), 1e-5);
      float cover = left * sat(0.5 - s / w) * step(1e-4, a.w);
      ink += vec4(b.rgb, b.w) * cover;
      left -= cover;
      // right at the edge the bath is stretched without limit: stop one pixel short of it
      p = a.yz + v * sqrt(max(1.0 - a.w * a.w / max(d * d, 1e-9), min(1.6 * w / max(d, 1e-5), 1.0) * step(1e-4, a.w)));
    } else if (a.x < 1.5) { // a needle or a comb: point, angle; pull, softness, spacing, bend
      vec2 m = vec2(cos(a.w), sin(a.w)), n = vec2(-m.y, m.x), v = p - a.yz;
      float across = dot(v, n) + b.w * sin(dot(v, m) * 3.1);
      if (b.z > 0.0) across = mod(across + 0.5 * b.z, b.z) - 0.5 * b.z;
      p -= m * b.x * exp(-abs(across) / b.y);
    } else if (a.x < 2.5) { // a whirl: centre, radius; pull, softness
      vec2 v = p - a.yz;
      float d = max(length(v), 1e-3), t = b.x * exp(-abs(d - a.w) / b.y) * smoothstep(0.0, 0.05, d) / max(d, 0.09);
      float cs = cos(t), sn = sin(t);
      p = a.yz + vec2(cs * v.x + sn * v.y, cs * v.y - sn * v.x);
    } else { // dots from a brush: centre, size of the cloud; colour, gold; seed, grid, growth
      vec2 q = p / c.y, id = floor(q);
      float h = hash(id + c.x), size = c.z * (0.1 + 0.24 * hash(id + c.x + 5.0));
      vec2 at = id + 0.35 + 0.3 * vec2(hash(id + c.x + 9.0), hash(id + c.x + 13.0));
      float far = length(at * c.y - a.yz) / a.w, d = length(q - at);
      // a dot needs both a throw of the dice and to be near the brush; the grid changes at cell
      // borders, so its width comes from p itself
      float w = max(length(fwidth(p)) * 0.7 / c.y, 1e-4);
      float cover = left * step(h, 0.62 * exp(-far * far * 2.2)) * sat(0.5 - (d - size) / w);
      ink += vec4(b.rgb, b.w) * cover;
      left -= cover;
    }
  }
}
vec2 toPicture(vec2 p) { return p / HALF * 0.5 + 0.5; }
`,oe=f+S+`
uniform sampler2D bathT;
/** Catmull-Rom in nine reads: a picture that is resampled a hundred times must stay sharp. */
vec4 sharp(vec2 uv) {
  vec2 size = vec2(textureSize(bathT, 0)), s = uv * size, tc = floor(s - 0.5) + 0.5, f = s - tc;
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f)), w1 = 1.0 + f * f * (-2.5 + 1.5 * f), w2 = f * (0.5 + f * (2.0 - 1.5 * f)), w3 = f * f * (-0.5 + 0.5 * f);
  vec2 w12 = w1 + w2, a0 = (tc - 1.0) / size, a1 = (tc + w2 / w12) / size, a3 = (tc + 2.0) / size;
  vec4 c = textureLod(bathT, vec2(a0.x, a0.y), 0.0) * w0.x * w0.y + textureLod(bathT, vec2(a1.x, a0.y), 0.0) * w12.x * w0.y + textureLod(bathT, vec2(a3.x, a0.y), 0.0) * w3.x * w0.y
    + textureLod(bathT, vec2(a0.x, a1.y), 0.0) * w0.x * w12.y + textureLod(bathT, a1, 0.0) * w12.x * w12.y + textureLod(bathT, vec2(a3.x, a1.y), 0.0) * w3.x * w12.y
    + textureLod(bathT, vec2(a0.x, a3.y), 0.0) * w0.x * w3.y + textureLod(bathT, vec2(a1.x, a3.y), 0.0) * w12.x * w3.y + textureLod(bathT, a3, 0.0) * w3.x * w3.y;
  return clamp(c, 0.0, 1.0);
}
void main() {
  vec2 p = (vUv * 2.0 - 1.0) * HALF;
  vec4 ink = vec4(0.0);
  float left = 1.0;
  marble(p, ink, left);
  vec2 uv = toPicture(p);
  float squeeze = length(fwidth(uv) * vec2(textureSize(bathT, 0)));
  vec4 old = mix(sharp(uv), texture(bathT, uv), smoothstep(1.6, 2.6, squeeze));
  // stored as square roots, so that eight bits are enough
  fragColor = sqrt(max(ink + left * vec4(old.rgb * old.rgb, old.a * old.a), 0.0));
}
`,se=f+S+`
uniform sampler2D bathT;
void main() {
  vec3 ray = viewRay(plane(vUv));
  float t = u.cam.y / max(-ray.y, 0.01);
  vec2 p = u.cam.xz + ray.xz * t;
  // the bath rocks, and each kick sends a ring through it: that bends what lies on it
  vec2 q = p * 1.7;
  p += u.bath.y * vec2(sin(q.y * 1.3 + u.bath.x) + 0.6 * sin(q.x * 0.9 + q.y * 2.1 - u.bath.x * 0.7), cos(q.x * 1.1 - u.bath.x * 0.8) + 0.6 * cos(q.y * 0.8 - q.x * 1.9 + u.bath.x * 1.1));
  for (int i = 0; i < ${y}; i++) {
    vec4 r = u.ripple[i];
    vec2 v = p - r.xy;
    float d = max(length(v), 1e-3), x = (d - r.z) / 0.11;
    p += v / d * r.w * 0.018 * x * exp(-x * x);
  }
  // the edge of the bath is in the dark
  vec2 rim = smoothstep(HALF + 0.1, HALF - 0.04, abs(p));
  vec4 ink = vec4(0.0);
  float left = 1.0;
  marble(p, ink, left);
  vec2 uv = toPicture(p);
  vec4 old = texture(bathT, uv, -0.6);
  ink += left * vec4(old.rgb * old.rgb, old.a * old.a);
  fragColor = vec4(sqrt(ink.rgb * rim.x * rim.y), ink.a);
}
`,ce=f+S+`
uniform sampler2D inkT;
uniform sampler2D noiseT;
float body(vec4 c) { return dot(c.rgb, vec3(0.3, 0.55, 0.15)) - 0.35 * c.a; }
void main() {
  vec4 c = textureLod(inkT, vUv, 0.0);
  vec3 ray = viewRay(plane(vUv)), v = -normalize(ray);
  float t = u.cam.y / max(-ray.y, 0.01);
  vec2 p = u.cam.xz + ray.xz * t;
  vec2 px = 1.3 / vec2(textureSize(inkT, 0));
  // ink has a thickness: its edges catch the light
  vec2 slope = vec2(body(textureLod(inkT, vUv + vec2(px.x, 0.0), 0.0)) - body(textureLod(inkT, vUv - vec2(px.x, 0.0), 0.0)),
                    body(textureLod(inkT, vUv - vec2(0.0, px.y), 0.0)) - body(textureLod(inkT, vUv + vec2(0.0, px.y), 0.0)));
  vec2 q = p * 1.7;
  vec2 swell = u.bath.y * vec2(1.3 * cos(q.y * 1.3 + u.bath.x), -1.1 * sin(q.x * 1.1 - u.bath.x * 0.8));
  float ring = 0.0;
  for (int i = 0; i < ${y}; i++) {
    vec4 r = u.ripple[i];
    vec2 w = p - r.xy;
    float d = max(length(w), 1e-3), x = (d - r.z) / 0.11, e = r.w * exp(-x * x);
    swell += w / d * e * (1.0 - 2.0 * x * x) * 0.11;
    ring += e;
  }
  float lod = clamp(log2(t * 520.0 / (u.res.y * u.cam.w)), 0.0, 4.0);
  vec4 grain = textureLod(noiseT, p * 2.4, lod);
  vec2 tooth = (grain.rg - 0.5) * 0.028;
  vec3 n = normalize(vec3(swell.x + 0.3 * slope.x + tooth.x, 1.0, swell.y - 0.3 * slope.y + tooth.y));
  vec3 l = normalize(u.lamp.xyz), h = normalize(l + v);
  vec3 r = reflect(-v, n);

  vec3 albedo = c.rgb * c.rgb;
  float diffuse = 0.62 + 0.38 * dot(n, l) / max(l.y, 0.2);
  vec3 col = albedo * diffuse * (0.95 + 0.07 * (grain.b - 0.5));
  // the window behind the table: four soft panes on the wet surface
  vec2 pane = r.xz / max(r.y, 0.15) - u.lamp.xz / u.lamp.y;
  vec2 bars = smoothstep(vec2(0.34, 0.5), vec2(0.27, 0.42), abs(pane)) * smoothstep(0.008, 0.03, abs(pane));
  col += vec3(0.95, 0.97, 1.0) * bars.x * bars.y * u.bath.z * (0.03 + 0.97 * pow(1.0 - sat(dot(n, v)), 5.0));
  col += 0.5 * pow(sat(dot(n, h)), 220.0) * u.bath.z * (0.3 + abs(slope.x) + abs(slope.y));

  // gold leaf: flakes, each tilted its own way
  if (c.a > 0.01) {
    const mat2 T1 = mat2(0.8, 0.6, -0.6, 0.8), T2 = mat2(0.42, 0.91, -0.91, 0.42);
    vec2 fold = textureLod(noiseT, p * 0.8 + 0.3, 1.0).rg - 0.5, leafy = textureLod(noiseT, T1 * p * 3.1, lod + 1.0).ba - 0.5;
    vec2 flake = textureLod(noiseT, T2 * p * 13.7, clamp(lod + 1.5, 0.0, 6.0)).rg - 0.5;
    vec2 tilt = fold * 0.85 + leafy * 0.2 + flake * 0.14;
    vec3 m = normalize(n + vec3(tilt.x, 0.0, tilt.y));
    float shine = pow(sat(dot(m, h)), 38.0), sky = 0.5 + 0.5 * dot(reflect(-v, m), vec3(-0.55, 0.5, -0.67));
    vec3 leaf = u.gold.rgb * (0.1 + 0.62 * sky * sky + shine * (1.2 + 3.0 * u.gold.w));
    col = mix(col, leaf, c.a);
  }
  col += albedo * ring * 0.14;
  col *= u.lamp.w * (1.0 - 0.13 * length(vUv - vec2(0.3, 0.25)));
  float blur = u.lens.y > 0.0 ? min(u.lens.y * abs(1.0 - u.lens.x / t), 0.03) : 0.0;
  fragColor = vec4(col, blur);
}
`,C=e=>[1,3,5].map(t=>(parseInt(e.slice(t,t+2),16)/255)**2.2),le={ebru:{inks:[`#f3ead6`,`#16285c`,`#d63a24`,`#12757c`,`#e9a52c`,`#f3ead6`].map(C),gold:.13},lagoon:{inks:[`#e9f4ee`,`#04384d`,`#0b9a9a`,`#ff6f59`,`#0a6283`,`#bfe8dc`].map(C),gold:.12},nocturne:{inks:[`#0c0f2b`,`#3d1f8f`,`#e0347c`,`#7fb8ff`,`#141a4c`,`#0c0f2b`].map(C),gold:.2},sumi:{inks:[`#f5f2ea`,`#121318`,`#f5f2ea`,`#4c6076`,`#121318`,`#c9cdd0`].map(C),gold:.1},orchid:{inks:[`#fbe9e4`,`#7a1450`,`#ef5d86`,`#ffb35c`,`#3b1a5e`,`#fbe9e4`].map(C),gold:.12}},ue=[1,.62,.22],de=[{name:`sheet`,eye:[0,4,.03],aim:[0,0,0],focal:3.95,pan:.04},{name:`slant`,eye:[.2,1.9,1.5],aim:[0,0,0],focal:3.75,aperture:.03,pan:.07},{name:`drift`,eye:[0,3,.03],aim:[0,0,0],focal:4.5,pan:.42},{name:`close`,eye:[.1,2,.5],aim:[0,0,0],focal:4.1,aperture:.012,follow:.75,pan:.05}],w=async({container:n})=>{let f=await c(n,`inkmarbling`,{...ae,bake:{fs:oe,textures:[`bathT`]},ink:{fs:se,textures:[`bathT`]},light:{fs:ce,textures:[`inkT`,`noiseT`]}},ie);if(!f.ok)return f.notice;let{gl:p,canvas:b,prog:S,ubo:C,passes:w}=f,T=C.data,et=e(p),tt=e=>[0,1].map(()=>{let t=Math.round(_[0]*e),n=Math.round(_[1]*e),r=1+Math.floor(Math.log2(t)),i=u(p,1,1,`rgba8`);p.deleteTexture(i.tex);let a=p.createTexture();return p.bindTexture(p.TEXTURE_2D,a),p.texStorage2D(p.TEXTURE_2D,r,p.RGBA8,t,n),l(p,`trilinear`),p.texParameteri(p.TEXTURE_2D,p.TEXTURE_WRAP_S,p.MIRRORED_REPEAT),p.texParameteri(p.TEXTURE_2D,p.TEXTURE_WRAP_T,p.MIRRORED_REPEAT),p.bindFramebuffer(p.FRAMEBUFFER,i.fbo),p.framebufferTexture2D(p.FRAMEBUFFER,p.COLOR_ATTACHMENT0,p.TEXTURE_2D,a,0),{...i,tex:a,w:t,h:n}}),E=tt(.5),D=0,O,k=a(p,b,w,S,{scales:v,rebuilt:e=>{O=e(1,`rgba16f`)}}),A=new URLSearchParams(window.location.search),nt=A.get(`drop`)===`1`,j=t(de,A,{beats:36,seconds:24,drop:[`sheet`,`sheet`,`slant`]}),M=r(le,A),rt=new s,N=[],P=(e,t,n)=>{if(N.length>=m)return;let r=e[t];e[t]=0,N.push({data:e,grow:t,full:r,age:0,seconds:n})},F=0,I=1,L=1,R=e=>{let{inks:t,gold:n}=M.look;return e<0||Math.random()<n?[...ue,1]:[...o(t[e%t.length],F),0]},z=(e,t,n,r,i=.6)=>P([0,e,t,n,...r,0,0,0,0],3,i),B=(e,t,n,r,i,a=0,o=0,ee=.5)=>P([1,e,t,n,r,i,a,o,0,0,0,0],4,ee),V=(e,t,n,r,i,a=.8)=>P([2,e,t,n,r,i,0,0,0,0,0,0],4,a),it=(e,t,n,r,i)=>P([3,e,t,n,...r,Math.floor(Math.random()*500),i,1,0],10,.22),at=(e,t,n)=>{w.use(e),p.uniform2i(e.loc(`uRange`),t,n)},H=()=>N.forEach((e,t)=>T.set(e.data,x.op+t*12));function ot(e){at(S.bake,0,e);let t=E[1-D];w.draw(t,S.bake,[E[D].tex]),p.bindTexture(p.TEXTURE_2D,t.tex),p.generateMipmap(p.TEXTURE_2D),D=1-D,N.splice(0,e)}let U={x:-.5,y:.1,left:4};function st(){let{x:e,y:t}=U;do U.x=(Math.random()*2-1)*1.25,U.y=(Math.random()*2-1)*.68;while(Math.hypot(U.x-e,U.y-t)<.7);U.left=3+Math.floor(Math.random()*3)}let W=Array.from({length:y},()=>({x:0,y:0,r:0,s:0})),ct=0,lt=Math.random()*100,G=.01,K=Math.random()*50,q=0,J=0,Y=-1,X=0,Z=!1,ut=0,dt=0,en=0,tn=function*(){let e=()=>{for(let e of N)e.data[e.grow]=e.full;H(),C.upload(),N.length&&ot(N.length)},t=e=>(Math.random()*2-1)*e,n=()=>{z(0,0,9,[...o(M.look.inks[0],F),0]),e()},r=performance.now();n(),yield;let i=performance.now()-r>500;if(!i){for(let e of E)d(p,e);E=tt(1),n(),yield}for(let n=0;n<(i?1:3);n++){for(let n=0;n<48;n++)z(t(h),t(g),.07+.16*Math.random(),R(1+n)),N.length===m&&(e(),yield);e(),yield;let r=n%2?Math.PI/2+.1:.12;B(0,0,r,.32,.08,.38,.02),B(.19,.19,r+Math.PI,.32,.08,.38,.03);for(let e=0;e<5;e++)V(t(1.5),t(.8),.05+.12*Math.random(),.45*(e%2?1:-1),.16);e(),yield}}(),Q=!1,$=(e,t,n,r,i)=>{T.set([t,n,r,i],x[e])};return f.instance({camera:j.views,resize:k.resize,frame({audio:e,settings:t,dt:n,time:r}){k.adapt(n,r),F=t.hueShift,L=te(t.scale,.5,2.2);let a=rt;a.update(e,n,t.sensitivity,t.speed,nt),j.advance(a);let s=j.shot;Q||=!!tn.next().done;for(let e of N)e.age=Math.min(1,e.age+a.step/e.seconds),e.data[e.grow]=e.full*(1-(1-e.age)**3);if(J+=a.step,a.dropped)M.next(),Z=!0,U.x=0,U.y=0,U.left=4,z(0,0,.86*L,[...o(M.look.inks[1],F),0],.8),Y=1.1,X=Math.random()<.5?.08:Math.PI/2+.06;else if(!Q)J=0;else if(a.strike>0&&J>.16){J=0,U.left--<=0&&st();let e=(Z?.3:.12+.13*a.strike)*L*(.85+.3*Math.random());z(U.x+(Math.random()-.5)*.02,U.y+(Math.random()-.5)*.02,e,R(I++)),Z=!1,Object.assign(W[ct=(ct+1)%y],{x:U.x,y:U.y,r:.05,s:.3+.9*a.strike})}else J>1.7&&(J=0,U.left--<=0&&st(),z(U.x,U.y,(.1+.1*a.level+.06*Math.random())*L,R(I++),1.6));if(Q&&a.snap>.1){let e=Math.random()*re,t=(.16+.3*a.snap)*L;Math.random()<.6?B(U.x+Math.cos(e)*.1,U.y+Math.sin(e)*.1,e,t,.05+.05*Math.random(),0,(Math.random()-.5)*.1,.3):V(U.x+.25*Math.cos(e),U.y+.25*Math.sin(e),.05+.1*Math.random(),t*(e>Math.PI?.8:-.8),.12,.4)}if(Q&&a.tick>.12&&N.length<9&&Math.random()<.5){let e=Math.random()*re,t=.35+.6*Math.random();it(U.x+t*Math.cos(e),U.y+t*Math.sin(e),.14+.16*a.tick,R(Math.random()<.45?-1:I),.034*L)}if(q-=a.step,Q&&q<=0&&N.length<8&&(q=3.2,V((Math.random()-.5)*2,(Math.random()-.5)*1.1,.25+.3*Math.random(),(.12+.3*a.mid)*(Math.random()<.5?1:-1),.35,3)),Y>0&&(Y-=a.step)<=0){let e=X>3;B(0,e?.13:0,X,.34,.07,.26,.012,.75),e||(Y=1,X+=Math.PI)}let c=0;for(;c<N.length&&N[c].age>=1;)c++;H(),lt+=a.step*(.5+.9*a.bass),G+=(.006+.011*a.bass-G)*(1-Math.exp(-n/.2));for(let e of W)e.r+=a.step*1.15,e.s*=Math.exp(-a.step/.42);K+=a.step*(.6+.5*a.level),ut+=(a.high-ut)*(1-Math.exp(-n/.06));let l=b.width/b.height,u=l<1,d=s.pan??0,f=s.follow??0,p=1-Math.exp(-a.step/1.6);dt+=(U.x*f-dt)*p,en+=(U.y*f-en)*p;let m=dt+d*Math.sin(K*.13),_=en+d*.45*Math.cos(K*.17),v=[s.eye[0]+m,s.eye[1],s.eye[2]+_],ie=[s.aim[0]+m,0,s.aim[2]+_],ae=u?1/l:l,oe=Math.max(1,ae/(h/g));i(T,x,{eye:v,aim:ie,focal:s.focal*oe/(u?ae:1)*(1+.012*a.kick+.02*Math.sin(K*.11)),roll:u?Math.PI/2:.03*Math.sin(K*.09)});let se=[-.62+.3*Math.sin(K*.07),1,-.85+.2*Math.cos(K*.05)];$(`res`,b.width,b.height,l,r%1e3),$(`colA`,1,1,1,1.3),$(`colB`,1,1,1,.05+.03*a.pulse);let ce=Math.hypot(...v.map((e,t)=>e-ie[t]));$(`lens`,ce,s.aperture??0,.03,.028),$(`fx`,0,0,1,0),$(`jit`,0,0,0,r%61),$(`bath`,lt,G,.55+.35*a.level,0),$(`lamp`,...se,ee(.94,1.04,a.level)+.2*ne(a.kick)),$(`gold`,...ue,ut+.6*a.hat),W.forEach((e,t)=>T.set([e.x,e.y,e.r,e.s],x.ripple+t*4)),C.upload(),(c>=4||c&&N.length>10)&&(ot(c),H(),C.upload()),at(S.ink,0,N.length),w.draw(O,S.ink,[E[D].tex]),w.draw(k.pic,S.light,[O.tex,et]),k.finish(!!s.aperture)},dispose(){k.dispose();for(let e of E)d(p,e);p.deleteTexture(et)}})};p(`look`,`Look`,Object.keys(le));export{w as default};