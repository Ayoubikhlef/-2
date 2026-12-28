(()=>{var $e=Object.defineProperty;var Qe=(a,l)=>{for(var s in l)$e(a,s,{get:l[s],enumerable:!0})};var c=window.React,x=c,ct=c.useState,ye=c.useRef,Re=c.useEffect,lt=c.useCallback,pt=c.useMemo,ut=c.useLayoutEffect,dt=c.useContext,xt=c.createContext,ft=c.memo,mt=c.useId,_t=c.Fragment,ht=c.useReducer,vt=c.useImperativeHandle,bt=c.forwardRef,gt=c.useSyncExternalStore,St=c.useTransition,Et=c.useDeferredValue,yt=c.useDebugValue,Rt=c.createElement,Mt=c.cloneElement,wt=c.isValidElement,At=c.Children,Ft=c.StrictMode,Tt=c.Suspense,Bt=c.Profiler,Lt=c.startTransition,Pt=c.version,Ct=c.Component,Dt=c.PureComponent,Ut=c.lazy;var Me=window.ReactDOM,we=Me.createRoot,Gt=Me.hydrateRoot;var Y={};Qe(Y,{default:()=>X});var Ae={};function Fe(a){return String(a).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function et(a){return a.replace(/_/g," ")}function Te(a,l){l=l||{};let s=et(a),e="cf-f-"+Fe(s),i='"'+s+'", sans-serif',d="";if(l.variable&&(d="cf-v-"+Fe(l.variable.replace(/^--/,"")),!Ae[d]&&typeof document<"u")){Ae[d]=1;let g=document.createElement("style");g.textContent="."+d+"{"+l.variable+":"+i+";}",document.head.appendChild(g)}return{className:e,variable:d,style:{fontFamily:i}}}var Be=a=>Te("JetBrains_Mono",a);var Le=a=>Te("Exo_2",a);var w={root:"a",light:"p",head:"e",brand:"o",button:"t",title:"i",last:"r",side:"n"};var ot=`
uniform vec3 uPath[4];
uniform vec3 uShape; // tight, wide, thickness
vec3 centre(float t){
  float q = 1. - t;
  return uPath[0]*q*q*q + uPath[1]*3.*q*q*t + uPath[2]*3.*q*t*t + uPath[3]*t*t*t;
}
vec3 along(float u, vec4 seed, float stray, vec3 bend){
  float t = u * seed.z;
  vec3 c = centre(t);
  vec3 d = normalize(centre(t + .02) - centre(t - .02));
  vec3 side = normalize(vec3(-d.y, d.x, 0.));
  float a = seed.x + 1.5 * t;
  float w = mix(uShape.x, uShape.y, smoothstep(.25, 1., t)) * seed.y;
  c += side * cos(a) * w + vec3(0., 0., 1.) * sin(a) * w * 1.1;
  c += side * stray * t * t;
  float b = u * u;
  c += bend * b;
  return c;
}`,Pe=`#version 300 es
precision highp float;
layout(location=0) in vec3 aMesh;  // u, angle, cap
layout(location=1) in vec4 aSeed;  // angle, radius, length, number
layout(location=2) in vec2 aKind;  // stray, tint
layout(location=3) in vec4 aBend;  // xyz, glow
layout(location=4) in vec3 aPulse; // three places of light
uniform float uAspect;
${ot}
out vec3 vN; out vec3 vW; out float vU; out float vA; out float vCap;
out vec2 vKind; out vec4 vState; out vec3 vPulse; out float vNum; out float vLen;
void main(){
  float u = aMesh.x;
  vec3 p = along(u, aSeed, aKind.x, aBend.xyz);
  vec3 d = normalize(along(u + .004, aSeed, aKind.x, aBend.xyz) - along(u - .004, aSeed, aKind.x, aBend.xyz));
  vec3 s = normalize(cross(d, vec3(0., 0., 1.)));
  vec3 f = cross(s, d);
  float cap = aMesh.z;
  float r = uShape.z * (.9 + .2 * fract(aSeed.w * .618));
  float swell = 1. + .15 * smoothstep(.968, .99, u);
  vec3 out3 = s * cos(aMesh.y) + f * sin(aMesh.y);
  vec3 n = normalize(out3 * cos(cap) + d * sin(cap));
  p += (out3 * cos(cap) + d * sin(cap)) * r * swell;
  vN = n; vW = p; vU = u; vA = aMesh.y; vCap = sin(cap);
  vKind = aKind; vState = aBend; vPulse = aPulse; vNum = aSeed.w; vLen = aSeed.y;
  float w = 5. - p.z;
  gl_Position = vec4(p.x * 5. / uAspect, p.y * 5., -p.z * .25 * w, w);
}`,Ce=`#version 300 es
precision highp float;
in vec3 vN; in vec3 vW; in float vU; in float vA; in float vCap;
in vec2 vKind; in vec4 vState; in vec3 vPulse; in float vNum; in float vLen;
uniform vec3 uTip; uniform float uSize;
out vec4 o;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
void main(){
  vec3 n = normalize(vN);
  vec3 v = normalize(vec3(0., 0., 5.) - vW);
  float nv = max(dot(n, v), 0.);
  // Fine hairs run the whole length under the skin.
  float hair = noise(vec2(vA * 7. + vNum * 9., vU * 4.)) * .6 + noise(vec2(vA * 19. + vNum * 3., vU * 7.)) * .4;
  hair = mix(.5, hair, smoothstep(.1, .55, nv) * .85);
  vec3 graphite = vec3(.085, .08, .082), brown = vec3(.24, .1, .045), olive = vec3(.23, .165, .05);
  vec3 body = vKind.y < .5 ? mix(graphite, brown, vKind.y * 2.) : mix(brown, olive, vKind.y * 2. - 1.);
  float inside = mix(.42, 1., smoothstep(-.35, .35, vW.z - uTip.z * vU) * .5 + .5 * vLen);
  vec3 c = body * (.35 + .95 * hair) * (.35 + .9 * nv) * inside;
  // The pale room: a soft window from the left, and a rim all round.
  float key = pow(max(dot(n, normalize(vec3(-.55, .45, .62))), 0.), 5.);
  c += vec3(.66, .66, .7) * key * (.4 + .7 * hair) * inside * (1. - .72 * vKind.y);
  c += vec3(.62, .60, .60) * pow(1. - nv, 3.2) * .55 * inside;
  c += vec3(.5, .34, .13) * pow(max(dot(n, normalize(vec3(.75, .1, .5))), 0.), 7.) * .55 * hair;

  // Light gathers towards the end and spills on the neighbours.
  float glow = vState.w;
  float d = 1. - vU;
  float core = pow(nv, 1.25);
  vec3 amber = vec3(.86, .4, .03), gold = vec3(1., .76, .1), pale = vec3(1., .93, .5);
  float near = exp(-pow(distance(vW, uTip) / (uSize * 1.25), 2.));
  c += amber * near * .34 * (.35 + hair) * (.3 + nv);
  c += amber * exp(-d * 8.5) * (.55 + .5 * glow) * (.4 + .8 * hair) * (.25 + core);
  c = mix(c, gold, clamp(exp(-d * 34.) * (.3 + .7 * core) * (.85 + .5 * glow), 0., 1.));

  // Pulses on their way down, with a tail behind them.
  for (int i = 0; i < 3; i++) {
    float x = vU - vPulse[i];
    float p = x > 0. ? exp(-x * x * 5200.) : exp(x * 13.);
    p *= smoothstep(0., .1, vPulse[i]) * step(vPulse[i], 1.2);
    c += (amber * .95 + gold * .5 * exp(-x * x * 1800.)) * p * (.2 + .9 * core) * (.6 + .6 * hair);
  }

  // The bead at the end.
  float bead = smoothstep(.966, .984, vU);
  float low = smoothstep(-.9, .5, n.y * .8 + n.z * .7);
  vec3 b = mix(vec3(.86, .42, .02), gold, low * smoothstep(.0, .5, nv));
  float lamp = max(dot(n, normalize(vec3(-.2, .28, .94))), 0.);
  b = mix(b, pale, pow(lamp, 3.) * (.72 + .28 * glow));
  b = mix(b, vec3(1., .98, .84), clamp(glow - .35, 0., 1.) * pow(nv, 1.4) * .85);
  c = mix(c, b, bead);

  // Too much light turns pale instead of acid.
  float most = max(c.r, max(c.g * 1.12, c.b));
  if (most > 1.) c = mix(c / most, pale, min(.7, (most - 1.) * .8));

  float blur = clamp(abs(vW.z - uTip.z - .1) * 1.25 - .12, 0., 1.);
  o = vec4(clamp(c, 0., 1.), blur);
}`,De=`#version 300 es
precision highp float;
layout(location=0) in vec4 aDust; // xyz, light
layout(location=1) in float aBig;
uniform float uAspect; uniform float uPixel;
out float vL;
void main(){
  float w = 5. - aDust.z;
  gl_Position = vec4(aDust.x * 5. / uAspect, aDust.y * 5., -aDust.z * .25 * w, w);
  gl_PointSize = aBig * uPixel * 5. / w;
  vL = aDust.w;
}`,Ue=`#version 300 es
precision highp float;
in float vL; out vec4 o;
void main(){
  float d = length(gl_PointCoord - .5) * 2.;
  float a = smoothstep(1., .55, d);
  o = vec4(mix(vec3(1., .97, .78), vec3(1., .74, .16), smoothstep(.1, .8, d)), a * vL);
}`,W=`#version 300 es
out vec2 uv;
void main(){ uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2); gl_Position = vec4(uv * 2. - 1., 0., 1.); }`,ke=`#version 300 es
precision highp float;
in vec2 uv; out vec4 o; uniform vec3 uDark; uniform vec3 uLit;
void main(){ o = vec4(mix(uDark, uLit, smoothstep(0., 1.05, uv.x * .75 + uv.y * .3)), 0.); }`,Ge=`#version 300 es
precision highp float;
in vec2 uv; out vec4 o; uniform sampler2D uMap; uniform vec2 uStep;
void main(){
  vec3 c = vec3(0.);
  for (int i = 0; i < 4; i++) c += texture(uMap, uv + (vec2(i & 1, i >> 1) - .5) * uStep).rgb * .25;
  o = vec4(c * smoothstep(.38, .75, c.r - c.b) * smoothstep(.55, .9, c.r), 1.);
}`,Ne=`#version 300 es
precision highp float;
in vec2 uv; out vec4 o; uniform sampler2D uMap; uniform vec2 uStep;
void main(){
  vec3 c = texture(uMap, uv).rgb * .1964;
  c += (texture(uMap, uv + uStep * 1.41).rgb + texture(uMap, uv - uStep * 1.41).rgb) * .2969;
  c += (texture(uMap, uv + uStep * 3.29).rgb + texture(uMap, uv - uStep * 3.29).rgb) * .0945;
  c += (texture(uMap, uv + uStep * 5.18).rgb + texture(uMap, uv - uStep * 5.18).rgb) * .0104;
  o = vec4(c, 1.);
}`,Oe=`#version 300 es
precision highp float;
in vec2 uv; out vec4 o;
uniform sampler2D uMap; uniform sampler2D uBloom; uniform vec2 uPx; uniform float uBlur;
void main(){
  vec4 m = texture(uMap, uv);
  vec3 sum = m.rgb; float total = 1.;
  // What is out of focus spreads over what is behind it.
  for (int i = 1; i < 26; i++) {
    float r = sqrt(float(i) / 26.) * uBlur, a = float(i) * 2.39996;
    vec4 t = texture(uMap, uv + vec2(cos(a), sin(a)) * r * uPx);
    float w = smoothstep(r - 1.5, r + 1.5, max(t.a, m.a) * uBlur);
    sum += t.rgb * w; total += w;
  }
  vec3 c = sum / total;
  vec3 b = texture(uBloom, uv).rgb;
  c = 1. - (1. - c) * (1. - b * vec3(.62, .46, .12));
  c.b -= b.r * .07;
  c += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 160.;
  o = vec4(c, 1.);
}`;var B=58,I=84,K=18,de=7,ze=90,nt=(a,l,s)=>{let e=Math.min(1,Math.max(0,(s-a)/(l-a)));return e*e*(3-2*e)},u=(a,l)=>{let s=Math.sin(a*127.1+l*311.7)*43758.5453;return s-Math.floor(s)};function Ie(a,l){if(a>1){let d=Math.min(a,2.1);return{path:[[d*.98,1.62,1.15],[d*.5,1,.75],[d*.17,.45,.2],[d*.13,-.42,0]],tight:.3,wide:.44,thick:.046}}let s=.5+a*.32,e=.42*s,i=Math.max(-.2,l+.05+e*.62);return{path:[[a*.98,1.5,.9],[a*.72,1.12,.6],[a*.36,i+.54,.15],[a*.32,i,0]],tight:.3*s,wide:e,thick:.05*s}}function He(a){let l=document.createElement("canvas").getContext("2d");if(!l)return[.75,.75,.75];l.fillStyle=a,l.fillRect(0,0,1,1);let[s,e,i]=l.getImageData(0,0,1,1).data;return[s/255,e/255,i/255]}function Ve(a,l,s){let e=a.getContext("webgl2",{antialias:!1,alpha:!1,powerPreference:"high-performance"});if(!e)return null;let i=(t,r)=>{let o=e.createProgram();for(let[p,h]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,r]]){let _=e.createShader(p);if(e.shaderSource(_,h),e.compileShader(_),!e.getShaderParameter(_,e.COMPILE_STATUS))throw new Error(e.getShaderInfoLog(_)??"shader");e.attachShader(o,_)}e.linkProgram(o);let n=new Map;return{use:()=>e.useProgram(o),at:p=>(n.has(p)||n.set(p,e.getUniformLocation(o,p)),n.get(p))}},d=i(Pe,Ce),g=i(De,Ue),L=i(W,ke),q=i(W,Ge),P=i(W,Ne),A=i(W,Oe),H=[];for(let t=0;t<=I+de;t++)for(let r=0;r<=K;r++){let o=t<=I?1-(1-t/I)**1.25:1;H.push(o,r/K*Math.PI*2,t<=I?0:(t-I)/de*(Math.PI/2))}let F=[];for(let t=0;t<I+de;t++)for(let r=0;r<K;r++){let o=t*(K+1)+r,n=o+K+1;F.push(o,n,o+1,o+1,n,n+1)}let k=new Float32Array(B*4),N=new Float32Array(B*2);for(let t=0;t<B;t++){let r=Math.sqrt((t+.5)/B);k.set([t*2.39996+u(t,1)*.5,r,.86+u(t,2)*.2,t],t*4);let o=t%7===3?.07+u(t,3)*.1:t%11===5?-.09:0;N.set([o,Math.max(0,u(t,4)*1.5-.5)],t*2)}let O=new Float32Array(B*7),T=(t,r=e.ARRAY_BUFFER,o=e.STATIC_DRAW)=>{let n=e.createBuffer();return e.bindBuffer(r,n),e.bufferData(r,t,o),n},E=(t,r,o=0,n=0,p=0)=>{e.enableVertexAttribArray(t),e.vertexAttribPointer(t,r,e.FLOAT,!1,o,n),e.vertexAttribDivisor(t,p)},f=e.createVertexArray();e.bindVertexArray(f),T(new Float32Array(H)),E(0,3),T(k),E(1,4,0,0,1),T(N),E(2,2,0,0,1);let v=T(O,e.ARRAY_BUFFER,e.DYNAMIC_DRAW);E(3,4,28,0,1),E(4,3,28,16,1),T(new Uint16Array(F),e.ELEMENT_ARRAY_BUFFER);let re=new Float32Array(ze*5),fe=e.createVertexArray();e.bindVertexArray(fe);let Ye=T(re,e.ARRAY_BUFFER,e.DYNAMIC_DRAW);E(0,4,20,0),E(1,1,20,16);let me=e.createVertexArray(),qe=()=>{let t=e.createTexture();e.bindTexture(e.TEXTURE_2D,t);for(let[r,o]of[[e.TEXTURE_MIN_FILTER,e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,r,o);return t},_e=e.createRenderbuffer(),he=e.createRenderbuffer(),ae=e.createFramebuffer(),se=()=>({map:qe(),frame:e.createFramebuffer(),w:1,h:1}),j=se(),ie=[se(),se()],ve=Math.min(4,e.getParameter(e.MAX_SAMPLES)),C=0,y=0,J=1,V=1.6,Z=1.6,b=Ie(V,0),be={dark:He(l),lit:He(s)};function ge(t){J=Math.min(devicePixelRatio||1,Z);let r=Math.max(2,Math.round(a.clientWidth*J)),o=Math.max(2,Math.round(a.clientHeight*J));if(b=Ie(r/o,1-t*2),!(!e||r===C&&o===y)){C=a.width=r,y=a.height=o,V=r/o,e.bindRenderbuffer(e.RENDERBUFFER,_e),e.renderbufferStorageMultisample(e.RENDERBUFFER,ve,e.RGBA8,r,o),e.bindRenderbuffer(e.RENDERBUFFER,he),e.renderbufferStorageMultisample(e.RENDERBUFFER,ve,e.DEPTH_COMPONENT24,r,o),e.bindFramebuffer(e.FRAMEBUFFER,ae),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,_e),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,he);for(let[n,p,h]of[[j,r,o],[ie[0],r>>2,o>>2],[ie[1],r>>2,o>>2]])n.w=Math.max(1,p),n.h=Math.max(1,h),e.bindTexture(e.TEXTURE_2D,n.map),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,n.w,n.h,0,e.RGBA,e.UNSIGNED_BYTE,null),e.bindFramebuffer(e.FRAMEBUFFER,n.frame),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,n.map,0)}}let z=Array.from({length:B},(t,r)=>({x:0,y:0,vx:0,vy:0,glow:0,flash:0,pulses:[9,9,9],rest:0,tip:[0,0,0],loose:.6+u(r,6)*.8})),R=[],m={x:9,y:9,vx:0,vy:0,on:!1},$=0,S=0,ce=.5,le=t=>{let r=1-t,o=[r*r*r,3*r*r*t,3*r*t*t,t*t*t];return[0,1,2].map(n=>b.path.reduce((p,h,_)=>p+h[n]*o[_],0))};function je(t){let[r,o,n]=k.subarray(t*4,t*4+3),p=N[t*2],h=le(n),_=le(n-.02),D=le(n+.02),ee=Math.hypot(D[0]-_[0],D[1]-_[1],D[2]-_[2]),M=(D[0]-_[0])/ee,ue=(D[1]-_[1])/ee,te=Math.hypot(M,ue),oe=(b.tight+(b.wide-b.tight)*nt(.25,1,n))*o,U=r+1.5*n,G=Math.cos(U)*oe+p*n*n,Ee=z[t];return[h[0]+-ue/te*G+Ee.x,h[1]+M/te*G+Ee.y,h[2]+Math.sin(U)*oe*1.1]}function pe(t,r=0){let o=z[t];o.pulses[o.pulses.indexOf(Math.max(...o.pulses))]=r}function Se(t,r){R.length>=ze&&R.shift();let o=u(r,11),n=u(r,12);R.push({p:[t[0],t[1]-.04,t[2]+.06],v:[(o-.5)*.24,-.1-n*.24,(u(r,13)-.5)*.2],age:0,life:.9+o*1.3,big:4+n*7})}for(let t=0;t<16;t++)R.push({p:[u(t,21)*1.5-.35,u(t,22)*1.25-.35,u(t,23)*1.2],v:[(u(t,24)-.5)*.03,-.012-u(t,25)*.03,0],age:u(t,26)*5,life:8+u(t,27)*9,big:4+u(t,28)*7});function Je(t){$+=t,ce-=t,ce<0&&(S+=1,pe(Math.floor(u(S,31)*B)),ce=.12+u(S,32)*.3);let r=b.wide*.62;z.forEach((o,n)=>{let p=je(n);o.tip=p;let h=5/(5-p[2]),_=m.x-p[0]*h,D=m.y-p[1]*h,ee=Math.hypot(_,D),M=m.on?Math.exp(-((ee/r)**2)):0,te=(Math.sin($*.62+p[0]*2.2+n*.13)*.022*o.loose+_*M*.42+m.vx*M*.09-o.x)*26-o.vx*5.4,oe=(Math.sin($*.47+n)*.008+D*M*.26+m.vy*M*.05-o.y)*26-o.vy*5.4;o.vx+=te*t,o.vy+=oe*t,o.x+=o.vx*t,o.y+=o.vy*t,o.rest-=t,M>.5&&o.rest<0&&(pe(n,.12),o.rest=.55+u(n+S,33)*.5),o.flash*=Math.exp(-t*3.2),o.glow+=(M*.75-o.glow)*(1-Math.exp(-t*6));for(let U=0;U<3;U++){let G=o.pulses[U];G>1.2||(o.pulses[U]=G+t*(.62+G*.75),G<1&&o.pulses[U]>=1&&(o.flash=1,S+=1,Se(p,S),M>.5&&Se(p,S+500)))}}),m.vx*=Math.exp(-t*7),m.vy*=Math.exp(-t*7);for(let o=R.length-1;o>=0;o--){let n=R[o];n.age+=t;for(let p of[0,1,2])n.p[p]+=n.v[p]*t;if(n.p[0]+=Math.sin($*1.1+n.big*5)*.012*t,!(n.age<n.life)&&(R.splice(o,1),n.life>7)){S+=1;let[p,h]=b.path[3];R.push({...n,age:0,p:[p+(u(S,41)-.4)*1.5,h+u(S,42)*1.3+.05,u(S,43)]})}}}function Q(t,r,o,n){e&&(t.use(),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,r),e.uniform1i(t.at("uMap"),0),e.uniform2f(t.at("uStep"),o,n),e.drawArrays(e.TRIANGLES,0,3))}function Ze(){if(!e)return;z.forEach((o,n)=>{O.set([o.x,o.y,0,Math.min(1.35,o.glow+o.flash),...o.pulses],n*7)}),e.bindFramebuffer(e.FRAMEBUFFER,ae),e.viewport(0,0,C,y),e.disable(e.BLEND),e.disable(e.DEPTH_TEST),e.bindVertexArray(me),L.use(),e.uniform3fv(L.at("uDark"),be.dark),e.uniform3fv(L.at("uLit"),be.lit),e.drawArrays(e.TRIANGLES,0,3),e.enable(e.DEPTH_TEST),e.clear(e.DEPTH_BUFFER_BIT),d.use(),e.uniform3fv(d.at("uPath"),b.path.flat()),e.uniform3f(d.at("uShape"),b.tight,b.wide,b.thick),e.uniform3fv(d.at("uTip"),b.path[3]),e.uniform1f(d.at("uSize"),b.wide),e.uniform1f(d.at("uAspect"),V),e.bindVertexArray(f),e.bindBuffer(e.ARRAY_BUFFER,v),e.bufferSubData(e.ARRAY_BUFFER,0,O),e.drawElementsInstanced(e.TRIANGLES,F.length,e.UNSIGNED_SHORT,0,B),R.forEach((o,n)=>{let p=Math.min(1,o.age*3,(o.life-o.age)*1.2);re.set([...o.p,p,o.big],n*5)}),g.use(),e.uniform1f(g.at("uAspect"),V),e.uniform1f(g.at("uPixel"),y/900*1.25),e.bindVertexArray(fe),e.bindBuffer(e.ARRAY_BUFFER,Ye),e.bufferSubData(e.ARRAY_BUFFER,0,re),e.enable(e.BLEND),e.depthMask(!1),e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE),e.drawArrays(e.POINTS,0,R.length),e.depthMask(!0),e.disable(e.BLEND),e.disable(e.DEPTH_TEST),e.bindFramebuffer(e.READ_FRAMEBUFFER,ae),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,j.frame),e.blitFramebuffer(0,0,C,y,0,0,C,y,e.COLOR_BUFFER_BIT,e.NEAREST),e.bindVertexArray(me);let[t,r]=ie;e.viewport(0,0,t.w,t.h),e.bindFramebuffer(e.FRAMEBUFFER,t.frame),Q(q,j.map,2/C,2/y);for(let o of[1,2.2])e.bindFramebuffer(e.FRAMEBUFFER,r.frame),Q(P,t.map,o/t.w,0),e.bindFramebuffer(e.FRAMEBUFFER,t.frame),Q(P,r.map,0,o/t.h);e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,C,y),A.use(),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,t.map),e.uniform1i(A.at("uBloom"),1),e.uniform2f(A.at("uPx"),1/C,1/y),e.uniform1f(A.at("uBlur"),y*.0155),Q(A,j.map,0,0)}for(let t=0;t<12;t++)z[t*17%B].pulses[0]=.16+u(t,51)*.7;return{resize:ge,draw:Ze,move:Je,point(t,r){let o=(t*2-1)*V,n=1-r*2;m.on&&(m.vx+=(o-m.x)*6,m.vy+=(n-m.y)*6),Object.assign(m,{x:o,y:n,on:!0})},leave(){m.on=!1},burst(){z.forEach((t,r)=>{let o=Math.hypot(m.x-t.tip[0],m.y-t.tip[1]);pe(r,Math.max(-1.2,.3-o*.55))})},ease(t){Z<=.75||(Z=Math.max(.75,Math.min(J,Z)*.8),ge(t))}}}function We(){let a=ye(null);return Re(()=>{let l=a.current,s=l?.closest("main");if(!l||!s)return;let e=getComputedStyle(l),i=Ve(l,e.getPropertyValue("--sec-bg"),e.getPropertyValue("--sec-bg-lit"));if(!i)return;let d=matchMedia("(prefers-reduced-motion: reduce)"),g=0,L=0,q=!0,P=0,A=()=>{let f=l.getBoundingClientRect(),v=s.querySelector("h1")?.getBoundingClientRect();return v?(v.top-f.top)/f.height:.5};i.resize(A()),i.move(0),i.draw();let H=f=>{let v=L?(f-L)/1e3:.016;L=f,P=v>.024&&v<.2?P+1:Math.max(0,P-.5),P>24&&(P=0,i.ease(A())),i.move(Math.min(v,.033)),i.draw(),g=requestAnimationFrame(H)},F=()=>{cancelAnimationFrame(g),L=0,q&&!document.hidden&&!d.matches&&(g=requestAnimationFrame(H))},k=f=>{let v=l.getBoundingClientRect();i.point((f.clientX-v.left)/v.width,(f.clientY-v.top)/v.height)},N=f=>{d.matches||f.target.closest("a")||(k(f),i.burst())},O=f=>{f.pointerType!=="mouse"&&i.leave()},T=new ResizeObserver(()=>{i.resize(A()),i.draw()}),E=new IntersectionObserver(([f])=>{q=f.isIntersecting,F()});return T.observe(l),E.observe(l),s.addEventListener("pointermove",k),s.addEventListener("pointerdown",N),s.addEventListener("pointerup",O),s.addEventListener("pointercancel",i.leave),s.addEventListener("pointerleave",i.leave),document.addEventListener("visibilitychange",F),d.addEventListener("change",F),()=>{cancelAnimationFrame(g),T.disconnect(),E.disconnect(),s.removeEventListener("pointermove",k),s.removeEventListener("pointerdown",N),s.removeEventListener("pointerup",O),s.removeEventListener("pointercancel",i.leave),s.removeEventListener("pointerleave",i.leave),document.removeEventListener("visibilitychange",F),d.removeEventListener("change",F)}},[]),x.createElement("div",{"aria-hidden":"true"},x.createElement("canvas",{ref:a,className:w.light}))}var rt=Le({subsets:["latin"],style:["normal","italic"],variable:"--font-fibre-display"}),at=Be({subsets:["latin"],variable:"--font-fibre-mono"}),st=["network","research","coverage","contact"];function X(){return x.createElement("main",{className:`${w.root} ${rt.variable} ${at.variable}`},x.createElement(We,null),x.createElement("header",{className:w.head},x.createElement("a",{href:"#top",className:w.brand},"(tindra)"),x.createElement("nav",{"aria-label":"Main"},st.map(a=>x.createElement("a",{key:a,href:`#${a}`},a,x.createElement("svg",{viewBox:"0 0 10 10","aria-hidden":"true"},x.createElement("path",{d:"M1.500 8.500 8.500 1.500M3 1.500h5.500V7"})))))),x.createElement("h1",{className:w.title},x.createElement("span",null,"Thought")," ",x.createElement("span",null,"travels")," ",x.createElement("span",{className:w.last},x.createElement("em",null,"as")," light")),x.createElement("div",{className:w.side},x.createElement("p",null,"We lay glass between cities, thin as hair, so a question and its answer cross in the same blink."),x.createElement("a",{href:"#network",className:w.button},"See the network")))}var xe=a=>typeof a=="function"||a&&typeof a=="object"&&a.$$typeof,Ke=void 0,Xe=xe(X)?X:xe(Ke)?Ke:Object.values(Y).find(xe),ne=document.getElementById("root");ne&&Xe?we(ne).render(x.createElement(Xe)):ne&&(ne.textContent="Template failed to load.");})();
