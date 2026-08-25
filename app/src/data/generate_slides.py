import json

slides = [
  {
    "id": "roleplay-slide-1",
    "title": "🕵️‍♂️ Misi: Investigasi Forensik PT. Denmas Makmur",
    "content": "# 🕵️‍♂️ Misi: Forensik Data PT. Denmas Makmur\n\nSelamat datang, **Digital Forensic Investigator!** \n\nPerusahaan *PT. Denmas Makmur* (toko perakitan PC) dicurigai mengalami kebocoran finansial dan manipulasi data. Barang bukti digital mereka (*faktur dan catatan transaksi*) saat ini berantakan bagaikan TKP yang belum diamankan.\n\n**Misi Anda hari ini:**\n1. Mengamankan Integritas Data (Normalisasi)\n2. Merancang Brankas Penyimpanan (*Database Design*)\n3. Membuktikan celah manipulasi jika sistem lemah\n4. Menutup celah keamanan (PK, FK)\n5. Memasang sistem deteksi & anti-tampering (TRIGGER, PROCEDURE)\n\n### 🔧 Senjata yang Digunakan:\n- **Aplikasi:** DBeaver (Sebagai *Forensic Tool* Anda)\n- **Target Database:** `denmas_makmur`\n\n---\n*Waktu Misi: 4 Jam. Amankan TKP! Lanjut ke slide berikutnya!*"
  },
  {
    "id": "roleplay-slide-2",
    "title": "📉 Kenapa Tabel Harus Dipecah?",
    "content": "## 📉 Integritas Data: Kenapa Tabel Harus Dipecah?\n\nDalam forensik digital, menjaga **Integritas Data** adalah nomor satu. Namun, staf PT. Denmas Makmur menyimpan semuanya dalam SATU tabel raksasa (Gaya Excel):\n\n| No Faktur | Tgl | Nama Supplier | Kota | Nama Barang | Qty | Harga |\n|-----------|-----|---------------|------|-------------|-----|-------|\n| 111 | 07/03/04 | Akbar Comp. | Bandung | DDRAM 128MB | 10 | 200rb |\n| 111 | 07/03/04 | Akbar Comp. | Bandung | GForce-FX | 10 | 500rb |\n\nIni disebut **UNF (Unnormalized Form)** — semua barang bukti tercampur di satu tempat.\n\n### Celah Manipulasi:\nJika alamat **Akbar Comp.** pindah, Anda harus mengubah (UPDATE) ribuan baris. Jika ada satu baris terlewat diubah oleh pelaku, data menjadi **inkonsisten** dan tidak valid di mata hukum forensik!"
  },
  {
    "id": "roleplay-slide-3",
    "title": "🚨 3 Celah Fatal (Anomali)",
    "content": "## 🚨 3 Celah Keamanan (Anomali) Tabel Raksasa\n\n**a) Anomali INSERT (Penyisipan Ilegal)**\n- Anda tidak bisa memasukkan *Supplier Baru* jika belum ada transaksi pembelian. Sistem memaksa Anda memalsukan `No Faktur` hanya untuk menyimpan data!\n\n**b) Anomali UPDATE (Modifikasi Gagal)**\n- Mengubah 1 nama supplier berisiko merusak ribuan baris faktur lama. Celah yang sangat disukai oleh oknum manipulasi laporan.\n\n**c) Anomali DELETE (Pemusnahan Bukti)**\n- Jika faktur 112 dibatalkan (dihapus), data produk \"VGA Card X\" juga akan hilang selamanya dari sistem. **Barang bukti hilang secara tak disengaja!**\n\n**Solusi Forensik:** Normalisasi (Karantina data sesuai jenisnya)."
  },
  {
    "id": "roleplay-slide-4",
    "title": "🧩 Karantina Bukti: Normalisasi 4 Tabel",
    "content": "## 🧩 Karantina Data: Normalisasi 4 Tabel\n\nKita memecah satu keranjang bukti menjadi kompartemen-kompartemen terisolasi:\n\n```text\nSupplier ────< Nota ────< Nota_Detail >──── Barang\n```\n\n1. **Supplier** — Data pemasok (Diisolasi agar perubahan alamat tidak merusak faktur).\n2. **Barang** — Katalog produk.\n3. **Nota** — Header Faktur (Rangkuman transaksi).\n4. **Nota_Detail** — Isi keranjang (Detail barang bukti per transaksi).\n\n✅ **Tidak ada duplikasi** — Mempersempit ruang modifikasi bagi pelaku fraud.\n✅ **Update aman** — Ubah alamat supplier cukup 1x, faktur lama tetap terjaga.\n✅ **Bukti tak hilang** — Menghapus nota batal tidak memusnahkan data supplier."
  },
  {
    "id": "roleplay-slide-5",
    "title": "📐 Investigasi Dokumen Bisnis",
    "content": "## 📐 Tahap 1: Membedah Barang Bukti Fisik\n\nSebagai investigator, kita menganalisis **Source Document** (Barang bukti fisik asli) sebelum membuat desain digitalnya:\n\n```text\nFAKTUR PEMBELIAN\nNo: 111 | Tanggal: 07/03/2004\nSupplier: Akbar Comp. (A101) | Bandung\n\nKode Barang   | Nama Barang        | Qty | Harga      | Subtotal\nDR128         | DDRAM 128 MB SD133 | 10  | Rp200.000  | Rp2.000.000\nGF52          | GForce-FX 5200     | 10  | Rp500.000  | Rp5.000.000\n---------------------------------------------------------------\nTotal: Rp7.000.000\nJatuh Tempo: 07/04/2004\n```\n\nTugas kita: Cari **Entitas** (Objek utama TKP).\n- Supplier (✅ Entitas Pihak Ke-3)\n- Barang (✅ Entitas Objek Transaksi)\n- Faktur (✅ Entitas - Kita sebut **Nota**)\n- Baris Item (✅ Entitas - Kita sebut **Nota_Detail**)"
  },
  {
    "id": "roleplay-slide-6",
    "title": "🔑 Fingerprint: Primary Key",
    "content": "## 🔑 Tahap 2: Menentukan Digital Fingerprint (PK)\n\nSetiap barang bukti harus punya sidik jari yang **UNIK** (Primary Key).\n\n### 1. Natural Key (Sidik Jari Asli)\nContoh: `kode_supplier` (SUP001), `no_faktur` (FKT-123). \n*Kelemahan Forensik:* Jika pelaku memalsukan format kode perusahaan, rantai data kita bisa terputus.\n\n### 2. Surrogate Key (Hash Internal - AUTO_INCREMENT)\nContoh: `id_supplier` (1, 2, 3), `id_nota` (1, 2, 3).\n*Kelebihan:* ID di-generate oleh sistem murni. Lebih sulit dimanipulasi oleh *user end-point*.\n\n**Strategi Forensik:**\nKita gunakan **keduanya** (Pertahanan Berlapis)! \n- Sidik jari asli sebagai *Natural Key* (`kode_supplier`)\n- Sistem internal *Hash* sebagai *Surrogate PK* (`id_supplier` pakai AUTO_INCREMENT)."
  },
  {
    "id": "roleplay-slide-7",
    "title": "🔗 Chain of Custody: Foreign Key",
    "content": "## 🔗 Tahap 3: Chain of Custody (Relasi & FK)\n\nDalam hukum forensik, *Chain of Custody* memastikan sejarah barang bukti (siapa yang pegang, asalnya dari mana) tidak terputus. Di database, ini adalah tugas **Foreign Key (FK)**.\n\n1. Satu Supplier punya **Banyak** Nota `(1:N)`. \n   👉 *FK `id_supplier` di Nota membuktikan dari mana faktur ini berasal.* \n2. Satu Nota punya **Banyak** Item/Detail `(1:N)`.\n   👉 *FK `id_nota` memastikan setiap item ada pemilik sahnya.*\n3. Satu Barang dibeli di **Banyak** Faktur `(1:N)`.\n\nTabel `Nota_Detail` bertindak sebagai penghubung (Junction Table) yang memastikan setiap transaksi tidak bisa dipalsukan asalnya."
  },
  {
    "id": "roleplay-slide-8",
    "title": "🏗️ Eksekusi 1: Setup Lab Forensik",
    "content": "## 🏗️ Eksekusi 1: Membuat Ruang Kerja (Lab)\n\nDesain sudah siap, saatnya praktek! Buka DBeaver Anda dan pastikan login menggunakan **User: `root`** dan **Password: `root1234`** (Operasi ini membutuhkan *Privilege Level Tertinggi* / Admin).\n\nSilakan *Copy-Paste* query di bawah ini ke SQL Editor Anda:\n\n```sql\n-- Bersihkan area dari sisa investigasi lama\nDROP DATABASE IF EXISTS denmas_makmur;\n\n-- Buat lab database baru\nCREATE DATABASE denmas_makmur\nCHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;\n\nUSE denmas_makmur;\n```\n\n*Catatan:* `utf8mb4` digunakan agar sistem dapat membaca semua karakter (termasuk jejak forensik berformat *emoji* atau huruf Mandarin dari supplier asing)."
  },
  {
    "id": "roleplay-slide-9",
    "title": "📦 Eksekusi 2: Tabel Rentan (Tabel Master)",
    "content": "## 📦 Eksekusi 2: Simulasi Sistem Rentan (Tabel Master)\n\nUntuk investigasi, kita akan sengaja membuat sistem **TANPA PENGAMAN** (Tanpa Primary & Foreign Key) untuk melihat bagaimana pelaku bisa merusaknya.\n\n```sql\n-- Tabel Supplier\nCREATE TABLE supplier (\n    kode_supplier   VARCHAR(10),\n    nama_supplier   VARCHAR(100),\n    alamat          TEXT,\n    kota            VARCHAR(50),\n    telepon         VARCHAR(20),\n    email           VARCHAR(100),\n    npwp            VARCHAR(30)\n);\n\n-- Tabel Kategori Barang\nCREATE TABLE kategori_barang (\n    id_kategori     INT,\n    nama_kategori   VARCHAR(50),\n    deskripsi       TEXT\n);\n\n-- Tabel Barang\nCREATE TABLE barang (\n    id_barang       INT,\n    kode_barang     VARCHAR(20),\n    nama_barang     VARCHAR(150),\n    id_kategori     INT,\n    harga_beli      DECIMAL(12,2),\n    harga_jual      DECIMAL(12,2),\n    stok            INT,\n    satuan          VARCHAR(10)\n);\n```"
  },
  {
    "id": "roleplay-slide-9b",
    "title": "📦 Eksekusi 2: Tabel Rentan (Tabel Transaksi)",
    "content": "## 📦 Eksekusi 2: Simulasi Sistem Rentan (Transaksi)\n\nLanjutkan jalankan query di bawah ini:\n\n```sql\n-- Tabel Nota (Header Faktur)\nCREATE TABLE nota (\n    id_nota         INT,\n    no_faktur       VARCHAR(20),\n    id_supplier     INT,\n    tanggal         DATE,\n    jatuh_tempo     DATE,\n    total           DECIMAL(15,2),\n    status          VARCHAR(20),\n    keterangan      TEXT\n);\n\n-- Tabel Nota Detail (Item Baris)\nCREATE TABLE nota_detail (\n    id_detail       INT,\n    id_nota         INT,\n    id_barang       INT,\n    qty             DECIMAL(10,2),\n    harga           DECIMAL(12,2),\n    jumlah          DECIMAL(15,2)\n);\n```"
  },
  {
    "id": "roleplay-slide-10",
    "title": "💥 Pembuktian Celah Duplikat",
    "content": "## 💥 Pembuktian Celah: Data Duplikat\n\nKarena tabel `supplier` tidak diamankan oleh PRIMARY KEY, pelaku bisa menyuntikkan (Inject) data ganda. Coba eksekusi ini:\n```sql\nINSERT INTO supplier (kode_supplier, nama_supplier, kota)\nVALUES ('SUP001', 'Akbar Comp.', 'Bandung');\n\nINSERT INTO supplier (kode_supplier, nama_supplier, kota)\nVALUES ('SUP001', 'Akbar Comp.', 'Bandung');\n```\n\nLihat hasilnya:\n```sql\nSELECT * FROM supplier;\n```\n\n**TERDUPLIKASI!** \nDalam audit forensik, duplikasi data menyebabkan kekacauan laporan keuangan (Laba/Rugi ganda). Mari kita bersihkan jejak eksperimen ini sebelum mengamankan sistem:\n```sql\nTRUNCATE TABLE supplier;\n```"
  },
  {
    "id": "roleplay-slide-11",
    "title": "📥 Eksekusi 3: Data Master Orisinal",
    "content": "## 📥 Eksekusi 3: Data Master Orisinal\n\nMari kita masukkan data asli milik PT. Denmas Makmur:\n\n```sql\nINSERT INTO supplier (kode_supplier, nama_supplier, alamat, kota, telepon, email, npwp) VALUES\n('SUP001', 'Akbar Comp.',        'Jl. Sekeloa Utara No.62',          'Bandung',   '022-1234567', 'akbar@comp.com',         '01.234.567.1-001.000'),\n('SUP002', 'Bona Comp.',         'Jl. Dipati Ukur No.45',            'Bandung',   '022-7654321', 'bona@comp.com',          '01.234.567.2-002.000'),\n('SUP003', 'CV. Jaya Abadi',     'Jl. Asia Afrika No.88',            'Bandung',   '022-2345678', 'jaya.abadi@cv.com',      '02.345.678.3-003.000'),\n('SUP004', 'PT. Teknologi Maju', 'Jl. Gatot Subroto Kav.12',         'Jakarta',    '021-3456789', 'teknologi.maju@pt.com',  '03.456.789.4-004.000'),\n('SUP005', 'UD. Sinar Jaya',     'Jl. Pahlawan No.33',               'Surabaya',  '031-4567890', 'sinar.jaya@ud.com',     '04.567.890.5-005.000'),\n('SUP006', 'PT. Central Komp.',  'Jl. Malioboro No.101',             'Yogyakarta','0274-567890', 'central@komp.com',      '05.678.901.6-006.000');\n\nINSERT INTO kategori_barang (id_kategori, nama_kategori, deskripsi) VALUES\n(1, 'Komputer & Laptop', 'Desktop, laptop, dan aksesoris komputer'),\n(2, 'Komponen PC',       'Processor, RAM, VGA, motherboard, dll'),\n(3, 'Penyimpanan',       'HDD, SSD, Flashdisk, memory card'),\n(4, 'Jaringan',          'Router, switch, kabel, access point'),\n(5, 'Aksesoris',         'Mouse, keyboard, headset, speaker');\n\nINSERT INTO barang (id_barang, kode_barang, nama_barang, id_kategori, harga_beli, harga_jual, stok, satuan) VALUES\n(1,  'DR128',   'DDRAM 128 MB SD133',         2, 200000,  250000,  50,  'PCS'),\n(2,  'GF52',    'GForce-FX 5200 128MB',       2, 500000,  650000,  30,  'PCS'),\n(3,  'ATH25',   'Athlon 2500+',               2, 700000,  850000,  25,  'PCS'),\n(4,  'MB-GA',   'Gigabyte GA-7VA',            2, 450000,  575000,  15,  'PCS'),\n(5,  'HDD80',   'HDD Seagate 80GB ATA',       3, 350000,  450000,  40,  'PCS'),\n(6,  'LCD17',   'Monitor LCD 17 inch',        1,1200000, 1500000,  10,  'PCS'),\n(7,  'KBD01',   'Keyboard Standard USB',      5,  50000,   75000, 100,  'PCS'),\n(8,  'MOU01',   'Mouse Optical USB',          5,  35000,   50000, 120,  'PCS'),\n(9,  'SW05',    'Switch D-Link 5 Port',       4, 250000,  325000,  20,  'PCS'),\n(10, 'RTR01',   'Router TP-Link 300Mbps',     4, 400000,  550000,  15,  'PCS'),\n(11, 'USB32',   'Flashdisk Sandisk 32GB',     3,  85000,  120000,  80,  'PCS'),\n(12, 'SSD256',  'SSD Samsung 256GB SATA',     3, 650000,  850000,  35,  'PCS');\n```"
  },
  {
    "id": "roleplay-slide-12",
    "title": "📊 Eksekusi 4: Transaksi Operasional",
    "content": "## 📊 Eksekusi 4: Log Transaksi Orisinal\n\nKita masukkan log 5 Faktur beserta Item-nya:\n\n```sql\nINSERT INTO nota (id_nota, no_faktur, id_supplier, tanggal, jatuh_tempo, total, status, keterangan) VALUES\n(1, 'FKT-2025-0001', 1, '2025-07-01', '2025-07-31', 0, 'LUNAS',          'Pembelian awal bulan'),\n(2, 'FKT-2025-0002', 2, '2025-07-05', '2025-08-05', 0, 'BELUM_LUNAS',    'Order komponen upgrade'),\n(3, 'FKT-2025-0003', 4, '2025-07-10', '2025-08-10', 0, 'DIBAYAR_SEBAGIAN', 'Pembelian stok jaringan'),\n(4, 'FKT-2025-0004', 5, '2025-07-15', '2025-08-15', 0, 'BELUM_LUNAS',    'Aksesoris kantor'),\n(5, 'FKT-2025-0005', 6, '2025-07-18', '2025-08-18', 0, 'BELUM_LUNAS',    'Storage upgrade');\n\nINSERT INTO nota_detail (id_detail, id_nota, id_barang, qty, harga, jumlah) VALUES\n(1,  1,  3, 10, 700000,  7000000),\n(2,  1,  1, 20, 200000,  4000000),\n(3,  1,  5, 15, 350000,  5250000),\n(4,  2,  2, 10, 500000,  5000000),\n(5,  2,  4,  5, 450000,  2250000),\n(6,  2,  6,  3, 1200000, 3600000),\n(7,  3,  9, 10, 250000,  2500000),\n(8,  3, 10,  5, 400000,  2000000),\n(9,  4,  7, 30,  50000,  1500000),\n(10, 4,  8, 40,  35000,  1400000),\n(11, 4, 11, 25,  85000,  2125000),\n(12, 5, 12, 10, 650000,  6500000),\n(13, 5,  5, 10, 350000,  3500000),\n(14, 5, 11, 20,  85000,  1700000);\n```"
  },
  {
    "id": "roleplay-slide-13",
    "title": "🔑 Eksekusi 5: Enkapsulasi Keamanan (PK)",
    "content": "## 🔑 Eksekusi 5: Menutup Celah (Primary Key)\n\nSekarang mari kita segel seluruh data tersebut agar tidak ada lagi yang bisa menduplikasi (Spoofing)! Kita akan menambahkan `PRIMARY KEY` (PK) beserta `AUTO_INCREMENT`.\n\n```sql\n-- Tambah kolom id dengan AUTO_INCREMENT ke Supplier\nALTER TABLE supplier\nADD COLUMN id_supplier INT AUTO_INCREMENT FIRST,\nADD PRIMARY KEY (id_supplier);\n\n-- Tambah PK untuk tabel lainnya yang sudah ada kolom ID-nya\nALTER TABLE kategori_barang ADD PRIMARY KEY (id_kategori);\n\nALTER TABLE barang \nMODIFY COLUMN id_barang INT AUTO_INCREMENT, \nADD PRIMARY KEY (id_barang);\n\nALTER TABLE nota \nMODIFY COLUMN id_nota INT AUTO_INCREMENT, \nADD PRIMARY KEY (id_nota);\n\nALTER TABLE nota_detail \nMODIFY COLUMN id_detail INT AUTO_INCREMENT, \nADD PRIMARY KEY (id_detail);\n```\n*Sidik jari digital sudah terpasang kuat!*"
  },
  {
    "id": "roleplay-slide-13b",
    "title": "🔗 Eksekusi 6: Validasi Relasi (FK)",
    "content": "## 🔗 Eksekusi 6: Validasi Chain of Custody (FK)\n\nIni bagian terpenting: Mengikat antar tabel. *Nota_Detail* tidak boleh dimiliki oleh hantu (Faktur Ilegal/Fiktif). Kita paksa aturan ini dengan Constraint FK.\n\n```sql\n-- FK: barang ke kategori\nALTER TABLE barang\nADD CONSTRAINT fk_barang_kategori FOREIGN KEY (id_kategori) REFERENCES kategori_barang(id_kategori);\n\n-- FK: nota ke supplier\nALTER TABLE nota\nADD CONSTRAINT fk_nota_supplier FOREIGN KEY (id_supplier) REFERENCES supplier(id_supplier);\n\n-- FK: nota_detail ke nota\nALTER TABLE nota_detail\nADD CONSTRAINT fk_detail_nota FOREIGN KEY (id_nota) REFERENCES nota(id_nota) ON DELETE CASCADE;\n\n-- FK: nota_detail ke barang\nALTER TABLE nota_detail\nADD CONSTRAINT fk_detail_barang FOREIGN KEY (id_barang) REFERENCES barang(id_barang);\n```"
  },
  {
    "id": "roleplay-slide-14",
    "title": "🛡️ Cegah Transaksi Fiktif",
    "content": "## 🛡️ Pembuktian Perlindungan Anti-Fiktif\n\nMari kita tes kekuatan tembok database ini. Coba Anda berperan sebagai pelaku internal yang mencoba menyuntikkan (Inject) Nota fiktif untuk digelapkan dananya (Supplier ID 99 - Tidak pernah terdaftar!)\n\n```sql\n-- Menyuntikkan nota bodong\nINSERT INTO nota (no_faktur, id_supplier, tanggal)\nVALUES ('TEST-001', 99, '2025-01-01');\n```\n\n**BOOM! MySQL langsung menolak:**\n`Cannot add or update a child row: a foreign key constraint fails`\n\nInilah gunanya *Foreign Key*: Aplikasi **TIDAK AKAN BISA** menyimpan data transaksi bodong karena tertolak di *layer Database*."
  },
  {
    "id": "roleplay-slide-15",
    "title": "🔍 Audit Transaksi (SELECT JOIN)",
    "content": "## 🔍 Audit Data Transaksi (SELECT)\n\nSebagai investigator keuangan, Anda diminta mengaudit riwayat aliran dana ke *Supplier*.\n\n### 1. Gabung Faktur & Nama Asli Pemasok\n```sql\nSELECT n.no_faktur, s.nama_supplier, n.tanggal, n.total\nFROM nota n \nJOIN supplier s ON n.id_supplier = s.id_supplier;\n```\n\n### 2. Jejak Aliran Dana Terbesar (Siapa penerima paling banyak?)\n```sql\nSELECT s.nama_supplier, SUM(n.total) AS total_belanja\nFROM supplier s\nLEFT JOIN nota n ON s.id_supplier = n.id_supplier\nGROUP BY s.nama_supplier\nORDER BY total_belanja DESC;\n```"
  },
  {
    "id": "roleplay-slide-16",
    "title": "📈 Mutasi Terstruktur (ALTER & UPDATE)",
    "content": "## 📈 Mutasi Skema secara Terstruktur\n\nManajemen meminta Anda memantau stok dengan menambah alarm batas minimum, lalu melakukan devaluasi (potong harga) 10% massal. Kita lakukan dengan hati-hati:\n\n### 1. Menambah Atribut Baru pada Sistem Berjalan\n```sql\nALTER TABLE barang \nADD COLUMN batas_min_stok INT DEFAULT 10 AFTER stok;\n```\n\n### 2. Modifikasi Massal (UPDATE Tanpa WHERE)\n```sql\nUPDATE barang \nSET harga_jual = harga_jual * 0.90; \n```\n*(Peringatan Forensik: Menggunakan UPDATE tanpa klausa WHERE bisa sangat berbahaya karena akan memodifikasi 100% baris di tabel! Lakukan dengan sadar.)*"
  },
  {
    "id": "roleplay-slide-17",
    "title": "🔄 UPDATE Lebih Kompleks",
    "content": "## 🔄 Analisis Data Lanjutan (UPDATE Logika)\n\nDalam penyelidikan, terkadang Anda harus merombak data secara kondisional.\n\n### 1. Update Menggunakan Subquery\nTingkatkan nilai aset kategori Jaringan (ID 4) sebesar 5%.\n```sql\nUPDATE barang\nSET harga_jual = harga_jual * 1.05\nWHERE id_kategori = 4;\n```\n\n### 2. Update Multi-Kondisi (CASE)\nMerapikan data pengukuran (Satuan):\n```sql\nUPDATE barang\nSET satuan = CASE\n    WHEN id_kategori = 1 THEN 'Unit'\n    ELSE 'Pcs'\nEND;\n```"
  },
  {
    "id": "roleplay-slide-18",
    "title": "🗑️ DELETE vs TRUNCATE (Jejak Digital)",
    "content": "## 🗑️ Menghapus Data vs Memusnahkan Artefak\n\nMemahami bagaimana database menangani penghapusan sangat penting dalam forensik.\n\n### DELETE (Menghapus Baris - Masih Ada Jejak/Log)\n```sql\nDELETE FROM nota_detail WHERE qty < 2;\n```\n*Penghapusan berjalan lambat karena MySQL mencatat aktivitas ini (Transaction Log) per baris. Dalam beberapa kasus, masih bisa di-Rollback (di-recover).*\n\n### TRUNCATE (Kiamat Tabel - Hilang Tanpa Bekas)\n```sql\nTRUNCATE TABLE nota_detail;\n```\n*Sangat cepat! Tabel dihancurkan dan dibuat ulang dari 0. Konter ID di-reset kembali ke 1. Menghilangkan artefak secara permanen dan TIDAK BISA DI-ROLLBACK!*"
  },
  {
    "id": "roleplay-slide-19",
    "title": "👻 Data Preservation (Soft Delete)",
    "content": "## 👻 Data Preservation (Menyembunyikan Data)\n\nPraktik keamanan modern mengharamkan penghapusan permanen (`DELETE`). Untuk menjaga *Audit Trail* (Jejak Audit), perusahaan memakai **Soft Delete**.\n\n### 1. Tambah Label Karantina\n```sql\nALTER TABLE supplier ADD COLUMN is_deleted TINYINT(1) DEFAULT 0;\n```\n\n### 2. Tersangka Menghapus Akun\n(Sebenarnya data hanya disembunyikan / *Flagged*):\n```sql\nUPDATE supplier SET is_deleted = 1 WHERE kode_supplier = 'SUP002';\n```\n\n### 3. Buat Kacamata Kuda untuk Aplikasi (VIEW)\nAplikasi (Kasir, CS) HANYA boleh melihat data yang tidak dihapus. Sementara Investigator (Anda) tetap punya akses ke data utuh:\n```sql\nCREATE OR REPLACE VIEW v_supplier_aktif AS\nSELECT * FROM supplier WHERE is_deleted = 0;\n```"
  },
  {
    "id": "roleplay-slide-20",
    "title": "👓 Laporan Snapshot (VIEW)",
    "content": "## 👓 Laporan Real-Time (Snapshot VIEW)\n\nJadikan kueri audit yang rumit menjadi sebuah *Snapshot* permanen yang aman untuk dibaca siapapun tanpa resiko merusak tabel asli.\n\n```sql\nCREATE OR REPLACE VIEW v_stok_kritis AS\nSELECT \n    nama_barang, \n    stok, \n    batas_min_stok\nFROM barang\nWHERE stok <= COALESCE(batas_min_stok, 10);\n```\n\n**Cara Penggunaan:**\nSetiap kali sistem Butuh laporan peringatan *Stok Kritis*, cukup panggil *View* tersebut:\n```sql\nSELECT * FROM v_stok_kritis;\n```\n*(Laporan ini tidak menguras server karena tersimpan sebagai kueri virtual terenkapsulasi)*"
  },
  {
    "id": "roleplay-slide-21",
    "title": "🤖 Sistem Deteksi (TRIGGER) Bag 1",
    "content": "## 🤖 Intrusion Prevention (TRIGGER Validasi)\n\nKita butuh robot (Trigger) penjaga *real-time* di dalam Engine Database untuk mendeteksi dan **Mencegah Fraud** (seperti kasir nakal yang memasukkan *Quantity* Minus agar tagihan berkurang).\n\n```sql\nDELIMITER $$\nCREATE TRIGGER trg_cegah_minus\nBEFORE INSERT ON nota_detail\nFOR EACH ROW\nBEGIN\n    IF NEW.qty <= 0 THEN\n        SIGNAL SQLSTATE '45000'\n        SET MESSAGE_TEXT = 'Fraud Detection: Quantity harus positif!';\n    END IF;\nEND$$\nDELIMITER ;\n```\n*Trigger ini bekerja di Level Engine. Hacker aplikasi PHP pun tidak akan bisa menembusnya!*"
  },
  {
    "id": "roleplay-slide-22",
    "title": "🧮 Sistem Deteksi (TRIGGER) Bag 2",
    "content": "## 🧮 Pertahanan Integritas: Auto Hitung\n\nTotal belanja pada Faktur adalah target utama manipulasi. Jangan biarkan Aplikasi yang menghitungnya! Paksa MySQL menghitung sendiri total belanja dari detail *keranjang belanja*.\n\n```sql\nDELIMITER $$\nCREATE TRIGGER trg_hitung_total\nAFTER INSERT ON nota_detail\nFOR EACH ROW\nBEGIN\n    UPDATE nota\n    SET total = (SELECT SUM(qty * harga) FROM nota_detail WHERE id_nota = NEW.id_nota)\n    WHERE id_nota = NEW.id_nota;\nEND$$\nDELIMITER ;\n```\n*Siapapun yang mengubah isi barang bukti di Nota Detail, tabel Total Nota akan otomatis terkoreksi dan tersinkronisasi murni oleh Engine!*"
  },
  {
    "id": "roleplay-slide-23",
    "title": "🚀 Ekstraktor Data (PROCEDURE)",
    "content": "## 🚀 Stored Procedure (Automated Extraction)\n\nJika VIEW hanya untuk `SELECT` sederhana, *Stored Procedure* bisa menampung Logika Pemrograman *(IF-ELSE, LOOP)*. Ini bagaikan *Script* Ekstraksi Forensik otomatis.\n\n```sql\nDELIMITER $$\nCREATE PROCEDURE sp_dashboard_audit()\nBEGIN\n    SELECT 'Total Pemasok Terdaftar' AS metrik, COUNT(*) AS nilai FROM supplier;\n    SELECT 'Transaksi Aman (LUNAS)' AS metrik, COUNT(*) AS nilai FROM nota WHERE status = 'LUNAS';\n    SELECT 'Transaksi Risiko (BELUM LUNAS)' AS metrik, COUNT(*) AS nilai FROM nota WHERE status != 'LUNAS';\nEND$$\nDELIMITER ;\n```\n\n**Cara Panggil:**\n```sql\nCALL sp_dashboard_audit();\n```"
  },
  {
    "id": "roleplay-slide-24",
    "title": "🎉 Investigasi Selesai!",
    "content": "## 🎉 Misi Analis & Forensik Database Selesai!\n\nSelamat! Anda tidak hanya berhasil menertibkan data PT. Denmas Makmur, tetapi Anda telah membangun **Benteng Relational Database** anti-fraud!\n\n### Kompetensi Tingkat Lanjut yang Anda Kuasai:\n1. **Data Normalization & ERD** (Anti Injeksi & Duplikasi)\n2. **Primary & Foreign Key** (Mengamankan Chain of Custody)\n3. **DML Agresif & Aman** (Mutasi data masif secara sadar)\n4. **VIEW** (Isolasi kueri untuk Pelaporan Eksekutif)\n5. **Soft Delete** (Data Preservation / Perlindungan Artefak)\n6. **TRIGGER & PROCEDURE** (Sistem IPS Otomatis di Level Engine)\n\n*Silakan istirahat, Database PT. Denmas Makmur kini anti-bom, terenkapsulasi kuat, dan siap diaudit kapanpun!*"
  }
]

with open('/Users/tuankrab/Documents/01-Projects/Project/Spesialis/01-Products/Kelas/app/src/data/roleplay-pt-denmas.json', 'w') as f:
    json.dump(slides, f, indent=2)

print("JSON successfully generated!")
