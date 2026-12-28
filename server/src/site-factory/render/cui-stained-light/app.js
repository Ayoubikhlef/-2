(()=>{var be=Object.defineProperty;var na=(a,e,t)=>e in a?be(a,e,{enumerable:!0,configurable:!0,writable:!0,value:t}):a[e]=t;var H=(a,e)=>()=>(a&&(e=a(a=0)),e);var Ae=(a,e)=>{for(var t in e)be(a,t,{get:e[t],enumerable:!0})};var L=(a,e,t)=>na(a,typeof e!="symbol"?e+"":e,t);function He(a){let e=pe(a)*Math.PI/180,t=25*(1-Math.exp((13.8-a)/4))*Math.PI/180;return[Math.cos(e)*Math.cos(t),Math.sin(e),-Math.cos(e)*Math.sin(t)]}var M,Q,V,pe,Y=H(()=>{M=[{hour:11,time:"11:00",title:"Five winds",music:"Nielsen, Wind Quintet",price:12},{hour:14,time:"14:00",title:"One piano",music:"Schubert, Impromptus op. 90",price:14},{hour:17,time:"17:00",title:"Cello alone",music:"Bach, Suites 1 and 3",price:14},{hour:19.5,time:"19:30",title:"Four strings",music:"Haydn, the \u201CSunrise\u201D Quartet",price:18}],Q=a=>M.reduce((e,t,r)=>Math.abs(t.hour-a)<Math.abs(M[e].hour-a)?r:e,0),V=a=>{let e=Math.round(a*12)*5;return`${Math.floor(e/60)}:${String(e%60).padStart(2,"0")}`},pe=a=>57*Math.sin(Math.PI*(a-5)/16)**1.9});function N(a,e){if(a<=0)return 0;if(a>=6)return 1;let t=Math.sin(e*4.3+a*.55-.6)*.055+Math.sin(e*8.5-a*1.1)*.014;return a/6+t*Math.sin(Math.PI*a/6)**.5+.012*Math.cos(a*2.4)}function xe(a,e){let t=0;for(;t<5&&a>N(t+1,e);)t++;let[r,o]=[N(t,e),N(t+1,e)],l=Math.min(1,Math.max(0,(a-r)/(o-r))),u=0;for(;u<j[t].length&&e>Le(t,u,l);)u++;let n=wa(a,e)&&me[t][u]!=="-",c=(n?me:Ge)[t][u];return{id:t*16+u+(n?8:0),reed:t,step:u,color:Ee[c],name:Sa[c]}}function ka(a,e){let t=[],r=(u,n)=>{let c=N(a,n);return[c+(N(a+1,n)-c)*u,n]},o=u=>e?Le(a,e-1,u):0,l=u=>e<j[a].length?Le(a,e,u):1;for(let u=0;u<=8;u++)t.push(r(u/8,o(u/8)));for(let u=1;u<=14;u++)t.push(r(1,o(1)+(l(1)-o(1))*u/14));for(let u=7;u>=0;u--)t.push(r(u/8,l(u/8)));for(let u=13;u>0;u--)t.push(r(0,o(0)+(l(0)-o(0))*u/14));return t}function ze(a,e){let t=e?Ee:Ca,r=document.createElement("canvas");r.width=a,r.height=Math.round(a*4.6/3);let o=r.getContext("2d");if(!o)return r;let[l,u]=[r.width,r.height],n=I=>{o.beginPath();for(let[C,p]of I)o.lineTo(C*l,(1-p)*u);o.closePath()},c=()=>{o.beginPath(),o.arc(R.u*l,(1-R.v)*u,R.r/3*l,0,Math.PI*2)},m=j.flatMap((I,C)=>[...I,0].map((p,S)=>({reed:C,step:S,path:ka(C,S)}))),k=I=>{for(let{reed:C,step:p,path:S}of m){let A=I[C][p];A!=="-"&&(n(S),o.fillStyle=t[A],o.fill())}};k(Ge),o.save(),c(),o.clip(),k(me),o.restore(),o.strokeStyle=e??ga,o.lineJoin="round",o.lineWidth=l*.0125;for(let{path:I}of m)n(I),o.stroke();return o.lineWidth=l*.019,c(),o.stroke(),o.lineWidth=l*.03,o.strokeRect(0,0,l,u),r}function We(a,e){let t=new Uint8Array(a*e);for(let r=0;r<e;r++)for(let o=0;o<a;o++)t[r*a+o]=xe((o+.5)/a,1-(r+.5)/e).id;return t}var R,j,Ee,Ca,ga,Sa,Ge,me,Le,wa,ee=H(()=>{R={u:.56,v:.665,r:.92},j=[[[.09,.03],[.2,-.03],[.37,.05],[.46,.02],[.63,-.04],[.74,.03],[.9,.05]],[[.14,-.04],[.29,.04],[.41,-.02],[.55,.05],[.69,.03],[.83,-.05],[.94,.02]],[[.06,.03],[.22,.05],[.34,-.03],[.49,.04],[.62,-.03],[.78,.05],[.88,.02]],[[.12,.04],[.26,-.03],[.43,.05],[.57,.02],[.71,-.05],[.85,.04],[.95,-.02]],[[.08,-.03],[.18,.04],[.32,.03],[.47,-.05],[.6,.04],[.75,.02],[.91,-.04]],[[.15,.05],[.28,-.02],[.39,.04],[.53,.03],[.67,-.04],[.81,.04]]],Ee={r:"#d4102f",w:"#8f0f3c",o:"#f0571b",a:"#ffab0a",y:"#ffd45c",g:"#0a9a62",d:"#05685b",c:"#1c43d6",b:"#11258f",s:"#4f9bf0",p:"#cddfee"},Ca={r:"#ff4558",w:"#d94a7c",o:"#ff7b3c",a:"#ffb52e",y:"#ffe084",g:"#22bd7c",d:"#1fa594",c:"#4d7bff",b:"#6672ee",s:"#74b6ff",p:"#fbfdff"},ga="#83859a",Sa={r:"ruby",w:"wine",o:"flame",a:"amber",y:"straw",g:"emerald",d:"bottle green",c:"cobalt",b:"night blue",s:"sky blue",p:"clear"},Ge=["brwcsgcb","cbrwgcsb","bcwrcdcb","cbsrwcbc","bcrpgdcb","wcbrdgc"],me=["--------","---oaya-","---aroo-","---yopa-","---royr-","---oar-"];Le=(a,e,t)=>{let[r,o]=j[a][e];return r+o*(t-.5)+.02*Math.sin(Math.PI*t)*Math.sign(o)},wa=(a,e)=>Math.hypot((a-R.u)*3,(e-R.v)*4.6)<R.r});function q(a,e){if(a<700){let l=Math.min(1.35,Math.max(.88,a/390)),u=380*l;return{zoom:u,eye:[a-16-3.8*u/5,e-366-136*l],stand:3,side:3.8,back:8.4,near:5,sill:.8,chair:[-.35,7.95],stage:6.6}}let t=Math.min(1,a/1440),r=Math.min(e,1200)*(a<1100?.86:.98),o=6-(1-t)*2.6;return{zoom:r,eye:[a-o*r/6.5-Math.max(40,(a-1440)*.22+64),e*.475],stand:3,side:o,back:10,near:6.5,sill:.8,chair:[o-4.55,9.15],stage:7.7}}function Ke(a,e,t){let r=(e-a.eye[0])/a.zoom;if(r<=0)return null;let o=(a.side+Ma)/r,l=1-(o-a.near)/3,u=(a.stand-(t-a.eye[1])/a.zoom*o-a.sill)/4.6;return l>=0&&l<=1&&u>=0&&u<=1?[l,u]:null}function Ze(a){let e=(l,u)=>[a.eye[0]+a.side/l*a.zoom,a.eye[1]+(a.stand-u)/l*a.zoom],[t,r,o]=[a.near,a.near+3,a.sill+4.6];return[e(r,o),e(t,o),e(t,a.sill),e(r,a.sill)]}var Ma,he=H(()=>{ee();Ma=.34});var Je,$e,Qe=H(()=>{Je=`#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`,$e=`#version 300 es
precision highp float;
precision highp sampler2D;
out vec4 color;

uniform vec2 size;      // CSS pixels
uniform float ratio;    // canvas pixels per CSS pixel
uniform float zoom;
uniform vec2 eye;
uniform float stand, side, back, near, sill, stage;
uniform vec2 chair;
uniform vec3 sun;
uniform vec3 wall, ground, wood, lead;
uniform sampler2D window; // the glass
uniform sampler2D light;  // the same as light on a wall
uniform sampler2D map;
uniform sampler2D glow;

const float WIDE = 3.0, TALL = 4.6, DEEP = 0.34, STEP = 0.26;
const float SPREAD = 0.017;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float swell(vec2 p) { return noise(p) * 0.65 + noise(p * 2.3 + 7.0) * 0.35; }

// Old rolled glass is never flat: every pane bends the light its own way.
vec2 ripple(vec2 uv, float id) {
  vec2 p = uv * vec2(WIDE, TALL);
  vec2 q = p * vec2(5.5, 2.6) + id * 3.7;
  return vec2(swell(q) - 0.5, swell(q + 31.0) - 0.5);
}
float pane(vec2 uv) { return floor(textureLod(map, vec2(uv.x, 1.0 - uv.y), 0.0).r * 255.0 + 0.5); }
float lit(float id) { return texelFetch(glow, ivec2(int(id), 0), 0).r; }

// The chair: eight bars of dark wood, a little turned.
const float TURN = 0.62;
vec3 toChair(vec3 p) {
  p -= vec3(chair.x, STEP, chair.y);
  float c = cos(TURN), s = sin(TURN);
  return vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
}
vec3 turnChair(vec3 d) {
  float c = cos(TURN), s = sin(TURN);
  return vec3(c * d.x + s * d.z, d.y, -s * d.x + c * d.z);
}
const vec3 LOW[8] = vec3[8](
  vec3(-0.232, 0.0, -0.232), vec3(0.198, 0.0, -0.232), vec3(-0.232, 0.0, 0.218), vec3(0.198, 0.0, 0.218),
  vec3(-0.25, 0.44, -0.25), vec3(-0.232, 0.76, 0.222), vec3(-0.215, 0.2, 0.228), vec3(-0.215, 0.2, -0.222));
const vec3 HIGH[8] = vec3[8](
  vec3(-0.198, 0.44, -0.198), vec3(0.232, 0.44, -0.198), vec3(-0.198, 0.92, 0.252), vec3(0.232, 0.92, 0.252),
  vec3(0.25, 0.475, 0.255), vec3(0.232, 0.94, 0.248), vec3(0.215, 0.225, 0.242), vec3(0.215, 0.225, -0.208));
// Distance along the ray in w, or 1e4 beside the chair; the side that was hit in xyz.
vec4 hitChair(vec3 ro, vec3 rd) {
  vec3 o = toChair(ro), d = turnChair(rd), inv = 1.0 / (d + vec3(1e-5));
  vec4 best = vec4(0.0, 0.0, 0.0, 1e4);
  for (int i = 0; i < 8; i++) {
    vec3 a = (LOW[i] - o) * inv, b = (HIGH[i] - o) * inv;
    vec3 mn = min(a, b), mx = max(a, b);
    float t0 = max(mn.x, max(mn.y, mn.z)), t1 = min(mx.x, min(mx.y, mx.z));
    if (t1 > max(t0, 0.0) && t0 > 0.0 && t0 < best.w) best = vec4(step(vec3(t0), mn) * -sign(inv), t0);
  }
  return best;
}
bool nearChair(vec3 ro, vec3 rd) {
  vec3 to = ro - vec3(chair.x, STEP + 0.47, chair.y);
  float along = max(0.0, dot(-to, rd));
  return length(to + rd * along) < 0.64;
}

vec3 through(vec2 uv, float blur) {
  float id = pane(uv);
  vec2 bend = ripple(uv, id);
  // The further the light goes on, the more the bend shows.
  vec2 q = uv + bend * vec2(0.03, 0.02) * min(1.0, blur * 16.0);
  float level = log2(max(1.0, blur / WIDE * float(textureSize(light, 0).x) * 0.8));
  vec4 g = textureLod(light, vec2(q.x, 1.0 - q.y), level);
  vec3 c = g.rgb;
  // Light gathers where the glass is thick.
  float gather = 1.0 + (bend.x - bend.y) * 0.5 * min(1.0, blur * 16.0);
  c = c * gather + lit(id) * (0.4 + c * 0.5);
  return c;
}

// 1 inside the frame, 0 outside, with an edge as soft as the light has become.
float within(vec2 w, float soft) {
  vec2 e = vec2(soft) / vec2(WIDE, TALL);
  vec2 k = smoothstep(-e, e, w) * smoothstep(-e, e, 1.0 - w);
  return k.x * k.y;
}

// What the sun lays on a point: colour in rgb, how much of it in a, how much the chair keeps in dark.
vec4 sunlight(vec3 p, vec3 n, int rays, out float dark) {
  vec3 a = normalize(cross(sun, vec3(0.0, 1.0, 0.0))), b = cross(a, sun);
  vec4 sum = vec4(0.0);
  dark = 0.0;
  bool shaded = nearChair(p, sun);
  float open = step(0.002, dot(n, sun));
  for (int i = 0; i < rays; i++) {
    float r = sqrt((float(i) + 0.5) / float(rays)), t = float(i) * 2.39996;
    vec3 s = normalize(sun + (a * cos(t) + b * sin(t)) * r * SPREAD);
    float inner = (side - p.x) / s.x, outer = (side + DEEP - p.x) / s.x;
    vec3 q = p + s * inner, g = p + s * outer;
    float seen = open * (inner > 0.0 ? within(vec2(1.0 - (q.z - near) / WIDE, (q.y - sill) / TALL), max(0.004, inner * SPREAD * 0.4)) : 1.0);
    vec2 uv = vec2(1.0 - (g.z - near) / WIDE, (g.y - sill) / TALL);
    seen *= within(uv, outer * SPREAD * 0.4);
    if (p.z < stage && s.z > 0.0) seen *= step(STEP, p.y + s.y * (stage - p.z) / s.z);
    if (shaded && seen > 0.0 && hitChair(p + s * 0.01, s).w < 9e3) {
      dark += seen;
      seen = 0.0;
    }
    if (seen > 0.0) sum += vec4(through(uv, outer * SPREAD * 0.5), 1.0) * seen;
  }
  dark /= float(rays);
  return sum / float(rays);
}

float luma(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

// White paint under coloured light. The light is never so deep that dark words on it get lost.
vec3 paint(vec3 base, vec4 l, float strength) {
  vec3 c = l.rgb / max(l.a, 1e-4);
  float low = luma(c);
  c = mix(c, vec3(1.0), clamp((0.2 - low) / (1.0 - low), 0.0, 1.0));
  c = min(c * 1.04, vec3(1.0));
  return mix(base, c, l.a * strength);
}

vec3 warmth() { return mix(vec3(1.0, 0.93, 0.84), vec3(1.0), smoothstep(0.1, 0.5, sun.y)); }

vec3 glassSeen(vec3 p, vec3 rd) {
  vec2 uv = vec2(1.0 - (p.z - near) / WIDE, (p.y - sill) / TALL);
  float id = pane(uv);
  vec2 bend = ripple(uv, id);
  // One pixel covers more glass sideways than upwards, because we look along the wall.
  float turn = p.z * p.z / (side * zoom * ratio * WIDE);
  float level = max(0.0, log2(p.z / (zoom * ratio * WIDE) * float(textureSize(window, 0).x)));
  vec3 c = vec3(0.0);
  for (int i = 0; i < 4; i++)
    c += textureLod(window, vec2(uv.x + (float(i) - 1.5) * 0.25 * turn, 1.0 - uv.y), level).rgb * 0.25;
  float clear = smoothstep(0.015, 0.09, distance(c, lead));
  float streak = swell(uv * vec2(46.0, 9.0) + id * 5.0) - 0.5;
  float day = 0.98 + 0.42 * uv.y * smoothstep(0.0, 0.5, sun.y) + 0.12 * smoothstep(0.5, 0.0, sun.y);
  float look = max(dot(rd, sun), 0.0);
  float body = day + (bend.x + bend.y) * 0.9 + streak * 0.42 + (hash(vec2(id, 3.0)) - 0.5) * 0.24;
  vec3 seen = c * body + pow(max(c, 0.0), vec3(0.6)) * 0.05;
  seen += (c * 0.8 + 0.25) * (pow(look, 60.0) * 1.2 + pow(look, 8.0) * 0.2);
  seen += lit(id) * (c * 1.5 + 0.5);
  return mix(c, seen * warmth(), clear);
}

struct Hit { vec3 p; vec3 n; int kind; };

Hit trace(vec3 ro, vec3 rd) {
  Hit h = Hit(vec3(0.0), vec3(0.0, 0.0, -1.0), 0);
  float t = 1e3;
  if (rd.z > 0.0) { t = (back - ro.z) / rd.z; h.n = vec3(0.0, 0.0, -1.0); h.kind = 1; }
  if (rd.y < 0.0) {
    float f = (STEP - ro.y) / rd.y;
    if (f > 0.0 && f < t && ro.z + rd.z * f > stage) { t = f; h.n = vec3(0.0, 1.0, 0.0); h.kind = 2; }
    f = -ro.y / rd.y;
    if (f > 0.0 && f < t && ro.z + rd.z * f <= stage) { t = f; h.n = vec3(0.0, 1.0, 0.0); h.kind = 2; }
    if (ro.z < stage && rd.z > 0.0) {
      f = (stage - ro.z) / rd.z;
      float y = ro.y + rd.y * f;
      if (f > 0.0 && f < t && y > 0.0 && y < STEP) { t = f; h.n = vec3(0.0, 0.0, -1.0); h.kind = 4; }
    }
  }
  if (rd.x > 0.0) {
    float f = (side - ro.x) / rd.x;
    if (f < t) {
      vec3 p = ro + rd * f;
      if (p.z > near && p.z < near + WIDE && p.y > sill && p.y < sill + TALL) {
        t = (side + DEEP - ro.x) / rd.x;
        h.n = vec3(-1.0, 0.0, 0.0);
        h.kind = 5;
        float g = rd.z > 0.0 ? (near + WIDE - ro.z) / rd.z : (near - ro.z) / rd.z;
        if (g < t) { t = g; h.n = vec3(0.0, 0.0, -sign(rd.z)); h.kind = 6; }
        g = rd.y > 0.0 ? (sill + TALL - ro.y) / rd.y : (sill - ro.y) / rd.y;
        if (g < t) { t = g; h.n = vec3(0.0, -sign(rd.y), 0.0); h.kind = 6; }
      } else { t = f; h.n = vec3(-1.0, 0.0, 0.0); h.kind = 3; }
    }
  }
  vec4 m = nearChair(ro, rd) ? hitChair(ro, rd) : vec4(0.0, 0.0, 0.0, 1e4);
  if (m.w < t) {
    t = m.w;
    float k = cos(TURN), s = sin(TURN);
    h.n = vec3(k * m.x - s * m.z, m.y, s * m.x + k * m.z);
    h.kind = 7;
  }
  h.p = ro + rd * t;
  return h;
}

// Soft light that has been around the room already.
vec3 still(Hit h) {
  vec3 p = h.p;
  float corner = exp(-(side - p.x) * 0.9), end = exp(-(back - p.z) * 1.1);
  if (h.kind == 1) return wall * (1.0 - 0.13 * corner - 0.10 * exp(-(p.y - STEP) * 1.5));
  if (h.kind == 3) return wall * (0.83 - 0.12 * end - 0.08 * exp(-p.y * 1.4) + 0.03 * smoothstep(9.0, 3.0, p.z));
  if (h.kind == 6) return wall * (0.90 + 0.10 * smoothstep(side, side + DEEP, p.x)) * (h.n.y < 0.0 ? 0.84 : 1.0);
  if (h.kind == 4) return ground * (0.84 - 0.08 * exp(-p.y * 14.0));
  if (h.kind == 7) return wood * (0.8 + 0.9 * max(h.n.y, 0.0) + 0.5 * max(h.n.x, 0.0));
  vec3 g = ground * (1.0 - 0.10 * corner - 0.12 * exp(-(back - p.z) * 1.3));
  if (p.z < stage) g *= 1.0 - 0.16 * exp(-(stage - p.z) * 3.2);
  else {
    vec3 q = toChair(p);
    float under = length(max(abs(q.xz) - 0.17, 0.0));
    g *= 1.0 - 0.34 * exp(-under * under * 42.0);
  }
  return g;
}

vec3 shade(Hit h, vec3 rd, int rays) {
  vec3 c = still(h);
  if (h.kind == 5) c = glassSeen(h.p, rd);
  else {
    float dark;
    vec4 l = sunlight(h.p + h.n * 0.002, h.n, rays, dark);
    c *= 1.0 - 0.62 * dark;
    l.rgb *= warmth();
    if (h.kind == 7) c += l.rgb * 0.34 * max(dot(h.n, sun), 0.0);
    else c = paint(c, l, h.kind == 6 ? 0.88 : 0.96);
  }
  return c;
}

// The far corner of the lit patch tints the air around it.
vec3 spill(vec3 p) {
  vec3 mid = vec3(side, sill + TALL * 0.5, near + WIDE * 0.5);
  float reach = 1e5;
  if (sun.y > 0.0) reach = mid.y / sun.y;
  if (sun.z < 0.0) reach = min(reach, (back - mid.z) / -sun.z);
  vec3 q = mid - sun * reach;
  float d = length((p - q) * vec3(0.7, 1.0, 1.0));
  return textureLod(light, vec2(0.5 + clamp((q.z - p.z) * 0.1, -0.3, 0.3), 0.5 - clamp((p.y - q.y) * 0.12, -0.35, 0.35)), 7.0).rgb
    * exp(-d * d * 0.045);
}

void main() {
  vec2 at = vec2(gl_FragCoord.x / ratio, size.y - gl_FragCoord.y / ratio);
  vec3 ro = vec3(0.0, stand, 0.0);
  vec3 rd = normalize(vec3((at.x - eye.x) / zoom, -(at.y - eye.y) / zoom, 1.0));
  Hit first = trace(ro, rd), h = first;
  vec3 c = vec3(0.0);
  float gloss = 0.0;
  // Once for what we see and, on the polished floor, once more for what it mirrors.
  int turns = h.kind == 2 ? 2 : 1;
  for (int turn = 0; turn < turns; turn++) {
    vec3 seen = shade(h, rd, turn == 0 ? 16 : 5);
    if (turn == 0) {
      c = seen;
      gloss = 0.08 + 0.4 * pow(1.0 - abs(rd.y), 4.0);
      rd = reflect(rd, vec3(0.0, 1.0, 0.0));
      h = trace(h.p + vec3(0.0, 0.003, 0.0), rd);
    } else c = mix(c, c * (0.12 + seen), gloss);
  }
  if (first.kind != 5 && first.kind != 7) c *= mix(vec3(1.0), 0.55 + spill(first.p), 0.10);
  c = clamp(c, 0.0, 1.0);
  c = mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c));
  color = vec4(c + (hash(gl_FragCoord.xy * 0.37) - 0.5) / 255.0, 1.0);
}`});var je={};Ae(je,{Room:()=>Ce});var Ye,Ce,ea=H(()=>{Y();ee();Qe();he();Ye=()=>new Promise(a=>setTimeout(a,24)),Ce=class{constructor(e){this.setup=e;L(this,"gl");L(this,"program");L(this,"at");L(this,"glow",new Float32Array(128));L(this,"bytes",new Uint8Array(128));L(this,"hour");L(this,"goal");L(this,"speed",0);L(this,"frame",0);L(this,"before",0);L(this,"slow",0);L(this,"quality",1);L(this,"ready",!1);L(this,"closed",!1);L(this,"seen",!0);L(this,"watch");L(this,"sight");L(this,"size",[0,0]);L(this,"view");L(this,"lost",e=>{e?.preventDefault(),!this.closed&&(this.close(),this.setup.onLost())});L(this,"wake",()=>{this.frame||!this.ready||this.closed||!this.seen||document.hidden||(this.before=0,this.frame=requestAnimationFrame(this.tick))});L(this,"tick",e=>{if(this.frame=0,this.closed||!this.seen||document.hidden)return;let t=this.before?e-this.before:16;this.before=e;let r=Math.min(.04,t/1e3);this.slow=t>30?this.slow+1:Math.max(0,this.slow-.25),this.slow>5&&this.quality>.36&&(this.quality*=.75,this.slow=0);let o=!1,l=this.goal-this.hour;if(this.setup.calm)this.hour=this.goal;else if(Math.abs(l)>8e-4||Math.abs(this.speed)>.002){for(let n=0;n<4;n++){let c=(this.goal-this.hour)*9*9-18*this.speed;this.speed+=c*r/4,this.hour+=this.speed*r/4}o=!0}else this.hour=this.goal,this.speed=0;for(let u=0;u<128;u++)this.glow[u]&&(this.glow[u]*=Math.exp(-r*2.1),this.glow[u]<.006?this.glow[u]=0:o=!0);this.setup.onHour(this.hour),this.draw(o?this.sharp()*this.quality:this.sharp()),o&&(this.frame=requestAnimationFrame(this.tick))});let{canvas:t,hour:r}=e,o=t.getContext("webgl2",{alpha:!1,antialias:!1});if(!o)throw new Error("no WebGL");this.gl=o,this.hour=this.goal=r,this.program=o.createProgram();for(let[u,n]of[[o.VERTEX_SHADER,Je],[o.FRAGMENT_SHADER,$e]]){let c=o.createShader(u);o.shaderSource(c,n),o.compileShader(c),o.attachShader(this.program,c)}o.linkProgram(this.program);let l=new Map;this.at=u=>(l.has(u)||l.set(u,o.getUniformLocation(this.program,u)),l.get(u)??null),this.view=q(t.clientWidth,t.clientHeight),this.watch=new ResizeObserver(()=>this.wake()),this.watch.observe(t),this.sight=new IntersectionObserver(([u])=>{this.seen=u.isIntersecting,this.seen&&this.wake()}),this.sight.observe(t),t.addEventListener("webglcontextlost",this.lost),document.addEventListener("visibilitychange",this.wake),this.start()}async start(){let{gl:e,program:t}=this,r=e.getExtension("KHR_parallel_shader_compile");if(r)for(;!e.isContextLost()&&!e.getProgramParameter(t,r.COMPLETION_STATUS_KHR);)await Ye();if(this.closed)return;if(!e.getProgramParameter(t,e.LINK_STATUS))return this.lost();e.useProgram(t);let o=getComputedStyle(this.setup.canvas),l=document.createElement("canvas").getContext("2d",{willReadFrequently:!0}),u=C=>l?(l.fillStyle=o.getPropertyValue(C).trim(),l.fillRect(0,0,1,1),[...l.getImageData(0,0,1,1).data].slice(0,3).map(p=>p/255<=.04045?p/255/12.92:((p/255+.055)/1.055)**2.4)):[1,1,1];e.uniform3fv(this.at("wall"),u("--hero-bg")),e.uniform3fv(this.at("ground"),u("--hero-floor")),e.uniform3fv(this.at("wood"),u("--hero-fg")),e.uniform3fv(this.at("lead"),u("--hero-lead"));let n=(C,p,S,A=S)=>{e.activeTexture(e.TEXTURE0+C),e.bindTexture(e.TEXTURE_2D,e.createTexture());for(let oe of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D,oe,e.CLAMP_TO_EDGE);e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,S),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,A),e.uniform1i(this.at(p),C)},c=(C,p)=>{let S=ze(C,p);e.texImage2D(e.TEXTURE_2D,0,e.SRGB8_ALPHA8,e.RGBA,e.UNSIGNED_BYTE,S),e.generateMipmap(e.TEXTURE_2D)};n(0,"window",e.LINEAR,e.LINEAR_MIPMAP_LINEAR),c(1024,o.getPropertyValue("--hero-lead").trim()),n(3,"light",e.LINEAR,e.LINEAR_MIPMAP_LINEAR),c(512),n(1,"map",e.NEAREST),e.pixelStorei(e.UNPACK_ALIGNMENT,1);let m=We(300,460);e.texImage2D(e.TEXTURE_2D,0,e.R8,300,460,0,e.RED,e.UNSIGNED_BYTE,m),n(2,"glow",e.NEAREST),e.texImage2D(e.TEXTURE_2D,0,e.R8,128,1,0,e.RED,e.UNSIGNED_BYTE,this.bytes),this.ready=!0,this.draw(this.sharp()),await this.drawn();let k=performance.now();if(this.draw(this.sharp()),await this.drawn(),this.closed||e.isContextLost())return;let I=performance.now()-k;if(I>1200)return this.lost();this.quality=I>260?.4:I>90?.65:1,this.setup.onReady(),this.wake()}async drawn(){let{gl:e}=this,t=e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0);for(e.flush();t&&!e.isContextLost()&&e.getSyncParameter(t,e.SYNC_STATUS)!==e.SIGNALED;)await Ye()}sharp(){return Math.min(2,Math.max(1.5,devicePixelRatio))}draw(e){let{gl:t}=this,{canvas:r}=this.setup,[o,l]=[r.clientWidth,r.clientHeight];if(!o||!l)return;let[u,n]=[Math.round(o*e),Math.round(l*e)];(r.width!==u||r.height!==n)&&(r.width=u,r.height=n),(this.size[0]!==o||this.size[1]!==l)&&(this.size=[o,l],this.view=q(o,l));let c=this.view;t.viewport(0,0,u,n),t.uniform2f(this.at("size"),o,l),t.uniform1f(this.at("ratio"),u/o),t.uniform1f(this.at("zoom"),c.zoom),t.uniform2fv(this.at("eye"),c.eye);for(let m of["stand","side","back","near","sill","stage"])t.uniform1f(this.at(m),c[m]);t.uniform2fv(this.at("chair"),c.chair),t.uniform3fv(this.at("sun"),He(this.hour));for(let m=0;m<128;m++)this.bytes[m]=Math.min(1,this.glow[m])*255;t.activeTexture(t.TEXTURE2),t.texSubImage2D(t.TEXTURE_2D,0,0,0,128,1,t.RED,t.UNSIGNED_BYTE,this.bytes),t.drawArrays(t.TRIANGLES,0,3)}setHour(e){this.goal=e,this.wake()}touch(e,t=1){this.glow[e]=Math.max(this.glow[e],t),this.wake()}close(){this.closed=!0,cancelAnimationFrame(this.frame),this.watch.disconnect(),this.sight.disconnect(),this.setup.canvas.removeEventListener("webglcontextlost",this.lost),document.removeEventListener("visibilitychange",this.wake)}}});var i=window.React,d=i,v=i.useState,b=i.useRef,ne=i.useEffect,ve=i.useCallback,qa=i.useMemo,Ua=i.useLayoutEffect,Oa=i.useContext,Ha=i.createContext,_a=i.memo,Ea=i.useId,Ga=i.Fragment,za=i.useReducer,Wa=i.useImperativeHandle,J=i.forwardRef,Va=i.useSyncExternalStore,Na=i.useTransition,Xa=i.useDeferredValue,Ka=i.useDebugValue,_=i.createElement,Za=i.cloneElement,Ja=i.isValidElement,$a=i.Children,Qa=i.StrictMode,Ya=i.Suspense,ja=i.Profiler,et=i.startTransition,at=i.version,tt=i.Component,ot=i.PureComponent,ut=i.lazy;var ye=window.ReactDOM,Me=ye.createRoot,lt=ye.hydrateRoot;var K={};Ae(K,{default:()=>X});var De={};function Be(a){return String(a).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function ca(a){return a.replace(/_/g," ")}function Fe(a,e){e=e||{};let t=ca(a),r="cf-f-"+Be(t),o='"'+t+'", sans-serif',l="";if(e.variable&&(l="cf-v-"+Be(e.variable.replace(/^--/,"")),!De[l]&&typeof document<"u")){De[l]=1;let u=document.createElement("style");u.textContent="."+l+"{"+e.variable+":"+o+";}",document.head.appendChild(u)}return{className:r,variable:l,style:{fontFamily:o}}}var Te=a=>Fe("Imbue",a);var Re=a=>Fe("Albert_Sans",a);var qe=a=>a.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),pa=a=>a.replace(/^([A-Z])|[\s-_]+(\w)/g,(e,t,r)=>r?r.toUpperCase():t.toLowerCase()),ce=a=>{let e=pa(a);return e.charAt(0).toUpperCase()+e.slice(1)},$=(...a)=>a.filter((e,t,r)=>!!e&&e.trim()!==""&&r.indexOf(e)===t).join(" ").trim();var Ue={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var Oe=J(({color:a="currentColor",size:e=24,strokeWidth:t=2,absoluteStrokeWidth:r,className:o="",children:l,iconNode:u,...n},c)=>_("svg",{ref:c,...Ue,width:e,height:e,stroke:a,strokeWidth:r?Number(t)*24/Number(e):t,className:$("lucide",o),...n},[...u.map(([m,k])=>_(m,k)),...Array.isArray(l)?l:[l]]));var y=(a,e)=>{let t=J(({className:r,...o},l)=>_(Oe,{ref:l,iconNode:e,className:$(`lucide-${qe(ce(a))}`,`lucide-${a}`,r),...o}));return t.displayName=ce(a),t};var ma=[["path",{d:"M5 12h14",key:"1ays0h"}]],E=y("minus",ma);var La=[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"M12 5v14",key:"s699le"}]],G=y("plus",La);var xa=[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",key:"uqj9uw"}],["path",{d:"M16 9a5 5 0 0 1 0 6",key:"1q6k2b"}],["path",{d:"M19.364 18.364a9 9 0 0 0 0-12.728",key:"ijwkga"}]],z=y("volume-2",xa);var Ia=[["path",{d:"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",key:"uqj9uw"}],["line",{x1:"22",x2:"16",y1:"9",y2:"15",key:"1ewh16"}],["line",{x1:"16",x2:"22",y1:"9",y2:"15",key:"5ykzw1"}]],W=y("volume-x",Ia);Y();var ha=[0,2,4,7,9];function _e(){let a=null,e=null;return{on(){if(a??(a=new AudioContext),a.resume(),e)return;e=a.createDelay(1),e.delayTime.value=.19;let t=a.createGain();t.gain.value=.42;let r=a.createBiquadFilter();r.type="lowpass",r.frequency.value=1500,e.connect(r).connect(t).connect(e),r.connect(a.destination)},off:()=>a?.suspend(),play(t,r){if(a?.state!=="running"||!e)return;let o=a.currentTime,l=r*1.6+t*.5,u=Math.round(l),c=146.83*2**((ha[u%5]+12*Math.floor(u/5))/12),m=a.createGain();m.connect(a.destination),m.connect(e);for(let[k,I,C]of[[1,.13,2.4],[2,.035,1.5],[3.01,.012,.7]]){let p=a.createOscillator(),S=a.createGain();p.frequency.value=c*k,S.gain.setValueAtTime(0,o),S.gain.linearRampToValueAtTime(I,o+.035),S.gain.exponentialRampToValueAtTime(1e-4,o+C),p.connect(S).connect(m),p.start(o),p.stop(o+C)}},stop:()=>a?.close()}}ee();var x={root:"e",hidden:"f",layer:"d",window:"a",light:"s",nav:"i",words:"t",bill:"r",concert:"l",brand:"h",sound:"g",book:"o",buy:"c",held:"u",change:"v",arc:"n",sun:"p",path:"m"};Y();var ba=57,ae=a=>(a-10.5)/(20.5-10.5)*100,Ie=a=>100-pe(a)/ba*100,Aa=Array.from({length:61},(a,e)=>10.5+(20.5-10.5)*e/60).map((a,e)=>`${e?"L":"M"}${ae(a).toFixed(2)} ${Ie(a).toFixed(2)}`).join(""),va=Array.from({length:21},(a,e)=>10.5+(20.5-10.5)*e/20),ya=`@keyframes fennel-sun{${va.map((a,e)=>`${e*5}%{left:${ae(a).toFixed(2)}%;top:${Ie(a).toFixed(2)}%}`).join("")}}`;function Ve({ref:a,hour:e,now:t,go:r,start:o}){return d.createElement("div",{ref:a,className:x.path,style:{"--from":10.5,"--span":20.5-10.5,"--at":o}},d.createElement("style",null,ya),d.createElement("div",{className:x.arc},d.createElement("svg",{viewBox:"0 0 100 100",preserveAspectRatio:"none","aria-hidden":"true"},d.createElement("path",{d:Aa})),M.map(l=>d.createElement("i",{key:l.time,style:{left:`${ae(l.hour)}%`,top:`${Ie(l.hour)}%`}})),d.createElement("input",{type:"range",min:10.5,max:20.5,step:.05,value:e,onChange:l=>r(Number(l.target.value)),"aria-label":"The sun","aria-valuetext":`${V(e)}, ${M[t].title}`}),d.createElement("span",{className:x.sun,style:{animationName:"fennel-sun"},"aria-hidden":"true"},d.createElement("output",null,V(o)))),d.createElement("ul",null,M.map((l,u)=>d.createElement("li",{key:l.time,style:{left:`${ae(l.hour)}%`}},d.createElement("button",{type:"button",onClick:()=>r(l.hour),"aria-current":u===t?"time":void 0,"aria-label":`${l.time}, ${l.title}`},l.time)))))}he();var U=19.5,Da=[["./pictures/11.webp","./pictures/11-tall.webp"],["./pictures/14.webp","./pictures/14-tall.webp"],["./pictures/17.webp","./pictures/17-tall.webp"],["./pictures/19.webp","./pictures/19-tall.webp"]],Ba=["Programme","The hall","Visit"];function aa(){let a=b(null),e=b(null),t=b(null),r=b(null),o=b(null),[l,u]=v(!1),[n,c]=v(U),[m,k]=v(!1),[I,C]=v(2),[p,S]=v({}),[A,oe]=v([]),[ue,ua]=v([Q(U)]),[ra,la]=v(""),re=b(()=>{}),P=Q(n),F=M[P],le=ve(s=>{let f=o.current;if(!f)return;f.style.setProperty("--at",`${s}`);let h=f.querySelector("output");h&&(h.textContent=V(s))},[]);ne(()=>{let s=e.current;if(!s)return;let f=!1,h=[],g=matchMedia("(prefers-reduced-motion: reduce)").matches;return Promise.resolve().then(()=>(ea(),je)).then(({Room:D})=>{if(!f)try{t.current=new D({canvas:s,hour:U,calm:g,onHour:le,onLost:()=>{t.current=null,u(!1)},onReady:()=>{u(!0),!g&&(h=[setTimeout(()=>t.current?.setHour(U-.9),700),setTimeout(()=>t.current?.setHour(U),1500)])}})}catch{}}),re.current=()=>h.splice(0).forEach(clearTimeout),()=>{f=!0,re.current(),t.current?.close(),t.current=null,r.current?.stop(),r.current=null}},[le]),ne(()=>{let s=a.current;if(!s)return;let f=new ResizeObserver(()=>oe(Ze(q(s.clientWidth,s.clientHeight))));return f.observe(s),()=>f.disconnect()},[]);let Se=s=>{re.current();let f=Math.min(20.5,Math.max(10.5,s));c(f);let h=Q(f);!l&&!ue.includes(h)&&ua([...ue,h]),t.current?t.current.setHour(f):le(f)},Z=b(null),O=b(-1),de=(s,f,h=1)=>{let g=xe(s,f);return g.id===O.current||(O.current=g.id,t.current?.touch(g.id,h),h===1&&r.current?.play(g.reed,g.step)),g},we=s=>{let f=s.currentTarget.getBoundingClientRect();return Ke(q(f.width,f.height),s.clientX-f.left,s.clientY-f.top)},da=s=>{if(s.button)return;s.currentTarget.setPointerCapture(s.pointerId);let f=we(s);f?(O.current=-1,Z.current="glass",de(...f)):Z.current={x:s.clientX,hour:n}},sa=s=>{let f=Z.current;if(f&&f!=="glass"){let g=10/Math.max(520,s.currentTarget.clientWidth*.75);return Se(f.hour+(s.clientX-f.x)*g)}let h=we(s);s.pointerType==="mouse"&&(s.currentTarget.dataset.over=h?"glass":"room"),h?de(...h,f?1:.3):O.current=-1},ke=()=>{Z.current=null},Pe=b([.55,.6]),fa=s=>{let f={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[s.key],h=s.key==="Enter"||s.key===" ";if(!f&&!h)return;s.preventDefault();let[g,D]=Pe.current;if(f){if(g+=f[0]/6,D+=f[1]/8,g<0||g>1||D<0||D>1)return;Pe.current=[g,D]}O.current=-1;let ie=de(g,D);la(`${ie.name}, reed ${ie.reed+1}, pane ${ie.step+1}`)},ia=()=>{r.current??(r.current=_e()),m?r.current.off():r.current.on(),k(!m)},se=A.map(s=>s[0]),fe=A.map(s=>s[1]),T=A.length&&{left:Math.min(...se),top:Math.min(...fe),width:Math.max(...se)-Math.min(...se),height:Math.max(...fe)-Math.min(...fe)};return d.createElement(d.Fragment,null,d.createElement("div",{ref:a,className:x.layer,onPointerDown:da,onPointerMove:sa,onPointerUp:ke,onPointerCancel:ke},T&&d.createElement("button",{type:"button",className:x.window,style:T,onKeyDown:fa,"aria-label":"The window. Arrow keys move from pane to pane and light them, Enter plays one again."},d.createElement("svg",{viewBox:`${T.left} ${T.top} ${T.width} ${T.height}`,"aria-hidden":"true"},d.createElement("polygon",{points:A.map(s=>s.join()).join(" ")})))),d.createElement("header",{className:x.nav},d.createElement("a",{href:"#top",className:x.brand},"Fennel Hall"),d.createElement("nav",{"aria-label":"Main"},Ba.map(s=>d.createElement("a",{key:s,href:`#${s.toLowerCase().replace(" ","-")}`},s))),d.createElement("button",{type:"button",className:x.sound,onClick:ia,"aria-pressed":m},m?d.createElement(z,{"aria-hidden":"true"}):d.createElement(W,{"aria-hidden":"true"}),d.createElement("span",null,"Sound"))),d.createElement("div",{className:x.words},d.createElement("h1",null,"Concerts ",d.createElement("span",null,"by daylight")),d.createElement("p",null,"One window and no lamps, so the sun sets the programme. Drag it across the day and see what comes with the light.")),d.createElement("section",{className:x.bill,"aria-label":"Concerts today"},d.createElement("div",{className:x.concert,key:P},d.createElement("h2",null,F.title),d.createElement("p",null,F.music,d.createElement("br",null),F.time,", \xA3",F.price," a seat"),p[P]?d.createElement("p",{className:x.held,role:"status"},p[P]," ",p[P]===1?"seat is":"seats are"," yours. Pay \xA3",p[P]*F.price," at the door."," ",d.createElement("button",{type:"button",className:x.change,onClick:()=>S({...p,[P]:0})},"Change")):d.createElement("div",{className:x.book},d.createElement("fieldset",null,d.createElement("legend",{className:x.hidden},"Seats"),d.createElement("button",{type:"button","aria-label":"One seat less",disabled:I===1,onClick:()=>C(I-1)},d.createElement(E,{"aria-hidden":"true"})),d.createElement("span",{"aria-live":"polite"},I,d.createElement("span",{className:x.hidden}," ",I===1?"seat":"seats")),d.createElement("button",{type:"button","aria-label":"One seat more",disabled:I===8,onClick:()=>C(I+1)},d.createElement(G,{"aria-hidden":"true"}))),d.createElement("button",{type:"button",className:x.buy,onClick:()=>S({...p,[P]:I})},"Book, \xA3",I*F.price))),d.createElement(Ve,{ref:o,hour:n,now:P,go:Se,start:U})),d.createElement("div",{className:x.light,"aria-hidden":"true"},Da.map(([s,f],h)=>ue.includes(h)&&d.createElement("picture",{key:s},d.createElement("source",{media:"(max-width: 699px)",srcSet:f}),d.createElement("img",{src:s,alt:"","data-on":h===P||void 0}))),d.createElement("canvas",{ref:e,"data-live":l||void 0})),d.createElement("p",{className:x.hidden,role:"status"},ra))}var Fa=Te({subsets:["latin"],axes:["opsz"],variable:"--font-hall-display"}),Ta=Re({subsets:["latin"],variable:"--font-hall-body"});function X(){return d.createElement("main",{className:`${x.root} ${Fa.variable} ${Ta.variable}`},d.createElement(aa,null))}var ge=a=>typeof a=="function"||a&&typeof a=="object"&&a.$$typeof,ta=void 0,oa=ge(X)?X:ge(ta)?ta:Object.values(K).find(ge),te=document.getElementById("root");te&&oa?Me(te).render(d.createElement(oa)):te&&(te.textContent="Template failed to load.");})();
