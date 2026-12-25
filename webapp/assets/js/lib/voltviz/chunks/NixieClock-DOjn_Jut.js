import{a as e,n as t,o as n}from"./cinema-CYfDaXch.js";import{a as r}from"./film-qzTn23sL.js";import{a as i,i as a,o,t as s}from"./score-DsLvD03Q.js";import{a as c,c as l,i as u,l as d,n as f,o as p,r as m,s as h,t as g}from"./walnut-CpnA6A9y.js";import{a as _,i as v,n as y,r as b,t as x}from"./webgl2-dIQP40bx.js";import{t as S}from"./options-B0yfKLTx.js";var C=[`clock`,`bars`,`scope`,`eye`,`plasma`,`letters`,`coil`],ee=e=>C.includes(e),te=[[[1,.31,.065],[1,.135,.013],[.2,.16,1]],[[.8,.62,1],[.4,.14,1],[.2,.3,1]]],w={plasma:1},ne=e=>w[C[e]]??0,re=e=>e===`letters`||e===`scope`,T=`abcdefgGhijklm`,E={A:`abcefgG`,B:`abcdGil`,C:`adef`,D:`abcdil`,E:`adefgG`,F:`aefgG`,G:`acdefG`,H:`bcefgG`,I:`adil`,J:`bcde`,K:`efgjm`,L:`def`,M:`bcefhj`,N:`bcefhm`,O:`abcdef`,P:`abefgG`,Q:`abcdefm`,R:`abefgGm`,S:`acdfgG`,T:`ail`,U:`bcdef`,V:`efkj`,W:`bcefkm`,X:`hjkm`,Y:`hjl`,Z:`adjk`,0:`abcdefjk`,1:`bcj`,2:`abdegG`,3:`abcdG`,4:`bcfgG`,5:`adfgm`,6:`acdefgG`,7:`abc`,8:`abcdefgG`,9:`abcdfgG`,"-":`gG`,"+":`gGil`,"/":`jk`,"&":`adehjkm`,"'":`j`,"?":`abGl`,"!":`il`,"*":`gGhijklm`},ie=e=>[...E[e]??``].reduce((e,t)=>e|1<<T.indexOf(t),0),D=(e=``)=>[...e.replace(/ß/g,`ss`).replace(/[Øø]/g,`o`).replace(/[Ææ]/g,`ae`).replace(/[‘’`]/g,`'`).replace(/[–—]/g,`-`).normalize(`NFD`).toUpperCase()].map(e=>E[e]?e:/\p{M}/u.test(e)?``:` `).join(``).replace(/ +/g,` `).trim();function ae(e,t){let n=e=>/[A-Z0-9]/.test(e)?e:``,r=n(D(e?.title?.replace(/\.(mp3|wav|flac|ogg|opus|m4a|aac|aiff?|wma|webm|mp4)$/i,``))),i=n(D(e?.artist));if(r||i)return[r,i].filter(Boolean).join(` - `);let a=Math.round(t);return a>0?`${a}${a>99?``:` `}BPM`:``}var O=3,k=(e,t,n)=>Math.max(0,n-O)%(e.length+t),oe=(e,t,n)=>e.length<=t||k(e,t,n)>=e.length;function se(e,t,n){if(e.length<=t)return e.padStart(Math.floor((t+e.length)/2)).padEnd(t);let r=k(e,t,n);return(e+` `.repeat(t)+e).slice(r,r+t)}var A=class{constructor(e=Math.random){this.random=e,this.design=`clock`,this.held=null,this.age=0,this.beats=0,this.since=0,this.deck=[],this.song=``}update(e,t,n,r=!0){let i=this.design;this.age+=e.step,e.strong&&this.beats++;let a=n!==``&&n!==this.song;if(this.song=n,this.held)this.go(this.held);else if(a)this.go(`letters`,!0);else if(this.design===`letters`&&!t)this.go(this.next(t));else if(e.dropped&&this.design!==`letters`)this.go(this.pick([`plasma`,`bars`,`coil`],t));else{let n=this.design===`clock`?14:this.design===`letters`?6:18;(this.design!==`letters`||r)&&(this.age>n||this.age>9&&this.beats>=16&&e.strong)&&this.go(this.next(t))}return this.design!==i}go(e,t=!1){(e!==this.design||t)&&(this.since=e===`clock`?0:this.since+1,this.design=e,this.age=this.beats=0)}next(e){return this.since>=2?`clock`:this.pick(null,e)}pick(e,t){let n=n=>n!==this.design&&(n!==`letters`||t!==``)&&(!e||e.includes(n)),r=this.deck.findIndex(n);return r<0&&(this.deck=C.filter(e=>e!==`clock`).map(e=>[this.random(),e]).sort((e,t)=>e[0]-t[0]).map(e=>e[1]),r=this.deck.findIndex(n)),this.deck.splice(r,1)[0]}},j=6,M=class{constructor(){this.data=new Float32Array(1536),this.churn=0,this.steps=0,this.beat=0,this.stride=0,this.lead=0,this.quiet=0,this.bars=new d(24,.1),this.tubes=new d(6,.16),this.bolts=new d(18,.1),this.pulses=Array.from({length:j},()=>({age:9,power:0})),this.raw=new Float32Array(256)}rewind(){this.steps=this.stride=0}update(e,t,n,r){let{data:i,raw:o}=this,s=(e,t)=>e*256+t;this.churn=(this.churn+t.step*(.8+1.4*t.level+2.5*t.kick))%1e3,this.bars.update(t,n*4,r),this.tubes.update(t,n,r),this.bolts.update(t,n*3,r),this.bars.value.forEach((e,n)=>{i[s(1,n)]=e,i[s(2,n)]=Math.max(e,i[s(2,n)]-t.step*.32)}),i.set(this.tubes.value,s(3,0)),i.set(this.bolts.value,s(4,0));let{period:c,phase:l,confidence:u}=e.beat,d=c>0&&u>=.3,f=Math.floor(this.beat);this.beat+=r/(d?c:.75),d&&(this.beat+=(((l-this.beat)%1+1.5)%1-.5)*(1-Math.exp(-r/.25))),this.quiet+=r;let p=this.quiet>.9&&Math.floor(this.beat)!==f;if(t.strike>.15||p){let e=this.pulses.reduce((e,t)=>t.age>e.age?t:e);e.age=0,e.power=p?.3:.45+.55*t.strike,p||(this.quiet=0)}this.pulses.forEach((e,n)=>{e.age+=t.step,i[s(5,n*2)]=e.age,i[s(5,n*2+1)]=e.power});let m=d?c/2:.33;for(;m<.26;)m*=2;for(;m>.46;)m/=2;this.stride+=r/m,this.steps=Math.floor(this.stride);let h=e.waveformFloat({fftSize:2048,smoothing:0}),g=0,_=.05;for(let e=1;e<h.length/3;e++)if(h[e-1]<0&&h[e]>=0){g=e;break}for(let e=0;e<256;e++){let t=0;for(let n=-8;n<=8;n++)t+=h[a(g+Math.round(e*4.5)+n,0,h.length-1)]*(9-Math.abs(n))/81;o[e]=t,_=Math.max(_,Math.abs(t))}this.lead=Math.max(_,this.lead*Math.exp(-r/.6));let v=(.25+.7*Math.min(1,t.level*1.2))/this.lead,y=1-Math.exp(-r/.03);for(let e=0;e<256;e++)i[e]+=(o[e]*v-i[e])*y}},ce={w:192,h:280},N=`vec2(1.7, 2.465)`,P=`
vec3 design(float cell, vec2 q) {
  const vec2 H = ${N};
  vec2 c = clamp(q, -H + 0.012, H - 0.012);
  vec3 v = textureLod(designT, vec2((c.x / H.x * 0.5 + 0.5 + cell) / 6.0, c.y / H.y * 0.5 + 0.5), 0.0).rgb;
  return v + vec3(vec2(length(q - c)), 0.0);
}
`,le=e=>x+e+`
uniform sampler2D dataT;
const vec2 H = ${N};
float lit = 4.0, metal = 4.0;
vec2 sum = vec2(0.0);

float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float seg(vec2 p, vec2 a, vec2 b) { vec2 e = b - a, g = p - a; return length(g - e * clamp(dot(g, e) / dot(e, e), 0.0, 1.0)); }
float data(int x, int row) { return texelFetch(dataT, ivec2(x, row), 0).r; }
float wave(float x) { return 1.7 * textureLod(dataT, vec2(x / 24.0 + 0.5, ${(.5/6).toFixed(5)}), 0.0).r; }
float ellipse(vec2 p, vec2 r) { float k = length(p / r), g = length(p / (r * r)); return abs(k * (k - 1.0) / max(g, 1e-4)); }

/** One more thing that burns; where two meet, the strength runs from one into the other. */
void burn(float d, float amp) {
  float w = exp(-9.0 * max(d, 0.0));
  lit = min(lit, d);
  sum += vec2(amp * w, w);
}

float bolt(float v, float k, float cell) {
  float t = u.play.x, env = pow(max(sin(3.14159 * clamp(v, 0.0, 1.0)), 0.0), 0.55);
  float a = vnoise(vec2(v * 2.6 - t * 1.3, k * 9.1 + cell * 31.0 + t * 0.9)) - 0.5, b = vnoise(vec2(v * 9.0 + t * 2.1, k * 5.3 + cell * 17.0 + t * 2.3)) - 0.5;
  float c = vnoise(vec2(v * 26.0, k * 3.7 + cell * 7.0 + t * 6.0)) - 0.5;
  return env * (1.25 * a + 0.24 * b + 0.085 * c + (k - 1.0) * 0.44);
}

void main() {
  float cell = floor(vUv.x * 6.0);
  int ci = int(cell), mode = int(u.cells[ci].y + 0.5);
  vec2 q = (vec2(fract(vUv.x * 6.0), vUv.y) * 2.0 - 1.0) * H;

  if (mode == 1) { // bars: four rods, burning up to the level of their band
    float k = clamp(floor(q.x / 0.52 + 2.0), 0.0, 3.0), x = (k - 1.5) * 0.52;
    int n = ci * 4 + int(k);
    float level = data(n, 1), peak = data(n, 2);
    metal = seg(q, vec2(x, -2.02), vec2(x, 1.98));
    burn(seg(q, vec2(x, -2.0), vec2(x, -1.95 + 3.8 * level)), 0.75 + 0.35 * level);
    burn(length(q - vec2(x, -1.9 + 3.8 * peak)), 0.9);
  } else if (mode == 2) { // scope: one wave through the whole row
    const float D = 0.045;
    float x = u.cells[ci].x + q.x, d = 4.0;
    vec2 a = vec2(-8.0 * D, wave(x - 8.0 * D));
    for (int i = -7; i <= 8; i++) { vec2 b = vec2(float(i) * D, wave(x + float(i) * D)); d = min(d, seg(vec2(0.0, q.y), a, b)); a = b; }
    burn(max(d, abs(q.x) - 1.12), 1.05);
    for (float y = -1.7; y < 2.0; y += 1.7) metal = min(metal, seg(q, vec2(-1.12, y), vec2(1.12, y)));
  } else if (mode == 3) { // eye: the shadow closes with the level
    float r = length(q), a = abs(atan(q.x, -q.y)), open = mix(1.75, 0.02, data(ci, 3));
    burn(max(max(r - 0.98, 0.33 - r), r * sin(clamp(open - a, -1.57, 1.57))), (0.22 + 0.34 * smoothstep(0.98, 0.30, r)) * (0.80 + 0.40 * vnoise(vec2(atan(q.x, q.y) * 16.0, 3.0))));
    metal = min(abs(r - 1.05), max(r - 0.27, 0.0));
  } else if (mode == 4) { // plasma: three bolts between two balls
    float v = (q.y + 1.72) / 3.44;
    for (float k = 0.0; k < 3.0; k++) {
      float x = bolt(v, k, cell), s = (bolt(v + 0.01, k, cell) - x) / 0.0344, power = data(ci * 3 + int(k), 4);
      float d = abs(q.x - x) / sqrt(1.0 + s * s) + 0.045 + 0.06 * (1.0 - power);
      burn(length(vec2(d, max(abs(q.y) - 1.72, 0.0))), 0.25 + 1.5 * power);
    }
    metal = length(vec2(q.x, abs(q.y) - 1.86)) - 0.13;
  } else if (mode == 5) { // letters
    int bits = int(u.cells[ci].z + 0.5);
    const float X = 0.80, Y = 1.72, G = 0.09;
    const vec4 L[14] = vec4[14](
      vec4(-X + G, Y, X - G, Y), vec4(X, Y - G, X, G), vec4(X, -G, X, -Y + G), vec4(-X + G, -Y, X - G, -Y), vec4(-X, -Y + G, -X, -G), vec4(-X, G, -X, Y - G), vec4(-X + G, 0.0, -G, 0.0), vec4(G, 0.0, X - G, 0.0),
      vec4(-X + 0.17, Y - 0.2, -0.12, 0.2), vec4(0.0, Y - 0.12, 0.0, G), vec4(X - 0.17, Y - 0.2, 0.12, 0.2), vec4(-0.12, -0.2, -X + 0.17, -Y + 0.2), vec4(0.0, -G, 0.0, -Y + 0.12), vec4(0.12, -0.2, X - 0.17, -Y + 0.2));
    for (int i = 0; i < 14; i++) {
      float d = seg(q, L[i].xy, L[i].zw);
      metal = min(metal, d);
      if ((bits >> i & 1) == 1) burn(d, 1.0);
    }
  } else if (mode == 6) { // coil: a stack of rings; every kick runs up through it
    float n = clamp(floor(q.y / 0.60 + 0.5), -3.0, 3.0);
    for (float k = max(n - 1.0, -3.0); k <= min(n + 1.0, 3.0); k++) {
      vec2 p = q - vec2(0.0, k * 0.60);
      float d = ellipse(p, vec2(0.90, 0.17)), h = (k + 3.0) / 6.0, power = 0.04 + 0.30 * sq(data(ci, 3)) * smoothstep(0.55, 0.0, h);
      for (int i = 0; i < ${j}; i++) {
        // from the middle of the row outwards
        float age = data(i * 2, 5) - 0.035 * abs(cell - 0.5 * (u.play.y - 1.0)), at = age / 0.62;
        power += 1.25 * data(i * 2 + 1, 5) * step(0.0, age) * exp(-sq((h - at) / (at > h ? 0.20 : 0.09))) * smoothstep(1.7, 0.9, at);
      }
      metal = min(metal, d);
      burn(d, power * (p.y < 0.0 ? 1.0 : 0.38));
    }
  }
  fragColor = vec4(min(lit, 4.0), min(metal, 4.0), sum.x / max(sum.y, 1e-20), 1.0);
}
`,F=[1,2,6,7,5,0,4,9,8,3],I=(...e)=>e.map(e=>({x:e,colon:Math.abs(e)===4.3||e===0})),ue={tubes:I(-10.45,-7,-4.3,-1.72,1.72,4.3,7,10.45),half:13.1},de={tubes:I(-6.02,-2.58,0,2.58,6.02),half:8.6},L=ue.tubes.length,R=(e,t,n,r,i,a)=>{let o=Math.max(6,Math.round(Math.abs(a-i)/9));return Array.from({length:o+1},(s,c)=>{let l=(i+(a-i)*c/o)*Math.PI/180;return[e+n*Math.cos(l),t+r*Math.sin(l)]})},z=(e,t,n,r)=>Array.from({length:13},(i,a)=>{let o=a/12,s=1-o,c=[s*s*s,3*s*s*o,3*s*o*o,o*o*o];return[0,1].map(i=>e[i]*c[0]+t[i]*c[1]+n[i]*c[2]+r[i]*c[3])}),B=[R(0,-.86,1,1.02,0,360),z([-1,-.86],[-1,.55],[-.45,1.45],[.62,1.88])],V=[[R(0,0,1,1.88,0,360)],[[[0,-1.88],[0,1.88]]],[[...R(0,.93,.95,.95,165,-20),...z([.893,.605],[.6,-.25],[-.75,-1],[-.98,-1.88]),[.98,-1.88]]],[[...R(0,.98,.88,.9,155,-90),...R(0,-.9,1,.98,90,-155)]],[[[.98,-.72],[-1,-.72],[.42,1.88],[.42,-1.88]]],[[[.82,1.88],[-.72,1.88],[-.86,.02],...R(-.02,-.84,1.02,1.04,126,-150)]],B,[[[-.98,1.88],[.98,1.88],...z([.98,1.88],[.3,.7],[-.2,-.5],[-.26,-1.88])]],[R(0,.98,.86,.9,0,360),R(0,-.9,1,.98,0,360)],B.map(e=>e.map(([e,t])=>[-e,-t]))],H=208,U=302,W=1.7,G=2.465;function et(){let e=new Float32Array(2080*U);return F.forEach((t,n)=>{let r=[];for(let e of V[t])for(let t=1;t<e.length;t++){let[n,i]=e[t-1],a=e[t][0]-n,o=e[t][1]-i,s=a*a+o*o;s>1e-9&&r.push(n,i,a,o,1/s)}for(let t=0;t<U;t++)for(let i=0;i<H;i++){let a=((i+.5)/H*2-1)*W,o=((t+.5)/U*2-1)*G,s=1e9;for(let e=0;e<r.length;e+=5){let t=a-r[e],n=o-r[e+1],i=r[e+2],c=r[e+3],l=Math.min(1,Math.max(0,(t*i+n*c)*r[e+4])),u=t-i*l,d=n-c*l;s=Math.min(s,u*u+d*d)}e[(t*10+n)*H+i]=Math.sqrt(s)}}),e}var{glsl:K,offset:q,floats:tt,film:nt}=n({...p,clock:1,tube:L,lamp:L,state:L,neon:3*te.length,cells:6,play:1,led:1,...m,wood:2}),J=e=>e.toFixed(4),rt=x+K+`
uniform sampler2D fieldT, woodT, noiseT, designT;
const float R = 1.5, WALL = 0.10, NECK = 5.95, DOME = 1.0;  // the glass
const float CAGE = 1.27, CY = ${J(3.55)}, WIRE = ${J(.027)}, Z0 = ${J(.54)}, DZ = ${J(.115)};
const float LOW = 1.30, HIGH = 5.72, BAND = 0.10;                         // the ceramic discs
const float BH = ${J(1.75)}, BD = ${J(2.75)}, TABLE = ${J(-2.07)}, ROUND = 0.22;
const float NONE = 1e5;

float box2(vec2 p, vec2 h) { vec2 q = abs(p) - h; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0); }

// the tube that a ray is in: its filling, and the design in it
vec3 HOT, GLOW, VAPOUR;
float cell = 0.0, there = 1.0;
bool drawn = false;
void enter(int i) {
  int g = int(u.state[i].z) * 3;
  HOT = u.neon[g].rgb; GLOW = u.neon[g + 1].rgb; VAPOUR = u.neon[g + 2].rgb;
  drawn = u.state[i].x > 0.5; there = u.state[i].y; cell = u.state[i].w;
}
${P}
/** Distance to the line of the n-th numeral of the stack; q is measured from its middle. */
float numeral(float n, vec2 q) {
  const vec2 H = vec2(${J(W)}, ${J(G)});
  vec2 c = clamp(q, -H + 0.012, H - 0.012);
  return textureLod(fieldT, vec2((c.x / H.x * 0.5 + 0.5 + n) * 0.1, c.y / H.y * 0.5 + 0.5), 0.0).r + length(q - c);
}

/** What burns in this tube, the n-th numeral or a design: the distance to it and its strength. */
vec2 burning(float n, vec2 q) { return drawn ? design(cell, q).rb : vec2(numeral(n, q), 1.0); }
float metal(float n, vec2 q) { return drawn ? design(cell, q).g : numeral(n, q); }

// --- the room: a tall window at the left, a warm lamp behind at the right, lights far away -------

vec3 room(vec3 r, float soft) {
  const vec3 W = vec3(-0.9263, 0.3208, 0.1969), X = vec3(0.2079, 0.0, 0.9781), Y = vec3(0.3138, 0.9471, -0.0667);
  float w = dot(r, W);
  vec2 q = vec2(dot(r, X), dot(r, Y)) / max(w, 0.02);
  float pane = max(abs(q.x) - 0.25, abs(q.y - 0.05) - 0.62);
  float bars = min(abs(q.x), min(abs(q.y - 0.24), abs(q.y + 0.16))) - 0.012;
  float window = smoothstep(0.02, 0.30, w) * smoothstep(soft, -soft, pane) * mix(smoothstep(-soft, soft, bars), 0.92, sat(soft * 9.0));
  // a tall paper lamp, outside the picture
  vec2 l = vec2(atan(r.x, r.z) - 1.72, r.y - 0.25);
  float lamp = smoothstep(soft, -soft, max(abs(l.x) - 0.07, abs(l.y) - 0.42));
  vec3 c = vec3(0.60, 0.80, 1.0) * window * (0.8 + 0.5 * q.y) * 1.9 + vec3(1.0, 0.60, 0.30) * lamp * 0.95;
  c += mix(vec3(0.0042, 0.0032, 0.0030), vec3(0.030, 0.029, 0.032), sat(0.35 + 0.75 * r.y));
  c += vec3(0.105, 0.072, 0.046) * pow(sat(dot(r, vec3(0.42, 0.86, 0.29))), 7.0) + vec3(0.040, 0.050, 0.064) * pow(sat(dot(r, vec3(-0.58, 0.80, 0.12))), 10.0);
  // the strips in the wall behind the clock
  float back = smoothstep(-0.25, -0.70, r.z), e1 = abs(r.y - 0.17) - 0.012, e2 = abs(r.y - 0.03) - 0.012;
  return c * u.clock.z + u.strip.rgb * u.strip.w * back * (smoothstep(soft + 0.02, 0.0, e1) + smoothstep(soft + 0.02, 0.0, e2)) * 0.45 * sat(1.0 - soft * 5.0) * 0.3;
}

${c(`strips`)}
// --- the light of the tubes on everything around them ---------------------------------------------

vec3 warm(vec3 p, vec3 n) {
  vec3 sum = vec3(0.0);
  float led = 0.0;
  for (int i = 0; i < int(u.clock.x); i++) {
    float power = u.lamp[i].x + u.lamp[i].y;
    // a column of light: from the nearest part of it as well as from its middle
    vec3 l = vec3(u.tube[i].x, clamp(p.y + 0.6, 2.2, 5.0), 0.0) - p;
    float d2 = dot(l, l), big = u.tube[i].y > 0.5 ? 0.12 : 1.0;
    int gas = int(u.state[i].z) * 3;
    sum += mix(u.neon[gas + 1].rgb, u.neon[gas].rgb, 0.55) * power * big * sat(0.22 + 0.78 * dot(n, l) * inversesqrt(d2)) / (d2 + 2.0);
    vec2 g = p.xz - vec2(u.tube[i].x, 0.0);
    led += u.lamp[i].w * big * exp(-1.1 * max(length(g) - 1.6, 0.0)) * sat(0.3 + n.y);
  }
  return sum + u.led.rgb * led * 0.12;
}

/** The tubes as a surface mirrors them; the numerals blur with the roughness and the distance. */
vec3 mirrored(vec3 p, vec3 r, float rough) {
  vec3 c = vec3(0.0);
  if (r.z > -0.02) return c;
  float t = -p.z / r.z;
  if (t < 0.0) return c;
  vec3 q = p + r * t;
  float w = 0.09 + rough * t;
  for (int i = 0; i < int(u.clock.x); i++) {
    if (u.tube[i].y > 0.5 || abs(q.x - u.tube[i].x) > 1.8 + 3.0 * w) continue;
    enter(i);
    vec2 b = burning(u.tube[i].z, q.xy - vec2(u.tube[i].x, CY));
    float d = b.x;
    c += GLOW * b.y * u.lamp[i].x * exp(-sq(max(d - 0.05, 0.0) / w)) * 0.16 / w * 0.9;
  }
  return min(c, vec3(3.0));
}

// --- the wood, the brass and the table -------------------------------------------------------------

float block(vec3 p) {
  vec3 q = abs(p + vec3(0.0, 0.5 * BH, 0.0)) - vec3(u.clock.y, 0.5 * BH, BD) + ROUND;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - ROUND;
}
/** A turned brass collar: a flange on the wood and a ring around the glass. */
float collar(vec2 q) {
  float flange = box2(q - vec2(1.76, 0.0), vec2(0.20, 0.075)) - 0.035;
  float ring = box2(q - vec2(1.635, 0.2), vec2(0.035, 0.22)) - 0.045;
  float k = sat(0.5 + 0.5 * (ring - flange) / 0.10);
  return mix(ring, flange, k) - 0.10 * k * (1.0 - k);
}
float small(int i) { return u.tube[i].y > 0.5 ? 0.36 : 1.0; }

/** What a ray meets apart from the tubes: x the distance, y 0 nothing, 1 block, 2 collar, 3 foot, 4 table. */
vec2 solid(vec3 o, vec3 d, out int which) {
  vec2 hit = vec2(NONE, 0.0);
  which = 0;
  if (d.y < -1e-4) {
    float t = (TABLE - o.y) / d.y;
    if (t > 1e-3 && o.z + d.z * t > SLATZ) hit = vec2(t, 4.0);
  }
  vec3 inv = 1.0 / d, mid = vec3(0.0, -0.5 * BH, 0.0), h = vec3(u.clock.y, 0.5 * BH, BD);
  vec3 a = (mid - o) * inv, b = abs(inv) * h, near = a - b, far = a + b;
  float tn = max(near.x, max(near.y, near.z)), tf = min(far.x, min(far.y, far.z));
  if (tn < tf && tn > 0.0 && tn < hit.x) {
    float t = tn;
    for (int i = 0; i < 9 && t < tf; i++) {
      float s = block(o + d * t);
      if (s < 0.0015) { hit = vec2(t, 1.0); break; }
      t += s;
    }
  }
  // the row of collars: only those between the points where the ray enters and leaves it
  vec2 row = (vec2(2.0, -2.0) - o.z) * inv.z, lid = (vec2(0.48, 0.0) - o.y) * inv.y;
  row = vec2(max(min(row.x, row.y), min(lid.x, lid.y)), min(max(row.x, row.y), max(lid.x, lid.y)));
  vec2 span = o.x + d.x * row;
  if (row.x < row.y && row.y > 0.0 && row.x < hit.x) for (int i = 0; i < int(u.clock.x); i++) {
    if (u.tube[i].x < min(span.x, span.y) - 2.0 || u.tube[i].x > max(span.x, span.y) + 2.0) continue;
    float s = small(i), r = 2.0 * s, top = 0.48 * s;
    vec3 q = o - vec3(u.tube[i].x, 0.0, 0.0);
    float A = dot(d.xz, d.xz), B = dot(q.xz, d.xz), C = dot(q.xz, q.xz) - r * r, D = B * B - A * C;
    if (D < 0.0) continue;
    D = sqrt(D);
    float t0 = (-B - D) / A, t1 = (-B + D) / A, ta = (top - q.y) * inv.y, tb = -q.y * inv.y;
    t0 = max(t0, min(ta, tb)); t1 = min(t1, max(ta, tb));
    if (t0 > t1 || t0 < 0.0 || t0 > hit.x) continue;
    for (int k = 0; k < 14 && t0 < t1; k++) {
      vec3 p = (q + d * t0) / s;
      float e = collar(vec2(length(p.xz), p.y)) * s;
      if (e < 0.002) { if (t0 < hit.x) { hit = vec2(t0, 2.0); which = i; } break; }
      t0 += e;
    }
  }
  for (int i = 0; i < 2; i++) {
    vec2 q = o.xz - vec2((i == 0 ? -1.0 : 1.0) * (u.clock.y - 1.6), BD - 1.0);
    float A = dot(d.xz, d.xz), B = dot(q, d.xz), D = B * B - A * (dot(q, q) - 0.3);
    if (D < 0.0) continue;
    float t = (-B - sqrt(D)) / A, y = o.y + d.y * t;
    if (t > 0.0 && t < hit.x && y < -BH && y > TABLE) { hit = vec2(t, 3.0); which = i; }
  }
  return hit;
}

vec3 brass(vec3 p, vec3 n, vec3 v, float brushed) {
  // a thin patina where nobody polishes it
  vec4 age = texture(noiseT, p.xz * 0.19 + p.y * 0.31);
  float dull = smoothstep(0.45, 0.95, age.r * 0.7 + age.g * 0.3);
  vec3 r = reflect(v, n), f0 = mix(vec3(0.92, 0.66, 0.31), vec3(0.50, 0.29, 0.13), 0.55 * dull);
  vec3 c = room(r, 0.05 + 0.16 * dull) * 1.25 + warm(p, r) * 0.42 + mirrored(p, r, 0.12) * 0.5;
  // what it mirrors of the dark wood and of the rows of tubes
  c *= 0.45 + 0.55 * smoothstep(-0.35, 0.15, r.y);
  return f0 * c * (0.65 + 0.7 * brushed);
}

vec3 grain(vec2 at, vec4 tint, vec2 dx, vec2 dy, out float shine) {
  vec4 w = textureGrad(woodT, at, dx, dy);
  vec3 c = w.rgb * w.rgb;
  shine = w.a;
  return tint.rgb * mix(vec3(dot(c, vec3(0.4, 0.4, 0.2))) * 3.2 + 0.25, c * 4.0, tint.w);
}

vec3 lacquer(vec3 p, vec3 n, vec3 v, vec3 body, float shine, float open, float px) {
  vec3 r = reflect(v, n);
  float fresnel = 0.035 + 0.75 * pow(1.0 - sat(-dot(v, n)), 5.0);
  // the window is large and close: it lights what faces it, a little also what does not
  float key = sat(0.25 + 0.75 * dot(n, vec3(-0.72, 0.42, 0.55)));
  vec3 light = (vec3(0.86, 0.80, 0.78) * 0.20 * key + vec3(0.02, 0.016, 0.013) * (0.6 + 0.4 * n.y)) * u.clock.z;
  return body * (light + warm(p, n) * 1.5) * open + (room(r, 0.16) + mirrored(p, r, 0.10)) * fresnel * shine * mix(open, 1.0, 0.3);
}

vec3 shade(vec2 hit, int which, vec3 p, vec3 v, float px) {
  float cosv = 1.0;
  if (hit.y < 1.5) {
    vec3 q = p + vec3(0.0, 0.5 * BH, 0.0), h = vec3(u.clock.y, 0.5 * BH, BD) - ROUND;
    vec3 n = normalize(sign(q) * max(abs(q) - h, 0.0) + 1e-5 * q);
    bool end = abs(n.x) > 0.8;
    // the grain runs over the front edge
    vec2 at = end ? vec2(p.z * 0.16 + 3.0, p.y + BD) : vec2(p.x, p.y + BD - p.z);
    vec2 k = 1.0 / vec2(28.0, 14.0);
    float stretch = px / max(-dot(n, v), 0.12), shine;
    vec3 body = grain((at + vec2(14.0, 4.0)) * k, u.wood[0], vec2(px, 0.0) * k, vec2(0.0, n.y > 0.7 ? stretch : px) * k, shine);
    // shadows: where the collars stand, and low on the block
    float open = 1.0;
    if (n.y > 0.5) for (int i = 0; i < int(u.clock.x); i++) {
      float s = small(i);
      open *= 1.0 - 0.75 * exp(-max(length(p.xz - vec2(u.tube[i].x, 0.0)) - 1.99 * s, 0.0) / (0.28 * s));
    }
    open *= mix(0.45, 1.0, smoothstep(-BH, -0.4 * BH, p.y));
    return lacquer(p, n, v, body, shine, open, px);
  }
  if (hit.y < 2.5) {
    float s = small(which);
    vec3 q = (p - vec3(u.tube[which].x, 0.0, 0.0)) / s;
    vec2 m = vec2(length(q.xz), q.y), e = vec2(0.006, 0.0);
    vec2 g = normalize(vec2(collar(m + e.xy) - collar(m - e.xy), collar(m + e.yx) - collar(m - e.yx)));
    vec3 n = normalize(vec3(q.x / m.x * g.x, g.y, q.z / m.x * g.x));
    // turned on a lathe: fine grooves around the axis
    float groove = texture(noiseT, vec2(atan(q.x, q.z) * 0.12, (q.y + m.x) * 2.3)).r;
    n = normalize(n + vec3(0.0, (groove - 0.5) * 0.10, 0.0));
    float open = mix(0.35, 1.0, smoothstep(0.0, 0.16, q.y)) * (g.x < 0.0 ? 0.45 : 1.0);
    return brass(p, n, v, groove) * open + u.led.rgb * u.lamp[which].w * 0.25 * smoothstep(1.68, 1.58, m.x);
  }
  if (hit.y < 3.5) {
    vec2 c = vec2((which == 0 ? -1.0 : 1.0) * (u.clock.y - 1.6), BD - 1.0);
    vec3 n = vec3(p.x - c.x, 0.0, p.z - c.y) / 0.5477;
    return brass(p, n, v, 0.5) * 0.35;
  }
  return vec3(0.0);
}

/** The top of the table without its mirror image: rgb, and how strongly it mirrors. */
vec4 table(vec3 p, vec3 v, float px, float t) {
  vec2 k = 1.0 / vec2(36.0, 18.0);
  float stretch = px / max(-v.y, 0.05), shine;
  vec3 body = grain((p.xz + vec2(7.0, 3.0)) * k, u.wood[1], vec2(px, 0.0) * k, vec2(0.0, stretch) * k, shine);
  float gap = box2(p.xz, vec2(u.clock.y, BD));
  float open = mix(0.05, 1.0, sat(gap / 4.5)) * (gap < 0.0 ? 0.2 : 1.0);
  // the block stands between the tubes and the wood right in front of it
  float seen = smoothstep(BD + 0.6, BD + 5.0, max(abs(p.z), (abs(p.x) - u.clock.y) + BD));
  vec3 light = vec3(0.80, 0.78, 0.80) * 0.17 * u.clock.z * open + warm(p, vec3(0.0, 1.0, 0.0)) * 2.4 * seen
    + u.strip.rgb * strip(p.x) * 0.20 * exp((SLATZ - p.z) / 7.0);
  float fresnel = 0.05 + 0.80 * pow(1.0 - sat(-v.y), 4.0);
  return vec4(body * light * exp(-0.0003 * p.z * p.z), fresnel * (0.55 + 0.45 * shine));
}

// --- the tubes -------------------------------------------------------------------------------------

/** Enters and leaves a round-topped glass; o is relative to the foot of its axis. */
bool shell(vec3 o, vec3 d, vec3 g, out float t0, out float t1) { // g: radius, height of the shoulder, height of the dome
  float A = dot(d.xz, d.xz), B = dot(o.xz, d.xz), D = B * B - A * (dot(o.xz, o.xz) - g.x * g.x);
  if (D <= 0.0) return false;
  D = sqrt(D);
  t0 = (-B - D) / A; t1 = (-B + D) / A;
  bool a = o.y + d.y * t0 > g.y, b = o.y + d.y * t1 > g.y;
  if (a || b) {
    float k = g.x / g.z;
    vec3 p = vec3(o.x, (o.y - g.y) * k, o.z), e = vec3(d.x, d.y * k, d.z);
    A = dot(e, e); B = dot(p, e); D = B * B - A * (dot(p, p) - g.x * g.x);
    if (D <= 0.0) return false;
    D = sqrt(D);
    if (a) t0 = (-B - D) / A;
    if (b) t1 = (-B + D) / A;
    if (t1 <= t0) return false;
  }
  return true;
}
vec3 bend(vec3 p, vec3 g) {
  return p.y <= g.y ? vec3(p.x, 0.0, p.z) / length(p.xz) : normalize(vec3(p.x, (p.y - g.y) * sq(g.x / g.z), p.z));
}

/** Coverage of the honeycomb of the anode at a point of the cage. */
float comb(vec3 p, float px) {
  const float SIZE = 0.168, WIDE = 0.0065;
  const vec2 S = vec2(1.0, 1.7320508);
  vec2 q = vec2(atan(p.x, p.z) * 47.0 / 6.2831853, p.y / SIZE);
  vec2 a = mod(q, S) - 0.5 * S, b = mod(q - 0.5 * S, S) - 0.5 * S, g = abs(dot(a, a) < dot(b, b) ? a : b);
  float edge = (0.5 - max(g.x, dot(g, 0.5 * S))) * SIZE, w = max(px, 0.003);
  float line = smoothstep(WIDE + w, WIDE - w * 0.5, edge) * min(1.0, (WIDE * 2.0 + w * 0.4) / (WIDE * 2.0));
  return mix(line, 0.19, smoothstep(0.05, 0.11, px));
}

/** Light of the burning numerals at a point in the tube. */
float near(vec3 p, vec4 tube, vec4 lamp) {
  vec2 q = p.xy - vec2(0.0, CY);
  vec2 b = burning(tube.z, q);
  float s = b.x, e = b.y * lamp.x * 0.085 / (s * s + sq(p.z - Z0 + DZ * tube.z) + 0.035);
  if (lamp.y > 0.01) { s = numeral(tube.w, q); e += lamp.y * 0.085 / (s * s + sq(p.z - Z0 + DZ * tube.w) + 0.035); }
  return e;
}

/** The sheath of neon around a numeral, in five slices through it. */
vec3 discharge(vec3 o, vec3 d, float n, float power, float vapour, float tEnd, bool fine) {
  float z = Z0 - DZ * n, w = 0.082 + 0.030 * power + (fine ? 0.0 : 0.09), core = 0.0, wide = 0.0;
  for (int k = -2; k <= 2; k++) {
    float dz = float(k) * 0.058, t = (z + dz - o.z) / d.z;
    if (t > tEnd) continue;
    vec2 b = burning(n, o.xy + d.xy * t - vec2(0.0, CY));
    float s = max(b.x - 0.03, 0.0), r2 = s * s + dz * dz;
    core += b.y * exp(-r2 / (w * w));
    wide += b.y * exp(-sqrt(r2) * 4.4);
  }
  if (!fine) core *= 0.62;
  return power * (GLOW * (core * 0.40 + wide * 0.036) + HOT * core * core * 0.075)
    + VAPOUR * vapour * wide * 0.011;
}

/** Bare nickel: only what it mirrors, and the glow. */
vec3 nickel(vec3 d, vec3 n, float soft) { return vec3(0.66, 0.63, 0.59) * room(reflect(d, n), soft) + vec3(0.0035, 0.0036, 0.004) * u.clock.z; }

/**
 * A disc of white ceramic: glazed a little, with a ground edge, stained by the metal that the
 * discharge knocks loose. The rods pass through eyelets, the tabs of the ten numerals through
 * slots, and light from the far side comes through.
 */
vec3 ceramic(vec3 p, float side, vec3 d, vec4 tube, vec4 lamp, float px) { // side: 1 the top, -1 the bottom, 0 the edge
  bool upper = p.y > CY;
  float mid = upper ? HIGH : LOW, r = length(p.xz), w = px / max(abs(d.y), 0.12);
  vec3 out1 = vec3(p.x, 0.0, p.z) / r, n;
  if (side == 0.0) n = normalize(out1 + vec3(0.0, 1.0, 0.0) * smoothstep(0.022, 0.055, abs(p.y - mid)) * sign(p.y - mid));
  else n = normalize(vec3(0.0, side, 0.0) + out1 * (0.9 * smoothstep(1.265, 1.31, r) + 0.22 * (smoothstep(0.93, 0.95, r) - smoothstep(0.95, 0.97, r))));
  vec4 a = texture(noiseT, p.xz * 0.33 + mid * 0.17 + tube.x * 0.07), b = texture(noiseT, p.xz * 2.1 + tube.x * 0.13);
  n = normalize(n + (b.xyz - 0.5) * vec3(0.05, 0.0, 0.05));
  bool inner = upper == (side < 0.0) && side != 0.0;

  vec3 clay = mix(vec3(0.70, 0.63, 0.53), vec3(0.56, 0.48, 0.38), smoothstep(0.35, 0.85, a.r)) * (0.90 + 0.16 * b.g);
  clay *= 1.0 - 0.55 * smoothstep(0.80, 0.93, b.a * (0.75 + 0.25 * a.g)); // pits and specks
  float open = 1.0, metal = 0.0, glaze = 0.45 + 0.55 * a.b;
  vec3 mn = n;
  if (side != 0.0) {
    if (inner) clay *= mix(vec3(0.36, 0.31, 0.29), vec3(1.0), smoothstep(0.25, 1.15, r + 0.25 * (a.a - 0.5)));
    // eyelets around the four rods
    vec2 e1 = vec2(abs(p.x) - 1.17, p.z + 0.05), e2 = vec2(abs(p.x) - 0.62, p.z + 1.02), e = dot(e1, e1) < dot(e2, e2) ? e1 : e2;
    float re = length(e);
    metal = smoothstep(0.105 + w, 0.105 - w, re);
    mn = normalize(vec3(0.0, side, 0.0) + vec3(e.x * sign(p.x), 0.0, e.y) / max(re, 0.01) * (re - 0.078) * 34.0);
    open *= 1.0 - 0.6 * exp(-max(re - 0.10, 0.0) / 0.035);
    // a slot for the tab of every numeral, left and right in turn
    float k = clamp(floor((Z0 - p.z) / DZ + 0.5), 0.0, 9.0), left = mod(k, 2.0) * 2.0 - 1.0;
    float slot = box2(p.xz - vec2(left * 0.34, Z0 - k * DZ), vec2(0.105, 0.014)), hole = smoothstep(0.018 + w, 0.018 - w, slot);
    open *= (1.0 - 0.45 * exp(-max(slot - 0.018, 0.0) / 0.03)) * (1.0 - 0.92 * hole);
    float tab = smoothstep(w, -w, box2(p.xz - vec2(left * 0.34, Z0 - k * DZ), vec2(0.075, 0.007)));
    // the rivet in the middle
    float rc = length(p.xz - vec2(0.0, 0.02)), rivet = smoothstep(0.10 + w, 0.10 - w, rc);
    open *= 1.0 - 0.5 * exp(-max(rc - 0.10, 0.0) / 0.03);
    if (rivet > 0.5) mn = normalize(vec3(p.x, side * 0.13, p.z - 0.02));
    metal = max(max(metal, tab), rivet);
    // the mesh stands on the inner side
    if (inner) open *= 1.0 - 0.45 * exp(-abs(r - CAGE) / 0.05);
  }
  float light = near(p + vec3(0.0, side * 0.1, 0.0), tube, lamp), through = near(vec3(p.x, mid + (upper ? -0.12 : 0.12), p.z), tube, lamp);
  float key = sat(0.12 + 0.88 * dot(n, vec3(-0.80, 0.50, 0.33)));
  vec3 day = (vec3(0.62, 0.72, 0.92) * 0.20 * key + vec3(0.95, 0.62, 0.38) * 0.055 * sat(0.3 + 0.7 * dot(n, vec3(0.75, 0.62, 0.2)))) * u.clock.z;
  vec3 col = clay * (day * (inner ? 0.55 : 1.0) * open + HOT * light * (inner ? 0.95 * open : side == 0.0 ? 0.16 : 0.0));
  // the glow of the other side, red after its way through the ceramic
  col += clay * GLOW * vec3(1.0, 0.75, 0.6) * through * (side == 0.0 ? 0.26 : inner ? 0.0 : 0.13) * (0.4 + 0.6 * open);
  if (!upper && side <= 0.0) col += clay * u.led.rgb * lamp.w * 0.6 * open;
  float fresnel = 0.045 + 0.75 * pow(1.0 - sat(-dot(d, n)), 5.0);
  col += room(reflect(d, n), 0.10) * fresnel * glaze * open;
  return mix(col, (nickel(d, mn, 0.08) + vec3(0.9, 0.8, 0.7) * GLOW * light * (inner ? 0.30 : 0.02)) * mix(open, 1.0, 0.5), metal);
}

/** Everything inside the glass of a large tube. Returns its light; seen: what is left of the ray. */
vec3 works(vec3 o, vec3 d, vec4 tube, vec4 lamp, float tEnd, float px, bool fine, inout float seen) {
  vec3 col = vec3(0.0);
  // the ceramic discs are solid: they end the ray
  float disc = 0.0, td = tEnd, side = 0.0;
  for (int i = 0; i < 2; i++) {
    float y = i == 0 ? LOW : HIGH, r = 1.31, face = y + (d.y < 0.0 ? 0.055 : -0.055), t = (face - o.y) / d.y;
    vec2 q = o.xz + d.xz * t;
    if (t > 0.0 && t < td && dot(q, q) < r * r) { td = t; disc = 1.0; side = -sign(d.y); }
    float A = dot(d.xz, d.xz), B = dot(o.xz, d.xz), D = B * B - A * (dot(o.xz, o.xz) - r * r);
    if (D > 0.0) {
      t = (-B - sqrt(D)) / A;
      if (t > 0.0 && t < td && abs(o.y + d.y * t - y) < 0.055) { td = t; disc = 1.0; side = 0.0; }
    }
  }
  tEnd = td;

  // the cage: the near half in front of everything, the far half behind it
  float A = dot(d.xz, d.xz), B = dot(o.xz, d.xz), D = B * B - A * (dot(o.xz, o.xz) - CAGE * CAGE);
  bool caged = D > 0.0;
  float c0 = caged ? (-B - sqrt(D)) / A : 0.0, c1 = caged ? (-B + sqrt(D)) / A : 0.0;
  vec3 steel = vec3(0.034, 0.036, 0.042) * u.clock.z;
  if (caged && fine && c0 < tEnd) {
    vec3 p = o + d * c0;
    if (p.y > LOW && p.y < HIGH) {
      float turn = -dot(vec2(p.x, p.z), normalize(d.xz)) / CAGE, c = comb(p, px / max(turn, 0.25)) ;
      c = mix(c, 0.75, smoothstep(0.30, 0.04, turn));
      // seen against the light: dark, with a thread of light around every wire
      vec3 cn = vec3(p.x, 0.0, p.z) / CAGE, side = room(reflect(d, cn), 0.35);
      // a band of sheet metal holds the mesh at both ends, spot-welded
      float rim = min(p.y - LOW - 0.055, HIGH - 0.055 - p.y), band = smoothstep(BAND + px, BAND - px, rim);
      if (band > 0.0) {
        float weld = length(vec2((fract(atan(p.x, p.z) * 9.0 / 6.2831853) - 0.5) * 6.2831853 * CAGE / 9.0, rim - 0.5 * BAND));
        vec3 bn = normalize(cn + vec3(0.0, 0.8 * (smoothstep(BAND - 0.025, BAND, rim) - smoothstep(0.02, 0.0, rim)) * (p.y < CY ? 1.0 : -1.0) + 0.5 * smoothstep(0.034, 0.018, weld) * sin(weld * 160.0), 0.0));
        float streak = texture(noiseT, vec2(atan(p.x, p.z) * 0.2, p.y * 3.7)).r;
        vec3 m = nickel(d, bn, 0.09) * (0.7 + 0.6 * streak) + GLOW * near(p, tube, lamp) * 0.035;
        col += seen * band * m;
        seen *= 1.0 - band;
      }
      col += seen * c * (side * 0.12 + steel * 0.40 + GLOW * near(p, tube, lamp) * 0.10);
      seen *= 1.0 - c * 0.86;
    }
  }

  float from = lamp.x >= lamp.y ? tube.z : tube.w;
  for (float n = drawn ? tube.z : 0.0; n < (drawn ? tube.z + 0.5 : 9.5); n++) {
    float z = Z0 - n * DZ, t = (z - o.z) / d.z;
    if (t > tEnd) break;
    vec2 q = o.xy + d.xy * t - vec2(0.0, CY);
    if (n == tube.z) col += seen * discharge(o, d, n, lamp.x, lamp.z, tEnd, fine);
    if (n == tube.w && lamp.y > 0.01) col += seen * discharge(o, d, n, lamp.y, lamp.z, tEnd, fine);
    if (abs(q.x) > 1.16 || abs(q.y) > 2.04) continue;
    float s = metal(n, q), c = there * smoothstep(px * 0.75, -px * 0.75, s - WIRE * (n == tube.z || n == tube.w ? 1.4 : 1.0));
    if (c <= 0.0) continue;
    float edge = smoothstep(0.25, 1.0, s / WIRE);
    vec3 p = vec3(q.x, q.y + CY, z);
    // flat in the middle, round at both edges
    vec2 g = vec2(metal(n, q + vec2(0.03, 0.0)) - metal(n, q - vec2(0.03, 0.0)), metal(n, q + vec2(0.0, 0.03)) - metal(n, q - vec2(0.0, 0.03))) / 0.06;
    vec3 m = steel * 0.25 + nickel(d, normalize(vec3(g * 0.9 + vec2(0.12, 0.06), 1.0)), 0.30) * 0.8;
    // metal behind the glow is lit from the front, metal before it only on the edge that faces it
    float e = near(p, tube, lamp), a = burning(from, q).x;
    vec2 to = vec2(a - burning(from, q + vec2(0.05, 0.0)).x, a - burning(from, q + vec2(0.0, 0.05)).x) / 0.05;
    float facing = sat(0.35 + 0.65 * dot(g, to));
    m += mix(GLOW, HOT, 0.4) * e * (n > from ? 0.20 + 0.34 * edge * facing : 0.02 + 0.62 * edge * edge * facing);
    float own = n == tube.z ? lamp.x : n == tube.w ? lamp.y : 0.0;
    // only a part of the metal of a design burns
    if (drawn) { vec2 b = burning(n, q); own *= smoothstep(0.07, 0.02, b.x) * b.y; }
    m = mix(m, HOT * own * 1.9, sat(own * 3.0));
    col += seen * c * m;
    // the glow is wider than the metal and shows around it
    seen *= 1.0 - c * (n < from ? 0.78 : 1.0);
  }

  // the rods, thin and round
  vec2 dir = normalize(d.xz);
  for (int i = 0; i < 4; i++) {
    vec2 at = i < 2 ? vec2(i == 0 ? -1.17 : 1.17, -0.05) : vec2(i == 2 ? -0.62 : 0.62, -1.02), g = o.xz - at;
    float x = g.x * dir.y - g.y * dir.x, r = 0.045, c = smoothstep(r + px * 0.7, r - px * 0.7, abs(x));
    float t = -dot(g, dir) / length(d.xz), y = o.y + d.y * t;
    if (c <= 0.0 || t > tEnd || y > HIGH + 0.17) continue;
    vec3 n = vec3(dir.y * x / r, 0.0, -dir.x * x / r) - vec3(dir.x, 0.0, dir.y) * sqrt(max(1.0 - sq(x / r), 0.0));
    vec3 p = vec3(at.x, y, at.y), m = nickel(d, n, 0.07) + steel * 0.12 + GLOW * near(p, tube, lamp) * 0.40 * sat(0.5 - 0.5 * n.x * sign(at.x));
    col += seen * c * m;
    seen *= 1.0 - c;
  }
  // the ring that the getter was fired from, on a post
  if (fine && d.y < -0.01 || d.y > 0.01) {
    float t = (HIGH + 0.46 - o.y) / d.y, w = px / max(abs(d.y), 0.15);
    vec2 q = o.xz + d.xz * t;
    float r = length(q), c = smoothstep(0.052 + w, 0.052 - w, abs(r - 0.36));
    if (t > 0.0 && t < tEnd && c > 0.0) {
      vec3 n = normalize(vec3(q.x / r * (r - 0.36) * 22.0, 1.0, q.y / r * (r - 0.36) * 22.0));
      col += seen * c * nickel(d, n, 0.08) * 0.9;
      seen *= 1.0 - c;
    }
  }
  // the far half of the cage, lit by the numerals
  if (caged && c1 < tEnd) {
    vec3 p = o + d * c1;
    if (p.y > LOW && p.y < HIGH) {
      float turn = dot(vec2(p.x, p.z), dir) / CAGE, c = fine ? comb(p, px / max(turn, 0.25)) : 0.2;
      c = mix(c, 0.75, smoothstep(0.30, 0.04, turn));
      float band = smoothstep(BAND + px, BAND - px, min(p.y - LOW - 0.055, HIGH - 0.055 - p.y));
      vec3 lit = GLOW * near(p, tube, lamp);
      col += seen * mix(c * (steel * 0.55 + lit * 0.62), nickel(d, -vec3(p.x, 0.0, p.z) / CAGE, 0.12) + mix(lit, HOT * dot(lit, vec3(0.8)), 0.5) * 0.8, band);
      seen *= 1.0 - mix(c * 0.9, 1.0, band);
    }
  }
  // below the lower disc: the leads, in a ring
  if (o.y + d.y * (-B / A) < LOW) {
    D = B * B - A * (dot(o.xz, o.xz) - 0.81);
    if (D > 0.0) for (int i = 0; i < 2; i++) {
      float t = (-B + (i == 0 ? -1.0 : 1.0) * sqrt(D)) / A;
      vec3 p = o + d * t;
      if (t > tEnd || p.y > LOW) continue;
      float turn = abs(dot(p.xz, dir)) / 0.9, a = atan(p.x, p.z) * 13.0 / 6.2831853, x = (fract(a) - 0.5) * 6.2831853 * 0.9 / 13.0;
      float w = px / max(turn, 0.2), c = smoothstep(0.03 + w, 0.03 - w, abs(x));
      float h = clamp(x / 0.03, -1.0, 1.0) * (i == 0 ? 1.0 : -1.0);
      vec3 n = vec3(dir.y * h, 0.0, -dir.x * h) - vec3(dir.x, 0.0, dir.y) * sqrt(1.0 - h * h);
      col += seen * c * (nickel(d, n, 0.10) + steel * 0.10 + GLOW * lamp.x * 0.015 + u.led.rgb * lamp.w * exp(-1.6 * max(p.y - 0.4, 0.0)));
      seen *= 1.0 - c;
    }
  }
  if (disc > 0.0) {
    vec3 p = o + d * tEnd;
    col += seen * (fine ? ceramic(p, side, d, tube, lamp, px) : vec3(0.5, 0.44, 0.36) * (vec3(0.05) * u.clock.z + GLOW * near(p, tube, lamp) * 0.5));
    seen = 0.0;
  }
  return col;
}

/** The two dots between hours, minutes and seconds: small lamps in a glass of their own. */
vec3 dots(vec3 o, vec3 d, vec4 lamp, float tEnd, float px, inout float seen) {
  vec3 col = vec3(0.0);
  vec2 dir = normalize(d.xz);
  float x = o.x * dir.y - o.z * dir.x, t = -dot(o.xz, dir) / length(d.xz), y = o.y + d.y * t;
  if (t > tEnd) return col;
  for (int i = 0; i < 2; i++) {
    vec2 q = vec2(x, y - (i == 0 ? 2.55 : 4.05));
    float r = length(q), plate = exp(-sq(r / 0.062));
    col += GLOW * lamp.x * (1.3 * exp(-sq(r / 0.17)) + 0.12 * exp(-4.0 * r)) + VAPOUR * lamp.z * 0.12 * exp(-5.0 * r);
    col += plate * HOT * lamp.x * 1.8;
    seen *= 1.0 - plate;
  }
  float stem = smoothstep(0.022 + px, 0.022 - px, abs(abs(x) - 0.15)) * step(y, 4.2);
  col += seen * stem * (vec3(0.02, 0.022, 0.026) * u.clock.z + GLOW * lamp.x * 0.10 * (exp(-3.0 * abs(y - 2.55)) + exp(-3.0 * abs(y - 4.05))));
  seen *= 1.0 - stem;
  return col;
}

/** Light that a ray gathers in one tube, and what the glass lets through. */
vec3 glass(vec3 ro, vec3 rd, int i, float tMax, float unit, bool fine, inout float seen, inout float at) {
  vec4 tube = u.tube[i], lamp = u.lamp[i];
  bool colon = tube.y > 0.5;
  vec3 g = colon ? vec3(0.44, 4.75, 0.40) : vec3(R, NECK, DOME), o = ro - vec3(tube.x, 0.0, 0.0);
  float t0, t1, wall = colon ? 0.045 : WALL;
  if (!shell(o, rd, g, t0, t1) || t0 > tMax || t0 < 0.0 || o.y + rd.y * t0 < 0.0) return vec3(0.0);
  vec3 p = o + rd * t0, n = bend(p, g), r = reflect(rd, n);
  float px = unit * t0, facing = sat(-dot(rd, n)), fresnel = 0.04 + 0.96 * pow(1.0 - facing, 5.0);
  // blown glass is never quite even
  vec4 wave = texture(noiseT, vec2(atan(p.x, p.z) * 0.11, p.y * 0.035) + float(i) * 0.37);
  vec3 rn = normalize(n + (wave.xyz - 0.5) * vec3(0.05, 0.06, 0.05));
  vec3 shine = room(reflect(rd, rn), fine ? 0.018 : 0.09);
  // the neighbours show in the sides
  vec3 far = mirrored(p + vec3(tube.x, 0.0, 0.0) + r * 0.02, r, 0.03);
  shine += far * 0.8;
  enter(i);

  // --- into the glass, and out of it on the inside
  vec3 col = vec3(0.0), e = refract(rd, n, 1.0 / 1.5), gi = g - vec3(wall, 0.0, wall);
  float a0, a1, left = 1.0;
  float power = lamp.x + lamp.y, wash = exp(-sq((p.y - (colon ? 3.3 : CY)) / 2.6));
  vec3 pipe = GLOW * power * wash + u.led.rgb * lamp.w * exp(-0.9 * max(p.y - 0.4, 0.0)) * 3.0;
  if (shell(p, e, gi, a0, a1)) {
    vec3 pi = p + e * a0, ni = bend(pi, gi), di = refract(e, ni, 1.5);
    if (dot(di, di) < 0.5) di = rd;
    float b0, b1;
    vec3 oi = pi - di * 0.0;
    shell(oi - di * 0.5, di, gi, b0, b1);
    oi -= di * 0.5;
    float tEnd = min(b1, tMax - t0 + 0.5);
    col = colon ? dots(oi, di, lamp, tEnd, px, left) : works(oi, di, tube, lamp, tEnd, px, fine, left);
    // the far wall is a weak, hollow mirror: ghosts of the numeral around it
    if (b1 <= tMax - t0 + 0.5) {
      vec3 pb = oi + di * b1, nb = -bend(pb, gi), rb = reflect(di, nb);
      float fb = 0.05 + 0.75 * pow(1.0 - sat(-dot(di, nb)), 4.0);
      vec3 ghost = room(rb, 0.05) * 0.5;
      if (!colon && rb.z > 0.05) {
        vec3 q = pb + rb * ((Z0 - DZ * tube.z - pb.z) / rb.z);
        vec2 b = burning(tube.z, q.xy - vec2(0.0, CY));
        ghost += GLOW * lamp.x * b.y * exp(-sq(max(b.x - 0.03, 0.0) / 0.11)) * 1.5;
      }
      col += left * fb * ghost;
      left *= 1.0 - fb;
    }
    // the inside of the near wall: dust and a film of sputtered metal catch the light
    float film1 = smoothstep(0.45, 1.0, wave.b);
    col += pipe * (0.006 + 0.012 * film1 + 0.05 * pow(1.0 - facing, 3.0));
  } else {
    // solid glass at the rim: it carries the light of the tube and bends the room
    vec3 x = refract(rd, n, 0.72);
    col = pipe * 0.10 + room(normalize(x + n * 0.5), 0.2) * 0.35;
    left = 0.35;
  }
  // the getter: a mirror of barium inside the dome, brown and thin at its edge
  if (!colon) {
    float thick = smoothstep(NECK + 0.38, NECK + 0.86, p.y + 0.30 * (wave.r - 0.5) + 0.10 * (texture(noiseT, p.xz * 0.45 + tube.x).g - 0.5));
    vec3 mirror = room(reflect(rd, normalize(n + (wave.xyz - 0.5) * 0.07)), 0.05) * mix(vec3(0.62, 0.36, 0.18), vec3(0.82, 0.78, 0.74), smoothstep(0.4, 1.0, thick));
    float cover = smoothstep(0.0, 0.75, thick) * 0.97;
    col = mix(col * mix(vec3(1.0), vec3(0.75, 0.48, 0.28), smoothstep(0.0, 0.4, thick)), mirror + pipe * 0.004, cover);
    left *= 1.0 - cover;
  }
  // fingers have touched it, and there is some dust
  if (fine) {
    vec4 touch = texture(noiseT, vec2(atan(p.x, p.z) * 0.42, p.y * 0.23) + float(i) * 0.29), dust = texture(noiseT, vec2(atan(p.x, p.z) * 3.1, p.y * 2.1) + float(i) * 0.53);
    float grease = smoothstep(0.45, 0.95, touch.r) * (0.35 + 0.65 * touch.g), speck = smoothstep(0.90, 0.99, dust.r * (0.80 + 0.20 * touch.b));
    vec3 sky = vec3(0.20, 0.25, 0.32) * sat(-n.x * 0.9 + 0.1) + vec3(0.20, 0.12, 0.06) * sat(n.x);
    col += (sky * u.clock.z + pipe * 0.9) * (0.018 * grease + 0.16 * speck);
  }
  col = col * (1.0 - fresnel) + shine * fresnel;
  left *= (1.0 - fresnel) * 0.96;
  if (at > NONE * 0.5) at = t0 + 0.8 * g.x;
  col *= seen;
  seen *= left;
  return col;
}

void main() {
  vec2 s = plane(vUv) - u.jit.xy * vec2(u.res.z, 1.0);
  vec3 o = u.cam.xyz, ray = viewRay(s), d = normalize(ray), sum = vec3(0.0);
  float slope = length(ray), unit = 1.5 / (u.cam.w * u.rres.y), weight = 1.0, depth = NONE;
  for (int bounce = 0; bounce < 2; bounce++) {
    int which;
    vec2 hit = solid(o, d, which);
    float seen = 1.0, at = NONE;
    bool fine = bounce == 0;
    vec3 col = vec3(0.0);
    int count = int(u.clock.x);
    float foot = unit * (fine ? 1.0 : 1.5);
    // the box around the row of tubes, and the part of it that this ray crosses
    vec2 row = (vec2(R, -R) - o.z) / d.z, lid = (vec2(NECK + DOME, 0.0) - o.y) / d.y;
    row = vec2(max(min(row.x, row.y), min(lid.x, lid.y)), min(max(row.x, row.y), min(max(lid.x, lid.y), hit.x)));
    vec2 span = o.x + d.x * row;
    if (row.x < row.y && row.y > 0.0) for (int k = 0; k < count && seen > 0.01; k++) {
      int i = d.x > 0.0 ? k : count - 1 - k;
      if (u.tube[i].x < min(span.x, span.y) - R || u.tube[i].x > max(span.x, span.y) + R) continue;
      col += glass(o, d, i, hit.x, foot, fine, seen, at);
    }
    if (depth > NONE * 0.5) depth = min(at, hit.y > 3.5 ? NONE : hit.y > 0.5 ? hit.x : wallAt(o, d));
    vec3 p = o + d * hit.x;
    float px = unit * hit.x;
    if (hit.y > 3.5) {
      vec4 top = bounce == 0 ? table(p, d, px, hit.x) : vec4(0.0);
      sum += weight * (col + seen * top.rgb);
      if (bounce > 0) break;
      weight *= seen * top.w;
      if (depth > NONE * 0.5) depth = hit.x;
      if (weight < 0.004) break;
      // a waxed top: the image gets rougher the farther it is from the table
      vec4 n = texture(noiseT, p.xz * vec2(0.05, 0.31));
      vec3 up = normalize(vec3((n.r - 0.5) * 0.010, 1.0, (n.g - 0.5) * 0.011));
      o = p + vec3(0.0, 0.002, 0.0);
      d = reflect(d, up);
      d.y = abs(d.y);
      unit *= 2.0;
      continue;
    }
    if (hit.y > 0.5) col += seen * shade(hit, which, p, d, px);
    else if (seen > 0.0) col += seen * beyond(o, d, unit * wallAt(o, d));
    sum += weight * col;
    break;
  }
  fragColor = vec4(min(sum, vec3(24.0)), min(depth, 200.0) / slope);
}
`,Y={midnight:{led:[.03,.18,1],under:1,wood:[.035,.037,.042],grain:0,table:[.05,.052,.06],room:.8},walnut:{led:[1,.3,.08],under:0,wood:[.62,.54,.47],grain:1,table:[.19,.145,.12],room:1},ivory:{led:[1,.3,.08],under:0,wood:[1.1,1.03,.92],grain:.12,table:[.3,.22,.16],room:1.25}},it=[{name:`front`,eye:[0,6.6,44],aim:[0,1.5,0],span:30.5,aperture:.055,sway:1.6,tall:{eye:[0,6.6,40],aim:[0,1.2,0],span:19}},{name:`slant`,eye:[-23,7.6,29],aim:[-.8,2.2,0],span:28.5,focus:[-5,3.4,.6],aperture:.06,roll:-.01,sway:1.4,tall:{eye:[-15,7.6,25],aim:[-.3,2.2,0],span:18.6}},{name:`low`,eye:[11,-1,34],aim:[.6,2.4,0],span:28,focus:[2,3.4,.6],aperture:.055,sway:1.2,tall:{eye:[8,-1,26],aim:[.2,2.4,0],span:18.6}},{name:`along`,eye:[25,5.2,15.5],aim:[6.2,3,0],span:13.5,focus:[10.4,3.5,.6],aperture:.06,sway:.7,tall:{eye:[18,5.2,14],aim:[3.4,3,0],span:10}},{name:`macro`,eye:[-3.5,4.3,19],aim:[0,3.35,0],span:9.8,focus:[0,3.5,.5],aperture:.05,sway:.8,tall:{eye:[-2.5,4.3,19],aim:[2.58,3.3,0],span:5.2}},{name:`high`,eye:[9,19,30],aim:[0,1.6,0],span:30,focus:[1,3.4,.6],aperture:.045,roll:.012,sway:1.5,tall:{eye:[6,15,24],aim:[0,1.6,0],span:18}},{name:`pair`,eye:[-14,3.4,20],aim:[-8.7,3.2,0],span:10,focus:[-8.7,3.5,.5],aperture:.06,sway:.7,tall:{eye:[-8,3.4,19],aim:[-4.3,3.2,0],span:7.6}}];function at(e,t){let n=[t?(e.getHours()+11)%12+1:e.getHours(),e.getMinutes(),e.getSeconds()].flatMap(e=>[Math.floor(e/10),e%10]);return t&&!n[0]&&(n[0]=-1),n}var ot=class{constructor(){this.digit=0,this.last=0,this.fade=1,this.run=0,this.place=0,this.hold=0}update(e,t){this.fade=Math.min(1,this.fade+t/.11),this.hold-=t,this.run>0?(this.run-=t,this.place+=t*i(7,26,o(this.run/.9)),this.show(this.run>0?F[Math.floor(this.place)%10]:e)):this.hold<=0&&this.show(e)}show(e){e!==this.digit&&(this.last=this.digit,this.digit=e,this.fade=0,this.hold=.07)}},X=Object.keys(Y),st=class{constructor(){this.mode=0,this.there=1,this.wait=0}update(e,t,n){e===this.mode?(this.wait=0,this.there=Math.min(1,this.there+n/.22)):(this.wait+=n,this.wait>t&&(this.there-=n/.12)<=0&&(this.mode=e,this.there=0))}},Z=async({container:n})=>{let i=new URLSearchParams(window.location.search),a=await _(n,`nixieclock`,{...nt,...l(K),wood:{fs:g},clock:{fs:rt,textures:[`fieldT`,`woodT`,`noiseT`,`designT`]},design:{fs:le(K),textures:[`dataT`]}},tt);if(!a.ok)return a.notice;let{gl:c,canvas:d,prog:p,ubo:m,passes:x}=a,S=m.data,w=e(c),T=c.createTexture();c.bindTexture(c.TEXTURE_2D,T),c.texImage2D(c.TEXTURE_2D,0,c.R16F,2080,U,0,c.RED,c.FLOAT,et()),v(c,`linear`);let E=f(c,x,p.wood),D=y(c,6*ce.w,ce.h,`rgba16f`),O=new M,k=c.createTexture();c.bindTexture(c.TEXTURE_2D,k),c.texImage2D(c.TEXTURE_2D,0,c.R16F,256,6,0,c.RED,c.FLOAT,O.data),v(c,`linear`);let j=h(c,d,x,p,S,q),N=new u(`strips`),P=t(it,i,{beats:32,seconds:18,drop:[`front`,`slant`,`macro`]}),I=Y[i.get(`look`)??``]??Y[X[0]],L=i.get(`figure`),R=i.get(`drop`)===`1`,z=new A,B=Array.from({length:6},()=>new st);z.held=ee(L)?L:null;let V=/^\d{6}$/.test(i.get(`time`)??``)?[...i.get(`time`)].map(Number):null,H=!!new Intl.DateTimeFormat(void 0,{hour:`numeric`}).resolvedOptions().hour12,W=new s,G=Array.from({length:6},()=>new ot),J=new Float32Array(6),Z=new Float32Array(6),Q=0,ct=-1,lt=null,ut=(e,t)=>G.forEach((n,r)=>{n.run=e+r*t});ut(.7,.16);let $=(e,t,n,r,i,a=0)=>{S.set([t,n,r,i],q[e]+a*4)};return a.instance({camera:P.views,resize:j.resize,frame({audio:e,settings:t,metadata:n,dt:i,time:a}){let s=W;j.adapt(i,a),s.update(e,i,t.sensitivity,t.speed,R);let l=j.tall?de:ue,u=l.tubes.filter(e=>!e.colon).length;O.update(e,s,u,i);let d=ae(n,e.beat.confidence>=.3?e.beat.tempo:0);z.update(s,d,n?.title??``,oe(d,u,O.steps))&&(O.rewind(),z.design===`clock`&&ut(.7,.12));let f=C.indexOf(z.design);B.forEach((e,t)=>e.update(f,t*(s.dropAge<1?.03:.085),i));let h=new Date;h.getMinutes()!==ct&&(ct>=0&&!V&&ut(.35,.09),ct=h.getMinutes());let g=V??at(h,H),_=e=>Math.exp(-i/e);G.forEach((e,t)=>{let n=0;for(let e=0;e<5;e++)n=Math.max(n,s.at(.02+(t+e/5)*.145));e.update(g[t],s.step),s.tick>.1&&Math.random()<.4&&(Z[t]=s.tick),Z[t]*=_(.05);let r=.46+.56*n+.24*s.level;J[t]+=(r-J[t])*(1-_(r>J[t]?.03:.16))}),P.advance(s);let v=P.shot.span<20&&!P.views.held&&re(z.design)?it[0]:P.shot,y=v!==lt;lt=v,Q=Math.max(s.snap*1.6,Q*_(.2));let b=1.15*s.kick+.35*s.pulse,ee=se(d,u,O.steps),A=0;l.tubes.forEach((e,t)=>{if(e.colon){let n=.34+.35*(h.getMilliseconds()<500)+.8*Math.max(Q*.6,s.kick*.7);$(`tube`,e.x,1,0,0,t);let r=B[A-1];$(`state`,0,1,ne(r.mode),0,t),$(`lamp`,n*(.25+.75*r.there),0,Q*.6,I.under*.35*(.4+s.pulse),t);return}let n=B[A],r=G[A],i=o(r.fade),a=I.under*(.3+.5*J[A]*s.level+.9*s.kick);if($(`state`,n.mode,n.there,ne(n.mode),A,t),$(`cells`,e.x,n.mode,ie(ee[A]),0,A),n.mode){let r=C[n.mode]===`letters`?J[A]+b:.7+.25*s.level+.55*b;$(`tube`,e.x,0,2,2,t),$(`lamp`,r*n.there*n.there,0,(.12+Q)*n.there,a,t),A++;return}let c=(J[A]+b)*(1-.6*Z[A])*n.there*n.there,l=e=>Math.max(0,F.indexOf(e)),u=e=>e<0?0:1;$(`tube`,e.x,0,l(r.digit),l(r.last),t),$(`lamp`,c*i*u(r.digit),r.last===r.digit?0:c*(1-i)*u(r.last),.12+Q,a,t),A++}),j.shoot(v,y,{step:s.step*(.17+.1*s.level),time:a,scale:t.scale,tallest:13,lowest:-1.6});let M=e=>r(e,t.hueShift);$(`colA`,1,1,1,1.5),$(`colB`,1,1,1,.045),$(`fx`,0,0,1,0),te.flat().forEach((e,t)=>S.set([...M(e),1],q.neon+t*4)),$(`play`,O.churn,u,0,0),S.set([...M(I.led),1],q.led),N.update(s,i,S,q,{room:I.room,tint:I.table.map(e=>e*6),tone:M}),$(`clock`,l.tubes.length,l.half,I.room,0),S.set([...I.wood,I.grain],q.wood),S.set([...I.table,.8],q.wood+4),m.upload(),B.some(e=>e.mode)&&(c.bindTexture(c.TEXTURE_2D,k),c.texSubImage2D(c.TEXTURE_2D,0,0,0,256,6,c.RED,c.FLOAT,O.data),x.draw(D,p.design,[k])),j.draw(p.clock,[T,E,w,D.tex])},dispose(){j.dispose(),b(c,D),c.deleteTexture(k),c.deleteTexture(T),c.deleteTexture(E),c.deleteTexture(w)}})};S(`look`,`Look`,X,{standard:X[0]}),S(`figure`,`Tubes`,C,{help:`Auto shows the time and changes to the other designs with the music.`});export{Z as default};