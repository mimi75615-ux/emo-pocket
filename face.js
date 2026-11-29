import {poses, expressions} from './catalog.js';

function geometry(id, side, mood) {
  const {eye, variation} = expressions[id];
  const [w,h,right,tilt,lift] = poses[eye];
  const spread = variation % 5 - 2;
  const lean = Math.floor(variation / 5) - 2;
  const sleepy=mood==='sleep', delighted=mood==='happy', startled=mood==='shock';
  const openness=sleepy?.14:delighted?.67:startled?1.28:mood==='bored'?.64:1;
  const incline=mood==='cross'?-.28:mood==='sad'?.23:delighted?-.12:0;
  return [side * (64 + spread * 2.8), side * (lift + lean * 1.6),
    w + lean * 1.15, Math.min(59,h * (side === 1 ? right : 1) * openness),
    side * (tilt+incline) + lean * .035, .53 + spread * .055];
}

// A single closed outline per eye. Morph both outlines in place between poses.
function paint(c, from, to, mix, blink, wink, winkSide=1, oldMood='', mood='', ink='#68edf3') {
  c.fillStyle = ink;
  for (const side of [-1,1]) {
    const a = geometry(from, side, oldMood), b = geometry(to, side, mood);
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
 let previousTime=0,oldMood='',mood='',ink;
 let shown=-1,old=-1,changed=0,blinkAt=2200,x=0,y=0,gx=0,gy=0,lookAt=0;
 function frame(t){
   if(!pet.dataset.expression){requestAnimationFrame(frame);return}
   const id=Number(pet.dataset.expression),asleep=pet.dataset.state==='sleep';
   const dt=Math.max(0,Math.min(64,t-previousTime));previousTime=t;
   if(shown!==id){old=shown;oldMood=mood;shown=id;mood=pet.dataset.state;changed=t}
   if(t>lookAt){gx=(Math.random()-.5)*22;gy=(Math.random()-.5)*9;lookAt=t+1300+Math.random()*2000}
   if(t>blinkAt+180)blinkAt=t+2200+Math.random()*3100;
   const restless=!reduce.matches&&!asleep&&pet.dataset.tracking!=='true';
   const follow=1-Math.exp(-dt/105);
   x+=((restless?gx:0)-x)*follow;y+=((restless?gy:0)-y)*follow;
   const blinkTime=t-blinkAt;
   const lid=blinkTime<65?Math.max(0,blinkTime/65):Math.max(0,1-(blinkTime-65)/115);
   const blink=asleep||reduce.matches?1:1-.94*lid*lid*(3-2*lid);
   c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height);const s=Math.min(canvas.width/400,canvas.height/240);
   c.translate(canvas.width/2,canvas.height/2);c.scale(s,s);c.translate(x,y);
   if(!ink){
     ink=c.createLinearGradient(0,-55,0,55);
     ink.addColorStop(0,'#b7fff8');ink.addColorStop(.45,'#76f4f0');ink.addColorStop(1,'#38cbdc');
   }
   const {eye,variation}=expressions[id];
   const age=t-changed;
   const mix=reduce.matches?1:Math.min(1,age/(mood==='shock'?235:420+variation*5));
   const phase=(t-changed-700)/360;
   const playful=['play','free'].includes(pet.dataset.state);
   const cue=pet.dataset.cue||'',left=cue.startsWith('touch-left-'),right=cue.startsWith('touch-right-');
   const wink=(playful||left||right)&&!reduce.matches&&phase>0&&phase<1?1-.92*Math.sin(Math.PI*phase)**2:1;
   if(!reduce.matches){
     const beat=age/1000;
     // A glance has an approach, a short fixation and a slower release.
     const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)};
     if(restless){
       const start=170+(variation%5)*90,travel=200+Math.floor(variation/5)*32;
       const travelIn=smooth((age-start)/travel);
       const release=smooth((age-start-travel-360-(eye%5)*90)/(travel*1.65));
       const envelope=travelIn*(1-release);
       const angle=(eye*137.5+variation*7)*Math.PI/180;
       c.translate(Math.cos(angle)*(12+variation*.5)*envelope,Math.sin(angle)*8*envelope);
     }
     if(cue.startsWith('read-'))c.translate(-14*Math.cos(beat*Math.PI),4);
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
   paint(c,old<0?shown:old,shown,mix*mix*(3-2*mix),blink,wink,left?-1:1,oldMood,mood,ink);requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);
}
