import {memory,answer,idleMood,moods} from './mind.js';
import {unlock,reactSound,stopReaction,speak,silence} from './audio.js';
import {startCamera,stopCamera} from './camera.js';
import {startMic,stopMic,suspend} from './listening.js';
import {animateFace} from './face.js';
const $=id=>document.getElementById(id);
animateFace($('pet'));
let mem=memory(null);try{mem=memory(localStorage.getItem('emo'))}catch{}
function save(){try{localStorage.setItem('emo',JSON.stringify(mem))}catch{$('audioInfo').textContent='স্মৃতি সংরক্ষণের জায়গা পাওয়া যায়নি।'}}
let awake=false,mood='curious',last=0,until=0,nextTalk=0,speech=0,talking=false,turn=0,cam=false,mic=false,taps=[],prompts=0;
const now=()=>performance.now();
function updateMood(m,hold=0){
  if(m!==mood){mood=m;$('pet').dataset.mood=m;$('mood').textContent=moods[m]}
  until=now()+hold;
}
let reactionReady=Promise.resolve(), reactionID=0;
function emote(m){
  if(!$('sound').checked)return;
  const id=++reactionID;
  suspend(true);reactionReady=reactSound(m).catch(()=>{if(id===reactionID)$('audioInfo').textContent='প্রতিক্রিয়ার অডিও পাওয়া যায়নি।'}).finally(()=>{if(id===reactionID&&!talking)suspend(false)});
}
$('sound').onchange=()=>{if(!$('sound').checked){reactionID++;stopReaction();if(!talking)suspend(false)}};
let controlsTimer;
function showControls(){
  const main=document.querySelector('main');main.classList.remove('quiet');clearTimeout(controlsTimer);
  if(document.fullscreenElement)controlsTimer=setTimeout(()=>main.classList.add('quiet'),3200);
}
document.addEventListener('fullscreenchange',showControls);
document.addEventListener('pointerdown',showControls);document.addEventListener('keydown',showControls);
async function line(t){
  $('caption').textContent=t;const n=++speech;
  if(!$('voice').checked)return;
  talking=true;suspend(true);$('audioInfo').textContent='বাংলা কণ্ঠ প্রস্তুত হচ্ছে…';
  try{await reactionReady;if(n!==speech)return;$('pet').dataset.speaking='true';await speak(t);if(n===speech)$('audioInfo').textContent='বাংলা কণ্ঠ প্রস্তুত'}
  catch(e){if(n===speech)$('audioInfo').textContent=e.message}
  finally{if(n===speech){talking=false;$('pet').dataset.speaking='false';suspend(false)}}
}
function active(){last=now();nextTalk=last+28000+Math.random()*20000}
async function wake(){
  await unlock();if(awake)return false;
  awake=true;active();mem.visits++;save();$('wake').hidden=true;updateMood('happy',2500);emote('awake');
  line(mem.visits>1?'আবার এলে '+(mem.name||'বন্ধু')+'!':'হ্যালো! আমি ইমো। তোমার নাম কী?');return true;
}
$('wake').onclick=wake;
let pointer, pendingFace=null;
$('pet').onpointerdown=e=>{pointer={x:e.clientX,y:e.clientY,t:now()};$('pet').setPointerCapture(e.pointerId)};
$('pet').onpointercancel=()=>pointer=null;
$('pet').onpointerup=async e=>{
  if(!pointer)return;const p=pointer;pointer=null;if(await wake())return;
  const slept=mood==='sleep';active();taps=taps.filter(t=>now()-t<1800);taps.push(now());
  const stroke=Math.hypot(e.clientX-p.x,e.clientY-p.y)>20||now()-p.t>500;
  const m=slept?'surprise':stroke?'happy':taps.length>=3?'sulk':'curious';updateMood(m,4000);emote(m);
  if(slept||stroke||taps.length===3)line(slept?'উঁ? আমাকে ডাকলে?':stroke?'আরেকটু আদর করবে?':'আস্তে! একটু অভিমান করলাম।');
};
$('pet').onclick=e=>{if(e.detail===0){if(!awake)wake();else{active();updateMood('happy',3500);emote('happy')}}};
function gaze(x,y){document.querySelector('.gaze').style.transform='translate('+x*32+'%, '+y*24+'%)'}
setInterval(()=>{
  if(!awake||document.hidden||talking||$('panel').open)return;
  if(pendingFace){const item=pendingFace;pendingFace=null;if(cam&&$('auto').checked&&now()-item.when<9000){line(item.text);return}}
  if(now()<until)return;
  const m=idleMood(now()-last);if(mood!==m){updateMood(m);if(['yawn','sleep'].includes(m))emote(m)}
  if(m==='curious'&&!cam)gaze(Math.sin(now()/2200)*.22,0);
  if(m==='curious'&&now()>nextTalk&&$('auto').checked){
    const lines=['আমার চোখের দিকে তাকিয়ে একটু হাসবে?','আজ তোমার দিনটা কেমন গেল?',mem.notes.length?'মনে আছে, তুমি বলেছিলে '+mem.notes.at(-1):'আমার মাথায় হাত বুলিয়ে দেবে?'];
    nextTalk=now()+42000;emote('curious');line(lines[prompts++%lines.length]);
  }
},900);
function model(kind,data){
  return new Promise((resolve,reject)=>{
    // Keep each loaded model separate, and allow an interrupted download to retry.
    const w=workers[kind]??=new Worker('./models.js',{type:'module'});const id=++job;
    const cleanup=()=>{clearTimeout(timer);w.removeEventListener('message',done);w.removeEventListener('error',fail)};
    const fail=()=>{cleanup();w.terminate();delete workers[kind];reject(Error('মডেল চালু হয়নি। ইন্টারনেট ও ফোনের মেমরি পরীক্ষা করুন।'))};
    const done=e=>{if(e.data.id!==id)return;if(e.data.error)return fail();cleanup();resolve(e.data.text)};
    const timer=setTimeout(fail,240000);w.addEventListener('message',done);w.addEventListener('error',fail);w.postMessage({id,kind,...data});
  });
}
const workers={};let job=0;
async function hear(q){
  q=q.trim().slice(0,300);if(!q)return;await wake();active();const id=++turn;
  let a=answer(q,mem);if(!a&&$('ai').checked){
    updateMood('curious',8000);$('caption').textContent='ভাবছি… প্রথমবার মডেল নামতে সময় লাগে।';
    const messages=[{role:'system',content:'You are Emo, a curious pocket robot. Reply to the user in one short, natural Bengali sentence. Answer their question directly. Known name: '+mem.name+'. Remembered notes: '+mem.notes.slice(-3).join('। ')},{role:'user',content:'তোমার চোখ কেমন?'},{role:'assistant',content:'আমার চোখ দুটো নীলচে সবুজ।'},{role:'user',content:'একটা ফুলের নাম বলো।'},{role:'assistant',content:'শাপলা।'}];
    for(const past of mem.history.slice(-3)){messages.push({role:'user',content:past.q},{role:'assistant',content:String(past.a||'')})}
    try{a=await model('chat',{messages:[...messages,{role:'user',content:q}]})}catch(e){a=e.message}
  }
  if(id!==turn)return;
  a||='এই কথাটা বুঝতে পারিনি। নিয়ন্ত্রণে খোলামেলা আলাপ চালু করলে আরেকভাবে চেষ্টা করব।';
  mem.history.push({q,a});mem.history=mem.history.slice(-100);save();
  updateMood(/ঘুম/.test(q)?'sleep':/খুশি|হ্যালো/.test(q)?'happy':'curious',/ঘুম/.test(q)?96000:4000);line(a);
}
$('chat').onsubmit=e=>{e.preventDefault();const q=$('query').value;$('query').value='';$('panel').close();hear(q)};
$('settings').onclick=()=>$('panel').showModal();
$('probe').onclick=async()=>{await unlock();emote('happy');line('আমার কণ্ঠ শুনতে পাচ্ছ?')};
$('voice').onchange=()=>{if(!$('voice').checked){speech++;silence();talking=false;$('pet').dataset.speaking='false';suspend(false)}};
$('forget').onclick=()=>{if(confirm('নাম ও আগের সব কথা মুছবেন?')){turn++;mem=memory(null);save();$('caption').textContent='স্মৃতি মুছে দিয়েছি।';$('panel').close()}};
$('full').onclick=async()=>{try{if(document.fullscreenElement){await document.exitFullscreen();return}await document.documentElement.requestFullscreen();try{await screen.orientation.lock('landscape')}catch{$('caption').textContent='ফোনটি পাশে ঘুরিয়ে নিন।'}}catch{$('caption').textContent='ফুলস্ক্রিন পাওয়া যায়নি। ফোনটি পাশে ঘুরিয়ে নিন।'}};
function report(id,t){$(id).textContent=t}
function cameraOff(){$('pet').dataset.tracking='false';pendingFace=null;cam=false;stopCamera($('video'));gaze(0,0);$('camera').setAttribute('aria-pressed','false');report('camInfo','ক্যামেরা বন্ধ')}
function micOff(){mic=false;stopMic();$('mic').setAttribute('aria-pressed','false');report('micInfo','মাইক বন্ধ')}
function fault(id,off,e){off();const msg=e.name==='NotAllowedError'?'অনুমতি পাওয়া যায়নি। ব্রাউজারের সাইট সেটিংস দেখুন।':e.message;report(id,msg);$('caption').textContent=msg}
$('camera').onclick=async()=>{
  if(cam)return cameraOff();await wake();cam=true;$('pet').dataset.tracking='true';$('camera').setAttribute('aria-pressed','true');
  try{await startCamera($('video'),{gaze,status:t=>report('camInfo',t),fail:e=>fault('camInfo',cameraOff,e),react:k=>{
    active();const m=k==='arrive'?'curious':k;updateMood(m,5000);emote(m);
    if(!$('auto').checked)return;
    const words=k==='happy'?'তোমার হাসি দেখে আমিও খুশি!':k==='surprise'?'ওহ! কী দেখলে?':k==='sulk'?'একটু গল্প করবে?':'এই যে! তোমাকে দেখতে পাচ্ছি।';
    if(!talking)line(words);else if(k!=='arrive')pendingFace={when:now(),text:words};
  }})}catch(e){fault('camInfo',cameraOff,e)}
};
$('mic').onclick=async()=>{
  if(mic)return micOff();await wake();mic=true;$('mic').setAttribute('aria-pressed','true');
  try{await startMic($('engine').value,{status:t=>report('micInfo',t),heard:hear,failed:e=>fault('micInfo',micOff,e),transcribe:audio=>model('listen',{audio})})}catch(e){fault('micInfo',micOff,e)}
};
$('engine').onchange=micOff;
function pause(){stopReaction();cameraOff();micOff();speech++;silence();talking=false;$('pet').dataset.speaking='false';suspend(false);active()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});window.addEventListener('pagehide',pause);
