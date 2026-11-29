import {living} from './living.js';
import {animateFace} from './face.js';
import {playNext} from './cycle.js';
import {companion} from './mind.js';
import {unlock,quiet,sound,pianoPhrase} from './audio.js';
import {startCamera,stopCamera} from './camera.js';
const $=id=>document.getElementById(id),pet=$('pet'),video=$('video');
animateFace(pet);
let awake=true,enabled=true,cam=false,camVersion=0,pointer,taps=[],controlsTimer;
try{enabled=localStorage.getItem('emo-play-sound')!=='off'}catch{}
$('sound').setAttribute('aria-pressed',String(enabled));
const labels={rest:'নিরিবিলি',look:'কৌতূহলী',play:'দুষ্টুমি',happy:'খুশি',tender:'আদুরে',sad:'মন খারাপ',shock:'চমকে উঠেছে',shy:'লাজুক',cross:'অভিমান',bored:'একঘেয়ে',sleep:'ঘুম'};
const brain=companion(event=>playNext(e=>{
 pet.dataset.expression=e.id;pet.dataset.state=event.mood;pet.dataset.cue=event.key;$('mood').textContent=labels[event.mood]||e.label;
 if(enabled&&!document.hidden&&event.key.startsWith('piano-'))return pianoPhrase(Number(event.key.split('-')[1]));
 if(enabled&&awake&&!document.hidden)sound(e.id).catch(()=>{$('caption').textContent='আওয়াজ লোড হয়নি।'});
}));
brain.wake(performance.now());
function enableAudio(){unlock().catch(()=>{})}
document.addEventListener('pointerdown',enableAudio,{once:true});
document.addEventListener('keydown',enableAudio,{once:true});
const life=living({video,isAwake:()=>awake,perform:(name,special)=>brain.start(name,performance.now(),special),health:value=>brain.health(value),canSound:()=>enabled,preview:id=>brain.preview(id,performance.now()),startVideo:async()=>{
 if(!cam)await $('camera').onclick();if(!video.srcObject)throw Error('ক্যামেরা চালু করা যায়নি।')
}});
$('play').onclick=()=>{brain.interrupt();life.open()};
setInterval(life.tick,1000);
$('sound').onclick=()=>{enabled=!enabled;$('sound').setAttribute('aria-pressed',String(enabled));
 try{localStorage.setItem('emo-play-sound',enabled?'on':'off')}catch{}
 if(!enabled)quiet();else{enableAudio();sound(Number(pet.dataset.expression)).catch(()=>{})}};
pet.onpointerdown=e=>{pointer={x:e.clientX,y:e.clientY,t:performance.now()};pet.setPointerCapture(e.pointerId)};
pet.onpointercancel=()=>pointer=null;
pet.onpointerup=e=>{
 if(!pointer)return;const p=pointer;pointer=null;
 const t=performance.now();taps=taps.filter(n=>t-n<1500);taps.push(t);
 const stroke=Math.hypot(e.clientX-p.x,e.clientY-p.y)>20||t-p.t>450;
 const mood=pet.dataset.state==='sleep'?'shock':stroke?'tender':taps.length>=3?'cross':'play';
 const canvas=pet.querySelector('canvas'),rect=canvas.getBoundingClientRect();
 const scale=Math.min(rect.width/400,rect.height/240);
 const x=(p.x-rect.left-rect.width/2)/scale,y=(p.y-rect.top-rect.height/2)/scale;
 const zone=y < -40?'forehead':x < -22?'left':x > 22?'right':'center';
 life.interrupt();if(stroke)life.petting();brain.touch(zone==='forehead'&&mood==='play'?'shy':mood,t,zone);if(taps.length>=3)taps=[];
};
pet.onclick=e=>{if(e.detail===0)brain.touch('tender',performance.now())};
setInterval(()=>{if(awake&&!document.hidden&&!$('living').open)brain.tick(performance.now())},350);
function gaze(target){pet.dataset.tracking=String(!!target);
 pet.querySelector('.gaze').style.transform='translate('+(target?.x||0)*32+'%, '+(target?.y||0)*24+'%)'}
function cameraOff(){camVersion++;cam=false;brain.cameraOff();stopCamera(video);gaze(null);
 $('camera').setAttribute('aria-pressed','false');$('caption').textContent=''}
$('camera').onclick=async()=>{
 if(cam)return cameraOff();cam=true;const id=++camVersion;
 $('camera').setAttribute('aria-pressed','true');$('caption').textContent='ক্যামেরা চালু হচ্ছে…';
 const fail=e=>{if(id!==camVersion)return;cameraOff();$('caption').textContent=e.name==='NotAllowedError'?'ক্যামেরার অনুমতি পাওয়া যায়নি।':e.message};
 try{await startCamera(video,{fail,status:t=>{if(id===camVersion)$('caption').textContent=t},frame:f=>{
   if(id===camVersion){gaze(f.target);life.hand(f.hand,f.target);if(!$('living').open)brain.see(f,performance.now())}
 }})}catch(e){fail(e)}
};
function controls(){const m=document.querySelector('main');m.classList.remove('quiet');clearTimeout(controlsTimer);
  controlsTimer=setTimeout(()=>m.classList.add('quiet'),3200)}
$('full').onclick=async()=>{try{if(document.fullscreenElement)return await document.exitFullscreen();await document.documentElement.requestFullscreen();try{await screen.orientation.lock('landscape')}catch{}}catch{$('caption').textContent='ফোনটি পাশে ঘুরিয়ে নিন।'}};
document.querySelector('main').classList.add('quiet');
document.addEventListener('fullscreenchange',controls);document.addEventListener('pointerdown',controls);document.addEventListener('keydown',controls);
function pause(){quiet();life.interrupt();cameraOff();if($('living').open)$('living').close()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});window.addEventListener('pagehide',pause);

