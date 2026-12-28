(()=>{var Ee=Object.defineProperty;var ze=(u,s)=>{for(var i in s)Ee(u,i,{get:s[i],enumerable:!0})};var f=window.React,d=f,ue=f.useState,N=f.useRef,Se=f.useEffect,oa=f.useCallback,ua=f.useMemo,la=f.useLayoutEffect,da=f.useContext,ra=f.createContext,sa=f.memo,fa=f.useId,ia=f.Fragment,na=f.useReducer,ca=f.useImperativeHandle,le=f.forwardRef,pa=f.useSyncExternalStore,ma=f.useTransition,La=f.useDeferredValue,xa=f.useDebugValue,K=f.createElement,Ia=f.cloneElement,ha=f.isValidElement,Ca=f.Children,ga=f.StrictMode,Sa=f.Suspense,wa=f.Profiler,ka=f.startTransition,Pa=f.version,Aa=f.Component,va=f.PureComponent,ba=f.lazy;var we=window.ReactDOM,ke=we.createRoot,Ba=we.hydrateRoot;var Q={};ze(Q,{default:()=>Y});var Pe={};function Ae(u){return String(u).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function Ve(u){return u.replace(/_/g," ")}function We(u,s){s=s||{};let i=Ve(u),p="cf-f-"+Ae(i),e='"'+i+'", sans-serif',L="";if(s.variable&&(L="cf-v-"+Ae(s.variable.replace(/^--/,"")),!Pe[L]&&typeof document<"u")){Pe[L]=1;let A=document.createElement("style");A.textContent="."+L+"{"+s.variable+":"+e+";}",document.head.appendChild(A)}return{className:p,variable:L,style:{fontFamily:e}}}var ve=u=>We("Figtree",u);var m={root:"o",nav:"i",brand:"s",hire:"p",head:"t",form:"e",status:"f",stage:"l",canvas:"d",row:"n",figure:"a",tag:"r",letter:"c",words:"h",stamp:"x",srOnly:"g"};var be=u=>u.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),Ne=u=>u.replace(/^([A-Z])|[\s-_]+(\w)/g,(s,i,p)=>p?p.toUpperCase():i.toLowerCase()),me=u=>{let s=Ne(u);return s.charAt(0).toUpperCase()+s.slice(1)},de=(...u)=>u.filter((s,i,p)=>!!s&&s.trim()!==""&&p.indexOf(s)===i).join(" ").trim();var Me={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var Be=le(({color:u="currentColor",size:s=24,strokeWidth:i=2,absoluteStrokeWidth:p,className:e="",children:L,iconNode:A,...T},M)=>K("svg",{ref:M,...Me,width:s,height:s,stroke:u,strokeWidth:p?Number(i)*24/Number(s):i,className:de("lucide",e),...T},[...A.map(([U,B])=>K(U,B)),...Array.isArray(L)?L:[L]]));var ye=(u,s)=>{let i=le(({className:p,...e},L)=>K(Be,{ref:L,iconNode:s,className:de(`lucide-${be(me(u))}`,`lucide-${u}`,p),...e}));return i.displayName=me(u),i};var Ke=[["path",{d:"m5 12 7-7 7 7",key:"hav0vg"}],["path",{d:"M12 19V5",key:"x0mq9r"}]],Z=ye("arrow-up",Ke);var J={side:1.75,up:3.05,down:.42},Ze=`#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`,Je=[`#define FACE vec4(.27,1.17,.09,.118)
   #define MOUTH .118
   #define ARM vec3(.98,.98,.05)
   #define FOOT .44
   #define TALL 2.1
   float body(vec3 p){return rbox(p-vec3(0,.86,0),vec3(1.04,.7,.74),.61);}
   vec2 extra(vec3 p,float b){vec3 q=p-vec3(.14,1.5,.0);q.xy*=turn(-.13);q.yz*=turn(.1);
    float c=smax(ell(q-vec3(0,.12,0),vec3(.52,.4,.5)),-q.y,.08);
    c=smin(c,ell(q-vec3(0,.33,.02),vec3(.58,.19,.55)),.09);
    vec3 w=q-vec3(0,.03,.38);w.yz*=turn(.42);
    float v=smax(ell(w,vec3(.44,.055,.36)),-(q.z-.2),.04);
    float r=smax(length(vec2(length(q.xz*vec2(.96,1.))-.485,q.y-.1))-.062,-1.,.01);
    vec2 a=vec2(smin(c,v,.03),3.);return r<a.x?vec2(r,4.):a;}`,`#define FACE vec4(.19,2.12,.08,.11)
   #define MOUTH .118
   #define ARM vec3(.66,1.3,.05)
   #define FOOT .32
   #define TALL 2.85
   float body(vec3 p){return cone(p-vec3(0,.82,0),.76,.57,1.4);}
   vec2 extra(vec3 p,float b){float y=p.y-1.63+.05*p.x-.05*sin(p.x*3.);
    float s=length(vec2(max(b+.02,0.),y*.86))-.15;
    vec3 q=p-vec3(.34,1.3,.66);q.xy*=turn(.13);q.yz*=turn(.1);
    float t=rbox(q,vec3(.135,.4,.055),.05);
    float f=smin(s,t,.05);
    float m=abs(q.y+.28)<.045&&t<.03?4.:3.;return vec2(f,m);}`,`#define FACE vec4(.24,1.2,.088,.116)
   #define MOUTH .118
   #define ARM vec3(.8,1.0,.05)
   #define FOOT .4
   #define TALL 2.65
   float body(vec3 p){p.xy*=turn(.035);return rbox(p-vec3(0,1.,0),vec3(.86,.83,.72),.43);}
   vec2 extra(vec3 p,float b){vec3 q=p-vec3(.5,1.72,.1);q.xy*=turn(-.32);q.y=-q.y;
    float c=max(length(q.xz)-.075,abs(q.y)-.42)-.012;
    float t=max(length(q.xz)-.086*clamp((q.y+.68)/.25,0.,1.),abs(q.y+.55)-.13);
    float e=max(length(q.xz)-.08,abs(q.y-.47)-.06)-.015;
    vec2 a=vec2(c,3.);float m=min(t,e);return m<a.x?vec2(m*.8,q.y<-.585?5.:4.):a;}`,`#define FACE vec4(.25,1.12,.09,.12)
   #define MOUTH .118
   #define ARM vec3(.84,.98,.05)
   #define FOOT .37
   #define TALL 2.6
   float body(vec3 p){return ell(p-vec3(0,.98,0),vec3(.93,.89,.84));}
   float leaf(vec3 q,float s){q.x*=s;q-=vec3(.31,.16,0.);q.xy*=turn(-.5);q.y+=.55*q.x*q.x-.03;
    float w=.17*(1.-.5*smoothstep(-.05,.36,q.x));q.z-=.25*q.y;return ell(q,vec3(.36,w,.05))*.62;}
   vec2 extra(vec3 p,float b){float s=cap(p,vec3(0,1.75,0),vec3(.03,2.12,0),.045);
    float l=min(leaf(p-vec3(.03,2.1,0),1.),leaf(p-vec3(.03,2.08,.02),-1.));
    float f=smin(s,l,.05);return vec2(f,3.);}`,`#define FACE vec4(.215,1.36,.07,.094)
   #define MOUTH .235
   #define ARM vec3(.74,.92,.05)
   #define FOOT .38
   #define TALL 2.55
   float body(vec3 p){return cone(p-vec3(0,.88,0),.86,.25,1.36);}
   vec2 extra(vec3 p,float b){if(p.z<0.)return vec2(9.,3.);
    vec2 l=vec2(p.x-look.x*.1,p.y-FACE.y-look.y*.07);vec2 q=vec2(abs(l.x)-FACE.x,l.y);
    float r=abs(length(q)-.185)-.004;
    float g=max(abs(l.x)-.05,abs(l.y-.05)-.004);
    float d=length(vec2(max(min(r,g),0.),b-.03))-.026;return vec2(d,3.);}`],Ye=`#version 300 es
precision highp float;out vec4 paper;
/* Always 0. Loops that start here stay loops, which keeps compiling quick. */
uniform int zero;
uniform vec2 origin;uniform float unit;uniform vec4 look;uniform vec4 move;uniform vec2 arms;
uniform vec3 c1,c2,c3,ink;
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float ell(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,.001);}
float rbox(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cap(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float cone(vec3 p,float r1,float r2,float h){float b=(r1-r2)/h,a=sqrt(1.-b*b);vec2 q=vec2(length(p.xz),p.y);
 float k=dot(q,vec2(-b,a));if(k<0.)return length(q)-r1;if(k>a*h)return length(q-vec2(0.,h))-r2;return dot(q,vec2(a,b))-r1;}
`,Qe=`
float hash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float grain(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1)),f.x),f.y),f.z);}
/* Bends the space around the body: hop, squash, breath, lean, and a turn that grows upwards. */
vec3 pose(vec3 p){p.y-=move.z;float s=move.y;p.y/=s;p.xz*=sqrt(s);
 float up=max(p.y,0.);p.x-=move.x*(up*.05+up*up*.05);p.z+=look.y*.03*up*up;
 p.xz*=turn(look.x*.42*smoothstep(-.2,1.4,p.y));p.xz/=1.+move.w*smoothstep(.1,.8,p.y)*.018;return p;}
vec2 eyeAt(vec3 p){return vec2(abs(p.x-look.x*.1)-FACE.x,p.y-FACE.y-look.y*.07);}
vec2 map(vec3 w){
 vec3 p=pose(w);
 float b=body(p);
 float d=b;
 vec3 g=w;g.y-=move.z;g.x=abs(g.x);
 d=smin(d,ell(g-vec3(FOOT,.13,.16),vec3(.27,.15,.36)),.05);
 float side=sign(p.x);vec3 q=vec3(abs(p.x),p.yz);
 vec3 hand=ARM+vec3(.13,-.42,.14);
 hand=mix(hand,vec3(.6,.47,.88),arms.x);
 hand=mix(hand,ARM+vec3(.42,.42,.25),side>0.?arms.y:arms.y*.35);
 vec3 elbow=mix(ARM,hand,.5)+vec3(.07+.16*arms.x,0.,.05);
 float arm=smin(cap(q,ARM,elbow,.16),cap(q,elbow,hand,.175),.12);
 d=smin(d,arm,.045);
 vec2 r=vec2(d,1.);
 if(p.z>0.){vec2 e=eyeAt(p);e.y/=max(look.z,.12);
  float k=(length(e/FACE.zw)-1.)*FACE.z;k=max(k,(abs(e.y)-FACE.w)*look.z);
  float eye=smax(k*.8,abs(b)-.034,.035);if(eye<r.x)r=vec2(eye,2.);}
 vec2 x=extra(p,b);if(x.x<r.x)r=x;
 return r;}
vec3 bend(vec3 p){vec3 n=vec3(0.);
 for(int i=zero;i<4;i++){vec3 e=.5773*(2.*vec3((((i+3)>>1)&1),((i>>1)&1),(i&1))-1.);n+=e*map(p+.0024*e).x;}
 return normalize(n);}
vec3 paint(vec3 p,float id,vec3 rd){
 vec3 n=bend(p);vec3 q=pose(p);
 vec3 base=id<1.5?c1:id<2.5?ink:id<3.5?c2:id<4.5?c3:ink;
 float eye=id>1.5&&id<2.5?1.:0.;
 if(eye<.5){vec3 s=q*46.;float g=grain(s);
  n=normalize(n+(vec3(g,fract(g*7.3),fract(g*3.1+.4))-.5)*.05);
  base*=.985+.05*(grain(q*7.)-.5)+.05*(g-.5);}
 if(id<1.5&&q.z>0.){vec2 m=vec2(q.x-look.x*.1,q.y-FACE.y-look.y*.07+MOUTH);
  float a=abs(length(m-vec2(0.,.045))-.062)-.0105;a=max(a,m.y+.0-.022);
  base=mix(base,base*.32,smoothstep(.009,-.004,a));
  vec2 h=vec2(abs(q.x-look.x*.1)-FACE.x-.13,m.y-.03);
  base=mix(base,mix(base,vec3(.93,.34,.26),.3),exp(-dot(h,h)*90.)*.6);}
 vec3 l=normalize(vec3(-.52,.86,.62));
 float sh=1.;float t=.07;
 for(int i=zero;i<9;i++){float d=map(p+l*t).x;sh=min(sh,.5+.5*d/(.17*t));if(sh<0.)break;t+=clamp(d,.06,.24);}
 sh=clamp(sh,0.,1.);sh=sh*sh*(3.-2.*sh);
 float ao=0.;for(int i=zero+1;i<4;i++){float h=.085*float(i);ao+=(h-map(p+n*h).x)/float(i);}
 ao=clamp(1.-ao*2.1,0.,1.);
 float wrap=clamp((dot(n,l)+.42)/1.42,0.,1.);
 float key=wrap*wrap*mix(.42,1.,sh);
 float sky=.5+.5*n.y;
 float floorLight=clamp(.55-.55*n.y,0.,1.)*exp(-max(p.y,0.)*.85);
 vec3 lit=vec3(1.05,1.02,.97)*key*.92+vec3(.86,.92,1.)*(.24+.2*sky)*mix(.45,1.,ao)+vec3(1.,.98,.95)*floorLight*.3*ao;
 vec3 c=base*lit;
 /* light that travels through the clay: shade keeps its colour */
 c+=base*base*(1.-key)*.2*mix(.6,1.,ao);
 float rim=pow(1.-max(dot(n,-rd),0.),3.);
 c+=mix(base,vec3(1.),.45)*rim*.2*sky;
 if(eye>.5){c=ink*(.6+.8*sky);
  vec2 e=vec2(q.x-look.x*.1,q.y-FACE.y-look.y*.07);e.x-=e.x>0.?FACE.x:-FACE.x;
  float open=smoothstep(.4,.9,look.z);
  c+=open*smoothstep(.026,.014,length(e-FACE.zw*vec2(-.3,.38)));
  c+=open*.35*smoothstep(.016,.006,length(e-FACE.zw*vec2(.32,-.4)));}
 return c;}
void main(){
 vec2 uv=(gl_FragCoord.xy-origin)/unit;
 float a=.105;vec3 mid=vec3(0.,1.2,0.);
 mat2 tilt=turn(-a);
 vec3 o=vec3(0.,0.,12.),e=vec3(uv.x,uv.y-1.2,0.);
 o.yz=vec2(o.y*cos(a)+o.z*sin(a),o.z*cos(a)-o.y*sin(a));
 e.yz=vec2(e.y*cos(a)+e.z*sin(a),e.z*cos(a)-e.y*sin(a));
 vec3 ro=mid+o,rd=normalize(mid+e-ro);
 vec4 col=vec4(0.);
 /* floor: a soft shadow, a little of the body's colour in it */
 float tf=-ro.y/rd.y;vec3 f=ro+rd*tf;
 if(f.z>-2.6&&f.z<3.){float d=max(map(f+vec3(-.1,.03,.06)).x,0.);
  float s=.42*exp(-d*7.)+.12*exp(-d*2.8);
  s*=smoothstep(1.5,.85,abs(uv.x));s*=smoothstep(-.42,-.1,uv.y)/(1.+move.z*3.5);
  vec3 tint=mix(vec3(.2,.19,.22),c1*.55,.4);col=vec4(tint*s,s);}
 /* body */
 vec3 half3=vec3(1.75,(TALL*max(move.y,1.)+.06)*.5,1.3);vec3 c0=vec3(0.,half3.y+move.z,0.);
 vec3 inv=1./rd,n0=inv*(ro-c0),k=abs(inv)*half3;vec3 t1=-n0-k,t2=-n0+k;
 float tn=max(max(t1.x,t1.y),t1.z),tx=min(min(t2.x,t2.y),t2.z);
 if(tn<tx){float t=tn,near=9.,at=tn;vec2 h=vec2(1.);bool hit=false;
  for(int i=zero;i<60;i++){h=map(ro+rd*t);if(h.x<near){near=h.x;at=t;}
   if(h.x<.0016){hit=true;break;}t+=h.x*.86;if(t>tx)break;}
  float cover=hit?1.:clamp(1.-near*unit*.9,0.,1.);
  if(cover>.01){vec3 p=ro+rd*(hit?t:at);vec3 c=paint(p,map(p).y,rd);
   c=c/(1.+max(c-.8,0.)*.55);c=pow(clamp(c,0.,1.),vec3(.4545));
   col=vec4(c*cover,cover)+col*(1.-cover);}}
 paper=col;}`;function Fe(u){let s=u.trim().replace("#",""),i=p=>(Number.parseInt(s.slice(p,p+2),16)/255)**2.2;return[i(0),i(2),i(4)]}function De(u,s,i,p){let e=u.getContext("webgl2",{premultipliedAlpha:!0,antialias:!1});if(!e)return()=>{};let L=e.getExtension("KHR_parallel_shader_compile"),A=Je.map(B=>{let l=e.createProgram();for(let[w,n]of[[e.VERTEX_SHADER,Ze],[e.FRAGMENT_SHADER,Ye+B+Qe]]){let I=e.createShader(w);I&&(e.shaderSource(I,n),e.compileShader(I),e.attachShader(l,I))}return e.bindAttribLocation(l,0,"p"),e.linkProgram(l),l}),T=()=>{if(A.some(l=>!e.getProgramParameter(l,e.LINK_STATUS)))return;let B=A.map((l,w)=>{e.useProgram(l);let n=I=>e.getUniformLocation(l,I);return e.uniform1i(n("zero"),0),e.uniform3fv(n("c1"),s[w].body),e.uniform3fv(n("c2"),s[w].prop),e.uniform3fv(n("c3"),s[w].trim),e.uniform3fv(n("ink"),i),{program:l,origin:n("origin"),unit:n("unit"),look:n("look"),move:n("move"),arms:n("arms")}});e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.enable(e.BLEND),e.enable(e.SCISSOR_TEST),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),p((l,w,n)=>{e.viewport(0,0,u.width,u.height),e.scissor(0,0,u.width,u.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),B.forEach((I,F)=>{let O=l[F],C=w[F];if(!O||!C)return;let D=O.unit*n,v=O.x*n,h=u.height-O.floor*n;e.scissor(Math.floor(v-J.side*D),Math.floor(h-J.down*D),Math.ceil(J.side*2*D),Math.ceil((J.up+J.down+Math.max(0,C.hop)+.2)*D)),e.useProgram(I.program),e.uniform2f(I.origin,v,h),e.uniform1f(I.unit,D),e.uniform4f(I.look,C.lookX,C.lookY,C.lid,0),e.uniform4f(I.move,C.lean,C.squash,C.hop,C.breath),e.uniform2f(I.arms,C.hold,C.wave),e.drawArrays(e.TRIANGLES,0,3)})})},M,U=()=>{L&&A.some(l=>!e.getProgramParameter(l,L.COMPLETION_STATUS_KHR))?M=setTimeout(U,60):T()};return M=setTimeout(U,60),()=>clearTimeout(M)}var b=[{id:"rusk",name:"Rusk",job:"sorts",height:1.85},{id:"dune",name:"Dune",job:"remembers",height:2.8},{id:"kobb",name:"Kobb",job:"answers",height:1.85},{id:"fern",name:"Fern",job:"books",height:2.4},{id:"pip",name:"Pip",job:"checks",height:2.5}];var Re=.46,je=.45,$e=.85,ea=u=>({lookX:0,lookY:0,lean:0,squash:1,hop:0,lid:1,hold:u===0?1:0,wave:0,breath:0,speed:{lookX:0,lookY:0,lean:0,squash:0,hop:0},nextBlink:1.4+u*.83,blink:-1,holds:u===0,waveUntil:0});function qe(){let u=N(null),s=N(null),i=N(null),p=N({hop:l=>{},pass:()=>{},finish:()=>{}}),[e,L]=ue(""),[A,T]=ue(!1),[M,U]=ue(!1);Se(()=>{let l=u.current,w=s.current,n=i.current;if(!l||!w||!n)return;let I=getComputedStyle(l),F=t=>Fe(I.getPropertyValue(t)),O=b.map(({id:t})=>({body:F(`--sec-${t}`),prop:F(`--sec-${t}-prop`),trim:F(`--sec-${t}-trim`)})),C,D=De(l,O,F("--sec-eye"),t=>{C=t,ce(),U(!0)}),v=matchMedia("(prefers-reduced-motion: reduce)"),h=b.map((t,r)=>ea(r)),R=[],j=1,xe=80,se=1,$=0,z=0,c=0,V=0,fe=!0,W=3,ie=!1,q={x:0,y:0,until:0},a={at:0,to:0,t:1,way:1,rush:!1,landed:0},Ie=()=>{let t=l.getBoundingClientRect();xe=n.offsetHeight,R=[...w.querySelectorAll("[data-figure]")].map(g=>{let o=g.getBoundingClientRect();return{x:o.left-t.left+o.width/2,floor:o.bottom-t.top,unit:Number.parseFloat(getComputedStyle(g).getPropertyValue("--unit-px"))||o.width/2.2}}),j=Math.min(2,Math.max(1.25,devicePixelRatio))*se;let r=Math.round(t.width*j),k=Math.round(t.height*j);(l.width!==r||l.height!==k)&&(l.width=r,l.height=k)},Oe=()=>{let t=R[a.at],r=R[a.to];if(!t||!r)return;let k=a.t,g=h[a.at],o=h[a.to],x=k<1?k*(.72+.28*k):1,S=Math.min(je*t.unit,$e*t.unit-xe/2),y=t.floor-S-g.hop*t.unit,H=r.floor-S-o.hop*r.unit,pe=t.x+g.lean*3+(r.x+o.lean*3-t.x-g.lean*3)*x,ge=a.at===a.to?0:Math.sin(Math.PI*k)*t.unit*1.5,_=y+(H-y)*x-ge,oe=a.at===a.to?0:Math.sin(Math.PI*2*k)*-13*a.way;n.style.transform=`translate3d(${pe}px, ${_}px, 0) translate(-50%, -50%) rotate(${oe+g.lean*5-3}deg)`,n.style.setProperty("--fly",String(Math.sin(Math.PI*Math.min(1,k))))},ee=t=>{a.way=Math.sign(t-a.at)||1,a.to=t,a.t=0;let r=h[a.at];r.holds=!1,r.waveUntil=c+.3,r.speed.squash+=1.6,r.speed.hop=Math.max(r.speed.hop,1.9),W=c+2},He=t=>{if(c+=t,a.t<1){a.t=Math.min(1,a.t+t/(a.rush?Re*.68:Re));let o=h[a.to];a.t>.42&&(o.holds=!0),a.t===1&&(a.at=a.to,o.speed.squash-=2.6,a.rush&&a.at<b.length-1?ee(a.at+1):a.rush&&(a.rush=!1,h.forEach((x,S)=>{setTimeout(()=>{x.speed.hop=3.6,x.waveUntil=c+.7},S*85)}),W=c+3))}let r=l.getBoundingClientRect(),k=c<q.until,g=(R[a.at]?.x??0)*(1-a.t)+(R[a.to]?.x??0)*a.t;h.forEach((o,x)=>{let S=R[x];if(!S)return;let y=0,H=0,pe=S.floor-b[x].height*.62*S.unit;if((a.t<1||c<a.landed)&&!(a.at===x&&a.t===1))y=Math.max(-1,Math.min(1,(g-S.x)/(S.unit*2.4))),H=.1;else if(k){let P=(q.x-r.left-S.x)/S.unit,G=(pe-(q.y-r.top))/S.unit,E=Math.hypot(P,G,2.1);y=P/E*1.05,H=G/E*1.05}else y=Math.sin(Math.floor(c*.45+x*.37)*2.4+x*1.7)*.5,H=Math.sin(Math.floor(c*.45+x*.37)*1.3+x)*.2;let _=(P,G,E,Ge)=>{o.speed[P]+=((G-o[P])*E-o.speed[P]*Ge)*t,o[P]+=o.speed[P]*t};_("lookX",y,120,17),_("lookY",H,120,17),_("lean",y*(b[x].height>2.4?.5:.75),60,9.5),_("squash",1,230,11),(o.hop>0||o.speed.hop>0)&&(o.hop+=o.speed.hop*t,o.speed.hop-=17*t,o.hop<=0&&(o.hop=0,o.speed.squash+=o.speed.hop*.62,o.speed.hop=0)),o.squash=Math.max(.68,Math.min(1.28,o.squash));let oe=(P,G,E)=>P+(G-P)*(1-Math.exp(-t*E));o.hold=oe(o.hold,o.holds?1:0,15),o.wave=oe(o.wave,c<o.waveUntil?1:0,14),o.breath=Math.sin(c*1.7+x*1.25),c>o.nextBlink&&(o.blink=0,o.nextBlink=c+2.3+(x*1.37+c*.77)%2.6),o.blink>=0&&(o.blink+=t/.17,o.lid=o.blink>=1?1:Math.max(.06,Math.abs(1-2*o.blink)),o.blink>=1&&(o.blink=-1))})},ae=()=>{C?.(R,h,j),Oe()},_e=t=>{$=0;let r=z?(t-z)/1e3:.016;z=t,ie=c>W&&c>q.until-3.2&&!ie;let g=Math.min(.05,r);for(;g>0;){let o=Math.min(g,.011111111111111112);He(o),g-=o}ie||ae(),V=r>.024&&r<.2?V+1:Math.max(0,V-.5),V>14&&se>.5&&(se*=.8,V=0,Ie()),ne()},ne=()=>{$||!fe||document.hidden||v.matches||($=requestAnimationFrame(_e))},ce=()=>{Ie(),ae(),z=0,ne()};p.current={hop(t){let r=h[t];v.matches||r.hop>.25||(r.speed.squash-=3.4,W=c+2,setTimeout(()=>{r.speed.squash+=4.6,r.speed.hop=4.7,r.holds||(r.waveUntil=c+.55)},85))},pass(){if(a.landed=c+1.1,a.t<1)return;let t=a.at+a.way,r=t<0||t>=b.length?a.at-a.way:t;v.matches?(h[a.at].hold=0,a.way=Math.sign(r-a.at),a.at=r,a.to=r,h[r].hold=1,ae()):ee(r)},finish(){let t=b.length-1;if(v.matches){h[a.at].hold=0,h[t].hold=1,a.at=t,a.to=t,ae();return}a.rush=!0,a.landed=c+3,W=c+5,a.t===1&&(a.at===t?ee(t):ee(a.at+1))}};let te=t=>{q.x=t.clientX,q.y=t.clientY,q.until=c+5},X=()=>{z=0,ne()},he=new ResizeObserver(ce);he.observe(l);let Ce=new IntersectionObserver(([t])=>{fe=t.isIntersecting,X()});return Ce.observe(l),window.addEventListener("pointermove",te,{passive:!0}),window.addEventListener("pointerdown",te,{passive:!0}),document.addEventListener("visibilitychange",X),v.addEventListener("change",X),ce(),n.dataset.placed="true",()=>{D(),cancelAnimationFrame($),fe=!1,he.disconnect(),Ce.disconnect(),window.removeEventListener("pointermove",te),window.removeEventListener("pointerdown",te),document.removeEventListener("visibilitychange",X),v.removeEventListener("change",X)}},[]);function B(l){l.preventDefault(),e.trim()&&(T(!0),p.current.finish())}return d.createElement(d.Fragment,null,d.createElement("form",{className:m.form,onSubmit:B},d.createElement("label",{htmlFor:"crew-line",className:m.srOnly},"Write to the crew"),d.createElement("input",{id:"crew-line",value:e,maxLength:90,autoComplete:"off",placeholder:"Write them a line",onChange:l=>{L(l.target.value),T(!1),p.current.pass()}}),d.createElement("button",{type:"submit","aria-label":"Send to the crew"},d.createElement(Z,{"aria-hidden":"true"})),d.createElement("p",{className:m.status,role:"status"},A&&"Pip has it. You will find an answer in your drafts.")),d.createElement("div",{className:m.stage},d.createElement("canvas",{ref:u,className:m.canvas,"data-ready":M||void 0}),d.createElement("ul",{ref:s,className:m.row},b.map((l,w)=>d.createElement("li",{key:l.id},d.createElement("button",{type:"button",className:m.figure,"data-figure":l.id,onClick:()=>p.current.hop(w),"aria-label":`${l.name} ${l.job}. Make ${l.name} hop`},!M&&d.createElement("img",{src:`./pictures/${l.id}.webp`,width:600,height:694,alt:""})),d.createElement("p",{className:m.tag},d.createElement("b",null,l.name)," ",l.job)))),d.createElement("div",{ref:i,className:m.letter,"aria-hidden":"true"},d.createElement("span",{className:m.stamp}),d.createElement("span",{className:m.words},e||"Hello, is the blue vase still there?"))))}var aa=ve({subsets:["latin"],variable:"--font-crew"});function Y(){return d.createElement("section",{className:`${m.root} ${aa.variable}`,"aria-labelledby":"crew-title"},d.createElement("header",{className:m.nav},d.createElement("a",{href:"#crew",className:m.brand},d.createElement("svg",{viewBox:"0 0 34 24","aria-hidden":"true"},d.createElement("rect",{x:"0",y:"9",width:"14",height:"15",rx:"6",fill:"var(--sec-rusk)"}),d.createElement("rect",{x:"11",y:"0",width:"11",height:"24",rx:"5.5",fill:"var(--sec-kobb)"}),d.createElement("circle",{cx:"27",cy:"17",r:"7",fill:"var(--sec-pip)"})),"Handful"),d.createElement("nav",{"aria-label":"Main"},d.createElement("a",{href:"#how"},"How they work"),d.createElement("a",{href:"#price"},"What they cost")),d.createElement("a",{href:"#hire",className:m.hire},"Hire the crew")),d.createElement("div",{className:m.head,id:"crew"},d.createElement("h1",{id:"crew-title"},"Five small helpers. ",d.createElement("span",null,"One tidy inbox.")),d.createElement("p",null,"They read your mail, sort it and draft the replies. You press send.")),d.createElement(qe,null))}var Le=u=>typeof u=="function"||u&&typeof u=="object"&&u.$$typeof,Te=void 0,Ue=Le(Y)?Y:Le(Te)?Te:Object.values(Q).find(Le),re=document.getElementById("root");re&&Ue?ke(re).render(d.createElement(Ue)):re&&(re.textContent="Template failed to load.");})();
