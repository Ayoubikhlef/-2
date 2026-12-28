(()=>{var da=Object.defineProperty;var ra=(a,t)=>{for(var e in t)da(a,e,{get:t[e],enumerable:!0})};var k=window.React,o=k,X=k.useState,W=k.useRef,le=k.useEffect,ba=k.useCallback,J=k.useMemo,ya=k.useLayoutEffect,Aa=k.useContext,Ma=k.createContext,Ba=k.memo,Fa=k.useId,va=k.Fragment,Da=k.useReducer,Ta=k.useImperativeHandle,ue=k.forwardRef,Ra=k.useSyncExternalStore,qa=k.useTransition,Oa=k.useDeferredValue,Ua=k.useDebugValue,$=k.createElement,Ha=k.cloneElement,_a=k.isValidElement,Ga=k.Children,Ea=k.StrictMode,za=k.Suspense,Wa=k.Profiler,Va=k.startTransition,Na=k.version,Xa=k.Component,Ka=k.PureComponent,Za=k.lazy;var Me=window.ReactDOM,Be=Me.createRoot,$a=Me.hydrateRoot;var ae={};ra(ae,{default:()=>ee});var Fe={};function ve(a){return String(a).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function sa(a){return a.replace(/_/g," ")}function fa(a,t){t=t||{};let e=sa(a),l="cf-f-"+ve(e),f='"'+e+'", sans-serif',n="";if(t.variable&&(n="cf-v-"+ve(t.variable.replace(/^--/,"")),!Fe[n]&&typeof document<"u")){Fe[n]=1;let u=document.createElement("style");u.textContent="."+n+"{"+t.variable+":"+f+";}",document.head.appendChild(u)}return{className:l,variable:n,style:{fontFamily:f}}}var De=a=>fa("Lexend",a);var Te=a=>a.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),na=a=>a.replace(/^([A-Z])|[\s-_]+(\w)/g,(t,e,l)=>l?l.toUpperCase():e.toLowerCase()),ce=a=>{let t=na(a);return t.charAt(0).toUpperCase()+t.slice(1)},de=(...a)=>a.filter((t,e,l)=>!!t&&t.trim()!==""&&l.indexOf(t)===e).join(" ").trim();var Re={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var qe=ue(({color:a="currentColor",size:t=24,strokeWidth:e=2,absoluteStrokeWidth:l,className:f="",children:n,iconNode:u,...p},r)=>$("svg",{ref:r,...Re,width:t,height:t,stroke:a,strokeWidth:l?Number(e)*24/Number(t):e,className:de("lucide",f),...p},[...u.map(([C,i])=>$(C,i)),...Array.isArray(n)?n:[n]]));var Oe=(a,t)=>{let e=ue(({className:l,...f},n)=>$(qe,{ref:n,iconNode:t,className:de(`lucide-${Te(ce(a))}`,`lucide-${a}`,l),...f}));return e.displayName=ce(a),e};var ia=[["path",{d:"M20 6 9 17l-5-5",key:"1gmf2c"}]],Q=Oe("check",ia);var Ue=Math.sqrt(3),pe=a=>{let t=Math.sin(a*127.1+11.7)*43758.5453;return t-Math.floor(t)};function me(a,t){let e=a*t,l=new Float32Array(e),f=new Float32Array(e),n=new Float32Array(e),u=Ue*(a+.5),p=1.5*(t-1)+2,r=[],C=[];for(let s=0;s<e;s++){let L=Math.floor(s/a),M=s%a;l[s]=Ue*(M+.5+L%2/2),f[s]=1+1.5*L,n[s]=pe(s+1);let x=l[s]/u-.5,H=f[s]/p;r[s]=(x/.36)**2+((H-.63)/.34)**2+n[s]*.22,C[s]=H-Math.abs(x)*.62+Math.sin(x*9)*.02+pe(s+900)*.05}let i=r.map((s,L)=>L).sort((s,L)=>r[s]-r[L]),b=new Uint16Array(e);i.forEach((s,L)=>{b[s]=L});let m=C.map((s,L)=>L).sort((s,L)=>C[s]-C[L]);return{cols:a,rows:t,x:l,y:f,w:u,h:p,broodRank:b,honeyOrder:m,seed:n}}function Le(a,t,e){let l=a.cols*a.rows,f=new Uint8Array(l),n=new Float32Array(l),u=new Float32Array(l),p=new Uint8Array(l),r=e.pollen,C=new Array(l);for(let s=0;s<l;s++)C[a.broodRank[s]]=s;let i=0;for(let s=0;s<l&&(i<e.brood||r>0);s++){let L=C[s],M=pe(L+300+t*.37);if(i<e.brood){if(M<.05)continue;f[L]=2,n[L]=1,i++;let x=Math.round(a.broodRank[L]/26);p[L]=1+(x*4+t*7+Math.floor(a.seed[L]*4))%21,u[L]=p[L]>9?1:0}else M<.7&&(f[L]=3,n[L]=.45+.55*a.seed[L],r--)}let b=e.honey/.064,m=0;for(let s of a.honeyOrder){if(f[s]!==0)continue;let L=Math.min(1,Math.max(0,(b-m)/56+.5));m++,!(L<=.02)&&(f[s]=1,n[s]=L,u[s]=L>=1&&b-m>70+a.seed[s]*60&&t>3?1:0)}return{kind:f,level:n,cap:u,day:p}}var He=["Empty","Honey","Brood","Pollen"];function _e(a){let t=[0,0,0,0];for(let n of a.kind)t[n]++;let e=t.map(n=>n/a.kind.length*100),l=e.map(Math.floor),f=e.map((n,u)=>[n-l[u],u]).sort((n,u)=>u[0]-n[0]);for(let n=0;l.reduce((u,p)=>u+p,0)<100;n++)l[f[n][1]]++;return l}function Ge(a,t,e){let l=a.level[t];if(a.kind[t]===1){let f=Math.max(.1,Math.round(l*4)/10).toFixed(1);return a.cap[t]?{name:"Capped honey",text:`${f} g, closed with wax`}:{name:"Honey",text:l>=1?`${f} g, full but still too wet to close`:`${f} g so far, mostly ${e.toLowerCase()}`}}if(a.kind[t]===2){let f=a.day[t];if(f<=3)return{name:"Egg",text:`Day ${f} of 21, it hatches on day 4`};if(f<=9)return{name:"Larva",text:`Day ${f} of 21, fed by nurse bees all day`};let n=21-f;return{name:"Sealed brood",text:n?`Day ${f} of 21, she comes out in ${n} ${n===1?"day":"days"}`:"Day 21, she comes out today"}}return a.kind[t]===3?{name:"Pollen",text:"Packed tight, food for the larvae"}:{name:"Empty",text:"Polished and ready to use"}}var E=Math.PI*2,Ee=(a,t,e)=>{let l=((t-a)%E+E*1.5)%E-Math.PI;return a+l*e};function ze(a,t){let e=a.getContext("2d"),l=getComputedStyle(a),f=l.getPropertyValue("--sec-fg").trim(),n=l.getPropertyValue("--sec-bg").trim(),u=1,p=1,r=20,C=7,i=()=>(C=C*16807%2147483647,C/2147483647),m=[[.2,.24],[.42,.5],[.33,.82],[.9,.2],[.55,.16],[.09,.66]].slice(0,t).map(([S,c],g)=>({x:S,y:c,a:.6+g*1.7,speed:0,walk:g,rest:.4+g*.7,goal:[S,c],size:.95+g*37%10/100})),s={x:.73,y:.6},L=0,M=0,x={turn:40,metres:700},H={turn:40},I={x:0,y:0,a:0,walk:0,shake:0},P=(S,c,g,y,A,O)=>{let d=r*A;e.save(),e.translate(S,c),e.rotate(g),e.fillStyle=f,e.globalAlpha=.22,e.beginPath(),e.ellipse(-.15*d,.3*d,1.22*d,.5*d,0,0,E),e.fill(),e.globalAlpha=1,e.strokeStyle=f,e.lineWidth=Math.max(1,.085*d),e.lineCap="round",e.lineJoin="round",e.beginPath();for(let w=0;w<3;w++)for(let v of[-1,1]){let U=Math.sin(y+(w+(v>0?0:1))*Math.PI)*.17,B=(.42-w*.2)*d,T=[.5,.02,-.62][w];e.moveTo(B,v*.2*d),e.lineTo(B+(T*.55+U*.5)*d,v*.62*d),e.lineTo(B+(T+U)*d,v*(w===1?.95:.88)*d)}e.moveTo(.95*d,-.1*d),e.quadraticCurveTo(1.18*d,-.16*d,1.3*d,(-.36+Math.sin(y*.7)*.05)*d),e.moveTo(.95*d,.1*d),e.quadraticCurveTo(1.18*d,.16*d,1.3*d,(.36+Math.cos(y*.7)*.05)*d),e.stroke(),e.beginPath(),e.moveTo(.12*d,0),e.bezierCurveTo(.1*d,-.46*d,-.72*d,-.56*d,-1.24*d,0),e.bezierCurveTo(-.72*d,.56*d,.1*d,.46*d,.12*d,0),e.fill(),e.save(),e.clip(),e.strokeStyle=n,e.lineWidth=.095*d;for(let[w,v]of[[-.2,.6],[-.48,.6],[-.76,.5]])e.beginPath(),e.ellipse((w-.32)*d,0,.34*d,v*d,0,-1.3,1.3),e.stroke();e.restore(),e.beginPath(),e.ellipse(.32*d,0,.35*d,.33*d,0,0,E),e.fill(),e.globalAlpha=.24,e.fillStyle=n,e.beginPath(),e.ellipse(.32*d,0,.25*d,.23*d,0,0,E),e.fill(),e.globalAlpha=1,e.fillStyle=f,e.beginPath(),e.ellipse(.8*d,0,.19*d,.27*d,0,0,E),e.fill();for(let w of[-1,1])e.save(),e.translate(.3*d,w*.18*d),e.rotate(w*-(.2+O)),e.beginPath(),e.moveTo(0,0),e.bezierCurveTo(-.4*d,w*.34*d,-1.22*d,w*.36*d,-1.38*d,w*.08*d),e.bezierCurveTo(-1.2*d,w*-.12*d,-.5*d,w*-.1*d,0,0),e.fillStyle="rgba(255,255,255,0.5)",e.fill(),e.strokeStyle="rgba(255,255,255,0.85)",e.lineWidth=Math.max(.75,.035*d),e.stroke(),e.restore();e.restore()},R=S=>{let c=.55+x.metres/1e3*.85,g=1.35;L+=S,L>c+g&&(L-=c+g,M++,H={turn:x.turn});let y=H.turn*Math.PI/180-Math.PI/2,A=r*(2.1+x.metres/900),O=s.x*u,d=s.y*p,w=Math.cos(y),v=Math.sin(y),U=M%2?1:-1;if(I.shake=0,L<c){let B=L/c-.5;I.shake=Math.sin(L*E*13);let T=I.shake*r*.13;I.x=O+w*A*B-v*T,I.y=d+v*A*B+w*T,I.a=y+I.shake*.13,I.walk+=S*9}else{let B=(L-c)/g,T=B*B*(3-2*B)*Math.PI,_=Math.cos(T)*A*.5,Z=Math.sin(T)*A*.62*U;I.x=O+w*_-v*Z,I.y=d+v*_+w*Z;let G=oe=>{let N=Math.min(1,Math.max(0,oe));return N*N*(3-2*N)},te=G((B-.8)/.2);I.a=y+U*((Math.PI/2+T)*G(B/.2)*(1-te)+E*te),I.walk+=S*20}},D=()=>{e.setTransform(a.width/u,0,0,a.height/p,0,0),e.clearRect(0,0,u,p);for(let g of m)P(g.x*u,g.y*p,g.a,g.walk,g.size,0);let S=s.x*u,c=s.y*p;for(let[g,y]of[[2.5,3.5],[-.5,3.6]]){let A=S+Math.cos(g)*r*y,O=c+Math.sin(g)*r*y;P(A,O,Math.atan2(I.y-O,I.x-A),I.walk*.3,.95,0)}P(I.x,I.y,I.a,I.walk,1.04,I.shake?.22:.05)};return{lead(S){x=S},resize(S){let c=Math.min(2,devicePixelRatio||1);u=a.clientWidth,p=a.clientHeight,a.width=Math.round(u*c),a.height=Math.round(p*c),r=S*1.62,I.x||R(.3)},step(S){R(S);for(let c of m){let g=c.x*u,y=c.y*p;if(c.rest>0){if(c.rest-=S,c.speed*=1-Math.min(1,S*7),c.walk+=S*.6,c.rest<=0)for(let A=0;A<6&&(c.goal=[.05+i()*.9,.08+i()*.84],!(Math.hypot((c.goal[0]-s.x)*u,(c.goal[1]-s.y)*p)>r*6));A++);}else{let A=c.goal[0]*u-g,O=c.goal[1]*p-y;Math.hypot(A,O)<r*1.4&&(c.rest=1+i()*4);let w=Math.atan2(O,A)+Math.sin(c.walk*.13)*.5,v=g-s.x*u,U=y-s.y*p;Math.hypot(v,U)<r*5.4&&(w=Math.atan2(U,v));for(let B of m){if(B===c)continue;let T=g-B.x*u,_=y-B.y*p;Math.hypot(T,_)<r*2.5&&(w=Ee(w,Math.atan2(_,T),.6))}c.a=Ee(c.a,w,Math.min(1,S*2.6)),c.speed+=(r*2.3-c.speed)*Math.min(1,S*4)}c.x+=Math.cos(c.a)*c.speed*S/u,c.y+=Math.sin(c.a)*c.speed*S/p,c.x=Math.max(.04,Math.min(.96,c.x)),c.y=Math.max(.06,Math.min(.94,c.y)),c.walk+=c.speed/r*S*6.4}D()},paint:D}}var h={root:"i",hidden:"A",soft:"w",head:"d",hives:"e",kilo:"y",comb:"n",season:"s",blooms:"a",middle:"B",frame:"x",standing:"k",still:"c",glass:"h",bees:"v",cellEmpty:"C",cellHoney:"D",cellCap:"E",cellBrood:"F",cellPollen:"G",cellPicked:"H",note:"p",pop:"z",legend:"r",months:"g",short:"b",knob:"j",side:"f",honey:"u",facts:"o",dance:"l",dial:"I",sun:"J",hand:"q",tasks:"t",box:"m",lying:"K",long:"L"};var pa=`
attribute vec2 a;
varying vec2 v;
void main(){ v = a*.5+.5; gl_Position = vec4(a,0.,1.); }`,ma=`
precision highp float;
varying vec2 v;
uniform vec2 size;      /* comb in cell radii */
uniform vec2 grid;
uniform float px;       /* one pixel in cell radii */
uniform sampler2D data;
uniform vec2 light;
uniform vec4 waves[4];  /* x, y, front, strength */
uniform vec2 pick;
uniform vec3 wax, honey, deep, brood, pollen, ink;

const float ROOT = 1.7320508;
const float IN = .87;

float hexd(vec2 p){ p = abs(p); return max(p.x, p.x*.5 + p.y*.8660254) / .8660254; }
float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3,289.1)))*45758.5453); }
float soft(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y);
}

void main(){
  vec2 p = vec2(v.x, 1.-v.y) * size;
  /* which cell */
  float r0 = floor((p.y-1.)/1.5 + .5);
  vec2 id = vec2(0.), c = vec2(0.);
  float best = 1e5;
  for (int k=-1;k<=1;k++){
    float r = r0 + float(k);
    float o = mod(r,2.)*.5;
    float q = floor(p.x/ROOT - o);
    vec2 m = vec2(ROOT*(q+.5+o), 1.+1.5*r);
    float d = dot(p-m,p-m);
    if (d<best){ best=d; id=vec2(q,r); c=m; }
  }
  if (id.x<0. || id.y<0. || id.x>=grid.x || id.y>=grid.y){ gl_FragColor=vec4(0.); return; }
  vec4 t = texture2D(data, (id+.5)/grid);
  float kind = floor(t.r*255./60.+.5);
  float lv = t.g, cap = t.b, seed = hash(id+3.);
  float day = floor(t.a*255.+.5);

  vec2 l = p - c;
  float lift = 0.;
  for (int k=0;k<4;k++){
    float d = distance(c, waves[k].xy) - waves[k].z;
    lift += waves[k].w * exp(-d*d*.12);
  }
  l *= 1. - lift*.16;
  vec2 sun = normalize(vec2(-.5,-.86) + light*.5);

  float d = hexd(l);
  float aa = px*1.3;
  /* the side of the cell this pixel is closest to */
  float an = floor(atan(l.y,l.x)/1.0471976+.5)*1.0471976;
  vec2 n = vec2(cos(an), sin(an));

  /* how deep the thing inside lies: 1 is the floor, 0 the rim */
  float deepness = 1.;
  if (kind==1.) deepness = 1.-lv*.93;
  if (kind==3.) deepness = mix(1.,.34,lv);
  vec2 par = -vec2(0.,.10) - light*.06;
  float scale = 1.-.36*deepness;
  vec2 q = l - par*deepness;
  float s = hexd(q)/(IN*scale);

  /* walls */
  float face = dot(-n, sun);
  float down = clamp((d/IN - scale)/(1.-scale+.001),0.,1.);
  vec3 wall = wax * (.78 + .20*face) * mix(.80,1.06,down);

  /* shadow the rim throws on whatever lies below it */
  float sh = smoothstep(.80,1.16, hexd(l + sun*deepness*.62)/IN);

  vec3 col;
  if (kind==1.){
    float thin = smoothstep(.0,.9,lv);
    vec2 g = q/IN;
    float glow = clamp(dot(g,-sun)*.75+.42,0.,1.);
    col = mix(deep, honey, glow*(.55+.45*thin) + .12*(seed-.5));
    col = mix(mix(wax*.86,honey,.55), col, .45+.55*thin);
    /* light that has gone through the honey and comes back from the far wall */
    col += honey*.26*smoothstep(.45,1.,dot(g,-sun))*thin;
    col *= 1.-.42*sh;
    /* meniscus and the window it mirrors */
    float ring = smoothstep(.80,.94,s)*(1.-smoothstep(.94,1.,s));
    col += ring*.32*clamp(dot(n,-sun)+.25,0.,1.);
    vec2 w = g - sun*.40;
    w = vec2(dot(w,vec2(-sun.y,sun.x)), dot(w,sun));
    float shine = smoothstep(.17,.06,length(w*vec2(.62,1.5)));
    float dot2 = smoothstep(.07,.03,length(g + sun*.46));
    col += vec3(1.,.97,.88)*(shine*(.62+.5*lift) + dot2*.3)*thin;
    wall = mix(wall, honey*(.80+.25*face), .55*lv);
  } else if (kind==2.){
    vec3 bed = brood*(.62+.1*seed);
    col = mix(wax*.84, bed, lv);
    col *= 1.-.38*sh;
    if (day<=3.){
      /* an egg: a grain of rice */
      vec2 e = q - vec2(.05,.04); float a = seed*6.; e = mat2(cos(a),-sin(a),sin(a),cos(a))*e;
      col = mix(col, vec3(.97,.98,1.), lv*smoothstep(.14+aa,.14-aa,length(e*vec2(1.,.38))));
    } else {
      /* a larva lies curled */
      float grow = clamp((day-3.)/6.,0.,1.);
      float a = atan(q.y,q.x)+seed*6.283;
      a = mod(a,6.2832);
      float rr = mix(.17,.30,grow), th = mix(.055,.15,grow);
      float body = abs(length(q)-rr) - th*smoothstep(0.,1.2,a)*smoothstep(5.6,4.6,a);
      float seg = .94+.06*sin(a*16.);
      vec3 grub = vec3(.95,.97,1.)*seg*(.86+.2*dot(normalize(q+.001),sun));
      col = mix(col, grub, lv*smoothstep(aa,-aa,body));
    }
    wall = mix(wall, brood*(.86+.3*face), .62*lv);
  } else if (kind==3.){
    vec3 a = mix(pollen, pollen*vec3(.80,.72,.80), seed);
    float gr = soft(q*7.+id*9.);
    col = a*(.80+.34*gr) + .10*smoothstep(.6,.95,soft(q*13.+id*5.));
    col = mix(wax*.86,col,smoothstep(0.,.25,lv));
    col *= 1.-.40*sh;
    wall = mix(wall, pollen*(.9+.2*face), .30*lv);
  } else {
    /* the floor of a cell is three rhombs that meet in the middle */
    float third = floor(mod(atan(q.y,q.x)+1.5708,6.2832)/2.0944);
    col = wax*(third<.5?.88:third<1.5?.96:.92);
    col *= 1.-.21*sh;
  }
  vec3 inside = mix(wall, col, smoothstep(1.+aa*1.6,1.-aa*1.6,s));

  /* wax caps close from the edge inwards */
  if (cap>.003){
    float hole = 1.-smoothstep(0.,1.,cap)*1.12;
    float on = smoothstep(hole-.03,hole+.03, d/IN);
    vec2 g = l/IN;
    float bump = soft(g*3.2+id*7.)+.5*soft(g*7.+id*3.);
    float lam = dot(g,sun);
    vec3 lid;
    if (kind==2.){
      lid = brood*(1.02 + .26*lam + .10*(bump-.75));
      lid += .10*smoothstep(.30,.0,length(g-sun*.34));
    } else {
      lid = mix(honey, wax, .52+.16*(bump-.75)+.10*(seed-.5));
      lid *= .97+.15*lam;
      lid += .13*smoothstep(.34,.0,length(g-sun*.36));
      lid = mix(lid, honey*.9, .32*smoothstep(.70,1.,d/IN));
    }
    inside = mix(inside, lid, on);
  }

  float rim = smoothstep(IN-aa, IN+aa, d);
  vec3 edge = wax*(1.03 + .07*dot(n,sun));
  edge = mix(edge, wax*1.10, lift*.6);
  if (kind==1.) edge = mix(edge, honey, .16*lv);
  if (kind==2.) edge = mix(edge, brood*1.3, .16*lv);
  col = mix(inside, edge, rim);
  col += lift*.10;
  float me = step(distance(c,pick),.1);
  col = mix(col, ink, me*smoothstep(.80-aa,.80+aa,d));
  gl_FragColor = vec4(col,1.);
}`,La=a=>{let t=Number.parseInt(a.trim().slice(1),16);return[(t>>16)/255,(t>>8&255)/255,(t&255)/255]};function Ne(a,t){let e=a.getContext("webgl",{antialias:!1,alpha:!0,premultipliedAlpha:!0});if(!e)return null;let l=(C,i)=>{let b=e.createShader(C);return e.shaderSource(b,i),e.compileShader(b),b},f=e.createProgram();if(e.attachShader(f,l(e.VERTEX_SHADER,pa)),e.attachShader(f,l(e.FRAGMENT_SHADER,ma)),e.linkProgram(f),!e.getProgramParameter(f,e.LINK_STATUS))return null;e.useProgram(f),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),e.STATIC_DRAW);let n=e.getAttribLocation(f,"a");e.enableVertexAttribArray(n),e.vertexAttribPointer(n,2,e.FLOAT,!1,0,0),e.bindTexture(e.TEXTURE_2D,e.createTexture());for(let[C,i]of[[e.TEXTURE_MIN_FILTER,e.NEAREST],[e.TEXTURE_MAG_FILTER,e.NEAREST],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,C,i);e.pixelStorei(e.UNPACK_ALIGNMENT,1);let u=C=>e.getUniformLocation(f,C),p=getComputedStyle(a);for(let[C,i]of[["wax","--sec-wax"],["honey","--sec-honey"],["deep","--sec-honey-deep"],["brood","--sec-brood"],["pollen","--sec-pollen"],["ink","--sec-fg"]])e.uniform3fv(u(C),La(p.getPropertyValue(i)));e.uniform2f(u("size"),t.w,t.h),e.uniform2f(u("grid"),t.cols,t.rows);let r={light:u("light"),waves:u("waves"),pick:u("pick"),px:u("px")};return{load(C){e.texImage2D(e.TEXTURE_2D,0,e.RGBA,t.cols,t.rows,0,e.RGBA,e.UNSIGNED_BYTE,C)},resize(){let C=Math.min(2,devicePixelRatio||1);a.width=Math.round(a.clientWidth*C),a.height=Math.round(a.clientHeight*C),e.viewport(0,0,a.width,a.height),e.uniform1f(r.px,t.w/a.width)},draw({light:C,waves:i,pick:b}){e.uniform2f(r.light,C[0],C[1]),e.uniform4fv(r.waves,i),e.uniform2f(r.pick,b[0],b[1]),e.drawArrays(e.TRIANGLES,0,3)},stop(){e.getExtension("WEBGL_lose_context")?.loseContext()}}}function Xe(a){let t=a.cols*a.rows,e=new Uint8Array(t),l=new Float32Array(t),f=new Float32Array(t),n=new Uint8Array(t),u=new Float32Array(t),p=new Uint8Array(t*4),r=null;return{aim(i,b){let m=!r||Ve(i.level)>=Ve(r.level);r=i,b&&(e.set(i.kind),l.set(i.level),f.set(i.cap),n.set(i.day));for(let s=0;s<t;s++){let L=a.y[s]/a.h;u[s]=b?0:(m?L:1-L)*.4+a.seed[s]*.12}},step(i){if(!r)return!1;let b=!1;for(let m=0;m<t;m++){if(u[m]>0){u[m]-=i,b=!0;continue}let s=e[m]===r.kind[m],L=s?r.level[m]:0,M=s&&l[m]>.9?r.cap[m]:0;f[m]=We(f[m],M,i*(M?2.6:6)),(f[m]<=.4||s)&&(l[m]=We(l[m],L,i*(L>l[m]?2.4:4.6))),!s&&l[m]<=0&&(e[m]=r.kind[m],n[m]=r.day[m]),s&&(n[m]=r.day[m]),(!s||l[m]!==L||f[m]!==r.cap[m])&&(b=!0)}return b},pack:()=>{for(let i=0;i<t;i++)p[i*4]=e[i]*60,p[i*4+1]=l[i]*255,p[i*4+2]=f[i]*255,p[i*4+3]=n[i];return p}}}var We=(a,t,e)=>a<t?Math.min(t,a+e):Math.max(t,a-e),Ve=a=>a.reduce((t,e)=>t+e,0);function ha({grid:a,fill:t,cell:e}){let l=J(()=>{let f=["","","","",""],n=u=>Math.round(u*10);for(let u=0;u<t.kind.length;u++){let p=t.kind[u]===1&&t.cap[u]?4:t.kind[u];f[p]+=`M${n(a.x[u])} ${n(a.y[u]-.86)}l7 4v9l-7 4l-7-4v-9z`}return f},[a,t]);return o.createElement("svg",{className:h.still,viewBox:`0 0 ${a.w*10} ${a.h*10}`,"aria-hidden":"true"},o.createElement("path",{d:l[0],className:h.cellEmpty}),o.createElement("path",{d:l[1],className:h.cellHoney}),o.createElement("path",{d:l[4],className:h.cellCap}),o.createElement("path",{d:l[2],className:h.cellBrood}),o.createElement("path",{d:l[3],className:h.cellPollen}),e!==null&&o.createElement("path",{d:`M${a.x[e]*10} ${(a.y[e]-.93)*10}l8 4.6v9.4l-8 4.6l-8-4.6v-9.4z`,className:h.cellPicked}))}var Ca=40;function xe({grid:a,fill:t,bloom:e,label:l,className:f}){let n=W(null),u=W(null),p=W(null),r=W(null),C=W({fill:t,bloom:e}),[i,b]=X(null),m=W(!1);le(()=>{let I=n.current;if(!I||!u.current||!p.current)return;let P=matchMedia("(prefers-reduced-motion: reduce)"),R=Ne(u.current,a),D=ze(p.current,a.cols>a.rows?6:4),S=Xe(a),c=new Float32Array(16),g=[9,9,9,9],y=[0,0],A=[0,0],O=[-9,-9],d=0,w=0,v=0,U=performance.now(),B=!1,T=!0,_=()=>R?.draw({light:y,waves:c,pick:O}),Z=F=>{w=0;let q=Math.min(.05,v?(F-v)/1e3:.016);v=F;let ne=S.step(q);ne&&R?.load(S.pack());let ie=!1;for(let z=0;z<4;z++)g[z]+=q,c[z*4+2]=g[z]*19,c[z*4+3]=Math.max(0,1-g[z]/1.5)**1.6,g[z]<1.5&&(ie=!0);let be=1-Math.exp(-q*5);y[0]+=(A[0]-y[0])*be,y[1]+=(A[1]-y[1])*be;let ye=Math.abs(A[0]-y[0])+Math.abs(A[1]-y[1])>.004;(ne||ie||ye)&&_();let Ae=F-U<Ca*1e3;Ae&&D.step(q),(ne||ie||ye||Ae)&&B&&!document.hidden?w=requestAnimationFrame(Z):v=0},G=()=>{!w&&B&&!document.hidden&&!P.matches&&(w=requestAnimationFrame(Z))};r.current={aim(F){U=performance.now();let q=T||P.matches;T=!1,S.aim(F,q),q&&(R?.load(S.pack()),_()),G()},lead(F){D.lead(F)},touch(F,q){P.matches||(c[d*4]=F,c[d*4+1]=q,g[d]=0,d=(d+1)%4,G())},pick(F){O=F===null?[-9,-9]:[a.x[F],a.y[F]],_()},wake(){U=performance.now(),G()}},r.current.lead(C.current.bloom),r.current.aim(C.current.fill);let te=()=>{R?.resize(),_(),D.resize(I.clientWidth/a.w),D.paint(),I.dataset.ready=R?"true":"drawn"},oe=new ResizeObserver(te);oe.observe(I);let N=new IntersectionObserver(([F])=>{B=F.isIntersecting,G()});N.observe(I);let we=F=>{U=performance.now();let q=I.getBoundingClientRect();A[0]=Math.max(-1,Math.min(1,(F.clientX-q.left)/q.width*2-1)),A[1]=Math.max(-1,Math.min(1,(F.clientY-q.top)/q.height*2-1)),G()},ke=F=>{F.preventDefault(),I.dataset.ready="drawn"},Pe=u.current;return Pe.addEventListener("webglcontextlost",ke),addEventListener("pointermove",we,{passive:!0}),document.addEventListener("visibilitychange",G),()=>{cancelAnimationFrame(w),oe.disconnect(),N.disconnect(),Pe.removeEventListener("webglcontextlost",ke),removeEventListener("pointermove",we),document.removeEventListener("visibilitychange",G),r.current=null}},[a]),le(()=>{C.current={fill:t,bloom:e},r.current?.lead(e),r.current?.aim(t)},[t,e]),le(()=>r.current?.pick(i),[i]);let s=I=>{let P=I.currentTarget.getBoundingClientRect(),R=(I.clientX-P.left)/P.width*a.w,D=(I.clientY-P.top)/P.height*a.h,S=0,c=1e9;for(let g=0;g<a.x.length;g++){let y=(a.x[g]-R)**2+(a.y[g]-D)**2;y<c&&(c=y,S=g)}return{x:R,y:D,i:c<2?S:null}},L=I=>{let P={ArrowLeft:-1,ArrowRight:1,ArrowUp:-a.cols,ArrowDown:a.cols}[I.key];if(I.key==="Escape")return b(null);if(!P)return;I.preventDefault();let R=i??Math.floor(a.rows/2)*a.cols+(a.cols>>1)-P,D=R+P;D<0||D>=a.x.length||Math.abs(P)===1&&Math.floor(D/a.cols)!==Math.floor(R/a.cols)||(b(D),r.current?.wake(),r.current?.touch(a.x[D],a.y[D]))},M=i===null?null:Ge(t,i,e.name),x=i===null?0:a.x[i]/a.w,H=i===null?0:a.y[i]/a.h;return o.createElement("div",{className:`${h.frame} ${f}`},o.createElement("div",{ref:n,className:h.comb,style:{aspectRatio:`${a.w} / ${a.h}`},role:"application","aria-label":l,tabIndex:0,onKeyDown:L,onBlur:()=>b(null),onPointerDown:I=>{let P=s(I);m.current=!0,b(P.i===i?null:P.i),r.current?.touch(P.x,P.y)},onPointerMove:I=>{if(!m.current)return;let P=s(I);P.i===i||P.i===null||(b(P.i),r.current?.touch(P.x,P.y))},onPointerUp:()=>{m.current=!1},onPointerCancel:()=>{m.current=!1},onPointerLeave:()=>{m.current=!1}},o.createElement(ha,{grid:a,fill:t,cell:i}),o.createElement("canvas",{ref:u,className:h.glass}),o.createElement("canvas",{ref:p,className:h.bees}),M&&o.createElement("div",{className:h.note,"data-below":H<.25,style:{left:`${x*100}%`,top:`${H*100}%`,"--shift":`${-x*100}%`}},o.createElement("b",null,M.name),o.createElement("span",null,M.text))),o.createElement("p",{className:h.hidden,"aria-live":"polite"},M?`${M.name}. ${M.text}`:""))}var re=[{name:"Willow",from:0,to:2,flow:1.2,place:"the river willows",metres:450,turn:-35},{name:"Fruit trees",from:3,to:5,flow:1.9,place:"the old orchard",metres:300,turn:60},{name:"Rapeseed",from:6,to:8,flow:3,place:"the field at the mill",metres:1200,turn:20},{name:"Robinia",from:9,to:10,flow:4.2,place:"the railway bank",metres:900,turn:-70},{name:"Linden",from:11,to:14,flow:3.5,place:"the village avenue",metres:700,turn:40},{name:"Clover",from:15,to:18,flow:2.6,place:"the lower meadow",metres:350,turn:-20},{name:"Heather",from:19,to:22,flow:2.7,place:"the moor",metres:2100,turn:75},{name:"Ivy",from:23,to:25,flow:1.9,place:"the churchyard wall",metres:550,turn:-50}],Y=26,ga=17,$e=[11,13,14,16,15,18,19,20,18,23,24,25,26,24,27,28,29,27,28,26,25,24,22,21,19,18],he=[3,2,4,1,3,2,1,2,5,1,2,1,1,4,1,0,1,2,1,3,2,1,3,2,3,2],Ze=[60,74,90,108,126,146,164,180,192,200,204,204,200,192,182,170,156,142,128,116,104,92,80,68,56,46],j=[{id:"gate",name:"Gate",power:1,stores:8.5,damp:0,note:"Old queen, calm bees."},{id:"orchard",name:"Orchard",power:1.09,stores:9.4,damp:-2,note:"The strongest of the four."},{id:"stream",name:"Stream",power:.82,stores:7.2,damp:5,note:"Stands in the damp corner."},{id:"hedge",name:"Hedge",power:.7,stores:6,damp:1,note:"Last year's swarm, still growing."}],V=a=>Math.round(a*10)/10,Ce=a=>re.find(t=>a>=t.from&&a<=t.to)??re[0],Qe=a=>({high:$e[a],wet:he[a]});function Sa(a){let t=[],e=a.stores;for(let l=0;l<Y;l++){let f=Ce(l),n=Ze[l]/204;e+=f.flow*a.power*(1-he[l]/9)*(.45+.55*n)-(.5+.55*n);let u=0;l===ga&&(u=V(e-11),e-=u),e=Math.min(32,e);let p=Math.round(Ze[l]*(.5+.5*a.power)),r=Math.round((22+f.flow*5)*(.6+.4*a.power)),C=24+1.4+3.2*n*a.power+(p+r)*.012+V(e);t.push({honey:V(e),taken:u,weight:V(C),change:t.length?V(V(C)-t[l-1].weight):0,brood:p,pollen:r,nest:V(34.3+$e[l]*.028+(a.power-.8)*.8),damp:55+a.damp+he[l]})}return t}var ge=Object.fromEntries(j.map(a=>[a.id,Sa(a)])),Ie=["March","April","May","June","July","August","September"],Je=[31,30,31,30,31,31,30];function se(a){let t=f=>{let n=0,u=f;for(;u>Je[n];)u-=Je[n++];return{d:u,m:n}},e=t(30+a*7),l=t(36+a*7);return e.m===l.m?`${e.d} to ${l.d} ${Ie[e.m]}`:`${e.d} ${Ie[e.m]} to ${l.d} ${Ie[l.m]}`}var Ye=[{name:"April",at:2/7},{name:"May",at:32/7},{name:"June",at:63/7},{name:"July",at:93/7},{name:"August",at:124/7},{name:"September",at:155/7}],wa=[[0,2,"Lift the hive at the back: is there food left?"],[0,4,"Swap the floor for a clean one"],[3,5,"Put the first honey box on"],[5,11,"Look for queen cells, every seven days"],[6,8,"Give them frames with fresh foundation"],[9,12,"Add a second honey box"],[12,16,"Check how much honey is capped"],[13,16,"Clean the extractor and the jars"],[17,17,"Take the honey off"],[17,19,"Treat against varroa mites"],[18,22,"Make the entrance small, wasps are about"],[20,25,"Weigh the stores: they need about 15 kg"],[23,25,"Put the mouse guard on"]],je=a=>wa.map(([t,e,l],f)=>({from:t,to:e,text:l,id:`t${f}`})).filter(t=>a>=t.from&&a<=t.to).slice(0,3);var ea=me(34,23),aa=me(23,34),K=a=>a.toFixed(1);function ta(){let[a,t]=X(12),[e,l]=X("orchard"),[f,n]=X({"orchard-t5":!0}),u=j.find(x=>x.id===e)??j[0],p=ge[e][a],r=Ce(a),C=Qe(a),i=J(()=>Le(ea,a,p),[a,p]),b=J(()=>Le(aa,a,p),[a,p]),m=_e(i),s=C.wet===0?"no rain":C.wet===1?"one day of rain":`${C.wet} days of rain`,L=r.turn>0?"right":"left",M=`Frame from the ${u.name} hive: ${m[1]} per cent honey, ${m[2]} per cent brood, ${m[3]} per cent pollen. Use the arrow keys to look into the cells.`;return o.createElement(o.Fragment,null,o.createElement("header",{className:h.head},o.createElement("h1",null,se(a)),o.createElement("div",null,o.createElement("p",null,r.name," in bloom, ",C.high,"\xB0 and ",s),o.createElement("ul",{className:h.legend,"aria-label":"What the cells of this frame hold"},[1,2,3,0].map(x=>o.createElement("li",{key:x,"data-kind":x},o.createElement("svg",{viewBox:"0 0 14 16","aria-hidden":"true"},o.createElement("path",{d:"M7 0l7 4v8l-7 4l-7-4V4z"})),He[x]," ",o.createElement("b",null,m[x],"%")))))),o.createElement("fieldset",{className:h.hives},o.createElement("legend",{className:h.hidden},"Hive"),j.map(x=>o.createElement("label",{key:x.id},o.createElement("input",{type:"radio",name:"dash-bees-hive",checked:x.id===e,onChange:()=>l(x.id)}),o.createElement("span",null,x.name),o.createElement("span",{className:h.kilo},K(ge[x.id][a].honey)," kg")))),o.createElement("div",{className:h.middle},o.createElement(xe,{grid:ea,fill:i,bloom:r,label:M,className:h.lying}),o.createElement(xe,{grid:aa,fill:b,bloom:r,label:M,className:h.standing})),o.createElement("div",{className:h.side},o.createElement("div",{className:h.honey},o.createElement("p",null,o.createElement("b",null,K(p.honey))," kg of honey"),o.createElement("p",{className:h.soft},p.taken?`${K(p.taken)} kg taken off this week`:a===0?"What the winter left over":p.change===0?"The hive weighs the same as last week":`The hive is ${K(Math.abs(p.change))} kg ${p.change<0?"lighter":"heavier"} than last week`)),o.createElement("dl",{className:h.facts},o.createElement("div",null,o.createElement("dt",null,"Weight"),o.createElement("dd",null,K(p.weight)," kg")),o.createElement("div",null,o.createElement("dt",null,"Brood nest"),o.createElement("dd",null,K(p.nest),"\xB0")),o.createElement("div",null,o.createElement("dt",null,"Humidity"),o.createElement("dd",null,p.damp,"%"))),o.createElement("div",{className:h.dance},o.createElement("svg",{viewBox:"-32 -32 64 64","aria-hidden":"true"},o.createElement("circle",{r:"31",className:h.dial}),o.createElement("circle",{cy:"-22",r:"4.5",className:h.sun}),o.createElement("g",{style:{rotate:`${r.turn}deg`},className:h.hand},o.createElement("path",{d:"M0 14V-15M-6-8L0-15L6-8"}))),o.createElement("p",null,"They dance for ",r.place,o.createElement("span",{className:h.soft},r.metres," m, ",Math.abs(r.turn),"\xB0 ",L," of the sun"))),o.createElement("fieldset",{className:h.tasks},o.createElement("legend",null,"This week at ",u.name),je(a).map(x=>{let H=`${e}-${x.id}`;return o.createElement("label",{key:H},o.createElement("input",{type:"checkbox",checked:!!f[H],onChange:I=>n(P=>({...P,[H]:I.target.checked}))}),o.createElement("span",{className:h.box},o.createElement(Q,{"aria-hidden":"true"})),o.createElement("span",null,x.text))}))),o.createElement("div",{className:h.season,style:{"--at":(a+.5)/Y}},o.createElement("div",{className:h.months,"aria-hidden":"true"},Ye.map(x=>o.createElement("span",{key:x.name,style:{left:`${x.at/Y*100}%`}},o.createElement("span",{className:h.long},x.name),o.createElement("span",{className:h.short},x.name.slice(0,3))))),o.createElement("div",{className:h.blooms,"aria-hidden":"true"},re.map(x=>o.createElement("span",{key:x.name,"data-on":x===r,"data-past":x.to<r.from,style:{flexGrow:x.to-x.from+1}},o.createElement("span",null,x.name)))),o.createElement("p",{className:h.short,"aria-hidden":"true"},se(a),", ",r.name.toLowerCase()),o.createElement("span",{className:h.knob,"aria-hidden":"true"}),o.createElement("input",{type:"range",min:0,max:Y-1,value:a,"aria-label":"Week of the season","aria-valuetext":`${se(a)}, ${r.name} in bloom`,onChange:x=>t(+x.target.value)})))}var oa=De({subsets:["latin"]}),ka={"--sec-bg":"#dde4ea","--sec-fg":"#2c1531","--sec-muted":"#5b4a63","--sec-accent":"#2c1531","--sec-accent-fg":"#ffffff","--sec-panel":"#f4f7f9","--sec-line":"#b4bfca","--sec-wax":"#e9e6e2","--sec-honey":"#ffb321","--sec-honey-deep":"#b35a05","--sec-brood":"#2a50d8","--sec-pollen":"#ea6f92","--font-display":oa.style.fontFamily,"--font-body":oa.style.fontFamily};function ee(){return o.createElement("section",{className:h.root,style:ka,"aria-label":"Apiary"},o.createElement(ta,null))}var Se=a=>typeof a=="function"||a&&typeof a=="object"&&a.$$typeof,la=void 0,ua=Se(ee)?ee:Se(la)?la:Object.values(ae).find(Se),fe=document.getElementById("root");fe&&ua?Be(fe).render(o.createElement(ua)):fe&&(fe.textContent="Template failed to load.");})();
