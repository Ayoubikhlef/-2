(()=>{var He=Object.defineProperty;var _e=(a,t)=>{for(var o in t)He(a,o,{get:t[o],enumerable:!0})};var l=window.React,s=l,Ze=l.useState,xe=l.useRef,Ie=l.useEffect,Je=l.useCallback,Qe=l.useMemo,Ye=l.useLayoutEffect,je=l.useContext,$e=l.createContext,ea=l.memo,aa=l.useId,ta=l.Fragment,oa=l.useReducer,ua=l.useImperativeHandle,z=l.forwardRef,da=l.useSyncExternalStore,la=l.useTransition,ra=l.useDeferredValue,sa=l.useDebugValue,v=l.createElement,fa=l.cloneElement,ia=l.isValidElement,na=l.Children,ca=l.StrictMode,pa=l.Suspense,ma=l.Profiler,La=l.startTransition,xa=l.version,Ia=l.Component,Ca=l.PureComponent,ha=l.lazy;var Ce=window.ReactDOM,he=Ce.createRoot,Sa=Ce.hydrateRoot;var U={};_e(U,{default:()=>q});var ge=a=>a.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),Ge=a=>a.replace(/^([A-Z])|[\s-_]+(\w)/g,(t,o,e)=>e?e.toUpperCase():o.toLowerCase()),ue=a=>{let t=Ge(a);return t.charAt(0).toUpperCase()+t.slice(1)},W=(...a)=>a.filter((t,o,e)=>!!t&&t.trim()!==""&&e.indexOf(t)===o).join(" ").trim();var Se={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var we=z(({color:a="currentColor",size:t=24,strokeWidth:o=2,absoluteStrokeWidth:e,className:u="",children:d,iconNode:c,...L},g)=>v("svg",{ref:g,...Se,width:t,height:t,stroke:a,strokeWidth:e?Number(o)*24/Number(t):o,className:W("lucide",u),...L},[...c.map(([x,I])=>v(x,I)),...Array.isArray(d)?d:[d]]));var Pe=(a,t)=>{let o=z(({className:e,...u},d)=>v(we,{ref:d,iconNode:t,className:W(`lucide-${ge(ue(a))}`,`lucide-${a}`,e),...u}));return o.displayName=ue(a),o};var Ee=[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"m12 5 7 7-7 7",key:"xquz4c"}]],T=Pe("arrow-right",Ee);var ke={};function Ae(a){return String(a).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function Ve(a){return a.replace(/_/g," ")}function ze(a,t){t=t||{};let o=Ve(a),e="cf-f-"+Ae(o),u='"'+o+'", sans-serif',d="";if(t.variable&&(d="cf-v-"+Ae(t.variable.replace(/^--/,"")),!ke[d]&&typeof document<"u")){ke[d]=1;let c=document.createElement("style");c.textContent="."+d+"{"+t.variable+":"+u+";}",document.head.appendChild(c)}return{className:e,variable:d,style:{fontFamily:u}}}var Me=a=>ze("Archivo",a);var p={root:"t",nav:"n",brand:"d",links:"r",visit:"s",stage:"c",word:"p",metal:"e",copy:"i",cta:"o",range:"a"};var Be=`
precision highp float;
uniform float uTime;
uniform vec3 uPoke;
uniform float uSwell;
uniform vec4 uRipple[4];

float crease(float x, float soft) { return sqrt(x * x + soft * soft); }

vec3 shape(vec3 p) {
  float t = uTime;
  vec3 q = p + 0.24 * sin(p.yzx * vec3(2.1, 2.4, 1.9) + vec3(0.4, 1.7, 3.1) + t * vec3(0.23, 0.19, 0.27));
  float a = crease(dot(q, vec3(0.62, -0.50, 0.42)) - 0.10 + 0.16 * sin(q.y * 2.6 + t * 0.21), 0.075);
  a = mix(0.26, a, 0.42 + 0.58 * smoothstep(-0.8, 0.1, p.y + 0.2 * p.x));
  float b = crease(dot(q, vec3(0.50, 0.66, -0.36)) - 0.34 + 0.12 * sin(q.x * 3.1 - t * 0.17), 0.34);
  float r = 0.63 + 0.43 * a + 0.13 * b;
  r += 0.085 * sin(q.x * 2.7 + 0.6 + t * 0.2) * cos(q.z * 2.3 + q.y * 1.7);
  r += uSwell * 0.34 * exp((dot(p, uPoke) - 1.0) * 5.5);
  for (int i = 0; i < 4; i++) {
    vec4 w = uRipple[i];
    float d = distance(p, w.xyz);
    float front = smoothstep(0.0, 0.35, w.w * 1.7 - d);
    r += 0.046 * front * smoothstep(0.0, 0.3, d + w.w * 0.4) * exp(-w.w * 1.8 - d * 0.6) * sin(d * 10.5 - w.w * 11.0);
  }
  vec3 v = p * r * vec3(1.48, 0.84, 1.05);
  v.x += 0.16 * v.y;
  return v;
}
`,Fe=`
attribute vec3 aDir;
varying vec3 vDir;
varying vec3 vPos;
uniform mat3 uTurn;
uniform vec2 uView;
${Be}
void main() {
  vDir = aDir;
  vPos = uTurn * shape(aDir);
  gl_Position = vec4(vPos.xy / uView, -vPos.z * 0.3, 1.0);
}
`,De=`
${Be}
varying vec3 vDir;
varying vec3 vPos;
uniform mat3 uTurn;

float box(vec2 p, vec2 at, vec2 size, float soft) {
  vec2 d = smoothstep(size + soft, size - soft, abs(p - at));
  return d.x * d.y;
}

/* A grey studio: a big soft light overhead, one long strip on each side, and black flags between them. */
float studio(vec3 d) {
  float up = d.y * 0.5 + 0.5;
  float l = mix(0.22, 0.56, smoothstep(0.1, 1.0, up));
  l = mix(l, 0.74, smoothstep(-0.38, -0.82, d.y));
  l -= 0.16 * smoothstep(0.26, 0.0, abs(d.y + 0.22));
  float around = atan(d.x, d.z);
  l += 0.95 * box(vec2(around, d.y), vec2(-0.95, 0.36), vec2(0.42, 0.42), 0.20);
  l += 0.90 * box(vec2(around, d.y), vec2(1.25, 0.30), vec2(0.20, 0.58), 0.13);
  l += 0.55 * smoothstep(0.62, 0.95, d.y);
  l -= 0.34 * box(vec2(around, d.y), vec2(0.18, 0.05), vec2(0.36, 0.34), 0.30);
  l -= 0.30 * box(vec2(around, d.y), vec2(2.35, 0.0), vec2(0.45, 0.7), 0.3);
  l -= 0.20 * box(vec2(around, d.y), vec2(-2.1, 0.0), vec2(0.5, 0.6), 0.3);
  return max(l, 0.03);
}

float grain(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  vec3 p = normalize(vDir);
  vec3 s = normalize(abs(p.y) < 0.9 ? cross(p, vec3(0.0, 1.0, 0.0)) : cross(p, vec3(1.0, 0.0, 0.0)));
  vec3 u = cross(s, p);
  const float e = 0.012;
  vec3 c = shape(p);
  vec3 n = normalize(cross(shape(normalize(p + e * s)) - c, shape(normalize(p + e * u)) - c));
  if (dot(n, p) < 0.0) n = -n;
  n = normalize(uTurn * n);
  vec3 eye = vec3(0.0, 0.0, 1.0);
  float face = max(dot(n, eye), 0.0);
  vec3 r = reflect(-eye, n);
  float l = studio(r);
  /* Slightly brushed: three taps along the vertical blur the lights without a texture. */
  l = 0.5 * l + 0.25 * studio(normalize(r + vec3(0.0, 0.11, 0.0))) + 0.25 * studio(normalize(r - vec3(0.0, 0.11, 0.0)));
  float hollow = smoothstep(0.52, 0.98, length(c / vec3(1.48, 0.84, 1.05)));
  l *= mix(0.62, 1.04, hollow);
  l *= mix(0.60, 1.0, smoothstep(-0.80, -0.30, vPos.y));
  l = mix(l, 0.92, pow(1.0 - face, 5.0) * 0.6);
  l = 1.0 - exp(-l * 1.75);
  l = pow(l, 1.45);
  l += (grain(gl_FragCoord.xy) - 0.5) * 0.028;
  gl_FragColor = vec4(l * vec3(0.985, 0.992, 1.0), 1.0);
}
`;function Xe(a){let t=[],o=[],e=[(u,d)=>[1,u,d],(u,d)=>[-1,d,u],(u,d)=>[d,1,u],(u,d)=>[u,-1,d],(u,d)=>[u,d,1],(u,d)=>[d,u,-1]];for(let u of e){let d=t.length/3;for(let c=0;c<=a;c++)for(let L=0;L<=a;L++){let[g,x,I]=u(Math.tan((c/a*2-1)*(Math.PI/4)),Math.tan((L/a*2-1)*(Math.PI/4))),h=Math.hypot(g,x,I);if(t.push(g/h,x/h,I/h),c<a&&L<a){let C=d+c*(a+1)+L;o.push(C,C+a+1,C+1,C+1,C+a+1,C+a+2)}}}return{points:new Float32Array(t),index:new Uint16Array(o)}}var ye=(a,t)=>{let[o,e,u,d]=[Math.cos(a),Math.sin(a),Math.cos(t),Math.sin(t)];return[o,d*e,-u*e,0,u,d,e,-d*o,u*o]},be={x:1.48*.95,y:.84*.95},X=1.62;function Re(){let a=xe(null);return Ie(()=>{let t=a.current,o=t?.querySelector("canvas");if(!t||!o)return;let e=o.getContext("webgl",{alpha:!0,antialias:!0,premultipliedAlpha:!0});if(!e)return;let u=e.createProgram();for(let[r,f]of[[e.VERTEX_SHADER,Fe],[e.FRAGMENT_SHADER,De]]){let n=e.createShader(r);if(!n)return;e.shaderSource(n,f),e.compileShader(n),e.attachShader(u,n)}if(e.linkProgram(u),!e.getProgramParameter(u,e.LINK_STATUS))return;e.useProgram(u);let{points:d,index:c}=Xe(72),L=[e.createBuffer(),e.createBuffer()];e.bindBuffer(e.ARRAY_BUFFER,L[0]),e.bufferData(e.ARRAY_BUFFER,d,e.STATIC_DRAW),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,L[1]),e.bufferData(e.ELEMENT_ARRAY_BUFFER,c,e.STATIC_DRAW);let g=e.getAttribLocation(u,"aDir");e.enableVertexAttribArray(g),e.vertexAttribPointer(g,3,e.FLOAT,!1,0,0),e.enable(e.DEPTH_TEST),e.clearColor(0,0,0,0);let x=r=>e.getUniformLocation(u,r),I={time:x("uTime"),poke:x("uPoke"),swell:x("uSwell"),ripple:x("uRipple"),turn:x("uTurn"),view:x("uView")},h=matchMedia("(prefers-reduced-motion: reduce)"),C=new Float32Array([1,0,0,9,1,0,0,9,1,0,0,9,1,0,0,9]),K=0,Z=0,J=0,Q=0,Y=0,M=!1,O=0,H=0,S={x:0,y:0},m=[.4,.3,.86],B=Math.min(2,window.devicePixelRatio||1),j=0,le=0,w=0,$=0,ee=!0,ae=()=>{o.width=Math.round(o.clientWidth*B),o.height=Math.round(o.clientHeight*B),e.viewport(0,0,o.width,o.height)},re=(r,f)=>{let n=r/be.x,P=f/be.y,k=Math.hypot(n,P),E=k>.94?.94/k:1,A=[n*E,P*E,Math.sqrt(1-Math.min(.89,(k*E)**2))],i=ye(O,H),V=[0,1,2].map(R=>i[R*3]*A[0]+i[R*3+1]*A[1]+i[R*3+2]*A[2]),Oe=Math.hypot(V[0],V[1],V[2]);return{spot:V.map(R=>R/Oe),out:Math.max(0,k-1)}},_=()=>{let r=o.width/o.height;e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.uniform1f(I.time,1.5*Math.sin(Z*.3)+.6*Math.sin(Z*.47)),e.uniform3f(I.poke,m[0],m[1],m[2]),e.uniform1f(I.swell,J),e.uniform4fv(I.ripple,C),e.uniformMatrix3fv(I.turn,!1,ye(O,H)),e.uniform2f(I.view,X,X/r),e.drawElements(e.TRIANGLES,c.length,e.UNSIGNED_SHORT,0)},F={spot:[...m],out:1},se=r=>{let f=r-$,n=Math.min(.034,f/1e3||.016);$=r,f>21&&f<200&&j++,++le===60&&(j>18&&B>.8&&(B=Math.max(.75,B*.8),ae()),le=0,j=0),Z+=n;let P=1-Math.exp(-n*7);for(let i=0;i<3;i++)m[i]+=(F.spot[i]-m[i])*P;let k=Math.hypot(m[0],m[1],m[2])||1;for(let i=0;i<3;i++)m[i]/=k;Q+=(((M?-.55:Y)-J)*70-Q*8)*n,J+=Q*n;let A=1-Math.exp(-n*3);O+=(S.x*.22-O)*A,H+=(S.y*.14-H)*A;for(let i=3;i<16;i+=4)C[i]+=n;_(),w=requestAnimationFrame(se)},D=()=>{if(h.matches){y(),_();return}w||!ee||document.hidden||($=performance.now(),w=requestAnimationFrame(se))},y=()=>{cancelAnimationFrame(w),w=0},Ue=r=>{let f=o.getBoundingClientRect(),n=(r.clientX-f.left)/f.width*2-1,P=1-(r.clientY-f.top)/f.height*2;return{x:n*X,y:P*X*f.height/f.width}},te=r=>{let f=Ue(r);Object.assign(F,re(f.x,f.y)),Y=Math.max(.12,1-F.out*.75),S.x=Math.max(-1,Math.min(1,f.x/2.4)),S.y=Math.max(-1,Math.min(1,-f.y/1.8))},b=()=>{Y=0,S.x=0,S.y=0,M=!1},oe=r=>{C.set([...r,0],K*4),K=(K+1)%4},fe=r=>{if(!h.matches){te(r);for(let f=0;f<3;f++)m[f]=F.spot[f];M=!0,oe(F.spot)}},ie=r=>{M&&oe([...m]),M=!1,r.pointerType!=="mouse"&&b()},ne=r=>{r.detail===0&&!h.matches&&oe(re(.2,.1).spot)},G=t.closest("section")??t,ce=new IntersectionObserver(([r])=>{ee=r.isIntersecting,ee?D():y()}),pe=new ResizeObserver(()=>{ae(),w||_()}),me=()=>document.hidden?y():D(),Le=r=>{r.preventDefault(),y(),delete t.dataset.live};return ce.observe(t),pe.observe(o),G.addEventListener("pointermove",te),G.addEventListener("pointerleave",b),t.addEventListener("pointerdown",fe),t.addEventListener("click",ne),window.addEventListener("pointerup",ie),window.addEventListener("pointercancel",b),document.addEventListener("visibilitychange",me),h.addEventListener("change",D),o.addEventListener("webglcontextlost",Le),ae(),_(),t.dataset.live="",D(),()=>{y(),ce.disconnect(),pe.disconnect(),G.removeEventListener("pointermove",te),G.removeEventListener("pointerleave",b),t.removeEventListener("pointerdown",fe),t.removeEventListener("click",ne),window.removeEventListener("pointerup",ie),window.removeEventListener("pointercancel",b),document.removeEventListener("visibilitychange",me),h.removeEventListener("change",D),o.removeEventListener("webglcontextlost",Le);for(let r of L)e.deleteBuffer(r);e.deleteProgram(u)}},[]),s.createElement("button",{type:"button",className:p.metal,ref:a,"aria-label":"Press the metal"},s.createElement("img",{src:"./pictures/metal.webp",width:1600,height:1280,alt:""}),s.createElement("canvas",null))}var Ne=Me({subsets:["latin"],axes:["wdth"],variable:"--font-metal"}),ve=[{id:"taps",name:"Taps",alt:"A polished basin tap with a curved spout on a grey background"},{id:"levers",name:"Levers",alt:"A polished door lever on a round plate"},{id:"knobs",name:"Knobs",alt:"Three polished cupboard knobs in different sizes"}];function q(){return s.createElement("section",{className:`${p.root} ${Ne.variable}`,id:"top"},s.createElement("header",{className:p.nav},s.createElement("a",{href:"#top",className:p.brand},s.createElement("svg",{viewBox:"0 0 28 28","aria-hidden":"true"},s.createElement("path",{d:"M4 24V13a9 9 0 0 1 18 0v3"})),"Orrel"),s.createElement("nav",{"aria-label":"Main",className:p.links},ve.map(a=>s.createElement("a",{key:a.id,href:`#${a.id}`},a.name))),s.createElement("a",{href:"#showroom",className:p.visit},"Visit the foundry")),s.createElement("div",{className:p.stage},s.createElement("h1",{className:p.word},"Handle"),s.createElement(Re,null),s.createElement("div",{className:p.copy},s.createElement("p",null,"Taps and handles, poured in one piece and polished until the room shows up in them."),s.createElement("a",{href:"#range",className:p.cta},"See the range",s.createElement(T,{"aria-hidden":"true"})))),s.createElement("ul",{className:p.range,id:"range"},ve.map(a=>s.createElement("li",{key:a.id,id:a.id},s.createElement("a",{href:`#${a.id}`},s.createElement("span",null,a.name),s.createElement("img",{src:`./pictures/${a.id}.webp`,width:1200,height:480,alt:a.alt}))))))}var de=a=>typeof a=="function"||a&&typeof a=="object"&&a.$$typeof,Te=void 0,qe=de(q)?q:de(Te)?Te:Object.values(U).find(de),N=document.getElementById("root");N&&qe?he(N).render(s.createElement(qe)):N&&(N.textContent="Template failed to load.");})();
