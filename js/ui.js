export const $=(s,root=document)=>root.querySelector(s);
export const $$=(s,root=document)=>[...root.querySelectorAll(s)];
export function toast(message){const host=$("#toast-region"),el=document.createElement("div");el.className="toast";el.textContent=message;host.append(el);setTimeout(()=>el.remove(),3200)}
export function escapeHTML(value){return String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
export function icon(name){return `<i data-lucide="${name}"></i>`}
export function refreshIcons(){if(window.lucide)window.lucide.createIcons()}
export function modal(content){const wrap=document.createElement("div");wrap.className="modal-backdrop";wrap.innerHTML=`<div class="modal">${content}</div>`;wrap.addEventListener("click",e=>{if(e.target===wrap)wrap.remove()});document.body.append(wrap);return wrap}
