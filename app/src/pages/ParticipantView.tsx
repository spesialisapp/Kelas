import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import {
  listenToSession,
  listenToPresentation,
  listenToParticipants,
  joinSession,
  askQuestion,
  updateChecklist,
  listenToQuestions,
  updateParticipant,
  submitQuizResponse,
  listenToQuizResponses,
  submitLab,
  listenToLabSubmissions,
} from '../lib/firestore';
import { storage } from '../lib/firebase';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { generateDeviceId } from '../lib/utils';
import { QUIZ_QUESTIONS } from '../lib/quizData';
import type { Session, Participant, PresentationState, RosterEntry, Question, QuizResponse, LabSubmission } from '../types';
import { Document, Page, pdfjs } from 'react-pdf';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import MarkdownSlide from '../components/Shared/MarkdownSlide';
import soalPesertaMd from '../data/soal-peserta.md?raw';
import sqlSlidesData from '../data/sql-slides.json';
import dockerSlidesData from '../data/docker-slides.json';
import neo4jSlidesData from '../data/neo4j-slides.json';
import oracleSlidesData from '../data/oracle-slides.json';
import metabaseSlidesData from '../data/metabase-slides.json';
import sqlDialectsTips from '../data/tips-sql-dialects.json';
import normalizationTips from '../data/tips-normalization.json';
import roadmapDbTips from '../data/tips-roadmap-db.json';
import roleplayPtDenmasData from '../data/roleplay-pt-denmas.json';
import roleplayDuckDbData from '../data/roleplay-duckdb.json';
import roleplayDockerData from '../data/roleplay-akuisisi-docker.json';
import roleplayOracleData from '../data/roleplay-oracle.json';
import roleplayDbDesignData from '../data/roleplay-db-design.json';
import roleplayAuditData from '../data/roleplay-audit.json';
import { LAB_QUESTIONS } from '../data/labQuestions';
// Set up react-pdf worker
pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

const ROWS = 4;
const COLS = 8;
const ROW_LABELS = ['A', 'B', 'C', 'D'];

