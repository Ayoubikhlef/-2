(()=>{var Ve=Object.defineProperty;var Da=(a,e,t)=>e in a?Ve(a,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):a[e]=t;var Ta=(a,e)=>{for(var t in e)Ve(a,t,{get:e[t],enumerable:!0})};var K=(a,e,t)=>Da(a,typeof e!="symbol"?e+"":e,t);var A=window.React,s=A,_=A.useState,Z=A.useRef,We=A.useEffect,ae=A.useCallback,et=A.useMemo,at=A.useLayoutEffect,tt=A.useContext,ot=A.createContext,rt=A.memo,lt=A.useId,ut=A.Fragment,dt=A.useReducer,st=A.useImperativeHandle,ce=A.forwardRef,ft=A.useSyncExternalStore,nt=A.useTransition,it=A.useDeferredValue,ct=A.useDebugValue,te=A.createElement,pt=A.cloneElement,mt=A.isValidElement,Lt=A.Children,xt=A.StrictMode,It=A.Suspense,ht=A.Profiler,gt=A.startTransition,Ct=A.version,St=A.Component,wt=A.PureComponent,bt=A.lazy;var Ne=window.ReactDOM,Xe=Ne.createRoot,Pt=Ne.hydrateRoot;var ie={};Ta(ie,{default:()=>ne});var Ke={};function Ze(a){return String(a).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function Ra(a){return a.replace(/_/g," ")}function Je(a,e){e=e||{};let t=Ra(a),f="cf-f-"+Ze(t),d='"'+t+'", sans-serif',i="";if(e.variable&&(i="cf-v-"+Ze(e.variable.replace(/^--/,"")),!Ke[i]&&typeof document<"u")){Ke[i]=1;let u=document.createElement("style");u.textContent="."+i+"{"+e.variable+":"+d+";}",document.head.appendChild(u)}return{className:f,variable:i,style:{fontFamily:d}}}var $e=a=>Je("Imbue",a),je=a=>Je("Mulish",a);var Qe=a=>a.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),qa=a=>a.replace(/^([A-Z])|[\s-_]+(\w)/g,(e,t,f)=>f?f.toUpperCase():t.toLowerCase()),Se=a=>{let e=qa(a);return e.charAt(0).toUpperCase()+e.slice(1)},pe=(...a)=>a.filter((e,t,f)=>!!e&&e.trim()!==""&&f.indexOf(e)===t).join(" ").trim();var Ye={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var ea=ce(({color:a="currentColor",size:e=24,strokeWidth:t=2,absoluteStrokeWidth:f,className:d="",children:i,iconNode:u,...c},p)=>te("svg",{ref:p,...Ye,width:e,height:e,stroke:a,strokeWidth:f?Number(t)*24/Number(e):t,className:pe("lucide",d),...c},[...u.map(([m,L])=>te(m,L)),...Array.isArray(i)?i:[i]]));var E=(a,e)=>{let t=ce(({className:f,...d},i)=>te(ea,{ref:i,iconNode:e,className:pe(`lucide-${Qe(Se(a))}`,`lucide-${a}`,f),...d}));return t.displayName=Se(a),t};var Ua=[["path",{d:"m5 12 7-7 7 7",key:"hav0vg"}],["path",{d:"M12 19V5",key:"x0mq9r"}]],oe=E("arrow-up",Ua);var Oa=[["path",{d:"M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z",key:"96xj49"}]],re=E("flame",Oa);var Ha=[["path",{d:"M5 12h14",key:"1ays0h"}]],le=E("minus",Ha);var _a=[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"M12 5v14",key:"s699le"}]],ue=E("plus",_a);var Ea=[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]],de=E("x",Ea);var F={root:"e",hidden:"b",picture:"s",land:"a",balloon:"m",pin:"c",bar:"g",brand:"v",book:"l",words:"o",ladder:"t",plate:"f",burner:"d",say:"i",booking:"r",settle:"u",head:"w",close:"h",people:"n",email:"p",sent:"x"};var we=[{id:"5 June",sun:"4:46",van:"3:46",left:2},{id:"19 June",sun:"4:43",van:"3:43",left:0},{id:"3 July",sun:"4:49",van:"3:49",left:5},{id:"17 July",sun:"5:02",van:"4:02",left:8}],aa=185;function ta({ref:a,arrived:e}){let[t,f]=_(2),[d,i]=_(2),[u,c]=_(""),[p,m]=_(!1),L=we[t],x=Math.min(d,L.left);return s.createElement("dialog",{ref:a,className:F.booking,"aria-labelledby":"booking-title",onClose:()=>m(!1),onPointerDown:l=>l.target===l.currentTarget&&l.currentTarget.close()},s.createElement("form",{onSubmit:l=>{l.preventDefault(),m(!0)}},s.createElement("div",{className:F.head},s.createElement("h2",{id:"booking-title"},p?"Sleep early":e?"A soft landing":"Pick a morning"),s.createElement("button",{type:"button",className:F.close,"aria-label":"Close",onClick:l=>l.currentTarget.closest("dialog")?.close()},s.createElement(de,{"aria-hidden":"true"}))),p?s.createElement("p",{className:F.sent,role:"status"},x===1?"One place is":`${x} places are`," yours on Saturday ",L.id,". The van leaves the market square at ",L.van,". If the wind says no, we ring you by nine the night before and you pay nothing."):s.createElement(s.Fragment,null,s.createElement("p",null,e?"Now do it for real. ":"","An hour in the air, breakfast in the field, the van brings you back."),s.createElement("fieldset",null,s.createElement("legend",{className:F.hidden},"Morning"),we.map((l,g)=>s.createElement("label",{key:l.id},s.createElement("input",{type:"radio",name:"morning",checked:t===g,disabled:!l.left,onChange:()=>f(g)}),s.createElement("span",null,s.createElement("b",null,"Saturday ",l.id),s.createElement("span",null,"Sunrise ",l.sun),s.createElement("span",null,l.left?`${l.left} left`:"Full"))))),s.createElement("div",{className:F.people},s.createElement("span",{id:"people"},"People"),s.createElement("button",{type:"button","aria-label":"One less",disabled:x===1,onClick:()=>i(x-1)},s.createElement(le,{"aria-hidden":"true"})),s.createElement("output",{"aria-labelledby":"people"},x),s.createElement("button",{type:"button","aria-label":"One more",disabled:x===L.left,onClick:()=>i(x+1)},s.createElement(ue,{"aria-hidden":"true"}))),s.createElement("label",{className:F.email},s.createElement("span",null,"Email"),s.createElement("input",{type:"email",required:!0,autoComplete:"email",placeholder:"ayoub.office.services@gmail.com",value:u,onChange:l=>c(l.target.value)})),s.createElement("button",{type:"submit",className:F.book},"Book for \xA3",(x*aa).toLocaleString("en-GB")))))}var v={x:-850,z:-2300,wide:280},G=[{from:0,name:"Ahead",push:[0,-62],turn:0},{from:225,name:"To the right",push:[66,0],turn:90},{from:450,name:"To the left",push:[-74,0],turn:270},{from:675,name:"Back",push:[0,68],turn:180}],be=a=>{let e=Math.min(1,Math.max(0,a));return e*e*(3-2*e)},ra=a=>G.findLastIndex(e=>a>=e.from);function za(a){let[e,t]=G[0].push;for(let d of G.slice(1)){let i=be((a-d.from+20)/40);e+=(d.push[0]-e)*i,t+=(d.push[1]-t)*i}let f=.15+.85*be(a/60);return[e*f,t*f]}var la=()=>({x:0,z:0,height:170,rise:0,heat:.5,flame:0,phase:"hang"});function ke(a,e,t){if(a.flame+=((e?1:0)-a.flame)*Math.min(1,t*(e?14:7)),a.phase==="hang")if(e)a.phase="fly";else return a.z-=9*t,!1;if(a.phase==="down"){if(!e||(a.heat+=t*.55,a.heat<.52))return!1;a.phase="fly"}a.heat+=(e?.62:-.17-.22*a.heat)*t,a.heat=Math.min(1,Math.max(0,a.heat));let f=a.heat-.44-.22*be((a.height-900+170)/170),d=a.height<70?.38+.62*(a.height/70):1,i=f*(f>0?120:112*d);a.rise+=(i-a.rise)*Math.min(1,t*.85),a.height=Math.min(900,a.height+a.rise*t);let[u,c]=za(a.height);return a.x+=u*t,a.z+=c*t,a.height>0?!1:(a.height=0,a.rise=0,a.heat=.2,a.phase="down",!0)}var oa=a=>a-8192*Math.round(a/8192);function se(a){let e=oa(v.x-a.x),t=oa(v.z-a.z);return{x:e,z:t,far:Math.hypot(e,t),over:Math.hypot(e,t)<v.wide}}function ua(a){if(a.over)return"right below you";let e=a.x<0?"left":"right",t=a.z<0?"ahead":"behind you";return Math.abs(a.x)<v.wide*.7?t:Math.abs(a.z)<v.wide*.7?`to the ${e}`:`${t}, to the ${e}`}function Va(a){let e={...a,phase:"fly"};for(let t=0;t<700&&!ke(e,!1,.1);t++);return se(e)}function da(a){let e=Va(a);if(e.far<v.wide*.7)return!1;e.z>150?a.back=!0:e.z<-650&&(a.back=!1);let t=f=>a.height+a.rise*1.25<f;return a.back?t(790):Math.abs(e.x)>v.wide*.4?t(e.x<0?560:335):t(130)}var z=Math.PI*2/8192,{sin:$,cos:na,abs:ye,min:Wa,max:Na,round:Xa,hypot:Pe,PI:me}=Math,ee=a=>a-8192*Xa(a/8192),sa=(a,e,t)=>{let f=Wa(1,Na(0,(t-a)/(e-a)));return f*f*(3-2*f)},J=a=>900*$(z*a)+420*$(2*z*a+1.3)+160*$(5*z*a+.5);function xe(a,e){let t=ye(ee(a-J(e)));return 110*sa(110,2600,t)+sa(180,1e3,t)*(26*$(3*z*a+1)*na(2*z*e+.4)+14*$(7*z*a+4*z*e)+10*$(5*z*e-3*z*a+2))}function Ka(a){let e=a;return()=>{e=e+1831565813|0;let t=Math.imul(e^e>>>15,1|e);return t=t+Math.imul(t^t>>>7,61|t)^t,((t^t>>>14)>>>0)/4294967296}}var H=30,Le=8192/H,fa=["#a6c884","#cfd68c","#e3d3a0","#8dba80","#d9c39b","#b4d096","#c3a6a0","#7fae84","#efd98a","#cfd6a8"];function ia(){let a=Ka(41),e=[];for(let o=0;o<H;o++)for(let n=0;n<H;n++)e.push([(n+(a()-.5)*.62)*Le,(o+(a()-.5)*.62)*Le]);let t=(o,n)=>{let[r,w]=[(o%H+H)%H,(n%H+H)%H],[y,T]=e[w*H+r];return[y+(o-r)*Le,T+(n-w)*Le]},f=o=>{let n=document.createElement("canvas");n.width=n.height=o;let r=n.getContext("2d");return r.scale(o/8192,o/8192),{canvas:n,pen:r}},d=f(2048),i=f(1024),u=(o,n,r,w)=>{for(let y of[-8192,0,8192])for(let T of[-8192,0,8192])n+y<-700||n+y>8892||r+T<-700||r+T>8892||(o.save(),o.translate(y,T),w(),o.restore())},c=(o,n,r=0)=>Pe(ee(o-v.x),ee(n-v.z))<v.wide+r,p=(o,n)=>Pe(ee(o+470)/1.25,ee(n+1240))<190,m=[],L=(o,n,r)=>{ye(ee(o-J(n)))<50||c(o,n,40)||m.push(o,n,r,a())};d.pen.fillStyle=i.pen.fillStyle="#a9bd86",d.pen.fillRect(0,0,8192,8192),i.pen.fillStyle="#000",i.pen.fillRect(0,0,8192,8192);let x=0;for(let o=0;o<H;o++)for(let n=0;n<H;n++){let r=[t(n,o),t(n+1,o),t(n+1,o+1),t(n,o+1)],[w,y]=[(r[0][0]+r[2][0])/2,(r[0][1]+r[2][1])/2],T=a()<.24,M=T?x:Math.floor(a()*fa.length);x=M;let R=a()<.075&&!c(w,y,200)&&!p(w,y),h=S=>{S.beginPath();for(let[k,B]of r)S.lineTo(k,B);S.closePath()},P=a();if(u(d.pen,w,y,()=>{h(d.pen),d.pen.fillStyle=d.pen.strokeStyle=R?"#5f7f6b":fa[M],d.pen.lineWidth=6,d.pen.fill(),d.pen.stroke()}),u(i.pen,w,y,()=>{h(i.pen);let S=R||M===0||M===3?0:255;i.pen.fillStyle=`rgb(${Math.round(P*255)} ${S} 0)`,i.pen.fill()}),R){for(let S=0;S<90;S++){let[k,B]=[a(),a()],D=[r[0][0]+(r[1][0]-r[0][0])*k,r[0][1]+(r[1][1]-r[0][1])*k],q=[r[3][0]+(r[2][0]-r[3][0])*k,r[3][1]+(r[2][1]-r[3][1])*k];L(D[0]+(q[0]-D[0])*B,D[1]+(q[1]-D[1])*B,10+a()*6)}continue}for(let[S,k]of[[r[0],r[1]],[r[0],r[3]]]){if(T&&S===r[0]&&k===r[3])continue;let B=Pe(k[0]-S[0],k[1]-S[1]);u(d.pen,w,y,()=>{d.pen.beginPath(),d.pen.moveTo(S[0],S[1]),d.pen.lineTo(k[0],k[1]),d.pen.strokeStyle="#6f8d70",d.pen.lineWidth=9,d.pen.stroke()});let D=a();for(let q=14;q<B;q+=26+a()*60){if(a()>D)continue;let O=q/B;L(S[0]+(k[0]-S[0])*O+a()*8-4,S[1]+(k[1]-S[1])*O+a()*8-4,5+a()*6)}}}for(let o=0;o<8192;o+=34)for(let n of[-1,1])$(o*.011+n)>-.1&&a()<.7&&L(J(o)+n*(62+a()*34),o,7+a()*6);let{pen:l}=d,g=(o,n,r)=>{for(let w of[-8192,0,8192]){l.beginPath();for(let y=-60;y<=8252;y+=30)l.lineTo(o(y)+w,y);l.strokeStyle=n,l.lineWidth=r,l.stroke()}};l.lineJoin="round",g(o=>J(o)+330+90*$(3*z*o),"#efe3cd",11),g(J,"#9fb58b",108),g(J,"#dfe6ea",78),u(l,v.x+8192,v.z+8192,()=>{let[o,n]=[v.x+8192,v.z+8192];for(let r=v.wide,w=0;r>20;r-=35,w++)l.beginPath(),l.arc(o,n,r,0,me*2),l.fillStyle=w%2?"#8fc27a":"#a4d189",l.fill();l.strokeStyle="#ffffff",l.lineWidth=13,l.beginPath(),l.moveTo(o-52,n),l.lineTo(o+52,n),l.moveTo(o,n-52),l.lineTo(o,n+52),l.stroke()}),u(i.pen,v.x+8192,v.z+8192,()=>{i.pen.fillStyle="#000",i.pen.beginPath(),i.pen.arc(v.x+8192,v.z+8192,v.wide,0,me*2),i.pen.fill()});let b=[];for(let o=0;o<46;o++){let[n,r]=[a()*me*2,40+a()*150],[w,y]=[-470+na(n)*r*1.25,-1240+$(n)*r];ye(ee(w-J(y)))<95||b.push(w,y,Math.floor(a()*4)*.5*me*.5+.3,.8+a()*.5)}l.globalAlpha=.24,l.strokeStyle="#3e5674",l.lineCap="round";let I=(o,n,r)=>{let[w,y]=[(o%8192+8192)%8192,(n%8192+8192)%8192];l.lineWidth=r*1.7,l.beginPath(),l.moveTo(w,y),l.lineTo(w-r*1.9,y+r*4.2),l.stroke()};for(let o=0;o<m.length;o+=4)I(m[o],m[o+1],m[o+2]);for(let o=0;o<b.length;o+=4)I(b[o],b[o+1],9);for(let o=m.length/4-1;o>0;o--){let n=Math.floor(a()*(o+1));for(let r=0;r<4;r++)[m[o*4+r],m[n*4+r]]=[m[n*4+r],m[o*4+r]]}return{colours:d.canvas,furrows:i.canvas,trees:new Float32Array(m),houses:new Float32Array(b)}}function Ae(a){let e=Math.min(1,Math.max(0,a));if(e>.58)return 9*Math.sqrt(Math.max(0,1-((e-.58)/.42)**2.15));let t=e/.58;return 1.9+7.1*Math.sin(Math.PI/2*t)**1.12}function ca(){let a=[],[e,t]=[96,40],f=(u,c)=>{let p=u/e*Math.PI*2,m=1-(1-c/t)**1.5,L=1+.028*Math.abs(Math.sin(p*12))*Math.sin(Math.PI*Math.min(1,m*1.1)),x=Ae(m)*L,l=(Ae(m+.004)-Ae(m-.004))/(.008*21.4),g=Math.hypot(1,l)||1,b=m>.995;return[Math.cos(p)*x,6.3+m*21.4,Math.sin(p)*x,b?0:Math.cos(p)/g,b?1:-l/g,b?0:Math.sin(p)/g,p,m,0,0]};for(let u=0;u<t;u++)for(let c=0;c<e;c++){let[p,m,L,x]=[f(c,u),f(c+1,u),f(c+1,u+1),f(c,u+1)];a.push(...p,...m,...L,...p,...L,...x)}let d=(u,c,p,m=1)=>{for(let L of[0,1,2])for(let x of[-1,1]){let[l,g]=[(L+1)%3,(L+2)%3],b=[0,0,0];b[L]=x;let I=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([o,n])=>{let r=[0,0,0];r[L]=x,r[l]=o,r[g]=n;let w=r[1]<0?m:1;return[u[0]+r[0]*c[0]*w,u[1]+r[1]*c[1],u[2]+r[2]*c[2]*w,...b,(r[0]+r[2])/2,(r[1]+1)/2,1,p]});a.push(...I[0],...I[1],...I[2],...I[0],...I[2],...I[3])}};d([0,.85,0],[1.75,.85,1.25],0,.86),d([0,1.76,0],[1.88,.14,1.38],1);for(let[u,c,p]of[[-1.05,.5,1],[0,-.4,2],[1,.45,3]])d([u,2.2,c],[.34,.5,.26],p),d([u,2.98,c],[.2,.24,.2],4);d([0,4.15,0],[.7,.1,.45],1);for(let u of[-.38,.38])d([u,4.4,0],[.16,.24,.16],1);for(let[u,c]of[[-1.7,1.2],[1.7,1.2],[-1.7,-1.2],[1.7,-1.2]]){let[m,L]=[u*.98,c*.98],x=(o,n,r)=>[o,n,r,0,.4,1,0,0,1,1],[l,g]=[x(u-.055,1.85,c),x(u+.055,1.85,c)],[b,I]=[x(m+.055,6.3+.35,L),x(m-.055,6.3+.35,L)];a.push(...l,...g,...b,...l,...b,...I)}let i=a.length/10;for(let u=0;u<12;u++){let c=(b,I)=>{let o=(u+I)/12,n=.85*Math.sin(Math.PI*Math.min(1,.16+o*.84))**.8;return[b*n,4.6+o*6.8,.1,0,0,1,b,o,2,0]},[p,m,L,x]=[c(-1,0),c(1,0),c(1,1),c(-1,1)],l=c(0,0),g=c(0,1);a.push(...p,...l,...g,...p,...g,...x,...l,...m,...L,...l,...L,...g)}return{corners:new Float32Array(a),solid:i,all:a.length/10}}var Y=`#version 300 es
precision highp float;
uniform vec3 eye;
uniform vec4 lens; // zoom across, zoom down, shift across, shift down
uniform float time;
uniform vec3 peach, blue, mauve;
const vec3 SUN = vec3(0.2493, 0.1343, -0.9590);

vec4 seen(vec3 p) {
  vec3 q = p - eye;
  float w = max(-q.z, 0.0001);
  float near = 1.0;
  return vec4(q.x * lens.x + lens.z * -q.z, q.y * lens.y + lens.w * -q.z, -q.z - 2.0 * near, -q.z);
}

vec3 skyAt(vec3 way) {
  float up = way.y / max(length(way.xz), 0.001);
  float sun = pow(max(dot(normalize(way), SUN), 0.0), 7.0);
  vec3 rose = mix(peach, mauve, 0.42) + vec3(0.10, 0.07, 0.10);
  vec3 c = mix(peach, rose, smoothstep(0.02, 0.20, up));
  c = mix(c, blue, smoothstep(0.14, 0.46, up));
  return mix(c, vec3(1.0, 0.90, 0.74), sun * 0.62);
}

/** Mist lies in the valley, thick at the river; far away everything turns to air. */
vec3 air(vec3 c, vec3 p) {
  vec3 way = p - eye;
  float far = length(way), deep = 34.0;
  float a = exp(-max(p.y, 0.0) / deep), b = exp(-max(eye.y, 0.0) / deep);
  float dy = (eye.y - p.y) / deep;
  float thick = abs(dy) < 0.02 ? a : (a - b) / dy;
  float patchy = 0.5 + 0.7 * sin(p.x * 0.0031 + time * 0.02 + sin(p.z * 0.0023)) * sin(p.z * 0.0027 - time * 0.013);
  float mist = 1.0 - exp(-far * thick * 0.0062 * max(patchy, 0.1));
  float haze = 1.0 - exp(-pow(far / 8200.0, 1.35));
  vec3 low = skyAt(vec3(way.x, 0.012 * length(way.xz), way.z));
  c = mix(c, mix(low, vec3(1.0, 0.955, 0.93), 0.45), mist * 0.93);
  return mix(c, mix(low, mauve, 0.22), haze);
}`,Me=`
const float K = 6.28318531 / ${8192}.0;
float riverAt(float z) {
  return 900.0 * sin(K * z) + 420.0 * sin(2.0 * K * z + 1.3) + 160.0 * sin(5.0 * K * z + 0.5);
}
float bank(vec2 p) {
  float d = p.x - riverAt(p.y);
  return abs(d - ${8192}.0 * round(d / ${8192}.0));
}
float landHeight(vec2 p) {
  float d = bank(p);
  return 110.0 * smoothstep(110.0, 2600.0, d) + smoothstep(180.0, 1000.0, d) *
    (26.0 * sin(3.0 * K * p.x + 1.0) * cos(2.0 * K * p.y + 0.4) + 14.0 * sin(7.0 * K * p.x + 4.0 * K * p.y) +
     10.0 * sin(5.0 * K * p.y - 3.0 * K * p.x + 2.0));
}`,pa=`${Y}
in vec2 spot;
out vec2 on;
void main() { on = spot; gl_Position = vec4(spot, 0.0, 1.0); }`,ma=`${Y}
in vec2 on;
out vec4 colour;
float hump(float a, float s) {
  return 0.5 + 0.28 * sin(a * 3.1 + s) + 0.16 * sin(a * 7.3 + s * 2.1) + 0.07 * sin(a * 17.0 + s * 3.7) + 0.03 * sin(a * 41.0 + s);
}
void main() {
  vec3 way = vec3((on - lens.zw) / lens.xy, -1.0);
  vec3 c = skyAt(way);
  float up = way.y;
  // Thin bars of cloud, lit from below.
  float bar = sin(way.x * 2.3 + sin(up * 31.0) * 0.6 + time * 0.004) * sin(up * 46.0 + way.x * 1.7 + 0.8 * sin(way.x * 5.0));
  c = mix(c, vec3(1.0, 0.93, 0.88), smoothstep(0.35, 1.0, bar) * smoothstep(0.03, 0.10, up) * smoothstep(0.42, 0.16, up) * 0.5);
  float disc = length(way.xy - vec2(-SUN.x / SUN.z, 0.105 - eye.y * 0.000018));
  c = mix(c, vec3(1.0, 0.97, 0.88), smoothstep(0.034, 0.030, disc));
  c += vec3(0.20, 0.12, 0.03) * exp(-disc * 9.0);
  // Three ranges behind each other. They sink as you rise.
  for (int i = 0; i < 3; i++) {
    float n = float(i), far = 34000.0 - n * 8000.0;
    float top = (hump(way.x * (1.0 + n * 0.35), 1.7 + n * 2.3) * (2100.0 - n * 480.0) - eye.y) / far;
    float in1 = smoothstep(0.0012, -0.0012, up - top);
    vec3 range = mix(skyAt(vec3(way.x, 0.03, -1.0)), mauve, 0.30 + 0.2 * n);
    range = mix(range, peach, 0.55 * smoothstep(0.05, 0.0, up));
    c = mix(c, range, in1);
  }
  colour = vec4(c, 1.0);
}`,La=`${Y}
${Me}
in vec2 spot;
out vec3 at;
void main() {
  // A fan in front of the eye, finer where it is near.
  float a = spot.x, r = spot.y;
  vec2 p = eye.xz + vec2(sin(a), -cos(a)) * r;
  at = vec3(p.x, landHeight(p), p.y);
  gl_Position = seen(at);
}`,xa=`${Y}
${Me}
in vec3 at;
uniform sampler2D colours, furrows;
uniform vec4 under; // where the balloon is over the land, and how dark its shadow
out vec4 colour;
void main() {
  vec2 p = at.xz, uv = p / ${8192}.0;
  vec3 c = texture(colours, uv).rgb;
  vec2 row = texture(furrows, uv).rg;
  vec2 e = vec2(9.0, 0.0);
  float h = landHeight(p);
  vec3 n = normalize(vec3(h - landHeight(p + e.xy), 9.0, h - landHeight(p + e.yx)));
  float far = length(at - eye);
  // Furrows, as long as they are wide enough to see.
  float turn = row.x * 3.14159;
  float line = dot(p, vec2(cos(turn), sin(turn)));
  float fine = 1.0 - smoothstep(0.25, 0.9, fwidth(line) / 5.0);
  c *= 1.0 - 0.13 * row.y * fine * smoothstep(-0.2, 0.7, sin(line * 6.28318 / 11.0));
  float grass = sin(p.x * 0.9 + sin(p.y * 0.7) * 2.0) * sin(p.y * 1.1 + sin(p.x * 0.5));
  c *= 1.0 + 0.05 * grass * (1.0 - smoothstep(60.0, 420.0, far));
  float lit = max(dot(n, SUN), 0.0);
  c *= vec3(0.86, 0.88, 0.96) + vec3(0.95, 0.70, 0.40) * lit * 1.35;
  // The river carries the sky.
  float wet = 1.0 - smoothstep(37.0, 40.0, bank(p));
  vec3 mirror = reflect(normalize(at - eye), normalize(vec3(sin(p.x * 0.11 + time) * 0.012, 1.0, sin(p.y * 0.13 - time) * 0.012)));
  c = mix(c, skyAt(mirror) * 0.97 + 0.5 * pow(max(dot(mirror, SUN), 0.0), 60.0), wet * 0.92);
  float shade = length((p - under.xy) * vec2(1.0, 0.85)) / under.w;
  c *= 1.0 - under.z * (1.0 - smoothstep(0.72, 1.06, shade));
  colour = vec4(air(c, at), 1.0);
}`,Ia=`${Y}
${Me}
in vec3 spot;
in vec3 face;
in vec4 place;
uniform float house;
out vec3 at;
out vec3 normal;
out vec4 kind;
void main() {
  vec2 p = place.xy;
  p += ${8192}.0 * round((eye.xz - p) / ${8192}.0);
  float size = place.z;
  vec3 b = spot;
  normal = face;
  if (house > 0.5) {
    float c = cos(place.z), s = sin(place.z);
    mat2 m = mat2(c, s, -s, c);
    b.xz = m * b.xz;
    normal.xz = m * normal.xz;
    size = place.w * 1.5;
  } else {
    b.y = b.y * (1.05 + 0.5 * place.w) + 0.75;
    b *= 1.0 + 0.09 * sin(spot.x * 5.0 + place.w * 40.0) * sin(spot.y * 4.0 + place.w * 17.0) * sin(spot.z * 5.0);
    b.xz *= 0.9 + 0.2 * fract(place.w * 7.0);
  }
  // Nothing stands in the way of the eye.
  float gap = length(p - eye.xz);
  size *= smoothstep(45.0, 90.0, gap) * smoothstep(${8192}.0 * 0.5, ${8192}.0 * 0.42, gap);
  at = vec3(p.x, landHeight(p), p.y) + b * size;
  kind = vec4(spot, place.w);
  gl_Position = seen(at);
}`,ha=`${Y}
in vec3 at;
in vec3 normal;
in vec4 kind;
uniform float house;
out vec4 colour;
void main() {
  vec3 n = normalize(normal);
  float lit = max(dot(n, SUN), 0.0), sky = 0.5 + 0.5 * n.y;
  vec3 c;
  if (house > 0.5) {
    c = kind.y > 5.9 ? mix(vec3(0.80, 0.42, 0.34), vec3(0.62, 0.43, 0.48), step(0.95, kind.w)) : vec3(0.97, 0.92, 0.88);
    c *= 0.72 + 0.18 * sky + 0.45 * lit;
  } else {
    c = mix(vec3(0.33, 0.52, 0.43), vec3(0.58, 0.68, 0.42), kind.w);
    c = mix(c, vec3(0.78, 0.60, 0.46), step(0.93, kind.w) * 0.6);
    c *= 0.55 + 0.42 * sky;
    c += vec3(0.55, 0.36, 0.18) * pow(lit, 1.5) * 0.7;
  }
  colour = vec4(air(c, at), 1.0);
}`,ga=`${Y}
in vec3 spot;
in vec3 face;
in vec4 place; // round, up, part, side
uniform vec3 hang;
uniform vec3 mood; // turn, breath, lean
out vec3 normal;
out vec4 kind;
out vec3 look;
void main() {
  vec3 b = spot, n = face;
  if (place.z < 0.5) {
    float high = place.y;
    float live = sin(place.x * 12.0 + time * 1.3) * sin(high * 9.0 - time * 1.1);
    b += n * live * 0.05 * (1.2 - high);
    b.y = b.y * (1.0 + 0.012 * mood.y) - 0.1 * mood.y;
    b.xz *= 1.0 - 0.014 * mood.y;
  }
  float c = cos(mood.x), s = sin(mood.x);
  b.xz = mat2(c, s, -s, c) * b.xz;
  n.xz = mat2(c, s, -s, c) * n.xz;
  float l = mood.z;
  b.xy = mat2(cos(l), sin(l), -sin(l), cos(l)) * (b.xy - vec2(0.0, 14.0)) + vec2(0.0, 14.0);
  normal = n;
  kind = place;
  vec3 at = hang + b;
  look = eye - at;
  gl_Position = seen(at);
}`,Ca=`${Y}
in vec3 normal;
in vec4 kind;
in vec3 look;
uniform float flame;
uniform vec3 red, white, navy;
out vec4 colour;
const float PI = 3.14159265;

void main() {
  vec3 n = normalize(normal), v = normalize(look);
  float up = kind.y;
  if (kind.z > 1.5) {
    // The flame: a bright heart with a blue foot.
    float core = 1.0 - abs(kind.x);
    vec3 fire = mix(vec3(0.45, 0.62, 1.0), mix(vec3(1.0, 0.55, 0.16), vec3(1.0, 0.95, 0.72), core), smoothstep(0.02, 0.22, up));
    float a = smoothstep(0.0, 0.5, core) * (1.0 - up * up) * min(1.0, flame * 1.4);
    colour = vec4(fire * a, a * 0.9);
    return;
  }
  if (kind.z > 0.5) {
    // Basket, ropes and crew bring their colour along.
    float lit = max(dot(n, SUN), 0.0);
    vec3 c = kind.w < 0.5 ? vec3(0.66, 0.44, 0.29) : kind.w < 1.5 ? navy : kind.w < 2.5 ? red : kind.w < 3.5 ? white : vec3(0.88, 0.66, 0.52);
    if (kind.w < 0.5) c *= 0.88 + 0.16 * step(0.0, sin(kind.x * 60.0) * sin(up * 40.0));
    c *= 0.68 + 0.2 * n.y + 0.5 * lit;
    c += vec3(1.0, 0.55, 0.2) * flame * 0.22 * (0.6 + n.y);
    colour = vec4(c, 1.0);
    return;
  }
  // Eight petals climb out of the mouth, a second row of eight stands between them.
  float part = kind.x * 8.0 / (2.0 * PI);
  float t = abs(fract(part) - 0.5) * 2.0, s = 1.0 - t;
  float front = 0.60 * pow(max(1.0 - t, 0.0), 0.62);
  float heart = 0.40 * pow(max(1.0 - t * 1.75, 0.0), 0.62);
  float behind = 0.30 + 0.50 * pow(max(1.0 - s, 0.0), 0.62);
  float e = max(fwidth(up), 0.0015);
  float et = max(fwidth(part) * 1.4, e);
  vec3 c = red;
  c = mix(c, navy, 1.0 - smoothstep(-et, et, up - behind));
  c = mix(c, white, 1.0 - smoothstep(-et, et, up - behind + 0.055));
  c = mix(c, navy, 1.0 - smoothstep(-et, et, up - front - 0.045));
  c = mix(c, red, 1.0 - smoothstep(-et, et, up - front));
  c = mix(c, white, 1.0 - smoothstep(-et, et, up - heart));
  c = mix(c, white, smoothstep(-e, e, up - 0.90));
  c = mix(c, navy, smoothstep(-e, e, up - 0.93));

  // Twenty-four strips of cloth, sewn and puffed.
  float strip = abs(fract(kind.x * 24.0 / (2.0 * PI)) - 0.5) * 2.0;
  c *= 1.0 - 0.17 * smoothstep(0.80, 1.0, strip);
  float ring = abs(fract(up * 17.0) - 0.5) * 2.0;
  c *= 1.0 - 0.06 * smoothstep(0.93, 1.0, ring);
  float lit = max(dot(n, SUN), 0.0), side = max(dot(n, normalize(vec3(0.95, 0.25, 0.1))), 0.0);
  float sky = 0.5 + 0.5 * n.y;
  float edge = pow(1.0 - max(dot(n, v), 0.0), 2.6);
  vec3 through = c * vec3(1.0, 0.86, 0.72);
  vec3 lightOn = vec3(0.60, 0.62, 0.72) + vec3(0.10, 0.12, 0.16) * sky + vec3(0.52, 0.36, 0.20) * side + vec3(0.7, 0.45, 0.24) * lit;
  vec3 paint = c * lightOn + through * 0.12;
  paint += vec3(1.0, 0.74, 0.50) * edge * (0.12 + 0.55 * side);
  // From inside: strongest above the mouth, and the seams stay dark.
  float reach = exp(-pow((up - 0.30) / 0.36, 2.0));
  float glow = flame * reach * (0.75 + 0.25 * max(dot(n, v), 0.0));
  paint = mix(paint, c * vec3(1.30, 1.02, 0.66) + vec3(0.34, 0.15, 0.02), glow * 0.85 * (1.0 - 0.35 * smoothstep(0.85, 1.0, strip)));
  colour = vec4(paint, 1.0);
}`;var ve=2.75,Za=a=>{let e=Math.min(1,Math.max(0,a));return e*e*(3-2*e)};function Sa(a,e,t){let f=a/e,d=Math.min(1,Math.max(0,(.98-f)/.235)),i=Math.min(113,62+149*Math.max(0,.98-f)),u=Math.min(.34,.12+.13*f)*(1-d),c=.06-.25*d,p=Za((t.height-20)/760),[m,L]=[-.46-.05*d,-.04-.2*d],x=m+(L-m)*p,l=xe(t.x,t.z),g=t.x,b=t.z+i,I=l+t.height+15-(c-x)*i/ve;return{eye:[g,Math.max(xe(g,b)+4,I),b],lens:[ve/f,ve,u,x],ground:l,away:i}}var Ie=class{constructor(e,t){this.canvas=e;this.bare=t;K(this,"gl");K(this,"kits");K(this,"arrays",{});K(this,"solid",0);K(this,"quality",1);K(this,"slow",0);K(this,"share",1);K(this,"paints",{});let f=e.getContext("webgl2",{alpha:t==="balloon",antialias:!0,preserveDrawingBuffer:!!t});if(!f)throw new Error("no WebGL");this.gl=f,this.kits={sky:this.build(pa,ma),land:this.build(La,xa),stand:this.build(Ia,ha),cloth:this.build(ga,Ca)}}build(e,t){let{gl:f}=this,d=f.createProgram();for(let[u,c]of[[f.VERTEX_SHADER,e],[f.FRAGMENT_SHADER,t]]){let p=f.createShader(u);f.shaderSource(p,c),f.compileShader(p),f.attachShader(d,p)}["spot","face","place"].forEach((u,c)=>{f.bindAttribLocation(d,c,u)}),f.linkProgram(d);let i=new Map;return{program:d,at:u=>(i.has(u)||i.set(u,f.getUniformLocation(d,u)),i.get(u)??null)}}async ready(){let{gl:e}=this,t=e.getExtension("KHR_parallel_shader_compile");for(let{program:h}of Object.values(this.kits)){if(t)for(;!e.isContextLost()&&!e.getProgramParameter(h,t.COMPLETION_STATUS_KHR);)await new Promise(P=>setTimeout(P,24));if(!e.getProgramParameter(h,e.LINK_STATUS))return!1}if(e.isContextLost())return!1;let f=getComputedStyle(this.canvas),d=document.createElement("canvas").getContext("2d",{willReadFrequently:!0});for(let[h,P]of[["peach","--hero-peach"],["blue","--hero-bg"],["mauve","--hero-mauve"],["red","--hero-accent"],["white","--hero-cloth"],["navy","--hero-navy"]]){if(!d)break;d.fillStyle=f.getPropertyValue(P).trim(),d.fillRect(0,0,1,1),this.paints[h]=[...d.getImageData(0,0,1,1).data].slice(0,3).map(S=>S/255)}let i=ia(),u=e.getExtension("EXT_texture_filter_anisotropic");[i.colours,i.furrows].forEach((h,P)=>{e.activeTexture(e.TEXTURE0+P),e.bindTexture(e.TEXTURE_2D,e.createTexture()),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,e.RGBA,e.UNSIGNED_BYTE,h),P?(e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST)):(e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),u&&e.texParameteri(e.TEXTURE_2D,u.TEXTURE_MAX_ANISOTROPY_EXT,8))});let c=(h,P,S,k)=>{let B=e.createVertexArray();e.bindVertexArray(B);let D=S.reduce((V,j)=>V+j,0),q=V=>{e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,V,e.STATIC_DRAW)};q(P);let O=0;S.forEach((V,j)=>{e.enableVertexAttribArray(j),e.vertexAttribPointer(j,V,e.FLOAT,!1,D*4,O*4),O+=V}),k&&(q(k),e.enableVertexAttribArray(2),e.vertexAttribPointer(2,4,e.FLOAT,!1,0,0),e.vertexAttribDivisor(2,1)),this.arrays[h]={vao:B,count:P.length/D,many:k?k.length/4:0}};c("sky",new Float32Array([-1,-1,3,-1,-1,3]),[2]);let p=[],[m,L]=[110,150],x=(h,P)=>[(h/m*2-1)*1.12,9*(26e3/9)**(P/L)];for(let h=0;h<L;h++)for(let P=0;P<m;P++){let[S,k,B,D]=[x(P,h),x(P+1,h),x(P+1,h+1),x(P,h+1)];p.push(...S,...k,...B,...S,...B,...D)}c("land",new Float32Array(p),[2]);let l=(1+Math.sqrt(5))/2,g=[[-1,l,0],[1,l,0],[-1,-l,0],[1,-l,0],[0,-1,l],[0,1,l],[0,-1,-l],[0,1,-l],[l,0,-1],[l,0,1],[-l,0,-1],[-l,0,1]].map(h=>h.map(P=>P/Math.hypot(1,l))),b="0b5 051 017 07a 0ab 159 5b4 ba2 a76 718 394 342 326 368 389 495 24b 62a 867 981".split(" "),I=[],o=(h,P)=>{let S=h.map((k,B)=>k+P[B]);return S.map(k=>k/Math.hypot(...S))};for(let h of b){let[P,S,k]=[...h].map(O=>g[Number.parseInt(O,16)]),[B,D,q]=[o(P,S),o(S,k),o(k,P)];for(let O of[P,B,q,B,S,D,q,D,k,B,D,q])I.push(...O,...O)}c("trees",new Float32Array(I),[3,3],i.trees);let n=[],r=(h,P)=>{for(let S=1;S<h.length-1;S++)for(let k of[h[0],h[S],h[S+1]])n.push(...k,...P)},[w,y,T,M]=[6.5,4,5,9.5];for(let h of[-1,1])r([[-w,0,h*y],[w,0,h*y],[w,T,h*y],[-w,T,h*y]],[0,0,h]),r([[h*w,0,-y],[h*w,0,y],[h*w,T,y],[h*w,M,0],[h*w,T,-y]],[h,0,0]),r([[-w-.7,6,h*(y-.2)],[w+.7,6,h*(y-.2)],[w+.7,M+.6,0],[-w-.7,M+.6,0]],[0,.66,h*.75]);c("houses",new Float32Array(n),[3,3],i.houses);let R=ca();return this.solid=R.solid,c("cloth",R.corners,[3,3,4]),!0}use(e,t,f,d){let{gl:i}=this,u=this.kits[e];i.useProgram(u.program),i.uniform3fv(u.at("eye"),t),i.uniform4fv(u.at("lens"),f),i.uniform1f(u.at("time"),d);for(let[c,p]of Object.entries(this.paints))i.uniform3fv(u.at(c),p);return u.at}draw(e){let{gl:t,canvas:f,bare:d}=this,[i,u]=[f.clientWidth,f.clientHeight];if(!i||!u||t.isContextLost())return;let c=Math.min(devicePixelRatio,2)*this.quality,[p,m]=[Math.round(i*c),Math.round(u*c)];(f.width!==p||f.height!==m)&&(f.width=p,f.height=m);let{eye:L,lens:x,ground:l}=Sa(i,u,e);t.viewport(0,0,p,m),t.clearColor(0,0,0,0),t.clear(t.COLOR_BUFFER_BIT|t.DEPTH_BUFFER_BIT),t.disable(t.BLEND);let g=(b,I=1)=>{let{vao:o,count:n,many:r}=this.arrays[b];t.bindVertexArray(o),r?t.drawArraysInstanced(t.TRIANGLES,0,n,Math.round(r*I)):t.drawArrays(t.TRIANGLES,0,n)};if(d!=="balloon"){t.disable(t.DEPTH_TEST),this.use("sky",L,x,e.time),g("sky"),t.enable(t.DEPTH_TEST);let b=this.use("land",L,x,e.time);t.uniform1i(b("colours"),0),t.uniform1i(b("furrows"),1);let I=1-Math.min(1,e.height/190);t.uniform4f(b("under"),e.x,e.z,d?0:.42*I,8+e.height*.03),g("land"),b=this.use("stand",L,x,e.time),t.uniform1f(b("house"),0),g("trees",this.share),t.uniform1f(b("house"),1),g("houses")}if(d!=="land"){t.enable(t.DEPTH_TEST);let b=this.use("cloth",L,x,e.time);t.uniform3f(b("hang"),e.x,l+e.height,e.z),t.uniform3f(b("mood"),e.turn,e.rise/50,e.lean),t.uniform1f(b("flame"),e.flame);let{vao:I,count:o}=this.arrays.cloth;t.bindVertexArray(I),t.drawArrays(t.TRIANGLES,0,this.solid),e.flame>.02&&(t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),t.depthMask(!1),t.drawArrays(t.TRIANGLES,this.solid,o-this.solid),t.depthMask(!0))}t.bindVertexArray(null)}pace(e){if(this.slow=e>34?this.slow+1:Math.max(0,this.slow-.3),this.slow<7)return!0;if(this.slow=0,this.share>.4)this.share=.4;else if(this.quality>.45)this.quality*=.75;else return e<220;return!0}close(){let{gl:e}=this;for(let{vao:t}of Object.values(this.arrays))e.deleteVertexArray(t);for(let{program:t}of Object.values(this.kits))e.deleteProgram(t)}};function wa(a,e,t){let{eye:f,lens:d}=Sa(a,e,t),i=v.x+8192*Math.round((t.x-v.x)/8192)-f[0],u=v.z+8192*Math.round((t.z-v.z)/8192)-f[2];if(-u<60)return null;let c=xe(v.x,v.z)+6-f[1],p=(i/-u*d[0]+d[2]+1)/2,m=(1-(c/-u*d[1]+d[3]))/2;return p<.03||p>.97||m>.96?null:[p*a,m*e]}var ka=40,Fe=1/120;function Pa({stage:a,canvas:e,onMeadow:t}){let[f,d]=_("air"),[i,u]=_(0),[c,p]=_(!1),m=Z(la()),L=Z({burn:!1,pilot:!1}),x=Z(()=>{}),l=Z(t);l.current=t;let g=ae(I=>{let o=matchMedia("(prefers-reduced-motion: reduce)").matches;if(I&&o){let n=m.current,r=G.findIndex(w=>w.from>n.height);n.height=n.phase==="down"?170:r<0?170:G[r].from+90,n.phase="hang",d("air")}else L.current.burn=I,I&&(L.current.pilot=!1,p(!1));x.current()},[]),b=ae(()=>{let I=m.current;if(matchMedia("(prefers-reduced-motion: reduce)").matches){let o=se(I);Object.assign(I,{x:I.x+o.x,z:I.z+o.z,height:0,phase:"down"}),d("meadow"),l.current()}else I.back=!1,L.current.pilot=!0,p(!0),d("air"),I.phase==="hang"&&(I.phase="fly");x.current()},[]);return We(()=>{let I=a.current,o=e.current;if(!I||!o)return;let n=matchMedia("(prefers-reduced-motion: reduce)").matches,r=U=>I.querySelector(`[data-hud="${U}"]`),[w,y,T]=[r("height"),r("way"),r("pin")],M=m.current,R=null,h=!1,P=!1,S=!0,k=0,B=0,D=0,q=0,O=3,V=.2,j=0,De=-1,Fa=0,Te=!1,Re=(U,W)=>{U&&U.textContent!==W&&(U.textContent=W)},ge=U=>{let W=ra(M.height);W!==De&&(De=W,u(W)),Re(w,`${Math.round(M.height)} m`);let N=se(M);if(Re(y,N.over?M.phase==="down"?"You are in it":"Right below you":`${(N.far/1e3).toFixed(1)} km, ${ua(N)}`),I.style.setProperty("--height",(M.height/900).toFixed(4)),I.style.setProperty("--flame",M.flame.toFixed(3)),I.style.setProperty("--sway",(Math.sin(O*.7)*1.2).toFixed(3)),I.dataset.view=M.phase==="down"?"meadow":M.height>670?"high":M.height>320?"middle":"low",!h||!R)return;let Ce={...M,time:O,turn:V,lean:j};if(R.draw(Ce),T){let X=M.phase==="down"?null:wa(o.clientWidth,o.clientHeight,Ce);T.style.opacity=X?"1":"0",X&&(T.style.transform=`translate(${X[0].toFixed(1)}px, ${X[1].toFixed(1)}px)`)}U&&!R.pace(U)&&(R.close(),R=null,h=!1,I.removeAttribute("data-live"))},qe=U=>{if(k=0,P||!S||document.hidden)return;let W=B?U-B:16;B=U;let N=Math.min(.05,W/1e3);D=M.phase==="fly"||L.current.burn?0:D+N;let X=D>ka?Math.max(0,1-(D-ka)/3):1;for(O+=N*X,q+=N*X*(L.current.pilot?1.7:1);q>=Fe;q-=Fe){let{pilot:Ee,burn:Ba}=L.current;if(Ee&&++Fa%14===0&&(Te=da(M)),ke(M,Ee?Te:Ba,Fe)){L.current={burn:!1,pilot:!1},p(!1);let Ge=se(M).over,ze=Math.abs(M.x-J(M.z))%8192;d(Ge?"meadow":Math.min(ze,8192-ze)<44?"river":"field"),Ge&&setTimeout(()=>!P&&l.current(),700)}}M.phase==="fly"&&M.height>6&&d("air"),V+=N*X*(M.phase==="down"?0:.035),j+=(Math.sin(O*.7)*.012*(M.phase==="down"?.3:1)-j)*Math.min(1,N*2),ge(W),X>0&&(k=requestAnimationFrame(qe))};x.current=()=>{if(D=0,n)return ge(0);k||P||!S||document.hidden||(B=0,k=requestAnimationFrame(qe))};let Q=()=>x.current(),Ue=new IntersectionObserver(([U])=>{S=U.isIntersecting,S?Q():L.current.burn=!1});Ue.observe(I);let Oe=new ResizeObserver(Q);Oe.observe(I);let He=U=>{U.preventDefault(),h=!1,R=null,I.removeAttribute("data-live")},_e=()=>{L.current.burn=!1};o.addEventListener("webglcontextlost",He),document.addEventListener("visibilitychange",Q),I.addEventListener("pointermove",Q,{passive:!0}),addEventListener("blur",_e);try{R=new Ie(o)}catch{R=null}return Q(),R?.ready().then(U=>{P||!U||(h=!0,ge(0),I.setAttribute("data-live",""),Q())}),()=>{P=!0,cancelAnimationFrame(k),Ue.disconnect(),Oe.disconnect(),o.removeEventListener("webglcontextlost",He),document.removeEventListener("visibilitychange",Q),I.removeEventListener("pointermove",Q),removeEventListener("blur",_e),I.removeAttribute("data-live"),R?.close()}},[a,e]),{place:f,layer:i,guided:c,burn:g,guide:b}}var ya={air:"Hold for flame",meadow:"You made it",river:"That is the river",field:"Down in a field"},Ja={air:"Let go and you sink",meadow:"Hold to go up again",river:"It floats. Hold to leave",field:"Hold to go up again"};function Aa({style:a}){let e=Z(null),t=Z(null),f=Z(null),[d,i]=_(!1),u=ae(g=>{i(g),f.current?.open||f.current?.showModal()},[]),c=ae(()=>u(!0),[u]),{place:p,layer:m,guided:L,burn:x,guide:l}=Pa({stage:e,canvas:t,onMeadow:c});return s.createElement("section",{ref:e,className:F.root,style:a,"data-view":"low","aria-labelledby":"balloon-title"},s.createElement("div",{className:F.picture,"aria-hidden":"true"},s.createElement("img",{src:"./pictures/low.webp",alt:"",className:F.land,"data-is":"low"}),s.createElement("img",{src:"./pictures/middle.webp",alt:"",className:F.land,"data-is":"middle",loading:"lazy"}),s.createElement("img",{src:"./pictures/high.webp",alt:"",className:F.land,"data-is":"high",loading:"lazy"}),s.createElement("img",{src:"./pictures/meadow.webp",alt:"",className:F.land,"data-is":"meadow",loading:"lazy"}),s.createElement("img",{src:"./pictures/balloon.webp",alt:"",className:F.balloon}),s.createElement("canvas",{ref:t}),s.createElement("span",{className:F.pin,"data-hud":"pin"},"Meadow")),s.createElement("header",{className:F.bar},s.createElement("p",{className:F.brand},"Dewpoint"),s.createElement("button",{type:"button",className:F.book,onClick:()=>u(!1)},"Book a morning")),s.createElement("div",{className:F.words},s.createElement("h1",{id:"balloon-title"},"Lighter than morning"),s.createElement("p",null,"We take eight people up at sunrise. Nobody can steer a balloon, so you climb until the wind goes your way.")),s.createElement("div",{className:F.ladder,"aria-hidden":"true"},s.createElement("ol",null,G.map((g,b)=>s.createElement("li",{key:g.name,"data-here":b===m||void 0,style:{"--from":g.from/900,"--to":(G[b+1]?.from??900)/900,"--turn":`${g.turn}deg`}},s.createElement(oe,null),s.createElement("span",null,g.name)))),s.createElement("p",null,s.createElement("span",{"data-hud":"height"},"170 m"))),s.createElement("p",{className:F.hidden,role:"status"},p==="air"?`Wind here: ${G[m].name.toLowerCase()}`:ya[p]),s.createElement("div",{className:F.plate},s.createElement("button",{type:"button",className:F.burner,"aria-label":"Burner. Hold to climb, let go to sink.",onPointerDown:g=>{g.button||(g.currentTarget.setPointerCapture(g.pointerId),x(!0))},onPointerUp:()=>x(!1),onPointerCancel:()=>x(!1),onLostPointerCapture:()=>x(!1),onContextMenu:g=>g.preventDefault(),onKeyDown:g=>{g.repeat||g.key!==" "&&g.key!=="Enter"||(g.preventDefault(),x(!0))},onKeyUp:()=>x(!1),onBlur:()=>x(!1)},s.createElement(re,{"aria-hidden":"true"})),s.createElement("div",{className:F.say},s.createElement("p",null,s.createElement("b",{"data-air":p==="air"&&!L||void 0},L?"The pilot has it":ya[p],s.createElement("i",null,"Press for flame")),s.createElement("span",{"data-air":p==="air"&&!L||void 0},L?"Hold to take over":Ja[p],s.createElement("i",null,"Each press finds another wind"))),s.createElement("p",null,s.createElement("b",null,"To the meadow"),s.createElement("span",{"data-hud":"way"},"2.5 km, ahead, to the left")),p==="meadow"?s.createElement("button",{type:"button",onClick:()=>u(!0)},"Book this for real"):s.createElement("button",{type:"button",disabled:L,onClick:l},"Land me there"))),s.createElement(ta,{ref:f,arrived:d}))}var $a=$e({subsets:["latin"],axes:["opsz"]}),ja=je({subsets:["latin"]}),Qa={"--hero-bg":"#a9c8e6","--hero-peach":"#ffd3b0","--hero-mauve":"#a794bd","--hero-fg":"#1a2552","--hero-muted":"#4b5273","--hero-navy":"#1a2552","--hero-accent":"#e8432a","--hero-accent-deep":"#bf2c17","--hero-accent-fg":"#ffffff","--hero-cloth":"#fff8f0","--hero-line":"#e3d8d3","--font-display":$a.style.fontFamily,"--font-body":ja.style.fontFamily};function ne(){return s.createElement(Aa,{style:Qa})}var Be=a=>typeof a=="function"||a&&typeof a=="object"&&a.$$typeof,Ma=void 0,va=Be(ne)?ne:Be(Ma)?Ma:Object.values(ie).find(Be),he=document.getElementById("root");he&&va?Xe(he).render(s.createElement(va)):he&&(he.textContent="Template failed to load.");})();
