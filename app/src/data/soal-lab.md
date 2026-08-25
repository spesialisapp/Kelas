# Ujian Sederhana — Forensik Basis Data Perpajakan

## Prasyarat

```bash
# 1. Install DuckDB
brew install duckdb

# 2. Verifikasi
duckdb --version
# Output: v1.5.4 ...

# 3. Pastikan mysql_scanner terinstall
duckdb -c "LOAD mysql_scanner; SELECT extension_name, installed FROM duckdb_extensions() WHERE extension_name = 'mysql_scanner';"
# Output: mysql_scanner | true
```

---

## Studi Kasus

PT Alpha Teknologi, distributor elektronik, melaporkan peredaran usaha sebesar **Rp4.000.000.000** di SPT Tahun Pajak 2025. Perusahaan menyerahkan file `invoice_2025.csv` sebagai data transaksi.

Tim forensik menemukan **3 sumber data**:

| Sumber | Lokasi | Keterangan |
|--------|--------|------------|
| **CSV** | `invoice_2025.csv` (folder ujian) | Data yang diserahkan WP ke DJP |
| **MySQL Host** | Server VPS (port 3306) atau Docker lokal | Database yang dilaporkan |
| **MySQL Docker** | Server VPS (port 3307) atau Docker lokal | Database internal — dicurigai ada transaksi disembunyikan |

### Dua Skenario

Ujian bisa dikerjakan dengan **dua cara**:

| | Skenario A (Online) | Skenario B (Offline/Lokal) |
|---|---|---|
| Koneksi | VPS lab.spesialis.app | Docker lokal (127.0.0.1) |
| Credential MySQL | investigator / Forensic2025! | root / Forensic2025! |
| Koneksi DuckDB | `mysql_scanner` ke VPS | `mysql_scanner` ke localhost |
| Internet | **wajib** | **tidak perlu** |

---

## Kredensial & Cara Koneksi

### User MySQL

Untuk ujian ini, semua peserta menggunakan **satu user bersama**:

| Nama User | Password | Hak Akses |
|-----------|----------|-----------|
| **investigator** | Forensic2025! | SELECT (read-only) — tidak bisa mengubah data |

> **Kenapa satu user?** Karena sifatnya read-only, tidak ada risiko data rusak meskipun dipakai barengan. Jika akses terpisah diperlukan (misal untuk audit log), panitia bisa membuat user individual di MySQL.

### Layout Database

| Database | Port | Isi | 
|----------|------|-----|
| **tax_forensik** | 3306 | 1.000 invoice — Rp4.000.000.000 (data laporan WP) |
| **sales_internal** | 3307 | 3.000 invoice — Rp15.780.897.750 (data internal) |

### Cara Koneksi Langsung ke MySQL (Opsional)

Jika ingin eksplorasi langsung via CLI MySQL (bukan DuckDB):

#### Skenario A — Via VPS

```bash
# Koneksi ke MySQL Host
mysql -h lab.spesialis.app -P 3306 -u investigator -p'Forensic2025!' tax_forensik

# Koneksi ke MySQL Docker
mysql -h lab.spesialis.app -P 3307 -u investigator -p'Forensic2025!' sales_internal
```

#### Skenario B — Via Docker Lokal

```bash
# Koneksi ke MySQL Host (dari host computer)
mysql -h 127.0.0.1 -P 3306 -u root -p'Forensic2025!' tax_forensik

# Koneksi ke MySQL Docker (dari host computer)
mysql -h 127.0.0.1 -P 3307 -u root -p'Forensic2025!' sales_internal

# Atau langsung dari dalam container
docker exec -it forensik-mysql-host mysql -uroot -p'Forensic2025!' tax_forensik
docker exec -it forensik-mysql-docker mysql -uroot -p'Forensic2025!' sales_internal
```

### Cara Koneksi dari DuckDB (Wajib untuk Ujian)

Ini yang dipakai untuk menjawab soal. Detail ada di **Langkah 2**.

---

## Setup Skenario B — Docker Lokal

> Lewati langkah ini jika pakai Skenario A (VPS online).

```bash
# Masuk ke folder dockerujian
cd ~/Lab/vps/ujian/ujian_sederhana/dockerujian

# Jalankan kedua MySQL container
docker compose up -d

# Tunggu sampai status (healthy)
docker ps --format "table {{.Names}}\t{{.Status}}"

# Output:
# forensik-mysql-host     Up X seconds (healthy)
# forensik-mysql-docker   Up X seconds (healthy)
```

Jika selesai ujian:
```bash
cd ~/Lab/vps/ujian/ujian_sederhana/dockerujian
docker compose down -v
```

---

## Langkah 1 — Masuk ke DuckDB

