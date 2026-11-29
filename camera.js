import {classify} from './mind.js';
let ready,stream,session=0,timer;
export function stopCamera(video){
  session++;clearTimeout(timer);stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null;
}
async function load(){
  if(!window.faceapi)await new Promise((ok,no)=>{const s=document.createElement('script');s.src='./vendor/vision/face-api.min.js';s.onload=ok;s.onerror=no;document.head.append(s)});
  await Promise.all([faceapi.nets.tinyFaceDetector,faceapi.nets.faceExpressionNet].map(net=>net.loadFromUri('./vendor/vision')));
}
export async function startCamera(video,{gaze,react,status,fail}){
  stopCamera(video);const id=session;
  const acquired=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:320},height:{ideal:240}},audio:false});
  if(id!==session){acquired.getTracks().forEach(t=>t.stop());return}
  stream=acquired;video.srcObject=stream;await video.play();status('মুখভঙ্গির মডেল প্রস্তুত হচ্ছে…');
  try{await (ready??=load())}catch(e){ready=null;throw e}
  let lastFace=0,candidate='',count=0,previous='',lastReaction=-Infinity;
  async function scan(){
    if(id!==session)return;
    try{
      const result=await faceapi.detectSingleFace(video,new faceapi.TinyFaceDetectorOptions({inputSize:224,scoreThreshold:.43})).withFaceExpressions();
      if(id!==session)return;
      const now=performance.now();
      if(result){
        const b=result.detection.box;gaze(.5-(b.x+b.width/2)/video.videoWidth,(b.y+b.height/2)/video.videoHeight-.5);
        const kind=classify(result.expressions);count=kind===candidate?count+1:1;candidate=kind;
        status('মুখ দেখা যাচ্ছে'+(kind==='happy'?' · হাসি':kind==='surprise'?' · অবাক':''));
        if(!lastFace)react('arrive');
        if(count>=2&&kind!==previous&&(!kind||now-lastReaction>5000)){if(kind){react(kind);lastReaction=now}previous=kind}
        lastFace=now;
      }else if(!lastFace||now-lastFace>2200){lastFace=0;previous=candidate='';count=0;gaze(0,0);status('ক্যামেরা চালু · মুখের অপেক্ষায়')}
      timer=setTimeout(scan,280);
    }catch(e){if(id===session)fail(e)}
  }
  scan();
}
