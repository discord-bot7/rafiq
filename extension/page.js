// Runs in Chrome's isolated world. No extension storage, logging or network here.
export function pageAction(origin,op,arg={}){
  const fail=()=>{throw Error("تغيّرت الصفحة أو العنصر. حدّث قائمة الإجراءات.")};
  if(location.origin!==origin)fail();
  const inputs="input:not([type]), input:is([type=text],[type=email],[type=password],[type=search],[type=tel],[type=url],[type=number]),textarea";
  const visible=e=>e.isConnected&&!e.disabled&&!e.readOnly&&e.getClientRects().length&&getComputedStyle(e).visibility==="visible";
  const text=e=>(e.labels?.[0]?.textContent||e.getAttribute("aria-label")||e.placeholder||e.innerText||e.name||e.type||e.tagName).trim().slice(0,80);
  const sig=e=>JSON.stringify([location.href,e.tagName,e.type,e.name,text(e),e.href,e.form?.action,e.formAction,e.formMethod,e.target]);
  if(op==="read"){
    if(globalThis.__rafSecret||document.querySelector('input[type=password],input[autocomplete*=cc-],input[autocomplete=one-time-code]'))throw Error("هذه صفحة خاصة؛ قراءة المحتوى محجوبة.");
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
