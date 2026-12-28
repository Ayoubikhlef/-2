(()=>{var at=Object.defineProperty;var St=(r,t,n)=>t in r?at(r,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):r[t]=n;var kt=(r,t)=>{for(var n in t)at(r,n,{get:t[n],enumerable:!0})};var i=(r,t,n)=>St(r,typeof t!="symbol"?t+"":t,n);var l=window.React,s=l,M=l.useState,b=l.useRef,rt=l.useEffect,W=l.useCallback,At=l.useMemo,Rt=l.useLayoutEffect,Gt=l.useContext,Ot=l.createContext,It=l.memo,Ft=l.useId,Nt=l.Fragment,Dt=l.useReducer,Ht=l.useImperativeHandle,qt=l.forwardRef,Ut=l.useSyncExternalStore,Kt=l.useTransition,Wt=l.useDeferredValue,jt=l.useDebugValue,Vt=l.createElement,$t=l.cloneElement,Jt=l.isValidElement,Yt=l.Children,Zt=l.StrictMode,Xt=l.Suspense,Qt=l.Profiler,te=l.startTransition,ee=l.version,oe=l.Component,ae=l.PureComponent,re=l.lazy;var st=window.ReactDOM,nt=st.createRoot,ne=st.hydrateRoot;var z={};kt(z,{default:()=>P});var it={};function lt(r){return String(r).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function Mt(r){return r.replace(/_/g," ")}function ct(r,t){t=t||{};let n=Mt(r),a="cf-f-"+lt(n),h='"'+n+'", sans-serif',o="";if(t.variable&&(o="cf-v-"+lt(t.variable.replace(/^--/,"")),!it[o]&&typeof document<"u")){it[o]=1;let p=document.createElement("style");p.textContent="."+o+"{"+t.variable+":"+h+";}",document.head.appendChild(p)}return{className:a,variable:o,style:{fontFamily:h}}}var pt=r=>ct("Encode_Sans_Expanded",r),ht=r=>ct("Encode_Sans_Semi_Expanded",r);var d={root:"e",hiddenText:"g",header:"a",brand:"h",stage:"i",words:"r",blow:"l",hold:"s",note:"p",lamp:"n",facts:"d",keep:"o",small:"m",colours:"t"};var j=[{id:"rose",name:"Smoky rose"},{id:"green",name:"Bottle green"},{id:"both",name:"Both, joined hot"}],B={rose:[.88,.2,.28],green:[.03,.46,.21]},D=1.02,V=1.6,ut=.76;function E(r,t,n){let a=.475*Math.cbrt(Math.max(.02,r)/t),h=Math.max(0,Math.min(1,(t-D)/(V-D)));return{radius:a,height:2*a*t,belly:.52+.13*h,...n}}var dt=40;function $(r,t,n){let a=Math.round(t.radius*2*dt),h=Math.round(t.height*dt),o=t.height/(2*t.radius),p=t.radius>.42?"big":t.radius>.34?"middling":"small",c=o>1.3?"drop":o<.92?"pebble":"moon";return{number:r,shape:t,seconds:n,wide:a,tall:h,price:Math.round((90+a*a*h*.0046)/5)*5,verdict:`A ${p} ${c}`}}var C=$(213,E(.92,1,{waists:[0,0,0,0],twist:1.15,lean:0}),3.4),J=[E(.8,1.48,{waists:[0,0,0,0],twist:.35,lean:.012}),E(.95,.8,{waists:[0,0,0,0],twist:2.3,lean:0}),E(.72,1.24,{waists:[.4,.2,0,0],twist:1.5,lean:0}),C.shape];var mt=`#version 300 es
in vec2 at;
void main() { gl_Position = vec4(at, 0.0, 1.0); }`,ft=`#version 300 es
precision highp float;
out vec4 paint;

uniform vec2 size;
uniform float radius, tall, belly, lean, spin, twist;
uniform vec4 waists;
uniform float heat, lamp, cap, pipe, lift, sway, split;
uniform vec3 tintTop, tintLow;

const float TOP = 0.62;
const float NECK = 0.052;
const float RIBS = 18.0;

float box(float v, float a, float b, float e) { return smoothstep(a - e, a + e, v) * smoothstep(b + e, b - e, v); }

/* radius squared at s, 0 at the neck and 1 at the bottom */
float girth(float s) {
  float power = log(0.5) / log(belly);
  float u = pow(clamp(s, 0.0, 1.0), power);
  float body = radius * radius * 4.0 * u * (1.0 - u);
  body *= 1.0 - waists.y * exp(-pow((s - waists.x) / 0.085, 2.0)) - waists.w * exp(-pow((s - waists.z) / 0.085, 2.0));
  float neck = NECK * NECK * (1.0 - smoothstep(0.02, 0.3, s)) * step(-0.2, s);
  float k = 0.006;
  return 0.5 * (body + neck + sqrt((body - neck) * (body - neck) + k * k * radius)) - 0.5 * k * sqrt(radius);
}

/* what stands around in the studio */
vec3 studio(vec3 d, float hot) {
  float az = atan(d.x, d.z), el = asin(clamp(d.y, -1.0, 1.0));
  vec3 c = mix(vec3(0.004, 0.022, 0.026), vec3(0.03, 0.1, 0.11), smoothstep(-0.7, 1.1, el));
  float pane = box(az, -1.34, -0.72, 0.03) * box(el, -0.12, 0.86, 0.03);
  pane *= 1.0 - box(az, -1.05, -1.015, 0.012) * 0.92;
  pane *= 1.0 - box(el, 0.36, 0.4, 0.012) * 0.92;
  c += vec3(0.86, 0.97, 1.0) * pane * (0.75 + 0.5 * el);
  c += vec3(0.7, 0.9, 0.92) * box(az, 1.05, 1.13, 0.02) * box(el, -0.55, 0.75, 0.12) * 0.55;
  c += vec3(1.0, 0.36, 0.08) * box(az, 1.7, 2.5, 0.25) * box(el, -0.9, 0.1, 0.25) * (0.1 + 1.1 * hot);
  return c;
}

vec3 glow(float t) {
  vec3 c = mix(vec3(0.12, 0.004, 0.0), vec3(0.62, 0.05, 0.004), smoothstep(0.05, 0.45, t));
  c = mix(c, vec3(1.15, 0.235, 0.012), smoothstep(0.4, 0.78, t));
  return mix(c, vec3(2.1, 0.8, 0.13), smoothstep(0.72, 1.12, t)) * smoothstep(0.0, 0.25, t);
}

vec3 metal(float x, float w, vec3 tone) {
  float n = clamp(x / w, -1.0, 1.0);
  float shine = 0.10 + 0.75 * exp(-pow((n + 0.48) / 0.16, 2.0)) + 0.22 * exp(-pow((n - 0.62) / 0.1, 2.0)) + 0.12 * (1.0 - n * n);
  return tone * shine;
}

float grain(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715)))); }

void main() {
  float unit = size.y * 0.5;
  vec2 p = (gl_FragCoord.xy - size * 0.5) / unit;
  float px = 1.0 / unit;
  /* everything hangs from one point above the picture */
  p.x -= sway * (1.35 - p.y);
  p.y -= lift;

  vec3 light = vec3(0.0);
  float cover = 0.0;

  float s = (TOP - p.y) / tall;
  float cx = lean * s * s * step(0.0, s);
  float x = p.x - cx;
  float mid = TOP - tall * mix(belly, 0.5, 0.35);
  vec2 lampAt = vec2(lean * 0.3, mid);
  float bulb = length(p - lampAt);
  float bulbSize = min(0.074, radius * 0.24);

  /* cord, cap and blowpipe */
  float above = p.y - TOP;
  float cordTop = step(0.075 + cap, above);
  float cord = smoothstep(0.0055 + px, 0.0055 - px, abs(p.x)) * cordTop;
  light = mix(light, metal(p.x, 0.0055, vec3(0.16, 0.2, 0.2)), cord);
  cover = max(cover, cord);
  float up = above - cap;
  float wide = mix(NECK + 0.012, 0.024, smoothstep(0.052, 0.086, up));
  float hood = smoothstep(wide + px, wide - px, abs(p.x)) * smoothstep(-0.02 - px, -0.02 + px, up) * smoothstep(0.09 + px, 0.09 - px, up);
  vec3 brass = metal(p.x, wide, vec3(0.92, 0.72, 0.46)) * (1.0 - 0.45 * box(up, 0.044, 0.05, 0.002));
  light = mix(light, brass, hood);
  cover = max(cover, hood);
  float rod = above - pipe;
  float tube = smoothstep(0.021 + px, 0.021 - px, abs(p.x)) * smoothstep(-0.03 - px, -0.03 + px, rod);
  vec3 steel = metal(p.x, 0.021, vec3(0.62, 0.72, 0.74)) + glow(heat * exp(-max(rod, 0.0) * 9.0)) * 0.55 * exp(-max(rod, 0.0) * 7.0);
  light = mix(light, steel, tube);
  cover = max(cover, tube);

  /* light on the air and the wall around the glass */
  float air = 0.0;
  for (int i = 0; i < 6; i++) {
    float at = (float(i) + 0.5) / 6.0;
    float g = sqrt(max(girth(at), 0.0));
    vec2 q = p - vec2(lean * at * at, TOP - tall * at);
    air += g * g / (dot(q, q) + g * g * 0.8 + 0.01);
  }
  float edge = smoothstep(1.0, 0.0, length(p * vec2(1.0, 0.94) + vec2(0.0, -0.03)));
  edge *= edge * 1.9;
  vec3 halo = glow(heat * 0.82) * air * 0.05 * smoothstep(0.0, 0.3, heat);
  float ray = atan(p.x - lampAt.x, p.y - lampAt.y);
  float rays = 0.5 + 0.5 * sin(ray * RIBS + spin * RIBS * 0.5 + 3.0 * sin(bulb * 5.0 * (0.4 + twist)));
  rays = mix(0.32, pow(rays, 2.0), smoothstep(radius * 0.8, radius * 1.3, bulb) * smoothstep(1.05, 0.5, bulb) * 0.34);
  vec3 stain = mix(tintTop, tintLow, smoothstep(0.12, -0.12, p.y - (TOP - tall * split)));
  halo += lamp * (stain * stain * 1.15 + vec3(0.02, 0.018, 0.012)) * (0.05 + 0.2 * rays) * exp(-bulb * 2.3) * 1.8;
  halo *= edge;

  float q0 = girth(s);
  float inside = q0 - x * x;
  float r0 = sqrt(max(q0, 1e-5));
  if (s > -0.004 && s < 1.0 && inside > 0.0) {
    float e = 0.004;
    float dq = (girth(min(s + e, 1.0)) - girth(max(s - e, 0.0))) / (min(s + e, 1.0) - max(s - e, 0.0)) / tall;
    float z = sqrt(inside);
    vec3 n = normalize(vec3(x, 0.5 * dq, z) + 1e-5);
    float round_ = smoothstep(0.03, 0.2, r0) * smoothstep(1.0, 0.9, s);
    vec3 side = vec3(z, 0.0, -x) / r0;
    float turn = atan(x, z);
    float wind = spin - twist * s;
    float ribF = RIBS * (turn + wind), ribB = RIBS * (3.14159265 - turn + wind);
    float depth = 0.15 * round_ * (1.0 - 0.45 * clamp(heat, 0.0, 1.0));
    vec3 nf = normalize(n + side * sin(ribF) * depth);
    vec3 nb = normalize(vec3(-n.x, -n.y, n.z) + vec3(-z, 0.0, -x) / r0 * sin(ribB) * depth);

    float join = smoothstep(-0.006, 0.006, s - split);
    vec3 tint = mix(tintTop, tintLow, join);
    float wall = 0.55 + 0.9 * smoothstep(0.82, 1.0, s) + 0.5 * smoothstep(0.2, 0.0, s);
    float walk = wall / max(nf.z, 0.13) + wall / max(nb.z, 0.13);
    walk *= 1.0 + 0.12 * (cos(ribF) + cos(ribB)) * round_;
    vec3 through = pow(tint, vec3(walk * 0.6));
    vec3 half_ = sqrt(through);

    float ff = 0.045 + 0.955 * pow(1.0 - nf.z, 5.0), fb = 0.045 + 0.955 * pow(1.0 - nb.z, 5.0);
    float hot = heat;
    /* the outer skin is smoother than the ribs inside, so the window stays a window */
    vec3 mf = normalize(mix(n, nf, 0.3)), mb = normalize(mix(vec3(-n.xy, n.z), nb, 0.3));
    vec3 shine = studio(reflect(vec3(0.0, 0.0, -1.0), mf), hot) * ff * 2.6;
    shine += studio(reflect(vec3(0.0, 0.0, -1.0), mb), hot) * fb * 1.9 * half_ * (1.0 - 0.85 * hot);
    vec3 body = shine;

    /* a thread of brighter glass where two colours were joined */
    body += vec3(0.5, 0.42, 0.34) * exp(-pow((s - split) * tall / 0.0045, 2.0)) * step(0.01, split) * step(split, 0.99) * (0.12 + 0.6 * lamp);

    /* a little daylight stays in the glass */
    body += tint * (0.018 + 0.05 * pow(1.0 - nf.z, 2.0)) * (0.6 + 0.4 * n.y);

    /* switched on: the frosted bulb, and every rib that catches it */
    vec3 warm = vec3(1.0, 0.8, 0.56);
    float disc = smoothstep(bulbSize + px, bulbSize - px, bulb);
    float ball = 0.72 + 0.28 * sqrt(max(0.0, 1.0 - pow(bulb / bulbSize, 2.0)));
    vec3 frosted = mix(vec3(0.05, 0.075, 0.075) * (0.4 + 0.9 * max(0.0, dot(normalize(vec3(p - lampAt, 0.05)), vec3(-0.5, 0.7, 0.5)))), warm * 2.6 * ball, lamp);
    vec2 toBulb = (lampAt - p) / max(bulb, 0.001);
    float catchF = pow(max(0.0, dot(nf.xy, toBulb) * 0.5 + 0.5), 3.0), catchB = pow(max(0.0, -dot(nb.xy, toBulb) * 0.5 + 0.5), 2.0);
    float near = 1.0 / (1.0 + 11.0 * bulb * bulb / (radius * radius) * 0.55);
    vec3 lit = warm * tint * (0.09 + 0.66 * near * near) + warm * through * (0.3 * catchF + 0.5 * catchB) * (0.3 + 0.7 * near);
    lit += warm * tint * pow(1.0 - nf.z, 2.6) * 0.6;
    lit += warm * half_ * 0.5 * exp(-pow(bulb / (bulbSize * 2.1), 2.0));
    lit *= 1.0 + 0.3 * (cos(ribF) * 0.6 + cos(ribB)) * round_;
    body += lit * lamp;
    body = mix(body, frosted * mix(vec3(1.0), half_, 0.25) + shine * 0.8, disc * (1.0 - smoothstep(0.02, 0.2, hot)) * step(cap, 0.3));

    /* still soft: it shines by itself, most where the glass is thick */
    float local = hot * (0.6 + 0.42 * smoothstep(0.0, 0.8, s) - 0.16 * pow(1.0 - nf.z, 1.6)) + 0.07 * hot * (cos(ribF) + cos(ribB)) * round_;
    float thick = 0.52 + 0.3 * min(walk * 0.2, 1.6);
    body += glow(local) * thick;

    float solid = 1.0 - dot(through, vec3(0.3, 0.45, 0.25));
    solid = mix(solid, 1.0, 0.85 * smoothstep(0.0, 0.5, hot));
    solid = max(solid, disc * (1.0 - smoothstep(0.02, 0.2, hot)));
    float slope = sqrt(1.0 + dq * dq / (4.0 * max(q0, 1e-4)));
    float aa = clamp((r0 - abs(x)) / slope / px + 0.5, 0.0, 1.0) * clamp((1.0 - s) * tall / px, 0.0, 1.0);
    aa *= 1.0 - hood;
    halo *= 1.0 - aa * 0.75;
    light = mix(light, body, aa);
    cover = mix(cover, solid, aa);
  }

  vec3 c = light + halo * (1.0 - hood) ;
  c = 1.0 - exp(-c * 1.55);
  c = pow(c, vec3(1.0 / 2.2));
  float a = clamp(max(cover, max(c.r, max(c.g, c.b))), 0.0, 1.0);
  c += (grain(gl_FragCoord.xy) - 0.5) / 160.0 * smoothstep(0.0, 0.03, a);
  paint = vec4(clamp(c, vec3(0.0), vec3(a)), a);
}`;var Et=["size","radius","tall","belly","lean","spin","twist","waists","heat","lamp","cap","pipe","lift","sway","split","tintTop","tintLow"],Y=r=>1-(1-r)**3,y=(r,t,n)=>Math.max(t,Math.min(n,r)),v=4.4,H=class{constructor(t,n,a,h){this.canvas=t;this.shape=n;this.colour=a;this.calls=h;i(this,"gl");i(this,"at",{});i(this,"frame",0);i(this,"before",0);i(this,"seen",!0);i(this,"closed",!1);i(this,"quality",1);i(this,"slow",0);i(this,"watch");i(this,"sight");i(this,"stage","lit");i(this,"clock",0);i(this,"holding",!1);i(this,"breath",0);i(this,"least",0);i(this,"heat",0);i(this,"aspect",D);i(this,"spin",0);i(this,"speed",0);i(this,"turned",0);i(this,"lean",0);i(this,"leanTo",.02);i(this,"waists",[0,0,0,0]);i(this,"light",1);i(this,"sway",0);i(this,"swaySpeed",0);i(this,"hover",0);i(this,"hoverTo",0);i(this,"soft",{radius:0,height:0,dr:0,dh:0});i(this,"count",0);i(this,"gone",t=>{t.preventDefault(),!this.closed&&(this.close(),this.calls.lost())});i(this,"wake",()=>{this.frame||this.closed||!this.seen||document.hidden||(this.before=0,this.frame=requestAnimationFrame(this.tick))});i(this,"tick",t=>{this.frame=0;let n=this.before?(t-this.before)/1e3:1/60,a=Math.min(.05,n);this.before&&(this.slow=n>.034?this.slow+1:Math.max(0,this.slow-.5),this.slow>5&&this.quality>.4&&(this.quality*=.72,this.slow=0)),this.before=t,this.clock+=a;let h=this.step(a),o=this.hoverTo-this.hover;this.hover+=o*Math.min(1,a*7),Math.abs(o)>.002&&(h=!0),this.draw(),this.calls.report({stage:this.stage,seconds:Math.min(this.breath,v),heat:this.heat,full:this.breath>=v}),h&&this.seen&&!document.hidden&&(this.frame=requestAnimationFrame(this.tick))});let o=t.getContext("webgl2",{premultipliedAlpha:!0,antialias:!1});if(!o)throw new Error("no WebGL");this.gl=o;let p=o.createProgram();for(let[c,g]of[[o.VERTEX_SHADER,mt],[o.FRAGMENT_SHADER,ft]]){let m=o.createShader(c);o.shaderSource(m,g),o.compileShader(m),o.attachShader(p,m)}if(o.linkProgram(p),!o.getProgramParameter(p,o.LINK_STATUS))throw new Error(o.getProgramInfoLog(p)??"shader");o.useProgram(p),o.bindBuffer(o.ARRAY_BUFFER,o.createBuffer()),o.bufferData(o.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),o.STATIC_DRAW),o.enableVertexAttribArray(0),o.bindAttribLocation(p,0,"at"),o.vertexAttribPointer(o.getAttribLocation(p,"at"),2,o.FLOAT,!1,0,0);for(let c of Et)this.at[c]=o.getUniformLocation(p,c);this.settle(),this.watch=new ResizeObserver(()=>this.wake()),this.watch.observe(t),this.sight=new IntersectionObserver(([c])=>{this.seen=c.isIntersecting,this.seen||this.release(),this.wake()}),this.sight.observe(t),document.addEventListener("visibilitychange",this.wake),t.addEventListener("webglcontextlost",this.gone),this.draw(),h.ready()}close(){this.closed=!0,cancelAnimationFrame(this.frame),this.watch.disconnect(),this.sight.disconnect(),document.removeEventListener("visibilitychange",this.wake),this.canvas.removeEventListener("webglcontextlost",this.gone)}settle(){this.soft={radius:this.shape.radius,height:this.shape.height,dr:0,dh:0}}paintIn(t){this.colour=t,this.wake()}place(t){this.shape=t,this.stage="lit",this.heat=0,this.light=1,this.spin=0,this.settle(),this.wake()}press(){if(!this.holding){if(this.holding=!0,this.stage==="lit"||this.stage==="fitting")this.stage="leaving",this.clock=0;else if(this.stage==="soft"&&this.heat>.12&&this.breath>.9){let t=this.waists[1]?2:0;this.waists[t]=t?.68:.36,this.waists[t+1]=.001}this.wake()}}release(){this.holding&&(this.holding=!1,this.least=1.1,this.wake())}turn(t){this.speed=y(this.speed+t*16,-15,15),this.wake()}look(t){this.hoverTo=t,this.wake()}begin(){this.count+=1,this.stage="soft",this.clock=0,this.breath=0,this.least=.9,this.heat=1,this.aspect=1.1,this.lean=0,this.leanTo=this.count%2?.05:-.05,this.turned=0,this.speed*=.4,this.spin=0,this.waists=[0,0,0,0],this.light=0,this.shape=this.now(),this.settle()}now(){let t=.035+.965*Math.min(1,this.breath/v)**.8;return E(t,this.aspect,{waists:[...this.waists],twist:y(Math.abs(this.turned)*.16,.12,3.2)*(this.turned<0?-1:1),lean:this.lean})}step(t){if(this.stage==="leaving")return this.light=Math.max(0,this.light-t*6),this.clock>.42&&this.begin(),!0;if(this.stage==="soft"){let a=this.holding||this.breath<this.least;this.clock>.18&&a&&this.breath<v&&(this.breath+=t),this.heat=a?Math.min(1,this.heat+t*2.4):this.heat-t/2.5;let h=y(Math.abs(this.speed)/5,0,1);this.speed*=Math.exp(-t*.9),this.spin+=this.speed*t,this.turned+=this.speed*t*Math.max(0,this.heat);let o=Math.max(0,this.heat)**1.4*Math.min(1,this.breath);this.aspect=y(this.aspect+(.17*(1-h)-.24*h)*o*t,ut,V),this.lean+=(this.leanTo*(1-h)-this.lean)*o*t*.8;for(let _ of[1,3])this.waists[_]&&(this.waists[_]=Math.min(.24,this.waists[_]+t*.5));let p=this.now(),c=this.soft,g=150,m=13+14*(1-y(this.heat,0,1)),w=this.holding&&this.breath<v?Math.sin(this.clock*34)*.0022:0;return c.dr+=((p.radius+w-c.radius)*g-c.dr*m)*t,c.dh+=((p.height-c.height)*g-c.dh*m)*t,c.radius+=c.dr*t,c.height+=c.dh*t,this.shape={...p},this.heat<=0&&(this.heat=0,this.stage="fitting",this.clock=0,this.calls.done(this.shape,Math.min(this.breath,v))),!0}this.speed*=Math.exp(-t*2.6),this.spin+=this.speed*t;let n=this.soft;if(n.radius+=(this.shape.radius-n.radius)*Math.min(1,t*12),n.height+=(this.shape.height-n.height)*Math.min(1,t*12),this.swaySpeed+=(-this.sway*26-this.swaySpeed*2.2)*t,this.sway+=this.swaySpeed*t,this.stage==="fitting"){this.clock>.62&&this.clock-t<=.62&&(this.swaySpeed+=.05);let a=this.clock-.98;return this.light=a<0?0:a<.06?.7:a<.15?.12:Y(Math.min(1,(a-.15)/.8)),a>.95&&(this.light=1,this.stage="lit"),!0}return Math.abs(this.sway)+Math.abs(this.swaySpeed)<.0016&&(this.sway=0,this.swaySpeed=0),Math.abs(this.speed)>.01||this.sway!==0}draw(){let{gl:t,canvas:n,at:a}=this,h=Math.min(2,window.devicePixelRatio||1)*this.quality,o=Math.max(2,Math.round(n.clientWidth*h)),p=Math.max(2,Math.round(n.clientHeight*h));(n.width!==o||n.height!==p)&&(n.width=o,n.height=p),t.viewport(0,0,o,p);let{shape:c,soft:g}=this,m=0,w=0,_=2;this.stage==="leaving"&&(m=2.1*y(this.clock/.42,0,1)**2.4),this.stage==="soft"&&(w=2,_=0,m=1.1*(1-Y(y(this.clock/.4,0,1)))),this.stage==="fitting"&&(_=1.6*y(this.clock/.42,0,1)**2,w=1.2*(1-Y(y((this.clock-.2)/.44,0,1))));let A=this.colour==="green"?B.green:B.rose,T=this.colour==="rose"?B.rose:B.green;t.uniform2f(a.size,o,p),t.uniform1f(a.radius,g.radius),t.uniform1f(a.tall,g.height),t.uniform1f(a.belly,c.belly),t.uniform1f(a.lean,c.lean),t.uniform1f(a.spin,this.spin+this.hover),t.uniform1f(a.twist,c.twist),t.uniform4f(a.waists,...c.waists),t.uniform1f(a.heat,Math.max(0,this.heat)),t.uniform1f(a.lamp,this.light),t.uniform1f(a.cap,w),t.uniform1f(a.pipe,_),t.uniform1f(a.lift,m),t.uniform1f(a.sway,this.sway),t.uniform1f(a.split,this.colour==="both"?.56:2),t.uniform3f(a.tintTop,...A),t.uniform3f(a.tintLow,...T),t.drawArrays(t.TRIANGLES,0,3)}};var Tt={rose:"./pictures/rose.webp",green:"./pictures/green.webp",both:"./pictures/both.webp"},Z="Move sideways while you hold to turn it.";function xt(){let[r,t]=M(C),[n,a]=M("both"),[h,o]=M(!1),[p,c]=M(!1),[g,m]=M(!1),[w,_]=M(!1),A=b(null),T=b(null),S=b(null),U=b(null),u=b(null),R=b(C.number),Q=b("both"),G=b(!1),k=b(null),O=b(void 0),I=b(0),F=W((e,f)=>{R.current+=1,t($(R.current,e,f)),c(!1),_(!1)},[]),tt=W(e=>{let f=S.current;if(!f)return;let x=Z;if(e.stage==="soft"){let L=Math.round((520+580*Math.max(0,e.heat))/10)*10;x=e.full?"That is all your lungs hold. Let go.":e.heat<.98&&e.seconds>.95?`Cooling, ${L} \xB0C`:`Blowing, ${e.seconds.toFixed(1)} s`}else e.stage==="leaving"?x="A new gather from the furnace":e.stage==="fitting"&&(x="Off the pipe, onto the cord");f.textContent!==x&&(f.textContent=x)},[]);rt(()=>{G.current=matchMedia("(prefers-reduced-motion: reduce)").matches;let e=A.current;if(e){try{u.current=new H(e,C.shape,Q.current,{report:tt,done:F,ready:()=>o(!0),lost:()=>{u.current=null,o(!1),c(!1)}})}catch{u.current=null}return()=>{clearTimeout(O.current),u.current?.close(),u.current=null}}},[F,tt]);let K=()=>{if(m(!0),G.current){let f=J[(R.current-C.number)%J.length];u.current?.place(f),F(f,1.8+R.current*7%20/10);return}if(c(!0),u.current){u.current.press();return}I.current=performance.now();let e=U.current;clearTimeout(O.current),S.current&&(S.current.textContent="Blowing"),e&&(e.style.transition="none",e.style.scale="0.35",e.style.filter="grayscale(1) sepia(1) saturate(5) hue-rotate(-20deg) brightness(1.1)",e.getBoundingClientRect(),e.style.transition=`scale ${v}s cubic-bezier(0.2, 0.7, 0.4, 1)`,e.style.scale="1")},N=()=>{if(m(!1),G.current)return;if(u.current){u.current.release();return}let e=U.current;if(!e||!I.current)return;let f=Math.max(.9,Math.min(v,(performance.now()-I.current)/1e3));I.current=0;let x=.62+.38*(f/v);e.style.transition="scale 0.5s ease-out, filter 1.6s ease-in 0.2s",e.style.scale=String(x),e.style.filter="none",S.current&&(S.current.textContent="Cooling"),O.current=setTimeout(()=>{S.current&&(S.current.textContent=Z);let{shape:L}=C;F({...L,radius:L.radius*x,height:L.height*x},f)},1800)},_t=e=>{let f=T.current?.clientWidth??1;if(k.current?.id===e.pointerId)u.current?.turn((e.clientX-k.current.x)/f),k.current.x=e.clientX;else if(e.pointerType==="mouse"&&!G.current){let x=T.current?.getBoundingClientRect();x&&u.current?.look(((e.clientX-x.left)/x.width-.5)*.9)}},vt=e=>{e.button||k.current||(e.currentTarget.setPointerCapture(e.pointerId),k.current={id:e.pointerId,x:e.clientX},K())},et=e=>{k.current?.id===e.pointerId&&(k.current=null,N())},ot={onPointerDown:vt,onPointerMove:_t,onPointerUp:et,onPointerCancel:et,onContextMenu:e=>e.preventDefault()},wt=j.find(e=>e.id===n)?.name.toLowerCase(),yt=n==="both"?"both colours":wt;return s.createElement(s.Fragment,null,s.createElement("div",{className:d.stage,ref:T,"aria-hidden":"true","data-ready":h?"":void 0,"data-down":g?"":void 0,...ot},s.createElement("img",{ref:U,src:Tt[n],alt:"",width:1200,height:1200,draggable:!1}),s.createElement("canvas",{ref:A})),s.createElement("div",{className:d.words},s.createElement("h1",null,s.createElement("span",null,"Every lamp "),s.createElement("span",null,"is one breath")),s.createElement("p",null,"Yours can be the next. Blow for as long as you like, then let go. Turn the glass and it stays round, leave it hanging and it grows long."),s.createElement("div",{className:d.blow},s.createElement("button",{type:"button",className:d.hold,"data-down":g?"":void 0,style:{"--breath":`${v}s`},"aria-describedby":"glass-note",onKeyDown:e=>{(e.key==="ArrowLeft"||e.key==="ArrowRight")&&(u.current?.turn(e.key==="ArrowLeft"?-.05:.05),e.preventDefault()),!(e.key!==" "&&e.key!=="Enter")&&(e.preventDefault(),e.repeat||K())},onKeyUp:e=>{(e.key===" "||e.key==="Enter")&&N()},onBlur:()=>g&&N(),onClick:e=>{e.detail!==0||g||(K(),O.current=setTimeout(N,2600))},...ot},s.createElement("span",null,"Hold to blow")),s.createElement("p",{id:"glass-note",className:d.note,ref:S},Z))),s.createElement("div",{className:d.lamp,"data-working":p?"":void 0},s.createElement("div",{className:d.facts,"aria-live":"polite"},s.createElement("h2",null,r.verdict,", no. ",r.number),s.createElement("p",null,r.wide," by ",r.tall," cm, blown in ",r.seconds.toFixed(1)," seconds")),s.createElement("fieldset",{className:d.colours},s.createElement("legend",{className:d.hiddenText},"Colour of the glass"),j.map(e=>s.createElement("label",{key:e.id,"data-colour":e.id,title:e.name},s.createElement("input",{type:"radio",name:"glass-colour",value:e.id,checked:n===e.id,onChange:()=>{a(e.id),Q.current=e.id,u.current?.paintIn(e.id),_(!1)}}),s.createElement("span",{className:d.hiddenText},e.name)))),s.createElement("button",{type:"button",className:d.keep,disabled:p,"aria-pressed":w,onClick:()=>_(!w)},s.createElement("span",null,w?"Kept for you":"Keep this one"),s.createElement("strong",null,"\xA3",r.price)),s.createElement("p",{className:d.small,"aria-live":"polite"},w?`No. ${r.number} in ${yt} waits at the workshop until Friday.`:"Blown again by hand to this shape, then cooled overnight.")))}var Lt=pt({subsets:["latin"],weight:["200"]}),Bt=ht({subsets:["latin"],weight:["400","500"]}),Pt={"--hero-bg":"#06262b","--hero-bg-light":"#0d3a41","--hero-bg-deep":"#031a1e","--hero-fg":"#e6efec","--hero-muted":"#a3bcbb","--hero-line":"#2c555b","--hero-accent":"#ff8a3c","--hero-accent-fg":"#2a1003","--hero-rose":"#c9808a","--hero-green":"#2f8a63","--font-display":Lt.style.fontFamily,"--font-body":Bt.style.fontFamily};function P(){return s.createElement("main",{className:d.root,style:Pt},s.createElement("header",{className:d.header},s.createElement("a",{href:"#top",className:d.brand},"Sivell"),s.createElement("nav",{"aria-label":"Main"},s.createElement("a",{href:"#lamps"},"Lamps"),s.createElement("a",{href:"#workshop"},"Workshop"))),s.createElement(xt,null))}var X=r=>typeof r=="function"||r&&typeof r=="object"&&r.$$typeof,gt=void 0,bt=X(P)?P:X(gt)?gt:Object.values(z).find(X),q=document.getElementById("root");q&&bt?nt(q).render(s.createElement(bt)):q&&(q.textContent="Template failed to load.");})();
