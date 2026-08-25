export interface QuizQuestion {
  id: string;
  topic: string;
  text: string;
  options: {
    id: string;
    text: string;
  }[];
  correctOptionId: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1_docker',
    topic: 'Docker',
    text: 'Apa fungsi utama dari Dockerfile?',
    options: [
      { id: 'a', text: 'Menulis query database' },
      { id: 'b', text: 'Membuat instruksi untuk membangun Docker Image' },
      { id: 'c', text: 'Mengatur jaringan internet secara otomatis' },
      { id: 'd', text: 'Membuka terminal dalam sistem operasi' },
    ],
    correctOptionId: 'b',
  },
  {
    id: 'q2_sql',
    topic: 'SQL',
    text: 'Perintah SQL apa yang digunakan untuk mengambil data dari suatu tabel?',
    options: [
      { id: 'a', text: 'EXTRACT' },
      { id: 'b', text: 'PULL' },
      { id: 'c', text: 'SELECT' },
      { id: 'd', text: 'GET' },
    ],
    correctOptionId: 'c',
  },
  {
    id: 'q3_forensic',
    topic: 'Forensik Digital',
    text: 'Dalam forensik basis data, apa yang biasanya dicari dalam file log (misal: .ldf pada SQL Server atau .ib_logfile pada MySQL)?',
    options: [
      { id: 'a', text: 'Password pengguna dalam format plain-text' },
      { id: 'b', text: 'Rekam jejak transaksi dan modifikasi data' },
      { id: 'c', text: 'Desain antarmuka aplikasi' },
      { id: 'd', text: 'Kode sumber (source code) aplikasi web' },
    ],
    correctOptionId: 'b',
  },
  {
    id: 'q4_docker',
    topic: 'Docker',
    text: 'Jika Anda ingin meneruskan lalu lintas dari port 8080 di mesin host (laptop Anda) ke port 80 di dalam container, argumen apa yang digunakan pada perintah `docker run`?',
    options: [
      { id: 'a', text: '-p 8080:80' },
      { id: 'b', text: '-p 80:8080' },
      { id: 'c', text: '-port 8080-80' },
      { id: 'd', text: '-forward 8080' },
    ],
    correctOptionId: 'a',
  },
  {
    id: 'q5_sql',
    topic: 'SQL',
    text: 'Apa kegunaan utama dari klausa `JOIN` dalam SQL?',
    options: [
      { id: 'a', text: 'Menggabungkan dua baris data menjadi satu baris' },
      { id: 'b', text: 'Menggabungkan kolom dari dua atau lebih tabel berdasarkan kolom yang saling berelasi' },
      { id: 'c', text: 'Menghapus data ganda di dalam tabel' },
      { id: 'd', text: 'Menambahkan tabel baru ke dalam database' },
    ],
    correctOptionId: 'b',
  },
];
