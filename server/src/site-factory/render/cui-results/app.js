(()=>{var re=Object.defineProperty;var se=(a,u)=>{for(var x in u)re(a,x,{get:u[x],enumerable:!0})};var n=window.React,s=n,q=n.useState,R=n.useRef,U=n.useEffect,he=n.useCallback,be=n.useMemo,ge=n.useLayoutEffect,ve=n.useContext,Se=n.createContext,ye=n.memo,we=n.useId,Me=n.Fragment,Ce=n.useReducer,ke=n.useImperativeHandle,Ee=n.forwardRef,Ae=n.useSyncExternalStore,Re=n.useTransition,Le=n.useDeferredValue,Fe=n.useDebugValue,Te=n.createElement,Pe=n.cloneElement,Ge=n.isValidElement,Be=n.Children,Oe=n.StrictMode,De=n.Suspense,Ne=n.Profiler,He=n.startTransition,Ie=n.version,ze=n.Component,Ve=n.PureComponent,qe=n.lazy;var X=window.ReactDOM,$=X.createRoot,Xe=X.hydrateRoot;var k={};se(k,{default:()=>C});var J={};function K(a){return String(a).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function ie(a){return a.replace(/_/g," ")}function le(a,u){u=u||{};let x=ie(a),e="cf-f-"+K(x),f='"'+x+'", sans-serif',h="";if(u.variable&&(h="cf-v-"+K(u.variable.replace(/^--/,"")),!J[h]&&typeof document<"u")){J[h]=1;let d=document.createElement("style");d.textContent="."+h+"{"+u.variable+":"+f+";}",document.head.appendChild(d)}return{className:e,variable:h,style:{fontFamily:f}}}var W=a=>le("Libre_Franklin",a);var ce="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}",pe=`
precision highp float;
uniform float uDpr, uTime, uHalf, uBase, uSoft;
uniform vec4 uX, uLevel, uTilt, uStir;
uniform vec3 uCool, uHot;

float box(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r;
}

vec4 column(vec2 p, float cx, float level, float tilt, float stir, float seed) {
  if (level < 1.) return vec4(0.);
  float y = p.y - uBase;
  float x = (p.x - cx) / uHalf;
  float wave = sin(x * 2.3 + uTime * 1.7 + seed) * 0.62 + sin(x * 4.4 - uTime * 2.6 + seed * 2.) * 0.38;
  // A shallow puddle barely moves, so the surface never dips below the foot.
  float top = max(level + (wave * stir + tilt * x) * smoothstep(0., 110., level), 1.);
  float up = clamp(y / max(top, 1.), 0., 1.3);
  float bloom = smoothstep(0.2, 1.05, up);
  // The glass is crisp at the foot and dissolves into light towards the surface.
  float half_ = uHalf + 7. * bloom * bloom;
  float r = min(uHalf * 0.46, top * 0.5);
  float d = box(vec2(p.x - cx, y - top * 0.5), vec2(half_, top * 0.5), r);
  float soft = mix(0.8, uSoft, bloom * bloom);
  float body = 1. - smoothstep(-soft, soft, d);

  float across = smoothstep(-1.05, 1.1, x + (up - 0.5) * 0.35);
  vec3 col = mix(uCool, uHot, across);
  // Slow light moving up inside, brighter while the level is moving.
  float drift = sin(x * 2.6 + sin(y * 0.018 - uTime * 0.9 + seed) * 1.6 + seed);
  col += (0.035 + min(stir, 16.) * 0.007) * drift;
  // The surface itself: a bright skin that follows the wave.
  float skin = exp(-pow((y - top + uSoft * 0.75) / (uSoft * 0.42), 2.));
  col = mix(col, mix(uCool, vec3(1.), 0.55), skin * 0.62 * (1. - 0.45 * across));

  float halo = exp(-max(d, 0.) / 30.) * 0.3 * (0.35 + 0.65 * bloom) * smoothstep(-70., 30., y) * (1. - smoothstep(20., 56., d));
  float a = body + (1. - body) * halo;
  vec3 light = mix(uHot, uCool, 0.25);
  return vec4(col * body + light * (1. - body) * halo, a) * smoothstep(1., 26., level);
}

void main() {
  vec2 p = gl_FragCoord.xy / uDpr;
  vec4 o = vec4(0.);
  for (int i = 0; i < 4; i++) {
    vec4 c = i == 0 ? column(p, uX.x, uLevel.x, uTilt.x, uStir.x, 0.)
      : i == 1 ? column(p, uX.y, uLevel.y, uTilt.y, uStir.y, 1.7)
      : i == 2 ? column(p, uX.z, uLevel.z, uTilt.z, uStir.z, 3.1)
      : column(p, uX.w, uLevel.w, uTilt.w, uStir.w, 4.6);
    o = c + o * (1. - c.a);
  }
  // A little dither keeps the long gradients from banding.
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  o.rgb += n / 160. * o.a;
  gl_FragColor = o;
}`;function Y(a){let u=document.createElement("canvas");u.width=1,u.height=1;let x=u.getContext("2d");return x?(x.fillStyle=a,x.fillRect(0,0,1,1),[...x.getImageData(0,0,1,1).data].slice(0,3).map(e=>e/255)):[0,.4,1]}function Z(a,u,x){let e=a.getContext("webgl",{premultipliedAlpha:!0,antialias:!1});if(!e)return null;let f=e.createProgram();for(let[i,o]of[[e.VERTEX_SHADER,ce],[e.FRAGMENT_SHADER,pe]]){let p=e.createShader(i);if(!p)return null;e.shaderSource(p,o),e.compileShader(p),e.attachShader(f,p)}if(e.linkProgram(f),!e.getProgramParameter(f,e.LINK_STATUS))return null;e.useProgram(f),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.bindAttribLocation(f,0,"a"),e.vertexAttribPointer(e.getAttribLocation(f,"a"),2,e.FLOAT,!1,0,0);let h=i=>e.getUniformLocation(f,i),d=Object.fromEntries(["uDpr","uTime","uHalf","uBase","uSoft","uX","uLevel","uTilt","uStir"].map(i=>[i,h(i)]));e.uniform3fv(h("uCool"),Y(u)),e.uniform3fv(h("uHot"),Y(x));let v=1;return{resize(i,o){v=Math.min(devicePixelRatio||1,2),a.width=Math.round(i*v),a.height=Math.round(o*v),e.viewport(0,0,a.width,a.height)},draw(i){e.uniform1f(d.uDpr,v),e.uniform1f(d.uTime,i.time),e.uniform1f(d.uHalf,i.half),e.uniform1f(d.uBase,i.base),e.uniform1f(d.uSoft,i.soft),e.uniform4fv(d.uX,i.x),e.uniform4fv(d.uLevel,i.level),e.uniform4fv(d.uTilt,i.tilt),e.uniform4fv(d.uStir,i.stir),e.drawArrays(e.TRIANGLES,0,3)}}}var c={root:"s",panel:"t",side:"g",title:"l",clients:"c",client:"e",work:"p",show:"n",stage:"d",canvas:"m",chart:"a",appear:"x",col:"h",bar:"o",top:"r",label:"i",num:"f",srOnly:"u"};var j=46,M=60,xe=330,de=130;function Q({clients:a,children:u}){let[x,e]=q(0),f=R(null),h=R(null),d=R(()=>{}),v=a[x];U(()=>{let o=f.current,p=h.current;if(!o||!p)return;let O=getComputedStyle(o),F=Z(p,O.getPropertyValue("--sec-accent-cool"),O.getPropertyValue("--sec-accent")),T=matchMedia("(prefers-reduced-motion: reduce)").matches;F&&(o.dataset.liquid="");let y=[...o.children],oe=y.map(r=>r.querySelector("[data-part=top]")),ne=y.map(r=>r.querySelector("[data-part=num]")),S=y.map(()=>({v:0,vel:0,goal:0,next:0,at:0,tilt:0,tiltVel:0,stir:0})),b={x:[0,0,0,0],half:0,room:0,soft:20},E=0,P=0,D=!1;function N(){if(!o||!p)return;let r=o.clientWidth,m=o.clientHeight;b.x=y.map(l=>l.offsetLeft+l.offsetWidth/2+M),b.half=y[0].offsetWidth/2,b.room=m-Number.parseFloat(getComputedStyle(o).paddingTop),b.soft=Math.max(9,b.half*.26),F?.resize(r+M*2,m+M*2)}function G(r){let m=S.map(l=>Math.max(l.v,0)/j*b.room);S.forEach((l,t)=>{let _=oe[t],g=ne[t];_&&(_.style.transform=`translateY(${-m[t]}px)`),y[t].style.setProperty("--level",`${m[t]}px`);let w=l.goal>0?Math.min(l.v,l.goal):l.v,A=`${Math.max(0,Math.round(w))}%`;g&&g.textContent!==A&&(g.textContent=A)}),F?.draw({time:r,x:b.x,level:m,tilt:S.map(l=>l.tilt),stir:S.map(l=>2.4+l.stir),half:b.half,base:M,soft:b.soft})}function H(r){let m=Math.min((r-P)/1e3,.032);P=r;for(let[l,t]of S.entries()){t.at&&r>=t.at&&(t.at=0,t.goal=t.next,t.tiltVel+=(l%2?-1:1)*210);for(let g=0;g<2;g++){let w=m/2,[A,ae]=t.goal>0?[21,6.6]:[90,19];t.vel+=((t.goal-t.v)*A-t.vel*ae)*w,t.v+=t.vel*w,t.tiltVel+=(-t.tilt*70-t.tiltVel*2.3)*w,t.tilt+=t.tiltVel*w}let _=Math.min(Math.abs(t.vel)*.16,13);t.stir+=(_-t.stir)*(_>t.stir?.2:.022)}G(r/1e3),E=requestAnimationFrame(H)}d.current=r=>{if(T){S.forEach((t,_)=>{t.goal=r[_],t.v=r[_]}),G(1);return}let m=performance.now(),l=S.every(t=>t.v<1);S.forEach((t,_)=>{t.goal=0,t.next=r[_],t.at=m+(l?200:xe)+_*de})},N(),o.dataset.ready="";let I=new ResizeObserver(()=>{N(),G(performance.now()/1e3)});I.observe(o);let z=new IntersectionObserver(([r])=>{cancelAnimationFrame(E),r.isIntersecting&&(D||(D=!0,d.current(y.map(m=>Number(m.dataset.value)))),!T&&(P=performance.now(),E=requestAnimationFrame(H)))},{threshold:.15});z.observe(o);function V(r){if(T||r.pointerType==="touch")return;let m=o.getBoundingClientRect(),l=r.clientX-m.left+M;b.x.forEach((t,_)=>{if(Math.abs(l-t)>b.half)return;let g=S[_];g.tiltVel+=Math.max(-26,Math.min(26,r.movementX*2.4)),g.stir=Math.min(g.stir+Math.abs(r.movementX)*.05,8)})}return o.addEventListener("pointermove",V),()=>{cancelAnimationFrame(E),I.disconnect(),z.disconnect(),o.removeEventListener("pointermove",V)}},[]);function i(o){o!==x&&(e(o),d.current(a[o].bars.map(p=>p.value)))}return s.createElement("div",{className:c.panel},s.createElement("div",{className:c.side},u,s.createElement("fieldset",{className:c.clients},s.createElement("legend",{className:c.srOnly},"Choose a client"),a.map((o,p)=>s.createElement("button",{key:o.name,type:"button",className:c.client,"aria-pressed":p===x,onClick:()=>i(p)},o.name))),s.createElement("p",{key:v.name,className:c.work,"aria-live":"polite"},v.work)),s.createElement("div",{className:c.stage},s.createElement("canvas",{ref:h,className:c.canvas}),s.createElement("ul",{ref:f,className:c.chart,"aria-label":`Results for ${v.name}`},v.bars.map((o,p)=>s.createElement("li",{key:a[0].bars[p].label,className:c.col,"data-value":o.value,style:{"--i":p,"--share":a[0].bars[p].value/j}},s.createElement("span",{className:c.srOnly},`${o.label}: ${o.value}%`),s.createElement("span",{className:c.bar,"aria-hidden":"true"}),s.createElement("span",{className:c.top,"data-part":"top","aria-hidden":"true"},s.createElement("span",{key:o.label,className:c.label},o.label),s.createElement("span",{className:c.num,"data-part":"num"},`${a[0].bars[p].value}%`)))))))}var me=W({subsets:["latin"],variable:"--font-results"}),fe=[{name:"Ottoline",work:"A checkout with two steps instead of six.",bars:[{label:"Fewer carts left behind",value:32},{label:"Fewer support tickets",value:41},{label:"More repeat orders",value:23},{label:"Bigger baskets",value:17}]},{name:"Tidewater Rail",work:"One timetable that staff and passengers both trust.",bars:[{label:"Fewer missed connections",value:18},{label:"Shorter ticket queues",value:36},{label:"More seats booked early",value:44},{label:"Fewer refund claims",value:27}]},{name:"Fernweh Bank",work:"An account you can open on the bus.",bars:[{label:"More finished sign-ups",value:45},{label:"Fewer calls to branches",value:21},{label:"Quicker card delivery",value:30},{label:"More savers after a year",value:38}]},{name:"Marrow Foods",work:"A stock tool the night shift asked for.",bars:[{label:"Less food thrown out",value:39},{label:"Faster stock counts",value:28},{label:"Fewer empty shelves",value:15},{label:"More punctual vans",value:34}]}];function C(){return s.createElement("section",{className:`${c.root} ${me.variable}`,"aria-labelledby":"results-title"},s.createElement(Q,{clients:fe},s.createElement("h2",{id:"results-title",className:c.title},"One year after we left")))}var B=a=>typeof a=="function"||a&&typeof a=="object"&&a.$$typeof,ee=void 0,te=B(C)?C:B(ee)?ee:Object.values(k).find(B),L=document.getElementById("root");L&&te?$(L).render(s.createElement(te)):L&&(L.textContent="Template failed to load.");})();
