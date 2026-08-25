import json

slides = [
  {
    "id": "db-design-1",
    "title": "🎯 Bootcamp: Perancangan Basis Data",
    "content": "# 🎯 Bootcamp: Perancangan Basis Data\n\nSelamat datang! Hari ini kita akan belajar bagaimana mendesain database dari nol secara praktis.\n\n### Filosofi Desain\n\nKita tidak akan berfokus pada hafalan teori, melainkan memahami konsep dasarnya. Banyak yang mengira langkah pertama membuat database adalah mengetik kode `CREATE TABLE`.\n\nFaktanya, hal itu adalah langkah yang **salah**.\n\n```text\nDatabase Design =\nMemahami bisnis + Menyusun data + Baru membuat tabel\n```\n\n**SQL itu cuma bahasa. Yang mahal adalah desainnya.** Program yang buruk masih bisa diperbaiki, tetapi database yang salah desainnya akan terus menjadi masalah selama sistem itu hidup."
  },
  {
    "id": "db-design-2",
    "title": "🗺 Alur Besar Hari Ini",
    "content": "## 🗺 Alur Besar Perancangan Database\n\nDesain tidak dimulai dari mengetik kode SQL, melainkan dari memahami dunia nyata dan kebutuhan sistem.\n\n```text\nMasalah Bisnis\n      │\n      ▼\nRequirement (kebutuhan)\n      │\n      ▼\nEntity (objek utama)\n      │\n      ▼\nRelationship (hubungan)\n      │\n      ▼\nERD (gambar)\n      │\n      ▼\nNormalisasi (perbaiki)\n      │\n      ▼\nRelational Table (tabel jadi)\n      │\n      ▼\nSQL siap jalan\n```"
  },
  {
    "id": "db-design-3",
    "title": "📦 Materi 1: Requirement Gathering",
    "content": "## 📦 Materi 1: Requirement Gathering\n\nDesain dimulai dari cerita bisnis. Perhatikan contoh skenario berikut:\n\n```text\nSebuah toko online menjual produk.\nPelanggan bisa membeli banyak produk.\nSatu transaksi terdiri dari beberapa barang.\nProduk mempunyai kategori.\nPembayaran dilakukan melalui transfer.\n```\n\n### Analisis Cerita\nDalam cerita di atas, kita bisa menemukan 3 elemen penting yang akan menjadi struktur data:\n- 🟡 **Orang / Pelaku** → *Pelanggan, Admin*\n- 🟢 **Benda / Objek** → *Produk, Kategori*\n- 🔵 **Aktivitas / Kejadian** → *Transaksi, Pembayaran*\n\n> **Poin penting:** Entity (Tabel) itu berasal dari **cerita bisnis**, bukan dari imajinasi. Jika tidak ada di cerita, jangan dimasukkan ke desain."
  },
  {
    "id": "db-design-4",
    "title": "🧠 Latihan Requirement Gathering",
    "content": "## 🧠 Latihan Cepat: Identifikasi Entity\n\nBaca cerita ini dan tentukan mana yang merupakan Orang, Benda, atau Aktivitas:\n\n```text\nSeorang pasien mendaftar ke klinik.\nDokter memeriksa pasien.\nHasil pemeriksaan dicatat dalam resep.\nObat diberikan oleh apoteker.\n```\n\n### Jawaban Analisis:\n| Entity | Jenis |\n|--------|-------|\n| Pasien | 🟡 Orang |\n| Dokter | 🟡 Orang |\n| Pemeriksaan | 🔵 Aktivitas |\n| Resep | 🔵 Aktivitas |\n| Obat | 🟢 Benda |\n| Apoteker | 🟡 Orang |"
  },
  {
    "id": "db-design-5",
    "title": "📦 Materi 2: Entity & Attribute",
    "content": "## 📦 Materi 2: Entity & Attribute\n\n### Entity (Objek Utama)\nEntity = **benda penting** dalam sistem yang perlu datanya disimpan. Ciri-cirinya:\n- Berupa **kata benda** (Customer, Product, Order)\n- Punya **data yang perlu disimpan** (nama, alamat, harga)\n- Bisa **dibedakan satu sama lain** (Customer A vs Customer B)\n\n### Attribute (Sifat Entity)\nAttribute = **data yang melekat** pada entity tersebut (kolom pada tabel).\n\nContoh Entity **Mahasiswa** punya attribute:\n```text\nMahasiswa\n├── NIM            → nomor unik mahasiswa\n├── Nama           → nama lengkap\n├── Alamat         → tempat tinggal\n├── Tanggal Lahir  → tanggal lahir\n└── No_HP          → nomor telepon\n```"
  },
  {
    "id": "db-design-6",
    "title": "📦 Materi 2: Relationship & Cardinality",
    "content": "## 📦 Materi 2: Relationship & Cardinality\n\nRelationship = **hubungan** antara satu entity dengan entity lain.\nCardinality = **berapa banyak** jumlah hubungan antara dua entity tersebut.\n\n### 1. One to One (1:1)\n`1 Orang ── memiliki ── 1 KTP`\nSatu orang cuma punya 1 KTP. Satu KTP cuma milik 1 orang. (Contoh lain: 1 Akun User → 1 Profil Lengkap)\n\n### 2. One to Many (1:N) \n*(Paling sering muncul di database!)*\n`1 Dosen ── mengajar ── Banyak Mahasiswa`\nSatu dosen mengajar banyak mahasiswa. Tapi satu mahasiswa bisa punya banyak dosen.\n(Contoh lain: 1 Kategori → Banyak Produk, 1 Customer → Banyak Order)"
  },
  {
    "id": "db-design-7",
    "title": "📦 Materi 2: Hubungan Many-to-Many",
    "content": "## 📦 Hubungan Many to Many (M:N)\n\nContoh Kasus:\n`Mahasiswa ── mengambil ── Mata Kuliah`\n\n- Satu mahasiswa bisa mengambil **banyak** mata kuliah.\n- Satu mata kuliah bisa diambil oleh **banyak** mahasiswa.\n\nDi database relasional, hubungan M:N **TIDAK BISA** langsung dibuat. Hubungan ini **selalu dipecah menggunakan tabel perantara (junction table)**.\n\n| Mahasiswa | Mata Kuliah | Tabel Perantara (Junction) |\n|-----------|-------------|-----------------|\n| Andi | Basis Data | Andi → Basis Data |\n| Andi | Aljabar | Andi → Aljabar |\n| Budi | Basis Data | Budi → Basis Data |"
  },
  {
    "id": "db-design-8",
    "title": "📦 Materi 3: ERD (Entity Relationship Diagram)",
    "content": "## 📦 Materi 3: ERD (Visualisasi Desain)\n\nSebelum menjadi tabel SQL, kita ubah entity dan relationship menjadi **gambar** (blueprint). Gambaran ERD dasar:\n\n```text\n┌──────────┐          ┌──────────┐\n│ Customer │──────────│  Order   │\n└──────────┘          └──────────┘\n     │                      │\n     ▼                      ▼\n┌──────────┐          ┌──────────┐\n│ Payment  │          │  Order   │\n│          │          │  Detail  │\n└──────────┘          └────┬─────┘\n                           │\n                           ▼\n                      ┌──────────┐\n                      │ Product  │\n                      └──────────┘\n```\n\n*ERD memetakan arus data dan ketergantungan antar tabel secara visual agar mudah didiskusikan.*"
  },
  {
    "id": "db-design-9",
    "title": "🎨 Tools Pembuatan ERD",
    "content": "## 🎨 Tools Pembuatan ERD\n\nUntuk menggambar ERD dengan notasi relasi sesungguhnya (seperti notasi *Crow's Foot*), ada banyak perangkat lunak yang bisa digunakan:\n\n| Tool | Kelebihan | Cocok untuk |\n|------|-----------|-------------|\n| **DrawDB** | Gratis, self-hosted, UI intuitif | Praktik kelas hari ini |\n| **DBeaver** | Terintegrasi DB, auto-generate | Reverse engineering DB yang sudah ada |\n| **dbdiagram.io** | Berbasis teks (code-to-diagram) | Pembuatan cepat tanpa drag & drop |\n| **MySQL Workbench** | Forward Engineering lengkap | Export diagram langsung ke MySQL Server |\n| **Draw.io** | Drag & drop bebas | Diagram untuk presentasi umum |"
  },
  {
    "id": "db-design-10",
    "title": "🎨 Instalasi DrawDB (Otomatis)",
    "content": "## 🎨 Instalasi DrawDB (Otomatis)\n\nKita akan menggunakan **DrawDB** (Free & intuitive online database diagram editor) secara lokal di komputer kita.\n\nBuka folder proyek DrawDB yang telah disediakan, lalu gunakan skrip instalasi otomatis:\n\n### 🍎 macOS / Linux (Terminal)\n```bash\ncd drawdb-main\nchmod +x install-drawdb.sh\n./install-drawdb.sh\n```\n\n### 🪟 Windows (Command Prompt / PowerShell)\nKlik kanan pada file `install-drawdb.bat` lalu pilih **Run as Administrator**.\n\n*Skrip ini akan mengecek Docker, mengunduh file, menjalankannya, dan langsung membuka browser ke **http://localhost:5173** secara otomatis!*"
  },
  {
    "id": "db-design-11",
    "title": "🎨 Cara Pakai DrawDB",
    "content": "## 🎨 Cara Pakai DrawDB\n\nBerikut contekan cepat penggunaan fitur-fitur penting di DrawDB:\n\n| Fitur | Cara |\n|-------|------|\n| **Tambah tabel** | Klik **+ Add table** di panel kiri |\n| **Tambah kolom** | Di dalam kotak tabel, klik **+ Add Column** |\n| **Set Primary Key** | Checklist opsi **PK** pada kolom |\n| **Auto Increment** | Checklist **AI** (biasanya untuk kolom id) |\n| **Buat relasi (FK)** | *Drag & Drop* konektor dari pinggir tabel A ke tabel B |\n| **Generate SQL** | Klik **File → Export SQL** di menu atas |\n| **Import SQL** | Klik **File → Import from SQL** |\n| **Undo/Redo** | Tekan `Ctrl+Z` / `Ctrl+Y` |\n| **Zoom / Layout** | Scroll mouse (Zoom) atau klik ikon 🔀 di toolbar (Auto Layout) |"
  },
  {
    "id": "db-design-12",
    "title": "🛠️ DrawDB Troubleshooting",
    "content": "## 🛠️ DrawDB Troubleshooting & Commands\n\nJika menemui kendala saat menggunakan DrawDB lokal, berikut beberapa solusinya:\n\n| Masalah | Solusi |\n|---------|--------|\n| Port 5173 dipakai | Ubah port dengan menjalankan `DRAWDDB_PORT=5174 ./install-drawdb.sh` (Mac) atau set env di Windows |\n| Container langsung mati | Cek log dengan `docker logs drawdb` |\n| Tampilan blank/putih | Lakukan Hard refresh: `Ctrl+Shift+R` (Win) atau `Cmd+Shift+R` (Mac) |\n| Data hilang setelah clear browser | Normal. DrawDB menyimpan data di IndexedDB browser Anda. |\n\n**Perintah Docker Berguna (Manual):**\n```bash\ndocker compose down -v     # Hentikan dan hapus data (jika ingin reset)\ndocker compose logs -f     # Lihat aktivitas proses DrawDB\ndocker stats drawdb        # Cek pemakaian RAM/CPU\n```"
  },
  {
    "id": "db-design-13",
    "title": "📦 Materi 4: Normalisasi (Level 1)",
    "content": "## 📦 Materi 4: Normalisasi\n\nNormalisasi = **memperbaiki tabel yang strukturnya kurang baik**. Ciri tabel kurang baik: data redundan, update data sulit, dan ada anomali saat penghapusan.\n\n### UNF (Unnormalized) — Tabel Awal\n| No_Invoice | Customer | Produk1 | Produk2 | Total |\n|------------|----------|---------|---------|-------|\n| INV-001 | Andi | Buku | Pensil | 15.000 |\n\n*Masalah:* Bagaimana jika pelanggan membeli 100 produk? Apakah kita butuh 100 kolom terpisah?\n\n### 1NF — Setiap Baris Satu Nilai (Atomic)\nPisahkan data array tersebut ke baris baru:\n| No_Invoice | Customer | Produk | Jumlah |\n|------------|----------|--------|--------|\n| INV-001 | Andi | Buku | 5.000 |\n| INV-001 | Andi | Pensil | 10.000 |\n\n*Masalah Baru:* Nama Customer \"Andi\" berulang-ulang."
  },
  {
    "id": "db-design-14",
    "title": "📦 Materi 4: Normalisasi (Level 2 & 3)",
    "content": "## 📦 Normalisasi Lanjutan\n\n### 2NF — Pisahkan Data yang Bergantung Sebagian\nData *Customer* dipisah menjadi tabel tersendiri dari data *Invoice*.\n\n**Tabel Customer:**\n| CustomerID | Nama |\n|------------|------|\n| C001 | Andi |\n\n**Tabel Invoice & Produk (Tinggal merujuk ID):**\n| No_Invoice | CustomerID | Produk | Jumlah |\n|------------|------------|--------|--------|\n| INV-001 | C001 | Buku | 5.000 |\n\n### 3NF — Hapus Dependensi Transitif (Tidak Langsung)\nContoh masalah: Sebuah tabel memiliki kolom `KodePos → Kota → Provinsi`.\nSetiap kali KodePos diinput, nama Kota & Provinsi harus diulang lagi.\n**Solusi 3NF:** Pisah menjadi Tabel `Wilayah (KodePos, Kota, Provinsi)`. Di tabel utama (seperti Customer), kita cukup menyimpan `KodePos` saja."
  },
  {
    "id": "db-design-15",
    "title": "📦 Materi 5: Primary & Foreign Key",
    "content": "## 📦 Materi 5: Primary Key, Foreign Key, Constraint\n\n### Primary Key (PK) \nPengenal unik tabel. Syarat utamanya: Unik, Not Null, dan Stabil (tidak berubah).\n- **Natural Key:** NIK, No Invoice (bermakna tetapi berisiko berubah format)\n- **Surrogate Key:** `id INT AUTO_INCREMENT` (Tidak bermakna, tetapi sangat stabil dan cepat - *Best Practice di industri*)\n\n### Foreign Key (FK)\nPenghubung identitas antar tabel. Contoh: Kolom `Order.customer_id` wajib merujuk ke tabel `Customer.id`.\n*Aturan:* Nilai di kolom FK tidak boleh asal tulis; harus merujuk pada data valid di tabel asalnya!\n\n### Constraint (Batasan Data)\n- `NOT NULL`: Kolom wajib diisi\n- `UNIQUE`: Nilai tidak boleh ada duplikat (cocok untuk Email/Username)\n- `DEFAULT`: Nilai bawaan jika kosong"
  },
  {
    "id": "db-design-16",
    "title": "📦 Materi 6: Mini Project!",
    "content": "## 📦 Materi 6: Mini Project Desain\n\nMari praktikkan keseluruhan konsep dari awal hingga akhir.\n\n**Pilihan Skenario Studi Kasus:**\n1. 🟢 **Perpustakaan** (Sistem peminjaman dan denda)\n2. 🟢 **Kantin** (Sistem pemesanan makanan dan pembayaran)\n3. 🟡 **Klinik** (Sistem pendaftaran pasien, dokter, dan resep)\n4. 🔴 **Universitas** (Sistem perkuliahan, mata kuliah, dan nilai)\n\n**Instruksi Pengerjaan:**\n1. Tulis Requirement cerita (5-10 baris deskripsi sistem)\n2. Daftarkan Entitas dan Atribut masing-masing entitas\n3. Buka **DrawDB** (http://localhost:5173)\n4. Gambarkan desain ERD lengkap dengan Primary Key, tipe data, dan Relasi (FK)\n5. Gunakan fitur Export untuk me-Generate SQL *blueprint* dari desain tersebut!"
  },
  {
    "id": "db-design-17",
    "title": "📖 Penutup: The Golden Rule",
    "content": "## 📖 Penutup & Kesimpulan\n\n### Prinsip Utama yang Harus Diingat\n> **\"Program yang buruk masih bisa diperbaiki dan di-refactor. Namun, database yang salah desainnya akan terus menjadi malapetaka selama sistem itu beroperasi.\"**\n\n### Rangkuman Materi\n✅ Requirement Gathering & Identifikasi Objek\n✅ Relasi Tabel, Kardinalitas (1:1, 1:N, M:N)\n✅ Memecah Redundansi Data Lewat Normalisasi\n✅ Menerjemahkan Arsitektur secara Visual (ERD)\n✅ Mengekspor Skema Visual Menjadi Kode SQL yang Valid\n\n**Pesan Terakhir:**\nSQL hanyalah bahasa, dan alat pembuat diagram hanyalah *tools*. **Yang paling menentukan adalah kemampuan Anda dalam merancang dan menata struktur datanya secara logis.**"
  }
]

with open('/Users/tuankrab/Documents/01-Projects/Project/Spesialis/01-Products/Kelas/app/src/data/roleplay-db-design.json', 'w') as f:
    json.dump(slides, f, indent=2)

print("DB Design slides JSON generated with DrawDB updates!")
