(()=>{var ze=Object.defineProperty;var Ue=(t,e)=>{for(var n in e)ze(t,n,{get:e[n],enumerable:!0})};var h=window.React,m=h,ke=h.useState,O=h.useRef,le=h.useEffect,rt=h.useCallback,at=h.useMemo,st=h.useLayoutEffect,it=h.useContext,ct=h.createContext,lt=h.memo,pt=h.useId,ut=h.Fragment,mt=h.useReducer,dt=h.useImperativeHandle,xt=h.forwardRef,ft=h.useSyncExternalStore,ht=h.useTransition,_t=h.useDeferredValue,bt=h.useDebugValue,gt=h.createElement,vt=h.cloneElement,yt=h.isValidElement,St=h.Children,Mt=h.StrictMode,Tt=h.Suspense,wt=h.Profiler,Et=h.startTransition,kt=h.version,Ct=h.Component,Pt=h.PureComponent,Lt=h.lazy;var Ce=window.ReactDOM,Pe=Ce.createRoot,Dt=Ce.hydrateRoot;var $={};Ue($,{default:()=>Y});var Le={};function Ae(t){return String(t).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function Xe(t){return t.replace(/_/g," ")}function We(t,e){e=e||{};let n=Xe(t),o="cf-f-"+Ae(n),r='"'+n+'", sans-serif',c="";if(e.variable&&(c="cf-v-"+Ae(e.variable.replace(/^--/,"")),!Le[c]&&typeof document<"u")){Le[c]=1;let _=document.createElement("style");_.textContent="."+c+"{"+e.variable+":"+r+";}",document.head.appendChild(_)}return{className:o,variable:c,style:{fontFamily:r}}}var De=t=>We("National_Park",t);var E={root:"t",footer:"r",view:"l",sky:"a",brand:"s",times:"e",ground:"n",columns:"i",where:"p",end:"o"};var te={x:470,foot:150,deck:378},D={x:te.x+63,y:te.deck+47};function I(t){let e=t;return()=>{e=e+1831565813|0;let n=Math.imul(e^e>>>15,1|e);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296}}function H(t,e,n){let o=t,r=e;for(let c=0;c<6;c++){let _=[o[0]];for(let d=1;d<o.length;d++){let[u,l]=o[d-1],[p,a]=o[d],i=.4+n()*.2;_.push([u+(p-u)*i,l+(a-l)*i+(n()-.5)*r],[p,a])}o=_,r*=.52}return o}function z(t,e){t.beginPath(),t.moveTo(e[0][0],0);for(let[n,o]of e)t.lineTo(n,o);return t.lineTo(e[e.length-1][0],0),t.fill(),n=>{let o=Math.max(1,e.findIndex(u=>u[0]>=n)),[r,c]=e[o-1],[_,d]=e[o];return c+(d-c)*(n-r)/(_-r||1)}}function Ve(t,e,n,o,r,c=!1){let _=o*(c?.15:.19)*(.85+r()*.3),d=Math.round(Math.min(c?22:30,7+o/(c?8:6))),u=(r()-.5)*o*.02;t.beginPath(),t.moveTo(e-o*.011,n-8),t.lineTo(e+u,n+o),t.lineTo(e+o*.011,n-8),t.fill();for(let l=1;l<=d;l++){let p=l/d,a=n+o*(1-p*(c?.78:.93)),i=e+u*(1-p);for(let g of[-1,1]){if(c&&r()<.16)continue;let b=_*p**.8*(.62+r()*.5)*g,T=Math.abs(b)*(.28+r()*.3),M=o/d*(c?.8:1.75);t.beginPath(),t.moveTo(i,a+M*.7),t.quadraticCurveTo(i+b*.55,a+M*.1,i+b,a-T);let v=o>60?5:2;for(let f=1;f<=v;f++){let S=1-f/(v+.6);t.lineTo(i+b*(S+.09),a-T*S**1.4+M*.12),t.lineTo(i+b*S,a-T*S**1.4-M*(.45+r()*.7))}t.lineTo(i,a-M*.9),t.fill()}}}function Re(t,e,n,o,r,c){let _=o*(c?.13:.27)*(.9+r()*.25),d=o*(c?.45:.33),u=n+o-d;if(t.beginPath(),t.moveTo(e-o*.016,n-8),t.lineTo(e-o*.007,u),t.lineTo(e+o*.007,u),t.lineTo(e+o*.016,n-8),t.fill(),!c)for(let a of[-1,1])t.lineWidth=o*.012,t.beginPath(),t.moveTo(e,n+o*.26),t.lineTo(e+a*_*.6,u-d*.3),t.stroke();let l=Math.round(Math.min(70,16+o*.36)),p=[r()*6,r()*6,r()*6];t.beginPath();for(let a=0;a<=l*2;a++){let i=a/(l*2)*Math.PI*2,b=(c?1+.06*Math.sin(i*5+p[0]):1+.09*Math.sin(i*4+p[0])+.07*Math.sin(i*7+p[1]))*(a%2?1:.9+r()*.07),T=Math.cos(i)*_*b*(c?1-Math.max(0,Math.sin(i))*.45:1),M=Math.sin(i)*d*b*(!c&&Math.sin(i)<0?.74:1);a?t.lineTo(e+T,u+M):t.moveTo(e+T,u+M)}t.fill()}function ee(t,e,n,o,r,c=()=>1){for(let _=0;_<n;_++){let d=(_+r()*.9)/n*1840,u=(o[0]+(o[1]-o[0])*r()**1.6)*c(d/1840),l=r();u<8||(l<.36?Ve(t,d,e(d)-6,u,r,l<.08):l<.62?Re(t,d,e(d)-6,u*.94,r,!0):Re(t,d,e(d)-6,u*.72,r,!1))}}var k=t=>33+t*.3;function Ye(t){let{x:e,foot:n,deck:o}=te,r=(u,l,p,a,i)=>{t.lineWidth=i,t.beginPath(),t.moveTo(u,l),t.lineTo(p,a),t.stroke()};t.lineCap="round";for(let[u,l,p]of[[-78,-17,7],[78,17,7],[-34,-7,5],[34,7,5]])t.lineWidth=p,t.beginPath(),t.moveTo(e+u,n-46),t.quadraticCurveTo(e+l*1.15,n+60,e+l,o),t.stroke();for(let[u,l]of[[n+38,37],[n+104,24],[n+166,20]])t.lineWidth=3.4,t.beginPath(),t.ellipse(e,u,l,4.5,0,0,7),t.stroke();let c=5.5,_=o-4,d=null;for(let u=0;u<=150;u++){let l=u/150,p=l*c*Math.PI*2,a=n-10+(_-n+10)*l,i=e+Math.cos(p)*31,g=Math.sin(p)>0;u%2===0&&r(e+Math.cos(p)*9,a,i,a,g?2.6:1.5),d&&r(d[0],d[1]+12,i,a+12,g?2.4:1.3),u%4===0&&r(i,a,i,a+12,1.1),d=[i,a]}t.beginPath(),t.moveTo(e-15,o-16),t.lineTo(e-k(0),o),t.lineTo(e-k(13),o+13),t.lineTo(e+k(13),o+13),t.lineTo(e+k(0),o),t.lineTo(e+15,o-16),t.fill(),t.lineCap="butt";for(let u=0;u<=6;u++){let l=u/3-1;r(e+k(10)*l,o+10,e+k(58)*l,o+58,u%6?2.6:4)}t.save(),t.globalAlpha=.5,t.beginPath(),t.moveTo(e-k(12),o+12),t.lineTo(e-k(57),o+57),t.lineTo(e+k(57),o+57),t.lineTo(e+k(12),o+12),t.fill(),t.restore(),t.beginPath(),t.moveTo(e-80,o+60),t.quadraticCurveTo(e,o+92,e+80,o+60),t.quadraticCurveTo(e,o+50,e-80,o+60),t.fill(),t.fillRect(e-9,o+72,18,12),r(e,o+80,e,o+128,2),t.beginPath(),t.moveTo(e,o+127),t.quadraticCurveTo(e+14,o+130,e+27,o+121),t.quadraticCurveTo(e+13,o+119,e,o+112),t.fill(),r(D.x,o+62,D.x,D.y,2.4),t.beginPath(),t.arc(D.x,D.y,6.5,0,7),t.fill()}function $e(t){let{x:e,deck:n}=te,o=(r,c)=>e+k(c)*r;for(let r=0;r<6;r++){let[c,_]=[r/3-1+.035,(r+1)/3-1-.035];t.beginPath(),t.moveTo(o(c,14),n+14),t.lineTo(o(c,55),n+55),t.lineTo(o(_,55),n+55),t.lineTo(o(_,14),n+14),t.fill()}}var s=110,pe=[t=>{let e=I(11);z(t,H([[-20,s+330],[140,s+312],[330,s+262],[520,s+226],[700,s+252],[880,s+246],[1050,s+300],[1190,s+382],[1270,s+408],[1440,s+412],[1530,s+372],[1650,s+304],[1870,s+262]],26,e))},t=>{let e=I(23);z(t,H([[-20,s+214],[160,s+236],[380,s+196],[620,s+172],[860,s+214],[1080,s+262],[1240,s+236],[1430,s+192],[1640,s+222],[1870,s+196]],22,e))},t=>{let e=I(5),n=z(t,H([[-20,s+168],[260,s+128],[620,s+140],[980,s+102],[1400,s+146],[1870,s+172]],18,e));ee(t,n,150,[34,92],e)},t=>{let e=I(42),n=z(t,H([[-20,s+128],[130,s+140],[250,s+78],[600,s+62],[980,s+52],[1360,s+58],[1500,s+108],[1640,s+124],[1870,s+96]],20,e));ee(t,n,74,[70,190],e,o=>Math.abs(o-.255)<.036?.4:1)},Ye,t=>{let e=I(77),n=z(t,H([[-20,s+96],[190,s+70],[420,s+26],[900,s+14],[1380,s+24],[1660,s+74],[1870,s+88]],14,e));ee(t,n,46,[70,190],e,o=>Math.abs(o-.255)<.05?.42:1)},t=>{let e=I(130),n=z(t,H([[-20,s+24],[400,s+2],[920,s-8],[1440,s+2],[1870,s+26]],8,e));ee(t,n,30,[48,205],e,o=>.3+Math.min(1,Math.abs(o-.42)*1.9)**1.4*1.1)},$e];var Ke=["f8eedd f3d6b0 efcfae c9957f b0705c a5533a 84402d 2b1518 5b2a22 28141a","453a6e f4916b dd7c6c 855f8c 6b4577 5f345f 47264c 1b0f22 301838 1a0e20","0e102b 33306a 3d3873 27265a 1f1d49 1a173d 141130 080614 0e0b22 0a0718"],Ze=[.12,.8,1],je=Ke.map(t=>t.split(" ").map(e=>[0,2,4].map(n=>(Number.parseInt(e.slice(n,n+2),16)/255)**2.2))),Je=`#version 300 es
in vec2 aAt;
void main() { gl_Position = vec4(aAt, 0., 1.); }`,Qe=`#version 300 es
precision highp float;
uniform sampler2D uSheet[8];
uniform vec3 uTint[10];
uniform vec3 uTime;      /* shares of day, dusk and night */
uniform vec2 uSize;      /* pixels */
uniform vec2 uCam;       /* scene x in the middle of the screen, pixels per unit */
uniform float uBase;     /* where the ground begins, in pixels from the top */
uniform float uClock;
uniform vec2 uLean;
uniform vec2 uLamp, uSpot;
uniform float uGlow, uDpr;
out vec4 color;

float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float mist(vec2 p) { return noise(p) * .55 + noise(p * 2.1 + 7.) * .3 + noise(p * 4.3 + 3.) * .15; }

vec2 scene;
float sheet(int i, float depth) {
  vec2 q = vec2(scene.x + uLean.x * depth, scene.y + uLean.y * depth * .35);
  vec2 uv = vec2(q.x / ${1840}., 1. - q.y / ${700}.);
  if (uv.y < 0.) return 0.;
  if (uv.y > 1.) return i == 4 || i == 7 ? 0. : 1.;
  if ((i == 4 || i == 7) && (uv.x < 0. || uv.x > 1.)) return 0.;
  if (i == 0) return texture(uSheet[0], uv).r;
  if (i == 1) return texture(uSheet[1], uv).r;
  if (i == 2) return texture(uSheet[2], uv).r;
  if (i == 3) return texture(uSheet[3], uv).r;
  if (i == 4) return texture(uSheet[4], uv).r;
  if (i == 5) return texture(uSheet[5], uv).r;
  if (i == 6) return texture(uSheet[6], uv).r;
  return texture(uSheet[7], uv).r;
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y);
  scene = vec2(uCam.x + (px.x - uSize.x * .5) / uCam.y, ${110}. + (uBase - px.y) / uCam.y);
  float up = clamp((scene.y - ${110}. - 180.) / max(120., uBase / uCam.y - 180.), 0., 1.);

  vec3 c = mix(uTint[1], uTint[0], smoothstep(0., .6, up));
  /* Dusk: the last sun behind the big mountain. Night: stars and a low moon. */
  vec2 sun = scene - vec2(860., ${360}.);
  c += uTime.y * vec3(.3, .1, .02) * exp(-dot(sun, sun) / 42000.);
  vec2 cell = floor(px / (uDpr * 26.)), in_ = fract(px / (uDpr * 26.)) - .5;
  float h = hash(cell);
  vec2 star = in_ - (vec2(hash(cell + 3.), hash(cell + 9.)) - .5) * .7;
  float shine = step(.62, h) * smoothstep(.06 * h, .0, length(star)) * (.55 + .45 * sin(uClock * (.4 + h) + h * 40.));
  c += uTime.z * up * shine * vec3(.7, .8, .9);
  vec2 m = scene - vec2(1030., ${482}.);
  float moon = smoothstep(17., 16., length(m)) * smoothstep(15., 17., length(m - vec2(8., 5.)));
  c += uTime.z * (moon * vec3(.75, .8, .78) + vec3(.015, .035, .05) * exp(-dot(m, m) / 9000.));

  /* The lamp: a cone from the hut to the spot, and a pool of light where it lands. */
  vec2 way = uSpot - uLamp, off = px - uLamp;
  float far = max(1., length(way));
  vec2 dir = way / far;
  float along = dot(off, dir), side = dot(off, vec2(-dir.y, dir.x));
  float wide = uDpr * 3. + max(along, 0.) * (28. * uDpr / max(far, 160. * uDpr) + .035);
  float cone = exp(-side * side / (wide * wide) * 1.6) * smoothstep(-2., 6., along / uDpr);
  cone *= smoothstep(far + 90. * uDpr, far - 60. * uDpr, along) / (1. + along / uDpr * .0035);
  vec2 q = (px - uSpot) / uDpr / vec2(128., 40.);
  float pool = exp(-dot(q, q) * 1.5);
  float smoke = mist(px / uDpr * .006 + vec2(uClock * .06, uClock * .015));
  vec3 warm = vec3(1., .74, .36);

  float depth[7] = float[7](6., 14., 28., 46., 58., 76., 112.);
  for (int i = 0; i < 7; i++) {
    vec3 tint = uTint[3 + i];
    float a = sheet(i, depth[i]);
    if (i < 2) {
      /* Slopes catch a little of the sky. */
      float rock = noise(vec2(scene.x * .035 + scene.y * .03, scene.y * .012 - scene.x * .008) + float(i) * 9.);
      tint *= .96 + .08 * rock;
    }
    float height = (scene.y - ${110}.) / 300.;
    vec3 body = tint;
    if (i >= 5) body += warm * uGlow * (pool * .16 + cone * .07);
    else if (i >= 2 && i != 4) body += warm * uGlow * cone * .1;
    c = mix(c, body, a);
    if (i == 4) {
      float glass = sheet(7, depth[4]);
      c = mix(c, mix(c, vec3(1., .66, .28) * 1.05, uGlow), glass);
    }
    /* Fog lies in the valleys, behind the next row of trees. */
    float lie = i == 0 ? .62 : i == 1 ? .46 : i == 2 ? .27 : i == 3 ? .1 : 0.;
    float low = 1. - smoothstep(.05 + lie * .35, .42 + lie * .85, height);
    float roll = smoothstep(.22, .8, mist(vec2(scene.x * .0042 + uClock * (.018 + .008 * float(i)), scene.y * .011 + float(i) * 5.)));
    if (i < 4) c = mix(c, uTint[2], low * lie * (.35 + 1.1 * roll));
    if (i == 4) c += warm * uGlow * cone * (.1 + .42 * smoke);
  }
  c += warm * uGlow * cone * (.02 + .07 * smoke);
  float near = length(px - uLamp) / uDpr;
  c += warm * uGlow * (exp(-near * near / 26.) * 1.6 + .32 * exp(-near / 26.));
  c = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
  color = vec4(c + (hash(px) - .5) / 200., 1.);
}`;function Fe(t){let e=t.getContext("webgl2",{antialias:!1,alpha:!1});if(!e)return null;let n=e.createProgram();for(let[a,i]of[[e.VERTEX_SHADER,Je],[e.FRAGMENT_SHADER,Qe]]){let g=e.createShader(a);if(!g)return null;e.shaderSource(g,i),e.compileShader(g),e.attachShader(n,g)}if(e.linkProgram(n),!e.getProgramParameter(n,e.LINK_STATUS))return null;e.useProgram(n),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.bindAttribLocation(n,0,"aAt"),e.vertexAttribPointer(e.getAttribLocation(n,"aAt"),2,e.FLOAT,!1,0,0);let o=new Map,r=a=>(o.has(a)||o.set(a,e.getUniformLocation(n,a)),o.get(a)??null);e.uniform1iv(r("uSheet"),[0,1,2,3,4,5,6,7]);let c=document.createElement("canvas"),_=pe.map(()=>e.createTexture()),d=0,u=a=>{d=a,c.width=a,c.height=Math.round(a*700/1840);let i=c.getContext("2d");if(!i)return;let g=a/1840;e.pixelStorei(e.UNPACK_ALIGNMENT,1),pe.forEach((b,T)=>{i.setTransform(1,0,0,1,0,0),i.fillStyle="#000",i.fillRect(0,0,c.width,c.height),i.setTransform(g,0,0,-g,0,c.height),i.fillStyle="#fff",i.strokeStyle="#fff",b(i),e.activeTexture(e.TEXTURE0+T),e.bindTexture(e.TEXTURE_2D,_[T]),e.texImage2D(e.TEXTURE_2D,0,e.R8,e.RED,e.UNSIGNED_BYTE,c),e.generateMipmap(e.TEXTURE_2D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.MIRRORED_REPEAT),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR)}),c.width=1},l={w:1,h:1,base:1,sharp:1,cam:1840/2,unit:1,lean:[0,0]},p=()=>[l.w/2+(D.x-l.lean[0]*58-l.cam)*l.unit,l.base-(D.y-l.lean[1]*58*.35-110)*l.unit];return{size(a,i,g,b){let T=Math.min(Math.max(a/1600,.56),Math.max(.5,g/520)),M=1840/2-350*Math.min(1,Math.max(0,(1e3-a)/500));Object.assign(l,{w:a,h:i,base:g,sharp:b,unit:T,cam:M}),t.width=Math.round(a*b),t.height=Math.round(i*b),e.viewport(0,0,t.width,t.height);let v=Math.min(3e3,Math.max(1200,Math.round(1840*T*b/200)*200));(v>d||v<d*.6)&&u(v),e.uniform2f(r("uSize"),t.width,t.height),e.uniform2f(r("uCam"),M,T*b),e.uniform1f(r("uBase"),g*b),e.uniform1f(r("uDpr"),b)},lamp:p,draw({clock:a,time:i,lean:g,spot:b}){l.lean=g;let[T,M]=p(),v=f=>i.reduce((S,C,R)=>S+C*f(R),0);for(let f=0;f<10;f++){let[S,C,R]=[0,1,2].map(K=>v(Z=>je[Z][f][K]));e.uniform3f(r(`uTint[${f}]`),S,C,R)}e.uniform3f(r("uTime"),i[0],i[1],i[2]),e.uniform1f(r("uGlow"),v(f=>Ze[f])),e.uniform1f(r("uClock"),a),e.uniform2f(r("uLean"),g[0],g[1]),e.uniform2f(r("uLamp"),T*l.sharp,M*l.sharp),e.uniform2f(r("uSpot"),b[0]*l.sharp,b[1]*l.sharp),e.drawArrays(e.TRIANGLES,0,3)}}}var ue=["Day","Dusk","Night"],me=24,et=74;function Be({brand:t,title:e,children:n}){let o=O(null),r=O(null),c=O(null),[_,d]=ke(1),u=O(1),l=O(()=>{});return le(()=>{u.current=_,l.current()},[_]),le(()=>{let p=o.current,a=r.current,i=c.current,g=a&&Fe(a);if(!p||!a||!i||!g)return;let b=matchMedia("(prefers-reduced-motion: reduce)").matches,T=[...i.querySelectorAll("a")],M=ue.map((x,y)=>y===u.current?1:0),v={x:0,y:0,toX:0,toY:0},f={x:0,y:0,vx:0,vy:0},S=null,C=null,R=null,K=0,Z=40,xe=0,W=0,ne=0,q=0,re=!0,fe=!1,j=Math.min(1.5,devicePixelRatio||1),V=0,B=[],he=x=>{R!==x&&(R?.removeAttribute("data-lit"),x?.setAttribute("data-lit",""),R=x)},_e=(x,y)=>{let w=et,P=null;for(let A of B){let F=Math.hypot(Math.max(0,Math.abs(x-A.x)-A.r),(y-A.y)*1.6);F<w&&(w=F,P=A)}return P},be=x=>B.find(y=>y.el===x),ge=()=>{let x=be(C);return x||(S?_e(S.x,S.y)??S:b?B[5]??{x:0,y:0}:B[(Math.floor(xe/2.6)*4+5)%B.length]??{x:0,y:0})},ve=()=>g.draw({clock:Z,time:M,lean:[v.x,v.y],spot:[f.x,f.y]}),ae=x=>{let y=x-(ne||x-16);ne=x;let w=Math.min(.04,y/1e3);V=y>25&&y<200?V+1:Math.max(0,V-.5),V>40&&j>.6&&(V=0,j=Math.max(.6,j*.72),J()),W+=w;let P=Math.max(0,Math.min(1,(me-W)/4));Z+=w*P,!S&&!C&&W<me&&(xe+=w),S&&x-K>6e3&&(S=null);let A=!1;for(let L=0;L<3;L++){let N=L===u.current?1:0;M[L]=b?N:M[L]+(N-M[L])*(1-Math.exp(-w*2.6)),A||(A=Math.abs(N-M[L])>.001)}let F=ge();if(b)Object.assign(f,{x:F.x,y:F.y});else{let[L,N]=S||C?[90,17]:[10,6.2];f.vx+=((F.x-f.x)*L-f.vx*N)*w,f.vy+=((F.y-f.y)*L-f.vy*N)*w,f.x+=f.vx*w,f.y+=f.vy*w;let Ee=1-Math.exp(-w*3);v.x+=(v.toX-v.x)*Ee,v.y+=(v.toY-v.y)*Ee}he(be(C)?.el??_e(f.x,f.y)?.el??null),ve();let He=W>me&&!A&&Math.hypot(f.vx,f.vy)<.5;q=b&&!A||He?0:requestAnimationFrame(ae)},G=()=>{W=0,!(q||!re||document.hidden)&&(ne=0,q=requestAnimationFrame(ae))},se=()=>{cancelAnimationFrame(q),q=0};l.current=G;let J=()=>{let x=p.getBoundingClientRect(),y=i.getBoundingClientRect().top-x.top;g.size(p.clientWidth,p.clientHeight,y,j),B=T.map(w=>{let P=w.getBoundingClientRect();return{el:w,x:P.left-x.left+P.width/2,y:P.top-x.top+P.height/2,r:P.width/2}})},ie=0,Ie=()=>{J();let{x,y}=ge();Object.assign(f,{x,y}),ae(performance.now()),a.dataset.on=""},ce=new ResizeObserver(()=>{clearTimeout(ie),ie=window.setTimeout(()=>{J(),ve(),G()},120)});Ie(),ce.observe(p),ce.observe(i),document.fonts.ready.then(()=>!fe&&J());let ye=new IntersectionObserver(([x])=>{re=x.isIntersecting,re?G():se()});ye.observe(p);let Q=x=>{let y=p.getBoundingClientRect();S={x:x.clientX-y.left,y:x.clientY-y.top},K=performance.now(),!b&&x.pointerType==="mouse"&&(v.toX=(S.x/y.width-.5)*1.5,v.toY=(S.y/y.height-.5)*.8),G()},Se=x=>{x.pointerType==="mouse"&&(S=null,v.toX=0,v.toY=0)},Me=x=>{let y=x.target.closest("a");C=y?.matches(":focus-visible")&&T.includes(y)?y:null,G()},Te=()=>{C=null,G()},we=()=>document.hidden?se():G();return p.addEventListener("pointermove",Q),p.addEventListener("pointerdown",Q),p.addEventListener("pointerleave",Se),p.addEventListener("focusin",Me),p.addEventListener("focusout",Te),document.addEventListener("visibilitychange",we),()=>{fe=!0,l.current=()=>{},se(),he(null),clearTimeout(ie),ce.disconnect(),ye.disconnect(),p.removeEventListener("pointermove",Q),p.removeEventListener("pointerdown",Q),p.removeEventListener("pointerleave",Se),p.removeEventListener("focusin",Me),p.removeEventListener("focusout",Te),document.removeEventListener("visibilitychange",we)}},[]),m.createElement("footer",{className:E.footer,ref:o,"data-time":ue[_].toLowerCase()},m.createElement("div",{"aria-hidden":"true"},m.createElement("canvas",{className:E.view,ref:r})),m.createElement("div",{className:E.sky},t,m.createElement("h2",null,e),m.createElement("fieldset",{className:E.times},m.createElement("legend",null,"Time of day"),ue.map((p,a)=>m.createElement("label",{key:p},m.createElement("input",{type:"radio",name:"forest-time",checked:_===a,onChange:()=>d(a)}),m.createElement("span",null,p))))),m.createElement("div",{className:E.ground,ref:c},n))}var tt=De({subsets:["latin"],variable:"--font-forest"}),ot=[["Stay",["Sleep in the tower","Huts and stoves","Prices"]],["Walk",["Trail maps","Fire risk today","Bringing a dog"]],["Help",["Take a night watch","Repair days","Give"]]];function Y(){return m.createElement("main",{className:`${E.root} ${tt.variable}`},m.createElement(Be,{title:"Someone is always up, watching the trees.",brand:m.createElement("a",{className:E.brand,href:"#top"},m.createElement("svg",{viewBox:"0 0 32 32","aria-hidden":"true"},m.createElement("path",{d:"M2 10Q16 0 30 10Q16 7 2 10ZM6.5 12h19L22.5 20h-13ZM13 21.5h6L22 31h-3l-3-6-3 6h-3Z"})),"Farwatch")},m.createElement("address",{className:E.where},m.createElement("p",null,"Ranger house, Fellside Road 6",m.createElement("br",null),"Kirkmoor KM4 2TA"),m.createElement("a",{href:"mailto:ayoub.office.services@gmail.com"},"ayoub.office.services@gmail.com"),m.createElement("a",{href:"tel:0674113290"},"01632 960 148")),m.createElement("nav",{className:E.columns,"aria-label":"Footer"},ot.map(([t,e])=>m.createElement("div",{key:t},m.createElement("h3",null,t),m.createElement("ul",null,e.map(n=>m.createElement("li",{key:n},m.createElement("a",{href:`#${n.toLowerCase().replaceAll(" ","-")}`},n))))))),m.createElement("div",{className:E.end},m.createElement("p",null,"\xA9 2026 Farwatch Trust"),m.createElement("a",{href:"#privacy"},"Privacy"),m.createElement("a",{href:"#access"},"Access"))))}var de=t=>typeof t=="function"||t&&typeof t=="object"&&t.$$typeof,Ne=void 0,Oe=de(Y)?Y:de(Ne)?Ne:Object.values($).find(de),oe=document.getElementById("root");oe&&Oe?Pe(oe).render(m.createElement(Oe)):oe&&(oe.textContent="Template failed to load.");})();
