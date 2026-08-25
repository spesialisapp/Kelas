import json

slides = [
  {
    "id": "docker-slide-1",
    "title": "🕵️‍♂️ Misi Skenario Forensik: Akuisisi Docker",
    "content": "# 🕵️‍♂️ Misi Skenario Forensik: Akuisisi Docker Bike Shop\n\nSelamat datang di sesi Forensik Digital!\n\nAnda adalah **investigator forensik digital**. Sebuah aplikasi e-commerce *Bike Shop* berjalan di dalam Docker. Anda bertugas mengakuisisi semua data dan bukti digital dari aplikasi tersebut — sebelum, saat, dan setelah container dihentikan.\n\n**Skenario Utama:** Dugaan kebocoran data (Insider Threat) dan persiapan terhadap Ransomware.\n**Target Aplikasi:** Bike Shop (MySQL + FastAPI + React)\n**Tujuan:** Mendapatkan database, filesystem, metadata, dan log untuk analisis mendalam tanpa merusak barang bukti asli."
  },
  {
    "id": "docker-slide-2",
    "title": "🐳 Apa itu Docker?",
    "content": "## 🐳 Apa itu Docker?\n\nDocker adalah platform **virtualisasi ringan** yang menjalankan aplikasi dalam **container**.\n\n**VM vs Container:**\n\n```text\n┌─────────────────────────────────────────────────────────┐\n│              VIRTUAL MACHINE vs CONTAINER                │\n├──────────────┬──────────────────┬───────────────────────┤\n│   Aspek      │   Virtual Machine│     Docker Container  │\n├──────────────┼──────────────────┼───────────────────────┤\n│ Size         │ 5-20 GB (OS penuh)│ 50-500 MB (app aja)  │\n│ Boot time    │ 30-60 detik       │ < 1 detik            │\n│ RAM usage    │ 2-8 GB           │ 50-500 MB            │\n│ Portability  │ Berat             │ Ringan, push-pull    │\n│ Isolasi      │ Sangat kuat       │ Cukup kuat           │\n└──────────────┴──────────────────┴───────────────────────┘\n```"
  },
  {
    "id": "docker-slide-3",
    "title": "🔍 Kenapa Docker untuk Forensik?",
    "content": "## 🔍 Kenapa Docker untuk Forensik?\n\nDalam dunia investigasi digital, isolasi dan reproduksibilitas sangatlah penting.\n\n| Kebutuhan Forensik | Kenapa Docker |\n|-------------------|---------------|\n| **Reproduksibilitas** | Container = environment IDENTIK di laptop mana pun |\n| **Isolasi** | Analisis di container terpisah, tidak kontaminasi data asli |\n| **Snapshot** | `docker commit` → save image → hash SHA256 |\n| **Portability** | Image bisa dikirim ke penyidik lain dalam 1 file `.tar` |\n| **Cleanup** | Selesai investigasi → `docker rm` → bersih tanpa sisa |\n\nDocker membuat pembuatan lab forensik instan menjadi sangat mudah."
  },
  {
    "id": "docker-slide-4",
    "title": "⚙️ Pre-Flight Check (Lingkungan)",
    "content": "## ⚙️ Pre-Flight Check (Cek Environment)\n\nSebelum mulai, mari pastikan semua alat siap (Jalankan di Terminal/CMD):\n\n```bash\n# 1. Cek Docker sudah terinstall\ndocker --version\n\n# 2. Cek Docker Compose\ndocker compose version\n\n# 3. Cek space disk (minimal sisa 2GB)\ndf -h ~ | tail -1\n\n# 4. Buat folder output tempat menyimpan barang bukti:\n# (Mac/Linux)\nmkdir -p /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/{hot,warm,database,explorasi}\n\n# (Windows - jalankan satu-satu)\nmkdir C:\\Users\\tuankrab\\Desktop\\Temp\\Lab\\docker\\forensic\\hot\n# dll...\n```\n*💡 Tips: Simpan output dari perintah ini sebagai bukti bahwa environment Investigator dalam keadaan bersih sebelum akuisisi.*"
  },
  {
    "id": "docker-lab-1",
    "title": "🧪 LAB 1: docker ps (Melihat Container)",
    "content": "## 🧪 LAB 1: `docker ps` — Melihat Container\n\nPerintah paling dasar — lihat container yang sedang berjalan.\n\n```bash\n# Container yang RUNNING (hidup)\ndocker ps\n\n# Semua container (running + mati + error)\ndocker ps -a\n\n# Nama + status aja (Custom format)\ndocker ps --format \"table {{.Names}}\\t{{.Status}}\\t{{.Ports}}\"\n```\n\n> **💡 Untuk forensik:** `docker ps -a` menunjukkan container yang SUDAH MATI — mungkin pelaku sudah stop container sebelum kamu datang. Jangan tertipu! Selalu cek `ps -a`."
  },
  {
    "id": "docker-lab-2",
    "title": "🧪 LAB 2: docker images (Manajemen Image)",
    "content": "## 🧪 LAB 2: `docker images` — Manajemen Image\n\nImage = template untuk bikin container.\n\n```bash\n# Lihat semua image yang sudah di-download\ndocker images\n\n# Cari image dengan filter\ndocker images | grep mysql\n\n# Hapus image (kalau tidak dipakai)\ndocker rmi alpine:latest\n```\n\n> **💡 Untuk forensik:** Cek image apa saja yang ada — mungkin ada image mencurigakan yang tidak dikenal. `docker images` menunjukkan SEMUA image yang pernah di-download."
  },
  {
    "id": "docker-lab-3",
    "title": "🧪 LAB 3: docker run (Menjalankan Container)",
    "content": "## 🧪 LAB 3: `docker run` — Menjalankan Container\n\nIni perintah paling kompleks — banyak options.\n\n```bash\n# Format dasar: docker run [OPTIONS] IMAGE [COMMAND]\n\n# Interactive + auto-hapus (cocok untuk testing cepat)\ndocker run --rm -it alpine:latest sh\n\n# Background + nama + port (cocok untuk service)\ndocker run -d --name webserver -p 8080:80 nginx:alpine\n```\n\n> **💡 Untuk forensik:** Perhatikan option `--rm` — kalau container dijalankan dengan `--rm`, setelah stop data ILANG TOTAL. Ini teknik anti-forensik!"
  },
  {
    "id": "docker-lab-4",
    "title": "🧪 LAB 4: docker exec (Masuk ke Container)",
    "content": "## 🧪 LAB 4: `docker exec` — Masuk ke Container\n\nJalankan perintah di dalam container yang sudah running.\n\n```bash\n# Interaktif — masuk shell (seperti SSH ke container)\ndocker exec -it bike_shop_mysql bash\n\n# Non-interaktif — langsung execute, dapat output\ndocker exec bike_shop_mysql mysql -u root -proot1234 -e \"SHOW DATABASES;\"\n\n# Cek file system di dalam container\ndocker exec bike_shop_mysql ls -la /var/lib/mysql\n```\n\n> **💡 Untuk forensik:** `docker exec` adalah cara utama untuk mengakses data di dalam container tanpa menghentikannya. Mirip seperti \"remote access\" ke server tersangka."
  },
  {
    "id": "docker-lab-5",
    "title": "🧪 LAB 5: docker logs (Log Container)",
    "content": "## 🧪 LAB 5: `docker logs` — Log Container\n\nSetiap container punya log — mirip `stdout`/`stderr` aplikasi.\n\n```bash\n# 10 baris terakhir dengan timestamp\ndocker logs -t bike_shop_mysql --tail 10\n\n# Streaming live (seperti tail -f)\ndocker logs -f bike_shop_mysql\n\n# Log sejak tanggal tertentu (ISO format)\ndocker logs --since \"2026-07-20T00:00:00\" bike_shop_mysql | head -20\n```\n\n> **💡 Untuk forensik:** Log berisi **IP address** yang connect, **user** yang login, **error** yang terjadi. Cocok untuk deteksi akses tidak sah."
  },
  {
    "id": "docker-lab-6",
    "title": "🧪 LAB 6: docker inspect (Metadata Detail)",
    "content": "## 🧪 LAB 6: `docker inspect` — Metadata Detail\n\nLihat **semua** metadata container — outputnya berupa JSON yang sangat detail.\n\n```bash\n# Full metadata (output JSON panjang)\ndocker inspect bike_shop_mysql\n\n# Environment variable (PALING PENTING!)\ndocker inspect bike_shop_mysql --format '{{range .Config.Env}}{{println .}}{{end}}'\n\n# IP address container\ndocker inspect bike_shop_mysql --format '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}'\n```\n\n> **💡 Untuk forensik:** `--format` sangat powerful. Bisa extract field APAPUN dari JSON. Ini cara termudah untuk mendapatkan password rahasia dan detail jaringan."
  },
  {
    "id": "docker-lab-7",
    "title": "🧪 LAB 7: docker network & volume",
    "content": "## 🧪 LAB 7: `docker network` & `volume`\n\nNetwork menghubungkan container, volume menyimpan datanya.\n\n```bash\n# Lihat siapa terhubung ke network apa\ndocker network inspect bikeshop_default\n\n# Lihat detail volume (path di host)\ndocker volume inspect bike_shop_mysql_data\n\n# Backup volume ke file tar (alpine run mount)\ndocker run --rm -v bike_shop_mysql_data:/source -v /tmp:/backup alpine:latest tar czf /backup/mysql_volume.tar.gz -C /source .\n```\n\n> **💡 Untuk forensik:** Volume adalah **sumber data paling lengkap** (berisi biner mentah). Selalu amankan volume!"
  },
  {
    "id": "docker-lab-8",
    "title": "🧪 LAB 8: Snapshot & Diff (Bukti Nyata)",
    "content": "## 🧪 LAB 8: Snapshot, Diff & Resource\n\n```bash\n# Lacak Perubahan Filesystem (C=Changed, A=Added, D=Deleted)\ndocker diff bike_shop_mysql | head -30\n\n# Bekukan container (Snapshot menjadi image baru)\ndocker commit bike_shop_mysql bikeshop_snapshot\n\n# Export filesystem (jadi file TAR mentah)\ndocker export bike_shop_mysql -o /tmp/mysql_export.tar\n\n# Cek disk space dipakai Docker\ndocker system df\n```\n\n> **💡 Untuk forensik:** Kalau di `docker diff` ada `D /var/log/mysql`, itu artinya file log dihapus — indikasi kuat Anti-Forensik dari pelaku!"
  },
  {
    "id": "docker-slide-5",
    "title": "🚀 FASE 0: Menyalakan Server Target",
    "content": "## 🚀 FASE 0: Menyalakan Server Target\n\nKita akan mensimulasikan server *Bike Shop* berjalan di komputer Anda. Masuk ke folder project target lalu jalankan:\n\n```bash\ncd bikeshop\ndocker compose up -d\n```\n*(Tunggu 1-3 menit untuk proses instalasi sistem e-commerce di background)*\n\n**Verifikasi Server Berjalan:**\n```bash\ndocker ps --format \"table {{.Names}}\\t{{.Status}}\\t{{.Ports}}\"\n```\n\n*Output yang diharapkan:*\n```text\nNAMES               STATUS              PORTS\nbike_shop_mysql     Up (healthy)        :3306->3306/tcp\nbike_shop_api       Up                  :8000->8000/tcp\nbike_shop_frontend  Up                  :3000->3000/tcp\n```"
  },
  {
    "id": "docker-slide-6",
    "title": "🔴 FASE 1: Hot Acquisition (Pengantar)",
    "content": "## 🔴 FASE 1: Hot Acquisition (Akuisisi Panas)\n\n**Hot Acquisition** adalah proses mengakuisisi data SEBELUM container di-stop (sistem masih hidup). Tujuannya untuk mengambil data *Live*.\n\n### 1.1 — Amankan Metadata Dasar Container\nSimpan status container saat ini (Ganti jalur sesuai OS, contoh pakai Mac):\n```bash\ndocker ps -a > /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/hot/container_status.txt\n\ndocker images > /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/hot/docker_images.txt\n\ndocker volume ls > /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/hot/docker_volumes.txt\n```\n\n*Ini adalah bukti awal bahwa container tersebut memang ada dan sedang berjalan di server target.*"
  },
  {
    "id": "docker-slide-7",
    "title": "🔴 FASE 1: Inspect Metadata (Mendalam)",
    "content": "## 🔴 FASE 1: Inspect Container (Metadata Mendalam)\n\nPerintah `docker inspect` akan menarik seluruh *blueprint* container (kapan dibuat, mount path, environment, network).\n\n```bash\ndocker inspect bike_shop_mysql  > /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/hot/inspect_mysql.json\n\ndocker inspect bike_shop_api    > /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/hot/inspect_api.json\n```\n\n*Metadata JSON ini sering menjadi rujukan di pengadilan untuk membuktikan asal-usul container dan tanggal pembuatannya.*"
  },
  {
    "id": "docker-slide-8",
    "title": "🔴 FASE 1: Ekstraksi Environment Variables",
    "content": "## 🔴 FASE 1: Ekstraksi Environment Variables (PALING PENTING!)\n\nBerisi password, secret key, dan konfigurasi sensitif. Ini adalah target utama investigator!\n\n```bash\ndocker inspect bike_shop_mysql --format '{{range .Config.Env}}{{println .}}{{end}}' > /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/hot/env_mysql.txt\n\ndocker inspect bike_shop_api --format '{{range .Config.Env}}{{println .}}{{end}}' > /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/hot/env_api.txt\n```\n\n**Kenapa ini krusial?**\nPassword di environment variable sering dipakai ulang untuk sistem lain (SSH, Email, Admin). Jika container terhapus, env ini hilang permanen! Itulah alasan kita mengekstraknya saat *Hot Acquisition*."
  },
  {
    "id": "docker-slide-9",
    "title": "🔴 FASE 1: Dump Database (Barang Bukti Utama)",
    "content": "## 🔴 FASE 1: Dump Database MySQL (DATA UTAMA)\n\nKita akan menyedot seluruh database dalam 1 file SQL tanpa mematikan aplikasi (menggunakan opsi `--single-transaction`). \n\n```bash\ndocker exec bike_shop_mysql mysqldump -u bsuser -pbs1234 \\\n  --single-transaction --routines --triggers \\\n  bike_shop > /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/database/bike_shop_full.sql\n```\n\n*Catatan:* \n- `-u bsuser -pbs1234` kita dapatkan passwordnya dari file `env_mysql.txt` sebelumnya!\n- `--routines --triggers` memastikan kode otomatisasi (*Stored Procedure*) ikut ter-backup karena sering jadi tempat pelaku menanam backdoor."
  },
  {
    "id": "docker-slide-10",
    "title": "🔴 FASE 1: Live Data Count (Verifikasi Integritas)",
    "content": "## 🔴 FASE 1: Query Live Data Count\n\nKita harus memvalidasi jumlah baris pada data *Live* agar nanti setelah di-restore kita bisa membuktikan bahwa data tidak ada yang berkurang/bertambah (Integritas Bukti).\n\n```bash\ndocker exec bike_shop_mysql mysql -u bsuser -pbs1234 bike_shop -e \"\nSELECT 'Users' AS tabel, COUNT(*) AS jumlah FROM Users\nUNION SELECT 'Products', COUNT(*) FROM Products\nUNION SELECT 'SalesOrders', COUNT(*) FROM SalesOrders\nUNION SELECT 'LoginLogs', COUNT(*) FROM LoginLogs;\n\" > /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/hot/row_counts.txt\n```\n\n*Jika nanti di lab forensik jumlah baris berbeda, berarti proses akuisisi kita cacat atau ada sabotase!*"
  },
  {
    "id": "docker-slide-11",
    "title": "🔴 FASE 1: Log Container (Bukti Aktivitas)",
    "content": "## 🔴 FASE 1: Ekstraksi Log Container\n\nSetiap container menyimpan **log aktivitas** — siapa connect, kapan, dari IP mana. Ini adalah rekaman jejak digital tersangka.\n\n```bash\ndocker logs --tail 1000 --timestamps bike_shop_mysql  > /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/hot/logs_mysql.txt\n\ndocker logs --tail 1000 --timestamps bike_shop_api    > /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/hot/logs_api.txt\n```\n\nOpsi `--timestamps` sangat penting untuk membangun **Timeline Forensik** kronologis."
  },
  {
    "id": "docker-slide-12",
    "title": "🔴 FASE 1: Analisis Log Cepat",
    "content": "## 🔴 FASE 1: Analisis Log & Network Topology\n\nCoba jalankan pencarian aktivitas mencurigakan di Log MySQL Anda:\n\n**Mac/Linux:**\n```bash\ngrep -i \"delete\\|drop\\|truncate\" /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/hot/logs_mysql.txt\n```\n\n### Ekstraksi Peta Jaringan:\nMendeteksi arsitektur jaringan (*Man In The Middle*).\n```bash\n# Cari nama network: docker network ls | grep bike\ndocker network inspect bikeshop_default > /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/hot/network_topology.json\n```"
  },
  {
    "id": "docker-slide-13",
    "title": "🔴 FASE 1: Hash Digital (Chain of Custody)",
    "content": "## 🔴 FASE 1: Hash File (Chain of Custody)\n\nSetiap langkah forensik harus diakhiri dengan menyegel barang bukti menggunakan Hash SHA256. Jika 1 bit saja berubah, Hash akan berbeda total.\n\n**Mac/Linux:**\n```bash\nshasum -a 256 /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/hot/* /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/database/bike_shop_full.sql > /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/hot/hash_hot.txt\n```\n\n*(Di Windows, gunakan `certutil -hashfile [PATH_FILE] SHA256 >> hash_hot.txt`)*\n\n*Selamat! Akuisisi fase Hot telah selesai. Sekarang server siap dihentikan.*"
  },
  {
    "id": "docker-slide-14",
    "title": "🟡 FASE 2: Warm Acquisition (Stop Container)",
    "content": "## 🟡 FASE 2: Warm Acquisition (Stop Container)\n\nSetelah data *Live* aman, saatnya mematikan container untuk mengambil sistem *Filesystem* mentah.\n\n```bash\ndocker compose stop\n```\n*(Server Bike Shop kini offline)*\n\n### Cek Perubahan Filesystem (docker diff)\nLihat file apa saja yang berubah atau dimanipulasi (A=Added, C=Changed, D=Deleted) selama container tadi hidup:\n```bash\ndocker diff bike_shop_mysql  > /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/warm/diff_mysql.txt\ndocker diff bike_shop_api    > /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/warm/diff_api.txt\n```"
  },
  {
    "id": "docker-slide-15",
    "title": "🟡 FASE 2: Export Filesystem",
    "content": "## 🟡 FASE 2: Export Filesystem Container (.tar)\n\nKita akan membungkus seluruh OS dan file sistem dari container menjadi file `.tar`. Ini memungkinkan kita membedah isi server pelaku di mesin lain (Sandbox).\n\n```bash\ndocker export bike_shop_mysql    -o /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/warm/mysql_container.tar\ndocker export bike_shop_api      -o /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/warm/api_container.tar\n```\n\n*Peringatan:* Ukurannya cukup besar (total ~1 GB). Pastikan ruang penyimpanan Investigator mencukupi!"
  },
  {
    "id": "docker-slide-16",
    "title": "🟡 FASE 2: Akuisisi Volume Data Biner",
    "content": "## 🟡 FASE 2: Akuisisi Volume MySQL\n\nVolume berisi data biner mentah yang lebih lengkap daripada dump SQL biasa (termasuk Binary Log dan sisa fragmentasi data). Kita backup dengan bantuan image *Alpine Linux* kecil.\n\n**Mac/Linux:**\n```bash\ndocker run --rm -v bike_shop_mysql_data:/data -v /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/warm:/backup alpine tar czf /backup/mysql_volume.tar.gz -C /data .\n```\n*(Di Windows sesuaikan path `-v C:\\Users\\...`)*"
  },
  {
    "id": "docker-slide-17",
    "title": "🟡 FASE 2: Segel Bukti Mentah (Hash)",
    "content": "## 🟡 FASE 2: Hash Filesystem (Penyegelan Bukti)\n\nKembali, pastikan semua file `.tar` yang kita *export* tadi disegel dengan Hash SHA256.\n\n**Mac/Linux:**\n```bash\nshasum -a 256 /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/warm/*.tar > /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/warm/hash_warm.txt\n```\n\n*Barang bukti kini siap dibawa ke Laboratorium Forensik!*"
  },
  {
    "id": "docker-slide-18",
    "title": "🟢 FASE 3: Eksplorasi & Restore DB",
    "content": "## 🟢 FASE 3: Laboratorium Eksplorasi Data\n\nDi lab, kita **DILARANG KERAS** menggunakan container asli. Kita akan membuat Container Recovery baru yang bersih untuk merestore Database hasil dump.\n\n```bash\n# 1. Buat container MySQL forensik (Bersih & Aman)\ndocker run -d \\\n  --name mysql_forensic \\\n  -e MYSQL_ROOT_PASSWORD=forensic123 \\\n  -p 3307:3306 \\\n  mysql:8.0\n\n# 2. Copy dump ke dalam container\ndocker cp /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/database/bike_shop_full.sql mysql_forensic:/tmp/\n\n# 3. Restore/Import dump ke dalam sistem\ndocker exec -i mysql_forensic mysql -u root -pforensic123 < /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/database/bike_shop_full.sql\n```"
  },
  {
    "id": "docker-slide-19",
    "title": "🟢 FASE 3: Investigasi Database (Query 1)",
    "content": "## 🟢 FASE 3: Investigasi Anomali Database\n\nDatabase sudah siap. Jalankan *query* investigasi ini dari terminal:\n\n**1. Memeriksa jumlah Admin (Adakah eskalasi hak akses?)**\n```bash\ndocker exec mysql_forensic mysql -u root -pforensic123 bike_shop -e \"\nSELECT u.USERNAME, u.EMAIL, r.ROLENAME\nFROM Users u\nJOIN Roles r ON u.ROLEID = r.ROLEID\nWHERE r.ROLENAME = 'Admin';\n\"\n```\n\n**2. Memeriksa 5 Transaksi Mencurigakan (Nilai Tertinggi)**\n```bash\ndocker exec mysql_forensic mysql -u root -pforensic123 bike_shop -e \"\nSELECT SALESORDERID, GROSSAMOUNT, LIFECYCLESTATUS\nFROM SalesOrders\nORDER BY GROSSAMOUNT DESC\nLIMIT 5;\n\"\n```"
  },
  {
    "id": "docker-slide-20",
    "title": "🟢 FASE 3: Investigasi Log Login",
    "content": "## 🟢 FASE 3: Investigasi Log Login\n\nUntuk membuktikan skenario **Insider Threat**, kita perlu mencari anomali di Log Login. (Misalnya: Brute force atau login di luar jam kerja)\n\n**Mencari Login Gagal Terbanyak (Brute Force):**\n```bash\ndocker exec mysql_forensic mysql -u root -pforensic123 bike_shop -e \"\nSELECT u.USERNAME, COUNT(*) AS gagal, MAX(ll.LOGIN_TIME) AS terakhir\nFROM LoginLogs ll\nJOIN Users u ON ll.USERID = u.USERID\nWHERE ll.STATUS = 'FAILED'\nGROUP BY u.USERNAME\nORDER BY gagal DESC;\n\"\n```\n*Jika User Admin memiliki banyak status 'FAILED', kemungkinan akunnya sedang dicoba diretas.*"
  },
  {
    "id": "docker-slide-21",
    "title": "🟢 FASE 3: Eksplorasi Filesystem Tar",
    "content": "## 🟢 FASE 3: Eksplorasi Filesystem Container\n\nAnda tidak perlu mengekstrak file `mysql_container.tar` yang ukurannya 750MB hanya untuk mencari sebuah file konfigurasi. Cukup intip isinya menggunakan *pipe*:\n\n```bash\n# Cari semua konfigurasi MySQL\ntar -tf /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/warm/mysql_container.tar | grep -E \"(my\\.cnf$|\\.conf$)\"\n\n# Cari file log yang disembunyikan\ntar -tf /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/warm/mysql_container.tar | grep \"\\.log$\" | head -10\n```\n\n*Ini adalah teknik cepat dalam digital forensik untuk mencari jejak modifikasi atau injeksi malware.*"
  },
  {
    "id": "docker-slide-22",
    "title": "📋 FASE 4: Pelaporan Forensik",
    "content": "## 📋 FASE 4: Pelaporan & Kesimpulan\n\nLaporan forensik harus bisa dipahami oleh Hakim, Pengacara, dan Manajer IT.\n\n**Elemen Laporan Forensik:**\n1. **Identifikasi Kasus:** Waktu akuisisi, target, investigator.\n2. **Daftar Barang Bukti:** Tabel berisi Hash SHA256 untuk Env, DB Dump, Tar Filesystem.\n3. **Timeline Kronologis:** (Contoh: Jam 02:00 Login Asing -> Jam 02:05 Query Sensitive -> Jam 02:10 Dump DB diekspor pelaku).\n4. **Temuan Bukti:** IP mencurigakan, password env ter-ekspos, akses fiktif.\n5. **Kesimpulan & Rekomendasi:** (Misal: Tutup akses port langsung ke DB, ganti strategi env secret)."
  },
  {
    "id": "docker-slide-23",
    "title": "📋 FASE 4: Segel Keseluruhan (Manifest)",
    "content": "## 📋 FASE 4: Pembuatan Chain of Custody (Manifest)\n\nSebagai langkah akhir, seluruh *Hash* dari Fase 1 dan Fase 2 harus disatukan ke dalam `MANIFEST.txt`. Kemudian `MANIFEST` itu sendiri di-Hash lagi!\n\n```bash\necho \"=== CHAIN OF CUSTODY MANIFEST ===\" > /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/MANIFEST.txt\necho \"Kasus: Akuisisi Docker Bike Shop\" >> /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/MANIFEST.txt\necho \"Investigator: $(whoami)\" >> /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/MANIFEST.txt\necho \"Tanggal: $(date)\" >> /Users/tuankrab/Desktop/Temp/Lab/docker/forensic/MANIFEST.txt\n\n# (Di lapangan, hash all files direkap disini)\n```\n*Manifest ini akan diserahkan dalam bentuk cetak/digital dengan Tanda Tangan Digital (GPG) untuk dibawa ke persidangan.*"
  },
  {
    "id": "docker-slide-24",
    "title": "🚨 Anti-Forensik: Trik Pelaku",
    "content": "## 🚨 Edukasi: Trik Anti-Forensik dari Pelaku\n\nPelaku *fraud* biasanya berusaha menghilangkan jejak (Anti-Forensik).\n\n1. **Pelaku menghapus Container:** `docker rm -f bike_shop_mysql`\n   - *Solusi Investigator:* Cek sisa *Volume* (`docker volume ls`) dan Audit Log Docker Host.\n2. **Pelaku menghapus Log internal:** `rm -rf /var/log/mysql/*`\n   - *Solusi Investigator:* Gunakan `docker diff` untuk melihat file berstatus `D` (Deleted). Atau gunakan `docker logs`.\n3. **Time Stomping (Mengubah Jam Server):** `date -s \"2025-01-01\"`\n   - *Solusi Investigator:* Selalu bandingkan *timestamp* internal log dengan waktu *Host Machine* yang terisolasi."
  },
  {
    "id": "docker-slide-25",
    "title": "🎉 Selamat! Misi Akuisisi Selesai",
    "content": "## 🎉 Misi Analis & Forensik Docker Selesai!\n\nSelamat! Anda telah menguasai proses **Forensik Kontainer (Container Forensics)** secara penuh dari awal hingga akhir.\n\n**Pencapaian Hari Ini:**\n1. ✅ **Eksplorasi Docker** (ps, images, exec, logs, inspect, network)\n2. ✅ **Hot Acquisition** (Live Environment, Metadata, Log, DB Dump)\n3. ✅ **Warm Acquisition** (Container Offline, Filesystem Export, Volume Backup)\n4. ✅ **Forensic Analysis** (Isolasi Restore, SQL Log Auditing)\n5. ✅ **Chain of Custody** (SHA256 File Hashing & Manifest)\n\n*Golden Rule:* Backup & Akuisisi selagi aplikasi masih hidup! Jangan tunggu container dimatikan secara tidak wajar. Selamat Beristirahat!"
  }
]

with open('/Users/tuankrab/Documents/01-Projects/Project/Spesialis/01-Products/Kelas/app/src/data/roleplay-akuisisi-docker.json', 'w') as f:
    json.dump(slides, f, indent=2)

print("Docker slides JSON generated with updated Labs!")
