'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000';

type Order = {
  id: number;
  invoiceNo: string;
  grandTotal: number;
  paymentStatus: 'pending' | 'paid' | 'failed';
  createdAt: string;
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
  return parts.length === 2 ? parts.pop()?.split(';').shift() : null;
};

const formatCurrency = (value: number | string) => {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(num);
};

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = getTokenFromCookie();
    if (!token) {
      setError('Anda belum login');
      setLoading(false);
      return;
    }

    const fetchOrders = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/customer/orders`, {
          headers: { 
            Authorization: `Bearer ${token}`, 
            'ngrok-skip-browser-warning': 'true', 
          },
          cache: 'no-store',
        });
        const data = (await res.json()) as ApiResponse<Order[]>;
        if (!res.ok || !data?.success) {
          throw new Error(data?.message || 'Gagal memuat order');
        }
        setOrders(data.data || []);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Gagal memuat order';
        setError(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const statusColor = {
    pending: 'bg-yellow-100 text-yellow-800',
    paid: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
  };

  const statusLabel = {
    pending: 'Menunggu Pembayaran',
    paid: 'Lunas',
    failed: 'Pembayaran Gagal',
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <main className="mx-auto max-w-6xl px-6 py-10">
          <p className="text-center text-slate-600">Memuat order...</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-6xl px-6 py-10">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Riwayat Pesanan</h1>
          <p className="mt-2 text-slate-600">Lihat semua pesanan Anda</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error}
          </div>
        )}

        {/* Empty State */}
        {!error && orders.length === 0 && (
          <div className="rounded-lg border border-slate-200 bg-white p-12 text-center">
            <p className="text-slate-600">Anda belum memiliki pesanan</p>
            <Link
              href="/products"
              className="mt-4 inline-block rounded-full bg-sky-500 px-6 py-2 text-sm font-semibold text-white hover:bg-sky-400"
            >
              Mulai Belanja
            </Link>
          </div>
        )}

        {/* Orders Table */}
        {orders.length > 0 && (
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full">
              <thead className="border-b border-slate-200 bg-slate-50">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                    Invoice
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                    Tanggal
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                    Total
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-slate-900">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b border-slate-200 hover:bg-slate-50">
                    <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                      {order.invoiceNo}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {new Date(order.createdAt).toLocaleDateString('id-ID')}
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                      {formatCurrency(order.grandTotal)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                          statusColor[order.paymentStatus]
                        }`}
                      >
                        {statusLabel[order.paymentStatus]}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Link
                        href={`/orders/${order.id}`}
                        className="text-sm font-semibold text-sky-600 hover:text-sky-700"
                      >
                        Lihat Detail
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
