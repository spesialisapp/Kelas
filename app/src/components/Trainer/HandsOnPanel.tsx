import { useState, useRef, useEffect } from 'react';
import type { Session } from '../../types';
import { updateHandsOnState } from '../../lib/firestore';
import MarkdownSlide from '../Shared/MarkdownSlide';
import sqlSlidesData from '../../data/sql-slides.json';
import dockerSlidesData from '../../data/docker-slides.json';
import neo4jSlidesData from '../../data/neo4j-slides.json';
import oracleSlidesData from '../../data/oracle-slides.json';
import metabaseSlidesData from '../../data/metabase-slides.json';

interface Props {
  session: Session;
  sessionId: string;
}

export default function HandsOnPanel({ session, sessionId }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const handsOn = session.handsOn || { activeModule: null, currentSlide: 0, totalPages: 0 };
  
  const [localModule, setLocalModule] = useState<'sql' | 'docker' | 'neo4j' | 'oracle' | 'metabase'>('sql');
  const [localSlide, setLocalSlide] = useState(0);

  const isActive = handsOn.activeModule === 'sql' || handsOn.activeModule === 'docker' || handsOn.activeModule === 'neo4j' || handsOn.activeModule === 'oracle' || handsOn.activeModule === 'metabase';
  
  // If active, use active module and slide. If not, use local selections.
  const activeModuleType = isActive ? handsOn.activeModule : localModule;
  const currentSlideIdx = isActive ? handsOn.currentSlide : localSlide;
  
  const slidesData = activeModuleType === 'docker' ? dockerSlidesData : 
                     activeModuleType === 'neo4j' ? neo4jSlidesData : 
                     activeModuleType === 'oracle' ? oracleSlidesData :
                     activeModuleType === 'metabase' ? metabaseSlidesData :
                     sqlSlidesData;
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
      updateHandsOnState(sessionId, { currentSlide: clamped });
    } else {
      setLocalSlide(clamped);
    }
  };

  const prev = () => goTo(currentSlideIdx - 1);
  const next = () => goTo(currentSlideIdx + 1);

  const togglePresentation = () => {
    if (isActive) {
      // Stop
      updateHandsOnState(sessionId, { activeModule: null });
    } else {
      // Start
      updateHandsOnState(sessionId, {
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
              Hands-On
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
                setLocalModule(e.target.value as 'sql' | 'docker' | 'neo4j' | 'oracle' | 'metabase');
                setLocalSlide(0);
              }
            }}
            disabled={isActive}
            className={`text-sm border-0 bg-slate-50 text-slate-700 rounded-xl px-3 py-1.5 font-medium focus:ring-2 focus:ring-indigo-500 outline-none cursor-pointer ${isActive ? 'opacity-60 cursor-not-allowed' : 'hover:bg-slate-100'}`}
          >
            <option value="sql">SQL (BikeShop)</option>
            <option value="docker">Docker</option>
            <option value="neo4j">Neo4j</option>
            <option value="oracle">Oracle XE (Windows)</option>
            <option value="metabase">Metabase Analytics</option>
          </select>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={() => window.open(`/print/${activeModuleType}`, '_blank')}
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
            className={`px-4 py-2 text-sm font-semibold rounded-xl transition-all shadow-sm ${
              isActive 
                ? "bg-red-50 text-red-600 hover:bg-red-100 border border-red-200" 
                : "bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-200"
            }`}
          >
            {isActive ? 'Hentikan Live Sync' : 'Mulai Live ke Peserta'}
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div 
        ref={containerRef}
        className={`flex-1 flex flex-col min-h-0 bg-slate-50 relative ${isFullscreen ? 'bg-white' : ''}`}
      >
        {/* Progress Bar */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-slate-100 z-20">
          <div 
            className="h-full bg-indigo-500 transition-all duration-300 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Slide Content */}
        <div className="flex-1 relative overflow-hidden">
          {currentSlide && (
            <MarkdownSlide content={currentSlide.content} key={currentSlide.id} />
          )}
        </div>

        {/* Controls */}
        <div className="h-16 flex-shrink-0 bg-white border-t border-slate-200 px-4 md:px-8 flex items-center justify-between z-10">
          <div className="flex items-center gap-4">
            <button
              onClick={toggleFullscreen}
              className="w-10 h-10 flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 transition-colors"
              title="Fullscreen"
            >
              {isFullscreen ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"></path></svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"></path></svg>
              )}
            </button>
            <div className="hidden sm:block text-sm font-medium text-slate-500">
              {progressPercent}% Selesai
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={prev}
              disabled={currentSlideIdx <= 0}
              className="px-4 py-2 rounded-xl text-sm font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Mundur
            </button>
            <span className="text-sm font-medium text-slate-500 min-w-[3rem] text-center">
              {currentSlideIdx + 1}
            </span>
            <button
              onClick={next}
              disabled={currentSlideIdx >= totalSlides - 1}
              className="px-4 py-2 rounded-xl text-sm font-semibold bg-indigo-50 text-indigo-700 hover:bg-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Lanjut
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
