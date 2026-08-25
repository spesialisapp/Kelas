import { useState } from 'react';
import { updateParticipantSeat, deleteParticipant } from '../../lib/firestore';
import type { Session, Participant, RosterEntry } from '../../types';

interface Props {
  session: Session;
  sessionId: string;
  participants: Participant[];
}

const ROWS = 4;
const COLS = 8;
const ROW_LABELS = ['A', 'B', 'C', 'D'];

function getSeatStatus(participant?: Participant): 'green' | 'yellow' | 'red' | 'gray' {
  if (!participant) return 'gray';
  if (participant.status === 'active') return 'green';
  if (participant.status === 'idle') return 'yellow';
  return 'red';
}

const STATUS_COLORS: Record<string, string> = {
  green: '#22c55e', yellow: '#eab308', red: '#ef4444', gray: '#cbd5e1',
};
const STATUS_LABELS: Record<string, string> = {
  green: 'Aktif', yellow: 'Idle', red: 'Perlu Bantuan', gray: 'Kosong',
};
const STATUS_CARD_BG: Record<string, string> = {
  green: 'border-emerald-300 bg-emerald-50',
  yellow: 'border-amber-300 bg-amber-50',
  red: 'border-red-300 bg-red-50',
  gray: 'border-slate-200 bg-white',
};