export default function ParticipantView() {
  const { seatToken } = useParams<{ seatToken: string }>();
  const [session, setSession] = useState<Session | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [presentation, setPresentation] = useState<PresentationState | null>(null);
  const [participantId, setParticipantId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [nameSearch, setNameSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedRoster, setSelectedRoster] = useState<RosterEntry | null>(null);
  const [selectedSeat, setSelectedSeat] = useState('');
  const [joined, setJoined] = useState(false);
  const [questionText, setQuestionText] = useState('');
  const [questionSent, setQuestionSent] = useState(false);
  const [helpSent, setHelpSent] = useState(false);
  const [loading, setLoading] = useState(true);
  const [participantsLoaded, setParticipantsLoaded] = useState(false);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [joinError, setJoinError] = useState('');
  const containerRef = useRef<HTMLElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [containerDim, setContainerDim] = useState({ width: 800, height: 450 });
  const [pdfPageBase, setPdfPageBase] = useState({ width: 800, height: 450 });

  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizResult, setQuizResult] = useState<QuizResponse | null>(null);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);

  const [labFiles, setLabFiles] = useState<File[]>([]);
  const [labAnswers, setLabAnswers] = useState<Record<string, string>>({});
  const [labResult, setLabResult] = useState<LabSubmission | null>(null);
  const [submittingLab, setSubmittingLab] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  useEffect(() => {
    const el = document.getElementById('pdf-container-participant');
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      if (entries[0]) {
        setContainerDim({
          width: entries[0].contentRect.width,
          height: entries[0].contentRect.height
        });
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [isFullscreen, presentation?.pdfUrl]);

  const pageScale = Math.min(
    containerDim.width / pdfPageBase.width,
    containerDim.height / pdfPageBase.height
  ) * 0.95; // 5% padding

  const sessionId = seatToken?.split('-')[0] || '';

  useEffect(() => {
    if (!sessionId) return;
    const unsubSession = listenToSession(sessionId, (s) => {
      setSession(s);
      setLoading(false);
    });
    const unsubPresentation = listenToPresentation(sessionId, setPresentation);
    const unsubParticipants = listenToParticipants(sessionId, (ps) => {
      setParticipants(ps);
      setParticipantsLoaded(true);
    });
    const unsubQuestions = listenToQuestions(sessionId, setQuestions);
    const unsubQuiz = listenToQuizResponses(sessionId, (data) => {
      if (participantId) {
        const myResult = data.find((r) => r.participantId === participantId);
        if (myResult) setQuizResult(myResult);
      }
    });
    const unsubLab = listenToLabSubmissions(sessionId, (data) => {
      if (participantId) {
        const myResult = data.find((r) => r.participantId === participantId);
        if (myResult) setLabResult(myResult);
      }
    });
    return () => {
      unsubSession();
      unsubPresentation();
      unsubParticipants();
      unsubQuestions();
      unsubQuiz();
      unsubLab();
    };
  }, [sessionId, participantId]);

  useEffect(() => {
    const stored = localStorage.getItem(`participant_${sessionId}`);
    if (stored) {
      const data = JSON.parse(stored);
      setParticipantId(data.id);
      setName(data.name);
      setSelectedSeat(data.seat);
      setJoined(true);
    }
  }, [sessionId]);

  // If we are joined, but the participant is deleted from Firestore (e.g. Trainer Reset), kick them out
  useEffect(() => {
    if (!joined || !participantId || !participantsLoaded) return;
    
    const stillExists = participants.some((p) => p.id === participantId);
    if (!stillExists) {
      localStorage.removeItem(`participant_${sessionId}`);
      setJoined(false);
      setParticipantId(null);
      setSelectedSeat('');
      setName('');
      setNameSearch('');
      setSelectedRoster(null);
      alert('Sesi ini telah direset oleh Trainer. Silakan bergabung kembali.');
    } else {
      // Also sync seat if it was changed by trainer
      const me = participants.find((p) => p.id === participantId);
      if (me && me.seat !== selectedSeat) {
        setSelectedSeat(me.seat);
        localStorage.setItem(
          `participant_${sessionId}`,
          JSON.stringify({ id: me.id, name: me.name, seat: me.seat })
        );
      }
    }
  }, [participants, participantId, joined, participantsLoaded, sessionId, selectedSeat]);

  // Get occupied seat labels
  const occupiedSeats = new Map(participants.map((p) => [p.seat, p.name]));

  const handleJoin = async (overrideName?: string, overrideSeat?: string) => {
    const finalName = (overrideName || name).trim();
    const finalSeat = overrideSeat || selectedSeat;
    
    if (!finalName || !sessionId || !finalSeat) return;
    
    setJoinError('');
    try {
      const deviceId = generateDeviceId();
      const participant = await joinSession(sessionId, finalName, finalSeat, deviceId);
      
      setParticipantId(participant.id);
      setName(finalName);
      setSelectedSeat(finalSeat);
      setJoined(true);
    
    localStorage.setItem(
      `participant_${sessionId}`,
      JSON.stringify({ id: participant.id, name: finalName, seat: finalSeat })
    );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal bergabung. Coba lagi.';
      setJoinError(msg);
    }
  };

  const handleAskQuestion = async () => {
    if (!questionText.trim() || !participantId || !sessionId) return;
    await askQuestion(sessionId, participantId, name, selectedSeat, questionText.trim());
    setQuestionText('');
    setQuestionSent(true);
    setTimeout(() => setQuestionSent(false), 3000);
  };

  const handleReportIssue = async () => {
    if (!participantId || !sessionId) return;
    await askQuestion(sessionId, participantId, name, selectedSeat, '[MEMBUTUHKAN BANTUAN]');
    setHelpSent(true);
    setTimeout(() => setHelpSent(false), 3000);
  };

  const handleToggleChecklist = async (itemId: string, itemLabel: string) => {
    if (!sessionId || !participantId) return;
    const me = participants.find(p => p.id === participantId);
    if (!me) return;

    let currentChecklist = [...(me.progress?.checklist || [])];
    const existingIndex = currentChecklist.findIndex(i => i.id === itemId);
    
    if (existingIndex >= 0) {
      currentChecklist[existingIndex].completed = !currentChecklist[existingIndex].completed;
    } else {
      currentChecklist.push({ id: itemId, label: itemLabel, completed: true });
    }
    
    await updateChecklist(sessionId, participantId, currentChecklist, session?.checklist?.length || 0);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(e => console.error(e));
    } else {
      document.exitFullscreen();
    }
  };

  const handleLeave = async () => {
    if (window.confirm("Apakah Anda yakin ingin keluar kelas? Anda bisa bergabung lagi kapan saja dengan memilih nama Anda dari daftar.")) {
      const currentId = participantId; // capture before state reset
      
      // Reset all state first so UI returns to join form immediately
      localStorage.removeItem(`participant_${sessionId}`);
      localStorage.removeItem('kelas_participantId');
      localStorage.removeItem('kelas_sessionId');
      localStorage.removeItem('kelas_participantName');
      localStorage.removeItem('kelas_seatToken');
      
      setJoined(false);
      setParticipantId(null);
      setSelectedSeat('');
      setName('');
      setNameSearch('');
      setSelectedRoster(null);
      
      // Then update Firestore in background
      if (currentId) {
        try {
          await updateParticipant(currentId, { status: 'idle', seat: 'NA' });
        } catch (e) {
          console.error(e);
        }
      }
    }
  };

  // ─── Pre-join UI ──────────────────────────────────────seat grid
  const seatGrid: string[][] = [];
  for (let r = 0; r < ROWS; r++) {
    const row: string[] = [];
    for (let c = 0; c < COLS; c++) {
      row.push(`${ROW_LABELS[r]}${c + 1}`);
    }
    seatGrid.push(row);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm text-slate-400">Menghubungkan ke sesi...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-slate-50">
        <div className="text-center space-y-3 bg-white rounded-2xl p-8 max-w-md mx-4 border border-slate-200 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Sesi tidak ditemukan</h2>
          <p className="text-sm text-slate-500">Periksa link atau minta trainer membagikan ulang.</p>
        </div>
      </div>
    );
  }

  // ─── Join form with seat picker ─────────────────────
  const roster: RosterEntry[] = (session.roster || []).map((r, i) => {
    if (!r) return { no: i+1, nama: '' } as RosterEntry;
    if (typeof r === 'string') return { no: i+1, nama: r } as RosterEntry;
    return r;
  });
  const filteredRoster = roster.filter(r =>
    (r.nama || '').toLowerCase().includes((nameSearch || '').toLowerCase())
  );

  if (!joined) {
    return (
      <div className="min-h-screen bg-slate-50">
        <div className="max-w-4xl mx-auto p-4 md:p-8">
          {/* Header */}
          <div className="text-center mb-6">
            <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg">
              <svg width="18" height="18" viewBox="0 0 14 14" fill="none">
                <rect x="1" y="1" width="5" height="5" rx="1.5" fill="white" opacity="0.95"/>
                <rect x="8" y="1" width="5" height="5" rx="1.5" fill="white" opacity="0.65"/>
                <rect x="1" y="8" width="5" height="5" rx="1.5" fill="white" opacity="0.65"/>
                <rect x="8" y="8" width="5" height="5" rx="1.5" fill="white" opacity="0.4"/>
              </svg>
            </div>
            <h1 className="text-lg font-bold text-slate-900">{session.title}</h1>
            <p className="text-sm text-slate-500">oleh {session.trainerName}</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Seat picker */}
            <div className="lg:col-span-2 space-y-5">
              {/* Classroom Layout */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 md:p-6">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold text-slate-900">Pilih Tempat Duduk</h2>
                  <span className="text-xs text-slate-400">{participants.length} peserta sudah duduk</span>
                </div>

                <div className="flex flex-col gap-3 items-center">
                  {/* Whiteboard */}
                  <div className="w-[85%] h-7 bg-slate-800 rounded-lg flex items-center justify-center shadow-sm">
                    <span className="text-[10px] font-medium text-slate-300 uppercase tracking-widest">Papan Tulis</span>
                  </div>
                  <div className="w-3 h-3 bg-slate-300 rounded-full -mt-2 shadow-sm" />

                  {/* Desk Grid */}
                  <div className="flex flex-col gap-2">
                    {seatGrid.map((row, rowIdx) => (
                      <div key={rowIdx} className="flex gap-2 justify-center">
                        {row.map((label) => {
                          const occupantName = occupiedSeats.get(label);
                          const occupied = !!occupantName;
                          const isSelected = selectedSeat === label;

                          return (
                            <button
                              key={label}
                              onClick={() => {
                                setSelectedSeat(label);
                                if (occupantName) {
                                  setName(occupantName);
                                  handleJoin(occupantName, label);
                                }
                              }}
                              className={`
                                relative w-[54px] h-[40px] rounded border-2
                                flex flex-col items-center justify-center
                                transition-all duration-150 flex-shrink-0
                                ${isSelected
                                  ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200 scale-105 shadow-md z-10 cursor-pointer'
                                  : occupied
                                    ? 'border-slate-300 bg-slate-100 cursor-pointer hover:border-indigo-300 hover:bg-indigo-50/50 hover:scale-105'
                                    : 'border-slate-200 bg-white hover:border-indigo-300 hover:bg-indigo-50/50 cursor-pointer hover:scale-105'
                                }
                              `}
                              title={occupied ? `Diduduki oleh ${occupantName}` : `Kursi ${label} — klik untuk pilih`}
                            >
                              <div className="absolute top-0 left-2 right-2 h-[2px] rounded-b-sm bg-slate-200" />
                              <span className={`text-[10px] font-semibold ${isSelected ? 'text-indigo-700' : 'text-slate-500'}`}>
                                {label}
                              </span>
                              {occupied ? (
                                <span className="text-[8px] text-slate-500 truncate w-full px-1">{occupantName.split(' ')[0]}</span>
                              ) : isSelected ? (
                                <span className="text-[8px] text-indigo-500 font-medium">dipilih</span>
                              ) : (
                                <span className="text-[8px] text-slate-300">kosong</span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Legend */}
                <div className="flex items-center justify-center gap-5 mt-4">
                  <div className="flex items-center gap-1.5">
                    <div className="w-8 h-4 rounded border-2 border-indigo-500 bg-indigo-50 scale-75" />
                    <span className="text-[10px] text-slate-500">Dipilih</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-8 h-4 rounded border-2 border-slate-200 bg-white scale-75" />
                    <span className="text-[10px] text-slate-500">Kosong</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-8 h-4 rounded border-2 border-slate-200 bg-slate-100 scale-75 opacity-60" />
                    <span className="text-[10px] text-slate-500">Terisi</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Name picker + join button */}
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 md:p-6 space-y-4">
                <div>
                  <h2 className="text-sm font-semibold text-slate-900">Data Diri</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {roster.length > 0 ? 'Pilih nama Anda dari daftar peserta.' : 'Ketik nama Anda.'}
                  </p>
                </div>

                {/* Name picker */}
                {roster.length > 0 ? (
                  <div className="space-y-1.5 relative">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Nama Lengkap</label>
                    {selectedRoster ? (
                      /* Selected state */
                      <div className="flex items-start gap-3 p-3 bg-indigo-50 rounded-xl border border-indigo-200">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                          {selectedRoster.nama.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold text-indigo-900 leading-tight">{selectedRoster.nama}</p>
                          {(selectedRoster.jabatan || selectedRoster.namaKantor) && (
                            <p className="text-[10px] text-indigo-500 mt-0.5 truncate">
                              {[selectedRoster.jabatan, selectedRoster.namaKantor].filter(Boolean).join(' · ')}
                            </p>
                          )}
                        </div>
                        <button
                          onClick={() => { setSelectedRoster(null); setName(''); setNameSearch(''); }}
                          className="text-indigo-400 hover:text-indigo-600 flex-shrink-0 text-xs mt-0.5"
                        >
                          Ganti
                        </button>
                      </div>
                    ) : (
                      /* Search dropdown */
                      <div className="relative">
                        <input
                          type="text"
                          value={nameSearch}
                          onChange={(e) => { setNameSearch(e.target.value); setShowDropdown(true); }}
                          onFocus={() => setShowDropdown(true)}
                          placeholder="Cari nama Anda..."
                          autoFocus
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
                        />
                        {showDropdown && filteredRoster.length > 0 && (
                          <div className="absolute z-20 top-full mt-1 left-0 right-0 bg-white rounded-xl border border-slate-200 shadow-lg max-h-52 overflow-y-auto">
                            {filteredRoster.slice(0, 12).map((entry, i) => (
                              <button
                                key={i}
                                onClick={() => {
                                  setSelectedRoster(entry);
                                  setName(entry.nama);
                                  setNameSearch(entry.nama);
                                  setShowDropdown(false);
                                }}
                                className="w-full text-left px-4 py-2.5 hover:bg-indigo-50 transition-colors border-b border-slate-50 last:border-0 group"
                              >
                                <p className="text-sm font-medium text-slate-800 group-hover:text-indigo-700">{entry.nama}</p>
                                {(entry.jabatan || entry.namaKantor) && (
                                  <p className="text-[10px] text-slate-400 truncate">{[entry.jabatan, entry.namaKantor].filter(Boolean).join(' · ')}</p>
                                )}
                              </button>
                            ))}
                            {filteredRoster.length === 0 && nameSearch && (
                              <div className="px-4 py-3 text-xs text-slate-400">Nama tidak ditemukan di daftar</div>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  /* No roster — free text input */
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">Nama Lengkap</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Masukkan nama lengkap"
                      autoFocus
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all"
                    />
                  </div>
                )}

                {selectedSeat && (
                  <div className="flex items-center gap-3 p-3 bg-indigo-50 rounded-xl border border-indigo-100">
                    <div className="w-9 h-9 rounded-lg bg-indigo-500 flex items-center justify-center text-white text-xs font-bold shadow-sm">
                      {selectedSeat}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-indigo-800">Kursi {selectedSeat}</p>
                      <p className="text-[10px] text-indigo-500">Tempat duduk Anda</p>
                    </div>
                  </div>
                )}

                <button
                  onClick={() => handleJoin()}
                  disabled={!name.trim() || !selectedSeat}
                  className="w-full rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-3 text-sm font-semibold text-white hover:from-indigo-600 hover:to-violet-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
                >
                  {!name.trim() ? 'Pilih Nama Dulu' : !selectedSeat ? 'Pilih Kursi Dulu' : 'Masuk Kelas'}
                </button>

                {joinError && (
                  <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs text-red-700 text-center">
                    {joinError}
                  </div>
                )}

                <p className="text-center text-[11px] text-slate-400">Data hanya disimpan selama sesi</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── Main participant view ────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="sticky top-0 z-10 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <rect x="1" y="1" width="5" height="5" rx="1.5" fill="white" opacity="0.95"/>
                <rect x="8" y="1" width="5" height="5" rx="1.5" fill="white" opacity="0.65"/>
                <rect x="1" y="8" width="5" height="5" rx="1.5" fill="white" opacity="0.65"/>
                <rect x="8" y="8" width="5" height="5" rx="1.5" fill="white" opacity="0.4"/>
              </svg>
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-semibold text-slate-900 truncate">{session.title}</h1>
              <p className="text-xs text-slate-400">{name} · Kursi {selectedSeat}</p>
            </div>
          </div>
          <div className="flex-shrink-0 ml-4 flex items-center gap-3">
            {session.status === 'live' ? (
              <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1.5 rounded-full">
                <span className="live-dot" style={{ width: 6, height: 6 }} />
                Live
              </span>
            ) : (
              <span className={`text-xs font-medium px-3 py-1.5 rounded-full ${
                session.status === 'setup' ? 'bg-amber-50 text-amber-700 border border-amber-100' : 'bg-slate-100 text-slate-500'
              }`}>
                {session.status === 'setup' ? 'Persiapan' : 'Selesai'}
              </span>
            )}
            <button
              onClick={handleLeave}
              className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
              title="Keluar Kelas"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        <section ref={containerRef} className={`rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-white relative flex flex-col ${isFullscreen ? 'h-screen border-0 rounded-none' : 'h-[320px] md:h-[500px]'}`}>
          {presentation?.isBlackScreen ? (
            <div className="bg-slate-900 flex-1 w-full flex flex-col items-center justify-center gap-3 relative z-50">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
              </svg>
              <span className="text-slate-500 text-sm font-medium">Layar ditutup oleh trainer</span>
            </div>
          ) : (session?.roleplay?.activeModule) && session.roleplay.currentSlide >= 0 ? (
            <div className="flex-1 w-full flex flex-col overflow-hidden relative bg-white">
              <MarkdownSlide content={(
                session.roleplay.activeModule === 'duckdb' ? roleplayDuckDbData : 
                session.roleplay.activeModule === 'docker' ? roleplayDockerData :
                session.roleplay.activeModule === 'oracle' ? roleplayOracleData :
                session.roleplay.activeModule === 'db-design' ? roleplayDbDesignData :
                session.roleplay.activeModule === 'audit' ? roleplayAuditData :
                roleplayPtDenmasData
              )[session.roleplay.currentSlide]?.content || ''} />
              
              <button
                onClick={toggleFullscreen}
                className="absolute top-4 right-4 p-2 rounded-lg bg-white/50 backdrop-blur border border-slate-200 text-slate-500 hover:text-slate-700 hover:bg-white shadow-sm transition-all"
                title={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
              >
                {isFullscreen ? (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"></path></svg>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"></path></svg>
                )}
              </button>
            </div>
          ) : (session?.tips?.activeModule === 'sql-dialects' || session?.tips?.activeModule === 'normalization' || session?.tips?.activeModule === 'roadmap-db') && session.tips.currentSlide >= 0 ? (
            <div className="flex-1 w-full flex flex-col overflow-hidden relative bg-white">
              <MarkdownSlide content={(
                session.tips.activeModule === 'roadmap-db' ? roadmapDbTips :
                session.tips.activeModule === 'normalization' ? normalizationTips : 
                sqlDialectsTips)[session.tips.currentSlide]?.content || ''} />
              
              <button
                onClick={toggleFullscreen}
                className="absolute top-4 right-4 bg-white/90 backdrop-blur text-slate-700 hover:bg-white p-2 rounded-lg shadow-sm border border-slate-200 transition-colors z-10"
                title="Layar Penuh"
              >
                {isFullscreen ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"></path></svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"></path></svg>
                )}
              </button>
            </div>
          ) : (session?.handsOn?.activeModule === 'sql' || session?.handsOn?.activeModule === 'docker' || session?.handsOn?.activeModule === 'neo4j' || session?.handsOn?.activeModule === 'oracle' || session?.handsOn?.activeModule === 'metabase') && session.handsOn.currentSlide >= 0 ? (
            <div className="flex-1 w-full flex flex-col overflow-hidden relative bg-white">
              <MarkdownSlide content={(session.handsOn.activeModule === 'docker' ? dockerSlidesData : session.handsOn.activeModule === 'neo4j' ? neo4jSlidesData : session.handsOn.activeModule === 'oracle' ? oracleSlidesData : session.handsOn.activeModule === 'metabase' ? metabaseSlidesData : sqlSlidesData)[session.handsOn.currentSlide]?.content || ''} />
              
              <button
                onClick={toggleFullscreen}
                className="absolute top-4 right-4 bg-white/90 backdrop-blur text-slate-700 hover:bg-white p-2 rounded-lg shadow-sm border border-slate-200 transition-colors z-10"
                title="Layar Penuh"
              >
                {isFullscreen ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"></path></svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"></path></svg>
                )}
              </button>
            </div>
          ) : presentation && presentation.pdfUrl ? (
            <div id="pdf-container-participant" className="bg-[#e2e8f0] flex-1 w-full flex flex-col items-center justify-center overflow-hidden relative">
              <Document
                file={presentation.pdfUrl}
                loading={
                  <div className="flex items-center gap-2 text-slate-500 text-sm">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25"/><path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" className="opacity-75"/></svg>
                    Memuat PDF...
                  </div>
                }
              >
                <Page 
                  pageNumber={presentation.currentPage} 
                  onLoadSuccess={(page) => {
                    const viewport = page.getViewport({ scale: 1 });
                    setPdfPageBase({ width: viewport.width, height: viewport.height });
                  }}
                  scale={pageScale}
                  renderTextLayer={false}
                  renderAnnotationLayer={false}
                  className="shadow-sm"
                />
              </Document>

              <button
                onClick={toggleFullscreen}
                className="absolute top-4 right-4 bg-white/90 backdrop-blur text-slate-700 hover:bg-white p-2 rounded-lg shadow-sm border border-slate-200 transition-colors z-10"
                title="Layar Penuh"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>
                </svg>
              </button>
            </div>
          ) : presentation && presentation.totalPages > 0 ? (
            <div className="bg-white h-[320px] md:h-[500px] flex flex-col items-center justify-center gap-3">
              <div className="text-[100px] md:text-[120px] font-black leading-none text-slate-100 select-none">
                {presentation.currentPage}
              </div>
              <div className="text-sm text-slate-400 font-medium uppercase tracking-widest">
                Halaman {presentation.currentPage} dari {presentation.totalPages}
              </div>
            </div>
          ) : (
            <div className="bg-slate-50 h-[320px] md:h-[500px] flex flex-col items-center justify-center gap-3">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>
              </svg>
              <div className="text-center">
                <p className="text-sm font-medium text-slate-400">Belum ada presentasi</p>
                <p className="text-xs text-slate-300 mt-0.5">Trainer akan memulai presentasi</p>
              </div>
            </div>
          )}
        </section>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button onClick={handleReportIssue} className={`rounded-2xl border p-5 text-left transition-all hover:shadow-md ${helpSent ? 'border-emerald-200 bg-emerald-50' : 'border-red-100 bg-red-50 hover:border-red-200'}`}>
            <div className="flex items-center gap-3">
              <div className={`flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-lg ${helpSent ? 'bg-emerald-100' : 'bg-red-100'}`}>
                {helpSent ? '✓' : '!'}
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-800">{helpSent ? 'Terkirim!' : 'Butuh Bantuan'}</div>
                <div className="text-xs text-slate-500 mt-0.5">{helpSent ? 'Trainer sudah diberitahu' : 'Beri tahu trainer'}</div>
              </div>
            </div>
          </button>
          <button onClick={() => document.getElementById('ask-section')?.scrollIntoView({ behavior: 'smooth' })} className="rounded-2xl border border-slate-200 bg-white p-5 text-left hover:border-indigo-200 hover:shadow-md transition-all">
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-800">Tanya Trainer</div>
                <div className="text-xs text-slate-500 mt-0.5">Kirim pertanyaan seputar materi</div>
              </div>
            </div>
          </button>
        </div>

        {/* Kuis Section */}
        {session.quizActive && (
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mt-6">
            <div className="p-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Kuis Pemahaman</h2>
              <p className="text-sm text-slate-500 mt-1">Ukur pemahaman dasar Anda (SQL, Docker, Forensik)</p>
            </div>
            {quizResult && (
              <div className={`px-4 py-2 rounded-xl text-center shadow-sm border ${
                quizResult.score >= 4 ? 'bg-emerald-50 border-emerald-200' :
                quizResult.score >= 3 ? 'bg-amber-50 border-amber-200' :
                'bg-red-50 border-red-200'
              }`}>
                <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Skor Anda</div>
                <div className={`text-xl font-black ${
                  quizResult.score >= 4 ? 'text-emerald-600' :
                  quizResult.score >= 3 ? 'text-amber-600' :
                  'text-red-600'
                }`}>
                  {quizResult.score} / {QUIZ_QUESTIONS.length}
                </div>
              </div>
            )}
          </div>
          <div className="p-6 space-y-6">
            {QUIZ_QUESTIONS.map((q, idx) => (
              <div key={q.id} className="space-y-3">
                <div className="text-sm font-semibold text-slate-800">
                  <span className="text-slate-400 mr-2">{idx + 1}.</span> {q.text}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {q.options.map(opt => {
                    const isSelected = quizAnswers[q.id] === opt.id || quizResult?.answers?.[q.id] === opt.id;
                    const isCorrect = quizResult && q.correctOptionId === opt.id;
                    const isWrongSelected = quizResult && isSelected && !isCorrect;
                    
                    let bgClass = "bg-white border-slate-200 hover:border-indigo-300 hover:bg-slate-50";
                    if (quizResult) {
                      bgClass = "bg-slate-50 border-slate-200 opacity-70 cursor-not-allowed";
                      if (isCorrect) bgClass = "bg-emerald-50 border-emerald-400 text-emerald-800 font-medium";
                      if (isWrongSelected) bgClass = "bg-red-50 border-red-300 text-red-700";
                    } else if (isSelected) {
                      bgClass = "bg-indigo-50 border-indigo-500 text-indigo-700 font-medium ring-1 ring-indigo-500 ring-offset-1";
                    }

                    return (
                      <button
                        key={opt.id}
                        disabled={!!quizResult}
                        onClick={() => setQuizAnswers(prev => ({ ...prev, [q.id]: opt.id }))}
                        className={`text-left p-3 rounded-xl border text-sm transition-all ${bgClass}`}
                      >
                        {opt.text}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            
            {!quizResult && (
              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  disabled={Object.keys(quizAnswers).length < QUIZ_QUESTIONS.length || submittingQuiz}
                  onClick={async () => {
                    if (!seatToken || !participantId) return;
                    setSubmittingQuiz(true);
                    let score = 0;
                    QUIZ_QUESTIONS.forEach(q => {
                      if (quizAnswers[q.id] === q.correctOptionId) score++;
                    });
                    const participantName = participants.find(p => p.id === participantId)?.name || 'Peserta';
                    try {
                      await submitQuizResponse(sessionId, participantId, participantName, quizAnswers, score, QUIZ_QUESTIONS.length);
                    } catch (error) {
                      console.error("Gagal mengirim kuis:", error);
                      alert("Gagal mengirim kuis, silakan coba lagi.");
                    } finally {
                      setSubmittingQuiz(false);
                    }
                  }}
                  className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submittingQuiz ? 'Mengirim...' : 'Submit Jawaban'}
                </button>
              </div>
            )}
          </div>
        </section>
        )}

        {/* Lab Section */}
        {session.labActive && (
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mt-6">
            <div className="p-6 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Lab Ujian: Analisis & Forensik</h2>
                <p className="text-sm text-slate-500 mt-1">Selesaikan kuis untuk teknikal, dan upload Laporan Analisis Forensik (PDF/DOCX) di sini.</p>
              </div>
              {labResult && (
                <div className="px-4 py-2 rounded-xl text-center shadow-sm border bg-emerald-50 border-emerald-200">
                  <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Status</div>
                  <div className="text-sm font-black text-emerald-600">
                    Terkumpul ✓
                  </div>
                </div>
              )}
            </div>
            <div className="p-6">
              {labResult ? (
                <div className="space-y-4">
                  {/* Render Jawaban Pilihan Ganda */}
                  {labResult.answers && Object.keys(labResult.answers).length > 0 && (
                    <div className="mb-4">
                      <div className="text-sm font-medium text-slate-700 mb-3">Jawaban Pilihan Ganda:</div>
                      <div className="space-y-3">
                        {LAB_QUESTIONS.map((q, idx) => {
                          const ansId = labResult.answers![q.id];
                          const ansText = q.options.find(o => o.id === ansId)?.text || 'Tidak dijawab';
                          return (
                            <div key={q.id} className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                              <p className="text-sm font-semibold text-slate-800 mb-1">{idx + 1}. {q.text}</p>
                              <p className="text-sm text-indigo-600 font-medium flex items-center gap-2">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                                {ansText}
                              </p>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {labResult.files && labResult.files.length > 0 && (
                    <div>
                      <div className="text-sm font-medium text-slate-700 mb-2">File yang dikumpulkan:</div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {labResult.files.map((file, i) => (
                          <a
                            key={i}
                            href={file.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors"
                          >
                            <div className="w-10 h-10 rounded-lg bg-indigo-50 flex items-center justify-center flex-shrink-0 text-indigo-500">
                              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                            </div>
                            <div className="truncate">
                              <div className="text-sm font-semibold text-slate-800 truncate">{file.name}</div>
                              <div className="text-xs text-slate-400 uppercase">{file.type}</div>
                            </div>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Panduan Lab */}
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 mb-6">
                    <div className="prose prose-sm prose-slate max-w-none prose-headings:font-bold prose-a:text-indigo-600 prose-pre:bg-slate-900 prose-pre:text-slate-50">
                      <MarkdownSlide content={soalPesertaMd} />
                    </div>
                  </div>

                  {/* Pertanyaan Pilihan Ganda */}
                  <div className="space-y-8">
                    {Array.from(new Set(LAB_QUESTIONS.map(q => q.mission))).map((missionName) => (
                      <div key={missionName} className="space-y-4">
                        <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                          <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                          <h3 className="font-bold text-slate-800">{missionName}</h3>
                        </div>
                        {LAB_QUESTIONS.filter(q => q.mission === missionName).map((q, idx) => (
                          <div key={q.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                            <h4 className="text-sm font-semibold text-slate-900 mb-4">{idx + 1}. {q.text}</h4>
                            <div className="space-y-2">
                              {q.options.map(opt => (
                                <label key={opt.id} className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${labAnswers[q.id] === opt.id ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200 hover:bg-slate-50'}`}>
                                  <input
                                    type="radio"
                                    name={q.id}
                                    value={opt.id}
                                    checked={labAnswers[q.id] === opt.id}
                                    onChange={() => setLabAnswers(prev => ({ ...prev, [q.id]: opt.id }))}
                                    className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 border-slate-300"
                                  />
                                  <span className="text-sm text-slate-700">{opt.text}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>

                  {/* Query Textarea Removed */}

                  <div>
                    <label className="text-sm font-semibold text-slate-900 block mb-2">Upload Laporan Analisis Digital Forensik (Wajib)</label>
                    <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center bg-slate-50 hover:bg-slate-100 transition-colors">
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      id="lab-upload"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files) {
                          setLabFiles(Array.from(e.target.files));
                        }
                      }}
                    />
                    <label htmlFor="lab-upload" className="cursor-pointer flex flex-col items-center">
                      <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-500 mb-3">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                      </div>
                      <span className="text-sm font-semibold text-slate-700">Klik untuk memilih file</span>
                      <span className="text-xs text-slate-500 mt-1">Hanya mendukung .pdf, .docx</span>
                    </label>
                  </div>
                  </div>
                  
                  {labFiles.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">File terpilih:</div>
                      {labFiles.map((file, i) => (
                        <div key={i} className="flex items-center justify-between p-2 rounded-lg bg-slate-50 border border-slate-100 text-sm">
                          <span className="truncate flex-1 text-slate-700">{file.name}</span>
                          <button
                            onClick={() => setLabFiles(labFiles.filter((_, idx) => idx !== i))}
                            className="ml-2 text-slate-400 hover:text-red-500 transition-colors"
                          >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="pt-4 border-t border-slate-100 flex justify-end">
                    <button
                      disabled={labFiles.length === 0 || submittingLab}
                      onClick={async () => {
                        if (!sessionId || !participantId) return;
                        setSubmittingLab(true);
                        try {
                          const uploadedFiles = [];
                          for (const file of labFiles) {
                            const ext = file.name.split('.').pop() || 'unknown';
                            const safeName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
                            const storageRef = ref(storage, `sessions/${sessionId}/lab_submissions/${participantId}/${Date.now()}_${safeName}`);
                            await uploadBytes(storageRef, file);
                            const url = await getDownloadURL(storageRef);
                            uploadedFiles.push({ name: file.name, url, type: ext });
                          }
                          const participantName = participants.find(p => p.id === participantId)?.name || 'Peserta';
                          await submitLab(sessionId, participantId, participantName, "", uploadedFiles, labAnswers);
                          setLabFiles([]);
                        } catch (error) {
                          console.error("Gagal mengupload lab:", error);
                          alert("Gagal mengupload jawaban lab, silakan coba lagi.");
                        } finally {
                          setSubmittingLab(false);
                        }
                      }}
                      className="btn-primary disabled:opacity-50 disabled:cursor-not-allowed w-full md:w-auto"
                    >
                      {submittingLab ? 'Mengirim...' : 'Submit Jawaban'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {session.checklist && session.checklist.length > 0 && (
          <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Ceklis Instruktur</h2>
              <p className="text-sm text-slate-500 mt-1">Selesaikan instruksi berikut dan centang jika sudah selesai</p>
            </div>
            <div className="space-y-2">
              {session.checklist.map((item) => {
                const me = participants.find(p => p.id === participantId);
                const isCompleted = me?.progress?.checklist?.find(c => c.id === item.id)?.completed === true;
                return (
                  <label key={item.id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors group">
                    <input 
                      type="checkbox" 
                      checked={isCompleted}
                      onChange={() => handleToggleChecklist(item.id, item.label)}
                      className="w-4 h-4 rounded border-slate-300 text-indigo-500 focus:ring-indigo-400"
                    />
                    <span className={`text-sm flex-1 ${isCompleted ? 'text-slate-400 line-through' : 'text-slate-700'}`}>
                      {item.label}
                    </span>
                  </label>
                );
              })}
            </div>
          </section>
        )}

        <section id="ask-section" className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Kirim Pertanyaan</h2>
            <p className="text-sm text-slate-500 mt-1">Trainer akan menerima dan menjawab pertanyaan Anda</p>
          </div>
          <div className="flex gap-3">
            <input type="text" value={questionText} onChange={(e) => setQuestionText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleAskQuestion()} placeholder="Tulis pertanyaan Anda..." className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:border-indigo-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100 transition-all" />
            <button onClick={handleAskQuestion} disabled={!questionText.trim()} className="flex-shrink-0 rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-3 text-sm font-semibold text-white hover:from-indigo-600 hover:to-violet-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm">Kirim</button>
          </div>
          {questionSent && (
            <div className="flex items-center gap-2 text-sm text-emerald-600">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
              Pertanyaan terkirim
            </div>
          )}

          {questions.filter(q => q.participantId === participantId).length > 0 && (
            <div className="mt-6 pt-6 border-t border-slate-100 space-y-4">
              <h3 className="text-sm font-semibold text-slate-800">Riwayat Pertanyaan Saya</h3>
              <div className="space-y-3">
                {questions
                  .filter(q => q.participantId === participantId)
                  .sort((a, b) => {
                    const ta = a.createdAt && typeof (a.createdAt as any).toMillis === 'function' ? (a.createdAt as any).toMillis() : (a.createdAt instanceof Date ? a.createdAt.getTime() : 0);
                    const tb = b.createdAt && typeof (b.createdAt as any).toMillis === 'function' ? (b.createdAt as any).toMillis() : (b.createdAt instanceof Date ? b.createdAt.getTime() : 0);
                    return tb - ta;
                  })
                  .map(q => (
                  <div key={q.id} className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md ${
                        q.status === 'answered' ? 'bg-emerald-100 text-emerald-700' : 
                        q.status === 'escalated' ? 'bg-orange-100 text-orange-700' : 
                        'bg-slate-200 text-slate-600'
                      }`}>
                        {q.status === 'answered' ? 'Dijawab' : q.status === 'escalated' ? 'Dieskalasi' : 'Menunggu'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700">{q.text}</p>
                    {q.answer && (
                      <div className="mt-3 p-3 bg-white rounded-lg border border-emerald-100 text-sm">
                        <span className="text-[10px] font-bold text-emerald-600 block mb-1">JAWABAN:</span>
                        <p className="text-slate-800">{q.answer}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            </div>
            <h2 className="text-base font-semibold text-slate-900">Sumber Daya</h2>
          </div>
          <div className="text-sm text-slate-400 text-center py-6">Belum ada sumber daya</div>
        </section>
      </main>
    </div>
  );
}
