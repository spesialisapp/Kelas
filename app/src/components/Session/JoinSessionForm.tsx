import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSession as getSessionFromFirestore } from '../../lib/firestore';

export default function JoinSessionForm() {
  const navigate = useNavigate();
  const [sessionCode, setSessionCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const code = sessionCode.trim().toUpperCase();

    if (!code) {
      setError('Masukkan kode sesi');
      return;
    }

    setLoading(true);
    try {
      const session = await getSessionFromFirestore(code);
      if (!session) {
        setError('Sesi tidak ditemukan. Periksa kode yang dimasukkan.');
        return;
      }
      navigate(`/join/${code}-NA`);
    } catch (err) {
      console.error('Failed to validate session:', err);
      setError('Gagal memvalidasi sesi. Periksa koneksi Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1.5">
        <label htmlFor="session-code" className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
          Kode Sesi
        </label>
        <input
          id="session-code"
          type="text"
          value={sessionCode}
          onChange={(e) => setSessionCode(e.target.value.toUpperCase())}
          placeholder="Contoh: ABC123"
          maxLength={6}
          disabled={loading}
          className="input-premium font-mono tracking-widest uppercase text-center text-base disabled:opacity-50"
        />
        <p className="text-[11px] text-slate-400 text-center">6 karakter dari trainer Anda</p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs text-red-600">
          {error}
        </div>
      )}

      <button type="submit" disabled={loading} className="btn-primary mt-4">
        {loading ? (
          <>
            <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Memvalidasi...
          </>
        ) : (
          <>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M13 12H3"/>
            </svg>
            Gabung Kelas
          </>
        )}
      </button>
    </form>
  );
}
