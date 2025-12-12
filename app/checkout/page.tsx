'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000';

type CartItem = {
  id: number;
  quantity: number;
  unitPrice: number | string;
  product: {
    id: number;
    name: string;
    description?: string | null;
    sellingPrice?: number | string;
  };
};

type CartResponse = {
  cartId: number;
  items: CartItem[];
};

type Address = {
  id: number;
  label?: string | null;
  fullAddress: string;
  city?: string | null;
  province?: string | null;
  postalCode?: string | null;
  isDefault?: boolean;
};

type DeliveryProvider = {
  id: number;
  name: string;
  baseCost: number | string | null;
};

type PaymentChannel = {
  id: number;
  name: string;
  isOnline: boolean;
  description?: string | null;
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

const formatCurrency = (value?: number | string | null) => {
  const num = typeof value === 'string' ? Number(value) : value;
  if (Number.isNaN(num) || num === undefined || num === null) return 'Rp0';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num);
};

export default function CheckoutPage() {
  const router = useRouter();
  const [token, setToken] = useState<string | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [providers, setProviders] = useState<DeliveryProvider[]>([]);
  const [selectedProviderId, setSelectedProviderId] = useState<number | null>(null);
  const [channels, setChannels] = useState<PaymentChannel[]>([]);
  const [selectedChannelId, setSelectedChannelId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    const t = getTokenFromCookie();
    setToken(t);
    if (!t) {
      setLoading(false);
      setError('Anda belum login. Silakan login untuk checkout.');
      return;
    }

    const fetchData = async () => {
      try {
        const [cartRes, profileRes, deliveryRes, channelRes] = await Promise.all([
          fetch(`${API_BASE}/api/customer/cart`, {
          headers: { 
            Authorization: `Bearer ${t}`,
            'ngrok-skip-browser-warning': 'true',
          },
        }),
          fetch(`${API_BASE}/api/customer/me`, {
          headers: { 
            Authorization: `Bearer ${t}`,
            'ngrok-skip-browser-warning': 'true',
          },
        }),
          fetch(`${API_BASE}/api/customer/delivery/providers`, {
          headers: { 
            Authorization: `Bearer ${t}`,
            'ngrok-skip-browser-warning': 'true',
          },
        }),
          fetch(`${API_BASE}/api/payments/channels`, {
          headers: { 
            Authorization: `Bearer ${t}`,
            'ngrok-skip-browser-warning': 'true',
          },
        }),
        ]);

        const cartJson = (await cartRes.json()) as ApiResponse<CartResponse>;
        if (!cartRes.ok || !cartJson?.success) {
          throw new Error(cartJson?.message || 'Gagal memuat keranjang');
        }
        setCartItems(cartJson.data.items || []);

        const profileJson = (await profileRes.json()) as ApiResponse<{
          addresses: Address[];
        }>;
        if (!profileRes.ok || !profileJson?.success) {
          throw new Error(profileJson?.message || 'Gagal memuat profil');
        }
        const addr = profileJson.data.addresses || [];
        setAddresses(addr);
        const defaultAddr = addr.find((a) => a.isDefault) || addr[0];
        setSelectedAddressId(defaultAddr ? defaultAddr.id : null);

        const deliveryJson = (await deliveryRes.json()) as ApiResponse<DeliveryProvider[]>;
        if (deliveryRes.ok && deliveryJson?.success) {
          setProviders(deliveryJson.data || []);
          if (deliveryJson.data?.length) {
            setSelectedProviderId(deliveryJson.data[0].id);
          }
        }

        const channelJson = (await channelRes.json()) as ApiResponse<PaymentChannel[]>;
        if (channelRes.ok && channelJson?.success) {
          setChannels(channelJson.data || []);
          if (channelJson.data?.length) {
            setSelectedChannelId(channelJson.data[0].id);
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Terjadi kesalahan';
        setError(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const subtotal = useMemo(
    () =>
      cartItems.reduce(
        (sum, item) =>
          sum + item.quantity * Number(item.unitPrice ?? item.product.sellingPrice ?? 0),
        0
      ),
    [cartItems]
  );

  const selectedProvider = providers.find((p) => p.id === selectedProviderId);
  const deliveryFee = selectedProvider ? Number(selectedProvider.baseCost || 0) : 0;
  const grandTotal = subtotal + deliveryFee;

  const handleSubmit = async () => {
    if (!token) {
      router.push('/login');
      return;
    }
    if (!cartItems.length) {
      setError('Keranjang kosong');
      return;
    }
    if (!selectedAddressId) {
      setError('Pilih alamat pengiriman terlebih dahulu');
      return;
    }
    if (!selectedChannelId) {
      setError('Pilih metode pembayaran terlebih dahulu');
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      // Step 1: Checkout dari cart - membuat order dan clear cart
      const checkoutRes = await fetch(`${API_BASE}/api/customer/checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        credentials: 'include',
        body: JSON.stringify({
          deliveryRequired: !!selectedProviderId,
          notes: '',
        }),
      });

      const checkoutJson = await checkoutRes.json();
      const sale = checkoutJson?.data;
      if (!checkoutRes.ok || !checkoutJson?.success || !sale?.id) {
        throw new Error(checkoutJson?.message || 'Gagal membuat order');
      }

      // Step 2: Initiate payment dengan address dan channel yang dipilih
      const paymentRes = await fetch(`${API_BASE}/api/customer/payments/initiate`, {
        method: 'POST',
        headers: { 
            Authorization: `Bearer ${token}`, 
            'ngrok-skip-browser-warning': 'true',
            'Content-Type': 'application/json',
          },
          cache: 'no-store',
        body: JSON.stringify({
          saleId: sale.id,
          channelId: selectedChannelId,
          addressId: selectedAddressId,
        }),
      });

      const paymentJson = await paymentRes.json();
      if (!paymentRes.ok || !paymentJson?.success) {
        throw new Error(paymentJson?.message || 'Gagal memulai pembayaran');
      }

      const snapToken = paymentJson?.data?.snapToken;
      if (!snapToken) {
        throw new Error('Snap token tidak diterima dari server');
      }

      // Open Midtrans Snap payment modal
      if (typeof window !== 'undefined' && (window as any).snap) {
        (window as any).snap.pay(snapToken, {
          onSuccess: function (result: any) {
            console.log('Payment success:', result);
            setSuccess('Pembayaran berhasil! Terima kasih telah berbelanja.');
            
            // Wait a bit for webhook to process, then redirect
            setTimeout(() => {
              router.push(`/orders/${sale.id}`);
            }, 3000);
          },
          onPending: function (result: any) {
            console.log('Payment pending:', result);
            setSuccess('Pembayaran sedang diproses. Silakan tunggu...');
            
            // For pending, wait longer for webhook to process
            setTimeout(() => {
              router.push(`/orders/${sale.id}`);
            }, 5000);
          },
          onError: function (result: any) {
            console.error('Payment error:', result);
            setError('Pembayaran gagal. Silakan coba lagi.');
          },
          onClose: function () {
            console.log('Payment modal closed');
            setSuccess('Jendela pembayaran ditutup. Mengecek status pembayaran...');
            
            // When modal is closed, check payment status after a delay
            setTimeout(() => {
              router.push(`/orders/${sale.id}`);
            }, 2000);
          },
        });
      } else {
        throw new Error('Midtrans Snap tidak tersedia');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Checkout gagal';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Script
        src="https://app.sandbox.midtrans.com/snap/snap.js"
        data-client-key={process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || ''}
        strategy="lazyOnload"
      />
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-sky-700">
              Checkout
            </p>
            <h1 className="text-3xl font-semibold text-slate-900">Ringkasan Pembayaran</h1>
            <p className="text-sm text-slate-600">
              Pilih alamat dan metode pengiriman. Order akan dibuat otomatis saat checkout.
            </p>
          </div>
          <Link
            href="/cart"
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-slate-400 hover:text-slate-900"
          >
            Kembali ke keranjang
          </Link>
        </div>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}
        {success && (
          <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
            {success}
          </div>
        )}

        {loading ? (
          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-4">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="h-24 animate-pulse rounded-2xl bg-slate-200/70" />
              ))}
            </div>
            <div className="h-48 animate-pulse rounded-2xl bg-slate-200/70" />
          </div>
        ) : (
          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            <div className="space-y-6 lg:col-span-2">
              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-slate-900">Alamat Pengiriman</h2>
                  <Link
                    href="/profile"
                    className="text-sm font-semibold text-sky-600 hover:text-sky-500"
                  >
                    Kelola alamat
                  </Link>
                </div>
                {addresses.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-600">
                    Belum ada alamat. Tambahkan di halaman profil untuk melanjutkan.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {addresses.map((addr) => (
                      <label
                        key={addr.id}
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-3 text-sm ${
                          selectedAddressId === addr.id
                            ? 'border-sky-400 bg-sky-50'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="address"
                          className="mt-1 h-4 w-4"
                          checked={selectedAddressId === addr.id}
                          onChange={() => setSelectedAddressId(addr.id)}
                        />
                        <div>
                          <p className="font-semibold text-slate-900">
                            {addr.label || 'Alamat'} {addr.isDefault ? '• Utama' : ''}
                          </p>
                          <p className="text-slate-600">{addr.fullAddress}</p>
                          <p className="text-slate-500">
                            {[addr.city, addr.province, addr.postalCode].filter(Boolean).join(', ')}
                          </p>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-lg font-semibold text-slate-900">Pengiriman</h2>
                {providers.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-600">
                    Belum ada penyedia pengiriman aktif. Biaya kirim belum dihitung.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {providers.map((prov) => (
                      <label
                        key={prov.id}
                        className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-3 text-sm ${
                          selectedProviderId === prov.id
                            ? 'border-sky-400 bg-sky-50'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-900">{prov.name}</span>
                          <span className="text-slate-600">Pengiriman reguler</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-semibold text-slate-900">
                            {formatCurrency(prov.baseCost)}
                          </span>
                          <input
                            type="radio"
                            name="delivery"
                            className="h-4 w-4"
                            checked={selectedProviderId === prov.id}
                            onChange={() => setSelectedProviderId(prov.id)}
                          />
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-lg font-semibold text-slate-900">Metode Pembayaran</h2>
                {channels.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-600">
                    Belum ada metode pembayaran tersedia.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {channels.map((channel) => (
                      <label
                        key={channel.id}
                        className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-3 text-sm ${
                          selectedChannelId === channel.id
                            ? 'border-sky-400 bg-sky-50'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-900">{channel.name}</span>
                          {channel.description && (
                            <span className="text-slate-600">{channel.description}</span>
                          )}
                        </div>
                        <input
                          type="radio"
                          name="payment"
                          className="h-4 w-4"
                          checked={selectedChannelId === channel.id}
                          onChange={() => setSelectedChannelId(channel.id)}
                        />
                      </label>
                    ))}
                  </div>
                )}
              </section>

              <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="text-lg font-semibold text-slate-900">Detail Keranjang</h2>
                {cartItems.length === 0 ? (
                  <p className="mt-2 text-sm text-slate-600">Keranjang kosong.</p>
                ) : (
                  <div className="mt-4 space-y-4">
                    {cartItems.map((item) => (
                      <div key={item.id} className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{item.product.name}</p>
                          <p className="text-xs text-slate-600">Qty {item.quantity}</p>
                        </div>
                        <p className="text-sm font-semibold text-slate-900">
                          {formatCurrency(
                            item.quantity *
                              Number(item.unitPrice ?? item.product.sellingPrice ?? 0)
                          )}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </div>

            <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h3 className="text-lg font-semibold text-slate-900">Ringkasan</h3>
              <div className="space-y-2 text-sm text-slate-700">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Pengiriman</span>
                  <span>{selectedProvider ? formatCurrency(deliveryFee) : '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Diskon</span>
                  <span>—</span>
                </div>
                <div className="mt-3 flex justify-between text-base font-semibold text-slate-900">
                  <span>Total</span>
                  <span>{formatCurrency(grandTotal)}</span>
                </div>
              </div>
              <button
                onClick={handleSubmit}
                disabled={submitting || !cartItems.length}
                className="mt-4 w-full rounded-full bg-sky-500 px-4 py-3 text-sm font-semibold text-white shadow hover:bg-sky-400 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {submitting ? 'Memproses...' : 'Lanjut ke Pembayaran'}
              </button>
              <p className="text-xs text-slate-500">
                Setelah klik, order akan dibuat dari keranjang dan Anda akan diarahkan ke halaman pembayaran Midtrans.
              </p>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
