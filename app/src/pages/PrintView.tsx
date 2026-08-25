import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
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

export default function PrintView() {
  const { module } = useParams();
  const [slides, setSlides] = useState<{content: string}[]>([]);
  const [moduleTitle, setModuleTitle] = useState('');

  useEffect(() => {
    switch(module) {
      case 'docker':
        setSlides(dockerSlidesData);
        setModuleTitle('Docker Analytics');
        break;
      case 'neo4j':
        setSlides(neo4jSlidesData);
        setModuleTitle('Neo4j Analytics');
        break;
      case 'oracle':
        setSlides(oracleSlidesData);
        setModuleTitle('Oracle XE (Windows)');
        break;
      case 'metabase':
        setSlides(metabaseSlidesData);
        setModuleTitle('Metabase Analytics');
        break;
      case 'pt-denmas':
        setSlides(roleplayPtDenmasData);
        setModuleTitle('Roleplay: PT. Denmas Makmur');
        break;
      case 'duckdb':
        setSlides(roleplayDuckDbData);
        setModuleTitle('Roleplay: Toko Serba Ada (DuckDB)');
        break;
      case 'roleplay-docker':
        setSlides(roleplayDockerData);
        setModuleTitle('Roleplay: Akuisisi Docker');
        break;
      case 'roleplay-oracle':
        setSlides(roleplayOracleData);
        setModuleTitle('Roleplay: Instalasi Oracle XE & HR');
        break;
      case 'db-design':
        setSlides(roleplayDbDesignData);
        setModuleTitle('Bootcamp: Perancangan Basis Data');
        break;
      case 'roleplay-audit':
        setSlides(roleplayAuditData);
        setModuleTitle('Roleplay: Auditor Internal (DuckDB)');
        break;
      case 'sql':
      default:
        setSlides(sqlSlidesData);
        setModuleTitle('SQL (BikeShop)');
        break;
    }
  }, [module]);

  useEffect(() => {
    // Trigger print automatically after a short delay to allow rendering
    if (slides.length > 0) {
      setTimeout(() => {
        window.print();
      }, 1000);
    }
  }, [slides]);

  return (
    <div id="print-area" className="bg-white min-h-screen text-slate-900 print:bg-white print:m-0 print:p-0 absolute inset-0 z-50">
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-8 print:max-w-none print:w-full print:py-0 print:px-0">
        
        {/* Print Header - Optional branding or title */}
        <div className="hidden print:block mb-8 pb-4 border-b-2 border-slate-200">
          <h1 className="text-2xl font-bold text-slate-800">Hands-On: {moduleTitle}</h1>
          <p className="text-slate-500 text-sm">Spesialis Kelas - Exported Material</p>
        </div>

        {/* Not-print-mode overlay (so users know what's happening) */}
        <div className="print:hidden bg-indigo-50 border border-indigo-100 text-indigo-700 px-4 py-3 rounded-lg mb-8 flex items-center justify-between">
          <div>
            <strong>Mempersiapkan dokumen PDF...</strong>
            <p className="text-sm">Jendela pencetakan (Print) akan otomatis terbuka. Pastikan Anda memilih ukuran kertas <strong>A4</strong> dan mematikan header/footer bawaan browser jika ingin lebih bersih.</p>
          </div>
          <button 
            onClick={() => window.print()}
            className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition-colors whitespace-nowrap ml-4"
          >
            Cetak Manual
          </button>
        </div>

        <div className="space-y-12 print:space-y-0">
          {slides.map((slide, index) => (
            <div key={index} className="print-slide-container relative print:py-6">
              {/* Optional: Add page breaks logic here via CSS classes if needed, 
                  but typically `page-break-inside: avoid` on child elements is better. */}
              
              <div className="prose prose-slate max-w-none prose-headings:font-bold prose-a:text-indigo-600 prose-pre:bg-slate-900 prose-pre:text-slate-50">
                <MarkdownSlide content={slide.content} />
              </div>
              
              {/* Page separator for non-print view */}
              {index < slides.length - 1 && (
                <div className="print:hidden my-12 border-b-2 border-dashed border-slate-200" />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
