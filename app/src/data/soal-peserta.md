# Ujian Sederhana — Forensik Basis Data Perpajakan

## Studi Kasus

PT Alpha Teknologi, distributor elektronik, melaporkan peredaran usaha sebesar **Rp4.000.000.000** di SPT Tahun Pajak 2025. Perusahaan menyerahkan file `invoice_2025.csv` sebagai lampiran data transaksi.

Tim forensik DJP berhasil melakukan akuisisi server perusahaan dan menemukan **dua instance MySQL** yang berjalan bersamaan. 

Tugas Anda adalah melakukan investigasi forensik database menggunakan **DuckDB** untuk membandingkan 3 sumber data berikut:

| Sumber | Keterangan |
|--------|------------|
| **CSV** | `invoice_2025.csv` (Data yang diserahkan WP ke DJP) |
| **MySQL Host** | Database utama yang sepertinya disiapkan untuk dilaporkan |
| **MySQL Docker** | Database internal yang disembunyikan di dalam container |

---

## Kredensial & Cara Koneksi

Untuk ujian ini, gunakan Skenario VPS (Online):

| Service | Host / IP | Port | User | Password | Database |
|---------|-----------|------|------|----------|----------|
| **MySQL Host** | `lab.spesialis.app` | `3306` | `investigator` | `Forensic2025!` | `tax_forensik` |
| **MySQL Docker**| `lab.spesialis.app` | `3307` | `investigator` | `Forensic2025!` | `sales_internal` |

---

## Langkah 1 — Masuk ke Lingkungan Kerja

Gunakan terminal Anda untuk masuk ke folder ujian dan jalankan DuckDB:

```bash
cd ~/Lab/vps/ujian/ujian_sederhana
duckdb
```

---

## Langkah 2 — Load Extension & Koneksi

Di dalam DuckDB, muat ekstensi MySQL dan hubungkan ke kedua database:

```sql
LOAD mysql_scanner;

-- MySQL Host (data dilaporkan WP)
ATTACH 'host=lab.spesialis.app port=3306 user=investigator password=Forensic2025! database=tax_forensik' AS host_db (TYPE mysql);

-- MySQL Docker (data internal rahasia)
ATTACH 'host=lab.spesialis.app port=3307 user=investigator password=Forensic2025! database=sales_internal' AS docker_db (TYPE mysql);
```

Untuk memverifikasi tabel yang ada di dalam database, Anda bisa menjalankan:
```sql
SELECT table_name FROM information_schema.tables WHERE table_catalog = 'host_db';
```
*(Lakukan hal yang sama untuk `docker_db`)*

Tabel utama yang akan Anda periksa adalah **`invoices`**.

---

## Langkah 3 — Misi Investigasi (Mandiri)

Gunakan perintah SQL di DuckDB untuk menjawab pertanyaan-pertanyaan berikut:

1. **Ringkasan Data:**
   Berapa jumlah baris (transaksi) dan total nilai (`total`) dari masing-masing 3 sumber data (CSV, Host, dan Docker)? Apakah ada perbedaan yang mencurigakan?

2. **Pencarian Bukti:**
   Tampilkan transaksi yang ada di database Docker tetapi **TIDAK ADA** di CSV yang dilaporkan WP! 
   - Berapa jumlah invoice yang disembunyikan?
   - Berapa total nilai Rupiah yang disembunyikan?

3. **Analisis Profil:**
   Siapa saja 5 Customer (`customer_id` atau `name` dari tabel `customers`) dengan total nilai transaksi tidak dilaporkan yang paling besar?

4. **Analisis Pola (Modus Operandi):**
   Bagaimana distribusi transaksi yang tidak dilaporkan per bulannya? Apakah dilakukan di bulan tertentu saja, atau sistematis sepanjang tahun?

---

## Langkah 4 — Susun Laporan Forensik

Berdasarkan temuan Anda di Langkah 3, buatlah kesimpulan forensik:

1. Apakah WP melakukan tindak pidana perpajakan? 
2. Berapa total Peredaran Usaha yang **sebenarnya**?
3. Termasuk pelanggaran Pasal 38 (Kealpaan) atau Pasal 39 (Kesengajaan)? Berikan bukti modusnya berdasarkan data (misalnya: pola bulanan, persentase nilai yang disembunyikan).
