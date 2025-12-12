/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { ShoppingBagIcon } from '@heroicons/react/24/outline';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000';

const getTokenFromCookie = () => {
  if (typeof document === 'undefined') return null;
  const value = `; ${document.cookie}`;
  const parts = value.split('; token=');
  if (parts.length === 2) return parts.pop()!.split(';').shift() || null;
  return null;
};

export function Navbar() {
  const [token, setToken] = useState<string | null>(null);
  const [cartCount, setCartCount] = useState<number>(0);

  useEffect(() => {
    setToken(getTokenFromCookie());
  }, []);

  useEffect(() => {
    const fetchCartCount = async () => {
      if (!token) {
        setCartCount(0);
        return;
      }
      try {
        const res = await fetch(`${API_BASE}/api/customer/cart`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const json = await res.json();
        if (!res.ok || !json?.success) {
          throw new Error(json?.message || 'Gagal memuat keranjang');
        }
        setCartCount((json.data?.items || []).reduce((sum: number, item: any) => sum + (item.quantity || 0), 0));
      } catch {
        setCartCount(0);
      }
    };
    fetchCartCount();
  }, [token]);

  return (
    <header className="border-b border-slate-200 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold text-slate-900">
          <Image
            src="https://tailwindui.com/plus-assets/img/logos/mark.svg?color=indigo&shade=600"
            alt="Finpro"
            width={28}
            height={28}
          />
          <span>Finpro Pharmacy</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm font-semibold text-slate-700">
          <Link href="/catalog" className="hover:text-slate-900">
            Katalog
          </Link>
          <Link href="/orders" className="hover:text-slate-900">
            Pesanan
          </Link>
          <Link href="/payment" className="hover:text-slate-900">
            Pembayaran
          </Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link
            href="/cart"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 text-slate-700 hover:border-slate-300 hover:text-slate-900"
          >
            <ShoppingBagIcon className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-sky-500 px-1 text-[11px] font-semibold text-white">
                {cartCount}
              </span>
            )}
          </Link>
          {token ? (
            <Link
              href="/profile"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-indigo-500 text-xs font-bold text-white"
            >
              Me
            </Link>
          ) : (
            <Link
              href="/login"
              className="rounded-full border border-slate-300 px-3 py-1.5 text-sm font-semibold text-slate-700 hover:border-slate-400 hover:text-slate-900"
            >
              Login
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
