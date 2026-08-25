import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  listenToSession,
  listenToParticipants,
  listenToQuestions,
  updateSession,
} from '../lib/firestore';
import { hashPassword } from '../lib/utils';
import type { Session, Participant, Question, RosterEntry } from '../types';
import PresentationPanel from '../components/Trainer/PresentationPanel';
import HandsOnPanel from '../components/Trainer/HandsOnPanel';
import TipsPanel from '../components/Trainer/TipsPanel';
import SeatMapPanel from '../components/Trainer/SeatMapPanel';
import ParticipantsPanel from '../components/Trainer/ParticipantsPanel';
import QuestionsPanel from '../components/Trainer/QuestionsPanel';
import ChecklistPanel from '../components/Trainer/ChecklistPanel';
import ResourcesPanel from '../components/Trainer/ResourcesPanel';
import QuizPanel from '../components/Trainer/QuizPanel';
import LabPanel from '../components/Trainer/LabPanel';
import RoleplayPanel from '../components/Trainer/RoleplayPanel';

type Tab = 'presentasi' | 'hands-on' | 'tips' | 'roleplay' | 'peta-kelas' | 'peserta' | 'pertanyaan' | 'ceklis' | 'kuis' | 'lab' | 'sumber-daya';

// SVG icons for tabs
const TAB_ICONS: Record<Tab, React.ReactElement> = {
  presentasi: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>
    </svg>
  ),
  'hands-on': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline>
    </svg>
  ),
  tips: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>
      <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"></path>
    </svg>
  ),
  roleplay: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"></circle><line x1="22" y1="12" x2="18" y2="12"></line><line x1="6" y1="12" x2="2" y2="12"></line><line x1="12" y1="6" x2="12" y2="2"></line><line x1="12" y1="22" x2="12" y2="18"></line>
    </svg>
  ),
  'peta-kelas': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/>
      <rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>
    </svg>
  ),
  peserta: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/>
      <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>
    </svg>
  ),
  pertanyaan: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
    </svg>
  ),
  ceklis: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
    </svg>
  ),
  kuis: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>
    </svg>
  ),
  lab: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 2v7.31"></path><path d="M14 9.3V1.99"></path><path d="M8.5 2h7"></path><path d="M14 9.3a6.5 6.5 0 1 1-4 0"></path><path d="M5.52 16h12.96"></path>
    </svg>
  ),
  'sumber-daya': (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
    </svg>
  ),
};

const TABS: { key: Tab; label: string }[] = [
  { key: 'presentasi', label: 'Presentasi' },
  { key: 'hands-on', label: 'Hands-On' },
  { key: 'tips', label: 'Tips & Trik' },
  { key: 'roleplay', label: 'Roleplay' },
  { key: 'peta-kelas', label: 'Peta Kelas' },
  { key: 'peserta', label: 'Peserta' },
  { key: 'pertanyaan', label: 'Pertanyaan' },
  { key: 'ceklis', label: 'Ceklis' },
  { key: 'kuis', label: 'Kuis' },
  { key: 'lab', label: 'Lab Ujian' },
  { key: 'sumber-daya', label: 'Sumber Daya' },
];