export default function SeatMapPanel({ session, sessionId, participants }: Props) {
  const [selectedSeat, setSelectedSeat] = useState<Participant | null>(null);
  const [assigningSeat, setAssigningSeat] = useState<string | null>(null);
  const [assignSearch, setAssignSearch] = useState('');
  const [hoveredLabel, setHoveredLabel] = useState<string | null>(null);
  const [movingParticipant, setMovingParticipant] = useState<Participant | null>(null);
  const [isUpdatingSeat, setIsUpdatingSeat] = useState(false);

  const roster: RosterEntry[] = session.roster || [];

  const getParticipant = (label: string) => participants.find((p) => p.seat === label);

  // Match participant name to roster entry
  const getRosterEntry = (participant: Participant): RosterEntry | undefined => {
    if (!participant) return undefined;
    return roster.find((r) => {
      const pName = participant.name.toLowerCase().trim();
      const rName = r.nama.toLowerCase().trim();
      return pName === rName || pName.includes(rName) || rName.includes(pName);
    });
  };

  const activeCount = participants.filter((p) => p.status === 'active').length;
  const needsHelpCount = participants.filter((p) => p.status === 'needs_help').length;

  const filteredRoster = roster.filter((r) =>
    r.nama.toLowerCase().includes(assignSearch.toLowerCase())
  );

  // Seat grid
  const seatGrid: string[][] = [];
  for (let r = 0; r < ROWS; r++) {
    const row: string[] = [];
    for (let c = 0; c < COLS; c++) {
      row.push(`${ROW_LABELS[r]}${c + 1}`);
    }
    seatGrid.push(row);
  }

  const hoveredParticipant = hoveredLabel ? getParticipant(hoveredLabel) : null;
  const hoveredRoster = hoveredParticipant ? getRosterEntry(hoveredParticipant) : null;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-100">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Peta Kelas</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {participants.length} peserta · {roster.length} terdaftar · {ROWS * COLS} kursi
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />{activeCount} aktif
            </span>
            {needsHelpCount > 0 && (
              <span className="flex items-center gap-1.5 text-xs font-medium text-red-600 bg-red-50 border border-red-100 px-2.5 py-1 rounded-full animate-live-pulse">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500" />{needsHelpCount} bantuan
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-5 mt-3">
          {Object.entries(STATUS_LABELS).map(([key, label]) => (
            <div key={key} className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: STATUS_COLORS[key] }} />
              <span className="text-[11px] text-slate-500">{label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Classroom View */}
        <div className="flex-1 p-4 md:p-6 overflow-auto flex items-start justify-center relative">
          <div className="w-full max-w-5xl flex flex-col gap-4">
            {/* Whiteboard */}
            <div className="flex flex-col items-center">
              <div className="w-[90%] h-8 bg-slate-800 rounded-lg flex items-center justify-center shadow-md">
                <span className="text-[10px] font-medium text-slate-300 uppercase tracking-widest">Papan Tulis</span>
              </div>
              <div className="w-3 h-3 bg-slate-300 rounded-full -mt-1.5 shadow-sm" />
            </div>

            {/* Desk Grid */}
            <div className="flex flex-col gap-2.5">
              {seatGrid.map((row, rowIdx) => (
                <div key={rowIdx} className="flex gap-2.5 justify-center">
                  {row.map((label) => {
                    const participant = getParticipant(label);
                    const status = getSeatStatus(participant);
                    const isSelected = selectedSeat?.id === participant?.id;
                    const isAssigning = assigningSeat === label;
                    const firstName = participant?.name?.split(' ')[0] || '';

                    return (
                      <button
                        key={label}
                        onClick={async () => {
                          if (movingParticipant) {
                            if (!participant) {
                              setIsUpdatingSeat(true);
                              await updateParticipantSeat(session.id, movingParticipant.id, label);
                              setIsUpdatingSeat(false);
                              setMovingParticipant(null);
                              setSelectedSeat(null);
                            } else if (participant.id !== movingParticipant.id) {
                              alert('Kursi sudah terisi!');
                            } else {
                              setMovingParticipant(null); // cancel if clicking same seat
                            }
                            return;
                          }

                          if (participant) {
                            setSelectedSeat(participant);
                            setAssigningSeat(null);
                          } else {
                            setAssigningSeat(isAssigning ? null : label);
                            setAssignSearch('');
                            setSelectedSeat(null);
                          }
                        }}
                        onMouseEnter={() => participant && !movingParticipant && setHoveredLabel(label)}
                        onMouseLeave={() => setHoveredLabel(null)}
                        disabled={isUpdatingSeat}
                        className={`
                          relative w-[60px] md:w-[70px] h-[44px] md:h-[50px]
                          rounded border-2 flex flex-col items-center justify-center
                          transition-all duration-150 flex-shrink-0
                          ${STATUS_CARD_BG[status]}
                          ${isSelected ? 'ring-2 ring-indigo-400 ring-offset-1 scale-105 shadow-md z-10' : ''}
                          ${movingParticipant?.id === participant?.id ? 'ring-2 ring-violet-500 ring-offset-2 scale-105 shadow-lg border-violet-500 animate-pulse' : ''}
                          ${isAssigning ? 'ring-2 ring-amber-400 ring-offset-1 scale-105 shadow-md z-10 border-amber-400' : ''}
                          ${movingParticipant && !participant ? 'ring-2 ring-indigo-200 border-indigo-300 bg-indigo-50/50 cursor-pointer hover:bg-indigo-100' : ''}
                          ${participant ? 'cursor-pointer hover:shadow-md hover:scale-105' : 'cursor-pointer hover:border-indigo-300 hover:bg-indigo-50/30'}

                          ${status === 'red' ? 'animate-live-pulse' : ''}
                        `}
                      >
                        <div className="absolute top-0 left-2 right-2 h-[3px] rounded-b-sm"
                          style={{ backgroundColor: status === 'gray' ? '#e2e8f0' : STATUS_COLORS[status], opacity: 0.3 }}
                        />
                        <span className="text-[10px] font-semibold text-slate-500">{label}</span>
                        {participant ? (
                          <span className="text-[9px] text-slate-700 truncate max-w-[90%] leading-tight font-medium">{firstName}</span>
                        ) : (
                          <span className="text-[9px] text-slate-300">kosong</span>
                        )}
                        <div className="absolute top-1 right-1.5 w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: STATUS_COLORS[status] }}
                        />
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Hover tooltip — shows full participant + roster details */}
          {hoveredParticipant && (
            <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-white rounded-xl shadow-xl border border-slate-200 p-4 max-w-sm w-[90%] animate-fade-in pointer-events-none">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white text-sm font-bold shadow flex-shrink-0">
                  {hoveredParticipant.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-semibold text-slate-900">{hoveredParticipant.name}</p>
                  <p className="text-xs text-slate-500">Kursi {hoveredParticipant.seat}</p>
                  {hoveredRoster && (
                    <div className="mt-2 pt-2 border-t border-slate-100 grid grid-cols-2 gap-x-3 gap-y-1 text-[11px]">
                      {hoveredRoster.jabatan && (
                        <div className="col-span-2"><span className="text-slate-400">Jabatan:</span> <span className="text-slate-700">{hoveredRoster.jabatan}</span></div>
                      )}
                      {hoveredRoster.umur && (
                        <div><span className="text-slate-400">Umur:</span> <span className="text-slate-700">{hoveredRoster.umur}</span></div>
                      )}
                      {hoveredRoster.namaKantor && (
                        <div className="col-span-2"><span className="text-slate-400">Kantor:</span> <span className="text-slate-700">{hoveredRoster.namaKantor}</span></div>
                      )}
                      {hoveredRoster.pendidikan && (
                        <div className="col-span-2"><span className="text-slate-400">Pendidikan:</span> <span className="text-slate-700 truncate">{hoveredRoster.pendidikan}</span></div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar — Assignment or Detail */}
        {assigningSeat ? (
          <div className="w-72 border-l border-slate-100 bg-white p-4 overflow-y-auto flex-shrink-0 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900">Isi Kursi {assigningSeat}</h3>
              <button onClick={() => setAssigningSeat(null)} className="w-6 h-6 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-600">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
              </button>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Cari / Ketik Manual</label>
              <input
                type="text" value={assignSearch}
                onChange={(e) => setAssignSearch(e.target.value)}
                placeholder="Nama peserta atau ketik baru..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-100"
                autoFocus
              />
            </div>

            {filteredRoster.length > 0 && (
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                  Daftar Peserta ({roster.length})
                </label>
                <div className="max-h-64 overflow-y-auto space-y-0.5">
                  {filteredRoster.map((entry, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setAssignSearch('');
                        setAssigningSeat(null);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg border border-transparent hover:bg-indigo-50 hover:border-indigo-100 transition-colors group"
                    >
                      <div className="text-xs font-medium text-slate-800 group-hover:text-indigo-700">{entry.nama}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                        {[entry.jabatan, entry.namaKantor].filter(Boolean).join(' · ') || '—'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {assignSearch && filteredRoster.length === 0 && roster.length > 0 && (
              <p className="text-xs text-slate-400">Tidak ada yang cocok. Tekan Enter untuk pakai nama manual.</p>
            )}
            {roster.length === 0 && (
              <div className="text-xs text-slate-400 py-4 text-center">
                Belum ada daftar peserta.<br />Impor CSV di sidebar.
              </div>
            )}
          </div>
        ) : selectedSeat ? (
          <div className="w-72 border-l border-slate-100 bg-slate-50 p-5 overflow-y-auto flex-shrink-0">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-sm font-semibold text-slate-900">Detail Peserta</h3>
              <button onClick={() => setSelectedSeat(null)} className="w-6 h-6 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-200 hover:text-slate-600">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
              </button>
            </div>

            <div className="flex items-center gap-3 mb-5 p-3 bg-white rounded-xl border border-slate-200">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white text-sm font-bold shadow-sm">
                {selectedSeat.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">{selectedSeat.name}</p>
                <p className="text-xs text-slate-400">Kursi {selectedSeat.seat}</p>
              </div>
            </div>

            {/* Roster data */}
            {getRosterEntry(selectedSeat) && (
              <div className="mb-5 p-3 bg-white rounded-xl border border-slate-200 space-y-2">
                <label className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Data Peserta</label>
                {(() => {
                  const r = getRosterEntry(selectedSeat)!;
                  return (
                    <div className="space-y-1.5 text-xs">
                      {r.umur && <div className="flex justify-between"><span className="text-slate-400">Umur</span><span className="text-slate-700 font-medium">{r.umur}</span></div>}
                      {r.jabatan && <div className="flex justify-between"><span className="text-slate-400">Jabatan</span><span className="text-slate-700 font-medium">{r.jabatan}</span></div>}
                      {r.namaKantor && <div><span className="text-slate-400 block text-[10px]">Kantor</span><span className="text-slate-700 font-medium">{r.namaKantor}</span></div>}
                      {r.unitEselonII && <div><span className="text-slate-400 block text-[10px]">Unit Eselon II</span><span className="text-slate-700 font-medium">{r.unitEselonII}</span></div>}
                      {r.pendidikan && <div><span className="text-slate-400 block text-[10px]">Pendidikan</span><span className="text-slate-700 font-medium">{r.pendidikan}</span></div>}
                    </div>
                  );
                })()}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block mb-1">Status</label>
                <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full border ${STATUS_CARD_BG[getSeatStatus(selectedSeat)]}`}>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[getSeatStatus(selectedSeat)] }} />
                  {STATUS_LABELS[getSeatStatus(selectedSeat)]}
                </span>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold block mb-1">Progres</label>
                <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all"
                    style={{ width: `${selectedSeat.progress?.completionPercent || 0}%`, background: 'linear-gradient(90deg, #6366f1, #8b5cf6)' }}
                  />
                </div>
                <span className="text-xs text-slate-500 mt-1 block">{selectedSeat.progress?.completionPercent || 0}%</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 space-y-2">
              <button
                onClick={() => {
                  setMovingParticipant(selectedSeat);
                }}
                className="w-full rounded-xl border border-indigo-200 bg-white px-4 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 hover:border-indigo-300 transition-all shadow-sm flex items-center justify-center gap-2"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 9l-3 3 3 3M9 5l3-3 3 3M9 19l3 3 3 3M19 9l3 3-3 3M2 12h20M12 2v20"/></svg>
                Pindah Kursi
              </button>
              <button
                onClick={async () => {
                  if (window.confirm(`Keluarkan ${selectedSeat.name} dari kelas? Mereka bisa masuk kembali dengan memilih nama dari daftar.`)) {
                    await deleteParticipant(sessionId, selectedSeat.id);
                    setSelectedSeat(null);
                  }
                }}
                className="w-full rounded-xl border border-red-200 bg-white px-4 py-2 text-xs font-semibold text-red-500 hover:bg-red-50 hover:border-red-300 transition-all shadow-sm flex items-center justify-center gap-2"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>
                Keluarkan Peserta
              </button>
            </div>
          </div>
        ) : null}
      </div>

      {/* Floating Banner when moving */}
      {movingParticipant && (
        <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white px-5 py-2.5 rounded-full shadow-xl text-sm font-medium flex items-center gap-3 z-50 animate-fade-in border border-slate-700">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-violet-400 animate-pulse" />
            Pilih kursi kosong untuk memindahkan <strong className="text-violet-200">{movingParticipant.name}</strong>
          </span>
          <div className="w-px h-4 bg-slate-700 mx-1" />
          <button onClick={() => setMovingParticipant(null)} className="text-slate-400 hover:text-white text-xs underline underline-offset-2">
            Batal
          </button>
        </div>
      )}
    </div>
  );
}
