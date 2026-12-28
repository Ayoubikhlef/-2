(()=>{var qe=Object.defineProperty;var $e=(t,e)=>{for(var s in e)qe(t,s,{get:e[s],enumerable:!0})};var v=window.React,w=v,ue=v.useState,X=v.useRef,_e=v.useEffect,nt=v.useCallback,rt=v.useMemo,at=v.useLayoutEffect,st=v.useContext,it=v.createContext,ct=v.memo,lt=v.useId,ut=v.Fragment,pt=v.useReducer,dt=v.useImperativeHandle,mt=v.forwardRef,ft=v.useSyncExternalStore,ht=v.useTransition,xt=v.useDeferredValue,_t=v.useDebugValue,gt=v.createElement,bt=v.cloneElement,yt=v.isValidElement,vt=v.Children,wt=v.StrictMode,St=v.Suspense,Et=v.Profiler,Mt=v.startTransition,kt=v.version,Tt=v.Component,Rt=v.PureComponent,Ct=v.lazy;var ge=window.ReactDOM,be=ge.createRoot,Lt=ge.hydrateRoot;var re={};$e(re,{default:()=>ne});var ye={};function ve(t){return String(t).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function Ye(t){return t.replace(/_/g," ")}function je(t,e){e=e||{};let s=Ye(t),i="cf-f-"+ve(s),u='"'+s+'", sans-serif',n="";if(e.variable&&(n="cf-v-"+ve(e.variable.replace(/^--/,"")),!ye[n]&&typeof document<"u")){ye[n]=1;let a=document.createElement("style");a.textContent="."+n+"{"+e.variable+":"+u+";}",document.head.appendChild(a)}return{className:i,variable:n,style:{fontFamily:u}}}var we=t=>je("Mulish",t);var N={root:"e",hero:"i",still:"l",sand:"t",rake:"r",header:"a",brand:"p",headline:"o",foot:"d",line:"s",actions:"n",book:"c"};function Ee(t,e){if(t>=760&&t>e*1.05){let i=Math.min(t/1440,e/900);return{pitch:Math.max(10,13*i),stones:[{x:t*.735,y:e*.262,r:92*i,rings:4,seed:1.7},{x:t*.868,y:e*.34,r:42*i,rings:3,seed:5.2},{x:t*.655,y:e*.865,r:33*i,rings:3,seed:9.4}]}}let s=Math.min(t/390,e/844);return{pitch:Math.max(8.5,9.5*s),stones:[{x:t*.66,y:e*.235,r:56*s,rings:4,seed:1.7},{x:t*.24,y:e*.315,r:25*s,rings:3,seed:5.2},{x:t*.81,y:e*.435,r:19*s,rings:3,seed:9.4}]}}function Se(t,e,s,i,u){let n=0;i[0]=0,u[0]=-1e20,u[1]=1e20;for(let a=1;a<e;a++){let p=0;for(;;){let l=i[n];if(p=(t[a]+a*a-(t[l]+l*l))/(2*a-2*l),p>u[n]||n===0)break;n--}p<=u[n]&&(p=u[n]),n++,i[n]=a,u[n]=p,u[n+1]=1e20}n=0;for(let a=0;a<e;a++){for(;u[n+1]<a;)n++;s[a]=(a-i[n])**2+t[i[n]]}}function pe(t,e,s){let i=Math.max(e,s),[u,n,a,p]=[new Float32Array(i),new Float32Array(i),new Int32Array(i),new Float32Array(i+1)];for(let l=0;l<e;l++){for(let o=0;o<s;o++)u[o]=t[o*e+l];Se(u,s,n,a,p);for(let o=0;o<s;o++)t[o*e+l]=n[o]}for(let l=0;l<s;l++){for(let o=0;o<e;o++)u[o]=t[l*e+o];Se(u,e,n,a,p);for(let o=0;o<e;o++)t[l*e+o]=Math.sqrt(n[o])}return t}function Me(t,e,s,i,u){let n=i*u>16e5?.7:1,[a,p]=[Math.ceil(i*n),Math.ceil(u*n)],l=document.createElement("canvas");l.width=a,l.height=p;let o=l.getContext("2d",{willReadFrequently:!0}),[g,x]=[new Float32Array(a*p),new Float32Array(a*p)];if(o){o.scale(n,n),o.font=e,"letterSpacing"in o&&(o.letterSpacing=s),o.textBaseline="alphabetic";for(let{text:L,x:S,y:B}of t)o.fillText(L,S,B);let y=o.getImageData(0,0,a,p).data;for(let L=0;L<a*p;L++){let S=y[L*4+3]/255;g[L]=S>=1?0:S<=0?1e10:Math.max(0,.5-S)**2,x[L]=S<=0?0:S>=1?1e10:Math.max(0,S-.5)**2}}pe(g,a,p),pe(x,a,p);for(let y=0;y<a*p;y++)g[y]=(g[y]-x[y])/n;return{data:g,width:a,height:p,cell:1/n}}var ke=(t,e,s)=>t.data[Math.min(t.height-1,Math.max(0,Math.round(s/t.cell-.5)))*t.width+Math.min(t.width-1,Math.max(0,Math.round(e/t.cell-.5)))],Te=(t,e,s,i)=>{let u=Math.abs(e-t.x-t.w/2)-t.w/2+i,n=Math.abs(s-t.y-t.h/2)-t.h/2+i;return Math.hypot(Math.max(0,u),Math.max(0,n))+Math.min(0,Math.max(u,n))-i};function Re(t,e,s,i){let[n,a]=[Math.ceil(t.width/2),Math.ceil(t.height/2)],p=new Float32Array(n*a),l=new Float32Array(n*a);for(let o=0;o<a;o++)for(let g=0;g<n;g++){let x=o*n+g;p[x]=ke(e,(g+.5)*2,(o+.5)*2)-s;let y=(i-p[x])/2;l[x]=y<=0?0:y<1?y*y:1e10}pe(l,n,a);for(let o=0;o<a;o++)for(let g=0;g<n;g++){let x=o*n+g,y=p[x]>=i?p[x]:i-l[x]*2;for(let L of t.calm)y=Math.min(y,Te(L,(g+.5)*2,(o+.5)*2,L.h/2));l[x]=y}return{data:l,width:n,height:a,cell:2}}function Ce(t,e){let{width:s,height:i,pitch:u,stones:n,calm:a,top:p}=t,l=Math.max(3,Math.sqrt(s*i/9e4)),[o,g]=[Math.ceil(s/l)+1,Math.ceil(i/l)+1],x=new Float32Array(o*g),y=new Uint8Array(o*g),[L,S]=[0,0],B=M=>Math.round(M/u)*u,E=[];for(let M=0;M<g;M++)for(let I=0;I<o;I++){let[c,_]=[I*l,M*l],b=M*o+I;x[b]=Math.max(_,B(p)),(M===0||M===g-1||_<=p)&&(y[b]=1);for(let P of n)Math.hypot(c-P.x,_-P.y)<=P.r+P.rings*u&&(x[b]=B(P.y),y[b]=1);if(ke(e,c,_)>0)continue;let F=a.find(P=>Te(P,c,_,P.h/2)<=0);F?(x[b]=B(F.y+F.h/2),y[b]=1):(E.push(b),L+=_,S++)}for(let M of E)x[M]=B(L/S),y[M]=1;let Y=2/(1+Math.PI/Math.max(o,g));for(let M=0;M<420;M++){let I=0;for(let c=1;c<g-1;c++)for(let _=0;_<o;_++){let b=c*o+_;if(y[b])continue;let F=x[_?b-1:b+1],P=x[_<o-1?b+1:b-1],G=((F+P+x[b-o]+x[b+o])/4-x[b])*Y;x[b]+=G,G>I?I=G:-G>I&&(I=-G)}if(I<.004)break}return{data:x,width:o,height:g,cell:l}}function Ae(t,e,s,i=4){let[u,n]=[e,s];for(let a of t){let[p,l]=[u-a.x,n-a.y],o=Math.max(.001,Math.hypot(p,l)),g=a.r*1.04+i,x=Math.min(1,Math.max(0,(o/g-2)/3));if(x===1)continue;let y=o+((o**2.6+g**2.6)**(1/2.6)-o)*(1-x*x*(3-2*x));u=a.x+p/o*y,n=a.y+l/o*y}return[u,n]}var oe=`#version 300 es
void main() {
  gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4.0 - 1.0, 0.0, 1.0);
}`,ae=`#version 300 es
precision highp float;
precision highp sampler2D;
uniform vec2 size;
uniform float ratio;
const vec3 LIGHT = normalize(vec3(-0.56, -0.78, 0.74));

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
vec2 place() { return vec2(gl_FragCoord.x, size.y * ratio - gl_FragCoord.y) / ratio; }
`,Le=`
uniform vec4 stone[3];   // x, y, radius, seed
uniform float rings[3];

/** Distance from the middle of a stone, 1 at its uneven outline. */
float outline(int i, vec2 p) {
  vec2 q = (p - stone[i].xy) / stone[i].z;
  float a = atan(q.y, q.x), s = stone[i].w;
  float r = 1.0 + 0.055 * sin(2.0 * a + s) + 0.04 * sin(3.0 * a + s * 2.3) + 0.018 * sin(7.0 * a + s * 3.1);
  return length(q) / r;
}
float dome(float d, float r) { return r * 0.62 * pow(max(0.0, 1.0 - d * d * d), 0.5); }
`,Pe=`${ae}${Le}
uniform sampler2D flow, word, still;
uniform float flowCell, wordCell, stillCell, pitch, depth, groove, tine;
out vec4 color;

vec4 weights(float t) {
  float t2 = t * t, t3 = t2 * t;
  return vec4(1.0 - 3.0 * t + 3.0 * t2 - t3, 4.0 - 6.0 * t2 + 3.0 * t3, 1.0 + 3.0 * t + 3.0 * t2 - 3.0 * t3, t3) / 6.0;
}
float smoothRead(sampler2D map, vec2 at) {
  ivec2 top = textureSize(map, 0) - 1;
  vec2 i = floor(at);
  vec4 wx = weights(at.x - i.x), wy = weights(at.y - i.y);
  float sum = 0.0;
  for (int y = 0; y < 4; y++) for (int x = 0; x < 4; x++)
    sum += texelFetch(map, clamp(ivec2(i) + ivec2(x, y) - 1, ivec2(0), top), 0).r * wx[x] * wy[y];
  return sum;
}
float line(vec2 p) { return smoothRead(flow, p / flowCell); }

void main() {
  vec2 p = place();
  float h = 0.0, shade = 1.0, near = 0.0, mask = 0.0;

  float f = line(p);
  vec2 g = vec2(line(p + vec2(2, 0)) - line(p - vec2(2, 0)), line(p + vec2(0, 2)) - line(p - vec2(0, 2))) / 4.0;
  float steep = length(g);
  // tight lines are shallower, still water has none
  float strength = smoothstep(0.12, 0.5, steep) / max(1.0, steep * 0.9);
  strength *= 1.0 - smoothstep(1.7, 2.7, steep);
  h = -cos(f / pitch * 6.28318) * groove * strength;
  // one clean groove runs round the smooth sand of the texts
  float rim = smoothRead(still, p / stillCell - 0.5);
  float border = -cos(min(abs(rim) / pitch, 0.5) * 6.28318) * groove;
  h = mix(h, rim < 0.0 ? border * smoothstep(-pitch, -pitch * 0.3, rim) : border, smoothstep(pitch * 0.62, pitch * 0.42, rim));

  for (int i = 0; i < 3; i++) {
    float r = stone[i].z;
    float d = length(p - stone[i].xy) - r;
    float reach = rings[i] * pitch;
    // rings that end in a groove, where the flowing lines begin
    float ring = -cos((d - reach) / pitch * 6.28318) * groove;
    h = mix(h, ring, smoothstep(reach + 1.0, reach - 3.0, d));
    float o = outline(i, p);
    float away = (o - 1.0) * r;
    h *= smoothstep(0.0, 7.0, away);
    near = max(near, exp(-max(0.0, away) / (4.0 + r * 0.09)));
    mask = max(mask, smoothstep(0.75, -0.75, away * ratio));
    // shadow: walk towards the light and see how close the stone comes to the ray
    if (length(p - stone[i].xy) < r * 3.2) {
      float free = 1.0;
      vec2 to = LIGHT.xy / length(LIGHT.xy);
      float climb = LIGHT.z / length(LIGHT.xy) * 0.72;
      for (int k = 1; k < 22; k++) {
        float t = float(k) / 21.0 * r * 2.4;
        float over = t * climb - dome(outline(i, p + to * t), r);
        free = min(free, 0.5 + over / (2.0 + t * 0.22));
      }
      shade = min(shade, clamp(free, 0.0, 1.0));
    }
  }

  float w = smoothRead(word, p / wordCell - 0.5);
  float cut = smoothstep(1.0, -tine, w);
  float bank = exp(-pow((w - tine * 0.66) / (tine * 0.72), 2.0));
  h = mix(h, 0.0, smoothstep(tine * 2.0, tine * 0.66, w)) - depth * cut + depth * 0.34 * bank;
  color = vec4(h, shade, near, mask);
}`,Fe=`${ae}${Le}
uniform vec3 basalt, sand;
out vec4 color;

float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.1; a *= 0.5; }
  return s;
}
float rise(int i, vec2 p) {
  float r = stone[i].z, d = outline(i, p);
  vec2 q = (p - stone[i].xy) / r * 1.9 + stone[i].w * 3.0;
  float chips = abs(fbm(q * 0.8) - 0.5) * 2.0;
  return dome(min(d, 1.0), r) * (0.86 + 0.42 * chips) + r * 0.07 * fbm(q * 3.0) + 0.5 * fbm(p * 0.45);
}
void main() {
  vec2 p = place();
  color = vec4(0);
  for (int i = 0; i < 3; i++) {
    float d = outline(i, p);
    if (d > 1.06) continue;
    float e = max(0.7, stone[i].z * 0.012);
    float h = rise(i, p);
    vec3 n = normalize(vec3(h - rise(i, p + vec2(e, 0)), h - rise(i, p + vec2(0, e)), e));
    float lit = max(0.0, dot(n, LIGHT));
    float sky = 0.5 + 0.5 * n.z;
    float grain = noise(p * 1.7) * 0.6 + hash(floor(p * 2.0)) * 0.4;
    vec3 c = basalt * (0.34 + 0.46 * sky * sky + 1.75 * lit * lit) * (0.86 + 0.28 * grain);
    // light thrown back by the sand on the flanks
    c += sand * 0.085 * pow(1.0 - n.z, 1.5) * (0.4 + max(0.0, dot(n.xy, normalize(vec2(0.6, 0.7)))));
    c += vec3(0.16, 0.15, 0.16) * pow(max(0.0, dot(n, normalize(LIGHT + vec3(0, 0, 1)))), 26.0) * 0.55;
    color = vec4(c, 1);
  }
}`,Ge=`${ae}
uniform sampler2D ground, marks, rock;
uniform vec3 sand, light, shade;
out vec4 color;

float heightAt(vec2 uv) {
  vec4 mark = texture(marks, uv);
  return mix(texture(ground, uv).r, mark.r, smoothstep(0.0, 1.0, mark.g));
}
void main() {
  vec2 uv = gl_FragCoord.xy / (size * ratio);
  vec2 e = 1.0 / size * max(0.75, 1.0 / ratio);
  vec2 p = place();
  float h = heightAt(uv);
  float dx = heightAt(uv + vec2(e.x, 0)) - heightAt(uv - vec2(e.x, 0));
  float dy = heightAt(uv - vec2(0, e.y)) - heightAt(uv + vec2(0, e.y));
  vec2 slope = vec2(dx, dy) / (2.0 * e * size);
  // single grains and slow unevenness
  float grain = hash(floor(p * min(ratio, 1.6)) + 3.0);
  vec2 rough = vec2(noise(p * 0.9 + 11.0), noise(p * 0.9 + 47.0)) - 0.5;
  float wide = noise(p * 0.006) - 0.5;
  slope += rough * 0.115 + (grain - 0.5) * 0.05;

  vec3 n = normalize(vec3(-slope, 1.0));
  vec4 base = texture(ground, uv);
  float lit = max(0.0, dot(n, LIGHT)) / LIGHT.z * base.g;
  float low = clamp(0.5 - h * 0.14, 0.0, 1.0);
  float day = lit * (1.0 - 0.3 * low) + 0.15;
  vec3 c = mix(shade, sand, smoothstep(0.0, 1.0, day));
  c = mix(c, light, smoothstep(0.92, 1.5, day + wide * 0.1));
  c *= 1.0 + (grain - 0.5) * 0.07 + wide * 0.045;
  c *= 1.0 - base.b * 0.5;
  // damp sand shows where the letters are cut deep
  c *= 1.0 - 0.2 * smoothstep(-1.8, -3.4, h);
  // the light falls off away from its corner
  c *= 1.03 - 0.13 * smoothstep(0.1, 1.2, dot(p / size, vec2(0.42, 0.62)));
  vec4 stone = texture(rock, uv);
  c = mix(c, stone.rgb / max(0.001, stone.a), base.a * step(0.5, stone.a));
  color = vec4(c, 1);
}`,De=`#version 300 es
in vec4 at;
uniform vec2 size;
out float across, set;
void main() {
  across = at.z;
  set = at.w;
  gl_Position = vec4(at.x / size.x * 2.0 - 1.0, 1.0 - at.y / size.y * 2.0, 0.0, 1.0);
}`,Ie=`#version 300 es
precision highp float;
in float across, set;
uniform float groove, hold;
out vec4 color;
void main() {
  float out_ = max(0.0, abs(across) - 3.5);
  float h = -cos(across * 6.28318) * groove;
  // sand pushed aside lies as a low bank on both sides
  h = mix(h, groove * 1.35 * exp(-out_ * out_ * 9.0), step(3.5, abs(across)));
  float edge = 1.0 - smoothstep(0.35, 0.95, out_);
  // the tines sink in over the first few steps
  edge *= smoothstep(0.0, 1.0, set);
  color = vec4(h * edge, hold * edge, 0, edge);
}`,Ne=`${ae}
uniform sampler2D marks;
uniform float dt, gust;
out vec4 color;
void main() {
  vec2 uv = gl_FragCoord.xy / (size * ratio), e = 1.4 / (size * ratio);
  vec4 m = texture(marks, uv);
  float soft = (texture(marks, uv + vec2(e.x, 0)).r + texture(marks, uv - vec2(e.x, 0)).r +
                texture(marks, uv + vec2(0, e.y)).r + texture(marks, uv - vec2(0, e.y)).r) * 0.25;
  float patchy = 0.55 + 0.9 * noise(place() * 0.011);
  float left = max(0.0, m.g - dt * patchy * gust);
  color = vec4(mix(m.r, soft, dt * smoothstep(1.15, 0.5, m.g) * 0.5), left, 0, 1);
}`;var Oe=9,de=13,Je=7,Ze=.25,Be=Je/2+1,se=()=>new Promise(t=>setTimeout(t,20));async function ze(t){let e=t.getContext("webgl2",{alpha:!1,antialias:!1,depth:!1,powerPreference:"low-power"});if(!e||!e.getExtension("EXT_color_buffer_float")&&!e.getExtension("EXT_color_buffer_half_float"))return;let s=e.getExtension("KHR_parallel_shader_compile"),i=(r,h)=>{let f=e.createProgram();for(let[R,k]of[[e.VERTEX_SHADER,r],[e.FRAGMENT_SHADER,h]]){let C=e.createShader(R);C&&(e.shaderSource(C,k),e.compileShader(C),e.attachShader(f,C))}return e.linkProgram(f),f},u=[i(oe,Pe),i(oe,Fe),i(oe,Ge),i(oe,Ne),i(De,Ie)];if(s)for(;!e.isContextLost()&&!u.every(r=>e.getProgramParameter(r,s.COMPLETION_STATUS_KHR));)await se();if(e.isContextLost()||!u.every(r=>e.getProgramParameter(r,e.LINK_STATUS)))return;let[n,a,p,l,o]=u.map(r=>{let h=new Map;return{program:r,at:f=>(h.has(f)||h.set(f,e.getUniformLocation(r,f)),h.get(f)??null)}}),g=e.createVertexArray(),x=e.createVertexArray(),y=e.createBuffer();e.bindVertexArray(x),e.bindBuffer(e.ARRAY_BUFFER,y);let L=e.getAttribLocation(o.program,"at");e.enableVertexAttribArray(L),e.vertexAttribPointer(L,4,e.FLOAT,!1,0,0),e.bindVertexArray(null);let S,B=1,E,Y=1.4,M=(r,h,f)=>{let R=e.createTexture(),k=e.createFramebuffer();e.bindTexture(e.TEXTURE_2D,R),e.texStorage2D(e.TEXTURE_2D,1,f?e.RGBA16F:e.RGBA8,r,h);for(let[C,O]of[[e.TEXTURE_MIN_FILTER,e.LINEAR],[e.TEXTURE_MAG_FILTER,e.LINEAR],[e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE],[e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE]])e.texParameteri(e.TEXTURE_2D,C,O);return e.bindFramebuffer(e.FRAMEBUFFER,k),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,R,0),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),{texture:R,frame:k,width:r,height:h}},I=r=>{e.deleteTexture(r.texture),e.deleteFramebuffer(r.frame)},c=r=>{let h=e.createTexture();return e.bindTexture(e.TEXTURE_2D,h),e.texStorage2D(e.TEXTURE_2D,1,e.R32F,r.width,r.height),e.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,e.RED,e.FLOAT,r.data),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.NEAREST),h},_=(r,h,f=[])=>{e.useProgram(r.program),e.bindFramebuffer(e.FRAMEBUFFER,h?.frame??null),e.viewport(0,0,h?.width??t.width,h?.height??t.height);for(let[R,[k,C]]of f.entries())e.activeTexture(e.TEXTURE0+R),e.bindTexture(e.TEXTURE_2D,C),e.uniform1i(r.at(k),R);S&&e.uniform2f(r.at("size"),S.width,S.height),e.uniform1f(r.at("ratio"),(h?.width??t.width)/(S?.width??1))},b=()=>{e.bindVertexArray(g),e.drawArrays(e.TRIANGLES,0,3)},F=(r,h)=>{e.uniform4fv(r.at("stone"),h.stones.flatMap(f=>[f.x,f.y,f.r,f.seed])),e.uniform1fv(r.at("rings"),h.stones.map(f=>f.rings));for(let[f,R]of Object.entries(h.colors))e.uniform3fv(r.at(f),R)},P=0;async function G(r){let h=++P,f=Me(r.words,r.font,r.spacing,r.width,r.height);await se();let R=Re(r,f,r.fontSize*.14,r.fontSize*.42);await se();let k=Ce(r,R);if(!e||e.isContextLost()||h!==P)return;S=r;let{width:C,height:O,pitch:d}=r;if(B=Math.min(devicePixelRatio||1,2,Math.sqrt(6e6/(C*O))),t.width=Math.round(C*B),t.height=Math.round(O*B),E)for(let $ of Object.values(E))I($);let m=Math.min(B,1.5),[A,z]=[Math.round(C*m),Math.round(O*m)];E={base:M(t.width,t.height,!0),stone:M(t.width,t.height,!1),marks:M(A,z,!0),spare:M(A,z,!0)},Y=d*.112;let[U,T,q]=[c(k),c(f),c(R)];e.disable(e.BLEND),_(n,E.base,[["flow",U],["word",T],["still",q]]),F(n,r),e.uniform1f(n.at("flowCell"),k.cell),e.uniform1f(n.at("wordCell"),f.cell),e.uniform1f(n.at("stillCell"),R.cell),e.uniform1f(n.at("pitch"),d),e.uniform1f(n.at("groove"),Y);let D=Math.max(2.7,r.fontSize*.0185);e.uniform1f(n.at("tine"),D),e.uniform1f(n.at("depth"),D*1.12),b(),_(a,E.stone),F(a,r),b(),e.deleteTexture(U),e.deleteTexture(T),e.deleteTexture(q)}function H(){!E||!S||e?.isContextLost()||(e?.disable(e.BLEND),_(p,null,[["ground",E.base.texture],["marks",E.marks.texture],["rock",E.stone.texture]]),F(p,S),b())}function W(r,h=1){!E||!e||(e.disable(e.BLEND),_(l,E.spare,[["marks",E.marks.texture]]),e.uniform1f(l.at("dt"),r/de),e.uniform1f(l.at("gust"),h),b(),[E.marks,E.spare]=[E.spare,E.marks])}let Q=(r,h,f,R)=>{let k=S,[C,O]=[-Math.sin(f)*k.pitch,Math.cos(f)*k.pitch],d=[];for(let m=-Be;m<=Be+.001;m+=Ze)d.push(...Ae(k.stones,r+C*m,h+O*m),m,R);return d},j,ee=0,V={x:0,y:0,angle:0};function ce(r,h,f,R){if(!E||!S||!e)return;if(R||!j){ee=0,j=Q(r,h,f,0),V={x:r,y:h,angle:f};return}let k=f-V.angle;k=Math.atan2(Math.sin(k),Math.cos(k));let C=Math.hypot(r-V.x,h-V.y),O=Math.max(1,Math.ceil(C/2.5),Math.ceil(Math.abs(k)/.06)),d=[],m=j;for(let A=1;A<=O;A++){let z=A/O,U=Q(V.x+(r-V.x)*z,V.y+(h-V.y)*z,V.angle+k*z,Math.min(1,(ee+C*z)/18));for(let T=0;T+7<U.length;T+=4){let[q,D,$,le]=[m.slice(T,T+4),m.slice(T+4,T+8),U.slice(T,T+4),U.slice(T+4,T+8)];Math.hypot($[0]-q[0],$[1]-q[1])>S.pitch*2.5||d.push(...q,...D,...$,...D,...le,...$)}m=U}j=m,ee+=C,V={x:r,y:h,angle:f},e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE_MINUS_SRC_ALPHA),_(o,E.marks),e.uniform1f(o.at("groove"),Y),e.uniform1f(o.at("hold"),1+Oe/de),e.bindVertexArray(x),e.bindBuffer(e.ARRAY_BUFFER,y),e.bufferData(e.ARRAY_BUFFER,new Float32Array(d),e.STREAM_DRAW),e.drawArrays(e.TRIANGLES,0,d.length/4),e.disable(e.BLEND)}return{lay:G,show:H,blow:W,rake:ce,drawn:async()=>{let r=e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0);for(e.flush();r&&!e.isContextLost()&&e.getSyncParameter(r,e.SYNC_STATUS)!==e.SIGNALED;)await se();return!e.isContextLost()},lost:()=>e.isContextLost(),remove:()=>e.getExtension("WEBGL_lose_context")?.loseContext()}}var me=(Oe+de)/.55;var Qe=["say","nothing"],fe=16,et=t=>{let e=Number.parseInt(t.trim().slice(1),16);return[(e>>16)/255,(e>>8&255)/255,(e&255)/255]};function Ue(){let t=X(null),e=X(null),s=X(null),i=X(void 0),u=X({x:0,y:0,angle:0,set:!1}),n=X(void 0),a=X([]),p=X(void 0),l=X(()=>{}),o=X(1),[g,x]=ue(!1),[y,L]=ue(!1);_e(()=>{let[c,_]=[t.current,e.current];if(!c||!_)return;let b=matchMedia("(prefers-reduced-motion: reduce)"),F=!0,P=0,G=0,H=!0,W=Number.POSITIVE_INFINITY,Q="",j=0,ee=()=>{let d=c.getBoundingClientRect(),m=getComputedStyle(c),A=K=>et(m.getPropertyValue(K)),z=(K,J,te)=>{let Z=K.getBoundingClientRect();return{x:Z.left-d.left-J,y:Z.top-d.top-te,w:Z.width+J*2,h:Z.height+te*2}},U=[...c.querySelectorAll("[data-word]")],T=getComputedStyle(U[0]),q=Number.parseFloat(T.fontSize),D=document.createElement("canvas").getContext("2d"),$=`${T.fontWeight} ${q}px ${T.fontFamily}`;D&&(D.font=$);let le=U.map(K=>{let J=K.getBoundingClientRect(),te=D?.measureText("x"),[Z,Xe]=[te?.fontBoundingBoxAscent??0,te?.fontBoundingBoxDescent??0];return{text:K.textContent??"",x:J.left-d.left,y:J.top-d.top+J.height/2+(Z-Xe)/2}}),xe=c.querySelector("header")?.getBoundingClientRect();return{width:Math.round(d.width),height:Math.round(d.height),...Ee(d.width,d.height),calm:[...c.querySelectorAll("[data-calm]")].map(K=>z(K,40,20)),top:xe?xe.bottom-d.top:0,words:le,font:$,fontSize:q,spacing:T.letterSpacing==="normal"?"0px":T.letterSpacing,colors:{sand:A("--sec-bg"),light:A("--sec-light"),shade:A("--sec-shade"),basalt:A("--sec-stone")}}},V=()=>{let d=i.current,m=u.current;if(d){for(let[A,z]of a.current){if(!m.set){Object.assign(m,{x:A,y:z,set:!0,angle:Number.NaN});continue}let[U,T]=[A-m.x,z-m.y];if(Math.hypot(U,T)<=fe)continue;let D=Math.atan2(T,U);Number.isNaN(m.angle)&&d.rake(m.x,m.y,D,!0),m.x=A-Math.cos(D)*fe,m.y=z-Math.sin(D)*fe,m.angle=D,d.rake(m.x,m.y,D,!1),W=0}a.current=[],s.current&&!Number.isNaN(m.angle)&&(s.current.style.transform=`translate(${m.x}px, ${m.y}px) rotate(${m.angle}rad)`)}},ce=()=>{P=0,V(),i.current?.show(),W===0&&(L(!0),h())},r=()=>{!P&&H&&!document.hidden&&(P=requestAnimationFrame(ce))};l.current=r;let h=()=>{if(G)return;let d=o.current>1?30:100;G=window.setTimeout(()=>{G=0;let m=i.current;if(!(!m||!H||document.hidden)){if(p.current===void 0){if(b.matches&&o.current===1)return;let A=b.matches?1e3:d/1e3;m.blow(A,o.current),W+=A*o.current,r()}W>me?(W=Number.POSITIVE_INFINITY,o.current=1,L(!1)):h()}},d)},f=()=>{r(),W<me&&h()},R=async()=>{let d=i.current;if(!d)return;let m=`${c.clientWidth} ${c.clientHeight} ${devicePixelRatio}`;if(m===Q)return;Q=m;let A=ee();c.style.setProperty("--pitch",`${A.pitch}px`),await d.lay(A),W=Number.POSITIVE_INFINITY,L(!1),d.show()},k=new ResizeObserver(()=>{clearTimeout(j),j=window.setTimeout(R,140)}),C=new IntersectionObserver(([d])=>{H=d.isIntersecting,f()}),O=d=>{d.preventDefault(),x(!1)};return _.addEventListener("webglcontextlost",O),document.addEventListener("visibilitychange",f),(async()=>{await document.fonts.ready;let d=await ze(_);!F||!d||(i.current=d,await R(),!(!await d.drawn()||!F)&&(x(!0),k.observe(c),C.observe(c)))})(),()=>{F=!1,cancelAnimationFrame(P),clearTimeout(G),clearTimeout(j),k.disconnect(),C.disconnect(),_.removeEventListener("webglcontextlost",O),document.removeEventListener("visibilitychange",f),i.current=void 0}},[]);let S=c=>{let _=e.current?.getBoundingClientRect();return[c.clientX-(_?.left??0),c.clientY-(_?.top??0)]},B=c=>{c.button!==0||!g||(c.currentTarget.setPointerCapture(c.pointerId),p.current=c.pointerId,o.current=1,u.current.set=!1,n.current=void 0,a.current=[S(c)],l.current())},E=c=>{if(p.current!==c.pointerId)return;s.current&&(s.current.dataset.on="");let _=c.nativeEvent.getCoalescedEvents?.()??[];for(let b of _.length?_:[c.nativeEvent])a.current.push(S(b));l.current()},Y=c=>{p.current===c.pointerId&&(p.current=void 0,s.current&&delete s.current.dataset.on)},M=()=>{o.current=14,l.current()},I=c=>{if(!g)return;if(c.key==="Escape")return s.current&&delete s.current.dataset.on,M();let _={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[c.key],b=e.current;if(!_||!b)return;c.preventDefault(),n.current||(n.current=[b.clientWidth*.3,b.clientHeight*.3],u.current.set=!1,a.current=[n.current]);let[F,P]=n.current,G=(H,W)=>Math.min(W,Math.max(0,H));o.current=1,s.current&&(s.current.dataset.on="");for(let H=1;H<=6;H++)n.current=[G(F+_[0]*H*4,b.clientWidth),G(P+_[1]*H*4,b.clientHeight)],a.current.push(n.current);l.current()};return w.createElement("section",{className:N.hero,ref:t,"data-ready":g||void 0},w.createElement("picture",{className:N.still},w.createElement("source",{media:"(min-width: 760px) and (min-aspect-ratio: 21/20)",srcSet:"./pictures/wide.webp"}),w.createElement("img",{src:"./pictures/tall.webp",alt:"",width:780,height:1688,fetchPriority:"high"})),w.createElement("div",{className:N.sand,role:"application",tabIndex:g?0:-1,"aria-label":"Raked sand with three stones. Pull the rake with the arrow keys, Escape smooths the sand.",onPointerDown:B,onPointerMove:E,onPointerUp:Y,onPointerCancel:Y,onKeyDown:I,onBlur:()=>{s.current&&delete s.current.dataset.on}},w.createElement("canvas",{ref:e}),w.createElement("div",{className:N.rake,ref:s,"aria-hidden":"true"})),w.createElement("header",{className:N.header},w.createElement("a",{className:N.brand,href:"#top"},"Unsaid"),w.createElement("a",{href:"#rooms"},"Rooms"),w.createElement("a",{href:"#way"},"The way here")),w.createElement("h1",{className:N.headline},Qe.map((c,_)=>w.createElement("span",{key:c},_>0&&" ",w.createElement("span",{"data-word":""},c)))),w.createElement("div",{className:N.foot},w.createElement("div",{className:N.line,"data-calm":""},w.createElement("p",null,"A guesthouse where nobody talks. Nine rooms, two miles from the nearest road."),w.createElement("div",{className:N.actions},w.createElement("a",{className:N.book,href:"#nights"},"Choose your nights"),w.createElement("button",{type:"button",onClick:M,disabled:!y},y?"Smooth the sand":"or rake the sand")))))}var He=we({subsets:["latin"]}),tt={"--sec-bg":"#e6d5d6","--sec-light":"#fbf1ef","--sec-shade":"#7d6670","--sec-stone":"#4b4c55","--sec-fg":"#26361f","--sec-muted":"#3f4f37","--sec-accent":"#2a2b31","--sec-accent-fg":"#f7efee","--font-display":He.style.fontFamily,"--font-body":He.style.fontFamily};function ne(){return w.createElement("main",{className:N.root,style:tt,id:"top"},w.createElement(Ue,null))}var he=t=>typeof t=="function"||t&&typeof t=="object"&&t.$$typeof,Ve=void 0,We=he(ne)?ne:he(Ve)?Ve:Object.values(re).find(he),ie=document.getElementById("root");ie&&We?be(ie).render(w.createElement(We)):ie&&(ie.textContent="Template failed to load.");})();
