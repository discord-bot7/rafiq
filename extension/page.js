// Runs in Chrome's isolated world. No extension storage, logging or network here.
export function pageAction(origin,op,arg={}){
  const fail=()=>{throw Error("تغيّرت الصفحة أو العنصر. حدّث قائمة الإجراءات.")};
  if(location.origin!==origin)fail();
  if(op==="quick"){
    if(globalThis.__rafQuickInstalled)return true;
    globalThis.__rafQuickInstalled=true;
    const host=document.createElement("div");host.style.cssText="position:fixed;inset:0 auto auto 0;width:0;height:0;z-index:2147483647;overflow:visible;pointer-events:none";
    const root=host.attachShadow({mode:"closed"}),style=document.createElement("style");
    style.textContent=`*{box-sizing:border-box} .launch,.panel button{font:inherit;cursor:pointer} .launch{position:fixed;display:flex;align-items:center;gap:8px;min-height:48px;padding:0 16px;border:0;border-radius:28px;background:#2864ee;color:white;box-shadow:0 8px 24px #275bd644;font-size:15px;font-weight:700;pointer-events:auto;opacity:0;transform:translateY(5px) scale(.96);transition:opacity .18s ease,transform .22s cubic-bezier(.23,1,.32,1),box-shadow .18s ease}.launch.on{opacity:1;transform:none}.launch:hover{box-shadow:0 10px 28px #275bd666;transform:translateY(-2px)}.spark{font-size:20px;line-height:1}.panel{position:fixed;width:min(390px,calc(100vw - 24px));height:min(550px,calc(100vh - 24px));display:flex;flex-direction:column;overflow:hidden;border:1px solid #dce4f2;border-radius:22px;background:#fff;color:#17233b;box-shadow:0 20px 70px #10204a40;font:15px/1.55 -apple-system,BlinkMacSystemFont,'Segoe UI',Tahoma,sans-serif;pointer-events:auto;animation:pop .2s cubic-bezier(.23,1,.32,1)}@keyframes pop{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}.head{display:flex;align-items:center;gap:10px;padding:13px 15px;border-bottom:1px solid #e9eef6}.mark{display:grid;place-items:center;width:40px;height:40px;flex:none;border-radius:14px;background:#2864ee;color:#fff;font-size:21px;box-shadow:0 5px 14px #2864ee35}.title{flex:1;min-width:0}.title strong{display:block;font-size:17px;line-height:1.35}.title small{display:block;color:#70809b;font-size:12px}.close{display:grid;place-items:center;width:34px;height:34px;border:0;border-radius:50%;background:#f1f4f9;color:#667791;font-size:23px;transition:background .16s,transform .18s}.close:hover{background:#e2e9f5;transform:rotate(90deg)}.selected{margin:12px 12px 0;padding:12px 14px;border:1px solid #dce5f3;border-inline-end:4px solid #2864ee;border-radius:16px;background:#f7f9fc}.selectedText{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden;white-space:pre-wrap;color:#3c4a62}.selectedText.full{-webkit-line-clamp:unset}.selectedImages{display:flex;gap:6px;margin-top:8px;overflow:auto}.selectedImages img{width:56px;height:46px;object-fit:cover;border-radius:9px;border:1px solid #d9e1ef}.fullBtn{margin-top:6px;padding:0;border:0;background:none;color:#2864ee;font-weight:700}.suggestions{display:flex;gap:7px;overflow:auto;padding:10px 12px 12px}.suggestions button{flex:none;padding:7px 12px;border:1px solid #dfe6f1;border-radius:20px;background:#fff;color:#27344b;font-weight:650;transition:background .16s,transform .16s,box-shadow .16s}.suggestions button:hover{background:#edf3ff;transform:translateY(-2px);box-shadow:0 4px 12px #193d7718}.messages{flex:1;min-height:0;overflow:auto;padding:8px 12px 14px}.bubble{max-width:92%;margin:7px 0;padding:10px 13px;border-radius:15px;white-space:pre-wrap;overflow-wrap:anywhere}.bubble.user{margin-inline-start:auto;background:#2864ee;color:#fff;border-radius:15px 15px 5px 15px}.bubble.assistant{margin-inline-end:auto;background:#f0f3f8;color:#22314b;border-radius:15px 15px 15px 5px}.bubble.error{color:#ad2536;background:#fff0f1}.composer{display:flex;align-items:end;gap:8px;padding:10px 12px;border-top:1px solid #e9eef6;background:#fff}.composer textarea{flex:1;min-width:0;max-height:100px;resize:vertical;padding:10px 12px;border:1px solid #dbe3f1;border-radius:14px;outline:none;font:inherit;color:#17233b;background:#fff}.composer textarea:focus{border-color:#2864ee;box-shadow:0 0 0 3px #2864ee20}.send{display:grid;place-items:center;width:42px;height:42px;flex:none;border:0;border-radius:14px;background:#2864ee;color:#fff;font-size:20px;transition:transform .16s,box-shadow .16s}.send:hover{transform:translateY(-2px);box-shadow:0 6px 16px #2864ee40}.send:disabled{opacity:.55;cursor:wait}.busy{color:#71809a}`;
    const make=(tag,cls,text,parent)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;if(parent)parent.append(n);return n};
    const launcher=make("button","launch","",root);launcher.type="button";launcher.setAttribute("aria-label","سؤال سريع");make("span","spark","✦",launcher);make("span","","سؤال سريع",launcher);
    const panel=make("section","panel","",root);panel.dir="rtl";panel.hidden=true;
    const head=make("header","head","",panel);make("span","mark","✦",head);const title=make("div","title","",head);make("strong","","سؤال سريع",title);make("small","","مع النموذج المحدد في رفيق",title);const close=make("button","close","×",head);close.type="button";close.setAttribute("aria-label","إغلاق سؤال سريع");
    const selected=make("div","selected","",panel),selectedText=make("div","selectedText","",selected),selectedImages=make("div","selectedImages","",selected);const full=make("button","fullBtn","عرض النص كاملًا",selected);full.type="button";
    const suggestions=make("div","suggestions","",panel),messages=make("div","messages","",panel),composer=make("form","composer","",panel),input=make("textarea","","",composer);input.rows=1;input.placeholder="اسأل عن التحديد…";input.setAttribute("aria-label","سؤالك عن التحديد");const send=make("button","send","➤",composer);send.type="submit";send.setAttribute("aria-label","إرسال السؤال");
    root.append(style);document.documentElement.append(host);
    let snapshot=null,thread=[],open=false;
    const position=(el,x,y,w,h)=>{el.style.left=Math.max(12,Math.min(innerWidth-w-12,x))+"px";el.style.top=Math.max(12,Math.min(innerHeight-h-12,y))+"px"};
    function getSelectionSnapshot(){
      const sel=getSelection();if(!sel||!sel.rangeCount||sel.isCollapsed)return null;const range=sel.getRangeAt(0).cloneRange(),text=sel.toString().trim(),common=range.commonAncestorContainer,base=common.nodeType===1?common:common.parentElement;
      const found=[];if(base){if(base.matches?.("img"))found.push(base);for(const image of base.querySelectorAll?.("img")||[])try{if(range.intersectsNode(image))found.push(image)}catch{}}
      const images=[...new Set(found)].filter(x=>x.complete&&x.naturalWidth>0).slice(0,8);if(!text&&!images.length)return null;
      const rects=[...range.getClientRects()].filter(r=>r.width&&r.height);for(const image of images)rects.push(image.getBoundingClientRect());if(!rects.length)return null;
      const left=Math.min(...rects.map(r=>r.left)),top=Math.min(...rects.map(r=>r.top)),right=Math.max(...rects.map(r=>r.right)),bottom=Math.max(...rects.map(r=>r.bottom));
      return {text,images:images.map(x=>({src:x.currentSrc||x.src,alt:x.alt||"صورة محددة"})),rect:{x:left+scrollX,y:top+scrollY,width:right-left,height:bottom-top}};
    }
    function updateSelection(){if(open)return;const next=getSelectionSnapshot();if(!next){launcher.classList.remove("on");snapshot=null;return}snapshot=next;selectedText.textContent=next.text||"تم تحديد صورة";selectedImages.replaceChildren();for(const item of next.images){const img=make("img","","",selectedImages);img.src=item.src;img.alt=item.alt}selectedImages.hidden=!next.images.length;full.hidden=!next.text||next.text.length<140;selectedText.classList.remove("full");const w=125,h=48;position(launcher,next.rect.x-scrollX+next.rect.width-w/2,next.rect.y-scrollY-60,w,h);launcher.classList.add("on")}
    function openQuick(){if(!snapshot)return;open=true;launcher.classList.remove("on");panel.hidden=false;thread=[];messages.replaceChildren();selectedText.textContent=snapshot.text||"تم تحديد صورة";selectedImages.replaceChildren();for(const item of snapshot.images){const img=make("img","","",selectedImages);img.src=item.src;img.alt=item.alt}selectedImages.hidden=!snapshot.images.length;const width=Math.min(390,innerWidth-24),height=Math.min(550,innerHeight-24);const left=snapshot.rect.x-scrollX,topOfSelection=snapshot.rect.y-scrollY;let top=topOfSelection+snapshot.rect.height+10;if(top+height>innerHeight)top=topOfSelection-height-10;position(panel,left+snapshot.rect.width-width,top,width,height);input.focus()}
    function appendMessage(role,text,extra=""){const bubble=make("div","bubble "+role,text,messages);if(extra)bubble.classList.add(extra);messages.scrollTop=messages.scrollHeight;return bubble}
    async function ask(question){const q=question.trim();if(!q||!snapshot||send.disabled)return;appendMessage("user",q);input.value="";send.disabled=true;const loading=appendMessage("assistant","يفكر رفيق…","busy");
      const scaleRect={...snapshot.rect};const req={type:"rafiq-quick-ask",origin,question:q,selectionText:snapshot.text,history:thread.slice(-8),imageRect:snapshot.images.length?scaleRect:null,viewport:{width:innerWidth,height:innerHeight,scrollX,scrollY}};
      const previous=host.style.visibility;host.style.visibility="hidden";
      try{const result=await chrome.runtime.sendMessage(req);if(!result?.ok)throw Error(result?.error||"تعذّر إكمال السؤال");loading.textContent=result.answer;loading.classList.remove("busy");thread.push({role:"user",text:q},{role:"assistant",text:result.answer})}
      catch(error){loading.textContent=error.message||"تعذّر الاتصال بالمزوّد";loading.classList.add("error");loading.classList.remove("busy")}
      finally{host.style.visibility=previous;send.disabled=false;input.focus();messages.scrollTop=messages.scrollHeight}}
    for(const [label,text] of [["تلخيص","لخّص التحديد باختصار"],["شرح مبسط","اشرح التحديد ببساطة"],["ترجمة","ترجم التحديد إلى العربية"],["صياغة رد","اكتب ردًا مناسبًا عن التحديد"]]){const b=make("button","",label,suggestions);b.type="button";b.addEventListener("click",()=>ask(text))}
    full.addEventListener("click",()=>{const expanded=selectedText.classList.toggle("full");full.textContent=expanded?"إخفاء النص":"عرض النص كاملًا"});launcher.addEventListener("click",openQuick);close.addEventListener("click",()=>{panel.hidden=true;open=false;updateSelection()});
    composer.addEventListener("submit",e=>{e.preventDefault();ask(input.value)});input.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();composer.requestSubmit()}});
    document.addEventListener("pointerup",()=>setTimeout(updateSelection,80),true);document.addEventListener("keyup",e=>{if(["Shift","ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))setTimeout(updateSelection,40)},true);document.addEventListener("selectionchange",()=>{if(!open)setTimeout(updateSelection,100)},true);
    return true;
  }
  const inputs="input:not([type]), input:is([type=text],[type=email],[type=password],[type=search],[type=tel],[type=url],[type=number]),textarea";
  const visible=e=>e.isConnected&&!e.disabled&&!e.readOnly&&e.getClientRects().length&&getComputedStyle(e).visibility==="visible";
  const text=e=>(e.labels?.[0]?.textContent||e.getAttribute("aria-label")||e.placeholder||e.innerText||e.name||e.type||e.tagName).trim().slice(0,80);
  const sig=e=>JSON.stringify([location.href,e.tagName,e.type,e.name,text(e),e.href,e.form?.action,e.formAction,e.formMethod,e.target]);
  if(op==="read" || op==="checkCapture"){
    const sensitive=globalThis.__rafSecret||document.querySelector('input[type=password],input[autocomplete*=cc-],input[autocomplete=one-time-code]');
    if(op==="checkCapture")return !sensitive;
    if(sensitive)throw Error("هذه صفحة خاصة. قراءة المحتوى محجوبة.");
    const selection=getSelection();
    if(arg.selection&&(!selection?.rangeCount||selection.isCollapsed))throw Error("حدد نصًا من الصفحة أولًا");
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n,out="";
    while((n=walker.nextNode())&&out.length<22000){
      const p=n.parentElement;if(!p||p.closest("script,style,noscript,input,textarea,select,form,[contenteditable],[hidden],[aria-hidden=true]")||!p.checkVisibility?.({visibilityProperty:true})||arg.selection&&!selection.containsNode(n,true))continue;
      if(arg.selection){const range=selection.getRangeAt(0);out+=n.textContent.slice(n===range.startContainer?range.startOffset:0,n===range.endContainer?range.endOffset:undefined)+" ";}
      else if(n.textContent.trim())out+=n.textContent.trim()+" ";
    }return out.slice(0,22000);
  }
  if(op==="list"){
    const nodes=[...document.querySelectorAll(inputs+",button,a[href],input[type=submit],[role=button]")].filter(visible).slice(0,100);
    const nonce=crypto.randomUUID();globalThis.__rafState={nonce,items:nodes.map(e=>({e,s:sig(e)}))};
    return {nonce,items:nodes.map((e,id)=>({id,field:e.matches(inputs),label:text(e),password:e.type==="password"}))};
  }
  if(op==="scroll"){window.scrollBy(0,innerHeight*.75);return true}
  const state=globalThis.__rafState;if(!state||state.nonce!==arg.nonce)fail();
  const resolve=id=>{const item=state.items[id];if(!item||!visible(item.e)||sig(item.e)!==item.s)fail();return item.e};
  if(op==="fill"){
    if(!arg.entries?.length)fail();
    const fields=arg.entries.map(([id])=>resolve(id));if(fields.some(e=>!e.matches(inputs)))fail();
    globalThis.__rafSecret=true;
    for(const [id,value] of arg.entries){const e=resolve(id);const proto=e.tagName==="TEXTAREA"?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,"value").set.call(e,value);e.dispatchEvent(new Event("input",{bubbles:true}));e.dispatchEvent(new Event("change",{bubbles:true}));}
    return true;
  }
  if(op==="click"){const e=resolve(arg.id);if(e.matches(inputs)||e.target&&e.target!=="_self"||e.href&&!/^https?:/.test(e.href))fail();e.click();return true}
  fail();
}
