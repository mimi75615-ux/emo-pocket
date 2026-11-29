import {loadSceneModel,inspectScene} from './scene.js';
let ready,stream,session=0,timer,models={};
export function stopCamera(video){
 session++;clearTimeout(timer);for(const m of Object.values(models))m.close();models={};
 stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;
}
async function load(){
 if(!window.faceapi)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='./vendor/vision/face-api.min.js';s.onload=ok;s.onerror=no;document.head.append(s)});
 await Promise.all([faceapi.nets.tinyFaceDetector,faceapi.nets.faceExpressionNet].map(net=>net.loadFromUri('./vendor/vision')));
}
import {classify} from './mind.js';
export async function startCamera(video,{frame,status,fail}){
 stopCamera(video);const id=session;
 const acquired=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:320},height:{ideal:240}},audio:false});
 if(id!==session){acquired.getTracks().forEach(t=>t.stop());return}
 stream=acquired;video.srcObject=stream;await video.play();status('মুখের মডেল চালু হচ্ছে…');
 try{await (ready??=load())}catch(e){ready=null;throw e}if(id!==session)return;
 const unavailable=new Set(),samples={hand:{},object:{}};
 async function extra(kind){try{const model=await loadSceneModel(kind);if(id!==session){model.close();return}models[kind]=model}catch{unavailable.add(kind)}}
 // Keep face tracking available throughout the extra downloads.
 extra('hand').then(()=>{if(id===session)return extra('object')});
 let cycle=0;
 async function scan(){
   if(id!==session)return;
   try{
     const f=await faceapi.detectSingleFace(video,new faceapi.TinyFaceDetectorOptions({inputSize:224,scoreThreshold:.43})).withFaceExpressions();
     if(id!==session)return;
     const now=performance.now(),b=f?.detection.box,kind=cycle++%3===0?'object':'hand';
     if(models[kind])try{samples[kind]=inspectScene(kind,models[kind],video,now)}catch{models[kind].close();delete models[kind];unavailable.add(kind);samples[kind]={}}
     const face=b?{x:.5-(b.x+b.width/2)/video.videoWidth,y:(b.y+b.height/2)/video.videoHeight-.5}:null;
     const target=samples.hand.label?samples.hand.target:face||samples.object.target||samples.hand.target;
     frame({present:!!f,face,expression:classify(f?.expressions),motion:b&&b.width/video.videoWidth>.59?'near':'',
       hand:samples.hand.label||'',object:samples.object.label||'',target});
     const parts=[f?'মুখ দেখা যাচ্ছে':'মুখ খুঁজছে'];
     if(samples.hand.label)parts.push(samples.hand.label);if(samples.object.label)parts.push(samples.object.label);
     if(unavailable.size)parts.push([...unavailable].map(k=>k==='hand'?'হাত':'বস্তু').join('/')+' শনাক্তকরণ বন্ধ');
     else if(!models.object)parts.push('অন্য মডেল লোড হচ্ছে');
     status(parts.join(' · '));timer=setTimeout(scan,300);
   }catch(e){if(id===session)fail(e)}
 }
 scan();
}
