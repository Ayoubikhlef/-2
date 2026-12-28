(()=>{var ce=Object.defineProperty;var le=(e,r)=>{for(var c in r)ce(e,c,{get:r[c],enumerable:!0})};var t=window.React,p=t,he=t.useState,V=t.useRef,Z=t.useEffect,Se=t.useCallback,ve=t.useMemo,be=t.useLayoutEffect,ye=t.useContext,Ce=t.createContext,Me=t.memo,Re=t.useId,we=t.Fragment,Ee=t.useReducer,Ae=t.useImperativeHandle,Fe=t.forwardRef,Pe=t.useSyncExternalStore,ke=t.useTransition,Be=t.useDeferredValue,Le=t.useDebugValue,Ge=t.createElement,Te=t.cloneElement,De=t.isValidElement,Oe=t.Children,He=t.StrictMode,Ie=t.Suspense,Ne=t.Profiler,ze=t.startTransition,Ue=t.version,Ve=t.Component,We=t.PureComponent,Je=t.lazy;var q=window.ReactDOM,X=q.createRoot,$e=q.hydrateRoot;var A={};le(A,{default:()=>E});var j={};function Q(e){return String(e).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function pe(e){return e.replace(/_/g," ")}function ee(e,r){r=r||{};let c=pe(e),o="cf-f-"+Q(c),s='"'+c+'", sans-serif',u="";if(r.variable&&(u="cf-v-"+Q(r.variable.replace(/^--/,"")),!j[u]&&typeof document<"u")){j[u]=1;let g=document.createElement("style");g.textContent="."+u+"{"+r.variable+":"+s+";}",document.head.appendChild(g)}return{className:o,variable:u,style:{fontFamily:s}}}var te=e=>ee("Archivo",e);var oe=e=>ee("Figtree",e);var f={root:"r",stage:"n",canvas:"t",content:"i",title:"a",button:"e"};var ue="attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}",de=`
precision highp float;
uniform vec2 uRes, uLamp;
uniform float uPx, uAngle, uHalf, uFloor, uPower, uTime;
uniform vec3 uBg, uBeam;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y);
}
float fbm(vec2 p){ float a = .5, v = 0.; for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + 7.1; a *= .5; } return v; }

void main(){
  vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uPx;
  vec2 size = uRes / uPx;
  vec2 dir = vec2(sin(uAngle), cos(uAngle));
  vec2 v = px - uLamp;
  float along = dot(v, dir);
  float side = v.x * dir.y - v.y * dir.x;
  float dist = length(v);
  float tanH = tan(uHalf);

  // Pool: where the cone meets the floor, seen almost edge on.
  float drop = uFloor - uLamp.y;
  float hitX = uLamp.x + drop * tan(uAngle);
  float rx = drop * tanH / (cos(uAngle) * cos(uAngle)) * 1.12;
  vec2 e = vec2((px.x - hitX) / rx, (px.y - uFloor) / (rx * .17));
  float d = length(e);
  float floorMask = smoothstep(-rx * .10, rx * .03, px.y - uFloor);

  // Air: soft-edged cone with a few brighter shafts in it.
  float w = max(along, 0.) * tanH + 5.;
  float u = side / w;
  float cone = pow(max(0., 1. - u * u), 1.35) * step(0., along);
  float a = side / max(along, 1.) / tanH;
  float shafts = .52 + .5 * noise(vec2(a * 3.1 + 4., uTime * .05)) + .42 * pow(noise(vec2(a * 8.5 - 2., uTime * .07 + 9.)), 2.);
  float haze = .72 + .56 * fbm(vec2(px.x * .0042 - uTime * .035, px.y * .0032 + uTime * .02));
  float fall = 1. / (1. + along / size.y * 2.7);
  float air = cone * shafts * haze * fall * smoothstep(0., size.y * .05, along);
  // The cone ends on the near edge of the pool.
  float front = uFloor + rx * .17 * sqrt(max(0., 1. - e.x * e.x)) ;
  air *= 1. - smoothstep(uFloor - rx * .12, front, px.y);

  // Floor: worn boards, only visible where the light lands.
  float depth = max(px.y - uFloor + rx * .3, 1.);
  float grain = fbm(vec2((px.x - size.x * .5) / depth * 5., 900. / depth)) ;
  float wear = fbm(vec2(px.x * .012, px.y * .11));
  float pool = exp(-d * d * 1.9) * .82 + exp(-d * 1.5) * .15;
  float boards = pool * floorMask * (.35 + .55 * wear + .45 * grain);

  float glare = exp(-dist / (size.y * .017)) * 1.1 + exp(-dist / (size.y * .075)) * .28;
  float spill = exp(-dist / (size.y * .55)) * .035;

  float l = (air * .62 + boards * .78 + glare + spill) * uPower;
  vec3 c = uBg + uBeam * l * (1. - .25 * l);
  c += (hash(gl_FragCoord.xy + fract(uTime)) - .5) / 128.;
  gl_FragColor = vec4(c, 1.);
}`,W=(e,r,c)=>Math.min(c,Math.max(r,e));function _e(e){let r=e.createProgram();if(!r)return null;for(let[c,o]of[[e.VERTEX_SHADER,ue],[e.FRAGMENT_SHADER,de]]){let s=e.createShader(c);if(!s)return null;e.shaderSource(s,o),e.compileShader(s),e.attachShader(r,s)}return e.linkProgram(r),e.getProgramParameter(r,e.LINK_STATUS)?r:null}function ne(e){let r=document.createElement("canvas").getContext("2d",{willReadFrequently:!0});return r?(r.fillStyle=e,r.fillRect(0,0,1,1),[...r.getImageData(0,0,1,1).data.slice(0,3)].map(c=>c/255)):[0,0,0]}function re({children:e}){let r=V(null),c=V(null);return Z(()=>{let o=r.current,s=c.current;if(!o||!s)return;let u=matchMedia("(prefers-reduced-motion: reduce)").matches,g=[...o.querySelectorAll("[data-lit]")],n=s.getContext("webgl",{antialias:!1,alpha:!1}),b=n&&_e(n),x={};if(n&&b){n.useProgram(b),n.bindBuffer(n.ARRAY_BUFFER,n.createBuffer()),n.bufferData(n.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),n.STATIC_DRAW);let i=n.getAttribLocation(b,"p");n.enableVertexAttribArray(i),n.vertexAttribPointer(i,2,n.FLOAT,!1,0,0);for(let l of"uRes uLamp uPx uAngle uHalf uFloor uPower uTime uBg uBeam".split(" "))x[l]=n.getUniformLocation(b,l);let a=getComputedStyle(o);n.uniform3fv(x.uBg,ne(a.getPropertyValue("--sec-bg"))),n.uniform3fv(x.uBeam,ne(a.getPropertyValue("--sec-beam"))),s.dataset.on=""}let F=1,y=1,C=0,M=0,T=.2,h=0,D=1;function Y(){if(!o||!s)return;F=o.clientWidth,y=o.clientHeight,s.width=Math.round(F*D),s.height=Math.round(y*D);let i=F<700;C=F*(i?.66:.57),M=y*.045;let a=o.getBoundingClientRect(),l=g[0].getBoundingClientRect(),U=l.top-a.top+l.height/2,v=_=>Math.atan2(_-a.left-C,U-M);h=(v(l.left)+v(l.right))/2,T=W((v(l.right)-v(l.left))/2/.74,.22,.56);for(let _ of g){let K=_.getBoundingClientRect();_.style.setProperty("--lx",`${(C-(K.left-a.left)).toFixed(1)}px`),_.style.setProperty("--ly",`${(M-(K.top-a.top)).toFixed(1)}px`),_.style.setProperty("--half",`${T.toFixed(4)}rad`)}}let m=h,O=0,P=null,H=1,R=0,k=0,d=0,I=!0;function B(){o&&(o.style.setProperty("--angle",`${m.toFixed(4)}rad`),o.style.setProperty("--power",H.toFixed(3)),!(!n||!b||!s)&&(n.viewport(0,0,s.width,s.height),n.uniform2f(x.uRes,s.width,s.height),n.uniform2f(x.uLamp,C,M),n.uniform1f(x.uPx,D),n.uniform1f(x.uAngle,m),n.uniform1f(x.uHalf,T),n.uniform1f(x.uFloor,y*.845),n.uniform1f(x.uPower,H),n.uniform1f(x.uTime,d),n.drawArrays(n.TRIANGLES,0,3)))}let w=1.25;function ie(i){let a=i-w;return a<0?.34*W(i/.35,0,1):a<.07?.95:a<.17?.06:a<.23?.7:a<.33?.22:1-.78*Math.exp(-(a-.33)/.12)}function N(i){let a=Math.min(.034,(i-k)/1e3);k=i,d+=a,H=d<w+1.4?ie(d):1;let U=P!==null&&d>w?P:h,v=d<w+.4?17:42,_=d<w+.4?7:10.5;O+=((U-m)*v-O*_)*a,m+=O*a,B(),R=I?requestAnimationFrame(N):0}Y(),u?(m=h,d=4,B()):(m=h-.95,B(),k=performance.now(),R=requestAnimationFrame(N)),o.dataset.live="";let z=new ResizeObserver(()=>{Y(),u&&(m=h),B()});z.observe(o);for(let i of g)z.observe(i);let $=new IntersectionObserver(([i])=>{I=i.isIntersecting,I&&!R&&!u&&(k=performance.now(),R=requestAnimationFrame(N))});$.observe(o);function L(i){if(!o)return;let a=o.getBoundingClientRect(),l=Math.max(i.clientY-a.top-M,y*.24);P=W(Math.atan2(i.clientX-a.left-C,l),-.98,.98)}let S=()=>{P=null};return o.addEventListener("pointermove",L),o.addEventListener("pointerdown",L),o.addEventListener("pointerleave",S),o.addEventListener("pointercancel",S),o.addEventListener("focusin",S),()=>{cancelAnimationFrame(R),z.disconnect(),$.disconnect(),o.removeEventListener("pointermove",L),o.removeEventListener("pointerdown",L),o.removeEventListener("pointerleave",S),o.removeEventListener("pointercancel",S),o.removeEventListener("focusin",S)}},[]),p.createElement("div",{className:f.stage,ref:r},p.createElement("canvas",{ref:c,className:f.canvas}),p.createElement("div",{className:f.content},e))}var fe=te({subsets:["latin"],axes:["wdth"],variable:"--font-cta-display"}),me=oe({subsets:["latin"],variable:"--font-cta-body"});function E(){return p.createElement("section",{className:`${f.root} ${fe.variable} ${me.variable}`,"aria-labelledby":"cta-title"},p.createElement(re,null,p.createElement("h2",{id:"cta-title",className:f.title,"data-lit":!0},"Friday is",p.createElement("br",null),"still open"),p.createElement("a",{href:"#book",className:f.button,"data-lit":!0},"Book the stage")))}var J=e=>typeof e=="function"||e&&typeof e=="object"&&e.$$typeof,ae=void 0,se=J(E)?E:J(ae)?ae:Object.values(A).find(J),G=document.getElementById("root");G&&se?X(G).render(p.createElement(se)):G&&(G.textContent="Template failed to load.");})();
