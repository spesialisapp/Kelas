import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createSession as createSessionInFirestore } from '../../lib/firestore';

export default function CreateSessionForm() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [trainerName, setTrainerName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!title.trim()) {
      setError('Judul sesi wajib diisi');
      return;
    }
    if (!trainerName.trim()) {
      setError('Nama trainer wajib diisi');
      return;
    }

    setLoading(true);
    try {
      const { sessionId } = await createSessionInFirestore({
        title: title.trim(),
        description: '',
        trainerName: trainerName.trim(),
        password: password.trim(),
      });
      navigate(`/trainer/${sessionId}`);
    } catch (err) {
      console.error('Failed to create session:', err);
      setError('Gagal membuat sesi. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-1.5">
        <label htmlFor="session-title" className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
          Judul Sesi
        </label>
        <input
          id="session-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Contoh: Workshop React Fundamentals"
          disabled={loading}
          className="input-premium disabled:opacity-50"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="trainer-name" className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
          Nama Trainer
        </label>
        <input
          id="trainer-name"
          type="text"
          value={trainerName}
          onChange={(e) => setTrainerName(e.target.value)}
          placeholder="Contoh: Budi Santoso"
          disabled={loading}
          className="input-premium disabled:opacity-50"
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="session-password" className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
          Password Trainer
        </label>
        <input
          id="session-password"
          type="text"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Kunci akses untuk mode Trainer"
          disabled={loading}
          className="input-premium disabled:opacity-50"
        />
        <p className="text-[10px] text-slate-400">Anda butuh password ini untuk mengakses Dashboard Trainer.</p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs text-red-600">
          {error}
        </div>
      )}

      <button type="submit" disabled={loading || !title.trim() || !trainerName.trim() || !password.trim()} className="btn-primary mt-4 disabled:opacity-50 disabled:cursor-not-allowed">
        {loading ? (
          <>
            <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Membuat sesi...
          </>
        ) : (
          <>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M5 12h14"/>
            </svg>
            Buat Sesi
          </>
        )}
      </button>
    </form>
  );
}
