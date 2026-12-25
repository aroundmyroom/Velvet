import{a as e,n as t,o as n}from"./cinema-CYfDaXch.js";import{a as r,c as i,i as a,l as o,n as s,o as c,r as l,s as u,t as d}from"./walnut-CpnA6A9y.js";import{a as f,i as p,o as m,t as h}from"./score-DsLvD03Q.js";import{a as g}from"./film-qzTn23sL.js";import{t as _}from"./options-B0yfKLTx.js";import{a as v,n as y,r as b,t as x}from"./webgl2-dIQP40bx.js";var S=[`crown`,`spiral`,`ring`,`star`,`tide`],C=.75,w=Math.PI*(3-Math.sqrt(5)),T=1.1,E=46,D=class{constructor(e=Math.random){this.random=e,this.spikes=new Float32Array(384),this.drops=[],this.pull=0,this.top=0,this.figure=`crown`,this.held=null,this.bands=new o(24,.13,.3),this.speed=new Float32Array(96),this.mask=new Float32Array(96),this.spin=0,this.wave=9,this.force=0,this.count=0,this.burst=!1,this.lift=0;for(let e=0;e<96;e++){let t=C*Math.sqrt((e+.5)/96),n=e*w;this.spikes.set([t*Math.cos(n),t*Math.sin(n),0,.42],e*4)}}update(e,t,n,r){let{spikes:i,speed:a,mask:o,bands:s}=this;s.update(e,24,t),e.strong&&this.count++,this.held?this.figure=this.held:(e.dropped||this.count>=32&&e.strong)&&this.next(),this.spin+=e.step*(.25+.9*e.level);let c=e.dropAge<T;e.dropped&&(this.burst=!0),this.pull+=(+!c-this.pull)*(1-Math.exp(-t/(c?.1:.16)));let l=this.burst&&!c;this.lift=l?1:this.lift*Math.exp(-t/.4),l&&(this.burst=!1),e.snap>.1&&(this.wave=0,this.force=e.snap),this.wave+=e.step*3.2;let u=1-Math.exp(-t/.35),d=Math.max(1,Math.ceil(t/.004)),f=t/d;this.top=0;for(let t=0;t<96;t++){let n=i[t*4],r=i[t*4+1],c=Math.hypot(n,r)/C,l=Math.atan2(r,n),[m,h]=this.shape(c,l);o[t]+=(m-o[t])*u;let g=s.value[Math.round(p(h)*23)],_=this.force*Math.exp(-(((c-this.wave)/.16)**2))*.9,v=this.pull*(.16+.05*Math.sin(this.spin*3+t*2.4)+o[t]*(.3*e.level+2.75*g**1.25)+_+1.9*this.lift*(1-.4*c));a[t]+=e.strike*17*o[t]*(1-.65*c)*this.pull,e.tick>.1&&c>.6&&this.random()<.3&&(a[t]+=e.tick*13);let y=i[t*4+2],b=a[t];for(let e=0;e<d;e++)b+=((v-y)*620-b*21)*f,(y+=b*f)<0&&(y=0,b=Math.max(b,0)),y>3.3&&(y=3.3,b=Math.min(b,0));i[t*4+2]=y,i[t*4+3]=.36+.045*y,a[t]=b,this.top=Math.max(this.top,y)}l&&this.throwDrops(n),this.fall(t,n,r)}shape(e,t){let{spin:n}=this;switch(this.figure){case`crown`:return[1-.35*e,e];case`spiral`:return[.1+.95*(.5+.5*Math.cos(2*t-6.5*e+n*1.6))**2,e*.85];case`ring`:return[.06+1.05*Math.exp(-(((e-.7)/.17)**2)),Math.abs(((t+n*.4)/Math.PI%2+2)%2-1)];case`star`:return[f(1,.05+(.5+.5*Math.cos(5*t+n*.8))**2,m(e*2.5)),.12+.7*e];case`tide`:{let r=e*Math.cos(t-n*.2),i=e*Math.sin(t-n*.2);return[.1+.95*(.5+.5*Math.cos(5.2*r-n*3))**1.5,Math.abs(i)]}}}next(){this.count=0;let e=S.filter(e=>e!==this.figure);this.figure=e[Math.floor(this.random()*e.length)]}throwDrops(e){this.drops.length=0;for(let t=0;t<8;t++){let n=(t+this.random()*.8)/8*2*Math.PI,r=1.4+2.6*this.random();this.drops.push({x:1.6*Math.cos(n),y:e+2.4,z:1.6*Math.sin(n),vx:r*Math.cos(n),vy:13+9*this.random(),vz:r*Math.sin(n),r:.1+.13*this.random()})}}fall(e,t,n){for(let r=this.drops.length-1;r>=0;r--){let i=this.drops[r];i.vy-=E*e,i.x+=i.vx*e,i.y+=i.vy*e,i.z+=i.vz*e,i.vy<0&&i.y<t&&(n(i.x,i.z,i.r),this.drops.splice(r,1))}}},O=448,k=5,A=-1.15,{glsl:j,offset:M,floats:N,film:P}=n({...c,mound:1,goo:1,body:1,table:1,ripple:k,drops:8,spike:96,...l}),F=`
/** The mound is part of a ball; its map keeps areas equal. K: how sharp two spikes meet. */
const float BALL = 5.2, REACH = 1.12, K = 5.0, FLOORW = ${Math.exp(-7).toFixed(8)};
`,I=j+F+`
out vec2 vAt;
flat out vec2 vSize;
void main() {
  vec4 s = u.spike[gl_InstanceID];
  vec2 corner = vec2(gl_VertexID == 1 || gl_VertexID == 2 || gl_VertexID == 4, gl_VertexID == 2 || gl_VertexID == 4 || gl_VertexID == 5) * 2.0 - 1.0;
  float reach = s.w * log(1.0 + 40.0 * s.z);
  vAt = corner * reach;
  vSize = s.zw;
  gl_Position = vec4((s.xy + vAt / BALL) / REACH, 0.0, 1.0);
}
`,L=F+`
in vec2 vAt;
flat in vec2 vSize;
out vec4 fragColor;
void main() {
  // a tip as round as the surface tension allows, and flanks that run out into the mound
  float d = length(vAt), e = 0.075, s = sqrt(d * d + e * e), g = exp(-(s - e) / vSize.y), h = vSize.x * g;
  float w = exp(K * h - 7.0);
  fragColor = vec4(-h / vSize.y * vAt / s * w, 0.0, w - FLOORW);
}
`,R=x+j+F+`
uniform sampler2D mapT, woodT, noiseT;
const float POOL = ${A.toFixed(3)}, TABLE = ${(-2.1).toFixed(3)}, INNER = 6.15, OUTER = 6.75;
const float NONE = 1e5;
const vec3 BRASS = vec3(0.90, 0.62, 0.28);

${r(`wave`)}
// --- the room as the liquid mirrors it --------------------------------------------------------------

float pane(vec3 r, vec3 w, vec3 x, vec2 half1, float soft) {
  float k = dot(r, w);
  vec3 y = cross(w, x);
  vec2 q = abs(vec2(dot(r, x), dot(r, y)) / max(k, 0.02)) - half1;
  return smoothstep(0.02, 0.25, k) * smoothstep(soft, -soft, q.x) * smoothstep(soft, -soft, q.y);
}

/** The wave in the wall, seen in a curved mirror; its twin behind the camera is a little weaker. */
vec3 wave(vec3 o, vec3 r, float soft) {
  float z = r.z < 0.0 ? SLATZ : 40.0, t = (z - o.z) / (abs(r.z) < 1e-3 ? 1e-3 : r.z);
  vec2 p = o.xy + r.xy * t;
  float far = smoothstep(150.0, 60.0, t), w = 0.16 + soft * t, a = crest(p.x), b = trough(p.x);
  if (far <= 0.0) return vec3(0.0);
  float lines = exp(-sq((p.y - a) / w)) + exp(-sq((p.y - b) / w));
  float inside = smoothstep(-w, w, a - p.y) * smoothstep(-w, w, p.y - b);
  float slats = 0.5 + 0.5 * smoothstep(0.30, 0.10, abs(fract(p.x / PITCH) - 0.5)) , reach = exp(-max(max(p.y - a, b - p.y), 0.0) / 1.6);
  return u.strip.rgb * strip(p.x) * far * (r.z < 0.0 ? 1.8 : 2.4) * (lines * 0.62 / (w + 0.12) + inside * 0.11 + (1.0 - inside) * reach * slats * 0.05);
}

vec3 room(vec3 o, vec3 r, float soft) {
  vec3 c = mix(vec3(0.0030, 0.0024, 0.0022), vec3(0.045, 0.048, 0.060), sq(sat(0.25 + 0.75 * r.y)));
  // a tall window at the left, a long lamp over the table, a warm one at the right
  c += vec3(0.60, 0.80, 1.0) * 1.5 * pane(r, vec3(-0.846, 0.350, 0.402), vec3(0.429, 0.0, 0.903), vec2(0.20, 0.62), soft + 0.015);
  c += vec3(0.92, 0.95, 1.0) * 1.1 * pane(r, vec3(0.10, 0.95, 0.296), vec3(0.995, -0.105, 0.0), vec2(0.60, 0.07), soft + 0.03);
  c += vec3(1.0, 0.56, 0.26) * 0.8 * pane(r, vec3(0.93, 0.26, 0.26), vec3(0.269, 0.0, -0.963), vec2(0.10, 0.45), soft + 0.03);
  return c * u.wall.x + wave(o, r, soft);
}

// --- the liquid ----------------------------------------------------------------------------------------

/** Place on the map of a direction from the centre of the ball, and height and slope (per cm) there. */
vec2 chart(vec3 dir) { return dir.xz * sqrt(2.0 / (1.0 + dir.y)); }
vec3 height(vec2 q) {
  vec4 s = textureLod(mapT, q / (2.0 * REACH) + 0.5, 0.0);
  float w = s.w + FLOORW;
  return vec3((log(w) + 7.0) / K, s.xy / w);
}
float pond(vec2 p) {
  float h = 0.0;
  for (int i = 0; i < ${k}; i++) {
    vec4 r = u.ripple[i];
    if (r.w < 0.002) continue;
    float d = length(p - r.xy) - 5.5 * r.z;
    h += r.w * sin(d * 5.0) * exp(-sq(d / 0.9)) / (1.0 + 1.2 * r.z);
  }
  return h + u.mound.w * sin(length(p) * 7.0 - u.res.w * 26.0);
}
/** Distance along the field to the surface, and how much of it is mound (0 the flat liquid). */
float surface(vec3 p, out float mound) {
  vec3 c = p - vec3(0.0, u.mound.x, 0.0);
  float rho = length(c), a = p.y - POOL, b = 9.0;
  vec3 dir = c / rho;
  if (dir.y > 0.1) b = rho - BALL - height(chart(dir)).x;
  float k = 0.7, h = sat(0.5 + 0.5 * (a - b) / k);
  mound = h;
  return mix(a, b, h) - k * h * (1.0 - h);
}
vec3 normalAt(vec3 p, float mound) {
  vec2 e = vec2(0.03, 0.0);
  float w = pond(p.xz);
  vec3 flat1 = normalize(vec3(w - pond(p.xz + e.xy), 0.03, w - pond(p.xz + e.yx)));
  if (mound < 0.01) return flat1;
  vec3 c = p - vec3(0.0, u.mound.x, 0.0), dir = normalize(c);
  vec2 g = height(chart(dir)).yz * BALL;
  float s = sqrt(2.0 / (1.0 + dir.y));
  vec3 G = vec3(s * g.x, -s / (2.0 * (1.0 + dir.y)) * dot(g, dir.xz), s * g.y);
  return normalize(mix(flat1, normalize(dir - (G - dir * dot(G, dir)) / length(c)), mound));
}
/** Follows a ray to the liquid. steps: how carefully. */
float liquid(vec3 o, vec3 d, int steps, out float mound) {
  mound = 0.0;
  float level = (POOL - o.y) / (abs(d.y) < 1e-4 ? -1e-4 : d.y), pool = d.y < 0.0 ? level : NONE;
  if (pool < 0.0 || dot(o.xz + d.xz * pool, o.xz + d.xz * pool) > INNER * INNER) pool = NONE;
  vec3 c = o - vec3(0.0, u.mound.x, 0.0);
  float R = BALL + u.mound.y + 0.12, B = dot(c, d), D = B * B - dot(c, c) + R * R;
  if (D <= 0.0) return pool;
  D = sqrt(D);
  // only above the level of the pool: the ball reaches under the table
  float t = max(-B - D, o.y < POOL ? max(level + 0.02 / max(d.y, 0.02), 0.0) : 0.0), end = min(-B + D, d.y < 0.0 ? level : NONE), last = t, coarse = 72.0 / float(steps);
  for (int i = 0; i < steps && t < end; i++) {
    float f = surface(o + d * t, mound);
    if (f < 0.0) {
      for (int k = 0; k < 6; k++) {
        float m = 0.5 * (last + t);
        if (surface(o + d * m, mound) < 0.0) t = m; else last = m;
      }
      vec2 p = o.xz + d.xz * t;
      if (dot(p, p) > INNER * INNER) break; // over the table
      return t;
    }
    last = t;
    t += clamp(f * 0.17, 0.028, 0.34) * coarse;
  }
  mound = 0.0;
  return pool;
}

vec3 mirror(vec3 n, vec3 v) {
  float k = pow(1.0 - sat(-dot(n, v)), 5.0), c = sat(-dot(n, v));
  // a skin of oil: its colours turn with the angle
  vec3 skin = 0.5 + 0.5 * cos(6.2832 * (vec3(0.0, 0.33, 0.67) + 1.35 * c + 0.15));
  vec3 f = u.goo.rgb * mix(vec3(1.0), skin * 2.0, u.goo.w);
  return f + (max(vec3(0.85), f) - f) * k;
}
vec3 drop(vec3 p, vec3 n, vec3 v) { return room(p, reflect(v, n), 0.12) * mirror(n, v) + u.body.rgb * u.wall.x; }

vec3 wet(vec3 p, vec3 v, float mound, float px) {
  vec3 n = normalAt(p, mound), r = reflect(v, n), c;
  float soft = 0.014 + 1.8 * px * mound, m2;
  // what it mirrors: the next spike, the liquid below, the wall or the room
  vec3 o = p + n * 0.05;
  float t = mound > 0.02 || r.y < 0.35 ? liquid(o, r, 26, m2) : NONE;
  if (t < NONE * 0.5) {
    vec3 q = o + r * t, n2 = normalAt(q, m2), r2 = reflect(r, n2);
    r2.y = abs(r2.y);
    c = room(q, r2, soft + 0.05) * mirror(n2, r) + u.body.rgb * u.wall.x;
  } else if (mound < 0.3 && r.z < -0.05) {
    vec2 hit = p.xy + r.xy * wallAt(p, r);
    c = beyond(p, r, 0.02 + px * 2.0) + room(p, r, soft) * 0.25 * vec3(step(0.0, hit.y));
  } else c = room(p, r, soft);
  // the brass rim closes the view over the liquid at its edge
  float rim = smoothstep(INNER, INNER - 0.5, length(p.xz));
  return c * mirror(n, v) * mix(0.25, 1.0, rim) + u.body.rgb * (0.4 + 0.6 * sat(n.y)) * u.wall.x;
}

// --- the dish and the table ------------------------------------------------------------------------------

float dish(vec2 q) {
  vec2 a = abs(q - vec2(0.5 * (INNER + OUTER), 0.5 * (POOL + 0.32 + TABLE))) - vec2(0.5 * (OUTER - INNER), 0.5 * (POOL + 0.32 - TABLE)) + 0.13;
  float body = length(max(a, 0.0)) + min(max(a.x, a.y), 0.0) - 0.13;
  // a groove, turned on the lathe
  return max(body, 0.10 - length(q - vec2(OUTER + 0.03, POOL - 0.22)));
}
float ringOf(vec3 o, vec3 d) {
  float A = dot(d.xz, d.xz), B = dot(o.xz, d.xz), D = B * B - A * (dot(o.xz, o.xz) - OUTER * OUTER);
  if (D <= 0.0) return NONE;
  D = sqrt(D);
  float a = (POOL + 0.33 - o.y) / d.y, b = (TABLE - o.y) / d.y, t = max(max((-B - D) / A, min(a, b)), 0.0), end = min((-B + D) / A, max(a, b));
  for (int i = 0; i < 40 && t < end; i++) {
    vec3 p = o + d * t;
    float f = dish(vec2(length(p.xz), p.y));
    if (f < 0.003) return t;
    t += max(f, 0.004);
  }
  return NONE;
}
vec3 brass(vec3 p, vec3 v, float px) {
  vec2 q = vec2(length(p.xz), p.y), e = vec2(0.004 + px, 0.0);
  vec2 g = normalize(vec2(dish(q + e.xy) - dish(q - e.xy), dish(q + e.yx) - dish(q - e.yx)) + 1e-6);
  float turn = texture(noiseT, vec2(atan(p.x, p.z) * 0.10, (p.y - q.x) * 2.1)).r;
  vec4 age = texture(noiseT, p.xz * 0.17 + p.y * 0.3);
  float dull = smoothstep(0.45, 0.95, age.r * 0.7 + age.g * 0.3);
  vec3 n = normalize(vec3(p.x / q.x * g.x, g.y + (turn - 0.5) * 0.09, p.z / q.x * g.x)), r = reflect(v, n);
  vec3 c = room(p, r, 0.06 + 0.12 * dull) * 1.15;
  c *= 0.35 + 0.65 * smoothstep(-0.3, 0.1, r.y);
  float inside = g.x < -0.3 ? 0.35 : 1.0;
  return mix(BRASS, vec3(0.42, 0.24, 0.11), 0.6 * dull) * c * inside * mix(0.3, 1.0, smoothstep(TABLE, TABLE + 0.5, p.y));
}
/** The top of the table without its mirror image: rgb, and how strongly it mirrors. */
vec4 tableTop(vec3 p, vec3 v, float px) {
  vec2 k = 1.0 / vec2(36.0, 18.0);
  float stretch = px / max(-v.y, 0.05);
  vec4 w = textureGrad(woodT, (p.xz + vec2(7.0, 3.0)) * k, vec2(px, 0.0) * k, vec2(0.0, stretch) * k);
  float gap = length(p.xz) - OUTER, open = mix(0.06, 1.0, sat(gap / 3.5)) * smoothstep(-0.2, 0.1, gap);
  vec3 light = vec3(0.80, 0.78, 0.80) * 0.15 * u.wall.x * open + u.strip.rgb * strip(p.x) * 0.20 * exp((SLATZ - p.z) / 7.0);
  float fresnel = 0.05 + 0.80 * pow(1.0 - sat(-v.y), 4.0);
  return vec4(u.table.rgb * w.rgb * w.rgb * 4.0 * light * exp(-0.0003 * p.z * p.z), fresnel * (0.55 + 0.45 * w.a));
}

void main() {
  vec2 s = plane(vUv) - u.jit.xy * vec2(u.res.z, 1.0);
  vec3 o = u.cam.xyz, ray = viewRay(s), d = normalize(ray), sum = vec3(0.0);
  float slope = length(ray), unit = 1.5 / (u.cam.w * u.rres.y), weight = 1.0, depth = NONE, away = 0.0;
  for (int bounce = 0; bounce < 2; bounce++) {
    float mound, t = liquid(o, d, bounce == 0 ? 72 : 30, mound), best = t;
    int what = t < NONE * 0.5 ? 1 : 0;
    float ringT = ringOf(o, d);
    if (ringT < best) { best = ringT; what = 2; }
    if (d.y < 0.0) {
      float down = (TABLE - o.y) / d.y;
      if (down < best && down < wallAt(o, d)) { best = down; what = 3; }
    }
    int ball = -1;
    for (int i = 0; i < int(u.mound.z); i++) {
      vec3 c = o - u.drops[i].xyz;
      float B = dot(c, d), D = B * B - dot(c, c) + sq(u.drops[i].w);
      if (D > 0.0 && -B - sqrt(D) > 0.0 && -B - sqrt(D) < best) { best = -B - sqrt(D); what = 4; ball = i; }
    }
    vec3 p = o + d * best, col;
    float px = unit * (best + away);
    if (depth > NONE * 0.5) depth = what == 0 ? wallAt(o, d) : best;
    if (what == 3) {
      vec4 top = tableTop(p, d, px);
      sum += weight * top.rgb;
      weight *= top.w;
      if (weight < 0.004) break;
      // a waxed top: the image gets rougher the farther it is from the table
      vec4 n = texture(noiseT, p.xz * vec2(0.05, 0.31));
      o = p + vec3(0.0, 0.002, 0.0);
      d = reflect(d, normalize(vec3((n.r - 0.5) * 0.010, 1.0, (n.g - 0.5) * 0.011)));
      d.y = abs(d.y);
      unit *= 2.0;
      away = best;
      continue;
    }
    if (what == 1) col = wet(p, d, mound, px);
    else if (what == 2) col = brass(p, d, px);
    else if (what == 4) col = drop(p, normalize(p - u.drops[ball].xyz), d);
    else col = beyond(o, d, unit * (wallAt(o, d) + away)) * 0.5; // the liquid leads
    sum += weight * col;
    break;
  }
  fragColor = vec4(min(sum, vec3(24.0)), min(depth, 200.0) / slope);
}
`,z={ink:{mirror:[.115,.118,.125],oil:0,body:[.0012,.0012,.0015],table:[.19,.145,.12],room:1},mercury:{mirror:[.7,.72,.75],oil:0,body:[0,0,0],table:[.09,.085,.085],room:.85},gold:{mirror:[.95,.62,.22],oil:0,body:[.004,.0015,0],table:[.13,.095,.08],room:.8},petrol:{mirror:[.17,.17,.18],oil:.85,body:[8e-4,.001,.002],table:[.12,.1,.1],room:1}},B=Object.keys(z),V=[{name:`front`,eye:[0,5,36],aim:[0,1.75,0],span:20.5,focus:[0,1,3.6],aperture:.048,sway:1.8,tall:{eye:[0,6,36],aim:[0,1.2,0],span:15}},{name:`slant`,eye:[-17,8,25],aim:[0,.9,0],span:17,focus:[-1.6,1,2.6],aperture:.055,roll:-.012,sway:1.6,tall:{eye:[-13,9,26],aim:[0,.8,0],span:14.5}},{name:`low`,eye:[6,.6,27],aim:[.2,1.7,0],span:16.5,focus:[.8,1,3.4],aperture:.055,sway:1.4,tall:{eye:[5,.8,28],aim:[0,1.6,0],span:14}},{name:`macro`,eye:[-3,3.6,15],aim:[-.2,1.5,.6],span:7.6,focus:[-.4,1.8,2.4],aperture:.06,sway:.9,tall:{eye:[-2,3.6,15],aim:[0,1.6,.6],span:5.6}},{name:`high`,eye:[8,15,17],aim:[0,.1,.2],span:16,focus:[.6,1.4,1.2],aperture:.05,roll:.02,sway:1.6,tall:{eye:[5,21,17],aim:[0,-.2,0],span:14.5}},{name:`rim`,eye:[12.5,1.7,14],aim:[1.6,.7,0],span:9.5,focus:[2.6,.8,2.2],aperture:.07,roll:.01,sway:.8,tall:{eye:[11,2.2,16],aim:[.8,.8,0],span:8}}],H=async({container:n})=>{let r=new URLSearchParams(window.location.search),o=await v(n,`ferrofluid`,{...P,...i(j),wood:{fs:d},spikes:{vs:I,fs:L},scene:{fs:R,textures:[`mapT`,`woodT`,`noiseT`]}},N);if(!o.ok)return o.notice;let{gl:c,canvas:l,prog:f,ubo:p,passes:m}=o,_=p.data,x=e(c),C=s(c,m,f.wood),w=y(c,O,O,`rgba16f`),T=m.vertexArray(()=>{}),E=u(c,l,m,f,_,M),F=new a(`wave`),H=new h,U=new D,W=t(V,r,{beats:24,seconds:15,drop:[`front`,`low`,`slant`]}),G=B.find(e=>e===r.get(`look`)),K=r.get(`drop`)===`1`;U.held=S.find(e=>e===r.get(`figure`))??null;let q=z[G??`ink`],J=Array.from({length:k},()=>({x:0,z:0,age:9,force:0})),Y=0,X=(e,t,n)=>{J[Y=(Y+1)%k]={x:e,z:t,age:0,force:n}},Z=(e,t,n,r,i,a=0)=>{_.set([t,n,r,i],M[e]+a*4)};return o.instance({camera:W.views,resize:E.resize,frame({audio:e,settings:t,dt:n,time:r}){let i=H;E.adapt(n,r),i.update(e,n,t.sensitivity,t.speed,K),U.update(i,n,A,(e,t,n)=>X(e,t,n*.35)),i.strike>.2&&X(0,0,.05*i.strike),i.snap>.2&&X(0,0,.035*i.snap);let a=W.advance(i);E.shoot(W.shot,a,{step:i.step*(.16+.1*i.level),time:r,scale:t.scale,tallest:14,lowest:.2});let o=e=>g(e,t.hueShift);Z(`colA`,1,1,1,1.85),Z(`colB`,1,1,1,.05),Z(`fx`,0,0,1,0),F.update(i,n,_,M,{room:q.room,tint:q.table.map(e=>e*6),tone:o}),Z(`mound`,-4.699999999999999-2.2*(1-U.pull),U.top,U.drops.length,.004*i.bass*i.level),_.set([...o(q.mirror),q.oil],M.goo),_.set([...o(q.body),1],M.body),_.set([...q.table,1],M.table),J.forEach((e,t)=>{e.age+=i.step,Z(`ripple`,e.x,e.z,e.age,e.force*Math.min(1,e.age*12)*Math.exp(-e.age*1.6),t)}),U.drops.forEach((e,t)=>Z(`drops`,e.x,e.y,e.z,e.r,t)),_.set(U.spikes,M.spike),p.upload(),m.drawInstanced(w,f.spikes,T,6,96,{clear:!0,additive:!0}),E.draw(f.scene,[w.tex,C,x])},dispose(){E.dispose(),b(c,w),c.deleteTexture(C),c.deleteTexture(x)}})};_(`look`,`Liquid`,B,{standard:`ink`}),_(`figure`,`Figure`,S,{help:`Auto changes the figure with the music.`});export{H as default};