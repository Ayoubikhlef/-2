(()=>{var te=Object.defineProperty;var oe=(t,r)=>{for(var e in r)te(t,e,{get:r[e],enumerable:!0})};var o=window.React,n=o,P=o.useState,S=o.useRef,T=o.useEffect,de=o.useCallback,fe=o.useMemo,xe=o.useLayoutEffect,_e=o.useContext,me=o.createContext,ge=o.memo,he=o.useId,be=o.Fragment,Se=o.useReducer,ye=o.useImperativeHandle,ve=o.forwardRef,we=o.useSyncExternalStore,Ce=o.useTransition,Ee=o.useDeferredValue,Me=o.useDebugValue,Re=o.createElement,Ae=o.cloneElement,ke=o.isValidElement,Pe=o.Children,Le=o.StrictMode,Fe=o.Suspense,Ge=o.Profiler,Be=o.startTransition,Te=o.version,Oe=o.Component,Ne=o.PureComponent,Ie=o.lazy;var z=window.ReactDOM,U=z.createRoot,He=z.hydrateRoot;var k={};oe(k,{default:()=>A});var j={};function V(t){return String(t).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function ne(t){return t.replace(/_/g," ")}function re(t,r){r=r||{};let e=ne(t),l="cf-f-"+V(e),x='"'+e+'", sans-serif',p="";if(r.variable&&(p="cf-v-"+V(r.variable.replace(/^--/,"")),!j[p]&&typeof document<"u")){j[p]=1;let g=document.createElement("style");g.textContent="."+p+"{"+r.variable+":"+x+";}",document.head.appendChild(g)}return{className:l,variable:p,style:{fontFamily:x}}}var Y=t=>re("Outfit",t);var ae=`
attribute vec2 a;
uniform float t, layer, curl, aspect, radius, span;
uniform vec2 home, hub;
uniform vec2 pulses[8];
varying float v, turn, glow, along;
const float PI = 3.14159265;

void main() {
  float u = a.x;
  v = a.y;
  along = u;
  float c = u - 0.5;
  float open = 1.0 - curl;

  // Centre line: an arc whose total bend goes from a hint to a full circle.
  float bend = mix(0.32, 2.0 * PI, curl);
  float len = mix(span, 2.0 * PI * radius, curl);
  float ang = bend * c;
  vec2 p = len / bend * vec2(sin(ang), 1.0 - cos(ang));
  vec2 n = vec2(-sin(ang), cos(ang));
  p += mix(home, hub - vec2(0.0, radius), curl);

  float wave = 0.24 * sin(u * 5.2 + t * 0.21 + layer * 0.55)
             + 0.10 * sin(u * 10.5 - t * 0.33 + layer * 1.7);
  p += n * wave * open;
  p += n * radius * 0.035 * sin(u * 6.0 * PI + t * 0.9 + layer * 2.1) * curl;

  // Each keystroke is a bump that runs outwards from under the field.
  glow = 0.0;
  float push = 0.0;
  for (int i = 0; i < 8; i++) {
    float age = pulses[i].x;
    float d = (abs(c) - age * 0.42) / 0.045;
    float k = exp(-d * d) * exp(-age * 1.5) * pulses[i].y;
    glow += k;
    push += k * (mod(float(i), 2.0) * 2.0 - 1.0);
  }
  glow = min(glow, 1.0);
  p += n * push * mix(0.085, 0.035, curl);

  float flow = 1.1 + u * 5.4 + sin(u * 3.1 + t * 0.24) * 0.9 + layer * 0.42 + t * 0.07;
  float loop = 2.0 * PI * u * 2.0 + t * 0.45 + layer * 2.094;
  turn = mix(flow, loop, curl);

  float taper = pow(max(sin(PI * u), 0.0), 0.75);
  float wide = mix((0.42 - layer * 0.07) * taper, radius * 0.165, curl) * (1.0 + glow * 0.3);
  vec3 q = vec3(p + n * cos(turn) * v * wide, sin(turn) * v * wide);
  q.x += open * v * wide * 0.55 * sin(turn * 0.5);
  float w = 1.0 - q.z * 0.55;
  gl_Position = vec4(q.x / aspect, q.y, 0.0, w);
}`,se=`
precision highp float;
uniform vec3 warm, cold;
uniform float curl, layer;
varying float v, turn, glow, along;

float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

void main() {
  float face = abs(cos(turn));
  float sheen = pow(0.5 + 0.5 * sin(turn * 2.0 + v * 1.6 + layer), 3.0);
  float body = pow(max(1.0 - v * v, 0.0), 1.3);
  float ends = mix(smoothstep(0.0, 0.22, along) * smoothstep(1.0, 0.78, along), 1.0, smoothstep(0.7, 1.0, curl));

  // Ice: a soft lit veil. Amber: a hot filament along one edge, with its own halo.
  float edge = (1.0 - v) * 0.5;
  float hot = smoothstep(0.12, 0.95, 0.5 + 0.5 * sin(turn * 1.0 + 0.9 + layer * 1.3));
  hot = mix(hot, 0.75, curl);
  float line = smoothstep(0.0, 0.012, edge) * exp(-edge * mix(46.0, 16.0, curl));
  float halo = smoothstep(0.0, 0.10, edge) * exp(-edge * 7.0);
  vec3 col = cold * body * (0.05 + 0.40 * sheen * (0.35 + 0.65 * face)) * mix(1.0, 0.9, curl);
  col += warm * hot * (line * 1.15 + halo * 0.42);
  col += mix(warm, vec3(1.0, 0.93, 0.84), 0.45) * hot * line * 0.55;
  col = mix(col, warm * (body * 0.34 + line * 0.9), glow * 0.8);
  col *= ends;
  col += (hash(gl_FragCoord.xy) - 0.5) / 190.0 * step(0.004, max(col.r, col.b));
  gl_FragColor = vec4(max(col, 0.0), 1.0);
}`;function O(t){let r=document.createElement("canvas");r.width=r.height=1;let e=r.getContext("2d");if(!e)return[1,1,1];e.fillStyle=t,e.fillRect(0,0,1,1);let[l,x,p]=e.getImageData(0,0,1,1).data;return[l/255,x/255,p/255]}var ie=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;function W(t,r){let e=t.getContext("webgl",{alpha:!1,antialias:!0});if(!e)return null;let l=e.createProgram();for(let[a,c]of[[e.VERTEX_SHADER,ae],[e.FRAGMENT_SHADER,se]]){let s=e.createShader(a);if(!s)return null;e.shaderSource(s,c),e.compileShader(s),e.attachShader(l,s)}if(e.linkProgram(l),!e.getProgramParameter(l,e.LINK_STATUS))return console.error(e.getProgramInfoLog(l)),null;e.useProgram(l);let x=[],p=[];for(let a=0;a<=420;a++)for(let c=0;c<=20;c++){if(x.push(a/420,c/20*2-1),a===420||c===20)continue;let s=a*21+c;p.push(s,s+1,s+20+1,s+1,s+20+2,s+20+1)}e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array(x),e.STATIC_DRAW),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ELEMENT_ARRAY_BUFFER,new Uint16Array(p),e.STATIC_DRAW);let g=e.getAttribLocation(l,"a");e.enableVertexAttribArray(g),e.vertexAttribPointer(g,2,e.FLOAT,!1,0,0),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE);let u=a=>e.getUniformLocation(l,a),d={t:u("t"),layer:u("layer"),curl:u("curl"),aspect:u("aspect"),radius:u("radius"),span:u("span"),home:u("home"),hub:u("hub"),pulses:u("pulses")},h=getComputedStyle(t);e.uniform3fv(u("warm"),O(h.getPropertyValue("--sec-warm"))),e.uniform3fv(u("cold"),O(h.getPropertyValue("--sec-cold"))),e.clearColor(...O(h.getPropertyValue("--sec-bg")),1);let y=matchMedia("(prefers-reduced-motion: reduce)"),v=new Float32Array(8).fill(-99),_=new Float32Array(16),C=0,f=0,b=!0,F=0,E=9,w=0,M=0;function $(){let a=Math.min(devicePixelRatio||1,1.75),c=Math.round(t.clientWidth*a),s=Math.round(t.clientHeight*a);c===t.width&&s===t.height||(t.width=c,t.height=s,e?.viewport(0,0,c,s))}function G(){if(!e)return;let a=t.clientWidth,c=t.clientHeight,s=a/c,R=r.getBoundingClientRect(),H=t.getBoundingClientRect(),Q=((R.left+R.width/2-H.left)/a*2-1)*s,ee=1-(R.top+R.height/2-H.top)/c*2;for(let m=0;m<8;m++)_[m*2]=E-v[m],_[m*2+1]=E-v[m]<4?1:0;e.clear(e.COLOR_BUFFER_BIT),e.uniform1f(d.t,E),e.uniform1f(d.curl,ie(w)),e.uniform1f(d.aspect,s),e.uniform1f(d.radius,R.width/c),e.uniform1f(d.span,Math.max(s*2.25,2.1)),e.uniform2f(d.home,0,.3),e.uniform2f(d.hub,Q,ee),e.uniform2fv(d.pulses,_);for(let m=0;m<3;m++)e.uniform1f(d.layer,m),e.drawElements(e.TRIANGLES,p.length,e.UNSIGNED_SHORT,0)}function X(a){f=0;let c=Math.min((a-F)/1e3,.05);F=a,E+=c;let s=c/1.9;w=M>w?Math.min(M,w+s):Math.max(M,w-s),G(),B()}function B(){if(!(f||!b)){if(y.matches){w=M,G();return}f=requestAnimationFrame(X)}}let I=new ResizeObserver(()=>{$(),G()});I.observe(t);let D=new IntersectionObserver(([a])=>{b=a.isIntersecting,F=performance.now(),b&&B()});return D.observe(t),{pulse(){y.matches||(v[C]=E,C=(C+1)%8)},curl(a){M=a?1:0,y.matches&&B()},stop(){cancelAnimationFrame(f),f=0,b=!1,I.disconnect(),D.disconnect()}}}var i={root:"g",stage:"e",layer:"x",ribbon:"m",word:"a",ask:"i",title:"s",panel:"p",lead:"d",note:"l",row:"c",field:"o",button:"r",again:"f",error:"h",ring:"t",place:"n"};function le(t){let r=7;for(let e of t.toLowerCase())r=(r*31+e.charCodeAt(0))%9973;return 212+r%640}function J(){let t=S(null),r=S(null),e=S(null),l=S(null),x=S(null),p=S(!1),[g,u]=P(""),[d,h]=P(""),[y,v]=P(null),_=y!==null;T(()=>{if(!t.current||!r.current)return;let f=W(t.current,r.current);return x.current=f,()=>f?.stop()},[]),T(()=>{x.current?.curl(_),_?l.current?.focus({preventScroll:!0}):p.current&&e.current?.focus({preventScroll:!0}),p.current=_},[_]);function C(f){f.preventDefault();let b=g.trim();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(b)){h("That address looks unfinished. Try ayoub.office.services@gmail.com."),e.current?.focus();return}h(""),v(le(b))}return n.createElement("div",{className:i.stage,"data-joined":_||void 0},n.createElement("div",{className:i.layer,"aria-hidden":"true"},n.createElement("canvas",{ref:t,className:i.ribbon})),n.createElement("p",{className:i.word,"aria-hidden":"true"},"Morrow"),n.createElement("div",{className:i.ask,inert:_},n.createElement("h2",{id:"waitlist-title",className:i.title},"Almost morning"),n.createElement("form",{className:i.panel,onSubmit:C,noValidate:!0},n.createElement("p",{className:i.lead},"Be there at first light"),n.createElement("p",{className:i.note},"Morrow is a bedside lamp that rises with the sun. The first 900 ship in March."),n.createElement("div",{className:i.row},n.createElement("input",{ref:e,className:i.field,type:"email",name:"email",autoComplete:"email",placeholder:"Your email","aria-label":"Your email","aria-invalid":d?!0:void 0,"aria-describedby":"waitlist-error",value:g,onChange:f=>{u(f.target.value),h(""),x.current?.pulse()}}),n.createElement("button",{className:i.button,type:"submit"},"Save my place")),n.createElement("p",{id:"waitlist-error",className:i.error,role:"alert"},d))),n.createElement("div",{ref:r,className:i.ring,inert:!_},n.createElement("h3",{ref:l,className:i.place,tabIndex:-1},n.createElement("span",null,"You are number")," ",n.createElement("strong",null,y??212)," ",n.createElement("span",null,"in line")),n.createElement("button",{className:i.again,type:"button",onClick:()=>v(null)},"Change email")))}var q=Y({subsets:["latin"],weight:["300","400","500","600"]}),pe={"--sec-bg":"#060708","--sec-fg":"#f4f1ec","--sec-muted":"#a9afb6","--sec-accent":"#f4f1ec","--sec-accent-fg":"#17191c","--sec-warm":"#ff8a2b","--sec-cold":"#8fb4d6","--sec-glass":"rgba(20, 25, 31, 0.44)","--sec-glass-line":"rgba(205, 224, 242, 0.2)","--sec-field":"rgba(4, 5, 7, 0.72)","--sec-error":"#ffb27a","--sec-word-line":"rgba(205, 224, 242, 0.36)","--font-display":q.style.fontFamily,"--font-body":q.style.fontFamily};function A(){return n.createElement("section",{className:i.root,style:pe,"aria-labelledby":"waitlist-title"},n.createElement(J,null))}var N=t=>typeof t=="function"||t&&typeof t=="object"&&t.$$typeof,K=void 0,Z=N(A)?A:N(K)?K:Object.values(k).find(N),L=document.getElementById("root");L&&Z?U(L).render(n.createElement(Z)):L&&(L.textContent="Template failed to load.");})();
