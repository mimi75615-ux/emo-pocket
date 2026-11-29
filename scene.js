const runtime='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304';
const assets='https://storage.googleapis.com/mediapipe-models/';
export async function loadSceneModel(kind){
 const {FilesetResolver,GestureRecognizer,ObjectDetector}=await import(runtime+'/vision_bundle.mjs');
 const wasm=await FilesetResolver.forVisionTasks(runtime+'/wasm');
 const options={runningMode:'VIDEO',baseOptions:{delegate:'CPU'}};
 if(kind==='hand'){
   options.baseOptions.modelAssetPath=assets+'gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task';
   return GestureRecognizer.createFromOptions(wasm,{...options,numHands:1});
 }
 options.baseOptions.modelAssetPath=assets+'object_detector/efficientdet_lite0/int8/1/efficientdet_lite0.tflite';
 return ObjectDetector.createFromOptions(wasm,{...options,scoreThreshold:.53,maxResults:4});
}
export function inspectScene(kind,model,image,t){
 if(kind==='hand'){
   const r=model.recognizeForVideo(image,t),g=r.gestures?.[0]?.[0],w=r.landmarks?.[0]?.[0];
   return {label:g&&g.categoryName!=='None'&&g.score>.63?g.categoryName:'',target:w?{x:.5-w.x,y:w.y-.5}:null};
 }
 const r=model.detectForVideo(image,t);
 const item=r.detections.find(d=>d.categories[0].categoryName!=='person');
 if(!item)return {label:'',target:null};
 const b=item.boundingBox,w=image.videoWidth||image.naturalWidth||image.width,h=image.videoHeight||image.naturalHeight||image.height;
 return {label:item.categories[0].categoryName,target:{x:.5-(b.originX+b.width/2)/w,y:(b.originY+b.height/2)/h-.5}};
}