export default function TrainerDashboard() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<Tab>('presentasi');
  const [session, setSession] = useState<Session | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [copied, setCopied] = useState(false);
  const [importResult, setImportResult] = useState<{ imported: number; skipped: number } | null>(null);
  const [importing, setImporting] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem(`trainer_auth_${sessionId}`) === 'true';
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    if (!sessionId) return;
    const unsubSession = listenToSession(sessionId, setSession);
    const unsubParticipants = listenToParticipants(sessionId, setParticipants);
    const unsubQuestions = listenToQuestions(sessionId, setQuestions);
    return () => {
      unsubSession();
      unsubParticipants();
      unsubQuestions();
    };
  }, [sessionId]);

  const handleShare = () => {
    if (!session) return;
    const url = `${window.location.origin}/join/${session.id}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleImportRoster = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !sessionId) return;
    setImporting(true);
    setImportResult(null);
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const text = (ev.target?.result as string).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
        const lines = text.split('\n').filter((l) => l.trim());
        if (lines.length < 2) { setImporting(false); return; }

        const header = lines[0].trim();
        const delimiter = header.includes(';') ? ';' : header.includes('\t') ? '\t' : ',';
        const headers = header.split(delimiter).map((h) => h.trim().toLowerCase());

        const findCol = (patterns: string[]): number =>
          headers.findIndex((h) => patterns.some((p) => h.includes(p)));

        const idxNama = findCol(['nama', 'name', 'peserta']);
        const idxUmur = findCol(['umur', 'usia', 'age']);
        const idxJabatan = findCol(['jabatan', 'jab', 'pangkat']);
        const idxKantor = findCol(['kantor', 'instansi', 'unit kerja', 'nama kantor']);
        const idxEselon = findCol(['eselon', 'unit eselon', 'bagian']);
        const idxPendidikan = findCol(['pendidikan', 'edu', 'studi', 'sekolah']);

        const roster: RosterEntry[] = [];
        for (let i = 1; i < lines.length; i++) {
          const cols = lines[i].split(delimiter).map((c) => c.trim());
          if (cols.length < 2) continue;
          const nama = idxNama >= 0 ? cols[idxNama] : cols[1];
          if (!nama) continue;
          roster.push({
            no: roster.length + 1,
            nama,
            umur: idxUmur >= 0 ? cols[idxUmur] || undefined : undefined,
            jabatan: idxJabatan >= 0 ? cols[idxJabatan] || undefined : undefined,
            namaKantor: idxKantor >= 0 ? cols[idxKantor] || undefined : undefined,
            unitEselonII: idxEselon >= 0 ? cols[idxEselon] || undefined : undefined,
            pendidikan: idxPendidikan >= 0 ? cols[idxPendidikan] || undefined : undefined,
          });
        }

        if (roster.length > 0) {
          // Save roster metadata only — participants join themselves and pick their seat
          await updateSession(sessionId, { roster } as Partial<Session>);
          setImportResult({ imported: roster.length, skipped: 0 });
          setTimeout(() => setImportResult(null), 5000);
        }
      } finally {
        setImporting(false);
      }
    };
    reader.readAsText(file, 'UTF-8');
    e.target.value = '';
  };

  const handleToggleStatus = () => {
    if (!session || !sessionId) return;
    const nextStatus =
      session.status === 'setup' ? 'live' : session.status === 'live' ? 'ended' : 'setup';
    updateSession(sessionId, { status: nextStatus });
  };

  const statusLabel =
    session?.status === 'setup' ? 'Persiapan' : session?.status === 'live' ? 'Berlangsung' : 'Selesai';

  const pendingQuestions = questions.filter((q) => q.status === 'pending').length;

  // Trainer initials
  const initials = session?.trainerName
    ? session.trainerName.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)
    : 'T';

  const renderContent = () => {
    if (!session || !sessionId) {
      return (
        <div className="flex items-center justify-center h-full">
          <div className="text-center space-y-2 animate-fade-in">
            <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-sm text-slate-400">Memuat data...</p>
          </div>
        </div>
      );
    }

    if (!session) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center bg-slate-50">
          <div className="text-center animate-fade-in">
            <svg className="mx-auto h-8 w-8 text-slate-300 mb-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <h3 className="text-sm font-semibold text-slate-700">Sesi tidak ditemukan</h3>
            <p className="text-xs text-slate-500 mt-1">Kelas mungkin telah dihapus.</p>
          </div>
        </div>
      );
    }

    if (!isAuthenticated) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center bg-slate-50 px-4">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl shadow-slate-200/50 p-6 border border-slate-100 animate-fade-in text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-500">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
              </svg>
            </div>
            <h2 className="text-lg font-bold text-slate-900 mb-1">Mode Trainer</h2>
            <p className="text-xs text-slate-500 mb-6">Masukkan password kelas untuk mengakses dashboard.</p>
            
            <form onSubmit={async (e) => {
              e.preventDefault();
              const inputHash = await hashPassword(passwordInput);
              // Support both hashed (new) and plaintext (legacy) passwords
              if (inputHash === session.secret || passwordInput === session.secret) {
                setIsAuthenticated(true);
                sessionStorage.setItem(`trainer_auth_${sessionId}`, 'true');
                setAuthError('');
              } else {
                setAuthError('Password salah. Silakan coba lagi.');
              }
            }} className="space-y-4">
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Password Kelas"
                className="input-premium w-full text-center tracking-widest"
                autoFocus
              />
              {authError && <p className="text-xs text-red-500">{authError}</p>}
              <button type="submit" disabled={!passwordInput} className="btn-primary w-full disabled:opacity-50">
                Akses Dashboard
              </button>
            </form>
          </div>
        </div>
      );
    }

    switch (activeTab) {
      case 'presentasi':
        return <PresentationPanel session={session} sessionId={sessionId} />;
      case 'hands-on':
        return <HandsOnPanel session={session} sessionId={sessionId} />;
      case 'tips':
        return <TipsPanel session={session} sessionId={sessionId} />;
      case 'roleplay':
        return <RoleplayPanel session={session} sessionId={sessionId} />;
      case 'peta-kelas':
        return <SeatMapPanel session={session} sessionId={sessionId} participants={participants} />;
      case 'peserta':
        return <ParticipantsPanel participants={participants} session={session} sessionId={sessionId} />;
      case 'pertanyaan':
        return <QuestionsPanel questions={questions} sessionId={sessionId} />;
      case 'ceklis':
        return <ChecklistPanel participants={participants} session={session} sessionId={sessionId} />;
      case 'kuis':
        return <QuizPanel session={session} sessionId={sessionId} />;
      case 'lab':
        return <LabPanel session={session} sessionId={sessionId} />;
      case 'sumber-daya':
        return <ResourcesPanel sessionId={sessionId} />;
      default:
        return null;
    }
  };

  // If not authenticated, do not show sidebar
  if (!isAuthenticated && session) {
    return (
      <div className="flex h-full bg-slate-50">
        {renderContent()}
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Dark Sidebar */}
      <aside className={`sidebar-dark flex flex-col shrink-0 transition-all duration-300 ease-in-out relative ${isSidebarCollapsed ? 'w-[72px]' : 'w-[240px]'}`}>
        
        {/* Toggle Button */}
        <button
          onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          className="absolute -right-3.5 top-6 bg-slate-800 text-slate-400 hover:text-white rounded-full p-1 border border-slate-700 shadow-sm z-10 transition-transform"
          style={{ transform: isSidebarCollapsed ? 'rotate(180deg)' : 'rotate(0deg)' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
        </button>

        {/* Logo + Back */}
        <div className={`px-4 pt-5 pb-4 border-b border-[var(--color-sidebar-border)] ${isSidebarCollapsed ? 'flex flex-col items-center' : ''}`}>
          <button
            onClick={() => navigate('/')}
            className={`flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-300 transition-colors mb-4 group ${isSidebarCollapsed ? 'justify-center' : ''}`}
            title="Kembali"
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="group-hover:-translate-x-0.5 transition-transform">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
            {!isSidebarCollapsed && 'Kembali'}
          </button>

          {/* Session info */}
          <div className={`flex items-center ${isSidebarCollapsed ? 'justify-center' : 'items-start gap-3'}`}>
            <div className="flex-shrink-0 w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-xs font-bold shadow-lg shadow-indigo-900/30" title={session?.title}>
              {initials}
            </div>
            {!isSidebarCollapsed && (
              <div className="min-w-0">
                <h1 className="text-sm font-semibold text-slate-100 truncate leading-tight">
                  {session?.title || 'Memuat...'}
                </h1>
                <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                  {session?.trainerName || ''}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Status + Share */}
        {!isSidebarCollapsed && (
          <div className="px-4 py-3 border-b border-[var(--color-sidebar-border)]">
            <div className="flex items-center justify-between mb-3">
              {session?.status === 'live' ? (
                <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-400">
                  <span className="live-dot" />
                  Berlangsung
                </span>
              ) : (
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                  session?.status === 'setup'
                    ? 'bg-amber-500/15 text-amber-400'
                    : 'bg-slate-700 text-slate-400'
                }`}>
                  {statusLabel}
                </span>
              )}
              <button
                onClick={handleToggleStatus}
                className="text-[11px] text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
              >
                Ubah
              </button>
            </div>
            <button
              onClick={handleShare}
              className={`w-full flex items-center justify-center gap-2 text-xs font-semibold py-2 rounded-lg transition-all ${
                copied
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                  : 'bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500/30 border border-indigo-500/20'
              }`}
            >
              {copied ? (
                <>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
                  Tersalin!
                </>
              ) : (
                <>
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>
                  Bagikan Tautan
                </>
              )}
            </button>

            {/* Import Roster */}
            <label className={`mt-2 w-full flex items-center justify-center gap-2 text-[11px] font-medium cursor-pointer py-1.5 rounded-lg border border-dashed transition-colors ${
              importing
                ? 'border-indigo-500/40 text-indigo-400 bg-indigo-500/10 animate-pulse cursor-not-allowed'
                : 'border-slate-700 text-slate-400 hover:text-slate-300 hover:border-slate-500'
            }`}>
              {importing ? (
                <><svg className="animate-spin" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>Mengimpor...</>
              ) : (
                <><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>Impor CSV Peserta</>
              )}
              <input type="file" accept=".csv,.CSV" onChange={handleImportRoster} className="hidden" disabled={importing} />
            </label>
            {importResult && (
              <div className={`mt-1.5 rounded-lg px-3 py-2 text-[10px] font-medium ${
                importResult.imported > 0 ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/15 text-amber-400 border border-amber-500/20'
              }`}>
                {importResult.imported > 0 ? `✓ ${importResult.imported} peserta terdaftar di roster` : ''}
                {importResult.skipped > 0 ? `${importResult.imported > 0 ? ' · ' : ''}${importResult.skipped} sudah ada` : ''}
              </div>
            )}
            {/* Reset button removed per user request */}
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              title={tab.label}
              className={`sidebar-nav-item relative ${activeTab === tab.key ? 'active' : ''} ${isSidebarCollapsed ? 'justify-center !px-0' : ''}`}
            >
              <span className="opacity-80 flex-shrink-0">{TAB_ICONS[tab.key]}</span>
              {!isSidebarCollapsed && <span className="flex-1 text-left">{tab.label}</span>}
              {!isSidebarCollapsed && tab.key === 'pertanyaan' && pendingQuestions > 0 && (
                <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full animate-count-in">
                  {pendingQuestions}
                </span>
              )}
              {isSidebarCollapsed && tab.key === 'pertanyaan' && pendingQuestions > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500 shadow-sm animate-pulse"></span>
              )}
            </button>
          ))}
        </nav>

        {/* Footer stats */}
        {!isSidebarCollapsed && (
          <div className="px-4 py-4 border-t border-[var(--color-sidebar-border)]">
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-slate-800/60 px-3 py-2 text-center">
                <div className="text-lg font-bold text-slate-100">{participants.length}</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Peserta</div>
              </div>
              <div className="rounded-lg bg-slate-800/60 px-3 py-2 text-center">
                <div className={`text-lg font-bold ${pendingQuestions > 0 ? 'text-red-400' : 'text-slate-100'}`}>
                  {questions.length}
                </div>
                <div className="text-[10px] text-slate-500 mt-0.5">Pertanyaan</div>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto bg-white relative">
        <div className="animate-fade-in h-full relative" key={activeTab}>
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
