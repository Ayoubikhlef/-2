(()=>{var De=Object.defineProperty;var ye=(a,e)=>{for(var d in e)De(a,d,{get:e[d],enumerable:!0})};var t=window.React,u=t,fe=t.useState,h=t.useRef,ie=t.useEffect,Xe=t.useCallback,Ne=t.useMemo,Ke=t.useLayoutEffect,Ze=t.useContext,Je=t.createContext,Qe=t.memo,Ye=t.useId,$e=t.Fragment,je=t.useReducer,ea=t.useImperativeHandle,H=t.forwardRef,aa=t.useSyncExternalStore,ta=t.useTransition,oa=t.useDeferredValue,ua=t.useDebugValue,F=t.createElement,la=t.cloneElement,da=t.isValidElement,ra=t.Children,sa=t.StrictMode,fa=t.Suspense,ia=t.Profiler,ca=t.startTransition,na=t.version,pa=t.Component,ma=t.PureComponent,La=t.lazy;var ce=window.ReactDOM,ne=ce.createRoot,Ia=ce.hydrateRoot;var T={};ye(T,{default:()=>b});var pe={};function me(a){return String(a).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function Re(a){return a.replace(/_/g," ")}function Le(a,e){e=e||{};let d=Re(a),i="cf-f-"+me(d),f='"'+d+'", sans-serif',s="";if(e.variable&&(s="cf-v-"+me(e.variable.replace(/^--/,"")),!pe[s]&&typeof document<"u")){pe[s]=1;let m=document.createElement("style");m.textContent="."+s+"{"+e.variable+":"+f+";}",document.head.appendChild(m)}return{className:i,variable:s,style:{fontFamily:f}}}var xe=a=>Le("Barlow",a),Ie=a=>Le("Barlow_Semi_Condensed",a);var n={root:"o",stage:"p",canvas:"l",copy:"c",title:"a",lede:"r",arena:"i",handle:"t",spark:"n",table:"e",themCol:"s"};var Ce=a=>a.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),Te=a=>a.replace(/^([A-Z])|[\s-_]+(\w)/g,(e,d,i)=>i?i.toUpperCase():d.toLowerCase()),Z=a=>{let e=Te(a);return e.charAt(0).toUpperCase()+e.slice(1)},_=(...a)=>a.filter((e,d,i)=>!!e&&e.trim()!==""&&i.indexOf(e)===d).join(" ").trim();var he={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var Se=H(({color:a="currentColor",size:e=24,strokeWidth:d=2,absoluteStrokeWidth:i,className:f="",children:s,iconNode:m,...p},o)=>F("svg",{ref:o,...he,width:e,height:e,stroke:a,strokeWidth:i?Number(d)*24/Number(e):d,className:_("lucide",f),...p},[...m.map(([c,r])=>F(c,r)),...Array.isArray(s)?s:[s]]));var G=(a,e)=>{let d=H(({className:i,...f},s)=>F(Se,{ref:s,iconNode:e,className:_(`lucide-${Ce(Z(a))}`,`lucide-${a}`,i),...f}));return d.displayName=Z(a),d};var ve=[["path",{d:"m15 18-6-6 6-6",key:"1wnfg3"}]],D=G("chevron-left",ve);var qe=[["path",{d:"m9 18 6-6-6-6",key:"mthhwq"}]],y=G("chevron-right",qe);var Ue=`#version 300 es
layout(location=0) in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`,Oe=`#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uView; uniform float uDpr, uSeam, uR, uCy, uXw, uXc, uAw, uAc, uFlare, uTime;
uniform vec3 uWarm, uCool, uSpark, uBase;

float hash(vec3 p){ p = fract(p*.3183099+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float hash2(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
  return mix(mix(mix(hash(i), hash(i+vec3(1,0,0)), f.x), mix(hash(i+vec3(0,1,0)), hash(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(hash(i+vec3(0,0,1)), hash(i+vec3(1,0,1)), f.x), mix(hash(i+vec3(0,1,1)), hash(i+vec3(1,1,1)), f.x), f.y), f.z);
}
// Peel: dents, then finer and finer pores. Turning each octave hides the noise grid.
const mat3 TURN = mat3(0., .8, .6, -.8, .36, -.48, -.6, -.48, .64);
float peel(vec3 p){
  const float FREQ[5] = float[5](2.2, 7., 17., 34., 71.);
  const float AMP[5] = float[5](.40, .115, .056, .027, .010);
  float h = 0.;
  for (int i = 0; i < 5; i++) {
    h += noise(p*FREQ[i] + float(i)*1.7)*AMP[i];
    p = TURN*p;
  }
  return h;
}
vec3 spin(vec3 p, float a){ float c = cos(a), s = sin(a); return vec3(c*p.x - s*p.y, s*p.x + c*p.y, p.z); }

// dir: -1 for the left planet, 1 for the right one
vec4 planet(vec2 f, float x, float roll, float seed, float dir, vec3 tint, vec3 other){
  vec2 p = (f - vec2(x, uCy))/uR; p.y = -p.y;
  float r2 = dot(p, p);
  float edge = 1.5/uR;
  float r = sqrt(r2);
  if (r > 1.+edge) return vec4(0.);
  vec3 n = vec3(p, sqrt(max(0., 1.-r2)));
  vec3 q = spin(n, roll) + seed;
  float e = .006;
  float h = peel(q);
  vec3 g = vec3(0.);
  for (int i = 0; i < 3; i++) {
    vec3 s = vec3(0.);
    s[i] = 1.;
    g += s*(peel(q + s*e) - h);
  }
  g = spin(g/e, -roll);
  vec3 m = normalize(n - (g - n*dot(g, n))*.27);
  vec3 v = vec3(0., 0., 1.);

  vec3 key = normalize(vec3(dir*.5, .82, .5));
  float kd = clamp(dot(m, key)*.86+.1, 0., 1.);
  float ks = pow(clamp(dot(m, normalize(key+v)), 0., 1.), 26.);
  float broad = pow(clamp(dot(m, normalize(key+v)), 0., 1.), 5.);
  // light spilling over from the other world, through the gap
  vec3 gap = normalize(vec3(-dir, .12, .12));
  float gd = pow(clamp(dot(m, gap), 0., 1.), 1.6);
  float gs = pow(clamp(dot(m, normalize(gap+v)), 0., 1.), 14.);
  float fres = pow(1.-clamp(dot(n, v), 0., 1.), 3.);

  float blotch = noise(q*1.7+11.);
  vec3 deep = tint*tint*.55;
  vec3 skin = mix(deep, tint, .45+.55*blotch);
  skin = mix(skin, tint*1.25+.05, smoothstep(.34, .5, h)*.35);
  vec3 c = skin*(.035 + 1.18*kd);
  c += mix(tint, vec3(1.), .62)*(ks*.5 + broad*.12);
  c += other*(gd*.34 + gs*.2 + fres*gd*.8);
  c += uSpark*(gd*.5 + gs*.5)*uFlare;
  c += tint*fres*clamp(dot(n, key)+.25, 0., 1.)*.38;
  // floor: dark contact, faint bounce above it
  float low = smoothstep(-.2, -1., n.y);
  c *= 1. - low*.72;
  c += tint*.05*low*(1.-smoothstep(-.7, -1., n.y));
  c *= .72 + .28*smoothstep(0., .5, n.z);
  return vec4(c, 1.-smoothstep(1.-edge, 1.+edge, r));
}

float shadow(vec2 f, float x, float ground){
  vec2 d = (f - vec2(x, ground - uR*.005))/vec2(uR*1.02, uR*.13);
  float tight = exp(-dot(d, d)*2.4);
  vec2 w = (f - vec2(x, ground + uR*.05))/vec2(uR*1.5, uR*.3);
  return clamp(tight*.92 + exp(-dot(w, w)*1.8)*.5, 0., 1.);
}

void main(){
  vec2 f = vec2(gl_FragCoord.x, uView.y*uDpr - gl_FragCoord.y)/uDpr;
  float W = max(uView.x, 760.);
  float s = (f.x - uSeam)/W;
  float ground = uCy + uR;
  vec3 tint = mix(uWarm, uCool, smoothstep(-.09, .09, s));
  float away = smoothstep(.0, .56, abs(s));

  // back wall: each world glows behind its own planet and dies towards the seam
  float vy = (f.y - uCy + uR*.45)/(uR*1.9);
  float wall = exp(-vy*vy)*(.05 + .8*away*away) + .035;
  vec3 c = mix(uBase, tint, wall*.92);
  c += tint*tint*wall*.25*away;

  // floor
  float fl = smoothstep(-uR*.2, uR*.12, f.y - ground + uR*.16);
  float depth = max(0., f.y - ground + uR*.2)/uR;
  float rough = noise(vec3(f.x*.16, f.y*.5, 1.))*.5 + noise(vec3(f.x*.6, f.y*1.3, 4.))*.5;
  float pool = exp(-depth*1.15)*(.16 + .5*away);
  vec3 floorC = mix(uBase, tint, pool*(.62+.42*rough));
  c = mix(c, floorC, fl);
  float sh = max(shadow(f, uXw, ground), shadow(f, uXc, ground))*fl;
  c *= 1. - sh*.9;

  // The planets never cross the seam, so each pixel only has to look at one of them.
  bool left = f.x < uSeam;
  vec4 a = left ? vec4(uXw, uAw, 0., -1.) : vec4(uXc, uAc, 5.3, 1.);
  vec4 body = planet(f, a.x, a.y, a.z, a.w, left ? uWarm : uCool, left ? uCool : uWarm);
  c = mix(c, body.rgb, body.a);

  // the seam: a thin crooked spark, hottest between the planets
  float y = (f.y - uCy)/uR;
  float t = floor(uTime*9.);
  float bend = (noise(vec3(y*2.2, t*.37, 2.))-.5)*14. + (noise(vec3(y*9., t*.61, 8.))-.5)*7.;
  float reach = exp(-y*y*1.5);
  float dx = abs(f.x - uSeam - bend*reach*(.55+uFlare));
  float flick = .8+.2*noise(vec3(uTime*7., 0., 0.));
  float hot = reach*(.32 + uFlare)*flick;
  c += uSpark*exp(-dx*1.1)*hot*1.1;
  c += uSpark*exp(-dx*.12)*hot*.28;
  vec2 gd = vec2((f.x - uSeam)/(uR*.7), y*.75);
  c += uSpark*exp(-dot(gd, gd)*3.)*(.05 + uFlare*.55);

  c += (hash2(gl_FragCoord.xy)-.5)*.022;
  o = vec4(max(c, 0.), 1.);
}`;function He(a){let e=document.createElement("canvas").getContext("2d");if(!e)return[0,0,0];e.fillStyle=a,e.fillRect(0,0,1,1);let[d=0,i=0,f=0]=e.getImageData(0,0,1,1).data;return[d/255,i/255,f/255]}function ge(a){let e=a.getContext("webgl2",{antialias:!1,alpha:!1});if(!e)return null;let d=e.createProgram();for(let[o,c]of[[e.VERTEX_SHADER,Ue],[e.FRAGMENT_SHADER,Oe]]){let r=e.createShader(o);if(!r)return null;if(e.shaderSource(r,c),e.compileShader(r),!e.getShaderParameter(r,e.COMPILE_STATUS))return console.error(e.getShaderInfoLog(r)),null;e.attachShader(d,r)}e.linkProgram(d),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW),e.enableVertexAttribArray(0),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0),e.useProgram.bind(e)(d);let f=o=>e.getUniformLocation(d,o),s=["uSeam","uR","uCy","uXw","uXc","uAw","uAc","uFlare","uTime"],m=Object.fromEntries(s.map(o=>[o,f(o)])),p=getComputedStyle(a);for(let[o,c]of[["uWarm","--sec-warm"],["uCool","--sec-cool"],["uSpark","--sec-spark"],["uBase","--sec-bg"]])e.uniform3f(f(o),...He(p.getPropertyValue(c).trim()));return{resize(){let o=a.clientWidth,c=a.clientHeight,r=Math.min(1.5,devicePixelRatio||1);a.width=Math.round(o*r),a.height=Math.round(c*r),e.viewport(0,0,a.width,a.height),e.uniform2f(f("uView"),o,c),e.uniform1f(f("uDpr"),r)},draw(o){let c=[o.seam,o.radius,o.cy,o.warmX,o.coolX,o.warmTurn,o.coolTurn,o.flare,o.time];s.forEach((r,V)=>{e.uniform1f(m[r]??null,c[V]??0)}),e.drawArrays(e.TRIANGLES,0,3)}}}var Q=24,Y=76,_e=a=>Math.min(Y,Math.max(Q,a)),Ge=()=>matchMedia("(prefers-reduced-motion: reduce)").matches,R=1.25,J=.95;function we({them:a,us:e,rows:d,children:i}){let f=h(null),s=h(null),m=h(null),p=h(50),o=h(null),c=h(()=>{}),[r,V]=fe(50);ie(()=>{let l=f.current,P=s.current,v=m.current;if(!l||!P||!v)return;let ee=ge(P),q=Ge(),U=0,W=0,I=0,L=50,k=0,S=1,X=0,g=1,N=100,ae=()=>{S=l.clientWidth,g=Math.min(v.offsetHeight/2,S*.27),X=v.offsetTop+v.offsetHeight/2,N=S<720?78:152,l.style.setProperty("--cy",`${X}px`),ee?.resize()},K=()=>{let x=0,C=Math.min(.5,Math.abs(k)*.004);if(!q&&I<R+J){let B=-(N/2-9);if(I<R){let M=I/R;x=B+(S*.5+g-B)*(1-M)**2.1,C+=Math.max(0,(M-.8)/.2)**2}else{let M=(I-R)/J;x=B*(1-M)**3,C+=(1-M)**2.4}}let O=L/100*S,w=N/2+g+x,A=S/2,de=O-w,re=O+w;ee?.draw({seam:O,radius:g,cy:X,warmX:de,coolX:re,warmTurn:(de-A)/g,coolTurn:(re-A)/g,flare:C,time:q?3:I}),l.style.setProperty("--split",`${L.toFixed(3)}%`);let se=B=>Math.min(1,.35+Math.max(0,B-20)*.03);l.style.setProperty("--them",se(L).toFixed(3)),l.style.setProperty("--us",se(100-L).toFixed(3))},te=x=>{U=requestAnimationFrame(te);let C=(x-W)/1e3;if(!(I>R+J&&Math.abs(p.current-L)<.01&&Math.abs(k)<.05&&C<.08)){W=x,I+=Math.min(1,C);for(let w=Math.min(.25,C);w>0;w-=.012){let A=Math.min(.012,w);k+=((p.current-L)*120-k*17)*A,L+=k*A}K()}};ae();let oe=()=>{q&&(L=p.current,K())};c.current=oe,oe();let ue=new ResizeObserver(()=>{ae(),K()});ue.observe(l);let le=new IntersectionObserver(([x])=>{cancelAnimationFrame(U),x?.isIntersecting&&!q&&(W=performance.now(),U=requestAnimationFrame(te))});return le.observe(l),()=>{cancelAnimationFrame(U),ue.disconnect(),le.disconnect()}},[]);let z=l=>{p.current=_e(l),V(Math.round(p.current)),c.current()},Be=l=>{l.button===0&&(o.current={x:l.clientX,from:p.current},l.currentTarget.setPointerCapture(l.pointerId))},Me=l=>{o.current&&z(o.current.from+(l.clientX-o.current.x)/l.currentTarget.clientWidth*100)},j=()=>{o.current=null},Fe=l=>{let P={ArrowLeft:r-4,ArrowDown:r-4,ArrowRight:r+4,ArrowUp:r+4,Home:Q,End:Y}[l.key];P!==void 0&&(l.preventDefault(),z(P))};return u.createElement("div",{ref:f,className:n.stage,style:{"--split":"50%","--them":1,"--us":1}},u.createElement("canvas",{ref:s,className:n.canvas}),u.createElement("div",{className:n.copy},i),u.createElement("div",{ref:m,className:n.arena,onPointerDown:Be,onPointerMove:Me,onPointerUp:j,onPointerCancel:j,onDoubleClick:()=>z(50)},u.createElement("div",{className:n.handle,role:"slider",tabIndex:0,"aria-label":`Divider between ${a} and ${e}`,"aria-orientation":"horizontal","aria-valuemin":Q,"aria-valuemax":Y,"aria-valuenow":r,"aria-valuetext":`${a} ${r} percent, ${e} ${100-r} percent`,onKeyDown:Fe},u.createElement(D,{"aria-hidden":"true"}),u.createElement("span",null,"vs"),u.createElement(y,{"aria-hidden":"true"}))),u.createElement("table",{className:n.table},u.createElement("colgroup",null,u.createElement("col",{className:n.themCol}),u.createElement("col",null)),u.createElement("thead",null,u.createElement("tr",null,u.createElement("th",{scope:"col"},a),u.createElement("th",{scope:"col"},e))),u.createElement("tbody",null,d.map(l=>u.createElement("tr",{key:l.them},u.createElement("td",null,l.them),u.createElement("td",null,l.us))))))}var Ee=Ie({subsets:["latin"],weight:["600","700"]}),Pe=xe({subsets:["latin"],weight:["400","500"]}),Ve={"--sec-bg":"#0b0908","--sec-fg":"#f4ecdf","--sec-muted":"#cfc4b6","--sec-accent":"#f4ecdf","--sec-accent-fg":"#17120e","--sec-warm":"#f0730f","--sec-cool":"#1b86cf","--sec-warm-text":"#ffb673","--sec-cool-text":"#8fd0ff","--sec-spark":"#ffd9a0","--font-display":Ee.style.fontFamily,"--font-body":Pe.style.fontFamily},ze=[{them:"Burns gas to make heat",us:"Moves heat in from outside"},{them:"1 kW in, 0.9 kW of heat out",us:"1 kW in, 3.8 kW of heat out"},{them:"Needs a flue and a gas line",us:"Needs a wall and a socket"},{them:"Winter only",us:"Warm in January, cool in July"}];function b(){return u.createElement("section",{className:`${n.root} ${Pe.className}`,style:Ve,"aria-labelledby":"versus-title"},u.createElement(we,{them:"Your gas boiler",us:"A Fennor heat pump",rows:ze},u.createElement("h2",{id:"versus-title",className:n.title},"Versus"),u.createElement("p",{className:n.lede},"Same warm house. Two very different ways to get there.")))}var $=a=>typeof a=="function"||a&&typeof a=="object"&&a.$$typeof,ke=void 0,Ae=$(b)?b:$(ke)?ke:Object.values(T).find($),E=document.getElementById("root");E&&Ae?ne(E).render(u.createElement(Ae)):E&&(E.textContent="Template failed to load.");})();
