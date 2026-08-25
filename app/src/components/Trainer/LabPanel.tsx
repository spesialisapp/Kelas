import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { listenToLabSubmissions, toggleLabStatus, deleteLabSubmission } from '../../lib/firestore';
import type { LabSubmission, Session } from '../../types';
import MarkdownSlide from '../Shared/MarkdownSlide';
import soalLabMd from '../../data/soal-lab.md?raw';
import soalPesertaMd from '../../data/soal-peserta.md?raw';
import { LAB_QUESTIONS } from '../../data/labQuestions';

interface Props {
  sessionId: string;
  session: Session;
}

export default function LabPanel({ sessionId, session }: Props) {
  const [submissions, setSubmissions] = useState<LabSubmission[]>([]);
  const [printMode, setPrintMode] = useState<'soal' | 'kunci' | null>(null);

  const handleExportPDF = (mode: 'soal' | 'kunci') => {
    setPrintMode(mode);
    setTimeout(() => {
      window.print();
      setPrintMode(null);
    }, 100);
  };

  const handleToggleLab = async () => {
    await toggleLabStatus(sessionId, !session.labActive);
  };

  useEffect(() => {
    const unsubscribe = listenToLabSubmissions(sessionId, (data) => {
      const sorted = [...data].sort((a, b) => b.submittedAt.getTime() - a.submittedAt.getTime());
      setSubmissions(sorted);
    });
    return () => unsubscribe();
  }, [sessionId]);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[calc(100vh-180px)]">
      {/* Header dengan Toggle dan Export */}
      <div className="flex items-center justify-between p-6 border-b border-slate-200 bg-slate-50">
        <div className="flex items-center gap-4">
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" className="sr-only peer" checked={session.labActive} onChange={handleToggleLab} />
            <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
            <span className="ml-3 text-sm font-medium text-slate-700">Lab Ujian Aktif (Terlihat oleh peserta)</span>
          </label>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={() => handleExportPDF('soal')}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg shadow-sm hover:bg-slate-50 transition-colors flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            PDF Soal (Peserta)
          </button>
          <button
            onClick={() => handleExportPDF('kunci')}
            className="px-4 py-2 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-lg shadow-sm hover:bg-indigo-100 transition-colors flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
            PDF Soal + Kunci
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        
        {/* Referensi Kunci Jawaban */}
        <details className="mb-6 bg-indigo-50 border border-indigo-100 rounded-xl overflow-hidden group">
          <summary className="px-5 py-3 cursor-pointer font-semibold text-indigo-800 flex items-center justify-between hover:bg-indigo-100/50 transition-colors">
            <span>Lihat Referensi Soal & Kunci Jawaban (Khusus Trainer)</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transform transition-transform group-open:rotate-180"><polyline points="6 9 12 15 18 9"></polyline></svg>
          </summary>
          <div className="p-5 bg-white border-t border-indigo-100 h-[60vh] overflow-y-auto">
            <div className="prose prose-sm prose-slate max-w-none prose-headings:font-bold prose-a:text-indigo-600 prose-pre:bg-slate-900 prose-pre:text-slate-50">
              <MarkdownSlide content={soalLabMd} />
            </div>
            
            {/* Render Pilihan Ganda untuk Referensi */}
            <div className="mt-10 pt-8 border-t-2 border-dashed border-slate-200">
              <h2 className="text-xl font-bold text-slate-800 mb-6">Pertanyaan Pilihan Ganda (Kunci Jawaban)</h2>
              <div className="space-y-8">
                {Array.from(new Set(LAB_QUESTIONS.map(q => q.mission))).map(mission => (
                  <div key={mission} className="space-y-4">
                    <h3 className="font-bold text-slate-700 border-b pb-2">{mission}</h3>
                    <div className="space-y-6">
                      {LAB_QUESTIONS.filter(q => q.mission === mission).map((q, idx) => (
                        <div key={q.id} className="pl-4 border-l-4 border-indigo-200">
                          <p className="font-semibold text-slate-900 mb-2 text-sm">{idx + 1}. {q.text}</p>
                          <ul className="space-y-2">
                            {q.options.map(opt => {
                              const isCorrect = opt.id === q.correctOptionId;
                              if (isCorrect) {
                                return (
                                  <li key={opt.id} className="flex items-center gap-2 text-green-800 font-bold bg-green-50/80 p-2 rounded-lg border border-green-200 text-sm">
                                    <span className="w-5 h-5 flex items-center justify-center bg-green-600 text-white rounded-full text-[10px]">{opt.id.toUpperCase()}</span>
                                    {opt.text}
                                    <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                                  </li>
                                );
                              }
                              return (
                                <li key={opt.id} className="flex items-center gap-2 text-slate-500 p-2 text-sm">
                                  <span className="w-5 h-5 flex items-center justify-center rounded-full text-[10px] border border-slate-300">{opt.id.toUpperCase()}</span>
                                  {opt.text}
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </details>
        {submissions.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mb-4 opacity-50"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="15" y2="15"/></svg>
            <p>Belum ada peserta yang mengumpulkan lab.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {submissions.map((sub, index) => (
              <div key={sub.participantId} className="flex flex-col p-4 bg-white border border-slate-100 rounded-xl hover:shadow-md transition-shadow gap-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500">
                      #{index + 1}
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-800">{sub.participantName}</h3>
                      <p className="text-xs text-slate-400">Dikumpulkan: {sub.submittedAt.toLocaleTimeString('id-ID')} WIB</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      if (window.confirm(`Hapus hasil lab untuk ${sub.participantName}? Mereka harus upload ulang.`)) {
                        deleteLabSubmission(sessionId, sub.participantId);
                      }
                    }}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                    title="Hapus Submission"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                  </button>
                </div>
                
                {/* Render Jawaban Pilihan Ganda */}
                {sub.answers && Object.keys(sub.answers).length > 0 && (() => {
                  let correct = 0;
                  LAB_QUESTIONS.forEach(q => {
                    if (sub.answers![q.id] === q.correctOptionId) {
                      correct++;
                    }
                  });
                  const total = LAB_QUESTIONS.length;
                  const wrong = total - correct;
                  const score = Math.round((correct / total) * 100);

                  return (
                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-200 mt-2">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-200">
                        <div className="text-[10px] uppercase font-bold text-slate-400">Jawaban Kuis Teknis</div>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-semibold text-green-700 bg-green-100 px-2.5 py-1 rounded-md border border-green-200 shadow-sm flex items-center gap-1">
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                              Benar: {correct}
                            </span>
                            <span className="text-xs font-semibold text-red-700 bg-red-100 px-2.5 py-1 rounded-md border border-red-200 shadow-sm flex items-center gap-1">
                              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                              Salah: {wrong}
                            </span>
                          </div>
                          <div className="text-sm font-black text-indigo-700 bg-indigo-100 px-3 py-1 rounded-md border border-indigo-200 shadow-sm">
                            Skor: {score} <span className="text-[10px] font-semibold text-indigo-500">/ 100</span>
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {LAB_QUESTIONS.map((q, qIdx) => {
                        const ansId = sub.answers![q.id];
                        const ansText = q.options.find(o => o.id === ansId)?.text || 'Tidak dijawab';
                        const isCorrect = ansId === q.correctOptionId;
                        const correctAnsText = q.options.find(o => o.id === q.correctOptionId)?.text;
                        
                        return (
                          <div key={q.id} className={`p-3 rounded-lg border flex gap-2 items-start shadow-sm transition-colors ${isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                            <span className={`text-xs font-bold mt-0.5 ${isCorrect ? 'text-green-600' : 'text-red-500'}`}>{qIdx + 1}.</span>
                            <div className="flex-1">
                              <p className="text-[11px] text-slate-700 font-medium leading-tight mb-2">
                                <span className="font-bold opacity-75">[{q.mission}]</span> {q.text}
                              </p>
                              <div className="flex flex-col gap-1">
                                <p className={`text-[11px] font-semibold flex items-center gap-1 ${isCorrect ? 'text-green-700' : 'text-red-600'}`}>
                                  {isCorrect ? (
                                    <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>
                                  ) : (
                                    <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
                                  )}
                                  Jawab: {ansText}
                                </p>
                                {!isCorrect && (
                                  <p className="text-[11px] text-slate-500 font-medium flex items-center gap-1 mt-0.5">
                                    <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    Kunci: {correctAnsText}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  );
                })()}
                
                {sub.files && sub.files.length > 0 && (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2 mt-1">
                    {sub.files.map((file, i) => (
                    <a
                      key={i}
                      href={file.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 hover:bg-indigo-50 hover:border-indigo-200 transition-colors group"
                      title="Unduh file"
                    >
                      <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center flex-shrink-0 group-hover:bg-white">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                      </div>
                      <div className="truncate flex-1">
                        <div className="text-xs font-medium text-slate-700 truncate">{file.name}</div>
                        <div className="text-[10px] text-slate-400 uppercase">{file.type}</div>
                      </div>
                    </a>
                  ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Hidden Print Area rendered via Portal to escape overflow constraints */}
      {printMode && createPortal(
        <div id="print-area" className="bg-white min-h-screen text-slate-900 p-8 sm:p-12 absolute inset-0 z-50">
          <div className="max-w-4xl mx-auto">
            <div className="mb-8 pb-4 border-b-2 border-slate-200">
              <h1 className="text-3xl font-bold text-slate-900 mb-2">
                {printMode === 'kunci' ? 'Soal Lab & Kunci Jawaban (Trainer)' : 'Soal Ujian Lab (Peserta)'}
              </h1>
              <p className="text-slate-500">Materi Pelatihan Teknis Forensik Digital</p>
            </div>
            <div className="prose prose-slate max-w-none prose-headings:font-bold prose-a:text-indigo-600 prose-pre:bg-slate-900 prose-pre:text-slate-50">
              <MarkdownSlide content={printMode === 'kunci' ? soalLabMd : soalPesertaMd} />
            </div>
            
            {/* Render Pilihan Ganda untuk Cetak */}
            <div className="mt-12 pt-8 border-t-2 border-slate-200 break-before-page">
              <h2 className="text-2xl font-bold text-slate-900 mb-8">Pertanyaan Pilihan Ganda</h2>
              <div className="space-y-8">
                {Array.from(new Set(LAB_QUESTIONS.map(q => q.mission))).map(mission => (
                  <div key={mission} className="space-y-4">
                    <h3 className="font-bold text-lg text-slate-800 border-b pb-2">{mission}</h3>
                    <div className="space-y-6">
                      {LAB_QUESTIONS.filter(q => q.mission === mission).map((q, idx) => (
                        <div key={q.id} className="pl-4 border-l-4 border-slate-300">
                          <p className="font-semibold text-slate-900 mb-3">{idx + 1}. {q.text}</p>
                          <ul className="space-y-2">
                            {q.options.map(opt => {
                              const isCorrect = opt.id === q.correctOptionId;
                              if (printMode === 'kunci' && isCorrect) {
                                return (
                                  <li key={opt.id} className="flex items-center gap-2 text-green-700 font-bold bg-green-50 p-2 rounded-lg border border-green-200">
                                    <span className="w-5 h-5 flex items-center justify-center bg-green-600 text-white rounded-full text-[10px] shrink-0">{opt.id.toUpperCase()}</span>
                                    <span>{opt.text}</span>
                                    <svg className="w-4 h-4 ml-1 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                                  </li>
                                );
                              }
                              return (
                                <li key={opt.id} className="flex items-start gap-2 text-slate-700 p-2">
                                  <span className="w-5 h-5 mt-0.5 flex items-center justify-center rounded-full text-[10px] border border-slate-400 shrink-0">{opt.id.toUpperCase()}</span>
                                  <span>{opt.text}</span>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
