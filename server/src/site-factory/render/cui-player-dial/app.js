(()=>{var Ye=Object.defineProperty;var je=(a,o)=>{for(var t in o)Ye(a,t,{get:o[t],enumerable:!0})};var f=window.React,u=f,de=f.useState,D=f.useRef,pe=f.useEffect,Sa=f.useCallback,wa=f.useMemo,ka=f.useLayoutEffect,Pa=f.useContext,Aa=f.createContext,Ma=f.memo,ba=f.useId,Ba=f.Fragment,ya=f.useReducer,Fa=f.useImperativeHandle,re=f.forwardRef,va=f.useSyncExternalStore,Da=f.useTransition,Ta=f.useDeferredValue,Ra=f.useDebugValue,W=f.createElement,qa=f.cloneElement,Ua=f.isValidElement,Oa=f.Children,Ha=f.StrictMode,_a=f.Suspense,Ga=f.Profiler,Ea=f.startTransition,Va=f.version,za=f.Component,Wa=f.PureComponent,Na=f.lazy;var Fe=window.ReactDOM,ve=Fe.createRoot,Ka=Fe.hydrateRoot;var ee={};je(ee,{default:()=>$});var De={};function Te(a){return String(a).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function $e(a){return a.replace(/_/g," ")}function ea(a,o){o=o||{};let t=$e(a),i="cf-f-"+Te(t),m='"'+t+'", sans-serif',r="";if(o.variable&&(r="cf-v-"+Te(o.variable.replace(/^--/,"")),!De[r]&&typeof document<"u")){De[r]=1;let s=document.createElement("style");s.textContent="."+r+"{"+o.variable+":"+m+";}",document.head.appendChild(s)}return{className:i,variable:r,style:{fontFamily:m}}}var Re=a=>ea("Albert_Sans",a);var qe=a=>a.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),aa=a=>a.replace(/^([A-Z])|[\s-_]+(\w)/g,(o,t,i)=>i?i.toUpperCase():t.toLowerCase()),me=a=>{let o=aa(a);return o.charAt(0).toUpperCase()+o.slice(1)},se=(...a)=>a.filter((o,t,i)=>!!o&&o.trim()!==""&&i.indexOf(o)===t).join(" ").trim();var Ue={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var Oe=re(({color:a="currentColor",size:o=24,strokeWidth:t=2,absoluteStrokeWidth:i,className:m="",children:r,iconNode:s,...I},C)=>W("svg",{ref:C,...Ue,width:o,height:o,stroke:a,strokeWidth:i?Number(t)*24/Number(o):t,className:se("lucide",m),...I},[...s.map(([n,g])=>W(n,g)),...Array.isArray(r)?r:[r]]));var w=(a,o)=>{let t=re(({className:i,...m},r)=>W(Oe,{ref:r,iconNode:o,className:se(`lucide-${qe(me(a))}`,`lucide-${a}`,i),...m}));return t.displayName=me(a),t};var ta=[["rect",{x:"14",y:"4",width:"4",height:"16",rx:"1",key:"zuxfzm"}],["rect",{x:"6",y:"4",width:"4",height:"16",rx:"1",key:"1okwgv"}]],N=w("pause",ta);var oa=[["polygon",{points:"6 3 20 12 6 21 6 3",key:"1oa8hb"}]],X=w("play",oa);var la=[["polygon",{points:"19 20 9 12 19 4 19 20",key:"o2sva"}],["line",{x1:"5",x2:"5",y1:"19",y2:"5",key:"1ocqjk"}]],K=w("skip-back",la);var ua=[["polygon",{points:"5 4 15 12 5 20 5 4",key:"16p6eg"}],["line",{x1:"19",x2:"19",y1:"5",y2:"19",key:"futhcm"}]],Z=w("skip-forward",ua);var da=[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",key:"uqj9uw"}],["path",{d:"M16 9a5 5 0 0 1 0 6",key:"1q6k2b"}],["path",{d:"M19.364 18.364a9 9 0 0 0 0-12.728",key:"ijwkga"}]],J=w("volume-2",da);var ra=[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",key:"uqj9uw"}],["line",{x1:"22",x2:"16",y1:"9",y2:"15",key:"1ewh16"}],["line",{x1:"16",x2:"22",y1:"9",y2:"15",key:"5ykzw1"}]],Q=w("volume-x",ra);var P="Ilse Marrow",He={name:"Embers, Kept",by:P},h=[{name:"Pilot Light",by:P,long:192,tune:{root:45,pace:72,steps:[0,5,3,7]}},{name:"Coal Street",by:`${P} with Tom Adair`,long:166,tune:{root:43,pace:84,steps:[0,3,8,5]}},{name:"Everything Hums",by:P,long:245,tune:{root:41,pace:66,steps:[0,7,5,3]}},{name:"Low Ceiling",by:P,long:178,tune:{root:46,pace:92,steps:[0,8,3,10]}},{name:"Match, Unstruck",by:`${P} with Noor Bly`,long:214,tune:{root:40,pace:76,steps:[0,3,5,3]}},{name:"Night Shift",by:P,long:228,tune:{root:48,pace:100,steps:[0,10,8,5]}},{name:"Warm Side of the Wall",by:P,long:220,tune:{root:44,pace:70,steps:[0,5,8,7]}},{name:"Furnace Room",by:P,long:139,tune:{root:38,pace:112,steps:[0,0,3,10]}},{name:"Two Sweaters",by:P,long:183,tune:{root:47,pace:80,steps:[0,7,3,5]}},{name:"Banked Overnight",by:`${P} with Tom Adair`,long:312,tune:{root:41,pace:58,steps:[0,8,5,3]}}],U=h.map((a,o)=>h.slice(0,o).reduce((t,i)=>t+i.long,0)),_=h.reduce((a,o)=>a+o.long,0);function v(a){let o=(a%_+_)%_,t=h.length-1;for(;U[t]>o;)t--;return{song:t,into:o-U[t]}}var Y=a=>`${Math.floor(a/60)}:${String(Math.floor(a%60)).padStart(2,"0")}`;var sa=`
attribute vec2 p;
varying vec2 at;
void main() { at = p; gl_Position = vec4(p, 0., 1.); }`,fa=`
precision highp float;
varying vec2 at;
uniform float angle, blur, played, px, power;
uniform vec3 metal, hot, warm, well;

const float PI = 3.14159265;
const float LAMPS = 90.;

float hash(vec2 v) { v = fract(v * vec2(123.34, 456.21)); v += dot(v, v + 45.32); return fract(v.x * v.y); }
float noise(vec2 v) {
  vec2 i = floor(v), f = fract(v);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
/* The same, but closed into a ring: it repeats after laps steps of y. */
float ringNoise(vec2 v, float laps) {
  vec2 i = floor(v), f = fract(v);
  f = f * f * (3. - 2. * f);
  float a = mod(i.y, laps), b = mod(i.y + 1., laps);
  return mix(mix(hash(vec2(i.x, a)), hash(vec2(i.x + 1., a)), f.x), mix(hash(vec2(i.x, b)), hash(vec2(i.x + 1., b)), f.x), f.y);
}
/* 1 inside, 0 outside, one soft pixel between. */
float disc(float r, float edge) { return smoothstep(edge + px, edge - px, r); }
float band(float r, float a, float b) { return disc(r, b) * (1. - disc(r, a)); }

/* How bright brushed metal is, for a grain direction and a lamp. */
float sheen(vec2 grain, vec3 n, vec3 lamp, float tight) {
  vec3 h = normalize(lamp + vec3(0., 0., 1.));
  vec3 t = normalize(vec3(grain, 0.) - n * dot(vec3(grain, 0.), n));
  float d = dot(t, h);
  return pow(max(0., 1. - d * d), tight) * max(0., dot(n, h));
}

void main() {
  float r = length(at);
  float turn = atan(at.y, at.x);
  vec2 out_ = at / max(r, .0001);
  vec2 round_ = vec2(-out_.y, out_.x);
  float own = turn + angle;
  float lap = fract(own / (2. * PI));
  vec2 spun = vec2(cos(own), sin(own)) * r;
  vec3 key = normalize(vec3(-.62, .92, .62));
  vec3 fill = normalize(vec3(.9, -.55, .8));

  /* Lamps: how far round from twelve o'clock, 0 to 1. */
  float along = fract(.25 - turn / (2. * PI));
  float cell = (floor(along * LAMPS) + .5) / LAMPS;
  float on = smoothstep(cell - .5 / LAMPS, cell + .5 / LAMPS, played);
  vec3 lampTint = mix(hot, warm, smoothstep(0., 1., cell));
  vec2 inLamp = vec2((along - cell) * 2. * PI * r, r - .905);
  float shape = length(max(abs(inLamp) - vec2(.0052, .017), 0.)) - .0042;
  float lamp = smoothstep(px, -px, shape);
  /* Light spilling from the lit part, softer the further it goes. */
  float ends = min(min(abs(along - played), abs(along)), abs(1. - along)) * 2. * PI * .9;
  float inside = step(along, played);
  float spill = inside * (1. - .5 * exp(-ends * 9.)) + (1. - inside) * .5 * exp(-ends * 9.);
  spill *= step(.0005, played);
  vec3 spillTint = mix(hot, warm, inside > .5 ? along : played);

  vec3 c = vec3(0.);
  float a = 0.;

  /* The well: dark, shaded at the upper left, its lower right lip catching light. */
  float lean = dot(out_, normalize(vec2(-.6, .8)));
  float hole = disc(r, .975);
  float rim = band(r, .972, .985);
  vec3 pit = well * (.92 - .5 * lean * smoothstep(.8, .98, r));
  pit = mix(pit, well * .45, smoothstep(.86, .8, r) * .8);
  float far = length(at - vec2(.045, -.075));
  pit *= mix(.38, 1., smoothstep(.76, .95, far));
  pit += spillTint * spill * .2 * exp(-pow((r - .905) / .035, 2.)) * power;
  pit = mix(pit, mix(well * 1.75, lampTint * 1.08, on * power), lamp);
  c = pit * hole;
  a = hole;
  c = mix(c, vec3(.75, .84, .9), rim * max(0., -lean) * .3);
  a = max(a, rim * max(0., -lean) * .3);

  /* The grip: a knurled edge. */
  float teeth = own * 72.;
  float slope = cos(teeth) * (1. - blur * .85);
  vec3 ng = normalize(vec3(out_ * .85 + round_ * slope * .9, .62));
  float g = .13 + .75 * pow(max(0., dot(ng, key)), 2.) + .22 * pow(max(0., dot(ng, fill)), 4.);
  g *= .72 + .28 * smoothstep(-1., .4, sin(teeth + 1.2) * (1. - blur));
  g *= smoothstep(dialSizeV, dialSizeV - .02, r) * .5 + .5;
  vec3 grip = metal * g * 1.05 + spillTint * spill * power * (.2 + .34 * max(0., slope)) * smoothstep(.735, .8, r);
  float isGrip = disc(r, dialSizeV);
  c = mix(c, grip, isGrip);

  /* A polished chamfer between grip and face. */
  float isCut = disc(r, .742);
  float bright = pow(max(0., lean), 3.) * 1.1 + pow(max(0., -lean), 8.) * .5;
  c = mix(c, metal * (.3 + bright * 1.5) + spillTint * spill * power * .16, isCut);

  /* The face: circles of fine scratches. */
  float isFace = disc(r, .728);
  vec2 tilt = .075 * vec2(cos(-angle), sin(-angle));
  float fine = ringNoise(vec2(r * 520., lap * 14.), 14.) - .5;
  float finer = ringNoise(vec2(floor(r / max(px, .0016)), lap * 56.), 56.) - .5;
  float wide = noise(spun * 3.4 + 4.) - .5;
  float drift = fine * .34 + wide * .3;
  vec2 grain = normalize(round_ + out_ * drift);
  vec3 n = normalize(vec3(tilt, 1.));
  float light = sheen(grain, n, key, 15.) * 1.0 + sheen(grain, n, fill, 26.) * .34;
  float base = .27 + .1 * (at.y - at.x * .4);
  vec3 face = metal * (base + light * (.98 + fine * .55 + finer * .22) + finer * .035);
  face += spillTint * spill * power * .13 * smoothstep(.45, .74, r) * (1. + fine);
  face *= 1. - .28 * smoothstep(.41, .355, r);
  c = mix(c, face, isFace);

  /* A thumb rest, ground into the face. It travels with the dial, its shade stays with the lamp. */
  vec2 rest = .555 * vec2(cos(PI * .5 - angle), sin(PI * .5 - angle));
  vec2 d = (at - rest) / .098;
  float dr = length(d);
  float isRest = smoothstep(1. + px * 10., 1. - px * 10., dr);
  vec3 nd = normalize(vec3(-d * .95, .8));
  vec2 ring = vec2(-d.y, d.x) / max(dr, .001);
  float bowl = .11 + .62 * pow(max(0., dot(nd, key)), 2.2) + .4 * sheen(ring, nd, key, 22.);
  bowl *= .92 + .16 * noise(vec2(dr * 60., 2.));
  c = mix(c, metal * bowl, isRest);
  float lip = smoothstep(.09, 0., abs(dr - 1.03));
  c += metal * lip * (.42 * max(0., dot(normalize(d + .0001), vec2(.6, -.8))));

  /* The window in the middle stands still. */
  float isLip = disc(r, .352);
  c = mix(c, metal * (.2 + .9 * pow(max(0., -lean), 4.) + .25 * pow(max(0., lean), 6.)), isLip);
  float isGlass = disc(r, .338);
  vec3 glass = well * (.5 - .22 * lean * smoothstep(.2, .34, r));
  glass += vec3(.6, .72, .8) * .035 * smoothstep(.02, -.02, dot(at, vec2(.5, -.86)) + .07) * smoothstep(.34, .1, r);
  c = mix(c, glass, isGlass);

  c += (hash(at * 311.) - .5) * .012 * a;
  gl_FragColor = vec4(c, a);
}`.replaceAll("dialSizeV",.8.toFixed(3)),ia=["angle","blur","played","px","power","metal","hot","warm","well"];function _e(a,o){let t=a.getContext("webgl",{alpha:!0,premultipliedAlpha:!0,antialias:!1});if(!t)return null;let i=t.createProgram();for(let[r,s]of[[t.VERTEX_SHADER,sa],[t.FRAGMENT_SHADER,fa]]){let I=t.createShader(r);if(!I)return null;if(t.shaderSource(I,s),t.compileShader(I),!t.getShaderParameter(I,t.COMPILE_STATUS))return t.isContextLost()||console.error(t.getShaderInfoLog(I)),null;t.attachShader(i,I)}t.linkProgram(i),t.useProgram(i),t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW),t.enableVertexAttribArray(0),t.bindAttribLocation(i,0,"p"),t.vertexAttribPointer(t.getAttribLocation(i,"p"),2,t.FLOAT,!1,0,0);let m=Object.fromEntries(ia.map(r=>[r,t.getUniformLocation(i,r)]));for(let r of["metal","hot","warm","well"])t.uniform3fv(m[r],o[r]);return{resize(r){let s=Math.round(r*Math.min(devicePixelRatio||1,2));a.width!==s&&(a.width=s,a.height=s,t.viewport(0,0,s,s),t.uniform1f(m.px,1.6/s))},draw(r,s,I,C){t.uniform1f(m.angle,r%(Math.PI*2)),t.uniform1f(m.blur,Math.min(1,Math.abs(s)/14)),t.uniform1f(m.played,I),t.uniform1f(m.power,C),t.drawArrays(t.TRIANGLES,0,3)}}}var p={root:"a",device:"l",player:"o",queue:"t",knob:"e",play:"n",brand:"v",dial:"i",window:"d",time:"u",length:"m",now:"c",keys:"f",drum:"x",slot:"h",bars:"s",list:"r",name:"g",by:"b",long:"p"};var Ge=a=>{let o=Math.sin(a*127.1+11.7)*43758.5453;return o-Math.floor(o)},ca=a=>440*2**((a-69)/12),Ee=[0,3,5,7,10,12,15,17];function Le(){let a=new AudioContext,o=a.createGain(),t=a.createBiquadFilter();t.type="lowpass",t.frequency.value=1500,o.gain.value=0,o.connect(t).connect(a.destination);let i=a.createDelay(1),m=a.createGain();i.delayTime.value=.38,m.gain.value=.36,i.connect(m).connect(i),i.connect(o);let r=-1,s=0,I=(C,n,g,M,R)=>{let L=a.createOscillator(),S=a.createGain();L.type=R,L.frequency.value=ca(C);let b=Math.min(.9,g*.3);S.gain.setValueAtTime(0,n),S.gain.linearRampToValueAtTime(M,n+(R==="triangle"?.012:b)),S.gain.exponentialRampToValueAtTime(4e-4,n+g),L.connect(S),S.connect(o),R==="triangle"&&S.connect(i),L.start(n),L.stop(n+g+.05)};return{at(C,n){let{root:g,pace:M,steps:R}=h[C].tune,L=30/M,S=Math.ceil(n/L);for((C!==r||Math.abs(S-s)>3)&&(s=S),r=C;s*L<n+.14;){let b=a.currentTime+Math.max(0,s*L-n),z=g+R[Math.floor(s/16)%R.length];if(s%16===0)for(let ae of[0,7,15,19])I(z+ae,b,L*17,.05,"sine");s%8===0&&I(z-12,b,L*5,.13,"sine");let E=Ge(s%64);E>.42&&I(g+24+Ee[Math.floor(Ge(s%32+90)*Ee.length)],b,1.1,.035+E*.035,"triangle"),s++}},level(C){C&&a.resume(),o.gain.cancelScheduledValues(a.currentTime),o.gain.setTargetAtTime(C?.8:0,a.currentTime,.09)},tick(C){if(a.state!=="running")return;let n=a.createOscillator(),g=a.createGain();n.frequency.setValueAtTime(1900,a.currentTime),n.frequency.exponentialRampToValueAtTime(320,a.currentTime+.012),g.gain.setValueAtTime(.05*C,a.currentTime),g.gain.exponentialRampToValueAtTime(4e-4,a.currentTime+.022),n.connect(g).connect(a.destination),n.start(),n.stop(a.currentTime+.03)},close:()=>a.close()}}var A=Math.PI*2,j=60,T=A/30,V=U[1]+76,ma=2,G=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,La=a=>[1,3,5].map(o=>Number.parseInt(a.trim().slice(o,o+2),16)/255),xa=a=>1-(1-a)**3*(1+3*a),Ia=a=>a*a*(3-2*a),Ve=a=>{let o=h.length,t=-ma-.5;return((a-t)%o+o)%o+t},xe=a=>{let{song:o,into:t}=v(a);return o+Ia(Math.max(0,1-(h[o].long-t)/5))};function ze(){let a=D(null),o=D(null),t=D(null),i=D([]),m=D(null),r=D(null),s=D(()=>{}),[I,C]=de(v(V).song),[n,g]=de(!1),[M,R]=de(!1),L=D({t:V,a:V/j*A,v:0,held:!1,goal:0,hand:0,wind:null,drum:xe(V),roll:0,glow:.82,playing:!1,mute:!1,step:0});pe(()=>{let l=a.current,d=o.current;if(!l||!d)return;let e=L.current,k=getComputedStyle(l),O=c=>La(k.getPropertyValue(c)),ie=_e(d,{metal:O("--sec-metal"),hot:O("--sec-accent"),warm:O("--sec-warm"),well:O("--sec-well")});ie&&(l.dataset.ready="");let oe=0,ne=0,le=!0,ge=-1,Se=v(e.t).song;e.step=Math.round(e.a/T);let Je=c=>{let B=e.a;if(e.wind){let x=e.wind;x.age+=c;let y=G()?1:Math.min(1,x.age/x.long),H=xa(y);e.t=x.from+(x.to-x.from)*H,e.a=x.a0+(x.a1-x.a0)*H,e.v=(e.a-B)/c,y===1&&(e.wind=null,e.v=0);return}if(e.held){let x=G()?Math.round(e.goal/T)*T:e.goal-T/A*.72*Math.sin(e.goal/T*A);G()?(e.a=x,e.v=0):(e.v+=((x-e.a)*1100-e.v*58)*c,e.a+=e.v*c)}else if(G())e.v=0,e.playing&&(e.a+=c/j*A);else{let x=e.playing?A/j:0;e.v=x+(e.v-x)*Math.exp(-1.45*c),!e.playing&&Math.abs(e.v)<5&&(e.v-=42*Math.sin(e.a/T*A)*c,Math.abs(e.v)<2.6&&(e.v*=Math.exp(-13*c))),e.a+=e.v*c}e.t+=(e.a-B)/A*j},we=()=>{let{song:c,into:B}=v(e.t);c!==Se&&(Se=c,C(c));let x=G()?Math.round(e.a/T)*T:e.a;ie?.draw(x,e.v,B/h[c].long,e.glow);let y=Math.floor(B+.02);y!==ge&&(ge=y,t.current&&(t.current.textContent=Y(y)),l.setAttribute("aria-valuenow",String(y)));for(let[H,q]of i.current.entries())q?.style.setProperty("--at",Ve(H-e.drum).toFixed(4))},ke=c=>{let B=Math.min(.05,(c-ne)/1e3||.016);ne=c;let x=Math.ceil(B/.004);for(let F=0;F<x;F++)Je(B/x);let y=Math.round(e.a/T);y!==e.step&&(e.step=y,(e.held||!e.wind&&Math.abs(e.v)>.4)&&(e.mute||r.current?.tick(e.held?1:Math.min(1,Math.abs(e.v)/8)),e.held&&navigator.vibrate?.(4)));let H=h.length,q=xe(e.t)-e.drum;if(q-=Math.round(q/H)*H,G())e.drum+=q,e.roll=0;else{let F=B/4;for(let ue=0;ue<4;ue++)e.roll+=(q*240-e.roll*27)*F,e.drum+=e.roll*F,q-=e.roll*F}let Be=e.playing||e.held?1:.82;e.glow+=(Be-e.glow)*(1-Math.exp(-B*7));let ye=v(e.t);if(e.playing&&!e.held&&!e.wind&&!e.mute&&r.current?.at(ye.song,ye.into),m.current&&e.playing&&!G())for(let[F,ue]of[...m.current.children].entries()){let Qe=Math.sin(c*(.0061+F*.0017)+F*2.1)*Math.sin(c*.0023+F);ue.style.transform=`scaleY(${(.62+.38*Qe).toFixed(3)})`}we(),oe=(e.playing||e.held||e.wind||Math.abs(e.v)>.004||Math.abs(q)+Math.abs(e.roll)>.002||Math.abs(Be-e.glow)>.004)&&le?requestAnimationFrame(ke):0};s.current=()=>{oe||!le||(ne=performance.now(),oe=requestAnimationFrame(ke))};let Pe=new ResizeObserver(()=>{ie?.resize(d.clientWidth),we()});Pe.observe(d);let Ae=new IntersectionObserver(([c])=>{le=c.isIntersecting||e.playing,le&&s.current()});Ae.observe(l);let Me=()=>{document.hidden&&g(!1)};document.addEventListener("visibilitychange",Me);let ce=0,be=c=>{document.documentElement.scrollHeight>innerHeight+4||(c.preventDefault(),e.held||(e.goal=e.a),e.wind=null,e.held=!0,e.goal+=c.deltaY*.0045,clearTimeout(ce),ce=window.setTimeout(()=>{e.held=!1},140),s.current())};return l.addEventListener("wheel",be,{passive:!1}),()=>{cancelAnimationFrame(oe),clearTimeout(ce),Pe.disconnect(),Ae.disconnect(),document.removeEventListener("visibilitychange",Me),l.removeEventListener("wheel",be),r.current?.close(),r.current=null}},[]),pe(()=>{let l=L.current;if(l.playing=n,l.mute=M,r.current?.level(n&&!M),!n)for(let d of m.current?.children??[])d.style.transform="";s.current()},[n,M]);let S=l=>{let d=L.current,e=l-d.t;e-=Math.round(e/_)*_;let k=e/j,O=k-Math.trunc(k)+Math.max(-2,Math.min(2,Math.trunc(k)));d.wind={from:d.t,to:d.t+e,a0:d.a,a1:d.a+O*A,age:0,long:.42+Math.min(3,Math.abs(O))*.24},s.current()},b=()=>L.current.wind?.to??L.current.t,z=l=>{let{song:d,into:e}=v(b()),k=l<0&&e>4?d:d+l;S(U[(k+h.length)%h.length])},E=l=>{r.current??(r.current=Le()),g(l)},ae=l=>{let d=l.currentTarget.getBoundingClientRect();return Math.atan2(l.clientY-d.top-d.height/2,l.clientX-d.left-d.width/2)},Xe=l=>{if(l.button)return;r.current??(r.current=Le());let d=L.current;l.currentTarget.setPointerCapture(l.pointerId),d.wind=null,d.held=!0,d.goal=d.a,d.hand=ae(l),s.current()},Ke=l=>{let d=L.current;if(!d.held)return;let e=ae(l),k=e-d.hand;k-=Math.round(k/A)*A,d.hand=e,d.goal+=k},he=()=>{let l=L.current;l.held&&(l.held=!1,l.v=Math.max(-34,Math.min(34,l.v)))},Ze=l=>{let d={ArrowRight:2,ArrowUp:2,ArrowLeft:-2,ArrowDown:-2,PageUp:20,PageDown:-20}[l.key];if(d)S(b()+d);else if(l.key==="Home")S(U[v(b()).song]);else if(l.key==="End"){let e=v(b()).song;S(U[e]+h[e].long-6)}else if(l.key===" "||l.key==="Enter")E(!n);else return;l.preventDefault()},te=h[I],Ce=v(V);return u.createElement("div",{className:p.device},u.createElement("section",{className:p.player,"aria-label":"Player"},u.createElement("p",{className:p.brand},"Tarnby"),u.createElement("button",{type:"button",className:p.knob,"data-spot":"mute","aria-label":"Sound","aria-pressed":!M,onClick:()=>R(!M)},M?u.createElement(Q,{"aria-hidden":"true"}):u.createElement(J,{"aria-hidden":"true"})),u.createElement("div",{ref:a,className:p.dial,style:{"--grip":.8},role:"slider",tabIndex:0,"aria-label":"Position in the song","aria-valuemin":0,"aria-valuemax":te.long,"aria-valuenow":Ce.into,onPointerDown:Xe,onPointerMove:Ke,onPointerUp:he,onPointerCancel:he,onKeyDown:Ze},u.createElement("canvas",{ref:o}),u.createElement("span",{className:p.window},u.createElement("span",{ref:t,className:p.time},Y(Ce.into)),u.createElement("span",{className:p.length},"of ",Y(te.long)))),u.createElement("div",{className:p.now,"aria-live":"polite"},u.createElement("h1",null,te.name),u.createElement("p",null,te.by)),u.createElement("div",{className:p.keys},u.createElement("button",{type:"button",className:p.knob,"aria-label":"Previous song",onClick:()=>z(-1)},u.createElement(K,{"aria-hidden":"true",fill:"currentColor"})),u.createElement("button",{type:"button",className:p.play,"aria-label":n?"Pause":"Play",onClick:()=>E(!n)},n?u.createElement(N,{"aria-hidden":"true",fill:"currentColor",strokeWidth:0}):u.createElement(X,{"aria-hidden":"true",fill:"currentColor",strokeWidth:0,"data-play":""})),u.createElement("button",{type:"button",className:p.knob,"aria-label":"Next song",onClick:()=>z(1)},u.createElement(Z,{"aria-hidden":"true",fill:"currentColor"})))),u.createElement("section",{className:p.queue,"aria-label":"Queue"},u.createElement("header",null,u.createElement("h2",null,He.name),u.createElement("p",null,h.length," songs, ",Math.floor(_/60)," min")),u.createElement("div",{className:p.drum},u.createElement("div",{className:p.slot,"data-on":n||void 0},u.createElement("span",{ref:m,className:p.bars,"aria-hidden":"true"},u.createElement("i",null),u.createElement("i",null),u.createElement("i",null),u.createElement("i",null))),u.createElement("ol",{className:p.list},h.map((l,d)=>u.createElement("li",{key:l.name,ref:e=>{i.current[d]=e},style:{"--at":Ve(d-xe(V))}},u.createElement("button",{type:"button","aria-current":d===I||void 0,onClick:()=>{d!==I&&S(U[d]),E(d===I?!n:!0)}},u.createElement("span",{className:p.name},l.name),u.createElement("span",{className:p.by},l.by),u.createElement("span",{className:p.long},Y(l.long)))))))))}var ha=Re({subsets:["latin"],variable:"--font-dial"});function $(){return u.createElement("main",{className:`${p.root} ${ha.variable}`},u.createElement(ze,null))}var Ie=a=>typeof a=="function"||a&&typeof a=="object"&&a.$$typeof,We=void 0,Ne=Ie($)?$:Ie(We)?We:Object.values(ee).find(Ie),fe=document.getElementById("root");fe&&Ne?ve(fe).render(u.createElement(Ne)):fe&&(fe.textContent="Template failed to load.");})();
