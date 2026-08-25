import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { listenToSessions } from '../../lib/firestore';
import type { Session } from '../../types';

export default function SessionList() {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = listenToSessions((data) => {
      setSessions(data);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center py-10">
        <svg className="h-6 w-6 animate-spin text-indigo-500" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      </div>
    );
  }

  if (sessions.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-sm text-slate-500">Belum ada kelas yang aktif.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 max-h-[400px] overflow-y-auto pr-1 custom-scrollbar">
      {sessions.map((session) => (
        <div key={session.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors group">
          <div className="flex justify-between items-start mb-1">
            <h3 className="font-semibold text-slate-900 text-sm">{session.title}</h3>
            <span className="text-[9px] font-medium px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-600 uppercase tracking-wider">
              {session.status}
            </span>
          </div>
          <p className="text-xs text-slate-500 mb-3">Trainer: {session.trainerName}</p>
          
          <div className="flex gap-2">
            <button
              onClick={() => navigate(`/join/${session.id}`)}
              className="flex-1 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded-lg text-xs font-semibold transition-colors border border-indigo-100"
            >
              Join Peserta
            </button>
            <button
              onClick={() => navigate(`/trainer/${session.id}`)}
              className="flex-1 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors border border-slate-200"
            >
              Masuk Trainer
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
