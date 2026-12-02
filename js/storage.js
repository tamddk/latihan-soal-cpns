export const KEYS={progress:"cpns2026_progress",results:"cpns2026_results",settings:"cpns2026_settings",lastClock:"cpns2026_last_clock"};
const read=(key,fallback)=>{try{const v=JSON.parse(localStorage.getItem(key));return v??fallback}catch{return fallback}};
export const getProgress=()=>read(KEYS.progress,{});
export const saveProgress=(all)=>localStorage.setItem(KEYS.progress,JSON.stringify(all));
export const getResults=()=>read(KEYS.results,[]);
export const saveResults=(items)=>localStorage.setItem(KEYS.results,JSON.stringify(items));
export const getSettings=()=>read(KEYS.settings,{target:{TWK:65,TIU:80,TKP:166}});
export function getSession(id){return getProgress()[id]||null}
export function saveSession(id,session){const all=getProgress();all[id]=session;saveProgress(all)}
export function removeSession(id){const all=getProgress();delete all[id];saveProgress(all)}
export function clearAllData(){Object.values(KEYS).forEach(k=>localStorage.removeItem(k))}
