import {expressions,portraits,mouths} from './catalog.js';
const ink='#69edf4',pink='#ff9db9',night='#052a33';
const paths={
 arc:'M-36 8 Q0 -45 36 8',closed:'M-32 0 Q0 14 32 0',zig:'M-32 6 L-12 -7 L4 6 L23 -7 L33 2',
 cross:'M-17 -17L17 17 M17 -17L-17 17',
 heart:'M0 30 C-60 -4 -27 -45 0 -19 C30 -48 58 -2 0 30Z',
 star:'M0 -34L9 -10L34 -10L14 6L21 31L0 17L-21 31L-14 6L-34 -10L-9 -10Z',
 spark:'M0 -35Q4 -4 29 0Q5 4 0 34Q-5 5 -29 0Q-4 -4 0 -35Z',
 crescent:'M-34 10Q0 -38 34 10Q0 -6 -34 10Z',moon:'M19 -27A32 32 0 1 0 24 24Q-12 18 19 -27Z',
 cat:'M-34 -6Q-3 -31 32 -11Q18 22 -3 23Q-24 23 -34 -6Z',
 angry:'M-34 -19L33 -2Q22 28 -1 24Q-22 23 -34 -19Z',
 droop:'M-32 -4Q-6 1 31 -16Q32 24 0 26Q-29 27 -32 -4Z',
 sleepy:'M-34 2Q0 9 34 -7Q19 22 0 19Q-21 21 -34 2Z'
};
const cached=new Map();
function path(c,d,fill=false){if(!cached.has(d))cached.set(d,new Path2D(d));c[fill?'fill':'stroke'](cached.get(d))}
function oval(c,x,y,w,h,fill=true){c.beginPath();c.ellipse(x,y,w,h,0,0,2*Math.PI);fill?c.fill():c.stroke()}
function eye(c,kind){
 if(paths[kind]){path(c,paths[kind],!['arc','closed','zig','cross'].includes(kind));return}
 if(kind==='spiral'){c.beginPath();for(let i=0;i<100;i++){const r=i*.30,a=i*.15;c.lineTo(r*Math.cos(a),r*Math.sin(a))}c.stroke();return}
 const heights={round:34,wide:39,side:29,narrow:18,slit:6,ring:35,pin:33,downcast:27,tear:31,flat:11};
 oval(c,0,0,35,heights[kind],kind!=='ring');
 if(kind==='ring'){oval(c,0,0,8,8);return}
 if(['side','wide','pin','downcast','tear'].includes(kind)){
   c.fillStyle=night;oval(c,kind==='side'?17:0,kind==='downcast'?12:0,kind==='pin'?4:10,kind==='pin'?4:11);c.fillStyle=ink;
   if(kind==='tear'){c.fillStyle='#9edaff';path(c,'M15 21Q5 34 9 38Q18 46 22 36Q24 32 15 21Z',true)}
 }
}
const brows={flat:'M-19 -46Q0 -49 18 -46',lift:'M-21 -48Q-1 -62 21 -53',arch:'M-22 -45Q0 -60 22 -45',down:'M-22 -54L20 -43',tent:'M-20 -44Q-4 -45 18 -57'};
function detail(c,key){
 c.lineWidth=2.8;
 if(['dimples','dimple'].includes(key)){path(c,'M22 -3Q27 -2 27 2');if(key==='dimples')path(c,'M-22 -3Q-27 -2 -27 2')}
 if(key==='tongue'||key==='blep'){c.fillStyle=pink;oval(c,key==='blep'?6:0,key==='blep'?11:12,key==='blep'?6:9,key==='blep'?9:3)}
 if(key==='teeth'||key==='uvula'||key==='tooth'){c.fillStyle=night;if(key==='teeth')path(c,'M-16 -3L16 -3L12 2L-12 2Z',true);else oval(c,6,1,3,4)}
 if(key==='grit')path(c,'M-19 0L19 0 M-10 -5L-10 6 M0 -5L0 6 M10 -5L10 6');
 if(key==='blush'||key==='puff'||key==='freckles'){for(const side of [-1,1]){c.save();c.scale(side,1);c.fillStyle=pink;
   if(key==='blush')oval(c,76,-8,10,4);if(key==='puff')path(c,'M55 -13Q66 -3 54 5');if(key==='freckles')for(const [x,y] of [[60,-8],[68,-5],[64,-1]])oval(c,x,y,1.7,1.7);c.restore()}}
 if(key==='tear'||key==='sweat'){c.fillStyle='#9adaff';c.save();c.translate(key==='tear'?75:110,key==='tear'?-19:-67);path(c,'M0 -6Q-8 6 -4 10Q3 15 6 8Q7 5 0 -6Z',true);c.restore()}
 if(key==='bubble'){oval(c,15,-4,6,6,false);oval(c,22,-12,3,3,false)}
 if(key==='sleep')path(c,'M34 -20L45 -20L34 -11L45 -11');
 if(key==='cover'){c.fillStyle=night;oval(c,-10,6,12,6);oval(c,10,6,12,6);oval(c,-10,6,12,6,false);oval(c,10,6,12,6,false)}
}
// Deterministic resting portrait. Eye and mouth outlines change even when the clock is frozen.
export function drawPortrait(c,id,blink=1){
 const e=expressions[id],p=portraits[e.eye],m=mouths[e.mouth];
 c.save();c.lineCap=c.lineJoin='round';c.strokeStyle=c.fillStyle=ink;
 for(let i=0;i<2;i++){c.save();c.translate(i?78:-78,-9);c.scale(i?-1:1,1);c.lineWidth=3.4;
   path(c,brows[p[3]==='one'?(i?'flat':'lift'):p[3]]);c.scale(1,blink);c.lineWidth=5;eye(c,p[i+1]);c.restore()}
 c.translate(0,48);c.lineWidth=m[3]==='ring'?4:3.8;path(c,m[2],m[3]==='fill');detail(c,m[4]);c.restore();
}
export function animateFace(pet){
 const canvas=pet.querySelector('canvas'),c=canvas.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 new ResizeObserver(()=>{const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(r.width*d));canvas.height=Math.max(1,Math.round(r.height*d))}).observe(canvas);
 let shown=-1,old=-1,changed=0,blinkAt=2200,x=0,y=0,gx=0,gy=0,lookAt=0;
 function frame(t){
   const id=Number(pet.dataset.expression||0),asleep=pet.dataset.state==='sleep';
   if(shown!==id){old=shown;shown=id;changed=t}
   if(t>lookAt){gx=(Math.random()-.5)*22;gy=(Math.random()-.5)*9;lookAt=t+1300+Math.random()*2000}
   if(t>blinkAt+180)blinkAt=t+2200+Math.random()*3100;
   const restless=!reduce.matches&&!asleep&&pet.dataset.tracking!=='true';
   x+=((restless?gx:0)-x)*.09;y+=((restless?gy:0)-y)*.09;
   const blink=asleep?.10:!reduce.matches&&t>=blinkAt?1-.94*Math.sin(Math.PI*(t-blinkAt)/180)**2:1;
   c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height);const s=Math.min(canvas.width/400,canvas.height/240);
   c.translate(canvas.width/2,canvas.height/2);c.scale(s,s);c.translate(x,y);
   const mix=reduce.matches?1:Math.min(1,(t-changed)/320);
   if(old>=0&&mix<1){c.globalAlpha=1-mix;drawPortrait(c,old,blink)}
   c.globalAlpha=mix;drawPortrait(c,shown,blink);c.globalAlpha=1;requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}
