import { useState } from 'react';
import API from '/src/api.js';

export default function Login({ onLoginSuccess }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await API.post('/auth/login/', {
        username,
        password,
      });

      localStorage.setItem('jwt_access_token', response.data.access);
      localStorage.setItem('jwt_refresh_token', response.data.refresh);

      if (onLoginSuccess) {
        onLoginSuccess(response.data.access);
      }

    } catch (err) {
      console.error(err);
      setError('Invalid system credentials provided.');
    } finally {
      setLoading(false);
    }
  };

  /*const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await API.post('/auth/login/', { username, password });
      localStorage.setItem('jwt_access_token', response.data.access);
      localStorage.setItem('jwt_refresh_token', response.data.refresh);
      if (onLoginSuccess) onLoginSuccess();
    } catch (err) {
      setError('Invalid system credentials provided.');
    } finally {
      setLoading(false);
    }
  };*/

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4">
      <div className="w-full max-w-md rounded-2xl bg-slate-900 p-8 border border-slate-800 shadow-2xl">
        <h2 className="text-center text-2xl font-bold tracking-tight text-sky-400">INVENTORY DASHBOARD</h2>
        <p className="mt-1 text-center text-sm text-slate-400">Sign in to unlock your dashboard!</p>

        {error && <div className="mt-4 rounded-lg bg-rose-950/50 border border-rose-800 p-3 text-sm text-rose-300">{error}</div>}

        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-sky-500">Username</label>
            <input type="text" required className="mt-1 w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-slate-200 placeholder-slate-600 outline-none focus:border-sky-500" value={username} onChange={(e) => setUsername(e.target.value)} />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-sky-500">Password</label>
            <input type="password" required className="mt-1 w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-slate-200 placeholder-slate-600 outline-none focus:border-sky-500" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button type="submit" disabled={loading} className="w-full rounded-lg bg-sky-600 py-2.5 text-sm font-semibold text-white shadow-lg hover:bg-sky-500 transition disabled:opacity-40">
            {loading ? 'Authenticating...' : 'LOGIN'}
          </button>
        </form>
      </div>
    </div>
  );
}
