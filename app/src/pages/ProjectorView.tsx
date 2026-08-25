import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { listenToSession, listenToPresentation } from '../lib/firestore';
import type { Session, PresentationState } from '../types';
import { Document, Page, pdfjs } from 'react-pdf';
import workerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import MarkdownSlide from '../components/Shared/MarkdownSlide';
import sqlSlidesData from '../data/sql-slides.json';
import dockerSlidesData from '../data/docker-slides.json';
import neo4jSlidesData from '../data/neo4j-slides.json';
import oracleSlidesData from '../data/oracle-slides.json';
import metabaseSlidesData from '../data/metabase-slides.json';
import roleplayPtDenmasData from '../data/roleplay-pt-denmas.json';
import roleplayDuckDbData from '../data/roleplay-duckdb.json';
import roleplayDockerData from '../data/roleplay-akuisisi-docker.json';
import roleplayOracleData from '../data/roleplay-oracle.json';
import roleplayDbDesignData from '../data/roleplay-db-design.json';
import roleplayAuditData from '../data/roleplay-audit.json';

// Set up react-pdf worker
pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

export default function ProjectorView() {
  const { sessionId } = useParams<{ sessionId: string }>();
  const [session, setSession] = useState<Session | null>(null);
  const [presentation, setPresentation] = useState<PresentationState | null>(null);
  const [loading, setLoading] = useState(true);
  
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerDim, setContainerDim] = useState({ width: window.innerWidth, height: window.innerHeight });
  const [pdfPageBase, setPdfPageBase] = useState({ width: 800, height: 450 });

  useEffect(() => {
    if (!sessionId) return;
    const unsubSession = listenToSession(sessionId, (s) => {
      setSession(s);
      setLoading(false);
    });
    const unsubPresentation = listenToPresentation(sessionId, setPresentation);
    
    return () => {
      unsubSession();
      unsubPresentation();
    };
  }, [sessionId]);

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        setContainerDim({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight
        });
      }
    };
    
    window.addEventListener('resize', handleResize);
    handleResize(); // Initial measurement
    
    // Also use ResizeObserver for more robust tracking
    const observer = new ResizeObserver((entries) => {
      if (entries[0]) {
        setContainerDim({
          width: entries[0].contentRect.width,
          height: entries[0].contentRect.height
        });
      }
    });
    
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    
    return () => {
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
    };
  }, [presentation?.pdfUrl]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white">
        <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p>Memuat Proyektor...</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-black text-white">
        <h2 className="text-xl">Sesi tidak ditemukan</h2>
      </div>
    );
  }

  const pageScale = Math.min(
    containerDim.width / pdfPageBase.width,
    containerDim.height / pdfPageBase.height
  ); // Fill exact space, no padding

  return (
    <div ref={containerRef} className="w-screen h-screen bg-black overflow-hidden flex flex-col items-center justify-center">
      {presentation?.isBlackScreen ? (
        <div className="w-full h-full flex items-center justify-center bg-black">
          {/* Black screen active */}
        </div>
      ) : (session?.roleplay?.activeModule) && session.roleplay.currentSlide >= 0 ? (
        <div className="w-full h-full bg-white flex flex-col">
          <MarkdownSlide content={(
            session.roleplay.activeModule === 'duckdb' ? roleplayDuckDbData : 
            session.roleplay.activeModule === 'docker' ? roleplayDockerData :
            session.roleplay.activeModule === 'oracle' ? roleplayOracleData :
            session.roleplay.activeModule === 'db-design' ? roleplayDbDesignData :
            session.roleplay.activeModule === 'audit' ? roleplayAuditData :
            roleplayPtDenmasData
          )[session.roleplay.currentSlide]?.content || ''} />
        </div>
      ) : (session?.handsOn?.activeModule === 'sql' || session?.handsOn?.activeModule === 'docker' || session?.handsOn?.activeModule === 'neo4j' || session?.handsOn?.activeModule === 'oracle' || session?.handsOn?.activeModule === 'metabase') && session.handsOn.currentSlide >= 0 ? (
        <div className="w-full h-full bg-white flex flex-col">
          <MarkdownSlide content={(session.handsOn.activeModule === 'docker' ? dockerSlidesData : session.handsOn.activeModule === 'neo4j' ? neo4jSlidesData : session.handsOn.activeModule === 'oracle' ? oracleSlidesData : session.handsOn.activeModule === 'metabase' ? metabaseSlidesData : sqlSlidesData)[session.handsOn.currentSlide]?.content || ''} />
        </div>
      ) : presentation?.pdfUrl ? (
        <div className="flex items-center justify-center w-full h-full">
          <Document
            file={presentation.pdfUrl}
            loading={
              <div className="flex items-center gap-3 text-white">
                <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25"/><path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" className="opacity-75"/></svg>
                Memuat Slide...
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
            />
          </Document>
        </div>
      ) : (
        <div className="text-white text-xl">Menunggu presentasi...</div>
      )}
    </div>
  );
}
