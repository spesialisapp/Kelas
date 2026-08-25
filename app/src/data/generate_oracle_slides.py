import json

slides = [
  {
    "id": "oracle-slide-1",
    "title": "📦 Misi: Instalasi Oracle XE + HR Schema",
    "content": "# 📦 Misi: Instalasi Oracle XE + HR Schema\n\nSelamat datang di panduan komprehensif instalasi **Oracle Database**!\n\nPada sesi ini, kita akan menginstall **Oracle XE 21c** beserta **Sample Schema HR** (Human Resources) yang sangat terkenal untuk latihan SQL. Skema ini berisi data karyawan, departemen, *job history*, dan gaji.\n\nPanduan ini mencakup dua platform utama:\n- **macOS** (Menggunakan Docker)\n- **Windows** (Instalasi Native / Langsung)\n\nMari kita siapkan _Environment_ Database kelas dunia!"
  },
  {
    "id": "oracle-slide-2",
    "title": "⚙️ Prasyarat Sistem",
    "content": "## ⚙️ Prasyarat Sistem\n\nSebelum memulai, pastikan komputer Anda memenuhi syarat berikut:\n\n### 🍎 macOS\n- macOS 12+ (Monterey ke atas)\n- **Docker Desktop** sudah terinstall\n- Minimal 8 GB RAM (16 GB ideal)\n- 10 GB *free disk space*\n\n### 🪟 Windows\n- Windows 10 / 11 (64-bit, edisi Pro/Enterprise/Education)\n- Memiliki hak akses *Administrator*\n- Minimal 8 GB RAM (16 GB ideal)\n- 10 GB *free disk space*\n\n*(Pilih jalur instalasi di slide berikutnya sesuai OS Anda)*"
  },
  {
    "id": "oracle-slide-3",
    "title": "🍎 [macOS] Instalasi via Docker",
    "content": "## 🍎 Opsi A: macOS (via Docker)\n\nOracle tidak merilis installer *native* untuk macOS. Solusi terbaik adalah menjalankannya di dalam *Container* Docker.\n\nBuka Terminal dan jalankan Oracle XE 21c menggunakan *image* terpercaya dari `gvenzl/oracle-xe`:\n\n```bash\ndocker run -d \\\n  --name oracle-xe \\\n  -p 1521:1521 \\\n  -p 5500:5500 \\\n  -e ORACLE_PASSWORD=oracle \\\n  -e APP_USER=hr \\\n  -e APP_USER_PASSWORD=hr \\\n  -v oracle-data:/opt/oracle/oradata \\\n  gvenzl/oracle-xe:21.3.0\n```\n\n*(Ini akan mengunduh image ~2GB dan langsung menjalankan server)*"
  },
  {
    "id": "oracle-slide-4",
    "title": "🍎 [macOS] Verifikasi Container",
    "content": "## 🍎 Cek Status Oracle Container\n\nSetelah perintah dijalankan, Oracle butuh waktu 1-3 menit untuk *booting* dan menyiapkan *listener* database.\n\n```bash\n# Cek apakah container sedang berjalan\ndocker ps --filter name=oracle-xe\n\n# Pantau Log booting Oracle\ndocker logs -f oracle-xe\n```\n\nTunggu hingga muncul pesan ini di dalam log:\n```text\n#########################\nDATABASE IS READY TO USE!\n#########################\n```\n*(Tekan Ctrl+C untuk keluar dari pemantauan log)*"
  },
  {
    "id": "oracle-slide-5",
    "title": "🪟 [Windows] Download & Install Native",
    "content": "## 🪟 Opsi B: Windows (Native Installer)\n\nUntuk Windows, instalasi dilakukan secara langsung (Native).\n\n1. **Download Oracle XE 21c**\n   Kunjungi: [oracle.com/database/technologies/xe-downloads.html](https://www.oracle.com/database/technologies/xe-downloads.html)\n   Pilih *Oracle Database 21c Express Edition for Windows x64*.\n2. **Ekstrak & Install**\n   - Ekstrak file `.zip` ke sebuah folder (misal `C:\\oracle_setup`)\n   - Klik kanan `setup.exe` -> **Run as Administrator**\n3. **Wizard Instalasi**\n   - Ikuti langkahnya (*Next, Next*)\n   - Pada bagian **Specify Database Passwords**, masukkan `oracle123` untuk password SYS dan SYSTEM.\n   - Tunggu proses instalasi (sekitar 10-15 menit).\n4. **Selesai!** Klik Finish."
  },
  {
    "id": "oracle-slide-6",
    "title": "🪟 [Windows] Verifikasi Instalasi",
    "content": "## 🪟 Verifikasi Instalasi Windows\n\nMari kita uji apakah Database Engine Oracle sudah menyala dengan menggunakan SQL*Plus (aplikasi terminal bawaan Oracle).\n\nBuka **Command Prompt (Admin)**, lalu ketik:\n\n```cmd\nsqlplus system/oracle123@XE\n```\n\nJika berhasil, Command Prompt Anda akan berubah menjadi *prompt* SQL:\n```sql\nSQL> \n```\n*(Ketik `EXIT;` lalu enter untuk keluar)*"
  },
  {
    "id": "oracle-slide-7",
    "title": "📥 Download Sample Schemas",
    "content": "## 📥 Download Sample Schemas (HR)\n\nMulai Oracle 21c, skema latihan seperti HR tidak lagi disertakan. Kita harus mendownloadnya dari GitHub resmi Oracle.\n\nBuka Terminal (Mac) atau Command Prompt (Windows):\n\n```bash\n# Gunakan versi v21.1 yang cocok dengan Oracle XE 21c\ngit clone --branch v21.1 https://github.com/oracle-samples/db-sample-schemas.git\n\ncd db-sample-schemas\n```\n\n*Folder `db-sample-schemas` ini berisi skrip SQL untuk membuat tabel, memasukkan data, dan mengatur relasi khusus untuk departemen HR.*"
  },
  {
    "id": "oracle-slide-8",
    "title": "🛠️ Patching Script (Penting!)",
    "content": "## 🛠️ Patching Script Sample Schemas\n\nSkrip instalasi dari GitHub menggunakan *placeholder* path (`__SUB__CWD__`) yang harus kita ganti dengan path *folder* asli di komputer kita agar tidak terjadi *error* saat eksekusi.\n\n**🍎 Mac/Linux (Jalankan di dalam folder db-sample-schemas):**\n```bash\nfind . -type f -name \"*.sql\" -exec sed -i '' 's|__SUB__CWD__|'\"$(pwd)\"'|g' {} +\nfind . -type f -name \"*.dat\" -exec sed -i '' 's|__SUB__CWD__|'\"$(pwd)\"'|g' {} +\n```\n*(Untuk Linux biasa hapus tanda `''` setelah `-i`)*\n\n**🪟 Windows (Jalankan di PowerShell Admin):**\n```powershell\n$cwd = (Get-Location).Path -replace '\\\\', '/'\nGet-ChildItem -Recurse -Filter *.sql | ForEach-Object {\n    (Get-Content $_.FullName) -replace '__SUB__CWD__', $cwd | Set-Content $_.FullName\n}\n# Lakukan hal yang sama untuk filter *.dat\n```"
  },
  {
    "id": "oracle-slide-9",
    "title": "🍎 [macOS] Instalasi Skema HR",
    "content": "## 🍎 Instalasi HR Schema (via Docker)\n\nKarena Oracle kita ada di dalam container, kita harus memasukkan skrip tersebut ke dalam container terlebih dahulu.\n\n```bash\n# 1. Copy folder skrip ke dalam container\ndocker cp \"$(pwd)/human_resources\" oracle-xe:/opt/oracle/scripts/\n\n# 2. Masuk ke SQL*Plus sebagai user tertinggi (SYSDBA)\ndocker exec -it oracle-xe sqlplus sys/oracle@XE as sysdba\n```\n\n**Di dalam prompt SQL> jalankan:**\n```sql\nALTER SESSION SET CONTAINER = XEPDB1;\n\n-- Eksekusi skrip utama\n@/opt/oracle/scripts/human_resources/hr_main.sql hr USERS TEMP oracle /opt/oracle/scripts/log/\n```"
  },
  {
    "id": "oracle-slide-10",
    "title": "🪟 [Windows] Instalasi Skema HR",
    "content": "## 🪟 Instalasi HR Schema (Native)\n\nPastikan CMD Anda berada di dalam direktori `db-sample-schemas/human_resources`.\n\n```cmd\n:: Masuk ke SQL*Plus sebagai SYSDBA\nsqlplus sys/oracle123@XE as sysdba\n```\n\n**Di dalam prompt SQL> jalankan:**\n```sql\n-- Arahkan ke Pluggable Database (PDB) default Oracle XE 21c\nALTER SESSION SET CONTAINER = XEPDB1;\n\n-- Eksekusi skrip instalasi HR\n-- Pastikan path parameter log di belakang disesuaikan & pakai backslash\n@hr_main.sql hr USERS TEMP oracle123 C:\\oracle_setup\\db-sample-schemas\\log\\\n```"
  },
  {
    "id": "oracle-slide-11",
    "title": "✅ Verifikasi Instalasi HR",
    "content": "## ✅ Verifikasi Instalasi HR Schema\n\nSetelah skrip `hr_main.sql` selesai, Anda akan otomatis *login* sebagai user **HR**. Mari kita cek apakah tabelnya sudah terbuat dengan query berikut:\n\n```sql\nSELECT table_name FROM user_tables ORDER BY table_name;\n```\n\n**Output yang Diharapkan:**\n```text\nTABLE_NAME\n------------------------------\nCOUNTRIES\nDEPARTMENTS\nEMPLOYEES\nJOBS\nJOB_HISTORY\nLOCATIONS\nREGIONS\n```\n\n*Jika tabel-tabel ini muncul, instalasi Schema HR Anda BERHASIL! Ketik `EXIT;` untuk keluar dari SQL\\*Plus.*"
  },
  {
    "id": "oracle-slide-12",
    "title": "🔌 Koneksi Menggunakan DBeaver",
    "content": "## 🔌 Koneksi GUI Menggunakan DBeaver\n\nMenulis SQL panjang di terminal tidak nyaman. Mari gunakan **DBeaver** (GUI Database Universal).\n\n1. Buka aplikasi DBeaver.\n2. Buat koneksi baru (*New Database Connection*) dan pilih **Oracle**.\n3. Isi parameter koneksi:\n   - **Host:** `localhost`\n   - **Port:** `1521`\n   - **Service Name:** `XE` (Atau pilih opsi SID: `XE`)\n   - **Username:** `hr`\n   - **Password:** `hr`\n4. Klik **Test Connection**.\n   *(Jika DBeaver meminta mengunduh Driver Oracle JDBC, klik Download/Accept).* \n5. Klik **Finish**."
  },
  {
    "id": "oracle-slide-13",
    "title": "🔍 Eksplorasi Data HR",
    "content": "## 🔍 Eksplorasi Data Karyawan (HR)\n\nBuka SQL Editor di DBeaver dan coba jalankan *query* keren ini:\n\n**Tampilkan semua karyawan dengan nama departemen & job:**\n```sql\nSELECT\n    e.employee_id,\n    e.first_name || ' ' || e.last_name AS full_name,\n    d.department_name,\n    j.job_title,\n    e.salary\nFROM employees e\nJOIN departments d ON e.department_id = d.department_id\nJOIN jobs j ON e.job_id = j.job_id\nORDER BY e.salary DESC\nFETCH FIRST 10 ROWS ONLY;\n```"
  },
  {
    "id": "oracle-slide-14",
    "title": "🚑 Troubleshooting Umum",
    "content": "## 🚑 Troubleshooting Umum\n\n**Q: \"ORA-12514: TNS listener does not currently know of service\"**\n*A: Service name salah. Pastikan menggunakan `XE` sebagai SID/Service Name.*\n\n**Q: \"ORA-65002: pluggable database not open\"**\n*A: Oracle XE menggunakan arsitektur Pluggable. Buka PDB manual dengan:*\n```sql\nALTER PLUGGABLE DATABASE XEPDB1 OPEN;\nALTER SESSION SET CONTAINER = XEPDB1;\n```\n\n**Q: Mac saya sangat lambat saat jalankan Docker Oracle?**\n*A: Buka setting Docker Desktop -> Resources -> naikkan Memory Allocation ke minimal 4 GB (atau 6 GB). Oracle sangat rakus memori.*\n\n**Q: Ingin reset (menghapus) HR schema?**\n*A: Login sebagai `SYSDBA` lalu eksekusi `DROP USER HR CASCADE;` dan ulangi instalasi skrip `hr_main.sql`.*"
  },
  {
    "id": "oracle-slide-15",
    "title": "🎉 Selamat! Lingkungan Siap",
    "content": "## 🎉 Misi Selesai!\n\nSelamat! Anda kini memiliki **Oracle Database 21c Express Edition** yang terinstal sempurna secara lokal beserta skema standar industri **HR (Human Resources)**.\n\nDatabase ini akan menjadi laboratorium personal Anda untuk berlatih:\n- SQL Tingkat Lanjut (*Subqueries, Joins, Window Functions*)\n- PL/SQL (*Stored Procedures, Functions, Triggers*)\n- Manajemen Database Oracle Dasar\n\n*Silakan bereksperimen, jangan takut merusak data karena Anda kini tahu cara mereset ulang!*"
  }
]

with open('/Users/tuankrab/Documents/01-Projects/Project/Spesialis/01-Products/Kelas/app/src/data/roleplay-oracle.json', 'w') as f:
    json.dump(slides, f, indent=2)

print("Oracle slides JSON generated!")
