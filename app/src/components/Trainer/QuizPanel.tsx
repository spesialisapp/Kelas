import { useState, useEffect } from 'react';
import { listenToQuizResponses, toggleQuizStatus, deleteQuizResponse } from '../../lib/firestore';
import type { QuizResponse, Session } from '../../types';

interface Props {
  sessionId: string;
  session: Session;
}

export default function QuizPanel({ sessionId, session }: Props) {
  const [responses, setResponses] = useState<QuizResponse[]>([]);

  useEffect(() => {
    const unsubscribe = listenToQuizResponses(sessionId, (data) => {
      // sort by score descending, then by submittedAt
      const sorted = [...data].sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return a.submittedAt.getTime() - b.submittedAt.getTime();
      });
      setResponses(sorted);
    });
    return () => unsubscribe();
  }, [sessionId]);

  const averageScore = responses.length > 0 
    ? Math.round(responses.reduce((acc, r) => acc + r.score, 0) / responses.length)
    : 0;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[calc(100vh-180px)]">
      <div className="p-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Hasil Kuis Pemahaman</h2>
          <p className="text-xs text-slate-500 mt-1">Mengukur knowledge gap dasar terkait SQL, Docker, dan Forensik</p>
          <div className="mt-3 flex items-center gap-3">
            <button
              onClick={() => toggleQuizStatus(sessionId, !session.quizActive)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                session.quizActive ? 'bg-indigo-500' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  session.quizActive ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <span className="text-sm font-medium text-slate-600">
              {session.quizActive ? 'Kuis Aktif (Terlihat oleh peserta)' : 'Kuis Disembunyikan'}
            </span>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 text-center shadow-sm">
            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Total Responden</div>
            <div className="text-xl font-black text-indigo-600">{responses.length}</div>
          </div>
          <div className="bg-white px-4 py-2 rounded-xl border border-slate-200 text-center shadow-sm">
            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Rata-rata Skor</div>
            <div className="text-xl font-black text-emerald-600">{averageScore}/5</div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        {responses.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-400">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="mb-4 opacity-50"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M16 13H8"/><path d="M16 17H8"/><path d="M10 9H8"/></svg>
            <p>Belum ada peserta yang mensubmit kuis.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {responses.map((response, index) => (
              <div key={response.participantId} className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-xl hover:shadow-md transition-shadow">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500">
                    #{index + 1}
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-800">{response.participantName}</h3>
                    <p className="text-xs text-slate-400">Disubmit: {response.submittedAt.toLocaleTimeString('id-ID')} WIB</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-sm font-bold text-slate-700">Skor: {response.score} / {response.total}</div>
                    <div className="text-xs text-slate-400">Benar {Math.round((response.score / response.total) * 100)}%</div>
                  </div>
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg ${
                    response.score >= 4 ? 'bg-emerald-100 text-emerald-600' :
                    response.score >= 3 ? 'bg-amber-100 text-amber-600' :
                    'bg-red-100 text-red-600'
                  }`}>
                    {response.score}
                  </div>
                  <button
                    onClick={() => {
                      if (window.confirm(`Hapus hasil kuis untuk ${response.participantName}? Mereka harus mengisi ulang.`)) {
                        deleteQuizResponse(sessionId, response.participantId);
                      }
                    }}
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors ml-2"
                    title="Hapus Hasil"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
