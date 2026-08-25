import { useState, useRef, useEffect } from 'react';
import type { Session } from '../../types';
import { updateTipsState } from '../../lib/firestore';
import MarkdownSlide from '../Shared/MarkdownSlide';
import sqlDialectsTips from '../../data/tips-sql-dialects.json';
import normalizationTips from '../../data/tips-normalization.json';
import roadmapDbTips from '../../data/tips-roadmap-db.json';

interface Props {
  session: Session;
  sessionId: string;
}

export default function TipsPanel({ session, sessionId }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const tips = session.tips || { activeModule: null, currentSlide: 0, totalPages: 0 };
  
  const [localModule, setLocalModule] = useState<string>('sql-dialects');
  const [localSlide, setLocalSlide] = useState(0);

  const isActive = tips.activeModule === 'sql-dialects' || tips.activeModule === 'normalization' || tips.activeModule === 'roadmap-db';
  
  // If active, use active module and slide. If not, use local selections.
  const activeModuleType = isActive ? tips.activeModule : localModule;
  const currentSlideIdx = isActive ? tips.currentSlide : localSlide;
  
  const slidesData = activeModuleType === 'sql-dialects' ? sqlDialectsTips : 
                     activeModuleType === 'normalization' ? normalizationTips : 
                     activeModuleType === 'roadmap-db' ? roadmapDbTips : 
                     sqlDialectsTips;
  const currentSlide = slidesData[currentSlideIdx];
  const totalSlides = slidesData.length;

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      document.exitFullscreen();
    }
  };

  const goTo = (idx: number) => {
    const clamped = Math.max(0, Math.min(idx, totalSlides - 1));
    if (isActive) {
      updateTipsState(sessionId, { currentSlide: clamped });
    } else {
      setLocalSlide(clamped);
    }
  };

  const prev = () => goTo(currentSlideIdx - 1);
  const next = () => goTo(currentSlideIdx + 1);

  const togglePresentation = () => {
    if (isActive) {
      // Stop
      updateTipsState(sessionId, { activeModule: null });
    } else {
      // Start
      updateTipsState(sessionId, {
        activeModule: localModule,
        currentSlide: localSlide,
        totalPages: totalSlides
      });
    }
  };

  const progressPercent = totalSlides > 0 ? Math.round(((currentSlideIdx + 1) / totalSlides) * 100) : 0;

  return (
    <div className="absolute inset-0 flex flex-col bg-white">
      {/* Header */}
      <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 flex items-center gap-2">
              Tips & Trik
              {isActive && (
                <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-red-50 border border-red-100 text-[10px] font-bold tracking-wider text-red-600 uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
                  Live Sync
                </span>
              )}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Materi {currentSlideIdx + 1} dari {totalSlides}
            </p>
          </div>
          
          <div className="h-8 w-px bg-slate-200 mx-2"></div>
          
          <select
            value={activeModuleType as string}
            onChange={(e) => {
              if (!isActive) {
                setLocalModule(e.target.value);
                setLocalSlide(0);
              }
            }}
            disabled={isActive}
            className={`text-sm border-0 bg-slate-50 text-slate-700 rounded-xl px-3 py-1.5 font-medium focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer ${isActive ? 'opacity-60 cursor-not-allowed' : 'hover:bg-slate-100'}`}
          >
            <option value="sql-dialects">SQL Dialects</option>
            <option value="normalization">Normalisasi vs Denormalisasi</option>
            <option value="roadmap-db">Roadmap Database Design</option>
          </select>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={togglePresentation}
            className={`px-6 py-2.5 rounded-xl font-bold text-sm shadow-sm transition-all flex items-center gap-2 ${
              isActive 
                ? 'bg-red-500 hover:bg-red-600 text-white shadow-red-500/20' 
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/20'
            }`}
          >
            {isActive ? (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect></svg>
                Stop Live Sync
              </>
            ) : (
              <>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
                Mulai Live Sync
              </>
            )}
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="h-1 bg-slate-100">
        <div 
          className="h-full bg-indigo-500 transition-all duration-300"
          style={{ width: `${progressPercent}%` }}
        ></div>
      </div>

      {/* Main Content */}
      <div 
        ref={containerRef}
        className={`flex-1 flex flex-col min-h-0 bg-slate-900 ${isFullscreen ? 'fixed inset-0 z-50' : 'relative'}`}
      >
        {/* Slide Content */}
        <div className="flex-1 overflow-hidden relative">
          <MarkdownSlide content={currentSlide?.content || ''} />
        </div>

        {/* Presentation Controls */}
        <div className="h-16 border-t border-slate-800 bg-slate-900/95 backdrop-blur flex items-center justify-between px-6 shrink-0">
          <div className="text-sm font-medium text-slate-400">
            {currentSlide?.title || 'Slide'}
          </div>

          <div className="flex items-center gap-6">
            <button
              onClick={prev}
              disabled={currentSlideIdx === 0}
              className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-slate-400 transition-colors"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
            </button>
            <div className="text-sm font-bold text-slate-300 min-w-[3rem] text-center">
              {currentSlideIdx + 1} / {totalSlides}
            </div>
            <button
              onClick={next}
              disabled={currentSlideIdx === totalSlides - 1}
              className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white disabled:opacity-50 disabled:hover:bg-transparent disabled:hover:text-slate-400 transition-colors"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleFullscreen}
              className="p-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
              title={isFullscreen ? 'Keluar Layar Penuh' : 'Layar Penuh'}
            >
              {isFullscreen ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"></path></svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"></path></svg>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
