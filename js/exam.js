import {getSession,saveSession,getResults,saveResults,removeSession} from "./storage.js";
import {scoreExam} from "./scoring.js";
import {remaining,formatTime,checkClock} from "./timer.js";
import { $, $$,escapeHTML,icon,toast,modal,refreshIcons } from "./ui.js";
import {navigate} from "./router.js";
const CATS=["TWK","TIU","TKP"];
export async function loadExercise(ex){
 const folder=ex.folder.replace(/\/$/,"");
 const [info,...parts]=await Promise.all(["info.json","twk.json","tiu.json","tkp.json"].map(f=>fetch(`${folder}/${f}`).then(r=>{if(!r.ok)throw Error(`${f} tidak ditemukan (${r.status})`);return r.json()})));
 const data={TWK:parts[0],TIU:parts[1],TKP:parts[2]};
 validate(info,data,ex);let n=0;
 for(const cat of CATS)data[cat].questions.forEach(q=>q.idKey=`${cat}-${q.id}`);
 return {info,data};
}
function validate(info,data,ex){
 if(info.id!==ex.id)throw Error("ID info.json tidak cocok dengan konfigurasi latihan.");
 const expected={TWK:30,TIU:35,TKP:45};
 for(const cat of CATS){
  const qs=data[cat]?.questions;if(!Array.isArray(qs)||qs.length!==expected[cat])throw Error(`${cat}: jumlah soal harus ${expected[cat]}.`);
  const ids=new Set();
  qs.forEach(q=>{if(ids.has(q.id))throw Error(`${cat}: ID soal duplikat ${q.id}.`);ids.add(q.id);
   if(!q.question||!q.options||Object.keys(q.options).length!==5)throw Error(`${cat}: soal ${q.id} tidak lengkap.`);
   if(cat==="TKP"){if(!Object.values(q.options).every(o=>o.text&&Number.isInteger(o.score)&&o.score>=1&&o.score<=5))throw Error(`Bobot TKP soal ${q.id} tidak valid.`)}
   else if(!["A","B","C","D","E"].includes(q.answer))throw Error(`Kunci jawaban ${cat} ${q.id} tidak valid.`);
  });
 }
 if(ex.totalQuestions!==110)throw Error("Total soal pada konfigurasi harus 110.");
}
export function startSession(ex,mode="new"){
 const old=getSession(ex.id),now=Date.now();
 if(mode==="continue"&&old?.status==="in_progress"){navigate(`exam/${ex.id}`);return}
 if(mode==="new"&&old?.status==="in_progress"&&!confirm("Latihan masih berlangsung. Hapus progres dan mulai dari awal?"))return;
 const session={exerciseId:ex.id,startedAt:now,deadline:now+ex.duration*1000,currentQuestion:0,answers:{},status:"in_progress",lastSeen:now};
 saveSession(ex.id,session);
 const prior=getResults().filter(r=>r.exerciseId!==ex.id);
 saveResults(prior);
 navigate(`exam/${ex.id}`);
}
export async function renderExam(app,ex){
 let loaded;try{loaded=await loadExercise(ex)}catch(e){app.innerHTML=`<div class="panel"><h2>Data latihan belum dapat dibuka</h2><p class="muted">${escapeHTML(e.message)}</p><button class="btn btn-outline" id="back">Kembali</button></div>`;$("#back").onclick=()=>navigate("");return}
 const {data}=loaded;let session=getSession(ex.id);if(!session||session.status!=="in_progress"){navigate("");return}
 const questions=CATS.flatMap(cat=>data[cat].questions.map(q=>({...q,category:cat})));
 let index=Math.min(109,Math.max(0,session.currentQuestion||0)),submitting=false;
 const getCat=i=>i<30?"TWK":i<65?"TIU":"TKP";
 const save=()=>{session.currentQuestion=index;saveSession(ex.id,session)};
 function draw(){
  const q=questions[index],cat=q.category,answered=Object.keys(session.answers).length,ms=remaining(session);
  app.innerHTML=`<div class="exam-shell">
   <div class="exam-top"><div class="exam-brand">${escapeHTML(ex.title)}<small>${cat} · Soal ${index+1} dari 110</small></div><div class="timer ${ms<300000?"warning":""}" id="clock">${icon("clock-3")} ${formatTime(ms)}</div></div>
   <div class="exam-progress"><span style="width:${answered/110*100}%"></span></div>
   <div class="exam-layout"><aside class="panel question-nav"><h3>Navigasi Soal</h3><p>${answered} dari 110 soal telah dijawab</p><div class="legend"><span><i style="background:#dcf4eb"></i>Dijawab</span><span><i style="background:#2d71c8"></i>Aktif</span><span><i style="background:#f0f3f7"></i>Kosong</span></div><div class="number-grid">${questions.map((x,i)=>`<button class="number-btn ${i===index?"current":""} ${session.answers[x.idKey]?"answered":""}" data-index="${i}">${i+1}</button>`).join("")}</div><div class="nav-cats"><span>TWK 1–30</span><span>TIU 31–65</span><span>TKP 66–110</span></div><div class="notice">Progres tersimpan otomatis. Timer tetap berjalan ketika halaman dimuat ulang.</div></aside>
   <section class="panel question-panel"><div class="question-kicker"><span class="pill">${cat}</span> NOMOR SOAL ${String(index+1).padStart(2,"0")} <span class="muted">· ${escapeHTML(q.topic||"")}</span></div><h2>${escapeHTML(q.question)}</h2><div class="question-options">${Object.entries(q.options).map(([k,v])=>{const text=typeof v==="string"?v:v.text;return `<button class="option ${session.answers[q.idKey]===k?"selected":""}" data-answer="${k}"><span class="option-letter">${k}</span><span class="option-text">${escapeHTML(text)}</span></button>`}).join("")}</div><div class="question-footer"><button class="btn btn-outline" id="prev" ${index===0?"disabled":""}>${icon("arrow-left")} Kembali</button><button class="btn btn-primary" id="next">${index===109?"Selesai":"Lanjut"} ${icon(index===109?"check":"arrow-right")}</button></div></section></div>
   <div class="exam-bottom-note">Simulasi mandiri · Hindari meninggalkan halaman selama pengerjaan</div></div>`;
  refreshIcons();
  $$(".number-btn",app).forEach(b=>b.onclick=()=>{index=Number(b.dataset.index);save();draw()});
  $$(".option",app).forEach(b=>b.onclick=()=>{session.answers[q.idKey]=b.dataset.answer;save();draw()});
  $("#prev",app).onclick=()=>{if(index>0){index--;save();draw()}};
  $("#next",app).onclick=()=>{if(index===109)confirmFinish(false);else{index++;save();draw()}};
 }
 function finish(auto=false){
  if(submitting||session.status!=="in_progress")return;submitting=true;
  const score=scoreExam(data,session.answers),ended=Date.now();
  const result={exerciseId:ex.id,title:ex.title,date:ex.date,startedAt:session.startedAt,endedAt:ended,durationMs:ended-session.startedAt,answers:session.answers,score,data};
  session.status="completed";session.completedAt=ended;session.result=result;saveSession(ex.id,session);
  const results=getResults().filter(r=>r.exerciseId!==ex.id);results.unshift(result);saveResults(results);
  navigate(`result/${ex.id}`);
 }
 function confirmFinish(auto=false){
  const answered=Object.keys(session.answers).length,blank=110-answered;
  const box=modal(`<h3>${auto?"Waktu pengerjaan habis":"Selesaikan latihan?"}</h3><p>${auto?"Waktu telah mencapai nol. Jawaban akan langsung dinilai.":"Apakah Anda yakin ingin menyelesaikan latihan? Pastikan kembali jawaban Anda."}</p><div class="modal-stats"><div class="modal-stat"><strong>${answered}</strong><span>Terjawab</span></div><div class="modal-stat"><strong>${blank}</strong><span>Kosong</span></div><div class="modal-stat"><strong>${formatTime(remaining(session))}</strong><span>Sisa waktu</span></div></div><div class="modal-actions">${auto?"":'<button class="btn btn-outline" id="cancel">Kembali</button>'}<button class="btn btn-primary" id="yes">Selesaikan</button></div>`);
  $("#cancel",box)?.addEventListener("click",()=>box.remove());$("#yes",box).onclick=()=>{box.remove();finish(auto)};
 }
 draw();
 const timer=setInterval(()=>{if(!document.body.contains(app)||!app.querySelector("#clock")){clearInterval(timer);return}
  checkClock(session);saveSession(ex.id,session);
  const ms=remaining(session);$("#clock",app).innerHTML=`${icon("clock-3")} ${formatTime(ms)}`;$("#clock",app).classList.toggle("warning",ms<300000);refreshIcons();
  if(ms<=0){clearInterval(timer);finish(true)}
 },1000);
}
export async function renderResult(app,ex){
 const session=getSession(ex.id);if(!session?.result){const r=getResults().find(x=>x.exerciseId===ex.id);if(!r){navigate("");return}session={result:r}}
 const result=session.result,{score,data,answers}=result;
 const sections=score.sections,targets={TWK:65,TIU:80,TKP:166};
 const pass=Object.keys(targets).every(c=>sections[c].score>=targets[c]);
 app.innerHTML=`<div class="result-hero"><div><div class="eyebrow">HASIL SIMULASI SKD</div><h1>${escapeHTML(ex.title)} selesai!</h1><p>${pass?"Pertahankan konsistensi belajar Anda.":"Tetap semangat. Gunakan pembahasan untuk memperbaiki pemahaman."} · ${new Date(result.endedAt).toLocaleString("id-ID")}</p></div><div class="score-circle"><div><strong>${score.total}</strong><small>Total nilai</small></div></div></div>
 <div class="result-stats"><div class="result-stat"><strong>110</strong><span>Total soal</span></div><div class="result-stat"><strong>${score.answered}</strong><span>Terjawab</span></div><div class="result-stat"><strong>${score.blank}</strong><span>Tidak dijawab</span></div><div class="result-stat"><strong>${score.percentage}%</strong><span>Pengerjaan</span></div></div>
 <div class="category-results">${["TWK","TIU","TKP"].map(c=>`<div class="category-result"><h4>${c}</h4><strong>${sections[c].score}</strong><span class="muted tiny"> / ${c==="TWK"?150:c==="TIU"?175:225} poin</span><div class="bar"><span style="width:${Math.min(100,sections[c].score/(c==="TWK"?150:c==="TIU"?175:225)*100)}%"></span></div><p class="tiny muted">Target latihan: ${targets[c]} · ${sections[c].score>=targets[c]?"Tercapai":"Belum tercapai"}</p></div>`).join("")}</div>
 <div class="result-actions"><button class="btn btn-outline" id="home">${icon("layout-dashboard")} Dashboard</button><button class="btn btn-outline" id="excel">${icon("file-spreadsheet")} Export pembahasan Excel</button><button class="btn btn-primary" id="retry">${icon("refresh-cw")} Ulangi latihan</button></div>
 <div class="review-head"><h2>Pembahasan 110 Soal</h2><div class="filters" id="filters">${["Semua","TWK","TIU","TKP","Benar","Salah","Kosong"].map((x,i)=>`<button class="filter-btn ${i===0?"active":""}" data-filter="${x}">${x}</button>`).join("")}</div></div><div class="review-list" id="review-list"></div>`;
 $("#home",app).onclick=()=>navigate("");$("#retry",app).onclick=()=>{if(confirm("Mulai ulang? Hasil dan progres sesi ini akan dihapus.")){removeSession(ex.id);saveResults(getResults().filter(r=>r.exerciseId!==ex.id));navigate(`detail/${ex.id}`)}};
 $("#excel",app).onclick=()=>exportCSV(result);
 const all=CATS.flatMap(c=>data[c].questions.map(q=>({...q,category:c,idKey:`${c}-${q.id}`})));
 const renderReview=filter=>{
  const list=$("#review-list",app);
  const filtered=all.filter(q=>{const a=answers[q.idKey];if(["TWK","TIU","TKP"].includes(filter))return q.category===filter;if(filter==="Benar")return q.category!=="TKP"&&a===q.answer;if(filter==="Salah")return q.category!=="TKP"&&a&&a!==q.answer;if(filter==="Kosong")return !a;return true});
  list.innerHTML=filtered.map((q,i)=>{
   const a=answers[q.idKey],correct=q.category==="TKP"?null:a===q.answer;
   const chosen=a?q.options[a]:"";const chosenText=typeof chosen==="string"?chosen:chosen?.text;
   const chosenScore=typeof chosen==="object"?chosen.score:null;
   return `<article class="review-item"><button class="review-toggle"><span class="review-num">${q.id}</span><span class="review-title">${q.category} · ${escapeHTML(q.question)}</span><span class="review-status ${correct===true?"correct":correct===false?"wrong":""}">${q.category==="TKP"?(a?`Bobot ${chosenScore}`:"Kosong"):!a?"Kosong":correct?"BENAR":"SALAH"}</span>${icon("chevron-down")}</button><div class="review-body hidden"><p><b>Jawaban Anda:</b> ${a?`${a}. ${escapeHTML(chosenText)}${chosenScore!==null?` (bobot ${chosenScore})`:""}`:"Belum dijawab"}</p>${q.category!=="TKP"?`<p><b>Kunci jawaban:</b> <span class="correct">${q.answer}. ${escapeHTML(q.options[q.answer])}</span></p>`:""}<p><b>Pembahasan:</b> ${escapeHTML(q.explanation||"Belum tersedia.")}</p></div></article>`
  }).join("")||'<div class="panel empty">Tidak ada soal pada filter ini.</div>';
  $$(".review-toggle",list).forEach(b=>b.onclick=()=>b.nextElementSibling.classList.toggle("hidden"));
 };
 renderReview("Semua");$$(".filter-btn",app).forEach(b=>b.onclick=()=>{$$(".filter-btn",app).forEach(x=>x.classList.remove("active"));b.classList.add("active");renderReview(b.dataset.filter)});
 refreshIcons();
}
function exportCSV(result){
 const rows=[["No","Kategori","Topik","Soal","Jawaban Anda","Kunci","Status","Bobot TKP","Pembahasan"]];
 for(const cat of CATS)result.data[cat].questions.forEach(q=>{
  const key=`${cat}-${q.id}`,a=result.answers[key],v=a?q.options[a]:"",txt=typeof v==="string"?v:v?.text||"",sc=typeof v==="object"?v.score:"";
  rows.push([q.id,cat,q.topic,q.question,a?`${a}. ${txt}`:"",cat==="TKP"?"":q.answer,cat==="TKP"?(a?`Bobot ${sc}`:"Kosong"):!a?"Kosong":a===q.answer?"Benar":"Salah",sc,q.explanation||""]);
 });
 if(window.XLSX){
  const sheet=window.XLSX.utils.aoa_to_sheet(rows),book=window.XLSX.utils.book_new();
  window.XLSX.utils.book_append_sheet(book,sheet,"Pembahasan");
  window.XLSX.writeFile(book,`Pembahasan-${result.exerciseId}.xlsx`);
  toast("File Excel berhasil diunduh.");
 }else{
  const csv=rows.map(row=>row.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(";")).join("\r\n");
  const blob=new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=`Pembahasan-${result.exerciseId}.csv`;a.click();URL.revokeObjectURL(url);
  toast("SheetJS tidak tersedia; file CSV kompatibel Excel diunduh.");
 }
}
