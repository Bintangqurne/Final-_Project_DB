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

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  setLoading(true);
  setError(null);

  try {
    const res = await fetch(`${API_BASE}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.message || "Login gagal");
    }

    console.log(data);
    
    const token = data.data.token;
    const roles = data.data.user.roles || [];
    
    setCookie("token", token);
    // Simpan roles sebagai comma-separated string, bukan JSON
    setCookie("roles", roles.join(','));
    setCookie("user", JSON.stringify(data.data.user));

    // Redirect berdasarkan role - roles adalah array dari response
    const isAdmin = roles.includes('admin') || roles.includes('superadmin');
    const isCashier = roles.includes('cashier') || roles.includes('staff');
    console.log('Roles:', roles, 'IsAdmin:', isAdmin, 'IsCashier:', isCashier);
    
    if (isAdmin) {
      router.replace("/admin/dashboard");
    } else if (isCashier) {
      router.replace("/cashier/pos");
    } else {
      router.replace("/catalog");
    }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Login gagal';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      <div className="mx-auto flex max-w-3xl flex-col gap-8 px-6 py-16">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-sky-300">Masuk</p>
          <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Login ke Finpro DB</h1>
          <p className="mt-3 text-sm text-slate-300">
            Gunakan kredensial Anda. Token disimpan di cookie (demo), siap diganti integrasi API.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-800 bg-slate-900/70 p-6 shadow-2xl">
          <form className="space-y-5" onSubmit={handleSubmit}>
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
              <label className="text-sm font-semibold text-slate-100">Password</label>
              <input
                type="password"
                className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-sky-400 focus:outline-none"
                placeholder="********"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center rounded-xl bg-sky-400 px-4 py-3 text-sm font-semibold text-slate-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-sky-300 disabled:cursor-not-allowed disabled:bg-sky-500/60"
            >
              {loading ? 'Memproses...' : 'Login'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-300">
            Belum punya akun?{' '}
            <Link className="font-semibold text-sky-300 hover:text-sky-200" href="/register">
              Register
            </Link>
          </p>
          <div className="mt-4 rounded-xl border border-slate-800 bg-slate-900/60 p-3 text-xs text-slate-400">
            Token disimpan di cookie (path=/, 7 hari). Ganti handler ini dengan panggilan API auth
            backend saat siap.
          </div>
        </div>
      </div>
    </div>
  );
}
