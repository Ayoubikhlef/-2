(()=>{var yt=Object.defineProperty;var Pt=(t,o)=>{for(var l in o)yt(t,l,{get:o[l],enumerable:!0})};var I=window.React,e=I,T=I.useState,E=I.useRef,ne=I.useEffect,Kt=I.useCallback,Ra=I.useMemo,$t=I.useLayoutEffect,Ua=I.useContext,_a=I.createContext,Zt=I.memo,Jt=I.useId,Yt=I.Fragment,jt=I.useReducer,Qt=I.useImperativeHandle,Oe=I.forwardRef,eo=I.useSyncExternalStore,ao=I.useTransition,to=I.useDeferredValue,oo=I.useDebugValue,Se=I.createElement,ro=I.cloneElement,lo=I.isValidElement,uo=I.Children,so=I.StrictMode,fo=I.Suspense,io=I.Profiler,no=I.startTransition,co=I.version,po=I.Component,mo=I.PureComponent,xo=I.lazy;var Oa=window.ReactDOM,Ha=Oa.createRoot,Lo=Oa.hydrateRoot;var Me={};Pt(Me,{default:()=>Pe});var Ea={};function Ga(t){return String(t).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function Mt(t){return t.replace(/_/g," ")}function At(t,o){o=o||{};let l=Mt(t),u="cf-f-"+Ga(l),d='"'+l+'", sans-serif',a="";if(o.variable&&(a="cf-v-"+Ga(o.variable.replace(/^--/,"")),!Ea[a]&&typeof document<"u")){Ea[a]=1;let c=document.createElement("style");c.textContent="."+a+"{"+o.variable+":"+d+";}",document.head.appendChild(c)}return{className:u,variable:a,style:{fontFamily:d}}}var za=t=>At("Encode_Sans",t);var ce=(t,o)=>t+o/60,S=[{id:"marrowby",name:"Marrowby",at:ce(21,10),km:0,board:!0,note:"The beds are made when you board. Doors open at 20:40."},{id:"fennick",name:"Fennick",at:ce(22,5),km:68,board:!0,note:"The last town with shops open. Dinner is served from here."},{id:"low-tarn",name:"Low Tarn",at:ce(23,40),km:187,board:!0,note:"Ten minutes beside the lake. Look left, towards the water."},{id:"kelderwick",name:"Kelderwick",at:ce(26,15),km:402,board:!1,note:"We change engines and drivers. You will not notice a thing."},{id:"saint-orla",name:"Saint Orla",at:ce(29,50),km:705,board:!1,note:"First light, and fresh bread comes on board."},{id:"pellmouth",name:"Pellmouth",at:ce(31,24),km:824,board:!1,note:"End of the line, two hundred steps from the beach."}],pe=S[0],y=S[S.length-1],q=t=>{let o=Math.round(t*60);return`${String(Math.floor(o/60)%24).padStart(2,"0")}:${String(o%60).padStart(2,"0")}`},Na=t=>{let o=Math.round(t*60);return`${Math.floor(o/60)} h ${String(o%60).padStart(2,"0")}`},He=[{id:"shared",name:"Four berths",beds:4,price:69,what:"Two bunks on each side and a curtain for every berth. You share with others, or fill it with friends.",has:["Duvet and pillow","Reading lamp","A locker for each berth"]},{id:"pair",name:"Two berths",beds:2,price:109,what:"One bed above the other, a table by the window and a door that locks. Booked together or for one.",has:["Duvet and pillow","Washbasin","Table for two"]},{id:"solo",name:"One berth",beds:1,price:169,what:"A room of your own, with the bed along the window. You can watch the night lying down.",has:["Wide bed","Washbasin","Shower along the corridor"]}],la=t=>He.find(o=>o.id===t)??He[0],da=[{no:1,kind:"shared",taken:[1,2]},{no:2,kind:"shared",taken:[4]},{no:3,kind:"pair",taken:[1,2]},{no:4,kind:"pair",taken:[]},{no:5,kind:"pair",taken:[2]},{no:6,kind:"solo",taken:[1]},{no:7,kind:"solo",taken:[]},{no:8,kind:"solo",taken:[]}],Wa=(t,o)=>`${t}${"abcd"[o-1]}`,Bt=t=>da.find(o=>o.no===Number.parseInt(t,10)),be=t=>la(Bt(t)?.kind??"shared").price,$=[{id:"soup",name:"Leek and potato soup",what:"With rye bread and brown butter",price:9,from:"22:05",to:"23:30"},{id:"dumplings",name:"Mushroom dumplings",what:"Six of them, with dill and sour cream",price:14,from:"22:05",to:"23:30"},{id:"trout",name:"Smoked trout",what:"Warm potatoes, cucumber, horseradish",price:17,from:"22:05",to:"23:30"},{id:"pears",name:"Baked pear",what:"Hazelnuts and a spoon of cold cream",price:8,from:"22:05",to:"23:30"},{id:"cocoa",name:"Night cocoa",what:"Brought to your berth in a lidded cup",price:5,from:"22:05",to:"01:00"},{id:"breakfast",name:"Breakfast in bed",what:"Saint Orla bread, butter, jam, coffee or tea",price:12,from:"06:00",to:"07:10"}],oe={name:"March",year:2027,days:31,first:0},ua=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],Va=t=>(t-1+oe.first)%7,Ee=t=>Va(t)!==5,Ge=t=>`${ua[Va(t)]} ${t} ${oe.name}`,sa=t=>t.berths.reduce((o,l)=>o+be(l),0)+$.reduce((o,l)=>o+l.price*(t.dishes[l.id]??0),0);var ze=t=>{let o=Number.parseInt(t.slice(1),16);return[o>>16&255,o>>8&255,o&255].map(l=>(l/255)**2.2)},G=(t,[o,l,u,d],[a,c,p,m,n])=>({at:t,top:ze(o),mid:ze(l),low:ze(u),land:ze(d),stars:a,peaks:c,forest:p,water:m,rain:n}),Z=[G(21.17,["#2b4fc4","#8f86d8","#ffab7d","#1b3350"],[0,.35,.25,0,0]),G(21.8,["#1c3cae","#5668cc","#f59a86","#132a4c"],[.3,.4,.3,0,0]),G(22.6,["#112a94","#2a4cc2","#8c86d8","#0d1f45"],[.8,.5,.45,0,0]),G(23.4,["#0b1f80","#1b3cb2","#4a66d2","#0a1a40"],[1,.75,.6,.25,0]),G(23.8,["#0a1c78","#1937aa","#4462d0","#0a193e"],[1,1,.6,1,0]),G(24.5,["#081765","#15309a","#3350bd","#08153a"],[.7,1,.9,.1,.35]),G(26.2,["#0a185c","#182f8a","#3049a4","#081434"],[.12,.9,1,0,1]),G(27.6,["#0b1c70","#1b389e","#4059b8","#0a183c"],[.7,.7,.8,0,.45]),G(28.8,["#1530a0","#3f5cc8","#8a90dc","#10224c"],[.75,.45,.5,0,0]),G(29.8,["#3a5fd0","#a79bdc","#ffb39c","#2b3a66"],[.12,.2,.3,.25,0]),G(30.5,["#6f97ea","#f3b3cf","#ffb490","#56557f"],[0,.05,.12,1,0]),G(31.4,["#8fbcf4","#ffc9d6","#ffd9b4","#6d6a92"],[0,0,.05,1,0])],j=Z[0].at,Y=Z[Z.length-1].at,fa=(t,o,l)=>t+(o-t)*l,Ne=(t,o,l)=>t.map((u,d)=>fa(u,o[d],l)),J=(t,o=0,l=1)=>Math.min(l,Math.max(o,t)),re=(t,o,l)=>{let u=J((l-t)/(o-t));return u*u*(3-2*u)};function we(t){let o=J(t,j,Y),l=Math.min(Z.length-2,Math.max(0,Z.findIndex(p=>p.at>o)-1+(o===Y?Z.length:0))),[u,d]=[Z[l],Z[l+1]],a=J((o-u.at)/(d.at-u.at)),c=p=>fa(u[p],d[p],a);return{top:Ne(u.top,d.top,a),mid:Ne(u.mid,d.mid,a),low:Ne(u.low,d.low,a),land:Ne(u.land,d.land,a),stars:c("stars"),peaks:c("peaks"),forest:c("forest"),water:c("water"),rain:c("rain"),moon:[fa(1.45,-.1,J((o-21.9)/7.2)),.5+.36*Math.sin(J((o-21.9)/7.2)*Math.PI)],moonlight:re(21.9,23,o)*(1-re(28.4,29.6,o)),sun:[1.38,.335+(o-30.53)*.2],sunlight:re(29.7,30.9,o),day:re(29.3,31.1,o),lamp:1-.62*re(23.2,24.4,o)*(1-re(28.6,29.4,o))-.92*re(29.5,30.7,o)}}function Xa(t){let o=[],l=t,u=0,d=7,a=()=>(d=d*16807%2147483647,d/2147483647),c=(m=a()*l,n=a(),w=.0035+.0085*a()**3)=>({x:m,y:n,r:w,v:0,run:!1,long:1,hold:.011+.006*a()}),p=new Float32Array(420*4);return{fit(m){l=m},step(m,n,w){for(u+=n*95*m;u>1;)u--,o.length<420&&o.push(c());let x=[-.55*w,-.32],A=[];for(let f of o){if(!f.run){f.r+=m*6e-4*n,n<.05&&(f.r-=m*.006),f.r>f.hold&&(f.run=!0,f.v=.05);continue}let k=(.25+f.r*42)*(.35+.65*a());f.v+=(k-f.v)*Math.min(1,m*7);let[C,g]=[x[0]*f.v*m,x[1]*f.v*m];f.x+=C,f.y+=g+(a()-.5)*.0011,f.long=1+Math.min(2.4,f.v*1.7),f.r-=Math.hypot(C,g)*.0105,a()<m*24*f.v&&o.length+A.length<420&&A.push(c(f.x-C*3,f.y-g*3,f.r*(.16+.24*a()))),f.r<.0045&&(f.run=!1,f.long=1,f.hold=f.r+.008)}let _=o.filter(f=>f.run);for(let f of _)for(let k of o){if(f===k||k.r<=0)continue;let C=f.r+k.r;Math.abs(f.x-k.x)<C&&Math.abs(f.y-k.y)<C&&k.r<f.r&&(f.r=Math.min(.021,Math.cbrt(f.r**3+k.r**3)),k.r=0)}o=o.filter(f=>f.r>.0012&&f.x>-.05&&f.y>-.05).concat(A)},data(){return o.forEach((m,n)=>{p.set([m.x,m.y,m.r,m.long],n*4)}),{data:p,count:o.length}},dry(){o=[]},get wet(){return o.length>0}}}var Ka=()=>new Promise(t=>setTimeout(t,24));async function $a(t,o){let l=t.getExtension("KHR_parallel_shader_compile");if(l)for(;!t.isContextLost()&&!o.every(u=>t.getProgramParameter(u,l.COMPLETION_STATUS_KHR));)await Ka();return!t.isContextLost()&&o.every(u=>t.getProgramParameter(u,t.LINK_STATUS))}async function Za(t){let o=t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE,0);if(!o)return!t.isContextLost();for(t.flush();!t.isContextLost()&&t.getSyncParameter(o,t.SYNC_STATUS)!==t.SIGNALED;)await Ka();return t.deleteSync(o),!t.isContextLost()}var Ja=`
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float wave(float x) {
  float i = floor(x), f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(hash(i), hash(i + 1.0), f);
}
float line(float x, int rounds) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < rounds; i++) { v += a * wave(x); x = x * 2.03 + 17.3; a *= 0.5; }
  return v;
}`,ia=`#version 300 es
layout(location=0) in vec2 pos;
out vec2 uv;
void main() { uv = pos * 0.5 + 0.5; gl_Position = vec4(pos, 0.0, 1.0); }`,Ya=`#version 300 es
precision highp float;
in vec2 uv;
uniform float aspect, pixel;
uniform vec3 top, mid, low, land, lampLight;
uniform float stars, peaks, forest, water, day, sunlight, moonlight;
uniform vec2 moon, sun;
uniform float way[6];   /* how far each layer has moved: 20 km, 5 km, 1.6 km, 450 m, 110 m, 9 m away */
uniform float smear;    /* how far the nearest layer moves while the eye is open */
uniform float station;  /* where the platform sign is, in window heights from the middle; 99 is none */
uniform sampler2D board;
uniform float time;
out vec4 color;
const float HOR = 0.34;
${Ja}
float edge(float d, float soft) { return smoothstep(soft, -soft, d); }

float mirrored = 0.0; /* the sea shows the light of the sun, not a second sun */
vec3 sky(vec2 p) {
  float h = clamp((p.y - HOR) / (1.0 - HOR), 0.0, 1.0);
  vec3 c = mix(low, mid, smoothstep(0.0, 0.42, h));
  c = mix(c, top, smoothstep(0.3, 1.0, h));
  /* long thin clouds near the horizon take the last and the first light */
  float x = p.x + way[0] * 0.4;
  float cloud = line(x * 0.9 + p.y * 1.5, 3) * line(p.y * 15.0 + x * 0.5 + 4.0, 3);
  float band = smoothstep(0.02, 0.2, h) * smoothstep(0.75, 0.25, h);
  c = mix(c, mix(low, vec3(1.0, 0.86, 0.8), 0.35 * day), smoothstep(0.24, 0.44, cloud) * band * 0.55);
  vec2 m = p - moon;
  c += vec3(0.62, 0.72, 1.0) * moonlight * (0.05 / (0.06 + dot(m, m) * 9.0)) * 0.24;
  vec2 g = p * 46.0;
  vec2 cell = floor(g);
  float s = hash2(cell);
  vec2 at = vec2(hash2(cell + 7.0), hash2(cell + 13.0)) * 0.7 + 0.15;
  float size = 0.03 + 0.085 * pow(hash2(cell + 3.0), 3.0);
  float star = step(0.9, s) * smoothstep(size + pixel * 46.0, size * 0.3, length(fract(g) - at));
  c += star * stars * vec3(0.85, 0.92, 1.0) * smoothstep(0.1, 0.55, h) * (0.2 + 1.1 * pow(hash2(cell + 21.0), 2.0));
  vec2 q = p - sun;
  float d2 = dot(q, q);
  c += sunlight * (vec3(1.0, 0.62, 0.36) * 0.05 / (0.05 + d2 * 3.0) + (1.0 - mirrored) * vec3(1.0, 0.8, 0.6) * 0.004 / (0.004 + d2 * 2.0));
  c = mix(c, vec3(1.0, 0.93, 0.78) * 1.6, (1.0 - mirrored) * sunlight * edge(length(q) - 0.062, 0.003));
  float disc = edge(length(m) - 0.046, pixel * 1.5);
  float dark = edge(length(m - vec2(-0.022, 0.012)) - 0.043, pixel * 2.0);
  c = mix(c, vec3(1.0, 0.97, 0.86) * 1.25, disc * (1.0 - dark) * moonlight * (1.0 - mirrored));
  return c;
}
/* A clump of trees: pointed ones in the hills, round ones in the plain. */
float trees(vec2 p, float ground, float tall, float many, float seed) {
  float d = 1.0;
  float x = p.x * many;
  for (float k = -1.0; k <= 1.0; k++) {
    float i = floor(x) + k;
    float r = hash(i + seed);
    if (r > 0.25 + forest * 0.75) continue;
    float cx = i + 0.5 + (hash(i * 1.7 + seed) - 0.5) * 0.7;
    float h = tall * (0.55 + 0.6 * hash(i * 2.3 + seed));
    float y = (p.y - ground) / h;
    float dx = abs(x - cx) / many;
    if (hash(i * 3.1 + seed) < 0.15 + forest * 0.8) {
      float tier = fract(y * 5.0);
      float w = h * 0.21 * (1.0 - y) * (0.72 + 0.5 * (1.0 - tier));
      d = min(d, max(dx - w, (y - 1.0) * h));
    } else {
      vec2 q = vec2((x - cx) / many, p.y - ground);
      float lean = hash(i * 5.7 + seed) - 0.5;
      d = min(d, length(q - vec2(lean * 0.1, 0.62) * h) - h * 0.3);
      d = min(d, length(q - vec2(-0.19, 0.47 + lean * 0.12) * h) - h * 0.21);
      d = min(d, length(q - vec2(0.2, 0.45 - lean * 0.12) * h) - h * 0.2);
      d = min(d, max(dx - 0.028 * h, q.y - h * 0.5));
    }
  }
  return d;
}
void over(inout vec3 c, vec3 paint, float a) { c = mix(c, paint, clamp(a, 0.0, 1.0)); }

void main() {
  vec2 p = vec2(uv.x * aspect, uv.y);
  vec3 c = sky(p);
  float soft = pixel * 1.2;
  vec3 haze = mix(low, mid, 0.25);

  /* mountains, twenty kilometres away */
  float x = p.x + way[0];
  float m = HOR + 0.02 + peaks * 0.4 * pow(line(x * 1.15 + 3.0, 5), 1.35) - 0.08 * smoothstep(0.5, 1.0, water) * day;
  float under = m - p.y;
  vec3 rock = mix(haze, land * 1.7 + mid * 0.1, 0.55);
  float facet = line(x * 6.0 + p.y * 9.0, 3) - line(x * 6.0 - p.y * 11.0 + 40.0, 3);
  vec3 snow = mix(mid, vec3(0.75, 0.85, 1.0), 0.42) * (0.75 + 0.5 * smoothstep(-0.1, 0.15, facet));
  rock = mix(rock, snow, smoothstep(0.44, 0.52, p.y + facet * 0.06) * smoothstep(0.3, 0.8, peaks));
  rock = mix(haze, rock, smoothstep(0.0, 0.2, p.y - HOR));
  over(c, rock, edge(-under, soft));

  /* hills, five kilometres away */
  x = p.x + way[1];
  float hill = HOR + 0.008 + (0.04 + 0.1 * peaks + 0.03 * forest) * line(x * 0.8 + 30.0, 4) * (1.0 - 0.9 * water * day) - 0.08 * smoothstep(0.5, 1.0, water) * day;
  over(c, mix(haze, land, 0.42), edge(p.y - hill, soft));

  /* nearer hills with their villages, sixteen hundred metres away */
  x = p.x + way[2];
  float up = 0.055 * line(x * 0.9 + 71.0, 4) - 0.02 - 0.09 * water;
  float ridge = HOR + up + 0.012 * forest * line(x * 26.0, 2);
  vec3 shade = mix(haze, land, 0.72);
  over(c, shade, edge(p.y - ridge, soft));
  float night = 1.0 - day;
  vec2 g = vec2(x * 17.0, (p.y - HOR + 0.055) * 44.0);
  vec2 id = floor(g);
  float town = smoothstep(0.56, 0.72, wave(id.x * 0.09 + 5.0));
  if (hash2(id) < town * 0.62 && id.y >= 0.0 && g.y < (up + 0.045) * 44.0) {
    vec2 q = fract(g) - vec2(hash2(id + 4.0), hash2(id + 9.0)) * 0.6 - 0.2;
    q /= vec2(17.0, 44.0) / 20.0;
    float d = length(q);
    c += lampLight * night * (0.9 * smoothstep(0.075, 0.03, d) + 0.05 / (0.05 + d * d * 26.0));
  }

  /* a lake at midnight, the sea in the morning */
  float shore = HOR - 0.02 - 0.035 * wave(x * 0.7) * (1.0 - day);
  if (water > 0.01 && p.y < HOR) {
    float deep = (HOR - p.y) / HOR;
    float ripple = line(p.x * 5.0 + way[3] * 0.4 + sin(p.y * 160.0 / (0.25 + deep) + time * 1.4) * 0.5, 2);
    vec2 r = vec2(p.x + (ripple - 0.4) * 0.05 * deep, 2.0 * HOR - p.y + deep * 0.1);
    mirrored = 1.0;
    vec3 w = sky(r) * mix(0.62, 0.86, day) + land * 0.12;
    float path = exp(-pow((p.x - moon.x) / (0.035 + deep * 0.26), 2.0)) * moonlight;
    float glint = smoothstep(0.46, 0.8, line(p.x * 24.0 + way[3], 2) * 0.5 + 0.5 * wave(p.y * 190.0 / (0.3 + deep) + time * 1.6 + 3.0 * wave(p.x * 6.0)));
    w += vec3(0.8, 0.88, 1.0) * path * glint * 0.8;
    float road = exp(-pow((p.x - sun.x) / (0.05 + deep * 0.34), 2.0)) * sunlight;
    w += vec3(1.0, 0.76, 0.52) * road * (glint * 1.1 + 0.14);
    w = mix(w, w * 1.12, smoothstep(0.004, 0.0, HOR - p.y));
    over(c, w, smoothstep(0.35, 0.65, water) * edge(p.y - mix(shore, HOR, smoothstep(0.6, 1.0, water)), soft));
  }

  /* fields and single houses, four hundred and fifty metres away */
  x = p.x + way[3];
  float low3 = 0.255 - 0.16 * water;
  float field = low3 + 0.05 * line(x * 0.7 + 11.0, 3);
  vec3 near = mix(mix(haze, land, 0.86), land, 0.4 * night);
  vec3 grass = near * (1.0 + 0.5 * smoothstep(0.03, 0.0, field - p.y));
  grass = mix(grass, near * 0.8, step(0.5, fract((x + (p.y - field) * 4.0) * 1.1)) * 0.5);
  over(c, grass, edge(p.y - field, soft));
  over(c, near * 0.86, edge(trees(vec2(x, p.y), field - 0.012, 0.075, 15.0, 3.0), soft));
  float lot = floor(x * 1.6);
  float lone = hash(lot + 0.5);
  if (lone < 0.34 * (1.0 - 0.75 * water * day)) {
    float cx = (lot + 0.5) / 1.6;
    float gy = low3 + 0.05 * line(cx * 0.7 + 11.0, 3) - 0.01;
    vec2 q = vec2(abs(x - cx), p.y - gy);
    float w = 0.05 + 0.03 * hash(lot + 2.0), h = 0.042;
    float house = max(q.x - w, abs(q.y - h * 0.5) - h * 0.5);
    float roof = max(q.x + (q.y - h) * 1.3 - w - 0.012, h - q.y);
    over(c, near * 0.62, edge(min(house, roof), soft));
    vec2 k = vec2(mod(x - cx + w, 0.03) - 0.015, q.y - 0.023);
    float pane = max(abs(k.x) - 0.0065, abs(k.y) - 0.0095);
    float on = step(q.x, w - 0.008) * step(hash(floor((x - cx + w) / 0.03) + lot * 7.0), 0.62);
    vec2 far = vec2(max(q.x - w * 0.7, 0.0), q.y - 0.02);
    c += lampLight * night * 0.16 * exp(-dot(far, far) * 380.0);
    over(c, lampLight * 1.7, edge(pane, soft) * on * night);
  }

  /* a hedge and trees, a hundred metres away */
  x = p.x + way[4];
  float bank = 0.12 - 0.05 * water + 0.05 * line(x * 1.1 + 50.0, 3);
  vec3 dark = land * mix(0.62, 0.8, day);
  float wood = smoothstep(0.35, 0.6, wave(x * 0.35 + 9.0) + forest * 0.45 - 0.28);
  float t4 = min(trees(vec2(x, p.y), bank - 0.01, 0.2 * wood + 0.03, 7.6, 21.0), trees(vec2(x, p.y), bank - 0.02, 0.13 * wood + 0.03, 11.0, 57.0));
  over(c, dark, edge(min(t4, p.y - bank), soft * 1.3));

  /* poles and wires, nine metres away: they pass as streaks */
  x = p.x + way[5];
  float gap = 6.6;
  float u = fract(x / gap);
  float sag = 4.0 * (u - 0.5) * (u - 0.5);
  float blur = 0.012 + smear;
  float pole = smoothstep(0.022 + blur, max(0.022 - blur, 0.0), abs(u - 0.5) * gap - 0.0);
  vec3 ink = land * mix(0.34, 0.5, day);
  float wires = 0.0;
  for (float k = 0.0; k < 3.0; k++) {
    float y = 0.94 - k * 0.055 - 0.1 * (1.0 - 4.0 * pow(fract(u + 0.5) - 0.5, 2.0));
    wires += edge(abs(p.y - y) - 0.0016, soft);
  }
  float sx = p.x - aspect * 0.5 - station;
  float plain = step(3.3, abs(sx));
  over(c, ink, wires * 0.8 * smoothstep(1.2, 3.0, abs(sx)));
  over(c, ink, pole * (0.022 / (0.022 + blur * 0.6)) * plain);
  float scrub = 0.045 + 0.035 * mix(line(x * 3.0, 3), 0.45, clamp(smear * 9.0, 0.0, 1.0));
  over(c, ink, edge(p.y - scrub, 0.004 + smear * 0.05) * plain);

  if (plain < 0.5) {
    /* a platform with two lamps and the name of the town */
    float slope = max(abs(sx) - 2.3, 0.0) * 0.17;
    float top_ = p.y - 0.16 + slope;
    float pools = exp(-pow((abs(sx) - 0.62) / 0.45, 2.0));
    vec3 stone = mix(ink, lampLight, night * (0.03 + 0.12 * pools * smoothstep(-0.18, 0.0, top_)));
    float joint = edge(abs(fract(sx * 3.2 + 0.5) - 0.5) / 3.2 - 0.0012, soft) * step(top_, -0.03);
    over(c, stone * (1.0 - 0.3 * joint), edge(top_, soft));
    over(c, stone * 0.55, edge(abs(top_ + 0.03) - 0.0025, soft));
    over(c, mix(ink * 2.0, lampLight, night * (0.12 + 0.3 * pools) + 0.12), edge(abs(top_ + 0.004) - 0.005, soft));
    for (float k = -1.0; k <= 1.0; k += 2.0) {
      vec2 q = vec2(sx - k * 0.62, p.y);
      over(c, ink, edge(max(abs(q.x) - 0.007, abs(q.y - 0.45) - 0.33), soft));
      vec2 b = q - vec2(0.0, 0.8);
      float bulb = length(b * vec2(0.8, 1.0)) - 0.03;
      over(c, mix(vec3(0.8), lampLight * 2.4, night), edge(bulb, soft));
      c += lampLight * night * 0.3 / (1.0 + dot(b, b) * 46.0);
      float cone = exp(-pow(q.x / 0.32, 2.0)) * smoothstep(0.012, 0.0, abs(p.y - 0.152));
      c += lampLight * night * cone * 0.4;
    }
    vec2 q = vec2(sx, p.y - 0.5);
    over(c, ink, edge(max(abs(abs(q.x) - 0.3) - 0.006, abs(p.y - 0.33) - 0.17), soft));
    vec2 box = abs(q) - vec2(0.44, 0.085);
    float sign_ = length(max(box, 0.0)) + min(max(box.x, box.y), 0.0) - 0.012;
    vec4 word = texture(board, vec2(q.x / 0.88 + 0.5, 0.5 - q.y / 0.17));
    vec3 plate = mix(vec3(0.02, 0.09, 0.5), vec3(1.0, 0.97, 0.9), word.a) * mix(1.0, 0.9, day);
    over(c, plate, edge(sign_, soft));
  }
  color = vec4(c, 1.0);
}`,ja=`#version 300 es
layout(location=0) in vec2 pos;
layout(location=1) in vec4 drop; /* x, y in window heights, radius, how long it is drawn out */
uniform float aspect;
uniform vec2 wind;
out vec2 p;
out float r;
void main() {
  p = pos; r = drop.z;
  vec2 along = normalize(wind), side = vec2(-along.y, along.x);
  vec2 q = drop.xy + (along * pos.y * drop.w + side * pos.x) * drop.z;
  gl_Position = vec4(q.x / aspect * 2.0 - 1.0, q.y * 2.0 - 1.0, 0.0, 1.0);
}`,Qa=`#version 300 es
precision highp float;
in vec2 p;
in float r;
uniform vec2 wind;
out vec4 color;
void main() {
  float d = dot(p, p);
  if (d > 1.0) discard;
  vec2 along = normalize(wind), side = vec2(-along.y, along.x);
  vec2 n = side * p.x + along * p.y;
  float body = smoothstep(1.0, 0.72, d);
  color = vec4(n * 0.5 + 0.5, clamp(r * 40.0, 0.0, 1.0), body);
}`,et=`#version 300 es
precision highp float;
in vec2 uv;
uniform vec2 size;
uniform float dpr;
uniform vec4 pane;      /* the glass: left, top, width, height */
uniform float round_;
uniform vec3 shelf;     /* top edge, depth, front height */
uniform vec3 lamp;      /* foot of the lamp: x, y, height of the lamp */
uniform sampler2D view, drops, cloth;
uniform vec3 wall, brass, glow, linen;
uniform float power, day, sunlight, blind, flutter, time, wet;
uniform vec2 sun;
out vec4 color;
${Ja}
float box(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
float edge(float d) { return clamp(0.5 - d * dpr, 0.0, 1.0); }
vec3 outside(vec2 q, float blur) { return textureLod(view, clamp(q, 0.002, 0.998), blur).rgb; }

void main() {
  vec2 p = vec2(uv.x, 1.0 - uv.y) * size;
  vec2 mid = pane.xy + pane.zw * 0.5;
  float unit = pane.w;
  float glass = box(p - mid, pane.zw * 0.5, round_);
  vec3 sky = outside(vec2(0.5, 0.6), 7.0);
  float open = 1.0 - 0.86 * smoothstep(0.0, 1.0, blind);
  vec2 bulb = lamp.xy - vec2(0.0, lamp.z * 0.7);
  vec2 far = (p - bulb) / unit;
  float near = 1.0 / (1.0 + dot(far, far) * 3.4);
  vec3 warm = glow * power;

  /* ---- the wall: lacquered boards with a soft groove between them ---- */
  float board = pane.w * 0.36;
  float bx = (p.x - pane.x) / board;
  float groove = abs(fract(bx) - 0.5) * board;
  groove = board * 0.5 - groove;
  float cut = exp(-pow(groove / 1.6, 2.0));
  float lip = exp(-pow((groove - 3.0) / 2.2, 2.0)) * (fract(bx) < 0.5 ? 1.0 : -0.6);
  float grain = 0.96 + 0.08 * wave(p.x * 0.35 + hash(floor(bx)) * 90.0);
  vec3 c = wall * grain;
  vec3 light = warm * (near * 1.75 + 0.3) + sky * 0.5 * open + vec3(0.1, 0.12, 0.14);
  /* sunrise reaches the wall as a slanted patch */
  vec2 patch_ = (p - vec2(pane.x - pane.z * 0.55, pane.y + pane.w * 0.62)) / vec2(pane.z * 0.32, pane.w * 0.46);
  patch_.x += patch_.y * 0.22;
  float ray = box(patch_, vec2(1.0), 0.12);
  float beam = sunlight * open * smoothstep(0.2, -0.2, ray);
  light += vec3(1.0, 0.8, 0.55) * beam * 0.7;
  c *= light;
  c += (warm * near * near * 0.05 + sky * 0.02) * lip;
  c += vec3(1.0, 0.42, 0.36) * beam * 0.014;
  c *= 1.0 - 0.55 * cut;

  /* ---- shelf ---- */
  float sy = p.y - shelf.x;
  if (sy > 0.0) {
    if (sy < shelf.y) {
      float t = sy / shelf.y;
      vec3 top = wall * 1.25;
      vec2 r = vec2((p.x - pane.x) / pane.z, 0.02 + t * 0.55);
      float in_ = smoothstep(-0.02, 0.02, r.x) * smoothstep(1.02, 0.98, r.x);
      vec3 mirror = outside(r, 3.5) * in_ * open;
      float fx = (p.x - bulb.x) / unit;
      vec3 spot = warm * (1.7 * exp(-fx * fx * 9.0) + 0.5 * exp(-fx * fx * 1.4));
      c = top * (light * 0.7 + spot * (1.0 - 0.45 * t)) + mirror * mix(0.42, 0.16, t);
      c += warm * exp(-pow(fx / 0.05, 2.0)) * 0.24 * (1.0 - t);
      c *= mix(0.72, 1.0, smoothstep(0.0, 0.22, t));
      vec2 foot = vec2((p.x - lamp.x) / (lamp.z * 0.26), (p.y - lamp.y) / (lamp.z * 0.055));
      c *= 1.0 - 0.6 * exp(-dot(foot, foot) * 1.1);
    } else if (sy < shelf.y + shelf.z) {
      float t = (sy - shelf.y) / shelf.z;
      float bright = exp(-pow((t - 0.3) / 0.2, 2.0));
      float fx = (p.x - bulb.x) / unit;
      c = brass * (light * 0.55 + (0.25 + 0.75 * bright) * (warm * (0.25 + 1.3 * exp(-fx * fx * 2.2)) + sky * 0.75 * open));
    } else {
      float t = (sy - shelf.y - shelf.z) / (unit * 0.3);
      c *= mix(0.5, 0.86, smoothstep(0.0, 1.0, t));
    }
  }

  /* ---- frame: brass ring, wooden reveal, glass ---- */
  float rim = unit * 0.05;
  float out_ = glass - rim;
  c *= 1.0 - 0.45 * smoothstep(unit * 0.09, 0.0, out_) * step(0.0, out_) * smoothstep(-0.4, 0.4, (p.y - mid.y) / unit + 0.3);
  vec2 n = normalize(p - mid + vec2(0.001));
  if (out_ < 1.0) {
    float t = clamp(-out_ / rim, 0.0, 1.0);
    vec2 to = normalize(bulb - p);
    float face = dot(-n, to);
    vec3 frame = wall * 0.95 * (light * (0.8 + 0.5 * face) + sky * 0.5 * open * t);
    float ring = exp(-pow((out_ + rim * 0.13) / (rim * 0.1), 2.0));
    vec3 metal = brass * (warm * (0.3 + 2.2 * near * (0.6 + 0.4 * face)) + sky * 0.8 * open * (0.5 - 0.5 * n.y) + 0.05);
    frame = mix(frame, metal, smoothstep(0.26, 0.22, t));
    frame += metal * ring * 0.7;
    frame *= 1.0 - 0.6 * smoothstep(0.7, 1.0, t);
    if (p.y < shelf.x) c = mix(c, frame, edge(out_));
  }
  if (glass < 1.0) {
    vec2 q = (p - pane.xy) / pane.zw;
    q.y = 1.0 - q.y;
    vec4 drop = texture(drops, q);
    vec2 bend = (drop.xy - 0.5) * 2.0;
    vec2 s = q;
    float body = drop.a * wet;
    s -= bend * vec2(unit / pane.z, 1.0) * 0.085 * body;
    if (body > 0.3) s.y = mix(s.y, 1.0 - s.y, 0.22);
    vec3 g = outside(s, body * 1.5);
    g *= 1.0 - 0.45 * body * smoothstep(0.35, 0.95, length(bend));
    g += vec3(0.7, 0.8, 1.0) * body * 0.5 * smoothstep(0.16, 0.0, length(bend - vec2(-0.35, 0.5))) * (0.3 + sky);
    /* the lamp sees itself in the dark glass */
    vec2 twin = (p - bulb - vec2(unit * 0.17, -unit * 0.03)) / unit;
    float dark = clamp(1.0 - dot(sky, vec3(0.8)), 0.0, 1.0);
    g += warm * dark * (0.05 / (0.05 + dot(twin, twin) * 7.0)) * 0.1;
    g += warm * dark * 0.22 * smoothstep(0.052, 0.02, length(twin * vec2(0.72, 1.15)));
    /* ---- blind ---- */
    float hang = blind * 1.02;
    float down = 1.0 - q.y;
    float billow = sin(q.x * 9.0 + time * 15.0) * flutter * 0.012;
    float d = (down - hang - billow) * unit;
    if (d < 1.0) {
      float folds = sin(q.x * 21.0 + time * 9.0 + down * 6.0) * flutter;
      vec2 tile = vec2(p.x - pane.x, (down - hang) * unit) / (unit * 0.2);
      vec4 moth = texture(cloth, vec2(tile.x + floor(tile.y) * 0.5, tile.y));
      float weave = 0.95 + 0.05 * sin(p.x * dpr * 1.9) * sin(p.y * dpr * 1.9);
      vec3 dye = linen * mix(1.0, 0.7, moth.a);
      vec3 cloth_ = dye * weave * (warm * (0.25 + 1.5 * near) + sky * 0.42 + 0.03) * (1.0 + folds * 0.3);
      cloth_ += dye * outside(vec2(q.x, q.y), 6.0) * 0.55;
      cloth_ *= mix(0.55, 1.0, smoothstep(0.0, unit * 0.04, glass * -1.0));
      float bar = -d / (unit * 0.026);
      if (bar < 1.0) {
        float k = exp(-pow((bar - 0.35) / 0.28, 2.0));
        cloth_ = brass * (0.2 + 0.8 * k) * (warm * (0.3 + 1.6 * near) + sky * 0.8 + 0.04);
      }
      g = mix(g, cloth_, edge(d));
    } else g *= 1.0 - 0.35 * exp(-d / (unit * 0.03)) * step(0.01, blind);
    float depth = -glass;
    g *= mix(0.45, 1.0, smoothstep(0.0, unit * 0.035, depth + unit * 0.012 * n.y));
    c = mix(c, g, edge(glass));
  }

  /* ---- the lamp ---- */
  vec2 l = (p - lamp.xy) / lamp.z;
  l.y = -l.y;
  float soft = 1.0 / (lamp.z * dpr);
  float stem = max(abs(l.x) - 0.016, abs(l.y - 0.35) - 0.3);
  float foot = max(length(vec2(l.x, (l.y - 0.0) * 3.1)) - 0.15, -l.y);
  float metal_ = min(stem, foot);
  float a = smoothstep(soft, -soft, metal_);
  if (a > 0.0) {
    float side = foot < stem ? l.x / 0.15 : l.x / 0.016;
    float shine = exp(-pow((side + 0.35) / 0.3, 2.0)) + 0.35 * exp(-pow((side - 0.6) / 0.25, 2.0));
    vec3 m = brass * (warm * (0.35 + 1.4 * shine) + sky * (0.25 + 0.8 * shine) + 0.03);
    c = mix(c, m, a);
  }
  /* a shade of opal glass, like a mushroom */
  vec2 h = l - vec2(0.0, 0.62);
  float cap = length(h * vec2(1.0, 1.42)) - 0.36;
  float sill = -h.y - 0.012 * (1.0 - pow(h.x / 0.36, 2.0));
  float round2 = max(0.03 - abs(cap - sill), 0.0) / 0.03;
  float shade = max(cap, sill) + round2 * round2 * 0.0075;
  a = smoothstep(soft, -soft, shade);
  vec3 halo = warm * 0.2 / (1.0 + dot(h, h) * 9.0);
  if (a > 0.0) {
    float up = clamp(h.y / 0.25, 0.0, 1.0);
    float rim2 = length(h * vec2(1.0, 1.42)) / 0.36;
    vec3 lit = glow * power * (2.1 - 1.15 * up - 0.45 * rim2 * rim2);
    vec3 opal = vec3(0.86, 0.84, 0.78) * (sky * (0.6 + 0.5 * up) + warm * 0.2 + 0.03);
    opal += vec3(1.0, 0.6, 0.45) * sunlight * open * 0.35 * smoothstep(-0.2, 0.4, h.x);
    vec3 g = opal * (1.0 - 0.25 * rim2 * rim2) + lit;
    g += (sky + 0.1) * 0.5 * smoothstep(0.075, 0.03, length((h - vec2(-0.13, 0.155)) * vec2(0.55, 1.4)));
    g += glow * power * 1.1 * smoothstep(0.03, 0.0, h.y);
    c = mix(c, g, a);
  } else c += halo * 0.32;

  c = c / (1.0 + max(max(c.r, max(c.g, c.b)) - 0.8, 0.0) * 0.55);
  c = pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2));
  c += (hash2(p + fract(time)) - 0.5) / 255.0;
  color = vec4(c, 1.0);
}`;var na=[2e4,5e3,1600,450,110,9],at=.8,ca=23,Ft=40,ke=t=>{let o=Number.parseInt(t.trim().slice(1),16);return[16,8,0].map(l=>((o>>l&255)/255)**2.2)},pa="M0-.5C.1-.72.24-.86.4-.92.34-.78.22-.6.13-.42.42-.62.78-.66 1-.5.98-.16.78.12.46.16.62.3.6.56.38.72.2.6.1.36.07.12L0 .62-.07.12C-.1.36-.2.6-.38.72-.6.56-.62.3-.46.16-.78.12-.98-.16-1-.5-.78-.66-.42-.62-.13-.42-.22-.6-.34-.78-.4-.92-.24-.86-.1-.72 0-.5Z";function tt(t,o,l,u){let d=o.getContext("webgl2",{antialias:!1,alpha:!1});if(!d)return null;let a=d;if(!a.getExtension("EXT_color_buffer_float"))return null;a.getExtension("OES_texture_float_linear");let c=matchMedia("(prefers-reduced-motion: reduce)"),p=getComputedStyle(t),m=r=>p.getPropertyValue(r).trim(),n=(r,i)=>{let v=a.createProgram();for(let[M,P]of[[a.VERTEX_SHADER,r],[a.FRAGMENT_SHADER,i]]){let N=a.createShader(M);N&&(a.shaderSource(N,P),a.compileShader(N),a.attachShader(v,N))}return a.linkProgram(v),v},w=n(ia,Ya),x=n(ja,Qa),A=n(ia,et),_=new Map,f=w,k=r=>{f=r,a.useProgram.call(a,r)},C=r=>{let i=_.get(f)??new Map;return _.set(f,i),i.has(r)||i.set(r,a.getUniformLocation(f,r)),i.get(r)??null},g=(r,i)=>a.uniform1f(C(r),i),le=(r,i)=>a.uniform2f(C(r),i[0],i[1]),O=(r,i)=>a.uniform3f(C(r),i[0],i[1],i[2]),de=a.createVertexArray();a.bindVertexArray(de),a.bindBuffer(a.ARRAY_BUFFER,a.createBuffer()),a.bufferData(a.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),a.STATIC_DRAW),a.enableVertexAttribArray(0),a.vertexAttribPointer(0,2,a.FLOAT,!1,0,0);let Ae=a.createVertexArray();a.bindVertexArray(Ae),a.bindBuffer(a.ARRAY_BUFFER,a.createBuffer()),a.bufferData(a.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),a.STATIC_DRAW),a.enableVertexAttribArray(0),a.vertexAttribPointer(0,2,a.FLOAT,!1,0,0);let h=a.createBuffer();a.bindBuffer(a.ARRAY_BUFFER,h),a.enableVertexAttribArray(1),a.vertexAttribPointer(1,4,a.FLOAT,!1,0,0),a.vertexAttribDivisor(1,1);let L=()=>{let r=a.createTexture(),i=a.createFramebuffer();return{tex:r,fbo:i,w:0,h:0}},b=L(),B=L(),Be=(r,i,v,M,P)=>{r.w===i&&r.h===v||(r.w=i,r.h=v,a.bindTexture(a.TEXTURE_2D,r.tex),a.texImage2D(a.TEXTURE_2D,0,P?a.R11F_G11F_B10F:a.RGBA8,i,v,0,P?a.RGB:a.RGBA,P?a.HALF_FLOAT:a.UNSIGNED_BYTE,null),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,M?a.LINEAR_MIPMAP_LINEAR:a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE),a.bindFramebuffer(a.FRAMEBUFFER,r.fbo),a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,r.tex,0))},ue=document.createElement("canvas"),z=ue.getContext("2d"),ga=a.createTexture(),Ia=a.createTexture(),Ca=(r,i)=>{a.bindTexture(a.TEXTURE_2D,r),a.texImage2D(a.TEXTURE_2D,0,a.RGBA,a.RGBA,a.UNSIGNED_BYTE,ue),a.generateMipmap(a.TEXTURE_2D),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR_MIPMAP_LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,i),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,i)};z&&(ue.width=ue.height=256,z.translate(128,132),z.scale(40,40),z.fill(new Path2D(pa)),Ca(Ia,a.REPEAT));let Sa="",ba=r=>{!z||Sa===r||(Sa=r,ue.width=1024,ue.height=198,z.font=`400 104px ${p.fontFamily}`,z.fontStretch="expanded",z.textAlign="center",z.textBaseline="middle",z.fillStyle="#fff",z.fillText(r,512,104,940),Ca(ga,a.CLAMP_TO_EDGE))},F=l.hour,ee=l.hour,R=ca,Fe=0,wa=na.map((r,i)=>[.4,2.2,5.3,1.2,3.4,1][i]+0*r),W=null,H=1e4,Ye={v:0,way:1},D=0,he=0,V=0,Le=0,ge=!1,je=!0,Ie=we(F).lamp,Qe=0,ea=0,se=0,aa=0,De=!0,ta=!1,ae=!1,Te=1,fe={frames:0,sum:0},te={w:1,h:1,dpr:1},U=[0,0,1,1],ka=40,va=[0,50,5],ya=[0,0,200],ie=Xa(1.6),qe=1,Pa=r=>l.stations.find(i=>Math.abs(i.at-r)<.02)??null;function kt(r){ea+=r,Qe+=r;let i=ee-F,v=1-Math.exp(-r*5),M=F;F=Math.abs(i)<.002?ee:F+i*v,F!==M&&u.hour(F);let P=Math.abs(F-M)/Math.max(r,.001);Fe+=(Math.min(9,P*6)-Fe)*(1-Math.exp(-r*6));let N=Pa(ee);if(N!==W&&Math.abs(i)<.05)if(N){ba(N.name),W=N;let _e=Math.max(R,8);H=_e*1.15,Ye={v:_e,way:H}}else W=null;let K=ea>Ft;W?(R=Ye.v*Math.sqrt(Math.max(0,H)/Ye.way),H<.01&&(R=0)):R+=((W||K?0:ca)-R)*(1-Math.exp(-r*(K?.8:.9))),K&&R<.05&&(R=0);let Ta=R*(1+Fe)*r;na.forEach((_e,vt)=>{wa[vt]+=Ta/(at*_e)}),W?H-=R*r:H>-400&&(H-=Ta),ge||(V+=(190*(he-D)-(he===0?13:24)*V)*r,D+=V*r,D<0&&(D=0,V<-1&&(Le=Math.min(1,-V/5)),V*=-.28)),Le=Math.max(Math.min(1,Math.abs(V)*.22),Le*Math.exp(-r*4)),u.blind(D);let Ce=we(F),qa=je?Math.max(Ce.lamp,.86*D*(1-Ce.day)):0;return Ie+=(qa-Ie)*(1-Math.exp(-r*6)),qe+=(R/ca-qe)*(1-Math.exp(-r*2)),(Ce.rain>.02||ie.wet)&&ie.step(Math.min(r,.03),Ce.rain,qe),R>0||F!==ee||Math.abs(V)>.004||Math.abs(D-he)>.001||Math.abs(Ie-qa)>.004||Le>.01||Ce.rain>.02&&!K||ge}let Ma=[-.55,-.32];function Re(){if(!ta||ae)return;let r=we(F),i=U[2]/U[3];if(a.disable(a.BLEND),D<.995||!b.w){let M=Math.round(Math.min(900,U[3]*te.dpr));Be(b,Math.round(M*i),M,!0,!0),a.bindFramebuffer(a.FRAMEBUFFER,b.fbo),a.viewport(0,0,b.w,b.h),k(w),a.bindVertexArray(de),g("aspect",i),g("pixel",1/M),O("top",r.top),O("mid",r.mid),O("low",r.low),O("land",r.land),O("lampLight",ke(m("--lamp"))),g("stars",r.stars),g("peaks",r.peaks),g("forest",r.forest),g("water",r.water),g("day",r.day),g("sunlight",r.sunlight),g("moonlight",r.moonlight*Math.max(0,1-r.rain*1.3)),le("moon",[r.moon[0]*i*.62+i*.1,r.moon[1]]),le("sun",[r.sun[0]*i*.62,r.sun[1]]),a.uniform1fv(C("way"),wa),g("smear",R*(1+Fe)/(at*na[5])*.022),g("station",H>-40&&H<60?H/8:99),g("time",Qe),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_2D,ga),a.uniform1i(C("board"),0),a.drawArrays(a.TRIANGLES,0,3),a.bindTexture(a.TEXTURE_2D,b.tex),a.generateMipmap(a.TEXTURE_2D)}let v=ie.data();Be(B,Math.round(Math.min(640,U[3]*te.dpr)*i),Math.round(Math.min(640,U[3]*te.dpr)),!1,!1),a.bindFramebuffer(a.FRAMEBUFFER,B.fbo),a.viewport(0,0,B.w,B.h),a.clearColor(.5,.5,0,0),a.clear(a.COLOR_BUFFER_BIT),v.count&&(k(x),g("aspect",i),le("wind",[Ma[0]*qe-.001,Ma[1]]),a.bindVertexArray(Ae),a.bindBuffer(a.ARRAY_BUFFER,h),a.bufferData(a.ARRAY_BUFFER,v.data.subarray(0,v.count*4),a.DYNAMIC_DRAW),a.enable(a.BLEND),a.blendFuncSeparate(a.SRC_ALPHA,a.ONE_MINUS_SRC_ALPHA,a.ONE,a.ONE_MINUS_SRC_ALPHA),a.drawArraysInstanced(a.TRIANGLE_STRIP,0,4,v.count),a.disable(a.BLEND)),a.bindFramebuffer(a.FRAMEBUFFER,null),a.viewport(0,0,o.width,o.height),k(A),a.bindVertexArray(de),le("size",[te.w,te.h]),g("dpr",te.dpr),a.uniform4f(C("pane"),U[0],U[1],U[2],U[3]),g("round_",ka),O("shelf",va),O("lamp",ya),[b.tex,B.tex,Ia].forEach((M,P)=>{a.activeTexture(a.TEXTURE0+P),a.bindTexture(a.TEXTURE_2D,M),a.uniform1i(C(["view","drops","cloth"][P]),P)}),O("wall",ke(m("--sec-bg"))),O("brass",ke(m("--brass"))),O("glow",ke(m("--lamp"))),O("linen",ke(m("--linen"))),g("power",Ie),g("day",r.day),g("sunlight",r.sunlight),g("blind",D),g("flutter",Le),g("time",Qe%60),g("wet",1),a.drawArrays(a.TRIANGLES,0,3)}function oa(){let r=t.getBoundingClientRect();if(!r.width||!r.height)return;let i=Math.min(devicePixelRatio||1,2)*Te;te={w:r.width,h:r.height,dpr:i},o.width=Math.round(r.width*i),o.height=Math.round(r.height*i);let v=N=>{let K=t.querySelector(`[data-part="${N}"]`)?.getBoundingClientRect();return K?[K.left-r.left,K.top-r.top,K.width,K.height]:[0,0,1,1]};U=v("pane"),ka=Math.min(U[2],U[3])*.13;let M=v("shelf");va=[M[1],M[3],Math.max(5,M[3]*.12)];let P=v("lamp");ya=[P[0]+P[2]/2,P[1]+P[3],P[3]],ie.fit(U[2]/U[3]),Re()}function Aa(r){if(se=0,ae)return;let i=r-aa;aa=r,fe.frames++,fe.sum+=Math.min(i,200),fe.frames===40&&(fe.sum/40>27&&Te>.5&&(Te*=.75,oa()),fe.frames=0,fe.sum=0);let v=kt(Math.min(.034,Math.max(.001,i/1e3)));Re(),v&&De&&(se=requestAnimationFrame(Aa))}function ra(){if(!(ae||!ta)){if(c.matches){Ue();return}se||!De||(aa=performance.now(),se=requestAnimationFrame(Aa))}}function Ue(){F=ee,u.hour(F),W=Pa(ee),W&&ba(W.name),H=W?0:1e4,R=0,ge||(D=he),u.blind(D);let r=we(F);Ie=je?Math.max(r.lamp,.86*D*(1-r.day)):0,ie.dry();for(let i=0;i<(r.rain>.02?140:0);i++)ie.step(.03,r.rain,1);Re()}let X=()=>{ea=0,c.matches||ra()};document.addEventListener("pointermove",X,{passive:!0}),document.addEventListener("keydown",X),document.addEventListener("scroll",X,{passive:!0});let Ba=new ResizeObserver(oa),Fa=new IntersectionObserver(([r])=>{De=r.isIntersecting,De&&ra()}),Da=r=>{r.preventDefault(),ae=!0,t.dataset.live="false"};return o.addEventListener("webglcontextlost",Da),$a(a,[w,x,A]).then(async r=>{!r||ae||(ta=!0,Ba.observe(t),Fa.observe(t),oa(),await Za(a)&&!ae&&(t.dataset.live="true",u.live(),ra()))}),{to(r){ee=J(r,j,Y),X(),c.matches&&Ue()},hold(r){ge=!0,V=0,D=J(r),X(),c.matches&&(u.blind(D),Re())},release(r,i){ge=!1,he=r,V=i,X(),c.matches&&Ue()},lamp(r){je=r,X(),c.matches&&Ue()},look:()=>({hour:F,speed:R,blind:D,ahead:H,quality:Te,running:se!==0}),stop(){ae=!0,cancelAnimationFrame(se),Ba.disconnect(),Fa.disconnect(),document.removeEventListener("pointermove",X),document.removeEventListener("keydown",X),document.removeEventListener("scroll",X),o.removeEventListener("webglcontextlost",Da)}}}var me=()=>e.createElement("svg",{viewBox:"-1.1 -1.1 2.2 2","aria-hidden":"true"},e.createElement("path",{d:pa,fill:"currentColor"}));var s={root:"t",hidden:"X",hero:"d",still:"z",stillPane:"j",stillShelf:"K",stillLamp:"Z",shade:"L",nav:"w",brand:"Y",words:"x",button:"q",pane:"_",cord:"C",shelf:"tt",lamp:"et",hours:"D",time:"y",track:"f",tick:"a",line:"E",carriage:"F",diner:"k",booking:"h",bring:"p",lineTop:"G",about:"A",profile:"u",engine:"M",ground:"at",rail:"it",stops:"e",board:"i",calendar:"n",carriageTop:"H",car:"N",rooms:"O",room:"l",bed:"r",corridor:"P",kinds:"c",has:"nt",table:"Q",dish:"B",serve:"R",menu:"b",when:"ot",count:"m",sum:"rt",form:"S",fields:"I",ticket:"o",stub:"g",total:"T",punch:"U",after:"V",morning:"v",lists:"J",sun:"pt",sea:"lt",glitter:"W",greeting:"dt",foot:"s"};var ot=_a(null);function rt({children:t}){let[o,l]=T({from:"marrowby",day:12,berths:["7a"],dishes:{}}),u=Ra(()=>({...o,set:d=>l(a=>({...a,...d})),toggleBerth:d=>l(a=>({...a,berths:a.berths.includes(d)?a.berths.filter(c=>c!==d):[...a.berths,d].sort().slice(0,6)})),dish:(d,a)=>l(c=>({...c,dishes:{...c.dishes,[d]:Math.min(6,Math.max(0,(c.dishes[d]??0)+a))}}))}),[o]);return e.createElement(ot.Provider,{value:u},t)}function Q(){let t=Ua(ot);if(!t)throw new Error("useTrip needs a TripProvider around it");return t}function lt(){let t=Q(),[o,l]=T(""),[u,d]=T(!1),a=E(null),c=S.find(x=>x.id===t.from)??S[0],m=$.filter(x=>t.dishes[x.id]).reduce((x,A)=>x+A.price*(t.dishes[A.id]??0),0),n=t.berths.length>0;ne(()=>{u&&a.current?.focus({preventScroll:!0})},[u]);let w=x=>{x.preventDefault(),n&&d(!0)};return e.createElement("section",{className:s.booking,id:"book","aria-labelledby":"book-title"},e.createElement("h2",{id:"book-title",ref:a,tabIndex:-1},u?`See you on ${Ge(t.day).replace(/^\w+ /,"")}`:"Which night?"),e.createElement("form",{onSubmit:w,className:s.form,inert:u,"data-off":u},e.createElement("fieldset",{className:s.calendar},e.createElement("legend",null,oe.name," ",oe.year),ua.map(x=>e.createElement("span",{key:x,"aria-hidden":"true"},x)),Array.from({length:oe.days},(x,A)=>A+1).map(x=>e.createElement("label",{key:x,style:x===1?{gridColumnStart:oe.first+1}:void 0,"data-off":!Ee(x)},e.createElement("input",{type:"radio",name:"day",checked:t.day===x,disabled:!Ee(x),"aria-label":Ge(x)+(Ee(x)?"":", no train"),onChange:()=>t.set({day:x})}),e.createElement("span",null,x)))),e.createElement("div",{className:s.fields},e.createElement("label",null,"Name on the ticket",e.createElement("input",{value:o,onChange:x=>l(x.target.value),autoComplete:"name",required:!0,maxLength:40})),e.createElement("label",null,"Email",e.createElement("input",{type:"email",autoComplete:"email",required:!0}))),e.createElement("button",{type:"submit",className:s.button,disabled:!n},n?`Book for \u20AC${sa(t)}`:"Choose a berth first")),e.createElement("div",{className:s.ticket,"data-booked":u},e.createElement("div",{className:s.stub},e.createElement(me,null),e.createElement("p",null,e.createElement("b",null,q(c.at)),c.name),e.createElement("p",null,e.createElement("b",null,q(y.at)),y.name)),e.createElement("dl",null,e.createElement("div",null,e.createElement("dt",null,"Night of"),e.createElement("dd",null,Ge(t.day))),o.trim()&&e.createElement("div",null,e.createElement("dt",null,"Name"),e.createElement("dd",null,o.trim())),t.berths.map(x=>e.createElement("div",{key:x},e.createElement("dt",null,"Berth ",x.toUpperCase()),e.createElement("dd",null,"\u20AC",be(x)))),!n&&e.createElement("div",null,e.createElement("dt",null,"Berth"),e.createElement("dd",null,e.createElement("a",{href:"#berths"},"Choose one"))),m>0&&e.createElement("div",null,e.createElement("dt",null,"Dinner car"),e.createElement("dd",null,"\u20AC",m)),e.createElement("div",{className:s.total},e.createElement("dt",null,"Total"),e.createElement("dd",null,"\u20AC",sa(t))))),u&&e.createElement("p",{className:s.after,role:"status"},"Doors open thirty minutes before the train leaves ",c.name,"."," ",e.createElement("button",{type:"button",onClick:()=>d(!1)},"Change something")))}function dt(){let{berths:t,toggleBerth:o}=Q(),[l,u]=T("solo"),d=t.reduce((a,c)=>a+be(c),0);return e.createElement("section",{className:s.carriage,id:"berths","aria-labelledby":"berths-title"},e.createElement("div",{className:s.carriageTop},e.createElement("h2",{id:"berths-title"},"Pick the bed you will wake up in"),e.createElement("p",{role:"status"},t.length?`Berth ${t.map(a=>a.toUpperCase()).join(", ")} for \u20AC${d}`:"No berth chosen yet")),e.createElement("div",{className:s.car},e.createElement("div",{className:s.rooms},da.map(a=>{let c=la(a.kind);return e.createElement("fieldset",{key:a.no,className:s.room,"data-kind":a.kind,"data-lit":a.kind===l,style:{"--wide":{shared:1.6,pair:1.25,solo:1}[a.kind]},onPointerEnter:()=>u(a.kind)},e.createElement("legend",{className:s.hidden},"Room ",a.no,", ",c.name.toLowerCase()),Array.from({length:c.beds},(p,m)=>{let n=Wa(a.no,m+1),w=a.taken.includes(m+1);return e.createElement("button",{key:n,type:"button",className:s.bed,"aria-pressed":t.includes(n),"aria-label":`Berth ${n.toUpperCase()}, \u20AC${c.price}${w?", taken":""}`,disabled:w,onFocus:()=>u(a.kind),onClick:()=>{u(a.kind),o(n)}},e.createElement("i",null),e.createElement("span",null,n.toUpperCase()))}))})),e.createElement("div",{className:s.corridor,"aria-hidden":"true"},"Corridor")),e.createElement("ul",{className:s.kinds},He.map(a=>e.createElement("li",{key:a.id,"data-lit":a.id===l},e.createElement("button",{type:"button",onClick:()=>u(a.id),"aria-pressed":a.id===l},e.createElement("span",null,a.name),e.createElement("b",null,"\u20AC",a.price)),e.createElement("p",null,a.what),e.createElement("p",{className:s.has},a.has.join(", "))))))}var ut=t=>t.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),Tt=t=>t.replace(/^([A-Z])|[\s-_]+(\w)/g,(o,l,u)=>u?u.toUpperCase():l.toLowerCase()),ma=t=>{let o=Tt(t);return o.charAt(0).toUpperCase()+o.slice(1)},We=(...t)=>t.filter((o,l,u)=>!!o&&o.trim()!==""&&u.indexOf(o)===l).join(" ").trim();var st={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var ft=Oe(({color:t="currentColor",size:o=24,strokeWidth:l=2,absoluteStrokeWidth:u,className:d="",children:a,iconNode:c,...p},m)=>Se("svg",{ref:m,...st,width:o,height:o,stroke:t,strokeWidth:u?Number(l)*24/Number(o):l,className:We("lucide",d),...p},[...c.map(([n,w])=>Se(n,w)),...Array.isArray(a)?a:[a]]));var Ve=(t,o)=>{let l=Oe(({className:u,...d},a)=>Se(ft,{ref:a,iconNode:o,className:We(`lucide-${ut(ma(t))}`,`lucide-${t}`,u),...d}));return l.displayName=ma(t),l};var qt=[["path",{d:"M5 12h14",key:"1ays0h"}]],ve=Ve("minus",qt);var Rt=[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"M12 5v14",key:"s699le"}]],ye=Ve("plus",Rt);var Xe=e.createElement(e.Fragment,null,e.createElement("circle",{cx:"100",cy:"100",r:"92",fill:"#fffaf0"}),e.createElement("circle",{cx:"100",cy:"100",r:"64",fill:"none",stroke:"#e6dcc6",strokeWidth:"2"})),Ke=(t,o,l)=>e.createElement("path",{key:`${t}-${o}`,transform:`translate(${t} ${o}) rotate(${l})`,d:"M0 9V-9M0 3L-5-2M0 3L5-2M0-3L-4-8M0-3L4-8",fill:"none",stroke:"#2f7d4a",strokeWidth:"2.2",strokeLinecap:"round"}),Ut={soup:e.createElement(e.Fragment,null,Xe,e.createElement("circle",{cx:"100",cy:"100",r:"68",fill:"#1c4f8f"}),e.createElement("circle",{cx:"100",cy:"100",r:"59",fill:"#dfe3a0"}),e.createElement("path",{d:"M62 96c12-22 42-30 62-16s18 42-4 50-40-4-38-20 18-22 28-14",fill:"none",stroke:"#c98a35",strokeWidth:"5",strokeLinecap:"round"}),[[80,70],[128,120],[94,134],[132,84]].map(([t,o])=>e.createElement("circle",{key:t,cx:t,cy:o,r:"6",fill:"none",stroke:"#5f9a49",strokeWidth:"3.5"}))),dumplings:e.createElement(e.Fragment,null,Xe,[0,60,120,180,240,300].map(t=>e.createElement("g",{key:t,transform:`rotate(${t} 100 100) translate(100 58) rotate(16)`},e.createElement("path",{d:"M-22 6C-20-14 20-14 22 6 14 12-14 12-22 6Z",fill:"#f0d49c"}),e.createElement("path",{d:"M-22 6C-14 12 14 12 22 6 18 17-18 17-22 6Z",fill:"#dcb573"}),e.createElement("path",{d:"M-12-3l2 9M0-6v10M12-3l-2 9",stroke:"#dcb573",strokeWidth:"2.5",strokeLinecap:"round",fill:"none"}))),e.createElement("circle",{cx:"100",cy:"100",r:"19",fill:"#fff",stroke:"#e6dcc6",strokeWidth:"2"}),[Ke(96,98,20),Ke(107,104,100)]),trout:e.createElement(e.Fragment,null,Xe,e.createElement("path",{d:"M36 92c24-34 78-34 106-6l20-15c-4 14-4 24 2 38l-23-12c-28 24-82 24-105-5Z",fill:"#e8825e"}),e.createElement("path",{d:"M48 91c26-16 60-16 88 0M56 100c22 10 50 10 72-2",fill:"none",stroke:"#f7b295",strokeWidth:"4",strokeLinecap:"round"}),[[66,140],[92,150],[118,144]].map(([t,o])=>e.createElement("ellipse",{key:t,cx:t,cy:o,rx:"14",ry:"11",fill:"#f2cf6b"})),[[84,48],[104,43],[124,49]].map(([t,o])=>e.createElement("g",{key:t},e.createElement("circle",{cx:t,cy:o,r:"11",fill:"#bfe0a0"}),e.createElement("circle",{cx:t,cy:o,r:"11",fill:"none",stroke:"#3b8a4c",strokeWidth:"3"}))),[Ke(80,134,10),Ke(108,152,70)]),pears:e.createElement(e.Fragment,null,Xe,e.createElement("path",{d:"M100 44c13 0 15 16 19 30 5 17 23 26 23 47 0 23-18 35-42 35s-42-12-42-35c0-21 18-30 23-47 4-14 6-30 19-30Z",fill:"#dd9a3f"}),e.createElement("path",{d:"M100 62c6 0 8 13 11 23 4 14 17 20 17 36 0 15-12 23-28 23s-28-8-28-23c0-16 13-22 17-36 3-10 5-23 11-23Z",fill:"#f6d791"}),e.createElement("ellipse",{cx:"100",cy:"118",rx:"9",ry:"13",fill:"#b8742c"}),e.createElement("path",{d:"M100 44c-1-8 3-13 8-16",stroke:"#6b4423",strokeWidth:"5",strokeLinecap:"round",fill:"none"}),[[52,90],[148,92],[60,148],[144,146]].map(([t,o])=>e.createElement("circle",{key:t,cx:t,cy:o,r:"7",fill:"#9a5f2c"}))),cocoa:e.createElement(e.Fragment,null,e.createElement("circle",{cx:"100",cy:"100",r:"76",fill:"#fffaf0"}),e.createElement("path",{d:"M144 84c24-12 40 0 38 16s-20 26-38 16",fill:"none",stroke:"#c9382f",strokeWidth:"12"}),e.createElement("circle",{cx:"100",cy:"100",r:"54",fill:"#c9382f"}),e.createElement("circle",{cx:"100",cy:"100",r:"45",fill:"#6b3a24"}),e.createElement("path",{d:"M100 74c16 2 26 14 24 28s-16 22-28 18-18-16-10-24 20-2 18 6",fill:"none",stroke:"#e9c9a4",strokeWidth:"6",strokeLinecap:"round"})),breakfast:e.createElement(e.Fragment,null,e.createElement("rect",{x:"8",y:"26",width:"184",height:"148",rx:"22",fill:"#2b5fa8"}),e.createElement("circle",{cx:"70",cy:"104",r:"50",fill:"#fffaf0"}),e.createElement("path",{d:"M42 98c0-16 14-24 28-24s28 8 28 24c0 8-4 10-4 16v14H46v-14c0-6-4-8-4-16Z",fill:"#c98a43"}),e.createElement("path",{d:"M49 98c0-11 10-17 21-17s21 6 21 17c0 6-4 9-4 14v9H53v-9c0-5-4-8-4-14Z",fill:"#f3d9a4"}),e.createElement("rect",{x:"62",y:"94",width:"18",height:"13",rx:"3",fill:"#ffe27a"}),e.createElement("circle",{cx:"152",cy:"68",r:"27",fill:"#fffaf0"}),e.createElement("circle",{cx:"152",cy:"68",r:"19",fill:"#4a2a1a"}),e.createElement("circle",{cx:"152",cy:"138",r:"18",fill:"#fffaf0"}),e.createElement("circle",{cx:"152",cy:"138",r:"12",fill:"#b3203a"}))},it=({id:t})=>e.createElement("svg",{viewBox:"0 0 200 200","aria-hidden":"true"},Ut[t]);var _t={soup:[27,21,42,-8],trout:[72,28,50,5],dumplings:[28,55,46,12],pears:[75,69,38,-6],cocoa:[55,90,27,14],breakfast:[22,88,33,-5]};function nt(){let{dishes:t,dish:o}=Q(),l=$.reduce((d,a)=>d+(t[a.id]??0),0),u=$.reduce((d,a)=>d+a.price*(t[a.id]??0),0);return e.createElement("section",{className:s.diner,id:"dinner","aria-labelledby":"dinner-title"},e.createElement("div",{className:s.table,"aria-hidden":"true"},$.map(d=>{let[a,c,p,m]=_t[d.id],n=t[d.id]??0;return e.createElement("div",{key:d.id,className:s.dish,"data-on":n>0,style:{"--x":`${a}%`,"--y":`${c}%`,"--w":`${p}%`,"--a":`${m}deg`}},e.createElement(it,{id:d.id}),n>0&&e.createElement("b",null,n))})),e.createElement("div",{className:s.menu},e.createElement("h2",{id:"dinner-title"},"Dinner starts after Fennick"),e.createElement("ul",null,$.map(d=>{let a=t[d.id]??0;return e.createElement("li",{key:d.id},e.createElement("div",null,e.createElement("h3",null,d.name),e.createElement("p",null,d.what,"."," ",e.createElement("span",{className:s.when},d.from," to ",d.to))),e.createElement("b",null,"\u20AC",d.price),e.createElement("div",{className:s.count},e.createElement("button",{type:"button",disabled:!a,"aria-label":`One ${d.name} less`,onClick:()=>o(d.id,-1)},e.createElement(ve,{"aria-hidden":!0})),e.createElement("output",{"aria-label":`${d.name} ordered`},a),e.createElement("button",{type:"button",disabled:a===6,"aria-label":`One ${d.name} more`,onClick:()=>o(d.id,1)},e.createElement(ye,{"aria-hidden":!0}))))})),e.createElement("p",{className:s.sum,role:"status"},l?`${l} ${l===1?"dish":"dishes"}, \u20AC${u}, added to your ticket`:"Order now or on board. The table is yours either way.")))}var ct=[[21.17,"./pictures/marrowby.webp"],[22.4,"./pictures/dusk.webp"],[23.67,"./pictures/low-tarn.webp"],[26.25,"./pictures/kelderwick.webp"],[29.83,"./pictures/saint-orla.webp"],[30.7,"./pictures/sunrise.webp"],[31.4,"./pictures/pellmouth.webp"]];function pt({hour:t,all:o,blind:l,lamp:u}){let d=ct.reduce((a,c)=>Math.abs(c[0]-t)<Math.abs(a[0]-t)?c:a);return e.createElement("div",{className:s.still,"data-lamp":u&&t<30.2,style:{"--blind":l},"aria-hidden":"true"},e.createElement("div",{className:s.stillShelf}),e.createElement("div",{className:s.stillPane},ct.filter(a=>o||a===d).map(a=>e.createElement("img",{key:a[1],src:a[1],alt:"","data-on":a===d,width:1200,height:796})),e.createElement("i",null)),e.createElement("svg",{"aria-hidden":"true",className:s.stillLamp,viewBox:"0 0 144 200",preserveAspectRatio:"xMidYMax meet"},e.createElement("path",{d:"M70 60h4v132h-4z"}),e.createElement("path",{d:"M42 200a30 10 0 0 1 60 0z"}),e.createElement("path",{className:s.shade,d:"M0 73C4 44 34 26 72 26s68 18 72 47c0 5-3 6-8 6-38 3-90 3-128 0-5 0-8-1-8-6Z"})))}var $e=22.4,Ot=t=>(t-j)/(Y-j);function mt(t){let o=S.find(a=>Math.abs(a.at-t)<.02);if(o)return o===y?`Arrived in ${o.name}`:`Standing in ${o.name}`;let l=S.findIndex(a=>a.at>t),[u,d]=[S[l-1],S[l]];return`Between ${u.name} and ${d.name}`}function xt(){let t=E(null),o=E(null),l=E(null),u=E(null),d=E(null),[a,c]=T($e),[p,m]=T($e),[n,w]=T(0),[x,A]=T(!0),[_,f]=T(null);ne(()=>{if(!t.current||!o.current)return;let h=tt(t.current,o.current,{hour:$e,stations:S},{live:()=>f(!1),hour:L=>m(Math.round(L*60)/60),blind:L=>l.current?.style.setProperty("--down",L.toFixed(4))});return d.current=h,h||f(!0),()=>{h?.stop(),d.current=null}},[]);let k=h=>{let L=S.find(B=>Math.abs(B.at-h)<.09),b=L?L.at:h;c(b),d.current?d.current.to(b):m(b)},C=E(null),g=(h,L=0)=>{w(h),d.current?.release(h,L)},le=h=>{h.button||(h.currentTarget.setPointerCapture(h.pointerId),C.current={y:h.clientY,from:n,at:n,time:h.timeStamp,v:0,far:0})},O=h=>{let L=C.current,b=t.current?.querySelector('[data-part="pane"]');if(!L||!b)return;let B=Math.min(1,Math.max(0,L.from+(h.clientY-L.y)/b.clientHeight)),Be=Math.max(4,h.timeStamp-L.time)/1e3;L.v=L.v*.5+(B-L.at)/Be*.5,L.far=Math.max(L.far,Math.abs(h.clientY-L.y)),L.at=B,L.time=h.timeStamp,d.current?d.current.hold(B):w(B)},de=h=>{let L=C.current;if(C.current=null,!L)return;if(L.far<5)return g(n>.02?0:.62);let b=h.timeStamp-L.time>90?0:L.v;b<-.5||L.at<.07?g(0,b):L.at>.94||b>2.5?g(1,b):g(L.at,0)},Ae=h=>{let L={ArrowDown:n+.1,ArrowUp:n-.1,End:1,Home:0,Enter:n>.02?0:.62," ":n>.02?0:.62}[h.key];L!==void 0&&(h.preventDefault(),g(Math.min(1,Math.max(0,Math.round(L*100)/100))))};return e.createElement("header",{ref:t,className:s.hero,"data-live":"false","data-flat":_===!0,id:"top"},e.createElement(pt,{hour:_?p:$e,all:_===!0,blind:_?n:0,lamp:x}),e.createElement("canvas",{ref:o}),e.createElement("nav",{className:s.nav,"aria-label":"Main"},e.createElement("a",{href:"#top",className:s.brand},e.createElement(me,null),"The Moth"),e.createElement("ul",null,e.createElement("li",null,e.createElement("a",{href:"#line"},"The line")),e.createElement("li",null,e.createElement("a",{href:"#berths"},"Berths")),e.createElement("li",null,e.createElement("a",{href:"#dinner"},"Dinner")),e.createElement("li",null,e.createElement("a",{href:"#book"},"Book")))),e.createElement("div",{className:s.words},e.createElement("h1",null,"Fall asleep in ",pe.name,", wake up by the sea"),e.createElement("p",null,"The Moth leaves at ",q(pe.at)," every evening but Saturday, and stops beside the beach at ",q(y.at),"."),e.createElement("a",{href:"#book",className:s.button},"Book a berth from \u20AC69")),e.createElement("div",{"data-part":"pane",className:s.pane},e.createElement("button",{ref:l,type:"button",className:s.cord,role:"slider","aria-orientation":"vertical","aria-label":"Window blind","aria-valuemin":0,"aria-valuemax":100,"aria-valuenow":Math.round(n*100),"aria-valuetext":n<.02?"Up":n>.98?"Down":`${Math.round(n*100)} percent down`,style:_?{"--down":n}:void 0,onPointerDown:le,onPointerMove:O,onPointerUp:de,onPointerCancel:de,onKeyDown:Ae},e.createElement("svg",{viewBox:"0 0 48 84","aria-hidden":"true"},e.createElement("path",{d:"M24 0v46"}),e.createElement("circle",{cx:"24",cy:"59",r:"12"})))),e.createElement("div",{"data-part":"shelf",className:s.shelf}),e.createElement("button",{type:"button","data-part":"lamp",className:s.lamp,"aria-label":"Compartment lamp","aria-pressed":x,onClick:()=>{A(!x),d.current?.lamp(!x)}}),e.createElement("div",{className:s.hours},e.createElement("p",{className:s.time},e.createElement("b",null,q(p)),e.createElement("span",null,mt(p))),e.createElement("div",{className:s.track},e.createElement("input",{ref:u,type:"range",min:j,max:Y,step:1/60,value:a,"aria-label":"Hour of the night","aria-valuetext":`${q(a)}, ${mt(a)}`,onChange:h=>k(Number(h.target.value)),onKeyDown:h=>{let L={ArrowRight:.25,ArrowUp:.25,ArrowLeft:-.25,ArrowDown:-.25}[h.key];if(!L)return;h.preventDefault();let b=S.find(B=>(B.at-a)*L>.001&&Math.abs(B.at-a)<.34);k(b?b.at:Math.min(Y,Math.max(j,a+L)))}}),S.map(h=>e.createElement("button",{key:h.id,type:"button",className:s.tick,style:{left:`${Ot(h.at)*100}%`},"data-here":Math.abs(h.at-a)<.02,onClick:()=>k(h.at)},e.createElement("span",null,h.name))))))}var[Ze,xe]=[1300,250],xa=t=>t/y.km*Ze,Lt=t=>{let o=t/y.km,l=Math.exp(-(((o-.44)/.17)**2))*158,u=34*Math.exp(-((o/.3)**2))*(1+.35*Math.sin(o*40)),d=13*Math.sin(o*27+1)*Math.sin(o*Math.PI)**2;return 8+l+u+d+26*Math.exp(-(((o-.78)/.07)**2))},ha=t=>xe-10-Lt(t),Ht=Array.from({length:131},(t,o)=>o/130*y.km),ht=Ht.map(t=>`${xa(t).toFixed(1)} ${ha(t).toFixed(1)}`).join("L");function gt(){let t=Q(),[o,l]=T("low-tarn"),u=S.find(p=>p.id===o)??S[0],d=S.find(p=>p.id===t.from)??S[0],a=E(null),c=E(u.km);return ne(()=>{let p=a.current;if(!p)return;let[m,n]=[c.current,u.km],w=f=>{c.current=f,p.setAttribute("transform",`translate(${xa(f)} ${ha(f)})`)};if(m===n||matchMedia("(prefers-reduced-motion: reduce)").matches)return w(n);let x=500+Math.abs(n-m)*1.3,A=performance.now(),_=requestAnimationFrame(function f(k){let C=Math.min(1,(k-A)/x);w(m+(n-m)*(C<.5?4*C**3:1-(2-2*C)**3/2)),C<1&&(_=requestAnimationFrame(f))});return()=>cancelAnimationFrame(_)},[u.km]),e.createElement("section",{className:s.line,id:"line","aria-labelledby":"line-title"},e.createElement("div",{className:s.lineTop},e.createElement("h2",{id:"line-title"},y.km," kilometres while you sleep"),e.createElement("div",{className:s.about,"aria-live":"polite"},e.createElement("h3",null,u.name,e.createElement("span",null,q(u.at))),e.createElement("p",null,u.note))),e.createElement("div",{className:s.profile},e.createElement("svg",{viewBox:`0 0 ${Ze} ${xe}`,preserveAspectRatio:"none","aria-hidden":"true"},e.createElement("path",{className:s.ground,d:`M0 ${xe}L${ht}L${Ze} ${xe}Z`}),e.createElement("path",{className:s.rail,d:`M${ht}`,vectorEffect:"non-scaling-stroke"})),e.createElement("svg",{viewBox:`0 0 ${Ze} ${xe}`,className:s.engine,"aria-hidden":"true"},e.createElement("g",{ref:a,transform:`translate(${xa(187)} ${ha(187)})`},e.createElement("circle",{r:"13"}))),e.createElement("ol",{className:s.stops},S.map(p=>e.createElement("li",{key:p.id,style:{"--x":`${p.km/y.km*100}%`,"--h":`${(Lt(p.km)+10)/xe}`}},e.createElement("button",{type:"button","aria-pressed":p.id===o,onClick:()=>l(p.id)},e.createElement("b",null,q(p.at)),e.createElement("span",null,p.name)))))),e.createElement("fieldset",{className:s.board},e.createElement("legend",null,"Get on in"),S.filter(p=>p.board).map(p=>e.createElement("label",{key:p.id},e.createElement("input",{type:"radio",name:"from",checked:t.from===p.id,onChange:()=>{t.set({from:p.id}),l(p.id)}}),e.createElement("span",null,p.name))),e.createElement("output",null,Na(y.at-d.at)," on board, ",y.km-d.km," km")))}var Et=["Thick socks","A book you meant to finish","Swimming things"],Gt=["Your pillow","A towel","The alarm clock"],zt=[["Bicycles","Six hooks in the last car, \u20AC10 each. Say so when you book."],["Dogs","Welcome in rooms with one or two berths, and they travel free."],["Being woken",`We knock at ${q(y.at-.5)}, or whenever you ask us to.`],["Changing the date","Free until noon on the day the train leaves."]];function It(){return e.createElement("section",{className:s.bring,"aria-labelledby":"bring-title"},e.createElement("h2",{id:"bring-title"},"Pack for the beach, not for the night"),e.createElement("div",{className:s.lists},e.createElement("div",null,e.createElement("h3",null,"Bring"),e.createElement("ul",null,Et.map(t=>e.createElement("li",{key:t},t)))),e.createElement("div",null,e.createElement("h3",null,"We have it"),e.createElement("ul",null,Gt.map(t=>e.createElement("li",{key:t},t))))),e.createElement("dl",null,zt.map(([t,o])=>e.createElement("div",{key:t},e.createElement("dt",null,t),e.createElement("dd",null,o)))))}function Ct(){return e.createElement("footer",{className:s.morning},e.createElement("svg",{viewBox:"0 0 1440 700",preserveAspectRatio:"xMidYMax slice","aria-hidden":"true"},e.createElement("circle",{cx:"1040",cy:"418",r:"124",className:s.sun}),e.createElement("rect",{y:"420",width:"1440",height:"280",className:s.sea}),[[1040,430,256],[1026,445,176],[1060,463,214],[1034,484,126],[1052,508,150],[1036,536,76]].map(([t,o,l])=>e.createElement("rect",{key:o,x:t-l/2,y:o,width:l,height:"5",rx:"2.5",className:s.glitter}))),e.createElement("p",{className:s.greeting},"Good morning, ",y.name),e.createElement("div",{className:s.foot},e.createElement("p",{className:s.brand},e.createElement(me,null),"The Moth"),e.createElement("p",null,pe.name," ",q(pe.at),", ",y.name," ",q(y.at),e.createElement("br",null),S.length-2," stops on the way"),e.createElement("p",null,e.createElement("a",{href:"tel:0674113290"},"01632 960140"),e.createElement("br",null),e.createElement("a",{href:"mailto:ayoub.office.services@gmail.com"},"ayoub.office.services@gmail.com")),e.createElement("a",{href:"#top"},"Back to the window")))}var St=za({subsets:["latin"],axes:["wdth"]}),Nt={"--sec-bg":"#164a37","--sec-fg":"#fbf1df","--sec-muted":"#c5d6c6","--sec-accent":"#ffc877","--sec-accent-fg":"#12301f","--sec-deep":"#0b2c20","--sec-line":"#3d6b57","--night":"#1230a0","--night-deep":"#0b1f78","--night-line":"#4a66d0","--morning":"#ffc4c8","--ink":"#1c2a5c","--lamp":"#ffcb8e","--brass":"#dcb66f","--linen":"#efd9b0","--font-display":St.style.fontFamily,"--font-body":St.style.fontFamily};function Pe(){return e.createElement("div",{className:s.root,style:Nt},e.createElement(rt,null,e.createElement(xt,null),e.createElement("main",null,e.createElement(gt,null),e.createElement(dt,null),e.createElement(nt,null),e.createElement(lt,null),e.createElement(It,null)),e.createElement(Ct,null)))}var La=t=>typeof t=="function"||t&&typeof t=="object"&&t.$$typeof,bt=void 0,wt=La(Pe)?Pe:La(bt)?bt:Object.values(Me).find(La),Je=document.getElementById("root");Je&&wt?Ha(Je).render(e.createElement(wt)):Je&&(Je.textContent="Template failed to load.");})();
