import{i as e,n as t,r as n}from"./audio-CgCPTcQb.js";import{t as r}from"./mesh-C9wcCjMX.js";import{a as i,i as a,n as o,r as s,t as c}from"./webgl2-Ddm7xMPO.js";var l={ground:0,steelDark:1,steelBright:2,speaker:3,ledMain:4,ledWing:5,ledTrim:6,fixture:7,sun:8,blade:9},u=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],d=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],f=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],p=e=>Math.hypot(e[0],e[1],e[2]),m=e=>{let t=p(e)||1;return[e[0]/t,e[1]/t,e[2]/t]},h=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n];function g(e,t,n){let r=e*.5,i=t*.5,a=Math.min(n,r*.4,i*.4);return[[r-a,-i],[r,-i+a],[r,i-a],[r-a,i],[-r+a,i],[-r,i-a],[-r,-i+a],[-r+a,-i],[r-a,-i]]}function _(e,t,n,r,i,a,o=0,s=.04){let c=m(u(n,t)),l=[0,0,1];Math.abs(d(c,l))>.92&&(l=[1,0,0]);let p=m(f(c,l)),h=m(f(p,c)),_=[{p:t,out:p,up:h},{p:n,out:p,up:h}];e.sweep(_,g(r,i,s),a,o)}function v(e,t,n,r,i,a,o,s){let c=p(u(n,t)),l=m(u(n,t)),h=[0,0,1];Math.abs(d(l,h))>.92&&(h=[1,0,0]);let g=m(f(l,h)),v=m(f(g,l)),y=r*.5,ee=[[-y,-y],[y,-y],[y,y],[-y,y]],b=(e,n,r)=>[t[0]+l[0]*e+g[0]*n+v[0]*r,t[1]+l[1]*e+g[1]*n+v[1]*r,t[2]+l[2]*e+g[2]*n+v[2]*r];for(let[t,n]of ee)_(e,b(0,t,n),b(c,t,n),i*2,i*2,o,0,i*.35);let x=Math.max(2,Math.round(c/a)),S=c/x,C=i*.62;for(let t=0;t<x;t++){let n=t*S,r=(t+1)*S,i=t&1;for(let t of[-y,y])_(e,b(n,i?-y:y,t),b(r,i?y:-y,t),C*2,C*2,s,0,C*.25);for(let t of[-y,y])_(e,b(n,t,i?-y:y),b(r,t,i?y:-y),C*2,C*2,s,0,C*.25);if(t===0||t===x-1||t%3==0)for(let t=0;t<4;t++){let[r,i]=ee[t],[a,o]=ee[(t+1)%4];_(e,b(n,r,i),b(n,a,o),C*1.8,C*1.8,s,0,C*.2)}}}function y(e,t,n,r,i,a){let o=Math.PI*.5*t;return[e*n*Math.cos(o)**.78,r+(i-r)*Math.sin(o)**.86,a]}function ee(e,t,n,r,i,a,o,s,c){for(let d of[-1,1]){let p=[];for(let e=0;e<=16;e++)p.push(y(d,e/16,t,n,r,i));let h=p.map((e,t)=>{let n=p[Math.max(0,t-1)],r=m(u(p[Math.min(16,t+1)],n)),i=[0,0,1];return{p:e,out:i,up:m(f(i,r))}});e.sweep(h,g(o,a,.08),l.steelDark,0);let _=h.map(e=>({p:[e.p[0]+e.up[0]*(a*.52),e.p[1]+e.up[1]*(a*.52),e.p[2]],out:e.out,up:e.up}));if(e.sweep(_,g(o*.55,.16,.03),l.steelBright,0),s){let t=h.map(e=>({p:[e.p[0]-e.up[0]*(a*.53),e.p[1]-e.up[1]*(a*.53),e.p[2]+o*.35],out:e.out,up:e.up}));e.sweep(t,g(.18,.18,.03),l.ledTrim,c)}}}function b(e,t,n,r,i){let a=Math.cos(i),o=Math.sin(i),s=e=>[e[0]*a+e[2]*o,e[1],-e[0]*o+e[2]*a];e.box([t[0],t[1]+.35,t[2]],[r*1.05,.25,1.35],.04,l.steelBright,0),_(e,[t[0]-r*.4,t[1]+.45,t[2]],[t[0]-r*.4,t[1]+3.4,t[2]],.09,.09,l.steelBright),_(e,[t[0]+r*.4,t[1]+.45,t[2]],[t[0]+r*.4,t[1]+3.4,t[2]],.09,.09,l.steelBright);let c=t[1],u=t[2];for(let i=0;i<n;i++){let a=i/(n-1),o=a*a*.62,d=.44,f=s([0,0,Math.sin(o)*.32]),p=[t[0]+f[0],c-d*.5,u+f[2]],m=s([0,-Math.sin(o),Math.cos(o)]),h=s([0,Math.cos(o),Math.sin(o)]),_=s([1,0,0]),v=[{p:[p[0]-_[0]*r*.5,p[1],p[2]-_[2]*r*.5],out:m,up:h},{p:[p[0]+_[0]*r*.5,p[1],p[2]+_[2]*r*.5],out:m,up:h}];e.sweep(v,g(.85,d*.92,.05),l.speaker,i/n),c-=d*Math.cos(o)*.98,u-=d*Math.sin(o)*.72}}function x(e,t,n,r,i,a,o,s,c){let u=[];for(let e=0;e<=o;e++){let s=e/o,c=(s-.5)*t,l=(s-.5)*2,d=i+l*l*a,f=m([-(4*l*a/t),0,1]);u.push({p:[c,(n+r)*.5,d],out:f,up:[0,1,0]})}let d=(r-n)*.5,f=[[.06,-d],[.06,d]];e.sweep(u,f,s,c);let p=[[-.55,d],[-.55,-d],[.04,-d],[.04,d],[-.55,d]];e.sweep(u,p,l.steelDark,0)}function S(e,t,n,r,i,a,o,s){let c=Math.cos(o),u=Math.sin(o),d=[c,0,-u],f=[u,0,c],p=(n+r)*.5,m=(r-n)*.5,h=[t-d[0]*a*.5,p,i-d[2]*a*.5],g=[t+d[0]*a*.5,p,i+d[2]*a*.5],v=[{p:h,out:f,up:[0,1,0]},{p:g,out:f,up:[0,1,0]}];e.sweep(v,[[.18,-m],[.18,m]],l.ledWing,s),e.sweep(v,[[-.5,m+.25],[-.5,-m-.25],[.14,-m-.25],[.14,m+.25],[-.5,m+.25]],l.steelDark,0);for(let o of[-1,1]){let c=t+d[0]*o*(a*.5+.16)+f[0]*.22,u=i+d[2]*o*(a*.5+.16)+f[2]*.22;_(e,[c,n,u],[c,r,u],.14,.14,l.ledTrim,2+Math.abs(s),.02)}}function C(e,t){e.box([t[0],t[1]+.22,t[2]],[.46,.16,.42],.03,l.steelDark,0),e.box([t[0]-.18,t[1]-.02,t[2]],[.08,.36,.12],.02,l.steelDark,0),e.box([t[0]+.18,t[1]-.02,t[2]],[.08,.36,.12],.02,l.steelDark,0),e.box([t[0],t[1]-.12,t[2]+.05],[.28,.28,.36],.05,l.fixture,.5)}function w(e,t){e.box([t[0],t[1]+.28,t[2]],[.78,.56,.72],.06,l.steelDark,0),e.box([t[0],t[1]+.62,t[2]],[.36,.22,.36],.04,l.steelBright,0),e.box([t[0],t[1]+.76,t[2]],[.22,.14,.22],.02,l.fixture,.2)}function te(e,t){let n=[];return e.forEach((r,i)=>{let a=e[(i+e.length-1)%e.length],o=e[(i+1)%e.length],s=Math.hypot(a[0]-r[0],a[1]-r[1]),c=Math.hypot(o[0]-r[0],o[1]-r[1]);n.push([r[0]+(a[0]-r[0])/s*t,r[1]+(a[1]-r[1])/s*t],[r[0]+(o[0]-r[0])/c*t,r[1]+(o[1]-r[1])/c*t])}),n.push(n[0]),n}function T(e,t,n,r,i=0){let a=[0,0,0];for(let e of t)for(let n=0;n<3;n++)a[n]+=e[n]/t.length;let o=e.vertices;for(let o of[a,...t])e.pos.push(o[0],o[1],o[2],r),e.nrm.push(n[0],n[1],n[2],i);for(let n=0;n<t.length;n++)e.idx.push(o,o+1+n,o+1+(n+1)%t.length)}var E=4.65,ne=Array.from({length:13},(e,t)=>{let n=t-6,r=Math.abs(n),i=[38,32,33,25,26,18,19][r];return{x:6.8*n,z:-13.1+.215*r*r,tilt:n*.059,hl:i+(n<0?3.8:0),hr:i+(n>0?3.8:0),apex:n?0:4.8}});function re(e){let t=E/2;ne.forEach((n,r)=>{let i=Math.sin(n.tilt),a=Math.cos(n.tilt),o=[a,-i,0],s=[i,a,0],c=[[-2.325,0],[t,0],[t,n.hr]];n.apex&&c.push([0,n.hl+n.apex]),c.push([-2.325,n.hl]);let u=te(c,.14),d=(e,t,r)=>[n.x+a*e+i*t,-i*e+a*t,n.z+r];e.sweep([{p:d(0,0,-1.15),out:o,up:s},{p:d(0,0,0),out:o,up:s}],u,l.steelDark),T(e,u.slice(0,-1).map(([e,t])=>d(e,t,0)),[0,0,1],l.blade,r);for(let i of[-1,1]){let a=i<0?n.hl:n.hr;_(e,d(t*i,1,0),d(t*i,a,0),.22,.24,l.steelBright),_(e,d(t*i,a,0),d(0,(n.hl+n.hr)/2+n.apex,0),.18,.22,l.ledTrim,r)}})}var D=[-31.5,-20.5,-11.4,-4.6,4.6,11.4,20.5,31.5],O=15.8,ie=9.65;function ae(e){let t=(e,t,n)=>{let r=e*Math.PI/48;return[Math.cos(r)*t,O+Math.sin(r)*t,n]},n=(e,n)=>Array.from({length:97},(r,i)=>t(i,e,n));T(e,n(ie,-4.85).slice(0,96),[0,0,1],l.sun),e.tube(n(9.92,-4.9),.34,10,l.steelDark),e.tube(n(9.93,-4.55),.07,6,l.ledTrim,1),e.tube(n(11,-5),.18,8,l.steelBright);for(let n=0;n<48;n++){let r=t(n*2,10.200000000000001,-4.9),i=t(n*2+1,11,-5);_(e,r,i,.16,.14,l.steelBright),n%2==0&&e.box(i,[.26,.26,.4],.04,l.ledTrim,n)}}function oe(){let e=new r,t={},n=[],i=[],a=[],o=[],s=[],c=[],u=(n,r)=>{let i=e.idx.length;r(),t[n]={part:n,offset:i,count:e.idx.length-i}};return u(`ground`,()=>{e.sweep([{p:[-140,0,-40],out:[0,0,1],up:[0,1,0]},{p:[140,0,-40],out:[0,0,1],up:[0,1,0]}],[[180,0],[0,0]],l.ground)}),u(`stage`,()=>{e.box([0,1.3,-5.2],[92,2.6,11.4],.14,l.steelDark,0),e.box([0,2.52,.55],[92.4,.26,.45],.05,l.steelBright,0),e.box([0,2.34,.68],[46,.14,.12],.02,l.ledTrim,.5);for(let t=-15;t<=15;t++){if(Math.abs(t)<=1)continue;let n=t*1.48;e.box([n,.68,.95],[1.34,1.24,1.05],.06,l.speaker,.1),e.box([n,1.78,.88],[1.34,.92,.95],.06,l.speaker,.2)}e.box([0,3.3,-3.2],[13.5,1.4,5.2],.12,l.steelDark,0),e.box([0,4.5,-2.9],[9.4,1.2,4.2],.12,l.steelDark,0);for(let[t,n]of[[3.92,13.4],[5.06,9.3]])e.box([0,t,-.5],[n,.11,.82],.035,l.steelBright),e.box([0,t-.09,-.14],[n-.2,.075,.1],.01,l.ledTrim,.4);for(let t of[-1,1])_(e,[t*7.4,2.6,-.5],[t*4.9,5.45,-1],.55,.55,l.steelBright,0,.06),_(e,[t*7.8,2.6,-4.8],[t*5.1,5.45,-4.6],.45,.45,l.steelDark,0,.05),_(e,[t*7.1,2.75,-.32],[t*4.75,5.35,-.8],.16,.16,l.ledTrim,1,.02);x(e,7.6,5.15,6.45,-1.15,.35,10,l.ledWing,-1),e.box([0,6.52,-1.35],[8.1,.18,1.15],.04,l.steelBright,0),ae(e),x(e,26,6.4,21.6,-8.8,2.2,22,l.ledMain,0),e.box([0,6.18,-7.8],[26.8,.55,1.8],.08,l.steelDark,0),e.box([0,21.85,-7.8],[22,.55,1.8],.08,l.steelDark,0);for(let[t,n,r,i,a,o,s]of[[17.4,2.6,28.4,-2.8,1.35,!0,0],[16.8,2.6,27.6,-4.4,1.05,!1,0],[16.1,2.6,26.8,-6,1.15,!0,1],[15.4,2.6,25.9,-7.6,.95,!1,0],[14.7,2.6,25,-9.2,1.1,!0,2]])ee(e,t,n,r,i,a,.95,o,s);for(let t of[-1,1]){for(let n=1;n<=6;n++){let r=n/7,i=y(t,r,17.4,2.6,28.4,-2.8),a=y(t,r,14.7,2.6,25,-9.2);if(_(e,i,a,.34,.34,l.steelBright,0,.05),n<6){let r=y(t,(n+1)/7,17.4,2.6,28.4,-2.8),o=h(i,a,.5);_(e,o,r,.16,.16,l.steelDark,0,.02)}}e.box([t*17.6,6.2,-5.8],[2.8,7.6,7.8],.18,l.steelDark,0);for(let n=0;n<15;n++)e.box([t*17.6,3.2+n*.45,-1.87],[2.26,.17,.16],.04,l.steelBright);for(let n of[16.48,18.72])e.box([t*n,6.24,-1.77],[.18,7.1,.18],.03,l.steelDark),e.box([t*n,6.24,-1.65],[.075,6.95,.07],.01,l.ledTrim,2);e.box([t*16.4,10.6,-4.2],[1.2,4.5,4.2],.12,l.steelBright,0)}v(e,[0,27.2,-3.4],[0,35.4,-4.2],1.25,.11,1.3,l.steelDark,l.steelBright);for(let t of[-1,1])_(e,[t*4.4,25.4,-3],[t*2.6,32.4,-3.6],.42,.42,l.steelDark,0,.06),_(e,[t*2.6,32.4,-3.6],[0,35.2,-4.2],.24,.24,l.steelBright,0,.04),_(e,[t*9.8,21.8,-3],[t*6.8,28.8,-3.6],.38,.38,l.steelDark,0,.05),_(e,[t*4.2,25.6,-2.65],[t*2.5,32.1,-3.25],.12,.12,l.ledTrim,3,.02);for(let t of[-1,1])v(e,[t*16.5,22.8,-4.2],[t*20.5,22.8,-.8],.85,.08,1.2,l.steelDark,l.steelBright),b(e,[t*19.4,19.2,-1.2],12,1.48,t*-.14),v(e,[t*34,19.5,-2.4],[t*38.2,19.5,1.2],.78,.07,1.2,l.steelDark,l.steelBright),b(e,[t*37.2,16.2,.8],10,1.32,t*-.26);for(let t=0;t<D.length;t++){let r=D[t],i=Math.abs(r),a=i<13?2.6:i<25?3.4:2.9,o=i<13?.1:i<25?.8:2.1;i>=13&&e.box([r,a/2,o],[1.35,a,1.4],.08,l.steelDark),w(e,[r,a,o]),n.push({pos:[r,a+.85,o],height:i<13?10.5:i<25?9.2:8.2,radius:i<13?1.45:1.25})}for(let t of[-16,-9.2,-3.2,3.2,9.2,16])e.box([t,2.75,.45],[.42,.34,.52],.04,l.fixture,.3),i.push([t,2.95,.65]);for(let t of[-1,1])for(let n=0;n<3;n++){let r=y(t,.28+n*.24,17.4,2.6,28.4,-2.2);C(e,r),a.push({pos:[r[0],r[1]-.15,r[2]+.2],side:t,group:n})}for(let t of[-1,1])for(let n of[.42,.72]){let r=y(t,n,17.5,2.6,28.5,-2);e.box(r,[1.25,.85,.45],.06,l.fixture,1),s.push({pos:[r[0],r[1],r[2]+.3],size:.72})}e.box([0,28.2,-2.1],[1.6,.95,.45],.06,l.fixture,1),s.push({pos:[0,28.2,-1.8],size:.88});for(let t of[-13.5,-8,-3.6,3.6,8,13.5]){let n=Math.abs(t)<5?6.65:Math.abs(t)<10?22.8:17.5,r=Math.abs(t)<5?-1.1:-2.2;Math.abs(t)>5&&_(e,[t,n,r-.3],[t*1.1,n+1.8,-4.5],.17,.17,l.steelDark),e.box([t,n,r-.12],[.56,.32,.45],.04,l.fixture),o.push({pos:[t,n,r+.15],side:t<0?-1:1,bank:0})}for(let e of[-1,1])for(let t of[.18,.55,.85]){let n=y(e,t,17.4,2.6,28.4,-2.15);c.push([n[0],n[1],n[2]+.25])}}),u(`wings`,()=>{re(e);for(let t of[-1,1]){let n=t*-.14,r=t*-.26,i=t*-.38;v(e,[t*22.4,2.6,-4.6],[t*22.4,23.8,-4.6],1.45,.11,1.8,l.steelDark,l.steelBright),v(e,[t*27.6,2.6,-3.6],[t*27.6,21.8,-3.6],1.35,.1,1.8,l.steelDark,l.steelBright),v(e,[t*16.5,22.4,-4.2],[t*27.8,21.2,-3.6],1.25,.1,1.7,l.steelDark,l.steelBright),v(e,[t*17.2,12.2,-4.5],[t*27.6,12.2,-3.6],.95,.08,1.6,l.steelDark,l.steelBright),_(e,[t*22.4,23.8,-4.6],[t*19.2,27.6,-4.2],.42,.42,l.steelDark,0,.06),S(e,t*25,5.2,20.2,-3.5,4.2,n,t<0?1:2),v(e,[t*32.8,2.6,-2],[t*32.8,19.6,-2],1.3,.1,1.8,l.steelDark,l.steelBright),v(e,[t*37.8,2.6,-.6],[t*37.8,17.8,-.6],1.2,.09,1.8,l.steelDark,l.steelBright),v(e,[t*27.6,18.8,-3.6],[t*37.8,17.4,-.6],1.15,.09,1.7,l.steelDark,l.steelBright),v(e,[t*27.6,10.2,-3.6],[t*37.8,10.2,-.6],.85,.07,1.6,l.steelDark,l.steelBright),S(e,t*35.3,4.8,16.8,-.8,3.8,r,t<0?3:4),v(e,[t*43.2,0,1.4],[t*43.2,15.2,1.4],1.15,.09,1.8,l.steelDark,l.steelBright),v(e,[t*49.5,0,3.8],[t*51.8,13,4.6],1.05,.08,1.8,l.steelDark,l.steelBright),v(e,[t*37.8,15.2,-.6],[t*51.8,12.8,4.6],1.05,.08,1.7,l.steelDark,l.steelBright),_(e,[t*51.8,12.8,4.6],[t*56.5,0,6.2],.45,.45,l.steelDark,0,.06),S(e,t*46.4,3.4,12.4,2.8,3.4,i,t<0?5:6),C(e,[t*25,21.8,-2.9]),a.push({pos:[t*25,21.6,-2.7],side:t,group:3}),C(e,[t*35.3,18,-.2]),a.push({pos:[t*35.3,17.8,0],side:t,group:4}),C(e,[t*46.4,13.6,3.2]),a.push({pos:[t*46.4,13.4,3.4],side:t,group:5}),e.box([t*25,21.2,-2.7],[1.35,.78,.42],.06,l.fixture,1),s.push({pos:[t*25,21.2,-2.4],size:.75}),e.box([t*35.3,17.4,.1],[1.25,.72,.42],.06,l.fixture,1),s.push({pos:[t*35.3,17.4,.4],size:.68}),o.push({pos:[t*25,20.6,-2.8],side:t,bank:1}),o.push({pos:[t*35.3,17,.1],side:t,bank:1}),o.push({pos:[t*46.4,12.8,3.4],side:t,bank:2}),c.push([t*22.4,14.5,-3.7]),c.push([t*32.8,12.2,-1.2]),c.push([t*43.2,9.2,2.2])}}),u(`field`,()=>{for(let t of[-1,1])for(let n=0;n<8;n++){let r=t*(26+n*3);if(e.box([r,.53,5.4],[.09,1.06,.09],.015,l.steelBright),e.box([r,.06,5.4],[.22,.12,.8],.025,l.steelDark),n!==7)for(let n of[.34,1.02])e.box([r+t*1.5,n,5.4],[3,.08,.09],.015,l.steelBright)}for(let t of[-1,1])v(e,[t*34,0,52],[t*34,16.5,52],1.25,.09,2,l.steelDark,l.steelBright),e.box([t*34,15.2,52.7],[1.4,3.2,.9],.06,l.speaker,.3),_(e,[t*34,4,51.3],[t*34,14.5,51.3],.14,.14,l.ledTrim,4,.02)}),{pos:new Float32Array(e.pos),nrm:new Float32Array(e.nrm),idx:new Uint32Array(e.idx),ranges:t,flames:n,co2:i,heads:a,lasers:o,blinders:s,strobes:c}}var se=2073600,ce=[[1,.72,1],[1,.6,.88],[1,.5,.78],[.86,.52,.8],[.75,.48,.75]],le=.4,ue=260,k=D.length+2,de=12,fe=5200,pe=16,me=28,he=12,ge=6,_e=7,ve={res:1,rres:1,jit:1,cam:1,camR:1,camU:1,camF:1,old:1,oldR:1,oldU:1,oldF:1,colA:1,colB:1,dawn:1,colL:1,fx:1,mood:1,show:1,phase:1,lens:1,ledIrr:3,lp:k,lcol:k,bPos:de,bDir:de,spec:8,wave:16},ye={},be=0,xe=`layout(std140) uniform U {
`;for(let[e,t]of Object.entries(ve))ye[e]=be,be+=t*4,xe+=`  vec4 ${e}${t>1?`[${t}]`:``};\n`;xe+=`} u;
`;var A=xe+`
#define NEAR ${le.toFixed(2)}
#define FAR ${ue.toFixed(1)}
const float PI = 3.14159265;
float fall(float hi, float lo, float x) { return 1.0 - smoothstep(lo, hi, x); }
float sat(float x) { return clamp(x, 0.0, 1.0); }
float p5(float x) { float y = x * x; return y * y * x; }
float linearZ(float d) { return 2.0 * NEAR * FAR / (FAR + NEAR - (d * 2.0 - 1.0) * (FAR - NEAR)); }
float bar(float i) { int k = int(clamp(i, 0.0, 31.0)); return u.spec[k >> 2][k & 3]; }
float barSmooth(float x) {
  float b = clamp(x, 0.0, 30.99);
  return mix(bar(floor(b)), bar(floor(b) + 1.0), fract(b));
}
float waveAt(float t) {
  float i = clamp(t * 63.0, 0.0, 62.99);
  int a = int(floor(i));
  int b = min(63, a + 1);
  return mix(u.wave[a >> 2][a & 3], u.wave[b >> 2][b & 3], fract(i));
}
float ign(vec2 p) {
  return fract(52.9829189 * fract(dot(p + 5.588238 * mod(u.res.w, 64.0), vec2(0.06711056, 0.00583715))));
}
vec2 plane(vec2 uv) { return vec2((uv.x * 2.0 - 1.0) * u.res.z, 1.0 - uv.y * 2.0); }
vec3 viewRay(vec2 q) { return (q.x * u.camR.xyz + q.y * u.camU.xyz) / u.cam.w + u.camF.xyz; }
`,Se=c+A+`
uniform sampler2D noiseT;

void main() {
  // vUv.x: 0..1 across 26m monolith, vUv.y: 0 top .. 1 bottom
  vec2 p = vec2((vUv.x - 0.5) * 2.0, (0.5 - vUv.y) * 2.0);
  float ax = abs(p.x);
  float t = u.phase.x;
  float kick = u.mood.y;
  float snare = u.mood.z;
  float hat = u.mood.w;
  float energy = u.mood.x;
  float calm = u.show.x;
  float build = u.show.y;
  float drop = u.show.z;
  float mode = u.lens.z;

  vec3 cA = u.colA.rgb;
  vec3 cB = u.colB.rgb;
  vec3 cW = vec3(1.0, 0.96, 0.92);

  // Base deep obsidian panel backdrop with subtle smoky texture
  vec2 nUv = vec2(vUv.x * 1.4, vUv.y * 0.9 - t * 0.08);
  float n0 = texture(noiseT, nUv).r;
  float n1 = texture(noiseT, nUv * 2.3 + vec2(t * 0.05, -t * 0.14)).g;
  float mist = n0 * 0.6 + n1 * 0.4;
  vec3 col = mix(cA, cB, mist) * (0.012 + 0.032 * energy) * mist;

  // Mirrored spectrum columns
  float sb = barSmooth(ax * 28.0);
  float barH = 0.03 + sb * (0.70 + 0.25 * kick) * (1.0 - 0.65 * calm);
  float yFromBot = 1.0 - vUv.y;
  float colMask = fall(barH + 0.02, barH - 0.01, yFromBot);
  float cellX = smoothstep(0.14, 0.24, abs(fract(ax * 16.0) - 0.5));
  float cellY = smoothstep(0.16, 0.28, abs(fract(yFromBot * 22.0) - 0.5));
  vec3 eqCol = mix(cA, cB, smoothstep(0.15, 0.95, yFromBot));
  col += eqCol * colMask * cellX * cellY * (0.32 + 1.15 * kick + 0.35 * energy);

  // Cathedral geometric diamond/chevron gates radiating from center
  float dDiam = ax * 0.95 + abs(p.y * 0.85);
  float ringPhase = fract(dDiam * 2.6 - t * 0.52);
  float chevron = fall(0.055, 0.01, abs(ringPhase - 0.5)) * fall(1.42, 0.18, dDiam);
  float shockRing = fall(0.075, 0.0, abs(dDiam - (0.14 + (1.0 - kick) * 1.18))) * kick;

  if (mode < 0.5) {
    // Cathedral Monolith Gates + pointed Gothic architectural crest
    float crest1 = fall(0.042, 0.008, abs(ax * 0.88 + max(0.0, p.y + 0.25) * 0.74 - 0.62));
    float crest2 = fall(0.032, 0.006, abs(ax * 0.88 + max(0.0, p.y + 0.25) * 0.74 - 0.42));
    col += cA * chevron * (0.45 + 1.55 * kick + 0.45 * drop);
    col += mix(cA, cB, 0.65) * (crest1 * 1.2 + crest2 * 0.85) * (0.45 + 1.35 * kick);
    col += mix(cB, cW, 0.42) * shockRing * 2.0;
  } else if (mode < 1.5) {
    // Twin Gothic Arches + Center Sun Core
    float archD = abs(length(vec2(ax * 0.82, max(0.0, p.y + 0.45) * 0.92)) - (0.55 + 0.22 * kick));
    float archGlow = exp(-archD * 20.0);
    float innerCore = exp(-length(p * vec2(0.85, 1.0)) * (4.6 - 1.4 * kick));
    col += mix(cA, cB, 0.6) * archGlow * (0.65 + 1.65 * kick);
    col += mix(cB, cW, 0.35) * innerCore * (0.45 + 1.45 * kick + 0.65 * drop);
  } else {
    // Crossfire Radial Beams & Kinetic Strobe Grid
    float ang = atan(p.y, p.x);
    float spokes = pow(0.5 + 0.5 * cos(ang * 12.0 + t * 2.4), 9.0);
    col += mix(cA, cB, 0.5 + 0.5 * sin(ang * 4.0)) * spokes * (0.35 + 1.45 * kick) * fall(1.25, 0.1, length(p));
    col += mix(cB, cW, 0.45) * shockRing * 1.85;
  }

  // Live audio waveform plasma horizon across center of the monolith
  float wv = waveAt(vUv.x) * (0.34 + 0.22 * kick) * (1.0 - 0.55 * calm);
  float wDist = abs(p.y - wv);
  float wLine = exp(-wDist * 38.0) + 0.28 * exp(-wDist * 10.0);
  col += mix(cB, cW, 0.45) * wLine * (0.35 + 0.85 * energy + 0.75 * kick);

  // Snare horizontal strobe bars & hi-hat sparkle pixels
  float strobeBand = fall(0.09, 0.0, abs(abs(p.y) - 0.72)) * snare;
  col += mix(cB, cW, 0.75) * strobeBand * 1.5;
  float spark = smoothstep(0.88, 0.99, texture(noiseT, vec2(floor(vUv.x * 48.0) * 0.13 + floor(t * 8.0) * 0.07, floor(vUv.y * 24.0) * 0.19)).b);
  col += mix(cB, cW, 0.55) * spark * hat * 1.2;

  // Build-up rising scanlines & pre-drop anticlimax slit
  if (build > 0.05) {
    float riser = fall(0.05, 0.0, abs(yFromBot - fract(t * 0.85))) * build;
    float tension = smoothstep(1.0 - build, 1.02 - build, yFromBot) * 0.22 * build;
    col = mix(col, col * 0.35 + cW * (riser * 2.1 + tension), build * 0.65);
  }

  // Calm / Anthem Breakdown: deep nocturnal aurora ribbons that breathe gently with musical swells
  if (calm > 0.01) {
    float aur1 = exp(-abs(p.y - 0.25 * sin(p.x * 2.4 + t * 0.45) - 0.15 * cos(p.x * 4.2 - t * 0.3)) * 5.0);
    float aur2 = exp(-abs(p.y + 0.18 - 0.22 * cos(p.x * 1.9 - t * 0.35)) * 4.2);
    float swell = 0.26 + 1.45 * energy + 0.55 * kick;
    vec3 aurCol = (cA * aur1 * 0.72 + cB * aur2 * 0.62 + mix(cA, cW, 0.25) * mist * 0.10) * swell;
    col = mix(col, aurCol, calm);
  }

  // Strong kick contrast in active tracks; graceful loudness swell in calm passages
  float beatGate = mix(0.28 + 1.05 * kick + 0.24 * energy + 0.35 * drop, 0.55 + 0.95 * energy + 0.35 * kick, calm);
  col *= beatGate;

  // Feather the perimeter of the recessed panel
  float archClip = fall(1.02, 0.86, ax) * fall(1.02, 0.86, abs(p.y));
  col *= 0.18 + 0.82 * archClip;

  fragColor = vec4(min(col, vec3(6.0)), 1.0);
}
`,Ce=A+`
layout(location = 0) in vec4 aPos; // xyz, mat
layout(location = 1) in vec4 aNrm; // normal xyz, extra
uniform float mirrorY;
out vec3 wp;
out vec3 wn;
flat out float vMat;
out float vExtra;

void main() {
  wp = aPos.xyz;
  wn = aNrm.xyz;
  vMat = aPos.w;
  vExtra = aNrm.w;
  vec3 p = wp * vec3(1, mirrorY, 1) - u.cam.xyz;
  float z = dot(p, u.camF.xyz);
  vec2 c = vec2(dot(p, u.camR.xyz) / u.res.z, dot(p, u.camU.xyz)) * u.cam.w + u.jit.xy * z;
  gl_Position = vec4(c.x, c.y * FLIP_Y, ((FAR + NEAR) * z - 2.0 * FAR * NEAR) / (FAR - NEAR), z);
}
`,we=A+`
in vec3 wp;
in vec3 wn;
flat in float vMat;
in float vExtra;
uniform sampler2D noiseT;
layout(location = 0) out vec4 g0; // sqrt(albedo/f0), mat/255
layout(location = 1) out vec4 g1; // normal.xyz, roughness (or extra for LEDs)

float seen(float w, float px) { return fall(0.75, 0.22, px / max(w, 1e-4)); }

void main() {
  vec3 n = normalize(wn);
  float mat = vMat;
  float px = length(fwidth(wp));
  vec3 col = vec3(0.02);
  float rough = 0.45;
  vec4 big = texture(noiseT, wp.xz * 0.08 + wp.y * 0.05);

  if (mat < 0.5) {
    // MAT.ground: wet trampled festival tarmac & puddles
    float water = texture(noiseT, wp.xz * 0.013).b + texture(noiseT, wp.xz * 0.09).g * 0.26;
    float puddle = smoothstep(0.44, 0.69, water);
    float grit = texture(noiseT, wp.xz * 0.45).r;
    col = mix(vec3(0.024, 0.022, 0.025), vec3(0.010, 0.011, 0.014), puddle) * (0.75 + 0.5 * grit);
    vec2 rip = (texture(noiseT, wp.xz * 0.22).rg - 0.5) * 0.018;
    n = normalize(vec3(rip.x * mix(1.0, 0.15, puddle), 1.0, rip.y * mix(1.0, 0.15, puddle)));
    rough = mix(0.42 + 0.18 * grit, 0.055, puddle);
  } else if (mat < 1.5) {
    // MAT.steelDark: dark structural cathedral steel with brushed metallic bevels
    float brush = texture(noiseT, vec2(wp.x * 0.6 + wp.z * 0.6, wp.y * 0.25)).r;
    col = vec3(0.045, 0.048, 0.056) * (0.75 + 0.5 * brush);
    rough = 0.26 + 0.18 * big.r;
  } else if (mat < 2.5) {
    // MAT.steelBright: raw galvanized box-truss steel & flanges (catches fiery glints)
    float brush = texture(noiseT, vec2(wp.y * 0.9, (wp.x + wp.z) * 0.5)).g;
    col = vec3(0.62, 0.65, 0.70) * (0.82 + 0.35 * brush);
    rough = 0.22 + 0.14 * big.g;
  } else if (mat < 3.5) {
    // MAT.speaker: acoustic cabinet + subtle woven grille mesh
    float mesh = smoothstep(0.3, 0.7, sin(wp.x * 28.0) * sin(wp.y * 28.0)) * seen(0.12, px);
    col = vec3(0.018, 0.018, 0.022) * (0.8 + 0.35 * mesh);
    rough = 0.52 + 0.15 * big.b;
  } else if (mat < 4.5) {
    // MAT.ledMain: recessed curved monolith LED wall (pass cabinet seam info in roughness/extra)
    col = vec3(0.04);
    rough = clamp(px, 0.001, 2.0);
  } else if (mat < 5.5) {
    // MAT.ledWing: vertical EQ totems & fascia (store totem index in g1.w)
    col = vec3(0.04);
    rough = vExtra;
  } else if (mat < 6.5) {
    // MAT.ledTrim: glowing architectural arch ribs & wing trim strips
    col = vec3(0.1);
    rough = vExtra;
  } else if (mat > 7.5) {
    rough = vExtra;
  } else {
    // MAT.fixture: moving-head housings, blinder pods, flame manifolds
    col = vec3(0.05, 0.052, 0.058);
    rough = 0.24 + 0.12 * vExtra;
  }

  // Widen specular lobe on sub-pixel bevel edges to prevent glittering
  if (mat < 3.5 || (mat > 6.5 && mat < 7.5)) {
    vec3 dn = fwidth(n);
    rough = sqrt(sqrt(min(1.0, pow(max(rough, 0.04), 4.0) + min(0.35 * dot(dn, dn), 0.22))));
  }

  g0 = vec4(sqrt(max(col, vec3(0.0))), mat / 255.0);
  g1 = vec4(n, rough);
}
`,Te=`
uniform sampler2D ledT;
const vec4 BL[13] = vec4[13](${ne.map(e=>`vec4(${e.x.toFixed(3)},${Math.cos(e.tilt).toFixed(6)},${Math.sin(e.tilt).toFixed(6)},${e.hl.toFixed(2)})`).join(`,`)});
vec3 shadeLed(vec3 p, float mat, float extra) {
  float kick = u.mood.y, snare = u.mood.z, hat = u.mood.w, calm = u.show.x;
  vec3 A = u.colA.rgb, B = u.colB.rgb;
  float px = extra;
  if (mat > 8.5) {
    int i = int(extra + 0.5);
    vec4 b = BL[i];
    vec2 d = p.xy - vec2(b.x, 0.0);
    float x = dot(d, vec2(b.y, -b.z)) / ${E};
    float top = b.w + sign(b.x) * 3.8 * (x + 0.5);
    if (i == 6) top += 4.8 * (1.0 - abs(x) * 2.0);
    float y = dot(d, b.zy) / top;
    float band = abs(float(i) - 6.0);
    float lvl = 0.24 + 0.75 * barSmooth(band * 4.1);
    float fill = 1.0 - smoothstep(lvl, lvl + 0.014, y);
    float chevron = y * 6.0 + abs(x) * 0.8 - u.phase.x * 0.55 + band * 0.18;
    float strip = pow(0.5 + 0.5 * cos(chevron * PI * 2.0), 8.0);
    vec3 col = mix(A, B, y * y) * (0.024 + 0.22 * fill + strip * (0.12 + u.mood.x * 0.55));
    float sweep = abs(y - u.phase.z * 3.85 + 0.02 * band);
    col += mix(B, vec3(1), 0.42) * (exp(-abs(lvl - y) * 83.0) * 0.65 + exp(-sweep * 13.0) * 3.0 * sqrt(kick));
    col += B * u.show.y * step(y, u.show.y) * step(0.58, fract(y * 20.0));
    col += vec3(1) * hat * smoothstep(0.39, 0.46, abs(x)) * step(0.83, fract(chevron * 5.0));
    vec3 dawn = mix(B, A, y) * (0.1 + 0.12 * sin(y * 9.0 - u.phase.x * 0.6 + band));
    return mix(col * (0.7 + 1.6 * kick), dawn * (0.3 + 2.2 * u.mood.x), calm);
  }
  if (mat > 7.5) {
    vec2 d = (p.xy - vec2(0, ${O})) / ${ie};
    float r = length(d), a = atan(d.y, d.x);
    float w = waveAt(abs(a) / PI);
    float rays = 0.5 + 0.5 * cos(a * (u.lens.z < 1.5 ? 12.0 : 18.0) + u.phase.x + sin(5.0 * r - u.phase.x));
    float ring = abs(r - 0.62 - w * 0.22);
    float shock = (r - 3.1 * u.phase.z) / 0.065;
    vec3 hot = mix(B, vec3(1), 0.72);
    vec3 col = mix(A, B, exp(-5.0 * r * r)) * (0.08 + 0.42 * (1.0 - r));
    col += mix(A, B, 0.3) * pow(rays, 5.0) * (0.24 + u.mood.x * 0.95) * smoothstep(0.12, 0.8, r);
    col += hot * (exp(-r * r * 42.0) * (1.8 + 4.2 * kick) + 3.6 * exp(-ring * 96.0));
    col += B * 0.32 * exp(-ring * 14.0) + vec3(1.0) * exp(-shock * shock) * sqrt(kick) * 5.0;
    col *= 0.68 + 1.45 * kick;
    // The waveform recedes into a banded sunrise on quiet passages.
    float h = d.y + 0.08 * sin(u.phase.x * 0.2);
    float stripe = h > 0.0 ? 1.0 : smoothstep(0.0, 0.06, fract(h * 8.0) + h * 0.82);
    vec3 dawn = mix(u.dawn.rgb, B, sat(0.47 - h)) * (0.13 + 3.2 * u.mood.x + kick * 0.55);
    col = mix(col, dawn * stripe + A * 0.035, calm);
    float pitch = 2.0 * distance(p, u.cam.xyz) / (u.cam.w * u.rres.y);
    float diode = 1.0 - smoothstep(0.22, 0.48, length(fract(p.xy * 9.0) - 0.5));
    float seam = min(abs(fract(p.x) - 0.5), abs(fract(p.y) - 0.5));
    col *= mix(1.0, (0.4 + diode * 1.42) * (0.58 + 0.42 * smoothstep(0.0, 0.025, seam)), 1.0 - smoothstep(0.02, 0.09, pitch));
    return col * (1.0 - smoothstep(0.978, 1.0, r));
  }

  if (mat < 4.5) {
    // MAT.ledMain: recessed 26m x 15.2m curved monolith LED wall (x=-13..13, y=6.4..21.6)
    vec2 luv = vec2(clamp((p.x + 13.0) / 26.0, 0.0, 1.0), clamp((21.6 - p.y) / 15.2, 0.0, 1.0));
    vec3 c = texture(ledT, luv).rgb;

    // Physical LED cabinet seams (1.0 m tiles) & mip-faded subpixel diode grid for crisp close-ups
    float cabX = smoothstep(0.025, 0.06, abs(fract(p.x * 0.5) - 0.5));
    float cabY = smoothstep(0.025, 0.06, abs(fract(p.y * 0.5) - 0.5));
    float seam = mix(1.0, 0.52 + 0.48 * cabX * cabY, fall(0.45, 0.08, px));

    float diodeFade = fall(0.11, 0.025, px);
    if (diodeFade > 0.01) {
      vec2 cell = fract(p.xy * 12.0) - 0.5;
      float dotMask = fall(0.48, 0.18, length(cell));
      c *= mix(1.0, 0.35 + 1.05 * dotMask, diodeFade);
    }
    return c * seam * 0.48;
  }

  if (mat < 5.5) {
    // MAT.ledWing: fascia waveform (extra < -0.5) or vertical wing LED EQ totems (extra = 1..6)
    if (extra < -0.5) {
      // Booth front fascia live plasma waveform + sub-bass glow
      vec2 fuv = vec2(clamp((p.x + 3.8) / 7.6, 0.0, 1.0), clamp((p.y - 5.15) / 1.3, 0.0, 1.0));
      float wv = waveAt(fuv.x) * 0.42 * (1.0 - 0.5 * calm);
      float line = exp(-abs(fuv.y - 0.5 - wv) * 14.0);
      float grid = 0.72 + 0.28 * smoothstep(0.08, 0.22, abs(fract(fuv.x * 24.0) - 0.5));
      vec3 bg = mix(u.colA.rgb, u.colB.rgb, fuv.y) * (0.12 + 0.45 * u.lens.w + 0.55 * kick);
      vec3 fg = mix(u.colB.rgb, vec3(1.0), 0.75) * line * (1.1 + 1.8 * kick);
      return (bg + fg) * grid * 1.35;
    }

    // Vertical Wing LED EQ Totem (extra = 1..6, where 1,2 inner, 3,4 mid, 5,6 outer)
    float tier = floor((extra - 1.0) * 0.5); // 0 inner, 1 mid, 2 outer
    float y0 = tier < 0.5 ? 5.2 : tier < 1.5 ? 4.8 : 3.4;
    float y1 = tier < 0.5 ? 20.2 : tier < 1.5 ? 16.8 : 12.4;
    float ty = sat((p.y - y0) / max(y1 - y0, 1.0));
    float bandIdx = 3.0 + tier * 8.0 + ty * 7.0;
    float eqVal = barSmooth(bandIdx);
    // Crisp dark obsidian unlit screen + segmented glowing LED EQ bars + kinetic diamond chevrons
    float fill = fall(eqVal + 0.04, eqVal - 0.03, ty * (0.98 - 0.26 * kick));
    float segY = smoothstep(0.16, 0.30, abs(fract(ty * 16.0) - 0.5));
    float segX = smoothstep(0.08, 0.18, abs(fract(p.x * 0.65) - 0.5));
    float chase = exp(-abs(ty - fract(u.phase.x * 0.65 + tier * 0.28)) * 18.0) * (0.28 + 0.95 * hat);
    vec3 baseCol = mix(u.colA.rgb, u.colB.rgb, smoothstep(0.25, 0.95, ty));
    vec3 c = u.colA.rgb * 0.015 + baseCol * fill * segY * (0.55 + 0.45 * segX) * (0.28 + 1.25 * kick + 0.45 * u.mood.x);
    c += mix(u.colA.rgb, u.colB.rgb, 0.7) * chase * (1.0 - 0.75 * calm);
    // Crisp snare top cap flash (pure saturated tint instead of grey speckle)
    c += mix(u.colB.rgb, vec3(1.0, 0.96, 0.9), 0.65) * snare * smoothstep(0.84, 0.96, ty) * segY * 1.1;
    if (calm > 0.01) {
      float soft = (0.04 + 0.22 * exp(-abs(ty - 0.45 - 0.22 * sin(u.phase.x * 0.5 + tier)) * 4.8)) * (0.35 + 1.45 * u.mood.x);
      c = mix(c, baseCol * soft, calm);
    }
    return c * 1.15;
  }

  // MAT.ledTrim: glowing architectural arch ribs & wing pixel strips
  float ribH = sat((p.y - 2.6) / 26.0);
  float waveUp = exp(-abs(ribH - fract(u.phase.x * 0.9 + extra * 0.2)) * 9.0);
  float pulseStrip = 0.16 + 1.65 * kick + 1.15 * snare * smoothstep(0.3, 0.95, ribH) + 0.85 * waveUp * (0.3 + hat);
  vec3 trimCol = mix(u.colA.rgb, mix(u.colB.rgb, vec3(1.0), 0.55), sat(kick * 0.65 + snare * 0.5));
  if (calm > 0.01) {
    trimCol = mix(trimCol, mix(u.colA.rgb, vec3(1.0, 0.72, 0.42), 0.5) * (0.18 + 0.32 * waveUp), calm);
    pulseStrip = mix(pulseStrip, 0.18 + 1.15 * u.mood.x + 0.35 * kick, calm);
  }
  return trimCol * pulseStrip;
}

`,Ee=A+Te+`
in vec3 wp;
flat in float vMat;
in float vExtra;
out vec4 fragColor;
void main() {
  vec3 c = vec3(0);
  if ((vMat > 3.5 && vMat < 6.5) || vMat > 7.5) {
    c = shadeLed(wp, vMat, vMat == 4.0 ? 1.0 : vExtra);
  }
  fragColor = vec4(c, 1.0);
}
`,De=c+A+Te+`
uniform sampler2D g0T;
uniform sampler2D g1T;
uniform sampler2D depthT;
uniform sampler2D mirrorT;
uniform sampler2D noiseT;

float ggx(float nh, float nl, float nv, float a) {
  float a2 = a * a;
  float d = nh * nh * (a2 - 1.0) + 1.0;
  float k = a * 0.5;
  return a2 / (PI * d * d) * 0.25 / ((nl * (1.0 - k) + k) * (nv * (1.0 - k) + k));
}

/** Evaluates night sky gradient, twinkling stars in calm passages, and subtly stage-underlit low clouds. */
vec3 nightSky(vec3 rd) {
  float h = max(rd.y, 0.0);
  // Deep velvety midnight blue-black sky
  vec3 sky = mix(vec3(0.006, 0.008, 0.018), vec3(0.001, 0.002, 0.006), pow(h, 0.52));

  // Subtle ambient stage horizon glow hugging the stage behind the arch
  vec3 stageGlow = (u.ledIrr[0].rgb + u.ledIrr[1].rgb + u.ledIrr[2].rgb) * 0.33;
  float horiz = exp(-abs(rd.y) * 7.5) * smoothstep(0.15, 0.92, -rd.z);
  sky += stageGlow * horiz * (0.028 + 0.025 * u.mood.x + 0.035 * u.mood.y);

  // Crisp stars high in the night sky (brighter during calm anthem breakdowns)
  if (rd.y > 0.05) {
    vec2 su = rd.xz / (rd.y + 0.22);
    vec2 cell = floor(su * 72.0);
    float rnd = fract(sin(dot(cell, vec2(127.1, 311.7))) * 43758.5453);
    if (rnd > 0.984) {
      vec2 f = fract(su * 72.0) - 0.5;
      float st = fall(0.15, 0.0, length(f)) * smoothstep(0.05, 0.25, rd.y);
      float tw = 0.65 + 0.35 * sin(u.jit.w * 2.5 + rnd * 90.0);
      sky += vec3(0.75, 0.85, 1.0) * st * tw * (0.16 + 0.72 * u.show.x);
    }
  }

  // Subtle nocturnal low cloud wisps underlit ONLY gently by stage glow and fireworks
  if (rd.y > 0.035) {
    vec2 cuv = (u.cam.xz + rd.xz * (95.0 / (rd.y + 0.08))) * 0.0030;
    float drift = u.phase.y * 0.012;
    float c1 = texture(noiseT, cuv + vec2(drift, drift * 0.4)).r;
    float c2 = texture(noiseT, cuv * 2.15 - vec2(drift * 0.7, -drift * 0.5)).g;
    float cloud = smoothstep(0.42, 0.80, c1 * 0.62 + c2 * 0.38) * smoothstep(0.035, 0.18, rd.y) * fall(0.75, 0.18, rd.y);

    vec3 underLit = stageGlow * (0.022 + 0.028 * u.mood.y) * smoothstep(0.0, 0.92, -rd.z);
    for (int i = 0; i < ${k}; i++) {
      float pw = u.lp[i].w;
      if (pw < 0.05) continue;
      vec3 cp = u.cam.xyz + rd * min(160.0, 68.0 / (rd.y + 0.10));
      vec3 d = cp - u.lp[i].xyz;
      float att = pw / (dot(d, d) * 0.0028 + 3.5);
      // Aerial fireworks glow strongly on overhead clouds; ground flames only tint faintly
      underLit += u.lcol[i].rgb * att * (i >= ${D.length} ? 0.12 : 0.016);
    }
    sky += cloud * (vec3(0.005, 0.007, 0.015) + underLit);
  }
  return sky;
}

/** Volumetric haze + crisp narrow moving-head beam cones scattered along camera ray up to scene depth. */
vec3 scatterHaze(vec3 ro, vec3 rd, float maxT) {
  float tEnd = min(maxT, 120.0);
  const int N = 6;
  float j = ign(gl_FragCoord.xy);
  float dt = tEnd / float(N);
  vec3 acc = vec3(0.0);
  float hazeBase = u.fx.z;
  vec3 stageGlow = (u.ledIrr[0].rgb + u.ledIrr[1].rgb + u.ledIrr[2].rgb) * 0.33;

  for (int i = 0; i < N; i++) {
    float s = (float(i) + j) * dt;
    vec3 p = ro + rd * s;

    // Drifting outdoor festival haze concentrated near stage & ground, thin high in the night sky
    float heightFalloff = exp(-max(p.y - 2.0, 0.0) * 0.068);
    float stageProx = exp(-length((p - vec3(0.0, 8.0, -2.0)) * vec3(0.020, 0.034, 0.020)));
    vec2 hUv = p.xz * 0.020 + vec2(u.phase.y * 0.022, -u.phase.y * 0.012) + vec2(p.y * 0.016, -p.y * 0.01);
    float n = texture(noiseT, hUv).r * 0.65 + texture(noiseT, hUv * 2.1 - u.phase.y * 0.018).g * 0.35;
    float dens = hazeBase * (0.14 + 1.15 * n * n) * (0.18 + 0.82 * heightFalloff);

    // Subtle localized LED stage haze & sub-bass low fog glow
    vec3 local = stageGlow * stageProx * (0.0014 + 0.0016 * u.mood.y + 0.0012 * u.lens.w);

    float bank = exp(-abs(p.z - 3.0) * 0.16 - abs(p.y - 1.8) * 0.85 - abs(p.x) * 0.018);
    local += u.colB.rgb * bank * n * (0.008 + 0.016 * u.lens.w);

    // Warm tungsten blinder atmospheric halo near upper arch
    if (u.show.w > 0.02) {
      float bd = length(p - vec3(0.0, 22.0, -2.0)) + 9.0;
      local += vec3(1.0, 0.66, 0.32) * u.show.w * 0.42 / (bd * bd + 80.0);
    }

    // Dynamic flame & firework localized smoke illumination
    for (int k = 0; k < ${k}; k++) {
      float pw = u.lp[k].w;
      if (pw < 0.05) continue;
      vec3 d = p - u.lp[k].xyz;
      float d2 = dot(d, d);
      local += u.lcol[k].rgb * pw * (k >= ${D.length} ? 0.055 : 0.085) / (d2 + 22.0);
    }

    acc += local * dens * dt;
  }

  // The six fog samples can miss a whole narrow cone. Integrate its Gaussian cross
  // section at the closest approach to the light axis, clipped to the scene surface.
  vec3 beamColor = mix(u.colB.rgb, vec3(0.94, 0.96, 1.0), 0.28 + 0.44 * u.mood.z + 0.22 * u.show.x);
  for (int i = 0; i < ${de}; i++) {
    if (u.bPos[i].w <= 0.01) continue;
    vec3 axis = u.bDir[i].xyz, delta = ro - u.bPos[i].xyz;
    float cosA = dot(rd, axis);
    float sin2 = max(0.0001, 1.0 - cosA * cosA);
    float t = clamp((cosA * dot(axis, delta) - dot(rd, delta)) / sin2, 0.0, tEnd);
    vec3 q = delta + t * rd;
    float along = dot(q, axis);
    if (along < 0.0 || along > 98.0) continue;
    vec3 off = q - along * axis;
    float width = 0.13 + along * u.bDir[i].w;
    float d2 = dot(off, off) / (width * width);
    if (d2 > 6.0) continue;
    vec3 p = ro + t * rd;
    vec2 uv = p.xz * 0.021 + p.y * vec2(0.014, -0.01) + u.phase.y * vec2(0.023, -0.012);
    float n = textureLod(noiseT, uv, 0.0).r * 0.7 + textureLod(noiseT, uv * 2.4, 0.0).g * 0.3;
    float scatter = (0.32 + 1.5 * n * n) * inversesqrt(0.32 + sin2);
    float power = u.bPos[i].w * (1.0 - smoothstep(44.0, 98.0, along)) / (1.0 + along * 0.12);
    acc += beamColor * power * scatter * (exp(-1.9 * d2) + 0.11 * exp(-0.65 * d2)) * 0.26;
  }
  // A shallow scanned laser sheet. Intersect the actual sloping fan through the fog.
  float slope = 0.025 + 0.015 * u.lens.w;
  float denom = rd.y - slope * rd.z;
  if (u.phase.w > 0.005 && abs(denom) > 0.003) {
    float t = (6.65 + slope * (ro.z + 0.95) - ro.y) / denom;
    if (t > 0.0 && t < maxT) {
      vec3 p = ro + rd * t;
      float inside = smoothstep(0.0, 5.0, p.z) * (1.0 - smoothstep(65.0, 115.0, p.z));
      inside *= 1.0 - smoothstep(2.0, 5.0, abs(p.x) - p.z * 0.92);
      float ripple = 0.5 + 0.5 * sin(length(p.xz) * 0.53 - u.phase.y * 3.0 + 1.8 * sin(p.x * 0.07 + u.phase.y));
      float fog = textureLod(noiseT, p.xz * 0.025 + u.phase.y * 0.013, 0.0).b;
      acc += u.colL.rgb * u.phase.w * inside * (0.04 + pow(ripple, 10.0)) * fog * 0.085 / max(0.08, abs(denom));
    }
  }
  return acc;
}

void main() {
  vec2 q = plane(vUv) - u.jit.xy * vec2(u.res.z, 1.0);
  vec3 ray = viewRay(q);
  float rl = length(ray);
  vec3 rd = ray / rl;
  vec3 ro = u.cam.xyz;

  float d = textureLod(depthT, vUv, 0.0).r;
  float z = linearZ(d);
  vec3 c = vec3(0.0);

  if (d >= 0.9999) {
    c = nightSky(rd);
    z = FAR;
  } else {
    vec4 g0 = textureLod(g0T, vUv, 0.0);
    vec4 g1 = textureLod(g1T, vUv, 0.0);
    float mat = floor(g0.a * 255.0 + 0.5);
    vec3 p = ro + ray * z;
    vec3 v = -rd;
    vec3 n = normalize(g1.xyz);
    float rough = g1.w;

    if ((mat > 3.5 && mat < 6.5) || mat > 7.5) {
      // Self-illuminated LED walls & architectural trim strips
      c = shadeLed(p, mat, rough);
    } else {
      // Physically based dark steel, speakers, fixtures, and wet festival ground
      vec3 col = g0.rgb * g0.rgb;
      bool isGround = mat < 0.5;
      bool isMetal = (mat > 0.5 && mat < 2.5);
      vec3 f0 = isMetal ? mix(vec3(0.58, 0.62, 0.68), col, mat > 1.5 ? 0.92 : 0.25) : vec3(0.04);
      vec3 alb = isMetal ? col * 0.32 : col;
      float a = max(rough * rough, 0.004);
      float nv = max(dot(n, v), 1e-3);
      vec3 r = reflect(-v, n);

      // Subtle nocturnal sky fill so dark steel silhouettes remain readable even between beats
      float skyUp = 0.5 + 0.5 * n.y;
      c += (alb * 0.45 + f0 * 0.06) * vec3(0.032, 0.042, 0.072) * skyUp;

      // 3-Zone LED Wall Area Lighting on stage steel, trusses, and altar
      for (int zIdx = 0; zIdx < 3; zIdx++) {
        vec3 lp = vec3(float(zIdx - 1) * 11.0, 14.0, -7.5);
        vec3 l = lp - p;
        float d2 = dot(l, l) + 28.0;
        vec3 ld = normalize(l);
        float nl = max(dot(n, ld), 0.0);
        if (nl > 0.0) {
          vec3 h = normalize(ld + v);
          vec3 spec = (f0 + (1.0 - f0) * p5(1.0 - max(dot(h, v), 0.0))) * ggx(max(dot(n, h), 0.0), nl, nv, max(a, 0.06));
          c += (alb / PI + spec) * nl * u.ledIrr[zIdx].rgb * (185.0 / d2);
        }
      }

      // Warm tungsten blinder wash across cathedral ribs & deck
      if (u.show.w > 0.01) {
        vec3 l = vec3(0.0, 24.0, -1.5) - p;
        float d2 = dot(l, l) + 40.0;
        vec3 ld = normalize(l);
        float nl = max(dot(n, ld), 0.0);
        vec3 h = normalize(ld + v);
        vec3 spec = f0 * ggx(max(dot(n, h), 0.0), nl, nv, max(a, 0.08));
        c += (alb / PI + spec) * nl * vec3(1.0, 0.72, 0.38) * u.show.w * (320.0 / d2);
      }

      // Dynamic point lights: roaring propane flame towers + aerial mortar fireworks
      for (int i = 0; i < ${k}; i++) {
        float pw = u.lp[i].w;
        if (pw < 0.04) continue;
        vec3 l = u.lp[i].xyz - p;
        float d2 = dot(l, l) + u.lcol[i].w;
        vec3 ld = normalize(l);
        float nl = max(dot(n, ld), 0.0);
        if (nl > 0.0) {
          vec3 h = normalize(ld + v);
          vec3 spec = (f0 + (1.0 - f0) * p5(1.0 - max(dot(h, v), 0.0))) * ggx(max(dot(n, h), 0.0), nl, nv, max(a, 0.04));
          c += (alb / PI + spec) * nl * u.lcol[i].rgb * pw * (92.0 / d2);
        }
      }

      // Project the whole mirrored rig into the wet surface. Long vertical glints on rough
      // aggregate give way to a readable image in smoother pools.
      if (isGround) {
        float wet = 1.0 - smoothstep(0.06, 0.53, rough);
        float fres = 0.065 + 0.935 * p5(1.0 - nv);
        vec2 st = p.xz * vec2(0.24, 0.66);
        vec3 grit = texture(noiseT, st).rgb - 0.5;
        vec2 warp = (grit.rg + 0.52 * (texture(noiseT, st * 3.2).gb - 0.5)) * (1.1 - wet * 0.94);
        vec2 uv = vUv + warp * vec2(0.037 / u.res.z, 0.18) * u.cam.w;
        vec3 image = vec3(0);
        float blur = (0.0016 + rough * 0.035) * u.cam.w;
        for (int j = -3; j <= 3; j++) {
          vec2 at = uv + vec2(float(j % 2) * 0.0013 / u.res.z, float(j) * blur);
          image += textureLod(mirrorT, at, 0.0).rgb * (4.0 - abs(float(j)));
        }
        float gloss = (0.14 + 0.86 * wet) * (0.36 + 0.65 * fres) * (1.0 + 0.68 * grit.b);
        c += (image / 16.0 + nightSky(r) * 0.45) * gloss;
        // Flames are drawn after the opaque passes. Reflect their moving light centres here.
        for (int i = 0; i < ${k}; i++) {
          if (u.lp[i].w < 0.05) continue;
          vec3 l = normalize(u.lp[i].xyz - p);
          vec3 delta = (l - r) * vec3(1.0, 0.24, 1.0);
          float width = 0.034 + 0.06 * rough;
          c += u.lcol[i].rgb * u.lp[i].w * exp(-dot(delta, delta) / (width * width)) * gloss * 0.11;
        }
        c *= smoothstep(0.25, 3.2, p.z) * (1.0 - smoothstep(72.0, 120.0, p.z));
      }

      // Metallic sky/stage environment glint on chamfered bevels
      if (isMetal) {
        vec3 env = nightSky(r) * 0.6 + (u.ledIrr[1].rgb * 0.08) * smoothstep(-0.3, 0.7, -r.z);
        c += env * (f0 + (1.0 - f0) * p5(1.0 - nv) * (1.0 - rough)) * 0.85;
      }
    }

    // Distance atmospheric fog blending smoothly into night horizon
    float fog = 1.0 - exp(-z * 0.0048 * u.fx.z);
    c = mix(c, nightSky(rd) * 0.85, fog * 0.55);
  }

  // Volumetric moving-head beams & illuminated stage haze (cut off cleanly at scene depth)
  c += scatterHaze(ro, rd, z * rl);

  fragColor = vec4(min(c, vec3(90.0)), z);
}
`,Oe=c+A+`
uniform sampler2D litT;
uniform sampler2D histT;

vec3 pack(vec3 c) { return c / (1.0 + max(c.r, max(c.g, c.b))); }
vec3 unpack(vec3 c) { return c / max(1.0 - max(c.r, max(c.g, c.b)), 0.004); }
vec3 ycc(vec3 c) { return vec3(dot(c, vec3(0.25, 0.5, 0.25)), 0.5 * (c.r - c.b), dot(c, vec3(-0.25, 0.5, -0.25))); }
vec3 rgb(vec3 c) { float t = c.x - c.z; return vec3(t + c.y, c.x + c.z, t - c.y); }

void main() {
  vec2 at = (vUv + u.jit.xy * vec2(0.5, -0.5)) * u.rres.xy;
  ivec2 c0 = ivec2(floor(at)), hi = ivec2(u.rres.xy) - 1;
  vec3 sum = vec3(0.0), m1 = vec3(0.0), m2 = vec3(0.0);
  float ws = 0.0, best = 0.0, zn = FAR;
  const ivec2 O[5] = ivec2[5](ivec2(0), ivec2(1, 0), ivec2(-1, 0), ivec2(0, 1), ivec2(0, -1));
  for (int k = 0; k < 5; k++) {
    ivec2 i = clamp(c0 + O[k], ivec2(0), hi);
    vec2 d = vec2(c0 + O[k]) + 0.5 - at;
    vec4 t = texelFetch(litT, i, 0);
    zn = min(zn, t.a);
    vec3 c = ycc(pack(t.rgb));
    float w = exp(-2.4 * dot(d, d));
    sum += c * w; ws += w; best = max(best, w);
    m1 += c; m2 += c * c;
  }

  vec3 cur = sum / ws;
  m1 /= 5.0;
  vec3 sd = sqrt(max(m2 / 5.0 - m1 * m1, 0.0)) * 1.25 + 0.0015;
  float coc = min(u.lens.y * abs(1.0 - u.lens.x / max(zn, 1.0)), 0.022);

  vec3 p = u.cam.xyz + viewRay(plane(vUv)) * zn - u.old.xyz;
  float z = dot(p, u.oldF.xyz);
  vec2 q = vec2(dot(p, u.oldR.xyz) / u.res.z, -dot(p, u.oldU.xyz)) * u.old.w / max(z, 0.01);
  vec2 uv = q * 0.5 + 0.5;
  if (u.jit.z < 0.5 || z < NEAR || any(greaterThan(abs(q), vec2(1.0)))) {
    fragColor = vec4(unpack(rgb(cur)), coc);
    return;
  }

  vec2 size = vec2(textureSize(histT, 0)), s = uv * size, tc = floor(s - 0.5) + 0.5, f = s - tc;
  vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
  vec2 w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
  vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f));
  vec2 w3 = f * f * (-0.5 + 0.5 * f);
  vec2 w12 = w1 + w2, a0 = (tc - 1.0) / size, a3 = (tc + 2.0) / size, a12 = (tc + w2 / w12) / size;
  vec4 h = vec4(textureLod(histT, vec2(a12.x, a0.y), 0.0).rgb, 1.0) * (w12.x * w0.y)
         + vec4(textureLod(histT, vec2(a0.x, a12.y), 0.0).rgb, 1.0) * (w0.x * w12.y)
         + vec4(textureLod(histT, a12, 0.0).rgb, 1.0) * (w12.x * w12.y)
         + vec4(textureLod(histT, vec2(a3.x, a12.y), 0.0).rgb, 1.0) * (w3.x * w12.y)
         + vec4(textureLod(histT, vec2(a12.x, a3.y), 0.0).rgb, 1.0) * (w12.x * w3.y);
  vec3 old = ycc(pack(max(h.rgb / h.a, 0.0)));
  vec3 dv = old - m1, k = abs(dv) / sd;
  float far = max(k.x, max(k.y, k.z));
  if (far > 1.0) old = m1 + dv / far;
  float blend = mix(0.06, 0.16, best);
  fragColor = vec4(unpack(rgb(mix(old, cur, blend))), coc);
}
`,ke=c+`
uniform sampler2D srcT;
void main() { fragColor = textureLod(srcT, vUv, 0.0); }
`,Ae=c+A+`
uniform sampler2D srcT;
void main() {
  vec4 m = textureLod(srcT, vUv, 0.0);
  float own = m.a, w = 1.0, a = 0.7, r = max(own, 0.005);
  vec3 c = m.rgb;
  for (int i = 0; i < 16; i++) {
    float s = sqrt((float(i) + 0.5) / 16.0) * r;
    vec4 t = textureLod(srcT, vUv + vec2(cos(a) / u.res.z, sin(a)) * s * 0.42, 0.0);
    a += 2.39996;
    float k = smoothstep(s - 0.004, s + 0.002, t.a);
    c += t.rgb * k;
    w += k;
  }
  fragColor = vec4(c / w, smoothstep(0.003, 0.008, own));
}
`,je=A+`
layout(location = 0) in vec4 a0; // start xyz, widthA (world metres)
layout(location = 1) in vec4 a1; // end xyz, widthB (world metres)
layout(location = 2) in vec4 a2; // color rgb, intensity
layout(location = 3) in vec4 a3; // hazeMod, depthSoft, coreWhite, endFade

out vec2 vLc;
out float vLen;
out vec4 vCol;
out vec4 vMeta; // depth, hazeMod, coreWhite, endFade
out vec3 vWorld;

const vec2 CS[6] = vec2[6](
  vec2(0.0, -1.0), vec2(1.0, -1.0), vec2(1.0, 1.0),
  vec2(0.0, -1.0), vec2(1.0, 1.0), vec2(0.0, 1.0)
);

void main() {
  gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  vLc = vec2(0.0); vLen = 0.0; vCol = vec4(0.0); vMeta = vec4(0.0); vWorld = vec3(0.0);

  vec3 wa = a0.xyz, wb = a1.xyz;
  vec3 pa = wa - u.cam.xyz, pb = wb - u.cam.xyz;
  float za = dot(pa, u.camF.xyz), zb = dot(pb, u.camF.xyz);
  if (za < NEAR && zb < NEAR) return;
  if (za < NEAR) { float f = (NEAR - za) / (zb - za); pa = mix(pa, pb, f); wa = mix(wa, wb, f); za = NEAR; }
  if (zb < NEAR) { float f = (NEAR - zb) / (za - zb); pb = mix(pb, pa, f); wb = mix(wb, wa, f); zb = NEAR; }

  float foc = u.cam.w;
  vec2 sa = vec2(dot(pa, u.camR.xyz), dot(pa, u.camU.xyz)) * foc / za;
  vec2 sb = vec2(dot(pb, u.camR.xyz), dot(pb, u.camU.xyz)) * foc / zb;
  float sigA = a0.w * foc / za;
  float sigB = a1.w * foc / zb;
  float sig = a3.x > 0.1 ? sigA : 0.5 * (sigA + sigB);
  float px = (a3.x > 0.1 ? 1.85 : 1.05) / u.res.y;
  float thin = min(1.0, sig / px);
  // Keep laser beams razor-sharp needles (max 0.0032) while allowing vivid firework/blinder glints
  float maxSig = a3.x > 0.1 ? 0.0032 : 0.032;
  sig = clamp(sig, px, maxSig);

  vec2 d = sb - sa;
  float L = length(d);
  vec2 dir = L > 1e-6 ? d / L : vec2(1.0, 0.0);
  vec2 nrm = vec2(-dir.y, dir.x);
  float r = sig * 3.1;
  vec2 c = CS[gl_VertexID];
  float along = mix(-r, L + r, c.x);
  float across = c.y * r;
  vec2 p = sa + dir * along + nrm * across;

  gl_Position = vec4(p.x / u.res.z, p.y * FLIP_Y, 0.0, 1.0);
  vLc = vec2(along, across) / sig;
  vLen = L / sig;
  float energy = a2.w * mix(0.64, 1.0, thin);
  vCol = vec4(a2.rgb, energy);
  vMeta = vec4(mix(1.0 / za, 1.0 / zb, c.x), a3.x, a3.z, a3.w);
  vWorld = mix(wa / za, wb / zb, c.x);
}
`,Me=A+`
in vec2 vLc;
in float vLen;
in vec4 vCol;
in vec4 vMeta;
in vec3 vWorld;
out vec4 fragColor;

uniform sampler2D depthT;
uniform sampler2D noiseT;
uniform vec2 uInvSize;

float erfApprox(float x) {
  float t = 1.0 / (1.0 + 0.3275911 * abs(x));
  float y = 1.0 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * exp(-x * x);
  return sign(x) * y;
}

void main() {
  // Analytic Gaussian beam profile (white-hot center core + smooth halo)
  float core = exp(-0.55 * vLc.y * vLc.y);
  float cap = 0.5 * (erfApprox(vLc.x * 0.70711) - erfApprox((vLc.x - vLen) * 0.70711));
  float tAlong = clamp(vLc.x / max(vLen, 1e-3), 0.0, 1.0);
  float fade = mix(1.0, 1.0 - tAlong * 0.88, vMeta.w);
  float I = core * cap * fade * vCol.w;
  if (I < 0.002) discard;

  // Depth test cleanly against stage trusses
  float d = textureLod(depthT, gl_FragCoord.xy * uInvSize, 0.0).r;
  float zScene = linearZ(d);
  float occ = smoothstep(-0.65, 0.15, zScene - 1.0 / vMeta.x);
  if (occ < 0.005) discard;
  I *= occ;

  // Scrolling 3D haze modulation along laser beams so clouds of smoke visibly roll through the light
  if (vMeta.y > 0.05) {
    vec3 world = vWorld / vMeta.x;
    vec2 hUv1 = world.xz * 0.028 + vec2(u.phase.y * 0.036, -u.phase.y * 0.020) + world.y * 0.018;
    vec2 hUv2 = world.xy * 0.044 - vec2(u.phase.y * 0.025, u.phase.y * 0.032) + world.z * 0.015;
    float h = texture(noiseT, hUv1).r * 0.6 + texture(noiseT, hUv2).g * 0.4;
    float smoke = mix(1.0, 0.14 + 1.85 * h * h, vMeta.y);
    I *= smoke;
  }

  // HDR vivid saturated beam halo + pinpoint white-hot core
  vec3 c = vCol.rgb * I + mix(vCol.rgb, vec3(1.0), 0.92) * pow(sat(core), 14.0) * I * vMeta.z;
  fragColor = vec4(c, 1.0);
}
`,Ne=A+`
layout(location = 0) in vec4 p0; // base xyz, height
layout(location = 1) in vec4 p1; // radius, intensity, seed, type (0=flame, 1=co2)
layout(location = 2) in vec4 p2; // dir xyz (up/tilt), age (0..1)

out vec2 vUvP;
out vec4 vInfo; // intensity, seed, type, age
out float vDepth;

const vec2 Q[6] = vec2[6](
  vec2(-1.0, 0.0), vec2(1.0, 0.0), vec2(1.0, 1.0),
  vec2(-1.0, 0.0), vec2(1.0, 1.0), vec2(-1.0, 1.0)
);

void main() {
  vec2 q = Q[gl_VertexID];
  vec3 upDir = normalize(p2.xyz);
  vec3 toCam = normalize(u.cam.xyz - p0.xyz);
  vec3 side = normalize(cross(upDir, toCam));

  // Taper width slightly wider in the billowing upper half
  float widen = mix(0.62, 1.38, pow(q.y, 0.72));
  vec3 wp = p0.xyz + upDir * (q.y * p0.w) + side * (q.x * p1.x * widen);
  vec3 p = wp - u.cam.xyz;
  float z = dot(p, u.camF.xyz);
  if (z < NEAR) {
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
    vUvP = vec2(0.0); vInfo = vec4(0.0); vDepth = 0.0;
    return;
  }
  vec2 c = vec2(dot(p, u.camR.xyz) / u.res.z, dot(p, u.camU.xyz)) * u.cam.w;
  gl_Position = vec4(c.x, c.y * FLIP_Y, 0.0, z);
  vUvP = vec2(q.x * 0.5 + 0.5, q.y);
  vInfo = vec4(p1.y, p1.z, p1.w, p2.w);
  vDepth = z;
}
`,Pe=A+`
in vec2 vUvP;
in vec4 vInfo; // intensity, seed, type, age
in float vDepth;
out vec4 fragColor;

uniform sampler2D depthT;
uniform sampler2D noiseT;
uniform vec2 uInvSize;

/** Physical blackbody ramp for propane flames (never hue-shifted). */
vec3 blackbody(float temp) {
  vec3 c1 = vec3(0.75, 0.05, 0.005); // deep crimson flame tip
  vec3 c2 = vec3(1.0, 0.28, 0.02);   // incandescent propane orange
  vec3 c3 = vec3(1.0, 0.74, 0.22);   // bright golden-yellow body
  vec3 c4 = vec3(1.0, 0.96, 0.85);   // white-hot nozzle core
  vec3 c = mix(c1, c2, smoothstep(0.0, 0.35, temp));
  c = mix(c, c3, smoothstep(0.32, 0.72, temp));
  c = mix(c, c4, smoothstep(0.70, 1.0, temp));
  return c;
}

void main() {
  float inten = vInfo.x;
  float seed = vInfo.y;
  float kind = vInfo.z;
  float age = vInfo.w;
  if (inten < 0.01) discard;

  // Soft depth test against stage steel
  float d = textureLod(depthT, gl_FragCoord.xy * uInvSize, 0.0).r;
  float zScene = linearZ(d);
  float occ = smoothstep(-0.85, 0.55, zScene - vDepth);
  if (occ < 0.005) discard;

  float x = (vUvP.x - 0.5) * 2.0;
  float y = vUvP.y;
  float t = u.jit.w;

  if (kind < 0.5) {
    // PROPANE FLAME COLUMN: towering roaring incandescent fireball + licking blackbody tongues
    vec2 uv1 = vec2(vUvP.x * 1.1 + seed, y * 0.62 - t * 2.4 - seed * 0.5);
    vec2 uv2 = vec2(vUvP.x * 2.3 - seed * 0.7, y * 1.35 - t * 3.8);
    float n1 = texture(noiseT, uv1).r;
    float n2 = texture(noiseT, uv2).g;
    float n3 = texture(noiseT, uv2 * 1.8 + vec2(0.0, -t * 2.2)).b;
    float turb = n1 * 0.50 + n2 * 0.34 + n3 * 0.16;

    // Realistic pressurized propane plume: narrow roaring jet at nozzle, billowing fireball crown
    float xWarp = x + (turb - 0.5) * (0.28 + 0.72 * y);
    float profile = mix(0.38, 0.96, sin(pow(y, 0.7) * PI * 0.82)) * (1.0 - 0.22 * y * y);
    float radial = 1.0 - sat(abs(xWarp) / max(profile, 0.12));
    float vEnv = smoothstep(0.0, 0.07, y) * fall(1.0, 0.32 + 0.32 * turb, y);
    float density = pow(radial, 1.15) * vEnv * (0.72 + 0.85 * turb);
    if (density < 0.015) discard;

    // Incandescent yellow-white nozzle & billowing orange-red tongues (always physical blackbody)
    float temp = sat(density * 1.45 * (1.12 - y * 0.58) * (1.0 - age * 0.28));
    vec3 col = blackbody(temp) * pow(density, 0.85) * inten * (5.2 + 7.5 * temp) * occ;
    fragColor = vec4(col, 1.0);
  } else {
    // CO2 CRYO JET: pressurized billowing white-cyan mist cone tinted softly by the active palette
    vec2 uv1 = vec2(vUvP.x * 1.5 + seed, y * 0.9 - t * 3.4);
    vec2 uv2 = vec2(vUvP.x * 3.1 - seed, y * 2.0 - t * 5.1);
    float n = texture(noiseT, uv1).r * 0.6 + texture(noiseT, uv2).g * 0.4;
    float xWarp = x + (n - 0.5) * (0.25 + 0.85 * y);
    float coneW = mix(0.28, 0.98, pow(y, 0.65));
    float radial = fall(coneW, coneW * 0.15, abs(xWarp));
    float vFade = smoothstep(0.0, 0.09, y) * fall(1.0, 0.22, y);
    float mist = radial * vFade * (0.45 + 0.9 * n) * inten * occ;
    if (mist < 0.01) discard;
    vec3 cryoCol = mix(vec3(0.75, 0.92, 1.0), mix(u.colB.rgb, vec3(1.0), 0.65), 0.45);
    fragColor = vec4(cryoCol * mist * 1.45, 1.0);
  }
}
`,Fe=c+A+`
uniform sampler2D sceneT;
uniform sampler2D emitT;
void main() {
  vec2 px = 1.0 / vec2(textureSize(emitT, 0));
  vec3 e = 0.25 * (
    textureLod(emitT, vUv + px * vec2(-1.0, -1.0), 0.0).rgb +
    textureLod(emitT, vUv + px * vec2( 1.0, -1.0), 0.0).rgb +
    textureLod(emitT, vUv + px * vec2(-1.0,  1.0), 0.0).rgb +
    textureLod(emitT, vUv + px, 0.0).rgb
  );
  vec3 s = textureLod(sceneT, vUv, 0.0).rgb;
  // Bright emissives feed bloom directly; scene only above threshold
  vec3 outC = min(e * 0.88, vec3(16.0)) + min(max(s - 0.65, 0.0) * 0.75, vec3(14.0));
  fragColor = vec4(outC, 1.0);
}
`,Ie=c+`
uniform sampler2D src;
void main() {
  vec2 px = 1.0 / vec2(textureSize(src, 0));
  vec3 c = textureLod(src, vUv, 0.0).rgb * 4.0;
  c += textureLod(src, vUv + px * vec2(-1.0, -1.0), 0.0).rgb + textureLod(src, vUv + px * vec2(1.0, -1.0), 0.0).rgb;
  c += textureLod(src, vUv + px * vec2(-1.0,  1.0), 0.0).rgb + textureLod(src, vUv + px, 0.0).rgb;
  fragColor = vec4(c / 8.0, 1.0);
}
`,Le=c+`
uniform sampler2D lower;
uniform sampler2D same;
void main() {
  vec2 px = 0.5 / vec2(textureSize(lower, 0));
  vec3 c = textureLod(lower, vUv + px * vec2(-2.0, 0.0), 0.0).rgb + textureLod(lower, vUv + px * vec2(2.0, 0.0), 0.0).rgb
         + textureLod(lower, vUv + px * vec2(0.0, -2.0), 0.0).rgb + textureLod(lower, vUv + px * vec2(0.0, 2.0), 0.0).rgb;
  c += 2.0 * (
    textureLod(lower, vUv + px * vec2(-1.0, -1.0), 0.0).rgb + textureLod(lower, vUv + px * vec2(1.0, -1.0), 0.0).rgb +
    textureLod(lower, vUv + px * vec2(-1.0,  1.0), 0.0).rgb + textureLod(lower, vUv + px, 0.0).rgb
  );
  fragColor = vec4(textureLod(same, vUv, 0.0).rgb + c / 12.0 * 0.84, 1.0);
}
`,Re=c+`
uniform sampler2D src;
uniform float uStep;
void main() {
  float px = uStep / float(textureSize(src, 0).x);
  vec3 c = vec3(0.0);
  float ws = 0.0;
  for (int i = -7; i <= 7; i++) {
    float w = exp(-0.11 * float(i * i));
    vec3 s = textureLod(src, vUv + vec2(float(i) * px, 0.0), 0.0).rgb;
    c += (uStep < 2.0 ? max(s - 1.35, 0.0) : s) * w;
    ws += w;
  }
  fragColor = vec4(c / ws, 1.0);
}
`,ze=c+A+`
uniform sampler2D sceneT;
uniform sampler2D softT;
uniform sampler2D emitT;
uniform sampler2D bloomT;
uniform sampler2D flareT;

/** Hejl & Burgess-Dawson filmic curve (display gamma included). */
vec3 film(vec3 x) {
  x = max(x - 0.002, 0.0);
  return (x * (6.2 * x + 0.5)) / (x * (6.2 * x + 1.7) + 0.06);
}

void main() {
  vec2 q = vUv - 0.5;
  float r2 = dot(q * vec2(min(u.res.z, 1.8), 1.0), q * vec2(min(u.res.z, 1.8), 1.0));
  vec2 ca = q * r2 * 0.0018;

  vec3 c = textureLod(sceneT, vUv, 0.0).rgb;
  if (r2 > 0.08) {
    c.r = textureLod(sceneT, vUv + ca, 0.0).r;
    c.b = textureLod(sceneT, vUv - ca, 0.0).b;
  }
  if (u.lens.y > 0.001) {
    vec4 s = textureLod(softT, vUv, 0.0);
    c = mix(c, s.rgb, s.a);
  }

  // Full-resolution HDR emissives (lasers, flames, CO2, fireworks)
  c += textureLod(emitT, vUv, 0.0).rgb;
  // Soft bloom & horizontal anamorphic lens flare streaks
  c += textureLod(bloomT, vUv, 0.0).rgb * u.colB.w;
  c += textureLod(flareT, vUv, 0.0).rgb * mix(u.colB.rgb, vec3(1.0, 0.85, 0.65), 0.55) * u.colL.w;

  // Dynamic aftermovie auto-exposure + gentle cinema lens vignette
  c *= u.colA.w * (1.0 - 0.48 * smoothstep(0.14, 1.05, r2));
  // Subtle transient drop/strobe lens wash
  c += mix(u.colB.rgb, vec3(1.0), 0.65) * u.fx.x;

  c = film(c);

  // Fine cinema film grain (eliminates banding in dark night skies)
  vec2 g = vUv * u.res.xy + fract(u.jit.w * vec2(7.13, 11.7)) * 613.0;
  float n = fract(fract(dot(g, vec2(0.7548777, 0.5698403))) * fract(dot(g, vec2(0.3819660, 0.2360680))) * 913.7) - 0.5;
  float y = dot(c, vec3(0.3, 0.6, 0.1));
  c += n * u.fx.y * (0.45 + 1.55 * y * (1.0 - y));

  fragColor = vec4(c * u.fx.w, 1.0);
}
`,Be=Math.PI*2,j=(e,t=0,n=1)=>Math.min(n,Math.max(t,e)),M=(e,t,n)=>e+(t-e)*n,N=(e=0,t=1)=>e+Math.random()*(t-e),Ve=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],He=(e,t,n)=>[e[0]+t[0]*n,e[1]+t[1]*n,e[2]+t[2]*n],Ue=(e,t,n)=>[M(e[0],t[0],n),M(e[1],t[1],n),M(e[2],t[2],n)],We=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],Ge=e=>Math.hypot(e[0],e[1],e[2]),P=e=>{let t=Ge(e)||1;return[e[0]/t,e[1]/t,e[2]/t]},Ke=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]];function qe(e,t){let n=1,r=0;for(;e>0;e=Math.floor(e/t))n/=t,r+=e%t*n;return r}function Je(e,t){if(!t)return e;let n=t*Math.PI/180,r=Math.cos(n),i=(1-r)/3,a=Math.sqrt(1/3)*Math.sin(n);return[j(e[0]*(r+i)+e[1]*(i-a)+e[2]*(i+a)),j(e[0]*(i+a)+e[1]*(r+i)+e[2]*(i-a)),j(e[0]*(i-a)+e[1]*(i+a)+e[2]*(r+i))]}function F(e){let t=e|0;return(e=0,n=1)=>(t=t*1664525+0x3c6ef35f|0,e+(t>>>0)/4294967296*(n-e))}function Ye(e){let t=F(4242),n=new Uint8Array(e*e*4),r=new Float32Array(e*e);for(let i=0;i<4;i++){r.fill(0);for(let n=8,i=1;n<=64;n*=2,i*=.55){let a=Float32Array.from({length:n*n},()=>t()),o=n/e;for(let t=0;t<e;t++){let s=t*o,c=Math.floor(s),l=s-c,u=l*l*(3-2*l),d=c*n,f=(c+1)%n*n;for(let s=0;s<e;s++){let c=s*o,l=Math.floor(c),p=c-l,m=p*p*(3-2*p),h=(l+1)%n;r[t*e+s]+=i*M(M(a[d+l],a[d+h],m),M(a[f+l],a[f+h],m),u)}}}let a=r.slice().sort(),o=a[Math.floor(a.length*.01)],s=a[Math.floor(a.length*.99)];for(let e=0;e<r.length;e++)n[e*4+i]=255*j((r[e]-o)/(s-o))}return n}var Xe=[{name:`cobalt`,primary:[.026,.13,1],secondary:[.02,.88,1],laser:[.52,.15,1]},{name:`crimson`,primary:[1,.012,.07],secondary:[1,.43,.08],laser:[.04,1,.63]},{name:`violet`,primary:[.41,.025,1],secondary:[1,.035,.37],laser:[.05,.78,1]},{name:`emerald`,primary:[.015,.75,.43],secondary:[.59,1,.075],laser:[.07,.67,1]},{name:`amber`,primary:[1,.21,.045],secondary:[1,.79,.35],laser:[1,.035,.16]}],Ze=[`canopy`,`crown`,`tunnel`,`crossfire`,`sky`,`anthem`],I=[`ground`,`stage`,`wings`,`field`],L=[{name:`wide`,calm:!0,beats:16,exposure:1.05,focus:[0,15,-5],aperture:0,width:30,parts:I,view:(e,t)=>({pos:[t*M(4,-3,e),M(6.6,9.2,e),M(61,52,e)],look:[0,M(12,12.8,e),-5],foc:2})},{name:`crane`,calm:!0,beats:12,exposure:1.03,focus:[0,14,-4],aperture:0,width:23,parts:I,view:(e,t)=>({pos:[t*M(39,27,e),M(10,17,e),M(34,29,e)],look:[t*3,13,-4.5],foc:1.88})},{name:`pit`,calm:!1,beats:8,exposure:.96,focus:[0,14,-4],aperture:.009,width:16,parts:I,view:(e,t)=>({pos:[t*M(8,2,e),M(1.45,2.35,e),M(20,17,e)],look:[0,M(11,13,e),-5],foc:1.35})},{name:`aerial`,calm:!0,beats:16,exposure:1.06,focus:[0,15,-6],aperture:0,width:34,parts:I,view:(e,t)=>({pos:[t*M(23,8,e),M(37,26,e),M(79,63,e)],look:[0,M(13.5,12.5,e),-7],foc:2.16})},{name:`deck`,calm:!1,beats:8,exposure:.95,focus:[0,10,-2.5],aperture:.012,width:13,parts:[`ground`,`stage`,`wings`],view:(e,t)=>({pos:[t*M(20.8,15.5,e),M(5.1,7.3,e),M(10.2,8.5,e)],look:[t*2.5,M(9.5,12.5,e),-4],foc:1.52})},{name:`anthem`,calm:!0,onlyCalm:!0,beats:24,exposure:1.16,focus:[0,14,-5],aperture:0,width:21,parts:I,view:(e,t)=>({pos:[t*M(4.5,-2.5,e),M(3,5,e),M(43,35,e)],look:[0,M(9,10.5,e),-5],foc:1.86})}];function Qe(e,t,n){t=Math.max(1,t),n=Math.max(1,n);let r=(r,i)=>{let o=e.createTexture();return e.bindTexture(e.TEXTURE_2D,o),e.texStorage2D(e.TEXTURE_2D,1,r,t,n),a(e,i),o},i=r(e.RGBA8,`nearest`),o=r(e.RGBA16F,`nearest`),s=r(e.DEPTH_COMPONENT24,`nearest`),c=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,c),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,i,0),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT1,e.TEXTURE_2D,o,0),e.framebufferTexture2D(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.TEXTURE_2D,s,0),e.drawBuffers([e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1]),e.bindFramebuffer(e.FRAMEBUFFER,null),{fbo:c,g0:i,g1:o,depth:s,w:t,h:n}}function $e(e,t){e.deleteFramebuffer(t.fbo),e.deleteTexture(t.g0),e.deleteTexture(t.g1),e.deleteTexture(t.depth)}var et=async({container:r})=>{let c=new URLSearchParams(window.location.search),l=L.find(e=>e.name===c.get(`shot`))?.name,u=Xe.find(e=>e.name===c.get(`palette`))?.name,d=Ze.find(e=>e===c.get(`look`)),f=[`build`,`drop`,`calm`].find(e=>e===c.get(`state`)),p=c.get(`pyro`)===`1`,m=await i(r,`defqonmainstage`,{led:{fs:Se,textures:[`noiseT`]},mirror:{vs:Ce,fs:Ee},geom:{vs:Ce,fs:we},light:{fs:De,textures:[`g0T`,`g1T`,`depthT`,`ledT`,`noiseT`,`mirrorT`]},taa:{fs:Oe,textures:[`litT`,`histT`]},half:{fs:ke,textures:[`srcT`]},dof:{fs:Ae,textures:[`srcT`]},streak:{vs:je,fs:Me},plume:{vs:Ne,fs:Pe},first:{fs:Fe,textures:[`sceneT`,`emitT`]},down:{fs:Ie,textures:[`src`]},up:{fs:Le,textures:[`lower`,`same`]},flare:{fs:Re,textures:[`src`]},final:{fs:ze,screen:!0,textures:[`sceneT`,`softT`,`emitT`,`bloomT`,`flareT`]}},be);if(!m.ok)return m.notice;let{gl:h,canvas:g,prog:_,ubo:v,passes:y}=m,ee=v.data,b=(e,t,n)=>{y.use(e);let r=e.loc(t);r&&h.uniform1i(r,n)};b(_.mirror,`ledT`,0),b(_.geom,`noiseT`,ge),b(_.streak,`depthT`,_e),b(_.streak,`noiseT`,ge),b(_.plume,`depthT`,_e),b(_.plume,`noiseT`,ge);let x=oe(),S=h.createBuffer(),C=h.createBuffer(),w=h.createBuffer();h.bindBuffer(h.ARRAY_BUFFER,S),h.bufferData(h.ARRAY_BUFFER,x.pos,h.STATIC_DRAW),h.bindBuffer(h.ARRAY_BUFFER,C),h.bufferData(h.ARRAY_BUFFER,x.nrm,h.STATIC_DRAW),h.bindBuffer(h.ELEMENT_ARRAY_BUFFER,w),h.bufferData(h.ELEMENT_ARRAY_BUFFER,x.idx,h.STATIC_DRAW);let te=y.vertexArray(()=>{h.bindBuffer(h.ARRAY_BUFFER,S),h.enableVertexAttribArray(0),h.vertexAttribPointer(0,4,h.FLOAT,!1,0,0),h.bindBuffer(h.ARRAY_BUFFER,C),h.enableVertexAttribArray(1),h.vertexAttribPointer(1,4,h.FLOAT,!1,0,0),h.bindBuffer(h.ELEMENT_ARRAY_BUFFER,w)}),T=h.createTexture();h.bindTexture(h.TEXTURE_2D,T),h.texImage2D(h.TEXTURE_2D,0,h.RGBA8,256,256,0,h.RGBA,h.UNSIGNED_BYTE,Ye(256)),h.generateMipmap(h.TEXTURE_2D),h.texParameteri(h.TEXTURE_2D,h.TEXTURE_MIN_FILTER,h.LINEAR_MIPMAP_LINEAR),h.texParameteri(h.TEXTURE_2D,h.TEXTURE_MAG_FILTER,h.LINEAR),h.texParameteri(h.TEXTURE_2D,h.TEXTURE_WRAP_S,h.REPEAT),h.texParameteri(h.TEXTURE_2D,h.TEXTURE_WRAP_T,h.REPEAT);let E=new Float32Array(fe*pe),ne=h.createBuffer();h.bindBuffer(h.ARRAY_BUFFER,ne),h.bufferData(h.ARRAY_BUFFER,E.byteLength,h.DYNAMIC_DRAW);let re=y.vertexArray(()=>{h.bindBuffer(h.ARRAY_BUFFER,ne);for(let e=0;e<4;e++)h.enableVertexAttribArray(e),h.vertexAttribPointer(e,4,h.FLOAT,!1,64,e*16),h.vertexAttribDivisor(e,1)}),O=new Float32Array(336),ie=h.createBuffer();h.bindBuffer(h.ARRAY_BUFFER,ie),h.bufferData(h.ARRAY_BUFFER,O.byteLength,h.DYNAMIC_DRAW);let ae=y.vertexArray(()=>{h.bindBuffer(h.ARRAY_BUFFER,ie);for(let e=0;e<3;e++)h.enableVertexAttribArray(e),h.vertexAttribPointer(e,4,h.FLOAT,!1,48,e*16),h.vertexAttribDivisor(e,1)}),le=h.createTexture();h.bindTexture(h.TEXTURE_2D,le);let ue=Math.floor(Math.log2(512))+1;h.texStorage2D(h.TEXTURE_2D,ue,h.RGBA16F,512,256),a(h,`trilinear`);let k=h.createFramebuffer();h.bindFramebuffer(h.FRAMEBUFFER,k),h.framebufferTexture2D(h.FRAMEBUFFER,h.COLOR_ATTACHMENT0,h.TEXTURE_2D,le,0),h.bindFramebuffer(h.FRAMEBUFFER,null);let ve={tex:le,fbo:k,w:512,h:256},xe=1280,A=720,Te=1,F=1280,I=720,et=16/9,tt=900,nt=500,rt=0,it=0,at=0,ot=0,st=!1,ct=0,R=null,lt,ut=null,dt,ft,pt,mt,z,B=[],ht=[],gt,_t=[],V=(e,t,n=`rgba16f`)=>{let r=o(h,e,t,n,`linear`);return _t.push(r),r};function vt(){ut&&=(h.deleteRenderbuffer(ut),null),R&&=($e(h,R),null);for(let e of _t)s(h,e);_t=[],B=[],ht=[]}function yt(){vt();let[e,t,n]=ce[rt],r=Math.round(xe*Te*e),i=Math.round(A*Te*e),a=Math.sqrt(Math.min(1,se/Math.max(1,r*i)));F=Math.max(320,Math.round(r*a)),I=Math.max(180,Math.round(i*a)),g.width=F,g.height=I,et=F/I,tt=Math.max(240,Math.round(F*t)),nt=Math.max(135,Math.round(I*t));let o=Math.max(280,Math.round(F*n)),s=Math.max(160,Math.round(I*n));lt=V(Math.ceil(tt/2),Math.ceil(nt/2)),ut=h.createRenderbuffer(),h.bindRenderbuffer(h.RENDERBUFFER,ut),h.renderbufferStorage(h.RENDERBUFFER,h.DEPTH_COMPONENT16,lt.w,lt.h),h.bindFramebuffer(h.FRAMEBUFFER,lt.fbo),h.framebufferRenderbuffer(h.FRAMEBUFFER,h.DEPTH_ATTACHMENT,h.RENDERBUFFER,ut),h.bindRenderbuffer(h.RENDERBUFFER,null),h.bindFramebuffer(h.FRAMEBUFFER,null),R=Qe(h,tt,nt),dt=V(tt,nt,`rgba16f`),ft=[V(o,s,`rgba16f`),V(o,s,`rgba16f`)],pt=V(Math.round(o*.5),Math.round(s*.5),`rgba16f`),mt=V(Math.round(o*.5),Math.round(s*.5),`rgba16f`),z=V(F,I,`rgba16f`);let c=Math.max(16,Math.round(F*.5)),l=Math.max(16,Math.round(I*.5));for(let e=0;e<5;e++)B.push(V(c,l,`rgba16f`)),e<4&&ht.push(V(c,l,`rgba16f`)),c=Math.max(8,c>>1),l=Math.max(8,l>>1);let u=Math.max(32,B[2].w),d=Math.max(18,B[2].h);gt=[V(u,d,`rgba16f`),V(u,d,`rgba16f`)],st=!1}function bt(e,t,n){xe=e,A=t,Te=n,yt()}function xt(e,t){t-ot<1.5||(e>1/42?(it++,at=0,it>18&&rt<ce.length-1&&(rt++,it=0,ot=t,yt())):e<1/56&&(at++,it=0,at>120&&rt>0&&(rt--,at=0,ot=t,yt())))}let St=new Float32Array(32),Ct=new Float32Array(64),H=.25,wt=0,Tt=0,Et=0,Dt=.5,Ot=.1,kt=.1,U=+(f===`calm`),W=+(f===`build`),At=0,G=0,K=0,jt=0,Mt=0,Nt=0,Pt=0,q=0,Ft=0,It=0,Lt=1,Rt=0,zt=0,Bt=0,J=0,Vt=0,Ht=1,Ut=0,Wt=0,Gt=0,Kt=0,qt=Math.max(0,Xe.findIndex(e=>e.name===u)),Jt=qt,Yt=1,Xt=Math.max(0,Ze.findIndex(e=>e===d)),Zt=0,Y=Math.max(0,L.findIndex(e=>e.name===(l??(f===`calm`?`anthem`:`wide`)))),Qt=1,$t=0,en=0,tn=0,nn=0,rn=0,an=0,X=new Float32Array(x.flames.length),on=new Float32Array(x.flames.length),Z=new Float32Array(x.co2.length),sn=0,Q=[],cn=[];function ln(e){let t=Yt*Yt*(3-2*Yt),n=Xe[Jt],r=Xe[qt];return{primary:Je(Ue(n.primary,r.primary,t),e),secondary:Je(Ue(n.secondary,r.secondary,t),e),laser:Je(Ue(n.laser,r.laser,t),e)}}function un(){return U>.65?`anthem`:d??(W>.55?`tunnel`:Ze[Xt])}function dn(){u||(Jt=qt,qt=(qt+1)%Xe.length,Yt=0)}function fn(e,t){if(l)return;let n=Y;if(t&&L[Y].name!==t){let e=L.findIndex(e=>e.name===t);e>=0&&(n=e)}else{let t=L.map((e,t)=>({s:e,i:t})).filter(({s:t,i:n})=>n!==Y&&(e?t.calm:!t.onlyCalm)),r=t.find(e=>e.i>Y)??t[0];r&&(n=r.i)}Y=n,Qt=Math.random()>.5?1:-1,Wt=0,$t=0,st=!1,Gt=.08}function $(e,t){if(e<0||e>=X.length)return;X[e]=Math.max(X[e],j(t,.35,1.25)),on[e]=0;let n=x.flames[e].pos;for(let e=0;e<14&&Q.length<2800;e++)Q.push({p:[n[0]+N(-.6,.6),n[1]+N(.5,2.2),n[2]+N(-.5,.5)],v:[N(-3.5,3.5),N(11,23),N(-2.5,3.5)],col:[1,N(.35,.72),.08],age:0,life:N(.55,1.15),width:N(.06,.11),drag:1.4,grav:9.8,bright:2.2})}function pn(e,t){let n=(Math.random()>.5?1:-1)*N(23,45),r=N(39,49),i=N(-42,-22),a=t?[1,.66,.14]:Math.random()>.45?e.primary:e.secondary;cn.push({pos:[n,r,i],col:a,power:15,age:0,life:t?1.65:1.15});let o=t?160:140;for(let e=0;e<o&&Q.length<3800;e++){let e=N(-1,1),o=N(0,Be),s=Math.sqrt(Math.max(0,1-e*e)),c=(t?N(17,29):N(20,34))*N(.88,1.08),l=t?[1,N(.54,.8),N(.08,.24)]:[j(a[0]+N(-.05,.14)),j(a[1]+N(-.05,.14)),j(a[2]+N(-.05,.14))];Q.push({p:[n,r,i],v:[s*Math.cos(o)*c,e*c+(t?4.5:2),s*Math.sin(o)*c],col:l,age:0,life:t?N(1.8,2.8):N(1.2,1.9),width:t?N(.16,.24):N(.18,.26),drag:t?1.18:1.65,grav:t?8.6:5.5,bright:t?6.8:7.5})}}function mn(e){Mt=1,Nt=7.5,Pt=0,At=0,rn=14,q=1.25,Ft=.22,It=1;for(let e=0;e<x.flames.length;e++)$(e,1.2);for(let e=0;e<x.co2.length;e++)Z[e]=1;for(let t=0;t<4;t++)pn(e,t%2==0);dn(),d||(Xt=(Xt+1)%5),Zt=(Zt+1)%3,fn(!1,L[Y].name===`wide`?`aerial`:`wide`)}function hn(r,i,a,o,s){let c=r.spectrum({fftSize:512,smoothing:.48}),u=0,m=1e-4;for(let e=0;e<32;e++){let n=Math.floor((e/32)**1.55*(c.length*.72)),r=Math.max(n+1,Math.floor(((e+1)/32)**1.55*(c.length*.72))),a=j(t(c,n,r)/255*i);St[e]+=(a-St[e])*Math.min(1,o*18),e>=5&&e<=22&&(u+=(e-5)/17*a,m+=a)}Dt+=(u/m-Dt)*Math.min(1,o*6);let h=r.waveformFloat({fftSize:2048}),g=1;for(;g<900&&!(h[g-1]<0&&h[g]>=0);)g++;let _=1-Math.exp(-o*72);for(let e=0;e<Ct.length;e++){let t=0;for(let n=0;n<8;n++)t+=h[g+e*14+n];let n=r.silent?0:j(t*i*.225,-1,1);Ct[e]+=(n-Ct[e])*_}let v=j(r.bands.sub*i),y=j(r.bands.bass*i),ee=j((r.bands.lowMid*.35+r.bands.mid*.45+r.bands.highMid*.2)*i),b=j(r.bands.treble*i),x=j(r.level.rms*i*1.4);wt+=(Math.max(v,y*.85)-wt)*Math.min(1,o*12),Tt+=(ee-Tt)*Math.min(1,o*10),Et+=(b-Et)*Math.min(1,o*16);let S=j(x*.55+y*.3+ee*.25);H+=(S-H)*Math.min(1,o*6),Ot+=(x-Ot)*Math.min(1,o/.28),kt+=(x-kt)*Math.min(1,o/5.5);let C=f===`calm`||!f&&(r.silent||r.beat.confidence<.28&&Ot<.26);if(U+=(+!!C-U)*Math.min(1,o*1.8),r.onsets.snare.hit&&!C){let e=j(r.onsets.snare.strength*i);if(K=Math.max(K,e),an=Math.min(1.5,an+.35*e),Vt+=(Math.random()>.5?1:-1)*(.45+.55*e),e>.55&&(W>.25||an<.86)){let t=Math.floor(Math.random()*3);Z[t]=Math.max(Z[t],.72*e),Z[5-t]=Math.max(Z[5-t],.72*e)}}r.onsets.hat.hit&&(jt=Math.max(jt,j(r.onsets.hat.strength*i))),an*=Math.exp(-o/1.1),Nt=Math.max(0,Nt-o),rn=f===`drop`?10:Math.max(0,rn-o);let w=f===`build`?1:!f&&!C&&an>.55&&G<.25?j((an-.45)*1.1):0;W+=(w-W)*Math.min(1,o*3.5),Pt=C?0:Math.max(0,Pt-o),!Pt&&!f&&Nt<=0&&!C&&Ot>kt*1.48+.08&&Ot>.28&&(Pt=2.5,At=.22),At=Math.max(0,At-o);let te=ln(s);if(n(r)){let t=e(r),n=j(t*i);if(G=Math.max(G,n),Ht=0,t>=.5&&!C){if($t++,It=Math.max(It,n*(.35+.45*wt)),Pt&&(r.onsets.kick.hit||r.onsets.kick.envelope>.25))mn(te);else if(r.beat.barBeat===0?(en++,q=Math.max(q,.52+.38*H),tn=(tn+1)%4,!d&&en%3==0&&U<.5&&(Xt=(Xt+1)%5),en%4==0&&U<.5&&(Zt=(Zt+1)%3,en%8==0&&dn()),(rn>0||f!==`build`&&H>.24)&&en%2==0&&U<.3&&(pn(te,!0),en%4==0&&pn(te,!1)),$t>=L[Y].beats&&fn(U>.55)):$t>=L[Y].beats+4&&fn(U>.55),(p||rn>0||H>.22&&U<.35)&&f!==`build`&&(rn>0||r.beat.barBeat%2==0)){let e=.72+.42*n;if(tn===0)r.beat.barBeat%2==0?($(2,e),$(3,e),$(4,e),$(5,e)):($(0,e*.9),$(1,e),$(6,e),$(7,e*.9));else if(tn===1){let t=nn%8;$(t,e),$((t+1)%8,e*.85),nn+=2}else if(tn===2){let t=r.beat.barBeat%4;$(t,e),$(7-t,e)}else{let t=r.beat.barBeat&1;for(let n=t;n<8;n+=2)$(n,e*.95)}}}}if(p&&f!==`calm`&&(sn-=o,sn<=0)){sn=.48;for(let e=1;e<=6;e++)$(e,1.05);Z[1]=.85,Z[4]=.85,cn.length<2&&(pn(te,!0),pn(te,!1))}G*=Math.exp(-o/.115),K*=Math.exp(-o/.085),jt*=Math.exp(-o/.075),Mt*=Math.exp(-o/.85),q*=Math.exp(-o/.24),Ft*=Math.exp(-o/.09),It*=Math.exp(-o/.1),Gt*=Math.exp(-o/.12),Yt=Math.min(1,Yt+o*.65),Rt+=o*a*(.45+1.15*H+.65*Tt),zt+=o*a*(.55+.45*H),Bt+=o*a*(.42+.85*Tt+.45*H),J+=o*a*(.55+1.25*Tt+.55*Et),Ht=Math.min(1,Ht+o),Ut+=((un()===`sky`?1-U:0)-Ut)*(1-Math.exp(-o*4)),Wt+=o*a*(.075+.06*H),C&&U>.85&&!l&&(!L[Y].calm||Wt>1)&&fn(!0);for(let e=0;e<X.length;e++)X[e]>.005?(on[e]=Math.min(1,on[e]+o*2.4),X[e]*=Math.exp(-o/(on[e]<.53?.28:.07))):X[e]=0;for(let e=0;e<Z.length;e++)Z[e]*=Math.exp(-o/.34);for(let e of cn)e.age+=o,e.power*=Math.exp(-o/(e.life*.45));cn=cn.filter(e=>e.age<e.life&&e.power>.15);let T=Math.min(o,1/30);for(let e of Q){e.age+=T,e.v[1]-=e.grav*T;let t=Math.exp(-e.drag*T);e.v[0]*=t,e.v[1]*=t,e.v[2]*=t,e.p[0]+=e.v[0]*T,e.p[1]+=e.v[1]*T,e.p[2]+=e.v[2]*T,e.p[1]<.15&&e.v[1]<0&&(e.p[1]=.15,e.v[1]=-e.v[1]*.3,e.v[0]*=.6,e.v[2]*=.6)}Q=Q.filter(e=>e.age<e.life)}let gn=0;function _n(e,t,n,r,i,a,o=0,s=.75,c=0){if(gn>=fe||a<=.005)return;let l=gn*pe;E[l]=e[0],E[l+1]=e[1],E[l+2]=e[2],E[l+3]=n,E[l+4]=t[0],E[l+5]=t[1],E[l+6]=t[2],E[l+7]=r,E[l+8]=i[0],E[l+9]=i[1],E[l+10]=i[2],E[l+11]=a,E[l+12]=o,E[l+13]=0,E[l+14]=s,E[l+15]=c,gn++}function vn(e,t){gn=0;let n=un(),r=1/(1+t*.22),i=At>0?.2:1,a=(1-U*.92)*(.28+.95*H+.75*G+.5*Tt)*r*i,o=(Dt-.5)*.42;if(a>.04&&n!==`anthem`){let t=n===`sky`?7:3;for(let r=0;r<x.lasers.length;r++){let i=x.lasers[r];if(!(n===`sky`&&Math.abs(i.pos[0])>4))for(let s=0;s<t;s++){let c=s/(t-1)*2-1,l=jt>.25&&(r*7+s*3+Math.floor(J*12))%5==0?1.55:1,u;if(n===`sky`)u=P([i.side*(.46+c*.54),.025+.015*wt,1]);else if(n===`canopy`){let e=i.side*(.28+c*.34)+Math.sin(J*.85+i.bank*1.1+Vt)*.22*i.side,t=.16+o*.38+Math.cos(J*.62+s*.4)*.1;u=P([Math.sin(e),Math.sin(t),Math.cos(e)])}else if(n===`crown`){let e=i.side*(.22+c*.4)+Math.sin(J*.7+Vt)*.2,t=.32+o*.35+Math.abs(c)*.18+Math.sin(J*1.1+r)*.08;u=P([Math.sin(e),Math.sin(t),Math.cos(e)*.78])}else if(n===`tunnel`){let e=s/t*Be+J*.75*i.side+Vt*.5,n=M(.32,.12,W);u=P([Math.cos(e)*n-i.pos[0]*.008,Math.abs(Math.sin(e))*n*.7+.14+o*.24,1])}else{let e=-i.side*(.48+c*.22)+Math.sin(J*1.15+Vt)*.28*i.side,t=.22+o*.35+c*.14;u=P([Math.sin(e),Math.sin(t),Math.cos(e)])}let d=He(i.pos,u,120),f=s%2==0?e.laser:e.primary,p=.011+.008*wt;_n(i.pos,d,p*.7,p*2.2,f,a*.83*l,.94,.49,.88)}}}if(q>.03){let e=[1,.76,.42];for(let t of x.blinders)_n([t.pos[0]-t.size*.45,t.pos[1],t.pos[2]],[t.pos[0]+t.size*.45,t.pos[1],t.pos[2]],t.size*.55,t.size*.55,e,q*4.2,0,1.3,0)}if(K>.08||G>.45){let t=Math.max(K*4.5,(G-.45)*2.8)*(1-U*.85),n=Ue(e.secondary,[1,1,1],.75);for(let e=0;e<x.strobes.length;e++){let r=x.strobes[e];_n([r[0]-.55,r[1],r[2]],[r[0]+.55,r[1],r[2]],.24,.24,n,t,0,1.35,0)}}for(let e=0;e<Math.min(de,x.heads.length);e++){let t=x.heads[e],n=.9+1.4*G+1.8*K;_n(t.pos,[t.pos[0]+.01,t.pos[1]-.01,t.pos[2]],.22,.22,[1,.96,.9],n,0,1.2,0)}for(let e of Q){let t=1-e.age/e.life;if(t<=0)continue;let n=He(e.p,e.v,-.092),r=e.bright*t*t;_n(e.p,n,e.width*(.45+.55*t),e.width*.28,e.col,r,0,1.15,.88)}let s=0,c=(e,t,n,r,i,a,o,c)=>{if(s>=me||r<.015)return;let l=s*he;O[l]=e[0],O[l+1]=e[1],O[l+2]=e[2],O[l+3]=t,O[l+4]=n,O[l+5]=r,O[l+6]=i,O[l+7]=a,O[l+8]=o[0],O[l+9]=o[1],O[l+10]=o[2],O[l+11]=c,s++};for(let e=0;e<x.flames.length;e++){let t=X[e];if(t<.02)continue;let n=x.flames[e],r=n.height*(.48+.88*t)*(.45+.55*j(on[e]*8));c(n.pos,r,n.radius*(1.25+.52*t),t,e*1.37,0,[0,1,0],on[e])}for(let e=0;e<x.co2.length;e++){let t=Z[e];if(t<.02)continue;let n=x.co2[e],r=P([n[0]*.012,.88,.45]);c(n,6.8*(.45+.65*t),1.35,t*.95,e*2.13,1,r,1-t)}return s}function yn(e,t,n,r){let i=L[Y],a=i.view(.5-.5*Math.cos(Wt*Math.PI),Qt),o=It*.14*Math.sin(e*47),s=It*.12*Math.cos(e*41),c=[a.pos[0]+.14*Math.sin(e*.38)+o,Math.max(1.2,a.pos[1]+.11*Math.sin(e*.51)+s),a.pos[2]],l=P(Ve(a.look,c)),u=P(Ke(l,[0,1,0])),d=Ke(u,l),f=et*Ge(Ve(a.look,c))/i.width,p=Math.min(a.foc,Math.max(f,a.foc*.36))*j(n,.5,3)**.38*(1+.015*G+.055*W),m=ln(r),h=0;for(let e of X)h+=e;let g=h*.25+q*.85+Mt*.6,_=1/(1+.18*Math.min(4.5,g));Lt+=(_-Lt)*(1-Math.exp(-t/(_<Lt?.06:.42)));let v=(e,t,n=0)=>ee.set(t,ye[e]+n*4);for(let e=0;e<4;e++)ee.copyWithin(ye.old+e*4,ye.cam+e*4,ye.cam+e*4+4);Kt=(Kt+1)%4096,v(`res`,[F,I,et,Kt]),v(`rres`,[tt,nt,1/tt,1/nt]);let y=Kt%12+1;v(`jit`,[(qe(y,2)-.5)*2/tt,(qe(y,3)-.5)*2/nt,+!!st,e%1e3]),v(`cam`,[...c,p]),v(`camR`,[...u,0]),v(`camU`,[...d,0]),v(`camF`,[...l,0]),v(`colA`,[...m.primary,i.exposure*Lt*(At>0?.52:1)]),v(`colB`,[...m.secondary,.12+.06*G+.06*Mt]),v(`dawn`,[...Je([1,.36,.11],r),0]),v(`colL`,[...m.laser,.14+.28*q+.22*Mt]),v(`fx`,[Ft,.035,.58+.25*wt+.2*U,1-j(Gt)]),v(`mood`,[H,G,K,jt]),v(`show`,[U,W,Mt,q]),v(`phase`,[Rt,zt,Ht,Ut]),v(`lens`,[We(Ve(i.focus,c),l),i.aperture,Zt,wt]);let b=(.35+1.15*G+.45*H)*(1-.45*U),S=Ue(m.primary,m.secondary,j(St[4]*.8)),C=Ue(m.primary,[1,.96,.92],j(G*.55+Mt*.3)),w=Ue(m.secondary,m.primary,j(St[18]*.8));v(`ledIrr`,[S[0]*b,S[1]*b,S[2]*b,1],0),v(`ledIrr`,[C[0]*b*1.25,C[1]*b*1.25,C[2]*b*1.25,1],1),v(`ledIrr`,[w[0]*b,w[1]*b,w[2]*b,1],2);for(let t=0;t<D.length;t++){let n=x.flames[t],r=X[t],i=.85+.3*Math.sin(e*38+t*7.3),a=n.pos[1]+n.height*.42*r;v(`lp`,[n.pos[0],a,n.pos[2]+.6,r*11.5*i],t),v(`lcol`,[1,.36,.05,10],t)}for(let e=0;e<2;e++){let t=cn[e];t?(v(`lp`,[...t.pos,t.power],D.length+e),v(`lcol`,[...t.col,32],D.length+e)):(v(`lp`,[0,0,0,0],D.length+e),v(`lcol`,[0,0,0,32],D.length+e))}for(let e=0;e<de;e++){let t=x.heads[e];if(!t){v(`bPos`,[0,0,0,0],e),v(`bDir`,[0,1,0,.99],e);continue}let n=t.group===0||t.group===3||t.group===4,r=U>.5?n?.85+2.8*H+.65*G:0:(.48+.85*H+.65*G+1.1*K)*(At>0?.25:1),i;if(U>.5){let e=Math.sin(Bt*.28+t.group*1.7)*.38;i=P([t.side*(.18+e),.88,.25])}else if(W>.25)i=P(Ve([0,42,16],t.pos));else{let e=t.side*(.28+.45*Math.sin(Bt*.65+t.group*.85)),n=.28+.49*Math.cos(Bt*.48+t.group*1.1)+(Dt-.5)*.25;i=P([Math.sin(e),Math.sin(n),Math.cos(e)])}v(`bPos`,[...t.pos,r],e),v(`bDir`,[...i,U>.5?.027:.037],e)}return v(`spec`,St),v(`wave`,Ct),{pal:m,flameTotal:h}}return m.instance({resize:bt,frame({audio:e,settings:t,dt:n,time:r}){if(r>1.2&&xt(n,r),!R)return;hn(e,j(t.sensitivity,.1,3),j(t.speed,.1,3),n,t.hueShift);let{pal:i,flameTotal:a}=yn(r,n,t.scale,t.hueShift),o=vn(i,a);v.upload(),gn>0&&(h.bindBuffer(h.ARRAY_BUFFER,ne),h.bufferSubData(h.ARRAY_BUFFER,0,E,0,gn*pe)),o>0&&(h.bindBuffer(h.ARRAY_BUFFER,ie),h.bufferSubData(h.ARRAY_BUFFER,0,O,0,o*he)),y.draw(ve,_.led,[T]),h.activeTexture(h.TEXTURE0),h.bindTexture(h.TEXTURE_2D,le),h.generateMipmap(h.TEXTURE_2D),h.clearColor(0,0,0,0),h.enable(h.DEPTH_TEST),h.enable(h.CULL_FACE),h.bindVertexArray(te),h.activeTexture(h.TEXTURE0+ge),h.bindTexture(h.TEXTURE_2D,T);for(let e of[!0,!1]){let t=e?lt:R,n=e?_.mirror:_.geom;h.bindFramebuffer(h.FRAMEBUFFER,t.fbo),h.viewport(0,0,t.w,t.h),h.clear(h.COLOR_BUFFER_BIT|h.DEPTH_BUFFER_BIT),h.frontFace(e?h.CCW:h.CW),y.use(n),h.uniform1f(n.loc(`mirrorY`),e?-1:1);for(let t of L[Y].parts){if(e&&t===`ground`)continue;let n=x.ranges[t];h.drawElements(h.TRIANGLES,n.count,h.UNSIGNED_INT,n.offset*4)}}h.disable(h.CULL_FACE),h.bindVertexArray(null),h.disable(h.DEPTH_TEST),y.draw(dt,_.light,[R.g0,R.g1,R.depth,le,T,lt.tex]),ct=1-ct;let s=ft[ct];y.draw(s,_.taa,[dt.tex,ft[1-ct].tex]),st=!0,L[Y].aperture>0&&(y.draw(pt,_.half,[s.tex]),y.draw(mt,_.dof,[pt.tex])),h.activeTexture(h.TEXTURE0+_e),h.bindTexture(h.TEXTURE_2D,R.depth),h.activeTexture(h.TEXTURE0+ge),h.bindTexture(h.TEXTURE_2D,T),y.use(_.streak),h.uniform2f(_.streak.loc(`uInvSize`),1/z.w,1/z.h),y.drawInstanced(z,_.streak,re,6,gn,{clear:!0,additive:!0}),o>0&&(y.use(_.plume),h.uniform2f(_.plume.loc(`uInvSize`),1/z.w,1/z.h),y.drawInstanced(z,_.plume,ae,6,o,{clear:!1,additive:!0})),h.activeTexture(h.TEXTURE0+_e),h.bindTexture(h.TEXTURE_2D,null),h.activeTexture(h.TEXTURE0),y.draw(B[0],_.first,[s.tex,z.tex]);for(let e=1;e<B.length;e++)y.draw(B[e],_.down,[B[e-1].tex]);for(let e=ht.length-1;e>=0;e--)y.draw(ht[e],_.up,[(ht[e+1]??B[e+1]).tex,B[e].tex]);y.use(_.flare),h.uniform1f(_.flare.loc(`uStep`),1),y.draw(gt[0],_.flare,[B[2].tex]),h.uniform1f(_.flare.loc(`uStep`),5),y.draw(gt[1],_.flare,[gt[0].tex]),y.draw(null,_.final,[s.tex,mt.tex,z.tex,ht[0].tex,gt[1].tex])},dispose(){vt(),h.deleteFramebuffer(k),h.deleteTexture(le),h.deleteTexture(T),h.deleteBuffer(S),h.deleteBuffer(C),h.deleteBuffer(w),h.deleteBuffer(ne),h.deleteBuffer(ie)}})};export{et as default};