**Interaktif:**
```bash
cd ~/Lab/vps/ujian/ujian_sederhana
duckdb
```

**Satu perintah:**
```bash
duckdb -c "PERINTAH SQL"
```

---

## Langkah 2 — Load Extension & Koneksi ke 3 Sumber

Pilih salah satu skenario:

### Skenario A (VPS Online)

```sql
LOAD mysql_scanner;

-- MySQL Host (data dilaporkan WP)
ATTACH 'host=lab.spesialis.app port=3306 user=investigator password=Forensic2025! database=tax_forensik' AS host_db (TYPE mysql);

-- MySQL Docker (data internal — dicurigai ada transaksi disembunyikan)
ATTACH 'host=lab.spesialis.app port=3307 user=investigator password=Forensic2025! database=sales_internal' AS docker_db (TYPE mysql);
```

### Skenario B (Docker Lokal)

```sql
LOAD mysql_scanner;

-- MySQL Host (data dilaporkan WP)
ATTACH 'host=127.0.0.1 port=3306 user=root password=Forensic2025! database=tax_forensik' AS host_db (TYPE mysql);

-- MySQL Docker (data internal)
ATTACH 'host=127.0.0.1 port=3307 user=root password=Forensic2025! database=sales_internal' AS docker_db (TYPE mysql);
```

### Verifikasi koneksi

```sql
SELECT table_name FROM information_schema.tables
WHERE table_catalog = 'host_db' AND table_schema = 'tax_forensik'
  AND table_type = 'BASE TABLE'
  AND table_name NOT LIKE 'information%' AND table_name NOT LIKE 'mysql%';

SELECT table_name FROM information_schema.tables
WHERE table_catalog = 'docker_db' AND table_schema = 'sales_internal'
  AND table_type = 'BASE TABLE'
  AND table_name NOT LIKE 'information%' AND table_name NOT LIKE 'mysql%';
```

Output:
```
host_db (tax_forensik):   customers, invoices
docker_db (sales_internal): customers, invoices, products
```

```sql
DESCRIBE host_db.tax_forensik.invoices;
DESCRIBE docker_db.sales_internal.invoices;
```

Kedua tabel invoices punya struktur sama:

| Kolom | Tipe |
|-------|------|
| invoice_number | VARCHAR PK |
| date | DATE |
| customer_id | VARCHAR |
| dpp | BIGINT |
| ppn | BIGINT |
| total | BIGINT |

---

## Langkah 3 — Ringkasan 3 Sumber

### Jumlah dan total per sumber

```sql
SELECT 'CSV (laporan WP)' as sumber,
       count(*) as jumlah_invoice,
       printf('Rp%,d', sum(total)) as total_penjualan
FROM read_csv_auto('invoice_2025.csv')
UNION ALL
SELECT 'MySQL Host (tax_forensik)',
       count(*),
       printf('Rp%,d', sum(total))
FROM host_db.tax_forensik.invoices
UNION ALL
SELECT 'MySQL Docker (sales_internal)',
       count(*),
       printf('Rp%,d', sum(total))
FROM docker_db.sales_internal.invoices;
```

| sumber | jumlah_invoice | total_penjualan |
|--------|---------------|-----------------|
| CSV (laporan WP) | 1.000 | **Rp4.000.000.000** |
| MySQL Host (tax_forensik) | 1.000 | **Rp4.000.000.000** |
| MySQL Docker (sales_internal) | **3.000** | **Rp15.780.897.750** |

> ✅ CSV dan MySQL Host identik (Rp4M). Sesuai dengan yang dilaporkan WP.
> 🔴 MySQL Docker punya **2.000 invoice tambahan** — indikasi transaksi disembunyikan.

### Rentang invoice

```sql
SELECT 'CSV' as sumber, min(invoice_number), max(invoice_number), count(*)
FROM read_csv_auto('invoice_2025.csv')
UNION ALL
SELECT 'Host', min(invoice_number), max(invoice_number), count(*)
FROM host_db.tax_forensik.invoices
UNION ALL
SELECT 'Docker', min(invoice_number), max(invoice_number), count(*)
FROM docker_db.sales_internal.invoices;
```

| sumber | min | max | count |
|--------|-----|-----|-------|
| CSV | INV-000001 | INV-001000 | 1.000 |
| Host | INV-000001 | INV-001000 | 1.000 |
| Docker | INV-000001 | **INV-003000** | **3.000** |

> Docker memiliki invoice INV-001001 s.d. INV-003000 yang tidak ada di CSV maupun Host.

---

## Langkah 4 — Cari Transaksi Tidak Dilaporkan

