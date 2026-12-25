import{t as e}from"./shots-j3XGsknx.js";import{i as t,n,r}from"./audio-CJlcJ_wn.js";import{t as i}from"./mesh-CYj6Sb1A.js";import{a,i as o,n as s,r as c,t as l}from"./webgl2-dIQP40bx.js";import{t as u}from"./options-B0yfKLTx.js";var d=2073600,f=[[1,.85],[1,.75],[.9,.7],[.82,.65]],p=.25,m=3200,h=16,g=6,_=7,v=8,y=9,b=10,x={road:0,sidewalk:1,concrete:2,glass:3,metal:4,neonBlade:5,billboard:6,eqSpine:7,bridgeGlass:8,lampHead:9,underLed:10},S={res:1,rres:1,cam:1,camR:1,camU:1,camF:1,colA:1,colB:1,colC:1,skyTop:1,skyBot:1,audio0:1,audio1:1,audio2:1,phase0:1,lens:1,beamPos:4,beamDir:4,spec:8},C={},w=0,T=`layout(std140) uniform U {
`;for(let[e,t]of Object.entries(S))C[e]=w,w+=t*4,T+=`  vec4 ${e}${t>1?`[${t}]`:``};
`;T+=`} u;
`;var E=Math.PI*2,D=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),O=(e,t,n)=>e+(t-e)*n,k=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],A=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],ee=e=>Math.hypot(e[0],e[1],e[2]),te=e=>{let t=ee(e)||1;return[e[0]/t,e[1]/t,e[2]/t]},ne=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],j=(e,t,n)=>[O(e[0],t[0],n),O(e[1],t[1],n),O(e[2],t[2],n)];function M(e){let t=e>>>0;return()=>{t|=0,t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return(((e=e+Math.imul(e^e>>>7,61|e)^e)^e>>>14)>>>0)/4294967296}}function re(e,t){if(!t)return e;let n=t*Math.PI/180,r=Math.cos(n),i=(1-r)/3,a=Math.sqrt(1/3)*Math.sin(n);return[D(e[0]*(r+i)+e[1]*(i-a)+e[2]*(i+a)),D(e[0]*(i+a)+e[1]*(r+i)+e[2]*(i-a)),D(e[0]*(i-a)+e[1]*(i+a)+e[2]*(r+i))]}function ie(e){let t=M(133791),n=new Uint8Array(e*e*4),r=new Float32Array(e*e);for(let i=0;i<4;i++){r.fill(0);for(let n=8,i=1;n<=64;n*=2,i*=.55){let a=Float32Array.from({length:n*n},()=>t()),o=n/e;for(let t=0;t<e;t++){let s=t*o,c=Math.floor(s),l=s-c,u=l*l*(3-2*l),d=c*n,f=(c+1)%n*n;for(let s=0;s<e;s++){let c=s*o,l=Math.floor(c),p=c-l,m=p*p*(3-2*p),h=(l+1)%n;r[t*e+s]+=i*O(O(a[d+l],a[d+h],m),O(a[f+l],a[f+h],m),u)}}}let a=r.slice().sort(),o=a[Math.floor(a.length*.01)],s=a[Math.floor(a.length*.99)];for(let e=0;e<r.length;e++)n[e*4+i]=Math.round(255*D((r[e]-o)/Math.max(1e-4,s-o)))}return n}var ae=[{name:`rain`,colA:[.04,.86,1],colB:[1,.48,.11],colC:[1,.08,.34],skyTop:[.003,.008,.024],skyBot:[.012,.038,.068],haze:.85,exposure:1.16},{name:`smog`,colA:[.1,.92,.82],colB:[1,.4,.06],colC:[1,.2,.09],skyTop:[.016,.008,.004],skyBot:[.105,.042,.014],haze:1.22,exposure:1.12},{name:`overdrive`,colA:[.05,.92,1],colB:[.42,.32,1],colC:[1,.05,.58],skyTop:[.006,.003,.02],skyBot:[.036,.01,.062],haze:.92,exposure:1.18},{name:`dawn`,colA:[.18,.86,.96],colB:[1,.62,.28],colC:[.95,.28,.44],skyTop:[.009,.022,.052],skyBot:[.04,.088,.132],haze:.82,exposure:1.14}],oe=[{name:`canyon`,hold:16,aperture:0,reflect:!0,calmOk:!0,minWidth:38,view(e,t){let n=O(38,12,e),r=t*(1.8+1.6*Math.sin(e*2.2));return{pos:[r,5.4+Math.sin(e*1.5)*.9,n],look:[-r*.3,18,-95],foc:1.25,focusDist:55}}},{name:`puddle`,hold:12,aperture:.015,reflect:!0,calmOk:!0,minWidth:30,view(e,t){let n=t*O(4.8,2.2,e);return{pos:[n,1.18,O(24,6,e)],look:[-n*.25,13.5,-82],foc:1.65,focusDist:38}}},{name:`skyway`,hold:16,aperture:.01,reflect:!0,calmOk:!1,minWidth:34,view(e,t){let n=t*O(9.2,6.4,e),r=O(16,-22,e);return{pos:[n,17.5+1.4*Math.sin(e*2),r],look:[-t*9,21,r-56],foc:1.38,focusDist:44}}},{name:`facade`,hold:8,aperture:.02,reflect:!1,calmOk:!1,minWidth:20,view(e,t){let n=t>=0?1:-1;return{pos:[-n*O(4.8,2.5,e),O(19.5,24.5,e),O(-2.5,-10.5,e)],look:[n*20.5,22,-23.8],foc:2.05,focusDist:28}}},{name:`rooftop`,hold:16,aperture:0,reflect:!1,calmOk:!0,minWidth:52,view(e,t){let n=t*O(15,-6,e),r=O(52,22,e);return{pos:[n,66+3*Math.sin(e*1.4),r],look:[0,44,-135],foc:1.42,focusDist:120}}},{name:`overfly`,hold:16,aperture:0,reflect:!0,calmOk:!0,minWidth:48,view(e,t){let n=t*4.5*Math.sin(e*1.8),r=O(58,18,e);return{pos:[n,47,r],look:[-n*.2,6,r-88],foc:1.28,focusDist:75}}},{name:`vertigo`,hold:12,aperture:0,reflect:!1,calmOk:!1,minWidth:30,view(e,t){let n=O(-12,-30,e),r=t*2.2*Math.sin(e*2.4);return{pos:[r,2.5,n],look:[-r*.5,92,n-44],foc:.96,focusDist:42}}}];function se(){let e=1024,t=1024,n=document.createElement(`canvas`);n.width=e,n.height=t;let r=n.getContext(`2d`);r.fillStyle=`#000000`,r.fillRect(0,0,e,t);let i=[`VOLT`,`NEON`,`APEX`,`SYNC`,`KAI9`,`ZERO`,`FLUX`,`GRID`,`CORE`,`DRFT`,`CYBR`,`OMNI`,`NOVA`,`PULS`,`ECHO`,`DATA`],a=[`01`,`04`,`07`,`09`,`12`,`18`,`24`,`33`,`42`,`55`,`68`,`77`,`81`,`88`,`94`,`99`],o=[[[.15,.15,.85,.15],[.5,.15,.5,.88],[.22,.45,.78,.45],[.25,.45,.25,.78],[.75,.45,.75,.78]],[[.2,.15,.8,.15],[.2,.15,.2,.85],[.8,.15,.8,.85],[.2,.5,.8,.5],[.2,.85,.8,.85]],[[.15,.22,.85,.22],[.5,.08,.5,.92],[.5,.28,.18,.78],[.5,.28,.82,.78]],[[.18,.18,.82,.18],[.25,.42,.75,.42],[.15,.68,.85,.68],[.5,.18,.5,.88]],[[.22,.14,.22,.86],[.22,.35,.82,.35],[.78,.35,.68,.86],[.42,.58,.72,.58]],[[.15,.25,.85,.25],[.35,.1,.22,.88],[.65,.1,.78,.88],[.28,.62,.72,.62]],[[.2,.15,.8,.15],[.8,.15,.8,.55],[.2,.55,.8,.55],[.35,.55,.2,.9],[.6,.55,.82,.9]],[[.5,.1,.18,.45],[.5,.1,.82,.45],[.25,.48,.75,.48],[.25,.48,.25,.88],[.75,.48,.75,.88],[.25,.88,.75,.88]],[[.18,.2,.82,.2],[.18,.2,.18,.55],[.82,.2,.82,.88],[.18,.55,.82,.55],[.32,.72,.68,.72]],[[.25,.12,.25,.88],[.52,.18,.52,.82],[.78,.12,.78,.88],[.25,.5,.78,.5]],[[.18,.15,.82,.15],[.82,.15,.22,.85],[.22,.85,.82,.85],[.22,.48,.65,.48]],[[.16,.22,.84,.22],[.16,.78,.84,.78],[.32,.22,.32,.78],[.68,.22,.68,.78],[.32,.5,.68,.5]]],s=M(40499);for(let e=0;e<16;e++){let t=e%8,n=Math.floor(e/8),c=t*128,l=n*512,u=c+11,d=l+11,f=e%3==1,p=e%2==0;r.fillStyle=`rgb(8, 6, 4)`,r.fillRect(u,d,106,490),r.strokeStyle=f?`rgb(255, 90, 210)`:`rgb(235, 35, 175)`,r.lineWidth=4,r.strokeRect(u+3,d+3,100,484),r.strokeStyle=`rgb(120, 220, 90)`,r.lineWidth=1.5,r.strokeRect(u+8,d+8,90,474);let m=p?78:54;f?(r.fillStyle=`rgb(220, 40, 120)`,r.fillRect(u+8,d+8,90,474),r.fillStyle=`rgb(10, 10, 10)`,r.fillRect(u+12,d+12,82,m-8)):(r.fillStyle=`rgb(50, 240, 140)`,r.fillRect(u+10,d+10,86,m-8)),r.save(),r.font=`900 32px ui-monospace, "Arial Black", Impact, sans-serif`,r.textAlign=`center`,r.textBaseline=`middle`,r.fillStyle=f?`rgb(255, 220, 255)`:`rgb(8, 8, 8)`,r.fillText(p?a[e]:i[e],c+64,d+10+(m-8)*.52),r.restore();let h=d+m+14,g=490-m-72,_=3+e%2,v=g/_;r.lineCap=`square`,r.lineJoin=`miter`;for(let t=0;t<_;t++){let n=c+28,i=h+t*v+6,a=v-12,l=o[(e*3+t*5+Math.floor(s()*4))%o.length];r.strokeStyle=f?`rgb(15, 10, 10)`:`rgb(255, 60, 190)`,r.lineWidth=f?8.5:7.5,r.beginPath();for(let[e,t,o,s]of l)r.moveTo(n+e*72,i+t*a),r.lineTo(n+o*72,i+s*a);r.stroke(),f||(r.strokeStyle=t===0?`rgb(90, 255, 220)`:`rgb(255, 110, 255)`,r.lineWidth=3.2,r.stroke())}let y=d+490-50;r.fillStyle=f?`rgb(12, 12, 12)`:`rgb(245, 70, 130)`,r.fillRect(u+12,y-4,82,3),r.save(),r.font=`800 22px ui-monospace, "Cascadia Mono", Consolas, sans-serif`,r.textAlign=`center`,r.textBaseline=`middle`,r.fillStyle=f?`rgb(10, 10, 10)`:`rgb(100, 255, 210)`,r.fillText(i[e],c+64,y+20),r.restore(),r.fillStyle=`rgba(0, 0, 0, 0.14)`;for(let e=d;e<d+490;e+=6)r.fillRect(u,e,106,2)}return n}function ce(){let e=new i,t=[],n=[],r=[],a=[],o=[],s=(n=0,r=0)=>{for(;t.length<e.vertices*2;)t.push(n,r)},c=(t,n,r,i,a=0)=>{e.box(t,n,r,i,a),s(0,0)},l=(n,r,i,a,o,s,c,l,u,d,f)=>{let p=e.vertices,m=[[n,o],[r,s],[i,c],[a,l]];for(let[n,r]of m)e.pos.push(n[0],n[1],n[2],d),e.nrm.push(u[0],u[1],u[2],f),t.push(r[0],r[1]);A(ne(k(r,n),k(i,n)),u)>=0?e.idx.push(p,p+1,p+2,p,p+2,p+3):e.idx.push(p,p+2,p+1,p,p+3,p+2)},u=(e,t,n,r,i,a,o,s,u)=>{c([e,t,n],[r+.16,i+.18,a],.05,x.metal,0);let d=u>0?e+r*.5+1.1:e-r*.5-1.1,f=(e+u*r*.5+d)*.5,p=Math.abs(d-(e+u*r*.5));for(let e of[-i*.34,i*.34])c([f,t+e,n],[p,.18,.18],.03,x.metal,0);let m=o%8,h=Math.floor(o/8)%2,g=m/8,_=(m+1)/8,v=h/2,y=(h+1)/2,b=o+s*32+(u>0?128:0),S=e-r*.5,C=e+r*.5,w=t-i*.5,T=t+i*.5,E=n+a*.5+.02,D=n-a*.5-.02;l([S,T,E],[C,T,E],[C,w,E],[S,w,E],[g,v],[_,v],[_,y],[g,y],[0,0,1],x.neonBlade,b),l([C,T,D],[S,T,D],[S,w,D],[C,w,D],[g,v],[_,v],[_,y],[g,y],[0,0,-1],x.neonBlade,b)},d=(e,t,n,r,i,a,s,c)=>{let u=t+i,d=(a+s)*.5;o.push([e+Math.cos(d)*r,t+i*.5,n+Math.sin(d)*r]);for(let i=0;i<18;i++){let o=i/18,d=(i+1)/18,f=O(a,s,o),p=O(a,s,d),m=Math.cos(f),h=Math.sin(f),g=Math.cos(p),_=Math.sin(p),v=te([m+g,0,h+_]),y=[e+m*r,u,n+h*r],b=[e+g*r,u,n+_*r],S=[e+g*r,t,n+_*r],C=[e+m*r,t,n+h*r];l(y,b,S,C,[o,0],[d,0],[d,1],[o,1],v,x.billboard,c);let w=r+.35;for(let r of[u+.35,t-.35]){let t=[e+m*w,r+.32,n+h*w],i=[e+g*w,r+.32,n+_*w],a=[e+g*w,r-.32,n+_*w],o=[e+m*w,r-.32,n+h*w];l(t,i,a,o,[0,0],[1,0],[1,1],[0,1],v,x.metal,0)}}},f=(e,t,n,r,i,a,o,s,c)=>{let u=te([a,0,o]);l([e,n,r],[e,n,i],[e,t,i],[e,t,r],[s,1],[s+c,1],[s+c,0],[s,0],u,x.eqSpine,s*32)};l([-140,-.02,125],[140,-.02,125],[140,-.02,-195],[-140,-.02,-195],[0,0],[1,0],[1,1],[0,1],[0,1,0],x.sidewalk,0),l([-15.5,0,110],[15.5,0,110],[15.5,0,-185],[-15.5,0,-185],[0,0],[1,0],[1,1],[0,1],[0,1,0],x.road,0);for(let e of[-64,0,56])l([-85,.01,e+8],[85,.01,e+8],[85,.01,e-8],[-85,.01,e-8],[0,0],[1,0],[1,1],[0,1],[0,1,0],x.road,1);let p=[[-165,-72],[-56,-8],[8,48],[64,105]];for(let e of[-1,1])for(let[t,n]of p)c([e*18.8,.14,(t+n)*.5],[6.6,.28,n-t],.07,x.sidewalk,+(e>0));for(let e of[-64,0])for(let t of[-1,1])c([t*58,28,e],[16,56,18],.35,x.glass,70+ +(t>0)+Math.abs(e));for(let e=-132;e<=60;e+=24)if(!(Math.abs(e+64)<8||Math.abs(e)<8))for(let t of[-1,1]){let n=t*15.7;c([n,3.8,e],[.22,7.6,.22],.04,x.metal,0),c([n-t*1.35,7.55,e],[2.8,.16,.22],.03,x.metal,0);let i=n-t*2.45;c([i,7.42,e],[.95,.14,.36],.02,x.lampHead,0),e>=-110&&e<=42&&r.push([i,7.3,e])}let m=M(8082049),h=(e,t,r,i,a,o,s,l)=>{let u=e-r*.5*l,d=Math.min(13,a*.2);if(c([e,d*.5,t],[r+1.4,d,i+1.2],.28,x.concrete,s),c([e,d+.35,t],[r+2,.7,i+1.8],.12,x.metal,s),o===0){let o=a*.62;c([e,d+(o-d)*.5,t],[r,o-d,i],.38,x.glass,s);for(let n of[-1,1])for(let a of[-1,1])c([e+r*.46*n,o*.5,t+i*.46*a],[1.6,o,1.6],.22,x.concrete,s);let l=a*.86;c([e,o+(l-o)*.5,t],[r*.76,l-o,i*.76],.32,x.glass,s+3),c([e,l+(a-l)*.5,t],[r*.52,a-l,i*.52],.24,x.concrete,s),c([e+r*.12,a+1.8,t-i*.1],[r*.26,3.6,i*.24],.15,x.metal,0);let u=14+m()*14;c([e-r*.1,a+u*.5,t],[.32,u,.32],.05,x.metal,0),n.push([e-r*.1,a+u+.4,t])}else if(o===1){c([e,d+(a-d)*.5,t],[r*.94,a-d,i*.94],.28,x.glass,s);for(let e=0;e<4;e++){let n=t+O(-i*.42,i*.42,e/3);c([u-l*.15,d+(a-d)*.5,n],[.75,a-d+1.2,.62],.1,x.metal,s)}c([e,a*.56,t],[r*1.02,2.2,i*1.02],.14,x.metal,s),c([e,a+1,t],[r*1.04,2,i*1.04],.2,x.concrete,s),n.push([e+l*r*.38,a+2.5,t+i*.38])}else if(o===2){let o=i*.38;c([e,d+(a-d)*.5,t-i*.28],[r,a-d,o],.3,x.glass,s),c([e,d+(a*.9-d)*.5,t+i*.28],[r,a*.9-d,o],.3,x.glass,s+5),c([e,d+(a*.88-d)*.5,t],[r*.72,a*.88-d,i*.26],.16,x.concrete,s);let p=u+r*.12*l;f(p,d+2,a*.86,t-i*.11,t+i*.11,-l,0,s%4*.2,.35),c([e,a*.88+1.2,t],[r*.92,2.4,i*.92],.2,x.metal,0),n.push([e,a+1.8,t-i*.28])}else{let o=a*.56;c([e,d+(o-d)*.5,t],[r,o-d,i],.34,x.glass,s);for(let n of[-1,1])c([e+r*.45*n,d+(o-d)*.5,t+i*.46],[2.2,o-d,1.8],.2,x.concrete,s);c([e+l*r*.12,o+(a-o)*.5,t-i*.08],[r*.72,a-o,i*.72],.3,x.glass,s+7),c([e+l*r*.12,a+1.5,t-i*.08],[r*.42,3,i*.4],.16,x.metal,0);let u=12+m()*10;c([e+l*r*.2,a+u*.5,t+i*.12],[.28,u,.28],.04,x.metal,0),n.push([e+l*r*.2,a+u+.4,t+i*.12])}},g=[80,32,-26,-46,-86,-112,-134],_=1;for(let e=0;e<g.length;e++){let t=g[e];for(let n of[-1,1]){let r=18+_*7%7,i=17+_*5%6,o=54+_*19%44+(t<-70?18:0);if(h(n*(22+r*.5),t,r,i,o,(e+ +(n>0))%4,_,n),(e===3||e===4)&&a.length<4&&a.push([n*22.5,28+(e===4?14:0),t-8]),t>=-120&&t<=42){let r=e===2||e===3?2:1;for(let e=0;e<r;e++){let r=t+(e===0?i*.34:-i*.32),a=10.5+(_*11+e*7)%19,o=7.5+(_*3+e*5)%6,s=2.3+e%2*.4,c=n*(20.4-s*.42);Math.abs(r+24)<7.2&&a>10&&a<34&&(r=-33.2),Math.abs(r+76)<7.5&&a>18&&a<45&&(r=-87),u(c,a,r,s,o,.34,(_*3+e*5)%16,(_+e)%3,n)}}_++}}let v=[44,-12,-52,-94,-128];for(let e=0;e<v.length;e++){let t=v[e];for(let e of[-1,1]){let n=26+_*5%10,r=24+_*7%8,i=92+_*23%52;h(e*(56+n*.5),t,n,r,i,(_+1)%3,_,e),_++}}d(23.8,13.5,-24.5,5.5,16.5,Math.PI*.54,Math.PI*1.16,0),d(-23.8,15.5,-23.5,5.4,15.5,-Math.PI*.16,Math.PI*.46,1),d(24,22,-76,5.8,18,Math.PI*.54,Math.PI*1.16,2),d(-24,25,-76,5.8,17,-Math.PI*.16,Math.PI*.46,3);let y=-162;c([-23,12,y],[26,24,24],.45,x.concrete,91),c([23,12,y],[26,24,24],.45,x.concrete,92);for(let e of[-1,1]){let t=e*23;c([t,62,y],[22,82,22],.42,x.glass,e>0?93:94),c([t+e*1.5,114,y],[15,28,16],.35,x.glass,e>0?95:96),c([t+e*2,134,y],[9,14,10],.25,x.concrete,97),c([t+e*2,152,y],[.55,24,.55],.08,x.metal,0),n.push([t+e*2,164.6,y]);let r=t-4.5,i=t+4.5;l([r,98,-150.8],[i,98,-150.8],[i,26,-150.8],[r,26,-150.8],[e>0?.5:0,1],[e>0?1:.5,1],[e>0?1:.5,0],[e>0?.5:0,0],[0,0,1],x.eqSpine,e>0?16:0)}c([0,76,y],[26,4.4,7.5],.22,x.bridgeGlass,1),c([0,73.5,y],[27,.9,8.2],.12,x.underLed,2),[[-46,27.5,5.4],[-98,44,6.2],[16,33,4.8]].forEach(([e,t,n],r)=>{c([0,t-2.1,e],[44.5,.9,n+.8],.12,x.metal,r),c([0,t+2.2,e],[44.5,.9,n+.8],.12,x.metal,r),c([0,t,e],[44,3.4,n],.14,x.bridgeGlass,r),c([0,t-2.65,e],[41,.35,.65],.05,x.underLed,r)});let b=11.2;for(let e of[-1,1])c([e*17.4,b*.5-.3,-34],[1.9,10.6,2.4],.2,x.concrete,40),c([e*17.4,10.1,-34],[3.6,1.1,3.2],.16,x.concrete,40);return c([0,b,-34],[96,1.15,4.2],.14,x.metal,41),c([0,12.149999999999999,-32.05],[96,.72,.26],.05,x.metal,41),c([0,12.149999999999999,-35.95],[96,.72,.26],.05,x.metal,41),c([0,10.549999999999999,-32.5],[42,.2,.2],.03,x.underLed,3),s(0,0),{pos:new Float32Array(e.pos),nrm:new Float32Array(e.nrm),uv:new Float32Array(t),idx:new Uint32Array(e.idx),strobes:n,lampLights:r,searchBases:a,billboardCenters:o}}var N=T+`
#define NEAR ${p}
#define FAR ${260 .toFixed(1)}
const float PI = 3.14159265;
float sat(float x) { return clamp(x, 0.0, 1.0); }
float p5(float x) { float y = x * x; return y * y * x; }
float linearZ(float d) { return 2.0 * NEAR * FAR / (FAR + NEAR - (d * 2.0 - 1.0) * (FAR - NEAR)); }
float bar(float i) { int k = int(clamp(i, 0.0, 31.0)); return u.spec[k >> 2][k & 3]; }
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p + 5.588238 * mod(u.res.w, 64.0), vec2(0.06711056, 0.00583715)))); }
vec2 plane(vec2 uv) { return vec2((uv.x * 2.0 - 1.0) * u.res.z, 1.0 - uv.y * 2.0); }
vec3 viewRay(vec2 q) { return (q.x * u.camR.xyz + q.y * u.camU.xyz) / u.cam.w + u.camF.xyz; }

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

vec3 skyColour(vec3 rd, sampler2D noiseT) {
  float h = clamp(rd.y, -0.05, 1.0);
  float horizon = pow(1.0 - sat(h), 2.8);
  vec3 c = mix(u.skyTop.rgb, u.skyBot.rgb, horizon);
  // Subtle luminous canyon horizon glow & cloud layer
  float az = exp(-abs(rd.x) * 2.2) * smoothstep(-0.02, 0.38, h) * exp(-h * 3.6);
  c += mix(u.colA.rgb, u.colB.rgb, 0.25) * az * (0.14 + 0.08 * u.audio0.x);
  if (rd.y > 0.02) {
    vec2 cuv = rd.xz / (rd.y + 0.22) * 0.14 + vec2(0.0, u.phase0.x * 0.005);
    float cl = texture(noiseT, cuv).r * 0.65 + texture(noiseT, cuv * 2.4 + 0.3).g * 0.35;
    float band = smoothstep(0.02, 0.22, rd.y) * (1.0 - smoothstep(0.45, 0.95, rd.y));
    c += mix(u.skyBot.rgb, u.colA.rgb * 0.3, 0.35) * smoothstep(0.45, 0.85, cl) * band * 0.45;
  }
  return c;
}
`,le=l+N+`
uniform sampler2D noiseT;
uniform float uMirror;
void main() {
  vec3 rd = normalize(viewRay(plane(vUv)));
  if (uMirror > 0.5) rd.y = abs(rd.y);
  vec3 c = skyColour(rd, noiseT);
  fragColor = vec4(c, FAR);
}
`,ue=N+`
layout(location = 0) in vec4 aPos; // xyz, mat
layout(location = 1) in vec4 aNrm; // nx,ny,nz, extra
layout(location = 2) in vec2 aUv;
uniform float uMirror;
out vec3 wp;
out vec3 wn;
out vec2 vTex;
flat out float vMat;
flat out float vExtra;
out float vViewZ;
void main() {
  wp = aPos.xyz;
  wn = aNrm.xyz;
  vTex = aUv;
  vMat = aPos.w;
  vExtra = aNrm.w;
  vec3 p = wp;
  if (uMirror > 0.5) p.y = -p.y;
  p -= u.cam.xyz;
  float z = dot(p, u.camF.xyz);
  vViewZ = z;
  vec2 c = vec2(dot(p, u.camR.xyz) / u.res.z, dot(p, u.camU.xyz)) * u.cam.w;
  gl_Position = vec4(c.x, c.y * FLIP_Y, ((FAR + NEAR) * z - 2.0 * FAR * NEAR) / (FAR - NEAR), z);
}
`,de=N+`
in vec3 wp;
in vec3 wn;
in vec2 vTex;
flat in float vMat;
flat in float vExtra;
in float vViewZ;
out vec4 fragColor;

uniform float uMirror;
uniform sampler2D atlasT;
uniform sampler2D noiseT;
uniform sampler2D audioT;
uniform sampler2D reflT;

#define M(x) (vMat > float(x) - 0.5 && vMat < float(x) + 0.5)

float seen(float w, float px) { return smoothstep(0.75, 0.22, px / max(w, 1e-4)); }

float ggx(float nh, float nl, float nv, float a) {
  float a2 = a * a;
  float d = nh * nh * (a2 - 1.0) + 1.0;
  float k = a * 0.5;
  return a2 / (PI * d * d) * 0.25 / ((nl * (1.0 - k) + k) * (nv * (1.0 - k) + k));
}

vec3 envTerm(vec3 f0, float rough, float nv) {
  vec4 r = rough * vec4(-1.0, -0.0275, -0.572, 0.022) + vec4(1.0, 0.0425, 1.04, -0.04);
  float a = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y;
  vec2 ab = vec2(-1.04, 1.04) * a + r.zw;
  return f0 * ab.x + ab.y;
}

vec3 neonEnv(vec3 r, vec3 p, float rough) {
  vec3 sky = skyColour(r, noiseT);
  // Subtle canyon neon bounce from left/right walls & warm road below
  float horiz = exp(-abs(r.y) * 3.5);
  float sideGlow = abs(r.x) * horiz;
  vec3 wallGlow = mix(u.colA.rgb, u.colC.rgb, smoothstep(-0.4, 0.4, sin(p.z * 0.06 + r.x * 2.0))) * 0.22;
  vec3 streetGlow = u.colB.rgb * smoothstep(0.15, -0.45, r.y) * 0.16;
  return (sky * (0.9 + 0.4 * (1.0 - rough)) + wallGlow * sideGlow + streetGlow) * (1.0 - 0.25 * u.audio2.x);
}

void main() {
  if (uMirror > 0.5 && wp.y < 0.0) discard;

  vec3 n = normalize(wn);
  vec3 camPos = u.cam.xyz;
  if (uMirror > 0.5) camPos.y = -camPos.y;
  vec3 v = normalize(camPos - wp);
  float dist = length(camPos - wp);
  float px = length(fwidth(wp));

  vec3 albedo = vec3(0.025);
  vec3 f0 = vec3(0.04);
  float rough = 0.5;
  float met = 0.0;
  vec3 emit = vec3(0.0);

  float energy = u.audio0.x;
  float kick = u.audio0.y;
  float snare = u.audio0.z;
  float hat = u.audio0.w;
  float bass = u.audio1.y;
  float mids = u.audio1.z;
  float scanY = u.camU.w;
  float scanInt = u.camF.w;
  float shockY = u.audio2.y;

  // --- Material evaluation ---
  if (M(${x.road})) {
    vec4 nBig = texture(noiseT, wp.xz * 0.026);
    vec4 nFine = texture(noiseT, wp.xz * 0.36);
    float puddle = smoothstep(0.30, 0.64, nBig.r * 0.72 + nBig.g * 0.28);
    albedo = mix(vec3(0.011, 0.012, 0.015), vec3(0.004, 0.005, 0.007), puddle) * (0.75 + 0.45 * nFine.b);

    // Sleek double-amber center divider + dashed lane lines + glowing embedded road-stud cat's-eyes
    if (vExtra < 0.5) {
      float dash = smoothstep(0.18, 0.22, fract(wp.z * 0.075)) * smoothstep(0.64, 0.60, fract(wp.z * 0.075));
      float laneX = min(abs(abs(wp.x) - 5.2), abs(abs(wp.x) - 10.4));
      float laneLine = smoothstep(0.09 + px * 0.5, 0.035, laneX) * dash;
      float edgeLine = smoothstep(0.11 + px * 0.5, 0.045, abs(abs(wp.x) - 14.4));
      float centerLine = smoothstep(0.08 + px * 0.4, 0.03, abs(abs(wp.x) - 0.22));
      float mark = max(laneLine * 0.48, edgeLine * 0.62) * (1.0 - 0.65 * puddle);
      albedo = mix(albedo, vec3(0.08, 0.085, 0.092), mark);
      albedo = mix(albedo, vec3(0.14, 0.09, 0.025), centerLine * (1.0 - 0.55 * puddle));

      // Glowing recessed center-line amber cat's-eye studs every 6m (pulse gently on kick!)
      float studZ = abs(fract(wp.z / 6.0) - 0.5) * 6.0;
      float stud = smoothstep(0.14 + px * 0.5, 0.04, length(vec2(wp.x, studZ)));
      emit += u.colB.rgb * stud * (1.3 + 1.4 * kick);
    }

    // Concentric raindrop ripples in wet puddles (bass + kick expand amplitude)
    vec2 rpUv = wp.xz * 0.78;
    vec2 cell = floor(rpUv);
    vec2 cf = fract(rpUv) - 0.5;
    float rSeed = hash21(cell);
    float rAge = fract(u.phase0.z * 0.55 + rSeed);
    float rDist = length(cf);
    float ring = sin((rDist - rAge * 0.52) * 38.0) * exp(-abs(rDist - rAge * 0.52) * 16.0) * (1.0 - rAge);
    vec2 rGrad = normalize(cf + 1e-4) * ring * puddle * (0.012 + 0.022 * bass + 0.018 * kick) * seen(0.26, px);

    vec2 asphaltBump = (nFine.rg - 0.5) * mix(0.09, 0.006, puddle) * seen(0.08, px);
    n = normalize(vec3(asphaltBump.x + rGrad.x, 1.0, asphaltBump.y + rGrad.y));
    rough = mix(0.28 + 0.16 * nFine.a, 0.032 + 0.025 * nBig.b, puddle);

    // Crisp wet lidar street grid bounce when scan approaches street level
    float streetScan = exp(-abs(scanY - 0.8) * 0.22) * scanInt;
    if (streetScan > 0.01) {
      vec2 gf = abs(fract(wp.xz * 0.25) - 0.5);
      float gl = smoothstep(0.475, 0.496, max(gf.x, gf.y)) * seen(0.25, px);
      emit += u.colA.rgb * gl * streetScan * 1.6;
    }
  } else if (M(${x.sidewalk})) {
    vec4 nT = texture(noiseT, wp.xz * 0.14);
    float wet = smoothstep(0.40, 0.70, nT.g);
    vec2 slab = abs(fract(wp.xz * 0.5) - 0.5);
    float seam = smoothstep(0.46, 0.495, max(slab.x, slab.y)) * seen(0.06, px);
    albedo = vec3(0.016, 0.018, 0.022) * (0.76 + 0.36 * nT.r) * (1.0 - 0.65 * seam);
    rough = mix(0.36, 0.065, wet);
    n = normalize(n + vec3(nT.b - 0.5, 0.0, nT.a - 0.5) * 0.028 * seen(0.15, px));
  } else if (M(${x.concrete})) {
    vec2 uv = abs(n.y) > 0.6 ? wp.xz : (abs(n.x) > 0.6 ? wp.zy : wp.xy);
    vec4 nT = texture(noiseT, uv * 0.08 + vExtra * 0.13);
    vec4 nF = texture(noiseT, uv * 0.42);
    // Architectural precast concrete panel joints
    vec2 pan = abs(fract(uv * vec2(0.24, 0.32)) - 0.5);
    float joint = smoothstep(0.475, 0.498, max(pan.x, pan.y)) * seen(0.12, px);
    float streak = texture(noiseT, vec2(uv.x * 0.35, uv.y * 0.04)).b;
    albedo = vec3(0.018, 0.021, 0.027) * (0.72 + 0.42 * nT.r) * (1.0 - 0.55 * joint) * mix(0.75, 1.0, streak);
    rough = mix(0.56 + 0.18 * nF.g, 0.22, smoothstep(0.55, 0.85, streak));

    // Realistic nocturnal Tokyo/cyberpunk ground-floor storefronts (recessed multi-pane warm windows + thin neon trim)
    if (abs(n.y) < 0.4 && wp.y > 0.3 && wp.y < 11.4 && abs(wp.x) > 18.0 && abs(wp.x) < 48.0) {
      float bay = floor(uv.x / 5.2);
      float bf = fract(uv.x / 5.2);
      float pilaster = smoothstep(0.09, 0.14, bf) * smoothstep(0.91, 0.86, bf);
      float shopSeed = hash21(vec2(bay, vExtra * 3.1));
      // Ground-floor recessed display glazing (y = 0.9..3.9m) with vertical door/window mullions
      float win1 = smoothstep(0.85, 1.10, wp.y) * smoothstep(4.0, 3.75, wp.y) * pilaster * step(0.28, shopSeed);
      // Narrow upper mezzanine ribbon window (y = 6.8..8.5m)
      float win2 = smoothstep(6.7, 6.95, wp.y) * smoothstep(8.6, 8.35, wp.y) * pilaster * step(0.54, hash21(vec2(bay + 11.0, vExtra)));
      float winMask = max(win1, win2);
      if (winMask > 0.01) {
        // Multi-pane vertical framing + dark lower counter/display silhouettes inside shop
        float mullion = smoothstep(0.06, 0.12, fract(bf * 4.0)) * smoothstep(0.94, 0.88, fract(bf * 4.0));
        float paneFrame = mix(0.65, mullion, seen(0.26, px));
        float interiorDepth = smoothstep(0.95, 3.6, wp.y);
        float shelfSil = 1.0 - 0.55 * step(0.55, hash21(vec2(floor(bf * 4.0), bay + vExtra))) * (1.0 - smoothstep(1.4, 2.6, wp.y));
        // Mostly rich warm tungsten/amber interiors with occasional cool cyan tech-shop glow
        vec3 shopCol = shopSeed > 0.45 ? mix(u.colB.rgb, vec3(1.0, 0.78, 0.44), 0.38)
                                       : mix(u.colA.rgb, vec3(0.75, 0.94, 1.0), 0.32);
        emit += shopCol * winMask * paneFrame * (0.22 + 0.78 * interiorDepth) * shelfSil * (0.62 + 0.32 * energy + 0.42 * kick);
        rough = mix(rough, 0.06, winMask);
      }
      // Razor-thin glowing horizontal neon fascia tube above shopfront (y = 4.65m) & cornice trim (y = 10.6m)
      float tube = smoothstep(0.13 + px * 0.4, 0.02, abs(wp.y - 4.65)) * pilaster * step(0.30, shopSeed);
      vec3 tubeCol = shopSeed > 0.62 ? u.colC.rgb : (shopSeed > 0.40 ? u.colA.rgb : u.colB.rgb);
      emit += tubeCol * tube * (2.6 + 1.8 * kick + 1.1 * snare);
    }
  } else if (M(${x.glass})) {
    // Sleek nocturnal curtain-wall skyscraper: crisp dark horizontal spandrel floor slabs + recessed ribbon windows
    vec2 uv = abs(n.x) > 0.6 ? wp.zy : wp.xy;
    float floorH = 3.1;
    float bayW = 1.35;
    vec2 cell = floor(uv / vec2(bayW, floorH));
    vec2 f = fract(uv / vec2(bayW, floorH));

    // Horizontal structural spandrel slabs (1.4m tall -> stays razor-crisp far down the canyon!)
    float sSlab = seen(1.1, px);
    float sMul = seen(0.28, px);
    float ribbonY = smoothstep(0.26, 0.33, f.y) * smoothstep(0.74, 0.67, f.y);
    float mulX = smoothstep(0.11, 0.19, f.x) * smoothstep(0.89, 0.81, f.x);
    float glassY = mix(0.45, ribbonY, sSlab);
    float glassX = mix(0.82, mulX, sMul);
    float pane = glassY * glassX;

    albedo = mix(vec3(0.014, 0.017, 0.023), vec3(0.004, 0.006, 0.010), pane);
    rough = mix(0.48, 0.045 + 0.05 * texture(noiseT, uv * 0.08).r, pane);
    f0 = mix(vec3(0.04), vec3(0.10, 0.12, 0.15), pane);

    // Only vertical faces have lit interior suites (roofs stay dark brutalist concrete)
    if (abs(n.y) < 0.5) {
      // Cluster occupancy into realistic horizontal office suites (3-6 narrow panes) with dark gaps
      vec2 suiteCell = vec2(floor(cell.x / 4.0), cell.y);
      float hSuite = hash21(suiteCell + vec2(vExtra * 3.17, vExtra * 1.71));
      float hPane = hash21(cell + vec2(vExtra * 5.13, 13.7));
      float hFloor = hash21(vec2(cell.y, vExtra * 2.31));
      float midWave = 0.5 + 0.5 * sin(cell.y * 0.32 - u.phase0.x * 1.6 + vExtra * 1.9);
      float suiteLit = step(0.76 - 0.14 * hFloor - 0.07 * mids * midWave, hSuite);
      float occ = max(suiteLit * step(0.26, hPane), step(0.93, hPane));

      // Recessed interior light gradient (bright ceiling fluorescent/tungsten, dark desk sill below)
      float ceilingGrad = smoothstep(0.26, 0.72, f.y);
      float blinds = 1.0 - 0.28 * smoothstep(0.55, 0.88, sin(f.y * 56.0 + hPane * 6.0)) * seen(0.12, px);

      // Rich tungsten gold + cool pale ice-cyan offices
      float isWarm = step(0.40, hash21(suiteCell + vec2(17.3, vExtra)));
      vec3 coolOffice = mix(u.colA.rgb, vec3(0.84, 0.96, 1.0), 0.65);
      vec3 warmRoom = mix(u.colB.rgb, vec3(1.0, 0.78, 0.44), 0.42);
      vec3 roomCol = mix(coolOffice, warmRoom, isWarm);
      float br = (0.25 + 0.75 * fract(hSuite * 17.3 + hPane * 3.1)) * (0.28 + 0.72 * ceilingGrad) * blinds;

      float bWeight = step(0.42, fract(vExtra * 0.371));
      float pulseBoost = 1.0 + kick * (0.35 + 1.55 * bWeight);
      emit += roomCol * occ * pane * br * 1.15 * pulseBoost;

      // Thin crisp architectural accent LED cornice every 9 floors
      float stripFloor = step(0.96, fract(cell.y / 9.0 + 0.01));
      float stripLine = smoothstep(0.045, 0.0, abs(f.y - 0.08)) * seen(0.25, px);
      float bSpec = bar(mod(vExtra * 3.0 + cell.y * 0.25, 32.0));
      emit += mix(u.colA.rgb, u.colC.rgb, fract(vExtra * 0.43)) * stripFloor * stripLine * (0.45 + 1.9 * bSpec + 2.1 * kick);
    } else {
      albedo = vec3(0.014, 0.016, 0.021);
      rough = 0.5;
    }
  } else if (M(${x.metal})) {
    vec4 nT = texture(noiseT, (wp.xy + wp.zy) * 0.25);
    albedo = vec3(0.14, 0.17, 0.22) * (0.72 + 0.45 * nT.r);
    f0 = vec3(0.30, 0.34, 0.40);
    met = 0.85;
    rough = 0.22 + 0.16 * nT.g;
  } else if (M(${x.neonBlade})) {
    // Cantilevered vertical neon kanji/cyber-glyph blade sign from Canvas 2D atlas
    float side = step(100.0, vExtra);
    float rem = vExtra - side * 128.0;
    float colorGroup = floor(rem / 32.0);
    float tileId = rem - colorGroup * 32.0;

    // Snare hits create crisp horizontal holographic glitch & discharge on neon signs!
    vec2 suv = vTex;
    float slice = floor(vTex.y * 28.0);
    float gRnd = hash21(vec2(slice, floor(u.phase0.w * 24.0) + tileId));
    float glitchAmt = snare * step(0.55, gRnd) * 0.018;
    suv.x = clamp(suv.x + (gRnd - 0.5) * glitchAmt, floor(vTex.x * 8.0) / 8.0 + 0.002, (floor(vTex.x * 8.0) + 1.0) / 8.0 - 0.002);

    vec3 mask = texture(atlasT, suv).rgb;
    vec3 prim = colorGroup < 0.5 ? u.colC.rgb : (colorGroup < 1.5 ? u.colA.rgb : u.colB.rgb);
    vec3 sec = colorGroup < 0.5 ? u.colA.rgb : (colorGroup < 1.5 ? u.colB.rgb : u.colC.rgb);

    // Rich saturated neon emission with crisp white-hot inner filaments only on hot strokes
    float hum = 0.93 + 0.07 * sin(u.camR.w * 11.0 + tileId * 5.7);
    float snareHit = snare * (0.5 + 1.1 * step(0.4, hash21(vec2(tileId, floor(u.phase0.w * 6.0)))));
    vec3 signCol = prim * mask.r * 3.1 + sec * mask.g * 2.5 + mix(prim, vec3(1.0), 0.45) * pow(mask.b, 1.4) * 1.45;
    signCol *= hum * (1.0 + 0.55 * kick + 1.65 * snareHit);
    signCol *= mix(1.0, 0.72, u.audio2.z);

    albedo = vec3(0.008);
    rough = 0.16;
    emit = signCol;
  } else if (M(${x.billboard})) {
    // Curved panoramic LED media facade: live rising-zero-aligned waveform + cyber telemetry!
    vec2 buv = vTex;
    // Snare horizontal tear
    float tearBand = step(0.72, hash21(vec2(floor(buv.y * 16.0), floor(u.phase0.w * 18.0) + vExtra)));
    buv.x = fract(buv.x + snare * tearBand * 0.05);

    // Sample live waveform (row 1: R = current, G = trailing echo) and 32-band spectrum (row 0)
    vec4 wSamp = texture(audioT, vec2(buv.x, 0.75));
    float wCur = (wSamp.r * 2.0 - 1.0) * 0.36;
    float wEcho = (wSamp.g * 2.0 - 1.0) * 0.34;
    float spVal = texture(audioT, vec2(buv.x, 0.25)).r;

    // Dark screen backing with fine cyber-telemetry grid (derivative faded so no moire)
    vec2 gridF = abs(fract(buv * vec2(24.0, 12.0)) - 0.5);
    float gridLine = smoothstep(0.44, 0.49, max(gridF.x, gridF.y)) * seen(0.18, px);

    // Primary live waveform ribbon (center of billboard)
    float dyCur = abs((buv.y - 0.52) - wCur);
    float dyEcho = abs((buv.y - 0.52) - wEcho);
    float waveCore = exp(-dyCur * 52.0);
    float waveHalo = exp(-dyCur * 14.0);
    float waveTrail = exp(-dyEcho * 26.0) * 0.55;

    // Bottom spectrum equalizer bar strip integrated cleanly along lower 22% of billboard
    float eqZone = smoothstep(0.72, 0.74, buv.y) * smoothstep(0.96, 0.94, buv.y);
    float eqLocalY = clamp((0.95 - buv.y) / 0.22, 0.0, 1.0);
    float barSeg = smoothstep(0.12, 0.22, fract(buv.x * 32.0)) * smoothstep(0.88, 0.78, fract(buv.x * 32.0));
    float eqLit = step(eqLocalY, spVal * 0.95 + 0.05) * eqZone * mix(0.8, barSeg, seen(0.25, px));

    // Top telemetry header bar + glowing framing borders
    float topBar = smoothstep(0.11, 0.09, buv.y) * smoothstep(0.03, 0.05, buv.y);
    float topDash = step(0.3, fract(buv.x * 10.0 - u.phase0.x * 0.4));
    float border = max(smoothstep(0.025, 0.0, min(buv.x, 1.0 - buv.x)), smoothstep(0.025, 0.0, min(buv.y, 1.0 - buv.y)));

    // Subtle physical LED pixel pitch visible in the close-up facade shot!
    vec2 ledF = fract(buv * vec2(128.0, 72.0)) - 0.5;
    float ledDot = mix(1.0, smoothstep(0.55, 0.22, length(ledF)) * 1.25 + 0.25, seen(0.12, px));

    vec3 bPrim = mod(vExtra, 2.0) < 0.5 ? u.colA.rgb : u.colC.rgb;
    vec3 bSec = mod(vExtra, 2.0) < 0.5 ? u.colC.rgb : u.colA.rgb;

    vec3 screen = bPrim * (0.07 + 0.14 * gridLine);
    screen += bSec * waveTrail * 1.6;
    screen += bPrim * waveHalo * (1.2 + 0.8 * energy);
    screen += mix(bPrim, vec3(1.0), 0.82) * waveCore * (3.2 + 2.2 * kick + 2.0 * snare);
    screen += mix(bPrim, u.colB.rgb, eqLocalY) * eqLit * (1.4 + 0.9 * kick);
    screen += bSec * topBar * topDash * (0.9 + 0.8 * hat);
    screen += mix(bPrim, vec3(1.0), 0.4) * border * (1.5 + 1.8 * kick);

    albedo = vec3(0.01);
    rough = 0.12;
    emit = screen * ledDot * (1.0 + 0.6 * u.audio2.w);
  } else if (M(${x.eqSpine})) {
    // 32-band architectural vertical equalizer spine embedded in skyscrapers
    float bandVal = texture(audioT, vec2(clamp(vTex.x, 0.02, 0.98), 0.25)).r;
    float level = clamp(bandVal * 1.08 + 0.06 + 0.18 * kick, 0.0, 1.0);
    float seg = smoothstep(0.15, 0.26, fract(vTex.y * 28.0)) * smoothstep(0.85, 0.74, fract(vTex.y * 28.0));
    float lit = smoothstep(level + 0.03, level - 0.02, vTex.y) * mix(0.85, seg, seen(0.4, px));
    float peakLine = exp(-abs(vTex.y - level) * 32.0);
    vec3 cLow = u.colA.rgb;
    vec3 cMid = u.colB.rgb;
    vec3 cHi = u.colC.rgb;
    vec3 col = vTex.y < 0.5 ? mix(cLow, cMid, vTex.y * 2.0) : mix(cMid, cHi, (vTex.y - 0.5) * 2.0);
    albedo = vec3(0.01);
    rough = 0.2;
    emit = col * lit * (1.4 + 1.5 * kick) + mix(col, vec3(1.0), 0.75) * peakLine * 2.4;
  } else if (M(${x.bridgeGlass})) {
    // Overhead skybridge dark structural glass corridor with vertical mullions + glowing interior ceiling/floor trim
    float fx = fract(wp.x * 0.55);
    float mul = smoothstep(0.08, 0.16, fx) * smoothstep(0.92, 0.84, fx);
    float band = bar(abs(wp.x) * 0.75);
    albedo = vec3(0.008, 0.011, 0.016);
    rough = 0.09;
    f0 = vec3(0.10, 0.12, 0.14);
    if (abs(n.y) < 0.5) {
      float fy = fract(wp.y * 0.294);
      float ceilingGlow = smoothstep(0.55, 0.92, fy) + smoothstep(0.28, 0.05, fy) * 0.4;
      vec3 cCor = mix(u.colA.rgb, u.colB.rgb, 0.38);
      emit = cCor * mix(0.25, mul, seen(0.3, px)) * (0.28 + 0.72 * ceilingGlow) * (0.35 + 0.85 * band + 0.95 * kick);
    }
  } else if (M(${x.lampHead})) {
    albedo = vec3(0.02);
    rough = 0.2;
    emit = mix(u.colB.rgb, vec3(1.0, 0.92, 0.78), 0.45) * (4.2 + 1.4 * kick);
  } else if (M(${x.underLed})) {
    // Under-skybridge / under-viaduct LED strips carrying beat shockwaves & hat chases
    float wave = exp(-abs(abs(wp.x) - fract(u.phase0.x * 1.4 + vExtra * 0.3) * 24.0) * 0.35);
    float b = bar(abs(wp.x) * 1.1);
    albedo = vec3(0.01);
    rough = 0.2;
    emit = mix(u.colA.rgb, u.colC.rgb, 0.35) * (0.8 + 2.4 * b + 3.2 * kick + 2.4 * hat * wave);
  }

  // Widen roughness from normal derivatives to prevent geometric edge glitter
  vec3 dn = fwidth(n);
  rough = sqrt(sqrt(min(1.0, pow(rough, 4.0) + min(0.35 * dot(dn, dn), 0.22))));
  float nv = max(dot(n, v), 1e-3);
  float a = max(rough * rough, 0.018);

  // --- Analytic canyon AO + motivated direct lights ---
  float canyonAO = mix(0.45, 1.0, smoothstep(0.0, 14.0, wp.y)) * mix(0.68, 1.0, smoothstep(22.0, 8.0, abs(wp.x)));
  if (M(${x.road}) || M(${x.sidewalk})) canyonAO = mix(0.58, 1.0, smoothstep(20.5, 12.0, abs(wp.x)));

  vec3 lit = vec3(0.0);
  // 1. Sky hemisphere & cool high-altitude rim light (brief ambient dip on kicks so transients punch!)
  float ambientScale = 1.0 - 0.34 * u.audio2.x;
  vec3 skyDir = normalize(vec3(0.28, 0.88, 0.38));
  float nlSky = max(dot(n, skyDir), 0.0);
  vec3 hSky = normalize(skyDir + v);
  vec3 specSky = f0 * ggx(max(dot(n, hSky), 0.0), nlSky, nv, a);
  vec3 diffSky = (1.0 - met) * albedo / PI;
  lit += (diffSky + specSky) * nlSky * mix(u.skyBot.rgb, u.colA.rgb, 0.3) * 2.2 * ambientScale;

  // Environment IBL reflection
  vec3 reflDir = reflect(-v, n);
  vec3 envCol = neonEnv(reflDir, wp, rough);
  lit += envTerm(mix(f0, albedo, met), rough, nv) * envCol * canyonAO * 1.15;
  lit += (1.0 - met) * albedo * mix(u.skyBot.rgb, u.colA.rgb * 0.25, 0.35) * (0.45 + 0.55 * n.y) * canyonAO * ambientScale;

  // 2. Periodic warm sodium streetlamp pools along the boulevard (x = ±13.2, every 24m)
  float lampZ = clamp(round(wp.z / 24.0) * 24.0, -132.0, 60.0);
  float lampSide = wp.x >= 0.0 ? 13.25 : -13.25;
  vec3 lVec = vec3(lampSide, 7.2, lampZ) - wp;
  float lDist2 = dot(lVec, lVec) + 2.5;
  vec3 lDir = normalize(lVec);
  float nlLamp = max(dot(n, lDir), 0.0);
  vec3 hLamp = normalize(lDir + v);
  float cone = smoothstep(0.15, 0.72, -lDir.y);
  lit += (diffSky + f0 * ggx(max(dot(n, hLamp), 0.0), nlLamp, nv, max(a, 0.08)))
       * nlLamp * (28.0 / lDist2) * (0.35 + 0.65 * cone) * u.colB.rgb * (0.85 + 0.45 * energy);

  // 3. Curved hero billboard neon spill (z = -25, y = 24)
  vec3 bbPos = vec3(wp.x >= 0.0 ? 19.5 : -19.5, 24.0, -25.0);
  vec3 bVec = bbPos - wp;
  float bDist2 = dot(bVec, bVec) + 32.0;
  vec3 bDir = normalize(bVec);
  float nlBb = max(dot(n, bDir), 0.0);
  vec3 hBb = normalize(bDir + v);
  lit += (diffSky + f0 * ggx(max(dot(n, hBb), 0.0), nlBb, nv, max(a, 0.1)))
       * nlBb * (135.0 / bDist2) * mix(u.colA.rgb, u.colC.rgb, 0.35) * (0.7 + 1.1 * energy + 1.2 * kick);

  // 4. True mipmapped planar wet-asphalt reflection on road & wet sidewalks!
  if (uMirror < 0.5 && u.lens.w > 0.5 && (M(${x.road}) || M(${x.sidewalk}))) {
    vec2 screenUv = gl_FragCoord.xy * u.rres.zw;
    // Perturb reflection sample using surface normal tilt (puddle ripples + asphalt slope)
    vec2 nOff = vec2(dot(n, u.camR.xyz), -dot(n, u.camU.xyz) + dot(vec3(0.0, 1.0, 0.0), u.camU.xyz))
              * vec2(0.45 / u.res.z, 0.72) * u.cam.w;
    float lod = clamp(rough * 8.5, 0.0, 5.5);
    vec3 mRefl = textureLod(reflT, clamp(screenUv + nOff, 0.002, 0.998), lod).rgb;
    float fres = 0.04 + 0.96 * p5(1.0 - nv);
    float reflBoost = M(${x.road}) ? 1.35 : 0.72;
    lit += mRefl * fres * (1.0 - rough * 0.85) * reflBoost * canyonAO;
  }

  // 5. Iconic Descending Cyan Lidar Scan Sheet + Kick Shockwave Rings!
  if (wp.y > 0.15) {
    float dScan = abs(wp.y - scanY);
    float scanCore = smoothstep(0.42 + px * 0.6, 0.0, dScan);
    float scanWash = exp(-dScan * 0.24);
    // Corner/edge emphasis so lidar highlights chamfered silhouettes and horizontal cornices
    float edgeHighlight = 0.55 + 0.65 * pow(1.0 - nv, 2.0);
    emit += mix(u.colA.rgb, vec3(0.85, 0.98, 1.0), 0.65) * scanCore * 3.8 * scanInt * (1.0 + 1.4 * kick);
    emit += u.colA.rgb * scanWash * 0.42 * edgeHighlight * scanInt * (0.75 + 0.9 * kick);

    // Kick-triggered structural power-grid shockwave climbing up skyscraper heights (crisp beat punch!)
    if (kick > 0.015) {
      float dShock = abs(wp.y - shockY);
      float sRing = exp(-dShock * 0.16) * kick;
      float sCore = smoothstep(0.95, 0.0, dShock) * kick;
      vec3 shockCol = mix(u.colA.rgb, vec3(1.0), 0.45);
      emit += shockCol * (sRing * 0.85 + sCore * 2.8) * edgeHighlight;
    }
  }

  // Drop surge illuminates the entire canyon silhouette briefly
  vec3 color = lit + emit + mix(u.colA.rgb, vec3(1.0), 0.5) * u.audio2.w * 0.25 * (1.0 - nv);

  // --- Exponential height-aware atmospheric fog (clear near canyon for velvet blacks, misty far skyline) ---
  float fogDist = max(dist - 14.0, 0.0);
  float fogDens = 0.0046 * u.skyTop.w;
  float hFog = exp(-max(wp.y, 0.0) * 0.018);
  float fogAmt = 1.0 - exp(-fogDist * fogDens * (0.42 + 0.72 * hFog));
  vec3 fogCol = mix(u.skyBot.rgb * 0.92, mix(u.colA.rgb, u.colB.rgb, 0.35) * 0.08, 0.28 * hFog);
  fogCol += mix(u.colB.rgb, u.colA.rgb, 0.45) * 0.045 * u.audio1.y * hFog;
  color = mix(color, fogCol, sat(fogAmt));

  fragColor = vec4(min(color, vec3(80.0)), clamp(vViewZ, NEAR, FAR));
}
`,et=l+N+`
uniform sampler2D sceneT;
uniform sampler2D noiseT;

void main() {
  vec4 s = textureLod(sceneT, vUv, 0.0);
  vec2 q = plane(vUv);
  vec3 ro = u.cam.xyz;
  vec3 ray = viewRay(q);
  float rayLen = length(ray);
  vec3 rd = ray / rayLen;
  float sceneZ = max(s.a, NEAR);
  float maxT = min(sceneZ * rayLen, 210.0);

  vec3 vol = vec3(0.0);
  float bass = u.audio1.y + u.audio1.x * 0.6;
  float kick = u.audio0.y;
  float snare = u.audio0.z;
  float hazeGain = u.skyTop.w;

  // 1. Four silky-smooth closed-form analytical volumetric searchlight cones (zero speckle!)
  for (int b = 0; b < 4; b++) {
    vec3 bp = u.beamPos[b].xyz;
    float bpwr = u.beamPos[b].w;
    if (bpwr <= 0.001) continue;
    vec3 bd = u.beamDir[b].xyz;
    vec3 w0 = ro - bp;
    float rb = dot(rd, bd);
    float d = dot(rd, w0);
    float e = dot(bd, w0);
    float denom = max(1.0 - rb * rb, 1e-4);
    float tC = clamp((rb * e - d) / denom, 0.0, maxT);
    vec3 pRay = ro + rd * tC;
    float sC = dot(pRay - bp, bd);
    if (sC > 0.2 && sC < 175.0) {
      float perp = length(pRay - (bp + bd * sC));
      float rad = 0.65 + sC * 0.068;
      float core = exp(-(perp * perp) / (rad * rad * 0.36));
      float halo = exp(-(perp * perp) / (rad * rad * 1.45)) * 0.32;
      float occFade = smoothstep(tC - 5.0, tC + 3.0, maxT);
      float alongFade = smoothstep(0.2, 6.0, sC) / (1.0 + sC * 0.015);
      float mist = 0.78 + 0.38 * texture(noiseT, pRay.xz * 0.011 + vec2(0.0, u.phase0.x * 0.02)).r;
      vec3 bCol = (b % 2 == 0) ? mix(u.colA.rgb, vec3(0.88, 0.96, 1.0), 0.38)
                               : mix(u.colB.rgb, u.colA.rgb, 0.58);
      vol += bCol * (core + halo) * occFade * alongFade * mist * bpwr * 0.14 * hazeGain;
    }
  }

  // 2. Smooth analytical low-altitude street-level bass mist (illuminated from below by boulevard traffic & lamps)
  float tMist = min(maxT, 125.0);
  if (tMist > 14.0) {
    vec3 pMid = ro + rd * (tMist * 0.55);
    float lowMask = exp(-max(pMid.y, 0.0) * 0.16) * smoothstep(26.0, 9.0, abs(pMid.x)) * smoothstep(14.0, 52.0, tMist);
    float mTex = texture(noiseT, pMid.xz * 0.016 + vec2(u.phase0.x * 0.012, -u.phase0.x * 0.018)).g;
    vec3 mCol = mix(u.colB.rgb, u.colA.rgb, 0.42);
    vol += mCol * lowMask * (0.45 + 0.55 * mTex) * (0.045 + 0.13 * bass + 0.07 * kick) * hazeGain;
  }

  // 3. Razor-sharp full-res analytical horizontal Lidar Scan Sheet (depth-tested against scene!)
  float scanY = u.camU.w;
  float scanInt = u.camF.w;
  if (scanInt > 0.01 && abs(rd.y) > 0.002) {
    float tPlane = (scanY - ro.y) / rd.y;
    if (tPlane > 1.2 && tPlane < maxT) {
      vec3 hit = ro + rd * tPlane;
      if (abs(hit.x) < 56.0 && hit.z > -168.0 && hit.z < 95.0) {
        float gridFreq = 0.22;
        vec2 g = abs(fract(hit.xz * gridFreq) - 0.5);
        float pxWorld = tPlane / u.rres.y;
        float lineW = clamp(0.011 + pxWorld * 0.075, 0.011, 0.14);
        float gx = smoothstep(0.5 - lineW, 0.5, g.x);
        float gz = smoothstep(0.5 - lineW, 0.5, g.y);
        float gridLine = max(gx, gz);
        float node = gx * gz;
        float canyonMask = smoothstep(56.0, 18.0, abs(hit.x));
        float distFade = exp(-tPlane * 0.009) * smoothstep(1.2, 8.0, tPlane);
        float graz = smoothstep(0.015, 0.18, abs(rd.y));
        float sheet = (0.022 + gridLine * (0.68 + 1.15 * kick) + node * 0.65) * canyonMask * distFade * graz * scanInt;
        vec3 scanCol = mix(u.colA.rgb, vec3(0.88, 0.99, 1.0), clamp(gridLine * 0.35 + node * 0.45 + kick * 0.35 + snare * 0.2, 0.0, 1.0));
        vol += scanCol * sheet * 1.45;
      }
    }
  }

  float coc = min(u.lens.y * abs(1.0 - u.lens.x / sceneZ), 0.020);
  fragColor = vec4(s.rgb + min(vol, vec3(16.0)), coc);
}
`,tt=l+N+`
uniform sampler2D srcT;
void main() {
  vec4 m = textureLod(srcT, vUv, 0.0);
  float own = m.a;
  float r = max(own, 0.004);
  float a = ign(gl_FragCoord.xy) * 6.2832;
  vec3 c = m.rgb;
  float w = 1.0;
  for (int i = 0; i < 16; i++) {
    float frac = (float(i) + 0.5) / 16.0;
    float s = sqrt(frac) * r;
    vec2 duv = vec2(cos(a) / u.res.z, sin(a)) * s * 0.42;
    vec4 t = textureLod(srcT, clamp(vUv + duv, 0.002, 0.998), 0.0);
    a += 2.39996;
    float k = smoothstep(s - 0.005, s + 0.004, t.a) * (1.0 - 0.35 * frac);
    c += t.rgb * k;
    w += k;
  }
  fragColor = vec4(c / w, smoothstep(0.002, 0.007, own));
}
`,nt=N+`
layout(location = 0) in vec4 s0; // a.xyz, width (metres)
layout(location = 1) in vec4 s1; // b.xyz, energy
layout(location = 2) in vec4 s2; // r, g, b, depthTest
layout(location = 3) in vec4 s3; // fadeTail, mirrorOnly, 0, 0
uniform float uMirror;
out vec2 lc;
out float segLen;
out vec3 vCol;
out vec2 vDepth; // viewZ, depthTest
out float vTail;

const vec2 CS[6] = vec2[6](
  vec2(0.0, -1.0), vec2(1.0, -1.0), vec2(1.0, 1.0),
  vec2(0.0, -1.0), vec2(1.0, 1.0), vec2(0.0, 1.0)
);

void main() {
  vec3 pa = s0.xyz;
  vec3 pb = s1.xyz;
  if (uMirror > 0.5) {
    if (pa.y < 0.0 && pb.y < 0.0) { gl_Position = vec4(2.0, 2.0, 0.0, 1.0); return; }
    pa.y = -pa.y;
    pb.y = -pb.y;
  }
  vec3 ra = pa - u.cam.xyz;
  vec3 rb = pb - u.cam.xyz;
  float za = dot(ra, u.camF.xyz);
  float zb = dot(rb, u.camF.xyz);
  if (za <= NEAR && zb <= NEAR) { gl_Position = vec4(2.0, 2.0, 0.0, 1.0); return; }
  // Clip segment against near plane
  if (za < NEAR) {
    float t = (NEAR - za) / max(zb - za, 1e-4);
    ra = mix(ra, rb, t);
    za = NEAR;
  } else if (zb < NEAR) {
    float t = (NEAR - zb) / max(za - zb, 1e-4);
    rb = mix(rb, ra, t);
    zb = NEAR;
  }
  vec2 a = vec2(dot(ra, u.camR.xyz), dot(ra, u.camU.xyz)) * (u.cam.w / za);
  vec2 b = vec2(dot(rb, u.camR.xyz), dot(rb, u.camU.xyz)) * (u.cam.w / zb);
  vec2 d = b - a;
  float L = length(d);
  vec2 dir = L > 1e-5 ? d / L : vec2(1.0, 0.0);
  vec2 nrm = vec2(-dir.y, dir.x);
  float zMid = 0.5 * (za + zb);
  float px = 2.0 / u.res.y;
  float sig = max(s0.w * u.cam.w / max(zMid, 0.5), px * 0.36);
  float r = sig * 2.6;
  vec2 c = CS[gl_VertexID];
  float along = mix(-r, L + r, c.x);
  float across = c.y * r;
  vec2 p = a + dir * along + nrm * across;
  gl_Position = vec4(p.x / u.res.z, p.y * FLIP_Y, 0.0, 1.0);
  lc = vec2(along, across) / sig;
  segLen = L / sig;
  vCol = s2.rgb * s1.w;
  vDepth = vec2(mix(za, zb, c.x), s2.w);
  vTail = s3.x;
}
`,rt=`
#define NEAR ${p}
#define FAR ${260 .toFixed(1)}
in vec2 lc;
in float segLen;
in vec3 vCol;
in vec2 vDepth;
in float vTail;
out vec4 fragColor;
uniform sampler2D depthT;
uniform vec2 uInvTarget;

void main() {
  float t = clamp(lc.x / max(segLen, 1e-3), 0.0, 1.0);
  float dx = lc.x - clamp(lc.x, 0.0, segLen);
  float I = exp(-0.5 * (dx * dx + lc.y * lc.y));
  // Optional tapered tail (traffic streaks & falling rain)
  I *= mix(1.0, 0.15 + 0.85 * t, vTail);
  if (vDepth.y > 0.5) {
    float d = textureLod(depthT, gl_FragCoord.xy * uInvTarget, 0.0).r;
    float z = 2.0 * NEAR * FAR / (FAR + NEAR - (d * 2.0 - 1.0) * (FAR - NEAR));
    I *= smoothstep(-0.45, -0.05, z - vDepth.x);
  }
  if (I < 0.002) discard;
  fragColor = vec4(vCol * I, 1.0);
}
`,it=l+`
uniform sampler2D compT;
uniform sampler2D fgT;
void main() {
  vec3 c = textureLod(compT, vUv, 0.0).rgb + textureLod(fgT, vUv, 0.0).rgb;
  float l = max(c.r, max(c.g, c.b));
  float knee = smoothstep(0.65, 1.8, l);
  fragColor = vec4(min(c * knee, vec3(24.0)), 1.0);
}
`,P=l+`
uniform sampler2D src;
void main() {
  vec2 px = 1.0 / vec2(textureSize(src, 0));
  vec3 c = textureLod(src, vUv, 0.0).rgb * 4.0;
  c += textureLod(src, vUv + px * vec2(-1.0, -1.0), 0.0).rgb + textureLod(src, vUv + px * vec2(1.0, -1.0), 0.0).rgb;
  c += textureLod(src, vUv + px * vec2(-1.0, 1.0), 0.0).rgb + textureLod(src, vUv + px, 0.0).rgb;
  fragColor = vec4(c * 0.125, 1.0);
}
`,at=l+`
uniform sampler2D lower;
uniform sampler2D same;
void main() {
  vec2 px = 0.5 / vec2(textureSize(lower, 0));
  vec3 c = textureLod(lower, vUv + px * vec2(-2.0, 0.0), 0.0).rgb + textureLod(lower, vUv + px * vec2(2.0, 0.0), 0.0).rgb
         + textureLod(lower, vUv + px * vec2(0.0, -2.0), 0.0).rgb + textureLod(lower, vUv + px * vec2(0.0, 2.0), 0.0).rgb;
  c += 2.0 * (textureLod(lower, vUv + px * vec2(-1.0, -1.0), 0.0).rgb + textureLod(lower, vUv + px * vec2(1.0, -1.0), 0.0).rgb
            + textureLod(lower, vUv + px * vec2(-1.0, 1.0), 0.0).rgb + textureLod(lower, vUv + px, 0.0).rgb);
  fragColor = vec4(textureLod(same, vUv, 0.0).rgb + c * (0.85 / 12.0), 1.0);
}
`,ot=l+`
uniform sampler2D src;
uniform float uStep;
void main() {
  float px = uStep / float(textureSize(src, 0).x);
  vec3 c = vec3(0.0);
  float ws = 0.0;
  for (int i = -7; i <= 7; i++) {
    float w = exp(-0.10 * float(i * i));
    vec3 s = textureLod(src, clamp(vUv + vec2(float(i) * px, 0.0), 0.001, 0.999), 0.0).rgb;
    c += (uStep < 2.0 ? max(s - 1.35, 0.0) : s) * w;
    ws += w;
  }
  fragColor = vec4(c / ws, 1.0);
}
`,st=l+N+`
uniform sampler2D compT;
uniform sampler2D dofT;
uniform sampler2D fgT;
uniform sampler2D bloomT;
uniform sampler2D flareT;

vec3 film(vec3 x) {
  x = max(x - 0.002, 0.0);
  return (x * (6.2 * x + 0.5)) / (x * (6.2 * x + 1.7) + 0.06);
}

void main() {
  vec2 q = vUv - 0.5;
  float r2 = dot(q * vec2(min(u.res.z, 1.8), 1.0), q * vec2(min(u.res.z, 1.8), 1.0));
  // Subtle lateral chromatic aberration at lens perimeter
  vec2 ca = q * r2 * 0.0022;
  vec3 c = textureLod(compT, vUv, 0.0).rgb;
  if (r2 > 0.08) {
    c.r = textureLod(compT, clamp(vUv + ca, 0.001, 0.999), 0.0).r;
    c.b = textureLod(compT, clamp(vUv - ca, 0.001, 0.999), 0.0).b;
  }
  if (u.lens.y > 0.001) {
    vec4 s = textureLod(dofT, vUv, 0.0);
    c = mix(c, s.rgb, s.a);
  }
  c += textureLod(fgT, vUv, 0.0).rgb;
  c += textureLod(bloomT, vUv, 0.0).rgb * u.colB.w;
  c += textureLod(flareT, vUv, 0.0).rgb * mix(u.colA.rgb, vec3(0.85, 0.92, 1.0), 0.35) * u.colC.w;

  // Exposure + natural lens vignette
  c *= u.colA.w * (1.0 - 0.44 * smoothstep(0.14, 1.05, r2));
  // Crisp brief white-cyan flash on drops
  c += mix(u.colA.rgb, vec3(1.0), 0.65) * u.audio2.w * 0.12;
  c = film(c);

  // Subtle dynamic 35mm film grain (prevents dark banding in twilight sky/fog)
  vec2 g = vUv * u.res.xy + fract(u.camR.w * vec2(7.13, 11.7)) * 613.0;
  float n = fract(fract(dot(g, vec2(0.7548777, 0.5698403))) * fract(dot(g, vec2(0.3819660, 0.2360680))) * 913.7) - 0.5;
  float y = dot(c, vec3(0.3, 0.6, 0.1));
  c += n * 0.038 * (0.45 + 1.5 * y * (1.0 - y));

  fragColor = vec4(max(c, 0.0) * u.lens.z, 1.0);
}
`,ct=l+`
uniform sampler2D src;
void main() {
  fragColor = vec4(textureLod(src, vUv, 0.0).rgb, 1.0);
}
`;function lt(e,t,n){t=Math.max(2,t),n=Math.max(2,n),e.activeTexture(e.TEXTURE0);let r=e.createFramebuffer();e.bindFramebuffer(e.FRAMEBUFFER,r);let i=e.createTexture();e.bindTexture(e.TEXTURE_2D,i),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA16F,t,n),o(e,`linear`),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,i,0);let a=e.createTexture();return e.bindTexture(e.TEXTURE_2D,a),e.texStorage2D(e.TEXTURE_2D,1,e.DEPTH_COMPONENT24,t,n),o(e,`nearest`),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,a,0),e.bindFramebuffer(e.FRAMEBUFFER,null),{fbo:r,color:i,depth:a,w:t,h:n}}function ut(e,t,n){t=Math.max(2,t),n=Math.max(2,n),e.activeTexture(e.TEXTURE0);let r=e.createTexture();e.bindTexture(e.TEXTURE_2D,r);let i=1+Math.floor(Math.log2(Math.max(t,n)));e.texStorage2D(e.TEXTURE_2D,i,e.RGBA16F,t,n),o(e,`trilinear`);let a=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,a),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,r,0),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.bindFramebuffer(e.FRAMEBUFFER,null),{tex:r,fbo:a,w:t,h:n}}function dt(e,t){e.deleteFramebuffer(t.fbo),e.deleteTexture(t.color),e.deleteTexture(t.depth)}var en={sky:{fs:le},city:{vs:ue,fs:de},copy:{fs:ct,textures:[`src`]},comp:{fs:et,textures:[`sceneT`]},dof:{fs:tt,textures:[`srcT`]},seg:{vs:nt,fs:rt},extract:{fs:it,textures:[`compT`,`fgT`]},down:{fs:P,textures:[`src`]},up:{fs:at,textures:[`lower`,`same`]},flare:{fs:ot,textures:[`src`]},final:{fs:st,screen:!0,textures:[`compT`,`dofT`,`fgT`,`bloomT`,`flareT`]}},tn=async({container:i})=>{let l=await a(i,`cybercity`,en,w);if(!l.ok)return l.notice;let{gl:u,canvas:p,prog:x,ubo:S,passes:T}=l,A=S.data,N=new URLSearchParams(location.search),le=N.get(`shot`)?.toLowerCase()??``,ue=N.get(`look`)?.toLowerCase()??``,de=e(oe,le,()=>oe[li].name,e=>{ta=ea=0,na=-1,ra=0,e>=0&&e!==li&&us(e)}),et=ae.findIndex(e=>e.name===ue),tt=N.get(`scan`),nt=tt!==null&&tt!==``&&Number.isFinite(Number(tt))?D(Number(tt),0,1):-1,rt=N.get(`rain`),it=rt!==null&&rt!==``&&Number.isFinite(Number(rt))?D(Number(rt),0,2):1,P=ce(),at=u.createBuffer(),ot=u.createBuffer(),st=u.createBuffer(),ct=u.createBuffer(),tn=T.vertexArray(()=>{u.bindBuffer(u.ARRAY_BUFFER,at),u.bufferData(u.ARRAY_BUFFER,P.pos,u.STATIC_DRAW),u.enableVertexAttribArray(0),u.vertexAttribPointer(0,4,u.FLOAT,!1,0,0),u.bindBuffer(u.ARRAY_BUFFER,ot),u.bufferData(u.ARRAY_BUFFER,P.nrm,u.STATIC_DRAW),u.enableVertexAttribArray(1),u.vertexAttribPointer(1,4,u.FLOAT,!1,0,0),u.bindBuffer(u.ARRAY_BUFFER,st),u.bufferData(u.ARRAY_BUFFER,P.uv,u.STATIC_DRAW),u.enableVertexAttribArray(2),u.vertexAttribPointer(2,2,u.FLOAT,!1,0,0),u.bindBuffer(u.ELEMENT_ARRAY_BUFFER,ct),u.bufferData(u.ELEMENT_ARRAY_BUFFER,P.idx,u.STATIC_DRAW)}),nn=T.vertexArray(()=>{}),F=new Float32Array(m*h),rn=u.createBuffer(),an=T.vertexArray(()=>{u.bindBuffer(u.ARRAY_BUFFER,rn),u.bufferData(u.ARRAY_BUFFER,F.byteLength,u.DYNAMIC_DRAW);for(let e=0;e<4;e++)u.enableVertexAttribArray(e),u.vertexAttribPointer(e,4,u.FLOAT,!1,64,e*16),u.vertexAttribDivisor(e,1)}),on=se(),sn=u.createTexture();u.activeTexture(u.TEXTURE0+g),u.bindTexture(u.TEXTURE_2D,sn),u.texImage2D(u.TEXTURE_2D,0,u.RGBA8,u.RGBA,u.UNSIGNED_BYTE,on),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_MIN_FILTER,u.LINEAR_MIPMAP_LINEAR),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_MAG_FILTER,u.LINEAR),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_WRAP_S,u.CLAMP_TO_EDGE),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_WRAP_T,u.CLAMP_TO_EDGE),u.generateMipmap(u.TEXTURE_2D);let cn=u.createTexture();u.activeTexture(u.TEXTURE0+_),u.bindTexture(u.TEXTURE_2D,cn),u.texImage2D(u.TEXTURE_2D,0,u.RGBA8,256,256,0,u.RGBA,u.UNSIGNED_BYTE,ie(256)),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_MIN_FILTER,u.LINEAR_MIPMAP_LINEAR),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_MAG_FILTER,u.LINEAR),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_WRAP_S,u.REPEAT),u.texParameteri(u.TEXTURE_2D,u.TEXTURE_WRAP_T,u.REPEAT),u.generateMipmap(u.TEXTURE_2D);let I=new Uint8Array(2048),ln=u.createTexture();u.activeTexture(u.TEXTURE0+v),u.bindTexture(u.TEXTURE_2D,ln),u.texImage2D(u.TEXTURE_2D,0,u.RGBA8,256,2,0,u.RGBA,u.UNSIGNED_BYTE,I),o(u,`linear`),u.activeTexture(u.TEXTURE0);let L=(e,t,n)=>{T.use(e);let r=e.loc(t);r&&u.uniform1i(r,n)};L(x.sky,`noiseT`,_),L(x.city,`atlasT`,g),L(x.city,`noiseT`,_),L(x.city,`audioT`,v),L(x.city,`reflT`,b),L(x.comp,`noiseT`,_),L(x.seg,`depthT`,y);let R=2,z=2,un=1,dn=2,er=2,tr=2,nr=2,rr=1,ir=0,ar=0,or=0,B=null,sr=null,V=null,H=null,cr=null,lr=null,U=[],ur=[],W=[];function dr(){B&&=(dt(u,B),null),sr&&=(dt(u,sr),null);for(let e of[V,H,cr,lr,...U,...ur,...W])e&&c(u,e);V=H=cr=lr=null,U=[],ur=[],W=[]}function ei(e,t,n){tr=e,nr=t,rr=n,dr();let[r,i]=f[ir],a=n*Math.min(1,Math.sqrt(d/Math.max(1,e*t*n*n)))*r;R=Math.max(2,Math.round(e*a)),z=Math.max(2,Math.round(t*a)),p.width=R,p.height=z,un=R/z,dn=Math.max(2,Math.round(R*i)),er=Math.max(2,Math.round(z*i));let o=Math.max(2,Math.round(dn*.5)),c=Math.max(2,Math.round(er*.5));B=lt(u,dn,er),sr=lt(u,o,c),V=ut(u,o,c),H=s(u,dn,er,`rgba16f`),cr=s(u,o,c,`rgba16f`),lr=s(u,R,z,`rgba16f`);let l=Math.max(2,Math.round(R*.5)),m=Math.max(2,Math.round(z*.5));for(let e=0;e<5;e++)U.push(s(u,l,m,`rgba16f`)),e<4&&ur.push(s(u,l,m,`rgba16f`)),l=Math.max(2,Math.ceil(l*.5)),m=Math.max(2,Math.ceil(m*.5));W=[s(u,U[2].w,U[2].h,`rgba16f`),s(u,U[2].w,U[2].h,`rgba16f`)]}let ti=[];{let e=M(9901),t=[[-12.2,1],[-8,1],[-3.2,1],[3.2,-1],[8,-1],[12.2,-1]];for(let n=0;n<42;n++){let[r,i]=t[n%t.length];ti.push({laneX:r+(e()-.5)*.6,z:O(-155,65,e()),speed:18+e()*18,dir:i,len:2.2+e()*2.4})}}let ni=[];{let e=M(55123);for(let t=0;t<220;t++)ni.push({rx:(e()-.5)*44,ry:e()*32,rz:e()*42+1.5,speed:22+e()*16,len:.7+e()*.9,seed:e()})}let ri=new Float32Array(32),ii=new Float32Array(32).fill(.05),ai=new Float32Array(32).fill(.35),oi=new Float32Array(256),si=new Float32Array(256),ci=0,li=Math.max(0,de.index),ui=1,di=0,ea=0,ta=0,na=-1,ra=0,G=et>=0?et:0,ia=G,aa=1,K=.25,oa=0,sa=0,ca=0,la=0,q=0,ua=0,da=0,J=0,eo=0,Y=0,to=-1,no=-1,ro=0,io=!0,ao=!1,oo=0,so=20,co=0,lo=0,uo=.32,es=0,ts=0,ns=0,rs=.25,is=0,X=0,as=0,os=0,ss=0,cs=0,Z=0;function ls(e){let t=oe.map((e,t)=>({s:e,i:t})).filter(t=>t.i!==li&&(!e||t.s.calmOk));return(t[Math.floor(Math.random()*t.length)]??{i:0}).i}function us(e){li=e,ui=Math.random()<.5?1:-1,di=0,ea=0,ta=0}function ds(){so=0,ao=!1,co=1,lo=.14,cs=1.3,uo=.08,os=(os+1)%3,et<0&&(ia=G,G=(G+1)%ae.length,aa=0),de.held||us(li===0?6:0)}function Q(e,t,n,r,i,a,o=0){if(Z>=m)return;let s=Z*h;F[s+0]=e[0],F[s+1]=e[1],F[s+2]=e[2],F[s+3]=n,F[s+4]=t[0],F[s+5]=t[1],F[s+6]=t[2],F[s+7]=r,F[s+8]=i[0],F[s+9]=i[1],F[s+10]=i[2],F[s+11]=+!!a,F[s+12]=o,F[s+13]=0,F[s+14]=0,F[s+15]=0,Z++}function ec(e,i,a,o){let s=e=>Math.exp(-o/e),c=e.silent,l=c?0:e.level.rms,d=D(l*i*2.4);K+=(d-K)*(1-s(.28));let f=c?0:D(e.bands.sub*i),p=c?0:D(e.bands.bass*i),m=c?0:D((e.bands.lowMid*.45+e.bands.mid*.55)*i),h=c?0:D((e.bands.highMid*.5+e.bands.treble*.5)*i);oa+=(f-oa)*(1-s(.11)),sa+=(p-sa)*(1-s(.1)),ca+=(m-ca)*(1-s(.14)),la+=(h-la)*(1-s(.1));let g=c||e.beat.confidence<.3||K<.14;Y+=(+!!g-Y)*(1-s(.9));let _=e.spectrum({fftSize:2048,smoothing:.72}),y=1-s(.14),b=1-s(1.4),x=1-s(2.4);for(let e=0;e<32;e++){let t=Math.floor(2*240**(e/32)),r=Math.max(t+1,Math.floor(2*240**((e+1)/32))),a=c?0:n(_,t,r)/255;ii[e]=a<ii[e]?a:ii[e]+(a-ii[e])*b,ai[e]=a>ai[e]?a:ai[e]+(a-ai[e])*x;let o=D((a-ii[e])/Math.max(.14,ai[e]-ii[e])*Math.min(1,a*2.5)*i);ri[e]=o>ri[e]?o:ri[e]+(o-ri[e])*y}let S=e.waveformFloat({fftSize:2048}),C=1;for(;C<900&&!(S[C-1]<0&&S[C]>=0);)C++;let w=1-s(.12);for(let e=0;e<256;e++){let t=C+e*3,n=c?0:D((S[t]??0)*i*1.45,-1,1);oi[e]=n,si[e]+=(n-si[e])*w}for(let e=0;e<256;e++){let t=e/255*31,n=Math.floor(t),r=Math.min(31,n+1),i=O(ri[n],ri[r],t-n),a=e*4;I[a]=Math.round(D(i)*255),I[a+1]=Math.round(D(i*i)*255),I[a+2]=Math.round(D(K)*255),I[a+3]=255;let o=(256+e)*4;I[o]=Math.round(D(oi[e]*.5+.5)*255),I[o+1]=Math.round(D(si[e]*.5+.5)*255),I[o+2]=Math.round(D(Math.abs(oi[e]))*255),I[o+3]=255}u.activeTexture(u.TEXTURE0+v),u.bindTexture(u.TEXTURE_2D,ln),u.texSubImage2D(u.TEXTURE_2D,0,0,0,256,2,u.RGBA,u.UNSIGNED_BYTE,I),u.activeTexture(u.TEXTURE0),to<0?l>0&&(to=l,no=l):(to+=(l-to)*(1-s(.3)),no+=(l-no)*(1-s(6)),ro+=o),so+=o;let T=no>.01?to/no:1;if(T>1.38&&ro>3.5&&io&&so>10&&!g&&K>.28&&(io=!1,ao=!0,oo=2.6),T<1.12&&(io=!0),ao&&(oo-=o)<=0&&(ao=!1),r(e)){let n=t(e),r=D(n*i,0,1.25);if(q=Math.max(q,r),ua=Math.max(ua,r*.9),eo=2,n>=.5){ta++,cs=Math.max(cs,r*.45),ao&&ds();let t=e.beat.barBeat===0;if(t&&++ss%4==0&&(os=(os+1)%3),!de.held){let e=oe[li].hold;ta>=(t?e:e+4)&&us(ls(!1))}}}if(e.onsets.snare.hit&&!c){let t=D(e.onsets.snare.strength*.72*i,0,1.2);t>.22&&(da=Math.max(da,t),is+=1,as=Math.max(as,t))}if(e.onsets.hat.hit&&!c){let t=D(e.onsets.hat.strength*.85*i,0,1.2);J=Math.max(J,t)}q*=s(.115),ua*=s(.08),da*=s(.11),J*=s(.075),co*=s(.32),cs*=s(.13),as*=s(.18),lo>0&&(lo=Math.max(0,lo-o));let k=D(a,.1,3);eo+=o*(115+55*k),uo=(uo+o*k*(.11+.14*ca+.05*K))%1,es=(es+o*k*(.65+1.45*K))%1e4,ts=(ts+o*k*(.75+1.35*sa+1.2*q))%1e4,ns=(ns+o*k*(.9+.4*K))%1e4,rs=(rs+o*k*(.048+.032*K))%1,X=(X+o*k*(.38+.55*ca+1.6*as))%E,aa=Math.min(1,aa+o/1.4),de.held||(na<0&&g&&ea>14/Math.max(.35,k)&&(na=ls(!0)),na>=0?(ra+=o/.65)>=1&&(us(na),na=-1):ra=Math.max(0,ra-o/.8)),et<0&&g&&G!==3&&ea>8&&(ia=G,G=3,aa=0)}function tc(e,t,n,r,i){Z=0;let a=r*D(i,.1,3)*(.85+1.2*sa+1.6*q);for(let e of ti){e.z+=e.dir*e.speed*a,e.z>75&&(e.z=-155),e.z<-158&&(e.z=72);let r=e.len*(1+.9*sa+1.2*q),i=e.z,o=e.z-e.dir*r,s=e.dir>0,c=s?j(t,[1,.94,.82],.55):j(n,[1,.12,.2],.45),l=(s?2.4:2.9)*(1+.55*q);for(let t of[-.66,.66]){let n=e.laneX+t;Q([n,.58,o],[n,.58,i],.105,l*1.15,c,!0,1)}}let o=O(-46,84,rs),s=5.6,c=j(j(t,[1,.92,.78],.52),[.45,.35,.25],Y*.5);for(let t=0;t<8;t++){let n=o-t*s;if(!(n<-55||n>55)){for(let e=-2;e<=2;e++){let t=n+e*.88;Q([t-.26,12.76,-32.05],[t+.26,12.76,-32.05],.2,2.8,c,!0,0)}Q([n-2.3,12.22,-32.02],[n+2.3,12.22,-32.02],.08,1.8+1.3*q,e,!0,0)}}o>-52&&o<52&&Q([o+2.7,12.5,-32.2],[o+3.4,12.5,-32.2],.28,4.8,[.85,.96,1],!0,0);let l=o-7*s-2.8;if(l>-52&&l<52&&Q([l-.4,12.5,-32.2],[l+.2,12.5,-32.2],.24,3.8,n,!0,0),P.strobes.forEach((e,t)=>{let r=.5+.5*Math.sin(es*2.2+t*1.9)>.72?1:.22,i=t%2==0?da*2.6:J*1.8,a=(r*2.6+i)*(1-.35*Y);Q(e,[e[0],e[1]+.25,e[2]],.38,a,n,!0,0)}),J>.08||q>.15){let t=O(-20,20,function(e){return e-Math.floor(e)}(es*1.6));for(let[r,i]of[[-46,24.85],[-98,41.35]])Q([t-2.5,i,r+2.8],[t+2.5,i,r+2.8],.16,2.2*J+1.4*q,e,!0,1),Q([-t-2.5,i,r+2.8],[-t+2.5,i,r+2.8],.16,2.2*J+1.4*q,n,!0,1)}}function nc(e,t,n,r,i){if(it<=.01)return;let a=Math.min(ni.length,Math.round(ni.length*D(it,0,1.6))),o=j([.38,.56,.72],i,.45),s=j(i,[.92,.98,1],.65);for(let i=0;i<a;i++){let a=ni[i],c=14-(ns*a.speed+a.ry)%28,l=a.rx+Math.sin(a.seed*19)*1.5,u=a.rz,d=[e[0]+t[0]*l+n[0]*c+r[0]*u,e[1]+t[1]*l+n[1]*c+r[1]*u,e[2]+t[2]*l+n[2]*c+r[2]*u];if(d[1]<.2)continue;let f=a.len*(1.05+.45*K),p=[d[0]+.17*f,d[1]+f,d[2]],m=J*(a.seed>.52?2.6:.4),h=m>.2?j(o,s,D(m*.5)):o;Q(p,d,.008,(.14+.16*K+m)*it*(1-.35*Y),h,!0,1)}}function $(e,t,n=0){A.set(t,C[e]+n*4)}function rc(e,t){u.bindFramebuffer(u.FRAMEBUFFER,e.fbo),u.viewport(0,0,e.w,e.h),u.clearDepth(1),u.clear(u.DEPTH_BUFFER_BIT),u.disable(u.DEPTH_TEST),u.depthMask(!1),u.disable(u.CULL_FACE),u.bindVertexArray(nn),T.use(x.sky),u.uniform1f(x.sky.loc(`uMirror`),+!!t),u.drawArrays(u.TRIANGLES,0,3),u.enable(u.DEPTH_TEST),u.depthFunc(u.LESS),u.depthMask(!0),u.enable(u.CULL_FACE),u.frontFace(t?u.CCW:u.CW),T.use(x.city),u.uniform1f(x.city.loc(`uMirror`),+!!t),u.activeTexture(u.TEXTURE0+b),u.bindTexture(u.TEXTURE_2D,!t&&V?V.tex:cn),u.activeTexture(u.TEXTURE0),u.bindVertexArray(tn),u.drawElements(u.TRIANGLES,P.idx.length,u.UNSIGNED_INT,0),u.bindVertexArray(nn),u.disable(u.CULL_FACE),u.disable(u.DEPTH_TEST),u.depthMask(!0)}function ic(e,t,n,r){u.bindFramebuffer(u.FRAMEBUFFER,e.fbo),u.viewport(0,0,e.w,e.h),r&&(u.clearColor(0,0,0,0),u.clear(u.COLOR_BUFFER_BIT)),Z!==0&&(T.use(x.seg),u.uniform1f(x.seg.loc(`uMirror`),+!!n),u.uniform2f(x.seg.loc(`uInvTarget`),1/e.w,1/e.h),u.activeTexture(u.TEXTURE0+y),u.bindTexture(u.TEXTURE_2D,t),u.enable(u.BLEND),u.blendFunc(u.ONE,u.ONE),u.bindVertexArray(an),u.drawArraysInstanced(u.TRIANGLES,0,6,Z),u.bindVertexArray(nn),u.disable(u.BLEND),u.bindTexture(u.TEXTURE_2D,null),u.activeTexture(u.TEXTURE0))}return l.instance({camera:de,resize(e,t,n){ei(e,t,n)},frame({audio:e,settings:t,dt:n,time:r}){let i=Math.min(n,.05);if(r>1.5&&ir<f.length-1&&(n>.026&&(ar+=n),++or>=45&&(ar/or>.022&&(ir++,ei(tr,nr,rr)),ar=0,or=0)),!B||!sr||!V||!H||!cr||!lr)return;let a=D(t.sensitivity,.1,3),o=D(t.speed,.1,3),s=D(t.scale,.5,3),c=t.hueShift;ec(e,a,o,i),ea+=i,di=Math.min(1,di+i*o*(.042+.028*K));let l=oe[li],d=l.view(di,ui),p=[d.pos[0]+.12*Math.sin(r*.41)+cs*.18*Math.sin(r*43),Math.max(.75,d.pos[1]+.09*Math.sin(r*.53)+cs*.14*Math.cos(r*37)),d.pos[2]],m=te(k(d.look,p)),g=te(ne(m,[0,1,0])),_=ne(g,m),v=un*ee(k(d.look,p))/l.minWidth,y=D(Math.min(d.foc,Math.max(v,d.foc*.45))*(.72+.28*s)*(1+.022*q),.55,3.4),C=aa*aa*(3-2*aa),w=ae[ia],E=ae[G],A=re(j(w.colA,E.colA,C),c),M=re(j(w.colB,E.colB,C),c),ie=re(j(w.colC,E.colC,C),c),se=re(j(w.skyTop,E.skyTop,C),c*.35),ce=re(j(w.skyBot,E.skyBot,C),c*.35),N=O(w.haze,E.haze,C),le=O(w.exposure,E.exposure,C)*(lo>0?.32:1)*(.94+.2*K+.14*q),ue=nt>=0?nt:uo,de=O(102,.6,ue),et=nt>=0?1:Math.min(1,ue*10)*Math.min(1,(1-ue)*8),tt=(.75+.55*K+.65*q)*(.45+.55*et)*(1-.35*Y),rt=(1.1+1.15*K+.9*da+1.6*co)*(1-.55*Y);for(let e=0;e<4;e++){let t=P.searchBases[e]??[e%2==0?-28:28,72,-30-e*22],n=t[0]>=0?1:-1,r,i,a;if(os===0){let t=Math.sin(X+e*1.45);r=-n*(.42+.25*t),i=.78+.14*Math.cos(X*.8+e),a=-.25+.35*Math.cos(X+e*1.1)}else if(os===1)r=-n*.12+.18*Math.sin(X*.7+e*1.7),i=.94,a=-.16+.18*Math.cos(X*.6+e);else{let e=te(k([Math.sin(X)*14,138+Math.cos(X*1.3)*16,-110],t));r=e[0],i=e[1],a=e[2]}let o=te([r,i,a]);$(`beamPos`,[t[0],t[1],t[2],rt],e),$(`beamDir`,[o[0],o[1],o[2],.986],e)}ci=(ci+1)%4096,$(`res`,[R,z,un,ci]),$(`rres`,[dn,er,1/dn,1/er]),$(`cam`,[p[0],p[1],p[2],y]),$(`camR`,[g[0],g[1],g[2],r%1e3]),$(`camU`,[_[0],_[1],_[2],de]),$(`camF`,[m[0],m[1],m[2],tt]),$(`colA`,[A[0],A[1],A[2],le]),$(`colB`,[M[0],M[1],M[2],.2+.18*q+.14*co]),$(`colC`,[ie[0],ie[1],ie[2],.16+.14*q+.16*da+.22*co]),$(`skyTop`,[se[0],se[1],se[2],N]),$(`skyBot`,[ce[0],ce[1],ce[2],it]),$(`audio0`,[K,q,da,J]),$(`audio1`,[oa,sa,ca,la]),$(`audio2`,[ua,eo,Y,co]),$(`phase0`,[es,ts,ns,is]),$(`lens`,[d.focusDist,l.aperture,1-D(ra),+!!l.reflect]),$(`spec`,ri),S.upload(),tc(A,M,ie,i,o);let at=Z;if(nc(p,g,_,m,A),u.bindBuffer(u.ARRAY_BUFFER,rn),u.bufferSubData(u.ARRAY_BUFFER,0,F,0,Z*h),l.reflect){rc(sr,!0),T.draw(V,x.copy,[sr.color]);let e=Z;Z=at,ic(V,sr.depth,!0,!1),Z=e,u.bindFramebuffer(u.FRAMEBUFFER,null),u.activeTexture(u.TEXTURE0+b),u.bindTexture(u.TEXTURE_2D,V.tex),u.generateMipmap(u.TEXTURE_2D),u.activeTexture(u.TEXTURE0)}rc(B,!1),T.draw(H,x.comp,[B.color]),l.aperture>.001&&T.draw(cr,x.dof,[H.tex]),ic(lr,B.depth,!1,!0),T.draw(U[0],x.extract,[H.tex,lr.tex]);for(let e=1;e<U.length;e++)T.draw(U[e],x.down,[U[e-1].tex]);for(let e=ur.length-1;e>=0;e--)T.draw(ur[e],x.up,[(ur[e+1]??U[e+1]).tex,U[e].tex]);T.use(x.flare),u.uniform1f(x.flare.loc(`uStep`),1),T.draw(W[0],x.flare,[U[2].tex]),u.uniform1f(x.flare.loc(`uStep`),4.5),T.draw(W[1],x.flare,[W[0].tex]),T.draw(null,x.final,[H.tex,cr.tex,lr.tex,ur[0].tex,W[1].tex])},dispose(){dr(),u.deleteBuffer(at),u.deleteBuffer(ot),u.deleteBuffer(st),u.deleteBuffer(ct),u.deleteBuffer(rn),u.deleteTexture(sn),u.deleteTexture(cn),u.deleteTexture(ln)}})};u(`look`,`Look`,ae.map(e=>e.name)),u(`rain`,`Rain`,[[`0`,`Dry`],[`0.5`,`Light`],[`1`,`Normal`],[`2`,`Heavy`]],{standard:`1`}),u(`scan`,`Scan line`,[[`0`,`Street`],[`0.5`,`Halfway up`],[`1`,`Rooftops`]],{help:`Auto sweeps the scan up the buildings. A height keeps it there.`});export{tn as default};