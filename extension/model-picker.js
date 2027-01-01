import {listModels} from "./providers.js";

const $ = id => document.getElementById(id);
const dialog = $("modelsDialog"), list = $("modelList"), search = $("modelSearch");
const refresh = $("refreshModels"), message = $("catalogStatus");
let active, request, models = [];

function render() {
  const query = search.value.trim().toLowerCase();
  const matches = models.filter(({name,id}) => (name+" "+id).toLowerCase().includes(query));
  list.replaceChildren();
  $("modelCount").textContent = matches.length + " من " + models.length;
  message.textContent = !models.length ? "ما لقينا نماذج محادثة متوافقة مع هذا المفتاح." :
    !matches.length ? "ما فيه نتائج مطابقة. جرّب اسمًا أقصر." : "";
  for (const {id,name} of matches) {
    const row = document.createElement("button");
    row.dir = "ltr";
    const label = document.createElement("span");
    label.textContent = name;
    if (name !== id) {
      const detail = document.createElement("small");
      detail.textContent = id;
      label.append(detail);
    }
    row.append(label);
    const current = id === active.selected;
    row.setAttribute("aria-pressed", String(current));
    if (current) row.append(active.icon("Check"));
    row.onclick = async () => {
      const choice = active;
      if (!choice || choice.saving) return;
      choice.saving = true;
      try {
        await choice.select(id);
        if (active === choice) dialog.close();
      } catch {
        if (active === choice) message.textContent = "تعذّر حفظ الاختيار. حاول مرة ثانية.";
      } finally {
        choice.saving = false;
      }
    };
    list.append(row);
  }
  list.scrollTop = 0;
}
async function load() {
  const choice = active;
  if (!choice || choice.saving) return;
  request?.abort();
  const controller = request = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  models = [];
  list.replaceChildren();
  $("modelCount").textContent = "";
  message.textContent = "جارٍ جلب نماذج المحادثة…";
  refresh.disabled = true;
  search.readOnly = true;
  try {
    const key = await choice.getKey();
    if (request !== controller) return;
    if (!key) {
      message.textContent = "أضف مفتاح API للجلسة من إعدادات المزوّد.";
      return;
    }
    const result = await listModels(choice.provider, key, controller.signal);
    if (request !== controller) return;
    models = result.sort((a,b) => Number(b.id === choice.selected) - Number(a.id === choice.selected));
    render();
  } catch (e) {
    if (request !== controller) return;
    const errors = {
      400:"تحقّق من صلاحية مفتاح API للمزوّد المختار.",
      401:"مفتاح API غير صالح. راجعه في الإعدادات.",
      403:"المزوّد رفض عرض القائمة. تحقّق من صلاحيات المفتاح.",
      429:"بلغت حدّ الطلبات. انتظر قليلًا ثم حدّث القائمة."
    };
    message.textContent = controller.signal.aborted ? "انتهت مهلة الاتصال. حدّث القائمة للمحاولة مجددًا." :
      errors[e.status] || "تعذّر جلب النماذج. تحقّق من الاتصال ثم حدّث القائمة.";
  } finally {
    clearTimeout(timeout);
    if (request === controller) {
      request = null;
      refresh.disabled = false;
      search.readOnly = !models.length;
    }
  }
}
search.oninput = render;
search.onkeydown = e => {
  if (e.isComposing) return;
  if (e.key === "ArrowDown") { e.preventDefault(); list.firstElementChild?.focus(); }
  if (e.key === "Enter" && list.childElementCount === 1) list.firstElementChild.click();
};
list.onkeydown = e => {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    (e.key === "ArrowUp" ? e.target.previousElementSibling || search : e.target.nextElementSibling)?.focus();
  }
};
refresh.onclick = load;
dialog.addEventListener("close", () => {
  if (dialog.open) return;
  request?.abort();
  request = active = null;
  models = [];
  list.replaceChildren();
  search.value = "";
});
export function pickModel(options) {
  active = options;
  $("modelsProvider").textContent = options.provider;
  $("modelSettings").onclick = () => {
    dialog.close();
    options.settings();
  };
  search.value = "";
  dialog.showModal();
  load();
}
