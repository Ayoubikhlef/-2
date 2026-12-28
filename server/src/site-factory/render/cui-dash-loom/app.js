(()=>{var oa=Object.defineProperty;var la=(t,r)=>{for(var d in r)oa(t,d,{get:r[d],enumerable:!0})};var L=window.React,e=L,M=L.useState,Z=L.useRef,me=L.useEffect,Ca=L.useCallback,Sa=L.useMemo,wa=L.useLayoutEffect,ka=L.useContext,Pa=L.createContext,ba=L.memo,ya=L.useId,Aa=L.Fragment,Ma=L.useReducer,Fa=L.useImperativeHandle,Pe=L.forwardRef,Ba=L.useSyncExternalStore,Da=L.useTransition,va=L.useDeferredValue,Ta=L.useDebugValue,Le=L.createElement,Ra=L.cloneElement,qa=L.isValidElement,Oa=L.Children,_a=L.StrictMode,Ua=L.Suspense,Ha=L.Profiler,Ea=L.startTransition,Ga=L.version,Na=L.Component,za=L.PureComponent,Va=L.lazy;var Re=window.ReactDOM,qe=Re.createRoot,Xa=Re.hydrateRoot;var we={};la(we,{default:()=>Se});var Oe={};function _e(t){return String(t).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function ua(t){return t.replace(/_/g," ")}function Ue(t,r){r=r||{};let d=ua(t),m="cf-f-"+_e(d),s='"'+d+'", sans-serif',a="";if(r.variable&&(a="cf-v-"+_e(r.variable.replace(/^--/,"")),!Oe[a]&&typeof document<"u")){Oe[a]=1;let w=document.createElement("style");w.textContent="."+a+"{"+r.variable+":"+s+";}",document.head.appendChild(w)}return{className:m,variable:a,style:{fontFamily:s}}}var He=t=>Ue("Public_Sans",t),Ee=t=>Ue("Zilla_Slab",t);var Ge=t=>t.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),ra=t=>t.replace(/^([A-Z])|[\s-_]+(\w)/g,(r,d,m)=>m?m.toUpperCase():d.toLowerCase()),Be=t=>{let r=ra(t);return r.charAt(0).toUpperCase()+r.slice(1)},be=(...t)=>t.filter((r,d,m)=>!!r&&r.trim()!==""&&m.indexOf(r)===d).join(" ").trim();var Ne={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var ze=Pe(({color:t="currentColor",size:r=24,strokeWidth:d=2,absoluteStrokeWidth:m,className:s="",children:a,iconNode:w,...c},f)=>Le("svg",{ref:f,...Ne,width:r,height:r,stroke:t,strokeWidth:m?Number(d)*24/Number(r):d,className:be("lucide",s),...c},[...w.map(([h,A])=>Le(h,A)),...Array.isArray(a)?a:[a]]));var N=(t,r)=>{let d=Pe(({className:m,...s},a)=>Le(ze,{ref:a,iconNode:r,className:be(`lucide-${Ge(Be(t))}`,`lucide-${t}`,m),...s}));return d.displayName=Be(t),d};var da=[["path",{d:"m15 18-6-6 6-6",key:"1wnfg3"}]],xe=N("chevron-left",da);var sa=[["path",{d:"m9 18 6-6-6-6",key:"mthhwq"}]],Ie=N("chevron-right",sa);var fa=[["path",{d:"M5 12h14",key:"1ays0h"}]],he=N("minus",fa);var ia=[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"M12 5v14",key:"s699le"}]],Y=N("plus",ia);var na=[["path",{d:"M18 6 6 18",key:"1bl5f8"}],["path",{d:"m6 6 12 12",key:"d8bk6v"}]],ge=N("x",na);var x={root:"i",quietly:"y",board:"v",head:"x",brand:"k",weeks:"n",loom:"h",people:"o",days:"m",cloth:"f",still:"d",shuttle:"p",cells:"u",note:"r",side:"l",list:"a",total:"b",skein:"z",ledger:"t",form:"e",spool:"s",log:"c",dye:"w",much:"g"};var C=[{key:"L",name:"Lantern House",work:"Hotel signs",yarn:"--yarn-1",budget:360,before:146},{key:"F",name:"Field Bakery",work:"Packaging",yarn:"--yarn-2",budget:240,before:60},{key:"O",name:"Orchard Trust",work:"Website",yarn:"--yarn-3",budget:260,before:88},{key:"R",name:"River Ferry",work:"Timetables",yarn:"--yarn-4",budget:180,before:40},{key:"N",name:"Night School",work:"Prospectus",yarn:"--yarn-5",budget:200,before:0}],V=[{name:"Ada",initials:"AL"},{name:"Bram",initials:"BO"},{name:"Carys",initials:"CV"},{name:"Dario",initials:"DK"},{name:"Esme",initials:"ET"}],W=["Monday","Tuesday","Wednesday","Thursday","Friday"],ye=[{span:"16 to 20 November",dates:[16,17,18,19,20],month:"Nov"},{span:"23 to 27 November",dates:[23,24,25,26,27],month:"Nov"},{span:"30 November to 4 December",dates:[30,1,2,3,4],month:"Dec"},{span:"7 to 11 December",dates:[7,8,9,10,11],month:"Dec"}],X=3,Ae=3,pa=80,Ce=16,ma=[[["O7 L9","L10 O5","O8 L8","L7 O9","N6 O10"],["N5 F11","F16","F5 N11","N6 F10","F6 N8"],["O7 N9","O8 L6 F2","N10 O6","R7 F8","L7 F9"],["L9 F6","L15","L16","F10 L4 R2","F14"],["N14","N7 R7","N9 L7","R16","L10 N6"]],[["L8 O8","F6 L10","R5 L11","L9 F7","F7 L5 R2"],["O15","F16","F9 R7","F7 N6 R2","F8 N8"],["O5 N11","N10 O6","F9 O5 R2","O8 R8",""],["N6 F8","F8 O4 L2","O8 N8","L7 N8","L7 F7"],["R8 N8","N9 L7","R9 N7","R16","R8 N6"]],[["F10 R6","L16","L16","L7 O7","L15"],["O14","F7 R7 L2","N10 R6","O5 F9","N8 F6"],["R8 L8","O15","O15","R16","L16"],["F15","L7 F9","F8 L7","L16","L7 N9"],["R16","L15","F9 R7","N7 R9","N6 R8 O2"]],[["O16","O16","L9 O7","L4 O6",""],["F7 L7","F7 N9","F8 L6","N5 F6",""],["O14","O7 F7 L2","O5 N11","R4 L4",""],["L7 F9","L9 F7","O7 F7","F12",""],["R8 N6","N5 F11","F6 O10","F4 N5",""]]],De=ma.map(t=>t.map(r=>r.map(d=>d.split(" ").filter(Boolean).map(m=>({project:C.findIndex(s=>s.key===m[0]),picks:Number(m.slice(1))}))))),Ve=t=>t.reduce((r,d)=>r+d,0),ie=t=>Ve(t.map(r=>r.picks));function ee(t,r,d){return Ve(t[r].flat(2).filter(m=>d===void 0||m.project===d).map(m=>m.picks))/2}function We(t,r){let d=C[r],m=ee(t,0,r)+ee(t,1,r),s=ee(t,2,r)+ee(t,3,r);return{budget:d.budget,paid:d.before,sent:m,open:s,used:d.before+m+s}}var F=t=>`${t%1?t.toFixed(1):t}`,ve=t=>`\xA3${Math.round(t*pa).toLocaleString("en-GB")}`;function Xe({cloth:t,project:r}){let d=r>=0?[r]:C.map((h,A)=>A),m=d.map(h=>We(t,h)),s=h=>m.reduce((A,B)=>A+B[h],0),a=s("used"),w=s("budget"),c=w-a,f=[{what:"Paid",when:"up to 13 Nov",n:s("paid")},{what:"Sent",when:"30 Nov",n:s("sent")},{what:"Not sent yet",when:"since 30 Nov",n:s("open")}];return e.createElement("section",{className:x.ledger,"aria-label":r>=0?C[r].name:"All projects"},e.createElement("h2",null,r>=0?C[r].name:"All projects"),e.createElement("p",null,F(a)," of ",w," hours used,"," ",e.createElement("span",null,c>=0?`${F(c)} left`:`${F(-c)} over`)),e.createElement("div",{className:x.spool,"aria-hidden":"true"},d.map((h,A)=>e.createElement("i",{key:C[h].key,style:{"--yarn":`var(${C[h].yarn})`,"--long":Math.min(1,m[A].used/Math.max(w,a))}}))),e.createElement("dl",null,f.map(h=>e.createElement("div",{key:h.what},e.createElement("dt",null,h.what," ",e.createElement("span",null,h.when)),e.createElement("dd",null,ve(h.n)))),e.createElement("div",null,e.createElement("dt",null,"All work so far"),e.createElement("dd",null,ve(a)))))}function Ke({cloth:t,onLog:r,onUndo:d,onClose:m}){let[s,a]=M(2),[w,c]=M(3),[f,h]=M(Ae),[A,B]=M(2),[E,U]=M(null),R=Z(null),y=Ce-ie(t[X][s][f]),b=Math.min(A,y);me(()=>{R.current?.querySelector("input:checked")?.focus({preventScroll:!0})},[]);function H(g){g.preventDefault(),b&&(U({text:`${V[s].name} now has ${F((Ce-y+b)/2)} hours on ${W[f]}.`,before:t}),r({person:s,project:w,day:f,picks:b}))}return e.createElement("form",{className:x.form,onSubmit:H,ref:R},e.createElement("header",null,e.createElement("h2",null,"Log time"),e.createElement("button",{type:"button",onClick:m,"aria-label":"Close"},e.createElement(ge,{"aria-hidden":"true"}))),e.createElement("fieldset",null,e.createElement("legend",null,"Who"),V.map((g,P)=>e.createElement("label",{key:g.name},e.createElement("input",{type:"radio",name:"person",checked:s===P,onChange:()=>a(P),"aria-label":g.name}),e.createElement("span",null,g.initials)))),e.createElement("fieldset",null,e.createElement("legend",null,"Yarn"),C.map((g,P)=>e.createElement("label",{key:g.key,style:{"--yarn":`var(${g.yarn})`}},e.createElement("input",{type:"radio",name:"project",checked:w===P,onChange:()=>c(P),"aria-label":g.name}),e.createElement("span",{className:x.dye})))),e.createElement("fieldset",null,e.createElement("legend",null,"Day"),W.map((g,P)=>e.createElement("label",{key:g},e.createElement("input",{type:"radio",name:"day",checked:f===P,onChange:()=>h(P),"aria-label":g}),e.createElement("span",null,g.slice(0,2))))),e.createElement("div",{className:x.much},e.createElement("button",{type:"button","aria-label":"Half an hour less",disabled:b<=1,onClick:()=>B(b-1)},e.createElement(he,{"aria-hidden":"true"})),e.createElement("output",{"aria-label":"Hours"},F(b/2)," h"),e.createElement("button",{type:"button","aria-label":"Half an hour more",disabled:b>=y,onClick:()=>B(b+1)},e.createElement(Y,{"aria-hidden":"true"})),e.createElement("button",{type:"submit",disabled:!b},"Weave it in")),e.createElement("p",{"aria-live":"polite"},E?e.createElement(e.Fragment,null,E.text," ",e.createElement("button",{type:"button",onClick:()=>{d(E.before),U(null)}},"Undo")):y?`${V[s].name} has room for ${F(y/2)} hours on ${W[f]}.`:`${V[s].name}\u2019s ${W[f]} is full.`))}var Ze="attribute vec2 at; void main() { gl_Position = vec4(at, 0.0, 1.0); }",je=`
precision highp float;
uniform sampler2D u_picks;   // 5 people wide, 400 picks tall, red holds project + 1
uniform vec2 u_size;
uniform float u_sharp;
uniform float u_pad;         // bare warp above the cloth
uniform float u_row;         // height of a pick
uniform float u_gap;         // slit between two people
uniform float u_ends;        // warp threads per person
uniform float u_top;         // pick at the top edge, scrolls from week to week
uniform float u_week;        // the week being woven
uniform float u_lay[5];      // how far the shuttle is through each day
uniform float u_beat[5];     // how loose the fresh picks still lie
uniform vec4 u_fresh;        // person, first pick, last pick, progress of hours just added
uniform float u_lift[5];
uniform float u_dim;
uniform vec3 u_yarn[5];
uniform vec3 u_warp;
uniform vec3 u_page;

float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }

float liftOf(float p) {
  float v = 0.0;
  for (int i = 0; i < 5; i++) if (abs(p - float(i)) < 0.5) v = u_lift[i];
  return v;
}

vec3 yarnOf(float p) {
  vec3 c = u_warp;
  for (int i = 0; i < 5; i++) if (abs(p - float(i)) < 0.5) c = u_yarn[i];
  return c;
}

/** Row in the table for a height on the cloth. Fresh picks lie a little apart until the reed beats them in. */
float settle(float y) {
  float base = u_week * 100.0;
  float local = y - base;
  if (local < 0.0 || local >= 92.0) return y;
  float day = floor(local / 18.0);
  float loose = 0.0;
  for (int i = 0; i < 5; i++) if (abs(day - float(i)) < 0.5) loose = u_beat[i];
  float inDay = local - day * 18.0;
  return base + day * 18.0 + inDay / (1.0 + loose * 0.11);
}

/** Project of the pick at this row, or -1 where the warp is bare. xn is 0 to 1 across the person. */
float pickAt(float row, float person, float xn) {
  if (row < 0.0 || row > 399.0) return -1.0;
  float p = floor(texture2D(u_picks, vec2((person + 0.5) / 5.0, (row + 0.5) / 400.0)).r * 255.0 + 0.5) - 1.0;
  if (p < 0.0) return -1.0;
  float local = row - u_week * 100.0;
  if (local >= 0.0 && local < 92.0) {
    float day = floor(local / 18.0);
    float far = 1.0;
    for (int i = 0; i < 5; i++) if (abs(day - float(i)) < 0.5) far = u_lay[i];
    float across = (person + xn) / 5.0;
    if (mod(day, 2.0) > 0.5) across = 1.0 - across;
    if (across > far * 1.12 - mod(local, 18.0) * 0.007) return -1.0;
    if (abs(person - u_fresh.x) < 0.5 && row >= u_fresh.y && row <= u_fresh.z) {
      float turn = mod(row, 2.0) > 0.5 ? xn : 1.0 - xn;
      float n = u_fresh.z - u_fresh.y + 1.0;
      if (turn > clamp(u_fresh.w * n - (row - u_fresh.y), 0.0, 1.0)) return -1.0;
    }
  }
  return p;
}

/** Ink of one strand of wool: v runs -0.5 to 0.5 over its thickness, x along it in pixels. */
vec3 strand(vec3 c, float v, float x, float row, float person) {
  float round = sqrt(max(0.0, 1.0 - 3.5 * v * v));
  float ply = sin(x * 1.15 + v * 5.4 + hash(vec2(row, person)) * 6.28);
  float hair = hash(vec2(floor(x * 0.7), row * 7.0 + floor(v * 5.0)));
  float light = 0.58 + 0.44 * round - v * 0.2 + ply * 0.055 * round + (hair - 0.5) * 0.09;
  light *= 0.95 + 0.1 * hash(vec2(row, person + 9.0));
  return c * light + pow(round, 6.0) * max(0.0, -v + 0.1) * 0.1;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, u_size.y * u_sharp - gl_FragCoord.y) / u_sharp;
  float wide = (u_size.x - 4.0 * u_gap) / 5.0;
  float person = floor(p.x / (wide + u_gap));
  float lx = p.x - person * (wide + u_gap);
  if (lx > wide || person > 4.0) { gl_FragColor = vec4(0.0); return; }
  float xn = lx / wide;
  float pitch = wide / u_ends;
  float end = floor(lx / pitch);
  float wv = fract(lx / pitch) - 0.5;
  float y = settle((p.y - u_pad) / u_row + u_top);
  float row = floor(y);
  float v = fract(y) - 0.5;
  float fine = 1.4 / (pitch * u_sharp);

  // Bare warp.
  float body = 1.0 - smoothstep(0.27 - fine, 0.27 + fine, abs(wv));
  float barrel = sqrt(max(0.0, 1.0 - 11.0 * wv * wv));
  vec3 warp = u_warp * (0.7 + 0.32 * barrel + 0.05 * sin(p.y * 1.6 + wv * 6.0));
  vec3 colour = warp;
  float cover = body;

  // Weft, three over and one under, turning the other way for every second person.
  float hand = mod(person, 2.0) > 0.5 ? -1.0 : 1.0;
  float pick = pickAt(row, person, xn);
  float up = pick < 0.0 ? 0.0 : liftOf(pick);
  if (pick >= 0.0) {
    vec3 c = strand(yarnOf(pick), v, lx, row, person);
    float phase = mod(lx / pitch * hand + row, 4.0);
    float near = abs(phase - 0.5);
    near = min(near, 4.0 - near);
    c *= 0.68 + 0.32 * smoothstep(0.35, 1.25, near);
    // Where the warp comes over it shows as a short stitch.
    vec2 stitch = vec2(wv / 0.31, v / 0.56);
    float over = near < 0.5 ? 1.0 - smoothstep(0.8, 1.05, length(stitch)) : 0.0;
    vec3 top = u_warp * (0.74 + 0.36 * sqrt(max(0.0, 1.0 - dot(stitch, stitch) * 0.8)) - v * 0.14);
    top = mix(top, yarnOf(pick), 0.42);
    c = mix(c, top, over);
    float grey = dot(c, vec3(0.3, 0.55, 0.15));
    c = mix(c, mix(vec3(grey), u_page, 0.74), u_dim * 0.86 * (1.0 - up));
    // A lifted pick has left the cloth: only the warp stays behind.
    float gone = up * smoothstep(0.0, 0.16, xn) * smoothstep(1.0, 0.84, xn);
    colour = mix(c, warp * 0.94, gone);
    cover = mix(1.0, body, gone);
    // The turn at the edge of each person is round.
    float edge = min(lx, wide - lx);
    float bend = u_row * 0.5 * (1.0 - sqrt(max(0.0, 1.0 - 4.0 * v * v)));
    cover *= smoothstep(bend - 0.6, bend + 0.6, edge + 0.3);
  }

  // Lifted yarn hangs above the cloth in a shallow arc and throws a shadow on it.
  float arc = pow(max(0.0, sin(3.14159 * xn)), 0.55);
  float shade = 0.0;
  vec4 high = vec4(0.0);
  for (int i = 0; i < 5; i++) {
    float l = u_lift[i];
    if (l < 0.01) continue;
    float rise = l * arc * 9.0 / u_row;
    float ys = y + rise * 0.1 - 0.9 * l * arc;
    float sp = pickAt(floor(ys), person, clamp(xn - 0.02, 0.0, 1.0));
    if (abs(sp - float(i)) < 0.5) shade = max(shade, l * arc);
    float yy = y + rise;
    float r = floor(yy);
    if (abs(pickAt(r, person, xn) - float(i)) < 0.5) {
      float vv = fract(yy) - 0.5;
      vec3 c = strand(u_yarn[i], vv, lx, r, person) * (1.03 + 0.07 * l);
      float edge = min(lx, wide - lx);
      float bend = u_row * 0.5 * (1.0 - sqrt(max(0.0, 1.0 - 4.0 * vv * vv)));
      high = vec4(c, smoothstep(0.02, 0.2, l) * smoothstep(bend - 0.6, bend + 0.6, edge + 0.3));
    }
  }
  colour *= 1.0 - 0.34 * shade;
  float alpha = max(cover, shade * 0.2);
  colour = mix(vec3(0.05, 0.1, 0.09), colour, cover / max(alpha, 0.001));

  // The warp runs out into nothing above and below.
  float out1 = smoothstep(0.0, u_pad, p.y) ;
  float out2 = smoothstep(0.0, u_pad, u_size.y - p.y);
  alpha *= out1 * out2;
  float a = high.a + alpha * (1.0 - high.a);
  gl_FragColor = vec4(high.rgb * high.a + colour * alpha * (1.0 - high.a), a);
}
`;var j=26,J=18,Me=5*J-2,ne=100,La=t=>t<.5?4*t**3:1-(-2*t+2)**3/2;function Je(t,r,d,m){let s=t.getContext("webgl",{alpha:!0,antialias:!1,powerPreference:"low-power"});if(!s)return;let a=s,w=a.createProgram();for(let[u,i]of[[a.VERTEX_SHADER,Ze],[a.FRAGMENT_SHADER,je]]){let n=a.createShader(u);if(!n||(a.shaderSource(n,i),a.compileShader(n),!a.getShaderParameter(n,a.COMPILE_STATUS)))return;a.attachShader(w,n)}if(a.linkProgram(w),!a.getProgramParameter(w,a.LINK_STATUS))return;a.useProgram(w),a.bindBuffer(a.ARRAY_BUFFER,a.createBuffer()),a.bufferData(a.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),a.STATIC_DRAW),a.enableVertexAttribArray(0),a.vertexAttribPointer(a.getAttribLocation(w,"at"),2,a.FLOAT,!1,0,0),a.bindTexture(a.TEXTURE_2D,a.createTexture());for(let[u,i]of[[a.TEXTURE_MIN_FILTER,a.NEAREST],[a.TEXTURE_MAG_FILTER,a.NEAREST],[a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE],[a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE]])a.texParameteri(a.TEXTURE_2D,u,i);a.pixelStorei(a.UNPACK_ALIGNMENT,1);let c=u=>a.getUniformLocation(w,u),f={size:c("u_size"),sharp:c("u_sharp"),pad:c("u_pad"),row:c("u_row"),gap:c("u_gap"),ends:c("u_ends"),top:c("u_top"),week:c("u_week"),lay:c("u_lay"),beat:c("u_beat"),fresh:c("u_fresh"),lift:c("u_lift"),dim:c("u_dim")},h=getComputedStyle(t),A=u=>{let i=h.getPropertyValue(u).trim();return[1,3,5].map(n=>Number.parseInt(i.slice(n,n+2),16)/255)};a.uniform3fv(c("u_yarn"),C.flatMap(u=>A(u.yarn))),a.uniform3fv(c("u_warp"),A("--sec-warp")),a.uniform3fv(c("u_page"),A("--sec-bg"));let B=matchMedia("(prefers-reduced-motion: reduce)"),E=d,U=m,R=m*ne,y={from:R,to:R,t:1},b=[1,1,1,1,1],H=[0,0,0,0,0],g=C.map(()=>0),P=C.map(()=>0),q=C.map(()=>0),O=0,$=0,_=99,S={person:-1,from:0,to:0,t:1,project:0},D=0,Q=0,ae=1,te=0,oe=0,ce=!0,le=!0;function ke(){let u=new Uint8Array(20*ne);E.forEach((i,n)=>{i.forEach((p,k)=>{p.forEach((G,v)=>{let T=n*ne+v*J;for(let K of G)for(let pe=0;pe<K.picks;pe++)u[T++*5+k]=K.project+1})})}),a.texImage2D(a.TEXTURE_2D,0,a.LUMINANCE,5,4*ne,0,a.LUMINANCE,a.UNSIGNED_BYTE,u)}let ue=()=>(Q-2*j)/Me;function re(){if(!D||!le)return;a.uniform2f(f.size,D,Q),a.uniform1f(f.sharp,ae),a.uniform1f(f.pad,j),a.uniform1f(f.row,ue());let u=D<520?6:12;a.uniform1f(f.gap,u),a.uniform1f(f.ends,Math.max(9,Math.round((D-4*u)/5/Math.max(5.5,ue()*1.05)))),a.uniform1f(f.top,R),a.uniform1f(f.week,U),a.uniform1fv(f.lay,b),a.uniform1fv(f.beat,H),a.uniform4f(f.fresh,S.person,S.from,S.to,S.t),a.uniform1fv(f.lift,g),a.uniform1f(f.dim,O),a.clear(a.COLOR_BUFFER_BIT),a.drawArrays(a.TRIANGLES,0,3)}function de(u,i,n,p){r.style.opacity=n?"1":"0",n&&(r.style.transform=`translate(${u.toFixed(1)}px, ${i.toFixed(1)}px) scaleX(${p?-1:1})`)}function se(u){te=0;let i=Math.min(.04,(u-oe)/1e3||.016);oe=u;let n=!1;if(y.t<1&&(y.t=Math.min(1,y.t+i/.55),R=y.from+(y.to-y.from)*La(y.t),n=!0),_<5.9){_+=i/.31;let p=!1;for(let k=0;k<5;k++){let G=E[U].some(K=>K[k].length>0),v=Math.max(0,Math.min(1,_-k));b[k]=G?v:1;let T=_-k-.95;if(H[k]=T<0?1:Math.exp(-T*4.2)*Math.cos(T*9),G&&v>0&&v<1){let K=j+(k*J+Ce/2)*ue(),pe=k%2===1,ta=(pe?1-v*1.12:v*1.12)*D;de(ta,K,!0,pe),p=!0}}p||de(0,0,!1,!1),_>=5.9&&(b.fill(1),H.fill(0)),n=!0}if(S.t<1){let p=S.to-S.from+1;S.t=Math.min(1,S.t+i/Math.min(1.4,.34*p));let k=D<520?6:12,G=(D-4*k)/5,v=S.t*p,T=Math.min(p-1,Math.floor(v)),K=(S.from+T)%2?v-T:1-(v-T);de(S.person*(G+k)+K*G,j+(S.from+T+.5-R)*ue(),S.t<1,(S.from+T)%2===0),S.t>=1&&(S.person=-1),n=!0}for(let p=0;p<g.length;p++){if(Math.abs(q[p]-g[p])+Math.abs(P[p])<.002){g[p]=q[p];continue}for(let k=0;k<2;k++)P[p]+=((q[p]-g[p])*260-P[p]*19)*(i/2),g[p]+=P[p]*(i/2);n=!0}Math.abs($-O)>.003?(O+=($-O)*(1-Math.exp(-i*11)),n=!0):O=$,re(),n&&ce&&z()}function z(){!te&&ce&&le&&(performance.now()-oe>60&&(oe=performance.now()-16),te=requestAnimationFrame(se))}function fe(){y.t=1,R=y.to,_=99,b.fill(1),H.fill(0),S.t=1,S.person=-1,q.forEach((u,i)=>{g[i]=u,P[i]=0}),O=$,de(0,0,!1,!1),re()}let o=new ResizeObserver(()=>{D=t.clientWidth,Q=t.clientHeight,ae=Math.min(2,devicePixelRatio||1),t.width=Math.round(D*ae),t.height=Math.round(Q*ae),a.viewport(0,0,t.width,t.height),re()});o.observe(t);let l=new IntersectionObserver(([u])=>{ce=u.isIntersecting,z()});l.observe(t),t.addEventListener("webglcontextlost",u=>{u.preventDefault(),le=!1,t.style.opacity="0"}),ke(),re();let I=0;return{hint(u){B.matches||q.some(Boolean)||(q[u]=1,z(),I=window.setTimeout(()=>{q[u]=0,z()},750))},lift(u,i=!0){clearTimeout(I),q.forEach((n,p)=>{q[p]=p===u?1:0}),$=u>=0&&i?1:0,B.matches?fe():z()},turnTo(u){u!==U&&(U=u,Object.assign(y,{from:R,to:u*ne,t:0}),_=-1.1,b.fill(0),H.fill(1),S.t=1,S.person=-1,B.matches?fe():z())},weave(u,i){if(E=u,ke(),i){let n=i.week*ne+i.day*J+ie(u[i.week][i.person][i.day]);Object.assign(S,{person:i.person,from:n-i.picks,to:n-1,t:0})}B.matches||!i?fe():z()},stop(){le=!1,clearTimeout(I),cancelAnimationFrame(te),o.disconnect(),l.disconnect()}}}function $e({cloth:t,week:r,lifted:d}){return e.createElement("div",{className:x.still,"aria-hidden":"true"},t[r].map((m,s)=>e.createElement("div",{key:s},m.map((a,w)=>e.createElement("span",{key:w},a.map((c,f)=>e.createElement("i",{key:f,"data-dim":d>=0&&d!==c.project,style:{"--picks":c.picks,"--yarn":`var(${C[c.project].yarn})`}})))))))}var Qe=t=>({"--yarn":`var(${C[t].yarn})`});function Ye(){let[t,r]=M(De),[d,m]=M(X),[s,a]=M(-1),[w,c]=M(-1),[f,h]=M(null),[A,B]=M([0,0]),[E,U]=M(!1),[R,y]=M(!1),b=Z(null),H=Z(null),g=Z(null),P=Z(void 0),q=Z(null),O=w>=0?w:s,$=ee(t,d),_=C.map((o,l)=>ee(t,d,l)),S=_.indexOf(Math.max(..._));me(()=>{if(!b.current||!H.current)return;let o=Je(b.current,H.current,De,X);if(!o)return;P.current=o,y(!0);let l=window.setTimeout(()=>o.hint(1),900);return()=>{clearTimeout(l),o.stop(),P.current=void 0}},[]),me(()=>P.current?.lift(O),[O]);function D(o){ye[o]&&(m(o),h(null),P.current?.turnTo(o))}function Q(o){let l=g.current;if(!l)return;let I=l.getBoundingClientRect(),u=o.clientX-I.left,i=o.clientY-I.top,n=Math.max(0,Math.min(4,Math.floor(u/I.width*5))),p=Math.floor(i/I.height*Me),k=Math.max(0,Math.min(4,Math.floor(p/J))),G=p-k*J,v=t[d][n][k].find(T=>(G-=T.picks,G<0));return{person:n,day:k,x:u,y:i,project:v?.project??-1}}function ae(o){if(o.pointerType==="touch")return;let l=Q(o);l&&(c(l.project),h({person:l.person,day:l.day,x:l.x,y:l.y}))}function te(o){o.pointerType!=="touch"&&(c(-1),h(null))}function oe(o){let l=Q(o);if(l&&(B([l.day,l.person]),a(l.project===s?-1:l.project),o.pointerType!=="mouse")){c(-1);let I=f?.person===l.person&&f.day===l.day&&l.project===s;h(I?null:{person:l.person,day:l.day,x:l.x,y:l.y})}}function ce(o,l){let I=g.current;I&&h({person:l,day:o,x:(l+.5)/5*I.clientWidth,y:(o*J+8)/Me*I.clientHeight})}function le(o){let l={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]},[I,u]=A;if(o.key==="Escape"){h(null),a(-1);return}if(o.key==="Enter"||o.key===" "){o.preventDefault();let p=t[d][u][I].map(k=>k.project);a(p[p.indexOf(s)+1]??-1);return}let i=l[o.key];if(!i)return;o.preventDefault();let n=[Math.max(0,Math.min(4,I+i[0])),Math.max(0,Math.min(4,u+i[1]))];B(n),g.current?.querySelector(`[data-cell="${n.join("-")}"]`)?.focus()}function ke(o){let l=structuredClone(t),I=l[X][o.person][o.day],u=I[I.length-1];u?.project===o.project?u.picks+=o.picks:I.push({project:o.project,picks:o.picks}),r(l),a(-1),P.current?.weave(l,{week:X,...o})}function ue(o){r(o),P.current?.weave(o)}function re(){D(X),a(-1),U(!0)}function de(){U(!1),requestAnimationFrame(()=>q.current?.focus())}let se=ye[d],z=s>=0?`${C[s].name} took ${F(_[s])} hours`:`${C[S].name} took the most time`,fe=f?t[d][f.person][f.day]:[];return e.createElement("div",{className:x.board},e.createElement("header",{className:x.head},e.createElement("p",{className:x.brand},"Studio Harrow"),e.createElement("h1",null,z),e.createElement("fieldset",{className:x.weeks},e.createElement("legend",{className:x.quietly},"Week"),e.createElement("button",{type:"button",onClick:()=>D(d-1),disabled:!d,"aria-label":"Week before"},e.createElement(xe,{"aria-hidden":"true"})),e.createElement("span",{"aria-live":"polite"},se.span),e.createElement("button",{type:"button",onClick:()=>D(d+1),disabled:d===ye.length-1,"aria-label":"Week after"},e.createElement(Ie,{"aria-hidden":"true"})))),e.createElement("div",{className:x.loom},e.createElement("ul",{className:x.people,"aria-hidden":"true"},V.map((o,l)=>e.createElement("li",{key:o.name},o.name,e.createElement("span",null,F(t[d][l].reduce((I,u)=>I+ie(u),0)/2))))),e.createElement("ul",{className:x.days,"aria-hidden":"true"},W.map((o,l)=>e.createElement("li",{key:o,"data-today":d===X&&l===Ae},o.slice(0,3),e.createElement("span",null,se.dates[l])))),e.createElement("div",{className:x.cloth,"data-woven":R},e.createElement($e,{cloth:t,week:d,lifted:O}),e.createElement("div",{"aria-hidden":"true"},e.createElement("canvas",{ref:b})),e.createElement("div",{className:x.shuttle,ref:H,"aria-hidden":"true"},e.createElement("svg",{viewBox:"0 0 120 26","aria-hidden":"true"},e.createElement("path",{d:"M0 13C14 3 30 0 46 0h28c16 0 32 3 46 13-14 10-30 13-46 13H46C30 26 14 23 0 13z"}),e.createElement("rect",{x:"36",y:"7",width:"48",height:"12",rx:"6"}),e.createElement("path",{d:"M42 9v8M47 8v10M52 8v10M57 8v10M62 8v10M67 8v10M72 8v10M77 9v8"}))),e.createElement("div",{ref:g,role:"grid",tabIndex:-1,"aria-label":`Hours by person and day, ${se.span}`,className:x.cells,style:{top:j,bottom:j},onPointerMove:ae,onPointerLeave:te,onClick:o=>oe(o),onKeyDown:le},W.map((o,l)=>e.createElement("div",{role:"row",key:o},V.map((I,u)=>{let i=t[d][u][l];return e.createElement("div",{role:"gridcell",key:I.name,"data-cell":`${l}-${u}`,tabIndex:A[0]===l&&A[1]===u?0:-1,"aria-label":`${I.name}, ${o} ${se.dates[l]}: ${i.map(n=>`${C[n.project].name} ${F(n.picks/2)} hours`).join(", ")||"nothing logged"}`,onFocus:n=>{B([l,u]),n.currentTarget.matches(":focus-visible")&&ce(l,u)},onBlur:()=>h(null)})})))),f&&e.createElement("div",{className:x.note,"data-under":f.day<2,"data-side":f.person<1?"left":f.person>3?"right":"mid",style:{transform:`translate(${f.x}px, ${f.y+j}px)`},"aria-hidden":"true"},e.createElement("div",null,e.createElement("p",null,V[f.person].name,", ",W[f.day]),fe.length?fe.map((o,l)=>e.createElement("p",{key:l,style:Qe(o.project),"data-on":O===o.project},e.createElement("i",null),C[o.project].name,e.createElement("b",null,F(o.picks/2)))):e.createElement("p",null,"Nothing logged"))))),e.createElement("aside",{className:x.side,"aria-label":"Projects"},e.createElement("ul",{className:x.list},C.map((o,l)=>e.createElement("li",{key:o.key},e.createElement("button",{type:"button","aria-pressed":s===l,"data-near":O===l,style:Qe(l),onClick:()=>{a(s===l?-1:l),U(!1)},onPointerEnter:I=>I.pointerType==="mouse"&&c(l),onPointerLeave:()=>c(-1)},e.createElement("i",{className:x.skein,"aria-hidden":"true"}),e.createElement("span",null,o.name,e.createElement("small",null,o.work)),e.createElement("b",null,F(_[l]),e.createElement("span",{className:x.quietly}," hours")))))),e.createElement("p",{className:x.total},"Hours this week ",e.createElement("b",null,F($))),!E&&e.createElement("button",{type:"button",ref:q,className:x.log,onClick:re},e.createElement(Y,{"aria-hidden":"true"}),"Log time"),E?e.createElement(Ke,{cloth:t,onLog:ke,onUndo:ue,onClose:de}):e.createElement(Xe,{cloth:t,project:s})))}var xa=He({subsets:["latin"]}),Ia=Ee({subsets:["latin"],weight:["500","600"]}),ha={"--sec-bg":"#e8edef","--sec-fg":"#15251d","--sec-muted":"#4d5d57","--sec-accent":"#15251d","--sec-accent-fg":"#f7faf9","--sec-card":"#f7f9fa","--sec-line":"#cbd5d7","--sec-warp":"#f4f7f7","--yarn-1":"#c1432b","--yarn-2":"#efa723","--yarn-3":"#246847","--yarn-4":"#64afe0","--yarn-5":"#722f63","--font-display":Ia.style.fontFamily,"--font-body":xa.style.fontFamily};function Se(){return e.createElement("main",{className:x.root,style:ha},e.createElement(Ye,null))}var Te=t=>typeof t=="function"||t&&typeof t=="object"&&t.$$typeof,ea=void 0,aa=Te(Se)?Se:Te(ea)?ea:Object.values(we).find(Te),Fe=document.getElementById("root");Fe&&aa?qe(Fe).render(e.createElement(aa)):Fe&&(Fe.textContent="Template failed to load.");})();
