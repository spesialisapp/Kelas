import { useState, useRef, useEffect } from 'react';
import type { Session, Resource } from '../../types';
import { updatePresentation, addResource, listenToResources, updateResource, deleteResource } from '../../lib/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../../lib/firebase';
import { Document, Page, pdfjs } from 'react-pdf';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import Timer from './Timer';

// Set up react-pdf worker
pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

interface Props {
  session: Session;
  sessionId: string;
}

export default function PresentationPanel({ session, sessionId }: Props) {
  const presentation = session.presentation || {
    currentPage: 1,
    totalPages: 10,
    isBlackScreen: false,
  };
  const [showTimer, setShowTimer] = useState(false);
  const [uploading, setUploading] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [containerDim, setContainerDim] = useState({ width: 800, height: 450 });
  const [pdfPageBase, setPdfPageBase] = useState({ width: 800, height: 450 });
  const [pdfResources, setPdfResources] = useState<Resource[]>([]);
  const [showPdfDropdown, setShowPdfDropdown] = useState(false);
  const [resourcesLoaded, setResourcesLoaded] = useState(false);

  const [noteText, setNoteText] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const noteTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const activeResource = pdfResources.find(r => r.url === presentation.pdfUrl);

  // Sync noteText when page or resource changes
  useEffect(() => {
    if (activeResource) {
      setNoteText(activeResource.notes?.[presentation.currentPage] || '');
    } else {
      setNoteText('');
    }
  }, [activeResource, presentation.currentPage]);

  const handleNoteChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    setNoteText(text);

    if (noteTimeoutRef.current) clearTimeout(noteTimeoutRef.current);
    
    if (activeResource) {
      setSavingNote(true);
      noteTimeoutRef.current = setTimeout(async () => {
        try {
          const currentNotes = activeResource.notes || {};
          await updateResource(sessionId, activeResource.id, {
            notes: {
              ...currentNotes,
              [presentation.currentPage]: text
            }
          });
        } finally {
          setSavingNote(false);
        }
      }, 1000);
    }
  };

  useEffect(() => {
    const unsub = listenToResources(sessionId, (resources) => {
      setPdfResources(resources.filter(r => r.type === 'pdf'));
      setResourcesLoaded(true);
    });
    return () => unsub();
  }, [sessionId]);

  // Auto-migrate legacy PDFs to resources
  useEffect(() => {
    if (resourcesLoaded && presentation.pdfUrl && !activeResource) {
      const fileName = presentation.pdfUrl.split('%2F').pop()?.split('?')[0] || 'Presentasi Lama.pdf';
      const decodedName = decodeURIComponent(fileName);
      addResource(sessionId, {
        sessionId,
        name: decodedName,
        type: 'pdf',
        url: presentation.pdfUrl,
        notes: {}
      }).catch(console.error);
    }
  }, [resourcesLoaded, presentation.pdfUrl, activeResource, sessionId]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  useEffect(() => {
    const el = document.getElementById('pdf-container-trainer');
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
  }, [isFullscreen, presentation.pdfUrl]);

  const pageScale = Math.min(
    containerDim.width / pdfPageBase.width,
    containerDim.height / pdfPageBase.height
  ) * 0.95; // 5% padding

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const fileName = `pdf_${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
      const storageRef = ref(storage, `sessions/${sessionId}/${fileName}`);
      await uploadBytes(storageRef, file);
      const url = await getDownloadURL(storageRef);
      
      // Save as resource
      await addResource(sessionId, {
        sessionId,
        name: file.name,
        type: 'pdf',
        url,
      });

      // Update session with new PDF URL and reset to page 1
      await updatePresentation(sessionId, {
        pdfUrl: url,
        currentPage: 1,
      });
    } catch (err) {
      console.error('Failed to upload PDF:', err);
      alert('Gagal mengunggah PDF.');
    } finally {
      setUploading(false);
    }
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  const goTo = (page: number) => {
    const clamped = Math.max(1, Math.min(page, presentation.totalPages));
    updatePresentation(sessionId, { currentPage: clamped });
  };

  const toggleBlackScreen = () => {
    updatePresentation(sessionId, { isBlackScreen: !presentation.isBlackScreen });
  };

  const prev = () => goTo(presentation.currentPage - 1);
  const next = () => goTo(presentation.currentPage + 1);

  const progressPercent =
    presentation.totalPages > 0
      ? Math.round((presentation.currentPage / presentation.totalPages) * 100)
      : 0;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-slate-900">Presentasi</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Halaman {presentation.currentPage} dari {presentation.totalPages}
          </p>
        </div>
        {/* Progress indicator */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => window.open(`/projector/${sessionId}`, '_blank', 'width=1280,height=720')}
            className="px-3 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors flex items-center gap-1.5"
            title="Buka Proyektor di Jendela Baru"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 17H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-1M12 15v7M8 22h8"/></svg>
            <span className="hidden sm:inline">Buka Proyektor</span>
          </button>
          <div className="w-32 hidden md:block">
            <div className="flex justify-between text-[10px] text-slate-400 mb-1">
              <span>Progres</span>
              <span>{progressPercent}%</span>
            </div>
            <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${progressPercent}%`,
                  background: 'linear-gradient(90deg, #6366f1, #8b5cf6)',
                }}
              />
            </div>
          </div>
          <button
            onClick={toggleFullscreen}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            title="Layar Penuh"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>
            </svg>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden bg-slate-50">
        {/* Slide preview */}
        <div ref={containerRef} className="flex-1 flex flex-col relative overflow-hidden">
        <div className={`flex-1 flex items-center justify-center ${isFullscreen ? 'p-0 bg-black' : 'p-8'}`}>
          <div className={`w-full h-full ${isFullscreen ? 'rounded-none' : 'rounded-2xl'} shadow-xl shadow-slate-200/60 flex items-center justify-center relative overflow-hidden bg-white`}>
            {presentation.isBlackScreen ? (
              <div className="absolute inset-0 bg-slate-900 flex flex-col items-center justify-center gap-3 z-50">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
                  <line x1="1" y1="1" x2="23" y2="23"/>
                </svg>
                <span className="text-slate-500 text-sm font-medium">Layar Gelap</span>
              </div>
            ) : !presentation.pdfUrl ? (
              <div className="absolute inset-0 bg-white flex flex-col items-center justify-center p-6 text-center">
                <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mb-4 text-indigo-500">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><line x1="9" y1="15" x2="12" y2="12"/><line x1="15" y1="15" x2="12" y2="12"/>
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-slate-800 mb-2">Upload Bahan Tayang</h3>
                <p className="text-sm text-slate-500 mb-6 max-w-sm">Pilih file PDF untuk dijadikan bahan presentasi di sesi ini.</p>
                
                <label className="btn-primary cursor-pointer">
                  {uploading ? 'Mengunggah...' : 'Pilih File PDF'}
                  <input type="file" accept="application/pdf" className="hidden" onChange={handleFileUpload} disabled={uploading} />
                </label>
              </div>
            ) : (
              <div id="pdf-container-trainer" className="absolute inset-0 bg-[#e2e8f0] flex flex-col items-center justify-center overflow-hidden">
                <Document
                  file={presentation.pdfUrl}
                  onLoadSuccess={({ numPages }) => updatePresentation(sessionId, { totalPages: numPages })}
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

                {/* Upload new PDF button float */}
                <div className="absolute top-4 right-4 z-10 flex gap-2">
                  <div className="relative">
                    <button 
                      onClick={() => setShowPdfDropdown(!showPdfDropdown)}
                      className="bg-white/90 backdrop-blur text-slate-700 hover:bg-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm border border-slate-200 transition-colors flex items-center gap-1.5"
                    >
                      Pilih PDF
                      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6"/></svg>
                    </button>
                    
                    {showPdfDropdown && (
                      <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-slate-100 py-2 max-h-60 overflow-y-auto z-50">
                        {pdfResources.length === 0 ? (
                          <div className="px-4 py-3 text-xs text-slate-400 text-center">
                            Belum ada riwayat PDF. Unggah file baru untuk menyimpannya di sini.
                          </div>
                        ) : (
                          pdfResources.map(r => (
                            <div key={r.id} className="relative group flex items-center">
                              <button
                                onClick={() => {
                                  updatePresentation(sessionId, { pdfUrl: r.url, currentPage: 1 });
                                  setShowPdfDropdown(false);
                                }}
                                className={`w-full text-left pl-4 pr-10 py-2 text-xs font-medium hover:bg-slate-50 transition-colors ${presentation.pdfUrl === r.url ? 'text-indigo-600 bg-indigo-50/50' : 'text-slate-700'}`}
                              >
                                <div className="truncate">{r.name}</div>
                              </button>
                              <button
                                onClick={async (e) => {
                                  e.stopPropagation();
                                  if (window.confirm(`Hapus riwayat presentasi "${r.name}"?`)) {
                                    await deleteResource(sessionId, r.id);
                                  }
                                }}
                                className="absolute right-2 p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors opacity-0 group-hover:opacity-100"
                                title="Hapus PDF"
                              >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>

                  <label className="bg-white/90 backdrop-blur text-slate-700 hover:bg-white text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm border border-slate-200 cursor-pointer transition-colors flex items-center gap-1.5">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>
                    {uploading ? 'Mengunggah...' : 'Unggah Baru'}
                    <input type="file" accept="application/pdf" className="hidden" onChange={handleFileUpload} disabled={uploading} />
                  </label>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Controls toolbar */}
        <div className="border-t border-slate-100 px-6 py-4 bg-white">
          <div className="flex items-center justify-center gap-2">
            {/* Previous */}
            <button
              onClick={prev}
              disabled={presentation.currentPage <= 1}
              className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all hover:border-slate-300"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
              Sebelumnya
            </button>

            {/* Page input */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50">
              <input
                type="number"
                min={1}
                max={presentation.totalPages}
                value={presentation.currentPage}
                onChange={(e) => goTo(Number(e.target.value))}
                className="w-10 text-center text-sm font-semibold bg-transparent focus:outline-none text-slate-700"
              />
              <span className="text-xs text-slate-400">/ {presentation.totalPages}</span>
            </div>

            {/* Next */}
            <button
              onClick={next}
              disabled={presentation.currentPage >= presentation.totalPages}
              className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all hover:border-slate-300"
            >
              Selanjutnya
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"/></svg>
            </button>

            {/* Divider */}
            <div className="w-px h-6 bg-slate-200 mx-1" />

            {/* Black screen toggle */}
            <button
              onClick={toggleBlackScreen}
              className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg transition-all ${
                presentation.isBlackScreen
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
              }`}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                {presentation.isBlackScreen
                  ? <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>
                  : <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></>
                }
              </svg>
              {presentation.isBlackScreen ? 'Tampilkan' : 'Layar Gelap'}
            </button>

            {/* Timer toggle */}
            <button
              onClick={() => setShowTimer(!showTimer)}
              className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg transition-all ${
                showTimer
                  ? 'bg-indigo-500 text-white shadow-sm shadow-indigo-200'
                  : 'border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-slate-300'
              }`}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
              </svg>
              Timer
            </button>
          </div>

          {/* Timer inline */}
          {showTimer && (
            <div className="mt-4 flex justify-center animate-fade-in">
              <Timer />
            </div>
          )}
        </div>
      </div>

      {/* Presenter Notes Sidebar */}
      {!isFullscreen && (
        <div className="w-80 border-l border-slate-200 bg-white flex flex-col shadow-[-4px_0_15px_-3px_rgba(0,0,0,0.05)] z-10 shrink-0">
          <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
              Catatan Pelatih
            </h3>
            {savingNote && <span className="text-[10px] font-medium text-slate-400">Menyimpan...</span>}
          </div>
          <div className="flex-1 p-4">
            <textarea
              value={noteText}
              onChange={handleNoteChange}
              disabled={!activeResource}
              placeholder={activeResource ? `Ketik catatan rahasia Anda untuk halaman ${presentation.currentPage}...` : 'Pilih presentasi terlebih dahulu...'}
              className="w-full h-full resize-none bg-transparent focus:outline-none text-sm text-slate-700 leading-relaxed placeholder-slate-300 disabled:opacity-50"
            />
          </div>
          <div className="px-4 py-3 border-t border-slate-100 bg-slate-50">
            <p className="text-[10px] text-slate-500 leading-tight">
              Catatan ini hanya terlihat oleh Anda dan akan otomatis tersimpan per halaman.
            </p>
          </div>
        </div>
      )}
    </div>
    </div>
  );
}
