<div align="center">

# 🎓 Kelas

### AI Classroom Operating System

**Bukan LMS. Bukan Google Classroom. Ini Sistem Operasi untuk Ruang Kelas Fisik.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-v4-06B6D4?logo=tailwindcss)](https://tailwindcss.com)
[![Firebase](https://img.shields.io/badge/Firebase-FFCA28?logo=firebase)](https://firebase.google.com)

[Live Demo](https://kelas.spesialis.app) · [Report Bug](https://github.com/YOUR_USERNAME/Kelas/issues) · [Request Feature](https://github.com/YOUR_USERNAME/Kelas/issues)

</div>

---

## 📸 Preview

### Homepage
![Homepage](docs/screenshots/homepage.png)

### Trainer Dashboard — Presentation View
![Trainer Dashboard](docs/screenshots/trainer-presentation.png)

### Seat Map — Real-time Monitoring
![Seat Map](docs/screenshots/trainer-seatmap.png)

### Participants — Progress Tracking
![Participants](docs/screenshots/trainer-participants.png)

### Questions — Real-time Q&A
![Questions](docs/screenshots/trainer-questions.png)

### Hands-On — Interactive Modules
![Hands-On](docs/screenshots/trainer-handson.png)

### Participant Join — Mobile View
![Participant Join](docs/screenshots/participant-join.png)

---

## 🤔 Apa itu Kelas?

Bayangkan Anda seorang trainer mengajar di depan 30 orang — sendirian. Tidak ada asisten. Tidak ada operator. Hanya Anda, slide presentasi, dan 30 mata yang menatap layar proyektor.

**Kelas** mengubah pengalaman itu. Dengan satu browser, trainer memiliki:

- 🎯 **Peta kelas real-time** — lihat siapa yang aktif, butuh bantuan, atau sudah selesai
- 📊 **Dashboard monitoring** — progress setiap peserta, pertanyaan masuk, checklist terjawab
- 🖥️ **Sinkronisasi slide** — satu klik, semua layar peserta berpindah bersamaan
- ❓ **Q&A real-time** — peserta bertanya, trainer jawab, semua tercatat
- 📋 **Checklist otomatis** — tugaskan task, lihat progress per peserta
- 🎮 **Roleplay interaktif** — modul hands-on SQL, Docker, Neo4j, Oracle, dan lainnya
- 🧪 **Quiz & Lab** — uji pemahaman peserta langsung dari dashboard

> *"Seorang trainer mengajar sendirian, tapi terasa seperti punya 5 asisten."*

---

## ✨ Fitur Utama

| Fitur | Deskripsi |
|-------|-----------|
| 🔐 **Zero Login** | Tidak perlu akun, langsung pakai. Password trainer di-hash SHA-256 |
| 📱 **Mobile First** | Peserta cukup pakai HP — join via link atau kode |
| 🖥️ **Desktop Optimized** | Trainer pakai laptop/proyektor, full-screen dashboard |
| ⚡ **Real-time Sync** | Firestore snapshot listener — semua terupdate instan |
| 🗺️ **Seat Map** | Visualisasi peta kelas dengan status berwarna (hijau/kuning/merah) |
| 📊 **Progress Tracking** | Per peserta, per item checklist, completion percentage |
| 🎬 **Presenter Mode** | Slide sync ke proyektor tanpa kontrol dashboard |
| 🎮 **Hands-On Modules** | SQL, Docker, Neo4j, Oracle, Metabase — siap pakai |
| 🧪 **Quiz System** | Auto-grading, real-time scoreboard |
| 🔒 **Roster-Locked Join** | Peserta harus pilih dari daftar, 1 nama = 1 device |

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + TypeScript + Vite |
| Styling | Tailwind CSS v4 + Custom Design System |
| Backend | Firebase (Firestore, Storage) |
| Realtime | Firestore Snapshot Listener |
| Auth | SHA-256 Hashed Password + Roster Validation |
| Hosting | Firebase Hosting |

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ (recommended: 20+)
- Firebase project with Firestore enabled

### Installation

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/Kelas.git
cd Kelas

# Install dependencies
cd app
npm install
```

### Configuration

```bash
# Copy env template
cp .env.example .env

# Edit .env with your Firebase config
# Get these from: Firebase Console > Project Settings > Your Apps
```

```env
VITE_FIREBASE_API_KEY=your-api-key
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
VITE_FIREBASE_APP_ID=your-app-id
```

### Development

```bash
npm run dev
# Opens at http://localhost:5199
```

### Production Build

```bash
npm run build
# Output: dist/
```

### Deploy to Firebase

```bash
firebase deploy --only hosting
```

---

## 📁 Project Structure

```
Kelas/
├── app/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Layout/          # Shell, routing
│   │   │   ├── Session/         # Create/Join forms
│   │   │   ├── Trainer/         # Dashboard panels (12 components)
│   │   │   └── Shared/          # MarkdownSlide
│   │   ├── pages/               # Home, TrainerDashboard, ParticipantView, ProjectorView
│   │   ├── lib/                 # Firebase config, Firestore CRUD, utilities
│   │   ├── data/                # Slide decks, roleplay modules, quiz questions
│   │   └── types/               # TypeScript definitions
│   ├── public/                  # Static assets
│   └── scripts/                 # Markdown parsers
├── docs/                        # Documentation & screenshots
├── firebase.json                # Firebase config
└── firestore.rules              # Security rules
```

---

## 🎯 Routes

| Route | View | Description |
|-------|------|-------------|
| `/` | Home | Buat atau gabung sesi |
| `/trainer/:sessionId` | Trainer Dashboard | Full-screen dashboard (password protected) |
| `/join/:seatToken` | Participant View | Dark-theme mobile view |
| `/projector/:sessionId` | Projector View | Clean, frameless slideshow mode |
| `/print/:module` | Print View | Cetak materi modul |

---

## 🔒 Security

- **SHA-256 Password Hashing** — Password trainer di-hash sebelum disimpan di Firestore
- **Roster-Locked Join** — Peserta harus pilih dari daftar yang sudah di-import
- **Single-Device Claim** — Satu nama hanya bisa di-claim satu device
- **Client-Side Validation** — Semua validasi dilakukan di client sebelum write ke Firestore

---

## 🎮 Hands-On Modules

Kelas dilengkapi dengan modul hands-on siap pakai:

| Module | Description |
|--------|-------------|
| 🐍 SQL BikeShop | SQL fundamentals dengan database BikeShop |
| 🐳 Docker Forensik | Akuisisi forensik Docker containers |
| 🔗 Neo4j Graph DB | Graph database querying |
| ☕ Oracle XE | Instalasi dan HR Schema |
| 📊 Metabase | Business intelligence dashboard |
| 🎭 Roleplay Games | 6 modul interaktif (Docker, Audit, DB Design, Oracle, DuckDB, PT Denmas) |
| 💡 Tips & Trik | Roadmap DB, Normalization, SQL Dialects |

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

<div align="center">

**Built with ❤️ for trainers who teach alone but dream of having 5 assistants.**

[![Twitter](https://img.shields.io/badge/Twitter-1DA1F2?style=for-the-badge&logo=twitter&logoColor=white)](https://twitter.com/YOUR_HANDLE)
[![GitHub](https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/YOUR_USERNAME)

</div>
