import{a as e,n as t,o as n,r,s as i,t as a}from"./cinema-CYfDaXch.js";import{a as o}from"./film-qzTn23sL.js";import{a as s,i as c,o as l,t as u}from"./score-DsLvD03Q.js";import{a as d,i as f,t as p}from"./webgl2-dIQP40bx.js";import{t as m}from"./options-B0yfKLTx.js";var ee=[40,15],te=[22,26],h=40,ne=26,g=1.5,re=[1,.85,.72,.6,.5],_=10,v=128,y=192,ie=0,b=1,x=5,S=`ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,:-+/&'!?#`,C=5,w=(e,t=0)=>e+128*t,{glsl:T,offset:E,floats:ae,film:oe}=n({grid:1,lamp:3,ink:6}),se=p+T+`
uniform sampler2D cardT, atlasT, noiseT;
const float FW = 0.462, FH = 0.705, PITCH = ${g.toFixed(1)}, PI = 3.14159265;
float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
vec2 gradX, gradY; // of the point on the board, for the prints

ivec2 cellAt(vec2 p) { return ivec2(floor(vec2(p.x + 0.5 * u.grid.x, 0.5 * u.grid.y - p.y / PITCH))); }
vec2 centre(ivec2 c) { return vec2(float(c.x) + 0.5 - 0.5 * u.grid.x, (0.5 * u.grid.y - float(c.y) - 0.5) * PITCH); }
bool inside(ivec2 c) { return all(greaterThanEqual(c, ivec2(0))) && all(lessThan(c, ivec2(u.grid.xy))); }

/** Where a ray meets the flap on the hinge at c: distance, x, distance from the hinge. */
vec3 meet(vec3 o, vec3 d, vec2 c, float angle, out float facing) {
  vec3 e = vec3(0.0, cos(angle), sin(angle)), n = vec3(0.0, -e.z, e.y), h = vec3(c, 0.0);
  facing = dot(d, n);
  float k = dot(h - o, n) / (abs(facing) < 1e-4 ? 1e-4 : facing);
  vec3 p = o + d * k - h;
  return vec3(k, p.x, dot(p, e));
}

/** How much of the print covers q, a point on the card around its middle. */
float print(int slot, vec2 q) {
  if (slot == ${ie}) return 0.0;
  if (slot == ${b}) return 1.0;
  if (slot < ${x}) {
    float top = (float(slot - 1) * 0.5 - 1.0) * FH;
    return smoothstep(0.01, -0.01, q.y - top);
  }
  vec2 at = vec2(slot % ${_}, slot / ${_}), size = vec2(${_}.0, 10.0);
  vec2 k = vec2(0.5 / FW, -0.5 / FH);
  return textureGrad(atlasT, (at + clamp(q * k + 0.5, 0.004, 0.996)) / size, gradX * k / size, gradY * k / size).r;
}

vec3 lit(vec3 p, vec3 n, vec3 v, vec2 q, float code, float id, float glow, float open) {
  int c = int(code + 0.5);
  vec3 ink = u.ink[c >> 7].rgb;
  float cover = print(c & 127, q);
  vec4 grain = texture(noiseT, q * 0.9 + id * 7.31);
  n = normalize(n + vec3((fract(id * 13.7) - 0.5) * 0.05, (fract(id * 57.3) - 0.5) * 0.07, 0.0) + (grain.xyz - 0.5) * 0.018);
  vec3 body = mix(vec3(0.0125, 0.0125, 0.014) * (0.7 + 0.6 * grain.a), ink * (0.46 + 0.16 * grain.r), cover);
  float shine = mix(0.65, 1.0, grain.b);
  vec3 col = vec3(0.0);
  for (int i = 0; i < 3; i++) {
    vec3 l = u.lamp[i].xyz - p;
    float d2 = dot(l, l), power = u.lamp[i].w * 260.0 / (120.0 + d2);
    l *= inversesqrt(d2);
    float nh = sat(dot(n, normalize(l + v)));
    vec3 tone = i == 0 ? vec3(1.0, 0.93, 0.84) : i == 1 ? u.colA.rgb : u.colB.rgb;
    col += tone * power * sat(dot(n, l)) * (body + (0.030 * pow(nh, 14.0) + 0.24 * pow(nh, 160.0)) * shine);
  }
  return col * open + ink * cover * (u.grid.w * (0.55 + 0.45 * open) + 1.5 * abs(glow));
}

void main() {
  vec2 s = plane(vUv);
  vec3 o = u.cam.xyz, d = viewRay(s);
  float k = d.z < -1e-3 ? -o.z / d.z : 1e4;
  vec3 p = o + d * k, v = -normalize(d);
  gradX = dFdx(p.xy); gradY = dFdy(p.xy);
  float unit = 2.0 / (u.cam.w * u.res.y), px = max(unit * k, 1e-4), slope = max(-normalize(d).z, 0.08);
  vec2 edge = abs(p.xy) - 0.5 * u.grid.xy * vec2(1.0, PITCH);
  float out1 = max(edge.x, edge.y);
  vec3 col;
  ivec2 c = cellAt(p.xy);
  vec3 toLamp = normalize(vec3(0.12, 0.75, 1.0));

  if (out1 > 0.0) {
    // the case, and the light of the board on the wall behind it
    float rim = length(max(edge, 0.0));

    vec3 spill = mix(u.colB.rgb, u.colA.rgb, sat(p.x / u.grid.x + 0.5));
    float face = smoothstep(0.75 + px, 0.75, rim);
    vec4 brushed = texture(noiseT, p.xy * vec2(0.02, 0.6));
    vec3 metal = vec3(0.010 + 0.012 * brushed.r) + spill * 0.02 * exp(-6.0 * rim);
    metal += vec3(0.16) * exp(-sq((rim - 0.68) / 0.03)) * (0.4 + 0.6 * sat(p.y / u.grid.y + 0.5));
    vec3 wall = (spill * u.grid.z * 0.05 + 0.004) * exp(-0.16 * rim) * (0.8 + 0.4 * brushed.g);
    col = mix(wall, metal, face);
  } else {
    vec4 card = texelFetch(cardT, c, 0);
    vec2 q = p.xy - centre(c);
    float id = hash(vec2(c)), falling = step(0.0, card.b);
    // what the flap that falls here, or the one above, keeps from the light
    float open = 1.0;
    for (int j = 0; j < 2; j++) {
      ivec2 at = c - ivec2(0, j);
      float angle = at.y < 0 ? -1.0 : texelFetch(cardT, at, 0).b;
      if (angle < 0.0) continue;
      float facing;
      vec3 m = meet(p, toLamp, centre(at), angle, facing);
      float soft = 0.015 + 0.16 * max(m.x, 0.0);
      open -= 0.85 * step(0.0, m.x) * smoothstep(-soft, soft, m.z) * smoothstep(-soft, soft, FH - m.z) * smoothstep(-soft, soft, FW - abs(m.y));
    }
    open = max(open, 0.08);
    // two halves with round corners, a slit between them and the axle at both ends
    vec2 w = vec2(FW, FH) - abs(q), r = max(0.055 - w, 0.0);
    float pq = px / slope, inner = min(min(w.x, w.y), 0.055 - length(r));
    float slit = abs(q.y) - 0.0075;
    float face = smoothstep(-0.5 * pq, 0.5 * pq, inner);
    float fine = min(1.0, 0.015 / pq);
    float cut = max(smoothstep(0.5 * pq, -0.5 * pq, slit) * max(fine, 0.35), 0.0);
    float pin = smoothstep(-0.5 * pq, 0.5 * pq, min(w.x, 0.075 - abs(q.y))) * smoothstep(0.034 + pq, 0.034, w.x);
    float code = q.y > 0.0 && falling > 0.5 ? card.g : card.r;
    vec3 front = lit(p, vec3(0.0, 0.0, 1.0), v, q, code, id + (q.y > 0.0 ? 0.0 : 0.37), card.a, open);
    // the lower half is a little convex, the upper one falls back into shade below the frame
    front *= (1.0 - 0.5 * smoothstep(0.16, 0.0, FH - q.y)) * (q.y > 0.0 ? 0.8 + 0.22 * q.y / FH : 1.06 + 0.32 * q.y / FH);
    front += 0.05 * u.lamp[0].w * smoothstep(0.02 + pq, 0.0, abs(q.y + 0.016)) * fine;
    // the light in the box shines through between the cards
    vec3 back = mix(u.colA.rgb, u.colB.rgb, card.a < 0.0 ? 1.0 : 0.0) * (abs(card.a) * 1.5 + 0.015 * u.grid.z);
    float pile = q.y < -FH + 0.01 ? 0.03 * (0.5 + 0.5 * sin((q.y + FH) * 420.0)) * fine : 0.0;
    back = back * (0.35 + 0.65 * exp(-14.0 * max(-inner, 0.0))) + pile;
    col = mix(back, front, face);
    col = mix(col, back * 0.35, max(cut, pin * 0.8) * face);

  }

  // flaps on their way down stand out from the board: from the wall towards the eye
  if (out1 < 1.0 && k < 9e3) {
    ivec2 last = ivec2(-9);
    for (int j = 0; j < 4; j++) {
      ivec2 i = cellAt(p.xy + d.xy / d.z * FH * float(j) / 3.0);
      if (i == last || !inside(i)) continue;
      last = i;
      vec4 card = texelFetch(cardT, i, 0);
      if (card.b < 0.0) continue;
      float facing;
      vec3 m = meet(o, d, centre(i), card.b, facing);
      if (m.x > k + 0.01 || m.x < 0.05) continue;
      float pw = unit * m.x, ps = pw / max(abs(facing) / length(d), 0.05);
      vec2 w = vec2(FW - abs(m.y), FH - m.z), r = max(0.055 - w, 0.0);
      float cover = smoothstep(-0.5 * pw, 0.5 * pw, w.x) * smoothstep(-0.5 * ps, 0.5 * ps, min(w.y, 0.055 - length(r))) * smoothstep(-0.5 * ps, 0.5 * ps, m.z - 0.008);
      if (cover <= 0.0) continue;
      vec3 n = vec3(0.0, -sin(card.b), cos(card.b));
      bool front = facing < 0.0;
      vec2 q = vec2(m.y, front ? m.z : -m.z);
      vec3 c1 = lit(o + d * m.x, front ? n : -n, v, q, front ? card.r : card.g, hash(vec2(i)) + 0.21, card.a, 1.0);
      c1 += 0.05 * smoothstep(0.03 + ps, 0.0, w.y) * u.lamp[0].w;
      col = mix(col, c1, cover);
    }
  }
  float blur = u.lens.y > 0.0 ? min(u.lens.y * abs(1.0 - u.lens.x / k), 0.03) : 0.0;
  fragColor = vec4(min(col, vec3(40.0)), blur);
}
`,D={neon:{a:[1,.035,.3],b:[.02,.27,1],hot:[1,.6,.05],paper:[1,.93,.82]},solari:{a:[1,.46,.03],b:[.85,.07,.02],hot:[1,.86,.5],paper:[1,.9,.72]},mint:{a:[.06,.9,.42],b:[.01,.24,.85],hot:[.9,1,.16],paper:[.88,1,.94]},candy:{a:[.62,.07,1],b:[0,.6,.78],hot:[1,.24,.36],paper:[1,.92,.95]}},ce=[{name:`wide`,eye:[.14,-.2,32],aim:[0,0],span:0,pan:.15},{name:`left`,eye:[-1,-.45,17],aim:[-.18,-.02],span:25,pan:.12},{name:`low`,eye:[.45,-2,13],aim:[.12,-.02],span:24,pan:.2},{name:`macro`,eye:[0,-.35,9],aim:[.06,-.08],span:9.5,aperture:.03,pan:.45},{name:`high`,eye:[.42,1.55,17],aim:[.03,0],span:32,roll:-.05,pan:.15},{name:`skim`,eye:[-1.05,.05,8],aim:[-.42,-.05],span:13,aperture:.022,pan:.12}],le=[`spectrum`,`words`,`rings`,`departures`],ue=[`VOLT`,`BASS`,`KICK`,`LOUD`,`MOVE`,`BEAT`,`JUMP`,`WAVE`,`DANCE`,`FLIP`,`NOISE`,`TEMPO`,`VIZ`,`GO`],de=[`SUB BASS`,`KICK DRUM`,`SNARE ROLL`,`HIGH HATS`,`THE DROP`,`BREAKDOWN`,`AFTERPARTY`,`MAIN STAGE`,`BASEMENT`,`SUNRISE SET`,`ENCORE`,`LOOP CITY`,`REVERB HALL`,`TREBLE BAY`,`TAPE DELAY`,`SIDECHAIN`,`BUILD UP`,`B SIDE`],et=[[`ON TIME`,0],[`BOARDING`,4],[`LAST CALL`,C],[`GATE OPEN`,2],[`DELAYED`,C],[`DEPARTED`,1]],tt={A:`7E1111117E`,B:`7F49494936`,C:`3E41414122`,D:`7F4141413E`,E:`7F49494941`,F:`7F09090901`,G:`3E4149497A`,H:`7F0808087F`,I:`00417F4100`,J:`2040413F01`,K:`7F08142241`,L:`7F40404040`,M:`7F020C027F`,N:`7F0408107F`,O:`3E4141413E`,P:`7F09090906`,Q:`3E4151215E`,R:`7F09192946`,S:`4649494931`,T:`01017F0101`,U:`3F4040403F`,V:`1F2040201F`,W:`3F4038403F`,X:`6314081463`,Y:`0708700807`,Z:`6151494543`},nt=async({container:n})=>{let p=await d(n,`splitflap`,{...oe,board:{fs:se,textures:[`cardT`,`atlasT`,`noiseT`]}},ae);if(!p.ok)return p.notice;let{gl:m,canvas:T,prog:nt,ubo:rt,passes:it}=p,O=rt.data,at=e(m),ot=a(m,T,it,nt,{scales:re}),k=document.createElement(`canvas`);k.width=1280,k.height=1920;let A=k.getContext(`2d`),j=new Map([[` `,ie]]),st=[],ct=!0;function lt(e,t){let n=t%_*v,r=Math.floor(t/_)*y;A.save(),A.beginPath(),A.rect(n,r,v,y),A.clip(),A.fillStyle=`#000`,A.fillRect(n,r,v,y),A.fillStyle=`#fff`,A.font=`600 ${y*.94}px "Helvetica Neue", Helvetica, Arial, "Liberation Sans", sans-serif`,A.textAlign=`center`,A.textBaseline=`alphabetic`;let i=A.measureText(e).width;A.translate(n+v/2,r+y*.835),A.scale(Math.min(.84,v*.8/Math.max(1,i)),1),A.fillText(e,0,0),A.restore(),ct=!0}A.fillStyle=`#000`,A.fillRect(0,0,k.width,k.height),[...S].forEach((e,t)=>{j.set(e,x+t),lt(e,x+t)});let ut=95-S.length;function dt(e){let t=j.get(e);if(t!==void 0)return t;if(st.length<ut)st.push(e);else{let t=st.shift();j.set(e,j.get(t)),j.delete(t),st.push(e)}let n=j.get(e)??x+S.length+st.length-1;return j.set(e,n),lt(e,n),n}let en=m.createTexture();m.bindTexture(m.TEXTURE_2D,en),f(m,`trilinear`);let tn=m.getExtension(`EXT_texture_filter_anisotropic`);tn&&m.texParameteri(m.TEXTURE_2D,tn.TEXTURE_MAX_ANISOTROPY_EXT,8);function nn(){ct=!1,m.activeTexture(m.TEXTURE0),m.bindTexture(m.TEXTURE_2D,en),m.texImage2D(m.TEXTURE_2D,0,m.R8,m.RED,m.UNSIGNED_BYTE,k),m.generateMipmap(m.TEXTURE_2D)}let M=1040,rn=new Float32Array(M*4),an=m.createTexture();m.bindTexture(m.TEXTURE_2D,an),m.texStorage2D(m.TEXTURE_2D,1,m.RGBA32F,h,ne),f(m,`nearest`);let on=new Uint16Array(M),sn=new Uint16Array(M),N=new Uint16Array(M),P=new Uint16Array(M),F=new Uint16Array(M),I=new Uint8Array(M),cn=new Float32Array(M),L=new Float32Array(M).fill(-1),R=new Float32Array(M),ln=Float32Array.from({length:M},()=>.9+.25*Math.random()),z=ee[0],B=ee[1],V=e=>Math.floor(Math.random()*e);function H(e,t=()=>0){for(let n=0;n<B;n++)for(let r=0;r<z;r++){let i=n*h+r;P[i]!==N[i]&&(N[i]=P[i],e&&(I[i]=1+V(e)),cn[i]=t(r,n))}}function U(e,t,n,r=0){e<0||e>=B||[...n].forEach((n,i)=>{t+i>=0&&t+i<z&&(P[e*h+t+i]=n===` `?0:w(dt(n),r))})}let un=e=>e.normalize(`NFD`).replace(/[\u0300-\u036f]/g,``).toUpperCase().replace(/[‘’`´]/g,`'`).replace(/[–—_]/g,`-`).replace(/\s+/g,` `).trim(),dn=new URLSearchParams(window.location.search),er=dn.get(`drop`)===`1`,tr=le.find(e=>e===dn.get(`figure`)),nr=t(ce,dn,{beats:24,seconds:15,drop:[`wide`,`wide`,`low`]}),rr=r(D,dn),W=new u,G=tr??`spectrum`,K=0,ir=0,q=!0,J=0,ar=0,or=V(4),sr=0,cr=``,Y=0,lr=V(ue.length),X=0,ur=[],dr=new Float32Array(h),Z=[],ei=rr.look,ti=ei,ni=1,ri=.5,ii=0,ai=0,Q=Math.random()*100,oi=V(de.length),si=e=>{let t=new Date(Date.now()+e*6e4);return{time:`${String(t.getHours()).padStart(2,`0`)}:${String(t.getMinutes()).padStart(2,`0`)}`,place:de[oi=(oi+1)%de.length],track:String(1+V(24)).padStart(2,`0`),state:V(et.length)}};function ci(e,t){let n=[...e],r=Math.ceil(n.length/Math.ceil(n.length/Math.max(1,Math.floor((z+1)/6)))),i=[];for(let e=0;e<n.length;e+=r)i.push(n.slice(e,e+r));let a=i.every(e=>e.length*11-1<=z)?2:1,o=Math.floor((B-i.length*8+1)/2);i.forEach((e,n)=>{let r=e.length*(5*a+1)-1,i=Math.floor((z-r)/2);e.forEach((e,r)=>{let s=tt[e]??`0000000000`;for(let e=0;e<5;e++){let c=parseInt(s.slice(e*2,e*2+2),16);for(let s=0;s<7;s++)if(c>>s&1)for(let c=0;c<a;c++){let l=i+r*(5*a+1)+e*a+c,u=o+n*8+s;l>=0&&l<z&&u>=0&&u<B&&(P[u*h+l]=w(b,t(l,s)))}}})})}let li={spectrum(){if((J+=W.step)<(W.strike>0?.03:.1)&&!q)return;let e=J;J=0,P.fill(0);for(let t=0;t<z;t++){let n=W.at((t+.5)/z)**1.6*B*1.06;dr[t]=Math.max(n,dr[t]-e*B*.35);for(let e=0;e<B;e++){let r=Math.round(c(n-e)*4),i=(B-1-e)*h+t;r?P[i]=w(r===4?b:r+1,1+Math.min(3,Math.floor(e/B*5))):e===Math.floor(dr[t])&&dr[t]>.6&&(P[i]=w(2,C))}}H(0)},rings(){let e=Math.floor(ar);if(ar+=W.step*(W.calm?.7:.15)+ +(W.strike>0),W.strike>0&&++sr%16==0&&(or=(or+1+V(3))%4),Math.floor(ar)===e&&!q)return;let t=Math.floor(ar),n=(e,t)=>{let n=Math.abs(e+.5-z/2),r=Math.abs(t+.5-B/2)*g;return or===0?Math.hypot(n,r):or===1?n*.75+r:or===2?Math.max(n,r*1.4):n+(t+.5)*g*.7},r=[1,2,3,4,0,0,C,0];for(let e=0;e<B;e++)for(let i=0;i<z;i++){let a=r[((Math.floor(n(i,e)/2.3)-t)%r.length+r.length)%r.length];P[e*h+i]=a?w(b,a):0}H(0,(e,t)=>n(e,t)*.009)},words({metadata:e}){W.strong&&Y++;let t=K-J;if(!q&&Y<4&&!(t>3.2&&W.strike>0)&&t<5)return;J=K,Y=0;let n=z>=40?6:9,r=un(`${e?.title??``} ${e?.artist??``}`).split(/[^A-Z]+/).filter(e=>e.length>1&&e.length<=n),i=[...r,...r,...ue];do cr=i[(lr+=1+V(3))%i.length];while(i.length>1&&cr===i[(lr-1)%i.length]&&Math.random()<.5);P.fill(0);let a=V(2);if(ci(cr,(e,t)=>1+Math.min(3,Math.floor(a?t/7*4:e/z*4))),z>=40)for(let e of[1,B-2])for(let t=1;t<z-1;t+=2)P[e*h+t]=w(dt(`.`),0);H(5,(e,t)=>e*.008+t*.004)},departures({metadata:e,audio:t}){W.strong&&Y++;let n=new Date().toTimeString().slice(0,8),r=Y>=8||W.calm&&K-J>5,i=B-6;q||ur.length!==i?ur=Array.from({length:i},(e,t)=>si(t*4+1)):r&&(ur.shift(),ur.push(si(i*4))),(r||q)&&(Y=0,J=K),P.fill(0);let a=z<40;U(0,1,a?`DEPARTURES`:`DEPARTURES   VOLTVIZ`,C),U(0,z-9,n);let o=un(e?.title??``),s=un(e?.artist??``);U(2,1,(o||`NOW PLAYING`).slice(0,z-2),4),U(3,1,(s||`LIVE AUDIO`).slice(0,z-(a?2:12)),0);let c=t.beat.confidence>.3?Math.round(t.beat.tempo):0;a||U(3,z-8,c?`${String(c).padStart(3)} BPM`:``,0),ur.forEach((e,t)=>{let[n,r]=et[(e.state+Math.max(0,5-t))%et.length];U(5+t,1,e.time,0),U(5+t,7,e.place,t?0:4),a?U(5+t,z-3,e.track,r):(U(5+t,21,e.track,0),U(5+t,27,n,r))});let l=Math.round(W.level*(z-2));for(let e=0;e<z-2;e++)e<l&&(P[(B-1)*h+1+e]=w(3,1+Math.min(3,Math.floor(e/z*5))));H(r||q?5:0,(e,t)=>r||q?e*.01+t*.03:0)}};function ui(){let e=W.dropAge<.5?1:W.dropAge<1.25?2:3;if(e!==X){if(X=e,e===1)P.fill(0),F.fill(0),I.fill(0),H(0,(e,t)=>.2-.2*Math.hypot((e/z-.5)*1.4,t/B-.5));else if(e===2){for(let e=0;e<B;e++)for(let t=0;t<z;t++)P[e*h+t]=w(b,1+V(5));H(0,(e,t)=>Math.hypot(e-z/2,(t-B/2)*g)*.006),Z.push({x:z/2,y:B*g/2,r:0,power:1.6,ink:C,flips:0,side:1})}else{P.fill(0),ci(`DROP`,e=>(e+40)%4==0?C:4);for(let e=0;e<B;e++)for(let t=0;t<z;t++)P[e*h+t]||(P[e*h+t]=(t+e)%2?0:w(3,1));H(2,(e,t)=>Math.hypot(e-z/2,(t-B/2)*g)*.008)}}}function di(){let[e,t]=T.width>=T.height*.95?ee:te;(e!==z||t!==B)&&(z=e,B=t,q=!0,on.fill(0),sn.fill(0),N.fill(0),F.fill(0),I.fill(0),L.fill(-1))}function ea(){let e=W,t=z,n=B*g;if(e.strike>0){ii++;let r=G===`rings`||ii%4==1;Z.push({x:r?t/2:t*(.15+.7*Math.random()),y:r?n/2:n*(.2+.6*Math.random()),r:0,power:.25+.75*e.strike**.6,ink:ii%2?4:1,side:ii%2?1:-1,flips:G===`rings`?0:G===`spectrum`?.22:G===`words`?.45:.3}),Z.length>6&&Z.shift()}for(let t=Z.length-1;t>=0;t--){let n=Z[t],r=n.r;n.r+=e.step*34;let i=Math.exp(-n.r/17)*n.power;if(i<.02)Z.splice(t,1);else for(let e=0;e<B;e++)for(let t=0;t<z;t++){let a=Math.hypot(t+.5-n.x,(e+.5)*g-n.y);if(a<r||a>=n.r)continue;let o=e*h+t;i>Math.abs(R[o])&&(R[o]=i*n.side),L[o]<0&&Math.random()<n.flips*(.25+i)&&(F[o]=w(b,n.ink))}}if(e.snap>.15){let e=V(B),t=Math.random()<.5;for(let n=0;n<z;n++){let r=e*h+n;Math.random()<.8&&(F[r]=w(b,C),cn[r]=Math.max(cn[r],(t?n:z-n)*.007))}}if(e.tick>.1)for(let t=0;t<9;t++){let n=V(B)*h+V(z);G===`departures`||G===`words`?(N[n]||Math.random()<.3)&&(I[n]=2):F[n]=w(x+V(S.length),0),R[n]=Math.max(Math.abs(R[n]),.35*e.tick)*(t%2?1:-1)}}function ta(e){let t=Math.exp(-e/.15);for(let n=0;n<B;n++)for(let r=0;r<z;r++){let i=n*h+r;if(R[i]*=t,L[i]>=0&&(L[i]+=e/.088*ln[i],L[i]>=1&&(on[i]=sn[i],L[i]=-1)),L[i]<0){if(cn[i]>0)cn[i]-=e;else{let e=-1;F[i]?(e=F[i],F[i]=0):I[i]?(I[i]--,e=w(x+V(S.length),N[i]>>7)):on[i]!==N[i]&&(e=N[i]),e>=0&&e!==on[i]&&(sn[i]=e,L[i]=0)}}rn.set([on[i],sn[i],L[i]<0?-1:L[i]**1.45*Math.PI,R[i]],i*4)}}let $=(e,t,n,r,i,a=0)=>{O.set([t,n,r,i],E[e]+a*4)};return p.instance({camera:nr.views,resize(e,t,n){ot.resize(e,t,n),di()},frame(e){let{audio:t,settings:n,dt:r,time:a}=e,c=W;ot.adapt(r,a),c.update(t,r,n.sensitivity,n.speed,er),nr.advance(c);let u=nr.shot;if(c.dropped&&(ei=ti,rr.next(),ti=rr.look,ni=0,X=0),ni=Math.min(1,ni+c.step/.8),K+=c.step,c.strong&&ir++,c.dropAge<3.2?ui():(X&&(X=0,q=!0),!tr&&(ir>=32&&c.strong||K>18)&&(G=le[(le.indexOf(G)+1)%le.length],q=!0),ai=c.level<.05?ai+r:0,!tr&&G===`spectrum`&&ai>1.2&&(G=`departures`,q=!0),q&&(K=ir=J=Y=0,dr.fill(0)),li[G](e),q=!1,ea()),X)for(let e=0;e<Z.length;e++){let t=Z[e];t.r+=c.step*30;for(let e=0;e<B;e++)for(let n=0;n<z;n++){let r=Math.hypot(n+.5-t.x,(e+.5)*g-t.y)-t.r;r<0&&r>-2.5&&(R[e*h+n]=t.power*.8)}}ta(Math.min(c.step,.1)),Q+=c.step*(.16+.1*c.level);let d=T.width/T.height,f=z/2,p=B*g/2,ee=(u.pan??0)*Math.sin(Q),te=(u.pan??0)*.6*Math.sin(Q*.71+1),re=[(u.eye[0]+ee)*f,(u.eye[1]+te)*p,u.eye[2]],_=u.span&&u.span<12?.9:.25,v=[(u.aim[0]+ee*_)*f,(u.aim[1]+te*_)*p,0],y=Math.hypot(re[0]-v[0],re[1]-v[1],re[2]),ie=u.span?(d>=1?Math.max(d,1.5):d*1.7)*y/(u.span/2):Math.min(y/(p+1.6),d*y/(f+2.4)),b=n.scale<1?n.scale:1+(n.scale-1)*.6;i(O,E,{eye:re,aim:v,focal:ie*b*(1+.008*c.kick),roll:(u.roll??0)+.012*Math.sin(Q*.6)});let x=c.dropAge<3?l(c.dropAge/.15)*(1-l((c.dropAge-.5)/.1)):0;ri+=(.62+.45*c.level+.35*c.pulse-ri)*(1-Math.exp(-r/.05));let S=ri*(1-.93*x),C=l(ni),w=e=>o(ei[e].map((t,n)=>s(t,ti[e][n],C)),n.hueShift),ae=w(`a`),oe=w(`b`),se=c.kick**.6;$(`res`,T.width,T.height,d,a%1e3),O.set([...ae,1.14+.34*se*(1-x)],E.colA),O.set([...oe,.13+.05*c.pulse],E.colB),$(`lens`,y,u.aperture??0,.03+.05*c.pulse,.03),$(`fx`,0,0,1,0),$(`jit`,0,0,0,a%61),$(`grid`,z,B,.35+.9*c.level,.13+.26*S+.44*se*(1-x));let D=Q*1.3;$(`lamp`,f*.7*Math.sin(D),p+5,11,(.6+.6*se)*S),$(`lamp`,-f*(.75+.35*Math.sin(D*.8+2)),p*Math.cos(D*.6),7,.75*S+.8*se,1),$(`lamp`,f*(.75+.35*Math.sin(D*.7)),-p*Math.cos(D*.5),7,.75*S+.6*c.snare,2),O.set([...w(`paper`).map(e=>e*.85),1],E.ink);for(let e=0;e<4;e++)O.set([...oe.map((t,n)=>s(t,ae[n],e/3)*(e%3?.9:1)),1],E.ink+(e+1)*4);O.set([...w(`hot`),1],E.ink+20),rt.upload(),ct&&nn(),m.activeTexture(m.TEXTURE0),m.bindTexture(m.TEXTURE_2D,an),m.texSubImage2D(m.TEXTURE_2D,0,0,0,h,ne,m.RGBA,m.FLOAT,rn),it.draw(ot.pic,nt.board,[an,en,at]),ot.finish(!!u.aperture)},dispose(){ot.dispose();for(let e of[an,en,at])m.deleteTexture(e)}})};m(`figure`,`Board`,le),m(`look`,`Look`,Object.keys(D));export{nt as default};