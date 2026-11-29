const root='https://cdn.jsdelivr.net/gh/justadudewhohacks/face-api.js@a86f011d72124e5fb93e59d5c4ab98f699dd5c9c/weights';
let weights,profiles=[];const key='emo-enrolled-friends';
try{profiles=JSON.parse(localStorage.getItem(key)||'[]').filter(x=>typeof x.name==='string'&&x.vector?.length===128).slice(0,10)}catch{}
export function friendCount(){return profiles.length}
export async function faceVector(video){
 if(!video.srcObject||video.readyState<2||!window.faceapi)throw Error('আগে ক্যামেরা চালু করে মুখ দেখান।');
 weights??=Promise.all([faceapi.nets.faceLandmark68TinyNet,faceapi.nets.faceRecognitionNet].map(n=>n.loadFromUri(root))).catch(e=>{weights=null;throw e});
 await weights;
 const items=await faceapi.detectAllFaces(video,new faceapi.TinyFaceDetectorOptions({inputSize:224})).withFaceLandmarks(true).withFaceDescriptors();
 if(items.length!==1)throw Error('একবারে একজনের মুখ স্পষ্ট করে দেখান।');
 return items[0].descriptor;
}
export function remember(name,v){
 if(!name.trim())throw Error('একটি নাম লিখুন।');
 const others=profiles.filter(p=>p.name!==name.trim());if(others.length>=10)throw Error('দশজনের জায়গা পূর্ণ।');
 const next=[...others,{name:name.trim(),vector:Array.from(v)}];localStorage.setItem(key,JSON.stringify(next));profiles=next;
}
export function recognize(v){let distance=.48,found='';for(const p of profiles){const d=Math.sqrt(v.reduce((a,x,i)=>a+(x-p.vector[i])**2,0));if(d<distance){distance=d;found=p.name}}return found}
export function forget(){localStorage.removeItem(key);profiles=[]}
