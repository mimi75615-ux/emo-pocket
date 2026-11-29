import {localDay,occasion,weatherCare,soothe,dailyScript} from './habits.js';
import {tableau} from './tableau.js';
import {game,gameNames} from './activities.js';
import {faceVector,friendCount,remember,recognize,forget} from './friends.js';
const $=id=>document.getElementById(id),bn=n=>n.toLocaleString('bn-BD'),pick=a=>a[Math.floor(Math.random()*a.length)];
const utilities={clock:'ঘড়ি ও অ্যালার্ম',weather:'আবহাওয়া',photo:'ছবি ও স্কেচ',friends:'পরিচিত মুখ',dice:'পাশা ও কয়েন',magic:'তাসের জাদু',piano:'পিয়ানো',birthday:'জন্মদিন',book:'স্মৃতি ও অর্জন',care:'আদর ও যত্ন',theater:'থিয়েটার',light:'স্ক্রিন লাইট'};
const schedule=[
 [0,'ঘুম','🌙'],[8,'সকালের ব্যায়াম','🏋️'],[8.5,'নাশতা','🥪'],[9,'খবরের কাগজ','📰'],[9.5,'কাজ','💻'],[11,'দুপুরের খাবার','🍜'],[12,'দুপুরের ঘুম','💤'],[14,'কাজ','⌨️'],[15.5,'বিকেলের চা','☕'],[16,'খেলা','⚽'],[17,'ছবি আঁকা','🎨'],[18,'রাতের খাবার','🍲'],[19,'টিভি','📺'],[20,'বই পড়া','📖'],[21,'অবসর','🎹']
];
export function routineAt(d){const h=d.getHours()+d.getMinutes()/60;return schedule.filter(([start])=>start<=h).at(-1)}
export function living({video,startVideo,isAwake,preview,perform,health,canSound}){
 const dlg=$('living'),menu=$('activityMenu'),area=$('activityActions'),message=$('activityMsg'),prop=$('activityProp'),title=$('activityTitle');
 const stateKey='emo-pocket-life-v1';let data={awards:[],care:0,created:Date.now()};
 try{Object.assign(data,JSON.parse(localStorage.getItem(stateKey)||'{}'))}catch{}
 function save(){try{localStorage.setItem(stateKey,JSON.stringify(data))}catch{}}
 save();
 let epoch=0,timers=[],onHand=()=>{},mode='',nextRoutine=Date.now()+42000,sceneTimer,alarmBannerUntil=0,ctx;
 const cities=[['ঢাকা',23.81,90.41],['সিলেট',24.89,91.87],['চট্টগ্রাম',22.36,91.78],['পটুয়াখালী',22.36,90.33]];
 let weatherVersion=0,refreshAt=0;
 async function weather(city){
   const version=++weatherVersion;
   refreshAt=Date.now()+600000;
   const [,lat,lon]=city;
   const response=await fetch('https://api.open-meteo.com/v1/forecast?latitude='+lat+'&longitude='+lon+'&current=temperature_2m,weather_code');
   if(!response.ok)throw Error();
   const w=(await response.json()).current;
   if(version===weatherVersion){weatherCare(data,w,Date.now());save();health(data.restUntil>Date.now());refreshAt=Date.now()+3600000}
   return w
 }
 const say=t=>message.textContent=t,visual=t=>prop.textContent=t,clear=()=>area.replaceChildren();
 function award(k){if(!data.awards.includes(k)){data.awards.push(k);save()}}
 function reset(){epoch++;timers.forEach(clearTimeout);timers=[];onHand=()=>{};clear();say('');visual('');prop.className='';prop.style.background='';menu.hidden=true}
 function after(fn,ms){const id=epoch;timers.push(setTimeout(()=>{if(id===epoch&&dlg.open)fn()},ms))}
 function button(text,fn,disabled=false,cls=''){const b=document.createElement('button');b.textContent=text;b.disabled=disabled;b.className=cls;b.onclick=fn;area.append(b);return b}
 function input(type,label,value=''){const l=document.createElement('label'),i=document.createElement('input');l.textContent=label;i.type=type;i.value=value;l.append(i);area.append(l);return i}
 function home(){reset();mode='';title.textContent='ইমোর সঙ্গে';menu.hidden=false;$('activityBack').hidden=true;area.className=''}
 function show(k){reset();mode=k;title.textContent=gameNames[k]||utilities[k];$('activityBack').hidden=false;
   area.className=['ttt','bug','treasure','angry','paint'].includes(k)?'board':'';
   if(gameNames[k]){onHand=game(k,{clear,button,say,visual,after,award,area,replay:()=>show(k)});return}
   const id=epoch,alive=()=>id===epoch&&dlg.open;
   if(k==='clock'){
     function time(){visual(new Date().toLocaleTimeString('bn-BD',{hour:'2-digit',minute:'2-digit'}));say(data.due?'অ্যালার্ম: '+new Date(data.due).toLocaleTimeString('bn-BD'):'অ্যালার্মের জন্য পেজ খোলা রাখুন।');after(time,1000)}time();
     const mins=input('number','টাইমার (মিনিট)','5');mins.min='1';mins.max='1440';
     button('টাইমার চালু',()=>{if(!mins.reportValidity()||!Number(mins.value))return;data.due=Date.now()+60000*Number(mins.value);save();say('টাইমার চালু হয়েছে।')});
     const alarm=input('time','অ্যালার্মের সময়');button('অ্যালার্ম রাখুন',()=>{if(!alarm.value)return;const d=new Date(),[h,m]=alarm.value.split(':').map(Number);d.setHours(h,m,0,0);if(d<=Date.now())d.setDate(d.getDate()+1);data.due=+d;save()});
     button('সময় বাতিল',()=>{delete data.due;save()});
   }else if(k==='weather'){
     say('শহর বেছে নিন। তথ্য: Open-Meteo');let query=0;
     for(const [name,lat,lon] of cities)button(name,async()=>{
       const n=++query;say('আবহাওয়া দেখা হচ্ছে…');try{data.city=name;save();const w=await weather([name,lat,lon]);if(!alive()||query!==n)return;visual(w.weather_code>=95?'⛈️':w.weather_code>=51?'🌧️':w.weather_code>=45?'🌫️':w.weather_code?'☁️':'☀️');say(name+' · '+bn(w.temperature_2m)+' °C · Open-Meteo')}catch{if(alive()&&query===n)say('আবহাওয়া পাওয়া যায়নি। আবার চেষ্টা করুন।')}});
   }else if(k==='photo'){
     say('ছবি ফোনে রাখতে নিজে ডাউনলোড করুন।');let link;
     async function take(sketch){try{await startVideo();if(!alive())return;if(video.readyState<2)throw Error('ক্যামেরা প্রস্তুত হলে আবার চাপুন।');
       const c=document.createElement('canvas');c.width=video.videoWidth;c.height=video.videoHeight;const g=c.getContext('2d');g.translate(c.width,0);g.scale(-1,1);g.drawImage(video,0,0);
       if(sketch){const raw=g.getImageData(0,0,c.width,c.height),src=raw.data.slice(),dst=raw.data;
         for(let i=0;i<dst.length;i+=4){const right=Math.min(i+4,src.length-4),below=Math.min(i+4*c.width,src.length-4);
           const v=245-Math.min(220,3*(Math.abs(src[i+1]-src[right+1])+Math.abs(src[i+1]-src[below+1])));dst[i]=v;dst[i+1]=v;dst[i+2]=v}g.putImageData(raw,0,0)}
       prop.replaceChildren(c);link?.remove();link=document.createElement('a');link.href=c.toDataURL('image/png');link.download=sketch?'emo-sketch.png':'emo-photo.png';link.textContent='ডাউনলোড';area.append(link);award('photo')
     }catch(e){if(alive())say(e.message)}}button('ছবি তুলুন',()=>take(false));button('পেন্সিল স্কেচ',()=>take(true));
   }else if(k==='friends'){
     say('নিজের সম্মতিতে নিজের মুখ যোগ করুন। মুখের বৈশিষ্ট্য এই ব্রাউজারে সংরক্ষিত হয়। সংরক্ষিত: '+bn(friendCount()));
     const name=input('text','নাম');name.maxLength=40;let busy=false;
     async function scan(enroll){if(busy)return;busy=true;try{await startVideo();say('একজনের মুখ দেখান…');const v=await faceVector(video);if(!alive())return;
       if(enroll){remember(name.value,v);say('মনে রেখেছি: '+name.value)}else{const n=recognize(v);say(n?'পরিচিত মুখ: '+n:'পরিচিত মুখের সঙ্গে মেলেনি।')}}catch(e){if(alive())say(e.message)}finally{busy=false}}
     button('আমার মুখ মনে রাখো',()=>scan(true));button('আমাকে চিনতে পারো?',()=>scan(false));button('পরিচিত মুখ মুছুন',()=>{if(confirm('সংরক্ষিত সব মুখ মুছবেন?')){forget();say('মুছে ফেলা হয়েছে।')}});
   }else if(k==='dice'){button('পাশা ফেলুন',()=>visual(pick(['⚀','⚁','⚂','⚃','⚄','⚅'])));button('কয়েন ছুড়ুন',()=>{visual('🪙');say(pick(['হেড','টেল']))})}
   else if(k==='magic'){
     let vals=Array.from({length:31},(_,i)=>i+1),bit=0,total=0;say('১ থেকে ৩১-এর একটি সংখ্যা মনে রাখুন।');
     function cards(){clear();if(bit===5){visual('✨');say('আপনার সংখ্যা '+bn(total));award('magic');button('আবার',()=>show(k));return}
       const mask=1<<bit;say('আপনার সংখ্যা এখানে আছে? '+vals.filter(x=>x&mask).map(bn).join(' · '));for(const yes of [true,false])button(yes?'আছে':'নেই',()=>{if(yes)total+=mask;bit++;cards()})}button('শুরু',cards);
   }else if(k==='piano'){say('কোনো সুর বাজান।');const notes=['সা','রে','গা','মা','পা','ধা','নি','সা′'];
     notes.forEach((n,i)=>button(n,async()=>{visual('♫');say(n);if(!canSound())return;ctx??=new AudioContext();await ctx.resume();const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=261.63*2**([0,2,4,5,7,9,11,12][i]/12);g.gain.setValueAtTime(.12,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.45);o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+.5)}));
   }else if(k==='birthday'){const date=input('date','জন্মদিন',data.birthday||'');button('মনে রাখো',()=>{if(!date.value)return;data.birthday=date.value;save();say('মাস ও দিন মনে রেখেছে।')});button('উদ্‌যাপন',()=>{visual('🎂');say('শুভ জন্মদিন!');prop.className='celebrate';award('birthday')})}
   else if(k==='book'){visual('🏅');say('সঙ্গী হয়েছে '+bn(1+Math.floor((Date.now()-data.created)/86400000))+' দিন · আদর '+bn(data.care)+' বার');const p=document.createElement('p');p.textContent=data.awards.map(key=>gameNames[key]||utilities[key]||key).join(' · ')||'খেলা জিতলে এখানে জমা হবে।';area.append(p)}
   else if(k==='care'){visual('🌱');say(data.restUntil>Date.now()?'আজ একটু ঝিমোচ্ছে। আদর পেলে তাড়াতাড়ি সেরে উঠবে।':'ইমোকে আদর করুন।');button('আদর',()=>{petting();visual(data.care>=6?'🌻':data.care>=3?'🌷':'🌱');say('আদর পেয়েছে '+bn(data.care)+' বার')})}
   else if(k==='light'){visual('☀');say('ফোনের পর্দার আলো');for(const color of ['#fff7dc','#b1f7ec','#d5c3ff']){const b=button('●',()=>{prop.className='lamp';prop.style.background=color});b.style.color=color;b.setAttribute('aria-label',color)}}
   else if(k==='theater'){for(const [label,icon] of [...schedule.map(x=>x.slice(1)),['জাদু','🪄'],['আগ্নেয়গিরি','🌋'],['ফুল','🌻'],['মাছ ধরা','🎣'],['টেনিস','🎾'],['বাস্কেটবল','🏀'],['বিড়াল','🐱']].filter((e,i,a)=>a.findIndex(v=>v[0]===e[0])===i))button(label,()=>{visual('');const c=document.createElement('canvas');prop.append(c);tableau(c,icon,alive);say(label);preview(label==='ঘুম'?775:label==='জাদু'?375:325)})}
 }
 function petting(){soothe(data,Date.now());health(data.restUntil>Date.now());data.care++;if(data.care===6)award('care');save()}
 function banner(text,icon,ms){clearTimeout(sceneTimer);const el=$('routine');el.hidden=false;el.replaceChildren();const art=document.createElement('canvas');const label=document.createElement('small');label.textContent=text;el.append(art,label);tableau(art,icon,()=>!el.hidden&&!document.hidden);sceneTimer=setTimeout(()=>{el.hidden=true},ms)}
 function tick(){
   const now=new Date();
   if(document.hidden)return;
   health(data.restUntil>now.getTime());
   if(now.getTime()>=refreshAt)weather(cities.find(c=>c[0]===data.city)||cities[0]).catch(()=>{});
   if(data.due&&Date.now()>=data.due){delete data.due;save();alarmBannerUntil=Date.now()+10000;banner('সময় হয়েছে','⏰',10000);if(dlg.open)say('⏰ সময় হয়েছে');if(isAwake())preview(201);return}
   if(document.hidden||!isAwake()||dlg.open||Date.now()<nextRoutine||Date.now()<alarmBannerUntil)return;
   const today=localDay(now),special=occasion(now,data.birthday);
   if(special&&data.celebrated!==today){
     if(perform(special,true)){data.celebrated=today;save();nextRoutine=Date.now()+125000}
     return
   }
   if(perform(dailyScript(routineAt(now)[2]),false))nextRoutine=Date.now()+125000;
 }
 for(const [group,items] of [['খেলা',gameNames],['দৈনন্দিন',utilities]]){
   const heading=document.createElement('h3');heading.textContent=group;menu.append(heading);
   const strip=document.createElement('div');menu.append(strip);for(const [k,v] of Object.entries(items)){const b=document.createElement('button');b.textContent=v;b.dataset.feature=k;b.onclick=()=>show(k);strip.append(b)}
 }
 $('activityBack').onclick=home;dlg.addEventListener('close',reset);
 return {open(){home();dlg.showModal()},hand(k,pos){if(dlg.open)onHand(k,pos)},tick,petting,interrupt(){if(Date.now()>=alarmBannerUntil)$('routine').hidden=true;nextRoutine=Date.now()+45000}};
}
