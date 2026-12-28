(()=>{var Te=Object.defineProperty;var sa=(a,e,o)=>e in a?Te(a,e,{enumerable:!0,configurable:!0,writable:!0,value:o}):a[e]=o;var fa=(a,e)=>{for(var o in e)Te(a,o,{get:e[o],enumerable:!0})};var ae=(a,e,o)=>sa(a,typeof e!="symbol"?e+"":e,o);var L=window.React,h=L,Sa=L.useState,te=L.useRef,ve=L.useEffect,wa=L.useCallback,ka=L.useMemo,Pa=L.useLayoutEffect,Aa=L.useContext,Ma=L.createContext,ba=L.memo,Ba=L.useId,ya=L.Fragment,Fa=L.useReducer,Da=L.useImperativeHandle,oe=L.forwardRef,Ra=L.useSyncExternalStore,Ta=L.useTransition,va=L.useDeferredValue,qa=L.useDebugValue,K=L.createElement,Ua=L.cloneElement,Oa=L.isValidElement,Ha=L.Children,_a=L.StrictMode,Ga=L.Suspense,Ea=L.Profiler,za=L.startTransition,Va=L.version,Wa=L.Component,Xa=L.PureComponent,Na=L.lazy;var qe=window.ReactDOM,Ue=qe.createRoot,Za=qe.hydrateRoot;var Q={};fa(Q,{default:()=>J});var Oe={};function He(a){return String(a).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function ia(a){return a.replace(/_/g," ")}function na(a,e){e=e||{};let o=ia(a),l="cf-f-"+He(o),p='"'+o+'", sans-serif',d="";if(e.variable&&(d="cf-v-"+He(e.variable.replace(/^--/,"")),!Oe[d]&&typeof document<"u")){Oe[d]=1;let r=document.createElement("style");r.textContent="."+d+"{"+e.variable+":"+p+";}",document.head.appendChild(r)}return{className:l,variable:d,style:{fontFamily:p}}}var _e=a=>na("Manrope",a);var F={root:"n",page:"o",top:"d",brand:"c",find:"r",home:"e",stage:"a",zero:"i",shadow:"s",words:"t",keys:"p",tickle:"f"};var Ge=a=>a.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),pa=a=>a.replace(/^([A-Z])|[\s-_]+(\w)/g,(e,o,l)=>l?l.toUpperCase():o.toLowerCase()),ie=a=>{let e=pa(a);return e.charAt(0).toUpperCase()+e.slice(1)},ue=(...a)=>a.filter((e,o,l)=>!!e&&e.trim()!==""&&l.indexOf(e)===o).join(" ").trim();var Ee={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var ze=oe(({color:a="currentColor",size:e=24,strokeWidth:o=2,absoluteStrokeWidth:l,className:p="",children:d,iconNode:r,...i},x)=>K("svg",{ref:x,...Ee,width:e,height:e,stroke:a,strokeWidth:l?Number(o)*24/Number(e):o,className:ue("lucide",p),...i},[...r.map(([u,I])=>K(u,I)),...Array.isArray(d)?d:[d]]));var Ve=(a,e)=>{let o=oe(({className:l,...p},d)=>K(ze,{ref:d,iconNode:e,className:ue(`lucide-${Ge(ie(a))}`,`lucide-${a}`,l),...p}));return o.displayName=ie(a),o};var ma=[["path",{d:"m12 19-7-7 7-7",key:"1l729n"}],["path",{d:"M19 12H5",key:"x3x0zl"}]],Z=Ve("arrow-left",ma);var ne=`#version 300 es
precision highp float;
uniform float yaw,sx,sy,lean,time;
uniform vec4 lim0[4]; // where a limb starts, and its length
uniform vec4 lim1[4]; // angle, bend, thickness, reach to the front
uniform vec4 view;    // half width, middle, half height, pixels in a unit

const vec4 EYES[2]=vec4[2](vec4(-.33,.50,.70,.245),vec4(.34,.52,.70,.215));

void whole(inout vec3 p,inout vec3 n){
  float c=cos(yaw),s=sin(yaw);
  p=vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s);n=vec3(n.x*c+n.z*s,n.y,n.z*c-n.x*s);
  p.x*=sx;p.z*=sx;
  float up=p.y+1.5;
  p.y=up*sy-1.5;
  p.x+=lean*up*up*.4;
}
// part 0: body, 1 and 2: feet, 3 to 6: arms and horns. a: a direction, or (how far along, cos, sin).
void pose(float part,vec3 a,out vec3 p,out vec3 n){
  if(part<.5){
    vec3 r=vec3(1.-.12*a.y,1.27,.88-.08*a.y);
    p=a*r;n=normalize(a/r);
    whole(p,n);
  }else if(part<2.5){
    float s=part<1.5?-1.:1.;
    vec3 r=vec3(.37,.25,.44);
    p=vec3(s*.44,-1.43,.22)+a*r;n=normalize(a/r);
    p.y=max(p.y,-1.6);
  }else{
    int i=int(part)-3;
    vec4 b=lim0[i],q=lim1[i];
    float t=a.x,k=abs(q.y)<.01?.01:q.y,g=q.x+k*t;
    vec2 c=vec2(cos(q.x)-cos(g),-(sin(g)-sin(q.x)))/k*b.w;
    float r=q.z,slope=0.;
    if(i<2){r*=mix(1.,1.16,smoothstep(.45,.85,t));float e=max(0.,(t-.8)/.2);r*=sqrt(max(0.,1.-e*e));slope=e*e*1.5;}
    else{r*=pow(max(0.,1.-t),.72)*(1.+.07*sin(t*30.));slope=.35;}
    vec3 T=vec3(sin(g),-cos(g),0.),S=vec3(cos(g),sin(g),0.);
    vec3 o=S*a.y+vec3(0,0,1)*a.z;
    p=b.xyz+vec3(c,q.w*t)+o*r;
    n=normalize(o+T*slope);
    whole(p,n);
  }
}
vec4 look(vec3 p){
  float s=1.+p.z*.05;
  return vec4(p.x*s/view.x,(p.y*s-view.y)/view.z,-p.z*.3,1.);
}
const vec3 LIGHT=normalize(vec3(-.42,.78,.62));
`,We=`${ne}
in vec4 spot;
out vec3 col;
void main(){
  vec3 p,n;pose(spot.x,spot.yzw,p,n);
  float l=.5+.5*dot(n,LIGHT);
  if(spot.x>4.5){
    float t=spot.y;
    col=mix(vec3(.93,.74,.55),vec3(1.,.95,.84),t)*(.55+.55*l)*(.9+.1*cos(t*30.));
  }else col=vec3(.42,.07,.20)*(.3+.6*l);
  gl_Position=look(p);
}`,ce=`#version 300 es
precision highp float;
in vec3 col;out vec4 o;
void main(){o=vec4(col,1.);}`,Xe=`${ne}
uniform sampler2D comb;
uniform float wide,wind;
uniform vec3 gust;
in vec4 spot;  // part and place
in vec4 kind;  // length, two dice, how pale
out vec3 col;

vec3 tuft(vec3 p){
  return vec3(sin(p.x*9.+p.y*4.3+sin(p.y*7.)*1.3),sin(p.y*8.1+p.x*5.7+1.7),sin(p.x*7.3-p.y*6.1+4.))*.5
    +vec3(sin(p.x*21.+p.y*13.),sin(p.y*19.-p.x*11.),0.)*.28;
}

void main(){
  vec3 p,n,q,m;
  pose(spot.x,spot.yzw,p,n);
  int row=gl_VertexID/2;
  float side=float(gl_VertexID&1)*2.-1.,steps=5.;
  float end=float(row)/steps;

  vec3 rest=spot.x<.5?spot.yzw*vec3(1.-.12*spot.z,1.27,.88):p;
  vec2 c=texture(comb,vec2((p.x+1.7)/3.4,(p.y+1.8)/3.5)).xy;
  vec3 lay=vec3(0.,-.62,.10)+tuft(rest)*.34+vec3(c,0.)*1.9+gust;
  lay.x+=sin(time*1.1+rest.x*2.+rest.y*1.4)*wind;
  lay+=(vec3(kind.y,kind.z,kind.y*kind.z)-.5)*.34;
  if(spot.x<.5)for(int i=0;i<2;i++){
    vec2 d=rest.xy-EYES[i].xy;float f=length(d);
    lay.xy+=d/max(f,.01)*1.5*(1.-smoothstep(EYES[i].w,EYES[i].w+.2,f));
  }
  // Hair lies on the skin, it does not grow into it.
  lay-=n*min(0.,dot(lay,n)-.12)*1.;

  vec3 at=p-n*.02,d=n;
  float leg=kind.x/steps;
  for(int i=0;i<row;i++){
    float k=(float(i)+.6)/steps;
    d=normalize(mix(n*.9,lay,k*.95)+n*.18);
    at+=d*leg;
  }
  vec3 across=normalize(cross(d,vec3(0,0,1))+vec3(1e-4,0,0));
  at+=across*side*wide*(1.-end*end*.92)*(.75+.5*kind.z);

  float T=dot(d,LIGHT);
  float shade=.34+.72*pow(.5+.5*dot(n,LIGHT),1.35);
  float gloss=pow(max(0.,1.-T*T),7.)*smoothstep(.25,.8,end)*max(0.,dot(n,LIGHT)+.25);
  float rim=pow(1.-clamp(n.z,0.,1.),2.2)*end*.3;
  vec3 low=mix(vec3(.50,.06,.23),vec3(.80,.50,.40),kind.w);
  vec3 mid=mix(vec3(.95,.28,.42),vec3(1.,.86,.72),kind.w);
  vec3 tip=mix(vec3(1.,.60,.58),vec3(1.,.98,.92),kind.w);
  vec3 h=mix(mix(low,mid,smoothstep(0.,.55,end)),tip,smoothstep(.45,1.,end)*(.55+.45*kind.y));
  h*=(.86+.28*kind.z)*(shade+kind.w*.16);
  h+=vec3(1.,.86,.80)*gloss*.16+vec3(.66,.82,1.)*rim*.55;
  h*=.70+.30*smoothstep(-1.75,-.7,at.y);
  col=h;
  if(n.z<-.45||kind.x<.001)gl_Position=vec4(2.,2.,2.,1.);
  else gl_Position=look(at);
}`,Ne=`${ne}
uniform vec4 ball;   // middle and size, or for the mouth: middle and half width
uniform vec3 stretch;
uniform float mouth;
in vec3 spot;
out vec3 v;out vec3 nn;
void main(){
  vec3 p,n;
  if(mouth>.5&&mouth<1.5){
    v=vec3(spot.xy,0.);
    vec2 xy=ball.xy+spot.xy*ball.w*vec2(1.,.95);
    float r=1.-.12*xy.y/1.27;
    float z=.88*sqrt(max(0.,1.-pow(xy.x/r,2.)-pow(xy.y/1.27,2.)));
    p=vec3(xy,z+ball.z);n=vec3(0,0,1);
  }else{v=spot;p=ball.xyz+spot*ball.w*stretch;n=normalize(spot/stretch);}
  whole(p,n);nn=n;
  gl_Position=look(p);
}`,Ke=`#version 300 es
precision highp float;
uniform float mouth,lidTop,lidLow,open,smile,sad;
uniform vec3 gaze;
in vec3 v;in vec3 nn;
out vec4 o;
const vec3 LIGHT=normalize(vec3(-.42,.78,.62));
void main(){
  if(mouth>1.5){ // nose
    float l=.5+.5*dot(nn,LIGHT);
    vec3 c=mix(vec3(.20,.05,.17),vec3(.45,.13,.32),l*l);
    c+=vec3(1.)*pow(max(0.,dot(reflect(-LIGHT,nn),vec3(0,0,1))),14.)*.7;c+=vec3(.25,.12,.2)*pow(max(0.,nn.y),2.);
    o=vec4(c,1.);return;
  }
  if(mouth>.5){
    float x=v.x,y=v.y,arch=max(0.,1.-x*x);
    float line=smile*(x*x-.45)*.62;
    float top=line+.05*sqrt(arch)+open*.18*arch;
    float low=line-.05*sqrt(arch)-open*.95*pow(arch,.62);
    float e=fwidth(y)+fwidth(x)*.6;
    float in1=smoothstep(-e,e,top-y)*smoothstep(-e,e,y-low)*step(abs(x),1.);
    float lip=smoothstep(-e,e,top+.07-y)*smoothstep(-e,e,y-low+.08)*smoothstep(1.,1.-e*2.,abs(x));
    vec3 c=mix(vec3(.30,.03,.13),vec3(.16,.02,.09),smoothstep(-.6,.2,y));
    float tongue=smoothstep(e*2.,-e*2.,length((v.xy-vec2(.08,low+.02))/vec2(.55,.34))-1.);
    c=mix(c,vec3(.96,.42,.47)*(.75+.5*smoothstep(low,low+.4,y)),tongue*smoothstep(.12,.3,open));
    // One small tooth on each side, not quite the same.
    float t1=smoothstep(e,-e,max(abs(x+.36)-.115,top-.24-y+abs(x+.36)*.4));
    float t2=smoothstep(e,-e,max(abs(x-.30)-.09,top-.17-y+abs(x-.30)*.4));
    c=mix(c,vec3(1.,.97,.90)*(.86+.14*smoothstep(top-.3,top,y)),max(t1,t2)*smoothstep(.04,.2,open));
    o=vec4(mix(vec3(.55,.09,.25),c,in1),1.)*lip;
    return;
  }
  // eye
  vec3 n=normalize(nn);
  float a=acos(clamp(dot(n,normalize(gaze)),-1.,1.)),e=fwidth(a)*1.2;
  vec3 c=vec3(1.,.985,.96)*(.70+.34*smoothstep(-.6,.8,dot(n,LIGHT)));
  c=mix(c,vec3(.13,.33,.42),smoothstep(.62+e,.62-e,a));
  c=mix(c,vec3(.32,.62,.66),smoothstep(.57+e,.40,a)*smoothstep(.2,.6,.55-n.y*.5));
  c=mix(c,vec3(.05,.03,.08),smoothstep(.41+e,.41-e,a));
  c+=vec3(1.)*smoothstep(.17,.13,length(n.xy-vec2(-.26,.36)));
  c+=vec3(.6)*smoothstep(.08,.05,length(n.xy-vec2(.24,-.22)));
  // Lids: skin that slides over the ball. The lower one makes the laughing eye.
  float up=mix(1.15,-.32,lidTop)+n.x*n.x*.25*(1.-lidTop)+sad*n.x*.3;
  float dn=mix(-1.15,.66,lidLow)-n.x*n.x*mix(-.3,.75,lidLow);
  float w=fwidth(n.y)*1.4;
  float lid=max(smoothstep(up-w,up+w,n.y),smoothstep(dn+w,dn-w,n.y));
  float edge=min(abs(n.y-up),abs(n.y-dn));
  vec3 skin=vec3(.86,.25,.40)*(.55+.55*(.5+.5*dot(n,LIGHT)))*mix(.55,1.,smoothstep(0.,.10,edge));
  c=mix(c*mix(.62,1.,smoothstep(0.,.35,up-n.y)),skin,lid);
  o=vec4(c,1.);
}`;var H={x:2,y:.2,h:2.1},w={w:44,h:46,x:-1.7,y:-1.8,sx:3.4,sy:3.5},le=52e3,La=()=>{let a=20240607;return()=>{a=a+1831565813|0;let e=Math.imul(a^a>>>15,1|a);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}},E=(a,e,o)=>{let l=Math.max(0,Math.min(1,(o-a)/(e-a)));return l*l*(3-2*l)};function xa(){let a=La(),e=new Float32Array(le*4),o=new Float32Array(le*4),l=0;for(;l<le;){let p=a(),d=0,r,i=.34,x=0;if(p<.7){let u=a()*2-1,I=a()*Math.PI*2,C=Math.sqrt(1-u*u);if(r=[C*Math.cos(I),C*Math.sin(I),u],u<-.45)continue;let S=r[0]*(1-.12*r[1]),M=r[1]*1.27;if(u>0){let k=Math.hypot(S+.33,M-.5)/.215,q=Math.hypot(S-.34,M-.52)/.185;if(Math.min(k,q)<1)continue;let B=E(1,2.6,Math.min(k,q)),v=E(.6,2.4,Math.hypot(S,(M-.24)*1.2)/.14),b=E(.7,1.7,Math.hypot(S/.44,(M+.1)/.3));if(Math.hypot(S,M-.24)<.08)continue;i*=.22+.78*Math.min(B,v,b);let t=Math.hypot(S/.62,(M+.72)/.52)+(a()-.5)*.35;x=1-E(.72,1.12,t)}i*=1+.45*E(.72,1,r[1])+.12*E(.2,.9,-r[1])}else if(p<.8){d=p<.75?1:2;let u=a()*2-1,I=a()*Math.PI*2,C=Math.sqrt(1-u*u);if(r=[C*Math.cos(I),C*Math.sin(I),u],r[1]<-.55||r[2]<-.4)continue;i=.17}else{d=p<.9?3:4;let u=a()*Math.PI*2,I=a()<.16?.9+a()*.1:a();if(r=[I,Math.cos(u),Math.sin(u)],r[2]<-.6)continue;i=.25-.06*I}e.set([d,...r],l*4),o.set([i*(.72+a()*.5),a(),a(),x],l*4),l++}return{spot:e,kind:o}}function Ia(){let a=[],e=[],o=(d,r,i,x)=>{let u=a.length/4;for(let I=0;I<=i;I++)for(let C=0;C<=r;C++)a.push(d,...x(C/r,I/i));for(let I=0;I<i;I++)for(let C=0;C<r;C++){let S=u+I*(r+1)+C;e.push(S,S+1,S+r+1,S+1,S+r+2,S+r+1)}},l=(d,r)=>{let i=d*Math.PI*2,x=(r-.5)*Math.PI;return[Math.cos(i)*Math.cos(x),Math.sin(x),Math.sin(i)*Math.cos(x)]},p=(d,r)=>[r,Math.cos(d*Math.PI*2),Math.sin(d*Math.PI*2)];for(let d of[0,1,2])o(d,40,26,l);for(let d of[3,4,5,6])o(d,20,40,p);return{spot:new Float32Array(a),index:new Uint16Array(e)}}function Ze(a){let e=a.getContext("webgl2",{antialias:!0,premultipliedAlpha:!0});if(!e)return null;let o=(t,m)=>{let s=e.createProgram();for(let[y,U]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,m]]){let T=e.createShader(y);if(!T)return null;e.shaderSource(T,U),e.compileShader(T),!e.getShaderParameter(T,e.COMPILE_STATUS)&&!e.isContextLost()&&console.warn(e.getShaderInfoLog(T)),e.attachShader(s,T)}if(e.linkProgram(s),!e.getProgramParameter(s,e.LINK_STATUS))return null;let f=new Map;return{program:s,at:y=>(f.has(y)||f.set(y,e.getUniformLocation(s,y)),f.get(y)??null)}},l=o(We,ce),p=o(Xe,ce),d=o(Ne,Ke);if(!l||!p||!d)return null;let r=t=>{e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,t,e.STATIC_DRAW)},i=(t,m,s,f)=>{let D=e.getAttribLocation(t,m);D<0||(e.enableVertexAttribArray(D),e.vertexAttribPointer(D,s,e.FLOAT,!1,0,0),e.vertexAttribDivisor(D,f))},x=e.createVertexArray(),u=Ia();e.bindVertexArray(x),r(u.spot),i(l.program,"spot",4,0),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ELEMENT_ARRAY_BUFFER,u.index,e.STATIC_DRAW);let I=e.createVertexArray(),C=xa();e.bindVertexArray(I),r(C.spot),i(p.program,"spot",4,1),r(C.kind),i(p.program,"kind",4,1);let S=e.createVertexArray(),M=[],k=36,q=(t,m)=>{let s=t/k*Math.PI*2,f=(m/k-.5)*Math.PI;return[Math.cos(s)*Math.cos(f),Math.sin(f),Math.sin(s)*Math.cos(f)]},B=(t,m)=>[t/k*2-1,m/k*2-1,0];for(let t of[q,B])for(let m=0;m<k;m++)for(let s=0;s<k;s++)for(let[f,D]of[[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]])M.push(...t(s+f,m+D));let v=k*k*6;e.bindVertexArray(S),r(new Float32Array(M)),i(d.program,"spot",3,0),e.bindVertexArray(null),e.bindTexture(e.TEXTURE_2D,e.createTexture());for(let t of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D,t,e.CLAMP_TO_EDGE);for(let t of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,t,e.LINEAR);e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA);let b=(t,m)=>{e.useProgram(t.program),e.uniform1f(t.at("yaw"),m.yaw),e.uniform1f(t.at("sx"),m.sx),e.uniform1f(t.at("sy"),m.sy),e.uniform1f(t.at("lean"),m.lean),e.uniform1f(t.at("time"),m.time),e.uniform4f(t.at("view"),H.x,H.y,H.h,0);let[s,f]=m.arms;e.uniform4fv(t.at("lim0"),[-.86,.02,.16,s[3],.86,.02,.16,f[3],-.46,.92,.2,.84,.46,.92,.2,.84]),e.uniform4fv(t.at("lim1"),[-s[0],-s[1],.2,s[2],f[0],f[1],.2,f[2],-2.2,-1.1,.18,.02,2.2,1.1,.18,.02])};return{size(){let t=Math.min(devicePixelRatio||1,2),m=Math.round(a.clientWidth*t),s=Math.round(a.clientHeight*t);m===a.width&&s===a.height||(a.width=m,a.height=s,e.viewport(0,0,m,s))},draw(t,m,s){e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.disable(e.BLEND),b(l,t),e.bindVertexArray(x),e.drawElements(e.TRIANGLES,u.index.length,e.UNSIGNED_SHORT,0),b(d,t),e.bindVertexArray(S);let f=d.at;e.uniform1f(f("lidTop"),t.lidTop),e.uniform1f(f("lidLow"),t.lidLow),e.uniform1f(f("open"),t.open),e.uniform1f(f("smile"),t.smile),e.uniform1f(f("mouth"),0),e.uniform3f(f("stretch"),1,1,1);for(let[D,y,U,T]of[[-.33,.5,.245,1],[.34,.52,.215,-1]])e.uniform4f(f("ball"),D,y,.7,U),e.uniform1f(f("sad"),t.sad*T),e.uniform3f(f("gaze"),t.gaze[0]-D*.16,t.gaze[1],1),e.drawArrays(e.TRIANGLES,0,v);e.uniform1f(f("mouth"),2),e.uniform4f(f("ball"),0,.24,.87,.12),e.uniform3f(f("stretch"),1.15,.82,.8),e.drawArrays(e.TRIANGLES,0,v),b(p,t),e.texImage2D(e.TEXTURE_2D,0,e.RG16F,w.w,w.h,0,e.RG,e.FLOAT,m),e.uniform1f(p.at("wide"),.0088/Math.sqrt(s)),e.uniform1f(p.at("wind"),t.wind),e.uniform3f(p.at("gust"),...t.gust),e.bindVertexArray(I),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,12,Math.round(le*s)),b(d,t),e.enable(e.BLEND),e.bindVertexArray(S),e.uniform1f(f("mouth"),1),e.uniform4f(f("ball"),0,-.1,.1,.36),e.drawArrays(e.TRIANGLES,v,v)}}}var de=class{constructor(){ae(this,"now",new Float32Array(w.w*w.h*2));ae(this,"laid",new Float32Array(w.w*w.h*2));ae(this,"speed",new Float32Array(w.w*w.h*2))}each(e){for(let o=0;o<w.h;o++)for(let l=0;l<w.w;l++)e((o*w.w+l)*2,w.x+w.sx*(l+.5)/w.w,w.y+w.sy*(o+.5)/w.h)}stroke(e,o,l,p){let d=l-e,r=p-o,i=Math.hypot(d,r);i<1e-4||this.each((x,u,I)=>{let C=Math.max(0,Math.min(1,((u-e)*d+(I-o)*r)/(i*i))),S=Math.hypot(u-e-d*C,I-o-r*C),M=Math.exp(-(S*S)/.045)*Math.min(1,i*4.5);this.laid[x]+=(d/i*1.25-this.laid[x])*M,this.laid[x+1]+=(r/i*1.25-this.laid[x+1])*M})}blow(e,o,l){this.each((p,d,r)=>{let i=Math.hypot(d-e,r-o)+.12,x=l/(.5+i);this.speed[p]+=(d-e)/i*x,this.speed[p+1]+=(r-o)/i*x+x*.25})}tick(e){let o=Math.exp(-e*.16);for(let l=0;l<this.now.length;l++)this.laid[l]*=o,this.speed[l]+=((this.laid[l]-this.now[l])*150-this.speed[l]*10)*e,this.now[l]+=this.speed[l]*e}settle(){this.now.set(this.laid)}};var ha=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,Je=(a,e,o)=>Math.max(e,Math.min(o,a)),z={x:0,y:.24},pe=1.25,Qe=Array.from({length:26},(a,e)=>e);function Ye(){let a=te(null),e=te(null),o=te({sneeze:()=>{},show:p=>{}});ve(()=>{let p=a.current,d=e.current;if(!p||!d)return;let r=Ze(d);if(!r)return;let i=new de,x=ha(),u={yaw:0,sx:1,sy:1,lean:0,time:0,wind:.05,gust:[0,0,0],arms:[[.2,.25,.1,.98],[.2,.25,.1,.98]],gaze:[0,0],lidTop:.16,lidLow:.05,open:.16,smile:-.45,sad:.9},I=0,C=0,S=!0,M=1,k=[],q={x:0,y:-.2},B=null,v=performance.now()/1e3-5,b=0,t=0,m=0,s=-1,f=!1,D=!1,y=0,U=2.6,T=0,V=0,Y=0,$=0,Le=(n,c)=>{let P=d.getBoundingClientRect();return{x:((n-P.left)/P.width*2-1)*H.x,y:(1-(c-P.top)/P.height*2)*H.h+H.y}},j=n=>(n.x/1.3)**2+((n.y+.05)/1.6)**2<1,ea=()=>{f=!0,i.blow(z.x,z.y-.3,17),V-=3.4;let c=d.getBoundingClientRect().width/(H.x*2);p.querySelectorAll("[data-digit]").forEach((P,g)=>{let R=g?1:-1;P.animate([{transform:"none",easing:"cubic-bezier(.1,.8,.3,1)"},{transform:`translateX(${R*5}%) rotate(${R*9}deg)`,offset:.14,easing:"cubic-bezier(.4,0,.5,1)"},{transform:`rotate(${R*-4}deg)`,offset:.4,easing:"cubic-bezier(.4,0,.5,1)"},{transform:`rotate(${R*1.6}deg)`,offset:.68,easing:"cubic-bezier(.4,0,.5,1)"},{transform:"none"}],{duration:1500})}),p.querySelectorAll("[data-fluff]").forEach((P,g)=>{let R=g/Qe.length*Math.PI*2+g*37%10*.05,_=c*(1.2+g*53%17*.075),G=Math.cos(R)*_,X=Math.sin(R)*_*.75,O=g*71%300-150;P.animate([{transform:"translate(0,0) rotate(0deg) scale(.4)",opacity:0},{opacity:1,offset:.05},{transform:`translate(${G}px,${X}px) rotate(${O}deg) scale(1)`,opacity:1,offset:.3,easing:"cubic-bezier(.4,0,.6,1)"},{transform:`translate(${G*1.12+14}px,${X+c*.7}px) rotate(${O*1.8}deg)`,opacity:0}],{duration:1700+g*29%900,easing:"cubic-bezier(.08,.8,.25,1)"})})},aa=(n,c)=>{let P=A=>1-Math.exp(-c*A),g=(A,da,ra)=>A+(da-A)*P(ra);b=Math.max(0,b-c*(1.1+b*.35));let R=n-v,_=R<4,G=B!==null&&_&&j(B);if(s<0){let A=b>(t>.4?.7:2);t=g(t,A?1:0,A?9:4),A?m+=c:m=Math.max(0,m-c*.2),m>2.8&&(m=0,s=0)}else t=g(t,0,12),s+=c,s>pe&&!f&&ea(),s>pe+.75&&(s=-1,f=!1,b=0,y=4.2);let X=R%14;R>9&&X>9&&X<9.1&&(y=3),y=Math.max(0,y-c);let O=(D||y>0)&&s<0&&t<.3;U-=c,U<-.13&&(U=2.2+n*7.3%3);let ta=U<0?1:0,N=s<0||f?0:(Math.min(3,Math.floor(s/.33)+1)/3)**.8,se=f?Math.exp(-(s-pe)*3):0,we=O?{x:.05,y:-2.6}:_?q:{x:Math.sin(n*.43)*1.9,y:.35+Math.sin(n*.31+1)*.7},fe=we.x,ke=we.y-.5,Pe=Math.hypot(fe,ke)+1.1,Ae=t>.3||s>=0;u.gaze[0]=g(u.gaze[0],Ae?0:fe/Pe*.85,13),u.gaze[1]=g(u.gaze[1],Ae?.12:ke/Pe*.8,13),u.yaw=g(u.yaw,Je(fe*.16,-.34,.34),5),u.lidTop=g(u.lidTop,Math.max(ta,N*.8,f?1:0,.14),f?40:26),u.lidLow=g(u.lidLow,Math.max(t,f?.7:0,G?.25:.05),14);let Me=t>.3?1:O?.55:G?.6:-.45;u.smile=g(u.smile,s>=0?-.1:Me,9),u.sad=g(u.sad,Me>0||s>=0?0:.9,7);let oa=O?.3+.14*Math.sin(n*13):G?.28:.15,ua=s>=0?f?.25+se*.8:.2+N*.4:oa;u.open=g(u.open,ua+t*(.34+.12*Math.sin(n*21)),22);let[be,Be]=u.arms,ye=Math.sin(n*23)*.16*t,Fe=Math.sin(n*1.5)*.04,ee=N*.55+se*.5,De=[.24+Fe+ee+t*.35+ye,.3+ee*1.1-t*1.7,.1,.98],Re=O?[.5,-2,.78,1.26+Math.sin(n*9)*.14]:[.24-Fe+ee+t*.35-ye,.3+ee*1.1-t*1.7,.1,.98];De[2]+=t*.75,O||(Re[2]+=t*.75);for(let A=0;A<4;A++)be[A]=g(be[A],De[A],11),Be[A]=g(Be[A],Re[A],9);V+=((N*.075-T)*210-V*13)*c,T+=V*c,$+=((q.x-Y)*0-Y*60-$*8)*c,Y+=$*c;let la=Math.sin(n*27)*.022*t;u.sy=1+T+la+Math.sin(n*1.7)*.011,u.sx=1/Math.sqrt(u.sy),u.lean=Y+Math.sin(n*13.5)*.02*t,u.gust=[0,N*.25,se*1.2],u.time=n},W=()=>r.draw(u,i.now,M),xe=n=>{if(I=requestAnimationFrame(xe),!S){C=0;return}let c=C?n-C:16,P=Math.min(.04,c/1e3);C=n,c<200&&k.length<45&&M>.3&&(k.push(c),k.length===45&&k.slice(5).sort((R,_)=>R-_)[20]>23&&(M*=.55,k.length=0)),aa(n/1e3,P),i.tick(P/2),i.tick(P/2),W()},Ie=n=>{let c=Le(n.clientX,n.clientY),P=performance.now()/1e3;if(q=c,B&&P-v<.25&&(j(c)||j(B))){let g=Math.min(.3,Math.hypot(c.x-B.x,c.y-B.y));i.stroke(B.x,B.y,c.x,c.y),b=Math.min(4,b+g*.62),Math.hypot(c.x-z.x,c.y-z.y)<.2&&(m+=g*.5),$+=Je((c.x-B.x)*.3,-.12,.12),x&&(i.settle(),W())}B=c,v=P},he=n=>{let c=Le(n.clientX,n.clientY);q=c,B=c,v=performance.now()/1e3,!(!j(c)||x)&&(b=Math.max(b,2.9),i.blow(c.x,c.y,3.4),V-=1.1)},Ce=()=>{r.size(),W()};o.current={sneeze:()=>{x?(i.blow(z.x,z.y,17),i.tick(.02),W()):s<0&&(s=0)},show:n=>{D=n,x&&(u.arms[1]=n?[.5,-2,.78,1.3]:[.2,.25,.1,.98],u.gaze=n?[0,-.6]:[0,0],u.smile=n?.55:-.45,u.sad=n?0:.9,W())}},Ce(),p.dataset.ready="";let ge=new ResizeObserver(Ce);ge.observe(d);let Se=new IntersectionObserver(([n])=>{S=n.isIntersecting});return Se.observe(d),window.addEventListener("pointermove",Ie,{passive:!0}),d.addEventListener("pointerdown",he),x||(I=requestAnimationFrame(xe)),()=>{cancelAnimationFrame(I),ge.disconnect(),Se.disconnect(),window.removeEventListener("pointermove",Ie),d.removeEventListener("pointerdown",he)}},[]);let l=p=>()=>o.current.show(p);return h.createElement("div",{className:F.page},h.createElement("header",{className:F.top},h.createElement("a",{href:"#home",className:F.brand},"Muddle"),h.createElement("a",{href:"#search",className:F.find},"Search toys")),h.createElement("div",{ref:a,className:F.stage,"aria-hidden":"true"},h.createElement("span",{"data-digit":""},"4"),h.createElement("div",{className:F.zero},h.createElement("i",{className:F.shadow}),h.createElement("img",{src:"./pictures/ruffle.webp",width:960,height:1008,alt:""}),h.createElement("canvas",{ref:e}),Qe.map(p=>h.createElement("i",{key:p,"data-fluff":""}))),h.createElement("span",{"data-digit":""},"4")),h.createElement("div",{className:F.words},h.createElement("h1",null,"This isn\u2019t the way home"),h.createElement("p",null,"Ruffle took a wrong turn too, but knows where the door is."),h.createElement("div",{className:F.keys},h.createElement("a",{href:"#home",className:F.home,onPointerEnter:l(!0),onPointerLeave:l(!1),onFocus:l(!0),onBlur:l(!1)},h.createElement(Z,{"aria-hidden":"true"}),"Take me home"),h.createElement("button",{type:"button",className:F.tickle,onClick:()=>o.current.sneeze()},"Tickle Ruffle\u2019s nose"))))}var Ca=_e({subsets:["latin"],variable:"--font-lost"});function J(){return h.createElement("main",{className:`${F.root} ${Ca.variable}`},h.createElement(Ye,null))}var me=a=>typeof a=="function"||a&&typeof a=="object"&&a.$$typeof,$e=void 0,je=me(J)?J:me($e)?$e:Object.values(Q).find(me),re=document.getElementById("root");re&&je?Ue(re).render(h.createElement(je)):re&&(re.textContent="Template failed to load.");})();
