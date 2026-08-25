import { Outlet, useLocation } from 'react-router-dom';

export default function Shell() {
  const location = useLocation();
  const isTrainer = location.pathname.startsWith('/trainer/');
  const isJoin = location.pathname.startsWith('/join/');

  // Trainer dashboard & participant view: full-screen, no shell wrapper
  if (isTrainer || isJoin) {
    return <Outlet />;
  }

  return (
    <div
      className="flex min-h-screen flex-col"
      style={{ background: 'linear-gradient(135deg, #f8fafc 0%, #eef2ff 100%)' }}
    >
      {/* Premium Header */}
      <header className="sticky top-0 z-50 border-b border-white/60 bg-white/70 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
          <a href="/" className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 shadow-sm">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <rect x="1" y="1" width="5" height="5" rx="1.5" fill="white" opacity="0.9"/>
                <rect x="8" y="1" width="5" height="5" rx="1.5" fill="white" opacity="0.6"/>
                <rect x="1" y="8" width="5" height="5" rx="1.5" fill="white" opacity="0.6"/>
                <rect x="8" y="8" width="5" height="5" rx="1.5" fill="white" opacity="0.4"/>
              </svg>
            </div>
            <span className="text-sm font-bold tracking-tight text-slate-900">Kelas</span>
          </a>
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-indigo-100 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-600">
              Beta
            </span>
          </div>
        </div>
      </header>

      {/* Main content — fills remaining height and centers children */}
      <main className="flex flex-1 items-center justify-center px-6 py-10">
        <Outlet />
      </main>
    </div>
  );
}
