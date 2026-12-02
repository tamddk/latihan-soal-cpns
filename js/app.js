import {route,navigate} from "./router.js";
import {getProgress,getResults,getSession} from "./storage.js";
import {renderExam,renderResult,startSession,loadExercise} from "./exam.js";
import {$,escapeHTML,icon,refreshIcons,toast} from "./ui.js";
let exercises=[];
const $$ = (selector, parent = document) => {
    return parent.querySelectorAll(selector);
};
async function init(){
 try{const r=await fetch("data/exercises.json");if(!r.ok)throw Error("data/exercises.json tidak dapat dibaca");const json=await r.json();if(!Array.isArray(json.exercises))throw Error("Format exercises.json tidak valid");exercises=json.exercises}
 catch(e){$("#app").innerHTML=`<div class="panel"><h2>Gagal memuat daftar latihan</h2><p>${escapeHTML(e.message)}</p><p class="muted">Jalankan melalui local server, bukan file://.</p></div>`;return}
 window.addEventListener("hashchange",render);render();
}
function home(){
 const progress=getProgress(),results=getResults(),done=results.length,avg=done?Math.round(results.reduce((s,r)=>s+r.score.total,0)/done):0;
 const last=results[0]?.title||"Belum ada";
 return `<section class="hero"><div class="eyebrow">YOUR SKD JOURNEY STARTS HERE</div><h1>Persiapkan langkahmu menuju<br>CPNS 2026.</h1><p>Latihan terstruktur untuk mengasah wawasan kebangsaan, kemampuan intelektual, dan karakter pelayanan publik. Mulai dari satu sesi, bangun konsistensi.</p><div class="hero-bottom"><a class="btn btn-light" href="#/">${icon("book-open-check")} Mulai persiapan</a><span class="tiny" style="color:#c2d0df">110 soal · 100 menit · 3 kompetensi</span></div></section>
 <div class="stats"><div class="stat-card"><div class="stat-icon"><i data-lucide="layers"></i></div><div><div class="stat-value">${exercises.length}</div><div class="stat-label">Latihan tersedia</div></div></div><div class="stat-card"><div class="stat-icon green"><i data-lucide="check-circle-2"></i></div><div><div class="stat-value">${done}</div><div class="stat-label">Selesai dikerjakan</div></div></div><div class="stat-card"><div class="stat-icon gold"><i data-lucide="chart-no-axes-combined"></i></div><div><div class="stat-value">${avg}</div><div class="stat-label">Rata-rata nilai</div></div></div><div class="stat-card"><div class="stat-icon cyan"><i data-lucide="history"></i></div><div><div class="stat-value" style="font-size:15px">${escapeHTML(last)}</div><div class="stat-label">Latihan terakhir</div></div></div></div>
 <div class="section-head"><div><h2>Daftar latihan</h2><p>Pilih simulasi dan ukur kesiapanmu.</p></div><span class="tiny muted">${exercises.length} paket tersedia</span></div>
 <div class="exercise-list">${exercises.map(ex=>{const s=getSession(ex.id),status=s?.status==="completed"?"Selesai":s?.status==="in_progress"?"Sedang dikerjakan":"Belum dikerjakan",cls=s?.status==="completed"?"done":s?.status==="in_progress"?"progress":"";return `<article class="exercise-card" data-open="${escapeHTML(ex.id)}"><div class="exercise-top"><div class="exercise-icon">${icon("file-text")}</div><span class="status ${cls}">${status}</span></div><h3>${escapeHTML(ex.title)}</h3><div class="date">${escapeHTML(ex.date)}</div><div class="meta-row"><span>${icon("list-checks")} ${ex.totalQuestions} Soal</span><span>${icon("clock-3")} ${Math.round(ex.duration/60)} Menit</span></div><div class="category-pills"><span class="pill">TWK 30</span><span class="pill">TIU 35</span><span class="pill">TKP 45</span></div><div class="card-action"><span>${s?.status==="completed"?"Lihat hasil":s?.status==="in_progress"?"Lanjutkan latihan":"Mulai latihan"}</span>${icon("arrow-up-right")}</div></article>`}).join("")}</div>`;
}
async function detail(id){
 const ex=exercises.find(x=>x.id===id);if(!ex){navigate("");return}
 let s=getSession(id),status=s?.status==="completed"?"Selesai":s?.status==="in_progress"?"Sedang dikerjakan":"Belum dikerjakan";
 $("#app").innerHTML=`<div class="page-title"><div><h1>Detail latihan</h1><p>Periksa informasi sebelum memulai simulasi.</p></div><a class="btn btn-outline" href="#/">${icon("arrow-left")} Kembali</a></div><div class="detail-grid"><section class="detail-summary"><div class="eyebrow">SIMULASI SKD · 2026</div><h2>${escapeHTML(ex.title)}</h2><p>${escapeHTML(ex.date)} · ${escapeHTML(ex.description||"Paket latihan Seleksi Kompetensi Dasar CPNS.")}</p><div class="detail-numbers"><div><strong>110</strong><span>Total soal</span></div><div><strong>100</strong><span>Menit</span></div><div><strong>03</strong><span>Kompetensi</span></div></div><div class="category-pills"><span class="pill">TWK · 30 soal</span><span class="pill">TIU · 35 soal</span><span class="pill">TKP · 45 soal</span></div></section><section class="panel"><div class="muted tiny">STATUS LATIHAN</div><h2 style="font:800 21px 'Plus Jakarta Sans';margin:8px 0">${status}</h2><div class="info-list"><div class="info-row"><span>Durasi</span><b>100 menit</b></div><div class="info-row"><span>Waktu</span><b>26/11/2026</b></div><div class="info-row"><span>Metode penyimpanan</span><b>Browser lokal</b></div></div><div style="margin-top:20px" id="detail-actions"></div></section></div><div class="notice">Catatan: aplikasi berjalan sepenuhnya di browser. Mode layar penuh dan deteksi perpindahan tab bukan perlindungan anti-kecurangan yang kuat. Jangan menutup browser selama ujian.</div>`;
 const actions=$("#detail-actions");
 if(s?.status==="completed")actions.innerHTML=`<button class="btn btn-primary" id="view-result">${icon("chart-column")} Lihat hasil</button> <button class="btn btn-outline" id="restart">${icon("refresh-cw")} Mulai ulang</button>`;
 else if(s?.status==="in_progress")actions.innerHTML=`<button class="btn btn-primary" id="continue">${icon("play")} Lanjutkan latihan</button> <button class="btn btn-outline" id="restart">${icon("refresh-cw")} Reset & mulai baru</button>`;
 else actions.innerHTML=`<button class="btn btn-primary" id="start">${icon("play")} Mulai latihan</button>`;
 $("#view-result")?.addEventListener("click",()=>navigate(`result/${id}`));
 $("#continue")?.addEventListener("click",()=>startSession(ex,"continue"));
 $("#start")?.addEventListener("click",()=>startSession(ex,"new"));
 $("#restart")?.addEventListener("click",()=>startSession(ex,"new"));
 refreshIcons();
}
function historyPage(){
 const results=getResults();return `<div class="page-title"><div><h1>Riwayat latihan</h1><p>Rekam jejak hasil simulasi yang tersimpan di browser ini.</p></div><a class="btn btn-outline" href="#/">${icon("arrow-left")} Dashboard</a></div>${results.length?`<div class="panel table-wrap"><table class="history-table"><thead><tr><th>Latihan</th><th>Tanggal</th><th>TWK</th><th>TIU</th><th>TKP</th><th>Total</th><th></th></tr></thead><tbody>${results.map(r=>`<tr><td>${escapeHTML(r.title)}<small>Selesai</small></td><td>${new Date(r.endedAt).toLocaleDateString("id-ID")}</td><td>${r.score.sections.TWK.score}</td><td>${r.score.sections.TIU.score}</td><td>${r.score.sections.TKP.score}</td><td><b>${r.score.total}</b></td><td><a class="btn btn-outline" href="#/result/${r.exerciseId}">Lihat</a></td></tr>`).join("")}</tbody></table></div>`:`<div class="panel empty">${icon("clipboard-list")}<h3>Belum ada riwayat</h3><p>Hasil latihan yang sudah diselesaikan akan tampil di sini.</p><a class="btn btn-primary" href="#/">Cari latihan</a></div>`}`;
}
function aboutPage(){return `<div class="page-title"><div><h1>Panduan penggunaan</h1><p>Informasi singkat sebelum memulai latihan.</p></div><a class="btn btn-outline" href="#/">Kembali</a></div><div class="about-grid"><div class="about-card"><i data-lucide="timer"></i><h3>Durasi dan progres</h3><p>Setiap paket terdiri dari 110 soal dan durasi 100 menit. Jawaban dan nomor soal tersimpan otomatis pada LocalStorage. Refresh tidak mengulang waktu.</p></div><div class="about-card"><i data-lucide="clipboard-check"></i><h3>Penilaian latihan</h3><p>TWK dan TIU bernilai 5 untuk benar dan 0 untuk salah/kosong. TKP menggunakan bobot 1–5 sesuai opsi. Ambang pada aplikasi hanya target latihan, bukan passing grade resmi.</p></div><div class="about-card"><i data-lucide="shield-check"></i><h3>Privasi dan keterbatasan</h3><p>Data tersimpan di browser yang digunakan. Karena tanpa server, pengguna yang menguasai browser dapat mengubah LocalStorage atau jam sistem. Deteksi manipulasi waktu hanya mitigasi sederhana.</p></div><div class="about-card"><i data-lucide="folder-plus"></i><h3>Menambah paket</h3><p>Buat folder baru di soal/ berisi info.json, twk.json, tiu.json, tkp.json, lalu daftarkan ID, judul, tanggal, folder, durasi (detik), dan totalQuestions di data/exercises.json. Format detail ada di README.md.</p></div></div>`}
async function render(){
 const r=route(),app=$("#app");
 if(r.page==="exam"){const ex=exercises.find(x=>x.id===r.id);if(!ex){navigate("");return}await renderExam(app,ex)}
 else if(r.page==="detail")await detail(r.id);
 else if(r.page==="result"){const ex=exercises.find(x=>x.id===r.id);if(!ex){navigate("");return}await renderResult(app,ex)}
 else if(r.page==="history")app.innerHTML=historyPage();
 else if(r.page==="about")app.innerHTML=aboutPage();
 else {
    app.innerHTML = home();

    // Aktifkan klik pada setiap kartu latihan
    $$(".exercise-card", app).forEach(card => {
        card.style.cursor = "pointer";

        card.addEventListener("click", () => {
            const exerciseId = card.dataset.open;

            if (exerciseId) {
                navigate(`detail/${exerciseId}`);
            }
        });
    });
 }
 refreshIcons();
}
init();
