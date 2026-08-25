# Kelas — AI Classroom Operating System

## Narasi Promosi

---

### Satu Malam. Satu Visi. Satu Sistem Operasi Kelas.

Bayangkan Anda seorang trainer yang mengajar di depan 30 orang — sendirian.
Tidak ada asisten. Tidak ada operator. Hanya Anda, slide presentasi, dan
30 mata yang menatap layar proyektor.

Kini bayangkan yang sama — tapi Anda merasa seperti punya 5 asisten.

Itulah **Kelas**.

---

### Apa Itu Kelas?

Kelas adalah **Sistem Operasi untuk Ruang Kelas Fisik** — bukan LMS, bukan
Google Classroom, bukan Zoom. Ini adalah alat yang didesain khusus untuk
**pelatihan offline**, di mana trainer dan peserta duduk dalam satu ruangan
yang sama.

Pesan utamanya sederhana: **Zero Login. Zero Installation. Buka browser,
langsung pakai.**

---

### Masalah yang Diselesaikan

Trainer yang mengajar di lapangan menghadapi masalah yang sama berulang kali:

- **"Siapa yang belum selesai?"** — Tidak ada cara untuk melihat progress
  30 orang secara real-time. Trainer harus jalan ke setiap kursi.

- **"Bantuan!"** — Peserta yang bingung harus mengangkat tangan di tengah
  materi, mengganggu flow kelas.

- **"Slide-nya di mana?"** — Peserta harus menyalin URL, buka tab baru,
  kadang salah halaman.

- **"Catatan yang mana?"** — Trainer lupa slide mana yang butuh penjelasan
  tambahan karena tidak ada catatan presenter.

Semua masalah ini diselesaikan oleh satu aplikasi yang berjalan di browser.

---

### Fitur Utama

#### 1. Projector View — Slide yang Hidup
Trainer mengontrol slide dari dashboard-nya. Semua layar peserta dan
proyektor langsung berpindah secara simultan. Satu klik, 30 layar berubah.
Tidak perlu tunggu sinkronisasi. Tidak perlu cek koneksi.

#### 2. Peta Kelas Real-Time — Melihat Tanpa Jalan
Seat map menunjukkan status setiap peserta: hijau (aktif), kuning (idle),
merah (butuh bantuan). Perlu bantuan? Kartu kursi langsung berkedip merah.
Trainer tidak perlu berdiri — cukup lihat layar.

#### 3. Q&A Tanpa Gangguan
Peserta mengirim pertanyaan dari HP-nya. Pertanyaan masuk ke panel khusus
di dashboard trainer — lengkap dengan status (menunggu, dijawab, dieskalasi).
Tidak ada lagi teriakan "Pak, pertanyaan!" di tengah materi.

#### 4. Checklist Live — Siapa yang Ketinggalan?
Trainer membuat checklist materi. Peserta mencentang dari HP-nya. Progress
bar per orang langsung terlihat. Identifikasi siapa yang tertinggal dalam
hitungan detik, bukan menit.

#### 5. Timer Visual — Waktu yang Terlihat
Timer SVG animasi yang besar, dinamis, dan berwarna. Cocok untuk drill
time, presentasi terbatas, atau batas waktu latihan. Semua orang melihat
sisa waktu tanpa bertanya.

#### 6. Hands-On Multi-Module — Slideshow Interaktif
Modul praktik langsung: SQL, Docker, Neo4j, Oracle, Metabase. Trainer
memilih modul → semua layar peserta langsung menampilkan slide yang sesuai.
Markdown-to-JSON parser membuat konten tetap mudah di-update.

#### 7. Sumber Daya Terpusat
PDF, GitHub link, dataset, video — semua tersedia dalam satu panel. Peserta
tidak perlu mencari. Trainer tidak perlu share link satu per satu.

#### 8. Import Roster CSV — Tanpa Ketik Manual
Daftar peserta langsung di-import dari file CSV. Peserta memilih nama dari
dropdown — tidak perlu ketik, tidak perlu typo.

---

