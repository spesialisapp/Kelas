import { useState } from 'react';
import type { Participant, Session } from '../../types';

interface Props {
  participants: Participant[];
  session: Session;
  sessionId: string;
}

const STATUS_STYLES: Record<string, string> = {
  active: 'bg-emerald-50 text-emerald-700 border border-emerald-100',
  idle: 'bg-amber-50 text-amber-700 border border-amber-100',
  needs_help: 'bg-red-50 text-red-700 border border-red-100',
  not_joined: 'bg-slate-50 text-slate-500 border border-slate-200',
};

const STATUS_DOT: Record<string, string> = {
  active: 'bg-emerald-500',
  idle: 'bg-amber-400',
  needs_help: 'bg-red-500',
  not_joined: 'bg-slate-300',
};

const STATUS_LABELS: Record<string, string> = {
  active: 'Aktif',
  idle: 'Idle',
  needs_help: 'Perlu Bantuan',
  not_joined: 'Belum Gabung',
};

export default function ParticipantsPanel({ participants, session, sessionId }: Props) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  // Combine roster and participants
  const roster = session.roster || [];
  const joinedParticipants = new Map(participants.map((p) => [p.name.toLowerCase().trim(), p]));
  const combinedList: (Participant & { isRoster?: boolean })[] = [];

  for (const entry of roster) {
    const normalized = entry.nama.toLowerCase().trim();
    const joinedData = joinedParticipants.get(normalized);
    if (joinedData) {
      combinedList.push({ ...joinedData, isRoster: true });
      joinedParticipants.delete(normalized);
    } else {
      combinedList.push({
        id: `roster-${entry.no}`,
        name: entry.nama,
        seat: '—',
        status: 'not_joined',
        progress: { completionPercent: 0, checklist: [] },
        isRoster: true,
      } as unknown as Participant);
    }
  }

  // Add participants who joined but weren't in roster
  for (const p of joinedParticipants.values()) {
    combinedList.push({ ...p, isRoster: false });
  }

  const filtered = combinedList.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.seat.toLowerCase().includes(search.toLowerCase())
  );

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Peserta</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {combinedList.length} peserta terdaftar
            </p>
          </div>
          {/* Status summary chips */}
          <div className="flex gap-2">
            {(['active', 'idle', 'needs_help', 'not_joined'] as const).map((s) => {
              const count = combinedList.filter((p) => p.status === s).length;
              if (count === 0) return null;
              return (
                <span key={s} className={`flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full ${STATUS_STYLES[s]}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[s]}`} />
                  {count} {STATUS_LABELS[s].split(' ')[0]}
                </span>
              );
            })}
          </div>
        </div>
        {/* Search */}
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau kursi..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 bg-slate-50 focus:outline-none focus:border-indigo-300 focus:bg-white transition-all"
          />
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-slate-400">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
            </svg>
            <span className="text-sm">
              {search ? 'Tidak ada hasil' : 'Belum ada peserta'}
            </span>
          </div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60">
                <th className="text-left px-6 py-3 text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Peserta</th>
                <th className="text-left px-6 py-3 text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Status</th>
                <th className="text-left px-6 py-3 text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Progres</th>
                <th className="text-left px-6 py-3 text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Bergabung</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <>
                  <tr
                    key={p.id}
                    onClick={() => toggleExpand(p.id)}
                    className="border-b border-slate-50 hover:bg-indigo-50/30 cursor-pointer transition-colors"
                  >
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-3">
                        {/* Avatar */}
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center text-xs font-bold text-slate-600 flex-shrink-0">
                          {p.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-slate-900">{p.name}</p>
                          <p className="text-[10px] text-slate-400">Kursi {p.seat}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-3">
                      <span className={`inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full ${STATUS_STYLES[p.status] || 'bg-slate-100 text-slate-600'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${STATUS_DOT[p.status] || 'bg-slate-400'} ${p.status === 'needs_help' ? 'animate-live-pulse' : ''}`} />
                        {STATUS_LABELS[p.status] || p.status}
                      </span>
                    </td>
                    <td className="px-6 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{
                              width: `${p.progress?.completionPercent || 0}%`,
                              background: 'linear-gradient(90deg, #6366f1, #8b5cf6)',
                            }}
                          />
                        </div>
                        <span className="text-xs text-slate-500 font-medium">
                          {p.progress?.completionPercent || 0}%
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-3 text-xs text-slate-400">
                      {p.joinedAt ? new Date(p.joinedAt).toLocaleTimeString('id-ID') : '-'}
                    </td>
                  </tr>
                  {expandedId === p.id && (
                    <tr key={`${p.id}-detail`}>
                      <td colSpan={4} className="px-6 py-3 bg-indigo-50/40 border-b border-slate-100">
                        <div className="grid grid-cols-3 gap-4 text-xs">
                          <div>
                            <span className="text-slate-400 block mb-0.5 uppercase tracking-wider text-[10px] font-semibold">Device ID</span>
                            <span className="text-slate-600 font-mono text-[11px] bg-white px-2 py-1 rounded border border-slate-200 block truncate">{p.deviceId}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block mb-0.5 uppercase tracking-wider text-[10px] font-semibold">Session ID</span>
                            <span className="text-slate-600 font-mono text-[11px] bg-white px-2 py-1 rounded border border-slate-200 block truncate">{sessionId}</span>
                          </div>
                          <div>
                            <span className="text-slate-400 block mb-0.5 uppercase tracking-wider text-[10px] font-semibold">Bergabung</span>
                            <span className="text-slate-600">
                              {p.joinedAt ? new Date(p.joinedAt).toLocaleString('id-ID') : '-'}
                            </span>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
