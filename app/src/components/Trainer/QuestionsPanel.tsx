import { useState } from 'react';
import type { Question } from '../../types';
import { answerQuestion, escalateQuestion } from '../../lib/firestore';

interface Props {
  questions: Question[];
  sessionId: string;
}

type Filter = 'all' | 'pending' | 'answered';

const STATUS_LEFT_BORDER: Record<string, string> = {
  pending: 'border-l-amber-400',
  answered: 'border-l-emerald-400',
  escalated: 'border-l-red-400',
};

const STATUS_BADGE: Record<string, string> = {
  pending: 'bg-amber-50 text-amber-700 border border-amber-100',
  answered: 'bg-emerald-50 text-emerald-700 border border-emerald-100',
  escalated: 'bg-red-50 text-red-700 border border-red-100',
};

const STATUS_LABEL: Record<string, string> = {
  pending: 'Belum Dijawab',
  answered: 'Dijawab',
  escalated: 'Dieskalasi',
};

export default function QuestionsPanel({ questions, sessionId }: Props) {
  const [filter, setFilter] = useState<Filter>('all');
  const [answeringId, setAnsweringId] = useState<string | null>(null);
  const [answerText, setAnswerText] = useState('');

  const filtered = questions.filter((q) => {
    if (filter === 'all') return true;
    return q.status === filter;
  });

  const pendingCount = questions.filter((q) => q.status === 'pending').length;
  const answeredCount = questions.filter((q) => q.status === 'answered').length;

  const handleAnswer = async (questionId: string) => {
    if (!answerText.trim()) return;
    await answerQuestion(sessionId, questionId, answerText.trim());
    setAnswerText('');
    setAnsweringId(null);
  };

  const handleEscalate = async (questionId: string) => {
    await escalateQuestion(sessionId, questionId);
  };

  const filterConfig: { key: Filter; label: string; count: number }[] = [
    { key: 'all', label: 'Semua', count: questions.length },
    { key: 'pending', label: 'Belum Dijawab', count: pendingCount },
    { key: 'answered', label: 'Dijawab', count: answeredCount },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Pertanyaan</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {pendingCount > 0
                ? `${pendingCount} pertanyaan menunggu jawaban`
                : 'Semua pertanyaan sudah dijawab'}
            </p>
          </div>
          {pendingCount > 0 && (
            <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-100 px-3 py-1.5 rounded-full">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              {pendingCount} menunggu
            </span>
          )}
        </div>

        {/* Filter tabs — pill style */}
        <div className="flex items-center gap-1.5">
          {filterConfig.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full transition-all ${
                filter === f.key
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200 hover:text-slate-700'
              }`}
            >
              {f.label}
              {f.count > 0 && (
                <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                  filter === f.key
                    ? 'bg-white/20 text-white'
                    : f.key === 'pending' && f.count > 0
                    ? 'bg-red-500 text-white'
                    : 'bg-slate-200 text-slate-600'
                }`}>
                  {f.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Questions list */}
      <div className="flex-1 overflow-auto p-6 space-y-3">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-slate-400">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
            <span className="text-sm">
              {filter === 'all'
                ? 'Belum ada pertanyaan'
                : filter === 'pending'
                ? 'Semua pertanyaan sudah dijawab ✓'
                : 'Belum ada pertanyaan yang dijawab'}
            </span>
          </div>
        ) : (
          filtered.map((q) => (
            <div
              key={q.id}
              className={`border-l-4 ${STATUS_LEFT_BORDER[q.status]} bg-white rounded-r-xl border border-l-0 border-slate-100 p-4 shadow-sm hover:shadow-md transition-shadow animate-fade-in`}
            >
              {/* Meta */}
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-xs font-bold text-slate-600 flex-shrink-0">
                    {q.participantName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{q.participantName}</p>
                    <p className="text-[10px] text-slate-400">
                      Kursi {q.seat} &middot;{' '}
                      {q.createdAt ? new Date(q.createdAt).toLocaleTimeString('id-ID') : ''}
                    </p>
                  </div>
                </div>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${STATUS_BADGE[q.status]}`}>
                  {STATUS_LABEL[q.status]}
                </span>
              </div>

              {/* Question text */}
              <p className="text-sm text-slate-700 mb-3 pl-10 leading-relaxed">{q.text}</p>

              {/* Answer display */}
              {q.answer && (
                <div className="ml-10 mb-3 p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                  <p className="text-[10px] uppercase tracking-wider text-emerald-500 font-semibold mb-1">Jawaban</p>
                  <p className="text-sm text-slate-700">{q.answer}</p>
                </div>
              )}

              {/* Actions */}
              {q.status === 'pending' && (
                <div className="ml-10 flex items-center gap-2">
                  {answeringId === q.id ? (
                    <div className="flex-1 flex items-center gap-2">
                      <input
                        type="text"
                        value={answerText}
                        onChange={(e) => setAnswerText(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAnswer(q.id)}
                        placeholder="Ketik jawaban..."
                        className="flex-1 text-sm py-2 px-3 rounded-lg border border-slate-200 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 bg-white transition-all"
                        autoFocus
                      />
                      <button
                        onClick={() => handleAnswer(q.id)}
                        className="px-3 py-2 text-xs font-semibold rounded-lg bg-indigo-500 text-white hover:bg-indigo-600 transition-colors shadow-sm"
                      >
                        Kirim
                      </button>
                      <button
                        onClick={() => { setAnsweringId(null); setAnswerText(''); }}
                        className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
                      >
                        Batal
                      </button>
                    </div>
                  ) : (
                    <>
                      <button
                        onClick={() => setAnsweringId(q.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-500 text-white hover:bg-indigo-600 transition-colors shadow-sm"
                      >
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                        Jawab
                      </button>
                      <button
                        onClick={() => handleEscalate(q.id)}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/></svg>
                        Eskalasi
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
