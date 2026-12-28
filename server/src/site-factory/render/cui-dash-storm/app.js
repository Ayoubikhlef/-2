(()=>{var pa=Object.defineProperty;var ma=(a,u)=>{for(var r in u)pa(a,r,{get:u[r],enumerable:!0})};var i=window.React,l=i,ge=i.useState,X=i.useRef,Ne=i.useEffect,Aa=i.useCallback,Ma=i.useMemo,Fa=i.useLayoutEffect,Ba=i.useContext,Da=i.createContext,Ta=i.memo,Ra=i.useId,qa=i.Fragment,Ua=i.useReducer,Oa=i.useImperativeHandle,Ae=i.forwardRef,_a=i.useSyncExternalStore,Ha=i.useTransition,Ea=i.useDeferredValue,Ga=i.useDebugValue,Ce=i.createElement,za=i.cloneElement,Va=i.isValidElement,Wa=i.Children,Na=i.StrictMode,Xa=i.Suspense,Ka=i.Profiler,Za=i.startTransition,Ja=i.version,$a=i.Component,Qa=i.PureComponent,Ya=i.lazy;var Xe=window.ReactDOM,Ke=Xe.createRoot,et=Xe.hydrateRoot;var ye={};ma(ye,{default:()=>Pe});var Ze={};function Je(a){return String(a).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function xa(a){return a.replace(/_/g," ")}function La(a,u){u=u||{};let r=xa(a),e="cf-f-"+Je(r),I='"'+r+'", sans-serif',n="";if(u.variable&&(n="cf-v-"+Je(u.variable.replace(/^--/,"")),!Ze[n]&&typeof document<"u")){Ze[n]=1;let g=document.createElement("style");g.textContent="."+n+"{"+u.variable+":"+I+";}",document.head.appendChild(g)}return{className:e,variable:n,style:{fontFamily:I}}}var $e=a=>La("Instrument_Sans",a);var x={root:"d",room:"e",quiet:"v",sky:"x",top:"f",brand:"c",tools:"m",run:"o",unit:"n",words:"r",say:"h",arrive:"u",read:"i",wind:"s",slide:"l",plot:"g",curve:"w",over:"b",limit:"y",area:"k",thick:"z",thin:"j",stop:"C",mark:"a",hours:"p",places:"t"};var Qe=a=>a.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),ha=a=>a.replace(/^([A-Z])|[\s-_]+(\w)/g,(u,r,e)=>e?e.toUpperCase():r.toLowerCase()),Oe=a=>{let u=ha(a);return u.charAt(0).toUpperCase()+u.slice(1)},Me=(...a)=>a.filter((u,r,e)=>!!u&&u.trim()!==""&&e.indexOf(u)===r).join(" ").trim();var Ye={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var je=Ae(({color:a="currentColor",size:u=24,strokeWidth:r=2,absoluteStrokeWidth:e,className:I="",children:n,iconNode:g,...A},M)=>Ce("svg",{ref:M,...Ye,width:u,height:u,stroke:a,strokeWidth:e?Number(r)*24/Number(u):r,className:Me("lucide",I),...A},[...g.map(([m,R])=>Ce(m,R)),...Array.isArray(n)?n:[n]]));var Fe=(a,u)=>{let r=Ae(({className:e,...I},n)=>Ce(je,{ref:n,iconNode:u,className:Me(`lucide-${Qe(Oe(a))}`,`lucide-${a}`,e),...I}));return r.displayName=Oe(a),r};var ga=[["rect",{x:"14",y:"4",width:"4",height:"16",rx:"1",key:"zuxfzm"}],["rect",{x:"6",y:"4",width:"4",height:"16",rx:"1",key:"1okwgv"}]],Se=Fe("pause",ga);var Ca=[["polygon",{points:"6 3 20 12 6 21 6 3",key:"1oa8hb"}]],we=Fe("play",Ca);var U=[{name:"Noorderend",temp:[11,12,13,15,17,19,20,21,20,16,12,12,13,14,13,12,11],cloud:[.2,.2,.25,.3,.38,.45,.52,.62,.8,.94,1,1,.8,.55,.4,.3,.3],rain:[0,0,0,0,0,0,0,0,1,7,14,9,2,0,0,0,0],bolts:[0,0,0,0,0,0,0,0,0,.7,1,.7,0,0,0,0,0],wind:[8,9,10,12,14,16,18,22,34,48,52,44,30,22,16,12,10],spells:[{from:6,title:["Good climbing","until two"],text:"Light wind and dry ladders. Start with the jobs at the top."},{from:12,title:["Finish up,","it turns at two"],text:"First drops around two, thunder at three. No new climbs after one."},{from:15,title:["Everyone","stays down"],text:"Thunder overhead and {52} at four. The towers open again at six."},{from:18,title:["Open again,","ladders are wet"],text:"The wind is back under the limit. Give the rungs an hour to dry."},{from:21,title:["A calm night,","nobody needed"],text:"It drops to {10} by ten. The rotors will hardly turn."}]},{name:"Kleiveld",temp:[10,10,10,11,12,14,15,16,17,17,17,16,16,15,14,13,12],cloud:[1,1,.95,.85,.7,.55,.45,.4,.36,.34,.34,.3,.28,.26,.24,.22,.2],rain:[6,8,5,2,0,0,0,0,0,0,0,0,0,0,0,0,0],bolts:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],wind:[30,32,30,28,26,24,24,22,22,20,20,18,16,14,12,12,10],spells:[{from:6,title:["A wet start,","dry by ten"],text:"Rain until ten but never too much wind. Do the ground checks first."},{from:10,title:["Fresh, dry","and steady"],text:"Around {24} at noon and easing after that. A full day of work."},{from:19,title:["An easy evening","up top"],text:"Clear sky and {14} at seven. There is light until half past eight."}]},{name:"Zomerdijk",temp:[12,13,15,17,19,21,22,23,24,24,23,22,19,15,14,14,13],cloud:[.1,.1,.12,.16,.2,.25,.3,.34,.4,.46,.55,.72,.92,1,.95,.7,.5],rain:[0,0,0,0,0,0,0,0,0,0,0,0,4,11,5,0,0],bolts:[0,0,0,0,0,0,0,0,0,0,0,0,.6,1,.5,0,0],wind:[6,6,8,8,10,10,12,12,14,14,18,26,40,46,30,18,12],spells:[{from:6,title:["Still air","all morning"],text:"Only {6} at sunrise. The right day for the blade repair."},{from:13,title:["Good until","five o\u2019clock"],text:"The wind picks up after four and thunder is here at six. Park the crane by five."},{from:18,title:["Thunder,","clear the towers"],text:"Up to {46} at seven. It has passed by nine."},{from:21,title:["It has passed,","open again"],text:"Wind is down to {18}. Read the lightning counters before you climb."}]},{name:"Vierhoeven",temp:[11,11,12,13,14,15,16,16,17,17,16,15,14,13,13,12,12],cloud:[.6,.65,.7,.72,.7,.68,.66,.7,.74,.78,.8,.8,.76,.7,.66,.62,.6],rain:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],bolts:[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],wind:[14,14,16,18,20,22,24,26,28,32,34,32,26,20,18,16,14],spells:[{from:6,title:["Grey, but","good to climb"],text:"Low cloud all day and not a drop of rain. The wind builds slowly."},{from:14,title:["Close to","the limit"],text:"It peaks at {34} around four. Keep the radio on and stay off the blades."},{from:18,title:["Easing off","for the night"],text:"Down to {26} at six and falling. The cloud stays until morning."}]}],E=(a,u)=>{let r=Math.max(0,Math.min(a.length-1,u-6)),e=Math.floor(r),I=Math.min(a.length-1,e+1);return a[e]+(a[I]-a[e])*(r-e)},ea=(a,u)=>[...a.spells].reverse().find(r=>r.from<=u)??a.spells[0],_e=(a,u)=>E(a.bolts,u)>0?"Thunder":E(a.wind,u)>36?"Wind":null,He=a=>`${String(a).padStart(2,"0")}:00`;var ke=`#version 300 es
precision highp float;
precision highp sampler3D;
out vec4 o;
`,aa=`#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`,ta=`${ke}
uniform float uSlice;
uniform float uSize;
vec3 hash(vec3 p) {
  uvec3 q = uvec3(ivec3(p)) * uvec3(1597334673u, 3812015801u, 2798796415u);
  uint n = q.x ^ q.y ^ q.z;
  q = n * uvec3(1597334673u, 3812015801u, 2798796415u);
  return vec3(q) / 4294967295.0;
}
float perlin(vec3 p, float f) {
  p *= f;
  vec3 i = floor(p), g = fract(p), u = g * g * g * (g * (g * 6.0 - 15.0) + 10.0);
  float r = 0.0;
  for (int k = 0; k < 8; k++) {
    vec3 c = vec3(k & 1, (k >> 1) & 1, (k >> 2) & 1);
    vec3 way = hash(mod(i + c, f)) * 2.0 - 1.0;
    vec3 w = mix(1.0 - u, u, c);
    r += dot(way, g - c) * w.x * w.y * w.z;
  }
  return r;
}
float cells(vec3 p, float f) {
  p *= f;
  vec3 i = floor(p), g = fract(p);
  float d = 9.0;
  for (int x = -1; x < 2; x++) for (int y = -1; y < 2; y++) for (int z = -1; z < 2; z++) {
    vec3 c = vec3(x, y, z);
    vec3 v = c + hash(mod(i + c, f)) - g;
    d = min(d, dot(v, v));
  }
  return 1.0 - clamp(d, 0.0, 1.0);
}
void main() {
  vec3 p = vec3(gl_FragCoord.xy, uSlice + 0.5) / uSize;
  float a = perlin(p, 4.0) + perlin(p, 8.0) * 0.5 + perlin(p, 16.0) * 0.25;
  a = clamp(a * 0.75 + 0.5, 0.0, 1.0);
  float w1 = cells(p, 4.0), w2 = cells(p, 8.0), w3 = cells(p, 16.0);
  float w = w1 * 0.625 + w2 * 0.25 + w3 * 0.125;
  o = vec4(clamp((a - (w - 1.0) * 0.6) / 1.6 + w * 0.12, 0.0, 1.0), w1, w2, w3);
}`,Ee=`
uniform vec2 uView;
uniform float uHorizon;
uniform float uFocal;
vec3 rayAt(vec2 px) {
  return vec3((px.x - uView.x * 0.5) / uFocal, (uHorizon - px.y) / uFocal, 1.0);
}`,oa=`${ke}${Ee}
uniform sampler3D uNoise;
uniform sampler2D uPast;
uniform vec2 uSize;
uniform float uTime, uTurn, uKeep, uCover, uDark, uFlash;
uniform vec3 uSun, uLamp, uSunlight, uSkylight, uHaze, uBolt;
uniform vec3 uDrift;
const float LOW = 1.0;
const float TOP = 4.2;
float fold = 0.5;
float density(vec3 p, bool fine) {
  float h = (p.y - LOW) / (TOP - LOW);
  if (h < 0.0 || h > 1.0) return 0.0;
  vec3 q = p + uDrift;
  float wide = texture(uNoise, vec3(q.xz * 0.028, 0.37).xzy).r;
  vec4 n = texture(uNoise, q * vec3(0.092, 0.075, 0.092));
  float body = n.r * 0.8 + n.g * 0.28;
  float tall = mix(0.42, 1.0, smoothstep(0.42, 0.66, wide));
  float shape = smoothstep(0.0, 0.07, h) * (1.0 - smoothstep(tall * 0.45, tall, h));
  // The front stands ahead of you: open above, tall in the distance, tallest left of the middle.
  float ahead = smoothstep(2.4, 6.0, p.z);
  float tower = exp(-pow((p.x / max(p.z, 1.0) + 0.02) * 2.6, 2.0)) * smoothstep(0.3, 0.9, uCover);
  float cover = clamp(uCover * mix(0.5, 1.0, ahead) + (wide - 0.5) * (0.5 + uCover * 1.3) + tower * 0.2, 0.0, 1.0);
  float d = body * shape - (1.0 - cover) * 0.82;
  if (d <= 0.0) return 0.0;
  if (fine) {
    vec3 r = q * 0.41 + vec3(0.0, uTime * 0.006, 0.0);
    vec4 e = texture(uNoise, r);
    float frill = e.g * 0.55 + e.b * 0.3 + texture(uNoise, r * 2.7).g * 0.22;
    fold = frill;
    d -= (1.0 - frill) * 0.4 * (1.0 - smoothstep(0.0, 0.62, d)) - 0.05;
  }
  return clamp(d * 5.5, 0.0, 1.0);
}
float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }
void main() {
  vec2 px = vec2(gl_FragCoord.x, uSize.y - gl_FragCoord.y) / uSize * uView;
  vec3 ray = rayAt(px);
  vec4 was = texture(uPast, gl_FragCoord.xy / uSize);
  if (ray.y < 0.012) { o = vec4(0.0, 0.0, 0.0, 1.0); return; }
  float far = 26.0;
  float a = LOW / ray.y, b = min(TOP / ray.y, far);
  if (a > far) { o = vec4(0.0, 0.0, 0.0, 1.0); return; }
  const int STEPS = 44;
  float dt = min((b - a) / float(STEPS), 0.24);
  float t = a + dt * fract(grain(gl_FragCoord.xy) + uTurn * 0.61803);
  float size = length(ray);
  vec3 light = vec3(0.0);
  float left = 1.0;
  float toSun = dot(normalize(ray), uSun);
  float glow = mix(0.7, 1.05, 0.5 + 0.5 * toSun) + 1.5 * pow(max(toSun, 0.0), 8.0);
  for (int i = 0; i < STEPS; i++) {
    if (t > b || left < 0.02) break;
    vec3 p = ray * t;
    float d = density(p, true);
    if (d > 0.004) {
      float crease = smoothstep(0.3, 0.8, fold);
      float shade = density(p + uLamp * 0.12, true) * 0.42 + density(p + uLamp * 0.4, false) * 0.34
        + density(p + uLamp * 0.95, false) * 0.6 + density(p + uLamp * 1.9, false) * 0.9;
      float lit = exp(-shade * (2.0 + uDark * 2.4)) + 0.13 * exp(-shade * 0.9);
      lit *= 1.0 - 0.55 * exp(-d * 6.0);
      float h = (p.y - LOW) / (TOP - LOW);
      vec3 c = uSunlight * lit * glow + uSkylight * (0.2 + 1.0 * h * h + 0.5 * h);
      vec3 v = (p - uBolt) * vec3(0.8, 1.0, 0.8);
      c += vec3(0.66, 0.9, 1.0) * uFlash * (1.5 / (1.0 + dot(v, v) * 1.5)) * (0.25 + 0.75 * (1.0 - d));
      c *= 0.38 - 0.16 * uDark + (0.98 + 0.3 * uDark) * crease;
      float air = 1.0 - exp(-max(0.0, t - 5.0) * 0.06);
      c = mix(c, uHaze, air * 0.7);
      float pass = exp(-d * dt * size * (6.5 + uDark * 4.0));
      light += c * (1.0 - pass) * left;
      left *= pass;
    }
    t += dt * (d > 0.004 ? 1.0 : 1.45);
  }
  float edge = 1.0 - smoothstep(0.55, 1.0, a / far);
  vec4 now = vec4(light * edge, mix(1.0, left, edge));
  o = mix(now, was, uKeep);
}`,ua=`${ke}${Ee}
uniform float uScale;
float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float h2(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n2(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y);
}
float f2(vec2 p) { return n2(p) * 0.5 + n2(p * 2.1 + 7.0) * 0.28 + n2(p * 4.3 + 3.0) * 0.15 + n2(p * 8.9) * 0.07; }
float crowns(float x, float cell, float seed, float fill) {
  float top = 0.0, i = floor(x / cell);
  for (float k = -1.0; k < 2.0; k++) {
    float id = i + k + seed * 57.0;
    if (h1(id + 0.7) > fill) continue;
    float c = (i + k + 0.5 + (h1(id) - 0.5) * 0.6) * cell, r = cell * (0.42 + 0.4 * h1(id + 3.1));
    float dx = (x - c) / r;
    if (abs(dx) < 1.0) top = max(top, r * (0.55 + 0.75 * h1(id + 9.0)) * pow(1.0 - dx * dx, 0.42));
  }
  return top;
}
vec4 trees(vec2 px, float y) {
  vec4 c = vec4(0.0);
  float s = uView.y > uView.x ? 0.72 : clamp(uFocal / 1100.0, 0.7, 1.5);
  for (int k = 0; k < 3; k++) {
    float z = float(k);
    float x = px.x / s + z * 311.0;
    float rough = (f2(vec2(x, y / s) * (0.42 - z * 0.07)) - 0.5) * (4.0 + z * 4.0);
    float up = 0.0;
    if (k == 0) up = 5.0 + 3.0 * f2(vec2(x * 0.012, 1.0)) + crowns(x, 17.0, 1.0, 0.85) * 0.42;
    if (k == 1) up = 1.0 + crowns(x, 31.0, 2.0, 0.42) * smoothstep(0.42, 0.6, n2(vec2(x * 0.0043, 4.0)));
    if (k == 2) up = -4.0 + crowns(x, 48.0, 3.0, 0.5) * 1.05 * smoothstep(0.55, 0.68, n2(vec2(x * 0.0031 + 2.2, 9.0)));
    up *= s;
    if (y + rough * s < up) {
      float body = clamp(y / max(up, 1.0), 0.0, 1.0);
      float leaf = f2(vec2(x * 0.3, y * 0.34) + z * 9.0);
      vec3 tone = mix(vec3(0.16, 0.25, 0.23), vec3(0.075, 0.125, 0.07), z * 0.5);
      tone *= 0.5 + 0.75 * body + (leaf - 0.5) * 1.5;
      c = vec4(max(tone, 0.012), 1.0);
    }
  }
  return c;
}
vec3 field(vec3 ray, float grainy) {
  float eyeH = 2.6;
  float t = eyeH / ray.y;
  vec2 g = vec2(ray.x, 1.0) * t;
  float border = 62.0 + 5.0 * sin(g.x * 0.04);
  vec3 bloom = vec3(0.86, 0.68, 0.07);
  if (g.y > border) {
    float far = (g.y - border) / 34.0 + 0.7 * sin(g.x * 0.013 + 1.0);
    float strip = floor(far), line = fract(far);
    float pick = h1(strip + 6.0);
    vec3 c = pick < 0.4 ? bloom * 0.92 : pick < 0.7 ? vec3(0.22, 0.33, 0.13) : vec3(0.40, 0.42, 0.20);
    c *= 0.84 + 0.34 * f2(vec2(g.x * 0.4, g.y * 0.12));
    return c * (1.0 - 0.6 * smoothstep(0.09, 0.0, line) * (0.4 + 0.6 * n2(vec2(g.x * 0.9, strip))));
  }
  for (int i = 0; i < 26; i++) {
    float h = 0.95 * (1.0 - float(i) / 26.0);
    float d = (eyeH - h) / ray.y;
    vec2 q = vec2(ray.x, 1.0) * d;
    // One closed crop, opened only by the two wheel tracks of the sprayer.
    float lane = q.x + 1.4 * sin(q.y * 0.07 + 0.4) + q.y * 0.42;
    float pair = abs(abs(fract(lane / 13.0) - 0.5) * 13.0 - 0.95);
    float open = smoothstep(0.2, 0.42, pair + (n2(q * 3.0) - 0.5) * 0.12);
    float leaf = f2(q * vec2(4.6, 3.4) + h * 1.5);
    float tall = (0.56 + 0.26 * n2(q * 0.8) + (leaf - 0.5) * 0.62) * open;
    if (tall > h) {
      float up = clamp(h / 0.8, 0.0, 1.0);
      float fine = f2(q * vec2(19.0, 15.0) + h * 9.0);
      vec3 stem = mix(vec3(0.03, 0.06, 0.03), vec3(0.19, 0.30, 0.09), up);
      float flower = smoothstep(0.5, 0.86, up + (fine - 0.5) * 0.9 * (0.3 + 0.7 * grainy));
      return mix(stem, bloom * (0.72 + 0.62 * fine), flower) * (0.82 + 0.3 * n2(q * 0.22));
    }
  }
  return vec3(0.09, 0.075, 0.05) * (0.6 + 0.8 * f2(g * 5.0));
}
void main() {
  vec4 sum = vec4(0.0);
  for (int i = 0; i < 9; i++) {
    vec2 off = (vec2(i % 3, i / 3) + 0.5) / 3.0;
    vec2 px = (floor(gl_FragCoord.xy) + off) / uScale;
    px.y = uView.y - px.y;
    float y = uHorizon - px.y;
    vec4 c = vec4(0.0);
    if (y > -7.0) c = trees(px, y + 7.0);
    if (c.a < 0.5 && y < 0.0) {
      vec3 ray = rayAt(px); ray.y = -ray.y;
      c = vec4(field(ray, smoothstep(0.02, 0.12, ray.y)), 1.0);
    }
    sum += c;
  }
  o = sum / 9.0;
}`,la=`${ke}${Ee}
uniform sampler2D uClouds, uLand;
uniform sampler3D uNoise;
uniform vec2 uSize;
uniform float uTime, uRain, uWind, uFlash, uDark, uCover, uNight, uSeed, uBoltX, uSpin, uBlink, uMill;
uniform vec3 uSun, uZenith, uRim, uGlow, uSunlight, uSkylight, uDrift;
float h1(float n) { return fract(sin(n * 91.7) * 47453.5453); }
float n1(float x) { float i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(h1(i), h1(i + 1.0), f); }
float sway(float y, float s) {
  return (n1(y * 0.011 + s) - 0.5) * 120.0 + (n1(y * 0.034 + s * 3.0) - 0.5) * 52.0;
}
float crack(float y, float s) {
  return sway(y, s) + (n1(y * 0.11 + s * 5.0) - 0.5) * 17.0 + (n1(y * 0.31 + s) - 0.5) * 6.0;
}
float thread(vec2 px, float y0, float y1, float x0, float lean, float s, float thick) {
  if (px.y < y0 || px.y > y1) return 0.0;
  float k = (px.y - y0) / (y1 - y0);
  float x = x0 + lean * (px.y - y0) + crack(px.y, s) - crack(y0, s);
  float slope = crack(px.y + 1.0, s) - crack(px.y - 1.0, s);
  float d = abs(px.x - x) / sqrt(1.0 + slope * slope * 0.25);
  float w = thick * (1.0 - k * 0.55);
  float r = abs(px.x - x0 - lean * (px.y - y0) - sway(px.y, s) + crack(y0, s));
  return (smoothstep(w + 0.9, w * 0.3, d) + 0.26 * exp(-d * 0.2) + 0.14 * exp(-r * 0.03)) * smoothstep(1.0, 0.86, k * step(thick, 1.2)) * smoothstep(0.0, 0.05, k);
}
float bar(vec2 p, vec2 a, vec2 b, float wa, float wb) {
  vec2 v = b - a;
  float k = clamp(dot(p - a, v) / dot(v, v), 0.0, 1.0);
  return length(p - a - v * k) - mix(wa, wb, k);
}
// One wind turbine: how much of the pixel it covers, and how much light falls on it.
vec2 mill(vec2 px, vec2 foot, float high, float turn) {
  vec2 p = px - foot;
  vec2 hub = vec2(0.0, -high);
  float reach = high * 0.6;
  if (abs(p.x) > reach * 1.05 || p.y > 2.0 || p.y < -high - reach * 1.05) return vec2(0.0);
  float w = max(high * 0.0135, 0.55);
  float side = clamp(p.x / (w * 1.4) * 0.5 + 0.5, 0.0, 1.0);
  float tower = smoothstep(0.7, -0.7, bar(p, vec2(0.0, 4.0), hub, w * 1.25, w * 0.72));
  vec2 q = p - hub;
  float best = 9.0, lit = 0.0;
  for (int k = 0; k < 3; k++) {
    float a = turn + float(k) * 2.0944;
    vec2 u = vec2(sin(a), -cos(a));
    float along = clamp(dot(q, u) / reach, 0.0, 1.0);
    float off = dot(q, vec2(-u.y, u.x)) - w * 0.35 * (1.0 - along);
    // Widest near the root, then a long fine taper.
    float half_ = w * (0.42 + 1.15 * smoothstep(0.02, 0.2, along)) * (1.0 - 0.9 * along) + 0.28;
    float d = max(abs(off) - half_, max(-dot(q, u), dot(q, u) - reach));
    if (d < best) { best = d; lit = 0.55 + 0.45 * u.x * sign(uSun.x) + 0.16 * sign(off); }
  }
  float blade = smoothstep(0.7, -0.7, best);
  float nose = smoothstep(0.7, -0.7, length(q) - w * 1.35);
  float cover = max(max(tower, blade), nose);
  float light = mix(mix(0.22, 1.0, uSun.x > 0.0 ? side : 1.0 - side), lit, step(tower, blade) * step(0.01, blade));
  return vec2(cover, light);
}
void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  vec2 px = vec2(uv.x, 1.0 - uv.y) * uView;
  vec3 ray = rayAt(px);
  float e = max(ray.y, 0.0);
  float right = smoothstep(-0.1, 0.95, ray.x / (uView.x / uFocal) + 0.5);
  vec3 sky = mix(uRim, uZenith, 1.0 - exp(-e * 5.2));
  vec3 way = normalize(ray);
  float toSun = max(dot(way, uSun), 0.0);
  sky += uGlow * (pow(toSun, 6.0) * 0.4 + pow(toSun, 60.0) * 0.6) * exp(-e * 1.2);
  sky += uSunlight * smoothstep(0.99925, 0.9995, toSun) * 1.4;
  if (uNight > 0.02) {
    vec2 g = px / 34.0; vec2 c = floor(g);
    float r = h1(c.x * 13.1 + c.y * 71.7);
    vec2 at = vec2(h1(r * 91.0), h1(r * 17.0)) * 0.7 + 0.15;
    sky += vec3(0.8, 0.95, 1.0) * uNight * step(0.55, r) * smoothstep(0.05, 0.0, length(fract(g) - at)) * r * smoothstep(0.02, 0.3, e);
  }
  vec4 cloud = texture(uClouds, uv);
  vec3 c = sky * cloud.a + cloud.rgb;

  // Rain hanging under the cloud in the distance.
  if (uRain > 0.01 && ray.y > 0.0) {
    float lean = px.x + (uHorizon - px.y) * (0.1 + uWind * 0.45);
    float veil = texture(uNoise, vec3(lean * 0.0011 + uTime * 0.004, px.y * 0.00016, 0.2)).r;
    float hair = texture(uNoise, vec3(lean * 0.0085, px.y * 0.0004 - uTime * 0.05, 0.6)).r;
    float low = smoothstep(0.34, 0.0, ray.y);
    c = mix(c, uRim * 0.42 + uSkylight * 0.16, clamp(low * uRain * (smoothstep(0.34, 0.7, veil) * 0.85 + (hair - 0.5) * 0.35), 0.0, 0.85) * (1.0 - right * 0.75));
  }

  if (uFlash > 0.003) {
    float from = uHorizon * 0.42, s = uSeed;
    float b = thread(px, from, uHorizon + 2.0, uBoltX, 0.0, s, 1.55);
    for (float k = 1.0; k < 5.0; k++) {
      float y0 = mix(from, uHorizon, 0.04 + 0.17 * k + 0.1 * h1(s + k));
      float x0 = uBoltX + crack(y0, s) - crack(from, s);
      float lean = (h1(s * 2.0 + k) > 0.5 ? 1.0 : -1.0) * (0.45 + 0.8 * h1(s + k * 7.0));
      b += thread(px, y0, min(uHorizon - 6.0, y0 + (uHorizon - from) * (0.2 + 0.25 * h1(s + k * 3.0))), x0, lean, s + k * 11.0, 0.75) * 0.6;
    }
    c += vec3(0.86, 0.96, 1.0) * b * uFlash * 1.25;
    c += vec3(0.3, 0.45, 0.5) * uFlash * 0.1;
  }

  // Seven turbines, the near one tall enough to stand in the cloud.
  float unit = min(uHorizon, uView.x * 0.72);
  for (int i = 6; i >= 0; i--) {
    vec3 m = i == 0 ? vec3(0.585, 0.56, 0.0) : i == 1 ? vec3(0.445, 0.25, 1.3) : i == 2 ? vec3(0.755, 0.31, 2.2)
      : i == 3 ? vec3(0.865, 0.2, 0.7) : i == 4 ? vec3(0.935, 0.155, 3.1) : i == 5 ? vec3(0.34, 0.135, 0.2) : vec3(0.985, 0.12, 1.9);
    if (uView.x < 700.0) m.x = i == 0 ? 0.74 : fract(m.x * 1.7 + 0.1);
    float high = m.y * unit * uMill;
    vec2 foot = vec2(m.x * uView.x, uHorizon + 1.0);
    vec2 k = mill(px, foot, high, uSpin * (1.0 + 0.1 * m.z) + m.z);
    vec3 tone = uSunlight * k.y * 0.62 + uSkylight * 0.62 + vec3(0.7, 0.9, 1.0) * uFlash * 0.25;
    tone = mix(tone, uRim, (1.0 - m.y / 0.56) * 0.42 + uRain * 0.16);
    c = mix(c, tone, k.x);
    vec2 lamp = px - foot + vec2(0.0, high + high * 0.02 + 1.5);
    c += vec3(1.0, 0.16, 0.1) * uNight * uBlink * (exp(-dot(lamp, lamp) * 0.12) * 1.2 + exp(-length(lamp) * 0.16) * 0.3) * step(0.13, m.y);
  }

  vec4 ground = texture(uLand, uv);
  if (ground.a > 0.0) {
    float down = max(-ray.y, 0.004);
    float t = min(2.6 / down, 200.0);
    vec2 g = vec2(ray.x, 1.0) * t;
    float patchy = texture(uNoise, vec3((g + uDrift.xz * 5.0) * 0.011, 0.5)).r;
    float open = mix(1.0, smoothstep(0.42, 0.66, patchy), smoothstep(0.15, 0.7, uCover));
    float gust = texture(uNoise, vec3(g.x * 0.05 + uTime * 0.05 * (0.4 + uWind), g.y * 0.03, uTime * 0.01)).r;
    vec3 light = uSunlight * max(uSun.y + 0.22, 0.05) * (0.25 + open * (1.0 - uDark * 0.55) * 1.15) + uSkylight * 0.78;
    light += uGlow * right * right * 0.42 * uDark;
    light *= 0.86 + (gust - 0.5) * (0.5 + uWind * 1.7);
    light += vec3(0.6, 0.85, 0.9) * uFlash * 0.55 * exp(-abs(px.x - uBoltX) / uFocal * 1.7);
    vec3 l = ground.rgb / max(ground.a, 0.001) * light * 1.55;
    float air = 1.0 - exp(-t * (0.004 + uRain * 0.006));
    l = mix(l, uRim * (0.62 + 0.2 * right), air * 0.8);
    c = mix(c, l, ground.a);
  }
  c = mix(c, 0.62 + 0.36 * (1.0 - exp(-(c - 0.62) / 0.36)), step(0.62, c));
  o = vec4(clamp(c, 0.0, 1.0), 1.0);
}`,ra=`${ke}
uniform sampler2D uScene;
uniform vec2 uSize, uView;
uniform float uTime, uRain, uHorizon, uShade, uFeet;
vec3 h3(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973));
  q += dot(q, q.yxz + 33.33);
  return fract((q.xxy + q.yzz) * q.zyx);
}
// xy bends the view, z is water.
vec3 sitting(vec2 px, float cell, float amount) {
  vec2 g = px / cell, i = floor(g);
  vec3 r = h3(i);
  vec2 at = (r.xy - 0.5) * 0.55 + 0.5;
  float life = fract(uTime * (0.03 + r.z * 0.05) + r.x * 7.0);
  float size = (0.09 + 0.2 * r.z * r.z) * smoothstep(0.0, 0.06, life) * smoothstep(1.0, 0.75, life) * step(h3(i + 9.0).x, amount);
  vec2 d = (fract(g) - at) * vec2(1.0, 0.9);
  float m = smoothstep(size, size * 0.72, length(d));
  return vec3(d / max(size, 0.01) * m, m);
}
vec3 running(vec2 px, float wide, float seed, float amount, out float wiped) {
  float col = floor(px.x / wide);
  float shift = h3(vec2(col, seed)).x;
  float tall = wide * 5.2;
  float fall = uTime * (0.09 + 0.09 * shift);
  float y = px.y / tall - fall + shift * 9.0;
  float cell = floor(y);
  vec3 r = h3(vec2(col + seed * 31.0, cell));
  wiped = 0.0;
  if (r.z > amount) return vec3(0.0);
  float t = fract(uTime * (0.13 + 0.12 * r.x) + r.y);
  // Hang, let go, slow down.
  float slide = mix(0.16, 0.86, smoothstep(0.1, 0.92, t + sin(t * 25.0) * 0.022));
  float wob = sin(px.y * 0.035 + r.x * 40.0) * 0.07 + sin(px.y * 0.011 + r.y * 9.0) * 0.09;
  float x = 0.5 + (r.x - 0.5) * 0.45 + wob;
  vec2 f = vec2(px.x / wide - col, fract(y));
  float size = (0.075 + 0.055 * r.y) * smoothstep(0.0, 0.05, t) * smoothstep(1.0, 0.93, t);
  vec2 d = vec2(f.x - x, (f.y - slide) * 5.2 * 0.78);
  if (d.y < 0.0) d.y *= 0.7;
  float m = smoothstep(size, size * 0.7, length(d));
  float above = smoothstep(slide, slide - 0.02, f.y) * smoothstep(slide - 0.62, slide - 0.05, f.y);
  float track = smoothstep(size * 0.8, size * 0.35, abs(f.x - x)) * above;
  wiped = track * step(0.001, size);
  float bead = floor(px.y / 13.0);
  float br = h3(vec2(bead, col + seed)).x;
  vec2 bd = vec2((f.x - x) * wide + (br - 0.5) * 5.0, (fract(px.y / 13.0) - 0.5) * 13.0);
  float bs = (1.0 + 2.6 * br) * smoothstep(0.35, 0.7, br);
  float bm = smoothstep(bs, bs * 0.6, length(bd)) * above;
  return vec3(d / max(size, 0.01) * m + bd / max(bs, 0.5) * bm, max(m, bm));
}
void main() {
  vec2 uv = gl_FragCoord.xy / uSize;
  vec2 px = vec2(uv.x, 1.0 - uv.y) * uView;
  vec3 w = vec3(0.0);
  float clear = 0.0, a, b;
  if (uRain > 0.01) {
    w += sitting(px, 19.0, uRain * 0.42) * 0.8;
    w += sitting(px + 210.0, 43.0, uRain * 0.36);
    w += running(px, 74.0, 1.0, uRain * 0.62, a);
    w += running(px + 37.0, 116.0, 2.0, uRain * 0.5, b);
    clear = max(a, b);
  }
  float water = clamp(w.z, 0.0, 1.0);
  float mist = uRain * 0.9 * (1.0 - clear) * (1.0 - water);
  vec2 bend = -w.xy * vec2(1.0, -1.0) * 46.0 / uView;
  vec3 c = textureLod(uScene, clamp(uv + bend, 0.002, 0.998), max(mist, water * 1.2)).rgb;
  c += water * (smoothstep(0.2, 1.0, dot(w.xy, vec2(-0.6, -0.75))) * 0.16 - smoothstep(0.35, 1.0, dot(w.xy, vec2(0.4, 0.85))) * 0.1);
  // Quieter where words are.
  bool narrow = uView.x < 700.0;
  float sky = narrow ? smoothstep(0.98, 0.76, px.y / uHorizon) : smoothstep(0.95, 0.45, px.y / uHorizon);
  float left = narrow ? 1.12 : smoothstep(0.66, 0.2, uv.x);
  float right = narrow ? 0.0 : smoothstep(0.58, 0.8, uv.x);
  c *= 1.0 - (narrow ? max(uShade, 0.9) : uShade) * left * sky * 0.72;
  c *= 1.0 - right * sky * 0.7;
  float low = smoothstep(0.58, 0.98, (px.y - uHorizon) / uFeet);
  // The crop at your feet lies in the shade of the cloud, the sun is further out.
  vec3 dusk = c * vec3(0.24, 0.25, 0.34);
  c = mix(c, dusk, low);
  c *= 1.0 - 0.3 * smoothstep(0.8, 1.0, uv.y);
  c += (fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))) - 0.5) / 255.0;
  o = vec4(c, 1.0);
}`;var Sa=(a,u)=>({hour:u,cover:E(a.cloud,u),rain:Math.min(1,Math.sqrt(E(a.rain,u)/12)),bolts:E(a.bolts,u),wind:E(a.wind,u)/52}),De=(a,u=0,r=1)=>Math.max(u,Math.min(r,a)),Be=(a,u,r)=>{let e=De((r-a)/(u-a));return e*e*(3-2*e)},S=(a,u,r)=>a.map((e,I)=>e+(u[I]-e)*r);function wa(a){let u=Math.sin(Math.PI*(a.hour-6.2)/14.3),r=Be(.12,.62,u),e=Be(-.24,.1,u),I=1-e,n=Be(.55,.95,a.cover)*(.28+.72*De(a.rain+a.bolts)),g=S(S([.03,.045,.11],[.16,.2,.36],e),[.13,.3,.52],r),A=S(S([.1,.13,.24],[.9,.55,.42],e),[.72,.78,.86],r),M=S(S([.18,.21,.34],[1.05,.6,.44],e),[.98,.9,.75],r),m=S(S([.07,.09,.17],[.34,.29,.4],e),[.42,.5,.64],r);g=S(g,S([.03,.04,.09],[.3,.32,.56],e),n*.9),A=S(A,S([.08,.1,.18],[.86,.66,.6],e),n*.85),M=S(M,S([.13,.15,.25],[1.6,1.26,1.12],e),n*.8),m=S(m,S([.05,.07,.13],[.3,.33,.56],e),n*.85);let R=S(S([.13,.15,.26],[1.1,.5,.3],e),[.55,.5,.36],r),c=S(R,S([.06,.07,.13],[1,.62,.46],e),n),O=(a.hour-13.3)/8.5*.82,G=O+(.62-O)*n,_=Math.max(u,I>.6?.42:.03)*(.85-.4*n),P=1/Math.hypot(G,_,.8);return{zenith:g,rim:A,sun:M,fill:m,glow:c,dark:n,night:I*(1-a.cover*.8),lamp:[(G||.1)/1.05,.62/1.05,-.5/1.05],way:[G*P,_*P,.8*P]}}function da(a,u,r){let e=a.getContext("webgl2",{alpha:!1,antialias:!1,powerPreference:"high-performance"});if(!e)return null;let I=!!(e.getExtension("EXT_color_buffer_float")||e.getExtension("EXT_color_buffer_half_float")),n=(o,s)=>{let f=e.createShader(o);if(e.shaderSource(f,s),e.compileShader(f),!e.getShaderParameter(f,e.COMPILE_STATUS)&&!e.isContextLost())throw new Error(e.getShaderInfoLog(f)??"shader");return f},g=o=>{let s=e.createProgram();e.attachShader(s,n(e.VERTEX_SHADER,aa)),e.attachShader(s,n(e.FRAGMENT_SHADER,o)),e.bindAttribLocation(s,0,"p"),e.linkProgram(s);let f=new Map;return{run:s,at:k=>(f.has(k)||f.set(k,e.getUniformLocation(s,k)),f.get(k)??null)}},A=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,A),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0);let M=g(ta),m=g(oa),R=g(ua),c=g(la),O=g(ra),G=(o,s,f,k=!1)=>{let ne=e.createTexture();e.bindTexture(e.TEXTURE_2D,ne),f&&I?e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,o,s,0,e.RGBA,e.HALF_FLOAT,null):e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,o,s,0,e.RGBA,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,k?e.LINEAR_MIPMAP_LINEAR:e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);let he=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,he),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,ne,0),{tex:ne,fbo:he,w:o,h:s}},_=o=>{o&&(e.deleteTexture(o.tex),e.deleteFramebuffer(o.fbo))},P=64,K=e.createTexture();e.bindTexture(e.TEXTURE_3D,K),e.texStorage3D(e.TEXTURE_3D,1,e.RGBA8,P,P,P),e.texParameteri(e.TEXTURE_3D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_3D,e.TEXTURE_MAG_FILTER,e.LINEAR);let fe=e.createFramebuffer();e.bindFramebuffer(e.FRAMEBUFFER,fe),e.useProgram(M.run),e.viewport(0,0,P,P),e.uniform1f(M.at("uSize"),P);for(let o=0;o<P;o++)e.framebufferTextureLayer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,K,0,o),e.uniform1f(M.at("uSlice"),o),e.drawArrays(e.TRIANGLES,0,3);e.deleteFramebuffer(fe);let y=0,W=0,F=0,z=0,me=100,j=1,H,Z,J,ee=0,V=0,ie=30,xe=0,$=0,le=!1,Le=!1,d=0,p=1,t=0,N=.5,C,ae,te=[3.1,0,1.4],b={x:.44,seed:4.2,age:9,wait:1.1,power:0},re=(o,s)=>{e.useProgram(o.run),e.bindFramebuffer(e.FRAMEBUFFER,s?.fbo??null),e.viewport(0,0,s?.w??a.width,s?.h??a.height),e.uniform2f(o.at("uSize"),s?.w??a.width,s?.h??a.height),e.uniform2f(o.at("uView"),y,W),e.uniform1f(o.at("uHorizon"),F),e.uniform1f(o.at("uFocal"),z),e.uniform1f(o.at("uTime"),ie)},Q=(o,s,f,k)=>{e.activeTexture(e.TEXTURE0+f),e.bindTexture(k?e.TEXTURE_2D:e.TEXTURE_3D,k??K),e.uniform1i(o.at(s),f)},v=(o,s,f)=>e.uniform3f(o.at(s),...f),h=(o,s,f)=>e.uniform1f(o.at(s),f),oe=()=>e.drawArrays(e.TRIANGLES,0,3),Y=()=>{for(let f of J??[])_(f);let o=Math.round(Math.min(y*.55,860)*p),s=Math.round(o/y*W);J=[G(o,s,!0),G(o,s,!0)],V=0},Ie=(o,s,f,k)=>{me=k,!(!o||!s||o===y&&s===W&&Math.abs(f-F)<1)&&(y=o,W=s,F=f,z=Math.max(F*1.9,y*.8),j=Math.min(devicePixelRatio,1.5,Math.sqrt(26e5/(y*W))),a.width=Math.round(y*j),a.height=Math.round(W*j),_(H),_(Z),H=G(a.width,a.height,!1),Z=G(a.width,a.height,!1,!0),ee=0,t=26,Y(),B())},de=10,be=()=>{if(!H||ee>=de)return;re(R,H),h(R,"uScale",j);let o=Math.floor(H.h*ee/de),s=Math.ceil(H.h*(ee+1)/de);e.enable(e.SCISSOR_TEST),e.scissor(0,o,H.w,s-o),oe(),e.disable(e.SCISSOR_TEST),ee++},ve=o=>{if(!C||!ae||!J||!Z||!H)return;let s=o?1-Math.exp(-o*4.5):1,f=0;for(let ue of Object.keys(C)){let We=ae[ue]-C[ue];f=Math.max(f,Math.abs(We)*(ue==="hour"?.4:1)),C[ue]+=We*s}ie+=o,N+=o*(.12+C.wind*2.3);let k=.02+C.wind*.13;if(te[0]-=k*o,te[1]-=o*.006,te[2]+=k*o*.35,b.age+=o,u)b.power=C.bolts>.3?.8:0;else{let ue=b.age;b.power=Math.exp(-ue*5.5)+(ue>.42?.55*Math.exp(-(ue-.42)*3.2):0),b.age>b.wait&&C.bolts>.12&&Math.random()<C.bolts+.2&&(b.age=0,b.wait=3.4+Math.random()*4.5,b.seed=Math.random()*90,b.x=.36+Math.random()*.36,b.power=1)}let ne=b.power*De(C.bolts*1.6),he=b.x*y,T=wa(C),ca=J[V%2],Ve=J[(V+1)%2];re(m,Ve),Q(m,"uNoise",0),Q(m,"uPast",1,ca.tex),h(m,"uTurn",V%64),h(m,"uKeep",V<2?0:u?1-1/Math.min(V,24):.86),h(m,"uCover",-.22+1.08*Math.min(C.cover,.61+.04*C.rain)),h(m,"uDark",T.dark),h(m,"uFlash",ne),v(m,"uSun",T.way),v(m,"uLamp",T.lamp),v(m,"uSunlight",T.sun),v(m,"uSkylight",T.fill),v(m,"uHaze",T.rim),v(m,"uDrift",te),v(m,"uBolt",[(he-y/2)/z*7,1.6,7]),oe(),V++,be(),re(c,Z),Q(c,"uNoise",0),Q(c,"uClouds",1,Ve.tex),Q(c,"uLand",2,H.tex),h(c,"uRain",C.rain),h(c,"uWind",C.wind),h(c,"uFlash",ne),h(c,"uDark",T.dark),h(c,"uCover",C.cover),h(c,"uNight",T.night),h(c,"uSeed",b.seed),h(c,"uBoltX",he),h(c,"uSpin",N),h(c,"uBlink",u?1:.5+.5*Math.sin(ie*2.4)),h(c,"uMill",y<700?1.5:1),v(c,"uSun",T.way),v(c,"uZenith",T.zenith),v(c,"uRim",T.rim),v(c,"uGlow",T.glow),v(c,"uSunlight",T.sun),v(c,"uSkylight",T.fill),v(c,"uDrift",te),oe(),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,Z.tex),e.generateMipmap(e.TEXTURE_2D),re(O,null),Q(O,"uScene",0,Z.tex),h(O,"uRain",C.rain),h(O,"uFeet",me),h(O,"uShade",.55+.45*Be(0,.4,1-T.dark)),oe(),!Le&&ee>=de&&V>8&&(Le=!0,r()),f>.003&&(t=Math.max(t,26))},w=o=>{let s=(o-xe)/1e3||.016;xe=o,d=d*.95+(s>.026&&s<.4?.05:0),Le&&d>.7&&p>.5&&(p*=.7,d=0,Y()),ve(u?0:Math.min(.04,s)),u&&t--,$=le&&(!u||t>0)?requestAnimationFrame(w):0},B=()=>{!le||$||(xe=performance.now(),$=requestAnimationFrame(w))};return{resize:Ie,set:(o,s,f)=>{ae=Sa(o,De(s,6,22)),(!C||f)&&(C={...ae}),u&&(V=0),t=30,B()},play:o=>{le=o,le?B():(cancelAnimationFrame($),$=0)},stop:()=>{le=!1,cancelAnimationFrame($),_(H),_(Z);for(let o of J??[])_(o);e.deleteTexture(K),e.deleteBuffer(A);for(let o of[M,m,R,c,O])e.deleteProgram(o.run)}}}var ka=Array.from({length:17},(a,u)=>6+u),Pa=ka.filter(a=>a%2===0),se=(a,u,r)=>Math.max(u,Math.min(r,a)),Ge=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,ya=58,qe=a=>100-a/ya*100,sa=(a,u)=>{let r=se(Math.floor(u),6,21)-6,e=u-6-r,I=R=>a.wind[se(R,0,a.wind.length-1)],[n,g,A,M]=[I(r-1),I(r),I(r+1),I(r+2)],m=g+.5*e*(A-n+e*(2*n-5*g+4*A-M+e*(3*(g-A)+M-n)));return qe(m)},pe=a=>Array.from({length:81},(u,r)=>sa(a,6+r/5)),Re=a=>`M-400 ${a[0].toFixed(1)}L${a.map((u,r)=>`${r*20} ${u.toFixed(1)}`).join("L")}L2000 ${a[a.length-1].toFixed(1)}`;function fa(){let[a,u]=ge(0),[r,e]=ge(16),[I,n]=ge(!1),[g,A]=ge(!1),M=X(null),m=X(null),R=X(null),c=X(null),O=X(null),G=X(null),_=X(null),P=U[a],K=ea(P,r),fe=I?"m/s":"km/h",y=d=>I?(d/3.6).toFixed(1):String(Math.round(d)),W=_e(P,r),F=X({city:0,at:16,goal:16,speed:0,held:!1,ys:pe(U[0]),play:!1,frame:0,last:0,sky:null}),z=X(()=>{});Ne(()=>{let d=M.current,p=m.current;if(!d||!p)return;let t=F.current,N=null;try{N=da(p,Ge(),()=>{d.dataset.live=""})}catch{}t.sky=N,N?.set(U[t.city],t.at,!0);let C=()=>{let w=d.getBoundingClientRect(),B=R.current?.getBoundingClientRect(),q=R.current?.nextElementSibling;if(!B||!q)return;let o=q.getBoundingClientRect().bottom-28-B.bottom;N?.resize(Math.round(w.width),Math.round(w.height),B.bottom-w.top,o)},ae=0,te=!0,b=new ResizeObserver(()=>{clearTimeout(ae),ae=window.setTimeout(C,te?0:140),te=!1});b.observe(d);let re=()=>{let w=(t.at-6)/16*100,B=(t.at-6)*5,q=Math.floor(B),o=t.ys[q]+((t.ys[q+1]??t.ys[q])-t.ys[q])*(B-q);c.current&&(c.current.style.left=`${w}%`,c.current.style.setProperty("--y",`${o}%`));let s=Re(t.ys);O.current?.setAttribute("d",s),_.current?.setAttribute("d",s),G.current?.setAttribute("d",`${s}V100H-400Z`)},Q=w=>{let B=Math.min(.033,(w-t.last)/1e3||.016);if(t.last=w,t.play)t.goal=Math.min(22,t.goal+B*1.05),t.at+=(t.goal-t.at)*(1-Math.exp(-B*8)),t.goal>=22&&(t.play=!1,A(!1));else{let f=t.held?620:150,k=t.held?46:22;t.speed+=((t.goal-t.at)*f-t.speed*k)*B,t.at=se(t.at+t.speed*B,6,22)}let q=pe(U[t.city]),o=0;t.ys=t.ys.map((f,k)=>(o=Math.max(o,Math.abs(q[k]-f)),f+(q[k]-f)*(1-Math.exp(-B*7))));let s=!t.play&&!t.held&&o<.05&&Math.abs(t.goal-t.at)<.002&&Math.abs(t.speed)<.01;s&&(t.at=t.goal,t.ys=q),re(),e(se(Math.round(t.at),6,22)),t.sky?.set(U[t.city],t.at),t.frame=s?0:requestAnimationFrame(Q)};z.current=()=>{Ge()?(t.at=t.held?t.goal:Math.round(t.goal),t.ys=pe(U[t.city]),re(),e(se(Math.round(t.at),6,22)),t.sky?.set(U[t.city],t.at,!0)):t.frame||(t.last=performance.now(),t.frame=requestAnimationFrame(Q))};let v=!0,h=!1,oe=0,Y=()=>N?.play(v&&!h&&!document.hidden),Ie=()=>{clearTimeout(oe),oe=window.setTimeout(()=>{h=!0,Y()},45e3),h&&(h=!1,Y())},de=["pointermove","pointerdown","keydown","scroll","touchstart"];for(let w of de)addEventListener(w,Ie,{passive:!0});Ie();let be=new IntersectionObserver(([w])=>{v=w.isIntersecting,Y()});be.observe(d),document.addEventListener("visibilitychange",Y),Y();let ve=w=>{w.preventDefault(),N?.play(!1),delete d.dataset.live};return p.addEventListener("webglcontextlost",ve),()=>{b.disconnect(),be.disconnect(),clearTimeout(ae),clearTimeout(oe);for(let w of de)removeEventListener(w,Ie);document.removeEventListener("visibilitychange",Y),p.removeEventListener("webglcontextlost",ve),cancelAnimationFrame(t.frame),t.frame=0,N?.stop(),t.sky=null}},[]);let me=()=>{F.current.play=!1,A(!1)},j=d=>{me(),F.current.goal=se(d,6,22),z.current()},H=()=>{let d=F.current;if(d.play){j(Math.round(d.at));return}if(d.goal>=22-.5&&(d.goal=6),d.speed=0,Ge()){j(d.goal===6?6:Math.round(d.goal)+1);return}d.play=!0,A(!0),z.current()},Z=d=>{F.current.city=d,u(d),z.current()},J=d=>{let p=R.current?.getBoundingClientRect();return p?se(6+(d.clientX-p.left)/p.width*16,6,22):16},ee=d=>{d.button||(me(),F.current.held=!0,F.current.goal=J(d),d.currentTarget.setPointerCapture(d.pointerId),d.currentTarget.dataset.held="",z.current())},V=d=>{F.current.held&&(F.current.goal=J(d),z.current())},ie=d=>{let p=F.current;p.held&&(p.held=!1,delete d.currentTarget.dataset.held,p.goal=Math.round(p.goal),z.current())},xe=d=>{let p=Math.round(F.current.goal),t={ArrowRight:p+1,ArrowUp:p+1,ArrowLeft:p-1,ArrowDown:p-1,PageUp:p+4,PageDown:p-4,Home:6,End:22}[d.key];t!==void 0&&(d.preventDefault(),j(t))},$=E(P.wind,r),le=E(P.rain,r),Le=`${He(r)}, wind ${y($)} ${fe}, ${W?`closed because of ${W.toLowerCase()}`:"open for climbing"}`;return l.createElement("div",{ref:M,className:x.room},l.createElement("canvas",{ref:m,className:x.sky}),l.createElement("header",{className:x.top},l.createElement("a",{href:"#top",className:x.brand},l.createElement("svg",{viewBox:"0 0 28 28","aria-hidden":"true"},l.createElement("path",{d:"M14 14V26M14 14 13 2M14 14l10 7M14 14 4 20"})),"Leeside"),l.createElement("div",{className:x.tools},l.createElement("button",{type:"button",onClick:H,className:x.run},g?l.createElement(Se,{"aria-hidden":"true"}):l.createElement(we,{"aria-hidden":"true"}),g?"Stop here":"Run the day"),l.createElement("fieldset",{className:x.unit},l.createElement("legend",{className:x.quiet},"Wind speed in"),l.createElement("button",{type:"button","aria-pressed":!I,onClick:()=>n(!1)},"km/h"),l.createElement("button",{type:"button","aria-pressed":I,onClick:()=>n(!0)},"m/s")))),l.createElement("div",{className:x.words,"aria-live":g?"off":"polite"},l.createElement("div",{key:`${a}-${K.from}`,className:x.say},l.createElement("h1",null,K.title[0],l.createElement("br",null),K.title[1]),l.createElement("p",null,K.text.replace(/\{(\d+)\}/,(d,p)=>`${y(Number(p))} ${fe}`)))),l.createElement("dl",{className:x.read},l.createElement("div",{className:x.wind},l.createElement("dt",null,"Wind at ",He(r)),l.createElement("dd",null,y($),l.createElement("span",null,fe))),l.createElement("div",null,l.createElement("dt",null,"Rain"),l.createElement("dd",null,Math.round(le)," mm")),l.createElement("div",null,l.createElement("dt",null,"Air"),l.createElement("dd",null,Math.round(E(P.temp,r)),"\xB0"))),l.createElement("div",{className:x.slide,role:"slider",tabIndex:0,"aria-label":`Hour at ${P.name}`,"aria-valuemin":6,"aria-valuemax":22,"aria-valuenow":r,"aria-valuetext":Le,onPointerDown:ee,onPointerMove:V,onPointerUp:ie,onPointerCancel:ie,onKeyDown:xe},l.createElement("div",{ref:R,className:x.plot},l.createElement("svg",{viewBox:"0 0 1600 100",preserveAspectRatio:"none","aria-hidden":"true"},l.createElement("defs",null,l.createElement("linearGradient",{id:"storm-area",x1:"0",y1:"0",x2:"0",y2:"1"},l.createElement("stop",{offset:"0",className:x.thick}),l.createElement("stop",{offset:"1",className:x.thin})),l.createElement("clipPath",{id:"storm-over"},l.createElement("path",{d:`M-400-60H2000V${qe(36)}H-400Z`}))),l.createElement("path",{ref:G,d:`${Re(pe(U[0]))}V100H-400Z`,className:x.area}),l.createElement("path",{d:`M-400 ${qe(36)}H2000`,className:x.limit}),l.createElement("path",{ref:O,d:Re(pe(U[0])),className:x.curve}),l.createElement("path",{ref:_,d:Re(pe(U[0])),className:x.over,clipPath:"url(#storm-over)"})),l.createElement("p",{className:x.stop,style:{top:`${qe(36)}%`}},"No climbing above ",y(36)),l.createElement("div",{ref:c,className:x.mark,"data-shut":W?"":void 0,style:{left:`${10/16*100}%`,"--y":`${sa(U[0],16)}%`}},l.createElement("i",null))),l.createElement("div",{className:x.hours,"aria-hidden":"true"},Pa.map(d=>l.createElement("span",{key:d,"data-near":Math.abs(d-r)<1||void 0},String(d).padStart(2,"0"),l.createElement("small",null,":00"))))),l.createElement("ul",{className:x.places,"aria-label":"Wind farms"},U.map((d,p)=>{let t=_e(d,r);return l.createElement("li",{key:d.name},l.createElement("button",{type:"button","aria-pressed":p===a,onClick:()=>Z(p)},l.createElement("b",null,d.name),l.createElement("span",{"data-shut":t?"":void 0},l.createElement("i",{"aria-hidden":"true"}),t?`Closed, ${t.toLowerCase()}`:"Open"),l.createElement("em",null,y(E(d.wind,r)))))})))}var ba=$e({subsets:["latin"],variable:"--font-storm"});function Pe(){return l.createElement("main",{className:`${x.root} ${ba.variable}`},l.createElement(fa,null))}var ze=a=>typeof a=="function"||a&&typeof a=="object"&&a.$$typeof,ia=void 0,na=ze(Pe)?Pe:ze(ia)?ia:Object.values(ye).find(ze),Ue=document.getElementById("root");Ue&&na?Ke(Ue).render(l.createElement(na)):Ue&&(Ue.textContent="Template failed to load.");})();
