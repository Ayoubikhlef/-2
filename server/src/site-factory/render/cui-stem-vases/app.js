(()=>{var zt=Object.defineProperty;var Ct=(c,u)=>{for(var h in u)zt(c,h,{get:u[h],enumerable:!0})};var w=window.React,R=w,We=w.useState,Le=w.useRef,rt=w.useEffect,at=w.useCallback,$t=w.useMemo,jt=w.useLayoutEffect,Yt=w.useContext,Kt=w.createContext,Xt=w.memo,Wt=w.useId,Zt=w.Fragment,Jt=w.useReducer,qt=w.useImperativeHandle,Qt=w.forwardRef,eo=w.useSyncExternalStore,to=w.useTransition,oo=w.useDeferredValue,no=w.useDebugValue,ro=w.createElement,ao=w.cloneElement,so=w.isValidElement,io=w.Children,co=w.StrictMode,lo=w.Suspense,po=w.Profiler,fo=w.startTransition,uo=w.version,mo=w.Component,xo=w.PureComponent,ho=w.lazy;var st=window.ReactDOM,it=st.createRoot,vo=st.hydrateRoot;var Ue={};Ct(Ue,{default:()=>Oe});var ct={};function lt(c){return String(c).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function Lt(c){return c.replace(/_/g," ")}function It(c,u){u=u||{};let h=Lt(c),e="cf-f-"+lt(h),k='"'+h+'", sans-serif',P="";if(u.variable&&(P="cf-v-"+lt(u.variable.replace(/^--/,"")),!ct[P]&&typeof document<"u")){ct[P]=1;let D=document.createElement("style");D.textContent="."+P+"{"+u.variable+":"+k+";}",document.head.appendChild(D)}return{className:e,variable:P,style:{fontFamily:k}}}var pt=c=>It("Jost",c);var Y={root:"i",stage:"t",canvas:"s",nav:"a",brand:"p",links:"o",title:"c",foot:"e",order:"n",handles:"d",handle:"r",hidden:"l"};var ie=[{x:-2.18,z:.1,h:1.25},{x:-1.47,z:-.22,h:2.35},{x:-.78,z:.2,h:1.7},{x:-.06,z:-.3,h:2.95},{x:.62,z:.24,h:1.05},{x:1.32,z:-.1,h:2.05},{x:2.02,z:.18,h:1.45}],te=[{name:"Cornflower",kind:"cornflower",tube:0,length:2.25,lean:-.1,curve:-.12,toward:.12,thick:.017,heads:[{kind:"cornflower",size:.3,face:[-.2,.1,1.1]},{kind:"cornflower",size:.25,face:[.7,.3,.7],branch:{at:.56,up:.5,out:.42,side:.3}},{kind:"cornflower",size:.17,face:[-.7,.8,.3],branch:{at:.48,up:.42,out:.4,side:2.7}},{kind:"leaf",size:.62,face:[0,0,0],branch:{at:.56,up:.03,out:.04,side:2.6}},{kind:"leaf",size:.5,face:[0,0,0],branch:{at:.48,up:.03,out:.04,side:.5}}]},{name:"Tall poppy",kind:"poppy",tube:1,length:2.5,lean:-.06,curve:.34,toward:.16,thick:.019,heads:[{kind:"poppy",size:.5,face:[.3,.35,.95]},{kind:"bud",size:.17,face:[-.7,-2.2,.3],branch:{at:.5,up:.62,out:.44,side:2.9}}]},{name:"Fennel",kind:"fennel",tube:3,length:2.45,lean:.03,curve:.1,toward:.05,thick:.027,heads:[{kind:"fennel",size:.6,face:[.05,1.6,.5]},{kind:"fennel",size:.38,face:[.5,1.4,.5],branch:{at:.53,up:.66,out:.62,side:.25}},{kind:"fennel",size:.3,face:[-.5,1.4,.4],branch:{at:.44,up:.5,out:.52,side:2.9}},{kind:"feather",size:.62,face:[0,0,0],branch:{at:.44,up:.05,out:.06,side:.4}},{kind:"feather",size:.5,face:[0,0,0],branch:{at:.55,up:.05,out:.06,side:2.6}}]},{name:"Short poppy",kind:"poppy",tube:4,length:2.15,lean:.05,curve:-.22,toward:.22,thick:.018,heads:[{kind:"poppy",size:.43,face:[-.35,.25,1]},{kind:"poppy",size:.3,face:[.6,.9,.5],branch:{at:.45,up:.42,out:.42,side:.35}}]},{name:"Late cornflower",kind:"cornflower",tube:6,length:2.45,lean:.1,curve:.2,toward:.1,thick:.017,heads:[{kind:"cornflower",size:.29,face:[.35,.3,1]},{kind:"cornflower",size:.24,face:[-.5,.6,.8],branch:{at:.6,up:.4,out:.4,side:2.6}},{kind:"cornflower",size:.16,face:[.8,.9,.2],branch:{at:.5,up:.46,out:.36,side:.2}},{kind:"leaf",size:.66,face:[0,0,0],branch:{at:.5,up:.03,out:.04,side:2.8}},{kind:"leaf",size:.46,face:[0,0,0],branch:{at:.6,up:.03,out:.04,side:.4}}]}];function Ze(c){let u=c*2654435761;return()=>{u=u+1831565813|0;let h=Math.imul(u^u>>>15,1|u);return h=h+Math.imul(h^h>>>7,61|h)^h,((h^h>>>14)>>>0)/4294967296}}function ft(){let c=[],u=[],h=[],e=0,k=(D,ce,b,N,i,m,r)=>c.push(e,D,ce,b,...N,...i,...m,...r),P=(D,ce,b)=>u.push(e,...D,ce,...b);return te.forEach((D,ce)=>{let b=Ze(ce+3);for(let N of D.heads){e++;let i=N.size;if(N.kind==="poppy"){for(let m=0;m<2;m++)for(let r=0;r<3;r++){let g=.86+b()*.28;k(0,(r+m*.5+(b()-.5)*.22)/3*Math.PI*2,b()*40,[i*(1.02-m*.08),i*(.74+b()*.08),m?.62:.3,m?1.12:.5+b()*.3],[m*.012,.1*i,.17*i,.02],[.8*g,.042*g,.012],[.36,.008,.012])}P([0,i*.13,0],i*.13,[.16,.2,.09]);for(let m=0;m<9;m++){let r=m/9*Math.PI*2;P([Math.cos(r)*i*.075,i*.215,Math.sin(r)*i*.075],i*.026,[.03,.025,.02])}for(let m=0;m<64;m++){let r=b()*Math.PI*2,g=i*(.17+b()*.15),x=i*(.12+b()*.12),d=[Math.cos(r)*g,x,Math.sin(r)*g];P(d,i*.024,m%4?[.022,.018,.03]:[.2,.15,.09]),m%2&&h.push({a:[0,i*.04,0],b:[d[0]*.6,x*.6,d[2]*.6],c:d,r0:i*.006,r1:i*.004,color:[.05,.03,.04],frame:e})}}else if(N.kind==="bud")for(let m=0;m<4;m++)k(2,m/4*Math.PI*2,b()*40,[i*1.9,i*.5,.35,2.7],[0,.008,-.05,0],m===1?[.7,.07,.02]:[.2,.27,.1],[.13,.2,.07]);else if(N.kind==="cornflower"){let m=Math.round(9+i*14);for(let r=0;r<m;r++){let g=.8+b()*.35;k(1,(r+(b()-.5)*.5)/m*Math.PI*2,b()*40,[i*(.94+b()*.22),i*(.25+b()*.06),.75,.12+b()*.34],[i*.1,.05*i,.35*i,i*.06],[.09*g,.15*g,.93*g],[.03,.03,.4])}for(let r=0;r<20;r++)k(1,b()*Math.PI*2,b()*40,[i*(.34+b()*.2),i*.07,1.35,.7+b()*.5],[i*.12,.01,.1*i,i*.03],[.26,.07,.62],[.12,.02,.3]);for(let r=0;r<10;r++)k(2,r/10*Math.PI*2,b()*9,[i*.5,i*.15,-.1,2.1],[-i*.26,0,0,i*.03],[.17,.2,.1],[.1,.15,.07])}else if(N.kind==="fennel"){let m=Math.round(13+i*20);for(let r=0;r<m;r++){let g=r*2.39996,x=Math.sqrt((r+.5)/m)*i,d=i*(.78-.3*(x/i)**2+(b()-.5)*.07),B=[Math.cos(g)*x,d,Math.sin(g)*x];h.push({a:[0,0,0],b:[B[0]*.35,d*.6,B[2]*.35],c:B,r0:.0065,r1:.004,color:[.24,.32,.09],frame:e});for(let ne=0;ne<15;ne++){let le=ne*2.39996+r,pe=Math.sqrt((ne+.5)/15)*i*.155,z=.8+b()*.4;P([B[0]+Math.cos(le)*pe,d+i*.075-pe*.35+b()*.012,B[2]+Math.sin(le)*pe],.0125+b()*.007,ne%5===4?[.4,.43,.06]:[.86*z,.62*z,.045])}}}else if(N.kind==="leaf")k(3,0,b()*40,[i,.05,.95,.25],[0,.01,.02,0],[.24,.33,.2],[.14,.22,.11]);else{for(let m=0;m<46;m++){let r=(m/46)**.9,g=m%2?1:-1,x=i*.36*(1-r*.75)*(.7+b()*.5),d=[r*i*.86,r*i*.62-r*r*i*.28,0];h.push({a:d,b:[d[0]+x*.45,d[1]+x*.3,g*x*.5],c:[d[0]+x*.8,d[1]+x*(.25+b()*.7),g*x*(.6+b()*.6)],r0:.0042,r1:.002,color:[.17,.28,.07],frame:e})}h.push({a:[0,0,0],b:[i*.43,i*.24+i*.07,0],c:[i*.86,i*.34,0],r0:.009,r1:.004,color:[.17,.27,.08],frame:e})}}}),{petals:new Float32Array(c),dots:new Float32Array(u),rods:h,frames:e+1}}var Ge=`
const vec3 KEY = normalize(vec3(-0.62, 0.62, 0.5));
const vec3 RIM = normalize(vec3(0.75, 0.35, -0.62));
vec3 lit(vec3 col, vec3 n, vec3 v, float through) {
  float k = dot(n, KEY);
  float r = dot(n, RIM);
  float front = max(0.0, k * 0.85 + 0.15);
  float back = max(0.0, -k * 0.8 + 0.1) * through;
  vec3 c = col * (vec3(2.5, 2.42, 2.3) * (front + back) + vec3(1.7, 1.85, 2.1) * (max(0.0, r) + max(0.0, -r) * through));
  c += col * mix(vec3(0.14, 0.14, 0.15), vec3(0.3, 0.33, 0.38), n.y * 0.5 + 0.5);
  float edge = pow(1.0 - abs(dot(n, v)), 3.0);
  return c + edge * 0.05 * (0.4 + max(0.0, r));
}
vec3 film(vec3 c) {
  c = c * (1.0 + c * 0.12) / (1.0 + c * 0.72);
  return pow(c, vec3(1.0 / 2.2));
}`,Je=`
uniform mat4 view;
uniform vec3 eye;
uniform mat4 frames[32];`,ut=`#version 300 es
precision highp float;
layout(location=0) in vec2 at;
layout(location=1) in vec4 i0;
layout(location=2) in vec4 i1;
layout(location=3) in vec4 i2;
layout(location=4) in vec3 tipColor;
layout(location=5) in vec3 baseColor;
${Je}
uniform float time;
out vec3 P; out vec3 N; out vec2 uv; out vec3 tint; flat out float kind; flat out float seed;

vec3 surface(float u, float v, float shake) {
  float k = i0.y, sd = i0.w;
  float len = i1.x, wid = i1.y;
  float w;
  float reach = v;
  if (k < 0.5) {
    w = pow(v, 0.62) * (1.0 - 0.16 * v * v);
    reach = v * (1.0 - 0.3 * u * u + 0.045 * sin(u * 7.0 + sd) + 0.022 * sin(u * 23.0 + sd * 3.0));
  } else if (k < 1.5) {
    w = mix(0.14, 1.0, smoothstep(0.3, 1.0, v));
    reach = v * (1.0 - 0.3 * smoothstep(0.55, 1.0, v) * abs(sin(u * 5.4 + 1.57)) - 0.14 * u * u * v);
  } else if (k < 2.5) {
    w = pow(max(0.0, sin(3.14159 * pow(v, 0.75))), 0.7);
  } else {
    w = pow(max(0.0, sin(3.14159 * pow(v * 0.98 + 0.02, 0.6))), 0.8);
  }
  float a = i1.z;
  float bend = i1.w - i1.z + shake * 0.35;
  bend = abs(bend) < 0.001 ? 0.001 : bend;
  float x = len * (sin(a + bend * reach) - sin(a)) / bend;
  float y = len * (cos(a) - cos(a + bend * reach)) / bend;
  float side = u * wid * w;
  float lift = i2.z * u * u * w * w;
  lift += i2.y * reach * reach * (sin(u * 4.2 + sd) + 0.55 * sin(u * 9.0 + sd * 2.3 + v * 5.0) + 0.3 * sin(u * 17.0 - v * 9.0 + sd));
  float g = a + bend * reach;
  return vec3(x - sin(g) * lift + i2.w, y + cos(g) * lift + i2.x, side);
}

void main() {
  mat4 m = frames[int(i0.x)];
  float energy = m[0][3];
  m[0][3] = 0.0;
  float shake = energy * sin(time * 26.0 + i0.w * 5.0) * at.y;
  float u = at.x, v = at.y;
  vec3 p = surface(u, v, shake);
  vec3 du = surface(u + 0.02, v, shake) - surface(u - 0.02, v, shake);
  vec3 dv = surface(u, v + 0.02, shake) - surface(u, max(0.0, v - 0.02), shake);
  float c = cos(i0.z), s = sin(i0.z);
  mat3 turn = mat3(c, 0.0, s, 0.0, 1.0, 0.0, -s, 0.0, c);
  P = (m * vec4(turn * p, 1.0)).xyz;
  N = mat3(m) * (turn * normalize(cross(du, dv) + vec3(0.0, 1e-6, 0.0)));
  uv = at; kind = i0.y; seed = i0.w;
  tint = mix(baseColor, tipColor, smoothstep(0.02, 0.42, v));
  gl_Position = view * vec4(P, 1.0);
}`,dt=`#version 300 es
precision highp float;
in vec3 P; in vec3 N; in vec2 uv; in vec3 tint; flat in float kind; flat in float seed;
uniform vec3 eye;
out vec4 o;
${Ge}
void main() {
  vec3 v = normalize(eye - P);
  vec3 n = normalize(N);
  if (dot(n, v) < 0.0) n = -n;
  vec3 c = tint;
  float through = 0.55;
  if (kind < 0.5) {
    float spread = uv.x * 34.0;
    float vein = sin(spread + sin(uv.y * 9.0 + seed) * 0.8) * 0.5 + 0.5;
    c *= 0.84 + 0.24 * mix(1.0, vein, smoothstep(0.1, 0.5, uv.y));
    c = mix(vec3(0.018, 0.008, 0.02), c, smoothstep(0.1, 0.27, uv.y + 0.05 * abs(uv.x) + 0.02 * sin(uv.x * 11.0 + seed)));
    n = normalize(n + 0.1 * cos(spread) * normalize(dFdx(P) + 1e-6));
    c *= mix(0.3, 1.0, smoothstep(0.05, 0.85, uv.y));
    c += vec3(0.14, 0.03, 0.01) * smoothstep(0.86, 1.0, uv.y);
    through = 0.6;
  } else if (kind < 1.5) {
    c *= 0.8 + 0.3 * cos(uv.x * 9.0);
    c *= mix(0.4, 1.12, smoothstep(0.0, 0.8, uv.y));
  } else if (kind < 2.5) {
    c *= 0.75 + 0.35 * uv.y;
    through = 0.1;
  } else {
    c *= 0.8 + 0.5 * smoothstep(0.12, 0.0, abs(uv.x));
    through = 0.35;
  }
  o = vec4(film(lit(c, n, v, through)), 1.0);
}`,mt=`#version 300 es
precision highp float;
layout(location=0) in float frame;
layout(location=1) in vec3 at;
layout(location=2) in float size;
layout(location=3) in vec3 color;
${Je}
uniform float scale;
out vec3 tint; out vec3 P; flat out float soft;
void main() {
  mat4 m = frames[int(frame)];
  m[0][3] = 0.0;
  P = (m * vec4(at, 1.0)).xyz;
  tint = color;
  gl_Position = view * vec4(P, 1.0);
  float px = size * 2.0 * scale / gl_Position.w;
  gl_PointSize = max(1.5, px);
  soft = 1.0 / max(1.5, px);
}`,xt=`#version 300 es
precision highp float;
in vec3 tint; in vec3 P; flat in float soft;
uniform vec3 eye;
out vec4 o;
${Ge}
void main() {
  vec2 q = gl_PointCoord * 2.0 - 1.0;
  float d = length(q);
  float a = clamp((1.0 - d) / (soft * 2.5), 0.0, 1.0);
  if (a < 0.1) discard;
  vec3 n = normalize(vec3(q.x, -q.y, sqrt(max(0.05, 1.0 - d * d))));
  o = vec4(film(lit(tint, n, normalize(eye - P), 0.2)), a);
}`,ht=`#version 300 es
precision highp float;
layout(location=0) in vec3 at;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 color;
layout(location=3) in float frame;
${Je}
out vec3 P; out vec3 N; out vec3 tint;
void main() {
  mat4 m = frames[int(frame)];
  m[0][3] = 0.0;
  P = (m * vec4(at, 1.0)).xyz;
  N = mat3(m) * normal;
  tint = color;
  gl_Position = view * vec4(P, 1.0);
}`,bt=`#version 300 es
precision highp float;
in vec3 P; in vec3 N; in vec3 tint;
uniform vec3 eye;
out vec4 o;
${Ge}
void main() {
  o = vec4(film(lit(tint, normalize(N), normalize(eye - P), 0.15)), 1.0);
}`,vt=`
uniform vec3 tubes[7];
uniform float radius;
uniform vec3 floorColor;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float box(float a, float mid, float wide, float soft) {
  return smoothstep(wide + soft, wide, abs(a - mid));
}
// The room as the steel sees it: a tall window left, a thin strip right, dark walls.
vec3 room(vec3 p, vec3 r) {
  float a = atan(r.x, r.z);
  float c = 0.018;
  c += 1.45 * box(a, -1.02, 0.2, 0.2);
  c += 0.5 * box(a, -1.62, 0.1, 0.1);
  c += 1.05 * box(a, 1.32, 0.05, 0.07);
  c += 0.1 * box(a, 0.55, 0.3, 0.5);
  c += 0.32 * smoothstep(2.0, 3.1, abs(a));
  vec3 col = vec3(c) * vec3(0.98, 1.0, 1.03);
  if (r.y < 0.0) {
    float t = p.y / max(0.02, -r.y);
    float z = p.z + r.z * t;
    vec3 ground = floorColor * mix(0.9, 0.08, smoothstep(-0.5, -9.0, z)) * mix(1.0, 0.12, smoothstep(1.0, 9.0, z));
    col = mix(col, ground + col * 0.35, 0.92 * exp(-t * 0.2));
  }
  return col;
}
// The nearest tube along a ray, seen from above as circles.
int meet(vec3 p, vec3 r, int self, out float dist, out float cover) {
  dist = 1e5;
  cover = 0.0;
  int hit = -1;
  float l = dot(r.xz, r.xz);
  for (int i = 0; i < 7; i++) {
    if (i == self) continue;
    vec2 d = p.xz - tubes[i].xy;
    float b = dot(d, r.xz);
    float q = b * b - l * (dot(d, d) - radius * radius);
    if (q < 0.0) continue;
    float t = (-b - sqrt(q)) / l;
    float y = p.y + r.y * t;
    if (t > 0.001 && t < dist && y < tubes[i].z && y > 0.0) {
      dist = t;
      hit = i;
      cover = smoothstep(0.0, 0.12, q / (l * radius * radius)) * smoothstep(0.0, 0.16, tubes[i].z - y);
    }
  }
  return hit;
}`,_t=`#version 300 es
precision highp float;
layout(location=0) in vec4 at;
uniform mat4 view;
uniform vec3 tubes[7];
uniform float radius;
out vec3 P; out vec3 N; flat out int id; flat out float part;
void main() {
  id = gl_InstanceID;
  vec3 t = tubes[id];
  float r = at.z > 1.5 ? radius * 0.93 : radius;
  P = vec3(t.x + cos(at.x) * r, at.y * t.z, t.y + sin(at.x) * r);
  part = at.w;
  N = part < 0.5 ? vec3(cos(at.x), 0.0, sin(at.x)) : part < 1.5 ? vec3(0.0, 1.0, 0.0) : -vec3(cos(at.x), 0.0, sin(at.x));
  gl_Position = view * vec4(P, 1.0);
}`,yt=`#version 300 es
precision highp float;
in vec3 P; in vec3 N; flat in int id; flat in float part;
uniform vec3 eye;
uniform mat4 view;
uniform sampler2D flowers;
uniform float glow[7];
out vec4 o;
${Ge}
${vt}
void main() {
  vec3 v = normalize(P - eye);
  vec3 n = normalize(N);
  float top = tubes[id].z;
  float lift = glow[id];
  if (part > 1.5) {
    float down = top - P.y;
    vec3 r = reflect(v, n);
    float c = 0.22 * exp(-down * 6.0) * (0.3 + 0.7 * box(atan(n.x, -n.z), 0.7, 0.3, 0.5)) + 0.006;
    o = vec4(film(vec3(c) + lift * 0.5 * exp(-down * 9.0)), 1.0);
    return;
  }
  if (part > 0.5) {
    float a = atan(P.x - tubes[id].x, P.z - tubes[id].y);
    float c = 0.42 + 0.9 * box(a, -1.0, 0.5, 0.7) + 0.4 * box(a, 1.9, 0.2, 0.6);
    o = vec4(film(vec3(c) * (1.0 + lift * 1.6)), 1.0);
    return;
  }
  // Fine marks of the polishing cloth, round the tube.
  float grain = hash(vec2(floor(P.y * 240.0), float(id))) - 0.5;
  n = normalize(n + vec3(0.0, grain * 0.012, 0.0));
  vec3 r = reflect(v, n);
  float t, cover;
  int other = meet(P, r, id, t, cover);
  vec3 c = room(P, r);
  if (other >= 0) {
    vec3 q = P + r * t;
    vec3 m = vec3((q.xz - tubes[other].xy) / radius, 0.0).xzy;
    c = mix(c, room(q, reflect(r, m)) * 0.6, cover);
  }

  // Flowers beside the tube, squeezed by its curve.
  float go = 0.75;
  vec4 at = view * vec4(P + r * go, 1.0);
  vec2 uv = at.xy / at.w * 0.5 + 0.5;
  vec4 f = textureLod(flowers, uv, 0.8) * 0.5 + textureLod(flowers, uv + vec2(0.0, 0.006), 1.6) * 0.25 + textureLod(flowers, uv - vec2(0.0, 0.006), 1.6) * 0.25;
  c = mix(c, pow(f.rgb / max(f.a, 0.001), vec3(2.2)) * 0.85, f.a * 0.92);

  float side = 1.0 - abs(dot(n, v));
  c *= vec3(0.93, 0.95, 0.985) * mix(0.86, 1.0, side);
  c *= 1.0 - 0.55 * exp(-P.y * 9.0);
  // The rolled edge catches light all the way round.
  c += 0.55 * smoothstep(0.022, 0.0, top - P.y) * (0.35 + 0.65 * box(atan(n.x, n.z), -0.9, 0.6, 0.6)) + lift * 0.35 * exp(-(top - P.y) * 7.0);
  o = vec4(film(c * 1.25) + (hash(gl_FragCoord.xy) - 0.5) * 0.008, 1.0);
}`,gt=`#version 300 es
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  gl_Position = vec4(p, 1.0, 1.0);
}`,St=`#version 300 es
precision highp float;
uniform vec2 size;
uniform vec3 eye;
uniform vec3 right;
uniform vec3 up;
uniform vec3 ahead;
out vec4 o;
${Ge}
${vt}
void main() {
  vec2 q = gl_FragCoord.xy / size * 2.0 - 1.0;
  vec3 d = normalize(ahead + right * q.x + up * q.y);
  vec3 c = vec3(0.0012);
  if (d.y < -0.001) {
    float t = eye.y / -d.y;
    vec3 p = eye + d * t;
    float far = smoothstep(4.2, -6.5, p.z);
    c = floorColor * mix(1.3, 0.0012, pow(far, 0.66));
    c *= 1.0 - 0.22 * smoothstep(2.0, 9.0, length(p.xz - vec2(-1.0, 1.0)));
    float open = 1.0;
    for (int i = 0; i < 7; i++) {
      vec2 to = p.xz - tubes[i].xy;
      float near = max(0.0, length(to) - radius);
      open *= 1.0 - 0.62 * exp(-near * 7.0) * step(0.0, near);
      open *= 1.0 - 0.25 * exp(-near * 1.7);
      vec2 dir = normalize(vec2(0.86, -0.5));
      float along = clamp(dot(to, dir), 0.0, tubes[i].z * 1.15);
      float off = length(to - dir * along);
      float soft = 0.08 + along * 0.3;
      open *= 1.0 - 0.5 * smoothstep(radius + soft, radius - soft, off) * (1.0 - along / (tubes[i].z * 1.3));
    }
    c *= open;
    // A waxed floor: the feet of the tubes stand in it, upside down.
    vec3 r = vec3(d.x, -d.y, d.z);
    float reach, cover;
    int hit = meet(p + vec3(0.0, 0.001, 0.0), r, -1, reach, cover);
    if (hit >= 0) {
      vec3 s = p + r * reach;
      vec3 n = vec3((s.x - tubes[hit].x) / radius, 0.0, (s.z - tubes[hit].y) / radius);
      c = mix(c, room(s, reflect(r, n)), 0.34 * cover * exp(-s.y * 2.3));
    }
  }
  o = vec4(film(max(c, vec3(0.0012))) + (hash(gl_FragCoord.xy) - 0.5) * 0.008, 1.0);
}`;var S=(c,u,h=1)=>[c[0]+u[0]*h,c[1]+u[1]*h,c[2]+u[2]*h],oe=c=>{let u=Math.hypot(...c)||1;return[c[0]/u,c[1]/u,c[2]/u]},Pe=(c,u)=>[c[1]*u[2]-c[2]*u[1],c[2]*u[0]-c[0]*u[2],c[0]*u[1]-c[1]*u[0]],Fe=(c,u)=>c[0]*u[0]+c[1]*u[1]+c[2]*u[2],xe=(c,u,h)=>Math.min(h,Math.max(u,c)),wt=(c,u,h,e)=>{let k=1-e;return[0,1,2].map(P=>k*k*c[P]+2*k*e*u[P]+e*e*h[P])};function Et(c,u,h){let e=c.getContext("webgl2",{antialias:!0,alpha:!1,powerPreference:"high-performance"});if(!e)return null;let k=(o,n)=>{let a=e.createProgram();for(let[p,s]of[[e.VERTEX_SHADER,o],[e.FRAGMENT_SHADER,n]]){let t=e.createShader(p);t&&(e.shaderSource(t,s),e.compileShader(t),e.getShaderParameter(t,e.COMPILE_STATUS)||console.error(e.getShaderInfoLog(t)),e.attachShader(a,t))}e.linkProgram(a);let l=new Map;return{use:()=>e.useProgram(a),at:p=>(l.has(p)||l.set(p,e.getUniformLocation(a,p)),l.get(p)??null)}},P=k(ut,dt),D=k(mt,xt),ce=k(ht,bt),b=k(_t,yt),N=k(gt,St),i=(o,n=e.ARRAY_BUFFER,a=e.STATIC_DRAW)=>{let l=e.createBuffer();return e.bindBuffer(n,l),e.bufferData(n,o,a),l},m=(o,n,a)=>{let l=o.reduce((s,t)=>s+t,0)*4,p=0;o.forEach((s,t)=>{e.enableVertexAttribArray(n+t),e.vertexAttribPointer(n+t,s,e.FLOAT,!1,l,p),a&&e.vertexAttribDivisor(n+t,a),p+=s*4})},r=ft(),g=e.createVertexArray();e.bindVertexArray(g);let x=12,d=14,B=[];for(let o=0;o<d;o++)for(let n=0;n<x;n++)for(let[a,l]of[[0,0],[1,0],[0,1],[1,0],[1,1],[0,1]])B.push((n+a)/x*2-1,(o+l)/d);i(new Float32Array(B)),m([2],0,0),i(r.petals),m([4,4,4,3,3],1,1);let ne=r.petals.length/18,le=e.createVertexArray();e.bindVertexArray(le),i(r.dots),m([1,3,1,3],0,0);let pe=r.dots.length/8,z=6,re=(o,n,a,l,p,s)=>{let t=[0,0,1];n.forEach((y,V)=>{let A=oe(S(n[Math.min(n.length-1,V+1)],n[Math.max(0,V-1)],-1));t=oe(S(t,A,-Fe(t,A)));let q=Pe(A,t),X=V/(n.length-1),E=a+(l-a)*X;for(let C=0;C<z;C++){let L=C/z*Math.PI*2,O=S([t[0]*Math.cos(L),t[1]*Math.cos(L),t[2]*Math.cos(L)],q,Math.sin(L));o.push(...S(y,O,E),...O,...p,s)}})},ge=o=>{let n=[],a=0;for(let l of o){for(let p=0;p<l-1;p++)for(let s=0;s<z;s++){let t=a+p*z+s,y=a+p*z+(s+1)%z;n.push(t,y,t+z,y,y+z,t+z)}a+=l*z}return new Uint16Array(n)},ve=[3,3,3,1],Re=e.createVertexArray();e.bindVertexArray(Re);let Ie=[];for(let o of r.rods)re(Ie,[0,.2,.4,.6,.8,1].map(n=>wt(o.a,o.b,o.c,n)),o.r0,o.r1,o.color,o.frame);i(new Float32Array(Ie)),m(ve,0,0);let Q=ge(r.rods.map(()=>6));i(Q,e.ELEMENT_ARRAY_BUFFER);let Ve=3,Se=11*Ve+1,we=10,De=e.createVertexArray();e.bindVertexArray(De);let Ne=te.flatMap(o=>[Se,...o.heads.filter(n=>n.branch).map(()=>we)]),He=i(new Float32Array(Ne.reduce((o,n)=>o+n,0)*z*10),e.ARRAY_BUFFER,e.DYNAMIC_DRAW);m(ve,0,0);let Ee=ge(Ne);i(Ee,e.ELEMENT_ARRAY_BUFFER);let Be=e.createVertexArray();e.bindVertexArray(Be);let Me=[],_=96;for(let[o,n,a,l,p]of[[0,1,1,1,0],[1,1,1,2,1],[1,2,0,2,2]])for(let s=0;s<_;s++){let t=s/_*Math.PI*2,y=(s+1)/_*Math.PI*2;Me.push(t,o,n,p,y,o,n,p,t,a,l,p),Me.push(y,o,n,p,y,a,l,p,t,a,l,p)}i(new Float32Array(Me)),m([4],0,0);let F=e.createVertexArray();e.bindVertexArray(null);let G=e.createTexture(),H=e.createRenderbuffer(),fe=e.createFramebuffer(),ke=1,_e=1,Te=1,ze=1,ue=[0,3,14],Ae=[1,0,0],Ce=[0,1,0],he=[0,0,-1],de=.2,me=new Float32Array(16),Ft=(o,n,a)=>{Te=o,ze=n,c.width=Math.round(o*a),c.height=Math.round(n*a);let l=o/n,p=l>1,s=Math.max(p?6.15:6.9,(p?6.6:5.75)/l),t=p?.875:xe(.6+l*.28,.7,.82);de=Math.tan(13*Math.PI/180);let y=s/2/de,V=[p?-xe((l-1)*1.05,0,.62):-.08,s*(t-.5),0];ue=[V[0],V[1]+y*.135,y],he=oe(S(V,ue,-1)),Ae=oe(Pe(he,[0,1,0])),Ce=Pe(Ae,he);let A=1,q=60,X=1/(de*l),E=1/de,C=(q+A)/(A-q),L=2*q*A/(A-q),O=-Fe(Ae,ue),ee=-Fe(Ce,ue),$=Fe(he,ue);for(let v=0;v<3;v++)me[v*4]=Ae[v]*X,me[v*4+1]=Ce[v]*E,me[v*4+2]=-he[v]*C,me[v*4+3]=he[v];me[12]=O*X,me[13]=ee*E,me[14]=$*C+L,me[15]=-$,ke=Math.max(2,c.width>>1),_e=Math.max(2,c.height>>1),e.bindTexture(e.TEXTURE_2D,G),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,ke,_e,0,e.RGBA,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindRenderbuffer(e.RENDERBUFFER,H),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT24,ke,_e),e.bindFramebuffer(e.FRAMEBUFFER,fe),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,G,0),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,H),e.bindFramebuffer(e.FRAMEBUFFER,null)},Qe=o=>{let n=S(o,ue,-1),a=Fe(n,he)*de;return[(Fe(n,Ae)/(a*(Te/ze))*.5+.5)*Te,(.5-Fe(n,Ce)/a*.5)*ze]},$e=(o,n,a)=>{let l=S(S(he,Ae,(o/Te*2-1)*de*(Te/ze)),Ce,(1-n/ze*2)*de);return S(ue,l,(a-ue[2])/l[2])},K=te.map((o,n)=>{let a=Ze(n+31),l=new Float32Array(12),p=new Float32Array(12);for(let s=1;s<12;s++){let t=s/11;l[s]=o.curve/11*2*t+(a()-.5)*.05,p[s]=o.toward/11*2*t+(a()-.5)*.03}return{tube:o.tube,base:[0,0,0],lean:0,bend:new Float32Array(24),speed:new Float32Array(24),tip:new Float32Array(o.heads.length*2),tipSpeed:new Float32Array(o.heads.length*2),rest:l,restZ:p,points:Array.from({length:12},()=>[0,0,0]),shake:new Float32Array(o.heads.length),last:[0,0,0],pace:[0,0,0],held:!1,free:!1,drop:!1}}),et=o=>{let n=K[o],a=ie[n.tube],l=K.map((t,y)=>y).filter(t=>K[t].tube===n.tube&&!K[t].held),p=l.includes(o)?l.indexOf(o)-(l.length-1)/2:0,s=Math.min(.8,a.h*.8);return{tube:a,home:[a.x+p*.13,a.h-s,a.z+(p?.06*(o%3):0)],lean:te[o].lean+p*.26-(p?a.x*.05:0)}},tt=(o,n)=>{let a=te[n].length/11,l=o.lean,p=0;o.points[0]=[...o.base];for(let s=1;s<12;s++)l+=o.bend[s],p+=o.bend[12+s],o.points[s]=S(o.points[s-1],oe([Math.sin(l),Math.cos(l)*Math.cos(p),Math.sin(p)]),a)};K.forEach((o,n)=>{let{home:a,lean:l}=et(n);o.base=a,o.last=[...a],o.lean=l,o.bend.set(o.rest),o.bend.set(o.restZ,12),tt(o,n)});let T={x:0,y:0,vx:0,vy:0,on:!1,stem:-1,joint:0,off:[0,0,0]},Ke=-1,je=new Float32Array(ie.length),ot=o=>{let n=0;return ie.forEach((a,l)=>{Math.abs(a.x-o)<Math.abs(ie[n].x-o)&&(n=l)}),n},Rt=(o,n)=>{let a=0,l=$e(T.x,T.y,.15),p=Math.hypot(...S($e(T.x+1,T.y,.15),l,-1)),s=[xe(T.vx*p,-9,9),xe(-T.vy*p,-9,9),0];return Ke=-1,K.forEach((t,y)=>{let V=te[y],{home:A,lean:q,tube:X}=et(y),E=[...A],C=13;if(t.held){C=24;let v=S(t.points[T.joint],t.base,-1),f=S(S($e(T.x,T.y,t.base[2]),T.off),v,-1);if(t.free||(E[1]=Math.max(A[1],f[1]),(f[1]>X.h-.05||Math.abs(f[0]-A[0])>.14)&&(t.free=!0)),t.free){let W=t.base[2]>.6,U=xe((t.base[1]-X.h+.3)/.3,0,1);E[0]=W?f[0]:A[0]+(f[0]-A[0])*U,E[1]=W?f[1]:Math.max(f[1],X.h+.12),E[2]=W||U>.95?.8:A[2],Ke=ot(t.base[0])}}else if(t.drop){let v=Math.hypot(t.base[0]-A[0],t.base[2]-A[2]),f=t.base[1]>X.h-.04;v>.05?(E[1]=X.h+.14,f||(E[0]=t.base[0],E[2]=t.base[2])):t.base[1]<A[1]+.01&&(t.drop=!1)}let L=n?1:1-Math.exp(-o*C);n&&!t.held&&(t.drop=!1),t.base=n&&!t.held?[...A]:S(t.base,S(E,t.base,-1),L),t.lean+=((t.held?V.lean*.4:q)-t.lean)*(n?1:1-Math.exp(-o*7));let O=S(t.base,t.last,-1).map(v=>v/o),ee=S(O,t.pace,-1).map(v=>xe(v/o,-70,70));if(t.pace=O,t.last=[...t.base],a+=Math.hypot(...O),n)t.bend.set(t.rest),t.bend.set(t.restZ,12),t.tip.fill(0),t.shake.fill(0);else{let v=t.points.map((f,W)=>{let U=W/11,Z=[-ee[0]*.05*U,-ee[1]*.02*U,-ee[2]*.03*U];if(T.on&&!t.held&&(t.held||f[1]>X.h-.1)){let ae=f[0]-l[0],I=f[1]-l[1],se=Math.exp(-(ae*ae+I*I)/.22);Z[0]+=se*(s[0]*1.15+Math.sign(ae||1)*1.1),Z[1]+=se*s[1]*.5,Z[2]-=se*(.5+Math.hypot(...s)*.28)}return Z});for(let f=1;f<12;f++){let W=0,U=0;for(let J=f;J<12;J++){let ye=S(t.points[J],t.points[f-1],-1);W+=ye[1]*v[J][0]-ye[0]*v[J][1],U+=ye[1]*v[J][2]-ye[2]*v[J][1]}let Z=!t.held&&t.points[f][1]<X.h-.02,ae=f/11,I=Z?900:170-70*ae,se=Z?40:3.4;for(let[J,ye,be]of[[0,W,t.rest],[12,U,t.restZ]]){let j=J+f,Vt=(t.bend[j-1]-(f>1?be[f-1]:t.bend[j-1]))*24,Tt=-(t.bend[j]-be[f])*I-t.speed[j]*se+(Z?0:ye*1.5+Vt);t.speed[j]=xe(t.speed[j]+Tt*o,-7,7),t.bend[j]=xe(t.bend[j]+t.speed[j]*o,be[f]-.24,be[f]+.24),a+=Math.abs(t.speed[j])*.2}}}let $=t.points.map(v=>v);tt(t,y),V.heads.forEach((v,f)=>{let W=v.branch?Math.round(v.branch.at*11):11,U=S(t.points[W],$[W],-1);for(let ae of[0,1]){let I=f*2+ae,se=U[ae*2]/o,J=-t.tip[I]*95-t.tipSpeed[I]*4.2-se*16;t.tipSpeed[I]=xe(t.tipSpeed[I]+J*o,-6,6),t.tip[I]=n?0:xe(t.tip[I]+t.tipSpeed[I]*o,-.6,.6),a+=Math.abs(t.tipSpeed[I])*.15}let Z=Math.min(1,Math.hypot(...U)/o/2.6);t.shake[f]+=(Z-t.shake[f])*(Z>t.shake[f]?.2:1-Math.exp(-o*2.6)),n&&(t.shake[f]=0),a+=t.shake[f]*.4})}),je.forEach((t,y)=>{let V=y===Ke?1:0;je[y]=t+(V-t)*(n?1:1-Math.exp(-o*12)),Math.abs(V-je[y])>.01&&(a+=.2)}),a},nt=new Float32Array(512),Xe=(o,n,a,l,p,s)=>nt.set([...n,s,...a,0,...l,0,...p,1],o*16);return{size:Ft,step:Rt,draw:o=>{let n=[];Xe(0,[1,0,0],[0,1,0],[0,0,1],[0,0,0],0);let a=0;K.forEach((s,t)=>{let y=te[t],V=[];for(let E=0;E<11;E++){let[C,L,O,ee]=[s.points[Math.max(0,E-1)],s.points[E],s.points[E+1],s.points[Math.min(11,E+2)]];for(let $=0;$<Ve;$++){let v=$/Ve;V.push([0,1,2].map(f=>L[f]+.5*v*(O[f]-C[f]+v*(2*C[f]-5*L[f]+4*O[f]-ee[f]+v*(3*(L[f]-O[f])+ee[f]-C[f])))))}}V.push([...s.points[11]]);let A=y.kind==="fennel"?[.14,.23,.06]:y.kind==="poppy"?[.14,.2,.08]:[.14,.21,.12];re(n,V,y.thick,y.thick*.62,A,0),y.heads.forEach((E,C)=>{a++;let L=s.tip[C*2],O=s.tip[C*2+1],ee=E.branch?Math.round(E.branch.at*(Se-1)):Se-1,$=V[ee],v=oe(S(V[Math.min(Se-1,ee+1)],V[ee-1],-1));if(E.branch){let{up:U,out:Z,side:ae}=E.branch,I=[Math.cos(ae),0,Math.sin(ae)],se=S(S(S($,v,U),I,Z),[L,-Math.abs(L)*.2,O],U),J=S(S($,v,U*.35),I,Z*.75),ye=Array.from({length:we},(be,j)=>wt($,J,se,j/(we-1)));if(re(n,ye,y.thick*.72,y.thick*.5,A,0),E.kind==="leaf"||E.kind==="feather"){let be=oe(S(I,[L,0,O],.6)),j=oe(Pe(be,[0,1,0]));Xe(a,be,oe(S(Pe(j,be),v,.5)),j,$,s.shake[C]);return}$=se,v=oe(S(se,J,-1))}let f=oe(S(S(v,E.face),[L*1.4,0,O*1.4])),W=oe(Pe(f,Math.abs(f[2])>.9?[0,1,0]:[0,0,1]));Xe(a,W,f,Pe(W,f),$,s.shake[C])});let[q,X]=Qe(s.points[Math.round(12*.62)]);h(t,q,X)}),e.bindBuffer(e.ARRAY_BUFFER,He),e.bufferSubData(e.ARRAY_BUFFER,0,new Float32Array(n));let l=s=>{for(let t of[P,D,ce])t.use(),e.uniformMatrix4fv(t.at("view"),!1,me),e.uniformMatrix4fv(t.at("frames[0]"),!1,nt),e.uniform3fv(t.at("eye"),ue),e.uniform1f(t.at("time"),o%100),e.uniform1f(t.at("scale"),s/2/de);ce.use(),e.bindVertexArray(De),e.drawElements(e.TRIANGLES,Ee.length,e.UNSIGNED_SHORT,0),e.bindVertexArray(Re),e.drawElements(e.TRIANGLES,Q.length,e.UNSIGNED_SHORT,0),P.use(),e.bindVertexArray(g),e.drawArraysInstanced(e.TRIANGLES,0,x*d*6,ne),D.use(),e.bindVertexArray(le),e.drawArrays(e.POINTS,0,pe)},p=s=>{s.use(),e.uniform3fv(s.at("tubes[0]"),new Float32Array(ie.flatMap(t=>[t.x,t.z,t.h]))),e.uniform1f(s.at("radius"),.3),e.uniform3fv(s.at("floorColor"),u),e.uniform3fv(s.at("eye"),ue)};e.enable(e.DEPTH_TEST),e.depthFunc(e.LEQUAL),e.bindFramebuffer(e.FRAMEBUFFER,fe),e.viewport(0,0,ke,_e),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),l(_e),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindTexture(e.TEXTURE_2D,G),e.generateMipmap(e.TEXTURE_2D),e.viewport(0,0,c.width,c.height),e.clear(e.DEPTH_BUFFER_BIT),e.depthMask(!1),p(N),e.uniform2f(N.at("size"),c.width,c.height),e.uniform3fv(N.at("right"),Ae.map(s=>s*de*(Te/ze))),e.uniform3fv(N.at("up"),Ce.map(s=>s*de)),e.uniform3fv(N.at("ahead"),he),e.bindVertexArray(F),e.drawArrays(e.TRIANGLES,0,3),e.depthMask(!0),p(b),e.uniformMatrix4fv(b.at("view"),!1,me),e.uniform1fv(b.at("glow[0]"),je),e.bindVertexArray(Be),e.drawArraysInstanced(e.TRIANGLES,0,Me.length/4,ie.length),e.enable(e.SAMPLE_ALPHA_TO_COVERAGE),l(c.height),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.bindVertexArray(null)},hand:T,tubeOf:o=>K[o].tube,find(o,n,a){let l={stem:-1,joint:0,d:a};return K.forEach((p,s)=>{p.points.forEach((t,y)=>{if(t[1]<ie[p.tube].h-.05)return;let[V,A]=Qe(t),q=Math.hypot(V-o,A-n)*(y>9?.6:1);q<l.d&&(l={stem:s,joint:y,d:q})})}),l},grab(o,n){let a=K[o];T.stem=o,T.joint=n,T.off=S(a.points[n],$e(T.x,T.y,a.base[2]),-1),a.held=!0,a.free=!1,a.drop=!1},release(){if(T.stem<0)return-1;let o=K[T.stem];return o.free&&(o.tube=ot(o.base[0]),o.drop=!0),o.held=!1,T.stem=-1,o.tube},send(o,n){K[o].tube=n,K[o].drop=!0},breathe(){K.forEach((o,n)=>{for(let a=4;a<12;a++)o.speed[a]+=.35+.1*(n%3)})},free:()=>e.getExtension("WEBGL_lose_context")?.loseContext()}}var Mt=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;function Gt(c,u){let h=document.createElement("canvas").getContext("2d");if(!h)return[.6,.6,.6];h.fillStyle=getComputedStyle(c).getPropertyValue(u).trim(),h.fillRect(0,0,1,1);let[e,k,P]=h.getImageData(0,0,1,1).data;return[e,k,P].map(D=>(D/255)**2.2)}function kt({children:c}){let u=Le(null),h=Le(null),e=Le([]),k=Le(null),P=Le(()=>{}),[D,ce]=We(te.map(r=>r.tube)),[b,N]=We(""),i=at((r,g)=>{ce(x=>x.map((d,B)=>B===r?g:d)),N(`${te[r].name} stands in tube ${g+1}`)},[]);rt(()=>{let r=u.current,g=h.current;if(!r||!g)return;let x=Et(g,Gt(r,"--sec-floor"),(_,F,G)=>{let H=e.current[_];H&&(H.style.transform=`translate(${F.toFixed(1)}px, ${G.toFixed(1)}px) translate(-50%, -50%)`)});if(k.current=x,!x)return;let{hand:d}=x,B=0,ne=0,le=0,pe=!0,z=Math.min(2,(devicePixelRatio||1)*1.5),re=z,ge=_=>x.size(r.clientWidth,r.clientHeight,_),ve=0,Re=!1,Ie=_=>{let F=Math.min(.05,(_-ne)/1e3||.016);ne=_;let G=Mt(),H=Math.max(1,Math.round(F/.0056)),fe=0;for(let _e=0;_e<H;_e++)fe=Math.max(fe,x.step(F/H,G));let ke=Math.exp(-F*14);d.vx*=ke,d.vy*=ke,x.draw(_/1e3),ve=F>.028?ve+1:Math.max(0,ve-1),ve>24&&re>1&&(re=Math.max(1,re*.75),ve=0,ge(re)),le=fe<.06&&d.stem<0?le+1:0,B=le<20&&pe&&!document.hidden?requestAnimationFrame(Ie):0,!B&&re<z&&(ge(z),x.draw(_/1e3),Re=!0)},Q=()=>{le=0,!(B||!pe||document.hidden)&&(Re&&ge(re),Re=!1,ne=performance.now(),B=requestAnimationFrame(Ie))};P.current=Q;let Ve=new ResizeObserver(()=>{ge(re),x.draw(performance.now()/1e3),Q()});Ve.observe(r);let Se=new IntersectionObserver(([_])=>{pe=_.isIntersecting,pe&&Q()});Se.observe(r),document.addEventListener("visibilitychange",Q),Mt()||x.breathe();let we=_=>{let F=r.getBoundingClientRect();return[_.clientX-F.left,_.clientY-F.top]},De=0,Ne=_=>{let[F,G]=we(_),H=performance.now(),fe=Math.max(.006,(H-De)/1e3);d.on&&fe<.12&&(d.vx+=((F-d.x)/fe-d.vx)*.5,d.vy+=((G-d.y)/fe-d.vy)*.5),De=H,d.x=F,d.y=G,d.on=!0,d.stem<0&&_.pointerType==="mouse"&&(r.dataset.over=String(!_.target.closest("a")&&x.find(F,G,26).stem>=0)),Q()},He=_=>{if(_.button||_.target.closest("a"))return;let[F,G]=we(_);d.x=F,d.y=G;let H=x.find(F,G,_.pointerType==="mouse"?28:40);H.stem<0||(_.preventDefault(),r.setPointerCapture(_.pointerId),x.grab(H.stem,H.joint),r.dataset.held="true",Q())},Ee=_=>{let F=d.stem;r.dataset.held="false",F>=0&&i(F,x.release()),_.pointerType!=="mouse"&&(d.on=!1),Q()},Be=()=>{d.stem<0&&(d.on=!1),Q()},Me=_=>{let[F,G]=we(_.touches[0]);!_.target.closest("a")&&x.find(F,G,40).stem>=0&&_.preventDefault()};return r.addEventListener("pointermove",Ne),r.addEventListener("pointerdown",He),r.addEventListener("pointerup",Ee),r.addEventListener("pointercancel",Ee),r.addEventListener("pointerleave",Be),r.addEventListener("touchstart",Me,{passive:!1}),()=>{cancelAnimationFrame(B),Ve.disconnect(),Se.disconnect(),document.removeEventListener("visibilitychange",Q),r.removeEventListener("pointermove",Ne),r.removeEventListener("pointerdown",He),r.removeEventListener("pointerup",Ee),r.removeEventListener("pointercancel",Ee),r.removeEventListener("pointerleave",Be),r.removeEventListener("touchstart",Me),P.current=()=>{},k.current=null}},[i]);let m=(r,g)=>{let x={ArrowLeft:-1,ArrowRight:1}[r.key];if(!x||!k.current)return;r.preventDefault();let d=Math.min(ie.length-1,Math.max(0,D[g]+x));k.current.send(g,d),i(g,d),P.current()};return R.createElement("div",{ref:u,className:Y.stage},R.createElement("canvas",{ref:h,className:Y.canvas}),c,R.createElement("fieldset",{className:Y.handles},R.createElement("legend",{className:Y.hidden},"The stems. Left and right arrow keys move one to the next tube."),te.map((r,g)=>R.createElement("button",{key:r.name,ref:x=>{e.current[g]=x},type:"button",className:Y.handle,"aria-label":`${r.name}, in tube ${D[g]+1} of ${ie.length}`,onKeyDown:x=>m(x,g)}))),R.createElement("p",{className:Y.hidden,role:"status"},b))}var Ot=pt({subsets:["latin"],variable:"--font-stem-vases"});function Oe(){return R.createElement("section",{className:`${Y.root} ${Ot.variable}`},R.createElement(kt,null,R.createElement("header",{className:Y.nav},R.createElement("a",{href:"#top",className:Y.brand},"Stilk"),R.createElement("nav",{"aria-label":"Main",className:Y.links},R.createElement("a",{href:"#tubes"},"Tubes"),R.createElement("a",{href:"#workshop"},"Workshop"),R.createElement("a",{href:"#visit"},"Visit"))),R.createElement("h1",{className:Y.title},"Five stems,",R.createElement("br",null),"seven tubes"),R.createElement("div",{className:Y.foot},R.createElement("p",null,"Polished steel, cut by hand. Lift a stem out and stand it somewhere else."),R.createElement("a",{href:"#order",className:Y.order},"Order the set, \u20AC240"))))}var qe=c=>typeof c=="function"||c&&typeof c=="object"&&c.$$typeof,At=void 0,Pt=qe(Oe)?Oe:qe(At)?At:Object.values(Ue).find(qe),Ye=document.getElementById("root");Ye&&Pt?it(Ye).render(R.createElement(Pt)):Ye&&(Ye.textContent="Template failed to load.");})();
