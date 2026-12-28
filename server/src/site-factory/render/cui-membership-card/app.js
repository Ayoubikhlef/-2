(()=>{var Me=Object.defineProperty;var Be=(t,a)=>{for(var o in a)Me(t,o,{get:a[o],enumerable:!0})};var s=window.React,n=s,v=s.useState,y=s.useRef,ue=s.useEffect,Oe=s.useCallback,He=s.useMemo,_e=s.useLayoutEffect,Ge=s.useContext,Ee=s.createContext,Ve=s.memo,ze=s.useId,We=s.Fragment,Xe=s.useReducer,Ne=s.useImperativeHandle,V=s.forwardRef,Ke=s.useSyncExternalStore,Ze=s.useTransition,Je=s.useDeferredValue,Ye=s.useDebugValue,q=s.createElement,Qe=s.cloneElement,$e=s.isValidElement,je=s.Children,ea=s.StrictMode,aa=s.Suspense,ta=s.Profiler,oa=s.startTransition,ua=s.version,la=s.Component,da=s.PureComponent,ra=s.lazy;var le=window.ReactDOM,de=le.createRoot,fa=le.hydrateRoot;var H={};Be(H,{default:()=>O});var re={};function se(t){return String(t).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function Fe(t){return t.replace(/_/g," ")}function De(t,a){a=a||{};let o=Fe(t),l="cf-f-"+se(o),e='"'+o+'", sans-serif',c="";if(a.variable&&(c="cf-v-"+se(a.variable.replace(/^--/,"")),!re[c]&&typeof document<"u")){re[c]=1;let r=document.createElement("style");r.textContent="."+c+"{"+a.variable+":"+e+";}",document.head.appendChild(r)}return{className:l,variable:c,style:{fontFamily:e}}}var fe=t=>De("Instrument_Sans",t);var L={root:"r",title:"p",sub:"n",form:"s",fields:"e",turn:"t",sent:"l",stage:"c",card:"i",edge:"o",metal:"a",shade:"d",srOnly:"g"};function ie(){let[t,a]=v(""),[o,l]=v(!1);return n.createElement("form",{className:L.form,onSubmit:e=>{e.preventDefault(),l(!0)}},n.createElement("div",{className:L.fields,"data-sent":o||void 0,inert:o},n.createElement("label",{className:L.srOnly,htmlFor:"membership-email"},"Your email"),n.createElement("input",{id:"membership-email",type:"email",required:!0,autoComplete:"email",placeholder:"Your email",value:t,onChange:e=>a(e.target.value)}),n.createElement("button",{type:"submit"},"Join")),n.createElement("p",{className:L.sent,role:"status"},o&&"Lovely. Look out for a small, heavy envelope."))}var ce=t=>t.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),ye=t=>t.replace(/^([A-Z])|[\s-_]+(\w)/g,(a,o,l)=>l?l.toUpperCase():o.toLowerCase()),K=t=>{let a=ye(t);return a.charAt(0).toUpperCase()+a.slice(1)},z=(...t)=>t.filter((a,o,l)=>!!a&&a.trim()!==""&&l.indexOf(a)===o).join(" ").trim();var ne={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var pe=V(({color:t="currentColor",size:a=24,strokeWidth:o=2,absoluteStrokeWidth:l,className:e="",children:c,iconNode:r,...m},p)=>q("svg",{ref:p,...ne,width:a,height:a,stroke:t,strokeWidth:l?Number(o)*24/Number(a):o,className:z("lucide",e),...m},[...r.map(([C,h])=>q(C,h)),...Array.isArray(c)?c:[c]]));var me=(t,a)=>{let o=V(({className:l,...e},c)=>q(pe,{ref:c,iconNode:a,className:z(`lucide-${ce(K(t))}`,`lucide-${t}`,l),...e}));return o.displayName=K(t),o};var Re=[["path",{d:"M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8",key:"1p45f6"}],["path",{d:"M21 3v5h-5",key:"1q7to0"}]],U=me("rotate-cw",Re);var W=[.6,.335],Z="#f00",X="#0f0";function Le(t,a){let o=document.createElement("canvas");o.width=t,o.height=a;let l=o.getContext("2d");return l.fillStyle="#000",l.fillRect(0,0,t,a),l.globalCompositeOperation="lighter",l.scale(t/100,t/100),l.lineCap="round",l.lineJoin="round",{canvas:o,c:l}}function xe(t,a,o){let{canvas:l,c:e}=Le(t,a),c=100*a/t,r=W[0]*100,m=W[1]*c;e.strokeStyle=Z,e.fillStyle=Z,e.beginPath(),e.arc(r,m,2.6,0,7),e.fill();let p=6.4;for(let w=0;w<12;w++)e.lineWidth=1.3-w*.07,e.beginPath(),e.arc(r,m,p,0,7),e.stroke(),p+=3.3+w*.27;e.strokeStyle=X,e.lineWidth=.42;let C=9,h=c-41;e.beginPath(),e.roundRect(C,h,20,16,3),e.roundRect(C+6.5,h+4.5,7,7,1.6);for(let w of[4.5,11.5])e.moveTo(C,h+w),e.lineTo(C+7,h+w),e.moveTo(C+13,h+w),e.lineTo(C+20,h+w);return e.moveTo(C+10,h),e.lineTo(C+10,h+4.5),e.moveTo(C+10,h+11.5),e.lineTo(C+10,h+16),e.stroke(),e.font=`600 8.6px ${o}`,e.letterSpacing="-0.3px",e.fillText("Tidewell",8.6,c-10),e.font=`500 4.4px ${o}`,e.letterSpacing="0.1px",e.fillStyle=X,e.textAlign="right",e.fillText("No. 0418",91,c-10.2),l}function Ie(t,a,o){let{canvas:l,c:e}=Le(t,a),c=100*a/t;e.fillStyle=Z,e.font=`600 12px ${o}`,e.letterSpacing="-0.55px",["Show this","at the gate.","Swim until","they close."].forEach((m,p)=>{e.fillText(m,8.6,20+p*12.6)});let r=9;for(let m of"3121421132142311241321231142132"){let p=Number(m)*.62;if(e.fillStyle=X,e.fillRect(r,c-46,p,20),r+=p+1.32,r>89)break}return e.fillStyle=X,e.font=`500 4.4px ${o}`,e.letterSpacing="0.1px",e.fillText("Found it? Hand it to any lifeguard.",8.8,c-10.2),l}var Ce=`
attribute vec2 at;
varying vec2 uv;
void main() {
  uv = vec2(at.x, -at.y) * 0.5 + 0.5;
  gl_Position = vec4(at, 0.0, 1.0);
}`,he=`
precision highp float;
varying vec2 uv;
uniform mat3 turn;
uniform float face;
uniform float ratio;
uniform vec2 texel;
uniform vec2 drop;
uniform sampler2D art;
uniform vec3 metalDark;
uniform vec3 metalLight;
uniform vec3 foilDark;
uniform vec3 foilLight;
uniform vec3 glow;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y);
}

/* Highlight of a thread lying along t: brightest where the thread is square to the half vector. */
float sheen(vec3 t, vec3 h, float width) {
  float d = dot(t, h) / width;
  return exp(-d * d);
}

void main() {
  vec2 p = (uv * 2.0 - 1.0) * vec2(1.0, ratio);
  vec2 look = vec2(face > 0.0 ? uv.x : 1.0 - uv.x, uv.y);

  vec2 mask = texture2D(art, look).rg;
  float cut = max(mask.r, mask.g);
  vec2 o = texel * 1.1;
  vec2 slope = vec2(
    dot(texture2D(art, look + vec2(o.x, 0.0)).rg - texture2D(art, look - vec2(o.x, 0.0)).rg, vec2(1.0)),
    dot(texture2D(art, look + vec2(0.0, o.y)).rg - texture2D(art, look - vec2(0.0, o.y)).rg, vec2(1.0)));
  slope.x *= face;

  vec3 at = turn * vec3(p, 0.0);
  vec3 n = normalize(turn * vec3(slope * 0.34, face));
  vec3 eye = normalize(vec3(0.0, 0.0, 6.5) - at);
  vec3 lamp = normalize(vec3(-2.6, -3.4, 4.2) - at);
  vec3 side = normalize(vec3(4.6, 1.6, 3.0) - at);
  vec3 h = normalize(lamp + eye);
  vec3 h2 = normalize(side + eye);

  /* Hairlines: long in x, a fraction of a pixel to a few pixels in y. */
  float hair = noise(vec2(p.x * 2.5, p.y * 210.0)) * 0.55 + noise(vec2(p.x * 7.0, p.y * 480.0)) * 0.45;
  vec3 brush = normalize(turn * vec3(1.0, 0.16, (hair - 0.5) * 0.2));

  vec3 r = reflect(-eye, n);
  float sky = smoothstep(-0.95, 0.85, -r.y * 1.15 - r.x * 0.75 - p.y * 0.2);
  float wide = sheen(brush, h, 0.36);
  float band = sheen(brush, h, 0.075);
  float rim = sheen(brush, h2, 0.13);

  vec3 metal = mix(metalDark, metalLight, sky * 0.42 + wide * 0.34);
  metal *= 0.93 + hair * 0.14;
  metal += metalLight * band * 0.3;
  metal += glow * (rim * 0.16 + 0.12 * smoothstep(0.0, 1.5, p.y));

  /* Foil rings are threads that run round the drop, so their light turns like a spoke. */
  vec2 away = look - drop;
  away.y *= ratio;
  vec2 round2 = normalize(vec2(-away.y, away.x) + 1e-4);
  vec3 thread = normalize(turn * vec3(round2.x * face, round2.y, 0.0));
  float spoke = sheen(thread, h, 0.2);
  float counter = sheen(thread, h2, 0.16);
  vec3 foil = mix(foilDark, foilLight, 0.1 + 0.75 * spoke);
  foil += foilLight * spoke * spoke * 0.3 + glow * counter * 0.45;

  vec3 etched = metal * 0.55;
  float edge = clamp(dot(n.xy, vec2(-0.6, -0.8)) * 0.9, -0.25, 0.4);
  vec3 color = metal;
  color = mix(color, etched, mask.g * 0.8);
  color = mix(color, foil, mask.r);
  color += metalLight * edge * length(slope) * mix(0.9, 0.22, mask.r) * (0.5 + 0.5 * wide);

  /* Polished edge */
  vec2 q = abs(p) - vec2(1.0, ratio) + 0.124;
  float inside = 0.124 - length(max(q, 0.0)) - min(max(q.x, q.y), 0.0);
  color += metalLight * 0.3 * (1.0 - smoothstep(0.0, 0.016, inside));
  color += (hash(gl_FragCoord.xy) - 0.5) / 128.0;
  gl_FragColor = vec4(color, 1.0);
}`;var ge=1.586,R=Math.PI/180,T={yaw:-14,pitch:1,roll:6};function Te(t,a,o){let[l,e]=[Math.cos(t*R),Math.sin(t*R)],[c,r]=[Math.cos(a*R),Math.sin(a*R)],[m,p]=[Math.cos(o*R),Math.sin(o*R)];return[m*l-p*r*e,p*l+m*r*e,-c*e,-p*c,m*c,r,m*e+p*r*l,p*e-m*r*l,c*l]}function ve(t){let a=t.getContext("webgl",{antialias:!1,alpha:!1});if(!a)return null;let o=a.createProgram();for(let[r,m]of[[a.VERTEX_SHADER,Ce],[a.FRAGMENT_SHADER,he]]){let p=a.createShader(r);if(!p)return null;a.shaderSource(p,m),a.compileShader(p),a.attachShader(o,p)}if(a.linkProgram(o),!a.getProgramParameter(o,a.LINK_STATUS))return console.error(a.getProgramInfoLog(o)),null;a.useProgram(o),a.bindBuffer(a.ARRAY_BUFFER,a.createBuffer()),a.bufferData(a.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),a.STATIC_DRAW);let l=a.getAttribLocation(o,"at");a.enableVertexAttribArray(l),a.vertexAttribPointer(l,2,a.FLOAT,!1,0,0);let e=new Map;return{gl:a,place:r=>(e.has(r)||e.set(r,a.getUniformLocation(o,r)),e.get(r)??null)}}function Se(){let t=y(null),a=y(null),o=y(null),l=y(null),[e,c]=v(0),r=y({yaw:T.yaw,pitch:T.pitch,vYaw:-330,vPitch:0,turns:0,aimX:0,aimY:0,drag:null,dragged:!1,toYaw:0,toPitch:0,wake:()=>{}});ue(()=>{let i=o.current,I=t.current,g=a.current;if(!i||!I||!g)return;let k=I.closest("section"),f=r.current,_=matchMedia("(prefers-reduced-motion: reduce)"),M=ve(i),A=0,G=!1,E=0;if(M){let{gl:d,place:u}=M,x=document.createElement("canvas").getContext("2d",{willReadFrequently:!0}),S=getComputedStyle(k),P=(B,F)=>{if(!x)return;x.fillStyle=S.getPropertyValue(F),x.fillRect(0,0,1,1);let[D,b,Ae]=x.getImageData(0,0,1,1).data;d.uniform3f(u(B),D/255,b/255,Ae/255)};P("metalDark","--sec-metal-1"),P("metalLight","--sec-metal-2"),P("foilDark","--sec-foil-1"),P("foilLight","--sec-foil-2"),P("glow","--sec-glow"),d.uniform1f(u("ratio"),ge),d.uniform2f(u("drop"),...W)}else i.hidden=!0;let Y=()=>{let d=Te(f.yaw,f.pitch,T.roll),u=d[8]>=0?1:-1;if(g.style.transform=`matrix3d(${d[0]},${d[1]},${d[2]},0,${d[3]},${d[4]},${d[5]},0,${d[6]},${d[7]},${d[8]},0,0,0,0,1)`,i.style.transform=`translateZ(${u*3.1}px)`,l.current&&(l.current.style.transform=`translateX(${-d[6]*34}px) scaleX(${.24+.76*Math.abs(d[0])})`),!M)return;let{gl:x,place:S}=M;x.uniformMatrix3fv(S("turn"),!1,d),x.uniform1f(S("face"),u),x.uniform1i(S("art"),u>0?0:1),x.drawArrays(x.TRIANGLES,0,3)},Q=d=>{A=0;let u=E?Math.min(.032,(d-E)/1e3):.016;E=d;let x=f.drag,S=_.matches?0:Math.sin(d/1900)*3.5,P=x?.moved?f.toYaw:f.turns*180+T.yaw+f.aimX*17+S,B=x?.moved?f.toPitch:T.pitch-f.aimY*13;if(_.matches)f.yaw=P,f.pitch=B;else{let[F,D]=x?.moved?[420,38]:[46,10];for(let b=0;b<2;b++)f.vYaw+=((P-f.yaw)*F-f.vYaw*D)*(u/2),f.yaw+=f.vYaw*(u/2),f.vPitch+=((B-f.pitch)*F-f.vPitch*D)*(u/2),f.pitch+=f.vPitch*(u/2)}Y(),G&&!_.matches&&(A=requestAnimationFrame(Q))};f.wake=()=>{!A&&G&&(A=requestAnimationFrame(Q))};let $=!1,j=()=>{let d=Math.round(g.offsetWidth*Math.min(2,devicePixelRatio));if(!d||!M)return;let{gl:u,place:x}=M,S=Math.round(d*ge);i.width=d,i.height=S,u.viewport(0,0,d,S),u.uniform2f(x("texel"),1/d,1/S);let P=getComputedStyle(k).fontFamily;[xe,Ie].forEach((B,F)=>{u.activeTexture(u.TEXTURE0+F),u.deleteTexture(u.getParameter(u.TEXTURE_BINDING_2D)),u.bindTexture(u.TEXTURE_2D,u.createTexture()),u.texImage2D(u.TEXTURE_2D,0,u.RGB,u.RGB,u.UNSIGNED_BYTE,B(d,S,P));for(let[D,b]of[[u.TEXTURE_WRAP_S,u.CLAMP_TO_EDGE],[u.TEXTURE_WRAP_T,u.CLAMP_TO_EDGE],[u.TEXTURE_MIN_FILTER,u.LINEAR]])u.texParameteri(u.TEXTURE_2D,D,b)}),Y(),i.dataset.lit=""},ee=new ResizeObserver(j);ee.observe(g);let Pe=getComputedStyle(k).fontFamily;Promise.all([500,600].map(d=>document.fonts.load(`${d} 40px ${Pe}`))).then(()=>{$||j()});let ae=new IntersectionObserver(([d])=>{G=d.isIntersecting,E=0,G?f.wake():(cancelAnimationFrame(A),A=0)});ae.observe(I);let te=d=>{if(d.pointerType!=="mouse"||_.matches)return;let u=k.getBoundingClientRect();f.aimX=(d.clientX-u.left)/u.width*2-1,f.aimY=(d.clientY-u.top)/u.height*2-1},oe=()=>{f.aimX=0,f.aimY=0};return k.addEventListener("pointermove",te),k.addEventListener("pointerleave",oe),()=>{$=!0,cancelAnimationFrame(A),ee.disconnect(),ae.disconnect(),k.removeEventListener("pointermove",te),k.removeEventListener("pointerleave",oe)}},[]);let m=i=>{r.current.turns=i,r.current.wake(),c(i)},p=i=>{if(i.button!==0)return;let I=r.current;i.currentTarget.setPointerCapture(i.pointerId),I.dragged=!1,I.drag={x:i.clientX,y:i.clientY,yaw:I.yaw,pitch:I.pitch,moved:!1}},C=i=>{let I=r.current,g=I.drag;if(!g)return;let k=i.clientX-g.x,f=i.clientY-g.y;!g.moved&&Math.hypot(k,f)<6||(g.moved=!0,I.toYaw=g.yaw+k*.55,I.toPitch=Math.max(-38,Math.min(38,g.pitch-f*.3)),I.wake())},h=()=>{let i=r.current,I=i.drag?.moved;i.drag=null,I&&(i.dragged=!0,m(Math.round((i.yaw+i.vYaw*.22-T.yaw)/180)))},w=e%2?"Back of the card":"Front of the card";return n.createElement("div",{ref:t,className:L.stage},n.createElement("span",{ref:l,className:L.shade,"aria-hidden":"true"}),n.createElement("button",{ref:a,type:"button",className:L.card,"aria-label":`${w}. Turn it over`,onPointerDown:p,onPointerMove:C,onPointerUp:h,onPointerCancel:()=>{r.current.drag=null},onClick:()=>{r.current.dragged?r.current.dragged=!1:m(e+1)}},[-2.4,-1.2,0,1.2,2.4].map(i=>n.createElement("span",{key:i,className:L.edge,style:{transform:`translateZ(${i}px)`}})),n.createElement("canvas",{ref:o,className:L.metal})),n.createElement("button",{type:"button",className:L.turn,onClick:()=>m(e+1)},n.createElement(U,{size:17}),"Turn it over"))}var qe=fe({subsets:["latin"],variable:"--font-membership"});function O(){return n.createElement("section",{className:`${L.root} ${qe.variable}`,"aria-labelledby":"membership-card-title"},n.createElement("div",{className:L.copy},n.createElement("h2",{id:"membership-card-title",className:L.title},"One card, every pool"),n.createElement("p",{className:L.sub},"Swim at 140 lidos and bathhouses, as often as you like. \u20AC38 a month, towels included."),n.createElement(ie,null)),n.createElement(Se,null))}var J=t=>typeof t=="function"||t&&typeof t=="object"&&t.$$typeof,we=void 0,ke=J(O)?O:J(we)?we:Object.values(H).find(J),N=document.getElementById("root");N&&ke?de(N).render(n.createElement(ke)):N&&(N.textContent="Template failed to load.");})();
