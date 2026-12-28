(()=>{var Ze=Object.defineProperty;var Ma=(e,o,d)=>o in e?Ze(e,o,{enumerable:!0,configurable:!0,writable:!0,value:d}):e[o]=d;var ya=(e,o)=>{for(var d in o)Ze(e,d,{get:o[d],enumerable:!0})};var U=(e,o,d)=>Ma(e,typeof o!="symbol"?o+"":o,d);var A=window.React,m=A,ee=A.useState,ue=A.useRef,ae=A.useEffect,Je=A.useCallback,ot=A.useMemo,rt=A.useLayoutEffect,ut=A.useContext,lt=A.createContext,dt=A.memo,$e=A.useId,st=A.Fragment,ft=A.useReducer,nt=A.useImperativeHandle,Ie=A.forwardRef,it=A.useSyncExternalStore,ct=A.useTransition,pt=A.useDeferredValue,mt=A.useDebugValue,le=A.createElement,xt=A.cloneElement,Lt=A.isValidElement,It=A.Children,ht=A.StrictMode,gt=A.Suspense,Ct=A.Profiler,St=A.startTransition,wt=A.version,bt=A.Component,kt=A.PureComponent,Pt=A.lazy;var Ye=window.ReactDOM,Qe=Ye.createRoot,At=Ye.hydrateRoot;var me={};ya(me,{default:()=>pe});var je={};function ea(e){return String(e).replace(/[^a-zA-Z0-9]+/g,"-").replace(/^-+|-+$/g,"").toLowerCase()}function Ba(e){return e.replace(/_/g," ")}function Fa(e,o){o=o||{};let d=Ba(e),t="cf-f-"+ea(d),s='"'+d+'", sans-serif',a="";if(o.variable&&(a="cf-v-"+ea(o.variable.replace(/^--/,"")),!je[a]&&typeof document<"u")){je[a]=1;let f=document.createElement("style");f.textContent="."+a+"{"+o.variable+":"+s+";}",document.head.appendChild(f)}return{className:t,variable:a,style:{fontFamily:s}}}var aa=e=>Fa("Albert_Sans",e);var P={root:"a",hidden:"v",app:"s",head:"d",scenes:"t",rooms:"i",stage:"l",model:"o",failed:"w",tip:"f",turns:"c",reading:"g",temp:"y",lit:"b",panel:"u",intro:"h",heat:"r",big:"k",say:"z",dots:"e",lamps:"x",row:"n",state:"j",device:"m",switch:"p"};var ta=e=>e.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase(),Da=e=>e.replace(/^([A-Z])|[\s-_]+(\w)/g,(o,d,t)=>t?t.toUpperCase():d.toLowerCase()),Pe=e=>{let o=Da(e);return o.charAt(0).toUpperCase()+o.slice(1)},he=(...e)=>e.filter((o,d,t)=>!!o&&o.trim()!==""&&t.indexOf(o)===d).join(" ").trim();var oa={xmlns:"http://www.w3.org/2000/svg",width:24,height:24,viewBox:"0 0 24 24",fill:"none",stroke:"currentColor",strokeWidth:2,strokeLinecap:"round",strokeLinejoin:"round"};var ra=Ie(({color:e="currentColor",size:o=24,strokeWidth:d=2,absoluteStrokeWidth:t,className:s="",children:a,iconNode:f,...c},x)=>le("svg",{ref:x,...oa,width:o,height:o,stroke:e,strokeWidth:t?Number(d)*24/Number(o):d,className:he("lucide",s),...c},[...f.map(([l,L])=>le(l,L)),...Array.isArray(a)?a:[a]]));var Q=(e,o)=>{let d=Ie(({className:t,...s},a)=>le(ra,{ref:a,iconNode:o,className:he(`lucide-${ta(Pe(e))}`,`lucide-${e}`,t),...s}));return d.displayName=Pe(e),d};var Ta=[["path",{d:"M5 12h14",key:"1ays0h"}]],de=Q("minus",Ta);var qa=[["path",{d:"M5 12h14",key:"1ays0h"}],["path",{d:"M12 5v14",key:"s699le"}]],se=Q("plus",qa);var Ua=[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8",key:"1357e3"}],["path",{d:"M3 3v5h5",key:"1xhq8a"}]],fe=Q("rotate-ccw",Ua);var _a=[["path",{d:"M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8",key:"1p45f6"}],["path",{d:"M21 3v5h-5",key:"1q7to0"}]],ne=Q("rotate-cw",_a);var D=(e,o,d,t,s)=>({id:e,name:o,on:d,level:t,watts:s}),ua=[{id:"living",name:"Living room",note:"25 m\xB2, door to the deck",now:21.5,target:21.5,lamps:[D("floor","Floor lamp",!0,80,12),D("table","Side table",!0,65,7),D("shelf","Bookshelf",!1,50,6)],device:{name:"Record player",on:!0,busy:"Playing side B",idle:"Off",watts:28}},{id:"kitchen",name:"Kitchen",note:"20 m\xB2, seats four",now:20.5,target:20.5,lamps:[D("pendant","Table pendant",!0,75,14),D("counter","Counter strip",!0,60,9)],device:{name:"Dishwasher",on:!0,busy:"Done at 21:50",idle:"Emptied",watts:640}},{id:"study",name:"Study",note:"13 m\xB2, faces the birch",now:18,target:18,lamps:[D("desk","Desk lamp",!0,70,6),D("corner","Reading lamp",!1,70,9)],device:{name:"Printer",on:!1,busy:"Ready",idle:"Asleep",watts:11}},{id:"bath",name:"Bathroom",note:"9 m\xB2, heated floor",now:23,target:23.5,lamps:[D("mirror","Mirror light",!0,55,10)],device:{name:"Towel rail",on:!0,busy:"Warm until 22:30",idle:"Off",watts:90}},{id:"bedroom",name:"Bedroom",note:"18 m\xB2, two windows",now:17.5,target:17.5,lamps:[D("left","Left bedside",!0,45,5),D("right","Right bedside",!1,45,5)],device:{name:"Humidifier",on:!0,busy:"Holding 45 %",idle:"Off",watts:24}},{id:"hall",name:"Hall",note:"14 m\xB2, front door locked",now:18.5,target:18.5,lamps:[D("front","By the door",!0,50,6),D("back","Far end",!0,40,6)],device:{name:"Doorbell",on:!0,busy:"Listening",idle:"Muted",watts:3}},{id:"garden",name:"Garden",note:"Deck, path and three trees",now:4,target:null,lamps:[D("deck","Deck lantern",!0,70,5),D("path","Path light",!0,60,4)],device:{name:"Drip watering",on:!1,busy:"On for 20 min",idle:"Resting",watts:8}}],la=[{name:"Evening",lamps:{"living.floor":80,"living.table":65,"kitchen.pendant":75,"kitchen.counter":60,"study.desk":70,"bath.mirror":55,"bedroom.left":45,"hall.front":50,"hall.back":40,"garden.deck":70,"garden.path":60},targets:{living:21.5,kitchen:20.5,study:18,bath:23.5,bedroom:17.5,hall:18.5}},{name:"Dinner",lamps:{"living.table":40,"living.shelf":55,"kitchen.pendant":100,"kitchen.counter":35,"hall.front":30,"garden.deck":90},targets:{living:20,kitchen:21.5,study:17,bath:21,bedroom:17.5,hall:18.5}},{name:"Bedtime",lamps:{"bedroom.left":35,"bedroom.right":35,"hall.back":15,"garden.path":30},targets:{living:17.5,kitchen:17.5,study:16.5,bath:21,bedroom:17,hall:17}}],z=e=>e.toFixed(1).replace(".0","");var E={living:[0,5,6,9.2],kitchen:[6,5,10.8,9.2],study:[0,0,3.6,3.7],bath:[3.6,0,6,3.7],bedroom:[6,0,10.8,3.7],hall:[0,3.7,10.8,5],garden:[-2.6,-1.7,13,12.3]},T=[{id:"floor",room:"living",at:[.62,1.42,5.72],power:1.5},{id:"table",room:"living",at:[5.42,.86,8.66],power:.8},{id:"shelf",room:"living",at:[3.1,1.3,5.36],power:.5},{id:"pendant",room:"kitchen",at:[7.72,1.36,7.55],power:1.5},{id:"counter",room:"kitchen",at:[9.5,1.28,5.62],power:.75},{id:"desk",room:"study",at:[.62,1.12,.66],power:.8},{id:"corner",room:"study",at:[3.1,1.36,.5],power:.95},{id:"mirror",room:"bath",at:[4.3,1.5,.42],power:1},{id:"left",room:"bedroom",at:[6.52,.84,.5],power:.75},{id:"right",room:"bedroom",at:[9.42,.84,.5],power:.75},{id:"front",room:"hall",at:[1.6,1.5,4.35],power:.6},{id:"back",room:"hall",at:[8.4,1.5,4.35],power:.6},{id:"deck",room:"garden",at:[.5,.46,10.9],power:.7},{id:"path",room:"garden",at:[-1.35,.62,5.5],power:.6}],ve=1.2,Ae=2.5,da=.16,u={wall:[.6,.52,.45],slab:[.13,.108,.095],grass:[.105,.105,.075],leaf:[.13,.15,.09],oak:[.43,.27,.16],walnut:[.22,.125,.075],pine:[.56,.38,.23],linen:[.66,.58,.49],white:[.76,.71,.64],rust:[.5,.19,.1],clay:[.6,.33,.21],olive:[.27,.27,.15],ink:[.055,.05,.048],stone:[.3,.265,.235],tile:[.5,.49,.45],brass:[.55,.38,.18],blue:[.17,.21,.25],shade:[.8,.7,.56]},ye=11,Be=class{constructor(){U(this,"data",[]);U(this,"lists",{see:[],lamp:[],sky:[]});U(this,"spot",{x:0,y:0,z:0,cos:1,sin:0})}place(o,d,t,s,a=0){let f=this.spot;this.spot={x:o,y:a,z:d,cos:Math.cos(t),sin:Math.sin(t)},s(),this.spot=f}vertex(o,d,t,s){let{x:a,y:f,z:c,cos:x,sin:l}=this.spot;return this.data.push(a+o[0]*x+o[2]*l,f+o[1],c-o[0]*l+o[2]*x,d[0]*x+d[2]*l,d[1],-d[0]*l+d[2]*x,...t,s.mat??0,s.glow??-1),this.data.length/ye-1}faces(o,d){for(let t of d.only??["see","lamp","sky"])this.lists[t].push(...o)}box(o,d,t,s,a,f,c,x={}){let l=[s/2,a/2,f/2],L=Math.min(x.r??.018,...l),h=Math.cos(x.tilt??0),C=Math.sin(x.tilt??0),r=p=>[p[0],p[1]*h-p[2]*C,p[1]*C+p[2]*h],n=[];for(let p=0;p<8;p++){let w=[p&1?1:-1,p&2?1:-1,p&4?1:-1];for(let I=0;I<3;I++){let v=r(w.map((b,M)=>b*(l[M]-(M===I?0:L)))),g=r(w.map((b,M)=>M===I?b:0));n.push(this.vertex([o+v[0],d+a/2+v[1],t+v[2]],g,c,x))}}let i=[],S=(p,w,I,v)=>i.push(p,w,I,w,v,I);for(let p=0;p<3;p++){let w=1<<(p+1)%3,I=1<<(p+2)%3,v=1<<p;for(let M of[0,v])S(n[M*3+p],n[(M|w)*3+p],n[(M|I)*3+p],n[(M|w|I)*3+p]);let g=(p+1)%3,b=(p+2)%3;for(let M of[0,w,I,w|I])S(n[M*3+g],n[M*3+b],n[(M|v)*3+g],n[(M|v)*3+b])}for(let p=0;p<8;p++)i.push(...[0,1,2].map(w=>n[p*3+w]));this.faces(i,x)}tube(o,d,t,s,a,f,c,x={}){let l=Math.max(s,a)>.12?28:10,L=(s-a)/f,h=[],C=[],r=x.open?-1:this.vertex([o,d+f,t],[0,1,0],c,x),n=-1;for(let i=0;i<=l;i++){let S=i/l*Math.PI*2,p=Math.cos(S),w=Math.sin(S),I=Math.hypot(1,L),v=[p/I,L/I,w/I],g=[this.vertex([o+p*s,d,t+w*s],v,c,x),this.vertex([o+p*a,d+f,t+w*a],v,c,x)];if(C.length&&h.push(C[0],g[0],C[1],g[0],g[1],C[1]),r>=0){let b=this.vertex([o+p*a,d+f,t+w*a],[0,1,0],c,x);n>=0&&h.push(r,n,b),n=b}C=g}this.faces(h,x)}ball(o,d,t,s,a,f={}){let c=o*3.1+t*5.7+d,x=9,l=14,L=f.mat===6?.13:0,h=this.data.length/ye,C=[];for(let r=0;r<=x;r++){let n=r/x*Math.PI;for(let i=0;i<=l;i++){let S=i/l*Math.PI*2,p=[Math.sin(n)*Math.cos(S),Math.cos(n),Math.sin(n)*Math.sin(S)],w=s*(1+L*Math.sin(p[0]*5+c)*Math.cos(p[2]*6-c+p[1]*4));if(this.vertex([o+p[0]*w,d+p[1]*w*(f.flat??1),t+p[2]*w],p,a,f),i<l&&r<x){let I=h+r*(l+1)+i;C.push(I,I+1,I+l+1,I+1,I+l+2,I+l+1)}}}this.faces(C,f)}};function K(e,o,d,t,s,a){let f=(l,L,h,C,r,n=u.wall)=>{if(L-l<.01)return;let i=(l+L)/2;o==="x"?e.box(i,h,d,L-l,C,da,n,r):e.box(d,h,i,da,C,L-l,n,r)},c=(l,L)=>{f(l,L,0,ve,{r:.008,only:["see","sky"]}),f(l,L,0,Ae,{r:0,only:["lamp"]})},x=t;for(let l of a){let L=l.at-l.wide/2,h=l.at+l.wide/2;if(c(x,L),l.door)f(L,h,2.05,Ae-2.05,{r:0,only:["lamp"]});else{f(L,h,0,.5,{r:.008}),f(L,h,ve-.05,.05,{r:.006,only:["see","sky"]},u.walnut),f(L,h,2.1,Ae-2.1,{r:0,only:["lamp"]});for(let C of[L+.03,h-.03,l.at])f(C-.02,C+.02,.5,ve-.5,{r:.004},u.walnut)}x=h}c(x,s)}function ie(e,o,d,t,s){e.place(o,d,t,()=>{e.box(0,.42,0,.42,.05,.42,s,{r:.02}),e.box(0,.6,-.2,.42,.24,.035,s,{r:.015,tilt:-.1});for(let[a,f]of[[-.18,-.18],[.18,-.18],[-.18,.18],[.18,.18]])e.tube(a,0,f,.012,.018,f<0?.68:.43,u.walnut)})}function ge(e,o,d,t,s,a){let f=s-t>.7,c=f?.21:.15;e.tube(o,t,d,f?.14:.08,f?.14:.07,.025,u.brass,{only:["see"]}),e.tube(o,t,d,.012,.012,s-t,u.brass,{only:["see"]}),e.tube(o,s-.13,d,c,c*.74,.27,u.shade,{glow:a,only:["see"],open:!0})}function Ea(e,o,d,t){e.tube(o,0,d,t*.3,t*.38,t*.6,u.clay);for(let s=0;s<9;s++){let a=s*2.4,f=t*(.18+s%3*.14);e.place(o+Math.cos(a)*f,d+Math.sin(a)*f,-a+Math.PI/2,()=>{let c=t*(1.5-s%3*.3);e.box(0,t*.5,0,t*.2,c,.012,[.16,.22,.1],{r:.005,tilt:.28+s%3*.16})})}}function Oa(e,o,d,t,s=1){let a=u.leaf.map(f=>f*s);e.ball(o,t*.62,d,t,a,{mat:6,flat:.8}),e.ball(o+t*.75,t*.42,d+t*.35,t*.64,a,{mat:6,flat:.8}),e.ball(o-t*.6,t*.38,d+t*.55,t*.55,a,{mat:6,flat:.8})}function Me(e,o,d,t){e.tube(o,0,d,.07,.04,t*.62,u.walnut);let s=[[0,.8,0,.3],[.24,.66,.1,.22],[-.22,.68,.12,.23],[.06,.64,-.24,.22],[-.08,.6,.27,.19],[.1,.95,.04,.18]];for(let[a,f,c,x]of s)e.ball(o+a*t*.75,f*t,d+c*t*.75,x*t*.72,u.leaf,{mat:6,flat:.86})}function sa(){let e=new Be,o=(l,L)=>T.findIndex(h=>h.id===l&&h.room===L),[d,t,s,a]=E.garden;e.box((d+s)/2,-.5,(t+a)/2,s-d,.42,a-t,u.slab,{r:.05}),e.box((d+s)/2,-.12,(t+a)/2,s-d-.5,.08,a-t-.5,u.grass,{mat:4}),e.box(5.4,-.1,4.6,11.16,.09,9.56,u.stone,{r:.01});let f=(l,L,h)=>{let[C,r,n,i]=E[l];e.box((C+n)/2,-.05,(r+i)/2,n-C,.05,i-r,L,{r:0,mat:h})};f("living",u.oak,1),f("kitchen",u.stone,2),f("study",u.oak,1),f("bath",u.tile,2),f("bedroom",u.oak,1),f("hall",u.oak,1),K(e,"x",0,-.08,10.88,[{at:1.8,wide:1.5},{at:4.8,wide:.8},{at:8,wide:1.6}]),K(e,"x",3.7,0,10.8,[{at:2.7,wide:.9,door:!0},{at:5.3,wide:.85,door:!0},{at:6.8,wide:.9,door:!0}]),K(e,"x",5,0,10.8,[{at:4.9,wide:1.3,door:!0},{at:7.1,wide:1.1,door:!0}]),K(e,"x",9.2,-.08,10.88,[{at:1.75,wide:1.9},{at:4.1,wide:1.5,door:!0},{at:8.5,wide:2.2}]),K(e,"z",0,.08,9.12,[{at:1.9,wide:1.2},{at:4.35,wide:.95,door:!0},{at:7.4,wide:1.6}]),K(e,"z",10.8,.08,9.12,[{at:1.9,wide:1.3},{at:7.2,wide:1.5}]),K(e,"z",3.6,.08,3.62,[]),K(e,"z",6,.08,3.62,[]),K(e,"z",6,5.08,9.12,[{at:7.6,wide:1.4,door:!0}]),e.box(2.75,0,7.25,3.5,.02,2.5,[.5,.36,.26],{mat:5,r:.008}),e.box(2.75,.004,7.25,3.2,.02,2.2,[.6,.47,.35],{mat:5,r:.008}),e.place(.72,7.3,Math.PI/2,()=>{e.box(0,.1,0,2.5,.3,.92,u.rust,{r:.07,mat:5}),e.box(0,.3,-.38,2.5,.48,.22,u.rust,{r:.09,mat:5});for(let l of[-1.16,1.16])e.box(l,.12,0,.22,.46,.92,u.rust,{r:.09,mat:5});for(let l of[-.52,.52])e.box(l,.36,.08,1.02,.17,.74,[.56,.22,.12],{r:.07,mat:5});e.box(-.82,.52,-.14,.42,.38,.14,u.linen,{r:.06,mat:5,tilt:-.35}),e.box(.86,.52,-.14,.4,.36,.14,u.olive,{r:.06,mat:5,tilt:-.35})}),e.tube(2.65,.33,7.3,.52,.52,.045,u.walnut),e.tube(2.65,0,7.3,.2,.16,.33,u.walnut),e.box(2.52,.375,7.42,.3,.03,.22,u.linen,{r:.006}),e.tube(2.86,.375,7.18,.045,.055,.09,u.clay),e.place(4.55,6.65,-2.2,()=>{e.box(0,.12,.04,.78,.26,.76,u.olive,{r:.09,mat:5}),e.box(0,.3,-.3,.78,.52,.2,u.olive,{r:.09,mat:5,tilt:-.14});for(let l of[-.34,.34])e.box(l,.2,.02,.15,.36,.7,u.olive,{r:.07,mat:5})}),e.box(2.4,0,5.26,2.9,.92,.34,u.walnut,{r:.01});for(let l=0;l<34;l++){let L=[u.linen,u.rust,u.olive,u.blue,u.clay,u.white][(l*5+l%4)%6],h=.17+l*7%5*.018;l%12<10&&e.box(1.08+l*.077,.92,5.27,.058,h,.2,L,{r:.004})}ge(e,.62,5.72,0,1.42,o("floor","living")),e.tube(5.42,.5,8.66,.27,.27,.03,u.walnut),e.tube(5.42,0,8.66,.03,.03,.5,u.walnut),ge(e,5.42,8.66,.53,.86,o("table","living")),Ea(e,.55,8.72,.48),e.box(9.03,0,5.4,3.3,.86,.62,u.olive,{r:.01}),e.box(9.03,.86,5.4,3.36,.045,.66,u.white,{r:.012}),e.box(10.42,0,6.35,.6,.86,1.3,u.olive,{r:.01}),e.box(10.42,.86,6.35,.64,.045,1.32,u.white,{r:.012}),e.box(9.05,.906,5.42,.56,.012,.42,u.ink,{r:.004});for(let[l,L]of[[8.92,5.33],[9.18,5.33],[8.92,5.53],[9.18,5.53]])e.tube(l,.918,L,.075,.075,.008,u.stone);e.tube(8.94,.925,5.52,.09,.1,.13,u.rust),e.box(10.4,.904,6.35,.4,.006,.52,u.ink,{r:.002}),e.tube(10.62,.9,6.35,.014,.014,.26,u.brass),e.box(10.38,0,8.72,.72,1.18,.72,u.white,{r:.03}),e.box(9.9,.906,5.36,.3,.03,.2,u.pine,{r:.008}),e.box(9.5,1.3,5.16,1.5,.035,.05,u.shade,{glow:o("counter","kitchen"),only:["see"]}),e.tube(7.72,.7,7.55,.66,.66,.045,u.pine),e.tube(7.72,0,7.55,.24,.07,.7,u.pine),ie(e,7.72,6.68,0,u.walnut),ie(e,7.72,8.42,Math.PI,u.walnut),ie(e,6.86,7.6,Math.PI/2,u.walnut),ie(e,8.6,7.5,-Math.PI/2,u.walnut),e.tube(7.78,.745,7.6,.13,.19,.07,u.clay);for(let[l,L]of[[7.74,7.58],[7.84,7.62],[7.78,7.68]])e.ball(l,.83,L,.052,[.62,.3,.09]);e.tube(7.72,1.46,7.55,.008,.008,.6,u.brass,{only:["see"]}),e.tube(7.72,1.3,7.55,.27,.06,.18,u.shade,{glow:o("pendant","kitchen"),only:["see"],open:!0}),e.box(.52,.7,1.35,.72,.04,1.75,u.pine,{r:.012});for(let l of[.56,2.14])e.box(.52,0,l,.62,.7,.04,u.pine);e.box(.36,.76,1.45,.04,.36,.62,u.ink,{r:.012}),e.box(.36,.74,1.45,.14,.03,.2,u.ink),e.box(.7,.74,1.45,.16,.018,.42,u.white,{r:.006}),e.box(.62,.74,2,.22,.05,.3,u.rust,{r:.006}),ie(e,1.28,1.45,-Math.PI/2-.3,u.rust),e.tube(.62,.74,.66,.08,.08,.02,u.brass,{only:["see"]}),e.tube(.62,.74,.66,.011,.011,.36,u.brass,{only:["see"]}),e.tube(.62,1.06,.66,.13,.05,.13,u.shade,{glow:o("desk","study"),only:["see"],open:!0}),e.box(2.2,0,1.9,1.5,.018,1.9,[.34,.2,.13],{mat:5,r:.006}),e.place(3.02,1.7,-Math.PI/2,()=>{e.box(0,.1,0,1.5,.26,.72,u.blue,{r:.08,mat:5}),e.box(0,.28,-.29,1.5,.42,.18,u.blue,{r:.08,mat:5}),e.box(.4,.38,-.08,.38,.34,.13,u.clay,{r:.05,mat:5,tilt:-.35})}),ge(e,3.1,.5,0,1.36,o("corner","study")),e.box(1,0,3.44,1.5,.72,.3,u.walnut,{r:.01}),e.tube(.6,.72,3.44,.07,.1,.15,u.white),e.ball(.6,.98,3.44,.15,[.16,.2,.09],{mat:6}),e.box(5.42,0,1.25,.86,.5,1.9,u.white,{r:.08}),e.box(5.42,.49,1.25,.64,.016,1.66,u.blue,{r:.006}),e.tube(5.42,.5,.36,.016,.016,.22,u.brass),e.box(4.3,.5,.32,.95,.24,.44,u.walnut,{r:.012}),e.tube(4.3,.74,.34,.15,.2,.1,u.white),e.box(4.3,.98,.1,.8,.2,.02,u.blue,{r:.004}),e.box(4.3,1.2,.14,.8,.045,.06,u.shade,{glow:o("mirror","bath"),only:["see"]}),e.box(3.86,0,1.75,.2,.78,.42,u.white,{r:.03}),e.tube(4.16,0,1.75,.14,.2,.4,u.white),e.box(4.5,0,2.75,1.05,.024,.62,u.clay,{mat:5,r:.008}),e.box(7.95,0,1.75,2.9,.02,2.5,[.46,.4,.33],{mat:5,r:.008}),e.box(7.95,.12,1.25,1.86,.2,2.1,u.walnut,{r:.02}),e.box(7.95,.12,.22,2,.78,.09,u.walnut,{r:.03}),e.box(7.95,.3,1.28,1.76,.2,2.02,u.white,{r:.07,mat:5}),e.box(7.95,.36,1.62,1.86,.19,1.42,u.clay,{r:.08,mat:5}),e.box(7.95,.41,.98,1.84,.17,.26,u.linen,{r:.07,mat:5});for(let l of[7.52,8.38])e.box(l,.48,.54,.7,.16,.42,u.white,{r:.07,mat:5,tilt:.24});for(let[l,L]of[[6.52,"left"],[9.42,"right"]])e.box(l,0,.42,.46,.46,.42,u.walnut,{r:.012}),ge(e,l,.5,.46,.84,o(L,"bedroom"));e.box(10.46,0,2.6,.5,1.16,1.7,u.pine,{r:.01});for(let l of[2.17,2.6,3.03])e.box(10.2,.05,l+.21,.012,1.04,.012,u.walnut);e.box(7.95,0,2.62,1.3,.34,.38,u.linen,{r:.06,mat:5}),e.box(5.2,0,4.36,8.2,.016,.72,u.rust,{mat:5,r:.006}),e.box(9.9,0,4.36,.9,.7,.34,u.walnut,{r:.012}),e.tube(9.9,.7,4.36,.07,.05,.24,u.clay);for(let[l,L]of[[1.6,"front"],[8.4,"back"]])e.tube(l,1.6,4.35,.006,.006,.45,u.brass,{only:["see"]}),e.ball(l,1.5,4.35,.11,u.shade,{glow:o(L,"hall"),only:["see"]});e.box(3,-.08,10.45,6.1,.08,2.3,u.pine.map(l=>l*.55),{mat:3,r:.01});for(let l=0;l<3;l++)e.box(-.72-l*.72,-.07,4.35,.6,.06,1.2,u.stone,{r:.015});e.place(4.5,10.45,-2.5,()=>{e.box(0,.2,.1,.66,.07,1.1,u.pine,{r:.02}),e.box(0,.27,.12,.6,.08,1.04,u.linen,{r:.035,mat:5}),e.box(0,.24,-.5,.62,.48,.08,u.linen,{r:.035,mat:5,tilt:-.5});for(let l of[-.28,.28])e.box(l,0,.1,.05,.2,.9,u.pine)}),e.tube(3.3,0,10.75,.2,.24,.32,u.stone),e.box(1.5,0,10.9,1.5,.36,.5,u.pine,{r:.02}),e.box(1.5,.36,10.9,1.44,.07,.46,u.linen,{r:.03,mat:5});let c=o("deck","garden");e.box(.5,0,10.9,.24,.03,.24,u.ink,{only:["see"]}),e.box(.5,.03,10.9,.17,.34,.17,u.shade,{glow:c,only:["see"],r:.03}),e.box(.5,.37,10.9,.24,.03,.24,u.ink,{only:["see"]});let x=o("path","garden");e.tube(-1.35,0,5.5,.018,.018,.5,u.ink,{only:["see"]}),e.tube(-1.35,.5,5.5,.075,.075,.1,u.shade,{glow:x,only:["see"]}),e.tube(-1.35,.6,5.5,.12,.1,.025,u.ink,{only:["see"]}),Me(e,11.95,10.9,2.5),Me(e,-1.5,-.7,2.2),Me(e,12,.2,1.9);for(let[l,L,h,C]of[[-1.6,1.4,.42,1],[-1.75,2.6,.3,1.25],[-1.6,7.4,.4,.9],[-1.7,8.7,.52,1.1],[-1.4,10.3,.36,1.3],[-1.6,11.4,.44,.9],[7.3,10.3,.4,1.1],[8.5,10.15,.32,1.35],[9.6,10.35,.46,.95],[7.9,11.4,.3,1.2],[10.4,11.5,.4,1.1],[12,8.6,.42,1],[11.9,7.2,.32,1.3],[12.05,5.6,.46,.95],[12,3.6,.36,1.2],[1.2,-.95,.34,1.1],[3.2,-1,.42,.95],[6.2,-.95,.36,1.2],[8.4,-1,.44,1],[10.4,-.95,.32,1.3]])Oa(e,l,L,h,C);for(let[l,L,h]of[[6.8,11.2,.16],[7.02,11.42,.1],[11.7,9.6,.18],[-1.9,6.2,.14],[12.3,4.6,.15]])e.ball(l,h*.3,L,h,u.stone,{flat:.7});return{vertices:new Float32Array(e.data),index:{see:new Uint32Array(e.lists.see),lamp:new Uint32Array(e.lists.lamp),sky:new Uint32Array(e.lists.sky)},stride:ye}}var H=512,te=4,Re=40,fa=[-7,19,-9],ce=T.length+1,De=`
vec2 pack(float d) { float v = clamp(d / ${Re.toFixed(1)}, 0.0, 0.9999) * 255.0; return vec2(floor(v) / 255.0, fract(v)); }
float unpack(vec2 v) { return (floor(v.x * 255.0 + 0.5) + v.y) / 255.0 * ${Re.toFixed(1)}; }
vec2 fold(vec3 v) {
  v /= abs(v.x) + abs(v.y) + abs(v.z);
  vec2 o = v.y >= 0.0 ? v.xz : (1.0 - abs(v.zx)) * vec2(v.x >= 0.0 ? 1.0 : -1.0, v.z >= 0.0 ? 1.0 : -1.0);
  return o * 0.5 + 0.5;
}
vec3 unfold(vec2 o) {
  o = o * 2.0 - 1.0;
  vec3 v = vec3(o.x, 1.0 - abs(o.x) - abs(o.y), o.y);
  if (v.y < 0.0) v.xz = (1.0 - abs(v.zx)) * vec2(v.x >= 0.0 ? 1.0 : -1.0, v.z >= 0.0 ? 1.0 : -1.0);
  return normalize(v);
}`,G=`#version 300 es
precision highp float;
precision highp int;`,Ha=`${G}
layout(location = 0) in vec3 position;
uniform mat4 view;
out vec3 world;
void main() { world = position; gl_Position = view * vec4(position, 1.0); }`,Ga=`${G}
${De}
in vec3 world;
uniform vec3 eye;
uniform bool top;
out vec4 o;
void main() { o = top ? vec4(world.y / 2.5, 0.0, 0.0, 1.0) : vec4(pack(distance(world, eye)), 0.0, 1.0); }`,na=`${G}
out vec2 uv;
void main() { uv = vec2(gl_VertexID & 1, gl_VertexID >> 1); gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0); }`,Va=`${G}
precision highp samplerCube;
${De}
in vec2 uv;
uniform samplerCube cube;
out vec4 o;
void main() { o = vec4(texture(cube, unfold(uv)).xy, 0.0, 1.0); }`,za=`${G}
in vec2 uv;
uniform sampler2D map;
uniform vec2 way;
out vec4 o;
void main() {
  float sum = 0.0, all = 0.0;
  for (int i = -10; i <= 10; i++) {
    float w = exp(-float(i * i) / 40.0);
    sum += texture(map, uv + way * float(i)).r * w;
    all += w;
  }
  o = vec4(sum / all, 0.0, 0.0, 1.0);
}`,Na=`${G}
layout(location = 0) in vec3 position;
layout(location = 1) in vec3 normal;
layout(location = 2) in vec3 color;
layout(location = 3) in vec2 kind;
uniform mat4 view;
out vec3 world, face, paint;
flat out ivec2 what;
void main() {
  world = position;
  face = normal;
  paint = color;
  what = ivec2(round(kind));
  gl_Position = view * vec4(position, 1.0);
}`,Wa=`${G}
#define LAMPS ${ce}
${De}
in vec3 world, face, paint;
flat in ivec2 what;
uniform sampler2D atlas, relief;
uniform vec4 ground;
uniform vec3 eye;
uniform vec3 at[LAMPS];
uniform vec3 light[LAMPS];
uniform vec4 home[LAMPS];
uniform vec3 fill;
out vec4 o;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float line(float v, float w) {
  float d = abs(fract(v) - 0.5), a = fwidth(v);
  return smoothstep(0.5 - w - a, 0.5 - w + a, d) * clamp(w * 2.0 / max(a, 1e-4), 0.0, 1.0);
}

float seen(int i, vec3 p, vec3 n, float spin) {
  vec3 to = p + n * (i == LAMPS - 1 ? 0.05 : 0.025) - at[i];
  float d = length(to);
  vec3 dir = to / d;
  vec3 u = normalize(abs(dir.y) > 0.9 ? cross(dir, vec3(1, 0, 0)) : cross(dir, vec3(0, 1, 0)));
  vec3 v = cross(dir, u);
  vec2 corner = vec2(i % ${te}, i / ${te});
  float wide = i == LAMPS - 1 ? 0.016 : 0.045, lit = 0.0;
  for (int k = 0; k < 16; k++) {
    float a = float(k) * 2.39996 + spin, r = sqrt((float(k) + 0.5) / 16.0) * wide;
    vec2 q = clamp(fold(dir + (u * cos(a) + v * sin(a)) * r), 0.002, 0.998);
    float far = unpack(texture(atlas, (corner + q) / ${te.toFixed(1)}).xy);
    lit += smoothstep(-0.05, 0.0, far - d + 0.02 + d * r * 0.7);
  }
  return lit / 16.0;
}

void main() {
  vec3 n = normalize(face);
  vec3 toEye = normalize(eye - world);
  if (dot(n, toEye) < 0.0 && what.y >= 0) n = -n;
  vec3 c = paint;
  float gloss = 0.0;
  bool flat_ = n.y > 0.7;
  if (what.x == 1 && flat_) {
    float row = world.z / 0.19;
    float shift = hash(vec2(floor(row), 3.0)) * 2.0;
    float board = hash(vec2(floor(row), floor(world.x / 1.5 + shift)));
    c *= 0.8 + 0.4 * board + 0.16 * (noise(vec2(world.x * 3.0, world.z * 42.0)) - 0.5);
    c *= 1.0 - 0.5 * max(line(row + 0.5, 0.035), line(world.x / 1.5 + shift + 0.5, 0.004));
    gloss = 0.16;
  } else if (what.x == 2 && flat_) {
    c *= 0.94 + 0.12 * hash(floor(world.xz / 0.3));
    c *= 1.0 - 0.32 * max(line(world.x / 0.3 + 0.5, 0.018), line(world.z / 0.3 + 0.5, 0.018));
    gloss = 0.22;
  } else if (what.x == 3 && flat_) {
    float row = world.x / 0.17;
    c *= (0.82 + 0.36 * hash(vec2(floor(row), 9.0))) * (1.0 - 0.7 * line(row + 0.5, 0.06));
  } else if (what.x == 4) {
    c *= 0.72 + 0.4 * noise(world.xz * 1.7) + 0.4 * noise(world.xz * 24.0);
  } else if (what.x == 5) {
    c *= 0.95 + 0.1 * noise((world.xz + world.y * 1.3) * 60.0);
  } else if (what.x == 6) {
    vec2 s = vec2(atan(n.z, n.x) * 9.0, n.y * 11.0) + world.xz * 9.0;
    vec3 w = vec3(noise(s), noise(s + 17.0), noise(s + 41.0)) - 0.5;
    n = normalize(n + w * 1.5);
    c *= 0.6 + 0.9 * noise(s * 1.4 + 5.0);
  }

  vec2 plan = (world.xz + n.xz * 0.12 - ground.xy) / (ground.zw - ground.xy);
  float around = texture(relief, plan).r * 2.5 - world.y;
  float open = 1.0 - 0.62 * smoothstep(0.0, 0.8, around);
  float spin = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.283;

  vec3 sum = fill * open * (0.6 + 0.4 * n.y);
  vec3 shine = vec3(0.0);
  for (int i = 0; i < LAMPS; i++) {
    if (light[i].r < 0.002) continue;
    vec3 to = at[i] - world;
    float d2 = dot(to, to);
    bool sky = i == LAMPS - 1;
    if (!sky && d2 > 64.0) continue;
    vec3 l = to * inversesqrt(d2);
    float face_ = max(dot(n, l), 0.0);
    float shape = sky ? 1.0 : (0.55 + 0.75 * smoothstep(0.3, 0.85, abs(l.y))) / (d2 + 0.22) * (1.0 - d2 / 64.0);
    if (face_ > 0.0) {
      float s = seen(i, world, n, spin);
      sum += light[i] * face_ * shape * s;
      if (gloss > 0.0) {
        float h = max(dot(n, normalize(l + toEye)), 0.0);
        shine += light[i] * shape * s * gloss * pow(h, 60.0) * 2.0;
      }
    }
    if (!sky) {
      // What the walls of the lamp's own room throw back.
      vec2 q = world.xz + n.xz * 0.1;
      vec2 in_ = smoothstep(home[i].xy - 0.07, home[i].xy + 0.07, q) * smoothstep(-home[i].zw - 0.07, -home[i].zw + 0.07, -q);
      sum += light[i] * 0.155 * open * in_.x * in_.y / (1.0 + d2 * 0.16);
    }
  }
  vec3 col = c * sum + shine;
  if (what.y >= 0) col = paint * 0.05 + c * sum * 0.4 + light[what.y] * vec3(1.0, 0.92, 0.8) * 1.5;

  col *= 1.25;
  col = clamp(col * (2.51 * col + 0.03) / (col * (2.43 * col + 0.59) + 0.14), 0.0, 1.0);
  col = pow(col, vec3(1.0 / 2.2));
  o = vec4(col + (hash(gl_FragCoord.yx) - 0.5) / 255.0, 1.0);
}`,Xa=`${G}
uniform mat4 view;
uniform vec3 low, high;
out vec3 world;
void main() {
  int v = gl_VertexID % 6, side = gl_VertexID / 6;
  vec2 q = vec2(v == 1 || v == 3 || v == 4, v == 2 || v == 4 || v == 5);
  int axis = side / 2;
  float s = float(side % 2);
  vec3 p = axis == 0 ? vec3(s, q) : axis == 1 ? vec3(q.x, s, q.y) : vec3(q, s);
  world = mix(low, high, p);
  gl_Position = view * vec4(world, 1.0);
}`,Ka=`${G}
in vec3 world;
uniform vec3 low, high, eye;
uniform vec4 tint;   // colour, strength
uniform float time;
uniform bool air;
out vec4 o;
float hash(vec3 p) { p = fract(p * 0.1031); p += dot(p, p.zyx + 31.32); return fract((p.x + p.y) * p.z); }
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  vec2 e = vec2(0, 1);
  return mix(
    mix(mix(hash(i), hash(i + e.yxx), f.x), mix(hash(i + e.xyx), hash(i + e.yyx), f.x), f.y),
    mix(mix(hash(i + e.xxy), hash(i + e.yxy), f.x), mix(hash(i + e.xyy), hash(i + e.yyy), f.x), f.y), f.z);
}
void main() {
  if (!air) { o = vec4(tint.rgb * tint.a, tint.a); return; }
  vec3 dir = normalize(world - eye);
  vec3 a = (low - world) / dir, b = (high - world) / dir;
  vec3 far = max(a, b);
  float reach = min(far.x, min(far.y, far.z));
  if (reach < 0.01) discard;
  float sum = 0.0, jitter = hash(vec3(gl_FragCoord.xy, 1.0));
  for (int i = 0; i < 6; i++) {
    vec3 p = world + dir * reach * (float(i) + jitter) / 6.0;
    vec3 k = (p - low) / (high - low);
    vec2 edge = smoothstep(vec2(0.0), vec2(0.22), k.xz) * smoothstep(vec2(0.0), vec2(0.22), 1.0 - k.xz);
    float wisp = noise(vec3(p.x * 1.3, p.y * 1.5 - time * 0.55, p.z * 1.3)) + 0.5 * noise(vec3(p.xz * 2.9, p.y * 3.0 - time * 0.9));
    sum += (0.35 + 0.65 * edge.x * edge.y) * smoothstep(0.35, 1.15, wisp) * (1.0 - k.y * 0.75);
  }
  float thick = (1.0 - exp(-sum / 6.0 * reach * 1.1)) * tint.a;
  o = vec4(tint.rgb * thick, thick * 0.35);
}`,Za=`${G}
uniform mat4 view;
uniform vec3 at, right, up;
uniform float size;
out vec2 q;
void main() {
  q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  gl_Position = view * vec4(at + (right * q.x + up * q.y) * size, 1.0);
}`,Ja=`${G}
in vec2 q;
uniform vec3 tint;
out vec4 o;
void main() {
  float r = length(q);
  float a = pow(max(1.0 - r, 0.0), 3.2) * 0.42 + exp(-r * r * 90.0) * 0.25;
  o = vec4(tint * a, 0.0);
}`,$a=(e,o)=>[e[0]-o[0],e[1]-o[1],e[2]-o[2]],Fe=(e,o)=>e[0]*o[0]+e[1]*o[1]+e[2]*o[2],ia=(e,o)=>[e[1]*o[2]-e[2]*o[1],e[2]*o[0]-e[0]*o[2],e[0]*o[1]-e[1]*o[0]],ca=e=>{let o=Math.hypot(...e)||1;return[e[0]/o,e[1]/o,e[2]/o]};function pa(e,o,d,t,s,a,f){let c=ca(o),x=ca(ia(c,d)),l=ia(x,c),L=1/Math.tan(t/2),h=L/s,C=(f+a)/(a-f),r=2*f*a/(a-f),n=[-Fe(x,e),-Fe(l,e),Fe(c,e)];return{right:x,up:l,forward:c,matrix:new Float32Array([x[0]*h,l[0]*L,-c[0]*C,c[0],x[1]*h,l[1]*L,-c[1]*C,c[1],x[2]*h,l[2]*L,-c[2]*C,c[2],n[0]*h,n[1]*L,n[2]*C+r,-n[2]])}}var ma=.36,Ce=class e{constructor(o,d){this.gl=o;this.canvas=d;U(this,"model");U(this,"block");U(this,"glow");U(this,"shape");U(this,"empty");U(this,"count",0);U(this,"atlas");U(this,"relief");let t=sa(),s=o.createBuffer();o.bindBuffer(o.ARRAY_BUFFER,s),o.bufferData(o.ARRAY_BUFFER,t.vertices,o.STATIC_DRAW);let a=f=>{let c=o.createVertexArray();o.bindVertexArray(c),o.bindBuffer(o.ARRAY_BUFFER,s);for(let[x,l,L]of[[0,3,0],[1,3,3],[2,3,6],[3,2,9]])o.enableVertexAttribArray(x),o.vertexAttribPointer(x,l,o.FLOAT,!1,t.stride*4,L*4);return o.bindBuffer(o.ELEMENT_ARRAY_BUFFER,o.createBuffer()),o.bufferData(o.ELEMENT_ARRAY_BUFFER,f,o.STATIC_DRAW),c};this.shape=a(t.index.see),this.count=t.index.see.length,this.empty=o.createVertexArray(),this.model=this.program(Na,Wa),this.block=this.program(Xa,Ka),this.glow=this.program(Za,Ja),this.atlas=this.texture(H*te,o.RG8,o.RG,o.NEAREST),this.relief=this.texture(512,o.R8,o.RED,o.LINEAR),this.bakeShadows(a(t.index.lamp),t.index.lamp.length,a(t.index.sky),t.index.sky.length)}static create(o){let d=o.getContext("webgl2",{alpha:!0,antialias:!0,premultipliedAlpha:!0});if(!d)return null;try{return new e(d,o)}catch{return null}}program(o,d){let{gl:t}=this,s=t.createProgram();for(let[f,c]of[[t.VERTEX_SHADER,o],[t.FRAGMENT_SHADER,d]]){let x=t.createShader(f);if(!x)throw new Error("no shader");if(t.shaderSource(x,c),t.compileShader(x),t.attachShader(s,x),!t.getShaderParameter(x,t.COMPILE_STATUS)&&!t.isContextLost())throw new Error(t.getShaderInfoLog(x)??"shader")}if(t.linkProgram(s),!t.getProgramParameter(s,t.LINK_STATUS)&&!t.isContextLost())throw new Error(t.getProgramInfoLog(s)??"program");let a=new Map;return{use:s,at:f=>(a.has(f)||a.set(f,t.getUniformLocation(s,f)),a.get(f)??null)}}activate(o){this.gl.useProgram(o.use)}texture(o,d,t,s){let{gl:a}=this,f=a.createTexture();a.bindTexture(a.TEXTURE_2D,f),a.texImage2D(a.TEXTURE_2D,0,d,o,o,0,t,a.UNSIGNED_BYTE,null);for(let[c,x]of[[a.TEXTURE_MIN_FILTER,s],[a.TEXTURE_MAG_FILTER,s],[a.TEXTURE_WRAP_S,a.CLAMP_TO_EDGE],[a.TEXTURE_WRAP_T,a.CLAMP_TO_EDGE]])a.texParameteri(a.TEXTURE_2D,c,x);return f}bakeShadows(o,d,t,s){let{gl:a}=this,f=this.program(Ha,Ga),c=this.program(na,Va),x=this.program(na,za),l=a.createTexture();a.bindTexture(a.TEXTURE_CUBE_MAP,l);for(let g=0;g<6;g++){let b=a.TEXTURE_CUBE_MAP_POSITIVE_X+g;a.texImage2D(b,0,a.RG8,H,H,0,a.RG,a.UNSIGNED_BYTE,null)}a.texParameteri(a.TEXTURE_CUBE_MAP,a.TEXTURE_MIN_FILTER,a.NEAREST),a.texParameteri(a.TEXTURE_CUBE_MAP,a.TEXTURE_MAG_FILTER,a.NEAREST);let L=a.createRenderbuffer();a.bindRenderbuffer(a.RENDERBUFFER,L),a.renderbufferStorage(a.RENDERBUFFER,a.DEPTH_COMPONENT24,H,H);let h=a.createFramebuffer(),C=a.createFramebuffer();a.bindFramebuffer(a.FRAMEBUFFER,h),a.framebufferRenderbuffer(a.FRAMEBUFFER,a.DEPTH_ATTACHMENT,a.RENDERBUFFER,L);let r=[[[1,0,0],[0,-1,0]],[[-1,0,0],[0,-1,0]],[[0,1,0],[0,0,1]],[[0,-1,0],[0,0,-1]],[[0,0,1],[0,-1,0]],[[0,0,-1],[0,-1,0]]];for(let g=0;g<ce;g++){let b=g<T.length?T[g].at:fa;a.bindFramebuffer(a.FRAMEBUFFER,h),a.enable(a.DEPTH_TEST),a.viewport(0,0,H,H),a.clearColor(1,1,0,1),this.activate(f),a.uniform3fv(f.at("eye"),b),a.uniform1i(f.at("top"),0),a.bindVertexArray(g<T.length?o:t),r.forEach(([M,V],q)=>{let _=a.TEXTURE_CUBE_MAP_POSITIVE_X+q;a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0,_,l,0),a.clear(a.COLOR_BUFFER_BIT|a.DEPTH_BUFFER_BIT);let{matrix:oe}=pa(b,M,V,Math.PI/2,1,.02,Re);a.uniformMatrix4fv(f.at("view"),!1,oe);let O=g<T.length?d:s;a.drawElements(a.TRIANGLES,O,a.UNSIGNED_INT,0)}),a.bindFramebuffer(a.FRAMEBUFFER,C),a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,this.atlas,0),a.disable(a.DEPTH_TEST),a.viewport(g%te*H,Math.floor(g/te)*H,H,H),this.activate(c),a.bindVertexArray(this.empty),a.activeTexture(a.TEXTURE0),a.bindTexture(a.TEXTURE_CUBE_MAP,l),a.drawArrays(a.TRIANGLE_STRIP,0,4)}let[n,i,S,p]=E.garden,w=this.texture(512,a.R8,a.RED,a.LINEAR);a.bindFramebuffer(a.FRAMEBUFFER,h),a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,this.relief,0),a.enable(a.DEPTH_TEST),a.viewport(0,0,512,512),a.clearColor(0,0,0,1),a.clear(a.COLOR_BUFFER_BIT|a.DEPTH_BUFFER_BIT),this.activate(f),a.uniform1i(f.at("top"),1);let I=S-n,v=p-i;a.uniformMatrix4fv(f.at("view"),!1,[2/I,0,0,0,0,0,-.1,0,0,2/v,0,0,-(n+S)/I,-(i+p)/v,0,1]),a.bindVertexArray(t),a.drawElements(a.TRIANGLES,s,a.UNSIGNED_INT,0),a.disable(a.DEPTH_TEST),this.activate(x),a.bindVertexArray(this.empty),a.bindFramebuffer(a.FRAMEBUFFER,C);for(let[g,b,M]of[[this.relief,w,[.055/I,0]],[w,this.relief,[0,.055/v]]])a.framebufferTexture2D(a.FRAMEBUFFER,a.COLOR_ATTACHMENT0,a.TEXTURE_2D,b,0),a.bindTexture(a.TEXTURE_2D,g),a.uniform2fv(x.at("way"),M),a.drawArrays(a.TRIANGLE_STRIP,0,4);a.bindFramebuffer(a.FRAMEBUFFER,null),a.deleteTexture(l),a.deleteTexture(w),a.deleteRenderbuffer(L),a.deleteFramebuffer(h),a.deleteFramebuffer(C)}eye(o){let{turn:d,rise:t,focus:s,distance:a}=o,f=[s[0]+Math.sin(d)*Math.cos(t)*a,s[1]+Math.sin(t)*a,s[2]+Math.cos(d)*Math.cos(t)*a],c=this.canvas.width/Math.max(1,this.canvas.height);return{eye:f,...pa(f,$a(s,f),[0,1,0],ma,c,4,120)}}draw(o,d){let{gl:t}=this;if(t.isContextLost())return;let s=this.eye(o);t.viewport(0,0,this.canvas.width,this.canvas.height),t.clearColor(0,0,0,0),t.enable(t.DEPTH_TEST),t.depthMask(!0),t.disable(t.BLEND),t.clear(t.COLOR_BUFFER_BIT|t.DEPTH_BUFFER_BIT);let a=this.model;this.activate(a),t.uniformMatrix4fv(a.at("view"),!1,s.matrix),t.uniform3fv(a.at("eye"),s.eye),t.uniform4fv(a.at("ground"),E.garden),t.uniform3f(a.at("fill"),.058,.048,.044),t.activeTexture(t.TEXTURE0),t.bindTexture(t.TEXTURE_2D,this.atlas),t.activeTexture(t.TEXTURE1),t.bindTexture(t.TEXTURE_2D,this.relief),t.uniform1i(a.at("atlas"),0),t.uniform1i(a.at("relief"),1);let f=new Float32Array(ce*3),c=new Float32Array(ce*3),x=new Float32Array(ce*4);T.forEach((n,i)=>{f.set(n.at,i*3);let S=o.bulbs[i],p=n.power*S**1.4*1.9;c.set([p,p*(.5+.12*S),p*(.17+.13*S)],i*3),x.set(E[n.room],i*4)}),f.set(fa,T.length*3),c.set([.155,.137,.135],T.length*3),t.uniform3fv(a.at("at"),f),t.uniform3fv(a.at("light"),c),t.uniform4fv(a.at("home"),x),t.bindVertexArray(this.shape),t.drawElements(t.TRIANGLES,this.count,t.UNSIGNED_INT,0),t.enable(t.BLEND),t.blendFunc(t.ONE,t.ONE_MINUS_SRC_ALPHA),t.depthMask(!1);let l=this.block;this.activate(l),t.bindVertexArray(this.empty),t.uniformMatrix4fv(l.at("view"),!1,s.matrix),t.uniform3fv(l.at("eye"),s.eye),t.uniform1f(l.at("time"),o.time);let L=(n,i,S,p,w)=>{t.uniform3fv(l.at("low"),n),t.uniform3fv(l.at("high"),i),t.uniform4f(l.at("tint"),...S,p),t.uniform1i(l.at("air"),w?1:0)},h=(n,i,S)=>{L(n,i,d,S,!1),t.drawArrays(t.TRIANGLES,18,6)};for(let[n,{warmth:i,work:S}]of Object.entries(o.heat)){let p=Math.min(.85,Math.abs(i)*.5+S*.35);if(p<.01)continue;let[w,I,v,g]=E[n],b=i+S>0?[1,.27,.07]:[.2,.42,.75],M=[w+.09,.02,I+.09],V=[v-.09,1.7,g-.09];L(M,V,b,p,!0);for(let q=0;q<6;q++){let _=q>>1;(q%2?s.eye[_]>V[_]:s.eye[_]<M[_])&&t.drawArrays(t.TRIANGLES,q*6,6)}}let C=(n,i,S)=>{let[p,w,I,v,g]=n,b=S/2;h([p-b,w,I-b],[v+b,w,I+b],i),h([p-b,w,g-b],[v+b,w,g+b],i),h([p-b,w,I+b],[p+b,w,g-b],i),h([v-b,w,I+b],[v+b,w,g-b],i)};o.hover&&o.hover.strength>.01&&C(Se(o.hover.room),o.hover.strength*.4,.05),C(o.outline,.95,.055);let r=this.glow;t.disable(t.DEPTH_TEST),this.activate(r),t.uniformMatrix4fv(r.at("view"),!1,s.matrix),t.uniform3fv(r.at("right"),s.right),t.uniform3fv(r.at("up"),s.up),T.forEach((n,i)=>{let S=o.bulbs[i];if(S<.01)return;let p=S*(.5+n.power*.4);t.uniform3fv(r.at("at"),n.at),t.uniform1f(r.at("size"),.8+n.power*.75),t.uniform3f(r.at("tint"),p,p*.58,p*.24),t.drawArrays(t.TRIANGLE_STRIP,0,4)})}pick(o,d,t){let s=this.eye(o),a=Math.tan(ma/2),f=this.canvas.width/Math.max(1,this.canvas.height),c=(d*2-1)*a*f,x=(1-t*2)*a,l=[0,1,2].map(r=>s.forward[r]+s.right[r]*c+s.up[r]*x),L=r=>{let n=(r-s.eye[1])/l[1];return[s.eye[0]+l[0]*n,s.eye[2]+l[2]*n]},h=([r,n],[i,S,p,w])=>r>i&&r<p&&n>S&&n<w,C=L(.35);for(let[r,n]of Object.entries(E))if(r!=="garden"&&h(C,n))return r;return h(L(0),E.garden)?"garden":null}dispose(){this.gl.getExtension("WEBGL_lose_context")?.loseContext()}};function Se(e){let[o,d,t,s]=E[e];return e==="garden"?[o+.02,-.07,d+.02,t-.02,s-.02]:[o,1.215,d,t,s]}var Te=.62,qe=.76,xa=Math.PI*2;function Ya(e){let o=getComputedStyle(e).getPropertyValue("--sec-accent").trim().slice(1),d=Number.parseInt(o,16);return[(d>>16&255)/255,(d>>8&255)/255,(d&255)/255]}function La({rooms:e,selected:o,onSelect:d}){let t=ue(null),s=ue(null),a=ue({rooms:e,selected:o,hover:null}),f=ue(null),[c,x]=ee(null),[l,L]=ee(!1);ae(()=>{a.current={rooms:e,selected:o,hover:c},f.current?.wake()},[e,o,c]),ae(()=>{let r=t.current;if(!r)return;let n=document.createElement("canvas");r.prepend(n);let i=Ce.create(n);if(!i){n.remove(),L(!0);return}let S=Ya(r),p=matchMedia("(prefers-reduced-motion: reduce)"),w=p.matches,I={turn:w?Te:Te-.7,rise:w?qe:qe+.16,focus:[5.2,-1,5.3],distance:54,bulbs:T.map(()=>0),heat:{},outline:Se(a.current.selected),hover:null,time:0},v={turn:Te,rise:qe},g={turn:0,rise:0},b=!1,M=!0,V=0,q=0,_=0,oe=k=>{V=0;let y=Math.min(.05,q?(k-q)/1e3:.016);q=k,_+=y;let{rooms:Z,selected:W,hover:J}=a.current,$=p.matches,j=0,R=(B,F,X)=>{let Y=$?F:B+(F-B)*(1-Math.exp(-X*y));return Math.abs(F-Y)<4e-4?F:(j=Math.max(j,Math.abs(F-Y)),Y)};!b&&!$&&(v.turn+=g.turn*y,v.rise+=g.rise*y,g.turn*=Math.exp(-3.4*y),g.rise*=Math.exp(-6*y),Math.abs(g.turn)<.004&&(g.turn=0),Math.abs(g.rise)<.004&&(g.rise=0),j=Math.max(j,Math.abs(g.turn),Math.abs(g.rise))),v.rise=Math.min(1.25,Math.max(.5,v.rise));let re=_<1.8?2.6:18;I.turn=R(I.turn,v.turn,re),I.rise=R(I.rise,v.rise,re);let[Le,ba,ka,Pa]=E[W],Ne=W==="garden"?0:.07;I.focus=[R(I.focus[0],5.2+((Le+ka)/2-5.2)*Ne,4),R(I.focus[1],-1,4),R(I.focus[2],5.3+((ba+Pa)/2-5.3)*Ne,4)];let va=n.width/Math.max(1,n.height),We=Math.max(61/va,45.5);I.distance=R(I.distance,W==="garden"?We:We*.98,4);let Aa=Se(W);I.outline=I.outline.map((B,F)=>R(B,Aa[F],11)),I.bulbs=T.map((B,F)=>{let X=Z.find(ke=>ke.id===B.room)?.lamps.find(ke=>ke.id===B.id),Y=$||_>.35+F*.09,Ke=X?.on&&Y?X.level/100:0;return R(I.bulbs[F],Ke,Ke>I.bulbs[F]?9:6.5)});let Xe=!1;for(let B of Z){if(B.target===null)continue;let F=I.heat[B.id]??{warmth:0,work:0},X=B.target-B.now,Y=Math.min(1,Math.max(0,X*.7));Y>0&&(Xe=!0),I.heat[B.id]={warmth:R(F.warmth,Math.max(-1,Math.min(1,(B.now-20)/4.5)),2.2),work:R(F.work,Y,2.2)}}if(J!==null||I.hover){let B=J??I.hover?.room??W,F=I.hover?.room===B?I.hover.strength:0,X=R(F,J&&J!==W?1:0,14);I.hover=X>0||J?{room:B,strength:X}:null}$||(I.time+=y),i.draw(I,S),(b||j>0||_<2||Xe&&!$)&&M?V=requestAnimationFrame(oe):q=0},O=()=>{!V&&M&&(V=requestAnimationFrame(oe))},Oe=new ResizeObserver(()=>{let k=Math.min(1.75,window.devicePixelRatio||1);n.width=Math.round(r.clientWidth*k),n.height=Math.round(r.clientHeight*k),(q||_)&&i.draw(I,S),O()});Oe.observe(r);let He=new IntersectionObserver(([k])=>{M=k.isIntersecting,M&&O()});He.observe(r),p.addEventListener("change",O),f.current={wake:O,push:k=>{v.turn+=k.turn,v.rise+=k.rise,O()},pick:(k,y)=>i.pick(I,k,y),hold:k=>{b=k,k&&(g.turn=0,g.rise=0),O()}};let N=null,be=0,Ge=k=>{k.button===0&&(N={x:k.clientX,y:k.clientY,at:k.timeStamp},be=0)},Ve=k=>{let y=r.getBoundingClientRect(),Z=k.clientX-y.left,W=k.clientY-y.top;if(!N){if(k.pointerType!=="mouse")return;x(k.target===n?i.pick(I,Z/y.width,W/y.height):null),s.current&&(s.current.style.transform=`translate(${Z+16}px, ${W+18}px)`);return}let J=k.clientX-N.x,$=k.clientY-N.y;if(be+=Math.abs(J)+Math.abs($),be<5)return;b||(b=!0,r.setPointerCapture(k.pointerId),r.dataset.held="true",x(null),f.current?.hold(!0));let j=k.pointerType==="touch",R=-J/y.width*4.4,re=j?0:$/y.height*1.6,Le=Math.max(.008,(k.timeStamp-N.at)/1e3);g.turn+=(R/Le-g.turn)*.35,g.rise+=(re/Le-g.rise)*.35,v.turn+=R,v.rise+=re,N={x:k.clientX,y:k.clientY,at:k.timeStamp},O()},xe=k=>{if(N){if(b)(k.timeStamp-N.at>80||p.matches)&&(g.turn=0,g.rise=0),g.turn=Math.max(-5,Math.min(5,g.turn)),g.rise=Math.max(-2,Math.min(2,g.rise));else if(k.type==="pointerup"&&k.target===n){let y=r.getBoundingClientRect(),Z=i.pick(I,(k.clientX-y.left)/y.width,(k.clientY-y.top)/y.height);Z&&r.dispatchEvent(new CustomEvent("room",{detail:Z}))}N=null,b=!1,delete r.dataset.held,O()}},ze=()=>x(null);return r.addEventListener("pointerdown",Ge),r.addEventListener("pointermove",Ve),r.addEventListener("pointerup",xe),r.addEventListener("pointercancel",xe),r.addEventListener("pointerleave",ze),()=>{Oe.disconnect(),He.disconnect(),p.removeEventListener("change",O),r.removeEventListener("pointerdown",Ge),r.removeEventListener("pointermove",Ve),r.removeEventListener("pointerup",xe),r.removeEventListener("pointercancel",xe),r.removeEventListener("pointerleave",ze),cancelAnimationFrame(V),f.current=null,i.dispose(),n.remove()}},[]),ae(()=>{let r=t.current;if(!r)return;let n=i=>d(i.detail);return r.addEventListener("room",n),()=>r.removeEventListener("room",n)},[d]);let h=r=>{let i={ArrowLeft:{turn:.26,rise:0},ArrowRight:{turn:-.26,rise:0},ArrowUp:{turn:0,rise:.12},ArrowDown:{turn:0,rise:-.12}}[r.key];i&&(r.preventDefault(),f.current?.push(i))},C=e.find(r=>r.id===c);return m.createElement("div",{className:P.stage},m.createElement("div",{ref:t,className:P.model,role:"group","aria-label":"Model of the house. Turn it with the arrow keys; choose a room in the list below.",tabIndex:l?-1:0,"data-over":c??void 0,onKeyDown:h},l&&m.createElement("p",{className:P.failed},"This browser cannot draw the model. Every room still works from the list."),m.createElement("div",{ref:s,className:P.tip,"data-on":C?!0:void 0,"aria-hidden":"true"},C&&m.createElement(m.Fragment,null,C.name," ",m.createElement("span",null,z(C.now),"\xB0")))),!l&&m.createElement("div",{className:P.turns},m.createElement("button",{type:"button","aria-label":"Turn the house left",onClick:()=>f.current?.push({turn:xa/8,rise:0})},m.createElement(ne,{size:18,strokeWidth:1.6,"aria-hidden":"true"})),m.createElement("button",{type:"button","aria-label":"Turn the house right",onClick:()=>f.current?.push({turn:-xa/8,rise:0})},m.createElement(fe,{size:18,strokeWidth:1.6,"aria-hidden":"true"}))))}var Ia=e=>Math.min(25,Math.max(15,e));function ha({on:e,label:o,onChange:d}){return m.createElement("button",{type:"button",role:"switch","aria-checked":e,"aria-label":o,className:P.switch,onClick:d},m.createElement("span",null))}function ga({label:e,text:o,min:d,max:t,step:s,value:a,mark:f,off:c,onChange:x}){let l=Math.round((t-d)/s)+1,L=c?-1:Math.round((a-d)/s),h=f===void 0?-1:Math.round((f-d)/s);return m.createElement("div",{className:P.dots},m.createElement("input",{type:"range","aria-label":e,"aria-valuetext":o,min:d,max:t,step:s,value:a,onChange:C=>x(Number(C.target.value))}),m.createElement("div",{"aria-hidden":"true"},Array.from({length:l},(C,r)=>m.createElement("i",{key:r,"data-full":r<=L||void 0,"data-end":r===L||void 0,"data-mark":r===h||void 0}))))}function Qa({room:e,onTarget:o}){if(e.target===null)return m.createElement("section",{className:P.heat,"aria-label":"Weather"},m.createElement("p",{className:P.big},z(e.now),"\xB0"),m.createElement("p",{className:P.say},"Dry and still. Frost after midnight."));let d=e.target-e.now,t=Math.round(Math.abs(d)*14),s=d>.04?`Warming to ${z(e.target)}\xB0, about ${t} min`:d<-.04?`Cooling to ${z(e.target)}\xB0, about ${t} min`:`Holding ${z(e.target)}\xB0`;return m.createElement("section",{className:P.heat,"aria-label":"Heating","data-work":d>.04||void 0},m.createElement("div",{className:P.reading},m.createElement("p",{className:P.big},z(e.now),"\xB0"),m.createElement("button",{type:"button","aria-label":"Half a degree cooler",disabled:e.target<=15,onClick:()=>o(Ia((e.target??0)-.5))},m.createElement(de,{size:20,strokeWidth:1.6,"aria-hidden":"true"})),m.createElement("button",{type:"button","aria-label":"Half a degree warmer",disabled:e.target>=25,onClick:()=>o(Ia((e.target??0)+.5))},m.createElement(se,{size:20,strokeWidth:1.6,"aria-hidden":"true"}))),m.createElement("p",{className:P.say},s),m.createElement(ga,{label:"Heating",text:`${z(e.target)} degrees`,min:15,max:25,step:.5,value:e.target,mark:e.now,onChange:o}))}function ja({lamp:e,onChange:o}){return m.createElement("li",{className:P.row,"data-on":e.on||void 0},m.createElement("div",null,m.createElement("span",{className:P.name},e.name),m.createElement("span",{className:P.state},e.on?`${e.level} %`:"Off")),m.createElement(ha,{on:e.on,label:e.name,onChange:()=>o({on:!e.on})}),m.createElement(ga,{label:`${e.name}, brightness`,text:e.on?`${e.level} per cent`:"Off",min:5,max:100,step:5,value:e.level,off:!e.on,onChange:d=>o({level:d,on:!0})}))}function Ca(){let[e,o]=ee(ua),[d,t]=ee("living"),[s,a]=ee("Evening"),f=$e(),c=e.find(r=>r.id===d)??e[0],x=Je((r,n)=>{a(null),o(i=>i.map(S=>S.id===r?n(S):S))},[]),l=e.some(r=>r.target!==null&&Math.abs(r.target-r.now)>.04);ae(()=>{if(!l)return;let r=setInterval(()=>{o(n=>n.map(i=>{if(i.target===null||Math.abs(i.target-i.now)<.04)return i;let S=Math.round((i.now+Math.sign(i.target-i.now)*.1)*10)/10;return{...i,now:S}}))},900);return()=>clearInterval(r)},[l]);let L=r=>{a(r.name),o(n=>n.map(i=>({...i,target:i.target===null?null:r.targets[i.id]??i.target,lamps:i.lamps.map(S=>{let p=r.lamps[`${i.id}.${S.id}`];return p?{...S,on:!0,level:p}:{...S,on:!1}})})))},h=e.flatMap(r=>r.lamps).filter(r=>r.on),C=Math.round(h.reduce((r,n)=>r+n.watts*n.level/100,0)+e.reduce((r,n)=>r+(n.device.on?n.device.watts:0),0));return m.createElement("main",{className:P.app},m.createElement("header",{className:P.head},m.createElement("h1",null,"14 Alder Lane"),m.createElement("p",null,"Thursday, 20:31. ",h.length," ",h.length===1?"lamp":"lamps"," on, using ",C," W")),m.createElement("fieldset",{className:P.scenes},m.createElement("legend",{className:P.hidden},"Set the whole house to"),la.map(r=>m.createElement("button",{key:r.name,type:"button","aria-pressed":s===r.name,onClick:()=>L(r)},r.name)),m.createElement("button",{type:"button","aria-pressed":h.length===0,onClick:()=>{a(null),o(r=>r.map(n=>({...n,lamps:n.lamps.map(i=>({...i,on:!1}))})))}},"Lights off")),m.createElement(La,{rooms:e,selected:d,onSelect:t}),m.createElement("nav",{className:P.rooms,"aria-label":"Rooms"},e.map(r=>m.createElement("button",{key:r.id,type:"button","aria-current":r.id===d||void 0,onClick:n=>{t(r.id),n.currentTarget.scrollIntoView({block:"nearest",inline:"center"})}},m.createElement("span",{className:P.lit,"aria-hidden":"true"},r.lamps.map(n=>m.createElement("i",{key:n.id,style:{opacity:n.on?.35+n.level/100*.65:.14}}))),m.createElement("span",null,r.name),m.createElement("span",{className:P.temp},z(r.now),"\xB0")))),m.createElement("aside",{className:P.panel,"aria-labelledby":f},m.createElement("div",{className:P.intro},m.createElement("h2",{id:f},c.name),m.createElement("p",null,c.note)),m.createElement(Qa,{key:`heat-${c.id}`,room:c,onTarget:r=>x(c.id,n=>({...n,target:r}))}),m.createElement("ul",{className:P.lamps,"aria-label":"Lamps"},c.lamps.map(r=>m.createElement(ja,{key:`${c.id}-${r.id}`,lamp:r,onChange:n=>x(c.id,i=>({...i,lamps:i.lamps.map(S=>S.id===r.id?{...S,...n}:S)}))}))),m.createElement("div",{className:`${P.row} ${P.device}`,"data-on":c.device.on||void 0},m.createElement("div",null,m.createElement("span",{className:P.name},c.device.name),m.createElement("span",{className:P.state},c.device.on?c.device.busy:c.device.idle)),m.createElement(ha,{on:c.device.on,label:c.device.name,onChange:()=>x(c.id,r=>({...r,device:{...r.device,on:!r.device.on}}))}))))}var et=aa({subsets:["latin"],variable:"--font-house"});function pe(){return m.createElement("div",{className:`${P.root} ${et.variable}`},m.createElement(Ca,null))}var Ee=e=>typeof e=="function"||e&&typeof e=="object"&&e.$$typeof,Sa=void 0,wa=Ee(pe)?pe:Ee(Sa)?Sa:Object.values(me).find(Ee),we=document.getElementById("root");we&&wa?Qe(we).render(m.createElement(wa)):we&&(we.textContent="Template failed to load.");})();
