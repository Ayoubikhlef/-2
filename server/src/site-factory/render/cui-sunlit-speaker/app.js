(()=>{var He=Object.defineProperty;var Ee=(a,e)=>{for(var o in e)He(a,o,{get:e[o],enumerable:!0})};var r=window.React,i=r,te=r.useState,U=r.useRef,oe=r.useEffect,aa=r.useCallback,ta=r.useMemo,oa=r.useLayoutEffect,ua=r.useContext,la=r.createContext,da=r.memo,ra=r.useId,sa=r.Fragment,fa=r.useReducer,na=r.useImperativeHandle,K=r.forwardRef,ia=r.useSyncExternalStore,ca=r.useTransition,pa=r.useDeferredValue,ma=r.useDebugValue,O=r.createElement,La=r.cloneElement,xa=r.isValidElement,Ia=r.Children,Ca=r.StrictMode,ha=r.Suspense,Sa=r.Profiler,ga=r.startTransition,wa=r.version,ka=r.Component,Pa=r.PureComponent,Aa=r.lazy;var Ce=window.ReactDOM,he=Ce.createRoot,Ba=Ce.hydrateRoot;var G={};Ee(G,{default:()=>E});var Se={};function ge(a){return String(a).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function Ge(a){return a.replace(/_/g," ")}function ze(a,e){e=e||{};let o=Ge(a),t="cf-f-"+ge(o),f='"'+o+'", sans-serif',d="";if(e.variable&&(d="cf-v-"+ge(e.variable.replace(/^--/,"")),!Se[d]&&typeof document<"u")){Se[d]=1;let m=document.createElement("style");m.textContent="."+d+"{"+e.variable+":"+f+";}",document.head.appendChild(m)}return{className:t,variable:d,style:{fontFamily:f}}}var we=a=>ze("Hanken_Grotesk",a);var ke=a=>a.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),Ve=a=>a.replace(/^([A-Z])|[\s-_]+(\w)/g,(e,o,t)=>t?t.toUpperCase():o.toLowerCase()),ue=a=>{let e=Ve(a);return e.charAt(0).toUpperCase()+e.slice(1)},Z=(...a)=>a.filter((e,o,t)=>!!e&&e.trim()!==""&&t.indexOf(e)===o).join(" ").trim();var Pe={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var Ae=K(({color:a="currentColor",size:e=24,strokeWidth:o=2,absoluteStrokeWidth:t,className:f="",children:d,iconNode:m,...s},p)=>O("svg",{ref:p,...Pe,width:e,height:e,stroke:a,strokeWidth:t?Number(o)*24/Number(e):o,className:Z("lucide",f),...s},[...m.map(([I,M])=>O(I,M)),...Array.isArray(d)?d:[d]]));var J=(a,e)=>{let o=K(({className:t,...f},d)=>O(Ae,{ref:d,iconNode:e,className:Z(`lucide-${ke(ue(a))}`,`lucide-${a}`,t),...f}));return o.displayName=ue(a),o};var We=[["rect",{x:"14",y:"4",width:"4",height:"16",rx:"1",key:"zuxfzm"}],["rect",{x:"6",y:"4",width:"4",height:"16",rx:"1",key:"1okwgv"}]],_=J("pause",We);var Xe=[["polygon",{points:"6 3 20 12 6 21 6 3",key:"1oa8hb"}]],H=J("play",Xe);var Q=`#version 300 es
precision highp float;
uniform vec2 uRes;      // drawing size in px
uniform vec2 uShift;    // where the speaker stands in the frame, in screen units
uniform float uZoom;
uniform vec3 uSun;      // direction toward the sun
uniform vec3 uSunColor;
uniform float uCone;    // how far the woofer is pushed out

const vec3 EYE = vec3(0.0, 1.02, 5.4);
const float SZ = 1.15;  // the speaker stands this far from the wall
const float YAW = -0.44;

vec3 rayAt(vec2 frag) {
  vec2 p = (frag * 2.0 - uRes) / uRes.y - uShift;
  return normalize(vec3(p, -uZoom));
}

/** How much of the window a point sees: a tall window with one glazing bar, softer the further the light falls. */
float beam(vec3 p) {
  float far = 2.6;
  float k = (far - p.z) / uSun.z;
  vec2 q = p.xy + uSun.xy * k;
  vec2 mid = vec2(-0.16, 1.02) + uSun.xy / uSun.z * (far - SZ);
  q -= mid;
  float s = 0.012 + 0.011 * max(k, 0.0);
  float x = smoothstep(-0.94 - s, -0.94 + s, q.x) * (1.0 - smoothstep(0.72 - s, 0.72 + s, q.x));
  float y = smoothstep(-1.5 - s, -1.5 + s, q.y) * (1.0 - smoothstep(1.12 - s, 1.12 + s, q.y));
  float bar = smoothstep(0.028 - s * 0.4, 0.028 + s, abs(q.x + 0.56));
  return x * y * bar;
}
`,Me=`${Q}
uniform vec3 uWall, uFloor, uCabinet, uHorn, uConeColor, uWood;
uniform int uSamples;
out vec4 o;

mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
const vec3 MID = vec3(0.0, 0.89, SZ);

float box(vec3 p, vec3 b, float r) {
  vec3 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - r;
}
float tube(vec3 p, vec3 a, vec3 b, float ra, float rb) {
  vec3 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0);
  return length(pa - ba * h) - mix(ra, rb, h);
}
float flare(float s) { return 0.034 + 0.05 * s + 0.205 * s * s * s * s + 0.02 * s * s; }

// x: distance, y: material (1 cabinet, 2 horn, 3 cone, 4 rubber, 5 wood, 6 metal)
// A solid body closes the horn, so its thin wall still throws a full shadow across the room.
vec2 body(vec3 p, bool solid) {
  p.z -= SZ;
  p.xz = turn(YAW) * p.xz;
  vec2 r = vec2(1e3, 0.0);

  // Cabinet, with the woofer sunk into its front.
  vec3 c = p - vec3(0.0, 0.76, 0.0);
  float cab = box(c, vec3(0.275, 0.35, 0.225), 0.045);
  vec3 w = c - vec3(0.0, -0.02, 0.225);
  float rad = length(w.xy);
  float depth = 0.088 - uCone;
  float bowl = max((rad - 0.196 - w.z * 1.25) * 0.62, -(w.z + depth));
  bowl = max(bowl, -w.z - 0.13);
  cab = max(cab, -max(rad - 0.196, -w.z - 0.14));
  r = vec2(cab, 1.0);
  float cone = abs(w.z + depth * (1.0 - smoothstep(0.052, 0.188, rad))) * 0.72 - 0.004;
  cone = max(cone, rad - 0.19);
  float cap = length(vec3(w.xy, w.z + depth + 0.026)) - 0.068;
  cap = max(cap, -w.z - depth - 0.02);
  cone = min(cone, cap);
  if (cone < r.x) r = vec2(cone, 3.0);
  float surround = length(vec2(rad - 0.187, w.z - uCone * 0.35)) - 0.0135;
  if (surround < r.x) r = vec2(surround, 4.0);
  float ring = length(vec2(rad - 0.207, w.z)) - 0.0065;
  if (ring < r.x) r = vec2(ring, 6.0);

  // Horn: a shell of revolution on a short neck, the driver behind it.
  vec3 h = p - vec3(0.0, 1.45, 0.0);
  float hr = length(h.xy);
  float s = clamp((h.z + 0.17) / 0.42, 0.0, 1.0);
  float slope = (0.05 + 0.82 * s * s * s + 0.04 * s) / 0.42;
  float shell = (solid ? hr - max(flare(s), 0.075) : abs(hr - flare(s))) / sqrt(1.0 + slope * slope) - (solid ? 0.02 : 0.0065);
  shell = max(shell, abs(h.z - 0.04) - (solid ? 0.225 : 0.21));
  float lip = length(vec2(hr - flare(1.0), h.z - 0.25)) - (solid ? 0.02 : 0.0125);
  shell = min(shell, lip) * 0.85;
  if (shell < r.x) r = vec2(shell, 2.0);
  vec2 dq = abs(vec2(hr, h.z + 0.215)) - vec2(0.072, 0.052);
  float driver = min(max(dq.x, dq.y), 0.0) + length(max(dq, 0.0)) - 0.014;
  float neck = max(length(vec2(h.x, h.z + 0.12)) - 0.021, abs(h.y + 0.2) - 0.16);
  float foot = max(length(vec2(h.x, h.z + 0.12)) - 0.062, abs(h.y + 0.334) - 0.012);
  float metal = min(driver, min(neck, foot));
  if (metal < r.x) r = vec2(metal, 6.0);

  // Four turned legs.
  vec3 q = vec3(abs(p.x), p.y, abs(p.z));
  float leg = tube(q, vec3(0.2, 0.42, 0.155), vec3(0.262, 0.012, 0.205), 0.021, 0.011);
  if (leg < r.x) r = vec2(leg, 5.0);
  return r;
}

vec2 speaker(vec3 p) { return body(p, false); }

// One call in a loop instead of four calls: some drivers copy the whole speaker into every call.
vec3 normalAt(vec3 p) {
  vec3 n = vec3(0.0);
  for (int i = 0; i < 4; i++) {
    vec3 e = 0.5773 * (2.0 * vec3(((i + 3) >> 1) & 1, (i >> 1) & 1, i & 1) - 1.0);
    n += e * speaker(p + 0.0009 * e).x;
  }
  return normalize(n);
}

// Entry and exit of the sphere around the speaker.
vec2 around(vec3 ro, vec3 rd) {
  vec3 q = ro - MID;
  float b = dot(q, rd);
  float d = b * b - dot(q, q) + 0.97 * 0.97;
  if (d < 0.0) return vec2(1.0, -1.0);
  d = sqrt(d);
  return vec2(-b - d, -b + d);
}

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }

float shadow(vec3 p, vec3 n, bool solid) {
  vec3 ro = p + n * 0.004;
  vec2 b = around(ro, uSun);
  if (b.y < 0.0) return 1.0;
  // A different first step for each pixel, so the soft edge has no rings.
  float t = max(b.x, 0.004) * (1.0 + 0.012 * hash(gl_FragCoord.xy + p.xy)), res = 1.0;
  for (int i = 0; i < 110; i++) {
    float d = body(ro + uSun * t, solid).x;
    // The sun is a small disc: the edge softens with distance.
    res = min(res, 0.5 + 0.5 * d / (0.011 * t + 0.0012));
    if (res < 0.0 || t > b.y) break;
    t += clamp(abs(d) * 0.7, 0.003 + 0.004 * t, 0.12);
  }
  res = clamp(res, 0.0, 1.0);
  return res * res * (3.0 - 2.0 * res);
}

float occlude(vec3 p, vec3 n) {
  float a = 0.0, k = 1.0;
  for (int i = 1; i <= 5; i++) {
    float h = 0.035 * float(i) * float(i) * 0.55;
    a += k * max(h - speaker(p + n * h).x, 0.0);
    k *= 0.62;
  }
  return clamp(1.0 - 1.35 * a, 0.0, 1.0);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

vec3 shade(vec3 p, vec3 n, vec3 v, vec3 col, float gloss, float ao, float inner) {
  float sun = beam(p);
  if (sun > 0.001) sun *= shadow(p, n, gloss == 0.0) * max(dot(n, uSun), 0.0);
  // The room itself: cool light from the window side, warm light coming back from the sunlit wall.
  float strength = dot(uSunColor, vec3(0.33));
  vec3 cool = vec3(0.40, 0.50, 0.60) * (0.36 + 0.16 * n.z + 0.14 * n.y);
  vec3 warm = uSunColor * vec3(0.95, 1.0, 0.86) * 0.085 * (0.55 + 0.45 * dot(n, normalize(vec3(-0.5, -0.25, -0.5))));
  vec3 light = (cool * (0.32 + 0.13 * strength) + warm) * ao * inner;
  vec3 c = col * (light + uSunColor * sun);
  if (gloss > 0.0) {
    vec3 h = normalize(uSun - v);
    float f = 0.04 + 0.96 * pow(1.0 - max(dot(n, -v), 0.0), 5.0);
    float spec = pow(max(dot(n, h), 0.0), mix(24.0, 190.0, gloss)) * mix(0.2, 0.55, gloss);
    c += uSunColor * spec * step(0.001, sun) * sun * 0.55;
    // A soft window reflected in the lacquer.
    vec3 r = reflect(v, n);
    float pane = smoothstep(0.30, 0.62, r.z) * smoothstep(-0.12, 0.34, r.y) * (1.0 - smoothstep(0.62, 0.86, r.y));
    c += (vec3(0.62, 0.70, 0.74) * pane * 0.5 + uSunColor * 0.045) * f * gloss * ao * 1.7;
  }
  return c;
}

vec3 tone(vec3 c) {
  c *= 0.44;
  c = c * (2.51 * c + 0.03) / (c * (2.43 * c + 0.59) + 0.14);
  return pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
}

vec3 look(vec2 frag) {
  vec3 rd = rayAt(frag);
  vec3 ro = EYE;
  vec3 p, n, col;
  float gloss = 0.0, inner = 1.0, ao = 1.0;
  bool hit = false;
  vec2 b = around(ro, rd);
  if (b.y > 0.0) {
    float t = b.x;
    vec2 d = vec2(0.0);
    for (int i = 0; i < 90; i++) {
      d = speaker(ro + rd * t);
      if (d.x < 0.0006 || t > b.y) break;
      t += d.x * 0.85;
    }
    if (d.x < 0.004 && t < b.y) {
      hit = true;
      p = ro + rd * t;
      n = normalAt(p);
      vec3 q = p - vec3(0.0, 0.0, SZ);
      q.xz = turn(YAW) * q.xz;
      col = uCabinet;
      gloss = 0.75;
      if (d.y > 1.5) { col = uHorn; gloss = 0.5; inner = q.z < 0.245 ? mix(0.16, 1.0, smoothstep(0.03, 0.2, length(q.xy - vec2(0.0, 1.45)))) : 1.0; }
      if (d.y > 2.5) { col = uConeColor; gloss = 0.08; inner = 0.8; }
      if (d.y > 3.5) { col = vec3(0.022, 0.02, 0.02); gloss = 0.3; inner = 1.0; }
      if (d.y > 4.5) { col = uWood * (0.86 + 0.28 * noise(vec2(q.x * 90.0 + q.z * 70.0, q.y * 7.0))); gloss = 0.25; }
      if (d.y > 5.5) { col = vec3(0.62, 0.44, 0.22); gloss = 0.9; }
    }
  }
  bool near = hit;
  if (!hit) {
    float tf = rd.y < 0.0 ? -ro.y / rd.y : 1e5;
    float tw = -ro.z / rd.z;
    bool ground = tf < tw;
    p = ro + rd * min(tf, tw);
    n = ground ? vec3(0, 1, 0) : vec3(0, 0, 1);
    vec2 u = ground ? p.xz : p.xy;
    float grain = noise(u * 3.1) * 0.5 + noise(u * 9.0 + 7.0) * 0.3 + noise(u * 210.0) * 0.2;
    col = (ground ? uFloor : uWall) * (0.93 + 0.14 * grain);
    if (!ground) n = normalize(n + 0.05 * vec3(noise(u * 26.0) - 0.5, noise(u * 26.0 + 9.0) - 0.5, 0.0));
    // The room closes in the corner between wall and floor.
    ao = 0.62 + 0.38 * smoothstep(0.0, 0.75, ground ? p.z : p.y);
    near = ground && length(p - vec3(0.0, 0.0, SZ)) < 1.1;
  }
  if (near) ao *= occlude(p, n);
  return shade(p, n, rd, col, gloss, ao, inner);
}

void main() {
  vec3 c = vec3(0.0);
  for (int i = 0; i < uSamples; i++) {
    vec2 at = uSamples < 2 ? vec2(0.0) : i == 0 ? vec2(-0.125, -0.375) : i == 1 ? vec2(0.375, -0.125) : i == 2 ? vec2(-0.375, 0.125) : vec2(0.125, 0.375);
    c += tone(look(gl_FragCoord.xy + at));
  }
  c /= float(uSamples);
  // Quiet the corner where the words stand.
  vec2 uv = gl_FragCoord.xy / uRes;
  float calm = uRes.x > uRes.y ? smoothstep(0.5, 0.16, uv.x) * smoothstep(0.62, 0.3, uv.y) : smoothstep(0.42, 0.1, uv.y);
  c *= 1.0 - 0.62 * calm;
  c *= 1.0 - 0.3 * smoothstep(0.82, 1.0, uv.y);
  c += (hash(gl_FragCoord.xy) - 0.5) / 160.0;
  o = vec4(c, 1.0);
}`,le=`#version 300 es
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3.0 : -1.0, gl_VertexID == 2 ? 3.0 : -1.0);
  gl_Position = vec4(p, 0.0, 1.0);
}`,Be=`${Q}
uniform sampler2D uRoom;
uniform float uWaves[5];  // radius of each wave, 0 when there is none
out vec4 o;
void main() {
  vec3 c = texture(uRoom, gl_FragCoord.xy / uRes).rgb;
  vec3 rd = rayAt(gl_FragCoord.xy);
  vec3 h = vec3(0.11, 1.45, SZ + 0.235);
  float near = dot(h - EYE, rd);
  vec3 p = EYE + rd * near;
  float b = distance(p, h);
  float glow = 0.0;
  for (int i = 0; i < 5; i++) {
    float r = uWaves[i];
    if (r <= 0.0) continue;
    float x = (b - r) / (0.012 + r * 0.018);
    float rim = x < 0.0 ? 1.0 / (1.0 + x * x * 0.55) : exp(-x * x * 2.2);
    glow += rim * exp(-r * 1.15) * smoothstep(0.1, 0.3, r);
  }
  if (glow > 0.002) c += uSunColor * glow * (0.012 + 0.085 * beam(p));
  o = vec4(c, 1.0);
}`,be=`${Q.replace("precision highp float;",`precision highp float;
layout(location=0) in vec4 aSeed;`)}
uniform float uTime, uDpr;
uniform float uWaves[5];
out float vGlow;
void main() {
  vec3 p = vec3(-2.1 + aSeed.x * 3.3, 0.05 + aSeed.y * 2.0, 0.15 + aSeed.z * 2.3);
  float k = aSeed.w * 6.283;
  p += 0.09 * vec3(sin(uTime * 0.21 + k), sin(uTime * 0.17 + k * 2.3) * 0.7, cos(uTime * 0.19 + k * 1.7));
  vec3 h = vec3(0.11, 1.45, SZ + 0.235);
  vec3 away = p - h;
  float d = length(away);
  float hit = 0.0;
  for (int i = 0; i < 5; i++) {
    if (uWaves[i] <= 0.0) continue;
    float x = (d - uWaves[i]) / 0.07;
    hit += exp(-x * x) * exp(-uWaves[i] * 0.8);
  }
  p += away / d * hit * 0.05;
  vGlow = beam(p) * (0.05 + 0.3 * fract(aSeed.w * 7.3) + hit * 1.3);
  vec3 q = p - EYE;
  vec2 s = q.xy / -q.z * uZoom + uShift;
  gl_Position = vec4(s.x * uRes.y / uRes.x, s.y, 0.0, 1.0);
  gl_PointSize = uDpr * (2.0 + 3.6 * pow(fract(aSeed.w * 13.7), 3.0)) * (1.0 + hit * 0.5) * uRes.y / (900.0 * uDpr);
  gl_PointSize = max(gl_PointSize, 1.6 * uDpr);
}`,Fe=`${Q}
in float vGlow;
out vec4 o;
void main() {
  float d = length(gl_PointCoord - 0.5) * 2.0;
  float a = (1.0 - smoothstep(0.0, 1.0, d)) * min(vGlow, 1.0);
  o = vec4(normalize(uSunColor) * 1.5 * a, 0.0);
}`;var De=620;function de(a,e,o){let t=a.createProgram();for(let[d,m]of[[a.VERTEX_SHADER,e],[a.FRAGMENT_SHADER,o]]){let s=a.createShader(d);if(!s)return null;a.shaderSource(s,m),a.compileShader(s),a.attachShader(t,s),a.deleteShader(s)}a.linkProgram(t);let f=new Map;return{id:t,at:d=>(f.has(d)||f.set(d,a.getUniformLocation(t,d)),f.get(d)??null)}}function Ne(a){let e=(a-.5)*2*1.02,o=.1+Math.sin(Math.PI*a)*.5,t=[Math.sin(e)*Math.cos(o),Math.sin(o),Math.cos(e)*Math.cos(o)],f=Math.min(1,Math.max(0,(o-.1)/.46)),d=1-f**1.8,m=a>.5?1:.55,s=2.3+1.2*Math.min(1,f*2.2);return{dir:t,color:[s,s*(.9-.36*d*m),s*(.7-.44*d*m+.1*(1-m))]}}function Ke(a,e){let o=document.createElement("canvas").getContext("2d",{willReadFrequently:!0});return o?(o.fillStyle=getComputedStyle(a).getPropertyValue(e).trim(),o.fillRect(0,0,1,1),[...o.getImageData(0,0,1,1).data].slice(0,3).map(t=>(t/255)**2.2)):[.5,.5,.5]}function ve(a){let e=a.getContext("webgl2",{alpha:!1,antialias:!1});if(!e)return null;let o=de(e,le,Me),t=de(e,le,Be),f=de(e,be,Fe);if(!o||!t||!f)return null;let d=Object.entries({uWall:"--sec-wall",uFloor:"--sec-floor",uCabinet:"--sec-cabinet",uHorn:"--sec-horn",uConeColor:"--sec-cone",uWood:"--sec-wood"}).map(([u,c])=>[u,Ke(a,c)]),m=e.createVertexArray(),s=e.createVertexArray();e.bindVertexArray(s),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer());let p=new Float32Array(De*4);for(let u=0;u<p.length;u++)p[u]=Math.sin(u*127.1+311.7)*43758.5453%1;e.bufferData(e.ARRAY_BUFFER,p.map(Math.abs),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,4,e.FLOAT,!1,0,0);let I=e.createTexture(),M=e.createFramebuffer(),A=0,v=0,P=1,S=[0,0],y=3,l=(u,c,h,L)=>{let C=Ne(c.sun);e.useProgram(u.id),e.uniform2f(u.at("uRes"),h,L),e.uniform2f(u.at("uShift"),S[0],S[1]),e.uniform1f(u.at("uZoom"),y),e.uniform3fv(u.at("uSun"),C.dir),e.uniform3fv(u.at("uSunColor"),C.color)},n=e.getExtension("KHR_parallel_shader_compile");return{ready(){let u=[o.id,t.id,f.id];return n&&!u.every(c=>e.getProgramParameter(c,n.COMPLETION_STATUS_KHR))?null:u.every(c=>e.getProgramParameter(c,e.LINK_STATUS))},resize(u,c){P=Math.min(window.devicePixelRatio||1,2,Math.sqrt(34e5/(u*c))),a.width=Math.round(u*P),a.height=Math.round(c*P);let h=u/c;h>1?(S=[Math.min(h*.31,h-.62),.01],y=3.3):(S=[h>.68?.34:.05,.22],y=2.3)},paint(u,c,h,L){let C=Math.round(a.width*c),g=Math.round(a.height*c);e.bindFramebuffer(e.FRAMEBUFFER,M),(C!==A||g!==v)&&(e.bindTexture(e.TEXTURE_2D,I),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,C,g,0,e.RGBA,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,I,0),A=C,v=g),e.disable(e.BLEND),e.viewport(0,0,C,g),l(o,u,C,g);for(let[w,b]of d)e.uniform3fv(o.at(w),b);if(e.uniform1f(o.at("uCone"),u.cone),e.uniform1i(o.at("uSamples"),h),L){let w=g/2*(y/4.02),b=C/2+S[0]*g/2+.096*w,F=g/2+S[1]*g/2-.28*w;e.enable(e.SCISSOR_TEST),e.scissor(b-.25*w,F-.25*w,.5*w,.5*w)}e.bindVertexArray(m),e.drawArrays(e.TRIANGLES,0,3),e.disable(e.SCISSOR_TEST)},show(u){e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,a.width,a.height),e.disable(e.BLEND),e.bindTexture(e.TEXTURE_2D,I),l(t,u,a.width,a.height),e.uniform1fv(t.at("uWaves[0]"),u.waves),e.bindVertexArray(m),e.drawArrays(e.TRIANGLES,0,3),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),l(f,u,a.width,a.height),e.uniform1fv(f.at("uWaves[0]"),u.waves),e.uniform1f(f.at("uTime"),u.time),e.uniform1f(f.at("uDpr"),P),e.bindVertexArray(s),e.drawArrays(e.POINTS,0,De)}}}var x={root:"o",room:"p",canvas:"a",bar:"t",brand:"l",listen:"f",arc:"r",line:"n",thin:"d",grab:"x",sun:"e",time:"g",words:"s",title:"c",play:"i",icon:"b"};var ye=[110,110,87.31,98],Je=[[440,554.37,659.26],[440,554.37,739.99],[349.23,440,523.25],[392,493.88,587.33]];function Re(){let a=new AudioContext,e=a.createGain(),o=a.createBiquadFilter();o.type="lowpass",o.frequency.value=1400,e.gain.value=0,e.connect(o).connect(a.destination);let t=0,f=0,d=0,m=(p,I,M,A,v)=>{let P=a.createOscillator(),S=a.createGain();P.type="sine",P.frequency.value=p,S.gain.setValueAtTime(0,I),S.gain.linearRampToValueAtTime(M,I+v),S.gain.exponentialRampToValueAtTime(4e-4,I+A),P.connect(S).connect(e),P.start(I),P.stop(I+A+.05)},s=()=>{for(;f+t*1.5<a.currentTime+.4;){let p=f+t*1.5,I=Math.floor(t/2)%4;if(m(ye[I],p,.5,1.4,.03),m(ye[I]*2,p,.12,.9,.02),t%2===0)for(let[M,A]of Je[I].entries())m(A,p+M*.09,.09,2.8,.35);t++}};return{play(){a.resume(),f=a.currentTime+.06,t=0,e.gain.cancelScheduledValues(a.currentTime),e.gain.setTargetAtTime(.16,a.currentTime,.05),s(),d=window.setInterval(s,120)},clock:()=>a.currentTime-f,stop(){window.clearInterval(d),e.gain.cancelScheduledValues(a.currentTime),e.gain.setTargetAtTime(0,a.currentTime,.09)},close(){window.clearInterval(d),a.close()}}}var re=.765,se=.64,fe=.04,ne=.96,Y=a=>Math.round((360+a*870)/5)*5,qe=a=>{let e=Y(a);return`${Math.floor(e/60)}:${String(e%60).padStart(2,"0")}`},Qe=a=>`${(1-4*a*(1-a))*100}%`,Ye=a=>Math.min(ne,Math.max(fe,a));function Ue({children:a}){let e=U(null),o=U(null),[t,f]=te(re),[d,m]=te(!1),s=U({goal:re,held:!1,playing:!1,clock:()=>0,wake:()=>{}}),p=U(null);oe(()=>{let l=e.current,n=s.current;if(!l)return;let u=ve(l);if(!u)return;let c=null,h=window.matchMedia("(prefers-reduced-motion: reduce)"),L={sun:h.matches?re:se,cone:0,time:0,waves:new Float32Array(5)},C=0,g=0,w=!0,b=1,F=!1,z=0,R=0,q=h.matches?1:0,D=0,ce=k=>{if(C=0,!c)return;let V=k/1e3-g,W=Math.min(.05,Math.max(.001,V));g=k/1e3,R+=W;let X=!1;if(q<1){q=n.held?1:Math.min(1,q+Math.min(V,.2)/1.7);let B=1-(1-q)**3;L.sun=q<1?se+(n.goal-se)*B:n.held?L.sun:n.goal,X=!0}else if(L.sun!==n.goal){let B=n.goal-L.sun;L.sun=h.matches||Math.abs(B)<5e-4?n.goal:L.sun+B*(1-Math.exp(-W*16)),X=!0}L.waves.fill(0),D+=((n.playing?1:0)-D)*(1-Math.exp(-W*9)),D<.004&&!n.playing&&(D=0);let ee=D>0&&!h.matches;if(ee){let B=Math.max(0,n.clock()),ae=B%1.5;L.cone=D*(.034*Math.exp(-ae*3.2)*Math.cos(ae*15)+.007*Math.sin(B*2.1));for(let N=0;N<5;N++){let Ie=ae+N*1.5*.5;n.playing&&Ie<=B&&(L.waves[N]=Ie*.72)}R=0}else L.cone=0;X?(R=0,z=z*.8+(V>.026?.2:V<.018?-.02:0),z>.6&&b>.3&&(b*=.75,z=0),c.paint(L,b,1,!1),F=!1):F?ee&&c.paint(L,1,4,!0):(c.paint(L,1,4,!1),F=!0),h.matches||(L.time+=W),c.show(L),l.dataset.ready="",(X||!F||ee||D>0||!h.matches&&R<24)&&w&&!document.hidden&&(C=requestAnimationFrame(ce))},T=()=>{R=0,!(C||!c||!w||document.hidden)&&(g=performance.now()/1e3,C=requestAnimationFrame(ce))};n.wake=T;let pe=new ResizeObserver(()=>{let k=l.getBoundingClientRect();k.width&&(c?.resize(k.width,k.height),F=!1,T())}),j=window.setInterval(()=>{let k=u.ready();k!==null&&(window.clearInterval(j),j=0,k&&(c=u,pe.observe(l)))},40),me=new IntersectionObserver(([k])=>{w=k.isIntersecting,T()});me.observe(l);let Le=()=>{C||T(),R=0},xe=k=>{k.preventDefault(),cancelAnimationFrame(C),w=!1};return window.addEventListener("pointermove",Le,{passive:!0}),document.addEventListener("visibilitychange",T),l.addEventListener("webglcontextlost",xe),()=>{cancelAnimationFrame(C),window.clearInterval(j),pe.disconnect(),me.disconnect(),window.removeEventListener("pointermove",Le),document.removeEventListener("visibilitychange",T),l.removeEventListener("webglcontextlost",xe),n.wake=()=>{}}},[]),oe(()=>{let l=()=>{!document.hidden||!s.current.playing||(s.current.playing=!1,p.current?.stop(),m(!1))};return document.addEventListener("visibilitychange",l),()=>{document.removeEventListener("visibilitychange",l),p.current?.close(),p.current=null}},[]);let I=l=>{let n=Ye(l);s.current.goal=n,f(n),s.current.wake()},M=()=>{let l=!d;l?(p.current??(p.current=Re()),p.current.play(),s.current.clock=p.current.clock):p.current?.stop(),s.current.playing=l,s.current.wake(),m(l)},A=l=>{let n=o.current?.getBoundingClientRect();n&&I((l.clientX-n.left)/n.width)},v=l=>{l.button||(s.current.held=!0,l.currentTarget.setPointerCapture(l.pointerId),A(l))},P=l=>{l.currentTarget.hasPointerCapture(l.pointerId)&&A(l)},S=()=>{s.current.held=!1},y=l=>{let u={ArrowRight:t+.0345,ArrowUp:t+.0345,ArrowLeft:t-.0345,ArrowDown:t-.0345,PageUp:t+.138,PageDown:t-.138,Home:fe,End:ne}[l.key];u!==void 0&&(l.preventDefault(),I(u))};return i.createElement("div",{className:x.room},i.createElement("div",{"aria-hidden":"true"},i.createElement("canvas",{ref:e,className:x.canvas})),Array.isArray(a)?a[0]:null,i.createElement("div",{ref:o,className:x.arc},i.createElement("svg",{viewBox:"0 0 100 100",preserveAspectRatio:"none",className:x.line,"aria-hidden":"true"},i.createElement("path",{d:"M0 100Q50 -100 100 100",className:x.thin}),i.createElement("path",{d:"M0 100Q50 -100 100 100",className:x.grab,onPointerDown:A})),i.createElement("div",{role:"slider",tabIndex:0,"aria-label":"Time of day","aria-valuemin":Y(fe),"aria-valuemax":Y(ne),"aria-valuenow":Y(t),"aria-valuetext":qe(t),className:x.sun,style:{left:`${t*100}%`,top:Qe(t)},onPointerDown:v,onPointerMove:P,onPointerUp:S,onPointerCancel:S,onKeyDown:y},i.createElement("span",{className:x.time},qe(t)))),i.createElement("div",{className:x.words},Array.isArray(a)?a[1]:a,i.createElement("button",{type:"button",className:x.play,onClick:M},d?i.createElement(_,{className:x.icon,"aria-hidden":"true"}):i.createElement(H,{className:x.icon,"aria-hidden":"true"}),d?"Pause":"Play")))}var $e=we({subsets:["latin"],variable:"--font-speaker"});function E(){return i.createElement("section",{className:`${x.root} ${$e.variable}`},i.createElement(Ue,null,i.createElement("header",{className:x.bar},i.createElement("a",{href:"#top",className:x.brand},"Ostrel"),i.createElement("a",{href:"#listen",className:x.listen},"Come and listen")),i.createElement("h1",{className:x.title},"Loud as",i.createElement("br",null),"late light")))}var ie=a=>typeof a=="function"||a&&typeof a=="object"&&a.$$typeof,Oe=void 0,_e=ie(E)?E:ie(Oe)?Oe:Object.values(G).find(ie),$=document.getElementById("root");$&&_e?he($).render(i.createElement(_e)):$&&($.textContent="Template failed to load.");})();
