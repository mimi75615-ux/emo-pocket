import {scripts} from './habits.js';
import {expressions} from './catalog.js';
export const moods={
 rest:['calm','watch'],look:['watch','wonder'],play:['mischief','joy'],happy:['joy','affection'],
 tender:['affection','sad'],sad:['sad','affection'],shock:['startle','wonder'],shy:['affection','calm'],
 cross:['grumpy','mischief'],bored:['bored','calm'],sleep:['sleepy','calm']
};
export function classify(s){
 if(!s)return '';
 for(const [label,min] of [['happy',.76],['surprised',.72],['sad',.78],['angry',.83],['fearful',.83],['disgusted',.83]])if(s[label]>min)return label;
 return '';
}
function shuffle(items){
 for(let i=items.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[items[i],items[j]]=[items[j],items[i]]}return items;
}
export function companion(emit){
 let current=null,pending=null,until=0,idleAt=0,lastActivity=0,lastSeen=-Infinity,visits=0;
 let bid=null,nextBid=0,lastFrame=null,sequence=null,sick=false;
 function interrupt(){bid=null;sequence=null}
 function centered(frame){return frame?.face&&Math.abs(frame.face.x)<.16&&Math.abs(frame.face.y)<.22}
 function respond(t){interrupt();nextBid=t+60000;lastActivity=t;show({mood:'happy',key:'answered'},t)}
 function step(t){
   const {name,index}=sequence;
   show({mood:scripts[name][index],key:name+'-'+index},t);
   sequence.index++;
   if(sequence.index===scripts[name].length)sequence=null;
 }
 const bags=new Map(),recent=[],observed=new Map(),lastEvent=new Map();
 function portrait(mood){
   const tags=moods[mood];
   if(!bags.get(mood)?.length){
     const options=expressions.filter(e=>mood==='free'||tags.includes(e.eyeMood));
     bags.set(mood,shuffle(options.slice()));
   }
   const bag=bags.get(mood);
   let index=bag.findIndex(e=>!recent.some(p=>p.eye===e.eye));
   if(index<0)index=bag.findIndex(e=>!recent.some(p=>p.id===e.id));
   const selected=bag.splice(index<0?0:index,1)[0];recent.push(selected);if(recent.length>5)recent.shift();return selected;
 }
 function show(event,t){
   const [channel,value]=event.key.split('-');
   const signal=observed.get(channel);
   if(signal&&signal.value===value)signal.fired=true;
   const e=event.key==='wake'?expressions[12]:portrait(event.mood);current=event;pending=null;until=t+5500+Math.random()*2700;
   idleAt=t+13500+Math.random()*11500;lastEvent.set(event.key,t);emit(e,event);
 }
 function offer(mood,key,t,priority=2){
   if(t-(lastEvent.get(key)??-Infinity)<20000)return;
   const event={mood,key,priority,at:t};
   if(t>=until&&(!pending||priority>=pending.priority))return show(event,t);
   if(!pending||priority>=pending.priority)pending=event;
 }
 function observe(channel,value,t){
   const old=observed.get(channel);
   if(!old||old.value!==value){observed.set(channel,{value,since:t,fired:false});return false}
   if(!value||old.fired||t-old.since<480)return false;return pending?.key!==channel+'-'+value;
 }
 const faceMap={happy:'happy',sad:'sad',surprised:'shock',angry:'shy',fearful:'tender',disgusted:'look'};
 const handMap={Open_Palm:'play',Closed_Fist:'shy',Thumb_Up:'happy',Thumb_Down:'sad',Victory:'play',Pointing_Up:'look',ILoveYou:'tender'};
 return {
   wake(t){nextBid=t+26000;lastActivity=t;show({mood:'rest',key:'wake',priority:0,at:t},t)},
   preview(id,t){interrupt();lastActivity=t;current={key:'preview',mood:'free'};pending=null;until=t+8000;idleAt=t+17000;emit(expressions[id],current)},
   touch(kind,t,zone='center'){
     if(bid||current?.key==='unanswered')return respond(t);
     interrupt();lastActivity=t;
     offer(kind,'touch-'+zone+'-'+kind,t,5)
   },
   interrupt,
   health(value){if(value&&!sick)interrupt();sick=value},
   start(name,t,special=false){
     if(!scripts[name]||bid||sequence||t<until||(!special&&(sick||t-lastActivity<15000||t-lastSeen<8000)))return false;
     sequence={name,index:0,special};step(t);return true
   },
   play(t){lastActivity=t;offer('free','play-'+Math.floor(t/5000),t,5)},
   routine(mood,t){if(t-lastActivity>20000&&t-lastSeen>9000)offer(mood,'routine-'+mood,t,0)},
   cameraOff(){interrupt();lastFrame=null;observed.clear();pending=null;lastSeen=-Infinity},
   see(frame,t){
     if(bid&&frame.present){
       if(!centered(frame))bid.offCenter=true;
       const response=(bid.offCenter&&centered(frame))||(frame.hand&&frame.hand!==bid.hand)||(frame.expression==='happy'&&bid.expression!=='happy');
       if(response){bid.since??=t;if(t-bid.since>=450)respond(t)}else bid.since=null;
       lastSeen=t;lastFrame=frame;return
     }
     if(bid&&!frame.present&&t-lastSeen>2200)interrupt();
     if(frame.present&&sequence&&!sequence.special)sequence=null;
     if(frame.present&&sequence?.special){lastFrame=frame;lastSeen=t;return}
     lastFrame=frame;
     if(frame.present){if(t-lastSeen>9000){visits++;offer(visits===1?'look':'happy','arrival',t,1)}lastSeen=t}
     const signals=[['expression',frame.expression,faceMap,3],['hand',frame.hand,handMap,4],
       ['object',frame.object,null,2],['movement',frame.motion,null,2]];
     for(const [channel,value,map,priority] of signals){
       if(!observe(channel,value,t))continue;
       const mood=map?.[value]||(channel==='object'?(/cat|dog|bird|teddy/.test(value)?'tender':/ball|kite|frisbee/.test(value)?'play':'look'):(value==='near'?'shock':'look'));
       offer(mood,channel+'-'+value,t,priority);lastActivity=t;
     }
   },
   tick(t){
     if(bid){
       if(t-lastSeen>2200){interrupt();return}
       if(t<bid.end)return;
       interrupt();if(lastFrame?.present)show({mood:'cross',key:'unanswered'},t);return
     }
     if(t<until)return;
     if(sequence)return step(t);
     if(pending){let e=pending;pending=null;
       const i=e.key.indexOf('-'),channel=e.key.slice(0,i);
       if(t-e.at<10000&&(!observed.has(channel)||observed.get(channel).value===e.key.slice(i+1)))return show(e,t)
     }
     if(!sick&&lastFrame?.present&&t-lastSeen<1800&&t>=nextBid&&t-lastActivity>15000){
       bid={end:t+9000,offCenter:!centered(lastFrame),hand:lastFrame.hand,expression:lastFrame.expression};
       nextBid=t+65000;return show({mood:'play',key:'invitation'},t)
     }
     if(t<idleAt)return;
     if(sick)return show({mood:'bored',key:'under-weather'},t);
     const alone=t-lastSeen>5500,age=t-lastActivity;
     if(alone&&age>105000){if(current?.mood!=='sleep')return show({mood:'sleep',key:'nap'},t);lastActivity=t;return show({mood:'look',key:'stir'},t)}
     if(!alone&&observed.get('expression')?.value&&current?.key.startsWith('expression-')){idleAt=t+7000;return}
     const mood=alone&&age>45000?'bored':Math.random()<.45?'play':Math.random()<.5?'look':'free';
     show({mood,key:'idle'},t);
   }
 };
}
