'use strict';

// A finite pour. Liquid leaves the frame edge with horizontal velocity,
// accelerates downwards, narrows, and breaks into individual drops.
class Pour {
  constructor(canvas, glass) {
    this.canvas = canvas;
    this.glass = glass;
    this.ctx = canvas.getContext('2d');
  }

  start(drink, delay) {
    cancelAnimationFrame(this.frame);
    const {ctx,canvas,glass} = this;
    if (!ctx) return;
    canvas.hidden = false;
    const density = Math.min(2,devicePixelRatio);
    const {left,top,width,height} = canvas.getBoundingClientRect();
    canvas.width = Math.round(width*density);
    canvas.height = Math.round(height*density);
    ctx.scale(density,density);
    const [,dark,light,tint,base] = drink.colours;
    const fromLeft = drink.tilt < 0;
    const startX = width * (left < 10 ? (fromLeft ? .70 : .655) : (fromLeft ? .16 : .84));
    const began = performance.now()+delay;
    const travel = 330;
    const stop = 780;
    const drops = Array.from({length:24}, (_,i) => ({
      vx: (.06+(i*7%11)*.026)*(i%2===0 ? 1 : -1), vy: .28+(i*19%13)*.023,
      size:.002+(i*31%11)*.0005, born: travel+((i*41)%417)
    }));
    const render = now => {
      const ms = now-began;
      if (ms>1670) { canvas.hidden = true; return; }
      this.frame = requestAnimationFrame(render);
      if (ms < 0) return;
      ctx.clearRect(0,0,width,height);
      const r = glass.getBoundingClientRect();
      const h = r.height;
      // The rim centre is slightly left of the photographic cutout centre.
      const endX = r.left - left + r.width/2 + h*(.26*Math.sin(drink.tilt*Math.PI/180)-.02);
      const endY = r.top - top + h*.26;
      const x = u => startX+(endX-startX)*u;
      const y = u => -18+(endY+18)*u*(.35+.65*u);
      const head = Math.min(1,ms/travel);
      const tail = Math.max(0,(ms-stop)/travel);
      function bead(cx,cy,radius,stretch) {
        ctx.save();
        ctx.translate(cx,cy);
        ctx.scale(1,stretch);
        const gleam = ctx.createRadialGradient(-.28*radius,-.32*radius,.03*radius,0,0,radius);
        gleam.addColorStop(0,'white');
        gleam.addColorStop(.23,light);
        gleam.addColorStop(.55,base+'bb');
        gleam.addColorStop(.86,base+'99');
        gleam.addColorStop(1,dark);
        ctx.fillStyle=gleam;
        ctx.beginPath(); ctx.arc(0,0,radius,0,Math.PI*2); ctx.fill();
        ctx.restore();
      }
      if (tail < head) {
        const points = [];
        for(let i=0;i<=66;i++) {
          const u = tail+(head-tail)*i/66;
          const age = ms-travel*u;
          const wobble = Math.sin(age*.058) + .5*Math.sin(age*.154);
          const size = Math.min(1,Math.max(.07,(stop-age)/132),Math.max(.15,age/62));
          const half = h*.016*(1-.32*u)*size*(1+.075*wobble);
          points.push({x:x(u)+half*wobble*.14,y:y(u),half,wiggle:wobble*.081});
        }
        function ribbon(a,b,colour,wave=0) {
          ctx.fillStyle = colour;
          ctx.beginPath();
          for(const p of points) ctx.lineTo(p.x+p.half*(a+p.wiggle*wave),p.y);
          for(let j=points.length-1;j>=0;j--) {
            const p = points[j];
            ctx.lineTo(p.x+p.half*(b+p.wiggle*wave),p.y);
          }
          ctx.fill();
        }
        ribbon(-1,1,dark+'dd');
        ribbon(-.88,.87,base);
        ribbon(-.8,-.26,light+'88',1);
        ribbon(-.72,-.58,'#fffffff5',1.4);
        ribbon(-.18,.17,tint+'88',1.8);
        ribbon(.57,.77,light+'b0',.9);
        if (head < 1) bead(x(head),y(head),h*.012,1.18);
      }
      for(let i=0;i<4;i++) {
        const u = (ms-stop-i*43)/travel;
        if (u>0 && u<1) bead(x(u),y(u),h*(.009-i*.0015),1.48);
      }
      for(const drop of drops) {
        const t = (ms-drop.born)/640;
        if (t<=0 || t>=1) continue;
        const dx = t*drop.vx*h;
        const dy = h*t*(.59*t-drop.vy);
        ctx.globalAlpha = Math.min(1,(1-t)*3);
        bead(endX+dx,endY+dy,h*drop.size,1.05+Math.abs(t-.5)*.6);
      }
      ctx.globalAlpha = 1;
    };
    this.frame = requestAnimationFrame(render);
  }
}

