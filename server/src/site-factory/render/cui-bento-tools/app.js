(()=>{var we=Object.defineProperty;var Se=(o,t)=>{for(var r in t)we(o,r,{get:t[r],enumerable:!0})};var x=window.React,e=x,Fe=x.useState,j=x.useRef,re=x.useEffect,Oe=x.useCallback,De=x.useMemo,We=x.useLayoutEffect,Ne=x.useContext,Ie=x.createContext,je=x.memo,Ve=x.useId,Ue=x.Fragment,Ze=x.useReducer,Ke=x.useImperativeHandle,Ye=x.forwardRef,Je=x.useSyncExternalStore,$e=x.useTransition,Xe=x.useDeferredValue,Qe=x.useDebugValue,Re=x.createElement,et=x.cloneElement,tt=x.isValidElement,ot=x.Children,nt=x.StrictMode,rt=x.Suspense,at=x.Profiler,it=x.startTransition,st=x.version,lt=x.Component,ct=x.PureComponent,pt=x.lazy;var ae=window.ReactDOM,ie=ae.createRoot,xt=ae.hydrateRoot;var E={};Se(E,{default:()=>T});var se={};function le(o){return String(o).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function Me(o){return o.replace(/_/g," ")}function Le(o,t){t=t||{};let r=Me(o),n="cf-f-"+le(r),c='"'+r+'", sans-serif',s="";if(t.variable&&(s="cf-v-"+le(t.variable.replace(/^--/,"")),!se[s]&&typeof document<"u")){se[s]=1;let a=document.createElement("style");a.textContent="."+s+"{"+t.variable+":"+c+";}",document.head.appendChild(a)}return{className:n,variable:s,style:{fontFamily:c}}}var ce=o=>Le("Urbanist",o);var L={root:"i",grid:"e",head:"o",tile:"a",still:"t"};var pe=()=>new Promise(o=>setTimeout(o,24));async function de(o,t){let r=o.getExtension("KHR_parallel_shader_compile");if(r)for(;!o.isContextLost()&&!t.every(n=>o.getProgramParameter(n,r.COMPLETION_STATUS_KHR));)await pe();return!o.isContextLost()&&t.every(n=>o.getProgramParameter(n,o.LINK_STATUS))}async function xe(o){let t=o.fenceSync(o.SYNC_GPU_COMMANDS_COMPLETE,0);if(!t)return!o.isContextLost();for(o.flush();!o.isContextLost()&&o.getSyncParameter(t,o.SYNC_STATUS)!==o.SIGNALED;)await pe();return o.deleteSync(t),!o.isContextLost()}var ue=`
float tone;
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
float ball(vec3 p, float r) { return length(p) - r; }
float rod(vec3 p, vec3 a, vec3 b, float r) {
  vec3 pa = p - a, ba = b - a;
  return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.)) - r;
}
float slab(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b + r;
  return length(max(q, 0.)) + min(max(q.x, max(q.y, q.z)), 0.) - r;
}
/* A disc that faces the reader. */
float coin(vec3 p, float r, float h, float e) {
  vec2 d = vec2(length(p.xy) - r, abs(p.z) - h) + e;
  return min(max(d.x, d.y), 0.) + length(max(d, 0.)) - e;
}
float ring(vec3 p, float r, float t) { return length(vec2(length(p.xy) - r, p.z)) - t; }
float melt(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.) / k;
  return min(a, b) - h * h * k * .25;
}
void part(inout float d, float e, float t) { if (e < d) { d = e; tone = t; } }
`,q={bell:{reach:1.45,code:`
float map(vec3 p) {
  tone = 1.;
  p.yz *= rot(-.2);
  p.y -= 1.;
  vec3 c = p;
  p.xy *= rot(uMove.x);
  c.xy *= rot(uMove.y);
  p.y += 1.;
  c.y += 1.;
  float t = clamp((p.y + .72) / 1.3, 0., 1.);
  float r = .37 + .43 * exp(-t * 3.6) - .16 * smoothstep(.72, 1., t);
  float side = length(p.xz);
  float body = max(side - r, max(p.y - .52, -.7 - p.y)) * .72;
  body = melt(body, length(p - vec3(0., .5, 0.)) - .2, .16);
  body = max(body, -(max(side - r + .08, p.y - .3)) * .72);
  vec3 lip = vec3(length(p.xz) - .785, p.y + .69, 0.);
  body = melt(body, length(lip) - .065, .06);
  float d = body;
  part(d, length(vec2(length(p.xz) - .5, p.y + .3)) - .022, 1.5);
  part(d, ring(p - vec3(0., .84, 0.), .15, .05), 1.);
  part(d, ball(c - vec3(0., -.84, 0.), .17), 1.5);
  part(d, rod(c, vec3(0., .2, 0.), vec3(0., -.8, 0.), .035), 1.5);
  return d;
}`},target:{reach:1.75,code:`
float map(vec3 p) {
  tone = 1.;
  p.yz *= rot(.12);
  p.xz *= rot(-.5);
  float r = length(p.xy);
  float band = floor(r * 4.3);
  float light = mod(band, 2.);
  float groove = .022 * smoothstep(.035, .0, abs(fract(r * 4.3) - .5) < .5 ? min(fract(r * 4.3), 1. - fract(r * 4.3)) / 4.3 : 1.);
  float d = coin(p, 1., .15 - groove * step(r, .95), .045);
  tone = r < .96 && p.z > .05 ? mix(.8, 3.4, light) : 1.;
  /* The dart: along its own axis, out of the bull's eye. */
  vec3 n = normalize(vec3(.62, .5, 1.) + vec3(uMove.y, uMove.y * .6, 0.));
  vec3 u = normalize(cross(vec3(0., 1., 0.), n)), v = cross(n, u);
  vec3 q = p - vec3(.02, .03, .13);
  q = vec3(dot(q, u), dot(q, v), dot(q, n) - uMove.x);
  float a = length(q.xy);
  part(d, max(a - .012 - .02 * clamp(q.z / .2, 0., 1.), abs(q.z - .08) - .16), 3.);
  part(d, rod(q, vec3(0., 0., .24), vec3(0., 0., .62), .062), 1.4);
  part(d, rod(q, vec3(0., 0., .6), vec3(0., 0., 1.), .03), 1.);
  q.xy *= rot(.6);
  float wing = .22 * smoothstep(.78, .98, q.z) ;
  vec3 w = q - vec3(0., 0., 1.05);
  float f = min(slab(w, vec3(wing + .01, .014, .25), .012), slab(w, vec3(.014, wing + .01, .25), .012));
  part(d, f * .7, 1.6);
  return d;
}`},dial:{reach:1.35,code:`
float map(vec3 p) {
  tone = 1.;
  p.yz *= rot(.34);
  p.xz *= rot(.42);
  float d = coin(p + vec3(0., 0., .2), 1.14, .1, .04);
  vec3 m = p - vec3(0., 1.02, -.1);
  if (m.z > -.02 && m.y > -.05 && abs(m.x) < .05 - m.y * .6 && m.y < .07) tone = 5.;
  p.xy *= rot(uMove.x);
  float a = atan(p.x, p.y), r = length(p.xy);
  float turn = coin(p - vec3(0., 0., .02), .93 + .012 * cos(a * 60.), .2, .05);
  float each = 6.2831853 / 40.;
  float id = floor(a / each + .5);
  float off = abs(a - id * each) * r;
  bool big = mod(id, 5.) == 0.;
  float mark = r > (big ? .62 : .7) && r < .83 && off < (big ? .016 : .009) ? 6. : 1.;
  if (id == 0. && r > .55 && r < .83 && off < .03) mark = 9.;
  part(d, turn, p.z > .15 ? mark : 1.);
  float knob = coin(p - vec3(0., 0., .42), .4 - .03 * smoothstep(-.2, .9, cos(a * 9.)), .24, .06);
  part(d, knob * .85, 1.25);
  part(d, coin(p - vec3(0., .24, .665), .028, .01, .004), 7.);
  return d;
}`},plumb:{reach:4,code:`
float map(vec3 p) {
  tone = 1.;
  p.y -= 3.4;
  p.xy *= rot(uMove.x);
  p.y += 3.4;
  p.xz *= rot(uMove.y);
  float side = length(p.xz);
  float cone = max(dot(vec2(side, p.y + 1.02), normalize(vec2(1.02, -.38))), p.y + .06);
  float body = melt(cone, max(side - .36, abs(p.y - .1) - .2), .05) * .9;
  body = max(body, side - .37) - .012;
  float cut = abs(p.y - .16) < .05 ? .012 : 0.;
  float d = body + cut;
  part(d, max(side - .03, abs(p.y + .98) - .08) - .008, 5.);
  part(d, (max(side - .15 - .01 * cos(atan(p.x, p.z) * 24.), abs(p.y - .4) - .1) - .015) * .8, 1.4);
  part(d, ring(p - vec3(0., .58, 0.), .07, .02), 2.);
  part(d, rod(p, vec3(0., .62, 0.), vec3(0., 5., 0.), .013), 6.);
  return d;
}`},bricks:{reach:2.1,code:`
float brick(vec3 p) {
  float d = slab(p, vec3(.53, .19, .27), .035);
  /* The hollow on top that holds the mortar. */
  return max(d, -slab(p - vec3(0., .2, 0.), vec3(.36, .07, .14), .03));
}
float map(vec3 p) {
  tone = 1.;
  p.yz *= rot(.36);
  p.xz *= rot(-.48);
  float d = brick(p - vec3(-1.09, -.42, 0.));
  part(d, brick(p - vec3(0., -.42, 0.)), 1.25);
  part(d, brick(p - vec3(1.09, -.42, 0.)), .9);
  part(d, brick(p - vec3(-.54, -.02, 0.)), 1.1);
  part(d, brick(p - vec3(.56, -.02, .015)), 1.4);
  vec3 q = p - vec3(-.08, .38 + uMove.x, 0.);
  q.xz *= rot(-.24 + uMove.y);
  q.xy *= rot(uMove.z);
  part(d, brick(q), 2.2);
  return d;
}`},lock:{reach:1.55,code:`
float map(vec3 p) {
  tone = 1.;
  p.yz *= rot(.16);
  p.xz *= rot(-.5);
  vec3 b = p - vec3(0., -.42, 0.);
  float body = slab(b, vec3(.68, .56, .25), .13);
  body += .014 * smoothstep(.034, .012, abs(b.y - .36));
  float hole = min(length(b.xy - vec2(0., .04)) - .1, max(abs(b.x) - .045 + b.y * .06, abs(b.y + .12) - .16));
  float plate = coin(b - vec3(0., -.02, .25), .27, .025, .015);
  float d = body;
  part(d, plate, 1.9);
  d = max(d, -max(hole, .1 - b.z));
  /* The shackle lifts and swings around its left leg. */
  vec3 q = p - vec3(-.37, uMove.x, 0.);
  q.xz *= rot(uMove.y);
  q.x -= .37;
  float bow = q.y > .5 ? ring(q - vec3(0., .5, 0.), .37, .095) : length(vec2(abs(q.x) - .37, q.z)) - .095;
  bow = max(bow, (q.x > 0. ? .02 : -.4) - q.y);
  part(d, bow, 2.1);
  return d;
}`}};var Te=`#version 300 es
in vec2 aAt;
uniform vec4 uTile;
out vec2 vPx;
void main() {
  vPx = aAt * uTile.zw * .5;
  gl_Position = vec4(aAt, 0., 1.);
}`,Ee=o=>`#version 300 es
precision highp float;
in vec2 vPx;
out vec4 color;
/* Middle of the tile and its size, in pixels; y points up. */
uniform vec4 uTile;
uniform vec3 uLamp;
uniform vec3 uSpot;
uniform vec3 uMove;
uniform vec4 uLook;
uniform vec3 uWall;
uniform vec3 uGlow;
${ue}
${q[o].code}
const float REACH = ${q[o].reach.toFixed(2)};
const float WALL = -1.15;
/* Where a ray enters and leaves the ball around the object. */
vec2 around(vec3 o, vec3 d) {
  float b = dot(o, d), c = dot(o, o) - REACH * REACH;
  float h = b * b - c;
  if (h < 0.) return vec2(1., -1.);
  h = sqrt(h);
  return vec2(-b - h, -b + h);
}
float field(vec3 p) { return map(p); }
vec3 slope(vec3 p) {
  vec2 e = vec2(.0025, -.0025);
  return normalize(e.xyy * field(p + e.xyy) + e.yyx * field(p + e.yyx) + e.yxy * field(p + e.yxy) + e.xxx * field(p + e.xxx));
}
/* How much of the bulb this point can see. */
float seen(vec3 p, vec3 lamp, float j) {
  vec3 way = lamp - p;
  float far = length(way);
  vec3 d = way / far;
  vec2 k = around(p, d);
  if (k.y < 0. || k.x > k.y) return 1.;
  float t = max(k.x, .03) + j * .03, end = min(k.y, far - .1), open = 1.;
  for (int i = 0; i < 30; i++) {
    if (t > end) break;
    float h = field(p + d * t);
    /* The nearer the thing in the way, the sharper its edge. */
    open = min(open, .5 + .5 * h / (.05 + .075 * t));
    if (open < .01) return 0.;
    t += clamp(abs(h), .03, .22);
  }
  open = clamp(open, 0., 1.);
  return open * open * (3. - 2. * open);
}
void main() {
  float unit = uSpot.z;
  /* The tile itself, with a fine edge that catches the lamp. */
  vec2 q = abs(vPx) - uTile.zw * .5 + uLook.x;
  float inside = -(length(max(q, 0.)) + min(max(q.x, q.y), 0.) - uLook.x);
  float cover = clamp(inside + .5, 0., 1.);
  if (cover <= 0.) { color = vec4(0.); return; }

  float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
  vec2 at = (vPx - uSpot.xy) / unit;
  vec3 lamp = vec3((uLamp.xy - uTile.xy - uSpot.xy) / unit, uLamp.z);
  vec3 eye = vec3(-uSpot.xy / unit, 11.);
  vec3 ray = normalize(vec3(at, 0.) - eye);
  float t = (WALL - eye.z) / ray.z;
  vec3 p = eye + ray * t;
  vec3 n = vec3(0., 0., 1.);
  bool thing = false;
  vec2 k = around(eye, ray);
  if (k.x < k.y) {
    float s = max(k.x, 0.), end = min(k.y, t);
    for (int i = 0; i < 72; i++) {
      float h = field(eye + ray * s);
      if (h < .0016) { thing = true; break; }
      s += h * .9;
      if (s > end) break;
    }
    if (thing) p = eye + ray * s;
  }
  float skin = 1.;
  if (thing) { n = slope(p); field(p); skin = tone; }

  vec3 way = lamp - p;
  float d2 = dot(way, way);
  vec3 l = way / sqrt(d2);
  vec3 v = -ray;
  float power = uLamp.z > 0. ? 5.2 / (.25 + pow(d2 * .13, 1.55)) : 0.;
  float facing = dot(n, l);
  float open = facing > -.1 ? seen(p + n * .02, lamp, j) : 0.;
  float lit = max(facing, 0.) * open;
  vec3 h = normalize(l + v);
  float edge = pow(1. - max(dot(n, v), 0.), 3.);
  vec3 light;
  if (thing) {
    float pore = field(p + n * .16) / .16;
    float dark = clamp(pore * .55 + .45 * field(p + n * .4) / .4, .15, 1.);
    float body = .021 * skin;
    /* Matte like rubber: a wide soft shine and a velvet edge, no mirror. */
    float shine = pow(max(dot(n, h), 0.), 15.) * .15 + pow(max(dot(n, h), 0.), 60.) * .1;
    light = uGlow * power * (body * lit + (shine * (.5 + .16 * skin) + edge * .1) * lit);
    /* What little there is without the lamp: cool, from above left. */
    float sky = .5 + .5 * dot(n, normalize(vec3(-.45, .8, .35)));
    light += vec3(.8, .92, 1.1) * dark * (body * (.12 + 1.05 * sky * sky) + edge * sky * .07);
  } else {
    float near = around(p, n).x < around(p, n).y ? clamp(field(p) / .7, 0., 1.) : 1.;
    light = uGlow * uWall * power * lit * 1.05 + uWall * vec3(.86, .94, 1.08) * (.17 + .15 * near);
  }
  /* The rim of the tile. */
  float line = smoothstep(2.2, .6, inside) * smoothstep(0., .8, inside);
  vec2 c = max(q, 0.);
  vec2 m = (length(c) > 0. ? normalize(c) : (q.x > q.y ? vec2(1., 0.) : vec2(0., 1.))) * sign(vPx);
  vec2 to = (uLamp.xy - uTile.xy - vPx) / unit;
  light += line * uGlow * .16 * (uLamp.z > 0. ? 1. : 0.) * max(0., dot(m, normalize(to)) * .8 + .3) / (1. + dot(to, to) * .22);

  light = 1. - exp(-light * 1.3);
  vec3 ink = pow(light, vec3(1. / 2.2)) + (j - .5) / 200.;
  color = vec4(ink * cover, cover);
}`;async function fe(o){let t=o.getContext("webgl2",{antialias:!1,alpha:!0,preserveDrawingBuffer:!0});if(!t)return null;let r=t.useProgram.bind(t),n=t.createShader(t.VERTEX_SHADER);if(!n)return null;t.shaderSource(n,Te),t.compileShader(n);let c=new Map,s=Object.keys(q).map(p=>{let d=t.createProgram(),f=t.createShader(t.FRAGMENT_SHADER);return f&&(t.shaderSource(f,Ee(p)),t.compileShader(f),t.attachShader(d,f)),t.attachShader(d,n),t.bindAttribLocation(d,0,"aAt"),t.linkProgram(d),{tool:p,program:d}});if(!await de(t,s.map(p=>p.program)))return null;for(let{tool:p,program:d}of s){let f=Object.fromEntries(["uTile","uLamp","uSpot","uMove","uLook","uWall","uGlow"].map(y=>[y,t.getUniformLocation(d,y)]));c.set(p,{program:d,at:f})}t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),t.STATIC_DRAW),t.enableVertexAttribArray(0),t.vertexAttribPointer(0,2,t.FLOAT,!1,0,0);let a=1,i=1;return{drawn:()=>xe(t),size(p,d,f){a=f,i=d,o.width=Math.round(p*f),o.height=Math.round(d*f)},draw(p,d,f,y,g){for(let u of p){let k=c.get(u.tool);if(!k||!g(u))continue;r(k.program);let{at:b}=k;t.viewport(Math.round(u.x*a),Math.round((i-u.y-u.h)*a),Math.round(u.w*a),Math.round(u.h*a)),t.uniform4f(b.uTile,u.x+u.w/2,-(u.y+u.h/2),u.w,u.h),t.uniform3f(b.uLamp,d.x,-d.y,1.55),t.uniform3f(b.uSpot,u.dx,-u.dy,u.unit),t.uniform3fv(b.uMove,f[u.tool].now),t.uniform4f(b.uLook,y.radius,1,0,0),t.uniform3fv(b.uWall,y.wall),t.uniform3fv(b.uGlow,y.glow),t.drawArrays(t.TRIANGLE_STRIP,0,4)}}}}var H=(...o)=>o.every(t=>Math.abs(t)<.002),me=(o,t,r,n)=>{let c=0,s=0,a=[0,0,0];return{now:a,nudge(i){c+=i*r*(Math.abs(c)>r*.6?.3:1)},step(i){return c+=(-Math.sin(a[0])*o-c*t)*i,a[0]+=c*i,s+=((a[0]-a[1])*n-s*t*2.4)*i,a[1]+=s*i,H(c,a[0],s,a[0]-a[1])?(a[0]=a[1]=c=s=0,!1):!0}}},he=()=>{let o=me(8.2,.62,.34,0),t={speed:0};return{bell:me(30,1.25,2.6,46),plumb:{now:o.now,nudge(r){o.nudge(r),t.speed+=r*2.4},step(r){let n=o.now[1],c=o.step(r);return t.speed*=Math.exp(-1.1*r),o.now[1]=n+t.speed*r,c||Math.abs(t.speed)>.01}},target:(()=>{let r=9,n=[0,0,0];return{now:n,nudge(){r>.75&&(r=0)},step(c){if(r>2.2)return!1;r+=c;let s=Math.min(1,r/.42),a=Math.max(0,Math.min(1,(r-.5)/.09));n[0]=.85*(1-(1-s)**3)*(1-a*a);let i=r-.59;return n[1]=i>0?Math.sin(i*52)*.1*Math.exp(-i*4.6):0,r>2.2&&(n[0]=n[1]=0),!0}}})(),dial:(()=>{let r=0,n=0,c=0,s=[0,0,0],a=[9,-6,12,-15];return{now:s,nudge(){r+=a[c++%a.length]*Math.PI*2/40},step(i){return n+=((r-s[0])*90-n*11)*i,s[0]+=n*i,H(n,r-s[0])?(s[0]=r,n=0,!1):!0}}})(),bricks:(()=>{let r=0,n=0,c=0,s=0,a=[0,0,0];return{now:a,nudge(i){a[0]>.02||(r=2.35,c=i*1.5,s=s?0:.42)},step(i){return r-=9*i,a[0]+=r*i,a[0]<=0?(a[0]=0,r=r<-.5?-r*.24:0,c=0,a[2]*=Math.exp(-40*i)):(c-=a[2]*60*i,a[2]+=c*i),n+=((s-a[1])*70-n*12)*i,a[1]+=n*i,!(a[0]===0&&H(r,n,a[1]-s,a[2]))}}})(),lock:(()=>{let r=0,n=0,c=0,s=0,a=[0,0,0];return{now:a,nudge(){n=.75},step(i){n-=i,r=n>0?1:0;let p=r||a[1]>.12?.32:0,d=r&&a[0]>.2?.75:0;return c+=((p-a[0])*(p?130:420)-c*(p?15:24))*i,a[0]+=c*i,s+=((d-a[1])*120-s*17)*i,a[1]+=s*i,n>0||!H(c,s,a[0],a[1])}}})()}};var w=({id:o,stops:t,down:r})=>e.createElement("linearGradient",{id:o,x2:r?0:1,y2:r?1:0},t.map(([n,c])=>e.createElement("stop",{key:n,offset:n,stopColor:c}))),F=o=>o.map(t=>t.map(r=>r.toFixed(1)).join()).join(" ");function be({at:o,tone:t,yaw:r=0}){let n=(p,d,f)=>{let[y,g]=[p*Math.cos(r)-f*Math.sin(r),p*Math.sin(r)+f*Math.cos(r)],[u,k]=[y+o[0],d+o[1]],b=u*Math.sin(-.48)+g*Math.cos(.48);return[u*Math.cos(.48)+g*Math.sin(.48),-(k*Math.cos(.36)-b*Math.sin(.36))]},[c,s,a]=[50,17,25],i=(p,d,f)=>F([n(-p,f,-d),n(p,f,-d),n(p,f,d),n(-p,f,d)]);return e.createElement("g",{strokeWidth:"4",strokeLinejoin:"round"},e.createElement("polygon",{points:F([n(-c,s,-a),n(-c,s,a),n(-c,-s,a),n(-c,-s,-a)]),fill:t[1],stroke:t[1]}),e.createElement("polygon",{points:F([n(-c,s,a),n(c,s,a),n(c,-s,a),n(-c,-s,a)]),fill:t[2],stroke:t[2]}),e.createElement("polygon",{points:i(c,a,s),fill:t[0],stroke:t[0]}),e.createElement("polygon",{points:i(35,13,s),fill:"#131211"}),e.createElement("polygon",{points:F([n(-31,s-7,-1),n(32,s-7,-1),n(35,s,13),n(-35,s,13)]),fill:"#2b2826"}))}var ze=Array.from({length:40},(o,t)=>t),Pe=Array.from({length:9},(o,t)=>t),Ae={bell:e.createElement(e.Fragment,null,e.createElement("defs",null,e.createElement(w,{id:"still-bell",stops:[[0,"#6d6256"],[.2,"#ab9982"],[.36,"#c3b096"],[.6,"#83786a"],[.8,"#35332f"],[1,"#1c1e20"]]}),e.createElement(w,{id:"still-lip",stops:[[0,"#574e44"],[.25,"#b5a188"],[.45,"#cdb99e"],[.72,"#6a6056"],[1,"#1f2123"]]}),e.createElement(w,{id:"still-hollow",stops:[[0,"#141414"],[.45,"#23211f"],[1,"#5d5347"]]}),e.createElement("radialGradient",{id:"still-ball",cx:"0.33",cy:"0.3",r:"0.75"},e.createElement("stop",{offset:"0",stopColor:"#b3a189"}),e.createElement("stop",{offset:"0.5",stopColor:"#5a534b"}),e.createElement("stop",{offset:"1",stopColor:"#1d1e20"}))),e.createElement("circle",{cy:"-81",r:"15",fill:"none",stroke:"url(#still-lip)",strokeWidth:"10"}),e.createElement("path",{d:"M-12-65C-20-62-26-58-27-50-28-40-39-36-40-24-42 0-44 14-49 30-53 42-60 50-72 58H72C60 50 53 42 49 30 44 14 42 0 40-24 39-36 28-40 27-50 26-58 20-62 12-65Z",fill:"url(#still-bell)"}),e.createElement("path",{d:"M-49 29Q0 9 49 29",fill:"none",stroke:"url(#still-lip)",strokeWidth:"4"}),e.createElement("ellipse",{cy:"67",rx:"86",ry:"21",fill:"url(#still-lip)"}),e.createElement("ellipse",{cy:"69",rx:"77",ry:"15",fill:"url(#still-hollow)"}),e.createElement("path",{d:"M0 58V78",stroke:"#7d7163",strokeWidth:"7"}),e.createElement("circle",{cy:"83",r:"17.5",fill:"url(#still-ball)"})),target:e.createElement(e.Fragment,null,e.createElement("defs",null,e.createElement(w,{id:"still-side",stops:[[0,"#47403a"],[.12,"#2a2725"],[.4,"#17181a"]]})),e.createElement("ellipse",{cx:"-7",cy:"-1",rx:"89",ry:"100",fill:"url(#still-side)"}),e.createElement("ellipse",{cx:"4.6",cy:"1",rx:"84",ry:"98",fill:"#17191b"}),[[80,94,"#33383c"],[61,72,"#1b1d1f"],[41,48,"#33383c"],[21,24,"#17191b"]].map(([o,t,r])=>e.createElement("ellipse",{key:o,cx:"4.6",cy:"1",rx:o,ry:t,fill:r,stroke:"#0f1011",strokeWidth:"1.6"})),e.createElement("path",{d:"M8 0 24-9M24-9 60-25M60-25 80-34",stroke:"#3f4245",strokeLinecap:"round",strokeWidth:"3"}),e.createElement("path",{d:"M25-9 60-25",stroke:"#34373a",strokeLinecap:"round",strokeWidth:"10"}),e.createElement("path",{d:"M25-12 60-28",stroke:"#55585a",strokeLinecap:"round",strokeWidth:"2"}),e.createElement("path",{d:"M78-57 111-71 128-42 80-24Z",fill:"#232527",stroke:"#3b3e40",strokeLinejoin:"round"}),e.createElement("path",{d:"M80-34 111-71 125-66 133-35Z",fill:"#303336",stroke:"#4a4d4f",strokeLinejoin:"round"})),dial:e.createElement(e.Fragment,null,e.createElement("defs",null,e.createElement(w,{id:"still-base",stops:[[0,"#191b1d"],[.7,"#1d1e20"],[.93,"#4a4139"],[1,"#6b5c4e"]]}),e.createElement(w,{id:"still-grip",stops:[[0,"#1c1e20"],[.6,"#26272a"],[.85,"#6f6153"],[1,"#a08c75"]]})),e.createElement("ellipse",{cx:"9",cy:"-8",rx:"106",ry:"109",fill:"url(#still-base)"}),e.createElement("path",{d:"M4-111l6 11H-2Z",fill:"#3c3e41"}),e.createElement("ellipse",{cx:"-3",cy:"0",rx:"90",ry:"92",fill:"none",stroke:"url(#still-grip)",strokeWidth:"7",strokeDasharray:"4.2 1.6"}),e.createElement("ellipse",{cx:"-5",cy:"1",rx:"88",ry:"90",fill:"#1b1d20"}),e.createElement("g",{transform:"translate(-10 3) scale(.93 .96)",stroke:"#70757a"},ze.map(o=>e.createElement("path",{key:o,d:o%5?"M0-82V-70":"M0-82V-62",strokeWidth:o===0?6:o%5?1.6:3.2,transform:`rotate(${o*9})`}))),e.createElement("circle",{cx:"-13",cy:"9",r:"38",fill:"none",stroke:"url(#still-grip)",strokeWidth:"9",strokeDasharray:"15 6"}),e.createElement("circle",{cx:"-13",cy:"9",r:"38",fill:"url(#still-grip)"}),e.createElement("circle",{cx:"-24",cy:"12",r:"38",fill:"none",stroke:"#24262a",strokeWidth:"6",strokeDasharray:"17 9.5"}),e.createElement("circle",{cx:"-24",cy:"12",r:"38",fill:"#222427"}),e.createElement("circle",{cx:"-26",cy:"-12",r:"3",fill:"#73777b"})),plumb:e.createElement(e.Fragment,null,e.createElement("defs",null,e.createElement(w,{id:"still-round",stops:[[0,"#2a2d30"],[.3,"#26292c"],[.72,"#1c1e20"],[.92,"#3d3731"],[1,"#4b433b"]]})),e.createElement("path",{d:"M0-66V-600",stroke:"#6d6964",strokeWidth:"2.6"}),e.createElement("circle",{cy:"-58",r:"7.5",fill:"none",stroke:"#45423e",strokeWidth:"4"}),e.createElement("rect",{x:"-18",y:"-52",width:"36",height:"22",rx:"2",fill:"url(#still-round)"}),Pe.map(o=>e.createElement("path",{key:o,d:`M${-16+o*4}-51V-31`,stroke:o>5?"#5a5046":"#383a3c",strokeWidth:"1.5"})),e.createElement("path",{d:"M-34 9H34L5 97H-5Z",fill:"url(#still-round)"}),e.createElement("rect",{x:"-38",y:"-32",width:"76",height:"43",rx:"2",fill:"url(#still-round)"}),e.createElement("path",{d:"M-37-20.5H37M-37-10.5H37",stroke:"#121314",strokeWidth:"1.6"}),e.createElement("path",{d:"M-37-31H37M-37 1H37",stroke:"#46484a",strokeWidth:"1"}),e.createElement("rect",{x:"-4",y:"96",width:"8",height:"11",rx:"1",fill:"#6d7073"})),lock:e.createElement(e.Fragment,null,e.createElement("defs",null,e.createElement(w,{id:"still-face",down:!0,stops:[[0,"#33302d"],[.16,"#232527"],[1,"#1a1c1e"]]}),e.createElement(w,{id:"still-bow",stops:[[0,"#5b5148"],[.14,"#33363a"],[.8,"#24272a"],[1,"#2f3235"]]})),e.createElement("path",{d:"M-33-6V-52a32.5 32.5 0 0 1 65 0V-10",fill:"none",stroke:"url(#still-bow)",strokeWidth:"20"}),e.createElement("path",{d:"M-68 2q0-12 12-13L52-15q13 0 13 11V77q0 11-12 12L-45 101q-7 1-12-3l-6-6q-5-5-5-11Z",fill:"url(#still-face)"}),e.createElement("path",{d:"M-68 2q0-12 12-13 5 0 5 9V92q0 8 4 9-6 0-10-3l-6-6q-5-5-5-11Z",fill:"#3b3835"}),e.createElement("path",{d:"M-68 9q8 3 17 1L65 3",fill:"none",stroke:"#0f1011",strokeWidth:"2.4"}),e.createElement("path",{d:"M-68 11.500q8 3 17 1L65 5.5",fill:"none",stroke:"#45413d",strokeWidth:"1"}),e.createElement("ellipse",{cx:"12",cy:"47",rx:"24",ry:"27",fill:"#2b2d30",stroke:"#3c3f42"}),e.createElement("path",{d:"M13 31a9 9.5 0 0 1 5 17L18.5 71 8 72 8.5 48A9 9.5 0 0 1 13 31Z",fill:"#0e0f10"})),bricks:e.createElement(e.Fragment,null,[[109,-42],[0,-42],[-109,-42],[56,-2],[-54,-2]].map((o,t)=>e.createElement(be,{key:o.join(),at:o,tone:t>2?["#3c3d3e","#303234","#222427"]:["#313233","#2a2c2e","#1e2023"]})),e.createElement(be,{at:[-8,38],tone:["#515152","#3e4042","#2d3033"],yaw:-.24}))};function ye({tool:o}){return e.createElement("div",{className:L.still,"aria-hidden":"true"},e.createElement("svg",{viewBox:"-200 -200 400 400","aria-hidden":"true"},Ae[o]))}var Ge=[{tool:"bell",title:"We ring early",text:"If something slips, you hear it from us, the same day."},{tool:"target",title:"One aim at a time",text:"Each month has one goal. The rest can wait."},{tool:"plumb",title:"Straight answers",text:"Yes, no, or we will know by Friday."},{tool:"dial",title:"Small turns",text:"Change one thing, look, then change the next."},{tool:"lock",title:"It stays in here",text:"No case study and no name drop, unless you ask for one."},{tool:"bricks",title:"Made to be built on",text:"What we leave behind is plain, written down and easy to add to."}],Be=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,ve=o=>{let t=o.trim().replace("#","");return[0,2,4].map(r=>(Number.parseInt(t.slice(r,r+2),16)/255)**2.2)};function _e(){let o=j(null),t=j(null);return re(()=>{let r=t.current,n=o.current;if(!r||!n)return;let c=Be(),s=[...n.querySelectorAll("[data-tool]")],a=he(),i={x:0,y:0,vx:0,vy:0},p={x:0,y:0},d=null,f=[],y={wall:[0,0,0],glow:[1,1,1],radius:20},g=Math.max(1.5,Math.min(1.75,devicePixelRatio||1)),u=0,k=0,b=0,D=!0,z=!0,P=!1,U="bell",C=new Set,Z=l=>{if(u=0,!d)return;let m=l-(k||l-16),h=Math.min(.034,m/1e3);if(k=l,b=m>30&&m<300?b+1:Math.max(0,b-.5),b>14&&g>.6&&(b=0,g=Math.max(.6,g*.75),d.size(n.clientWidth,n.clientHeight,g),z=!0),c)Object.assign(i,p);else for(let _=0;_<2;_++)i.vx+=((p.x-i.x)*150-i.vx*21)*(h/2),i.vy+=((p.y-i.y)*150-i.vy*21)*(h/2),i.x+=i.vx*h/2,i.y+=i.vy*h/2;let M=Math.hypot(p.x-i.x,p.y-i.y)+Math.hypot(i.vx,i.vy)*.05>.3,v=new Set(C);for(let _ of v){let B=!1;for(let ne=0;ne<4;ne++)B=a[_].step(h/4);B||C.delete(_)}let I=z||M;if(d.draw(f,i,a,y,_=>I||v.has(_.tool)),z=!1,n.dataset.live===void 0){C.clear();return}(M||C.size)&&K()},K=()=>{!u&&D&&!document.hidden&&d&&(u=requestAnimationFrame(Z))},S=()=>{u||(k=0),K()},A=(l,m)=>{c||(a[l].nudge(m),C.add(l),S())},Y=()=>{let l=n.getBoundingClientRect(),m=getComputedStyle(n),h=Number.parseFloat(getComputedStyle(s[0]).borderTopLeftRadius);y={wall:ve(m.getPropertyValue("--sec-tile")),glow:ve(m.getPropertyValue("--sec-lamp")),radius:h},f=s.map(M=>{let v=M.getBoundingClientRect(),I=getComputedStyle(M),_=B=>Number.parseFloat(I.getPropertyValue(B))/100;return{tool:M.dataset.tool,x:v.left-l.left,y:v.top-l.top,w:v.width,h:v.height,dx:(_("--x")-.5)*v.width,dy:(_("--y")-.5)*v.height,unit:_("--size")*Math.min(v.width,v.height*1.25)}}),d?.size(l.width,l.height,g),P||W(),d||Object.assign(i,p),z=!0,cancelAnimationFrame(u),u=0,Z(performance.now())},W=()=>{let l=n.getBoundingClientRect();l.height>innerHeight*1.2?(p.x=l.width*.5,p.y=Math.max(120,Math.min(l.height-120,innerHeight*.46-l.top))):(p.x=l.width*.515,p.y=l.height*.2)},G=l=>{if(l.pointerType==="touch"&&l.type==="pointermove")return;let m=n.getBoundingClientRect();P=l.pointerType!=="touch",p.x=l.clientX-m.left,p.y=l.clientY-m.top,S()},J=()=>{P=!1,W(),S()},$=()=>{if(P||n.clientHeight<=innerHeight*1.2)return;W();let l=f.find(m=>p.y>m.y&&p.y<m.y+m.h&&p.x>m.x);l&&l.tool!==U&&A(l.tool,1),U=l?.tool,S()},X=l=>{if(l.pointerType==="touch")return;let m=l.currentTarget,h=m.getBoundingClientRect();A(m.dataset.tool,l.clientX<h.left+h.width/2?1:-1)},Q=l=>{let m=l.currentTarget;A(m.dataset.tool,1)},R=l=>{let m=l.currentTarget;if(!m.querySelector(":focus-visible"))return;let h=f.find(M=>M.tool===m.dataset.tool);h&&(p.x=h.x+h.w/2+h.dx-h.unit*1.4,p.y=h.y+h.h/2+h.dy-h.unit*1.2,A(h.tool,1))};n.addEventListener("pointermove",G),n.addEventListener("pointerdown",G),n.addEventListener("pointerleave",J),addEventListener("scroll",$,{passive:!0});for(let l of s)l.addEventListener("pointerenter",X),l.addEventListener("click",Q),l.addEventListener("focusin",R);let ee=new ResizeObserver(Y);ee.observe(n);let N=!1;fe(r).then(async l=>{!l||N||(d=l,Y(),!(!await l.drawn()||N)&&(r.dataset.on="",n.dataset.live="",S()))});let te=()=>{d=null,delete n.dataset.live};r.addEventListener("webglcontextlost",te);let oe=new IntersectionObserver(([l])=>{D=l.isIntersecting,D&&S()});return oe.observe(n),document.addEventListener("visibilitychange",S),()=>{N=!0,r.removeEventListener("webglcontextlost",te),cancelAnimationFrame(u),n.removeEventListener("pointermove",G),n.removeEventListener("pointerdown",G),n.removeEventListener("pointerleave",J),removeEventListener("scroll",$);for(let l of s)l.removeEventListener("pointerenter",X),l.removeEventListener("click",Q),l.removeEventListener("focusin",R);ee.disconnect(),oe.disconnect(),document.removeEventListener("visibilitychange",S)}},[]),e.createElement("div",{className:L.grid,ref:o},e.createElement("canvas",{ref:t}),e.createElement("header",{className:L.head},e.createElement("h1",null,"How we work when nobody is looking"),e.createElement("p",null,"Six habits of a small studio. Bring a light.")),Ge.map(r=>e.createElement("article",{key:r.tool,className:L.tile,"data-tool":r.tool},e.createElement(ye,{tool:r.tool}),e.createElement("h2",null,e.createElement("button",{type:"button"},r.title)),e.createElement("p",null,r.text))))}var qe=ce({subsets:["latin"],variable:"--font-tools"});function T(){return e.createElement("main",{className:`${L.root} ${qe.variable}`},e.createElement(_e,null))}var V=o=>typeof o=="function"||o&&typeof o=="object"&&o.$$typeof,ge=void 0,ke=V(T)?T:V(ge)?ge:Object.values(E).find(V),O=document.getElementById("root");O&&ke?ie(O).render(e.createElement(ke)):O&&(O.textContent="Template failed to load.");})();
