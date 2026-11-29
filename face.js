import {poses, expressions} from './catalog.js';

function geometry(id, side) {
  const {eye, variation} = expressions[id];
  const [w,h,right,tilt,lift] = poses[eye];
  const spread = variation % 5 - 2;
  const lean = Math.floor(variation / 5) - 2;
  return [side * (64 + spread * 2.8), side * (lift + lean * 1.6),
    w + lean * 1.15, Math.min(54, h * (side === 1 ? right : 1)),
    side * tilt + lean * .035, .53 + spread * .055];
}

// A single closed outline per eye. Morph both outlines in place between poses.
function paint(c, from, to, mix, blink, wink, winkSide=1) {
  c.fillStyle = '#68edf3';
  for (const side of [-1,1]) {
    const a = geometry(from, side), b = geometry(to, side);
    const [x,y,w,h,angle,k] = b.map((v,i)=>a[i]+(v-a[i])*mix);
    c.save(); c.translate(x,y); c.rotate(angle);
    c.scale(1, Math.max(.07, blink * (side===winkSide ? wink : 1)));
    c.beginPath(); c.moveTo(0,-h);
    c.bezierCurveTo(w*k,-h,w,-h*k,w,0);
    c.bezierCurveTo(w,h*k,w*k,h,0,h);
    c.bezierCurveTo(-w*k,h,-w,h*k,-w,0);
    c.bezierCurveTo(-w,-h*k,-w*k,-h,0,-h);
    c.closePath(); c.fill(); c.restore();
  }
}
export function drawPortrait(c,id){paint(c,id,id,1,1,1)}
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
   const phase=(t-changed-700)/360;
   const playful=['play','free'].includes(pet.dataset.state);
   const cue=pet.dataset.cue||'',left=cue.startsWith('touch-left-'),right=cue.startsWith('touch-right-');
   const wink=(playful||left||right)&&!reduce.matches&&phase>0&&phase<1?1-.92*Math.sin(Math.PI*phase)**2:1;
   if(!reduce.matches){
     const beat=(t-changed)/1000;
     if(cue.startsWith('read-'))c.translate(15*((beat%2)-1),4);
     if(cue.startsWith('piano-'))c.translate(10*Math.sin(beat*4),3*Math.cos(beat*6));
     if(cue.startsWith('fishing-'))c.translate(3, cue==='fishing-2'?-8:6);
     if(cue==='unanswered')c.translate(-16,6);
     if(cue.startsWith('touch-forehead-'))c.translate(0,-8);
     if(cue==='halloween-1')c.translate(5*Math.sin(beat*18)*Math.exp(-beat),-5);
     if(cue.startsWith('remembrance-'))c.translate(0,7);
     if(cue.startsWith('birthday-')||cue.startsWith('newyear-'))c.translate(0,-5*Math.abs(Math.sin(beat*2)));
     if(cue.startsWith('christmas-'))c.translate(5*Math.sin(beat),-4);
     if(cue.startsWith('victory-'))c.translate(0,-7);
   }
   paint(c,old<0?shown:old,shown,mix*mix*(3-2*mix),blink,wink,left?-1:1);requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}
