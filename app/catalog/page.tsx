'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { ArrowLongLeftIcon, ArrowLongRightIcon } from '@heroicons/react/20/solid';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000';

type Product = {
  id: number;
  name: string;
  code?: string;
  sellingPrice?: number | string;
  description?: string | null;
  category?: { name: string } | null;
  stock?: { onHand: number; reserved: number } | null;
};

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
};

const getTokenFromCookie = () => {
  if (typeof document === 'undefined') return null;
  const value = `; ${document.cookie}`;
  const parts = value.split('; token=');
  if (parts.length === 2) return parts.pop()!.split(';').shift() || null;
  return null;
};

const formatCurrency = (value?: number | string) => {
  const num = typeof value === 'string' ? Number(value) : value;
  if (Number.isNaN(num) || num === undefined) return 'Rp0';
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);
};

export default function CatalogPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pageParam = searchParams.get('page');
  const currentPage = pageParam ? parseInt(pageParam, 10) : 1;

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [totalPages, setTotalPages] = useState(1);
  const [userRole, setUserRole] = useState<string | null>(null);
  const [showOfflineSale, setShowOfflineSale] = useState(false);
  const itemsPerPage = 9;

  const handlePageChange = (page: number) => {
    router.push(`/catalog?page=${page}`);
  };

  useEffect(() => {
    // Get user role dari cookie
    if (typeof document !== 'undefined') {
      const value = `; ${document.cookie}`;
      const parts = value.split('; roles=');
      if (parts.length === 2) {
        const rolesStr = parts.pop()!.split(';').shift() || '';
        try {
          const roles = JSON.parse(decodeURIComponent(rolesStr));
          setUserRole(roles[0] || null);
        } catch {
          console.log('Could not parse roles');
        }
      }
    }

    const fetchProducts = async () => {
      try {
        const url = `${API_BASE}/api/catalog/products?page=${currentPage}&limit=${itemsPerPage}`;
        
        const res = await fetch(url, {
          headers: { 'ngrok-skip-browser-warning': 'true' },
          cache: 'no-store',
        });
        
        const data = (await res.json()) as ApiResponse<Product[]> & { meta?: { totalPages: number; total: number } };
        
        if (!res.ok || !data.success) throw new Error(data.message || 'Gagal memuat produk');
        setProducts(data.data);
        
        if (data.meta?.totalPages) {
          setTotalPages(data.meta.totalPages);
        } else {
          setTotalPages(1);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Gagal memuat produk';
        console.error('Error fetch products:', err);
        setError(msg);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [currentPage]);

  const handleAddToCart = async (productId: number) => {
    const token = getTokenFromCookie();
    
    if (!token) {
      setShowLoginPrompt(true);
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/api/customer/cart`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        credentials: 'include',
        body: JSON.stringify({ productId, quantity: 1 }),
      });
      const data = (await res.json()) as ApiResponse<unknown>;
      if (!res.ok || !data.success) throw new Error(data.message || 'Gagal menambah ke keranjang');
      setToast('Produk ditambahkan ke keranjang');
      setTimeout(() => setToast(null), 2000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menambah ke keranjang';
      console.error('Error add to cart:', err);
      setError(msg);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-24 lg:max-w-7xl lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-gray-900">Katalog Produk</h2>
            <p className="mt-2 text-sm text-gray-600">
              Jelajahi koleksi produk kami yang berkualitas
            </p>
          </div>
          {userRole === 'cashier' && (
            <button
              onClick={() => setShowOfflineSale(true)}
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
            >
              + Penjualan Offline
            </button>
          )}
        </div>

        {error && (
          <div className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-center text-sm text-gray-600">Memuat produk...</p>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-y-4 sm:grid-cols-2 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3 lg:gap-x-8">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="group relative flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-white"
                >
                  <div className="aspect-3/4 w-full bg-gray-200 group-hover:opacity-75 sm:aspect-auto sm:h-80 relative">
                    <Image
                      src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80"
                      alt={product.name}
                      fill
                      className="object-cover"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </div>
                  <div className="flex flex-1 flex-col space-y-2 p-4">
                    <h3 className="text-sm font-medium text-gray-900">
                      <Link href={`/catalog/${product.id}`}>
                        <span aria-hidden="true" className="absolute inset-0" />
                        {product.name}
                      </Link>
                    </h3>
                    <p className="text-sm text-gray-500 line-clamp-2">
                      {product.description || 'Deskripsi belum tersedia'}
                    </p>
                    <div className="flex flex-1 flex-col justify-end">
                      <p className="text-sm italic text-gray-500">
                        {product.category?.name || 'Umum'} • Stok {product.stock?.onHand ?? 0}
                      </p>
                      <p className="text-base font-medium text-gray-900">
                        {formatCurrency(product.sellingPrice)}
                      </p>
                    </div>
                  </div>
                  <div className="p-4 pt-0">
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        handleAddToCart(product.id);
                      }}
                      className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                    >
                      Tambah ke keranjang
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-12 space-y-4">
                <nav className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                    className="inline-flex items-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ArrowLongLeftIcon aria-hidden="true" className="h-5 w-5" />
                    Sebelumnya
                  </button>

                  <div className="flex flex-wrap items-center justify-center gap-2">
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                      <button
                        key={page}
                        onClick={() => handlePageChange(page)}
                        aria-current={page === currentPage ? 'page' : undefined}
                        className={`inline-flex h-10 w-10 items-center justify-center rounded-md text-sm font-medium transition-colors ${
                          page === currentPage
                            ? 'bg-indigo-600 text-white'
                            : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        {page}
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                    className="inline-flex items-center gap-2 rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Selanjutnya
                    <ArrowLongRightIcon aria-hidden="true" className="h-5 w-5" />
                  </button>
                </nav>

                <div className="text-center text-sm text-gray-600">
                  Halaman <span className="font-semibold text-gray-900">{currentPage}</span> dari{' '}
                  <span className="font-semibold text-gray-900">{totalPages}</span>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {showLoginPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-sm rounded-lg border border-gray-200 bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900">Login diperlukan</h3>
            <p className="mt-2 text-sm text-gray-600">Silakan login untuk menambahkan ke keranjang.</p>
            <div className="mt-4 flex gap-3">
              <Link
                href="/login"
                className="flex-1 rounded-md bg-indigo-600 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-indigo-500"
              >
                Login
              </Link>
              <button
                onClick={() => setShowLoginPrompt(false)}
                className="flex-1 rounded-md border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-4 right-4 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800 shadow-lg">
          {toast}
        </div>
      )}

      {/* Offline Sale Modal */}
      {showOfflineSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-2xl rounded-lg border border-gray-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Penjualan Offline</h3>
              <button
                onClick={() => setShowOfflineSale(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            <p className="mt-2 text-sm text-gray-600">
              Buat penjualan untuk pembeli offline (tanpa login)
            </p>

            <div className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Nama Pembeli</label>
                <input
                  type="text"
                  placeholder="Nama pelanggan"
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Nomor Telepon (Opsional)</label>
                <input
                  type="tel"
                  placeholder="08xx-xxxx-xxxx"
                  className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Pilih Produk</label>
                <div className="mt-2 max-h-64 overflow-y-auto rounded-md border border-gray-300">
                  {products.slice(0, 5).map((product) => (
                    <label key={product.id} className="flex items-center gap-3 border-b border-gray-200 px-4 py-3 hover:bg-gray-50">
                      <input type="checkbox" className="rounded" />
                      <div className="flex-1">
                        <p className="text-sm font-medium text-gray-900">{product.name}</p>
                        <p className="text-xs text-gray-500">{formatCurrency(product.sellingPrice)}</p>
                      </div>
                      <input
                        type="number"
                        min="1"
                        defaultValue="1"
                        className="w-16 rounded border border-gray-300 px-2 py-1 text-sm"
                      />
                    </label>
                  ))}
                </div>
              </div>

              <div className="rounded-md bg-gray-50 p-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-medium text-gray-900">Rp0</span>
                </div>
                <div className="mt-2 flex justify-between text-sm">
                  <span className="text-gray-600">Diskon:</span>
                  <input
                    type="number"
                    min="0"
                    defaultValue="0"
                    className="w-24 rounded border border-gray-300 px-2 py-1 text-right text-sm"
                  />
                </div>
                <div className="mt-2 flex justify-between border-t border-gray-200 pt-2 font-semibold text-gray-900">
                  <span>Total:</span>
                  <span>Rp0</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowOfflineSale(false)}
                  className="flex-1 rounded-md border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  onClick={() => {
                    setToast('Penjualan offline berhasil dibuat');
                    setShowOfflineSale(false);
                    setTimeout(() => setToast(null), 2000);
                  }}
                  className="flex-1 rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
                >
                  Simpan Penjualan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}