```sql
SELECT count(*) as jumlah_tidak_dilaporkan,
       printf('Rp%,d', sum(dpp)) as total_dpp,
       printf('Rp%,d', sum(ppn)) as total_ppn,
       printf('Rp%,d', sum(total)) as total_nilai
FROM docker_db.sales_internal.invoices d
WHERE d.invoice_number NOT IN (
  SELECT invoice_number
  FROM read_csv_auto('invoice_2025.csv')
);
```

| jumlah_tidak_dilaporkan | total_dpp | total_ppn | total_nilai |
|------------------------|-----------|-----------|-------------|
| **2.000** | **Rp9.478.955.000** | **Rp1.042.685.050** | **Rp10.521.640.050** |

### Contoh invoice yang tidak dilaporkan

```sql
SELECT d.invoice_number, d.date, c.name as customer, d.dpp, d.ppn, d.total
FROM docker_db.sales_internal.invoices d
JOIN docker_db.sales_internal.customers c ON d.customer_id = c.customer_id
WHERE d.invoice_number NOT IN (
  SELECT invoice_number
  FROM read_csv_auto('invoice_2025.csv')
)
ORDER BY d.total DESC
LIMIT 10;
```

---

## Langkah 5 — Customer dengan Transaksi Tidak Dilaporkan Terbesar

```sql
SELECT c.name as customer,
       count(*) as jumlah_transaksi,
       printf('Rp%,d', sum(d.total)) as total_nilai
FROM docker_db.sales_internal.invoices d
JOIN docker_db.sales_internal.customers c ON d.customer_id = c.customer_id
WHERE d.invoice_number NOT IN (
  SELECT invoice_number
  FROM read_csv_auto('invoice_2025.csv')
)
GROUP BY c.name
ORDER BY sum(d.total) DESC
LIMIT 5;
```

| customer | jumlah_transaksi | total_nilai |
|----------|-----------------|-------------|
| CV Perkasa Mandiri | 31 | Rp179.087.400 |
| UD Mandiri Jaya | 34 | Rp176.861.850 |
| UD Putra Bangsa | 31 | Rp155.794.050 |
| CV Tau Marine | 31 | Rp154.045.800 |
| PT Gemilang Karya | 24 | Rp154.040.250 |

---

## Langkah 6 — Distribusi Bulanan

```sql
SELECT strftime(d.date, '%Y-%m') as bulan,
       count(*) as jumlah_transaksi,
       printf('Rp%,d', sum(d.total)) as total_nilai
FROM docker_db.sales_internal.invoices d
WHERE d.invoice_number NOT IN (
  SELECT invoice_number
  FROM read_csv_auto('invoice_2025.csv')
)
GROUP BY bulan
ORDER BY bulan;
```

| bulan | jumlah | total |
|-------|--------|-------|
| 2025-01 | 163 | Rp807.036.600 |
| 2025-02 | 162 | Rp820.495.350 |
| 2025-03 | 179 | Rp952.002.600 |
| 2025-04 | 163 | Rp848.644.950 |
| 2025-05 | 166 | Rp890.120.100 |
| 2025-06 | 177 | Rp945.165.000 |
| 2025-07 | 168 | Rp872.743.050 |
| 2025-08 | 150 | Rp838.111.050 |
| 2025-09 | 168 | Rp914.356.950 |
| 2025-10 | 177 | Rp936.667.950 |
| 2025-11 | 160 | Rp865.128.450 |
| 2025-12 | 167 | Rp831.168.000 |

> Pola merata setiap bulan (150-179 transaksi). Tidak ada lonjakan atau bulan kosong. Ini menunjukkan penyembunyian bersifat **sistematis dan terencana**.

---

## Langkah 7 — Satu Perintah Lengkap

### Skenario A (VPS)

```bash
cd ~/Lab/vps/ujian/ujian_sederhana && duckdb -c "
LOAD mysql_scanner;
ATTACH 'host=lab.spesialis.app port=3306 user=investigator password=Forensic2025! database=tax_forensik' AS host_db (TYPE mysql);
ATTACH 'host=lab.spesialis.app port=3307 user=investigator password=Forensic2025! database=sales_internal' AS docker_db (TYPE mysql);
SELECT '=== RINGKASAN 3 SUMBER ===';
SELECT 'CSV' as sumber, count(*) as invoice, printf('Rp%,d', sum(total)) as total FROM read_csv_auto('invoice_2025.csv') UNION ALL SELECT 'MySQL Host', count(*), printf('Rp%,d', sum(total)) FROM host_db.tax_forensik.invoices UNION ALL SELECT 'MySQL Docker', count(*), printf('Rp%,d', sum(total)) FROM docker_db.sales_internal.invoices;
SELECT '=== TIDAK DILAPORKAN ===';
SELECT count(*) as jumlah, printf('Rp%,d', sum(total)) as total FROM docker_db.sales_internal.invoices d WHERE d.invoice_number NOT IN (SELECT invoice_number FROM read_csv_auto('invoice_2025.csv'));
SELECT '=== TOP 5 CUSTOMER ===';
SELECT c.name as customer, count(*) as jumlah, printf('Rp%,d', sum(d.total)) as total FROM docker_db.sales_internal.invoices d JOIN docker_db.sales_internal.customers c ON d.customer_id = c.customer_id WHERE d.invoice_number NOT IN (SELECT invoice_number FROM read_csv_auto('invoice_2025.csv')) GROUP BY c.name ORDER BY sum(d.total) DESC LIMIT 5;
"
```

