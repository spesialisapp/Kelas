import { useState, useRef, useEffect } from 'react';

export default function Timer() {
  const [minutes, setMinutes] = useState(5);
  const [inputMinutes, setInputMinutes] = useState('5');
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (isRunning && secondsLeft > 0) {
      intervalRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            setIsFinished(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning, secondsLeft]);

  const formatTime = (total: number) => {
    const m = Math.floor(total / 60);
    const s = total % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleStart = () => {
    if (secondsLeft === 0) {
      const total = parseInt(inputMinutes, 10) || 5;
      setMinutes(total);
      setSecondsLeft(total * 60);
    }
    setIsFinished(false);
    setIsRunning(true);
  };

  const handlePause = () => {
    setIsRunning(false);
  };

  const handleReset = () => {
    setIsRunning(false);
    setIsFinished(false);
    setSecondsLeft(0);
  };

  const handleSetMinutes = (val: string) => {
    setInputMinutes(val);
    if (!isRunning) {
      const total = parseInt(val, 10) || 0;
      setSecondsLeft(total * 60);
    }
  };

  const progress = minutes > 0 ? (secondsLeft / (minutes * 60)) * 100 : 0;
  const isLow = progress < 20 && progress > 0;

  const ringColor = isFinished ? '#ef4444' : isLow ? '#f59e0b' : '#6366f1';

  return (
    <div className="flex flex-col items-center gap-4 p-6 bg-slate-50 rounded-2xl border border-slate-100 w-64">
      {/* Time display with ring */}
      <div className="relative w-36 h-36">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          {/* Track */}
          <circle cx="60" cy="60" r="52" fill="none" stroke="#e2e8f0" strokeWidth="6" />
          {/* Progress */}
          <circle
            cx="60"
            cy="60"
            r="52"
            fill="none"
            stroke={ringColor}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 52}`}
            strokeDashoffset={`${2 * Math.PI * 52 * (1 - progress / 100)}`}
            className="transition-all duration-1000"
            style={{
              filter: isFinished ? 'drop-shadow(0 0 6px rgba(239,68,68,0.5))' : undefined,
            }}
          />
        </svg>
        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span
            className={`text-3xl font-black tabular-nums ${
              isFinished ? 'text-red-500 animate-flash' : isLow ? 'text-amber-500' : 'text-slate-800'
            }`}
          >
            {secondsLeft > 0 ? formatTime(secondsLeft) : '00:00'}
          </span>
          {isRunning && (
            <span className="text-[10px] text-slate-400 uppercase tracking-wider mt-0.5">berjalan</span>
          )}
        </div>
      </div>

      {/* Input */}
      {!isRunning && secondsLeft === 0 && (
        <div className="flex items-center gap-2 animate-fade-in">
          <input
            type="number"
            min={1}
            max={120}
            value={inputMinutes}
            onChange={(e) => handleSetMinutes(e.target.value)}
            className="w-16 text-center text-sm py-1.5 rounded-lg border border-slate-200 bg-white focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all font-semibold"
          />
          <span className="text-xs text-slate-400 font-medium">menit</span>
        </div>
      )}

      {/* Finished message */}
      {isFinished && (
        <p className="text-sm text-red-500 font-bold animate-fade-in">
          ⏰ Waktu habis!
        </p>
      )}

      {/* Controls */}
      <div className="flex items-center gap-2">
        {!isRunning ? (
          <button
            onClick={handleStart}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-500 text-white hover:bg-indigo-600 transition-all shadow-sm shadow-indigo-200"
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>
            {secondsLeft > 0 ? 'Lanjut' : 'Mulai'}
          </button>
        ) : (
          <button
            onClick={handlePause}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 transition-all"
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
            Jeda
          </button>
        )}
        <button
          onClick={handleReset}
          className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 transition-all"
        >
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.15"/></svg>
          Reset
        </button>
      </div>
    </div>
  );
}
