'use strict';
(()=>{
let canvas=$('#wall');
const person=$('#person'), pool=$('#pool'), space=$('#space'), intro=$('.intro'), hint=$('#hint');
const {sin,cos,abs,min,max,PI}=Math;
const clamp=x=>min(1,max(0,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
let W,H,ratio,portrait,frame=0,pos=0,target=0,previous=0,hover=null,panels=[];
let autoSpin=0;
let mx=0,my=0,px=0,py=0;
let gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true,depth:false});
let ctx;
let draw,clear;
const slices=24;
function initGL(){
 const program=gl.createProgram();
 function shader(type,text){
  const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(program,s);
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec4 vertex;
 varying vec2 uv;
 uniform vec2 resolution;
 void main(){
  uv=vertex.zw;
  gl_Position=vec4((vertex.xy/resolution*2.-1.)*vec2(1.,-1.),0.,1.);
 }`);
 shader(gl.FRAGMENT_SHADER,`
 precision mediump float;
 uniform sampler2D photo;
 uniform vec4 lights;
 varying vec2 uv;
 void main(){
   vec2 q=(abs(uv-.5)-.5)*vec2(1.78,1.);
   float r=.048;
   vec2 corner=q+vec2(r);
   float d=length(max(corner,0.))+min(max(corner.x,corner.y),0.)-r;
   float border=lights.w;
   float gloss=.52+.39*cos(uv.x*4.6-uv.y*2.+.4);
   vec3 rim=mix(vec3(.25,.075,.45),vec3(.84,.67,1.),gloss);
   float inner=1.-smoothstep(-border,-border*.48,d);
   float edge=1.-smoothstep(-border*.15,border*.2,d);
   vec3 col=texture2D(photo,clamp(uv,0.,1.)).rgb;
   col=col*lights.x+vec3(.035,.008,.062);
   col+=vec3(.3,.16,.47)*pow(abs(uv.x-.5)*2.,6.)*.23;
   col+=vec3(.24,.11,.38)*pow(max(0.,1.-uv.y),6.)*.26;
   col=mix(rim*(.74+lights.z*.42),col,inner);
   float glow=exp(-max(0.,d)*34.)*(.49+lights.z*.35);
   gl_FragColor=vec4(mix(vec3(.55,.19,1.),col,edge),max(edge,glow)*lights.y);
 }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const loc=gl.getAttribLocation(program,'vertex');
 const res=gl.getUniformLocation(program,'resolution'),light=gl.getUniformLocation(program,'lights');
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,4,gl.FLOAT,false,0,0);
 gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 gl.clearColor(0,0,0,0);
 clear=()=>{gl.viewport(0,0,canvas.width,canvas.height);gl.uniform2f(res,W,H);gl.clear(gl.COLOR_BUFFER_BIT)};
 const textures=[];
 function texture(p){
  const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
  const copy=document.createElement('canvas');
  copy.width=portrait?512:1024;copy.height=portrait?256:512;
  const brush=copy.getContext('2d',{willReadFrequently:true});brush.imageSmoothingQuality='high';
  brush.drawImage(p.img,0,0,copy.width,copy.height);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,copy);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.generateMipmap(gl.TEXTURE_2D);
  return tex;
 }
 draw=p=>{
  if(!p.item.img.complete||!p.item.img.naturalWidth)return;
  const tex=textures[p.id]??(textures[p.id]=texture(p.item));
  gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.uniform4f(light,p.lum,p.alpha,p.hot,Math.min(.024,Math.max(.009,1.65/p.height)));
  gl.bufferData(gl.ARRAY_BUFFER,p.mesh,gl.DYNAMIC_DRAW);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,p.mesh.length/4);
 };
}
function fallback(){
 if(gl){
  const next=canvas.cloneNode(false);
  canvas.replaceWith(next);canvas=next;gl=null;
 }
 ctx=canvas.getContext('2d');
 const thumbs=new Map();
 // A segmented canvas path for devices without WebGL.
 clear=()=>{ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,W,H)};
 draw=p=>{
  const original=p.item.img;if(!original.complete||!original.naturalWidth)return;
  let img=thumbs.get(p.id);
  if(!img){
   img=document.createElement('canvas');img.width=portrait?480:768;img.height=img.width*9/16;
   img.getContext('2d').drawImage(original,0,0,img.width,img.height);thumbs.set(p.id,img);
  }
  ctx.save();ctx.globalAlpha=p.alpha;
  ctx.shadowColor='#8729ff';ctx.shadowBlur=(p.height>65?10:3)*ratio;ctx.strokeStyle='#9152e1';ctx.lineWidth=1.5;ctx.stroke(p.path);ctx.shadowBlur=0;
  ctx.clip(p.path);
  // Extend from the wider edge of each slice. The near half of the
  // tunnel has its wide edge at the bottom, not at the top.
  const n=p.segments;
  const sw=img.width/n;
  let [x,y]=p.point(0,0),[c,d]=p.point(0,1);
  for(let i=0;i<n;i++){
   const [a,b]=p.point((i+1)/n,0),[e,f]=p.point((i+1)/n,1);
   const dx=c-x,dy=d-y;
   const outer=Math.abs((a-x)*dy-(b-y)*dx)>Math.abs((e-c)*dy-(f-d)*dx);
   const vx=outer?a-x:e-c,vy=outer?b-y:f-d;
   const overlap=min(.5,1.2/max(1,Math.hypot(vx,vy)));
   ctx.setTransform(vx*ratio,vy*ratio,dx*ratio,dy*ratio,x*ratio,y*ratio);
   ctx.drawImage(img,i*sw,0,sw,img.height,0,0,1+overlap,1);
   x=a;y=b;c=e;d=f;
  }
  ctx.setTransform(ratio,0,0,ratio,0,0);
  ctx.fillStyle='rgba(12,3,29,'+clamp(1-p.lum)+')';ctx.fill(p.path);
  ctx.strokeStyle='#b587ff';ctx.lineWidth=3;ctx.stroke(p.path);ctx.restore();
 };
}
const hit=document.createElement('canvas').getContext('2d');
// Each slot has a fixed elevation along a single helix. The last two
// turns become the two circles surrounding the visitor at ground level.
const turns=[
 [0,3,7,4,13,5,8,9],
 [6,1,11,14,2,12,15,10],
 [4,0,8,5,9,7,3,13],
 [2,14,10,6,15,1,12,11],
 [9,8,0,13,5,4,7,3],
 [1,11,2,15,12,10,6,14],
 [0,4,9,7,8,13,3,5],
 [6,15,1,12,11,14,10,2],
 [8,5,7,9,0,3,13,4]
];
const geometry=turns.map(row=>row.map(id=>({
 id,item:projects[id],mesh:new Float32Array((slices+1)*8)
})));
const mix=(a,b,t)=>a+(b-a)*t;
const tools=$('.tools');
function panel(p,angle,rx,ry,h,alpha,cx,cy,level,tilt,depth,sign){
 const s=sin(angle),c=cos(angle),light=abs(c);
 const hot=hover===p?1:0,span=.681*(1+.025*hot);
 const direction=sign,front=sign<0;
 const slope=direction*max(light,.105);
 const lean=s*direction*h*(.26+.12*(1-light));
 const warp=min(1,.34+light*1.8);
 // Looking into the shaft, each screen is a patch of its inner wall.
 // As the camera pitches up, its lower edge becomes vertical in view.
 const point=(u,v)=>{
  const a=(u-.5)*span*direction;
  const edge=sin(a),bow=1-cos(a),rise=(.5-v)*(1+hot*.025);
  const radial=1+mix(.20,.358,smooth(.28,1,depth))*rise*direction;
  const axisX=rx*(s*(1-bow)+c*edge)*radial;
  const axisY=-ry*(c*(1-bow)-s*edge)*radial;
  if(!tilt)return [cx+axisX,cy+axisY];
  const wallX=rx*(s+slope*edge-s*bow*warp)+lean*rise+rx*edge*slope*rise*.10;
  const wallY=ry*(-c*(front?1.66:1)+(s*edge+c*bow*warp)*(front?1+.66*light:1))
          -h*rise*(1+edge*s*.12)*(1-.12*max(0,-c));
  return [cx+mix(axisX,wallX,tilt),cy+mix(axisY,wallY,tilt)];
 };
 const path=new Path2D();
 const segments=gl?10:min(slices,max(10,Math.ceil(h*.16)));
 for(let j=0;j<=segments;j++)path.lineTo(...point(j/segments,0));
 for(let j=segments;j>=0;j--)path.lineTo(...point(j/segments,1));
 path.closePath();
 if(gl){
  let k=0;
  for(let j=0;j<=slices;j++){
   const u=j/slices*1.10-.05;
   for(const v of [-.09,1.09]){
    const [a,b]=point(u,v);
    p.mesh[k++]=a;p.mesh[k++]=b;p.mesh[k++]=u;p.mesh[k++]=v;
   }
  }
 }
 const groundLight=(.50+.45*light)*(front?.7:1)*(1-min(level,3)*.095);
 const lum=mix((.24+.68*smooth(.25,1.18,depth))*(.69+.31*light)*(.93+.07*c),groundLight,tilt);
 const visibility=mix(.20+.80*smooth(0,.23,light),(.64+.36*smooth(0,.31,light))*smooth(0,.034,light),tilt);
 Object.assign(p,{hot,path,point,segments,height:h,alpha:alpha*visibility,lum:hot?1.05:lum,z:mix(depth,-c,tilt)});
 panels.push(p);
}
function render(){
 const t=pos;
 const reducedView=reduced.matches;
 const exit=reducedView?0:smooth(.9,.99,t);
 tools.style.opacity=1-smooth(.87,.91,t);tools.inert=t>=.91;
 if(t>=.99){space.style.opacity=0;intro.style.opacity=0;intro.inert=true;panels=[];return}
 const u=portrait?min(H,W*2.05):H;
 const stretch=portrait?max(.70,W/u*1.12):min(1.52,max(1,W/H*.705));
 const groundY=H*(portrait?(H<730?.46:.482):.458);
 const flight=reducedView?1:clamp(t/.738);
 const tilt=smooth(.77,1,flight);
 const landing=reducedView?0:clamp((t-.738)/.224);
 const near=smooth(.0,1,landing);
 const spiral=1-tilt;
 // Ease into the final orbit without stopping the scroll at level changes.
 const drop=flight+.085*flight*(1-flight);
 const distance=5.45*(1-drop);
 const rotation=-2*PI*1.045*(1-drop)*(1-.45*tilt);
 const zoom=1+.63*landing+1.09*landing*landing;
 const centerX=W*.5+px*u*.012+sin(rotation*1.14)*W*.022*spiral;
 const centerY=mix(H*(.461+.035*sin(rotation*1.4)),groundY,tilt)+py*u*.009;
 const floorScale=.215+.785*Math.exp(-.55*distance);
 const size=u*mix(.315*floorScale,.226,tilt)+u*(.381*near+.30*exit);
 const feet=centerY+mix(size*.48,u*(.13+.185*near+.10*exit),tilt);
 const sx=size/u;
 person.style.transform='translate(-50%,-50%) translate('+(centerX-W/2)+'px,'+(feet-size*.5-H/2)+'px) scale('+sx+')';
 person.style.opacity=1-exit;
 const diameter=mix(.44*floorScale,.226,tilt)+.38*near+.34*exit;
 const poolY=mix(centerY,feet-size*.03,tilt);
 pool.style.transform='translate(-50%,-50%) translate('+(centerX-W/2)+'px,'+(poolY-H/2)+'px) scale('+diameter+','+diameter*mix(1.55,1,tilt)+')';
 space.style.opacity=1-exit;
 const reveal=smooth(.004,.059,t);
 intro.style.opacity=1-reveal;
 intro.inert=reveal>.92;
 intro.style.transform='translateY('+40*reveal+'px)';
 panels=[];
 clear();
 for(let d=turns.length-1;d>=0;d--){
  const spin=rotation+autoSpin+(-.035+.105*d)*tilt+(2.32+.54*d)*landing+px*.025;
  const fade=1-smooth(.84-d*.32,1.18-d*.32,landing);
  if(d<3&&fade<=0)continue;
  for(let i=0;i<8;i++){
   const level=d+(i-3.5)/8*spiral;
   const depth=.215+.785*Math.exp(.55*(level-distance));
   const r=depth*.333*u;
   const a=spin+i*PI*.25+(level-distance+.9)*.355*spiral;
   const c=cos(a);
   const ringZoom=zoom+d*(.32*landing+.55*landing*landing);
   const groundRadius=[.333,.598,1.055][d]||1.8;
   const groundDepth=[.156,.343,.673][d]||1.32;
   const rx=mix(r*(portrait?.84:min(1.32,stretch*1.06)),groundRadius*u*stretch*ringZoom,tilt);
   const ry=mix(r*(portrait?1.04:.89),groundDepth*u*ringZoom*(portrait?1.035:1)*(1-.49*near),tilt);
   const h=mix(r*.39,groundRadius*u*.322*ringZoom*(portrait?.95:1)*(1+.43*near),tilt);
   const parallax=spiral*min(1.25,depth*.37);
   const cx=centerX+parallax*W*(.04*sin(rotation+.3)+px*.02);
   const cy=centerY+parallax*H*(.034*cos(rotation)+py*.015)-u*(.035*landing+.15*near+.31*exit+d*.42*near);
   const alpha=mix(smooth(.255,.64,depth)*(1-smooth(3.0,4.25,depth)),d<3?fade:0,tilt)
     *(c<0?1-smooth(0,.30,landing):1);
   if(alpha<.008||abs(rx*sin(a))>W*.55+rx*.56||abs(ry*c)>H*.62+ry*.56)continue;
   const facing=c;
   panel(geometry[d][i],a,rx,ry,h,alpha,cx,cy,d,tilt,depth,facing<0?-1:1);
  }
 }
 panels.sort((a,b)=>a.z-b.z);
 for(const p of panels)draw(p);
}
function request(){if(!frame)frame=requestAnimationFrame(tick)}
function tick(now){
 frame=0;
 const delta=previous?min(50,now-previous):16;previous=now;
 const step=1-Math.exp(-delta/58);
 pos+=(target-pos)*step;px+=(mx-px)*step;py+=(my-py)*step;
 if(abs(target-pos)<.000025)pos=target;
 if(abs(mx-px)<.001)px=mx;
 if(abs(my-py)<.001)py=my;
 // Keep the project ring slowly orbiting on its own like a carousel.
 const auto=!reduced.matches&&pos<.99;
 if(auto)autoSpin+=delta*.00016;
 render();
 if(pos!==target||px!==mx||py!==my||auto)request();
}
function onScroll(){
 target=reduced.matches?0:clamp(scrollY/max(1,orbit.offsetHeight-H));
 hover=null;hint.hidden=true;canvas.style.cursor='';
 request();
}
function resize(){
 W=stage.clientWidth;H=stage.clientHeight;ratio=min(devicePixelRatio||1,2,2560/max(W,H));
 portrait=W/H<.95;
 const u=portrait?min(H,W*2.05):H;
 person.style.width=u*.633+'px';person.style.height=u+'px';
 pool.style.width=u*(portrait?2.46:3.17)+'px';pool.style.height=u*1.61+'px';
 person.style.top=pool.style.top='50%';
 canvas.width=Math.round(W*ratio);canvas.height=Math.round(H*ratio);
 onScroll();pos=target;
}
function find(e){
 const rect=canvas.getBoundingClientRect();
 for(let i=panels.length-1;i>=0;i--){
  const p=panels[i];
  if(p.alpha>.2&&hit.isPointInPath(p.path,e.clientX-rect.left,e.clientY-rect.top))return p;
 }
}
function bindWall(){
canvas.addEventListener('pointermove',e=>{
 if(e.pointerType==='touch')return;
 if(!reduced.matches){mx=e.clientX/W*2-1;my=e.clientY/H*2-1}
 hover=find(e);canvas.style.cursor=hover?'pointer':'';
 hint.hidden=!hover;
 if(hover){
  hint.textContent=hover.item.name;
  hint.style.left=min(W-hint.offsetWidth-10,e.clientX+15)+'px';
  hint.style.top=min(H-50,e.clientY+18)+'px';
 }
 request();
});
canvas.addEventListener('pointerleave',()=>{hover=null;hint.hidden=true;mx=my=0;request()});
canvas.addEventListener('click',e=>{const p=find(e);if(p)show(p.id,true)});
}
if(gl){
 try{
  initGL();
  canvas.addEventListener('webglcontextlost',()=>{fallback();bindWall();request()},{once:true});
 }catch{fallback()}
}else fallback();
bindWall();
addEventListener('scroll',onScroll,{passive:true});
addEventListener('resize',resize);
reduced.addEventListener('change',resize);
for(const p of projects)p.img.addEventListener('load',request);
addEventListener('pageshow',request);
resize();
})();
