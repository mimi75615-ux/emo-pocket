import {offsetAt} from './mind.js';
// Eye silhouettes are drawn in a 400 × 240 coordinate system.
export const faces={
  awake:['জেগে আছে',72,0,0,2], curious:['কৌতূহল',72,-9,-3,4],
  happy:['খুশি',52,-2,2,12], giggle:['খিলখিল',36,-5,5,13],
  wink:['চোখ টিপছে',72,-7,2,9], tease:['ভেংচি',60,-8,4,6],
  peek:['উঁকি',75,-4,4,3], hide:['লুকোচুরি',13,0,0,1],
  tiptoe:['পা টিপে উঁকি',62,-7,-4,4], dodge:['ফাঁকি',63,-11,-8,7],
  dance:['নাচ',57,4,-4,11], bounce:['লাফালাফি',54,-6,6,12],
  star:['মুগ্ধ',72,0,0,9], love:['আদুরে',65,0,0,11],
  shy:['লাজুক',42,-10,10,5], proud:['গর্বিত',52,8,-8,5],
  puzzled:['ধাঁধায় পড়েছে',75,-14,10,1], suspicious:['সন্দেহ',32,9,-7,0],
  dizzy:['মাথা ঘুরছে',65,0,0,-2], bored:['বিরক্ত',29,1,-1,-2],
  grumpy:['রাগ',48,17,-17,-7], sulk:['অভিমান',50,-13,12,-9],
  sad:['মন খারাপ',47,-16,16,-11], startled:['চমক',88,0,0,9],
  surprise:['অবাক',96,-3,3,9], sneeze:['হাঁচি',18,11,-11,7],
  yawn:['হাই',25,0,0,18], sleep:['ঘুম',7,2,-2,0]
};
function symbol(ctx,kind,t){
  ctx.beginPath();
  if(kind==='love'){
    ctx.moveTo(0,31);ctx.bezierCurveTo(-65,-7,-30,-43,0,-21);
    ctx.bezierCurveTo(30,-43,65,-7,0,31);ctx.fill();
  }else if(kind==='star'){
    for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?14:32;ctx.lineTo(r*Math.cos(a),r*Math.sin(a))}
    ctx.closePath();ctx.fill();
  }else{
    for(let i=0;i<90;i++){const r=i*.34,a=i*.16+t/420;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r)}
    ctx.lineWidth=4;ctx.stroke();
  }
}
export function animateFace(pet){
  const canvas=pet.querySelector('canvas'),c=canvas.getContext('2d'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
  new ResizeObserver(()=>{const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=Math.max(1,Math.round(r.width*d));canvas.height=Math.max(1,Math.round(r.height*d))}).observe(canvas);
  let state=[82,-9,-3,4],previous='',since=0,last=0,blinkAt=2200,glanceAt=0,gx=0,target=0;
  function frame(t){
    const m=pet.dataset.mood,values=faces[m]||faces.awake;
    if(previous!==m){previous=m;since=t}
    const ease=reduce.matches?1:1-Math.exp(-Math.min(64,t-last)/100);last=t;
    state=state.map((n,i)=>n+(values[i+1]-n)*ease);
    const [height,left,right,mouth]=state,age=t-since,move=reduce.matches?0:1,phase=age/210;
    if(t>blinkAt+190)blinkAt=t+1900+Math.random()*3400;
    const blink=t>=blinkAt?1-move*.94*Math.sin(Math.PI*(t-blinkAt)/190)**2:1;
    if(t>glanceAt){target=(Math.random()-.5)*15;glanceAt=t+1900+Math.random()*2100}
    gx+=(target-gx)*ease;
    let x=pet.dataset.tracking==='true'?0:gx*move,y=Math.sin(t/850)*1.6*move,roll=0;
    if(m==='hide')y+=56;if(m==='peek'||m==='tiptoe'){x+=Math.sin(phase*.42)*24*move;y+=20}
    if(m==='dodge')x+=move*48*Math.sin(phase*.85);
    if(m==='dance'){roll=.14*Math.sin(phase)*move;x+=19*Math.sin(phase)*move}
    if(['bounce','giggle'].includes(m))y-=Math.abs(Math.sin(phase*1.7))*(m==='bounce'?18:7)*move;
    if(m==='shy'){y+=12;x-=10}if(m==='puzzled')roll=.11;
    if(m==='sneeze'||m==='startled')y-=13*Math.exp(-age/550)*Math.sin(age/56)*move;
    if(move&&pet.dataset.track){
      const progress=(t-Number(pet.dataset.beatStart))/Number(pet.dataset.beatMs);
      if(progress>=0&&progress<1){
        const [dx,dy,tilt]=offsetAt(Number(pet.dataset.track),progress);x+=dx;y+=dy;roll+=tilt;
      }
    }
    c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height);const scale=Math.min(canvas.width/400,canvas.height/240);
    c.translate(canvas.width/2,canvas.height/2);c.scale(scale,scale);c.translate(x,y);c.rotate(roll);
    c.fillStyle=c.strokeStyle='#63eaf2';c.lineCap=c.lineJoin='round';
    for(const side of [-1,1]){
      c.save();c.translate(side*81,-9+(m==='curious'?side*5:0));c.rotate((side<0?left:right)*Math.PI/180);
      if(['love','star','dizzy'].includes(m)){c.scale(1,blink);c.beginPath();c.arc(0,0,36,0,Math.PI*2);c.fill();c.scale(.57,.57);c.fillStyle=c.strokeStyle='#06383f';symbol(c,m,move*t)}
      else{
        const wink=side<0&&['wink','tease'].includes(m);
        const h=Math.max(3,(wink?7:height)*blink*(side<0&&m==='puzzled'?.62:1));
        c.beginPath();c.ellipse(0,0,36,h/2,0,0,Math.PI*2);c.fill();
        if(['happy','giggle','dance','bounce','shy','proud'].includes(m)){
          c.globalCompositeOperation='destination-out';c.beginPath();c.ellipse(0,h*.58,38,h*.40,0,0,Math.PI*2);c.fill();
        }
      }
      c.restore();
    }
    if(m!=='sleep'&&m!=='hide'){
      c.beginPath();c.lineWidth=3.6;
      if(['yawn','surprise','startled','sneeze'].includes(m)){c.ellipse(0,44,6,Math.max(1,mouth*.76),0,0,2*Math.PI);c.fill()}
      else{c.moveTo(-9,44);c.quadraticCurveTo(0,44+mouth,9,44);c.stroke()}
      if(m==='tease'){c.fillStyle='#fa98ba';c.beginPath();c.ellipse(3,51,5,7,.1,0,2*Math.PI);c.fill()}
      if(m==='shy'||m==='sad'){
        c.fillStyle=m==='shy'?'#fa98ba':'#87cefa';for(const side of [-1,1]){c.beginPath();c.ellipse(side*100,17, m==='shy'?8:3,m==='shy'?3:6,0,0,2*Math.PI);c.fill()}
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