### Teknologi di Baliknya

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + TypeScript + Vite |
| Styling | Tailwind CSS v4 + Custom Design System |
| Backend | Firebase (Firestore, Storage) |
| Realtime | Firestore Snapshot Listener |
| Animations | Framer Motion |
| Rendering | Markdown + Syntax Highlighting |
| Deploy | Firebase Hosting |

---

### Bagaimana Ini Dibangun?

**Satu malam.**

Aplikasi ini tidak dibangun oleh tim developer yang besar. Tidak ada
sprint planning. Tidak ada requirement document setebal 50 halaman.

Ini dibangun dalam **satu malam** menggunakan **Hermes AI Agent** —
kombinasi beberapa model AI yang bekerja secara paralel dalam satu
pipeline yang terkoordinasi.

- **Architect Model** — merancang struktur data, component hierarchy, dan
  arsitektur Firestore
- **Implementation Models** — menulis kode React, TypeScript, Tailwind CSS
  dalam iterasi cepat
- **Design System Models** — membuat design tokens, animations, dan
  glassmorphism components
- **Documentation Models** — generate README, API docs, changelog, dan
  architecture diagrams

Yang awalnya membutuhkan minggu pekerjaan, selesai dalam hitungan jam.
Yang awalnya butuh 5 orang, selesai dengan 1 orang + AI.

---

### Untuk Siapa?

- **Corporate Trainer** — pelatihan teknologi, workshop, bootcamp
- **Dosen & Guru** — kuliah interaktif, praktikum, lab session
- **Facilitator Workshop** — design thinking, agile training, onboarding
- **Siapa saja** yang mengajar di depan ruangan dan ingin audiens-nya lebih engaged

---

### Kenapa Berbeda?

| Fitur | LMS/Kelas Digital | Zoom/Teams | Kelas |
|-------|-------------------|------------|-------|
| Butuh Install | Ya | Ya | Tidak |
| Butuh Login | Ya | Ya | Tidak |
| Untuk Offline Class | Tidak dirancang untuk ini | Overkill | Didesain untuk ini |
| Realtime Projector Sync | Tidak | Terbatas | Satu klik |
| Peta Kelas | Tidak | Tidak | Ya |
| Q&A Tanpa Gangguan | Tidak | Ya | Ya |
| Checklist Live | Tidak | Tidak | Ya |
| Timer Visual | Tidak | Tidak | Ya |
| Offline-Ready | Tidak | Tidak | Partial (Firestore cache) |

---

### Pesan Penutup

Kelas bukan tentang teknologi canggih yang rumit.

Kelas tentang satu hal: **membuat trainer lebih hadir di kelasnya**.

Ketika trainer tidak perlu berdiri untuk cek siapa yang ketinggalan,
ketika trainer tidak perlu berhenti untuk jawab pertanyaan yang bisa
dijawab nanti, ketika semua orang melihat slide yang sama di waktu yang
sama — trainer bisa fokus pada hal yang paling penting:

**Mengajar.**

---

*Powered by spesialis.app*
*Built with Hermes AI Agent — One Night, Multiple Models, Zero Compromise*

---

## Ringkasan Fitur (Copy-Paste untuk Social Media)

```
Kelas — AI Classroom Operating System

Satu malam. Satu visi. Satu sistem operasi kelas.

Yang dibutuhkan trainer:
- Zero Login, Zero Install — buka browser, langsung pakai
- Projector Sync — satu klik, 30 layar berubah
- Peta Kelas — lihat siapa yang butuh bantuan tanpa berdiri
- Q&A Real-Time — peserta tanya dari HP, trainer jawab kapan saja
- Checklist Live — identifikasi keterlambatan dalam detik
- Timer Visual — semua orang melihat sisa waktu
- Hands-On Multi-Module — SQL, Docker, Neo4j dalam satu slideshow
- Import Roster CSV — tanpa ketik manual

Bukan LMS. Bukan Google Classroom.
Ini sistem operasi untuk ruang kelas fisik.

Built with AI in one night.
kelas.spesialis.app
```
