export interface LabQuestion {
  id: string;
  mission: string;
  text: string;
  options: {
    id: string;
    text: string;
  }[];
  correctOptionId: string;
}

export const LAB_QUESTIONS: LabQuestion[] = [
  {
    id: 'forensik_q1',
    mission: 'Ujian Forensik Basis Data',
    text: 'Berdasarkan perbandingan ketiga sumber data (CSV, Host, dan Docker), apakah terdapat transaksi yang disembunyikan/tidak dilaporkan?',
    options: [
      { id: 'a', text: 'Tidak, seluruh data dari ketiga sumber identik (1.000 invoice).' },
      { id: 'b', text: 'Ya, terdapat 1.000 invoice yang disembunyikan.' },
      { id: 'c', text: 'Ya, terdapat 2.000 invoice yang disembunyikan.' },
      { id: 'd', text: 'Ya, terdapat 3.000 invoice yang disembunyikan.' },
    ],
    correctOptionId: 'c',
  },
  {
    id: 'forensik_q2',
    mission: 'Ujian Forensik Basis Data',
    text: 'Berapa total Peredaran Usaha (Omzet) yang sebenarnya terjadi di perusahaan ini?',
    options: [
      { id: 'a', text: 'Rp 4.000.000.000' },
      { id: 'b', text: 'Rp 9.478.955.000' },
      { id: 'c', text: 'Rp 10.521.640.050' },
      { id: 'd', text: 'Rp 15.780.897.750' },
    ],
    correctOptionId: 'd',
  },
  {
    id: 'forensik_q3',
    mission: 'Ujian Forensik Basis Data',
    text: 'Berapa total nilai PPN keluaran yang berpotensi tidak disetorkan ke kas negara akibat transaksi yang disembunyikan?',
    options: [
      { id: 'a', text: 'Rp 1.042.685.050' },
      { id: 'b', text: 'Rp 4.000.000.000' },
      { id: 'c', text: 'Rp 9.478.955.000' },
      { id: 'd', text: 'Rp 10.521.640.050' },
    ],
    correctOptionId: 'a',
  },
  {
    id: 'forensik_q4',
    mission: 'Ujian Forensik Basis Data',
    text: 'Siapakah nama customer (pelanggan) dengan total nilai transaksi tidak dilaporkan yang paling besar?',
    options: [
      { id: 'a', text: 'PT Gemilang Karya' },
      { id: 'b', text: 'CV Tau Marine' },
      { id: 'c', text: 'UD Mandiri Jaya' },
      { id: 'd', text: 'CV Perkasa Mandiri' },
    ],
    correctOptionId: 'd',
  },
  {
    id: 'forensik_q5',
    mission: 'Ujian Forensik Basis Data',
    text: 'Berdasarkan sebaran/distribusi bulanan transaksi yang disembunyikan, pelanggaran ini dikategorikan sebagai apa?',
    options: [
      { id: 'a', text: 'Kealpaan (Pasal 38 UU KUP) karena transaksi terlewat tidak disengaja.' },
      { id: 'b', text: 'Kesengajaan (Pasal 39 UU KUP) karena polanya sistematis dan merata di seluruh bulan.' },
      { id: 'c', text: 'Kesalahan Sistem Administrasi karena error pada server Docker.' },
      { id: 'd', text: 'Tidak ada pelanggaran perpajakan yang terjadi.' },
    ],
    correctOptionId: 'b',
  }
];