### Skenario B (Docker Lokal)

```bash
cd ~/Lab/vps/ujian/ujian_sederhana && duckdb -c "
LOAD mysql_scanner;
ATTACH 'host=127.0.0.1 port=3306 user=root password=Forensic2025! database=tax_forensik' AS host_db (TYPE mysql);
ATTACH 'host=127.0.0.1 port=3307 user=root password=Forensic2025! database=sales_internal' AS docker_db (TYPE mysql);
SELECT '=== RINGKASAN 3 SUMBER ===';
SELECT 'CSV' as sumber, count(*) as invoice, printf('Rp%,d', sum(total)) as total FROM read_csv_auto('invoice_2025.csv') UNION ALL SELECT 'MySQL Host', count(*), printf('Rp%,d', sum(total)) FROM host_db.tax_forensik.invoices UNION ALL SELECT 'MySQL Docker', count(*), printf('Rp%,d', sum(total)) FROM docker_db.sales_internal.invoices;
SELECT '=== TIDAK DILAPORKAN ===';
SELECT count(*) as jumlah, printf('Rp%,d', sum(total)) as total FROM docker_db.sales_internal.invoices d WHERE d.invoice_number NOT IN (SELECT invoice_number FROM read_csv_auto('invoice_2025.csv'));
SELECT '=== TOP 5 CUSTOMER ===';
SELECT c.name as customer, count(*) as jumlah, printf('Rp%,d', sum(d.total)) as total FROM docker_db.sales_internal.invoices d JOIN docker_db.sales_internal.customers c ON d.customer_id = c.customer_id WHERE d.invoice_number NOT IN (SELECT invoice_number FROM read_csv_auto('invoice_2025.csv')) GROUP BY c.name ORDER BY sum(d.total) DESC LIMIT 5;
"
```

---

## Kesimpulan Forensik

### Data Kuantitatif (Hasil Sama Untuk Kedua Skenario)

| Sumber | Invoice | Total | Keterangan |
|--------|---------|-------|------------|
| **CSV (laporan WP)** | 1.000 | **Rp4.000.000.000** | Data yang diserahkan ke DJP |
| **MySQL Host** | 1.000 | **Rp4.000.000.000** | ✅ Identik dengan CSV |
| **MySQL Docker** | **3.000** | **Rp15.780.897.750** | 🔴 Ada 2.000 transaksi tambahan |
| **Selisih (tidak dilaporkan)** | **2.000** | **Rp10.521.640.050** | |

### Jawaban Soal

**1. Apakah ada transaksi penjualan yang tidak dilaporkan?**
Ya. 2.000 invoice di MySQL Docker tidak tercantum di CSV maupun MySQL Host.

**2. Jumlah, nilai, dan potensi pengaruh?**
- 2.000 invoice, total **Rp10.521.640.050**
- DPP: Rp9.478.955.000, PPN: Rp1.042.685.050
- Peredaran usaha sebenarnya: Rp15.780.897.750
- PPN tidak disetor: Rp1.042.685.050

**3. Tindak pidana perpajakan?**
**Pasal 39 ayat (1) UU KUP** — dengan sengaja menyampaikan SPT yang isinya tidak benar.
Ancaman: pidana penjara 6 bulan s.d. 6 tahun + denda 2-4 kali pajak terutang.

**4. Kealpaan (Pasal 38) atau kesengajaan (Pasal 39)?**
**Kesengajaan.** Bukti:
- Database terpisah (Docker) khusus menyembunyikan transaksi
- Pola penyembunyian sistematis (merata setiap bulan)
- Skala signifikan (66% dari total transaksi disembunyikan)

**5. Status PPN?**
WP belum PKP, padahal omzet > Rp4,8M. Seharusnya sudah dikukuhkan sebagai PKP.

---

## Tips

```sql
-- Format rupiah
SELECT printf('Rp%,d', 4000000000);

-- Mode output DuckDB
.mode column   -- rapi
.mode csv      -- export
.mode markdown -- tabel

-- Simpan hasil query
duckdb -c "QUERY" > hasil.txt
```
