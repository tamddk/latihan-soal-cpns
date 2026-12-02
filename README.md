# Latihan Soal CPNS 2026 — SKD Prep

Aplikasi simulasi SKD berbasis HTML, CSS, JavaScript Vanilla, JSON, dan LocalStorage. Tidak membutuhkan backend atau database server.

## Menjalankan di localhost

**Python**
1. Ekstrak ZIP.
2. Buka terminal pada folder proyek `Latihan-Soal-CPNS-2026`.
3. Jalankan:
   ```bash
   python -m http.server 8000
   ```
4. Buka `http://localhost:8000`.

**VS Code Live Server**
- Buka folder proyek di VS Code.
- Klik kanan `index.html` → **Open with Live Server**.

Jangan membuka `index.html` langsung melalui `file://` karena browser memblokir `fetch()` JSON.

## Struktur folder

```text
Latihan-Soal-CPNS-2026/
├── index.html
├── README.md
├── manifest.json
├── assets/css/style.css
├── js/
│   ├── app.js
│   ├── router.js
│   ├── exam.js
│   ├── timer.js
│   ├── storage.js
│   ├── scoring.js
│   └── ui.js
├── data/exercises.json
└── soal/latihan-soal1-26112026/
    ├── info.json
    ├── twk.json
    ├── tiu.json
    └── tkp.json
```

## Menambahkan latihan baru

1. Buat folder unik, misalnya `soal/latihan-soal2-27112026/`.
2. Salin struktur empat file JSON dari paket demo, lalu ganti isi dan identitasnya.
3. `info.json` minimal memuat `id`, `title`, `date`, `duration`, `sections`.
4. `twk.json` wajib berisi 30 soal, `tiu.json` 35 soal, `tkp.json` 45 soal.
5. Tambahkan entri di `data/exercises.json`:
   ```json
   {
     "id": "latihan-soal2-27112026",
     "title": "Latihan Soal 2",
     "date": "27/11/2026",
     "folder": "soal/latihan-soal2-27112026",
     "duration": 6000,
     "totalQuestions": 110,
     "status": "available"
   }
   ```
6. ID di `info.json` harus sama persis dengan ID pada `exercises.json`. Aplikasi memvalidasi jumlah soal, ID soal duplikat, opsi, kunci, dan bobot TKP saat paket dibuka.

## Format JSON soal

TWK/TIU:
```json
{
  "category": "TWK",
  "questions": [{
    "id": 1,
    "topic": "Nasionalisme",
    "question": "Teks pertanyaan...",
    "options": {
      "A": "Pilihan A",
      "B": "Pilihan B",
      "C": "Pilihan C",
      "D": "Pilihan D",
      "E": "Pilihan E"
    },
    "answer": "B",
    "explanation": "Pembahasan...",
    "weight": 5
  }]
}
```

TKP:
```json
{
  "category": "TKP",
  "questions": [{
    "id": 1,
    "topic": "Pelayanan Publik",
    "question": "Teks situasi...",
    "options": {
      "A": {"text": "Pilihan A", "score": 5},
      "B": {"text": "Pilihan B", "score": 4},
      "C": {"text": "Pilihan C", "score": 3},
      "D": {"text": "Pilihan D", "score": 2},
      "E": {"text": "Pilihan E", "score": 1}
    },
    "explanation": "Pembahasan..."
  }]
}
```

## Konfigurasi waktu dan penilaian

- Durasi paket berada di `data/exercises.json` dan `info.json`, dalam **detik**. 6000 detik = 100 menit.
- Deadline disimpan saat sesi baru dibuat. Melanjutkan sesi tidak membuat deadline baru.
- Poin TWK/TIU dan target kategori berada di `js/scoring.js`.
- Target hasil latihan pada versi ini: TWK 65, TIU 80, TKP 166. Ini target internal latihan, **bukan passing grade resmi CPNS 2026**.

## Penyimpanan dan reset

LocalStorage namespace:
- `cpns2026_progress`
- `cpns2026_results`
- `cpns2026_settings`
- `cpns2026_last_clock`

Untuk menghapus data, buka DevTools → Application → Local Storage → origin localhost, lalu hapus key di atas. Atau jalankan `localStorage.clear()` pada Console (akan menghapus seluruh LocalStorage origin tersebut).

## Catatan keamanan dan keterbatasan

Aplikasi ini client-side tanpa server. Data soal, jawaban, dan hasil dapat diperiksa oleh pengguna melalui file JSON/DevTools. LocalStorage dapat dimodifikasi dan jam sistem dapat diubah. Aplikasi menyimpan deadline timestamp, mendeteksi kemunduran jam sistem secara sederhana, dan tidak memperpanjang deadline saat refresh; namun ini **bukan sistem anti-kecurangan yang kebal manipulasi**. Browser tidak dapat secara andal mencegah pengguna membuka tab/aplikasi lain. Fitur yang memaksa keluar/mereset jawaban ketika tab berubah sengaja tidak dibuat karena mudah memicu kehilangan data yang tidak disengaja dan tidak memberikan keamanan nyata.

## Isi paket demo

Paket awal: **Latihan Soal 1 — 26/11/2026** dengan 30 TWK, 35 TIU, dan 45 TKP. Materi bersifat latihan orisinal/demonstrasi, bukan soal resmi atau bocoran seleksi.
