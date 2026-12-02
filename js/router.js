export function route(){const raw=location.hash.replace(/^#\/?/,"");const [page,id]=raw.split("/");return {page:page||"home",id:id||null}}
export function navigate(path){location.hash="/"+path}
