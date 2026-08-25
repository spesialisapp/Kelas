import { useState, useRef, useEffect } from 'react';
import type { Session } from '../../types';
import { updateRoleplayState } from '../../lib/firestore';
import MarkdownSlide from '../Shared/MarkdownSlide';
import ptDenmasData from "../../data/roleplay-pt-denmas.json";
import duckDbData from "../../data/roleplay-duckdb.json";
import dockerData from "../../data/roleplay-akuisisi-docker.json";
import oracleData from "../../data/roleplay-oracle.json";
import dbDesignData from "../../data/roleplay-db-design.json";
import auditData from "../../data/roleplay-audit.json";

interface Props {
  session: Session;
  sessionId: string;
}

export default function RoleplayPanel({ session, sessionId }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const roleplay = session.roleplay || { activeModule: null, currentSlide: 0, totalPages: 0 };
  
  const [localModule, setLocalModule] = useState<string>('pt-denmas');
  const [localSlide, setLocalSlide] = useState(0);

  const isActive = !!roleplay.activeModule;
  
  // If active, use active module and slide. If not, use local selections.
  const activeModuleType = isActive ? roleplay.activeModule : localModule;
  const currentSlideIdx = isActive ? roleplay.currentSlide : localSlide;
  
  const slidesData = activeModuleType === 'duckdb' ? duckDbData : 
                     activeModuleType === 'docker' ? dockerData : 
                     activeModuleType === 'oracle' ? oracleData : 
                     activeModuleType === 'db-design' ? dbDesignData : 
                     activeModuleType === 'audit' ? auditData : ptDenmasData;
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
      updateRoleplayState(sessionId, { currentSlide: clamped });
    } else {
      setLocalSlide(clamped);
    }
  };

  const prev = () => goTo(currentSlideIdx - 1);
  const next = () => goTo(currentSlideIdx + 1);

  const togglePresentation = () => {
    if (isActive) {
      // Stop
      updateRoleplayState(sessionId, { activeModule: null });
    } else {
      // Start
      updateRoleplayState(sessionId, {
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
              Roleplay Games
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
            className={`text-sm border-0 bg-slate-50 text-slate-700 rounded-xl px-3 py-1.5 font-medium focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer ${isActive ? "opacity-60 cursor-not-allowed" : "hover:bg-slate-100"}`}
          >
            <option value="pt-denmas">Misi: PT. Denmas Makmur (MySQL)</option>
            <option value="duckdb">Misi: Toko Serba Ada (DuckDB)</option>
            <option value="docker">Misi: Akuisisi Docker Bike Shop</option>
            <option value="oracle">Misi: Instalasi Oracle XE & HR</option>
            <option value="db-design">Bootcamp: Perancangan Basis Data</option>
            <option value="audit">Misi: Auditor Internal (DuckDB)</option>
          </select>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              let printModule = activeModuleType;
              if (activeModuleType === 'docker') printModule = 'roleplay-docker';
              if (activeModuleType === 'oracle') printModule = 'roleplay-oracle';
              if (activeModuleType === 'audit') printModule = 'roleplay-audit';
              window.open(`/print/${printModule}`, '_blank');
            }}
            className="flex items-center gap-1.5 px-3 py-2 text-sm font-semibold rounded-xl transition-all shadow-sm bg-white text-slate-700 hover:bg-slate-50 border border-slate-200"
            title="Cetak materi ke PDF"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
              <path fillRule="evenodd" d="M7.875 1.5C6.839 1.5 6 2.34 6 3.375v2.99c-.426.053-.851.11-1.274.174-1.454.218-2.476 1.483-2.476 2.917v6.294a3 3 0 0 0 3 3h.27l-.155 1.705A1.875 1.875 0 0 0 7.232 22.5h9.536a1.875 1.875 0 0 0 1.867-2.045l-.155-1.705h.27a3 3 0 0 0 3-3V9.456c0-1.434-1.022-2.7-2.476-2.917A48.716 48.716 0 0 0 18 6.366V3.375c0-1.036-.84-1.875-1.875-1.875h-8.25ZM16.5 6.205v-2.83A.375.375 0 0 0 16.125 3h-8.25a.375.375 0 0 0-.375.375v2.83a49.353 49.353 0 0 1 9 0Zm-.217 8.265c.178.018.317.16.333.337l.526 5.784a.375.375 0 0 1-.374.409H7.232a.375.375 0 0 1-.374-.409l.526-5.784a.373.373 0 0 1 .333-.337 41.741 41.741 0 0 1 8.566 0Zm.967-3.97a.75.75 0 0 1 .75-.75h.008a.75.75 0 0 1 .75.75v.008a.75.75 0 0 1-.75.75H18a.75.75 0 0 1-.75-.75V10.5ZM15 16.5a.75.75 0 0 0-.75-.75h-4.5a.75.75 0 0 0 0 1.5h4.5a.75.75 0 0 0 .75-.75Z" clipRule="evenodd" />
            </svg>
            Export PDF
          </button>
          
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
