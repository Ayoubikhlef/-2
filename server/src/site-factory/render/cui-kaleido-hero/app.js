(()=>{var oe=Object.defineProperty;var Te=(d,t,e)=>t in d?oe(d,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):d[t]=e;var K=(d,t)=>()=>(d&&(t=d(d=0)),t);var re=(d,t)=>{for(var e in t)oe(d,e,{get:t[e],enumerable:!0})};var p=(d,t,e)=>Te(d,typeof t!="symbol"?t+"":t,e);function Ee(d){let t=d;return()=>{t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Ge(){let d=Ee(188),t=[];for(let e=0;e<25;e++)t.push(["cut",e%5]);for(let e=0;e<8;e++)t.push(["lens",(e*2+1)%5]);for(let e=0;e<7;e++)t.push(["rod",(e*3+1)%5]);for(let e=0;e<9;e++)t.push(["bead",0]);for(let e=t.length-1;e>0;e--){let a=Math.floor(d()*(e+1));[t[e],t[a]]=[t[a],t[e]]}return t.map(([e,a],o)=>{let r=e==="cut"?.17+d()*.11:e==="lens"?.075+d()*.06:e==="rod"?.16+d()*.08:.04+d()*.035,l=3+Math.floor(d()*3.4),c=[],u=d()*Math.PI;for(let L=0;L<l;L++){let I=u+(L+(d()-.5)*.45)/l*Math.PI*2,C=r*(l===3?.5:.66)*(.86+d()*.28);c.push([Math.cos(I),Math.sin(I),C])}let s=o*2.39996,f=.86*Math.sqrt((o+.5)/t.length);return{kind:e,hue:a,size:r,room:e==="cut"?r*.66:e==="rod"?r*.5:r*.95,edges:c,x:f*Math.cos(s),y:f*Math.sin(s),vx:0,vy:0,angle:d()*6.283,spin:0}})}var J,xe,Q,j,ze,me,Le,F,q,z=K(()=>{J=["vermilion","turquoise","saffron","pink","ink"],xe=[3,5,6],Q=.24,j=1.02;ze=3.4,me=3.2,Le=4.2,F=1/120,q=class{constructor(t){p(this,"pieces");p(this,"turn",0);p(this,"idle",0);this.pieces=t?t.pieces.map(e=>({...e})):Ge(),t&&(this.turn=t.turn)}get resting(){return this.idle>Le}step(t=0){let e=F;this.turn+=t;let a=t/e,{pieces:o}=this;this.idle=Math.abs(a)>.015?0:this.idle+e;let r=Math.min(1,Math.max(0,(this.idle-1.8)/(Le-1.8))),l=1-r*r*(3-2*r),c=o.map(u=>[u.x,u.y]);for(let u of o){let[s,f]=[-a*u.y*.85,a*u.x*.85],L=u.kind==="bead"?.75:u.kind==="rod"?1.15:1;u.vx+=(s-u.vx)*me*e,u.vy+=(f-u.vy)*me*e-ze*L*e,u.spin+=(a*.85-u.spin)*2.4*e,u.x+=u.vx*e*l,u.y+=u.vy*e*l}for(let u=0;u<5;u++){for(let s=0;s<o.length;s++){let f=o[s];for(let L=s+1;L<o.length;L++){let I=o[L],C=I.x-f.x,S=I.y-f.y,D=f.room+I.room,M=C*C+S*S;if(M>=D*D||M<1e-9)continue;let w=Math.sqrt(M),b=f.room*f.room,v=I.room*I.room,g=(D-w)*.55*l/(w*(b+v));if(f.x-=C*g*v,f.y-=S*g*v,I.x+=C*g*b,I.y+=S*g*b,u)continue;let _=((I.vx-f.vx)*-S+(I.vy-f.vy)*C)/w;f.spin+=_*.05/f.room,I.spin+=_*.05/I.room}}for(let s of o){let f=Math.hypot(s.x,s.y),L=1-s.room*.86;if(f<=L||(s.x*=L/f,s.y*=L/f,u))continue;let I=(s.vx*-s.y+s.vy*s.x)/f-a*f;s.spin+=(I/s.room*.4+a-s.spin)*.06}}o.forEach((u,s)=>{u.vx=(u.x-c[s][0])/e*l,u.vy=(u.y-c[s][1])/e*l,u.spin*=.995*(.9+.1*l),u.angle+=u.spin*e})}settle(t=8){for(let e=0;e<t/F&&!this.resting;e++)this.step();return this}worth(t){let e=[0,0,0,0,0],a=0,o=Math.tan(Math.PI/(2*t));for(let u of this.pieces){let s=Q-u.y,f=Math.abs(u.x)-Math.max(0,s)*o,L=Math.min(1,Math.max(0,(u.room-f)/(2*u.room)));if(s<-u.room||s>j+u.room||u.kind==="bead")continue;let I=u.room*u.room*L;e[u.hue]+=I,s<.45&&(a+=I)}let r=e.reduce((u,s)=>u+s,0)||1;return e.map(u=>u/r).reduce((u,s)=>u-(s?s*Math.log(s):0),0)+Math.min(.05,a)*14}}});var Ie,Ce,ge,We,Xe,he,Ne,Ke,Ze,Je,Qe,je,V,Se=K(()=>{z();Ie=`#version 300 es
in vec2 at;
out vec2 p;
uniform vec2 place;
uniform vec2 turn;
uniform float size;
void main() {
  p = at * size * 1.06;
  vec2 q = vec2(p.x * turn.x - p.y * turn.y, p.x * turn.y + p.y * turn.x);
  gl_Position = vec4((q + place) / 1.02, 0.0, 1.0);
}`,Ce=`
uniform int kind;
uniform vec3 edges[6];
uniform int count;
uniform float size;
vec3 shape(vec2 p) {
  if (kind == 1 || kind == 3) return vec3(length(p) - size, normalize(p + 1e-6));
  if (kind == 2) {
    vec2 q = vec2(max(abs(p.x) - size * 0.82, 0.0) * sign(p.x), p.y);
    return vec3(length(q) - size * 0.2, normalize(q + 1e-6));
  }
  float far = -9.0; float next = -9.0; vec2 n = vec2(0.0), m = vec2(0.0);
  for (int i = 0; i < count; i++) {
    float d = dot(p, edges[i].xy) - edges[i].z;
    if (d > far) { next = far; m = n; far = d; n = edges[i].xy; }
    else if (d > next) { next = d; m = edges[i].xy; }
  }
  // Corners are a little round, as if ground on a wheel.
  float r = size * 0.1;
  float h = max(r - abs(far - next), 0.0) / r;
  return vec3(far + h * h * r * 0.25, normalize(mix(n, m, h * 0.5)));
}`,ge=`
uniform vec3 glass;
uniform vec3 glow;
uniform vec2 grain;
vec3 body(vec2 p) {
  vec2 q = p / size;
  float t = smoothstep(-0.85, 0.95, dot(q, grain));
  vec3 c = mix(glass, glow, t);
  float side = dot(q, vec2(-grain.y, grain.x));
  float streak = sin(side * 7.0 + sin(dot(q, grain) * 2.6) * 1.3) * 0.6 + sin(side * 17.0 + 1.7) * 0.25;
  return c * (1.0 + 0.16 * streak);
}`,We=`#version 300 es
precision highp float;
in vec2 p;
out vec4 color;
uniform float add;
${Ce}
${ge}
void main() {
  float d = shape(p).x;
  float w = fwidth(d);
  float a = (1.0 - smoothstep(-w, w, d)) * (kind == 3 ? 0.0 : 1.0);
  // Half of the light takes the colour of what lies behind, half is the piece's own glow, so
  // overlapping glass mixes and still never turns to mud.
  vec3 c = body(p);
  color = vec4(add > 0.5 ? c * 0.52 * a : mix(vec3(1.0), c * 0.62, a), 1.0);
}`,Xe=`#version 300 es
precision highp float;
in vec2 p;
out vec4 color;
uniform sampler2D under;
uniform vec2 turn;
uniform vec2 place;
uniform float pixels;
${Ce}
${ge}
vec3 seen(vec2 uv) { return max(texture(under, uv).rgb, 0.02); }
void main() {
  vec3 s = shape(p);
  float d = s.x;
  float w = fwidth(d);
  float inside = 1.0 - smoothstep(-w, w, d);
  if (inside <= 0.0) discard;
  float wide = kind == 0 ? size * 0.2 : kind == 1 ? size * 0.42 : kind == 2 ? size * 0.2 : size;
  float slope = clamp(1.0 + d / wide, 0.0, 1.0);
  vec2 n = vec2(s.y * turn.x - s.z * turn.y, s.y * turn.y + s.z * turn.x);
  vec2 uv = gl_FragCoord.xy / pixels;
  vec3 here = seen(uv);
  float push = kind == 3 ? -1.7 * slope * size : kind == 0 ? 0.16 * step(0.001, slope) + 0.1 * slope
    : (kind == 1 ? 0.5 : 0.7) * slope * slope * size;
  if (kind == 0) push *= size * 1.5;
  // Red bends less than blue.
  vec3 far = vec3(seen(uv + n * push * 0.46).r, seen(uv + n * push * 0.49).g, seen(uv + n * push * 0.53).b);
  if (kind != 3) far = body(p) * (0.42 + 0.72 * far);
  float lit = dot(n, normalize(vec2(-0.5, 0.86)));
  float edge = kind == 0 ? smoothstep(0.0, 0.03, slope) : slope * slope;
  float shine = 1.0 + edge * (lit > 0.0 ? lit * 0.85 : lit * 0.5);
  // A thin bright line where the edge meets the face.
  if (kind == 0) shine += 0.35 * exp(-pow((d + wide) / (size * 0.013), 2.0)) * (0.6 + 0.4 * lit);
  if (kind == 3) shine = mix(1.12, 0.5, pow(slope, 7.0));
  vec3 more = mix(vec3(1.0), min(far / here, 3.0), kind == 0 ? edge * 0.85 : edge) * shine;
  // The lamp on the edges that face it, and in the round ones.
  if (kind == 0) more += (1.0 / here) * smoothstep(0.05, 0.4, slope) * pow(max(lit, 0.0), 5.0) * 0.4;
  vec2 lamp = (n * length(p) - vec2(-0.3, 0.42) * size) / size;
  if (kind == 1 || kind == 3) more += (1.0 / here) * exp(-dot(lamp, lamp) * (kind == 3 ? 38.0 : 60.0)) * 0.85;
  if (kind == 2) more += (1.0 / here) * exp(-pow((d + size * 0.12) / (size * 0.022), 2.0)) * max(lit, 0.0) * 0.55;
  color = vec4(mix(vec3(1.0), more, inside), 1.0);
}`,he=`#version 300 es
in vec2 at;
out vec2 p;
void main() { p = at; gl_Position = vec4(at, 0.0, 1.0); }`,Ne=`#version 300 es
precision highp float;
in vec2 p;
out vec4 color;
uniform sampler2D under;
uniform bool copy;
void main() {
  if (copy) { color = texture(under, p * 0.5 + 0.5); return; }
  float g = smoothstep(1.3, 0.0, length(p - vec2(-0.1, 0.35)));
  color = vec4(mix(vec3(0.80, 0.86, 0.97), vec3(1.0, 0.99, 0.97), g), 1.0);
}`,Ke=`#version 300 es
precision highp float;
in vec2 p;
out vec4 color;
uniform sampler2D under;
uniform float mirrors;
uniform float apex;
uniform float deep;
uniform float reach;
uniform float pixels;
void main() {
  float r = length(p);
  float w = 2.0 / pixels;
  float round = 1.0 - smoothstep(1.0 - w * 1.5, 1.0, r);
  if (round <= 0.0) { color = vec4(0.0); return; }
  float half_ = 1.5707963 / mirrors;
  float a = atan(p.x, -p.y) + half_;
  float fan = 2.0 * half_;
  float leaf = floor(a / fan);
  float inFan = a - leaf * fan;
  if (mod(leaf, 2.0) > 0.5) inFan = fan - inFan;
  float bounces = min(abs(leaf), 2.0 * mirrors - abs(leaf));
  // A hair inside the mirrors, so no ray runs along one.
  float t = (inFan - half_) * 0.9994;
  // x across the wedge, y down from where the mirrors meet.
  vec2 at = vec2(0.0), dir = vec2(sin(t), cos(t));
  float left = r * reach;
  vec2 n1 = vec2(cos(half_), -sin(half_)), n2 = vec2(-cos(half_), -sin(half_));
  float hit = (deep - at.y) / max(dir.y, 1e-4);
  for (int i = 0; i < 10; i++) {
    if (hit >= left) break;
    at += dir * hit; left -= hit; bounces += 1.0;
    if (at.y > deep - 1e-4) dir.y = -dir.y;
    else dir = reflect(dir, dot(at, n1) > dot(at, n2) ? n1 : n2);
    at += dir * 1e-4;
    hit = 9.0;
    if (dir.y > 0.0) hit = min(hit, (deep - at.y) / dir.y);
    float s1 = dot(dir, n1), s2 = dot(dir, n2);
    if (s1 > 0.0) hit = min(hit, max(-dot(at, n1) / s1, 0.0));
    if (s2 > 0.0) hit = min(hit, max(-dot(at, n2) / s2, 0.0));
  }
  at += dir * min(left, hit);
  vec2 q = vec2(at.x, apex - at.y);
  // Reflections break the derivatives, so the level is worked out by hand.
  float level = log2(max(1.0, float(textureSize(under, 0).x) * reach / (1.02 * pixels)));
  vec3 c = textureLod(under, q / 1.02 * 0.5 + 0.5, level).rgb;
  c *= pow(0.985, bounces);
  // The wall of the tube.
  c *= 1.0 - 0.32 * smoothstep(0.9, 1.0, r) * smoothstep(-0.9, 0.9, dot(p, vec2(0.45, -0.7)) + 0.3);
  c = c / (1.0 + max(max(c.r, max(c.g, c.b)) - 1.0, 0.0));
  color = vec4(pow(c, vec3(1.0 / 2.2)) * round, round);
}`,Ze=new Float32Array([-1,-1,1,-1,-1,1,1,1]),Je=["cut","lens","rod","bead"],Qe=1.36,je=[[2,.24],[4,.6],[2,0],[4,.3],[1,.55]],V=class{constructor(t,e){this.canvas=t;this.colors=e;p(this,"gl");p(this,"programs");p(this,"targets",[]);p(this,"side");p(this,"probe");let a=t.getContext("webgl2",{alpha:!0,premultipliedAlpha:!0,antialias:!1,preserveDrawingBuffer:!1});if(!a)throw new Error("no WebGL");this.gl=a;let o=document.createElement("canvas");o.width=o.height=40,this.probe=o.getContext("2d",{willReadFrequently:!0});let r=!!(a.getExtension("EXT_color_buffer_float")||a.getExtension("EXT_color_buffer_half_float"));a.getExtension("OES_texture_float_linear"),this.side=t.clientWidth*Math.min(2,devicePixelRatio)>900?2048:1024,a.bindVertexArray(a.createVertexArray()),a.bindBuffer(a.ARRAY_BUFFER,a.createBuffer()),a.bufferData(a.ARRAY_BUFFER,Ze,a.STATIC_DRAW),this.programs=[[Ie,We],[Ie,Xe],[he,Ne],[he,Ke]].map(([l,c])=>this.build(l,c)),a.enableVertexAttribArray(0),a.vertexAttribPointer(0,2,a.FLOAT,!1,0,0);for(let l=0;l<2;l++){let c=a.createTexture();a.bindTexture(a.TEXTURE_2D,c);let u=Math.log2(this.side)+1;a.texStorage2D(a.TEXTURE_2D,u,r?a.RGBA16F:a.RGBA8,this.side,this.side),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MIN_FILTER,a.LINEAR_MIPMAP_LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_MAG_FILTER,a.LINEAR),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE),a.texParameteri(a.TEXTURE_2D,a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE);let s=a.createFramebuffer();if(a.bindFramebuffer(a.FRAMEBUFFER,s),a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,c,0),a.checkFramebufferStatus(a.FRAMEBUFFER)!==a.FRAMEBUFFER_COMPLETE)throw new Error("no frame");this.targets.push({frame:s,texture:c})}}build(t,e){let{gl:a}=this,o=a.createProgram();for(let[l,c]of[[a.VERTEX_SHADER,t],[a.FRAGMENT_SHADER,e]]){let u=a.createShader(l);a.shaderSource(u,c),a.compileShader(u),a.attachShader(o,u)}if(a.bindAttribLocation(o,0,"at"),a.linkProgram(o),!a.getProgramParameter(o,a.LINK_STATUS))throw new Error(a.getProgramInfoLog(o)??"shader");let r=new Map;return{program:o,at:l=>(r.has(l)||r.set(l,a.getUniformLocation(o,l)),r.get(l)??null)}}pieces({program:t,at:e},a,o){let{gl:r}=this;r.useProgram(t),r.uniform1i(e("under"),0),r.uniform1f(e("pixels"),this.side);for(let l of a.pieces){r.uniform2f(e("place"),l.x,l.y),r.uniform2f(e("turn"),Math.cos(l.angle),Math.sin(l.angle)),r.uniform1f(e("size"),l.size),r.uniform1i(e("kind"),Je.indexOf(l.kind)),r.uniform1i(e("count"),l.edges.length),r.uniform3fv(e("edges[0]"),l.edges.flat()),r.uniform3fv(e("glass"),this.colors[l.hue]);let[c,u]=je[l.hue],s=this.colors[l.hue];r.uniform3fv(e("glow"),s.map((L,I)=>L+(this.colors[c][I]-L)*u));let f=l.edges[0];r.uniform2f(e("grain"),f[0],f[1]),r.uniform1f(e("add"),0),r.blendFunc(r.DST_COLOR,r.ZERO),r.drawArrays(r.TRIANGLE_STRIP,0,4),o&&(r.uniform1f(e("add"),1),r.blendFunc(r.ONE,r.ONE),r.drawArrays(r.TRIANGLE_STRIP,0,4))}}draw(t,e,a){let{gl:o,targets:r,side:l}=this,[c,u,s,f]=this.programs;o.activeTexture(o.TEXTURE0),o.viewport(0,0,l,l),o.bindFramebuffer(o.FRAMEBUFFER,r[0].frame),o.bindTexture(o.TEXTURE_2D,null),o.disable(o.BLEND),o.useProgram(s.program),o.uniform1i(s.at("copy"),0),o.drawArrays(o.TRIANGLE_STRIP,0,4),o.enable(o.BLEND),this.pieces(c,t,!0),o.bindFramebuffer(o.FRAMEBUFFER,r[1].frame),o.bindTexture(o.TEXTURE_2D,r[0].texture),o.generateMipmap(o.TEXTURE_2D),o.disable(o.BLEND),o.useProgram(s.program),o.uniform1i(s.at("copy"),1),o.drawArrays(o.TRIANGLE_STRIP,0,4),o.enable(o.BLEND),this.pieces(u,t,!1),(this.canvas.width!==a||this.canvas.height!==a)&&(this.canvas.width=a,this.canvas.height=a),o.bindFramebuffer(o.FRAMEBUFFER,null),o.viewport(0,0,a,a),o.bindTexture(o.TEXTURE_2D,r[1].texture),o.generateMipmap(o.TEXTURE_2D),o.disable(o.BLEND),o.useProgram(f.program),o.uniform1f(f.at("mirrors"),e),o.uniform1f(f.at("apex"),Q),o.uniform1f(f.at("deep"),j),o.uniform1f(f.at("reach"),Qe),o.uniform1f(f.at("pixels"),a),o.drawArrays(o.TRIANGLE_STRIP,0,4)}leading(){let{probe:t}=this;if(!t)return null;t.clearRect(0,0,40,40),t.drawImage(this.canvas,0,0,40,40);let{data:e}=t.getImageData(0,0,40,40),a=[0,0,0,0,0];for(let r=0;r<e.length;r+=4){let[l,c,u]=[e[r],e[r+1],e[r+2]],s=Math.max(l,c,u),f=s-Math.min(l,c,u);if(e[r+3]<200||f<70)continue;let L=s===l?((c-u)/f+6)%6:s===c?(u-l)/f+2:(l-c)/f+4;a[L<.5||L>5.75?0:L<1.4?2:L<3.3?1:L<4.4?4:3]++}let o=a.reduce((r,l)=>r+l,0)||1;return a.map(r=>r/o)}picture(t,e,a,o,r){return this.draw(t,e,a),new Promise(l=>this.canvas.toBlob(l,o,r))}close(){for(let t of this.targets)this.gl.deleteTexture(t.texture),this.gl.deleteFramebuffer(t.frame);for(let{program:t}of this.programs)this.gl.deleteProgram(t)}}});var we={};re(we,{Tube:()=>Y});var W,Y,ke=K(()=>{z();Se();W=Math.PI/180,Y=class{constructor(t){this.setup=t;p(this,"box",new q().settle());p(this,"scope");p(this,"speed",0);p(this,"goal",null);p(this,"held",!1);p(this,"from",0);p(this,"frame",0);p(this,"before",0);p(this,"spare",0);p(this,"seen",!0);p(this,"closed",!1);p(this,"since",0);p(this,"main");p(this,"slow",0);p(this,"quality",1);p(this,"shape");p(this,"sight");p(this,"lost",t=>{t.preventDefault(),this.setup.onLost()});p(this,"wake",()=>{this.frame||this.closed||!this.seen||document.hidden||this.setup.calm||(this.before=0,this.frame=requestAnimationFrame(this.tick))});p(this,"tick",t=>{if(this.frame=0,this.closed||!this.seen||document.hidden)return;let e=this.before?t-this.before:16;for(this.before=t,this.slow=e>30?this.slow+1:Math.max(0,this.slow-.25),this.slow>5&&this.quality>.45&&(this.quality*=.75,this.slow=0),this.spare=Math.min(.05,this.spare+e/1e3);this.spare>=F;)this.spare-=F,this.box.step(this.advance());this.since+=e,this.setup.onTurn(this.box.turn);let a=this.held||this.goal!==null||this.speed!==0||!this.box.resting;a?this.frame=requestAnimationFrame(this.tick):this.quality=1,this.draw(),(!a||this.since>260)&&(this.since=0,this.look())});let{canvas:e}=t;this.main=t.main,this.scope=new V(e,t.colors),e.addEventListener("webglcontextlost",this.lost),document.addEventListener("visibilitychange",this.wake),this.shape=new ResizeObserver(()=>this.draw()),this.shape.observe(e),this.sight=new IntersectionObserver(([a])=>{this.seen=a.isIntersecting,this.wake()}),this.sight.observe(e),this.draw(),this.look(),requestAnimationFrame(()=>{this.closed||t.onReady()})}size(){let t=Math.min(2,Math.max(1.5,devicePixelRatio))*this.quality;return Math.min(2400,Math.max(64,Math.round(this.setup.canvas.clientWidth*t)))}draw(){this.closed||this.scope.draw(this.box,this.setup.mirrors,this.size())}look(){let t=this.scope.leading();if(!t)return;let e=t.indexOf(Math.max(...t));e===this.main||t[e]<t[this.main]+.05||(this.main=e,this.setup.onLook(e))}best(t){let e=t,a=-1;for(let o of[-16,-8,0,8,16]){let r=new q(this.box),l=t+o*W-r.turn,c=130;for(let s=0;s<c;s++)r.step(s<60?l/60:0);let u=r.worth(this.setup.mirrors)-Math.abs(o)*.004;u>a&&(a=u,e=t+o*W)}return e}advance(){let t=F;if(this.goal!==null){let e=this.goal-this.box.turn,a=this.held?26:7;if(this.speed+=(e*a*a-2*a*this.speed)*t,!this.held&&Math.abs(e)<6e-4&&Math.abs(this.speed)<.004)return this.goal=null,this.speed=0,e}else this.speed&&(this.speed*=Math.exp(-1.7*t),Math.abs(this.speed)<.7&&(this.goal=this.best(this.box.turn+this.speed*.4)));return this.speed=Math.min(9,Math.max(-9,this.speed)),this.speed*t}hold(){this.held=!0,this.from=this.box.turn,this.goal=this.from,this.wake()}pull(t){this.setup.calm||(this.goal=this.from+t,this.wake())}release(t){if(this.held=!1,this.setup.calm)return this.jump(t);this.goal=null,Math.abs(this.speed)<.01&&(this.speed=.01),this.wake()}nudge(t){if(this.setup.calm)return this.jump(t*W);this.goal=this.best((this.goal??this.box.turn)+t*W),this.wake()}jump(t){let a=this.best(this.box.turn+t)-this.box.turn,o=Math.max(60,Math.round(Math.abs(a)*60));for(let r=0;r<o;r++)this.box.step(a/o);this.box.settle(),this.setup.onTurn(this.box.turn),this.draw(),this.look()}set(t){this.setup.mirrors=t,this.draw(),this.look()}async picture(t=2048,e="image/png",a){let o=await this.scope.picture(this.box,this.setup.mirrors,t,e,a);return this.draw(),o}close(){this.closed=!0,cancelAnimationFrame(this.frame),this.shape.disconnect(),this.sight.disconnect(),this.setup.canvas.removeEventListener("webglcontextlost",this.lost),document.removeEventListener("visibilitychange",this.wake),this.scope.close()}}});var m=window.React,n=m,B=m.useState,P=m.useRef,ue=m.useEffect,oa=m.useCallback,ra=m.useMemo,ua=m.useLayoutEffect,la=m.useContext,da=m.createContext,sa=m.memo,fa=m.useId,ia=m.Fragment,na=m.useReducer,ca=m.useImperativeHandle,H=m.forwardRef,pa=m.useSyncExternalStore,ma=m.useTransition,La=m.useDeferredValue,xa=m.useDebugValue,y=m.createElement,Ia=m.cloneElement,ha=m.isValidElement,Ca=m.Children,ga=m.StrictMode,Sa=m.Suspense,wa=m.Profiler,ka=m.startTransition,Pa=m.version,Aa=m.Component,Ma=m.PureComponent,ba=m.lazy;var le=window.ReactDOM,de=le.createRoot,Ba=le.hydrateRoot;var O={};re(O,{default:()=>U});var se={};function fe(d){return String(d).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function qe(d){return d.replace(/_/g," ")}function Ue(d,t){t=t||{};let e=qe(d),a="cf-f-"+fe(e),o='"'+e+'", sans-serif',r="";if(t.variable&&(r="cf-v-"+fe(t.variable.replace(/^--/,"")),!se[r]&&typeof document<"u")){se[r]=1;let l=document.createElement("style");l.textContent="."+r+"{"+t.variable+":"+o+";}",document.head.appendChild(l)}return{className:a,variable:r,style:{fontFamily:o}}}var ie=d=>Ue("Hubot_Sans",d);var ne=d=>d.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),Oe=d=>d.replace(/^([A-Z])|[\s-_]+(\w)/g,(t,e,a)=>a?a.toUpperCase():e.toLowerCase()),Z=d=>{let t=Oe(d);return t.charAt(0).toUpperCase()+t.slice(1)},E=(...d)=>d.filter((t,e,a)=>!!t&&t.trim()!==""&&a.indexOf(t)===e).join(" ").trim();var ce={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var pe=H(({color:d="currentColor",size:t=24,strokeWidth:e=2,absoluteStrokeWidth:a,className:o="",children:r,iconNode:l,...c},u)=>y("svg",{ref:u,...ce,width:t,height:t,stroke:d,strokeWidth:a?Number(e)*24/Number(t):e,className:E("lucide",o),...c},[...l.map(([s,f])=>y(s,f)),...Array.isArray(r)?r:[r]]));var G=(d,t)=>{let e=H(({className:a,...o},r)=>y(pe,{ref:r,iconNode:t,className:E(`lucide-${ne(Z(d))}`,`lucide-${d}`,a),...o}));return e.displayName=Z(d),e};var _e=[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"m12 5 7 7-7 7",key:"xquz4c"}]],R=G("arrow-right",_e);var He=[["path",{d:"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4",key:"ih7n3h"}],["polyline",{points:"7 10 12 15 17 10",key:"2ggqvy"}],["line",{x1:"12",x2:"12",y1:"15",y2:"3",key:"1vk2je"}]],T=G("download",He);z();var h={root:"e",nav:"r",hero:"a",brand:"h",disc:"i",ring:"o",words:"s",twin:"l",lead:"n",over:"d",go:"c",save:"m",mirrors:"t"};var Pe={3:"./pictures/three.webp",5:"./pictures/five.webp",6:"./pictures/six.webp"},$=3,Ye={3:"Three",5:"Five",6:"Six"},$e=["vermilion","turquoise","saffron","pink","deep blue"];function ea(d){let t=getComputedStyle(d),e=document.createElement("canvas").getContext("2d",{willReadFrequently:!0});return J.map(a=>{if(!e)return[1,1,1];e.fillStyle=t.getPropertyValue(`--glass-${a}`).trim(),e.fillRect(0,0,1,1);let[o,r,l]=e.getImageData(0,0,1,1).data,c=u=>(u/255)**2.2;return[c(o),c(r),c(l)]})}function Ae({title:d,children:t}){let e=P(null),a=P(null),o=P(null),r=P(void 0),[l,c]=B(!1),[u,s]=B(6),f=P(6),[L,I]=B($),[C,S]=B(0),[D,M]=B(!1),w=P(null);ue(()=>{let i=e.current,x=a.current;if(!i||!x)return;let A=matchMedia("(prefers-reduced-motion: reduce)"),k=!1,N=async()=>{let{Tube:ye}=await Promise.resolve().then(()=>(ke(),we));if(!k){o.current?.close(),o.current=null;try{I($),o.current=new ye({canvas:i,mirrors:f.current,main:$,calm:A.matches,colors:ea(i),onTurn:Re=>{x.style.rotate=`${-Re}rad`},onLook:I,onLost:()=>{o.current?.close(),o.current=null,c(!1)},onReady:()=>{c(!0),A.matches||(r.current=setTimeout(()=>o.current?.nudge(50),900))}})}catch{o.current=null}}};return N(),A.addEventListener("change",N),()=>{k=!0,clearTimeout(r.current),A.removeEventListener("change",N),o.current?.close(),o.current=null}},[]);let b=i=>{let x=i.currentTarget.getBoundingClientRect();return Math.atan2(x.top+x.height/2-i.clientY,i.clientX-x.left-x.width/2)},v=i=>{o.current||!a.current||(a.current.style.rotate=`${-i}rad`,a.current.parentElement?.style.setProperty("--flat",`${-i}rad`))},g=P(0),_=i=>{i.button||(clearTimeout(r.current),i.currentTarget.setPointerCapture(i.pointerId),w.current={last:b(i),by:0},o.current?.hold())},ve=i=>{let x=w.current;if(!x)return;let A=b(i),k=A-x.last;k>Math.PI&&(k-=2*Math.PI),k<-Math.PI&&(k+=2*Math.PI),x.last=A,x.by+=k,o.current?.pull(x.by),v(g.current+x.by)},ae=()=>{let i=w.current;i&&(w.current=null,g.current+=i.by,o.current?.release(i.by),S(x=>x+i.by*180/Math.PI))},Be=i=>{clearTimeout(r.current),g.current+=i*Math.PI/180,o.current?.nudge(i),v(g.current),S(x=>x+i)},Fe=i=>{let x={ArrowRight:-15,ArrowDown:-15,ArrowLeft:15,ArrowUp:15,PageUp:60,PageDown:-60}[i.key];x&&(i.preventDefault(),Be(x))},De=async()=>{let i=await o.current?.picture(),x=document.createElement("a");x.href=i?URL.createObjectURL(i):Pe[u],x.download=i?"ostrey-light-week.png":"ostrey-light-week.webp",x.click(),i&&setTimeout(()=>URL.revokeObjectURL(x.href),2e3),M(!0),setTimeout(()=>M(!1),2200)},te=(Math.round(C)%360+360)%360;return n.createElement("div",{className:h.hero,"data-hue":J[L]},n.createElement("div",{className:h.disc,role:"slider",tabIndex:0,"aria-label":"Turn the kaleidoscope","aria-valuemin":0,"aria-valuemax":359,"aria-valuenow":te,"aria-valuetext":`${te} degrees, mostly ${$e[L]}`,onPointerDown:_,onPointerMove:ve,onPointerUp:ae,onPointerCancel:ae,onKeyDown:Fe},n.createElement("img",{src:Pe[u],alt:"",draggable:!1}),n.createElement("canvas",{ref:e,"data-live":l||void 0}),n.createElement("div",{ref:a,className:h.ring,"aria-hidden":"true"},n.createElement("svg",{viewBox:"-110 -110 220 220","aria-hidden":"true"},n.createElement("circle",{r:"105.5"})),n.createElement("i",null))),n.createElement("div",{className:h.words},n.createElement("h1",null,d)),n.createElement("div",{className:h.over,"aria-hidden":"true"},n.createElement("div",{className:h.words},n.createElement("p",{className:h.twin},d))),n.createElement("div",{className:h.lead},t,n.createElement("div",null,n.createElement("a",{className:h.go,href:"#programme"},"See the programme",n.createElement(R,{"aria-hidden":"true"})),n.createElement("button",{type:"button",className:h.save,onClick:De},n.createElement(T,{"aria-hidden":"true"}),n.createElement("span",{"aria-live":"polite"},D?"Saved":"Save this picture")))),n.createElement("fieldset",{className:h.mirrors},n.createElement("legend",null,"Mirrors"),xe.map(i=>n.createElement("label",{key:i},n.createElement("input",{type:"radio",name:"mirrors","aria-label":`${Ye[i]} mirrors`,checked:u===i,onChange:()=>{f.current=i,s(i),o.current?.set(i)}}),n.createElement("span",{"aria-hidden":"true"},i)))))}var aa=ie({subsets:["latin"],axes:["wdth"],variable:"--font-kaleido"});function U(){return n.createElement("main",{className:`${h.root} ${aa.variable}`},n.createElement("header",{className:h.nav},n.createElement("a",{href:"#top",className:h.brand},"Ostrey Light Week"),n.createElement("nav",{"aria-label":"Main"},n.createElement("a",{href:"#programme"},"Programme"),n.createElement("a",{href:"#map"},"Map"))),n.createElement(Ae,{title:n.createElement(n.Fragment,null,"Turn ",n.createElement("br",null),"the dark ",n.createElement("br",null),"around")},n.createElement("p",null,"Forty works of light in the old harbour, 15 to 24 January. Walk in from dusk until eleven, free for everyone.")))}var ee=d=>typeof d=="function"||d&&typeof d=="object"&&d.$$typeof,Me=void 0,be=ee(U)?U:ee(Me)?Me:Object.values(O).find(ee),X=document.getElementById("root");X&&be?de(X).render(n.createElement(be)):X&&(X.textContent="Template failed to load.");})();
