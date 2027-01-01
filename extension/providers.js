const modelId = /^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,255}$/;
const endpoints = {
  OpenAI: "https://api.openai.com/v1/models",
  Claude: "https://api.anthropic.com/v1/models",
  Gemini: "https://generativelanguage.googleapis.com/v1beta/models"
};
function auth(provider, key) {
  if (provider === "OpenAI") return {Authorization: "Bearer " + key};
  if (provider === "Claude") return {"x-api-key":key, "anthropic-version":"2023-06-01", "anthropic-dangerous-direct-browser-access":"true"};
  if (provider === "Gemini") return {"x-goog-api-key":key};
  throw Error("مزوّد غير صالح");
}

// Some catalogs include media-only products and retired model IDs.
function chatModel(provider, item) {
  if (!item || item.lifecycle === "retired" || Date.parse(item.shutdown_date) <= Date.now()) return;
  const id = provider === "Gemini" ? item.name?.replace(/^models\//, "") : item.id;
  if (typeof id !== "string" || !modelId.test(id)) return;
  if (provider === "Gemini" && !item.supportedGenerationMethods?.includes("generateContent")) return;
  if (provider === "OpenAI" && !/^(?:ft:)?(?:gpt-|chatgpt-|o\d|codex-)/i.test(id)) return;
  if (/(?:^|-)(?:audio|realtime|tts|transcribe|image|embedding|search|moderation|instruct|computer-use|deep-research|live|robotics|music)(?:-|$)/i.test(id)) return;
  const name = item.display_name || item.displayName;
  return {id, name: typeof name === "string" ? name : id};
}

export async function listModels(provider, key, signal) {
  const headers = auth(provider, key);
  const url = new URL(endpoints[provider]);
  const google = provider === "Gemini";
  const cursor = google ? "pageToken" : provider === "Claude" ? "after_id" : "after";
  if (google) url.searchParams.set("pageSize","100");
  const seen = new Set(), results = new Map();
  while (true) {
    const response = await fetch(url.href, {headers, signal, credentials:"omit", redirect:"error", cache:"no-store"});
    if (!response.ok) {
      const error = Error("تعذّر جلب النماذج");
      error.status = response.status;
      throw error;
    }
    const page = await response.json();
    const items = google ? page.models ?? [] : page.data;
    if (!Array.isArray(items)) throw Error("رد غير صالح");
    for (const item of items) {
      const model = chatModel(provider, item);
      if (model) results.set(model.id, model);
    }
    if (google ? !page.nextPageToken : !page.has_more) return [...results.values()];
    const next = google ? page.nextPageToken : page.last_id;
    if (!next || typeof next !== "string" || seen.has(next) || seen.size >= 99) throw Error("تعذّرت متابعة القائمة");
    seen.add(next);
    url.searchParams.set(cursor, next);
  }
}

export function build(provider,model,key,text,attachment){
  if(!model || !modelId.test(model))throw Error("اختر نموذجًا من القائمة");
  const headers=auth(provider,key);
  let url,body;const files=attachment==null?[]:Array.isArray(attachment)?attachment:[attachment];
  if(provider==="OpenAI"){
    url="https://api.openai.com/v1/responses";
    const content=[{type:"input_text",text}];
    for(const file of files) content.push(file.mime==="application/pdf"
      ? {type:"input_file",filename:file.name||"document.pdf",file_data:file.url}
      : {type:"input_image",image_url:file.url});
    body={model,store:false,input:[{role:"user",content}],stream:true};
  }else if(provider==="Claude"){
    url="https://api.anthropic.com/v1/messages";
    const content=[{type:"text",text}];
    for(const file of files) content.push({type:file.mime==="application/pdf"?"document":"image",
      source:{type:"base64",media_type:file.mime,data:file.url.split(",")[1]}});
    body={model,max_tokens:2048,messages:[{role:"user",content}],stream:true};
  }else if(provider==="Gemini"){
    url="https://generativelanguage.googleapis.com/v1beta/models/"+model+":streamGenerateContent?alt=sse";
    const parts=[{text}];
    for(const file of files) parts.push({inlineData:{mimeType:file.mime,data:file.url.split(",")[1]}});
    body={contents:[{role:"user",parts}]};
  }else throw Error("مزود غير صالح");
  return {url,headers,body};
}
export async function generate(config,onText,signal){
  const {url,headers,body}=build(...config);
  const response=await fetch(url,{method:"POST",headers:{...headers,"Content-Type":"application/json"},body:JSON.stringify(body),signal,redirect:"error",credentials:"omit",cache:"no-store"});
  if(!response.ok)throw Error("رد المزود "+response.status+" — تحقق من المفتاح والنموذج والرصيد ودعم المرفق.");
  let input=0,output=0,answer="",buffer="";
  const reader=response.body.pipeThrough(new TextDecoderStream()).getReader();
  while(true){
    const {value,done}=await reader.read();buffer+=value||"";const lines=buffer.split("\n");buffer=lines.pop();
    for(const line of lines){
      if(!line.startsWith("data:"))continue;
      const data=line.slice(5).trim();if(!data||data==="[DONE]")continue;
      const e=JSON.parse(data);if(e.error||e.type==="response.failed")throw Error("تعذّر إكمال الرد لدى المزود");
      const chunk=e.type==="response.output_text.delta"?e.delta:e.delta?.text||e.candidates?.[0]?.content?.parts?.filter(p=>!p.thought).map(p=>p.text||"").join("")||"";
      const u=e.response?.usage||e.message?.usage||e.usage||e.usageMetadata||{};
      input=u.input_tokens??u.promptTokenCount??input;output=u.output_tokens??u.candidatesTokenCount??output;
      if(chunk){answer+=chunk;onText(answer)}
    }if(done)break;
  }
  if(!answer)throw Error("لم يرجع النموذج نصًا");return {answer,input,output};
}
