import { useState } from 'react';
import type { Participant, Session } from '../../types';
import { updateSession, updateChecklist } from '../../lib/firestore';

interface Props {
  participants: Participant[];
  session: Session | null;
  sessionId: string;
}

export default function ChecklistPanel({ participants, session, sessionId }: Props) {
  const [newLabel, setNewLabel] = useState('');
  const [selectedParticipant, setSelectedParticipant] = useState<string | null>(null);

  const items = session?.checklist || [];

  const addItem = async () => {
    if (!newLabel.trim()) return;
    const newItem = {
      id: `item-${Date.now()}`,
      label: newLabel.trim(),
    };
    await updateSession(sessionId, { checklist: [...items, newItem] });
    setNewLabel('');
  };

  const removeItem = async (id: string) => {
    await updateSession(sessionId, { checklist: items.filter((i) => i.id !== id) });
  };

  const toggleForParticipant = async (itemId: string, participantId: string, itemLabel: string) => {
    const participant = participants.find(p => p.id === participantId);
    if (!participant) return;
    
    // Create a copy of their checklist
    let currentChecklist = [...(participant.progress?.checklist || [])];
    const existingIndex = currentChecklist.findIndex(i => i.id === itemId);
    
    if (existingIndex >= 0) {
      currentChecklist[existingIndex].completed = !currentChecklist[existingIndex].completed;
    } else {
      currentChecklist.push({ id: itemId, label: itemLabel, completed: true });
    }
    
    await updateChecklist(sessionId, participantId, currentChecklist, items.length);
  };

  const completionCount = (itemId: string) => {
    const done = participants.filter((p) => {
      const item = p.progress?.checklist?.find(i => i.id === itemId);
      return item?.completed === true;
    }).length;
    return {
      done,
      total: participants.length,
    };
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-100">
        <h2 className="text-base font-semibold text-slate-900">Ceklis</h2>
        <p className="text-xs text-slate-400 mt-0.5">
          {items.length} item · {participants.length} peserta
        </p>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Checklist items */}
        <div className="flex-1 p-6 overflow-auto">
          {/* Add form */}
          <div className="flex items-center gap-2 mb-5">
            <input
              type="text"
              value={newLabel}
              onChange={(e) => setNewLabel(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addItem()}
              placeholder="Tambah item ceklis baru..."
              className="flex-1 text-sm py-2.5 px-4 rounded-xl border border-slate-200 bg-slate-50 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 focus:bg-white transition-all"
            />
            <button
              onClick={addItem}
              className="flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-xl bg-indigo-500 text-white hover:bg-indigo-600 transition-all shadow-sm shadow-indigo-200 hover:shadow-indigo-300 hover:-translate-y-0.5"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14M5 12h14"/></svg>
              Tambah
            </button>
          </div>

          {/* Items */}
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 gap-3 text-slate-300">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
              </svg>
              <p className="text-sm text-slate-400">Belum ada item ceklis</p>
              <p className="text-xs text-slate-300">Ketik di atas untuk menambah item</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {items.map((item) => {
                const { done, total } = completionCount(item.id);
                const pct = total > 0 ? Math.round((done / total) * 100) : 0;
                return (
                  <div
                    key={item.id}
                    className="bg-white rounded-xl border border-slate-100 p-4 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-slate-800">{item.label}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-400 font-medium">{done}/{total}</span>
                        <button
                          onClick={() => removeItem(item.id)}
                          className="w-6 h-6 flex items-center justify-center rounded-full text-slate-300 hover:bg-red-50 hover:text-red-400 transition-colors"
                        >
                          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
                        </button>
                      </div>
                    </div>
                    {/* Progress bar */}
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{
                          width: `${pct}%`,
                          background: pct === 100
                            ? 'linear-gradient(90deg, #22c55e, #16a34a)'
                            : 'linear-gradient(90deg, #6366f1, #8b5cf6)',
                        }}
                      />
                    </div>
                    {pct === 100 && (
                      <p className="text-[10px] text-emerald-500 font-semibold mt-1">✓ Semua selesai!</p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Participant toggle view */}
        <div className="w-72 border-l border-slate-100 bg-slate-50 p-4 overflow-y-auto">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Per Peserta</h3>
          {participants.length === 0 ? (
            <p className="text-xs text-slate-400 text-center mt-8">Belum ada peserta</p>
          ) : (
            <div className="space-y-1.5">
              {participants.map((p) => {
                const doneCount = items.filter((i) => {
                  const check = p.progress?.checklist?.find(c => c.id === i.id);
                  return check?.completed === true;
                }).length;
                const pct = items.length > 0 ? Math.round((doneCount / items.length) * 100) : 0;
                return (
                  <div key={p.id}>
                    <button
                      onClick={() =>
                        setSelectedParticipant(selectedParticipant === p.id ? null : p.id)
                      }
                      className="w-full text-left p-3 bg-white rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/30 transition-all"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-600 flex-shrink-0">
                          {p.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-medium text-slate-800 truncate">{p.name}</span>
                            <span className="text-[10px] text-slate-400 ml-2 flex-shrink-0">{doneCount}/{items.length}</span>
                          </div>
                          <div className="h-1 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{
                                width: `${pct}%`,
                                background: pct === 100
                                  ? '#22c55e'
                                  : 'linear-gradient(90deg, #6366f1, #8b5cf6)',
                              }}
                            />
                          </div>
                        </div>
                      </div>
                    </button>

                    {/* Expanded checklist */}
                    {selectedParticipant === p.id && items.length > 0 && (
                      <div className="mt-1 ml-3 space-y-1 bg-white rounded-xl border border-indigo-100 p-2.5 animate-fade-in">
                        {items.map((item) => {
                          const isCompleted = p.progress?.checklist?.find(c => c.id === item.id)?.completed === true;
                          return (
                            <label
                              key={item.id}
                              className="flex items-center gap-2.5 py-1.5 px-2 rounded-lg hover:bg-slate-50 cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={isCompleted}
                                onChange={() => toggleForParticipant(item.id, p.id, item.label)}
                                className="rounded border-slate-300 text-indigo-500 focus:ring-indigo-400"
                              />
                              <span className={`text-xs ${isCompleted ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                                {item.label}
                              </span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
