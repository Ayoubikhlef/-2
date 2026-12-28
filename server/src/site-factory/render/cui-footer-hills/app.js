(()=>{var Fe=Object.defineProperty;var Re=(t,e)=>{for(var n in e)Fe(t,n,{get:e[n],enumerable:!0})};var s=window.React,r=s,fe=s.useState,z=s.useRef,ue=s.useEffect,We=s.useCallback,Ke=s.useMemo,je=s.useLayoutEffect,Je=s.useContext,Ze=s.createContext,Xe=s.memo,qe=s.useId,Qe=s.Fragment,et=s.useReducer,tt=s.useImperativeHandle,ot=s.forwardRef,nt=s.useSyncExternalStore,rt=s.useTransition,at=s.useDeferredValue,st=s.useDebugValue,it=s.createElement,ct=s.cloneElement,lt=s.isValidElement,pt=s.Children,dt=s.StrictMode,ft=s.Suspense,ut=s.Profiler,mt=s.startTransition,xt=s.version,ht=s.Component,_t=s.PureComponent,vt=s.lazy;var me=window.ReactDOM,xe=me.createRoot,bt=me.hydrateRoot;var j={};Re(j,{default:()=>K});var he={};function _e(t){return String(t).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function Ee(t){return t.replace(/_/g," ")}function Pe(t,e){e=e||{};let n=Ee(t),i="cf-f-"+_e(n),c='"'+n+'", sans-serif',p="";if(e.variable&&(p="cf-v-"+_e(e.variable.replace(/^--/,"")),!he[p]&&typeof document<"u")){he[p]=1;let d=document.createElement("style");d.textContent="."+p+"{"+e.variable+":"+c+";}",document.head.appendChild(d)}return{className:i,variable:p,style:{fontFamily:c}}}var ve=t=>Pe("Hanken_Grotesk",t);var _={root:"g",footer:"e",sky:"r",field:"o",hill:"l",word:"s",top:"a",about:"c",brand:"p",links:"t",right:"d",time:"n",dial:"i",rays:"f",bite:"x"};var q=[{near:0,crest:[[-.05,.12],[.03,.166],[.12,.19],[.2,.198],[.28,.186],[.37,.155],[.5,.12],[.7,.145],[.78,.17],[.86,.182],[.94,.172],[1.05,.15]]},{near:.45,crest:[[-.05,.187],[.08,.176],[.2,.162],[.3,.158],[.38,.166],[.46,.184],[.54,.192],[.63,.187],[.76,.17],[.9,.149],[1.05,.13]]},{near:1,crest:[[-.05,-.012],[.08,.018],[.2,.04],[.32,.05],[.46,.044],[.6,.026],[.74,.002],[.9,-.03],[1.05,-.05]]}];function ne(t,e){let n=0;for(;n<t.length-2&&t[n+1][0]<e;)n++;let i=T=>t[Math.max(0,Math.min(t.length-1,T))],[c,p]=i(n),[d,S]=i(n+1),v=Math.max(0,Math.min(1,(e-c)/(d-c))),I=(S-i(n-1)[1])/(d-i(n-1)[0])*(d-c),m=(i(n+2)[1]-p)/(i(n+2)[0]-c)*(d-c),g=v*v,w=g*v;return(2*w-3*g+1)*p+(w-2*g+v)*I+(3*g-2*w)*S+(w-g)*m}var ge=t=>`M0 200${Array.from({length:41},(e,n)=>`L${n*25} ${(200-ne(t,n/40)*1e3).toFixed(1)}`).join("")}L1000 200Z`;function Q(t,e,n){let i=t.createProgram();for(let[p,d]of[[t.VERTEX_SHADER,e],[t.FRAGMENT_SHADER,n]]){let S=t.createShader(p);if(!S)return;t.shaderSource(S,`#version 300 es
precision highp float;
${d}`),t.compileShader(S),t.attachShader(i,S)}if(t.linkProgram(i),!t.getProgramParameter(i,t.LINK_STATUS)){console.warn(t.getProgramInfoLog(i));return}let c=new Map;return{program:i,at(p){return c.has(p)||c.set(p,t.getUniformLocation(i,p)),c.get(p)??null}}}var W=(t,e)=>t.useProgram(e.program),Be=`
uniform vec2 res;
uniform float time, dusk, night, land, hill;
out vec4 ink;

float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
float fbm(vec2 p){
  float v=0.,a=.5;
  for(int i=0;i<5;i++){v+=a*noise(p);p=mat2(1.6,1.2,-1.2,1.6)*p+3.1;a*=.5;}
  return v;
}
/* Heaps with flat undersides: thicker near the horizon, open sky above. */
float cloud(vec2 p,float y,float side){
  float n=fbm(p*vec2(1.,1.5));
  n+=.28*fbm(p*vec2(3.4,4.4)+9.)-.14;
  return n-mix(.44,.66,smoothstep(.10,.66,y))+.13*side;
}

void main(){
  vec2 px=vec2(gl_FragCoord.x,gl_FragCoord.y);
  float u=px.x/res.x;
  /* y is 0 at the grass and 1 where the words begin. */
  float y=(px.y/res.y-hill)/(land-hill);

  vec3 day=mix(vec3(.80,.93,.99),vec3(.36,.70,.95),smoothstep(-.1,.44,y));
  day=mix(day,vec3(.957,.953,.937),smoothstep(.42,1.08,y));
  vec3 gold=mix(vec3(1.,.66,.44),vec3(.95,.80,.74),smoothstep(-.1,.6,y));
  gold=mix(gold,vec3(.955,.93,.90),smoothstep(.45,1.1,y));
  vec3 eve=mix(vec3(.98,.56,.42),vec3(.42,.29,.55),smoothstep(-.12,.5,y));
  eve=mix(eve,vec3(.105,.115,.25),smoothstep(.34,1.05,y));
  vec3 col=mix(mix(day,gold,smoothstep(0.,.42,dusk)),eve,night);

  vec2 p=vec2(u*res.x/res.y*2.1/land*.62,y*1.05);
  p.x-=time*.012;
  float side=pow(abs(u-.5)*2.,1.5)-.25;
  float c=cloud(p,y,side);
  float up=cloud(p+vec2(-.05,.09),y,side);
  float body=smoothstep(0.,.17,c)*smoothstep(1.,.62,y);
  float light=clamp(.62+(c-up)*3.4,0.,1.);
  vec3 lit=mix(vec3(1.),vec3(1.,.93,.84),smoothstep(0.,.42,dusk));
  vec3 dim=mix(vec3(.80,.89,.97),vec3(.95,.72,.62),smoothstep(0.,.42,dusk));
  lit=mix(lit,vec3(1.,.66,.55),night);
  dim=mix(dim,vec3(.40,.28,.52),night);
  col=mix(col,mix(dim,lit,light),body*mix(.86,.62,night));

  /* Stars, only where the sky is dark. */
  vec2 g=floor(px/ (res.x/210.)),f=fract(px/(res.x/210.))-.5;
  float r=hash(g+3.);
  float star=step(.985,r)*smoothstep(.22,0.,length(f-(vec2(hash(g),hash(g+7.))-.5)*.5));
  col+=star*night*smoothstep(.45,.95,y)*(.45+.35*sin(time*1.4+r*900.))*(1.-body);
  col+=(hash(px)-.5)*.01;
  ink=vec4(col,1.);
}`;function ye(t){let e=t.getContext("webgl2",{antialias:!1,alpha:!1}),n=e&&Q(e,"in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}",Be);if(!e||!n)return;e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let i=e.getAttribLocation(n.program,"p");return e.enableVertexAttribArray(i),e.vertexAttribPointer(i,2,e.FLOAT,!1,0,0),{size(c,p){let d=Math.min(1,1100/c);t.width=Math.round(c*d),t.height=Math.round(p*d),e.viewport(0,0,t.width,t.height)},draw(c,p,d,S,v){W(e,n),e.uniform2f(n.at("res"),t.width,t.height),e.uniform1f(n.at("time"),c),e.uniform1f(n.at("dusk"),p),e.uniform1f(n.at("night"),d),e.uniform1f(n.at("land"),S),e.uniform1f(n.at("hill"),v),e.drawArrays(e.TRIANGLES,0,3)}}}var re=8,Se=`
vec3 evening(vec3 c,float up){
  vec3 gold=c*vec3(1.22,.98,.62);
  c=mix(c,gold,smoothstep(0.,.42,dusk));
  vec3 dark=c*vec3(.27,.40,.66)+vec3(.012,.02,.06)+vec3(.30,.10,.07)*up;
  return mix(c,dark,night);
}`,Te=`
layout(location=0) in vec2 v;
layout(location=1) in vec4 a;
layout(location=2) in vec4 b;
uniform vec2 res;
uniform float time, dusk, night;
uniform vec3 trail[${re}];
out vec3 col;
${Se}
void main(){
  float high=a.z, seed=b.y;
  /* Gusts cross the hill from left to right and lay the grass down as they pass. */
  float front=a.x*.0042+a.y*.0035;
  float gust=sin(front-time*.9)+.55*sin(front*2.3-time*1.35+1.7);
  gust=smoothstep(.1,1.5,gust);
  float flutter=sin(time*(2.6+seed*1.8)+seed*40.+a.x*.02);
  float bend=high*(b.z+.16+gust*.62+flutter*(.07+.13*gust));
  float down=0.;
  for(int i=0;i<${re};i++){
    vec2 d=vec2(a.x,a.y-high*.4)-trail[i].xy;
    d.y*=1.5;
    float r=length(d);
    float f=trail[i].z*smoothstep(105.,14.,r);
    bend+=sign(d.x+.001)*f*high*1.5*smoothstep(-2.,16.,abs(d.x));
    down=max(down,abs(f));
  }
  bend=clamp(bend,-high*1.7,high*1.7);
  float lay=bend/high;
  float tall=high*(1.-.24*min(lay*lay,1.6))*(1.-.35*down);
  vec2 p=a.xy;
  p.x+=v.x*a.w*(1.-v.y*.2)+bend*v.y*v.y;
  p.y-=tall*v.y;
  gl_Position=vec4(p/res*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);

  float s=b.x;
  vec3 deep=mix(vec3(.02,.21,.19),vec3(.10,.36,.10),s);
  vec3 leaf=mix(vec3(.07,.40,.24),vec3(.56,.76,.22),s);
  vec3 c=mix(deep,leaf,v.y*(.82+.18*seed));
  c*=.88+.26*fract(seed*7.3);
  c+=vec3(.16,.18,.05)*gust*v.y*(.35+s*.65);
  c-=vec3(.05,.07,.03)*down*(1.-v.y);
  col=evening(c,b.w*v.y*v.y);
}`,Ge=`
layout(location=0) in vec2 v;
layout(location=1) in float s;
uniform vec2 res;
uniform float dusk, night;
out vec3 col;
${Se}
void main(){
  gl_Position=vec4(v/res*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
  col=evening(mix(vec3(.03,.24,.17),vec3(.16,.42,.12),s),0.);
}`,Oe=`
layout(location=0) in vec3 v;
uniform vec2 res;
uniform float time, night, scale;
out float on;
void main(){
  float t=time*.35+v.z*50.;
  vec2 p=v.xy+vec2(sin(t)*34.+sin(t*2.3)*12.,cos(t*1.4)*16.);
  gl_Position=vec4(p/res*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
  gl_PointSize=(16.+10.*fract(v.z*13.))*scale;
  on=night*smoothstep(.1,.9,sin(time*1.1+v.z*90.));
}`,be="in vec3 col;out vec4 ink;void main(){ink=vec4(col,1.);}",De=`in float on;out vec4 ink;void main(){
  float d=length(gl_PointCoord-.5)*2.;
  float a=(smoothstep(.26,.1,d)+.4*pow(max(0.,1.-d),2.))*on;
  ink=vec4(vec3(1.,.90,.48)*a,a*.6);}`;function Ie(t){let e=t;return()=>(e=(e*1664525+1013904223)%4294967296,e/4294967296)}var Ne=(t,e)=>.5+.27*Math.sin(t*7.1+e*11+.6)+.17*Math.sin(t*17.3-e*23+2.1)+.08*Math.sin(t*41+e*57);function we(t){let e=t.getContext("webgl2",{antialias:!0,premultipliedAlpha:!0});if(!e)return;let n=Q(e,Te,be),i=Q(e,Ge,be),c=Q(e,Oe,De);if(!n||!i||!c)return;let p=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,p),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,0,1,0,-.8,.4,.8,.4,-.5,.75,.5,.75,0,1]),e.STATIC_DRAW);let d=e.createBuffer(),S=e.createBuffer(),v=e.createBuffer(),I=[],m=1,g=1,w=1,T=120;return{grow(o,a,l,u){m=o,g=a,w=u,t.width=Math.round(m*w),t.height=Math.round(g*w);let f=[],k=[],y=Ie(11),L=Math.max(1,l/1440);I=q.map(({crest:G,near:J},V)=>{let N=f.length/8,F=b=>g-ne(G,b/m)*l,Y=(b,h)=>{let E=(F(b+8)-F(b-8))/16,H=Math.min(1,h/(l*.2)),O=Ne(b/l,h/l)*.62+.36-E*1.9-H*.38+(V===2?.16:0);return Math.max(0,Math.min(1,O))},R=k.length/3;for(let b=0;b<=T;b++){let h=b/T*m;k.push(h,F(h)+1,Y(h,0),h,g+4,Y(h,l*.2)*.6)}let A=1;for(;A<l*.24;){let b=Math.min(1,J*.55+A/(l*.2)*.55),h=(2.6+b*2.8)*L;for(let E=-10;E<m+10;E+=h*(.6+y()*.8)){let H=F(E)+A+(A<2?0:(y()-.5)*h*2);if(H>g+26)continue;let O=A<5?1:0;f.push(E,H,(8+b*15)*L*(.65+y()*.7)*(O?1.25:1),(.65+b*.85+y()*.3)*L,Math.max(0,Math.min(1,Y(E,A)+(y()-.5)*.34)),y(),(y()-.5)*.9,O*.9)}A+=h*.95}return{from:N,count:f.length/8-N,soil:R}}),e.bindBuffer(e.ARRAY_BUFFER,d),e.bufferData(e.ARRAY_BUFFER,new Float32Array(f),e.STATIC_DRAW),e.bindBuffer(e.ARRAY_BUFFER,S),e.bufferData(e.ARRAY_BUFFER,new Float32Array(k),e.STATIC_DRAW);let U=[];for(let G=0;G<22;G++)U.push(y()*m,g-l*(.03+y()*.2),y());e.bindBuffer(e.ARRAY_BUFFER,v),e.bufferData(e.ARRAY_BUFFER,new Float32Array(U),e.STATIC_DRAW)},draw(o,a,l,u){e.viewport(0,0,t.width,t.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.disable(e.BLEND);for(let f of[i,n])W(e,f),e.uniform2f(f.at("res"),m,g),e.uniform1f(f.at("dusk"),a),e.uniform1f(f.at("night"),l);e.uniform1f(n.at("time"),o),e.uniform3fv(n.at("trail"),u);for(let f of I)W(e,i),e.bindBuffer(e.ARRAY_BUFFER,S),e.enableVertexAttribArray(0),e.enableVertexAttribArray(1),e.disableVertexAttribArray(2),e.vertexAttribDivisor(1,0),e.vertexAttribPointer(0,2,e.FLOAT,!1,12,0),e.vertexAttribPointer(1,1,e.FLOAT,!1,12,8),e.drawArrays(e.TRIANGLE_STRIP,f.soil,T*2+2),W(e,n),e.bindBuffer(e.ARRAY_BUFFER,p),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.bindBuffer(e.ARRAY_BUFFER,d),e.enableVertexAttribArray(2),e.vertexAttribPointer(1,4,e.FLOAT,!1,32,f.from*32),e.vertexAttribPointer(2,4,e.FLOAT,!1,32,f.from*32+16),e.vertexAttribDivisor(1,1),e.vertexAttribDivisor(2,1),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,7,f.count);l>.02&&(W(e,c),e.uniform2f(c.at("res"),m,g),e.uniform1f(c.at("time"),o),e.uniform1f(c.at("night"),l),e.uniform1f(c.at("scale"),w),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.disableVertexAttribArray(1),e.disableVertexAttribArray(2),e.bindBuffer(e.ARRAY_BUFFER,v),e.vertexAttribPointer(0,3,e.FLOAT,!1,0,0),e.drawArrays(e.POINTS,0,22))}}}var ee=re;var He=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,ae=(t,e=0,n=1)=>Math.max(e,Math.min(n,t)),ze=(t,e,n)=>{let i=ae((n-t)/(e-t));return i*i*(3-2*i)},Ue=Math.PI;function Ae({word:t,children:e}){let n=z(null),i=z(null),c=z(null),p=z(null),[d,S]=fe(0),v=z({at:0,goal:0,held:!1,moved:0,last:0,start:0}),I=z(()=>{});ue(()=>{let o=n.current,a=i.current,l=c.current;if(!o||!a||!l)return;let u=v.current,f=He(),k=ye(a),y=we(l);k&&(a.dataset.on="yes"),y&&(l.dataset.on="yes");let L=0,U=0,G=12,J=.6,V=!1,N=Math.min(devicePixelRatio||1,1.75),F=0,Y=!1,R={w:0,h:0,unit:0},A=Array.from({length:ee},()=>({x:-999,y:-999,z:0,v:0,on:!1})),b=new Float32Array(ee*3),h=0,E=()=>{let x=ze(.42,.6,u.at);k?.draw(G,u.at,x,J,R.unit*.17/(o.clientHeight||1)),y?.draw(G,u.at,x,b),o.style.setProperty("--night",`${(x*100).toFixed(1)}%`),o.style.setProperty("--turn",`${(u.at*180).toFixed(1)}deg`),o.style.setProperty("--moon",String(x.toFixed(3)))},H=x=>{L=requestAnimationFrame(H);let M=x-(U||x-16);if(Y&&M<30)return;U=x;let P=Math.min(.05,M/1e3);F=M>26&&M<200?F+1:Math.max(0,F-.5),F>40&&(F=0,N>1?(N=1,y?.grow(R.w,R.h,R.unit,N)):Y=!0),f||(G+=P);let B=u.goal-u.at;B&&(u.at=f||Math.abs(B)<.001?u.goal:u.at+B*(1-Math.exp(-P*(u.held?16:3.2))));for(let[D,C]of A.entries()){let Ce=C.on?1:0;C.v+=((Ce-C.z)*(C.on?260:26)-C.v*(C.on?26:4.2))*P,C.z+=C.v*P,b.set([C.x,C.y,C.z],D*3)}E(),f&&u.at===u.goal&&Z()},O=()=>{!L&&V&&!document.hidden&&(U=0,L=requestAnimationFrame(H))},Z=()=>{cancelAnimationFrame(L),L=0};I.current=O;let ie=()=>{let x=l.clientWidth,M=l.clientHeight,P=Number.parseFloat(getComputedStyle(l).lineHeight),B=o.clientHeight-(o.querySelector(`.${_.top}`)?.clientHeight??0);J=ae(B/o.clientHeight,.2,.9),k?.size(a.clientWidth,a.clientHeight),(x!==R.w||M!==R.h)&&y?.grow(x,M,P,N),R={w:x,h:M,unit:P},E()},oe=0,ce=new ResizeObserver(()=>{clearTimeout(oe),R.w?oe=window.setTimeout(ie,140):ie()});ce.observe(o);let le=new IntersectionObserver(([x])=>{V=x.isIntersecting,V?O():Z()});le.observe(o);let X=x=>{if(f)return;let M=l.getBoundingClientRect(),P=x.clientX-M.left,B=x.clientY-M.top,D=A[h];if(B<-60){D.on=!1;return}D.on&&Math.hypot(P-D.x,B-D.y)<34||(D.on=!1,h=(h+1)%ee,Object.assign(A[h],{x:P,y:B,z:Math.max(0,D.z*.6),v:0,on:!0}))},$=()=>{A[h].on=!1},pe=x=>x.pointerType!=="mouse"&&$(),de=()=>document.hidden?Z():O();return o.addEventListener("pointermove",X),o.addEventListener("pointerdown",X),o.addEventListener("pointerup",pe),o.addEventListener("pointercancel",$),o.addEventListener("pointerleave",$),document.addEventListener("visibilitychange",de),()=>{Z(),clearTimeout(oe),ce.disconnect(),le.disconnect(),o.removeEventListener("pointermove",X),o.removeEventListener("pointerdown",X),o.removeEventListener("pointerup",pe),o.removeEventListener("pointercancel",$),o.removeEventListener("pointerleave",$),document.removeEventListener("visibilitychange",de)}},[]);let m=o=>{v.current.goal=ae(o),S(v.current.goal),I.current()},g=o=>{let a=p.current?.getBoundingClientRect();return a?Math.atan2(o.clientY-a.top-a.height/2,o.clientX-a.left-a.width/2):0},w=()=>{let o=v.current;o.held&&(o.held=!1,o.moved<.08?m(o.start>.5?0:1):o.goal>.34&&o.goal<.7&&m(o.goal>.5?.72:.32))},T=d<.2?"Midday":d<.5?"Late afternoon":d<.85?"Dusk":"Evening";return r.createElement("footer",{className:_.footer,ref:n},r.createElement("div",{"aria-hidden":"true"},r.createElement("canvas",{className:_.sky,ref:i})),r.createElement("div",{className:_.word,"aria-hidden":"true"},r.createElement("span",null,t)),r.createElement("svg",{className:_.hill,viewBox:"0 0 1000 200",preserveAspectRatio:"none","aria-hidden":"true"},q.map(o=>r.createElement("path",{key:o.near,d:ge(o.crest)}))),r.createElement("div",{"aria-hidden":"true"},r.createElement("canvas",{className:_.field,ref:c})),r.createElement("div",{className:_.top},e,r.createElement("div",{className:_.time},r.createElement("div",{className:_.dial,ref:p,role:"slider",tabIndex:0,"aria-label":"Turn the sun","aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":Math.round(d*100),"aria-valuetext":T,onPointerDown:o=>{if(o.button)return;o.currentTarget.setPointerCapture(o.pointerId);let a=v.current;Object.assign(a,{held:!0,moved:0,last:g(o),start:a.goal})},onPointerMove:o=>{let a=v.current;if(!a.held)return;let l=g(o),u=Math.atan2(Math.sin(l-a.last),Math.cos(l-a.last));a.last=l,a.moved+=Math.abs(u),a.moved>=.08&&m(a.goal+u/Ue)},onPointerUp:w,onPointerCancel:w,onKeyDown:o=>{let a=v.current.goal,l=o.key==="ArrowRight"||o.key==="ArrowUp",u=o.key==="ArrowLeft"||o.key==="ArrowDown",f=[0,.16,.32,.72,.86,1];if(l)m(f.find(k=>k>a+.01)??1);else if(u)m(f.findLast(k=>k<a-.01)??0);else if(o.key==="Home")m(0);else if(o.key==="End")m(1);else if(o.key==="Enter"||o.key===" ")m(a>.5?0:1);else return;o.preventDefault()}},r.createElement("svg",{viewBox:"-32 -32 64 64","aria-hidden":"true"},r.createElement("defs",null,r.createElement("mask",{id:"hills-moon"},r.createElement("rect",{x:"-32",y:"-32",width:"64",height:"64",fill:"#fff"}),r.createElement("circle",{className:_.bite,r:"11",fill:"#000"}))),r.createElement("g",{className:_.rays},Array.from({length:10},(o,a)=>r.createElement("path",{key:a,d:"M0 -19V-26",transform:`rotate(${a*36})`}))),r.createElement("circle",{r:"12.5",mask:"url(#hills-moon)"}))),r.createElement("span",{"aria-hidden":"true"},T))))}var Ye=ve({subsets:["latin"],variable:"--font-hills"}),Ve=[["Walks",["Near you","Along the coast","Over the hills","By train"]],["App",["iPhone","Android","Offline maps","Prices"]],["Company",["About","Rangers","Jobs","Press"]],["Small print",["Privacy","Terms","Accessibility"]]];function K(){return r.createElement("main",{className:`${_.root} ${Ye.variable}`},r.createElement(Ae,{word:"outby"},r.createElement("div",{className:_.about},r.createElement("a",{className:_.brand,href:"#top"},r.createElement("svg",{viewBox:"0 0 32 32","aria-hidden":"true"},r.createElement("path",{d:"M2 26C6 12 13 9 17 19 20 13 26 13 30 26Z"}),r.createElement("circle",{cx:"22",cy:"7.5",r:"4"})),"Outby"),r.createElement("p",null,"Walks that begin at your own front door.")),r.createElement("nav",{className:_.links,"aria-label":"Footer"},Ve.map(([t,e])=>r.createElement("div",{key:t},r.createElement("h2",null,t),r.createElement("ul",null,e.map(n=>r.createElement("li",{key:n},r.createElement("a",{href:`#${n.toLowerCase().replaceAll(" ","-")}`},n))))))),r.createElement("p",{className:_.right},"\xA9 2026 Outby")))}var se=t=>typeof t=="function"||t&&typeof t=="object"&&t.$$typeof,ke=void 0,Me=se(K)?K:se(ke)?ke:Object.values(j).find(se),te=document.getElementById("root");te&&Me?xe(te).render(r.createElement(Me)):te&&(te.textContent="Template failed to load.");})();
