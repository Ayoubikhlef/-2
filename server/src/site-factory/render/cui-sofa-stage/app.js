(()=>{var aa=Object.defineProperty;var ta=(a,u)=>{for(var s in u)aa(a,s,{get:u[s],enumerable:!0})};var L=window.React,p=L,ue=L.useState,ce=L.useRef,be=L.useEffect,ca=L.useCallback,pa=L.useMemo,ma=L.useLayoutEffect,La=L.useContext,xa=L.createContext,Ia=L.memo,ha=L.useId,Ca=L.Fragment,ga=L.useReducer,Sa=L.useImperativeHandle,pe=L.forwardRef,wa=L.useSyncExternalStore,ka=L.useTransition,Pa=L.useDeferredValue,Aa=L.useDebugValue,le=L.createElement,ba=L.cloneElement,Ma=L.isValidElement,Ba=L.Children,va=L.StrictMode,Fa=L.Suspense,ya=L.Profiler,Da=L.startTransition,Ra=L.version,Ta=L.Component,qa=L.PureComponent,_a=L.lazy;var Me=window.ReactDOM,Be=Me.createRoot,Oa=Me.hydrateRoot;var fe={};ta(fe,{default:()=>se});var ve={};function Fe(a){return String(a).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function oa(a){return a.replace(/_/g," ")}function ua(a,u){u=u||{};let s=oa(a),e="cf-f-"+Fe(s),I='"'+s+'", sans-serif',r="";if(u.variable&&(r="cf-v-"+Fe(u.variable.replace(/^--/,"")),!ve[r]&&typeof document<"u")){ve[r]=1;let k=document.createElement("style");k.textContent="."+r+"{"+u.variable+":"+I+";}",document.head.appendChild(k)}return{className:e,variable:r,style:{fontFamily:I}}}var ye=a=>ua("Gabarito",a);var De=a=>a.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),la=a=>a.replace(/^([A-Z])|[\s-_]+(\w)/g,(u,s,e)=>e?e.toUpperCase():s.toLowerCase()),he=a=>{let u=la(a);return u.charAt(0).toUpperCase()+u.slice(1)},me=(...a)=>a.filter((u,s,e)=>!!u&&u.trim()!==""&&e.indexOf(u)===s).join(" ").trim();var Re={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var Te=pe(({color:a="currentColor",size:u=24,strokeWidth:s=2,absoluteStrokeWidth:e,className:I="",children:r,iconNode:k,...g},y)=>le("svg",{ref:y,...Re,width:u,height:u,stroke:a,strokeWidth:e?Number(s)*24/Number(u):s,className:me("lucide",I),...g},[...k.map(([B,R])=>le(B,R)),...Array.isArray(r)?r:[r]]));var qe=(a,u)=>{let s=pe(({className:e,...I},r)=>le(Te,{ref:r,iconNode:u,className:me(`lucide-${De(he(a))}`,`lucide-${a}`,e),...I}));return s.displayName=he(a),s};var da=[["path",{d:"M20 6 9 17l-5-5",key:"1gmf2c"}]],de=qe("check",da);var V=[{id:"tomato",name:"Tomato wool",price:1690,kind:0,colour:"#cb3a22",second:"#ef6a45",still:"./pictures/tomato.webp",pillow:1},{id:"butter",name:"Butter cord",price:1590,kind:1,colour:"#e9b84c",second:"#f3cf74",still:"./pictures/butter.webp",pillow:4},{id:"ink",name:"Ink velvet",price:1840,kind:2,colour:"#212d63",second:"#7d92e6",still:"./pictures/ink.webp",pillow:0},{id:"snow",name:"Snow boucl\xE9",price:1920,kind:3,colour:"#e9e2d3",second:"#fbf6ea",still:"./pictures/snow.webp",pillow:2},{id:"picnic",name:"Picnic check",price:1640,kind:4,colour:"#efe6d4",second:"#3f7a5a",still:"./pictures/picnic.webp",pillow:0}];var W={root:"o",hero:"a",head:"i",stage:"t",foot:"n",about:"s",covers:"e",buy:"r"};var N=(a,u)=>({at:[a,.06,u],half:[.055,.062,.055],r:.05,wood:!0}),Ce=[{at:[0,.225,.02],half:[1.02,.115,.43],r:.09,crease:.4},{at:[0,.47,-.35],half:[1.05,.34,.13],r:.12,lean:.1,crease:.5},{at:[-1,.39,.03],half:[.185,.28,.49],r:.17,puff:[.03,.03,.02],pipe:2},{at:[1,.39,.03],half:[.185,.28,.49],r:.17,puff:[.03,.03,.02],pipe:2},{at:[-.412,.425,.115],half:[.408,.115,.4],r:.075,puff:[0,.055,.02],pipe:1,crease:1},{at:[.412,.425,.115],half:[.408,.115,.4],r:.075,puff:[0,.055,.02],pipe:1,crease:1},{at:[-.41,.72,-.165],half:[.4,.235,.115],r:.1,puff:[0,.03,.06],lean:.24,pipe:2,crease:1.3},{at:[.41,.72,-.165],half:[.4,.235,.115],r:.1,puff:[0,.03,.06],lean:.24,pipe:2,crease:1.3},{at:[-.63,.69,.09],half:[.2,.2,.05],r:.045,puff:[0,0,.065],lean:.34,roll:.13,pipe:2,crease:1.4},N(-.86,.36),N(.86,.36),N(-.86,-.3),N(.86,-.3)],Ue=8,Oe=[{at:[0,.225,.02],half:[.44,.115,.43],r:.09,crease:.4},{at:[0,.47,-.35],half:[.46,.34,.13],r:.12,lean:.1},{at:[-.42,.39,.03],half:[.165,.28,.49],r:.15,puff:[.03,.03,.02],pipe:2},{at:[.42,.39,.03],half:[.165,.28,.49],r:.15,puff:[.03,.03,.02],pipe:2},{at:[0,.425,.115],half:[.27,.115,.4],r:.075,puff:[0,.055,.02],pipe:1,crease:1},{at:[0,.72,-.165],half:[.29,.235,.115],r:.1,puff:[0,.03,.06],lean:.24,pipe:2,crease:1.3},N(-.34,.36),N(.34,.36)],He=[{at:[0,.28,0],half:[.36,.2,.36],r:.18,puff:[.03,.05,.03],pipe:1,crease:1},N(-.2,.2),N(.2,.2),N(-.2,-.2),N(.2,-.2)],_e=([a,u,s],e=0,I=0)=>{let[r,k,g,y]=[Math.cos(I),Math.sin(I),Math.cos(e),Math.sin(e)],B=a*r-u*k,R=a*k+u*r;return[B,R*g+s*y,s*g-R*y]},sa=([a,u,s],e=0,I=0)=>{let[r,k,g,y]=[Math.cos(I),Math.sin(I),Math.cos(e),Math.sin(e)],B=u*g-s*y,R=s*g+u*y;return[a*r+B*k,B*r-a*k,R]},re=(a,u)=>{let e=sa([u[0]-a.at[0],u[1]-a.at[1],u[2]-a.at[2]],a.lean,a.roll).map((r,k)=>Math.abs(r)-a.half[k]+a.r);return Math.hypot(...e.map(r=>Math.max(r,0)))+Math.min(0,Math.max(...e))-a.r},Ee=(a,u)=>{let s=9;for(let e of a)s=Math.min(s,re(e,u));return s};function Ge(a,u,s){let e=2;for(let I=0;I<90&&e<12;I++){let r=u.map((g,y)=>g+s[y]*e),k=Ee(a,r);if(k<.003){let g=a.reduce((q,U,E)=>re(U,r)<re(a[q],r)?E:q,0),y=.004,B=[0,1,2].map(q=>{let U=[...r];return U[q]+=y,re(a[g],U)-re(a[g],r)}),R=Math.hypot(...B)||1;return{part:g,p:r,n:B.map(q=>q/R)}}e+=Math.max(.004,k)}return null}var ge=12,X=5;function Ve(a,u=14){let s=[],e=[];return a.forEach((I,r)=>{let{half:k,r:g,puff:y=[0,0,0],pipe:B,wood:R,crease:q=0}=I,U=R?2:u,E=U+X*2,z=k.map(l=>l-g),h=z.map(l=>l+g*Math.PI/4),t=(l,c)=>l<X?[-z[c],(l-X)/X*(Math.PI/4)]:l>X+U?[z[c],(l-X-U)/X*(Math.PI/4)]:[z[c]*((l-X)/U*2-1),0],D=s.length/ge,n=[],v=[],o=[];for(let l=0;l<3;l++)for(let c of[-1,1]){let A=l===0?2:0,b=l===1?2:1,P=n.length;for(let _=0;_<=E;_++)for(let M=0;M<=E;M++){let[x,F]=t(M,A),[K,Z]=t(_,b),G=[0,0,0];G[l]=c,G[A]=Math.tan(F),G[b]=Math.tan(Z);let J=Math.hypot(...G),T=[0,0,0];T[l]=c*z[l]+G[l]/J*g,T[A]=x+G[A]/J*g,T[b]=K+G[b]/J*g;let oe=T.map((i,C)=>1-(i/k[C])**2),Y=T.map((i,C)=>i/k[C]*y[C]*oe[(C+1)%3]*oe[(C+2)%3]),j=r*2.7,ne=q*.0035*(Math.sin(T[0]*17+T[1]*9+j)*Math.sin(T[2]*13-T[1]*21+j)+.7*Math.sin(T[0]*7-T[2]*23+T[1]*15+j*2));for(let i=0;i<3;i++)T[i]+=Y[i]+G[i]/J*ne;let $=x+g*F,ee=K+g*Z,ae=l===1?[$,c*ee]:[$,h[2]+h[1]-ee];l===0&&(ae[0]+=.31);let f=1;if(B!==void 0){let i=h[A]-Math.abs($),C=h[b]-Math.abs(ee);f=l===B?Math.min(i,C):A===B?i:C}n.push(T),v.push([ae[0],ae[1],f,r,R?1:0])}let O=c*(l===0||l===1?-1:1)>0;for(let _=0;_<E;_++)for(let M=0;M<E;M++){let x=P+_*(E+1)+M,F=x+E+1;O?o.push(x,x+1,F,x+1,F+1,F):o.push(x,F,x+1,x+1,F,F+1)}}let d=new Map,S=l=>l.map(c=>Math.round(c*5e3)).join(),m=n.map(S);for(let l=0;l<o.length;l+=3){let[c,A,b]=[n[o[l]],n[o[l+1]],n[o[l+2]]],P=A.map((M,x)=>M-c[x]),O=b.map((M,x)=>M-c[x]),_=[P[1]*O[2]-P[2]*O[1],P[2]*O[0]-P[0]*O[2],P[0]*O[1]-P[1]*O[0]];for(let M of[o[l],o[l+1],o[l+2]]){let x=d.get(m[M])??[0,0,0];for(let F=0;F<3;F++)x[F]+=_[F];d.set(m[M],x)}}n.forEach((l,c)=>{let A=d.get(m[c]),b=Math.hypot(...A)||1,P=_e(A.map(M=>M/b),I.lean,I.roll),O=_e(l,I.lean,I.roll).map((M,x)=>M+I.at[x]),_=1;for(let[M,x]of[[.02,.9],[.05,.75],[.11,.6],[.22,.42],[.4,.22]]){let F=O.map((Z,G)=>Z+P[G]*M),K=Math.min(Ee(a,F),F[1]+.02);_-=x*Math.max(0,M-K)/M/2.2}s.push(...O,...P,...v[c],Math.max(.05,_))});for(let l of o)e.push(D+l)}),{data:new Float32Array(s),index:new Uint32Array(e)}}var ze=a=>({a:a.flatMap(u=>[...u.at,u.r]),b:a.flatMap(u=>[...u.half,u.lean??0]),n:a.length});var Se=`#version 300 es
precision highp float;
precision highp int;
uniform vec4 u_place;   // x, z, cos and sin of the turn
uniform vec4 u_view;    // cos and sin of the pitch, distance, height looked at
uniform vec4 u_screen;  // scale x, scale y, shift x, shift y
uniform vec4 u_box[13];
uniform vec4 u_half[13];
uniform int u_boxes;
const vec3 SUN = vec3(-.46, .74, .49);

vec3 toRoom(vec3 p) { return vec3(p.x * u_place.z + p.z * u_place.w, p.y, p.z * u_place.z - p.x * u_place.w); }
vec3 fromRoom(vec3 p) { return vec3(p.x * u_place.z - p.z * u_place.w, p.y, p.z * u_place.z + p.x * u_place.w); }

vec4 project(vec3 room) {
  vec3 v = room - vec3(0., u_view.w, 0.);
  float up = v.y * u_view.x - v.z * u_view.y;
  float deep = u_view.z - v.y * u_view.y - v.z * u_view.x;
  return vec4(v.x * u_screen.x + u_screen.z * deep, up * u_screen.y + u_screen.w * deep,
    (deep - 2.) / 12. * 2. * deep - deep, deep);
}
float solid(vec3 p) {
  float least = 9.;
  for (int i = 0; i < u_boxes; i++) {
    vec3 q = p - u_box[i].xyz;
    float c = cos(u_half[i].w), s = sin(u_half[i].w);
    q.yz = vec2(q.y * c - q.z * s, q.z * c + q.y * s);
    vec3 d = abs(q) - u_half[i].xyz + u_box[i].w;
    least = min(least, length(max(d, 0.)) + min(0., max(d.x, max(d.y, d.z))) - u_box[i].w);
  }
  return least;
}
/** 1 in the light, 0 in the shadow, with a soft edge that widens with the distance. */
float sun(vec3 p, float soft) {
  vec3 to = normalize(fromRoom(SUN));
  float light = 1., t = .03;
  for (int i = 0; i < 17; i++) {
    float d = solid(p + to * t);
    light = min(light, .5 + .5 * d * soft / t);
    t += clamp(d * .75, .025, .15);
  }
  light = clamp(light, 0., 1.);
  return light * light * (3. - 2. * light);
}
`,We=`${Se}
layout(location = 0) in vec3 a_at;
layout(location = 1) in vec3 a_normal;
layout(location = 2) in vec3 a_cloth;
layout(location = 3) in vec3 a_part;
uniform vec4 u_press[3];  // where, and how deep
uniform vec4 u_push[3];   // which way, and which part
uniform float u_roll;
uniform float u_pillow;
out float v_other;
out vec3 v_at, v_room, v_normal, v_cloth;
out vec4 v_dent;
out vec3 v_light;
void main() {
  vec3 p = a_at, n = a_normal;
  v_dent = vec4(0.);
  for (int i = 0; i < 3; i++) {
    if (abs(a_part.x - u_push[i].w) > .5 || abs(u_press[i].w) < .0005) continue;
    vec3 d = a_at - u_press[i].xyz;
    float q = dot(d, d) / .05;
    float dent = exp(-q), rim = .2 * q * exp(-q * .62);
    p += u_push[i].xyz * u_press[i].w * (dent - rim);
    n += d * (-2. / .05 * (dent + .1 * exp(-q * .62))) * u_press[i].w;
    v_dent = vec4(d, max(v_dent.w, dent * u_press[i].w));
  }
  // The new cover comes rolling over the old one as a soft fold.
  float sweep = a_at.x + a_at.y * .35 - a_at.z * .12;
  float f = (sweep - u_roll) / .05;
  float fold = exp(-f * f) * (1. - a_part.y);
  p += normalize(a_normal) * .035 * fold;
  n = normalize(normalize(n) + vec3(-1., -.35, .12) * f * fold * -1.1);
  v_at = a_at;
  v_other = abs(a_part.x - u_pillow) < .5 ? 1. : 0.;
  v_cloth = a_cloth;
  v_normal = toRoom(n);
  v_room = toRoom(p) + vec3(u_place.x, 0., u_place.y);
  v_light = vec3(sun(a_at + a_normal * .025, 5.), a_part.z, a_part.y);
  gl_Position = project(v_room);
}`,Ne=`${Se}
in vec3 v_at, v_room, v_normal, v_cloth;
in vec4 v_dent;
in vec3 v_light;
in float v_other;
uniform int u_kind[4];
uniform vec3 u_colour[4];
uniform vec3 u_second[4];
uniform float u_roll;
uniform float u_texel;
out vec4 ink;

float hash(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
float clouds(vec2 p) {
  float sum = 0., much = .55;
  for (int i = 0; i < 4; i++) { sum += noise(p) * much; p = mat2(1.6, 1.2, -1.2, 1.6) * p + 3.7; much *= .5; }
  return sum;
}
float curls(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  float least = 1.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 c = vec2(x, y);
    vec2 o = c + vec2(hash(i + c), hash(i + c + 7.7)) * .8 - f + .1;
    least = min(least, dot(o, o));
  }
  return least;
}
/** Yarn that curls back on itself. */
float loops(vec2 q) { return curls(q * 74. + vec2(noise(q * 60.), noise(q * 60. + 9.)) * 1.5); }
/** Height of the cloth in millimetres. */
float weave(int kind, vec2 q) {
  if (kind == 0) return noise(q * vec2(300., 190.)) * .8 + noise(q * 70.) * 1.2;
  if (kind == 1) return 5. * sqrt(abs(sin(q.x * 118.))) + noise(q * vec2(260., 120.)) * .7;
  if (kind == 2) return noise(q * vec2(150., 34.)) * .5;
  if (kind == 3) return 8. * (1. - loops(q)) + noise(q * 280.) * 2.2;
  return (sin(q.x * 640.) + sin(q.y * 640.)) * .28 + noise(q * vec2(220., 60.)) * .8;
}
vec3 dye(int side, int kind, vec2 q) {
  vec3 a = u_colour[side], b = u_second[side];
  if (kind == 0) return mix(a, b, noise(q * 150.) * .34 + noise(q * 9.) * .16);
  if (kind == 1) return mix(a * .62, b, sqrt(abs(sin(q.x * 118.)))) ;
  if (kind == 2) return mix(a * .72, a * 1.35, smoothstep(.2, .85, clouds(q * 5.)));
  if (kind == 3) return mix(a * .74, b, smoothstep(.8, .0, loops(q)) * .75 + noise(q * 230.) * .3);
  vec2 c = abs(fract(q / .105) - .5);
  vec2 band = smoothstep(.25 - .02, .25 + .02, c);
  return mix(a, b, (band.x + band.y) * .5 * (.9 + .1 * noise(q * 300.)));
}
void main() {
  vec3 n = normalize(v_normal);
  float sweep = v_at.x + v_at.y * .35 - v_at.z * .12 + (noise(v_at.xy * 9.) - .5) * .02;
  int side = (sweep < u_roll ? 1 : 0) + (v_other > .5 ? 2 : 0);
  int kind = u_kind[side];
  vec2 q = v_cloth.xy;
  float wood = v_light.z;
  vec3 eye = normalize(vec3(0., u_view.w, 0.) + u_view.z * vec3(0., u_view.y, u_view.x) - v_room);
  vec3 base; float bloom, shine = 0.;
  if (wood > .5) {
    base = mix(vec3(.33, .16, .075), vec3(.5, .27, .13), noise(vec2(v_at.x * 160., v_at.y * 14.)));
    bloom = 0.; shine = .25;
  } else {
    // A frame along the threads, from the way the picture changes from dot to dot.
    vec3 px = dFdx(v_room), py = dFdy(v_room);
    vec2 qx = dFdx(q), qy = dFdy(q);
    float turned = sign(qx.x * qy.y - qx.y * qy.x);
    vec3 t = normalize((px * qy.y - py * qx.y) * turned + 1e-7);
    vec3 b = normalize((py * qx.x - px * qy.x) * turned + 1e-7);
    float e = max(.0006, u_texel * .7);
    float h = weave(kind, q);
    vec2 slope = vec2(weave(kind, q + vec2(e, 0.)) - h, weave(kind, q + vec2(0., e)) - h) * .001 / e;
    // Creases run out from a pressed place.
    float around = atan(v_dent.x + v_dent.z, v_dent.y + v_dent.x * .5);
    float crease = v_dent.w * 5. * sin(around * 9. + length(v_dent.xyz) * 22.);
    n = normalize(n - (t * slope.x + b * slope.y) * .62 + t * crease * .35);
    base = dye(side, kind, q);
    // Piping: a round cord along the edge, with a shadow on both sides of it.
    float pipe = v_cloth.z / .0095;
    if (abs(pipe) < 2.6) {
      float cord = sqrt(max(0., 1. - pipe * pipe));
      base = mix(base, u_colour[side] * (kind == 4 ? .92 : .95), step(abs(pipe), 1.));
      base *= mix(.66, 1.08, max(cord, smoothstep(1., 2.6, abs(pipe))));
    }
    bloom = kind == 2 ? 1. : kind == 1 ? .42 : kind == 3 ? .3 : .24;
  }
  float ao = v_light.y, sunny = v_light.x;
  float toSun = dot(n, normalize(SUN));
  float lit = max(0., (toSun + .22) / 1.22) * mix(.12, 1., sunny);
  float edge = 1. - max(0., dot(n, eye));
  vec3 sky = mix(vec3(.24, .2, .18), vec3(.62, .63, .69), n.y * .5 + .5);
  vec3 c = base * (sky * ao * .74 + vec3(1.09, 1.03, .95) * lit * mix(.6, 1., ao));
  c += u_second[side] * bloom * pow(edge, 2.6) * (.3 + .7 * lit) * ao * (1. - step(.5, wood));
  c += shine * pow(max(0., dot(reflect(-eye, n), normalize(SUN))), 24.);
  // A dark line under the fold.
  c *= 1. - .5 * exp(-pow((sweep - u_roll - .06) / .035, 2.)) * (1. - wood);
  c = c / (1. + .16 * c);
  ink = vec4(pow(max(c, 0.), vec3(1. / 2.2)), 1.);
}`,Xe=`${Se}
layout(location = 0) in vec2 a_at;
out float v_dark;
out vec2 v_edge;
void main() {
  vec3 room = vec3(a_at.x * 2.2, 0., a_at.y * 1.7);
  vec3 p = fromRoom(room);
  float under = 0.;
  under += max(0., .1 - solid(p + vec3(0., .05, 0.))) * 3.2;
  under += max(0., .3 - solid(p + vec3(0., .16, 0.))) * 1.5;
  v_dark = (1. - sun(p, 2.6)) * .3 + under * .5;
  v_edge = a_at;
  gl_Position = project(room + vec3(u_place.x, 0., u_place.y));
}`,Ke=`#version 300 es
precision highp float;
precision highp int;
in float v_dark;
in vec2 v_edge;
uniform vec3 u_shade;
out vec4 ink;
void main() {
  vec2 e = smoothstep(1., .72, abs(v_edge));
  float a = clamp(v_dark, 0., .8) * e.x * e.y;
  ink = vec4(u_shade * a, a);
}`;var Ze=.25,Q=7,Je=.42,[Le,xe]=[Math.cos(Ze),Math.sin(Ze)],we=a=>[1,3,5].map(u=>(Number.parseInt(a.slice(u,u+2),16)/255)**2.2);function Qe(a,u,s){let e=a.getContext("webgl2",{alpha:!0,antialias:!0});if(!e)return null;let I=(t,D)=>{let n=e.createProgram();for(let[o,d]of[[e.VERTEX_SHADER,t],[e.FRAGMENT_SHADER,D]]){let S=e.createShader(o);if(!S)return null;e.shaderSource(S,d),e.compileShader(S),e.attachShader(n,S)}if(e.linkProgram(n),!e.getProgramParameter(n,e.LINK_STATUS))return console.warn(e.getProgramInfoLog(n),...(e.getAttachedShaders(n)??[]).map(o=>e.getShaderInfoLog(o))),null;let v=new Map;return{p:n,at:o=>(v.has(o)||v.set(o,e.getUniformLocation(n,o)),v.get(o)??null)}},r=I(We,Ne),k=I(Xe,Ke);if(!r||!k)return null;let g=(t,D)=>{let{data:n,index:v}=Ve(t,D),o=e.createVertexArray();e.bindVertexArray(o),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,n,e.STATIC_DRAW);for(let d=0;d<4;d++)e.enableVertexAttribArray(d),e.vertexAttribPointer(d,3,e.FLOAT,!1,ge*4,d*12);return e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ELEMENT_ARRAY_BUFFER,v,e.STATIC_DRAW),{vao:o,count:v.length,box:ze(t)}},y=[g(Oe,10),g(He,10),g(Ce,16)],B=76,R=56,q=[],U=[];for(let t=0;t<=R;t++)for(let D=0;D<=B;D++){q.push(D/B*2-1,t/R*2-1);let n=t*(B+1)+D;D<B&&t<R&&U.push(n,n+1,n+B+1,n+1,n+B+2,n+B+1)}let E=e.createVertexArray();return e.bindVertexArray(E),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array(q),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ELEMENT_ARRAY_BUFFER,new Uint16Array(U),e.STATIC_DRAW),{draw:t=>{let D=Math.round(t.w*t.sharp),n=Math.round(t.h*t.sharp);(a.width!==D||a.height!==n)&&(a.width=D,a.height=n),e.viewport(0,0,D,n),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA);let v=[{at:t.chair,yaw:.72,from:s[0],to:s[0],roll:-9},{at:t.pouf,yaw:.4,from:s[1],to:s[1],roll:-9},{at:[0,0],yaw:t.yaw,from:t.from,to:t.to,roll:t.roll}],o=(d,S)=>{let{at:m,yaw:l}=v[S],{box:c}=y[S];e.uniform4f(d.at("u_place"),m[0],m[1],Math.cos(l),Math.sin(l)),e.uniform4f(d.at("u_view"),Le,xe,Q,Je),e.uniform4f(d.at("u_screen"),2*Q*t.unit/t.w,2*Q*t.unit/t.h,t.x/t.w*2-1,1-t.y/t.h*2),e.uniform4fv(d.at("u_box"),c.a),e.uniform4fv(d.at("u_half"),c.b),e.uniform1i(d.at("u_boxes"),c.n)};e.disable(e.DEPTH_TEST),e.useProgram(k.p),e.uniform3fv(k.at("u_shade"),we(u).map(d=>d**(1/2.2))),e.bindVertexArray(E);for(let d=0;d<3;d++)o(k,d),e.drawElements(e.TRIANGLES,U.length,e.UNSIGNED_SHORT,0);e.enable(e.DEPTH_TEST),e.enable(e.CULL_FACE),e.useProgram(r.p),e.uniform1f(r.at("u_texel"),1/(t.unit*t.sharp));for(let d=0;d<3;d++){let{from:S,to:m,roll:l}=v[d],c=[S,m,V[S.pillow],V[m.pillow]];o(r,d),e.uniform1f(r.at("u_pillow"),d===2?Ue:-1);let A=d===2?t.presses:[];for(let b=0;b<3;b++){let P=A[b];e.uniform4f(r.at(`u_press[${b}]`),P?.p[0]??0,P?.p[1]??0,P?.p[2]??0,P?.deep??0),e.uniform4f(r.at(`u_push[${b}]`),-(P?.n[0]??0),-(P?.n[1]??0),-(P?.n[2]??0),P?.part??-1)}e.uniform1iv(r.at("u_kind"),c.map(b=>b.kind)),e.uniform3fv(r.at("u_colour"),c.flatMap(b=>we(b.colour))),e.uniform3fv(r.at("u_second"),c.flatMap(b=>we(b.second))),e.uniform1f(r.at("u_roll"),l),e.bindVertexArray(y[d].vao),e.drawElements(e.TRIANGLES,y[d].count,e.UNSIGNED_INT,0)}e.disable(e.CULL_FACE)},pick:(t,D,n)=>{let[v,o]=[Math.cos(t.yaw),Math.sin(t.yaw)],d=A=>[A[0]*v-A[2]*o,A[1],A[2]*v+A[0]*o],S=(D-t.x)/t.unit/Q,m=-(n-t.y)/t.unit/Q,l=[S,m*Le-xe,-m*xe-Le],c=Math.hypot(...l);return Ge(Ce,d([0,Je+Q*xe,Q*Le]),d(l.map(A=>A/c)))},lost:()=>e.isContextLost()}}var ke=-.42,te=1.8,Pe=a=>(Math.round(a*180/Math.PI)%360+360)%360,fa=a=>`\u20AC${a.toLocaleString("en")}`;function Ye(){let a=ce(null),u=ce(null),s=ce({turn:h=>{},sit:()=>{},cover:h=>{}}),[e,I]=ue(!1),[r,k]=ue(0),[g,y]=ue([]),[B,R]=ue(Pe(ke)),q=V[r];be(()=>{let h=a.current,t=u.current;if(!h||!t)return;let D=getComputedStyle(h).getPropertyValue("--sec-shadow").trim(),n=Qe(t,D,[V[2],V[1]]);if(!n)return;let v=matchMedia("(prefers-reduced-motion: reduce)").matches,o={w:1,h:1,unit:1,x:0,y:0,sharp:Math.min(2,devicePixelRatio||1),yaw:ke,presses:[],from:V[0],to:V[0],roll:te,chair:[0,0],pouf:[0,0]},d=v?0:-3.8,S=ke,m=null,l=null,c=0,A=0,b=!0,P=0,O=!1,_=v,M=f=>{let i=f-(A||f-16);A=f;let C=Math.min(.034,i/1e3);P=i>28&&i<250?P+1:Math.max(0,P-.5),P>24&&o.sharp>1&&(P=0,o.sharp=Math.max(1,o.sharp-.5));let H=!!m;if(m?.turning){let w=(m.at-m.x)/(o.unit*1.05);m.x=m.at,o.yaw+=w,d+=(w/Math.max(C,.008)-d)*.35}else S!==null?(d+=((S-o.yaw)*30-d*9.5)*C,o.yaw+=d*C,Math.abs(S-o.yaw)<.001&&Math.abs(d)<.004&&(S=null),H=!0):Math.abs(d)>.004&&(d*=Math.exp(-C*1.9),o.yaw+=d*C,H=!0);v&&S!==null&&(o.yaw=S,d=0,S=null);for(let w of o.presses){w.tap>0&&(w.tap-=C,w.tap<=0&&(w.goal=0));let[ie,ea]=w.goal?[90,17]:[210,9.5];w.speed+=((w.goal-w.deep)*ie-w.speed*ea)*C,w.deep+=w.speed*C,v&&(w.deep=w.goal)}o.presses=o.presses.filter(w=>w.goal||Math.abs(w.deep)>6e-4||Math.abs(w.speed)>.006),o.presses.length&&(H=!0),o.roll<te&&(o.roll=v?te:Math.min(te,o.roll+C*(l?5:2.5)),H=!0),o.roll>=te&&l&&(o.from=o.to,o.to=l,o.roll=v?te:-1.4,l=null,H=!0),!_&&S===null&&(_=!0,Z(.32,.5),H=!0),n.draw(o),H?c=requestAnimationFrame(M):(c=0,R(Pe(o.yaw)))},x=()=>{O||c||!b||document.hidden||n.lost()||(A=0,c=requestAnimationFrame(M))},F=()=>{cancelAnimationFrame(c),c=0},K=(f,i,C=0)=>{let H=n.pick(o,f,i);if(!H||H.part>8)return null;let w=H.part>3?.115:.05,ie={...H,deep:0,speed:0,goal:w,tap:C};return o.presses=[...o.presses.slice(-2),ie],x(),ie},Z=(f=.3,i=.32)=>{K(o.x+f*o.unit,o.y+.02*o.unit,i)};s.current={turn:f=>{S=(S??o.yaw)+f,R(Pe(S)),x()},sit:()=>Z(),cover:f=>{l=f,x()}};let G=f=>{let i=t.getBoundingClientRect();return[f.clientX-i.left,f.clientY-i.top]},J=f=>{if(f.button||m)return;let[i,C]=G(f);n.pick(o,i,C)&&(t.setPointerCapture(f.pointerId),S=null,d=0,_=!0,m={id:f.pointerId,x:i,at:i,turning:!1},t.dataset.held="",K(i,C),x())},T=()=>{for(let f of o.presses)f.goal&&f.tap<=0&&(f.tap=.09)},oe=f=>{let[i,C]=G(f);if(!m){f.pointerType==="mouse"&&t.toggleAttribute("data-over",!!n.pick(o,i,C));return}f.pointerId===m.id&&(m.at=i,!m.turning&&Math.abs(i-m.x)>7&&(m.turning=!0,m.x=i,T()))},Y=f=>{!m||f.pointerId!==m.id||(m=null,delete t.dataset.held,v&&(d=0),d=Math.max(-9,Math.min(9,d)),T(),x())},j=()=>{if(O)return;let f=t.clientWidth,i=t.clientHeight,C=Math.max(Math.min(f*.236,i*.4),Math.min(f*.385,i*.27)),H=f>=1e3,w=f/2/C;Object.assign(o,{w:f,h:i,unit:C,x:f/2,y:i*Number(getComputedStyle(h).getPropertyValue("--stand")),chair:H?[-Math.max(2.3,w+.2),-.1]:[-w-.1,-1.7],pouf:H?[Math.max(1.95,w-.16),.25]:[w-.12,1.15]}),c||n.draw(o)};j(),I(!0),x();let ne=new ResizeObserver(j);ne.observe(t);let $=new IntersectionObserver(([f])=>{b=f.isIntersecting,b?x():F()});$.observe(h);let ee=()=>document.hidden?F():x(),ae=()=>{F(),I(!1)};return t.addEventListener("pointerdown",J),t.addEventListener("pointermove",oe),t.addEventListener("pointerup",Y),t.addEventListener("pointercancel",Y),t.addEventListener("webglcontextlost",ae),document.addEventListener("visibilitychange",ee),()=>{O=!0,F(),ne.disconnect(),$.disconnect(),t.removeEventListener("pointerdown",J),t.removeEventListener("pointermove",oe),t.removeEventListener("pointerup",Y),t.removeEventListener("pointercancel",Y),t.removeEventListener("webglcontextlost",ae),document.removeEventListener("visibilitychange",ee)}},[]);let U=h=>{let t={ArrowLeft:-.35,ArrowDown:-.35,ArrowRight:.35,ArrowUp:.35}[h.key];if(t)s.current.turn(t);else if(h.key==="Enter"||h.key===" ")s.current.sit();else return;h.preventDefault()},E=h=>{k(h),s.current.cover(V[h])},z=g.includes(r);return p.createElement("section",{className:W.hero,ref:a},p.createElement("header",{className:W.head},p.createElement("nav",{"aria-label":"Main"},p.createElement("a",{href:"#sofas"},"Sofas"),p.createElement("a",{href:"#fabrics"},"Fabrics"),p.createElement("a",{href:"#showroom"},"Showroom")),p.createElement("p",{"aria-live":"polite"},"Bag ",p.createElement("span",null,g.length))),p.createElement("h1",null,"dollop"),p.createElement("div",{className:W.stage,role:"slider",tabIndex:e?0:-1,"aria-label":"Turn the sofa. Enter presses a cushion.","aria-valuemin":0,"aria-valuemax":359,"aria-valuenow":B,"aria-valuetext":`${B} degrees, ${q.name}`,"aria-disabled":!e||void 0,onKeyDown:U},!e&&p.createElement("img",{src:q.still,alt:"",draggable:!1}),p.createElement("canvas",{ref:u,"data-on":e||void 0})),p.createElement("div",{className:W.foot},p.createElement("p",{className:W.about},"A big soft two-seater. Turn it, sit on it, it comes back up."),p.createElement("div",{className:W.covers},p.createElement("div",{role:"radiogroup","aria-label":"Fabric"},V.map((h,t)=>p.createElement("label",{key:h.id,style:{"--a":h.colour,"--b":h.second}},p.createElement("input",{type:"radio",name:"fabric",checked:t===r,onChange:()=>E(t),"aria-label":h.name}),p.createElement("span",{"data-kind":h.id})))),p.createElement("p",{"aria-live":"polite"},q.name)),p.createElement("button",{type:"button",className:W.buy,onClick:()=>y(h=>z?h.filter(t=>t!==r):[...h,r]),"aria-pressed":z},z?p.createElement(p.Fragment,null,p.createElement(de,{size:18,strokeWidth:2.4,"aria-hidden":"true"})," In your bag"):p.createElement(p.Fragment,null,"Add to bag, ",fa(q.price)))))}var na=ye({subsets:["latin"],variable:"--font-dollop"});function se(){return p.createElement("main",{className:`${W.root} ${na.variable}`},p.createElement(Ye,null))}var Ae=a=>typeof a=="function"||a&&typeof a=="object"&&a.$$typeof,je=void 0,$e=Ae(se)?se:Ae(je)?je:Object.values(fe).find(Ae),Ie=document.getElementById("root");Ie&&$e?Be(Ie).render(p.createElement($e)):Ie&&(Ie.textContent="Template failed to load.");})();
