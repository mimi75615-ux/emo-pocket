// Inference worker. Model weights are downloaded only when the user enables the matching option.
let library,asr,chat;
async function transformers(){
  if(!library){library=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/transformers.min.js');library.env.allowLocalModels=false;library.env.backends.onnx.wasm.numThreads=1}
  return library;
}
self.onmessage=async({data})=>{
  try{
    const {pipeline}=await transformers();
    if(data.kind==='listen'){
      asr??=await pipeline('automatic-speech-recognition','shamim1122/whisper-small-bangla-onnx',{dtype:'q8',device:'wasm'});
      const result=await asr(data.audio,{language:'bengali',task:'transcribe',max_new_tokens:96});
      postMessage({id:data.id,text:result.text.trim()});
    }else{
      chat??=await pipeline('text-generation','onnx-community/Qwen3-0.6B-ONNX',{dtype:'q8',device:'wasm'});
      const prompt=chat.tokenizer.apply_chat_template(data.messages,{tokenize:false,add_generation_prompt:true,enable_thinking:false});
      const r=await chat(prompt,{max_new_tokens:120,do_sample:false,return_full_text:false});
      const output=r[0].generated_text;
      const text=typeof output==='string'?output:output.at(-1)?.content;
      if(!text?.trim())throw Error('Empty reply');
      const normalize=value=>value.normalize('NFC').replace(/[\s\p{P}]/gu,'');
      const echo=normalize(text)===normalize(data.messages.at(-1).content);
      postMessage({id:data.id,text:echo?'কী উত্তর দেব বুঝতে পারছি না। একটু অন্যভাবে বলবে?':text.trim()});
    }
  }catch(e){postMessage({id:data.id,error:String(e.message||e)})}
};
