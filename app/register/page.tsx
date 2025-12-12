'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000';

const setCookie = (name: string, value: string, days = 7) => {
  if (typeof document === 'undefined') return;
  const expires = new Date(Date.now() + days * 864e5).toUTCString();
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`;
};

export default function RegisterPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const payload: Record<string, string> = {
        username,
        password,
        ...(email ? { email } : {}),
        ...(fullName ? { fullName } : {}),
      };

      const res = await fetch(`${API_BASE}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      const responseData = data?.data ?? data;

      if (!res.ok || !data?.success) {
        throw new Error(data?.message || 'Registrasi gagal');
      }

      const token = responseData?.token as string | undefined;
      const refreshToken = responseData?.refreshToken as string | undefined;

      if (token) {
        setCookie('token', token);
      }
      if (refreshToken) {
        setCookie('refreshToken', refreshToken);
      }

      setSuccess(data?.message || 'Registrasi berhasil. Silakan login.');
      setTimeout(
        () => router.replace(token ? '/dashboard' : '/login'),
        800
      );
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Registrasi gagal';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <div className="mx-auto flex max-w-3xl flex-col gap-8 px-6 py-16">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-sky-300">Register</p>
          <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Buat akun Finpro DB</h1>
          <p className="mt-3 text-sm text-slate-300">
            Form ini terhubung ke backend /api/auth/register. Token disimpan jika backend mengirimkannya.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6 shadow-2xl">
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-sm font-semibold text-slate-100">Username</label>
                <input
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                  placeholder="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-100">Email (opsional)</label>
                <input
                  type="email"
                  className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                  placeholder="email@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-100">Password</label>
              <input
                type="password"
                className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                placeholder="Minimal 8 karakter"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-slate-100">Nama lengkap (opsional)</label>
              <input
                className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                placeholder="John Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            {error && (
              <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                {error}
              </div>
            )}
            {success && (
              <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-xl bg-sky-400 px-4 py-3 text-sm font-semibold text-slate-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-sky-300 disabled:cursor-not-allowed disabled:bg-sky-500/60"
            >
              {loading ? 'Memproses...' : 'Register'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-300">
            Sudah punya akun?{' '}
            <Link className="font-semibold text-sky-300 hover:text-sky-200" href="/login">
              Login
            </Link>
          </p>
          <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-xs text-slate-400">
            Jika backend mengirim token/refresh token, akan disimpan di cookie (path=/, 7 hari) dan Anda
            langsung diarahkan ke dashboard.
          </div>
        </div>
      </div>
    </div>
  );
}
