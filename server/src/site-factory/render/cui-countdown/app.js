(()=>{var ne=Object.defineProperty;var re=(t,e)=>{for(var r in e)ne(t,r,{get:e[r],enumerable:!0})};var n=window.React,a=n,z=n.useState,v=n.useRef,H=n.useEffect,me=n.useCallback,ge=n.useMemo,U=n.useLayoutEffect,he=n.useContext,Se=n.createContext,be=n.memo,ye=n.useId,we=n.Fragment,Ee=n.useReducer,ve=n.useImperativeHandle,Ce=n.forwardRef,Me=n.useSyncExternalStore,Te=n.useTransition,Re=n.useDeferredValue,ke=n.useDebugValue,Ae=n.createElement,Le=n.cloneElement,De=n.isValidElement,Pe=n.Children,Be=n.StrictMode,Fe=n.Suspense,Oe=n.Profiler,Ge=n.startTransition,Ne=n.version,Ie=n.Component,ze=n.PureComponent,He=n.lazy;var q=window.ReactDOM,W=q.createRoot,qe=q.hydrateRoot;var M={};re(M,{default:()=>C});var V={};function K(t){return String(t).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function se(t){return t.replace(/_/g," ")}function ae(t,e){e=e||{};let r=se(t),m="cf-f-"+K(r),i='"'+r+'", sans-serif',u="";if(e.variable&&(u="cf-v-"+K(e.variable.replace(/^--/,"")),!V[u]&&typeof document<"u")){V[u]=1;let s=document.createElement("style");s.textContent="."+u+"{"+e.variable+":"+i+";}",document.head.appendChild(s)}return{className:m,variable:u,style:{fontFamily:i}}}var j=t=>ae("Instrument_Sans",t);var d={root:"n",frame:"x",head:"o",ticket:"i",acts:"t",title:"p",clock:"a",cell:"e",figure:"r",unit:"l",act:"s",line:"d",set:"g",layer:"f",sheets:"c",srOnly:"h"};var ce=`
attribute vec2 a;
uniform vec2 view, origin, size, drop;
uniform vec3 spin;
uniform float line, radius, shadow;
varying vec2 uv;
varying float bend, lift;
const float PI = 3.14159265;

void main() {
  uv = a;
  vec2 p = a * size;
  vec2 n = normalize(vec2(-0.42, -0.9));
  float s = dot(p - size, n);
  float e = line - s;
  float z = 0.0;
  bend = 0.0;
  if (e > 0.0) {
    float ang = min(e / radius, PI);
    float along = line - radius * sin(ang) + max(e - PI * radius, 0.0);
    p += n * (along - s);
    z = radius * (1.0 - cos(ang));
    bend = ang;
  }
  // Tumble around the middle of the sheet.
  vec3 q = vec3(p - size * vec2(0.5, 0.42), z);
  float c = cos(spin.x), d = sin(spin.x);
  q.yz = vec2(q.y * c - q.z * d, q.y * d + q.z * c);
  c = cos(spin.y); d = sin(spin.y);
  q.xz = vec2(q.x * c + q.z * d, -q.x * d + q.z * c);
  c = cos(spin.z); d = sin(spin.z);
  q.xy = vec2(q.x * c - q.y * d, q.x * d + q.y * c);
  lift = q.z + drop.y * 0.12;
  float w = 1.0 - clamp(q.z, -500.0, 500.0) / 1500.0;
  vec2 at = origin + size * vec2(0.5, 0.42) + drop + q.xy / w;
  at += shadow * vec2(10.0, 16.0) * clamp(max(lift, z) / 60.0, 0.0, 2.2);
  gl_Position = vec4(at.x / view.x * 2.0 - 1.0, 1.0 - at.y / view.y * 2.0, -q.z / 1200.0, 1.0);
}`,le=`
precision highp float;
uniform sampler2D page;
uniform vec3 paper, back, ink;
uniform vec2 size;
uniform float shadow, loose, tilt;
varying vec2 uv;
varying float bend, lift;

void main() {
  if (shadow > 0.5) {
    gl_FragColor = vec4(ink * 0.17, 0.17) * smoothstep(0.0, 14.0, lift + bend * 20.0);
    return;
  }
  vec3 col;
  if (gl_FrontFacing) {
    float mark = texture2D(page, uv).a;
    // The crest of the roll catches the light, then falls into shade.
    float light = 1.0 + 0.16 * sin(bend * 2.0) * step(bend, 1.6) - 0.24 * smoothstep(0.7, 1.7, bend);
    col = mix(paper * (light + tilt * loose), ink, mark);
  } else {
    float light = 0.80 + 0.22 * smoothstep(1.4, 3.1, bend);
    col = back * (light + tilt * loose);
  }
  vec2 edge = min(uv, 1.0 - uv) * size;
  col = mix(col, ink, loose * 0.55 * (1.0 - smoothstep(0.4, 1.4, min(edge.x, edge.y))));
  gl_FragColor = vec4(col, 1.0);
}`;function D(t){let e=document.createElement("canvas");e.width=e.height=1;let r=e.getContext("2d");if(!r)return[0,0,0];r.fillStyle=t,r.fillRect(0,0,1,1);let[m,i,u]=r.getImageData(0,0,1,1).data;return[m/255,i/255,u/255]}function X(t,e,r,m){let i=getComputedStyle(e),u=e.getBoundingClientRect();t.font=`${i.fontWeight} ${i.fontSize} ${i.fontFamily}`,t.letterSpacing=i.letterSpacing==="normal"?"0px":i.letterSpacing,t.textAlign="left";let s=t.measureText(r),c=s.fontBoundingBoxAscent,x=(u.height-c-s.fontBoundingBoxDescent)/2+c;t.fillText(r,u.left-m.left+(u.width-s.width)/2,u.top-m.top+x)}function Y(t){if(matchMedia("(prefers-reduced-motion: reduce)").matches)return null;let e=t.getContext("webgl",{alpha:!0,antialias:!0,stencil:!0,depth:!0});if(!e)return null;let r=e.createProgram();for(let[o,l]of[[e.VERTEX_SHADER,ce],[e.FRAGMENT_SHADER,le]]){let p=e.createShader(o);if(!p)return null;e.shaderSource(p,l),e.compileShader(p),e.attachShader(r,p)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))return console.error(e.getProgramInfoLog(r)),null;e.useProgram(r);let m=[],i=[];for(let o=0;o<=26;o++)for(let l=0;l<=20;l++){if(m.push(l/20,o/26),l===20||o===26)continue;let p=o*21+l;i.push(p,p+20+1,p+1,p+1,p+20+1,p+20+2)}e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array(m),e.STATIC_DRAW),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ELEMENT_ARRAY_BUFFER,new Uint16Array(i),e.STATIC_DRAW);let u=e.getAttribLocation(r,"a");e.enableVertexAttribArray(u),e.vertexAttribPointer(u,2,e.FLOAT,!1,0,0);let s=o=>e.getUniformLocation(r,o),c={view:s("view"),origin:s("origin"),size:s("size"),drop:s("drop"),spin:s("spin"),line:s("line"),radius:s("radius"),shadow:s("shadow"),loose:s("loose"),tilt:s("tilt")},x=getComputedStyle(t);e.uniform3fv(s("paper"),D(x.getPropertyValue("--sec-bg"))),e.uniform3fv(s("back"),D(x.getPropertyValue("--sec-paper-back"))),e.uniform3fv(s("ink"),D(x.getPropertyValue("--sec-fg"))),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA);let g=document.createElement("canvas"),f=[],y=0,A=0,L=0,B=!0,S=1;function F(){if(!e)return;S=Math.min(devicePixelRatio||1,1.75);let o=Math.round(t.clientWidth*S),l=Math.round(t.clientHeight*S);o!==t.width&&(t.width=o),l!==t.height&&(t.height=l),e.viewport(0,0,o,l),e.uniform2f(c.view,t.clientWidth,t.clientHeight)}function te(o){if(!e)return;let l=Math.max(o.age,0),p=o.w*.42+o.h*.9,T=1-(1-Math.min(l/.46,1))**2.4,_=Math.max(l-.34,0),b=Math.min(_/.7,1),h=p*(.66*T-.3*b*b*(3-2*b)),R=Math.sin(_*5.2)*26*o.side;e.uniform2f(c.origin,o.x,o.y),e.uniform2f(c.size,o.w,o.h),e.uniform2f(c.drop,R+_*46*o.side,-70*_+1050*_*_);let E=Math.min(_*1.5,1.15);e.uniform3f(c.spin,E*.75,E*.4*o.side,_*o.twist),e.uniform1f(c.line,h),e.uniform1f(c.radius,o.h*(.13+.12*b)),e.uniform1f(c.loose,Math.min(l/.12,1)),e.uniform1f(c.tilt,Math.min(_*.5,.1)),e.bindTexture(e.TEXTURE_2D,o.texture),e.clear(e.DEPTH_BUFFER_BIT|e.STENCIL_BUFFER_BIT),l>0&&(e.uniform1f(c.shadow,1),e.disable(e.DEPTH_TEST),e.enable(e.STENCIL_TEST),e.stencilFunc(e.EQUAL,0,255),e.stencilOp(e.KEEP,e.KEEP,e.INCR),e.drawElements(e.TRIANGLES,i.length,e.UNSIGNED_SHORT,0),e.disable(e.STENCIL_TEST)),e.uniform1f(c.shadow,0),e.enable(e.DEPTH_TEST),e.drawElements(e.TRIANGLES,i.length,e.UNSIGNED_SHORT,0)}function O(){if(e){e.clear(e.COLOR_BUFFER_BIT);for(let o=f.length-1;o>=0;o--)te(f[o])}}function G(o){y=0;let l=Math.min((o-A)/1e3,.05);A=o;for(let p of f)p.age+=l;f=f.filter(p=>p.age<1.7?!0:(e?.deleteTexture(p.texture),!1)),O(),f.length&&(y=requestAnimationFrame(G))}let N=new ResizeObserver(F);N.observe(t),F();let I=new IntersectionObserver(([o])=>{B=o.isIntersecting});return I.observe(t),{tear(o,l,p){if(!B||document.hidden||f.length>9)return;let w=g.getContext("2d"),T=o.querySelector("[data-figure]"),_=o.querySelector("[data-unit]");if(!w||!T||!_)return;let b=o.getBoundingClientRect(),h=new DOMRect(b.left+o.clientLeft,b.top+o.clientTop,o.clientWidth,o.clientHeight),R=t.getBoundingClientRect();g.width=Math.round(h.width*S),g.height=Math.round(h.height*S),w.scale(S,S),X(w,T,l,h),X(w,_,_.textContent??"",h);let E=e.createTexture();e.bindTexture(e.TEXTURE_2D,E),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,g);for(let oe of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D,oe,e.CLAMP_TO_EDGE);e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),L++,f.push({texture:E,age:-p,x:h.left-R.left,y:h.top-R.top,w:h.width,h:h.height,side:L%3===1?1:-1,twist:[.5,-.8,-.35,.75][L%4]}),O(),y||(A=performance.now(),y=requestAnimationFrame(G))},stop(){cancelAnimationFrame(y);for(let o of f)e.deleteTexture(o.texture);f=[],N.disconnect(),I.disconnect()}}}var pe=["days","hours","minutes","seconds"],J=["00","00","00","00"];function de(t){let e=new Date(t);for(e.setHours(20,0,0,0);e.getDay()!==5||e.getTime()-t.getTime()<3*864e5;)e.setDate(e.getDate()+1);return e.getTime()}function ue(t){let e=Math.max(0,Math.ceil(t/1e3));return[Math.floor(e/86400),Math.floor(e/3600)%24,Math.floor(e/60)%60,e%60].map(r=>String(r).padStart(2,"0"))}function $(){let t=v(null),e=v([]),r=v(null),m=v(J),[i,u]=z(J);return H(()=>{t.current&&(r.current=Y(t.current));let s=de(new Date),c,x=()=>{let g=s-Date.now();u(ue(g)),g>0&&(c=setTimeout(x,g%1e3+4))};return c=setTimeout(x,300),()=>{clearTimeout(c),r.current?.stop(),r.current=null}},[]),U(()=>{let s=0;i.forEach((c,x)=>{let g=e.current[x],f=m.current[x];g&&f!==c&&r.current?.tear(g,f,s++*.07)}),m.current=i},[i]),a.createElement(a.Fragment,null,a.createElement("div",{className:d.clock,role:"timer","aria-labelledby":"countdown-title countdown-left"},a.createElement("span",{id:"countdown-left",className:d.srOnly},`${Number(i[0])} days, ${Number(i[1])} hours, ${Number(i[2])} minutes`),pe.map((s,c)=>a.createElement("div",{key:s,className:d.cell,"aria-hidden":"true",ref:x=>{e.current[c]=x}},a.createElement("span",{className:d.figure,"data-figure":!0},i[c]),a.createElement("span",{className:d.unit,"data-unit":!0},s)))),a.createElement("div",{className:d.layer,"aria-hidden":"true"},a.createElement("canvas",{ref:t,className:d.sheets})))}var Z=j({subsets:["latin"],weight:["400","500","600"],style:["normal","italic"]}),xe={"--sec-bg":"#ec4128","--sec-fg":"#1c0906","--sec-muted":"#3d110a","--sec-accent":"#1c0906","--sec-accent-fg":"#ffe9e0","--sec-line":"#1c0906","--sec-paper-back":"#ff9b82","--font-display":Z.style.fontFamily,"--font-body":Z.style.fontFamily},fe=[{img:"synth",name:"Tin Harbour",from:"Rotterdam",set:"Two hours of patch cables",alt:"A wall of modular synthesizer with red and yellow cables"},{img:"bass",name:"Oda Vell",from:"Bergen",set:"Bowed bass, very slow",alt:"The body of an old viol against a grey wall"},{img:"vinyl",name:"Side C",from:"Lyon",set:"Records nobody reissued",alt:"A needle on a blue record"},{img:"stage",name:"Pale Exit",from:"Leeds",set:"Live, behind the screens",alt:"A drum kit in front of bright white panels on a teal stage"},{img:"drums",name:"Moss & Kettle",from:"Ghent",set:"One kit, one lamp",alt:"A drum kit under a single spotlight"}];function C(){return a.createElement("section",{className:d.root,style:xe,"aria-labelledby":"countdown-title"},a.createElement("div",{className:d.frame},a.createElement("header",{className:d.head},a.createElement("a",{className:d.ticket,href:"#tickets"},"Get your ticket"),a.createElement("h2",{id:"countdown-title",className:d.title},"time left until Low Ceiling")),a.createElement($,null),a.createElement("ul",{className:d.acts,"aria-label":"Line-up",tabIndex:0},fe.map(t=>a.createElement("li",{key:t.img,className:d.act},a.createElement("img",{src:`./pictures/${t.img}.webp`,alt:t.alt,width:560,height:560}),a.createElement("p",{className:d.line},a.createElement("strong",null,t.name),a.createElement("span",null,t.from)),a.createElement("p",{className:d.set},t.set))))))}var P=t=>typeof t=="function"||t&&typeof t=="object"&&t.$$typeof,Q=void 0,ee=P(C)?C:P(Q)?Q:Object.values(M).find(P),k=document.getElementById("root");k&&ee?W(k).render(a.createElement(ee)):k&&(k.textContent="Template failed to load.");})();
