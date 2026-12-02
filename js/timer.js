export function remaining(session){return Math.max(0,session.deadline-Date.now())}
export function formatTime(ms){const s=Math.ceil(ms/1000),h=Math.floor(s/3600),m=Math.floor((s%3600)/60),sec=s%60;return [h,m,sec].map(v=>String(v).padStart(2,"0")).join(":")}
export function checkClock(session){
 const now=Date.now(),last=Number(session.lastSeen||session.startedAt||now);
 const movedBack=now<last-5000;
 session.lastSeen=Math.max(last,now);
 if(movedBack)session.timeWarning=true;
 return movedBack;
}
