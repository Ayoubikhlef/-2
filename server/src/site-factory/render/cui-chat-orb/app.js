(()=>{var ke=Object.defineProperty;var Pe=(a,t)=>{for(var o in t)ke(a,o,{get:t[o],enumerable:!0})};var f=window.React,e=f,v=f.useState,B=f.useRef,F=f.useEffect,He=f.useCallback,_e=f.useMemo,Ge=f.useLayoutEffect,Ee=f.useContext,ze=f.createContext,Ve=f.memo,We=f.useId,Ne=f.Fragment,Xe=f.useReducer,Ke=f.useImperativeHandle,W=f.forwardRef,Ze=f.useSyncExternalStore,Je=f.useTransition,Ye=f.useDeferredValue,Qe=f.useDebugValue,T=f.createElement,$e=f.cloneElement,je=f.isValidElement,ea=f.Children,aa=f.StrictMode,ta=f.Suspense,oa=f.Profiler,ua=f.startTransition,la=f.version,da=f.Component,ra=f.PureComponent,sa=f.lazy;var oe=window.ReactDOM,ue=oe.createRoot,ia=oe.hydrateRoot;var _={};Pe(_,{default:()=>H});var le={};function de(a){return String(a).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function be(a){return a.replace(/_/g," ")}function Ae(a,t){t=t||{};let o=be(a),l="cf-f-"+de(o),c='"'+o+'", sans-serif',d="";if(t.variable&&(d="cf-v-"+de(t.variable.replace(/^--/,"")),!le[d]&&typeof document<"u")){le[d]=1;let x=document.createElement("style");x.textContent="."+d+"{"+t.variable+":"+c+";}",document.head.appendChild(x)}return{className:l,variable:d,style:{fontFamily:c}}}var re=a=>Ae("Radio_Canada_Big",a);var se=a=>a.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),Me=a=>a.replace(/^([A-Z])|[\s-_]+(\w)/g,(t,o,l)=>l?l.toUpperCase():o.toLowerCase()),j=a=>{let t=Me(a);return t.charAt(0).toUpperCase()+t.slice(1)},N=(...a)=>a.filter((t,o,l)=>!!t&&t.trim()!==""&&l.indexOf(t)===o).join(" ").trim();var fe={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var ie=W(({color:a="currentColor",size:t=24,strokeWidth:o=2,absoluteStrokeWidth:l,className:c="",children:d,iconNode:x,...h},m)=>T("svg",{ref:m,...fe,width:t,height:t,stroke:a,strokeWidth:l?Number(o)*24/Number(t):o,className:N("lucide",c),...h},[...x.map(([p,C])=>T(p,C)),...Array.isArray(d)?d:[d]]));var D=(a,t)=>{let o=W(({className:l,...c},d)=>T(ie,{ref:d,iconNode:t,className:N(`lucide-${se(j(a))}`,`lucide-${a}`,l),...c}));return o.displayName=j(a),o};var ye=[["path",{d:"m5 12 7-7 7 7",key:"hav0vg"}],["path",{d:"M12 19V5",key:"x0mq9r"}]],R=D("arrow-up",ye);var Be=[["path",{d:"m6 17 5-5-5-5",key:"xnjwq"}],["path",{d:"m13 17 5-5-5-5",key:"17xmmf"}]],q=D("chevrons-right",Be);var Fe=[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"M12 5v14",key:"s699le"}]],O=D("plus",Fe);var U=[{id:"march",ask:"What can I sow in March?",hear:["sow","march","seed","seeds","spring","early","start"],first:"Start with crops that shrug off a cold night. These four go straight into the ground as soon as the soil stops sticking to your boots.",figure:{kind:"months",keys:["Sow or plant","Pick"],rows:[{name:"Broad beans",first:[1,4],later:[5,8]},{name:"Peas",first:[2,6],later:[5,9]},{name:"Spinach",first:[2,5],later:[4,7]},{name:"Onion sets",first:[2,4],later:[6,9]}]},last:"Tomatoes can start now too, but only on a warm windowsill. Keep them indoors until the last frost has passed.",next:["bed","compost"]},{id:"bed",ask:"Lay out a bed for two",hear:["bed","layout","lay","plan","raised","vegetable","vegetables","tomato","tomatoes"],first:"Here is a bed of 2.4 by 1.2 metres, drawn with north at the top. The tall tomatoes stand at the back, so nothing sits in their shade.",figure:{kind:"bed",crops:[{name:"Tomatoes",plants:4,box:[0,0,8,1]},{name:"Dwarf beans",plants:18,box:[0,1,4,1]},{name:"Basil",plants:8,box:[4,1,2,1]},{name:"Chard",plants:2,box:[6,1,2,1]},{name:"Beetroot",plants:24,box:[0,2,3,1]},{name:"Lettuce",plants:20,box:[3,2,5,1]},{name:"Carrots",plants:64,box:[0,3,4,1]},{name:"Spring onions",plants:48,box:[4,3,4,1]}]},last:"Sow half the lettuce now and the other half three weeks later. You will eat salad for longer and throw less away.",next:["compost","slugs"]},{id:"shade",ask:"What grows in full shade?",hear:["shade","shady","dark","north","wall","tree","trees"],first:"More than you would think, as long as you plant for leaves first and flowers second. These four look after themselves after one summer of watering.",figure:{kind:"list",rows:[{name:"Male fern",note:"Tall fronds, copes with dry soil",value:"1 m"},{name:"Hart\u2019s tongue fern",note:"Glossy and green all winter",value:"50 cm"},{name:"Barrenwort",note:"Small yellow flowers in April",value:"30 cm"},{name:"Sweet woodruff",note:"White stars, spreads into a carpet",value:"20 cm"}]},last:"Put the ferns at the back and let the woodruff run between them. A layer of leaf mould each autumn is all the feeding they need.",next:["bees","slugs"]},{id:"compost",ask:"How much compost do I need?",hear:["compost","soil","mulch","bags","feed","manure","much"],first:"For one bed of 2.4 by 1.2 metres, a layer as deep as your thumb is long is plenty.",figure:{kind:"list",rows:[{name:"Bed",note:"2.4 m \xD7 1.2 m",value:"2.88 m\xB2"},{name:"Layer",note:"Spread on top, no digging",value:"5 cm"},{name:"Compost",note:"2.88 m\xB2 \xD7 0.05 m",value:"144 litres"}],total:["Bags of 50 litres","3"]},last:"Leave it on the surface and let the worms carry it down. Do the same again next March, and skip the spade altogether.",next:["march","bed"]},{id:"slugs",ask:"How do I keep slugs away?",hear:["slug","slugs","snail","snails","pest","pests","eaten","holes"],first:"You will never be rid of them, but you can make your lettuce the hardest meal in the garden. Do these in order.",figure:{kind:"list",rows:[{name:"Water in the morning",note:"Dry soil at night is hard to cross",value:"Daily"},{name:"Plant out bigger",note:"Wait until they have six leaves",value:"Once"},{name:"Lift the boards",note:"They hide under wood by day",value:"Weekly"},{name:"Go out with a torch",note:"An hour after dark, after rain",value:"Often"}]},last:"A small pond helps more than any of it. Frogs move in by themselves, and they work nights.",next:["bed","shade"]},{id:"bees",ask:"Which flowers feed bees all year?",hear:["bee","bees","flower","flowers","pollinator","pollinators","butterflies","bloom"],first:"Aim for something open in every month from February to November. Five plants are enough to close the gaps.",figure:{kind:"months",keys:["In flower"],rows:[{name:"Crocus",first:[1,3]},{name:"Lungwort",first:[2,5]},{name:"Chives",first:[4,6]},{name:"Lavender",first:[5,8]},{name:"Ivy",first:[8,11]}]},last:"Leave the ivy uncut until it has finished flowering. It is the last big meal before the cold.",next:["shade","march"]}],ne=a=>U.find(t=>t.id===a);function ce(a){let t=a.toLowerCase().match(/[a-z]+/g)??[],o=null,l=0;for(let c of U){if(c.ask.toLowerCase()===a.trim().toLowerCase())return c;let d=c.hear.filter(x=>t.includes(x)).length;d>l&&(l=d,o=c)}return o}var s={root:"r",pane:"f",srOnly:"j",stage:"t",head:"w",brand:"X",fresh:"d",orb:"s",start:"m",hello:"b",asks:"i",turn:"u",rise:"l",words:"c",thinking:"y",figure:"p",more:"v",months:"x",scale:"k",year:"h",grow:"z",legend:"g",bed:"o",list:"n",form:"a",wave:"e",hum:"Y"};var X=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],pe=([a,t])=>t-a===1?X[a]:`${X[a]} to ${X[t-1]}`,ee=a=>a;function me({figure:a,title:t}){return a.kind==="months"?e.createElement("div",{className:s.months},e.createElement("table",null,e.createElement("caption",{className:s.srOnly},t),e.createElement("thead",null,e.createElement("tr",null,e.createElement("th",{scope:"col"},e.createElement("span",{className:s.srOnly},"Plant")),e.createElement("th",{scope:"col"},e.createElement("span",{className:s.srOnly},a.keys.filter(Boolean).join(", then ")),e.createElement("span",{className:s.scale,"aria-hidden":"true"},X.map(o=>e.createElement("i",{key:o},o[0])))))),e.createElement("tbody",null,a.rows.map((o,l)=>e.createElement("tr",{key:o.name},e.createElement("th",{scope:"row"},o.name),e.createElement("td",null,e.createElement("span",{className:s.srOnly},pe(o.first),o.later?`, then ${pe(o.later)}`:""),e.createElement("span",{className:s.year,"aria-hidden":"true"},o.later&&e.createElement("i",{"data-late":!0,style:ee({"--a":o.later[0],"--b":o.later[1],"--i":l})}),e.createElement("i",{style:ee({"--a":o.first[0],"--b":o.first[1],"--i":l})}))))))),a.keys[1]&&e.createElement("p",{className:s.legend,"aria-hidden":"true"},e.createElement("span",null,a.keys[0]),e.createElement("span",{"data-late":!0},a.keys[1]))):a.kind==="bed"?e.createElement("ul",{className:s.bed,"aria-label":"Plan of the bed, from the north side to the south side"},a.crops.map(({name:o,plants:l,box:[c,d,x,h]},m)=>e.createElement("li",{key:o,style:{...ee({"--i":m}),gridArea:`${d+1} / ${c+1} / span ${h} / span ${x}`}},e.createElement("span",null,o),e.createElement("b",null,l," plants")))):e.createElement("dl",{className:s.list},a.rows.map(o=>e.createElement("div",{key:o.name},e.createElement("dt",null,o.name),e.createElement("dd",null,o.note),e.createElement("dd",null,o.value))),a.total&&e.createElement("div",{"data-total":!0},e.createElement("dt",null,a.total[0]),e.createElement("dd",null,a.total[1])))}var Le=`
attribute vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`,xe=`
precision highp float;
uniform vec2 uSize;
uniform float uReach;   // half the picture, in radii of the ball
uniform float uFlow;    // clock of the folds
uniform float uSpin;    // turn of the veils
uniform float uTwist;   // how far they are wound up
uniform float uWave;    // 0 folded veil, 1 travelling wave
uniform float uPulse;   // one beat per spoken word
uniform float uBright;
uniform vec2 uLight;    // where the light comes from
uniform vec3 uHits[5];  // direction, age, strength of a tap on the glass
uniform vec3 uDeep;
uniform vec3 uMid;
uniform vec3 uPale;
uniform vec3 uTint;

const float PI = 3.14159265;
const int STEPS = 42;

mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

float veil(vec3 p, float k) {
  p.xz = turn(uSpin + k * 1.9 + uTwist * p.y) * p.xz;
  float t = uFlow + k * 2.4;
  float fold = p.x * 0.86 - p.y * 0.38 - 0.34
    + 0.40 * sin(p.y * 2.3 + t * 0.9 + k)
    + 0.20 * sin(p.z * 2.9 - t * 0.7 + p.y * 1.7)
    + 0.07 * sin(p.y * 6.1 + p.z * 4.3 + t * 1.3);
  float a = 0.10 + 0.30 * uPulse;
  float wave = p.y
    + a * (1.0 + 0.6 * k) * sin(p.x * (4.2 + k * 1.6) - t * 2.6)
    + 0.10 * sin(p.z * 3.2 + t)
    + a * 0.5 * sin(p.x * 8.4 + p.z * 2.0 + t * 1.7);
  return mix(fold, wave, uWave);
}

void main() {
  vec2 p = (gl_FragCoord.xy / uSize - 0.5) * 2.0 * uReach;
  float ang = atan(p.y, p.x);
  float skin = 1.0 + 0.012 * uPulse * sin(ang * 3.0 + uFlow * 2.0);
  float shake = 0.0;
  for (int i = 0; i < 5; i++) {
    float d = abs(mod(ang - uHits[i].x + PI, 2.0 * PI) - PI);
    float age = uHits[i].y;
    float front = smoothstep(0.0, 0.5, age * 5.2 - d + 0.5);
    shake += uHits[i].z * front * exp(-age * 2.6 - d * 0.55) * sin(d * 9.0 - age * 17.0);
  }
  skin += shake * 0.034;
  vec2 q = p / skin;
  float r = length(q);
  vec2 dir = q / max(r, 0.001);
  float facing = pow(0.5 + 0.5 * dot(dir, uLight), 1.7);
  vec3 col = vec3(0.0);
  float px = 2.0 * uReach / uSize.x;

  if (r < 1.0) {
    float h = sqrt(1.0 - r * r);
    float ds = 2.0 * h / float(STEPS);
    for (int v = 0; v < 3; v++) {
      float k = float(v);
      float eps = 0.0035 + 0.003 * k;
      vec3 at = vec3(q, h);
      at.xy += shake * 0.05 * q;
      float last = veil(at, k);
      float sum = 0.0;
      float hue = 0.0;
      for (int i = 0; i < STEPS; i++) {
        at.z -= ds;
        float now = veil(at, k);
        float slope = now - last;
        float lit = abs(slope) < 0.002
          ? eps / (now * now + eps * eps) * ds
          : (atan(now / eps) - atan(last / eps)) / slope * ds;
        // The veil thins out towards the middle and on the side away from the light.
        float shell = smoothstep(0.12, 1.0, dot(at, at));
        float side = 0.10 + 1.15 * smoothstep(-0.55, 0.85, dot(at.xy, uLight));
        lit *= mix(shell * side, 0.35 + 0.5 * shell, uWave * 0.8);
        sum += lit;
        hue += lit * (0.5 + 0.5 * sin(at.y * 2.6 + at.z * 1.8 + k * 2.0));
        last = now;
      }
      hue /= max(sum, 0.001);
      sum *= 0.21 - 0.055 * k;
      vec3 tone = mix(uMid, uTint, smoothstep(0.3, 0.75, hue));
      col += tone * sum + uPale * sum * sum * 0.42;
    }
    // Light caught in the glass near the edge.
    col += uMid * pow(r, 9.0) * (0.06 + 0.55 * facing);
    col += uDeep * pow(r, 3.0) * 0.35 * facing;
  }

  float edge = abs(r - 1.0);
  float line = smoothstep(0.010 + px, 0.0, edge) * (0.30 + 1.25 * facing);
  float bloom = exp(-edge * 26.0) * (0.12 + 0.75 * facing);
  col += mix(uMid, uPale, facing) * line + uMid * bloom * 0.8;

  // The room around it.
  if (r > 0.98) {
    float out1 = exp(-(r - 1.0) * 3.4) * (0.10 + 0.55 * facing);
    vec2 c = p - uLight * 0.95;
    float out2 = exp(-dot(c, c) * 0.62) * 0.42;
    float fade = 1.0 - smoothstep(uReach * 0.55, uReach * 0.98, length(p));
    col += (uDeep * 1.1 * out2 + mix(uDeep, uMid, 0.35) * out1) * fade * (1.0 + 0.5 * uPulse);
  }

  col = 1.0 - exp(-col * uBright * 1.25);
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  col = max(col + grain / 255.0, 0.0);
  float glass = (1.0 - smoothstep(1.0 - px, 1.0 + px, r)) * 0.55;
  float alpha = max(max(col.r, max(col.g, col.b)), glass);
  gl_FragColor = vec4(col, alpha);
}
`;var ve=2.5,ae=.12,K={rest:{flow:.34,spin:.05,twist:.25,wave:0,bright:1},listen:{flow:.75,spin:.16,twist:.6,wave:.12,bright:1.12},think:{flow:.9,spin:1.9,twist:2.7,wave:0,bright:1.18},answer:{flow:1.25,spin:.1,twist:.1,wave:1,bright:1.08}},Te=a=>[1,3,5].map(t=>Number.parseInt(a.trim().slice(t,t+2),16)/255);function Ie(a){let t=a.getContext("webgl",{alpha:!0,premultipliedAlpha:!0});if(!t)return null;let o=(u,r)=>{let n=t.createShader(u);t.shaderSource(n,r),t.compileShader(n),t.attachShader(l,n)},l=t.createProgram();if(o(t.VERTEX_SHADER,Le),o(t.FRAGMENT_SHADER,xe),t.linkProgram(l),!t.getProgramParameter(l,t.LINK_STATUS))return null;t.useProgram(l),t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW),t.enableVertexAttribArray(0),t.bindAttribLocation(l,0,"a"),t.vertexAttribPointer(t.getAttribLocation(l,"a"),2,t.FLOAT,!1,0,0);let c=new Map,d=u=>(c.has(u)||c.set(u,t.getUniformLocation(l,u)),c.get(u)),x=getComputedStyle(a);for(let[u,r]of[["uDeep","--orb-deep"],["uMid","--orb-mid"],["uPale","--orb-pale"],["uTint","--orb-tint"]])t.uniform3fv(d(u),Te(x.getPropertyValue(r)));t.uniform1f(d("uReach"),ve);let h=matchMedia("(prefers-reduced-motion: reduce)"),m={...K.rest},p=Array.from({length:5},()=>({angle:0,born:-9,force:0})),C="rest",b=2.1,A=0,L=0,S=0,I=ae,k=null,y=0,P=0,G=!0,E=u=>{t.uniform2f(d("uSize"),a.width,a.height),t.uniform1f(d("uFlow"),b),t.uniform1f(d("uSpin"),A),t.uniform1f(d("uTwist"),m.twist),t.uniform1f(d("uWave"),m.wave),t.uniform1f(d("uPulse"),L),t.uniform1f(d("uBright"),m.bright),t.uniform2f(d("uLight"),Math.cos(I),Math.sin(I)),t.uniform3fv(d("uHits"),p.flatMap(r=>[r.angle,Math.min(9,u-r.born),r.force])),t.drawArrays(t.TRIANGLES,0,3)},z=u=>{let r=u/1e3,n=Math.min(.05,r-y);y=r;let M=K[C],$=1-Math.exp(-n*3.2);for(let w of Object.keys(m))m[w]+=(M[w]-m[w])*$;if(b+=m.flow*n,A+=m.spin*n,C!=="think"&&(A-=Math.sin(A)*n*1.4),C==="think")I-=n*3.4;else{let w=(k??ae)-I;I+=Math.atan2(Math.sin(w),Math.cos(w))*(1-Math.exp(-n*3.6))}S*=Math.exp(-n*7),L+=(S-L)*(1-Math.exp(-n*14)),E(r),P=requestAnimationFrame(z)},g=()=>{cancelAnimationFrame(P),h.matches?(Object.assign(m,K[C],{twist:Math.min(K[C].twist,1.2)}),I=k??ae,E(0)):G&&!document.hidden&&(y=performance.now()/1e3,P=requestAnimationFrame(z))},V=new ResizeObserver(()=>{let u=Math.min(devicePixelRatio,2),r=Math.round(Math.min(1500,a.clientWidth*u));!r||r===a.width||(a.width=r,a.height=r,t.viewport(0,0,r,r),g())});V.observe(a);let i=new IntersectionObserver(([u])=>{G=u.isIntersecting,g()});return i.observe(a),document.addEventListener("visibilitychange",g),h.addEventListener("change",g),{mode(u){C=u,h.matches&&g()},tap(u=1,r=-Math.PI/2){p.pop(),p.unshift({angle:r,born:performance.now()/1e3,force:u})},beat(){S=Math.min(1.5,S+.55)},look(u){k=u,h.matches&&g()},stop(){cancelAnimationFrame(P),V.disconnect(),i.disconnect(),document.removeEventListener("visibilitychange",g),h.removeEventListener("change",g)}}}var Re=52,qe=1700,J="That one is not in my notebook yet. These six I know by heart, so pick any of them.",Y=a=>a.split(" ").length,he=({answer:a})=>a?Y(a.first)+1+Y(a.last):Y(J),Z=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;function Ce({text:a,upTo:t}){return e.createElement("p",{className:s.words},a.split(" ").map((o,l)=>e.createElement("span",{key:l,"data-on":l<t||void 0},o," ")))}function ge(){let[a,t]=v([]),[o,l]=v(0),[c,d]=v(!1),[x,h]=v(""),m=B(null),p=B(null),C=B(null),b=B(null),A=B(null),L=a[a.length-1],S=L?he(L):0,I=!L||!c&&o>=S,k=a.length>0;F(()=>{if(m.current)return p.current=Ie(m.current),p.current||(m.current.dataset.flat=""),()=>p.current?.stop()},[]),F(()=>{p.current?.mode(c?"think":I?x?"listen":"rest":"answer")},[c,I,x]),F(()=>{if(!c)return;let i=setTimeout(()=>d(!1),Z()?200:qe);return()=>clearTimeout(i)},[c]),F(()=>{if(!L||c||o>=S)return;if(Z()){l(S);return}let u=(L.answer?`${L.answer.first} # ${L.answer.last}`:J).split(" ")[o-1]??"",r=u==="#"?620:/[.]$/.test(u)?300:/,$/.test(u)?150:0,n=setTimeout(()=>{l(o+1),p.current?.beat()},Re+r);return()=>clearTimeout(n)},[L,c,o,S]);let y=L?.key;F(()=>{if(y===void 0||!C.current)return;let i=C.current.querySelector("article:last-of-type");i&&(C.current.scrollTo({top:i.offsetTop,behavior:Z()?"auto":"smooth"}),document.activeElement!==b.current&&i.querySelector("h2")?.focus({preventScroll:!0}))},[y]);let P=i=>{let u=i.trim();u&&(t(r=>[...r,{key:r.length,ask:u,answer:ce(u)}]),l(0),d(!0),h(""),p.current?.look(null),p.current?.tap(1.5))},G=i=>{i.preventDefault(),x.trim()?P(x):I?b.current?.focus():(d(!1),l(S))},E=()=>{t([]),l(0),d(!1),h(""),b.current?.focus({preventScroll:!0})},z=i=>{h(i),p.current?.tap(.8,-Math.PI/2+Math.sin(i.length*1.7)*.7),Z()||A.current?.animate([{transform:"scaleY(1.7)"},{transform:"scaleY(1)"}],{duration:320,easing:"cubic-bezier(0.2, 0.8, 0.3, 1)"})},g=x.trim()?"send":I?"wave":"skip",V={send:"Send",wave:"Write a question",skip:"Show the whole answer"}[g];return e.createElement("div",{className:s.stage,"data-chat":k||void 0},e.createElement("header",{className:s.head},e.createElement("span",{className:s.brand},"Sorrel"),k&&e.createElement("button",{type:"button",className:s.fresh,onClick:E},e.createElement(O,{"aria-hidden":"true"}),e.createElement("span",null,"New chat"))),e.createElement("div",{className:s.orb,"aria-hidden":"true"},e.createElement("canvas",{ref:m})),e.createElement("section",{className:s.start,inert:k},e.createElement("div",{className:s.hello},e.createElement("h1",null,"What shall we ",e.createElement("br",null),"plant this year?"),e.createElement("p",null,"Tell me about your plot, your soil or your slugs.")),e.createElement("ul",{className:s.asks},U.map((i,u)=>{let r=u<3,n=u%3-1,M=Math.atan2(-n*.8,r?-1:1);return e.createElement("li",{key:i.id,"data-left":r||void 0,style:{"--row":n,"--in":Math.abs(n)}},e.createElement("button",{type:"button",onClick:()=>P(i.ask),onPointerEnter:()=>p.current?.look(M),onPointerLeave:()=>p.current?.look(null),onFocus:()=>p.current?.look(M),onBlur:()=>p.current?.look(null)},i.ask))}))),k&&e.createElement("section",{className:s.pane,ref:C,"aria-label":"Conversation",tabIndex:0},e.createElement("h1",{className:s.srOnly},"Sorrel, a garden planner"),a.map(i=>{let u=i===L,r=u?o:he(i),{answer:n}=i,M=n?Y(n.first):0,$=n?n.next.map(ne):U;return e.createElement("article",{key:i.key,className:s.turn},e.createElement("h2",{tabIndex:-1},i.ask),u&&c&&e.createElement("p",{className:s.thinking},"Thinking it over"),(!u||!c)&&e.createElement("div",{"aria-hidden":u&&!I?!0:void 0},e.createElement(Ce,{text:n?n.first:J,upTo:r}),n&&e.createElement(e.Fragment,null,e.createElement("div",{className:s.figure,"data-on":r>M||void 0},e.createElement(me,{figure:n.figure,title:n.ask})),e.createElement(Ce,{text:n.last,upTo:r-M-1}))),u&&I&&e.createElement("ul",{className:s.more,"aria-label":"Ask next"},$.map(w=>e.createElement("li",{key:w.id},e.createElement("button",{type:"button",onClick:()=>P(w.ask)},w.ask)))))})),e.createElement("p",{className:s.srOnly,role:"status"},c?"Sorrel is thinking":L&&I?L.answer?`${L.answer.first} ${L.answer.last}`:J:""),e.createElement("form",{className:s.form,onSubmit:G},e.createElement("input",{ref:b,value:x,onChange:i=>z(i.target.value),onFocus:()=>p.current?.tap(.6),placeholder:k?"Ask another question":"Ask about your garden","aria-label":"Your question",autoComplete:"off",spellCheck:!1,enterKeyHint:"send",maxLength:120}),e.createElement("button",{type:"submit","aria-label":V,"data-is":g},e.createElement("span",{className:s.wave,ref:A},[0,1,2,3,4,5].map(i=>e.createElement("i",{key:i}))),e.createElement(R,{"aria-hidden":"true"}),e.createElement(q,{"aria-hidden":"true"}))))}var Oe=re({subsets:["latin"],variable:"--font-orb"});function H(){return e.createElement("main",{className:`${s.root} ${Oe.variable}`},e.createElement(ge,null))}var te=a=>typeof a=="function"||a&&typeof a=="object"&&a.$$typeof,Se=void 0,we=te(H)?H:te(Se)?Se:Object.values(_).find(te),Q=document.getElementById("root");Q&&we?ue(Q).render(e.createElement(we)):Q&&(Q.textContent="Template failed to load.");})();
