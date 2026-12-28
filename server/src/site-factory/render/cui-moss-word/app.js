(()=>{var Mt=Object.defineProperty;var Ct=(t,r)=>{for(var n in r)Mt(t,n,{get:r[n],enumerable:!0})};var h=window.React,L=h,Gt=h.useState,_e=h.useRef,Je=h.useEffect,Bt=h.useCallback,Dt=h.useMemo,zt=h.useLayoutEffect,Ot=h.useContext,It=h.createContext,Nt=h.memo,Ht=h.useId,Ut=h.Fragment,Vt=h.useReducer,qt=h.useImperativeHandle,Xt=h.forwardRef,Kt=h.useSyncExternalStore,Wt=h.useTransition,$t=h.useDeferredValue,Yt=h.useDebugValue,jt=h.createElement,Jt=h.cloneElement,Zt=h.isValidElement,Qt=h.Children,eo=h.StrictMode,to=h.Suspense,oo=h.Profiler,no=h.startTransition,ro=h.version,so=h.Component,ao=h.PureComponent,io=h.lazy;var Ze=window.ReactDOM,Qe=Ze.createRoot,lo=Ze.hydrateRoot;var Ee={};Ct(Ee,{default:()=>Ce});var et={};function tt(t){return String(t).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function Et(t){return t.replace(/_/g," ")}function ot(t,r){r=r||{};let n=Et(t),p="cf-f-"+tt(n),G='"'+n+'", sans-serif',v="";if(r.variable&&(v="cf-v-"+tt(r.variable.replace(/^--/,"")),!et[v]&&typeof document<"u")){et[v]=1;let R=document.createElement("style");R.textContent="."+v+"{"+r.variable+":"+G+";}",document.head.appendChild(R)}return{className:p,variable:v,style:{fontFamily:G}}}var nt=t=>ot("Figtree",t);var rt=t=>ot("Unbounded",t);function Me(t){let r=t;return()=>{r=r+1831565813|0;let n=Math.imul(r^r>>>15,1|r);return n=n+Math.imul(n^n>>>7,61|n)^n,((n^n>>>14)>>>0)/4294967296}}function Rt(t,r,n){let p=new Float32Array(r*n);for(let v=0;v<p.length;v++)p[v]=t[v*4+3]>127?1e4:0;let G=(v,R,A)=>{for(let _=v;_!==R;_+=A)for(let g=0;g<r;g++){let i=A>0?g:r-1-g,s=_*r+i;if(!p[s])continue;let C=_-A,e=i-A,D=i+A,F=C>=0&&C<n;e>=0&&e<r&&(p[s]=Math.min(p[s],p[s-A]+1)),F&&(p[s]=Math.min(p[s],p[C*r+i]+1),e>=0&&e<r&&(p[s]=Math.min(p[s],p[C*r+e]+Math.SQRT2)),D>=0&&D<r&&(p[s]=Math.min(p[s],p[C*r+D]+Math.SQRT2)))}};return G(0,n,1),G(n-1,-1,-1),p}function st(t,r,n,p,G){let v=t.canvas.width,R=t.canvas.height,A=Rt(t.getImageData(0,0,v,R).data,v,R),_=G*.105*r,g=(P,N)=>{let M=Math.round(P*r),H=Math.round(N*r);return M<0||H<0||M>=v||H>=R?0:A[H*v+M]},i=(P,N)=>{let M=Math.min(g(P,N)/_,1);return Math.sqrt(1-(1-M)*(1-M))},s=Me(7),C=G/368,e=62*C,D=Math.max(1.5,2*Math.sqrt(C)),F=Math.ceil(n/e)+2,k=Math.ceil(p/e)+2,S=new Float32Array(F*k*3);for(let P=0;P<F*k;P++)S[P*3]=(P%F-1+.1+s()*.8)*e,S[P*3+1]=(Math.floor(P/F)-1+.1+s()*.8)*e,S[P*3+2]=s();let O=[],I=3*C+1;for(let P=0;P<p;P+=D)for(let N=0;N<n;N+=D){let M=N+(s()-.5)*D*1.6,H=P+(s()-.5)*D*1.6;if(g(M,H)<.8)continue;let ge=Math.floor(M/e)+1,K=Math.floor(H/e)+1,V=1e9,q=1e9,m=0;for(let ee=Math.max(0,K-1);ee<=Math.min(k-1,K+1);ee++)for(let de=Math.max(0,ge-1);de<=Math.min(F-1,ge+1);de++){let ue=(ee*F+de)*3,Q=(S[ue]-M)**2+(S[ue+1]-H)**2;Q<V?(q=V,V=Q,m=ue):Q<q&&(q=Q)}let j=(M-S[m])/e,ne=(H-S[m+1])/e,re=Math.min((Math.sqrt(q)-Math.sqrt(V))/(e*.42),1),pe=Math.sqrt(1-(1-re)*(1-re)),ye=i(M,H),Z=(i(M-I,H)-i(M+I,H))/(2*I),W=(i(M,H-I)-i(M,H+I))/(2*I),ae=Z*20*C+j*1.25,ve=W*20*C+ne*1.25,ke=-(ae*.55+ve*.83),$=.5+s()*.35,Re=(s()-.5)*.9,Ae=ae*.62+Re*.7,Se=ve*.62-.42+(s()-.5)*.5,c=Math.hypot(Ae,Se)||1,z=Math.min(c,1.05)/c,we=.2+.36*pe+.16*ye+ke*.42+(S[m+2]-.5)*.2;O.push(M,H,(9.5+s()*7)*C*(.62+.38*pe)+2,Math.max(.55,(.85+s()*.45)*Math.sqrt(C)),Ae*z*(.6+$*.5),Se*z*(.6+$*.5),s(),Math.max(.02,Math.min(1.1,we+(s()-.5)*.16)))}return{blades:new Float32Array(O),count:O.length/8,depth:i}}var U={root:"i",stage:"a",bar:"e",visit:"c",title:"s",hint:"o",srOnly:"l",word:"t",half:"n",letter:"p",canvas:"d",touch:"r"};function at(t,{ridge:r,letter:n,from:p,to:G,down:v},R,A){let _=Me(41),g=n*.205,i=n*.215,s=(k,S)=>`color-mix(in srgb, ${R} ${S}%, ${k})`;t.save(),t.fillStyle=s(A,35),t.fillRect(p,r,G-p,v);let C=Math.floor(p/g),e=Math.ceil(G/g);for(let k=Math.ceil(v/i);k>=0;k--){let S=r+k*i;for(let O=C;O<=e;O++){let I=O*g,P=_();t.beginPath(),t.moveTo(I,S-i*.2),t.lineTo(I+g,S-i*.2),t.lineTo(I+g*.985,S+i),t.ellipse(I+g/2,S+i,g*.485,i*.17,0,0,Math.PI),t.closePath(),t.save(),t.shadowColor=s(A,12),t.shadowBlur=n*.03,t.shadowOffsetY=n*.022,t.fillStyle=P<.5?s(A,86+P*28):s("#ffd9a8",120-P*40),t.fill(),t.restore();let N=t.createLinearGradient(I,0,I+g,0);N.addColorStop(0,"rgba(58, 20, 10, 0.5)"),N.addColorStop(.16,"rgba(255, 214, 170, 0.1)"),N.addColorStop(.36,"rgba(255, 224, 186, 0.42)"),N.addColorStop(.62,"rgba(140, 50, 24, 0.06)"),N.addColorStop(1,"rgba(58, 20, 10, 0.66)"),t.fillStyle=N,t.fill();let M=t.createLinearGradient(0,S,0,S+i*1.17);M.addColorStop(0,"rgba(58, 20, 10, 0.34)"),M.addColorStop(.35,"rgba(58, 20, 10, 0)"),M.addColorStop(1,"rgba(255, 214, 170, 0.14)"),t.fillStyle=M,t.fill()}}let D=n*.42,F=n*.105;for(let k=Math.ceil(G/D)*D;k>p-D;k-=D){t.beginPath(),t.roundRect(k,r-F*.5,D*1.07,F,[F*.5,F*.3,F*.3,F*.5]),t.save(),t.shadowColor=s(A,20),t.shadowBlur=n*.03,t.shadowOffsetY=n*.02,t.fillStyle=s(A,88+_()*12),t.fill(),t.restore();let S=t.createLinearGradient(0,r-F*.5,0,r+F*.5);S.addColorStop(0,"rgba(255, 224, 186, 0.2)"),S.addColorStop(.25,"rgba(255, 224, 186, 0.5)"),S.addColorStop(.55,"rgba(140, 50, 24, 0.05)"),S.addColorStop(1,"rgba(58, 20, 10, 0.6)"),t.fillStyle=S,t.fill()}t.restore()}function it(t,{ridge:r,letter:n,start:p,end:G}){let v=n*.02,R=n*.02,A=p-n*.5,_=G+n*.28,g=i=>{let s=i/n,C=Math.min(1,(i-A)/(n*.45),(_-i)/(n*.3)),e=Math.sin(s*5.3+.6)*.5+Math.sin(s*11.7+2)*.32;return n*(.1+.045*e)*Math.sqrt(Math.max(0,C))};t.beginPath(),t.moveTo(A,r);for(let i=A;i<=_;i+=v)t.lineTo(i,r+R-g(i)*.35);for(let i=_;i>=A;i-=v)t.lineTo(i,r+R+g(i));t.closePath(),t.fill();for(let[i,s,C,e]of[[2.5,2.1,.12,.055],[11.5,2.1,.15,.065]])t.beginPath(),t.ellipse(i*n*.205,r+s*n*.215,C*n,e*n,0,0,7),t.fill()}var ct=`#version 300 es
layout(location=0) in vec4 aRoot;  // x, y, length, width
layout(location=1) in vec4 aLean;  // lean x, lean y, tone, light
uniform vec2 uSize;
uniform sampler2D uField;
uniform float uTime, uGust, uGustX, uGrow, uScale;
uniform vec3 uDark, uMid, uTip;
out vec3 vColor;

void main() {
  float row = floor(float(gl_VertexID) / 2.0);
  float side = float(gl_VertexID % 2) * 2.0 - 1.0;
  float t = row / 3.0;
  vec2 root = aRoot.xy;
  vec2 uv = root / uSize;

  // The word grows in from the left, once.
  float grow = clamp(uGrow * 1.9 - uv.x * 0.9 - aLean.z * 0.12, 0.0, 1.0);
  grow = 1.0 - pow(1.0 - grow, 3.0);

  vec2 push = texture(uField, uv).xy;
  float front = (uv.x - uGustX) * 5.0;
  float gust = uGust * exp(-front * front);
  push += gust * vec2(0.75 + 0.35 * sin(root.x * 0.03 / uScale + root.y * 0.02 / uScale - uTime * 5.0), 0.12 * sin(root.y * 0.04 / uScale + uTime * 4.0));

  float force = length(push);
  push /= 1.0 + force * 0.2;
  vec2 lean = aLean.xy * (1.0 - min(force, 1.0) * 0.45);
  vec2 along = lean * t + push * t * t;
  float len = aRoot.z * (0.42 + 0.58 * grow);
  vec2 p = root + along * len;

  vec2 dir = normalize(lean + push * 2.0 * t + vec2(1e-4, -1e-4));
  float w = aRoot.w * (1.0 - t * 0.86);
  p += vec2(-dir.y, dir.x) * side * w;

  // Combed grass shows its flat side: brighter toward the light, darker away from it.
  float sheen = dot(push, normalize(vec2(-0.55, -0.83))) * 0.4 + force * 0.05;
  float lit = clamp(aLean.w + sheen, 0.0, 1.25);
  vec3 body = mix(uDark, uMid, smoothstep(0.0, 0.62, lit * (0.35 + 0.65 * t)));
  float tipAmount = smoothstep(0.25, 1.0, t) * smoothstep(0.28, 1.1, lit) * (0.55 + 0.6 * aLean.z);
  vColor = mix(body, uTip, clamp(tipAmount, 0.0, 1.0));
  gl_Position = vec4(p / uSize * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
}`,lt=`#version 300 es
precision mediump float;
in vec3 vColor;
out vec4 o;
void main() { o = vec4(vColor, 1.0); }`,pt=`#version 300 es
layout(location=0) in vec4 aPos;   // x, y, radius, open
layout(location=1) in vec2 aKind;  // kind, turn
uniform vec2 uSize;
uniform sampler2D uField;
uniform float uGust, uGustX;
out vec2 vP;
out vec4 vK;
const vec2 Q[4] = vec2[4](vec2(-1,-1), vec2(1,-1), vec2(-1,1), vec2(1,1));
void main() {
  vec2 q = Q[gl_VertexID] * 1.5;
  vec2 uv = aPos.xy / uSize;
  vec2 push = texture(uField, uv).xy;
  float front = (uv.x - uGustX) * 5.0;
  push.x += uGust * exp(-front * front) * 0.6;
  push /= 1.0 + length(push) * 0.5;
  vec2 p = aPos.xy + push * aPos.z * 0.8 + q * aPos.z;
  vP = q;
  vK = vec4(aKind, aPos.w, 0.0);
  gl_Position = vec4(p / uSize * vec2(2.0, -2.0) + vec2(-1.0, 1.0), 0.0, 1.0);
}`,dt=`#version 300 es
precision highp float;
in vec2 vP;
in vec4 vK;
out vec4 o;

float petals(vec2 p, float n, float turn, float open, float plump) {
  float a = atan(p.y, p.x) + turn;
  float cell = 6.2831853 / n;
  float id = floor(a / cell + 0.5);
  float d = (a - id * cell) / cell * 2.0;
  float reach = (0.9 + 0.1 * sin(id * 2.4 + turn)) * open;
  float width = mix(0.5, 1.0, open) * plump;
  float x = clamp(abs(d) / width, 0.0, 1.0);
  return length(p) - reach * (0.34 + 0.66 * pow(1.0 - x * x, 0.42));
}

void main() {
  float kind = vK.x, turn = vK.y, open = vK.z;
  if (open < 0.01) discard;
  float n = kind < 0.5 ? 12.0 : kind < 1.5 ? 5.0 : 7.0;
  float plump = kind < 0.5 ? 0.86 : 0.97;
  float aa = fwidth(vP.x) * 1.1;
  float d = petals(vP, n, turn, open, plump);
  float a = 1.0 - smoothstep(-aa, aa, d);
  float r = length(vP) / max(open, 0.05);
  float ang = atan(vP.y, vP.x) + turn;
  float vein = 0.5 + 0.5 * cos(ang * n);

  vec3 white = mix(vec3(0.80, 0.84, 0.86), vec3(1.0, 0.995, 0.97), smoothstep(0.2, 0.75, r));
  vec3 coral = mix(vec3(0.80, 0.20, 0.13), vec3(1.0, 0.56, 0.42), smoothstep(0.1, 0.85, r));
  vec3 butter = mix(vec3(0.93, 0.62, 0.10), vec3(1.0, 0.88, 0.40), smoothstep(0.1, 0.8, r));
  vec3 c = kind < 0.5 ? white : kind < 1.5 ? coral : butter;
  c *= 0.86 + 0.14 * smoothstep(0.0, 0.7, vein) + 0.10 * dot(normalize(vP + 1e-4), vec2(-0.55, -0.83)) * r;

  float heart = kind < 0.5 ? 0.30 : 0.20;
  float h = length(vP) - heart * (0.55 + 0.45 * open);
  vec3 hc = kind < 0.5 ? vec3(0.98, 0.72, 0.12) : kind < 1.5 ? vec3(1.0, 0.86, 0.42) : vec3(0.62, 0.33, 0.06);
  hc *= 0.92 - 0.5 * dot(vP, vec2(0.55, 0.83)) / heart * 0.5;
  c = mix(c * (1.0 - 0.28 * (1.0 - smoothstep(0.0, 0.12, h))), hc, 1.0 - smoothstep(-aa, aa, h));

  float sd = petals(vP - vec2(0.09, 0.17), n, turn, open, plump);
  float shade = (1.0 - smoothstep(-0.12, 0.2, sd)) * 0.55 * open;
  vec3 dark = vec3(0.04, 0.09, 0.02);
  float alpha = a + shade * (1.0 - a);
  o = vec4(c * a + dark * shade * (1.0 - a), alpha);
}`;function ze(t,r,n){let p=t.createProgram();for(let[G,v]of[[t.VERTEX_SHADER,r],[t.FRAGMENT_SHADER,n]]){let R=t.createShader(G);if(!R)return null;t.shaderSource(R,v),t.compileShader(R),t.attachShader(p,R),t.deleteShader(R)}return t.linkProgram(p),t.getProgramParameter(p,t.LINK_STATUS)?p:(console.warn(t.getProgramInfoLog(p)),null)}var le=14,ut=96,Pt=[[.055,.2,1.05,0,.2],[.095,.33,.62,0,1.1],[.215,.79,.8,1,.5],[.3,.3,.6,2,.1],[.455,.72,1.1,0,.9],[.49,.58,.6,0,.4],[.6,.17,.85,1,.2],[.725,.76,.62,2,.8],[.8,.22,.7,0,.3],[.94,.17,1,0,.7]];function Oe(t,r){let n=document.createElement("canvas").getContext("2d",{willReadFrequently:!0});if(!n)return[.2,.4,.1];n.fillStyle=getComputedStyle(t).getPropertyValue(r).trim(),n.fillRect(0,0,1,1);let p=n.getImageData(0,0,1,1).data;return[p[0]/255,p[1]/255,p[2]/255]}var Tt=t=>{if(t<=0)return 0;if(t>=1)return 1;let r=t-1;return 1+2.4*r*r*r+1.4*r*r};function ft({word:t,children:r}){let n=_e(null),p=_e(null),G=_e(null),v=_e(null),R=_e(null),A=_e(()=>{});return Je(()=>{let _=n.current,g=p.current,i=G.current,s=v.current,C=R.current;if(!_||!g||!i||!s||!C)return;let e=i.getContext("webgl2",{antialias:!0,alpha:!0});if(!e)return;let D=ze(e,ct,lt),F=ze(e,pt,dt);if(!D||!F)return;let k=window.matchMedia("(prefers-reduced-motion: reduce)"),S=(o,u)=>Object.fromEntries(u.map(l=>[l,e.getUniformLocation(o,l)])),O=S(D,[..."uSize uField uTime uGust uGustX uGrow uScale uDark uMid uTip".split(" ")]),I=S(F,[..."uSize uField uGust uGustX".split(" ")]),P=(o,u)=>{let l=e.createVertexArray(),a=e.createBuffer();e.bindVertexArray(l),e.bindBuffer(e.ARRAY_BUFFER,a);for(let[d,x,y]of u)e.enableVertexAttribArray(d),e.vertexAttribPointer(d,x,e.FLOAT,!1,o*4,y*4),e.vertexAttribDivisor(d,1);return{vao:l,buffer:a}},N=P(8,[[0,4,0],[1,4,4]]),M=P(6,[[0,4,0],[1,2,4]]),H=new Float32Array(ut*6),ge=e.createTexture();e.bindTexture(e.TEXTURE_2D,ge);for(let[o,u]of[[e.TEXTURE_MIN_FILTER,e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,o,u);let K=null,V=0,q=0,m=0,j={x:0,y:0,cos:1,sin:0,w:1,top:0,ridge:1,rows:1,size:1},ne=1,re=1,pe=new Float32Array(4),ye=new Float32Array(2),Z=new Float32Array(2),W=[],ae=Me(23),ve=(o,u,l,a,d,x)=>{W.push({x:o,y:u,r:l,kind:a,turn:d,born:x}),W.length>ut&&W.shift()},ke=()=>{let o=_.getBoundingClientRect();if(!o.width||o.width===V&&o.height===q)return;let u=[..._.querySelectorAll("[data-letter]")],l=j,a=W;V=o.width,q=o.height;let d=Math.min(window.devicePixelRatio||1,2);i.width=g.width=Math.round(V*d),i.height=g.height=Math.round(q*d),e.viewport(0,0,i.width,i.height);let x=getComputedStyle(u[0]);m=Number.parseFloat(x.fontSize);let y=`${x.fontWeight} ${m}px ${x.fontFamily}`,f=u.map(b=>({t:b.textContent??"",x:b.offsetLeft,y:b.offsetTop,w:b.offsetWidth,h:b.offsetHeight})),w=Number.parseFloat(x.getPropertyValue("--slope"))*Math.PI/180,B=document.createElement("canvas").getContext("2d");if(!B)return;B.font=y;let X=B.measureText("F"),J=b=>b.y+(b.h-X.fontBoundingBoxAscent-X.fontBoundingBoxDescent)/2+X.fontBoundingBoxAscent,te=f[f.length-1];j={x:C.offsetLeft,y:C.offsetTop,cos:Math.cos(w),sin:Math.sin(w),w:Math.max(...f.map(b=>b.x+b.w)),top:J(f[0])-X.actualBoundingBoxAscent,ridge:J(te)+m*.045,rows:te.y>f[0].y+m*.5?2:1,size:m};let E=j,Y={ridge:E.ridge,letter:m,from:-E.x-m,to:V-E.x+m},fe=b=>{b.translate(E.x,E.y),b.rotate(w)},xe=b=>{b.font=y;for(let oe of f)b.fillText(oe.t,oe.x,J(oe));it(b,{ridge:E.ridge,letter:m,start:f[0].x,end:te.x+te.w*.42})},me=document.createElement("canvas"),se=Math.min(1,900/V);me.width=Math.ceil(V*se),me.height=Math.ceil(q*se);let ce=me.getContext("2d",{willReadFrequently:!0}),T=g.getContext("2d");if(!ce||!T)return;ce.scale(se,se),fe(ce),xe(ce),K=st(ce,se,V,q,m);let he=m*.06;s.style.clipPath=`polygon(${[$(0,E.top-he),$(E.w,E.top-he),$(Y.to,E.ridge-he),$(Y.to,E.ridge+m*.75),$(Y.from,E.ridge+m*.75),$(Y.from,E.ridge-he),$(0,E.ridge-he)].map(([b,oe])=>`${b}px ${oe}px`).join(",")})`;let be=getComputedStyle(_),je=be.getPropertyValue("--sec-shadow").trim();T.setTransform(d,0,0,d,0,0),fe(T),at(T,{...Y,down:q},be.getPropertyValue("--sec-tile").trim(),je),T.save(),T.beginPath(),T.rect(Y.from,E.ridge,Y.to-Y.from,q),T.clip(),T.fillStyle=be.getPropertyValue("--sec-moss-root").trim();for(let[b,oe,Te]of[[.075,.13,.34],[.028,.035,.5]])T.shadowColor=`color-mix(in srgb, ${je} ${Te*100}%, transparent)`,T.shadowBlur=m*oe*d,T.shadowOffsetY=m*b*d,T.shadowOffsetX=m*b*.35*d,xe(T);T.restore(),T.fillStyle=be.getPropertyValue("--sec-moss-root").trim(),xe(T),e.bindBuffer(e.ARRAY_BUFFER,N.buffer),e.bufferData(e.ARRAY_BUFFER,K.blades,e.STATIC_DRAW),ne=Math.ceil(V/le)+1,re=Math.ceil(q/le)+1,pe=new Float32Array(ne*re*4),ye=new Float32Array(ne*re*2),Z=new Float32Array(ne*re*2),W=a.flatMap(b=>{let[oe,Te]=[b.x-l.x,b.y-l.y],Be=m/l.size,De=$((oe*l.cos+Te*l.sin)*Be,(Te*l.cos-oe*l.sin-l.ridge)*Be+E.ridge),wt={...b,x:De[0],y:De[1],r:b.r*Be};return K&&K.depth(...De)>.3?[wt]:[]}),(!W.length||l.rows!==E.rows)&&(W=[],Ae())},$=(o,u)=>[j.x+o*j.cos-u*j.sin,j.y+o*j.sin+u*j.cos],Re=(o,u)=>{let{w:l,top:a,ridge:d,rows:x}=j,y=o>=.5?.5:0;return x===2?$(o%.5*2*l,a+(u/2+y)*(d-a)):$(o*l,a+u*(d-a))},Ae=()=>{for(let[o,[u,l,a,d,x]]of Pt.entries()){let y=Se(...Re(u,l)),f=m*.062*a;y&&W.every(w=>Math.hypot(w.x-y[0],w.y-y[1])>w.r+f)&&ve(y[0],y[1],f,d,x,z+.75+o*.07)}},Se=(o,u)=>{for(let l=0;l<160;l++){let a=m*.012*Math.sqrt(l)*2,d=o+Math.cos(l*2.4)*a,x=u+Math.sin(l*2.4)*a;if(K&&K.depth(d,x)>.72)return[d,x]}return null},c={x:0,y:0,px:0,py:0,inside:!1,down:!1,held:0,next:0},z=0,we=0,ee=0,de=!0,ue=0,Q=k.matches?1:0,ht=o=>{let u=(c.x-c.px)/o,l=(c.y-c.py)/o,a=m*.21,d=Math.min(12,Math.ceil(Math.hypot(c.x-c.px,c.y-c.py)/(a*.4))||1),x=Math.hypot(u,l),y=x?Math.min(x/(m*1.3),1)/x:0;if(c.inside&&x)for(let f=1;f<=d;f++){let w=c.px+(c.x-c.px)*f/d,B=c.py+(c.y-c.py)*f/d,X=Math.max(0,Math.floor((w-a)/le)),J=Math.min(ne-1,Math.ceil((w+a)/le)),te=Math.max(0,Math.floor((B-a)/le)),E=Math.min(re-1,Math.ceil((B+a)/le));for(let Y=te;Y<=E;Y++)for(let fe=X;fe<=J;fe++){let xe=fe*le-w,me=Y*le-B,se=1-(xe*xe+me*me)/(a*a);if(se<=0)continue;let ce=Math.min(1,se*se*1.5*(.35+.65/d)),T=(Y*ne+fe)*2,he=u*y*2.3+xe/a*.35,be=l*y*2.3+me/a*.35;Z[T]+=(he-Z[T])*ce,Z[T+1]+=(be-Z[T+1])*ce}}c.px=c.x,c.py=c.y},_t=o=>{let u=Math.exp(-o/1.7),l=Math.max(1,Math.ceil(o/.012)),a=o/l,d=0;for(let x=0,y=0;x<Z.length;x+=2,y+=4)for(let f=0;f<2;f++){let w=pe[y+f],B=ye[x+f],X=Z[x+f];if(w===0&&B===0&&X===0)continue;for(let te=0;te<l;te++)B+=((X-w)*210-B*13)*a,w+=B*a;let J=Math.abs(w)+Math.abs(B)*.05+Math.abs(X);J<.002?w=B=Z[x+f]=0:Z[x+f]=X*u,pe[y+f]=w,ye[x+f]=B,J>d&&(d=J)}return d>.002},vt=(o,u)=>{if(e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),!K)return;e.bindTexture(e.TEXTURE_2D,ge),e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,ne,re,0,e.RGBA,e.FLOAT,pe),e.disable(e.BLEND),e.useProgram(D),e.uniform2f(O.uSize,V,q),e.uniform1f(O.uTime,z),e.uniform1f(O.uGust,o),e.uniform1f(O.uGustX,u),e.uniform1f(O.uGrow,Q),e.uniform1f(O.uScale,m/368),e.uniform3fv(O.uDark,bt),e.uniform3fv(O.uMid,gt),e.uniform3fv(O.uTip,yt),e.bindVertexArray(N.vao),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,7,K.count);let l=0;for(let a of W){let d=k.matches?1:Tt((z-a.born)/.75);d<=0||(H.set([a.x,a.y,a.r,d,a.kind,a.turn+(1-d)*.9],l*6),l++)}e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),e.useProgram(F),e.uniform2f(I.uSize,V,q),e.uniform1f(I.uGust,o),e.uniform1f(I.uGustX,u),e.bindVertexArray(M.vao),e.bindBuffer(e.ARRAY_BUFFER,M.buffer),e.bufferData(e.ARRAY_BUFFER,H.subarray(0,l*6),e.DYNAMIC_DRAW),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,l)},bt=Oe(_,"--sec-moss-root"),gt=Oe(_,"--sec-moss"),yt=Oe(_,"--sec-moss-tip"),Le=0,Ne=o=>{ee=0;let u=Math.min(.05,Math.max(.001,o/1e3-we));we=o/1e3,z+=u,k.matches?Q=1:Q=Math.min(1,Q+u/1.7),k.matches||ht(u);let l=_t(u);if(c.down&&K)for(c.held+=u;c.held>c.next;){let f=m*.035*Math.sqrt((c.next-.22)*22),w=ae()*6.283,B=c.x+Math.cos(w)*f,X=c.y+Math.sin(w)*f,J=m*(.028+ae()*.03);W.every(E=>Math.hypot(E.x-B,E.y-X)>(E.r+J)*.62)&&K.depth(B,X)>.5&&ve(B,X,J,[0,0,1,2][Math.floor(ae()*4)],w,z),c.next+=.055}let a=(z-2.6)%8,d=!k.matches&&z>2.6&&a<4.2;vt(d?Math.sin(a/4.2*Math.PI):0,-.25+a/4.2*1.5),Q>0&&(_.dataset.grown="");let x=W.some(f=>z-f.born<.8),y=l||x||d||Q<1||c.down;if(!(!de||document.hidden)){if(y)ee=requestAnimationFrame(Ne);else if(!k.matches&&z-ue<40){let f=z<2.6?2.6-z:8-a;Le=window.setTimeout(()=>{z+=f,ie()},f*1e3)}}},ie=()=>{window.clearTimeout(Le),!(ee||!de||document.hidden||!K)&&(we=performance.now()/1e3,ee=requestAnimationFrame(Ne))},He=o=>{let u=_.getBoundingClientRect();c.x=o.clientX-u.left,c.y=o.clientY-u.top,ue=z},Ge=o=>{He(o),c.px=c.x,c.py=c.y,c.inside=!0,ie()},Ue=o=>{He(o),ie()},Ve=o=>{o.button||(Ge(o),c.down=!0,c.held=0,c.next=.22)},qe=()=>{c.down=!1},Pe=()=>{c.inside=!1,c.down=!1},Xe=o=>o.preventDefault(),St=0;A.current=()=>{let o=[.42,.88,.16,.66],[u,l]=Re(o[St++%o.length],.5);for(let a=0;a<14;a++){let d=ae()*6.283,x=m*.075*Math.sqrt(a),y=Se(u+Math.cos(d)*x,l+Math.sin(d)*x),f=m*(.03+ae()*.03);y&&W.every(w=>Math.hypot(w.x-y[0],w.y-y[1])>(w.r+f)*.62)&&ve(y[0],y[1],f,[0,0,1,2][a%4],d,z+a*.06)}ue=z,ie()};let Ke=o=>{o.preventDefault(),cancelAnimationFrame(ee),delete _.dataset.grown},We=new ResizeObserver(()=>{ke(),ie()}),$e=new IntersectionObserver(([o])=>{de=o.isIntersecting,ie()}),Ye=!1;return document.fonts.ready.then(()=>{Ye||(We.observe(_),$e.observe(_))}),s.addEventListener("pointerenter",Ge),s.addEventListener("pointermove",Ue),s.addEventListener("pointerdown",Ve),s.addEventListener("pointerup",qe),s.addEventListener("pointercancel",Pe),s.addEventListener("pointerleave",Pe),s.addEventListener("contextmenu",Xe),i.addEventListener("webglcontextlost",Ke),document.addEventListener("visibilitychange",ie),()=>{Ye=!0,cancelAnimationFrame(ee),window.clearTimeout(Le),We.disconnect(),$e.disconnect(),s.removeEventListener("pointerenter",Ge),s.removeEventListener("pointermove",Ue),s.removeEventListener("pointerdown",Ve),s.removeEventListener("pointerup",qe),s.removeEventListener("pointercancel",Pe),s.removeEventListener("pointerleave",Pe),s.removeEventListener("contextmenu",Xe),i.removeEventListener("webglcontextlost",Ke),document.removeEventListener("visibilitychange",ie),delete _.dataset.grown}},[]),L.createElement("div",{ref:n,className:U.stage},r,L.createElement("button",{type:"button",className:U.hint,onClick:()=>A.current()},"Stroke the moss. Hold it, and something flowers."),L.createElement("div",{"aria-hidden":"true"},L.createElement("div",{ref:R,className:U.word},t.map(_=>L.createElement("span",{key:_,className:U.half},[..._].map(g=>L.createElement("span",{key:g,"data-letter":!0,className:U.letter},g))))),L.createElement("canvas",{ref:p,className:U.canvas}),L.createElement("canvas",{ref:G,className:U.canvas}),L.createElement("div",{ref:v,className:U.touch})))}var Ft=rt({subsets:["latin"],weight:"900",variable:"--font-moss-display"}),kt=nt({subsets:["latin"],variable:"--font-moss-body"});function Ce(){return L.createElement("section",{className:`${U.root} ${Ft.variable} ${kt.variable}`},L.createElement(ft,{word:["RO","OF"]},L.createElement("header",{className:U.bar},L.createElement("a",{href:"#top",className:U.brand},"Overhead Gardens"),L.createElement("a",{href:"#visit",className:U.visit},"Book a roof visit")),L.createElement("h1",{className:U.title},"Put the garden where the sun is",L.createElement("span",{className:U.srOnly},": on the roof"))))}var Ie=t=>typeof t=="function"||t&&typeof t=="object"&&t.$$typeof,xt=void 0,mt=Ie(Ce)?Ce:Ie(xt)?xt:Object.values(Ee).find(Ie),Fe=document.getElementById("root");Fe&&mt?Qe(Fe).render(L.createElement(mt)):Fe&&(Fe.textContent="Template failed to load.");})();
