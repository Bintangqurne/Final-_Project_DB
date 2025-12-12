'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000';
const ITEMS_PER_PAGE = 4;

type Product = {
  id: number;
  name: string;
  code?: string;
  sellingPrice?: number | string;
  description?: string | null;
  composition?: string | null;
  dosage?: string | null;
  unit?: string | null;
  category?: { name: string } | null;
  stock?: { onHand: number; reserved: number } | null;
};

type ApiResponse<T> = {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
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
  return new Intl.NumberFormat('id-ID', { 
    style: 'currency', 
    currency: 'IDR', 
    maximumFractionDigits: 0 
  }).format(num);
};

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [relatedLoading, setRelatedLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/catalog/products/${params.id}`, {
          headers: { 'ngrok-skip-browser-warning': 'true' },
          cache: 'no-store',
        });
        const data = (await res.json()) as ApiResponse<Product>;
        if (!res.ok || !data.success) throw new Error(data.message || 'Gagal memuat produk');
        setProduct(data.data);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Gagal memuat produk';
        setError(msg);
      } finally {
        setLoading(false);
      }
    };
    if (params.id) fetchProduct();
  }, [params.id]);

  useEffect(() => {
    const fetchRelatedProducts = async () => {
      setRelatedLoading(true);
      try {
        const res = await fetch(
          `${API_BASE}/api/catalog/products?page=${currentPage}&limit=${ITEMS_PER_PAGE}`,
          {
            headers: { 'ngrok-skip-browser-warning': 'true' },
            cache: 'no-store',
          }
        );
        const data = (await res.json()) as ApiResponse<Product[]>;
        if (!res.ok || !data.success) throw new Error(data.message || 'Gagal memuat produk terkait');
        setRelatedProducts(data.data);
        if (data.meta) {
          setTotalPages(data.meta.totalPages);
        }
      } catch (err) {
        console.error('Error fetching related products:', err);
      } finally {
        setRelatedLoading(false);
      }
    };
    fetchRelatedProducts();
  }, [currentPage]);

  const handleAddToCart = async () => {
    const token = getTokenFromCookie();
    if (!token) {
      setShowLoginPrompt(true);
      return;
    }
    if (!product) return;
    try {
      const res = await fetch(`${API_BASE}/api/customer/cart`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        credentials: 'include',
        body: JSON.stringify({ productId: product.id, quantity: 1 }),
      });
      const data = (await res.json()) as ApiResponse<unknown>;
      if (!res.ok || !data.success) throw new Error(data.message || 'Gagal menambah ke keranjang');
      setToast('Produk ditambahkan ke keranjang');
      setTimeout(() => setToast(null), 2000);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal menambah ke keranjang';
      setError(msg);
    }
  };

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 sm:py-24 lg:max-w-7xl lg:px-8">
        {loading ? (
          <p className="text-center text-sm text-gray-600">Memuat...</p>
        ) : error ? (
          <div className="rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        ) : product ? (
          <>
            {/* Product Detail Section */}
            <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-x-8">
              {/* Image gallery */}
              <div className="flex flex-col">
                <div className="aspect-h-1 aspect-w-1 w-full overflow-hidden rounded-lg">
                  <img
                    alt={product.name}
                    src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=900&q=80"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              {/* Product info */}
              <div className="mt-10 px-4 sm:mt-16 sm:px-0 lg:mt-0">
                <h1 className="text-3xl font-bold tracking-tight text-gray-900">{product.name}</h1>
                
                <div className="mt-3">
                  <h2 className="sr-only">Product information</h2>
                  <p className="text-3xl tracking-tight text-gray-900">{formatCurrency(product.sellingPrice)}</p>
                </div>

                <div className="mt-6">
                  <h3 className="sr-only">Description</h3>
                  <div className="space-y-6 text-base text-gray-700">
                    <p>{product.description || product.composition || 'Deskripsi belum tersedia'}</p>
                  </div>
                </div>

                <div className="mt-6">
                  <div className="flex items-center">
                    <span className="text-sm text-gray-600">Kategori: </span>
                    <span className="ml-2 text-sm font-medium text-gray-900">
                      {product.category?.name || 'Umum'}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center">
                    <span className="text-sm text-gray-600">Stok: </span>
                    <span className="ml-2 text-sm font-medium text-gray-900">
                      {product.stock?.onHand ?? 0} unit
                    </span>
                  </div>
                  {product.unit && (
                    <div className="mt-2 flex items-center">
                      <span className="text-sm text-gray-600">Satuan: </span>
                      <span className="ml-2 text-sm font-medium text-gray-900">{product.unit}</span>
                    </div>
                  )}
                  {product.dosage && (
                    <div className="mt-4 rounded-md border border-gray-200 bg-gray-50 px-4 py-3">
                      <p className="text-sm font-medium text-gray-900">Dosis</p>
                      <p className="mt-1 text-sm text-gray-600">{product.dosage}</p>
                    </div>
                  )}
                </div>

                <div className="mt-10 flex">
                  <button
                    onClick={handleAddToCart}
                    className="flex max-w-xs flex-1 items-center justify-center rounded-md border border-transparent bg-indigo-600 px-8 py-3 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-50 sm:w-full"
                  >
                    Tambah ke keranjang
                  </button>
                </div>
              </div>
            </div>

            {/* Related Products Section */}
            <section aria-labelledby="related-heading" className="mt-24 border-t border-gray-200 pt-16">
              <h2 id="related-heading" className="text-xl font-bold text-gray-900">
                Customers also bought
              </h2>

              {relatedLoading ? (
                <div className="mt-8 text-center text-sm text-gray-600">Memuat produk...</div>
              ) : relatedProducts.length > 0 ? (
                <div className="mt-8 grid grid-cols-1 gap-y-12 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-4 xl:gap-x-8">
                  {relatedProducts.map((relatedProduct) => (
                    <div key={relatedProduct.id}>
                      <div className="relative">
                        <div className="relative h-72 w-full overflow-hidden rounded-lg">
                          <img 
                            alt={relatedProduct.name} 
                            src="https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=600&q=80"
                            className="h-full w-full object-cover" 
                          />
                        </div>
                        <div className="relative mt-4">
                          <h3 className="text-sm font-medium text-gray-900">{relatedProduct.name}</h3>
                          <p className="mt-1 text-sm text-gray-500">{relatedProduct.category?.name || 'Umum'}</p>
                        </div>
                        <div className="absolute inset-x-0 top-0 flex h-72 items-end justify-end overflow-hidden rounded-lg p-4">
                          <div
                            aria-hidden="true"
                            className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black opacity-50"
                          />
                          <p className="relative text-lg font-semibold text-white">{formatCurrency(relatedProduct.sellingPrice)}</p>
                        </div>
                      </div>
                      <div className="mt-6">
                        <a
                          href={`/catalog/${relatedProduct.id}`}
                          className="relative flex items-center justify-center rounded-md border border-transparent bg-gray-100 px-8 py-2 text-sm font-medium text-gray-900 hover:bg-gray-200"
                        >
                          Lihat Detail<span className="sr-only">, {relatedProduct.name}</span>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-8 text-center text-sm text-gray-600">Tidak ada produk</div>
              )}

            </section>
          </>
        ) : null}
      </div>

      {/* Login Prompt Modal */}
      {showLoginPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-sm rounded-lg border border-gray-200 bg-white p-6 shadow-xl">
            <h3 className="text-lg font-semibold text-gray-900">Login diperlukan</h3>
            <p className="mt-2 text-sm text-gray-600">Silakan login untuk menambahkan ke keranjang.</p>
            <div className="mt-4 flex gap-3">
              <a
                href="/login"
                className="flex-1 rounded-md bg-indigo-600 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Login
              </a>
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

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-4 right-4 rounded-md border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800 shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}