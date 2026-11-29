import {living} from './living.js';
import {animateFace,drawPortrait} from './face.js';
import {companion} from './mind.js';
import {unlock,quiet,sound} from './audio.js';
import {startCamera,stopCamera} from './camera.js';
const $=id=>document.getElementById(id),pet=$('pet'),video=$('video');
animateFace(pet);
let awake=false,enabled=true,cam=false,camVersion=0,pointer,taps=[],controlsTimer;
try{enabled=localStorage.getItem('emo-play-sound')!=='off'}catch{}
$('sound').setAttribute('aria-pressed',String(enabled));
const brain=companion((e,event)=>{
 pet.dataset.expression=e.id;pet.dataset.state=event.mood;pet.dataset.cue=event.key;$('mood').textContent=e.label;
 if(enabled&&awake&&!document.hidden)sound(e.id).catch(()=>{$('caption').textContent='আওয়াজ লোড হয়নি।'});
});
function wake(){
 unlock().catch(()=>{});if(awake)return false;
 awake=true;$('wake').hidden=true;$('caption').textContent='';brain.wake(performance.now());return true;
}
$('wake').onclick=wake;
const life=living({video,isAwake:()=>awake,canSound:()=>enabled,preview:id=>brain.preview(id,performance.now()),startVideo:async()=>{
 if(!cam)await $('camera').onclick();if(!video.srcObject)throw Error('ক্যামেরা চালু করা যায়নি।')
}});
$('play').onclick=()=>{wake();life.open()};
setInterval(life.tick,1000);
$('sound').onclick=()=>{enabled=!enabled;$('sound').setAttribute('aria-pressed',String(enabled));
 try{localStorage.setItem('emo-play-sound',enabled?'on':'off')}catch{}
 if(!enabled)quiet();else{const first=wake();if(!first)sound(Number(pet.dataset.expression)).catch(()=>{})}};
pet.onpointerdown=e=>{pointer={x:e.clientX,y:e.clientY,t:performance.now()};pet.setPointerCapture(e.pointerId)};
pet.onpointercancel=()=>pointer=null;
pet.onpointerup=e=>{
 if(!pointer)return;const p=pointer;pointer=null;if(wake())return;
 const t=performance.now();taps=taps.filter(n=>t-n<1500);taps.push(t);
 const stroke=Math.hypot(e.clientX-p.x,e.clientY-p.y)>20||t-p.t>450;
 const mood=pet.dataset.state==='sleep'?'shock':stroke?'tender':taps.length>=3?'cross':'play';
 life.interrupt();if(stroke)life.petting();brain.touch(mood,t);if(taps.length>=3)taps=[];
};
pet.onclick=e=>{if(e.detail===0&&!wake())brain.touch('tender',performance.now())};
setInterval(()=>{if(awake&&!document.hidden&&!$('portraits').open&&!$('living').open)brain.tick(performance.now())},350);
function gaze(target){pet.dataset.tracking=String(!!target);
 pet.querySelector('.gaze').style.transform='translate('+(target?.x||0)*32+'%, '+(target?.y||0)*24+'%)'}
function cameraOff(){camVersion++;cam=false;brain.cameraOff();stopCamera(video);gaze(null);
 $('camera').setAttribute('aria-pressed','false');$('caption').textContent=''}
$('camera').onclick=async()=>{
 if(cam)return cameraOff();wake();cam=true;const id=++camVersion;
 $('camera').setAttribute('aria-pressed','true');$('caption').textContent='ক্যামেরা চালু হচ্ছে…';
 const fail=e=>{if(id!==camVersion)return;cameraOff();$('caption').textContent=e.name==='NotAllowedError'?'ক্যামেরার অনুমতি পাওয়া যায়নি।':e.message};
 try{await startCamera(video,{fail,status:t=>{if(id===camVersion)$('caption').textContent=t},frame:f=>{
   if(id===camVersion){gaze(f.target);life.hand(f.hand,f.target);if(!$('living').open)brain.see(f,performance.now())}
 }})}catch(e){fail(e)}
};
function controls(){const m=document.querySelector('main');m.classList.remove('quiet');clearTimeout(controlsTimer);
  if(document.fullscreenElement)controlsTimer=setTimeout(()=>m.classList.add('quiet'),3200)}
$('full').onclick=async()=>{try{if(document.fullscreenElement)return await document.exitFullscreen();await document.documentElement.requestFullscreen();try{await screen.orientation.lock('landscape')}catch{}}catch{$('caption').textContent='ফোনটি পাশে ঘুরিয়ে নিন।'}};
document.addEventListener('fullscreenchange',controls);document.addEventListener('pointerdown',controls);document.addEventListener('keydown',controls);
function pause(){quiet();life.interrupt();cameraOff();if($('living').open)$('living').close()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});window.addEventListener('pagehide',pause);

let page=0;const number=n=>n.toLocaleString('bn-BD');
function tiles(){
 const list=$('tiles');list.replaceChildren();
 for(let i=0;i<20;i++){
   const id=((page*20+i)*137)%1000,button=document.createElement('button'),canvas=document.createElement('canvas');
   canvas.width=200;canvas.height=105;const c=canvas.getContext('2d');c.translate(100,54);c.scale(.7,.7);drawPortrait(c,id);
   button.append(canvas,document.createTextNode(number(id+1)));
   button.setAttribute('aria-label','মুখভঙ্গি '+number(id+1));
   button.onclick=()=>{$('portraits').close();wake();brain.preview(id,performance.now())};list.append(button);
 }
 $('pageNo').textContent=number(page+1)+' / '+number(50);$('back').disabled=!page;$('next').disabled=page===49;
}
$('gallery').onclick=()=>{tiles();$('portraits').showModal()};
$('back').onclick=()=>{page--;tiles()};$('next').onclick=()=>{page++;tiles()};
