(()=>{var Qe=Object.defineProperty;var Ye=(a,e)=>{for(var o in e)Qe(a,o,{get:e[o],enumerable:!0})};var p=window.React,t=p,$=p.useState,D=p.useRef,Fe=p.useEffect,ye=p.useCallback,De=p.useMemo,Ia=p.useLayoutEffect,ha=p.useContext,Ca=p.createContext,ga=p.memo,Sa=p.useId,wa=p.Fragment,ka=p.useReducer,Pa=p.useImperativeHandle,re=p.forwardRef,Aa=p.useSyncExternalStore,ba=p.useTransition,Ma=p.useDeferredValue,Ba=p.useDebugValue,Q=p.createElement,Fa=p.cloneElement,ya=p.isValidElement,Da=p.Children,va=p.StrictMode,Ta=p.Suspense,Ra=p.Profiler,qa=p.startTransition,Ua=p.version,Oa=p.Component,Ha=p.PureComponent,_a=p.lazy;var ve=window.ReactDOM,Te=ve.createRoot,Ea=ve.hydrateRoot;var oe={};Ye(oe,{default:()=>te});var Re={};function qe(a){return String(a).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function je(a){return a.replace(/_/g," ")}function ea(a,e){e=e||{};let o=je(a),u="cf-f-"+qe(o),r='"'+o+'", sans-serif',d="";if(e.variable&&(d="cf-v-"+qe(e.variable.replace(/^--/,"")),!Re[d]&&typeof document<"u")){Re[d]=1;let s=document.createElement("style");s.textContent="."+d+"{"+e.variable+":"+r+";}",document.head.appendChild(s)}return{className:u,variable:d,style:{fontFamily:r}}}var Ue=a=>ea("Schibsted_Grotesk",a);var Oe=a=>a.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),aa=a=>a.replace(/^([A-Z])|[\s-_]+(\w)/g,(e,o,u)=>u?u.toUpperCase():o.toLowerCase()),xe=a=>{let e=aa(a);return e.charAt(0).toUpperCase()+e.slice(1)},se=(...a)=>a.filter((e,o,u)=>!!e&&e.trim()!==""&&u.indexOf(e)===o).join(" ").trim();var He={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var _e=re(({color:a="currentColor",size:e=24,strokeWidth:o=2,absoluteStrokeWidth:u,className:r="",children:d,iconNode:s,...m},i)=>Q("svg",{ref:i,...He,width:e,height:e,stroke:a,strokeWidth:u?Number(o)*24/Number(e):o,className:se("lucide",r),...m},[...s.map(([L,f])=>Q(L,f)),...Array.isArray(d)?d:[d]]));var z=(a,e)=>{let o=re(({className:u,...r},d)=>Q(_e,{ref:d,iconNode:e,className:se(`lucide-${Oe(xe(a))}`,`lucide-${a}`,u),...r}));return o.displayName=xe(a),o};var ta=[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"m12 5 7 7-7 7",key:"xquz4c"}]],Y=z("arrow-right",ta);var oa=[["path",{d:"M20 6 9 17l-5-5",key:"1gmf2c"}]],j=z("check",oa);var ua=[["path",{d:"M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z",key:"hou9p0"}],["path",{d:"M3 6h18",key:"d0wm0j"}],["path",{d:"M16 10a4 4 0 0 1-8 0",key:"1ltviw"}]],ee=z("shopping-bag",ua);var F=[0,.36,.76,1],_=[{name:"Foot",min:3,max:8},{name:"Belly",min:4,max:12.5},{name:"Neck",min:2,max:9.5},{name:"Lip",min:2.4,max:10.5}],fe={min:18,max:37},O=.6,ae=1.8,ie=[{name:"Sunday",shape:{r:[4.6,10.2,3,4.8],h:34}},{name:"Heron",shape:{r:[6.4,4.2,4.6,7.8],h:37}},{name:"Pond",shape:{r:[5,11.8,8.6,9.6],h:20}}];function la(a){let[e,o,u]=[F[1]-F[0],F[2]-F[1],F[3]-F[2]],r=6*((a[2]-a[1])/o-(a[1]-a[0])/e),d=6*((a[3]-a[2])/u-(a[2]-a[1])/o),s=2*(e+o),m=2*(o+u),i=s*m-o*o;return[0,(r*m-d*o)/i,(s*d-o*r)/i,0]}function H(a){let e=la(a);return o=>{let u=o<F[1]?0:o<F[2]?1:2,r=F[u+1]-F[u],d=(F[u+1]-o)/r,s=1-d,m=d*a[u]+s*a[u+1]+((d**3-d)*e[u]+(s**3-s)*e[u+1])*r*r/6;return Math.max(1.5,m)}}function ne({r:a,h:e}){let o=H(a),u=160,r=0,d=0,s=0;for(let i=0;i<u;i++){let L=(i+.5)/u,f=o(L);s=Math.max(s,f),r+=Math.PI*f*f*(e/u),L*e>ae&&(d+=Math.PI*(f-O)**2*(e/u))}let m=Math.round((r-d)*2.5/100)/10;return{height:e,litres:d/1e3,kilos:m,widest:s*2,mouth:(a[3]-O)*2,foot:a[0]*2,price:Math.round(36+m*48)}}function V({r:a,h:e}){let o=H(a),u=Array.from({length:41},(s,m)=>[o(m/40),-(m/40)*e]),r=u.map(([s,m])=>`${s.toFixed(2)} ${m.toFixed(2)}`),d=u.reverse().map(([s,m])=>`${(-s).toFixed(2)} ${m.toFixed(2)}`);return`M${r.join("L")}L${d.join("L")}Z`}var q=150,G=144,Ge=.2,ce=190,da=`#version 300 es
precision highp float;
in vec2 cell;
uniform vec4 profile[${q}];
uniform mat4 view;
uniform float spin, high, ribs;
out vec3 p;
out float side;
void main() {
  vec4 q = profile[int(cell.y)];
  float t = clamp(q.y / high, 0., 1.);
  float w = ribs * smoothstep(0., .14, t) * (1. - smoothstep(.8, .97, t));
  float r = q.x + w * cos(14. * (cell.x - spin) + 2.6 * t);
  p = vec3(cos(cell.x) * r, q.y, sin(cell.x) * r);
  side = q.z;
  gl_Position = view * vec4(p, 1.);
}`,ra=`#version 300 es
precision highp float;
in vec3 p;
in float side;
uniform vec4 radii[16];
uniform vec3 eye, page, glass, plate;
uniform float spin, high, ribs, foot;
uniform int part;
out vec4 color;

float rad(float y) {
  float f = clamp(y / high, 0., 1.) * 63.;
  int i = int(min(f, 62.));
  return mix(radii[i >> 2][i & 3], radii[(i + 1) >> 2][(i + 1) & 3], f - float(i));
}

vec3 normal(vec3 q) {
  float t = q.y / high, r = max(length(q.xz), .01), e = high * .012;
  float w = ribs * smoothstep(0., .14, t) * (1. - smoothstep(.8, .97, t));
  float a = 14. * (atan(q.z, q.x) - spin) + 2.6 * t;
  float slope = (rad(q.y + e) - rad(q.y - e)) / (min(q.y + e, high) - max(q.y - e, 0.));
  vec3 out_ = vec3(q.x, 0., q.z) / r, along = vec3(-q.z, 0., q.x) / r;
  return normalize(out_ - vec3(0., slope - w * sin(a) * 2.6 / high, 0.) + along * w * 14. * sin(a) / r);
}

float pane(vec2 q, vec2 c, vec2 h, float s) {
  vec2 d = abs(q - c) - h;
  return (1. - smoothstep(-s, s, d.x)) * (1. - smoothstep(-s, s, d.y));
}

// Two strip lights, one overhead box, a pale wall behind.
vec3 studio(vec3 d) {
  vec3 c = page * mix(.34, .8, smoothstep(-.5, .7, d.y));
  if (d.x < 0.) c += 2.3 * pane(vec2(d.z, d.y) / -d.x, vec2(.62, .3), vec2(.3, 1.), .07);
  if (d.x > 0.) c += 1.5 * pane(vec2(d.z, d.y) / d.x, vec2(.16, .35), vec2(.09, .95), .05);
  if (d.y > 0.) c += 1.1 * pane(vec2(d.x, d.z) / d.y, vec2(.1, .5), vec2(.8, .3), .2);
  return c;
}

float fresnel(float c) { return .045 + .955 * pow(1. - clamp(c, 0., 1.), 5.); }

// What the polished surface mirrors: the lights count for more than the walls.
vec3 gloss(vec3 v, vec3 n, float f) {
  vec3 c = studio(reflect(-v, n));
  float l = max(max(c.r, c.g), c.b);
  return c * f * .7 + vec3(1., .95, .95) * smoothstep(.95, 2.6, l) * (.3 + f * .5);
}

vec3 tone(vec3 c) { return c / (1. + max(vec3(0.), c - .82) * .9); }

void main() {
  if (part == 1) {
    // The wheel: matte plaster with a scale around its rim that shows the turning.
    float r = length(p.xz), a = atan(p.z, p.x) - spin;
    if (side > .5) {
      float l = .74 + .2 * smoothstep(-.9, .6, -p.x / 15.);
      color = vec4(plate * l, 1.);
      return;
    }
    float k = fract(a / 6.2831853 * 72.), five = step(fract(a / 6.2831853 * 12. + .5 / 72.), 1. / 72.);
    float aa = fwidth(r);
    float tick = (1. - smoothstep(.1, .16, abs(k - .5) * r * .0873)) * smoothstep(13.2 - five * .9 - aa, 13.2 - five * .9 + aa, r) * (1. - smoothstep(14.2 - aa, 14.2 + aa, r));
    vec3 c = plate * (.97 + .05 * smoothstep(-12., 12., -p.x));
    c = mix(c, glass * .6, tick * .6);
    vec2 dir = normalize(vec2(.8, -.6));
    float along = dot(p.xz, dir), across = dot(p.xz, vec2(-dir.y, dir.x));
    float width = foot * 1.05 + max(along, 0.) * .3;
    float shadow = (1. - smoothstep(width * .5, width * 1.3, abs(across))) * smoothstep(-foot, foot, along) * (1. - smoothstep(foot, 17., along));
    float near = 1. - smoothstep(foot * .75, foot + 2.6, r);
    c *= mix(vec3(1.), glass * 1.15 + .14, shadow * .75);
    c += glass * pane(vec2(across, along), vec2(0., foot + 3.2), vec2(foot * .12, 2.), 1.6) * .5;
    c *= 1. - near * .55;
    color = vec4(c, 1.);
    return;
  }

  vec3 v = normalize(eye - p), n = normal(p);
  vec3 dye = -log(max(glass, vec3(.004)));
  if (side > .5) {
    // The rounded lip and the inside of the far wall, seen through the mouth.
    float lip = 1. - smoothstep(high - .9, high - .1, p.y);
    n = side > 1.5 ? -n : normalize(mix(vec3(0., 1., 0.), n * sign(1.5 - side), .55));
    if (dot(n, v) < 0.) n = -n;
    float c = max(dot(n, v), .1);
    vec3 through = studio(refract(-v, n, .8)) * exp(-dye * .62 / c * mix(.6, 1., lip));
    color = vec4(tone(through * (1. - fresnel(c)) + gloss(v, n, fresnel(c) * .6) * mix(.5, 1., lip)), 1.);
    return;
  }

  float c = max(dot(n, v), .0);
  float f = fresnel(c);
  vec3 d = refract(-v, n, 1. / 1.16);
  // Walk the hollow until the far wall, then close in on it.
  float stepSize = 27. / 14., t = .5, last = .0;
  float hit = -1.;
  for (int i = 0; i < 15; i++) {
    vec3 q = p + d * t;
    if (length(q.xz) > rad(q.y)) { hit = t; break; }
    last = t; t += stepSize;
  }
  if (hit > 0.) for (int i = 0; i < 6; i++) {
    float m = (last + hit) * .5; vec3 q = p + d * m;
    if (length(q.xz) > rad(q.y)) hit = m; else last = m;
  }
  if (hit < 0.) hit = t;
  vec3 q = p + d * hit;
  float path = .62 / max(c, .2);
  vec3 bg = studio(d);
  if (q.y < high && q.y > 0.) {
    vec3 m = normal(q);
    float k = max(dot(d, m), .0);
    path += .62 / max(k, .2);
    vec3 e = refract(d, -m, 1.16);
    if (dot(e, e) < .1) e = reflect(d, -m);
    bg = mix(studio(e), studio(reflect(d, -m)), fresnel(k) * .8 + .06) ;
  }
  // The solid base: whatever part of the way runs below it goes through glass.
  float low = p.y, lowQ = max(q.y, 0.), floorY = ${ae.toFixed(1)};
  float share = 1. - smoothstep(-.25, .35, min(low, lowQ) - floorY);
  path += share * min(hit, 9.) * .17;
  if (q.y < 0.) bg = plate * (.5 + .3 * smoothstep(0., 12., length(q.xz)));
  vec3 inside = bg * exp(-dye * path * .5);
  // Light collects where the wall turns away from it.
  inside += glass * .35 * share * smoothstep(-.2, .9, n.x);
  color = vec4(tone(inside * (1. - f) + gloss(v, n, f)), 1.);
}`,sa=`#version 300 es
precision highp float;
in vec2 cell; out vec2 q; uniform mat4 view;
void main() { q = cell * 30.; gl_Position = view * vec4(q.x, -1.6, q.y, 1.); }`,fa=`#version 300 es
precision highp float;
in vec2 q; uniform vec3 plate; out vec4 color;
void main() {
  float a = .34 * (1. - smoothstep(9., 25., length(q - vec2(2.2, .4))));
  color = vec4(plate * .22 * a, a);
}`;function Ee(a,e,o){let u=a.createProgram();for(let[r,d]of[[a.VERTEX_SHADER,e],[a.FRAGMENT_SHADER,o]]){let s=a.createShader(r);if(!s)return null;a.shaderSource(s,d),a.compileShader(s),a.getShaderParameter(s,a.COMPILE_STATUS)||console.warn(a.getShaderInfoLog(s)),a.attachShader(u,s)}return a.bindAttribLocation(u,0,"cell"),a.linkProgram(u),a.getProgramParameter(u,a.LINK_STATUS)?u:null}function ze({width:a,height:e,tall:o,middle:u}){let r=Math.cos(Ge),d=Math.sin(Ge),s=2*ce/o,m=s*e/a,i=60,L=400,f=(L+i)/(i-L),x=2*L*i/(i-L),C=-ce+u*-d;return{matrix:new Float32Array([m,0,0,0,0,s*r,d*f,-d,0,-s*d,r*f,-r,0,-s*u*r,C*f+x,-C]),eye:[0,u+d*ce,r*ce]}}function W(a,e,o){let{matrix:u}=ze(a),r=u[7]*o+u[15];return{x:(u[0]*e/r/2+.5)*a.width,y:(.5-(u[5]*o+u[13])/r/2)*a.height,scale:u[0]/r/2*a.width}}function ia({r:a,h:e}){let o=H(a),u=new Float32Array(q*4),r=(f,x,C,k)=>u.set([x,C,k,0],f*4),d=88,s=12,m=a[3]-O/2,i=e-O/2;for(let f=0;f<d;f++){let x=f/(d-1),C=Math.min(x*e,.5)/.5;r(f,o(x*(i/e))-.35*(1-Math.sqrt(1-(1-C)**2)),x*i,0)}for(let f=0;f<s;f++){let x=f/(s-1)*Math.PI;r(d+f,m+Math.cos(x)*O/2,i+Math.sin(x)*O/2,1)}let L=q-d-s;for(let f=0;f<L;f++){let x=1-f/(L-2),C=ae+(i-ae)*Math.max(x,0);r(d+s+f,f===L-1?.01:o(C/e)-O,C,2)}return u}var na=(()=>{let a=new Float32Array(q*4);for(let e=0;e<q;e++){let o=e<2;a.set([o?15:15*(1-(e-2)/(q-3)),e===0?-1.6:0,o?1:0,0],e*4)}return a})();function Ve(a){let e=a.getContext("webgl2",{antialias:!0,premultipliedAlpha:!0});if(!e)return null;let o=Ee(e,da,ra),u=Ee(e,sa,fa);if(!o||!u)return null;let r=new Float32Array(q*(G+1)*2),d=new Uint16Array((q-1)*G*6);for(let f=0,x=0,C=0;f<q;f++)for(let k=0;k<=G;k++){if(r[x++]=k/G*Math.PI*2,r[x++]=f,f===q-1||k===G)continue;let T=f*(G+1)+k,b=T+G+1;for(let S of[T,b,T+1,T+1,b,b+1])d[C++]=S}let s=e.createVertexArray();e.bindVertexArray(s),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,r,e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ELEMENT_ARRAY_BUFFER,d,e.STATIC_DRAW);let m=e.createVertexArray();e.bindVertexArray(m),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);let i=(f,x)=>e.getUniformLocation(f,x),L=e.useProgram.bind(e);return e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),{draw(f,x,C,k,T=!0){let{matrix:b,eye:S}=ze(C);e.viewport(0,0,a.width,a.height),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),T&&(e.disable(e.DEPTH_TEST),L(u),e.bindVertexArray(m),e.uniformMatrix4fv(i(u,"view"),!1,b),e.uniform3fv(i(u,"plate"),k.plate),e.drawArrays(e.TRIANGLE_STRIP,0,4)),e.enable(e.DEPTH_TEST),L(o),e.bindVertexArray(s),e.uniformMatrix4fv(i(o,"view"),!1,b),e.uniform3fv(i(o,"eye"),S),e.uniform3fv(i(o,"page"),k.page),e.uniform3fv(i(o,"glass"),k.glass),e.uniform3fv(i(o,"plate"),k.plate),e.uniform1f(i(o,"spin"),x),e.uniform1f(i(o,"high"),f.h),e.uniform1f(i(o,"foot"),f.r[0]);let R=H(f.r);e.uniform4fv(i(o,"radii"),Float32Array.from({length:64},(E,M)=>R(M/63)));let U=(E,M,N)=>{e.uniform1i(i(o,"part"),E),e.uniform1f(i(o,"ribs"),N),e.uniform4fv(i(o,"profile"),M),e.drawElements(e.TRIANGLES,d.length,e.UNSIGNED_SHORT,0)};T&&U(1,na,0),U(0,ia(f),.26)}}}var c={root:"t",hidden:"N",shop:"y",nav:"f",brand:"C",links:"o",basket:"g",saved:"h",print:"d",frame:"s",flat:"z",caption:"m",stage:"c",glass:"b",knob:"e",top:"i",ruler:"u",tag:"l",name:"a",buy:"w",facts:"n",add:"r",sheet:"k",drawing:"p",half:"q",line:"j",rule:"X",axis:"v",notes:"H",terms:"x"};var Ie=(a,e,o)=>Math.min(o,Math.max(e,a)),he=a=>Math.round(a*10)/10,pa=a=>`${a.toFixed(1)} cm`,We=(a,e)=>a.h===e.h&&a.r.every((o,u)=>o===e.r[u]),Ne=(a,e)=>({width:a,height:e,tall:50,middle:17.7});function Ce(a,e){let o=document.createElement("canvas").getContext("2d",{willReadFrequently:!0});return o?(o.fillStyle=getComputedStyle(a).getPropertyValue(e).trim(),o.fillRect(0,0,1,1),[...o.getImageData(0,0,1,1).data.slice(0,3)].map(u=>u/255)):[.5,.5,.5]}function ma({shape:a}){let e=ne(a),o=e.widest/2,u=H(a.r),r=0;for(let d=0;d<=40;d++)u(d/40)>u(r)&&(r=d/40);return t.createElement("svg",{className:c.drawing,viewBox:"-26 -44 52 49",role:"img","aria-label":"Outline drawing"},t.createElement("path",{className:c.half,d:V(a)}),t.createElement("path",{className:c.line,d:V(a)}),t.createElement("path",{className:c.axis,d:`M0 2V${-a.h-2}`}),t.createElement("path",{className:c.rule,d:`M-18 0V${-a.h}M-19 0H${-a.r[0]}M-19 ${-a.h}H${-a.r[3]}M${-o} ${-r*a.h}H${o}`}),t.createElement("text",{x:"-20.4",y:-a.h/2+.5,textAnchor:"end"},a.h.toFixed(0)),t.createElement("text",{x:o+1.2,y:-r*a.h+.5},"\xD8 ",e.widest.toFixed(1)),t.createElement("text",{x:a.r[3]+1.2,y:-a.h+.5},"\xD8 ",e.mouth.toFixed(1)),t.createElement("text",{x:a.r[0]+1.2,y:"0.5"},"\xD8 ",e.foot.toFixed(1)))}function Xe(){let[a,e]=$(ie[0].shape),[o,u]=$(null),[r,d]=$([]),[s,m]=$("wait"),i=De(()=>ne(a),[a]),L=r.some(l=>We(l,a)),f=D(null),x=D(null),C=D(null),k=D([]),T=D([]),b=D(a),S=D(2.4),R=D(()=>{}),U=D(Ne(700,800)),E=D(.2),M=D(null),N=ye((l,n=0)=>{b.current=l,n&&(S.current=Math.max(S.current,n)),e(l),R.current()},[]),ue=(l,n)=>{let h=b.current;if(l===4)N({...h,h:Math.round(Ie(n,fe.min,fe.max))});else{let w=[...h.r];w[l]=he(Ie(n,_[l].min,_[l].max)),N({...h,r:w},.8)}};Fe(()=>{let l=f.current,n=x.current;if(!l||!n)return;let h=matchMedia("(prefers-reduced-motion: reduce)"),w=Ve(n),P={page:Ce(l,"--sec-bg"),glass:Ce(l,"--sec-glass"),plate:Ce(l,"--sec-plate")};w&&(n.width=360,n.height=480,ie.forEach((A,y)=>{let B=T.current[y];B&&(B.width=360,B.height=480,w.draw(A.shape,.2,{width:360,height:480,tall:47,middle:18},P,!1),B.getContext("2d")?.drawImage(n,0,0))})),m(w?"glass":"flat");let I=[...b.current.r,b.current.h],v=[0,0,0,0,0],le=0,me=0,Le=!0,Je=()=>{let A=U.current,y=I.slice(0,4),B=H(y);_.forEach((g,J)=>{let be=Math.max(F[J],.025),Me=W(A,B(be),be*I[4]),Be=k.current[J];Be&&(Be.style.transform=`translate(${Me.x}px, ${Me.y}px)`)});let Z=W(A,-17.5,0),de=W(A,-17.5,I[4]);C.current&&(C.current.style.transform=`translate(${Math.max(Z.x,26)}px, ${de.y}px)`,C.current.style.height=`${Z.y-de.y}px`)},we=()=>{let A={r:I.slice(0,4),h:I[4]};w?.draw(A,E.current,U.current,P),w||l.querySelector("[data-flat]")?.setAttribute("d",V(A)),Je()},ke=A=>{let y=Math.min((A-me)/1e3,.034)||.016;me=A;let B=[...b.current.r,b.current.h],Z=!1;for(let g=0;g<5;g++){for(let J=0;J<2;J++)v[g]+=((B[g]-I[g])*260-v[g]*17)*(y/2),I[g]+=v[g]*(y/2);h.matches&&(v[g]=B[g]-I[g]),(Math.abs(B[g]-I[g])>.004||Math.abs(v[g])>.01)&&(Z=!0),h.matches&&(I[g]=B[g],v[g]=0)}h.matches&&(S.current=0),M.current&&M.current.from<0||(E.current-=S.current*y,S.current*=Math.exp(-y/4.5)),we();let de=Math.abs(S.current)>.04||M.current!==null;le=Le&&!document.hidden&&(Z||de)?requestAnimationFrame(ke):0},K=()=>{le||!Le||document.hidden||(me=performance.now(),le=requestAnimationFrame(ke))};R.current=K;let $e=()=>{let{width:A,height:y}=l.getBoundingClientRect(),B=Math.min(devicePixelRatio||1,2);n.width=Math.round(A*B),n.height=Math.round(y*B),U.current=Ne(A,y),we()},Pe=new ResizeObserver($e);Pe.observe(l);let Ae=new IntersectionObserver(([A])=>{Le=A.isIntersecting,K()});return Ae.observe(l),document.addEventListener("visibilitychange",K),K(),()=>{cancelAnimationFrame(le),Pe.disconnect(),Ae.disconnect(),document.removeEventListener("visibilitychange",K),R.current=()=>{}}},[]);let Se=l=>{let n=l===4,h=n?a.h:a.r[l],w=n?fe:_[l];return{type:"button",role:"slider","data-held":o===l||void 0,"aria-label":n?"Height":`${_[l].name}, width`,"aria-orientation":n?"vertical":"horizontal","aria-valuemin":n?w.min:w.min*2,"aria-valuemax":n?w.max:w.max*2,"aria-valuenow":n?h:he(h*2),"aria-valuetext":n?`${h} centimetres`:`${he(h*2)} centimetres`,onPointerDown:P=>{P.currentTarget.setPointerCapture(P.pointerId),M.current={x:P.clientX,y:P.clientY,from:h,at:l},u(l),R.current()},onPointerMove:P=>{let I=M.current;if(!I||I.at!==l)return;let{scale:v}=W(U.current,0,18);ue(l,I.from+(n?I.y-P.clientY:P.clientX-I.x)/v)},onPointerUp:X,onPointerCancel:X,onLostPointerCapture:X,onKeyDown:P=>{let I=n||P.shiftKey?1:.2,v={ArrowRight:I,ArrowUp:I,ArrowLeft:-I,ArrowDown:-I}[P.key];if(P.key==="Home")ue(l,w.min);else if(P.key==="End")ue(l,w.max);else if(v)ue(l,(n?b.current.h:b.current.r[l])+v);else return;P.preventDefault()}}},X=()=>{M.current=null,u(null)};return t.createElement(t.Fragment,null,t.createElement("section",{className:c.shop,"aria-labelledby":"vase-lathe-title"},t.createElement("header",{className:c.nav},t.createElement("a",{href:"#top",className:c.brand},"Osk & Ember"),t.createElement("nav",{"aria-label":"Shop",className:c.links},t.createElement("a",{href:"#vases"},"Vases"),t.createElement("a",{href:"#lamps"},"Lamps"),t.createElement("a",{href:"#workshop"},"Workshop")),t.createElement("a",{href:"#basket",className:c.basket,"aria-label":`Basket, ${r.length} ${r.length===1?"vase":"vases"}`},t.createElement(ee,{"aria-hidden":"true"}),t.createElement("span",null,r.length))),t.createElement("fieldset",{className:c.saved},t.createElement("legend",{className:c.hidden},"Start from a saved shape"),ie.map((l,n)=>t.createElement("button",{key:l.name,type:"button",className:c.print,"aria-pressed":We(l.shape,a),onClick:()=>N(l.shape,3.4)},t.createElement("span",{className:c.frame,"aria-hidden":"true"},t.createElement("canvas",{ref:h=>{T.current[n]=h}}),s!=="glass"&&t.createElement("svg",{viewBox:"-17.6 -41.5 35.2 47","aria-hidden":"true"},t.createElement("path",{d:V(l.shape)}))),t.createElement("span",{className:c.caption},t.createElement("span",null,l.name),t.createElement("span",null,"\u20AC",ne(l.shape).price))))),t.createElement("div",{ref:f,className:c.stage,"data-state":s,onPointerMove:l=>{let n=M.current;if(n?.at===-1){let h=(l.clientX-n.x)/(W(U.current,0,18).scale*10),w=Math.max(l.timeStamp-n.y,4)/1e3;E.current-=h,S.current=Ie(S.current*.6+h/w*.4,-14,14),n.x=l.clientX,n.y=l.timeStamp,R.current()}else!n&&Math.abs(S.current)<.5&&(S.current=S.current<0?-.5:.5,R.current())}},t.createElement("canvas",{ref:x,className:c.glass,onPointerDown:l=>{l.currentTarget.setPointerCapture(l.pointerId),M.current={x:l.clientX,y:l.timeStamp,from:-1,at:-1},S.current=0,R.current()},onPointerUp:l=>{M.current&&l.timeStamp-M.current.y>90&&(S.current=0),X(),R.current()},onPointerCancel:X}),s==="flat"&&t.createElement("svg",{className:c.flat,viewBox:"-26 -44.6 52 52","aria-hidden":"true"},t.createElement("path",{"data-flat":!0,d:V(a)})),t.createElement("div",{ref:C,className:c.ruler},t.createElement("button",{...Se(4),className:c.top},t.createElement("span",null,a.h," cm"))),_.map((l,n)=>t.createElement("button",{key:l.name,...Se(n),ref:h=>{k.current[n]=h},className:c.knob},t.createElement("span",{className:c.tag},pa(a.r[n]*2))))),t.createElement("div",{className:c.name},t.createElement("h1",{id:"vase-lathe-title"},"Tall",t.createElement("br",null),"Order"),t.createElement("p",null,"A vase in oxblood glass, blown to the outline you give it. Pull a ring to shape it, push the glass to spin it.")),t.createElement("div",{className:c.buy},t.createElement("dl",{className:c.facts},t.createElement("div",null,t.createElement("dt",null,"Holds"),t.createElement("dd",null,i.litres.toFixed(1)," l")),t.createElement("div",null,t.createElement("dt",null,"Weighs"),t.createElement("dd",null,i.kilos.toFixed(1)," kg")),t.createElement("div",null,t.createElement("dt",null,"Costs"),t.createElement("dd",null,"\u20AC",i.price))),t.createElement("button",{type:"button",className:c.add,"data-done":L||void 0,onClick:()=>!L&&d([...r,a])},t.createElement("span",null,L?"In your basket":"Order this shape"),L?t.createElement(j,{"aria-hidden":"true"}):t.createElement(Y,{"aria-hidden":"true"})),t.createElement("p",{className:c.hidden,role:"status"},L?`Added: ${a.h} cm tall, \u20AC${i.price}.`:""))),t.createElement("section",{className:c.sheet,"aria-labelledby":"vase-lathe-sheet",id:"workshop"},t.createElement(ma,{shape:a}),t.createElement("div",{className:c.notes},t.createElement("h2",{id:"vase-lathe-sheet"},"Your outline goes straight to the furnace"),t.createElement("p",null,"We cut it from cherry wood, wet it, and turn the hot glass against it by hand. That takes two people and about forty minutes, so no two come out quite alike."),t.createElement("dl",{className:c.terms,style:{"--n":3}},t.createElement("div",null,t.createElement("dt",null,"Price"),t.createElement("dd",null,"\u20AC48 for each kilo of glass and \u20AC36 for the wooden mould. Yours is"," ",i.kilos.toFixed(1)," kg, so \u20AC",i.price,".")),t.createElement("div",null,t.createElement("dt",null,"Waiting"),t.createElement("dd",null,"Five weeks. Glass has to cool slowly, and there is a queue at the wheel.")),t.createElement("div",null,t.createElement("dt",null,"Tolerance"),t.createElement("dd",null,"Within half a centimetre of your drawing, or we blow it again."))))))}var La=Ue({subsets:["latin"],variable:"--font-vase-lathe"});function te(){return t.createElement("main",{className:`${c.root} ${La.variable}`},t.createElement(Xe,null))}var ge=a=>typeof a=="function"||a&&typeof a=="object"&&a.$$typeof,Ke=void 0,Ze=ge(te)?te:ge(Ke)?Ke:Object.values(oe).find(ge),pe=document.getElementById("root");pe&&Ze?Te(pe).render(t.createElement(Ze)):pe&&(pe.textContent="Template failed to load.");})();
