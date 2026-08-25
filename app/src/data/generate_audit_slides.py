import json

slides = [
  {
    "id": "audit-1",
    "title": "🔍 Misi: Auditor Internal (Multi-Database)",
    "content": "# 🔍 Misi: Auditor Internal (Multi-Database)\n\n## Skenario\n\nAnda ditugaskan sebagai **Auditor Internal** untuk dua perusahaan dalam satu grup:\n1. **Denmas Makmur** — Perusahaan retail di Sukoharjo (Mata uang: **IDR**)\n2. **BikeShop** — Penjualan sepeda skala global (Mata uang: **USD**)\n\nTugas Anda adalah mencocokkan data dari 3 sumber omzet berbeda:\n\n| Sumber Data | Isi Data | Mata Uang |\n|-------------|----------|-----------|\n| **MySQL `denmas_makmur`** | Faktur penjualan (tabel `nota`) | IDR |\n| **MySQL `bike_shop`** | Sales orders (tabel `SalesOrders`) | USD |\n| **CSV Auditor Eksternal** | Laporan rekonsiliasi bank & transfer | IDR (USD sudah dikurskan) |"
  },
  {
    "id": "audit-2",
    "title": "📥 1. Konek DuckDB ke 3 Sumber",
    "content": "## 📥 1. Menghubungkan DuckDB ke 3 Sumber Berbeda\n\nBuka Terminal / Command Prompt, masuk ke folder project, lalu jalankan `duckdb`.\n\n```sql\n-- Load ekstensi MySQL\nLOAD mysql;\n\n-- Sumber 1: Denmas Makmur (IDR)\nATTACH 'host=localhost port=3306 user=root password=root1234 database=denmas_makmur' AS dm (TYPE mysql);\n\n-- Sumber 2: BikeShop (USD)\nATTACH 'host=localhost port=3306 user=root password=root1234 database=bike_shop' AS bs (TYPE mysql);\n\n-- Sumber 3: CSV Auditor\n-- (Langsung di-SELECT dari file 'audit_bank.csv' tanpa ATTACH)\n```\n\n> 💡 *Jika terjadi error `localhost`, ganti menjadi `127.0.0.1`.*\n\n### Verifikasi Koneksi\n```sql\nSELECT table_name FROM dm.information_schema.tables WHERE table_schema = 'denmas_makmur' AND table_type = 'BASE TABLE';\n\nSELECT table_name FROM bs.information_schema.tables WHERE table_schema = 'bike_shop' AND table_type = 'BASE TABLE';\n```"
  },
  {
    "id": "audit-3",
    "title": "📊 2. Total Omzet per Sumber",
    "content": "## 📊 2. Analisis Total Omzet per Sumber\n\nLangkah pertama audit adalah melihat gambaran besar (Helicopter View) dari total keseluruhan data pada masing-masing sumber.\n\n```sql\nSELECT 'Denmas Makmur (DB)' AS sumber,\n       COUNT(*) AS transaksi,\n       ROUND(SUM(total), 0) AS omzet_idr\nFROM dm.denmas_makmur.nota\n\nUNION ALL\n\nSELECT 'BikeShop (DB) USD→IDR',\n       COUNT(*),\n       ROUND(SUM(GROSSAMOUNT) * 15000, 0)\nFROM bs.bike_shop.SalesOrders\n\nUNION ALL\n\nSELECT 'Auditor Eksternal (CSV)',\n       COUNT(*),\n       SUM(omzet_idr)\nFROM read_csv_auto('audit_bank.csv');\n```"
  },
  {
    "id": "audit-4",
    "title": "📊 3. Omzet per Perusahaan",
    "content": "## 📊 3. Perbandingan Omzet per Perusahaan (DB vs CSV)\n\nMari kita bedah dan bandingkan catatan Database Internal versus catatan Bank (CSV Auditor).\n\n**Analisis Denmas Makmur:**\n```sql\nSELECT 'Database' AS sumber, COUNT(*) AS faktur, ROUND(SUM(total),0) AS omzet\nFROM dm.denmas_makmur.nota\nUNION ALL\nSELECT 'Auditor CSV', COUNT(*), SUM(omzet_idr)\nFROM read_csv_auto('audit_bank.csv')\nWHERE perusahaan LIKE 'Denmas%';\n```\n\n**Analisis BikeShop (Asumsi Kurs USD = Rp 15.000):**\n```sql\nSELECT 'Database (USD)' AS sumber, COUNT(*) AS orders, ROUND(SUM(GROSSAMOUNT),0) AS omzet_usd, ROUND(SUM(GROSSAMOUNT) * 15000,0) AS omzet_idr\nFROM bs.bike_shop.SalesOrders\nUNION ALL\nSELECT 'Auditor CSV (IDR)', COUNT(*), 0, SUM(omzet_idr)\nFROM read_csv_auto('audit_bank.csv')\nWHERE perusahaan LIKE 'Bike%';\n```"
  },
  {
    "id": "audit-5",
    "title": "📊 4. Omzet per Bulan",
    "content": "## 📊 4. Tren Omzet per Bulan\n\nAuditor meminta data tren pendapatan bulanan dari hasil pencatatan bank (CSV).\n\nKita bisa mengekstrak bulan dari tanggal menggunakan fungsi `strftime()` pada DuckDB.\n\n```sql\nSELECT \n    strftime(tanggal, '%Y-%m') AS bulan, \n    perusahaan,\n    COUNT(*) AS transaksi,\n    SUM(omzet_idr) AS total_omzet\nFROM read_csv_auto('audit_bank.csv')\nGROUP BY bulan, perusahaan\nORDER BY bulan, perusahaan;\n```"
  },
  {
    "id": "audit-6",
    "title": "🔍 5. Anomali Data (Fraud Detection)",
    "content": "## 🔍 5. Mencari Anomali (Missing Transactions)\n\nSkenario audit: **Mencari transaksi yang ada di Sistem Database, namun TIDAK ADA uangnya di Bank (CSV).**\n\n```sql\n-- Cari faktur fiktif di Denmas Makmur\nSELECT no_faktur AS invoice, 'Denmas Makmur' AS perusahaan, total AS nilai\nFROM dm.denmas_makmur.nota\nWHERE CAST(total AS BIGINT) NOT IN (\n    SELECT omzet_idr FROM read_csv_auto('audit_bank.csv')\n)\n\nUNION ALL\n\n-- Cari order fiktif di BikeShop\nSELECT CAST(SALESORDERID AS VARCHAR), 'BikeShop', GROSSAMOUNT * 15000\nFROM bs.bike_shop.SalesOrders\nWHERE CAST(GROSSAMOUNT * 15000 AS BIGINT) NOT IN (\n    SELECT omzet_idr FROM read_csv_auto('audit_bank.csv')\n);\n```"
  },
  {
    "id": "audit-7",
    "title": "📑 6. Rekapitulasi Akhir",
    "content": "## 📑 6. Laporan Rekapitulasi Akhir\n\nKombinasikan hasil pencarian selisih menjadi laporan dengan format CTE (Common Table Expression).\n\n```sql\nWITH denmas AS (\n    SELECT COUNT(*) AS cnt, ROUND(SUM(total),0) AS total_omzet\n    FROM dm.denmas_makmur.nota\n),\nbikeshop AS (\n    SELECT COUNT(*) AS cnt, ROUND(SUM(GROSSAMOUNT) * 15000, 0) AS total_omzet\n    FROM bs.bike_shop.SalesOrders\n),\nauditor AS (\n    SELECT perusahaan, SUM(omzet_idr) AS total_omzet\n    FROM read_csv_auto('audit_bank.csv')\n    GROUP BY perusahaan\n)\nSELECT 'Denmas Makmur' AS perusahaan, d.cnt AS transaksi_db, d.total_omzet AS omzet_db,\n       a.total_omzet AS omzet_auditor, d.total_omzet - a.total_omzet AS selisih\nFROM denmas d, auditor a WHERE a.perusahaan = 'Denmas Makmur'\nUNION ALL\nSELECT 'BikeShop', b.cnt, b.total_omzet, a.total_omzet, b.total_omzet - a.total_omzet\nFROM bikeshop b, auditor a WHERE a.perusahaan = 'BikeShop';\n```"
  },
  {
    "id": "audit-8",
    "title": "📤 7. Export Hasil (CSV, JSON, Parquet)",
    "content": "## 📤 7. Export Laporan ke File\n\nAnda dapat menyimpan laporan langsung ke file lokal dengan mudah:\n\n**Export ke CSV:**\n```sql\nCOPY (\n    SELECT 'Denmas Makmur' AS perusahaan, COUNT(*) AS transaksi, ROUND(SUM(total),0) AS omzet\n    FROM dm.denmas_makmur.nota\n) TO 'hasil_omzet.csv' (HEADER, DELIMITER ',');\n```\n\n**Export ke JSON (Cocok untuk API Web):**\n```sql\nCOPY (\n    SELECT * FROM read_csv_auto('audit_bank.csv')\n) TO 'hasil_audit.json';\n```\n\n**Export ke Parquet (Format kompresi tinggi yang sangat cepat):**\n```sql\nCOPY (\n    SELECT perusahaan, SUM(omzet_idr) AS total FROM read_csv_auto('audit_bank.csv') GROUP BY perusahaan\n) TO 'hasil_ringkasan.parquet';\n```"
  },
  {
    "id": "audit-9",
    "title": "📤 8. Export Mode CLI & SQLite",
    "content": "## 📤 8. Export Menggunakan Mode CLI & SQLite\n\nDuckDB juga mendukung ekspor *database-to-database* dan format langsung ke konsol:\n\n**Export Data ke SQLite:**\n```sql\nLOAD sqlite;\nATTACH 'hasil_audit.db' AS sqlite_db (TYPE sqlite);\n\n-- Salin tabel langsung dari MySQL (Denmas Makmur) ke file SQLite\nCREATE TABLE sqlite_db.ringkasan AS\nSELECT 'Denmas' AS sumber, COUNT(*) AS transaksi, SUM(total) AS omzet FROM dm.denmas_makmur.nota;\n```\n\n**Ringkasan Mode CLI Interaktif (Ketik ini di shell DuckDB):**\n- `.mode table` → Mode default yang rapi untuk di terminal\n- `.mode markdown` → Tampilkan data dalam format tabel Markdown (untuk copy-paste ke laporan doc/wiki)\n- `.mode csv` lalu `.output laporan.csv` → Output query berikutnya masuk ke file CSV"
  },
  {
    "id": "audit-10",
    "title": "📁 File Pendukung",
    "content": "## 📁 File Pendukung Misi\n\nPastikan Anda memiliki file berikut di dalam folder kerja Anda (satu folder dengan tempat Anda menjalankan DuckDB):\n\n| Nama File | Deskripsi |\n|-----------|-----------|\n| `audit_bank.csv` | Berisi bukti transaksi dari auditor eksternal (rekening bank, PayPal, Wise) dalam mata uang IDR. |\n| `audit_omzet.csv` | Ringkasan omzet per bulan per perusahaan. |\n\n> ✅ **Misi Selesai!** Anda telah mempraktikkan bagaimana DuckDB dapat menganalisis data gabungan secara real-time dari berbagai database (Federated Query) dan mengekspor hasilnya langsung ke berbagai format file."
  }
]

with open('/Users/tuankrab/Documents/01-Projects/Project/Spesialis/01-Products/Kelas/app/src/data/roleplay-audit.json', 'w') as f:
    json.dump(slides, f, indent=2)

print("Audit Roleplay slides JSON updated successfully!")
