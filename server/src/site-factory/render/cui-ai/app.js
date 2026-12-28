(()=>{var Te=Object.defineProperty;var Re=(o,l)=>{for(var f in l)Te(o,f,{get:l[f],enumerable:!0})};var r=window.React,e=r,h=r.useState,b=r.useRef,v=r.useEffect,ne=r.useCallback,Ye=r.useMemo,Qe=r.useLayoutEffect,je=r.useContext,$e=r.createContext,ea=r.memo,aa=r.useId,ta=r.Fragment,oa=r.useReducer,ua=r.useImperativeHandle,Z=r.forwardRef,la=r.useSyncExternalStore,da=r.useTransition,ra=r.useDeferredValue,sa=r.useDebugValue,O=r.createElement,fa=r.cloneElement,ia=r.isValidElement,na=r.Children,ca=r.StrictMode,pa=r.Suspense,ma=r.Profiler,xa=r.startTransition,La=r.version,Ia=r.Component,ha=r.PureComponent,ga=r.lazy;var ce=window.ReactDOM,pe=ce.createRoot,Sa=ce.hydrateRoot;var V={};Re(V,{default:()=>z});var me={};function xe(o){return String(o).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function qe(o){return o.replace(/_/g," ")}function Oe(o,l){l=l||{};let f=qe(o),n="cf-f-"+xe(f),g='"'+f+'", sans-serif',p="";if(l.variable&&(p="cf-v-"+xe(l.variable.replace(/^--/,"")),!me[p]&&typeof document<"u")){me[p]=1;let S=document.createElement("style");S.textContent="."+p+"{"+l.variable+":"+g+";}",document.head.appendChild(S)}return{className:n,variable:p,style:{fontFamily:g}}}var Le=o=>Oe("Host_Grotesk",o);var u={root:"t",page:"H",sr:"N",header:"w",pill:"A",logo:"h",nav:"p",gold:"y",ask:"i",wideGo:"z",burger:"j",hero:"s",light:"c",ring:"g",lead:"q",dayBar:"r",tries:"d",meet:"k",stage:"e",hours:"u",note:"x",raw:"Y",clean:"n",ghost:"C",abilities:"a",price:"f",sum:"m",terms:"l",terms2:"B",footer:"b",start:"v",joined:"D",foot:"o"};var Ie=o=>o.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),He=o=>o.replace(/^([A-Z])|[\s-_]+(\w)/g,(l,f,n)=>n?n.toUpperCase():f.toLowerCase()),$=o=>{let l=He(o);return l.charAt(0).toUpperCase()+l.slice(1)},J=(...o)=>o.filter((l,f,n)=>!!l&&l.trim()!==""&&n.indexOf(l)===f).join(" ").trim();var he={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var ge=Z(({color:o="currentColor",size:l=24,strokeWidth:f=2,absoluteStrokeWidth:n,className:g="",children:p,iconNode:S,...P},c)=>O("svg",{ref:c,...he,width:l,height:l,stroke:o,strokeWidth:n?Number(f)*24/Number(l):f,className:J("lucide",g),...P},[...S.map(([m,a])=>O(m,a)),...Array.isArray(p)?p:[p]]));var y=(o,l)=>{let f=Z(({className:n,...g},p)=>O(ge,{ref:p,iconNode:l,className:J(`lucide-${Ie($(o))}`,`lucide-${o}`,n),...g}));return f.displayName=$(o),f};var _e=[["path",{d:"m5 12 7-7 7 7",key:"hav0vg"}],["path",{d:"M12 19V5",key:"x0mq9r"}]],U=y("arrow-up",_e);var Ge=[["path",{d:"M20 6 9 17l-5-5",key:"1gmf2c"}]],H=y("check",Ge);var Ee=[["line",{x1:"4",x2:"20",y1:"12",y2:"12",key:"1e0a9i"}],["line",{x1:"4",x2:"20",y1:"6",y2:"6",key:"1owob3"}],["line",{x1:"4",x2:"20",y1:"18",y2:"18",key:"yk5zj1"}]],_=y("menu",Ee);var ze=[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"M12 5v14",key:"s699le"}]],G=y("plus",ze);var Ve=[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]],E=y("x",Ve);var ee=[{q:"What did I forget?",hit:/forg|remember|miss/i,a:"A card for Nora. The shop on Hill Street shuts at 17:30, and you walk past it at 17:10."},{q:"Can I be home by six?",hit:/home|six|late|train/i,a:"Yes, if the four o\u2019clock call ends on time. The 17:24 train has you at your door at 17:58."},{q:"Move the dentist",hit:/dentist|move|resched/i,a:"Done. Tuesday at 8:15 instead, so Thursday morning stays free for the report."}],Ce="Noted. I put it at 13:15 on Thursday, right after lunch, when you have forty quiet minutes.",ae=[{id:"run",raw:"run?? only if dry",time:"7:00",title:"Run, dry until nine",pile:[9,196,-7],small:[2,60,-6],hour:7,lane:0},{id:"report",raw:"REPORT. thurs. really",time:"9:00",title:"Finish the report",pile:[31,64,5],small:[38,10,5],hour:9,lane:1},{id:"jonas",raw:"call Jonas back (he called twice)",time:"11:30",title:"Ring Jonas",pile:[53,226,-4],small:[12,176,4],hour:11.5,lane:0},{id:"call",raw:"4pm thing, need numbers from Ada!",time:"16:00",title:"Budget call, numbers attached",pile:[68,52,8],small:[40,250,-7],hour:16,lane:1},{id:"card",raw:"stamps, milk, card for N.",time:"17:10",title:"Hill Street: card, stamps, milk",pile:[20,300,9],small:[4,330,7],hour:17.17,lane:2},{id:"home",raw:"home before 6 for once",time:"17:24",title:"Train home",pile:[74,292,-10],small:[36,412,-4],hour:17.4,lane:0}],Se=[{time:"13:15",pile:[42,316,4],small:[20,118,3],hour:13.25,lane:2},{time:"14:30",pile:[4,60,6],small:[30,480,5],hour:14.5,lane:0}],we=[{title:"Knows your week",text:"It learns that you write best before ten, that Mondays run over, and that you never answer mail after eight."},{title:"Sounds like you",text:"Replies come out in your words and at your length. Nothing leaves your outbox until you have read it."},{title:"Stays quiet",text:"One summary in the morning, one before you leave work. The rest of the time it waits to be asked."}];var ke=7,Pe=13;function be(){let[o,l]=h(ae),[f,n]=h(!0),[g,p]=h([]),[S,P]=h(""),[c,m]=h(""),a=b(null);v(()=>{let t=a.current;if(!t||matchMedia("(prefers-reduced-motion: reduce)").matches||t.getBoundingClientRect().top<innerHeight)return;n(!1);let x=new IntersectionObserver(([s])=>{s.isIntersecting&&(x.disconnect(),w=window.setTimeout(()=>n(!0),700))},{threshold:.55}),w=0;return x.observe(t),()=>{x.disconnect(),clearTimeout(w)}},[]);let k=t=>{t.preventDefault();let x=S.trim();if(!x)return;let w=Se[o.length-ae.length];if(!w){m("Thursday is full now. I kept that one for Friday at 9:00."),P("");return}n(!1),l([...o,{...w,id:w.time,raw:x,title:x[0].toUpperCase()+x.slice(1)}]),P(""),m(`Found room for it at ${w.time}.`),setTimeout(()=>n(!0),900)},F=[...o].sort((t,x)=>t.hour-x.hour);return e.createElement("div",{className:u.day},e.createElement("div",{className:u.stage,ref:a,"data-sorted":f,style:{"--n":o.length}},e.createElement("div",{className:u.hours,"aria-hidden":"true"},[8,10,12,14,16,18].map(t=>e.createElement("span",{key:t,style:{left:`${(t-ke)/Pe*100}%`}},t,":00"))),e.createElement("ul",null,o.map((t,x)=>{let w=F.indexOf(t);return e.createElement("li",{key:t.id,style:{"--x":t.pile[0],"--y":`${t.pile[1]}px`,"--r":`${t.pile[2]}deg`,"--sx":t.small[0],"--sy":`${t.small[1]}px`,"--sr":`${t.small[2]}deg`,"--at":(t.hour-ke)/Pe*100,"--lane":t.lane,"--row":w,"--i":x}},e.createElement("button",{type:"button",className:u.note,"aria-pressed":g.includes(t.id),"aria-label":`${t.time}, ${t.title}`,onClick:()=>{if(!f)return n(!0);p(s=>s.includes(t.id)?s.filter(A=>A!==t.id):[...s,t.id])}},e.createElement("span",{className:u.raw,"aria-hidden":"true"},t.raw),e.createElement("span",{className:u.clean,"aria-hidden":"true"},e.createElement("b",null,t.time,e.createElement("i",null,e.createElement(H,null))),t.title)))}))),e.createElement("div",{className:u.dayBar},e.createElement("button",{type:"button",className:u.ghost,onClick:()=>n(!f)},f?"Show me the mess":"Sort my Thursday"),e.createElement("form",{onSubmit:k},e.createElement("label",{className:u.sr,htmlFor:"oriel-note"},"Add a note of your own"),e.createElement("input",{id:"oriel-note",value:S,maxLength:40,onChange:t=>P(t.target.value),placeholder:"Add a note of your own"}),e.createElement("button",{type:"submit","aria-label":"Add note"},e.createElement(G,{"aria-hidden":"true"}))),e.createElement("p",{"aria-live":"polite"},c||"Tap an entry to tick it off.")))}var We="attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}",Ne=`
precision highp float;
uniform vec2 uRes,uPt,uC;uniform float uD,uT,uR,uApex,uBend,uPulse,uOpen,uFrom,uGlow;
uniform vec3 uA,uB,uCol,uBg;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float hash(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
float curve(float d,float k){return 140.*k*(1.-exp(-d/(36.*k)))+d*.5;}
float slope(float d,float k){return 3.9*exp(-d/(36.*k))+.5;}
// a square pane with a square opening: outer half size, inner half size
float pane(vec3 p,float o,float i){
  vec2 q=abs(p.xz);float m=max(q.x,q.y);
  vec2 e=max(q-o+.05,0.);float outer=length(e)+min(max(q.x-o+.05,q.y-o+.05),0.)-.05;
  float hole=i-m;
  float flat2=i>0.?max(outer,hole):outer;
  vec2 w=vec2(flat2,abs(p.y)-.12);
  return min(max(w.x,w.y),0.)+length(max(w,0.))-.018;
}
float layerY(int i){
  if(i==0)return mix(.52,1.5,uOpen);
  if(i==1)return mix(0.,-1.12,uOpen);
  return mix(-.52,-1.5,uOpen);
}
float scene(vec3 p,out int id){
  float a=pane(p-vec3(0.,layerY(0),0.),.86,.5);
  float b=pane(p-vec3(0.,layerY(1),0.),.86,.62-.0*uOpen);
  float c=pane(p-vec3(0.,layerY(2),0.),.86,-1.);
  id=0;float d=a;if(b<d){d=b;id=1;}if(c<d){d=c;id=2;}
  return d;
}
vec3 env(vec3 d){
  float l=smoothstep(.55,1.,-d.x)+smoothstep(.6,1.,d.x)*.8;
  float t=smoothstep(.3,1.,d.y);
  return uA*l*1.25+uB*t*.35+uB*.05+uA*pow(max(0.,sin(d.x*9.+d.y*5.)),9.)*.2;
}
vec3 glass(vec2 uv,out float cover){
  vec3 ro=vec3(0.,3.1,5.);vec3 f=normalize(-ro);vec3 r=normalize(cross(f,vec3(0.,1.,0.)));vec3 u=cross(r,f);
  vec3 rd=normalize(f*3.1+uv.x*r+uv.y*u);
  float yaw=.785+sin(uT*.35)*.16+(uPt.x-uC.x)/uRes.x*.35;
  ro.xz*=rot(yaw);rd.xz*=rot(yaw);
  float t=3.2;vec3 sum=vec3(0.);float through=1.;cover=0.;
  for(int h=0;h<3;h++){
    float d=0.;int id=0;bool hit=false;
    for(int i=0;i<34;i++){
      d=scene(ro+rd*t,id);
      if(d<.0025){hit=true;break;}
      t+=d;if(t>9.5)break;
    }
    if(!hit)break;
    vec3 p=ro+rd*t;vec2 e=vec2(.002,0.);int z;
    vec3 n=normalize(vec3(scene(p+e.xyy,z)-scene(p-e.xyy,z),scene(p+e.yxy,z)-scene(p-e.yxy,z),scene(p+e.yyx,z)-scene(p-e.yyx,z)));
    float fr=pow(1.-max(0.,dot(n,-rd)),3.);
    vec3 q=p-vec3(0.,id==0?layerY(0):id==1?layerY(1):layerY(2),0.);
    // rims: light caught where two faces meet
    float rim=0.;vec3 an=abs(n);float top=max(an.x,max(an.y,an.z));
    rim=smoothstep(.995,.78,top);
    float m=max(abs(q.x),abs(q.z));
    float inner=smoothstep(.86,.4,m);
    vec3 col=env(reflect(rd,n))*(.16+.84*fr);
    col+=uB*(.10+.30*smoothstep(-.9,.9,q.x*.7-q.z*.5))*(1.-inner*.45);
    col+=mix(uB,uA,.5+.5*sin(q.x*3.+q.z*4.+float(id)*2.))*rim*1.5;
    col+=uA*pow(max(0.,dot(reflect(rd,n),normalize(vec3(-.5,.8,.4)))),26.)*.9;
    // the bottom pane is lit from below while a question comes in
    col+=uA*uGlow*(id==2?.55:.2)*(1.-m*.5);
    sum+=col*through;cover+=through*.42;through*=.58;
    t+=.22;
  }
  return sum;
}
void main(){
  vec2 px=vec2(gl_FragCoord.x,uRes.y*uD-gl_FragCoord.y)/uD;
  float k=clamp(uRes.x/1440.,.62,1.15);
  float d=abs(px.x-uC.x);
  float yc=uApex-curve(d,k);
  // the beam gives way to the pointer like a taut string
  float pull=clamp(uPt.y-yc,-190.,190.);
  float g=exp(-pow((px.x-uPt.x)/170.,2.));
  yc+=pull*.46*g*exp(-abs(pull)/170.)*uBend*smoothstep(0.,120.,d);
  float s=(px.y-yc)/sqrt(1.+slope(d,k)*slope(d,k));
  vec3 col=uBg;
  float along=smoothstep(uRes.x*.52,0.,d);
  float edge=smoothstep(uRes.x*.5,uRes.x*.36,d)*.0+1.;
  float under=step(0.,s);
  float fall=smoothstep(uApex+50.,uApex-60.,px.y);
  vec3 warm=mix(uB,uA,along*.8);
  float hot=1.+uGlow*.9;
  // light spilling to the outer side of the beam, then its core
  col+=uCol*exp(-s/150.)*under*.62*fall*edge*hot;
  col+=warm*exp(-abs(s)/22.)*(under*.42+.10)*fall*hot;
  col+=warm*exp(-abs(s)/5.)*.62*fall;
  col+=(warm*.6+.4)*exp(-s*s/2.4)*1.05*fall;
  // apex
  float da=length((px-vec2(uC.x,uApex-6.))*vec2(1.,.8));
  col+=uA*exp(-da/34.)*.9*hot+uB*exp(-da/110.)*.34*hot;
  // halo of dots left and right of the ring
  vec2 v=px-uC;float r=length(v);
  vec2 cell=floor(px/7.);vec2 c=fract(px/7.)-.5;
  float dotm=smoothstep(.26,.12,length(c));
  float halo=exp(-pow((r-uR*1.05)/(uR*.62),2.))*pow(abs(v.x)/max(r,1.),1.6);
  float tw=.45+.55*hash(cell)+.25*sin(uT*1.3+hash(cell+3.)*6.28);
  float wide=exp(-r/(uR*1.7))*.5;
  col+=mix(uCol,uA,halo)*dotm*(halo*.95+wide*.34)*tw*step(uR,r)*hot;
  col+=uB*exp(-pow((abs(v.x)-uR)/(uR*.20),2.)-pow(v.y/(uR*.42),2.))*.55*hot;
  col+=uCol*exp(-r/(uR*1.2))*.16;
  if(r<uR){
    col=mix(col,uBg*.6,smoothstep(uR,uR-3.,r)*.86);
    float ca,cb;vec2 g0=vec2(v.x,-v.y)/uR*1.2;vec2 o2=vec2(.23,.27)/uD/uR*1.2;
    vec3 gl=(glass(g0+o2,ca)+glass(g0-o2,cb))*.5;float cover=(ca+cb)*.5;
    col=col*(1.-min(cover,.9))+gl;
  }
  float ring=smoothstep(1.5,.2,abs(r-uR));float side=pow(abs(v.x)/max(r,1.),5.);
  col+=mix(uB*.5,uA*1.2,side)*ring*(.4+side)*hot;
  // the question on its way: from the field up to the ring
  if(uPulse>0.&&uPulse<1.){
    float y0=uFrom,y1=uC.y+uR;float head=mix(y0,y1,uPulse);
    float len=130.*sin(uPulse*3.14)+20.;
    float body=smoothstep(head-2.,head+1.,px.y)*smoothstep(min(head+len,y0),head,px.y);
    float dx=abs(px.x-uC.x);
    col+=(uA*exp(-dx/9.)*.55+vec3(1.)*exp(-dx*dx/3.)*.9)*body;
    float hd=length(px-vec2(uC.x,head));col+=uA*exp(-hd/15.)*1.1;
  }
  col=mix(uBg,col,smoothstep(uRes.y,uRes.y-110.,px.y));
  col=1.-exp(-col*1.25);
  col+=(hash(px+uT)-.5)/220.;
  gl_FragColor=vec4(col,1.);
}`;function Xe(o){let l=Number.parseInt(o.trim().slice(1),16);return[(l>>16&255)/255,(l>>8&255)/255,(l&255)/255]}function ye({phase:o,onArrive:l}){let f=b(null),[n,g]=h(!1),p=b(o);p.current=o;let S=b(l);S.current=l;let P=b(()=>{});return v(()=>{let c=f.current,m=c?.closest("section");if(!c||!m)return;let a=c.getContext("webgl",{alpha:!1,antialias:!1});if(!a){g(!0);return}let k=a.createProgram();for(let[i,I]of[[a.VERTEX_SHADER,We],[a.FRAGMENT_SHADER,Ne]]){let C=a.createShader(i);if(!C||!k)return;a.shaderSource(C,I),a.compileShader(C),a.attachShader(k,C)}if(a.linkProgram(k),!a.getProgramParameter(k,a.LINK_STATUS)){g(!0);return}a.useProgram(k),a.bindBuffer(a.ARRAY_BUFFER,a.createBuffer()),a.bufferData(a.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),a.STATIC_DRAW),a.enableVertexAttribArray(0),a.bindAttribLocation(k,0,"p"),a.vertexAttribPointer(a.getAttribLocation(k,"p"),2,a.FLOAT,!1,0,0);let F=i=>a.getUniformLocation(k,i),t=Object.fromEntries("uRes uPt uC uD uT uR uApex uBend uPulse uOpen uFrom uGlow uA uB uCol uBg".split(" ").map(i=>[i,F(i)])),x=getComputedStyle(c);for(let[i,I]of[["uA","--beam-hot"],["uB","--beam"],["uCol","--beam-deep"],["uBg","--page-bg"]])a.uniform3fv(t[i],Xe(x.getPropertyValue(I)));let w=matchMedia("(prefers-reduced-motion: reduce)"),s={x:0,y:0,tx:0,ty:0,bend:0,hover:0},A=0,d=0,L=3,B=0,D=0,W=0,T=0,Q=!0,R=1,N=0,X=0,j=0,oe=()=>{let i=m.getBoundingClientRect(),I=m.querySelector("[data-ring]")?.getBoundingClientRect(),C=m.querySelector("form")?.getBoundingClientRect();!I||!C||(R=[Math.min(devicePixelRatio||1,1.5),.75,.5][N],c.width=Math.round(i.width*R),c.height=Math.round(i.height*R),a.viewport(0,0,c.width,c.height),a.uniform1f(t.uD,R),a.uniform2f(t.uRes,i.width,c.height/R),a.uniform2f(t.uC,I.left-i.left+I.width/2,I.top-i.top+I.height/2),a.uniform1f(t.uR,I.width/2),a.uniform1f(t.uApex,i.height-150),a.uniform1f(t.uFrom,C.top-i.top+4),s.x||(s.x=s.tx=i.width/2),K())},ue=i=>{A=0;let I=i-d,C=Math.min(.05,I/1e3||.016);I<1500&&(X++,j+=I),X===14&&(j/X>42&&N<2&&(N++,oe()),X=j=0),d=i;let M=w.matches;M||(L+=C);let fe=p.current;fe===1?(B=M?1:Math.min(1,B+C/.85),B>=1&&(p.current=2,T=M?.3:1.5,S.current())):B=0;let q=p.current===2?1:0;if(M)D=q,T=q*.3;else{W+=((q-D)*70-W*12.5)*C,D+=W*C,T+=((fe===1?.55:q*.22)-T)*(1-Math.exp(-C*3.4));let ie=1-Math.exp(-C*9);s.x+=(s.tx-s.x)*ie,s.y+=(s.ty-s.y)*ie,s.bend+=(s.hover-s.bend)*(1-Math.exp(-C*6))}a.uniform1f(t.uT,L),a.uniform2f(t.uPt,s.x,s.y),a.uniform1f(t.uBend,M?0:s.bend),a.uniform1f(t.uPulse,M?0:B*B*(3-2*B)),a.uniform1f(t.uOpen,D),a.uniform1f(t.uGlow,T),a.drawArrays(a.TRIANGLES,0,3);let De=p.current===1||Math.abs(q-D)>.004||Math.abs(W)>.01;!M&&Q&&(N<2||De)&&(A=requestAnimationFrame(ue))},K=()=>{A||(A=requestAnimationFrame(ue))};P.current=K;let le=i=>{let I=m.getBoundingClientRect();s.tx=i.clientX-I.left,s.ty=i.clientY-I.top,K(),s.hover=i.pointerType==="touch"?.7:1},de=()=>{s.hover=0};m.addEventListener("pointermove",le),m.addEventListener("pointerleave",de);let re=new ResizeObserver(oe);re.observe(m);let se=new IntersectionObserver(([i])=>{Q=i.isIntersecting,Q&&K()});return se.observe(c),()=>{cancelAnimationFrame(A),m.removeEventListener("pointermove",le),m.removeEventListener("pointerleave",de),re.disconnect(),se.disconnect()}},[]),v(()=>{n&&o===1&&S.current(),P.current()},[o,n]),e.createElement("div",{className:u.light,"data-plain":n,"aria-hidden":"true"},e.createElement("canvas",{ref:f}))}var Ae=[["Your day","#day"],["What it does","#abilities"],["Price","#price"]];function Be(){return e.createElement("svg",{viewBox:"0 0 32 32","aria-hidden":"true"},e.createElement("path",{d:"M16 3 29 10 16 17 3 10z"}),e.createElement("path",{d:"m3 16 13 7 13-7M3 22l13 7 13-7"}))}var Ke=[e.createElement("path",{key:"a",d:"M5 27V15M12 27V9M19 27V19M26 27V5M33 27V13"}),e.createElement("path",{key:"b",d:"M4 11c5-8 9 8 15 0s10 8 15 0M4 23c5-8 9 8 15 0s10 8 15 0"}),e.createElement("path",{key:"c",d:"M4 17h11M23 17h11M19 13.500a3.500 3.500 0 1 1 0 7 3.500 3.500 0 0 1 0-7z"})];function Me(){let[o,l]=h(0),[f,n]=h(""),[g,p]=h(""),[S,P]=h(""),[c,m]=h(!1),[a,k]=h(!1),[F,t]=h(!1),x=b(null),w=b(null);v(()=>{if(!c)return;let d=L=>{L.key==="Escape"&&(m(!1),x.current?.focus())};return addEventListener("keydown",d),()=>removeEventListener("keydown",d)},[c]);let s=d=>{d.trim()&&(p(d.trim()),P(ee.find(L=>L.hit.test(d))?.a??Ce),n(""),l(1))},A=ne(()=>l(2),[]);return e.createElement("div",{className:u.page},e.createElement("header",{className:u.header},e.createElement("a",{href:"#top",className:`${u.pill} ${u.logo}`},e.createElement(Be,null),"Oriel"),e.createElement("nav",{className:`${u.pill} ${u.nav}`,id:"oriel-nav","aria-label":"Main","data-open":c},Ae.map(([d,L])=>e.createElement("a",{key:L,href:L,onClick:()=>m(!1)},d))),e.createElement("a",{href:"#start",className:u.gold},"Start free"),e.createElement("button",{type:"button",ref:x,className:u.burger,"aria-expanded":c,"aria-controls":"oriel-nav","aria-label":c?"Close menu":"Open menu",onClick:()=>m(!c)},c?e.createElement(E,{"aria-hidden":"true"}):e.createElement(_,{"aria-hidden":"true"}))),e.createElement("main",null,e.createElement("section",{className:u.hero,id:"top"},e.createElement(ye,{phase:o,onArrive:A}),e.createElement("div",{className:u.ring,"data-ring":!0,"data-open":o===2},e.createElement("p",{"aria-live":"polite"},o===2?S:"")),e.createElement("h1",null,"Ask it ",e.createElement("em",null,"once"),", then",e.createElement("br",null),"get on with your day"),e.createElement("p",{className:u.lead},"Oriel keeps your calendar, notes and errands in one head, so yours can be somewhere else."),e.createElement("form",{className:u.ask,onSubmit:d=>{d.preventDefault(),s(f)}},e.createElement("label",{htmlFor:"oriel-ask",className:u.sr},"Ask Oriel about your day"),e.createElement("input",{id:"oriel-ask",ref:w,value:f,maxLength:90,autoComplete:"off",onChange:d=>{n(d.target.value),o===2&&l(0)},placeholder:g&&o?g:"Ask about your day"}),e.createElement("button",{type:"submit","aria-label":"Ask"},e.createElement(U,{"aria-hidden":"true"}))),e.createElement("div",{className:u.tries},ee.map(d=>e.createElement("button",{type:"button",key:d.q,"aria-pressed":o>0&&g===d.q,onClick:()=>s(d.q)},d.q)))),e.createElement("section",{className:u.meet,id:"day"},e.createElement("h2",null,"Throw everything in.",e.createElement("br",null),"It comes back as a Thursday."),e.createElement(be,null)),e.createElement("section",{className:u.abilities,id:"abilities"},e.createElement("h2",{className:u.sr},"What it does"),we.map((d,L)=>e.createElement("article",{key:d.title},e.createElement("svg",{viewBox:"0 0 38 34","aria-hidden":"true"},Ke[L]),e.createElement("h3",null,d.title),e.createElement("p",null,d.text)))),e.createElement("section",{className:u.price,id:"price"},e.createElement("h2",null,"One price, no tiers"),e.createElement("div",{className:u.sum},e.createElement("p",null,e.createElement("strong",null,"\u20AC",a?"7":"9")," a month"),e.createElement("fieldset",{className:u.terms},e.createElement("legend",{className:u.sr},"How you pay"),["Monthly","Yearly"].map((d,L)=>e.createElement("label",{key:d},e.createElement("input",{type:"radio",name:"oriel-term",checked:a===!!L,onChange:()=>k(!!L)}),e.createElement("span",null,d))))),e.createElement("p",{className:u.terms2},a?"\u20AC84, paid once a year.":"Stop in any month."," The first thirty days are free, without a card. Your notes stay on your own devices, and we never train on them."))),e.createElement("footer",{className:u.footer},e.createElement("section",{className:u.start,id:"start"},e.createElement("h2",null,"Give it tomorrow"),F?e.createElement("p",{role:"status",className:u.joined},"Check your inbox. Your first morning summary comes at 7:00."):e.createElement("form",{className:u.ask,onSubmit:d=>{d.preventDefault(),t(!0)}},e.createElement("label",{htmlFor:"oriel-mail",className:u.sr},"Email"),e.createElement("input",{id:"oriel-mail",type:"email",required:!0,autoComplete:"email",placeholder:"ayoub.office.services@gmail.com"}),e.createElement("button",{type:"submit",className:u.wideGo},"Start free"))),e.createElement("div",{className:u.foot},e.createElement("a",{href:"#top",className:u.logo},e.createElement(Be,null),"Oriel"),e.createElement("nav",{"aria-label":"Footer"},Ae.map(([d,L])=>e.createElement("a",{key:L,href:L},d)),e.createElement("a",{href:"mailto:ayoub.office.services@gmail.com"},"ayoub.office.services@gmail.com")),e.createElement("p",null,"Oriel Labs, Westerstraat 118, Amsterdam"))))}var Ze=Le({subsets:["latin"],variable:"--font-oriel"});function z(){return e.createElement("div",{className:`${u.root} ${Ze.variable}`},e.createElement(Me,null))}var te=o=>typeof o=="function"||o&&typeof o=="object"&&o.$$typeof,ve=void 0,Fe=te(z)?z:te(ve)?ve:Object.values(V).find(te),Y=document.getElementById("root");Y&&Fe?pe(Y).render(e.createElement(Fe)):Y&&(Y.textContent="Template failed to load.");})();
