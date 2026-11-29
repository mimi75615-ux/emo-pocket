// Coordinates are in the face's own 400 × 240 drawing area.
const expressions = {
  awake:    [70, 82,  0,  0, 0,  3, 0],
  curious:  [63, 92, -7, -3, 0,  5, 6],
  happy:    [82, 51,  0,  0, 1, 10, 0],
  sulk:     [71, 54, 11, -8, 0, -5, 5],
  surprise: [58, 92, -3,  3, 0,  9, 0],
  yawn:     [78, 32,  2, -2, 0, 19, 0],
  sleep:    [77,  6,  3, -3, 0,  0, 0]
};
export function animateFace(pet) {
  const canvas=pet.querySelector('canvas'), ctx=canvas.getContext('2d');
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let state=expressions.curious.slice(), last=0, mood='', changed=0;
  let blinkAt=2400, glanceAt=0, look=0, target=0, nextLook=0;
  const resize=()=>{
    const r=canvas.getBoundingClientRect(), d=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.max(1,Math.round(r.width*d));canvas.height=Math.max(1,Math.round(r.height*d));
  };
  new ResizeObserver(resize).observe(canvas);
  function frame(t){
    const m=pet.dataset.mood, values=expressions[m]||expressions.awake;
    if(m!==mood){mood=m;changed=t}
    const dt=Math.min(64,t-last),ease=reduce.matches?1:1-Math.exp(-dt/95);last=t;
    state=state.map((v,i)=>v+(values[i]-v)*ease);
    const [w,h,tiltL,tiltR,smile,mouth,offset]=state;
    let blink=1,pulse=0,bob=0;
    if(!reduce.matches){
      if(t>blinkAt+185)blinkAt=t+2200+Math.random()*3600;
      if(t>=blinkAt)blink=1-.94*Math.sin(Math.PI*(t-blinkAt)/185)**2;
      if(t>glanceAt){nextLook=t+380;glanceAt=t+1600+Math.random()*2400;target=(Math.random()-.5)*18}
      if(t>nextLook)target=0;
      look+=((m==='sleep'||pet.dataset.tracking==='true'?0:target)-look)*ease;
      const age=t-changed;
      pulse=m==='happy'||m==='surprise'?Math.exp(-age/350)*Math.sin(age/72):0;
      bob=Math.sin(t/(m==='sleep'?620:890))*(m==='sleep'?1.7:.9)-4*pulse;
    }
    const scale=Math.min(canvas.width/400,canvas.height/240);
    ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.translate(canvas.width/2,canvas.height/2);ctx.scale(scale,scale);ctx.translate(look,bob);
    const pressed=pet.matches(':active')&&!reduce.matches;
    ctx.scale(1+pulse*.035,pressed?.91:1-pulse*.04);
    ctx.fillStyle='#63eaf2';ctx.strokeStyle='#63eaf2';ctx.shadowColor='#41dce650';ctx.shadowBlur=4;
    [-1,1].forEach((side,i)=>{
      ctx.save();ctx.translate(side*81,-9+side*offset);ctx.rotate((i?tiltR:tiltL)*Math.PI/180);
      const height=h*blink*(i===0&&m==='curious'?.78:1);
      ctx.beginPath();ctx.roundRect(-w/2,-height/2,w,height,Math.min(w*.20,height/2));ctx.fill();
      if(smile>.01){
        ctx.globalCompositeOperation='destination-out';ctx.shadowBlur=0;
        ctx.beginPath();ctx.ellipse(0,height*.62,w*.52,Math.max(.01,height*.50*smile),0,0,Math.PI*2);ctx.fill();
      }
      ctx.restore();
    });
    ctx.lineCap='round';ctx.lineWidth=3.8;ctx.shadowBlur=1;ctx.beginPath();
    if(m==='yawn'||m==='surprise'||pet.dataset.speaking==='true'){
      const lip=pet.dataset.speaking==='true'&&!reduce.matches?3+3*(1+Math.sin(t/84)):Math.max(3,Math.abs(mouth)*.6);
      ctx.ellipse(0,47,5.5,lip,0,0,2*Math.PI);ctx.fill();
    }else if(m!=='sleep'){ctx.moveTo(-8,45);ctx.quadraticCurveTo(0,45+mouth,8,45);ctx.stroke()}
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
