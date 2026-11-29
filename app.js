import {animateFace,faces} from './face.js';
import {sound,quiet,unlock} from './audio.js';
import {startCamera,stopCamera} from './camera.js';
import {reactions,shuffledIndices} from './mind.js';
const $=id=>document.getElementById(id),pet=$('pet'),video=$('video');
animateFace(pet);
let awake=false,enabled=true,cam=false,present=false,lastTouch=0,nextGame=0,finishAt=0,pointer,sequence=0,bag=[],taps=[];
let previousGame=null,camVersion=0,controlsTimer;
try{enabled=localStorage.getItem('emo-play-sound')!=='off'}catch{}
$('sound').setAttribute('aria-pressed',String(enabled));
const sounds={happy:'laugh',giggle:'laugh',bounce:'laugh',love:'hum',puzzled:'hum',sulk:'hum',peek:'oh',startled:'oh',surprise:'oh',yawn:'yawn'};
function pose(m,noise=true){
  pet.dataset.mood=m;$('mood').textContent=faces[m][0];
  if(noise&&enabled&&sounds[m])sound(sounds[m]).catch(()=>{$('caption').textContent='আওয়াজ লোড হয়নি।'});
}
function later(){nextGame=performance.now()+3500+Math.random()*4500}
function act(steps,{rest=750,hold=2400,track=null,durations=null}={}){
  const id=++sequence;
  const beats=durations||steps.map((_,i)=>i===steps.length-1?hold:rest);
  finishAt=performance.now()+beats.reduce((a,b)=>a+b,0);
  const step=i=>{
    if(id!==sequence||document.hidden)return;
    pet.dataset.track=track===null?'':String(track);
    pet.dataset.beatStart=String(performance.now());pet.dataset.beatMs=String(beats[i]);
    pose(steps[i]);if(i+1<steps.length)setTimeout(()=>step(i+1),beats[i]);
  };
  step(0);later();
}
function play(){
  if(!bag.length){
    bag=shuffledIndices(reactions.length);
    if(bag.at(-1)===previousGame)bag.reverse();
  }
  previousGame=bag.pop();
  const reaction=reactions[previousGame];
  act(reaction.steps,reaction);
}
function wake(){
  unlock().catch(()=>{$('caption').textContent='আওয়াজ চালু করতে আবার ছুঁয়ে দিন।'});
  lastTouch=performance.now();if(awake)return false;
  awake=true;$('wake').hidden=true;$('caption').textContent='';
  act(['startled','wink','happy']);return true;
}
$('wake').onclick=wake;
$('play').onclick=()=>{wake();play()};
$('sound').onclick=()=>{
  enabled=!enabled;$('sound').setAttribute('aria-pressed',String(enabled));
  try{localStorage.setItem('emo-play-sound',enabled?'on':'off')}catch{}
  if(!enabled)quiet();else{wake();act(['wink','giggle'])}
};
pet.onpointerdown=e=>{pointer={x:e.clientX,y:e.clientY,t:performance.now()};pet.setPointerCapture(e.pointerId)};
pet.onpointercancel=()=>pointer=null;
pet.onpointerup=e=>{
  if(!pointer)return;const p=pointer;pointer=null;const wasAsleep=pet.dataset.mood==='sleep';if(wake())return;
  const t=performance.now();taps=taps.filter(n=>t-n<1400);taps.push(t);
  if(wasAsleep)act(['startled','yawn','peek']);
  else if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>20||t-p.t>450)act(['shy','love','giggle']);
  else if(taps.length>=3){taps=[];act(['grumpy','sulk','tease','giggle'])}
  else act(Math.random()<.5?['wink','dodge','peek']:['curious','tease','wink']);
};
pet.onclick=e=>{if(e.detail===0&&!wake())play()};
setInterval(()=>{
  if(!awake||document.hidden||performance.now()<finishAt)return;
  const t=performance.now(),idle=t-lastTouch;
  if(!present&&idle>=96000){if(pet.dataset.mood!=='sleep')pose('sleep');return}
  if(!present&&idle>=85000){if(pet.dataset.mood!=='yawn')pose('yawn');return}
  if(t>=nextGame)play();
},500);
function gaze(x,y){pet.querySelector('.gaze').style.transform='translate('+x*32+'%, '+y*24+'%)'}
function cameraOff(){
  camVersion++;cam=false;present=false;stopCamera(video);gaze(0,0);pet.dataset.tracking='false';
  $('camera').setAttribute('aria-pressed','false');$('caption').textContent='';
}
$('camera').onclick=async()=>{
  if(cam)return cameraOff();wake();cam=true;const id=++camVersion;
  $('camera').setAttribute('aria-pressed','true');$('caption').textContent='ক্যামেরা চালু হচ্ছে…';
  const fail=e=>{if(id!==camVersion)return;cameraOff();$('caption').textContent=e.name==='NotAllowedError'?'ক্যামেরার অনুমতি পাওয়া যায়নি।':e.message};
  try{await startCamera(video,{gaze,status:t=>{
    if(id!==camVersion)return;present=t.startsWith('মুখ দেখা');pet.dataset.tracking=String(present);
    if(present)lastTouch=performance.now();$('caption').textContent=t;
  },fail,react:k=>{if(id!==camVersion)return;lastTouch=performance.now();
    const response={arrive:['peek','wink'],happy:['happy','giggle','star'],sad:['sad','love'],surprise:['surprise','bounce'],shy:['shy','peek'],startled:['startled','curious'],puzzled:['puzzled','wink']};
    act(response[k]||['curious']);
  }})}catch(e){fail(e)}
};
function controls(){const m=document.querySelector('main');m.classList.remove('quiet');clearTimeout(controlsTimer);
  if(document.fullscreenElement)controlsTimer=setTimeout(()=>m.classList.add('quiet'),3200)}
$('full').onclick=async()=>{try{if(document.fullscreenElement)return await document.exitFullscreen();await document.documentElement.requestFullscreen();try{await screen.orientation.lock('landscape')}catch{}}catch{$('caption').textContent='ফোনটি পাশে ঘুরিয়ে নিন।'}};
document.addEventListener('fullscreenchange',controls);document.addEventListener('pointerdown',controls);document.addEventListener('keydown',controls);
function pause(){sequence++;quiet();cameraOff();finishAt=0;later()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});window.addEventListener('pagehide',pause);
