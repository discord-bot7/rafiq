import {generate} from "./providers.js";
import {pageAction} from "./page.js";

// A toolbar click grants activeTab. Side-panel buttons alone cannot renew it.
chrome.sidePanel.setPanelBehavior({openPanelOnActionClick:false});
chrome.action.onClicked.addListener(tab => {
  // Install the selection affordance from the trusted toolbar gesture itself.
  // activeTab is available here even if the side panel has not finished loading.
  try {
    const origin = new URL(tab.url).origin;
    if (/^https?:$/.test(new URL(tab.url).protocol)) {
      chrome.scripting.executeScript({target:{tabId:tab.id},func:pageAction,args:[origin,"quick"]}).catch(()=>{});
    }
  } catch {}
  chrome.sidePanel.open({windowId:tab.windowId}).catch(() => {});
  // Only a panel already waiting for this particular tab can resume a capture.
  chrome.runtime.sendMessage({
    type:"rafiq-toolbar", tabId:tab.id, windowId:tab.windowId
  }).catch(() => {}); // No listener yet when the panel is first opened.
});

async function selectionImage(windowId, rect, viewport) {
  const dataUrl = await chrome.tabs.captureVisibleTab(windowId, {format:"png"});
  const [header,payload]=dataUrl.split(",",2),mime=header.match(/^data:([^;,]+)/)?.[1]||"image/png",binary=atob(payload),bytes=new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
  const image = await createImageBitmap(new Blob([bytes],{type:mime}));
  const scaleX = image.width / viewport.width, scaleY = image.height / viewport.height;
  const x = Math.max(0, Math.floor((rect.x - viewport.scrollX) * scaleX));
  const y = Math.max(0, Math.floor((rect.y - viewport.scrollY) * scaleY));
  const width = Math.min(image.width - x, Math.max(1, Math.ceil(rect.width * scaleX)));
  const height = Math.min(image.height - y, Math.max(1, Math.ceil(rect.height * scaleY)));
  if (width < 1 || height < 1) throw Error("تعذّر التقاط الصورة المحددة");
  const canvas = new OffscreenCanvas(width, height), context = canvas.getContext("2d");
  context.drawImage(image, x, y, width, height, 0, 0, width, height);
  image.close();
  const blob = await canvas.convertToBlob({type:"image/jpeg",quality:.88});
  const outputBytes = new Uint8Array(await blob.arrayBuffer());
  let outputBinary = ""; for (let i=0;i<outputBytes.length;i+=0x8000) outputBinary += String.fromCharCode(...outputBytes.subarray(i,i+0x8000));
  return {name:"selection.jpg",mime:"image/jpeg",url:"data:image/jpeg;base64,"+btoa(outputBinary)};
}

chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (message?.type !== "rafiq-quick-ask") return;
  (async () => {
    const tab = sender.tab;
    if (!tab?.id || !tab.windowId || typeof message.origin !== "string" || new URL(tab.url).origin !== message.origin) throw Error("تغيّر الموقع. أعد تحديد المحتوى.");
    if ((await chrome.storage.local.get("private:"+message.origin))["private:"+message.origin]) throw Error("سؤال سريع متوقف على هذا الموقع لأنك استخدمت فيه إدخالًا خاصًا.");
    const settings = (await chrome.storage.local.get("settings")).settings || {};
    const provider = settings.provider, model = settings.models?.[provider];
    const key = (await chrome.storage.session.get("key:"+provider))["key:"+provider];
    if (!provider || !model || !key) throw Error("اختر المزوّد والنموذج وأدخل مفتاح API في رفيق.");
    const selected = String(message.selectionText || "").slice(0,12000);
    const history = Array.isArray(message.history) ? message.history.slice(-8).map(x=>`${x.role === "assistant" ? "رفيق" : "المستخدم"}: ${String(x.text).slice(0,4000)}`).join("\n") : "";
    let prompt = `أنت رفيق، مساعد واضح وودود. أجب عن سؤال المستخدم بالاستناد إلى المحتوى المحدد فقط، واذكر بوضوح إذا لم تكفِ المعلومات.\n\nالمحتوى المحدد:\n${selected || "(تم تحديد صورة من الصفحة؛ حلّل الصورة المرفقة.)"}\n\n${history ? "المحادثة السابقة:\n"+history+"\n\n" : ""}سؤال المستخدم: ${String(message.question || "").slice(0,4000)}`;
    const media = message.imageRect && message.viewport ? await selectionImage(tab.windowId,message.imageRect,message.viewport) : null;
    const result = await generate([provider,model,key,prompt,media],()=>{},new AbortController().signal);
    return {ok:true,answer:result.answer};
  })().then(respond).catch(error => respond({ok:false,error:error.message || "تعذّر إكمال السؤال"}));
  return true;
});
