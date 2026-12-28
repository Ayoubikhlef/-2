(()=>{var ba=Object.defineProperty;var ya=(t,o)=>{for(var e in o)ba(t,e,{get:o[e],enumerable:!0})};var L=window.React,a=L,ee=L.useState,$=L.useRef,ne=L.useEffect,Wa=L.useCallback,Va=L.useMemo,Na=L.useLayoutEffect,Xa=L.useContext,Ka=L.createContext,Za=L.memo,Ja=L.useId,$a=L.Fragment,Qa=L.useReducer,Ya=L.useImperativeHandle,ye=L.forwardRef,ja=L.useSyncExternalStore,et=L.useTransition,at=L.useDeferredValue,tt=L.useDebugValue,me=L.createElement,ot=L.cloneElement,ut=L.isValidElement,lt=L.Children,rt=L.StrictMode,dt=L.Suspense,st=L.Profiler,ft=L.startTransition,it=L.version,nt=L.Component,ct=L.PureComponent,pt=L.lazy;var Ve=window.ReactDOM,Ne=Ve.createRoot,xt=Ve.hydrateRoot;var ke={};ya(ke,{default:()=>we});var Xe={};function Ke(t){return String(t).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function va(t){return t.replace(/_/g," ")}function Ze(t,o){o=o||{};let e=va(t),d="cf-f-"+Ke(e),u='"'+e+'", sans-serif',l="";if(o.variable&&(l="cf-v-"+Ke(o.variable.replace(/^--/,"")),!Xe[l]&&typeof document<"u")){Xe[l]=1;let c=document.createElement("style");c.textContent="."+l+"{"+o.variable+":"+u+";}",document.head.appendChild(c)}return{className:d,variable:l,style:{fontFamily:u}}}var Je=t=>Ze("Gilda_Display",t);var $e=t=>Ze("Albert_Sans",t);var b={root:"o",unseen:"m",stage:"x",view:"g",paper:"f",handle:"s",flat:"h",top:"a",brand:"u",bag:"n",drop:"c",total:"v",words:"e",choice:"i",fact:"l",buy:"p",care:"t",thing:"r",mark:"b",price:"w",foot:"d"};var Qe=t=>t.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),Aa=t=>t.replace(/^([A-Z])|[\s-_]+(\w)/g,(o,e,d)=>d?d.toUpperCase():e.toLowerCase()),Te=t=>{let o=Aa(t);return o.charAt(0).toUpperCase()+o.slice(1)},ve=(...t)=>t.filter((o,e,d)=>!!o&&o.trim()!==""&&d.indexOf(o)===e).join(" ").trim();var Ye={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var je=ye(({color:t="currentColor",size:o=24,strokeWidth:e=2,absoluteStrokeWidth:d,className:u="",children:l,iconNode:c,...M},w)=>me("svg",{ref:w,...Ye,width:o,height:o,stroke:t,strokeWidth:d?Number(e)*24/Number(o):e,className:ve("lucide",u),...M},[...c.map(([v,f])=>me(v,f)),...Array.isArray(l)?l:[l]]));var ae=(t,o)=>{let e=ye(({className:d,...u},l)=>me(je,{ref:l,iconNode:o,className:ve(`lucide-${Qe(Te(t))}`,`lucide-${t}`,d),...u}));return e.displayName=Te(t),e};var Fa=[["path",{d:"M20 6 9 17l-5-5",key:"1gmf2c"}]],xe=ae("check",Fa);var Ba=[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"M12 5v14",key:"s699le"}]],Le=ae("plus",Ba);var Da=[["path",{d:"M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z",key:"hou9p0"}],["path",{d:"M3 6h18",key:"d0wm0j"}],["path",{d:"M16 10a4 4 0 0 1-8 0",key:"1ltviw"}]],Ie=ae("shopping-bag",Da);var Ta=[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]],he=ae("x",Ta);var Re=[{id:"smoke",name:"Smoke",tint:[.62,.64,.66],light:12,note:"true colours"},{id:"amber",name:"Amber",tint:[.96,.62,.26],light:16,note:"haze and low sun"},{id:"bottle",name:"Bottle",tint:[.42,.76,.52],light:14,note:"long days outside"},{id:"rose",name:"Rose",tint:[.95,.48,.6],light:24,note:"cloud and snow"}],qe=[{id:"black",name:"Black",plate:[.006,.006,.007,0]},{id:"tortoise",name:"Tortoise",plate:[.46,.17,.035,1]},{id:"sand",name:"Sand",plate:[.56,.44,.31,0]},{id:"pine",name:"Pine",plate:[.012,.055,.035,0]}],Ue=185,ea=[{id:"case",name:"Hard case",about:"Waxed canvas over steel",price:38},{id:"cord",name:"Neck cord",about:"Braided cotton, 70 cm",price:16},{id:"cloth",name:"Lens cloth",about:"Washes at 40 degrees",price:9},{id:"spray",name:"Lens spray",about:"30 ml, no alcohol",price:12},{id:"driver",name:"Hinge driver",about:"With four spare screws",price:14},{id:"pouch",name:"Soft pouch",about:"Felt, closes with a snap",price:22}],ce=t=>`\u20AC${t}`;var ge=Math.PI*2,_e=(t,o)=>[t[0]-o[0],t[1]-o[1],t[2]-o[2]],He=(t,o)=>[t[1]*o[2]-t[2]*o[1],t[2]*o[0]-t[0]*o[2],t[0]*o[1]-t[1]*o[0]],Ce=t=>{let o=Math.hypot(...t)||1;return[t[0]/o,t[1]/o,t[2]/o]},te=(t,o)=>Math.sign(t)*Math.abs(t)**o,Q={x:3.28,w:2.62,h:2.24};function Me(t,o=0){let e=t*ge,d=te(Math.cos(e),.74)*(Q.w+o),u=te(Math.sin(e),.78)*(Q.h+o);return[d*(1+.075*(u/Q.h))+.1*(u/Q.h),u+.13*(d/Q.w)]}var Ae=([t,o,e])=>[t,o,e-.03*t*t];function Se(t,o,e){let d=new Float32Array((o+1)*(e+1)*6),u=new Uint16Array(o*e*6),l=.002,[c,M]=[0,0];for(let w=0;w<=o;w++)for(let v=0;v<=e;v++){let[f,m]=[w/o,v/e],D=_e(t(Math.min(1,f+l),m),t(Math.max(0,f-l),m)),E=_e(t(f,m+l),t(f,m-l));if(d.set(t(f,m),c),d.set(Ce(He(D,E)),c+3),c+=6,w<o&&v<e){let C=w*(e+1)+v;u.set([C,C+1,C+e+1,C+1,C+e+2,C+e+1],M),M+=6}}return{points:d,index:u}}function Ra(t){return o=>{let e=Math.min(.99999,Math.max(0,o))*(t.length-1),d=Math.floor(e),u=e-d,l=f=>t[Math.min(t.length-1,Math.max(0,d+f))],[c,M,w,v]=[l(-1),l(0),l(1),l(2)];return[0,1,2].map(f=>.5*(2*M[f]+(w[f]-c[f])*u+(2*c[f]-5*M[f]+4*w[f]-v[f])*u*u+(3*M[f]-c[f]-3*w[f]+v[f])*u*u*u))}}function aa(t){return Se((o,e)=>{let d=t>0?o:1-o,[u,l]=[Me(d),Me(d+.001)],c=Ce([l[0]-u[0],l[1]-u[1],0]),M=[c[1],-c[0]],w=e*ge,v=.21+.075*(u[1]/Q.h)+.05*Math.max(0,u[0]/Q.w),f=(te(Math.cos(w),.7)+.78)*v,m=te(Math.sin(w),.8)*.3;return Ae([t*(Q.x+u[0]+M[0]*f),u[1]+M[1]*f,m])},120,26)}function qa(){return Se((t,o)=>{let e=(t-.5)*1.04,d=o*ge,u=.26*Math.cos(e/.52*1.4),l=.19+.3*e*e;return Ae([e,.62+u+te(Math.sin(d),.6)*l,.02+te(Math.cos(d),.75)*.27])},24,24)}function ta(t){let o=Ra([[6.14,1.02,-1.1],[6.48,1.04,-1.28],[6.74,1.05,-1.72],[6.86,1.05,-2.8],[6.86,1.03,-5.4],[6.78,1,-8],[6.68,.86,-10.2],[6.56,.22,-11.7],[6.42,-.95,-12.9],[6.36,-1.7,-13.5]]);return Se((e,d)=>{let u=Math.min(1,(1-e)/.035),l=Math.sqrt(Math.max(0,1-(1-u)**2)),c=o(e),M=o(Math.min(1,e+.004)),w=o(Math.max(0,e-.004)),v=Ce(_e(M,w)),f=Ce(He([0,1,0],v)),m=Ce(He(v,f)),D=d*ge,E=(.5-.17*Math.min(1,e/.5)+.13*Math.max(0,(e-.66)/.34))*l,C=.17*l,[O,r]=[te(Math.cos(D),.75)*C,te(Math.sin(D),.7)*E];return[t*(c[0]+f[0]*O+m[0]*r),c[1]+f[1]*O+m[1]*r,c[2]+f[2]*O+m[2]*r]},84,20)}function oa(t){return Se((o,e)=>{let[d,u]=[o*Math.PI*.5,e*ge],l=Math.sin(d)*.1;return Ae([t*(6.16+Math.cos(u)*l*1.9),1.2+Math.sin(u)*l,.3+Math.cos(d)*.05])},6,18)}function ua(t){return Se((o,e)=>{let[d,u]=Me(e,.03);return Ae([t*(Q.x+d*o),u*o,.06+.2*(1-o*o)])},14,96)}function Oe(t){let o=new Float32Array(t.reduce((l,c)=>l+c.points.length,0)),e=new Uint16Array(t.reduce((l,c)=>l+c.index.length,0)),[d,u]=[0,0];for(let l of t)o.set(l.points,d),e.set(l.index.map(c=>c+d/6),u),d+=l.points.length,u+=l.index.length;return{points:o,index:e}}var la=()=>({frame:Oe([aa(1),aa(-1),qa(),ta(1),ta(-1)]),steel:Oe([oa(1),oa(-1)]),lens:Oe([ua(1),ua(-1)])});function ra(t,o){return`M${Array.from({length:60},(d,u)=>Me(u/60,o)).map(([d,u])=>`${(t*(Q.x+d)).toFixed(2)} ${(-u).toFixed(2)}`).join("L")}Z`}var re=`#version 300 es
precision highp float;
`,Fe=`${re}
void main() {
  gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0);
}`,da=`${re}
uniform vec2 size;
uniform float focus;
out vec4 color;

const vec3 sun = vec3(0.331, 0.424, 0.843);
// The rocks are lit a little more from the side than the water, so that they show their shape.
const vec3 lamp = vec3(0.79, 0.55, 0.27);

float hash(vec2 p) {
  uvec2 q = uvec2(ivec2(p) + 32768) * uvec2(1597334673u, 3812015801u);
  uint n = (q.x ^ q.y) * 1597334673u;
  return float(n ^ (n >> 16)) / 4294967295.0;
}
vec3 noised(vec2 x) {
  vec2 p = floor(x), w = fract(x);
  vec2 u = w * w * w * (w * (w * 6.0 - 15.0) + 10.0);
  vec2 du = 30.0 * w * w * (w * (w - 2.0) + 1.0);
  float a = hash(p), b = hash(p + vec2(1, 0)), c = hash(p + vec2(0, 1)), d = hash(p + 1.0);
  return vec3(a + (b - a) * u.x + (c - a) * u.y + (a - b - c + d) * u.x * u.y,
    du * (vec2(b - a, c - a) + (a - b - c + d) * u.yx));
}
const mat2 turn = mat2(0.8, -0.6, 0.6, 0.8);

float ground(vec2 x, int octaves) {
  vec2 p = x * 0.16 + vec2(3.7, 1.9);
  float a = 0.0, b = 1.0;
  vec2 d = vec2(0.0);
  for (int i = 0; i < octaves; i++) {
    vec3 n = noised(p);
    d += n.yz;
    a += b * n.x / (1.0 + dot(d, d));
    b *= 0.5;
    p = turn * p * 2.0;
  }
  // Mountains stand behind the lake and close in on both sides.
  float far = smoothstep(13.0, 34.0, x.y + 0.28 * abs(x.x + 1.0));
  float ridge = a * mix(0.0, 6.4, far) - mix(0.75, 0.9, far);
  // A low spit of land comes in from the left, close by.
  float spit = 0.42 * smoothstep(2.7, 0.3, length((x - vec2(-3.6, 6.4)) * vec2(0.55, 1.5)));
  float shore = 0.95 * smoothstep(3.1, 0.6, length((x - vec2(2.4, 1.2)) * vec2(0.6, 1.25)));
  float low = -0.4 + (a - 0.55) * 0.42 + spit + shore;
  return max(ridge, low);
}
vec3 slope(vec2 p, float t) {
  float e = 0.0022 * t + 0.002;
  return normalize(vec3(ground(p - vec2(e, 0), 10) - ground(p + vec2(e, 0), 10), 2.0 * e,
    ground(p - vec2(0, e), 10) - ground(p + vec2(0, e), 10)));
}
float march(vec3 o, vec3 r, float t, float far, int steps) {
  for (int i = 0; i < steps; i++) {
    vec3 p = o + r * t;
    if (p.y > 7.0 && r.y > 0.0) return far;
    float h = p.y - ground(p.xz, t > 16.0 ? 7 : 8);
    if (h < 0.0012 * t || t > far) break;
    t += max(h * 0.32, 0.0022 * t);
  }
  return min(t, far);
}
float cloud(vec2 p) {
  float s = 0.0, b = 0.5;
  for (int i = 0; i < 6; i++) {
    s += b * noised(p).x;
    p = turn * p * 2.1;
    b *= 0.5;
  }
  return s;
}
vec3 heaven(vec3 r) {
  float up = max(r.y, 0.0);
  vec3 c = mix(vec3(0.62, 0.78, 0.88), vec3(0.13, 0.36, 0.66), pow(up, 0.55) * 1.35);
  float w = cloud(r.xz / (up + 0.12) * vec2(0.42, 0.9) + vec2(5.0, 1.0));
  c = mix(c, vec3(0.97, 0.96, 0.94), smoothstep(0.5, 0.82, w) * 0.82 * smoothstep(0.0, 0.22, up));
  return c;
}
vec3 air(vec3 c, float t) {
  return mix(c, vec3(0.5, 0.67, 0.8), 1.0 - exp(-t * t * 0.00052));
}
vec3 stone(vec3 p, vec3 n, float t) {
  float grain = noised(p.xz * 5.0).x * 0.6 + noised(p.xz * 19.0).x * 0.4;
  vec3 c = mix(vec3(0.42, 0.24, 0.15), vec3(0.62, 0.42, 0.25), grain);
  c = mix(c, vec3(0.72, 0.5, 0.33), smoothstep(0.2, 0.9, noised(vec2(p.y * 7.0, p.x * 0.4)).x) * 0.5);
  // Dry grass and low bushes hold on where it is flat.
  float flat_ = smoothstep(0.66, 0.94, n.y);
  vec3 grass = mix(vec3(0.31, 0.33, 0.12), vec3(0.6, 0.52, 0.22), noised(p.xz * 3.0).x);
  grass *= 0.62 + 0.6 * noised(p.xz * vec2(46.0, 30.0)).x;
  c = mix(c, grass, flat_ * smoothstep(3.6, 0.6, p.y) * 0.85);
  // A crust of salt lies along the water.
  c = mix(c, vec3(0.9, 0.86, 0.8), smoothstep(0.11, 0.02, p.y + 0.05 * (grain - 0.5)));
  float light = clamp(dot(n, lamp), 0.0, 1.0);
  float s = march(p + n * 0.02 * t, lamp, 0.02 * t, 9.0, 30);
  float shade = smoothstep(3.0, 9.0, s);
  vec3 sky = vec3(0.3, 0.42, 0.56) * (0.45 + 0.55 * n.y);
  vec3 back = vec3(0.3, 0.2, 0.13) * clamp(dot(n, normalize(vec3(-lamp.x, 0.1, -lamp.z))), 0.0, 1.0);
  return c * (light * shade * vec3(2.5, 2.2, 1.75) + sky * 1.25 + back * 1.3);
}
void main() {
  vec2 uv = (gl_FragCoord.xy - size * vec2(0.5, 0.46)) / focus;
  vec3 eye = vec3(0.0, 1.15, 0.0);
  vec3 ray = normalize(vec3(uv.x, uv.y - 0.06, 1.35));
  float wet = ray.y < 0.0 ? -eye.y / ray.y : 1e5;
  bool lake = false;
  vec3 from = eye, way = ray, water = vec3(0.0);
  vec3 c = vec3(0.0);
  float glare = 0.0, start = 0.6, done = 0.0, far = min(wet, 74.0), skin = 1.0;
  // Twice at most: the bare view first, then what the lake mirrors.
  for (int turn_ = 0; turn_ < 2; turn_++) {
    float t = march(from, way, start, far, 320);
    if (t < far - 0.01) {
      vec3 p = from + way * t;
      c = air(stone(p, slope(p.xz, t + done), t + done), t + done);
      break;
    }
    if (lake || wet >= 74.0) {
      c = heaven(way);
      if (!lake) {
        float s = max(dot(ray, sun), 0.0);
        glare = pow(s, 220.0) * 0.9 + pow(s, 14.0) * 0.4;
      }
      break;
    }
    lake = true;
    vec3 p = eye + ray * wet;
    float calm = 1.0 / (1.0 + wet * 0.12);
    vec2 w = noised(p.xz * vec2(3.2, 7.0)).yz * 0.5 + noised(p.xz * vec2(9.0, 23.0) + 4.0).yz * 0.35;
    vec3 b = reflect(ray, normalize(vec3(w.x * 0.035 * calm, 1.0, w.y * 0.05 * calm)));
    b.y = abs(b.y) + 0.004;
    skin = 0.72 * (0.12 + 0.88 * pow(1.0 - max(-ray.y, 0.0), 5.0));
    float depth = clamp(-ground(p.xz, 5), 0.0, 1.0);
    water = mix(vec3(0.42, 0.62, 0.52), vec3(0.03, 0.27, 0.34), smoothstep(0.0, 0.34, depth));
    // Light that jumps off the small waves: this is what a polarised lens takes away.
    vec2 k = noised(p.xz * vec2(16.0, 52.0)).yz + noised(p.xz * vec2(41.0, 120.0)).yz * 0.8;
    float g = max(dot(reflect(ray, normalize(vec3(k.x * 0.075, 1.0, k.y * 0.13))), sun), 0.0);
    glare = pow(g, 70.0) * 2.4 + pow(g, 9.0) * 0.36;
    from = p + vec3(0.0, 0.01, 0.0);
    way = b;
    start = 0.3;
    done = wet;
    far = 60.0;
  }
  if (lake) c = air(mix(water, c, skin), wet * 0.8);
  c = pow(clamp(c * 0.92, 0.0, 1.0), vec3(0.4545));
  c = mix(c, c * c * (3.0 - 2.0 * c), 0.45);
  color = vec4(c, clamp(glare, 0.0, 1.0));
}`,sa=`${re}
uniform sampler2D view;
uniform vec2 size;
uniform vec4 panel;
uniform vec3 blank;
uniform float shown;
out vec4 color;
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  vec2 uv = (p - panel.xy) / panel.zw;
  bool on = all(greaterThanEqual(uv, vec2(0.0))) && all(lessThanEqual(uv, vec2(1.0)));
  color = on ? mix(vec4(blank, 0.0), texture(view, vec2(uv.x, 1.0 - uv.y)), shown) : vec4(1.0, 1.0, 1.0, 0.0);
}`,fa=`${re}
uniform sampler2D behind;
uniform vec2 size;
uniform vec4 panel;
uniform vec3 spot;
uniform vec2 lean;
uniform float time;
out vec4 color;
void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y);
  vec2 uv = (p - panel.xy) / panel.zw;
  vec2 q = (p - spot.xy - vec2(0.5 + lean.x, 1.5) * spot.z) / spot.z;
  float shadow = 0.0;
  for (float s = -1.0; s < 2.0; s += 2.0) {
    vec2 e = (q - vec2(s * 3.28 * cos(lean.x), 0.0)) / vec2(3.0, 2.6);
    float d = pow(pow(abs(e.x), 3.0) + pow(abs(e.y), 3.0), 0.3333);
    shadow = max(shadow, 0.17 * smoothstep(1.3, 0.5, d));
  }
  color = vec4(0.0, 0.0, 0.0, shadow * 0.55);
  if (all(greaterThanEqual(uv, vec2(0.0))) && all(lessThanEqual(uv, vec2(1.0)))) {
    vec4 t = texelFetch(behind, ivec2(gl_FragCoord.xy), 0);
    float spark = 0.82 + 0.36 * sin(time * 2.6 + t.a * 50.0 + dot(p, vec2(0.031, 0.19)));
    vec3 c = mix(t.rgb, vec3(1.0, 0.985, 0.95), 0.4);
    c += vec3(1.0, 0.97, 0.9) * t.a * mix(1.0, spark, smoothstep(0.5, 0.6, uv.y)) * 0.9;
    color = vec4(min(c, 1.0) * (1.0 - shadow), 1.0);
  }
}`,Ee=`${re}
layout(location = 0) in vec3 at;
layout(location = 1) in vec3 normal;
uniform vec2 size;
uniform vec3 spot;
uniform mat3 pose;
out vec3 n;
out vec3 local;
out vec3 view;
void main() {
  vec3 p = pose * (at + vec3(0.0, 0.0, 1.2));
  float w = 1.0 - p.z / 40.0;
  vec2 s = spot.xy + vec2(p.x, -p.y) * spot.z / w;
  vec2 ndc = vec2(s.x, size.y - s.y) / size * 2.0 - 1.0;
  gl_Position = vec4(ndc * w, -p.z / 24.0 * w, w);
  n = pose * normal;
  local = at;
  view = normalize(vec3(-p.xy, 40.0 - p.z));
}`,ia=`
float lamp(vec3 r, vec3 at, vec2 half_, float soft) {
  vec3 z = normalize(at), x = normalize(cross(vec3(0.0, 1.0, 0.0), z)), y = cross(z, x);
  float f = dot(r, z);
  if (f <= 0.0) return 0.0;
  vec2 q = abs(vec2(dot(r, x), dot(r, y)) / f) - half_;
  return smoothstep(soft, -soft, max(q.x, q.y));
}
vec3 studio(vec3 r) {
  vec3 c = mix(vec3(0.16, 0.16, 0.17), vec3(0.015), smoothstep(-0.7, 0.3, r.y));
  c += vec3(2.6, 2.64, 2.7) * lamp(r, vec3(-0.6, 1.0, 0.95), vec2(0.8, 0.2), 0.07);
  c += vec3(1.6, 1.58, 1.5) * lamp(r, vec3(1.5, 0.35, 0.45), vec2(0.16, 0.9), 0.06);
  c += vec3(0.3) * lamp(r, vec3(0.1, -1.0, 0.5), vec2(0.9, 0.12), 0.2);
  return c;
}`,na=`${re}
in vec3 n;
in vec3 local;
in vec3 view;
uniform vec4 was;
uniform vec4 now;
uniform float turned;
uniform float steel;
uniform float solid;
out vec4 color;
${ia}
float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  vec2 e = vec2(0.0, 1.0);
  return mix(
    mix(mix(hash(i), hash(i + e.yxx), f.x), mix(hash(i + e.xyx), hash(i + e.yyx), f.x), f.y),
    mix(mix(hash(i + e.xxy), hash(i + e.yxy), f.x), mix(hash(i + e.xyy), hash(i + e.yyy), f.x), f.y),
    f.z);
}
/** rgb is the colour, w says how much it is mottled like tortoiseshell. */
vec3 plate(vec4 k) {
  if (k.w < 0.01) return k.rgb;
  float m = noise(local * 1.1 + 4.0) * 0.65 + noise(local * 2.7) * 0.35;
  return mix(k.rgb, vec3(0.035, 0.018, 0.012), smoothstep(0.62, 0.34, m) * k.w);
}
void main() {
  vec3 v = normalize(view), m = normalize(n);
  if (dot(m, v) < 0.0) m = -m;
  // A new colour runs through the frame from one ear to the other.
  float run = smoothstep(-0.7, 0.7, turned * 17.0 - 8.5 - local.x);
  vec3 base = mix(plate(was), plate(now), run);
  vec3 r = reflect(-v, m);
  float skin = 0.045 + 0.955 * pow(1.0 - max(dot(m, v), 0.0), 5.0);
  float day = 0.5 + 0.5 * m.y;
  float key = max(dot(m, normalize(vec3(-0.5, 0.8, 0.7))), 0.0);
  vec3 c = base * (0.34 + 0.4 * day + 0.95 * key) + studio(r) * mix(skin * 1.5, 0.75, steel) * (1.0 - 0.3 * steel);
  if (steel > 0.5) c = studio(r) * 0.8 + 0.2;
  color = vec4(pow(c, vec3(0.4545)), solid);
}`,ca=`${re}
in vec3 n;
in vec3 local;
in vec3 view;
uniform sampler2D behind;
uniform vec2 size;
uniform vec4 panel;
uniform vec3 spot;
uniform vec3 was;
uniform vec3 now;
uniform float turned;
out vec4 color;
${ia}
void main() {
  vec3 v = normalize(view), m = normalize(n);
  if (dot(m, v) < 0.0) m = -m;
  vec2 q = vec2(abs(local.x) - 3.28, local.y) / vec2(2.62, 2.24);
  float rim = dot(q, q);
  // Bent light: the world shifts a little at the centre and more towards the edge.
  vec2 push = (m.xy * 0.62 + q * vec2(sign(local.x), 1.0) * rim * 0.26) * spot.z;
  vec2 at = (gl_FragCoord.xy - push) / size;
  vec4 t = texture(behind, at);
  // Red and blue part ways by a hair at the edge.
  t.r = mix(t.r, texture(behind, at - push * 0.018 / size).r, smoothstep(0.3, 1.0, rim));
  t.b = mix(t.b, texture(behind, at + push * 0.018 / size).b, smoothstep(0.3, 1.0, rim));
  vec2 p = vec2(at.x * size.x, size.y - at.y * size.y);
  vec2 uv = (p - panel.xy) / panel.zw;
  vec2 in2 = smoothstep(vec2(-0.0015), vec2(0.0015), uv) * smoothstep(vec2(1.0015), vec2(0.9985), uv);
  float on = in2.x * in2.y;

  float run = smoothstep(-0.7, 0.7, turned * 15.0 - 7.5 - local.x);
  vec3 tint = mix(was, now, run);
  float fade = mix(0.78, 1.12, smoothstep(1.0, -1.0, q.y));
  // Over the picture: more contrast, more colour, the hue of the glass, next to no glare.
  float grey = dot(t.rgb, vec3(0.3, 0.59, 0.11));
  vec3 rich = max(mix(vec3(grey), t.rgb, 1.22), 0.0);
  rich = mix(rich, rich * rich * (3.0 - 2.0 * rich), 0.55);
  vec3 scene = rich * mix(vec3(1.0), tint * 1.45, 0.66) * fade + t.a * 0.05;
  // Over the white page: plain dark glass, and the words below stay readable through it.
  vec3 page = t.rgb * pow(tint, vec3(1.5)) * 0.74 * fade;
  float low = min(page.r, min(page.g, page.b));

  vec3 r = reflect(-v, m);
  float skin = 0.05 + 0.95 * pow(1.0 - max(dot(m, v), 0.0), 5.0);
  vec3 shine = studio(r) * skin * 0.95;
  float edge = smoothstep(0.7, 1.05, rim) * 0.22;
  vec4 over = vec4(page - low, 1.0 - low);
  vec4 c = mix(over, vec4(scene, 1.0), on);
  c.rgb = c.rgb * (1.0 - edge) + shine;
  color = vec4(min(c.rgb, 1.0), max(c.a, min(1.0, max(shine.r, shine.b))));
}`;var pa=14,Ua=[.72,.8,.85];function ma(t,o){let e=t.getContext("webgl2",{antialias:!0,premultipliedAlpha:!0});if(!e)return null;let d=e.getExtension("KHR_parallel_shader_compile"),u=(n,T)=>{let F=e.createProgram();for(let[B,H]of[[e.VERTEX_SHADER,n],[e.FRAGMENT_SHADER,T]]){let P=e.createShader(B);P&&(e.shaderSource(P,H),e.compileShader(P),e.attachShader(F,P),e.deleteShader(P))}e.linkProgram(F);let A=new Map;return{p:F,at:B=>(A.has(B)||A.set(B,e.getUniformLocation(F,B)),A.get(B)??null)}},[l,c,M,w,v]=[u(Fe,da),u(Fe,sa),u(Fe,fa),u(Ee,na),u(Ee,ca)],f=e.createVertexArray(),m=n=>{let T=e.createVertexArray();e.bindVertexArray(T),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,n.points,e.STATIC_DRAW),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ELEMENT_ARRAY_BUFFER,n.index,e.STATIC_DRAW);for(let F of[0,1])e.enableVertexAttribArray(F),e.vertexAttribPointer(F,3,e.FLOAT,!1,24,F*12);return{array:T,count:n.index.length}},D=la(),[E,C,O]=[m(D.frame),m(D.steel),m(D.lens)],r=(n,T)=>{let F=e.createTexture();e.bindTexture(e.TEXTURE_2D,F),e.texStorage2D(e.TEXTURE_2D,1,e.RGBA8,n,T);for(let _ of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D,_,e.CLAMP_TO_EDGE);e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR);let A=e.createFramebuffer();return e.bindFramebuffer(e.FRAMEBUFFER,A),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,F,0),{texture:F,buffer:A,w:n,h:T}},g=n=>{n&&(e.deleteTexture(n.texture),e.deleteFramebuffer(n.buffer))},S=null,I=null,Y=0,k=0,y=null,x=null,[G,p,R]=[1,1,1],q={x:0,y:0,w:1,h:1},K=()=>{if(k=0,!I||e.isContextLost())return;if(d&&!e.getProgramParameter(l.p,d.COMPLETION_STATUS_KHR)){k=requestAnimationFrame(K);return}e.bindFramebuffer(e.FRAMEBUFFER,I.buffer),e.viewport(0,0,I.w,I.h),e.disable(e.DEPTH_TEST),e.disable(e.BLEND),e.enable(e.SCISSOR_TEST);let n=Math.ceil(I.h/pa);if(e.scissor(0,I.h-n*(Y+1),I.w,n),e.useProgram(l.p),e.uniform2f(l.at("size"),I.w,I.h),e.uniform1f(l.at("focus"),Math.max(I.w*1.02,I.h*.74)),e.bindVertexArray(f),e.drawArrays(e.TRIANGLES,0,3),e.disable(e.SCISSOR_TEST),Y++,Y<pa){k=requestAnimationFrame(K);return}g(S),S=I,I=null,o()};return{size:(n,T,F,A)=>{[G,p,R,q]=[n,T,F,A];let[_,B]=[Math.round(G*R),Math.round(p*R)];if(!y||y.w!==_||y.h!==B){t.width=_,t.height=B,g(y),y=r(_,B),x&&(e.deleteFramebuffer(x.buffer),e.deleteRenderbuffer(x.color),e.deleteRenderbuffer(x.depth));let[U,oe,Z]=[e.createFramebuffer(),e.createRenderbuffer(),e.createRenderbuffer()],j=Math.min(4,e.getParameter(e.MAX_SAMPLES));e.bindFramebuffer(e.FRAMEBUFFER,U);for(let[J,ue,le]of[[oe,e.RGBA8,e.COLOR_ATTACHMENT0],[Z,e.DEPTH_COMPONENT24,e.DEPTH_ATTACHMENT]])e.bindRenderbuffer(e.RENDERBUFFER,J),e.renderbufferStorageMultisample(e.RENDERBUFFER,j,ue,_,B),e.framebufferRenderbuffer(e.FRAMEBUFFER,le,e.RENDERBUFFER,J);x={buffer:U,color:oe,depth:Z}}let H=Math.min(R,Math.sqrt(13e5/(A.w*A.h))),[P,z]=[Math.round(A.w*H),Math.round(A.h*H)],W=U=>U&&U.w===P&&U.h===z;W(I)||!I&&W(S)||(g(I),I=r(P,z),Y=0,k||(k=requestAnimationFrame(K)))},draw:(n,T,F,A,_)=>{if(!x||!y||e.isContextLost())return;let[B,H,P,z,W,U]=[Math.cos(n.yaw),Math.sin(n.yaw),Math.cos(n.pitch),Math.sin(n.pitch),Math.cos(n.roll),Math.sin(n.roll)],oe=[W*B+U*z*H,U*P,-W*H+U*z*B,-U*B+W*z*H,W*P,U*H+W*z*B,P*H,-z,P*B],Z=s=>(e.useProgram(s.p),e.uniform2f(s.at("size"),t.width,t.height),e.uniform4f(s.at("panel"),q.x*R,q.y*R,q.w*R,q.h*R),e.uniform3f(s.at("spot"),n.x*R,n.y*R,n.unit*R),e.uniformMatrix3fv(s.at("pose"),!1,oe),s),j=s=>{e.bindVertexArray(s.array),e.drawElements(e.TRIANGLES,s.count,e.UNSIGNED_SHORT,0)},J=s=>{e.enable(e.DEPTH_TEST);let h=Z(w);e.uniform4fv(h.at("was"),F.was.plate),e.uniform4fv(h.at("now"),F.now.plate),e.uniform1f(h.at("turned"),F.turned),e.uniform1f(h.at("solid"),s),e.uniform1f(h.at("steel"),0),j(E),e.uniform1f(h.at("steel"),1),j(C),e.disable(e.DEPTH_TEST)};e.viewport(0,0,t.width,t.height),e.disable(e.BLEND),e.disable(e.DEPTH_TEST),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,x.buffer),e.clearColor(1,1,1,0),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT);let ue=Z(c);e.uniform3fv(ue.at("blank"),Ua),e.uniform1f(ue.at("shown"),S?_:0),e.bindTexture(e.TEXTURE_2D,S?.texture??null),e.bindVertexArray(f),e.drawArrays(e.TRIANGLES,0,3),J(0),e.bindFramebuffer(e.READ_FRAMEBUFFER,x.buffer),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,y.buffer);let[le,fe]=[t.width,t.height];e.blitFramebuffer(0,0,le,fe,0,0,le,fe,e.COLOR_BUFFER_BIT,e.NEAREST),e.bindFramebuffer(e.FRAMEBUFFER,null),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.bindTexture(e.TEXTURE_2D,y.texture);let pe=Z(M);e.uniform1f(pe.at("time"),A),e.uniform2f(pe.at("lean"),n.yaw,n.pitch),e.bindVertexArray(f),e.drawArrays(e.TRIANGLES,0,3),J(1),e.enable(e.DEPTH_TEST);let i=Z(v);e.uniform3fv(i.at("was"),T.was.tint),e.uniform3fv(i.at("now"),T.now.tint),e.uniform1f(i.at("turned"),T.turned),j(O)},free:()=>{cancelAnimationFrame(k);for(let n of[S,I,y])g(n)}}}var de=(t,o,e)=>Math.min(e,Math.max(o,t)),xa=9,se={yaw:-.42,pitch:.13,roll:.035};function La({lens:t,frame:o,children:e}){let d=$(null),u=$(null),l=$(null),c=$(null),M=$((m,D)=>{}),w=$({lens:t,frame:o}),[v,f]=ee(!1);return ne(()=>{let[m,D,E,C]=[d.current,u.current,l.current,c.current];if(!m||!D||!E||!C)return;let O=matchMedia("(prefers-reduced-motion: reduce)").matches,r=0,g=0,S=ma(D,()=>{r=1,D.dataset.on="",P()});if(!S){f(!0);return}let[I,Y]=[1,1],k={x:0,y:0,w:1,h:1},y={x:0,y:0},x={x:0,y:0,unit:40,...se},G={x:0,y:0,yaw:0,pitch:0,roll:0},p={x:0,y:0,yaw:se.yaw,pitch:se.pitch,roll:se.roll},R={x:0,y:0},q=null,K=0,Pe={was:w.current.lens,now:w.current.lens,turned:1},be={was:w.current.frame,now:w.current.frame,turned:1},[n,T,F,A,_]=[0,0,0,0,!0],B=()=>{S.draw(x,Pe,be,F,g*g*(3-2*g));let[i,s]=[x.unit*12.6,x.unit*5.6];C.style.width=`${i}px`,C.style.height=`${s}px`,C.style.transform=`translate(${x.x-i/2}px, ${x.y-s/2}px)`},H=i=>{let s=Math.min(.033,(i-(T||i-16))/1e3);T=i,A+=s;let h=q!==null;r&&g<1&&(g=O?1:Math.min(1,g+s/.7),h=!0);for(let ie of[Pe,be])ie.turned<1&&(ie.turned=O?1:Math.min(1,ie.turned+s/.75),h=!0);let V={x:p.x+y.x,y:p.y+y.y};if(O)Object.assign(x,V),[x.yaw,x.pitch,x.roll]=[p.yaw,p.pitch,p.roll];else{let ie={...V,yaw:p.yaw+de(G.x/2600,-.42,.42),pitch:p.pitch+de(G.y/3e3,-.35,.35),roll:p.roll+de(G.x/6500,-.16,.16)};for(let X of["x","y","yaw","pitch","roll"]){let De=X==="x"||X==="y",[ka,Pa]=De?q?[420,38]:[120,19]:[70,12.5];for(let We=0;We<2;We++)G[X]+=((ie[X]-x[X])*ka-G[X]*Pa)*(s/2),x[X]+=G[X]*(s/2);Math.abs(ie[X]-x[X])>(De?.1:6e-4)&&(h=!0),Math.abs(G[X])>(De?1:.004)&&(h=!0)}}let N=!O&&A<xa;N&&(F+=s*Math.min(1,(xa-A)/2)),B(),n=(h||N)&&_&&!document.hidden?requestAnimationFrame(H):0,n||(T=0)},P=()=>{!n&&_&&!document.hidden&&(n=requestAnimationFrame(H))},z=()=>{let[i,s]=[m.getBoundingClientRect(),E.getBoundingClientRect()];if(!i.width||!s.width)return;let h=x.unit,V=I===1;[I,Y]=[i.width,i.height],k={x:s.left-i.left,y:s.top-i.top,w:s.width,h:s.height};let N=k.w<I-1;x.unit=N?Math.min(I*.0372,Y*.068,78):Math.min(I*.063,k.h*.1,46),y.x=N?k.x+k.w*.32:I*.45,y.y=N?k.y+k.h*.5:k.y+k.h*.62,p.x=R.x*k.w,p.y=R.y*k.h,(V||h!==x.unit)&&(x.x=y.x+p.x,x.y=y.y+p.y,G.x=G.y=0),S.size(I,Y,Math.min(devicePixelRatio||1,I>1700?1.25:1.75),k),B(),P()},W=()=>{let[i,s]=[x.unit*6.3,x.unit*2.8],h=k.w<I-1,V=de(y.x+p.x,h?k.x+i*.35:i*.5,I-i*.5),N=de(y.y+p.y,k.y+s*.6,k.y+k.h-s*.5);p.x=V-y.x,p.y=N-y.y,R.x=p.x/k.w,R.y=p.y/k.h},U=(i,s)=>{let[h,V]=[(i-x.x)/I,(s-x.y)/Y],N=K?.34:.62;p.yaw=se.yaw*(1-K)+de(h*1.5,-N,N),p.pitch=se.pitch*(1-K)+de(V*.8,-.34,.34),p.roll=se.roll*(1-K)},oe=i=>{let s=m.getBoundingClientRect();return[i.clientX-s.left,i.clientY-s.top]},Z=i=>{if(i.button)return;let[s,h]=oe(i);C.setPointerCapture(i.pointerId),q={dx:y.x+p.x-s,dy:y.y+p.y-h},K=1,p.yaw=p.pitch=p.roll=0,C.dataset.held="",A=0,P()},j=i=>{let[s,h]=oe(i);A=0,q?(p.x=s+q.dx-y.x,p.y=h+q.dy-y.y):i.pointerType==="mouse"&&!O&&U(s,h),P()},J=()=>{q&&(q=null,delete C.dataset.held,W(),P())},ue=()=>{q||O||(U(x.x,x.y),P())},le=i=>{let s={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[i.key];s&&(i.preventDefault(),K=1,p.yaw=p.pitch=p.roll=0,p.x+=s[0]*48,p.y+=s[1]*48,W(),A=0,P())};M.current=(i,s)=>{for(let[h,V]of[[Pe,i],[be,s]])h.now!==V&&(h.turned>.5&&(h.was=h.now),h.now=V,h.turned=0);A=0,P()},z();let fe=new ResizeObserver(z);fe.observe(m),fe.observe(E);let pe=new IntersectionObserver(([i])=>{_=i.isIntersecting,P()});return pe.observe(m),m.addEventListener("pointermove",j),m.addEventListener("pointerleave",ue),C.addEventListener("pointerdown",Z),C.addEventListener("pointerup",J),C.addEventListener("pointercancel",J),C.addEventListener("keydown",le),document.addEventListener("visibilitychange",P),()=>{cancelAnimationFrame(n),S.free(),fe.disconnect(),pe.disconnect(),m.removeEventListener("pointermove",j),m.removeEventListener("pointerleave",ue),C.removeEventListener("pointerdown",Z),C.removeEventListener("pointerup",J),C.removeEventListener("pointercancel",J),C.removeEventListener("keydown",le),document.removeEventListener("visibilitychange",P)}},[]),ne(()=>M.current(t,o),[t,o]),a.createElement("section",{className:b.stage,ref:d,"aria-label":"Noon sunglasses"},a.createElement("div",{className:b.view,ref:l}),e,a.createElement("canvas",{className:b.paper,ref:u,hidden:v}),v?a.createElement("svg",{className:b.flat,viewBox:"-7 -3.4 14 6.8",role:"img"},a.createElement("title",null,`Noon in ${o.name} with ${t.name} lenses`),[-1,1].map(m=>a.createElement("path",{key:m,d:ra(m,.2),style:{fill:`rgb(${t.tint.map(D=>Math.round(D*150)).join(" ")} / 0.78)`}})),a.createElement("path",{d:"M-0.900 -0.900Q0 -1.500 0.900 -0.900"})):a.createElement("button",{ref:c,type:"button",className:b.handle,"aria-label":"Sunglasses. Drag them over the view, or move them with the arrow keys"}))}function Ia(){return a.createElement("svg",{className:b.unseen,"aria-hidden":"true"},a.createElement("defs",null,a.createElement("linearGradient",{id:"halm-matt",x1:"0",y1:"0",x2:"0",y2:"1"},a.createElement("stop",{offset:"0",stopColor:"#5b5c61"}),a.createElement("stop",{offset:"0.22",stopColor:"#35363a"}),a.createElement("stop",{offset:"1",stopColor:"#151517"})),a.createElement("linearGradient",{id:"halm-round",x1:"0",y1:"0",x2:"1",y2:"0"},a.createElement("stop",{offset:"0",stopColor:"#1a1a1c"}),a.createElement("stop",{offset:"0.2",stopColor:"#6b6c72"}),a.createElement("stop",{offset:"0.36",stopColor:"#2f3034"}),a.createElement("stop",{offset:"0.8",stopColor:"#17171a"}),a.createElement("stop",{offset:"1",stopColor:"#3b3c41"})),a.createElement("linearGradient",{id:"halm-steel",x1:"0",y1:"0",x2:"0",y2:"1"},a.createElement("stop",{offset:"0",stopColor:"#f4f5f7"}),a.createElement("stop",{offset:"0.45",stopColor:"#a5a8ae"}),a.createElement("stop",{offset:"0.6",stopColor:"#70737a"}),a.createElement("stop",{offset:"1",stopColor:"#cfd1d5"})),a.createElement("linearGradient",{id:"halm-cloth",x1:"0",y1:"0",x2:"1",y2:"1"},a.createElement("stop",{offset:"0",stopColor:"#8d9298"}),a.createElement("stop",{offset:"1",stopColor:"#5d6269"})),a.createElement("filter",{id:"halm-soft",x:"-30%",y:"-200%",width:"160%",height:"500%"},a.createElement("feGaussianBlur",{stdDeviation:"7"})),a.createElement("filter",{id:"halm-felt",x:"0",y:"0",width:"100%",height:"100%"},a.createElement("feTurbulence",{type:"fractalNoise",baseFrequency:"0.9",numOctaves:"3",seed:"4"}),a.createElement("feColorMatrix",{values:"0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.42 0 0 0 -0.13"}),a.createElement("feComposite",{in2:"SourceGraphic",operator:"in",result:"n"}),a.createElement("feMerge",null,a.createElement("feMergeNode",{in:"SourceGraphic"}),a.createElement("feMergeNode",{in:"n"})))))}var Ge="M66 48C40 70 34 122 74 140s104 14 116-20-22-62-62-60-70 28-58 54 52 34 82 18 30-46 4-52-46 8-46 24",Oa={case:{ground:[120,156,88],art:a.createElement(a.Fragment,null,a.createElement("path",{d:"M28 108c0-34 18-52 50-52h84c32 0 50 18 50 52 0 30-16 44-46 44H74c-30 0-46-14-46-44Z",fill:"url(#halm-matt)",filter:"url(#halm-felt)"}),a.createElement("path",{d:"M29 105q91 15 182 0",fill:"none",stroke:"#0a0a0b",strokeWidth:"2.4"}),a.createElement("path",{d:"M29 107.500q91 15 182 0",fill:"none",stroke:"#77787e",strokeWidth:"0.9"}),a.createElement("path",{d:"M39 96c3-20 17-31 41-31h80c24 0 38 11 41 31",fill:"none",stroke:"#8b8c92",strokeWidth:"1.1",strokeDasharray:"4 3"}),a.createElement("rect",{x:"107",y:"103",width:"26",height:"17",rx:"4",fill:"url(#halm-steel)"}),a.createElement("circle",{cx:"120",cy:"111.500",r:"2.600",fill:"#4a4c51"}))},cord:{ground:[122,158,80],art:a.createElement(a.Fragment,null,a.createElement("g",{fill:"none",strokeLinecap:"round"},a.createElement("path",{d:Ge,stroke:"#1a1a1c",strokeWidth:"7"}),a.createElement("path",{d:Ge,stroke:"#6c6d73",strokeWidth:"4",strokeDasharray:"2.500 5"}),a.createElement("path",{d:Ge,stroke:"#a9aab0",strokeWidth:"1.400",strokeDasharray:"1.500 6"})),a.createElement("g",{fill:"none",stroke:"#1a1a1c",strokeWidth:"4"},a.createElement("path",{d:"M66 48c8-8 10-20 4-26s-15 0-14 10 5 14 10 16Z"}),a.createElement("path",{d:"M110 102c10-3 20 1 22 8s-7 11-14 6-9-9-8-14Z"})),a.createElement("rect",{x:"59",y:"43",width:"13",height:"11",rx:"2.500",fill:"url(#halm-steel)",transform:"rotate(-42 65 48)"}),a.createElement("rect",{x:"103",y:"97",width:"11",height:"10",rx:"2.500",fill:"url(#halm-steel)",transform:"rotate(60 108 102)"}))},cloth:{ground:[120,158,78],art:a.createElement(a.Fragment,null,a.createElement("path",{d:"M46 62 168 44l28 88-122 26Z",fill:"#4b5057"}),a.createElement("path",{d:"M48 56 170 38l26 86-122 26Z",fill:"url(#halm-cloth)",filter:"url(#halm-felt)"}),a.createElement("path",{d:"m48 56 61 72 87-4-26-86Z",fill:"#fff",opacity:"0.1"}),a.createElement("path",{d:"m48 56 61 70 87-2",fill:"none",stroke:"#3f444a",strokeWidth:"1.400"}),a.createElement("path",{d:"m109 126-35 24",fill:"none",stroke:"#3f444a",strokeWidth:"1.400"}),a.createElement("path",{d:"M54 60 167 43.500l24 77",fill:"none",stroke:"#c9ccd1",strokeWidth:"1",strokeDasharray:"3 2.500",opacity:"0.7"}),a.createElement("path",{d:"m172 103 15-3 5 17-15 3Z",fill:"#f3f3f1"}))},spray:{ground:[122,166,46],art:a.createElement(a.Fragment,null,a.createElement("rect",{x:"107",y:"18",width:"26",height:"30",rx:"4",fill:"url(#halm-round)"}),a.createElement("rect",{x:"104",y:"46",width:"32",height:"9",rx:"2",fill:"url(#halm-steel)"}),a.createElement("path",{d:"M104 55h32c12 3 18 10 18 22v78c0 7-4 11-11 11H97c-7 0-11-4-11-11V77c0-12 6-19 18-22Z",fill:"url(#halm-round)"}),a.createElement("rect",{x:"86",y:"88",width:"68",height:"52",fill:"#efeeea"}),a.createElement("path",{d:"M86 88h9v52h-9ZM146 88h8v52h-8Z",fill:"#1b1b1e",opacity:"0.13"}),a.createElement("text",{x:"120",y:"112",textAnchor:"middle",fontSize:"16",fill:"#1d1d20",className:b.mark},"Halm"),a.createElement("path",{d:"M104 122h32M110 128h20",stroke:"#8a8a8e",strokeWidth:"1.300"}),a.createElement("path",{d:"M95 74v84",stroke:"#fff",strokeWidth:"2.400",opacity:"0.22",strokeLinecap:"round"}))},driver:{ground:[120,146,82],art:a.createElement(a.Fragment,null,a.createElement("g",{transform:"rotate(-24 120 96)"},a.createElement("rect",{x:"24",y:"93",width:"84",height:"6",rx:"1.500",fill:"url(#halm-steel)"}),a.createElement("path",{d:"M24 93h-9l-5 2v2l5 2h9Z",fill:"#8e9197"}),a.createElement("rect",{x:"102",y:"87",width:"12",height:"18",rx:"2.500",fill:"url(#halm-steel)"}),a.createElement("rect",{x:"112",y:"83",width:"92",height:"26",rx:"6",fill:"url(#halm-matt)"}),a.createElement("path",{d:"M124 83v26M130 83v26M136 83v26M142 83v26M148 83v26M154 83v26M160 83v26M166 83v26",stroke:"#0c0c0d",strokeWidth:"2"}),a.createElement("path",{d:"M116 87.500h84",stroke:"#a7a8ae",strokeWidth:"1.200",opacity:"0.5"}),a.createElement("circle",{cx:"212",cy:"96",r:"11",fill:"url(#halm-steel)"})),[0,1,2,3].map(t=>a.createElement("g",{key:t,transform:`translate(${126+t*20} ${150-t*3})`},a.createElement("path",{d:"M-1.800 0h3.600v11L0 14l-1.800-3Z",fill:"#7d8087"}),a.createElement("ellipse",{rx:"5.500",ry:"3.600",fill:"url(#halm-steel)"}),a.createElement("path",{d:"M-3.500 1 3.500-1",stroke:"#4d5056",strokeWidth:"1.200"}))))},pouch:{ground:[120,162,70],art:a.createElement(a.Fragment,null,a.createElement("path",{d:"M52 58q0-12 12-12h112q12 0 12 12l6 88q1 16-16 16H62q-17 0-16-16Z",fill:"url(#halm-matt)",filter:"url(#halm-felt)"}),a.createElement("path",{d:"M51 62q-1-16 13-16h112q14 0 13 16c-2 30-34 46-69 46S53 92 51 62Z",fill:"#434449",filter:"url(#halm-felt)"}),a.createElement("path",{d:"M51 64c3 29 35 45 69 45s66-16 69-45",fill:"none",stroke:"#0f0f10",strokeWidth:"2",opacity:"0.65"}),a.createElement("path",{d:"M58 66c5 22 32 35 62 35s57-13 62-35",fill:"none",stroke:"#b6b7bc",strokeWidth:"1",strokeDasharray:"4 3",opacity:"0.75"}),a.createElement("circle",{cx:"120",cy:"90",r:"6",fill:"url(#halm-steel)"}),a.createElement("circle",{cx:"120",cy:"90",r:"3",fill:"none",stroke:"#63666c"}))}};function ha({id:t}){let{ground:o,art:e}=Oa[t];return a.createElement("svg",{className:b.thing,viewBox:"0 0 240 190","aria-hidden":"true"},a.createElement("ellipse",{cx:o[0]+6,cy:o[1]+6,rx:o[2],ry:"7",fill:"#1a1a1c",opacity:"0.34",filter:"url(#halm-soft)"}),a.createElement("g",null,e))}var _a=({tint:t})=>`rgb(${t.map(o=>Math.round(o*225)).join(" ")})`,Ha=({plate:t})=>`rgb(${t.slice(0,3).map(o=>Math.round(Math.max(o,.008)**.4545*255)).join(" ")})`;function Ca({name:t,all:o,value:e,color:d,onPick:u}){return a.createElement("fieldset",{className:b.choice},a.createElement("legend",null,t," ",a.createElement("span",null,e.name)),a.createElement("div",null,o.map(l=>a.createElement("label",{key:l.id,style:{"--dot":d(l)}},a.createElement("input",{type:"radio",name:t,checked:l.id===e.id,onChange:()=>u(l),"aria-label":l.name}),a.createElement("span",{"data-look":l.id})))))}function ga(){let[t,o]=ee(Re[1]),[e,d]=ee(qe[0]),[u,l]=ee([]),[c,M]=ee(!1),[w,v]=ee(!1),f=$(0),m=$(null),D=u.reduce((r,g)=>r+g.count,0),E=u.reduce((r,g)=>r+g.count*g.price,0),C=r=>l(g=>g.some(S=>S.id===r.id)?g.map(S=>S.id===r.id?{...S,count:S.count+1}:S):[...g,{...r,count:1}]),O=r=>l(g=>g.map(S=>S.id===r?{...S,count:S.count-1}:S).filter(S=>S.count>0));return ne(()=>()=>clearTimeout(f.current),[]),ne(()=>{if(!c)return;let r=g=>{m.current?.contains(g.target)||M(!1)};return document.addEventListener("pointerdown",r),()=>document.removeEventListener("pointerdown",r)},[c]),a.createElement(a.Fragment,null,a.createElement(La,{lens:t,frame:e},a.createElement("header",{className:b.top},a.createElement("a",{className:b.brand,href:"#halm"},"Halm"),a.createElement("nav",{"aria-label":"Main"},a.createElement("a",{href:"#glasses"},"Glasses"),a.createElement("a",{href:"#care"},"Care")),a.createElement("div",{className:b.bag,ref:m,onKeyDown:r=>{r.key==="Escape"&&M(!1)}},a.createElement("button",{type:"button","aria-expanded":c,onClick:()=>M(!c)},a.createElement(Ie,{size:19,strokeWidth:1.6,"aria-hidden":"true"}),"Bag ",a.createElement("b",null,D)),c&&a.createElement("section",{"aria-label":"Your bag"},u.length?a.createElement(a.Fragment,null,a.createElement("ul",null,u.map(r=>a.createElement("li",{key:r.id},a.createElement("p",null,r.count>1?`${r.count} \xD7 ${r.name}`:r.name,a.createElement("small",null,r.note)),a.createElement("span",null,ce(r.count*r.price)),a.createElement("button",{type:"button","aria-label":`Take out one ${r.name}`,onClick:()=>O(r.id)},a.createElement(he,{size:17,"aria-hidden":"true"}))))),a.createElement("p",{className:b.total},"Total ",a.createElement("span",null,ce(E)))):a.createElement("p",null,"Nothing in it yet.")))),a.createElement("div",{className:b.words,id:"glasses"},a.createElement("h1",null,"Noon"),a.createElement("p",null,"Sunglasses for hard light. The glare goes, the lake stays."),a.createElement(Ca,{name:"Lens",all:Re,value:t,color:_a,onPick:r=>o(r)}),a.createElement("p",{className:b.fact},"Lets ",t.light,"% of the light through, for ",t.note,"."),a.createElement(Ca,{name:"Frame",all:qe,value:e,color:Ha,onPick:r=>d(r)}),a.createElement("button",{type:"button",className:b.buy,onClick:()=>{C({id:`noon-${t.id}-${e.id}`,name:"Noon",note:`${e.name}, ${t.name} lens`,price:Ue}),v(!0),clearTimeout(f.current),f.current=window.setTimeout(()=>v(!1),1800)}},w?a.createElement(xe,{size:20,strokeWidth:1.8,"aria-hidden":"true"}):null,w?"In your bag":"Add to bag",a.createElement("span",null,ce(Ue))))),a.createElement("section",{className:b.care,id:"care","aria-labelledby":"care-title"},a.createElement("h2",{id:"care-title"},"Look after them"),a.createElement("ul",null,ea.map(r=>{let g=u.find(S=>S.id===r.id)?.count??0;return a.createElement("li",{key:r.id},a.createElement(ha,{id:r.id}),a.createElement("div",null,a.createElement("h3",null,r.name),a.createElement("p",null,r.about)),a.createElement("span",{className:b.price},ce(r.price)),a.createElement("button",{type:"button","data-has":g?"":void 0,"aria-label":`Add ${r.name} to the bag${g?`, ${g} in it`:""}`,onClick:()=>C({id:r.id,name:r.name,note:r.about,price:r.price})},g||a.createElement(Le,{size:20,strokeWidth:1.7,"aria-hidden":"true"})))}))),a.createElement("footer",{className:b.foot},a.createElement("span",null,"Halm"),a.createElement("p",null,"We tighten, polish and re-lens every pair we ever made. Just post it.")),a.createElement("span",{className:b.unseen,role:"status"},D?`${D} in the bag, ${ce(E)}`:""))}var Ea=Je({subsets:["latin"],weight:"400",variable:"--font-halm"}),Ga=$e({subsets:["latin"],variable:"--font-halm-text"});function we(){return a.createElement("main",{className:`${b.root} ${Ea.variable} ${Ga.variable}`},a.createElement(Ia,null),a.createElement(ga,null))}var ze=t=>typeof t=="function"||t&&typeof t=="object"&&t.$$typeof,Sa=void 0,wa=ze(we)?we:ze(Sa)?Sa:Object.values(ke).find(ze),Be=document.getElementById("root");Be&&wa?Ne(Be).render(a.createElement(wa)):Be&&(Be.textContent="Template failed to load.");})();
