(()=>{var re=Object.defineProperty;var Pe=(u,a,t)=>a in u?re(u,a,{enumerable:!0,configurable:!0,writable:!0,value:t}):u[a]=t;var ke=(u,a)=>{for(var t in a)re(u,t,{get:a[t],enumerable:!0})};var C=(u,a,t)=>Pe(u,typeof a!="symbol"?a+"":a,t);var m=window.React,n=m,se=m.useState,D=m.useRef,fe=m.useEffect,Ve=m.useCallback,We=m.useMemo,Xe=m.useLayoutEffect,Ne=m.useContext,Ke=m.createContext,Ze=m.memo,Je=m.useId,Qe=m.Fragment,Ye=m.useReducer,je=m.useImperativeHandle,V=m.forwardRef,$e=m.useSyncExternalStore,ea=m.useTransition,aa=m.useDeferredValue,ta=m.useDebugValue,O=m.createElement,oa=m.cloneElement,ua=m.isValidElement,la=m.Children,da=m.StrictMode,ra=m.Suspense,sa=m.Profiler,fa=m.startTransition,ia=m.version,na=m.Component,ca=m.PureComponent,pa=m.lazy;var ie=window.ReactDOM,ne=ie.createRoot,La=ie.hydrateRoot;var G={};ke(G,{default:()=>_});var ce={};function pe(u){return String(u).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function Ae(u){return u.replace(/_/g," ")}function Me(u,a){a=a||{};let t=Ae(u),e="cf-f-"+pe(t),d='"'+t+'", sans-serif',l="";if(a.variable&&(l="cf-v-"+pe(a.variable.replace(/^--/,"")),!ce[l]&&typeof document<"u")){ce[l]=1;let r=document.createElement("style");r.textContent="."+l+"{"+a.variable+":"+d+";}",document.head.appendChild(r)}return{className:e,variable:l,style:{fontFamily:d}}}var me=u=>Me("Kumbh_Sans",u);var Le=u=>u.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),Be=u=>u.replace(/^([A-Z])|[\s-_]+(\w)/g,(a,t,e)=>e?e.toUpperCase():t.toLowerCase()),Y=u=>{let a=Be(u);return a.charAt(0).toUpperCase()+a.slice(1)},W=(...u)=>u.filter((a,t,e)=>!!a&&a.trim()!==""&&e.indexOf(a)===t).join(" ").trim();var xe={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var Ie=V(({color:u="currentColor",size:a=24,strokeWidth:t=2,absoluteStrokeWidth:e,className:d="",children:l,iconNode:r,...i},p)=>O("svg",{ref:p,...xe,width:a,height:a,stroke:u,strokeWidth:e?Number(t)*24/Number(a):t,className:W("lucide",d),...i},[...r.map(([o,s])=>O(o,s)),...Array.isArray(l)?l:[l]]));var he=(u,a)=>{let t=V(({className:e,...d},l)=>O(Ie,{ref:l,iconNode:a,className:W(`lucide-${Le(Y(u))}`,`lucide-${u}`,e),...d}));return t.displayName=Y(u),t};var be=[["path",{d:"M12.8 19.6A2 2 0 1 0 14 16H2",key:"148xed"}],["path",{d:"M17.5 8a2.5 2.5 0 1 1 2 4H2",key:"1u4tom"}],["path",{d:"M9.8 4.4A2 2 0 1 1 11 8H2",key:"75valh"}]],U=he("wind",be);var R=[["--hero-tangerine","--hero-white"],["--hero-white","--hero-cobalt"],["--hero-cobalt","--hero-lime"],["--hero-lime","--hero-white"],["--hero-white","--hero-tangerine"]],Fe=[[0,78.6,40.5,91.8,37.6,96.5,48,.49,.29,5.31,0],[0,71.3,96.4,120.2,96.5,86.3,60.4,-.14,-.23,5.17,2],[0,95.1,68.8,102.7,5.5,70,52.7,.12,.02,5.15,4],[0,12.1,84.7,85.1,57.5,67.6,45.1,-.22,-.12,5.42,1],[0,43.5,90.5,113.5,-1.3,90,57.4,.25,.14,1.91,3],[0,98.7,29.4,95.9,33.8,79.5,49.8,-.62,.27,6.13,1],[0,93.1,95.2,78.4,91.3,68.1,42.2,-.42,0,1.18,3],[0,25.5,96,106.8,73.2,99.8,54.5,-.48,.14,1.19,4],[0,74.2,65.8,89.2,62.7,86,46.9,-.12,-.01,1.14,1],[0,-.5,97.3,117.7,12.9,100.7,59.2,-.21,-.15,1.08,0],[0,83.2,78.8,100.1,100.9,99.7,51.6,-.21,.18,1.81,0],[0,86.7,20,82.5,29.4,66,44,.22,.02,4.68,2],[1,58,84.8,40,76.8,76.6,21.7,.09,.19,6.26,4],[1,68.2,50,52.4,11.5,80.3,27.3,.12,-.1,1.23,2],[1,91.2,47.9,44.7,57.9,76.7,23.8,-.62,-.05,4.38,3],[1,55.8,98.5,37.1,22.7,88.8,20.4,-.49,.02,6.19,0],[1,84.7,62.4,49.4,55.5,94.1,25.9,.11,-.03,3.28,2],[1,99.4,47.9,41.8,98.6,76.2,22.5,.02,-.01,4.59,0],[1,32.3,80,34.2,42.9,87.7,19.1,.71,.11,5.77,2],[1,83.5,96.5,46.5,74.7,65.2,24.6,-.56,.1,4.95,4],[1,21.2,79.5,38.9,52.4,100.2,21.2,.02,.12,5.24,0],[1,100.8,85.3,51.2,44.4,73,26.8,.16,.14,.5,2],[1,67.5,78.7,43.6,76.7,91.3,23.3,.4,-.05,3.5,0],[1,14.3,99.6,36,72.8,71.7,19.9,.47,.21,.83,2],[1,88.6,38.2,48.3,21.2,74.3,25.4,.09,.01,2.95,4],[1,2.2,80.7,40.7,87.7,78.4,22,-.56,-.16,1.13,3],[1,78.5,53.7,53,-1.5,80,27.6,-.37,-.29,4.35,3],[1,68.6,37.2,45.4,47.8,83.5,24.1,-.04,-.22,1.46,4],[1,51.8,80.3,37.8,78.7,82.4,20.7,-.31,-.18,1.12,1],[1,100.2,98.3,50.1,88.3,93.7,26.3,.28,.24,.32,0],[1,93.6,83.3,42.5,32.6,87.1,22.8,.55,-.04,1.48,0],[1,66.1,60.8,34.8,23,93.8,19.4,.37,-.3,4.08,3],[1,61.4,93,47.2,16.2,64.5,24.9,-.5,-.02,3.36,1],[1,73.2,80.4,39.6,70.1,80.2,21.5,-.72,.08,6.06,2],[1,34.9,98.7,51.9,13.8,85.5,27.1,-.53,.03,2.33,0],[1,98.6,56.6,44.3,41.5,68,23.6,-.11,.03,3.83,1],[2,64.9,69.3,16.7,47.7,77.1,9.8,-.59,-.17,5.03,2],[2,27.5,77.8,22.3,67.2,75.8,12.6,-.23,.2,.01,1],[2,62.2,76.2,18.8,50,89.9,10.9,-.24,-.23,5.05,1],[2,53.4,91.7,15.4,77.8,87,9.2,.55,-.06,1.17,3],[2,9.5,98.7,20.9,67.9,92.4,12,.09,-.26,3.51,3],[2,62.9,82.5,17.5,23.4,84.5,10.3,-.42,.03,1.04,2],[2,37.7,75.8,14.1,14.5,92.7,8.5,-.23,.13,4.43,4],[2,33,86.4,19.6,51.2,79.6,11.3,.46,.02,5.33,3],[2,57.9,77.3,16.2,28.8,91.1,9.6,.37,-.3,.73,3],[2,50.5,100,21.8,58,97.9,12.4,.51,-.03,5.21,1],[2,5.7,76.5,18.3,19.6,82.5,10.7,.01,.25,2.62,2],[2,19,85.7,14.9,16.2,89.9,8.9,.52,-.22,1.61,2],[2,36.9,80.6,20.4,5.5,77,11.7,-.32,-.23,2.84,1],[2,47.8,77.1,17,43.9,91,10,-.18,.24,3.3,4],[2,17.3,95.4,22.6,4.9,82.9,12.8,-.18,.25,4.83,0],[2,17.3,76.9,19.1,49.6,87.1,11.1,.29,-.25,3.07,3],[2,41.2,76.5,15.7,20,79.3,9.3,-.65,-.29,2.21,0],[2,25.2,82.6,21.3,56.4,80.8,12.1,.63,.15,4.08,3],[2,28.8,83.5,17.8,12.8,76.3,10.4,.39,.26,1.37,4],[2,52.1,87,14.4,87.2,98.1,8.7,-.35,-.14,3.29,0],[2,56.6,91.8,19.9,38,90.4,11.5,.34,.07,6.01,2],[2,86.5,90.9,16.5,64.2,78.6,9.8,-.32,-.11,5.75,1],[2,62.4,100.3,22.1,-.7,76.1,12.5,-.41,.03,3.55,3],[2,79.9,100.5,18.6,47.8,92.6,10.8,-.36,-.22,.24,3],[2,33.5,91.4,15.2,80.8,85.2,9.1,-.47,-.2,6.22,1],[2,67.8,71.9,20.8,38.8,85.3,11.9,-.39,.08,1.11,3]],H=Fe.map(([u,a,t,e,d,l,r,i,p,o,s],I)=>({id:I,depth:u,wide:{x:a,y:t,r:e},tall:{x:d,y:l,r},yaw:i,pitch:p,turn:o,paper:s})).sort((u,a)=>a.depth-u.depth||u.wide.y-a.wide.y);var ye=`#version 300 es
precision highp float;
layout(location=0) in vec2 st;      // where on the flat triangle, 0 to 1
layout(location=1) in float blade;
layout(location=2) in vec4 hub;     // x, y, radius, depth
layout(location=3) in vec4 pose;    // turn, yaw, pitch, roll
layout(location=4) in vec4 look;    // paper, haze, stem foot, 0
uniform vec2 size;
uniform highp int what;
out vec2 flat2; out vec3 face; out vec2 lamp; out float over; flat out vec2 kind;
const float ROOT = 1.41421356;
const float ROLL = .115;
const vec3 SUN = vec3(-.46, .62, .64);
mat3 facing(){
  float a = cos(pose.y), b = sin(pose.y), c = cos(pose.z), d = sin(pose.z), e = cos(pose.w), f = sin(pose.w);
  return mat3(e, -f, 0., f, e, 0., 0., 0., 1.) * mat3(a, 0., -b, 0., 1., 0., b, 0., a) * mat3(1., 0., 0., 0., c, d, 0., -d, c);
}
void place(vec3 p, float lift){
  // A little perspective: what comes forward is larger.
  float near = 1. + p.z * .22;
  vec2 at = hub.xy + vec2(p.x, -p.y) * hub.z * .8 * near;
  gl_Position = vec4(at.x / size.x * 2. - 1., 1. - at.y / size.y * 2., hub.w - (p.z * .004 + lift), 1.);
}
void main(){
  kind = look.xy; over = 0.; lamp = vec2(0.); face = vec3(0., 0., 1.); flat2 = st;
  mat3 m = facing();
  if (what == 1) {
    // The stem, from its foot below the picture to the back of the hub.
    float t = st.x;
    vec2 foot = vec2(look.z, size.y + 30.);
    vec2 mid = vec2(mix(look.z, hub.x, .22), mix(foot.y, hub.y, .55));
    vec2 p = mix(mix(foot, mid, t), mix(mid, hub.xy, t), t);
    vec2 d = normalize(mix(mid - foot, hub.xy - mid, t));
    float wide = max(hub.z * mix(.034, .024, t), .7);
    p += vec2(-d.y, d.x) * (st.y - .5) * 2. * wide;
    face = vec3((st.y - .5) * 2., wide, 0.);
    gl_Position = vec4(p.x / size.x * 2. - 1., 1. - p.y / size.y * 2., hub.w + .003, 1.);
    return;
  }
  if (what == 2) {
    float a = st.x * 6.2831853;
    face = vec3(cos(a), sin(a), 0.) * st.y;
    vec3 p = m * vec3(face.xy * .085, .3);
    place(p, .0006);
    return;
  }
  // s runs from the pin to the corner that is folded over, t along the edge that stays.
  float s = st.x * ROOT;
  float t = st.y * (ROOT - s) * .985;
  float roll = ROLL * (1. - .25 * st.y);
  float run = (ROOT - 3.14159265 * roll) / 2.;
  vec3 p; vec3 n; float bend = clamp((s - run) / roll, 0., 3.14159265);
  float back = max(s - run - 3.14159265 * roll, 0.);
  float side = min(s, run);
  p = vec3(side + sin(bend) * roll - back, t, roll - cos(bend) * roll);
  // The folded corner is pinned down, the free edge stands up a little.
  float free = smoothstep(0., .5, t) * .05;
  p.z += (bend > 1.57 ? back * -.05 : 0.) + free * side - .02;
  n = vec3(sin(bend), 0., -cos(bend));
  n = normalize(n + vec3(.0, -.16 * t, 0.));
  over = bend / 3.14159265;
  flat2 = vec2(p.x, p.y);
  float a = -blade * 1.57079633 - pose.x;
  mat3 turn = mat3(cos(a), sin(a), 0., -sin(a), cos(a), 0., 0., 0., 1.);
  p = turn * p; n = turn * n;
  // Where the light comes from, seen by this blade: for the shadow the flap throws.
  vec3 l = transpose(turn) * transpose(m) * SUN;
  lamp = l.xy / max(l.z, .25);
  p = m * p; face = m * n;
  place(p, 0.);
}`,De=`#version 300 es
precision highp float;
in vec2 flat2; in vec3 face; in vec2 lamp; in float over; flat in vec2 kind;
uniform highp int what;
uniform vec3 front[5]; uniform vec3 back[5];
uniform vec3 sky, stem, pin;
out vec4 color;
const vec3 SUN = normalize(vec3(-.46, .62, .64));
const float ROOT = 1.41421356;
void main(){
  vec3 c;
  if (what == 1) {
    float x = face.x;
    float edge = smoothstep(1., 1. - 1.4 / max(face.y, .8), abs(x));
    c = stem * (1.08 - .3 * x);
    c = mix(c, sky, kind.y);
    color = vec4(c, 1.) * edge;
    return;
  }
  if (what == 2) {
    float r = length(face.xy);
    float glint = smoothstep(.55, .1, length(face.xy - vec2(-.3, .34)));
    c = mix(pin * (1.05 - .35 * r), vec3(1.), glint * .55);
    color = vec4(mix(c, sky, kind.y), 1.);
    return;
  }
  int k = int(kind.x + .5);
  vec3 n = normalize(face);
  // The side of the sheet that faces us. Its normal points away from the inside of the roll.
  bool inside = n.z < 0.;
  vec3 paper = inside ? front[k] : back[k];
  if (inside) n = -n;
  float light = dot(n, SUN);
  // Thin paper: some of the light that falls on the back comes through.
  float lit = light > 0. ? light : -light * .42;
  float shade = 1.;
  if (over < .5) {
    // The flap above throws its shadow down on to the flat part.
    vec2 p = flat2 + lamp * .2;
    float under = smoothstep(-.05, .07, p.x + .02 - p.y) * smoothstep(-.02, .06, p.y) * smoothstep(.74, .64, p.x);
    shade = mix(1., .62, under);
    shade *= mix(.8, 1., smoothstep(0., .22, length(flat2)));
  } else {
    shade *= mix(1., .9, smoothstep(.16, .02, flat2.y));
  }
  float sum = (.5 + .62 * lit) * shade;
  vec3 deep = paper * paper * vec3(.72, .74, .9);
  c = mix(deep, paper, clamp(sum, 0., 1.));
  c += vec3(1.) * .16 * pow(max(dot(n, normalize(SUN + vec3(0., 0., 1.))), 0.), 24.) * shade;
  c = mix(c, sky, kind.y);
  color = vec4(min(c, 1.), 1.);
}`,j=[0,.1,.34];function Re(){let u=[],a=[],[t,e]=[30,5];for(let d=0;d<4;d++){let l=u.length/3;for(let r=0;r<=t;r++){let i=r/t,p=i+Math.sin(i*Math.PI*2)*.09;for(let o=0;o<=e;o++)if(u.push(Math.min(.999,p),o/e,d),r<t&&o<e){let s=l+r*(e+1)+o;a.push(s,s+1,s+e+2,s,s+e+2,s+e+1)}}}return{data:u,index:a}}function ve(){let u=[],a=[];for(let t=0;t<=14;t++)u.push(t/14,0,0,t/14,1,0),t<14&&a.push(t*2,t*2+1,t*2+3,t*2,t*2+3,t*2+2);return{data:u,index:a}}function Te(){let u=[0,0,0],a=[];for(let t=0;t<=24;t++)u.push(t/24,1,0),t<24&&a.push(0,t+1,t+2);return{data:u,index:a}}var X=class{constructor(a,t){this.canvas=a;this.count=t;C(this,"gl");C(this,"program");C(this,"shapes");C(this,"many");C(this,"set");let e=a.getContext("webgl2",{alpha:!0,antialias:!0});if(!e)throw new Error("no WebGL");this.gl=e,this.set=new Float32Array(t*12),this.program=e.createProgram();for(let[d,l]of[[e.VERTEX_SHADER,ye],[e.FRAGMENT_SHADER,De]]){let r=e.createShader(d);e.shaderSource(r,l),e.compileShader(r),e.attachShader(this.program,r)}e.linkProgram(this.program),this.many=e.createBuffer(),this.shapes=[ve(),Re(),Te()].map(({data:d,index:l})=>{let r=e.createVertexArray();e.bindVertexArray(r),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array(d),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,12,0),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,1,e.FLOAT,!1,12,8),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ELEMENT_ARRAY_BUFFER,new Uint16Array(l),e.STATIC_DRAW),e.bindBuffer(e.ARRAY_BUFFER,this.many);for(let i=0;i<3;i++)e.enableVertexAttribArray(2+i),e.vertexAttribPointer(2+i,4,e.FLOAT,!1,48,i*16),e.vertexAttribDivisor(2+i,1);return{vao:r,length:l.length}}),e.bindVertexArray(null)}async ready(){let{gl:a,program:t}=this,e=()=>new Promise(o=>setTimeout(o,24)),d=a.getExtension("KHR_parallel_shader_compile");if(d)for(;!a.isContextLost()&&!a.getProgramParameter(t,d.COMPLETION_STATUS_KHR);)await e();if(a.isContextLost()||!a.getProgramParameter(t,a.LINK_STATUS))return!1;let l=getComputedStyle(this.canvas),r=document.createElement("canvas").getContext("2d",{willReadFrequently:!0}),i=o=>r?(r.fillStyle=l.getPropertyValue(o).trim(),r.fillRect(0,0,1,1),[...r.getImageData(0,0,1,1).data].slice(0,3).map(s=>s/255)):[1,1,1];a.useProgram(t);let p=o=>a.getUniformLocation(t,o);return a.uniform3fv(p("front[0]"),R.flatMap(([o])=>i(o))),a.uniform3fv(p("back[0]"),R.flatMap(([,o])=>i(o))),a.uniform3fv(p("sky"),i("--hero-bg")),a.uniform3fv(p("stem"),i("--hero-stem")),a.uniform3fv(p("pin"),i("--hero-fg")),!0}draw(a,t){let{gl:e,canvas:d,program:l,set:r}=this,[i,p]=[d.clientWidth,d.clientHeight],o=Math.min(2,Math.max(1.25,devicePixelRatio)),[s,I]=[Math.round(i*o),Math.round(p*o)];if(!s||!I)return;(d.width!==s||d.height!==I)&&(d.width=s,d.height=I),a.forEach((c,x)=>{let{wheel:h}=c,S=p-c.y+30,g=Math.min(c.lean*c.lean/(2*S),S*.4),P=-Math.atan2(c.lean,S)*1.5;r.set([c.x+c.lean,c.y+g,c.r,.96-x*.03,c.angle,h.yaw+c.lean/t*.0016,h.pitch,P,h.paper,j[h.depth],c.x+h.yaw*c.r/2,0],x*12)}),e.viewport(0,0,s,I),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.enable(e.DEPTH_TEST),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.useProgram(l),e.uniform2f(e.getUniformLocation(l,"size"),i,p),e.bindBuffer(e.ARRAY_BUFFER,this.many),e.bufferData(e.ARRAY_BUFFER,r,e.DYNAMIC_DRAW);let f=e.getUniformLocation(l,"what");for(let c=0;c<this.count;c++)[1,0,2].forEach((x,h)=>{let S=this.shapes[h];e.bindVertexArray(S.vao);for(let g=0;g<3;g++)e.vertexAttribPointer(2+g,4,e.FLOAT,!1,48,c*48+g*16);e.uniform1i(f,x),e.drawElementsInstanced(e.TRIANGLES,S.length,e.UNSIGNED_SHORT,0,1)});e.bindVertexArray(null)}};var w={root:"e",hero:"i",pattern:"l",still:"t",nav:"r",brand:"s",text:"a",join:"m",reading:"n",gust:"o"};var Oe=Math.PI*.0225,Ue=.15,He=.8,_e=u=>{let a=Math.abs(u)*.15/He;return .5*1.225*Oe*a**3*Ue},N=class{constructor(a){C(this,"spins");C(this,"u",new Float32Array(1144));C(this,"v",new Float32Array(1144));C(this,"spareU",new Float32Array(1144));C(this,"spareV",new Float32Array(1144));C(this,"w",1);C(this,"h",1);C(this,"unit",1);C(this,"time",0);C(this,"breeze",1);this.spins=a.map(t=>({wheel:t,x:0,y:0,r:1,angle:t.turn,speed:0,lean:0,sway:0}))}size(a,t,e,d){[this.w,this.h,this.unit]=[a,t,e];for(let l of this.spins){let r=d?l.wheel.tall:l.wheel.wide;l.x=r.x/100*a,l.y=r.y/100*t,l.r=r.r*e}}push(a,t,e,d,l){let r=Math.hypot(e,d),i=Math.min(1,1900/(r||1)),[p,o]=[this.w/44,this.h/26];for(let s=0;s<26;s++)for(let I=0;I<44;I++){let f=Math.hypot((I+.5)*p-a,(s+.5)*o-t)/l;if(f>2)continue;let c=Math.exp(-f*f*2.2)*.5,x=s*44+I;this.u[x]+=(e*i-this.u[x])*c,this.v[x]+=(d*i-this.v[x])*c}}gust(a){for(let t=0;t<26;t++)for(let e=0;e<9;e++){let d=t*44+e,l=a*Math.sin((e+.5)/9*Math.PI)**.6;this.u[d]=Math.max(this.u[d],l*(.8+.2*Math.sin(t*.9)))}}read(a,t,e){let d=Math.min(42.999,Math.max(0,t)),l=Math.min(26-1.001,Math.max(0,e)),[r,i]=[Math.floor(d),Math.floor(l)],[p,o]=[d-r,l-i],s=i*44+r;return(a[s]*(1-p)+a[s+1]*p)*(1-o)+(a[s+44]*(1-p)+a[s+44+1]*p)*o}carrier(a,t){let{u:e,v:d}=this,l=t*44+a,r=e[l]**2+d[l]**2;for(let i=Math.max(0,t-1);i<=Math.min(25,t+1);i++)for(let p=Math.max(0,a-1);p<=Math.min(43,a+1);p++){let o=i*44+p,s=e[o]**2+d[o]**2;s>r&&([l,r]=[o,s])}return l}step(a){this.time+=a;let{u:t,v:e,spareU:d,spareV:l,unit:r}=this,[i,p]=[this.w/44,this.h/26],o=Math.exp(-a*.36);for(let f=0;f<26;f++)for(let c=0;c<44;c++){let x=f*44+c,h=this.carrier(c,f),S=c-t[h]*a/i,g=f-e[h]*a/p,P=S>-.5&&S<44-.5?o:0;d[x]=this.read(t,S,g)*P,l[x]=this.read(e,S,g)*P}[this.u,this.v,this.spareU,this.spareV]=[d,l,t,e];let s=this.breeze>0,I=this.time;for(let f of this.spins){let c=f.x/i-.5,x=f.y/p-.5,h=this.read(this.u,c,x),S=this.read(this.v,c,x),g=Math.sin(f.x/this.w*5.2-I*.42+Math.sin(f.y/160+I*.13)*1.3),P=this.breeze*230*Math.max(0,g-.45),b=Math.hypot(h,S)/r+P,k=f.r/r/50,F=Math.min(21,b*.024/k**.45),v=F>f.speed?3.4/k**.7:.5/k**.4;f.speed+=(F-f.speed)*(1-Math.exp(-a*v)),f.speed=Math.max(0,f.speed-.16*a),f.angle+=f.speed*a;let T=[.085,.062,.04][f.wheel.depth]*r,E=(h/r+P*.5)*T,y=6.4/k**.35;f.sway+=((E-f.lean)*y*y-2*.16*y*f.sway)*a,f.lean+=f.sway*a,f.speed>.02||Math.abs(f.sway)>.6?s=!0:this.breeze||(f.speed=0)}return s}get watts(){return this.spins.reduce((a,t)=>a+_e(t.speed),0)}};var Ge=25;function Ce({children:u}){let a=D(null),t=D(null),e=D(null),d=D(null),l=D(null),[r,i]=se(!1);fe(()=>{let[o,s,I]=[a.current,t.current,e.current];if(!o||!s||!I||matchMedia("(prefers-reduced-motion: reduce)").matches)return;let f=new N(H),c=null,[x,h,S,g,P,b]=[0,0,0,0,0,1],[k,F,v]=[!1,!0,!1],T=null,E=[...I.children].map(L=>({stand:L,wheel:L.querySelector("use")})),y=()=>{if(c)return c.draw(f.spins,b);f.spins.forEach((L,A)=>{let M=L.lean/(o.clientHeight-L.y+30)*57;E[A].stand.style.rotate=`${M.toFixed(2)}deg`,E[A].wheel.style.transform=`rotate(${(L.angle*57.2958).toFixed(1)}deg)`})},ee=()=>{let L=getComputedStyle(I);b=Number.parseFloat(L.fontSize)/10,f.size(o.clientWidth,o.clientHeight,b,L.zIndex==="1"),v&&y()},ae=L=>{if(x=0,k||!F||document.hidden)return;let A=Math.min(.05,h?(L-h)/1e3:.016);h=L,g+=A,f.breeze=Math.max(0,Math.min(1,(Ge-g)/5)),P+=A;let M=!0;for(;P>0;P-=1/120)M=f.step(1/120);y(),d.current&&(L-S>140||!M)&&(S=L,d.current.textContent=String(Math.round(f.watts*1e3))),M&&(x=requestAnimationFrame(ae))},q=()=>{x||k||!v||!F||document.hidden||(h=0,x=requestAnimationFrame(ae))};l.current={sweep(L,A,M){let B=T;if(T={x:L,y:A,at:M},g=0,q(),!B||M-B.at>120||M===B.at)return;let de=Math.max(.006,(M-B.at)/1e3),[Z,J]=[L-B.x,A-B.y],Q=Math.min(8,Math.ceil(Math.hypot(Z,J)/(60*b)));for(let z=1;z<=Q;z++)f.push(B.x+Z*z/Q,B.y+J*z/Q,Z/de*.8,J/de*.8,150*b)},lift(){T=null},gust(){g=0,f.gust(1300*Math.max(.55,o.clientWidth/1440)),q()}};let te=new ResizeObserver(ee);te.observe(o);let oe=new IntersectionObserver(([L])=>{F=L.isIntersecting,q()});oe.observe(o),document.addEventListener("visibilitychange",q);let ue=L=>{L.preventDefault(),c=null,i(!1)};s.addEventListener("webglcontextlost",ue);let le=()=>{k||(v=!0,ee(),l.current?.gust())};try{let L=new X(s,H.length);L.ready().then(A=>{k||(A&&(c=L,i(!0)),le())})}catch{le()}return()=>{k=!0,cancelAnimationFrame(x),te.disconnect(),oe.disconnect(),document.removeEventListener("visibilitychange",q),s.removeEventListener("webglcontextlost",ue),l.current=null}},[]);let p=o=>{let s=a.current?.getBoundingClientRect();s&&l.current?.sweep(o.clientX-s.left,o.clientY-s.top,o.timeStamp)};return n.createElement("section",{ref:a,className:w.hero,"data-live":r,onPointerMove:p,onPointerDown:p,onPointerLeave:()=>l.current?.lift(),onPointerUp:o=>o.pointerType!=="mouse"&&l.current?.lift(),onPointerCancel:()=>l.current?.lift()},n.createElement("svg",{width:"0",height:"0",className:w.pattern,"aria-hidden":"true"},n.createElement("symbol",{id:"pinwheel-sheet",viewBox:"-100 -100 200 200"},[0,90,180,270].map(o=>n.createElement("g",{key:o,transform:`rotate(${o})`},n.createElement("path",{d:"M0 0H40L46-6V-47L0-100Z",fill:"var(--front)"}),n.createElement("path",{d:"M0 0 34-49 46-51V0Z",fill:"var(--hero-fg)",opacity:".16"}),n.createElement("path",{d:"M0 0H39Q46-1 46-8V-47Z",fill:"var(--back)"}))),n.createElement("circle",{r:"6.5",fill:"var(--hero-fg)"}))),n.createElement("div",{ref:e,className:w.still,"aria-hidden":"true"},H.map(o=>n.createElement("i",{key:o.id,style:{"--x":o.wide.x,"--y":o.wide.y,"--r":o.wide.r,"--tx":o.tall.x,"--ty":o.tall.y,"--tr":o.tall.r,"--front":`var(${R[o.paper][0]})`,"--back":`var(${R[o.paper][1]})`,"--thin":Math.cos(o.yaw).toFixed(3),opacity:1-j[o.depth]}},n.createElement("svg",{viewBox:"-100 -100 200 200","aria-hidden":"true"},n.createElement("use",{href:"#pinwheel-sheet",x:"-100",y:"-100",width:"200",height:"200",style:{transform:`rotate(${Math.round(o.turn*57.2958)}deg)`}}))))),n.createElement("canvas",{ref:t}),u,n.createElement("div",{className:w.reading},n.createElement("button",{type:"button",className:w.gust,onClick:()=>l.current?.gust()},n.createElement(U,{"aria-hidden":"true"}),"Send a gust"),n.createElement("p",null,n.createElement("b",{ref:d},"0")," milliwatts ",n.createElement("span",null,"from ",H.length," paper wheels"))))}var Se=me({subsets:["latin"]}),Ee={"--hero-bg":"#c4e6f8","--hero-fg":"#0b1f4b","--hero-muted":"#2c4372","--hero-accent":"#0b1f4b","--hero-accent-fg":"#ffffff","--hero-tangerine":"#ff7a1a","--hero-white":"#ffffff","--hero-cobalt":"#1f4fe0","--hero-lime":"#b9e32b","--hero-stem":"#5f86ad","--font-display":Se.style.fontFamily,"--font-body":Se.style.fontFamily};function _(){return n.createElement("main",{className:w.root,style:Ee},n.createElement(Ce,null,n.createElement("header",{className:w.nav},n.createElement("a",{href:"#home",className:w.brand},n.createElement("svg",{viewBox:"-12 -12 24 24","aria-hidden":"true"},[0,90,180,270].map(u=>n.createElement("path",{key:u,d:"M0 0 5.5-5.5 0-11.5Z",transform:`rotate(${u})`}))),"Smallwind"),n.createElement("nav",{"aria-label":"Main"},n.createElement("a",{href:"#turbines"},"Turbines"),n.createElement("a",{href:"#members"},"Members"))),n.createElement("div",{className:w.text},n.createElement("h1",null,"Any wind",n.createElement("br",null),"will do"),n.createElement("p",null,"Small turbines on barns, schools and harbour walls, owned by the people next door."),n.createElement("a",{href:"#join",className:w.join},"Join the co-op"))))}var $=u=>typeof u=="function"||u&&typeof u=="object"&&u.$$typeof,ge=void 0,we=$(_)?_:$(ge)?ge:Object.values(G).find($),K=document.getElementById("root");K&&we?ne(K).render(n.createElement(we)):K&&(K.textContent="Template failed to load.");})();