// A single, short-lived sheet of liquid. Only the advancing/receding edge
// changes the mask. At the midpoint the page underneath is fully covered.
class LiquidWipe {
  constructor(canvas) {
    this.canvas = canvas;
    try {
      this.init();
      canvas.addEventListener('webglcontextlost', () => this.useCanvas2D(), {once:true});
    } catch {
      this.useCanvas2D();
    }
  }

  useCanvas2D() {
    if (this.ctx) return;
    // A canvas cannot change context type. Match dimensions and visibility
    // so a context loss halfway through a wipe can resume on the same frame.
    const replacement = this.canvas.cloneNode();
    this.canvas.replaceWith(replacement);
    this.canvas = replacement;
    this.ctx = replacement.getContext('2d');
    this.gl = null;
  }

  init() {
    const gl = this.canvas.getContext('webgl', {alpha:true, antialias:false, depth:false, premultipliedAlpha:false});
    if (!gl) throw Error('WebGL unavailable');
    const program = gl.createProgram();
    const shader = (kind,src) => {
      const item = gl.createShader(kind);
      gl.shaderSource(item,src);
      gl.compileShader(item);
      if (!gl.getShaderParameter(item,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(item));
      gl.attachShader(program,item);
      gl.deleteShader(item);
    };
    shader(gl.VERTEX_SHADER,`
      attribute vec2 pos;
      varying vec2 uv;
      void main() {
        uv = pos * .5 + .5;
        gl_Position = vec4(pos,0.,1.);
      }`);
    shader(gl.FRAGMENT_SHADER,`
      precision highp float;
      varying vec2 uv;
      uniform float t;
      uniform float direction;
      uniform float aspect;
      uniform vec3 pigment;
      uniform vec3 milk;
      float wave(vec2 p) {
        return sin(4.6*p.y + sin(p.x*4. + t*3.) + t*7.)
          + .50*sin(10.*p.y + p.x*2.8 - 7.3*t)
          + .19*sin(19.*p.y + sin(5.7*p.x - t*7.) + 6.1*t);
      }
      void main() {
        vec2 p = vec2(direction > 0. ? 1. - uv.x : uv.x,uv.y);
        float front = t < .5 ? 1. : -1.;
        float advance = smoothstep(.0,.5,min(t,1.-t));
        float pos = mix(-.38,1.38,advance);
        vec2 r = p - vec2(t*1.37,t*.21);
        float fold = wave(r);
        float d = pos - (.5 + front * (p.x - .5)) + .109 * fold;
        // Droplets travelling just ahead of the lip, with bright meniscuses.
        for (int j=0; j<5; j++) {
          float i = float(j);
          float y = .12 + i*.2 + sin(i*3.7+t*7.)*.061;
          float x = pos + .115 + .07*cos(i*3.1+t*8.) + .109*wave(vec2(r.x,y-t*.21));
          vec2 q = vec2((.5+front*(p.x-.5)-x)*aspect,p.y-y);
          float blob = (.012+.014*(.5+.5*sin(i*3.4+1.)))-length(q);
          d = max(d,blob);
        }
        float alpha = smoothstep(-.003, .003,d);
        if (alpha < .001) {gl_FragColor=vec4(0.);return;}
        vec2 q = vec2(r.x*1.5,r.y) + vec2(.19*fold,.28*cos(4.1*r.x+fold*.53+2.*t));
        float body = sin(4.6*q.x + 1.4*sin(q.y*3.7-t*3.) + .78*fold);
        float ripple = .52 + .38*body + .13*cos(q.y*7. + t*4. + q.x*1.2);
        vec3 colour = mix(pigment*.78, milk, smoothstep(.1,1.15,ripple)*.92);
        colour += vec3(.24,.21,.18)*pow(1.-abs(sin(body*3.1+fold*.52+t*2.)),9.);
        colour += vec3(.20)*pow(.5+.5*cos(7.3*q.x + 3.9*r.y + fold + 4.1*t),20.);
        colour *= 1.-.24*exp(-max(0.,d)*21.);
        colour += .49*exp(-abs(d-.006)*215.) + .19*exp(-abs(d-.024)*80.);
        gl_FragColor = vec4(colour,alpha);
      }`);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error('Cannot link liquid shader');
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(program,'pos');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
    this.uniform = name => gl.getUniformLocation(program,name);
    this.time = this.uniform('t');
    this.gl = gl;
  }

  // Keep the same direction and cover time on browsers without WebGL.
  paint2D(t,direction,colours) {
    const ctx = this.ctx;
    const {width:w,height:h} = this.canvas;
    const k = Math.min(t,1-t)*2;
    const edge = (k*k*(3-2*k)*1.5-.24)*w;
    ctx.clearRect(0,0,w,h);
    ctx.save();
    if ((t<.5) === (direction>0)) {ctx.translate(w,0);ctx.scale(-1,1);}
    const g = ctx.createLinearGradient(0,0,w,h);
    [colours[4],colours[3],colours[4],colours[2]].forEach((c,i)=>g.addColorStop(i/3,c));
    for(let layer=0;layer<3;layer++) {
      ctx.beginPath(); ctx.moveTo(-10,-10);
      for(let j=0;j<=80;j++) {
        const y=j/80;
        const x=edge+w*(.12*Math.sin(y*6-t*8+layer)+.05*Math.sin(y*13+t*8)-layer*.13);
        ctx.lineTo(x,y*h);
      }
      ctx.lineTo(-10,h+10); ctx.closePath();
      ctx.fillStyle=[g,colours[2]+'55',colours[4]+'77'][layer]; ctx.fill();
      ctx.lineWidth=4; ctx.strokeStyle='#ffffff62'; ctx.stroke();
    }
    ctx.restore();
  }

  run(colours, direction, change, complete) {
    if (this.gl?.isContextLost()) this.useCanvas2D();
    const canvas = this.canvas;
    const gl = this.gl;
    if (!gl && !this.ctx) { change(); complete(); return; }
    const ratio = canvas.parentElement.clientWidth / canvas.parentElement.clientHeight;
    canvas.width = Math.min(960,canvas.parentElement.clientWidth);
    canvas.height = Math.round(canvas.width/ratio);
    if(gl) {
      const rgb = hex => hex.slice(1).match(/../g).map(h=>parseInt(h,16)/255);
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.uniform3fv(this.uniform('milk'),rgb(colours[2]));
      gl.uniform3fv(this.uniform('pigment'),rgb(colours[4]));
      gl.uniform1f(this.uniform('direction'),direction);
      gl.uniform1f(this.uniform('aspect'),ratio);
    }
    let start;
    let swapped = false;
    const frame = now => {
      start ??= now;
      const t = Math.min(1,(now-start)/760);
      if (this.gl) {
        gl.uniform1f(this.time,t);
        gl.drawArrays(gl.TRIANGLES,0,3);
      } else {
        this.paint2D(t,direction,colours);
      }
      this.canvas.hidden = false;
      if (t >= .46 && !swapped) { change(); swapped = true; }
      if (t < 1) requestAnimationFrame(frame);
      else { this.canvas.hidden = true; complete(); }
    };
    requestAnimationFrame(frame);
  }
}
