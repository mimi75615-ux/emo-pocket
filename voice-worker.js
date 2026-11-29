// Load the matching, content-checked eSpeak NG data and reuse it on later visits.
(async () => {
  const url='https://cdn.jsdelivr.net/gh/pettarin/espeakng.js-cdn@c023eaca5609b4523613f674d0ee67bd761502f1/js/espeakng.worker.data';
  const cache=await caches.open('emo-speech-1').catch(()=>null);
  const response=await cache?.match(url) || await fetch(url);
  if(!response.ok)throw Error('Voice data HTTP '+response.status);
  const data=await response.arrayBuffer();
  const prefix=new TextEncoder().encode('blob '+data.byteLength+'\0');
  const bytes=new Uint8Array(prefix.length+data.byteLength);
  bytes.set(prefix);bytes.set(new Uint8Array(data),prefix.length);
  const digest=await crypto.subtle.digest('SHA-1',bytes);
  if(Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')!=='6ccd2f8055e559549165e5fccd6439eb0471177c')throw Error('Voice data mismatch');
  await cache?.put(url,new Response(data)).catch(()=>{});
  const blobURL=URL.createObjectURL(new Blob([data]));self.Module={locateFile:()=>blobURL};
  importScripts('./vendor/speech/espeakng.worker.js');
})().catch(e=>postMessage({error:e.message}));
