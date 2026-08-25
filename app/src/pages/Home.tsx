import { useState } from 'react';
import CreateSessionForm from '../components/Session/CreateSessionForm';
import SessionList from '../components/Session/SessionList';

type Tab = 'list' | 'create';

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>('list');

  return (
    <div className="w-full max-w-md animate-fade-in">

      {/* ── Branding ──────────────────────────── */}
      <div className="mb-10 text-center">
        {/* Logo */}
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-xl shadow-indigo-300/40">
          <svg width="32" height="32" viewBox="0 0 14 14" fill="none">
            <rect x="1" y="1" width="5" height="5" rx="1.5" fill="white" opacity="0.95"/>
            <rect x="8" y="1" width="5" height="5" rx="1.5" fill="white" opacity="0.65"/>
            <rect x="1" y="8" width="5" height="5" rx="1.5" fill="white" opacity="0.65"/>
            <rect x="8" y="8" width="5" height="5" rx="1.5" fill="white" opacity="0.4"/>
          </svg>
        </div>

        {/* Title */}
        <h1 className="mb-2 text-4xl font-black tracking-tight">
          <span className="gradient-text">Kelas</span>
        </h1>
        <p className="mb-5 text-sm text-slate-500">
          AI Classroom Operating System
        </p>

        {/* Feature badges */}
        <div className="flex flex-wrap justify-center gap-2">
          {['Zero Login', 'Mobile First', 'AI Powered', 'Realtime'].map((f) => (
            <span
              key={f}
              className="rounded-full border border-indigo-100 bg-white/80 px-3 py-1 text-xs font-medium text-indigo-600 shadow-sm"
            >
              {f}
            </span>
          ))}
        </div>
      </div>

      {/* ── Card ──────────────────────────────── */}
      <div className="rounded-2xl border border-white/80 bg-white/85 p-7 shadow-2xl shadow-slate-200/80 backdrop-blur-md">
        {/* Tab switcher */}
        <div className="relative mb-6 flex rounded-xl bg-slate-100 p-1">
          {/* Sliding indicator */}
          <div
            className="absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-lg bg-white shadow-sm transition-transform duration-200"
            style={{ transform: `translateX(${activeTab === 'create' ? 'calc(100% + 8px)' : '0'})` }}
          />
          <button
            onClick={() => setActiveTab('list')}
            className={`relative z-10 flex-1 rounded-md px-3 py-2.5 text-sm font-semibold transition-colors duration-200 ${
              activeTab === 'list' ? 'text-slate-900' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            Daftar Kelas
          </button>
          <button
            onClick={() => setActiveTab('create')}
            className={`relative z-10 flex-1 rounded-md px-3 py-2.5 text-sm font-semibold transition-colors duration-200 ${
              activeTab === 'create' ? 'text-slate-900' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            Buat Sesi
          </button>
        </div>

        {/* Forms */}
        <div className="animate-fade-in" key={activeTab}>
          {activeTab === 'list' ? <SessionList /> : <CreateSessionForm />}
        </div>
      </div>

      {/* ── Footer hint ───────────────────────── */}
      <p className="mt-6 text-center text-xs text-slate-400">
        Buat sesi untuk mengajar · Gabung dengan kode dari trainer
      </p>
    </div>
  );
}
