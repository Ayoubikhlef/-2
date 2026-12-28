(()=>{var le=Object.defineProperty;var pe=(t,e)=>{for(var r in e)le(t,r,{get:e[r],enumerable:!0})};var o=window.React,n=o,N=o.useState,M=o.useRef,O=o.useEffect,Se=o.useCallback,be=o.useMemo,ye=o.useLayoutEffect,ve=o.useContext,ke=o.createContext,Me=o.memo,Ee=o.useId,Ce=o.Fragment,we=o.useReducer,Ae=o.useImperativeHandle,Te=o.forwardRef,Pe=o.useSyncExternalStore,Re=o.useTransition,Ge=o.useDeferredValue,Le=o.useDebugValue,De=o.createElement,Ie=o.cloneElement,Be=o.isValidElement,Fe=o.Children,Ne=o.StrictMode,Oe=o.Suspense,ze=o.Profiler,He=o.startTransition,Ue=o.version,Ye=o.Component,Ve=o.PureComponent,qe=o.lazy;var Z=window.ReactDOM,J=Z.createRoot,je=Z.hydrateRoot;var R={};pe(R,{default:()=>P});var K={};function $(t){return String(t).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function de(t){return t.replace(/_/g," ")}function xe(t,e){e=e||{};let r=de(t),d="cf-f-"+$(r),i='"'+r+'", sans-serif',a="";if(e.variable&&(a="cf-v-"+$(e.variable.replace(/^--/,"")),!K[a]&&typeof document<"u")){K[a]=1;let u=document.createElement("style");u.textContent="."+a+"{"+e.variable+":"+i+";}",document.head.appendChild(u)}return{className:d,variable:a,style:{fontFamily:i}}}var Q=t=>xe("Host_Grotesk",t);var ue=`
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`,fe=`
precision highp float;
uniform sampler2D scene, masks;
uniform vec2 size, fit, shift, lens;
uniform float dpr, night, time, reach;
uniform vec3 ink, paper;

float bayer2(vec2 p) { p = floor(mod(p, 2.0)); return mod(p.x * 2.0 + p.y * 3.0, 4.0); }
float bayer4(vec2 p) { return (4.0 * bayer2(p) + bayer2(floor(p * 0.5)) + 0.5) / 16.0; }
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float grade(vec2 px, vec2 cell) {
  vec2 uv = px / size * fit + shift;
  float day = texture2D(scene, uv).r;
  day = clamp((day - 0.5) * 1.02 + 0.53, 0.0, 1.0);

  // Night falls from the top edge down to the water.
  float n = smoothstep(0.0, 1.0, night * 1.9 - uv.y * 0.9);
  if (n <= 0.0) return day;

  float sky = texture2D(masks, vec2(uv.x, uv.y * 0.5)).r;
  float lamp = texture2D(masks, vec2(uv.x, uv.y * 0.5 + 0.5)).r;
  float ratio = size.y / fit.y / (size.x / fit.x);
  vec2 moon = vec2(0.735, shift.y + fit.y * mix(0.52, 0.135, smoothstep(0.25, 1.0, night)));
  vec2 d = (uv - moon) * vec2(1.0, ratio);
  float r = length(d);
  float disc = smoothstep(0.066, 0.062, r);
  float bite = smoothstep(0.062, 0.058, length(d - vec2(-0.028, -0.014)));
  float air = 0.02 + 0.24 * smoothstep(0.5, 0.95, day) + 0.34 * exp(-r * 8.0);
  float h = hash(cell);
  float star = step(0.991, h) * (0.65 + 0.35 * sin(time * (0.8 + h * 40.0) + h * 900.0));
  star *= step(day, 0.62);
  air = max(air * (1.0 - star), star);
  air = mix(air, 1.0, disc * (1.0 - bite));

  float land = pow(day, 1.5) * 0.34;
  float water = smoothstep(0.645, 0.67, uv.y);
  float path = exp(-pow((uv.x - moon.x) / 0.075, 2.0)) * smoothstep(0.34, 0.62, day + 0.22 * sin(uv.y * 420.0 + time * 0.9));
  land += water * path * 0.75;
  float flicker = 0.94 + 0.06 * sin(time * 2.3);
  land += lamp * flicker * mix(1.15, 0.55 + day * 0.7, water) * smoothstep(0.62, 1.0, night);
  return clamp(mix(day, mix(land, air, sky), n), 0.0, 1.0);
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, size.y * dpr - gl_FragCoord.y) / dpr;
  vec2 cell = floor(px / 3.0);
  vec2 mid = (cell + 0.5) * 3.0;
  float near = 1.0 - smoothstep(reach * 0.62, reach * 1.12, distance(mid, lens));
  // Whole coarse dots flip to the fine screen, so the rim of the light is dithered as well.
  float fine = step(hash(cell + 7.0), near) * step(0.001, near);
  vec2 dot3 = fine > 0.5 ? floor(px) : cell;
  vec2 at = fine > 0.5 ? dot3 + 0.5 : mid;
  float lum = grade(at, cell) + near * 0.05;
  float on = step(bayer4(dot3), lum);
  gl_FragColor = vec4(mix(ink, paper, on), 1.0);
}`;function ee(t){let e=document.createElement("canvas");e.width=e.height=1;let r=e.getContext("2d");if(!r)return[0,0,0];r.fillStyle=t,r.fillRect(0,0,1,1);let[d,i,a]=r.getImageData(0,0,1,1).data;return[d/255,i/255,a/255]}function te(t){return new Promise((e,r)=>{let d=new Image;d.onload=()=>e(d),d.onerror=r,d.src=t})}var oe={x:.575,y:.565};function ne(t){let e=t.getContext("webgl",{alpha:!1,antialias:!1});if(!e)return null;let r=e.createProgram();for(let[s,p]of[[e.VERTEX_SHADER,ue],[e.FRAGMENT_SHADER,fe]]){let f=e.createShader(s);if(!f)return null;e.shaderSource(f,p),e.compileShader(f),e.attachShader(r,f)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))return console.error(e.getProgramInfoLog(r)),null;e.useProgram(r),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let d=e.getAttribLocation(r,"a");e.enableVertexAttribArray(d),e.vertexAttribPointer(d,2,e.FLOAT,!1,0,0);let i=s=>e.getUniformLocation(r,s),a={size:i("size"),fit:i("fit"),shift:i("shift"),lens:i("lens"),dpr:i("dpr"),night:i("night"),time:i("time"),reach:i("reach")},u=getComputedStyle(t);e.uniform3fv(i("ink"),ee(u.getPropertyValue("--sec-ink"))),e.uniform3fv(i("paper"),ee(u.getPropertyValue("--sec-paper"))),e.uniform1i(i("scene"),0),e.uniform1i(i("masks"),1);let G=matchMedia("(prefers-reduced-motion: reduce)"),S=!1,b=!1,h=!0,l=0,E=0,x=0,_=0,y=0,v=1,C=1,m=[1,1],w=[0,0],L=.8,D=null,g={x:0,y:0},A={x:0,y:0},Y=!1,H=()=>({x:(oe.x-w[0])/m[0]*v,y:(oe.y-w[1])/m[1]*C});function V(){if(!e)return;let s=Math.min(devicePixelRatio||1,2);v=t.clientWidth||1,C=t.clientHeight||1,t.width=Math.round(v*s),t.height=Math.round(C*s),e.viewport(0,0,t.width,t.height);let p=v/C;m=p>L?[1,L/p]:[p/L,1],w=[Math.min(Math.max(.6-m[0]/2,0),1-m[0]),Math.min(Math.max(.46-m[1]/2,0),1-m[1])],e.uniform2f(a.size,v,C),e.uniform2f(a.fit,m[0],m[1]),e.uniform2f(a.shift,w[0],w[1]),e.uniform1f(a.dpr,s),e.uniform1f(a.reach,Math.min(150,v*.22)),Y||Object.assign(g,H())}function I(){!e||!S||(e.uniform2f(a.lens,g.x,g.y),e.uniform1f(a.night,_),e.uniform1f(a.time,x),e.drawArrays(e.TRIANGLES,0,3))}function ce(s){l=0;let p=Math.min((s-E)/1e3,.04);E=s,x+=p;let f=D??H();for(let k of["x","y"])A[k]+=((f[k]-g[k])*90-A[k]*17)*p,g[k]+=A[k]*p;let F=p/2.8;_=y>_?Math.min(y,_+F):Math.max(y,_-F),I(),(Math.abs(f.x-g.x)+Math.abs(f.y-g.y)+Math.abs(A.x)+Math.abs(A.y)>.4||_!==y||_>0)&&q()}function q(){if(!(l||!h||!S||b)){if(G.matches){_=y,Object.assign(g,D??H()),I();return}l=requestAnimationFrame(ce)}}function T(){l||(E=performance.now()),q()}let B=s=>{let p=t.getBoundingClientRect();Y=!0,D={x:s.clientX-p.left,y:s.clientY-p.top},T()},X=()=>{D=null,T()};t.addEventListener("pointermove",B),t.addEventListener("pointerdown",B),t.addEventListener("pointerleave",X);let j=new ResizeObserver(()=>{V(),I()});j.observe(t);let W=new IntersectionObserver(([s])=>{h=s.isIntersecting,h&&T()});return W.observe(t),Promise.all([te("./pictures/scene.webp"),te("./pictures/masks.webp")]).then(s=>{b||(s.forEach((p,f)=>{e.activeTexture(e.TEXTURE0+f),e.bindTexture(e.TEXTURE_2D,e.createTexture()),e.texImage2D(e.TEXTURE_2D,0,e.LUMINANCE,e.LUMINANCE,e.UNSIGNED_BYTE,p);for(let F of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D,F,e.CLAMP_TO_EDGE);e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR)}),L=s[0].naturalWidth/s[0].naturalHeight,S=!0,V(),t.dataset.ready="",I(),T())}).catch(()=>{}),{night(s){y=s?1:0,T()},stop(){b=!0,cancelAnimationFrame(l),j.disconnect(),W.disconnect(),t.removeEventListener("pointermove",B),t.removeEventListener("pointerdown",B),t.removeEventListener("pointerleave",X)}}}var c={root:"r",side:"s",mark:"c",body:"p",arrive:"d",title:"f",lead:"l",form:"x",outline:"e",solid:"i",field:"t",turn:"g",or:"o",foot:"a",error:"m",scene:"n"};function re(){let t=M(null),e=M(null),r=M(null),d=M(null),i=M(!1),[a,u]=N("form"),[G,S]=N(""),[b,h]=N(""),l=a==="in";O(()=>{if(!t.current)return;let x=ne(t.current);return d.current=x,()=>x?.stop()},[]),O(()=>{d.current?.night(l),i.current&&(l?r.current:e.current)?.focus({preventScroll:!0}),i.current=l},[l]),O(()=>{if(a!=="passkey")return;let x=setTimeout(()=>u("in"),1300);return()=>clearTimeout(x)},[a]);function E(x){if(x.preventDefault(),!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(G.trim())){h("Enter an email like ayoub.office.services@gmail.com."),e.current?.focus();return}u("in")}return n.createElement(n.Fragment,null,n.createElement("div",{className:c.side},n.createElement("svg",{className:c.mark,viewBox:"0 0 32 32",role:"img","aria-label":"Nightjar"},n.createElement("path",{d:"M3 17A13 13 0 0 1 29 17Z"}),n.createElement("path",{d:"M7 20H25A9.5 9.5 0 0 1 7 20Z"})),n.createElement("div",{className:c.body,key:l?"in":"form"},n.createElement("h2",{id:"sign-in-title",ref:r,className:c.title,tabIndex:-1},l?"You\u2019re in":"Welcome back"),n.createElement("p",{className:c.lead},l?"Your notes are where you left them.":"Your notes kept quiet while you were out."),l?n.createElement("button",{className:c.outline,type:"button",onClick:()=>{S(""),u("form")}},"Sign out"):n.createElement("form",{className:c.form,onSubmit:E,noValidate:!0},n.createElement("button",{className:c.outline,type:"button",disabled:a==="passkey",onClick:()=>{h(""),u("passkey")}},n.createElement("svg",{viewBox:"0 0 24 24","aria-hidden":"true"},n.createElement("circle",{cx:"8",cy:"12",r:"4.25"}),n.createElement("path",{d:"M12.25 12H21v3.5M17 12v2.5"})),n.createElement("span",{"aria-live":"polite"},a==="passkey"?"Checking your passkey":"Use a passkey")),n.createElement("p",{className:c.or},"or"),n.createElement("input",{ref:e,className:c.field,type:"email",name:"email",autoComplete:"email",placeholder:"Your email","aria-label":"Your email","aria-invalid":b?!0:void 0,"aria-describedby":"sign-in-error",value:G,onChange:x=>{S(x.target.value),h("")}}),n.createElement("button",{className:c.solid,type:"submit",disabled:a==="passkey"},"Sign in with email"),n.createElement("p",{id:"sign-in-error",className:c.error,role:"alert"},b))),n.createElement("p",{className:c.foot,hidden:l},"New here? ",n.createElement("a",{href:"#sign-up"},"Create an account"))),n.createElement("canvas",{ref:t,className:c.scene,role:"img","aria-label":l?"A lakeside cabin at night with its windows lit, drawn in black and white dots":"A lakeside cabin under tall clouds, drawn in black and white dots"}))}var ae=Q({subsets:["latin"],weight:["400","500","600"]}),_e={"--sec-bg":"#fdfdfb","--sec-fg":"#17191a","--sec-muted":"#6b6f70","--sec-line":"#dcdedb","--sec-accent":"#17191a","--sec-accent-fg":"#fdfdfb","--sec-error":"#b3341d","--sec-ink":"#121516","--sec-paper":"#f4f4ee","--font-display":ae.style.fontFamily,"--font-body":ae.style.fontFamily};function P(){return n.createElement("section",{className:c.root,style:_e,"aria-labelledby":"sign-in-title"},n.createElement(re,null))}var U=t=>typeof t=="function"||t&&typeof t=="object"&&t.$$typeof,se=void 0,ie=U(P)?P:U(se)?se:Object.values(R).find(U),z=document.getElementById("root");z&&ie?J(z).render(n.createElement(ie)):z&&(z.textContent="Template failed to load.");})();
