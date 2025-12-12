'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000';

type OrderDetail = {
  id: number;
  invoiceNo: string;
  grandTotal: number;
  paymentStatus: 'pending' | 'paid' | 'failed';
  deliveryRequired: boolean;
  createdAt: string;
  details: Array<{
    id: number;
    productId: number;
    quantity: number;
    unitPrice: number;
    product: {
      name: string;
    };
  }>;
  deliveryOrders: Array<{
    id: number;
    deliveryNo: string;
    deliveryFee: number;
    destinationAddress: string;
    deliveryStatus: string;
  }>;
  payments: Array<{
    id: number;
    amount: number;
    status: 'pending' | 'paid' | 'failed';
    provider: string;
    paidAt: string | null;
  }>;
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

export default function OrderDetailPage() {
  const params = useParams();
  const orderId = params.id as string;
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = getTokenFromCookie();
    if (!token) {
      setError('Anda belum login');
      setLoading(false);
      return;
    }

    const fetchOrder = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/customer/orders/${orderId}`, {
          headers: { 
            Authorization: `Bearer ${token}`, 
            'ngrok-skip-browser-warning': 'true', 
          },
          cache: 'no-store',
        });
        const data = (await res.json()) as ApiResponse<OrderDetail>;
        if (!res.ok || !data?.success) {
          throw new Error(data?.message || 'Gagal memuat order');
        }
        setOrder(data.data);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Gagal memuat order';
        setError(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <main className="mx-auto max-w-4xl px-6 py-10">
          <p className="text-center text-slate-600">Memuat order...</p>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <main className="mx-auto max-w-4xl px-6 py-10">
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {error || 'Order tidak ditemukan'}
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const payment = order.payments?.[0];
  const delivery = order.deliveryOrders?.[0];
  const statusColor = {
    pending: 'bg-yellow-100 text-yellow-800',
    paid: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <main className="mx-auto max-w-4xl px-6 py-10">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Detail Order</h1>
          <p className="mt-2 text-slate-600">Invoice: {order.invoiceNo}</p>
        </div>

        {/* Status Cards */}
        <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Payment Status */}
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-sm text-slate-600">Status Pembayaran</p>
            <div className="mt-2 flex items-center gap-2">
              <span
                className={`inline-block rounded-full px-3 py-1 text-sm font-semibold ${
                  statusColor[order.paymentStatus]
                }`}
              >
                {order.paymentStatus === 'pending' && 'Menunggu'}
                {order.paymentStatus === 'paid' && 'Lunas'}
                {order.paymentStatus === 'failed' && 'Gagal'}
              </span>
            </div>
          </div>

          {/* Delivery Status */}
          {delivery && (
            <div className="rounded-lg border border-slate-200 bg-white p-4">
              <p className="text-sm text-slate-600">Status Pengiriman</p>
              <p className="mt-2 font-semibold text-slate-900">{delivery.deliveryNo}</p>
            </div>
          )}

          {/* Order Date */}
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <p className="text-sm text-slate-600">Tanggal Order</p>
            <p className="mt-2 font-semibold text-slate-900">
              {new Date(order.createdAt).toLocaleDateString('id-ID')}
            </p>
          </div>
        </div>

        {/* Order Items */}
        <div className="mb-8 rounded-lg border border-slate-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-900">Item Pesanan</h2>
          <div className="space-y-4">
            {order.details?.map((detail) => (
              <div key={detail.id} className="flex items-center justify-between border-b border-slate-200 pb-4 last:border-0">
                <div>
                  <p className="font-semibold text-slate-900">{detail.product.name}</p>
                  <p className="text-sm text-slate-600">Qty: {detail.quantity}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-slate-900">
                    {formatCurrency(detail.quantity * detail.unitPrice)}
                  </p>
                  <p className="text-sm text-slate-600">{formatCurrency(detail.unitPrice)}/item</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Delivery Info */}
        {delivery && (
          <div className="mb-8 rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">Informasi Pengiriman</h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-slate-600">Alamat Tujuan</p>
                <p className="font-semibold text-slate-900">{delivery.destinationAddress}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-600">Nomor Pengiriman</p>
                  <p className="font-semibold text-slate-900">{delivery.deliveryNo}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Biaya Pengiriman</p>
                  <p className="font-semibold text-slate-900">{formatCurrency(delivery.deliveryFee)}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Payment Info */}
        {payment && (
          <div className="mb-8 rounded-lg border border-slate-200 bg-white p-6">
            <h2 className="mb-4 text-lg font-semibold text-slate-900">Informasi Pembayaran</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <p className="text-slate-600">Metode Pembayaran</p>
                <p className="font-semibold text-slate-900 capitalize">{payment.provider}</p>
              </div>
              <div className="flex justify-between">
                <p className="text-slate-600">Jumlah Pembayaran</p>
                <p className="font-semibold text-slate-900">{formatCurrency(payment.amount)}</p>
              </div>
              {payment.paidAt && (
                <div className="flex justify-between">
                  <p className="text-slate-600">Waktu Pembayaran</p>
                  <p className="font-semibold text-slate-900">
                    {new Date(payment.paidAt).toLocaleString('id-ID')}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Summary */}
        <div className="rounded-lg border border-slate-200 bg-white p-6">
          <div className="space-y-3">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>
                {formatCurrency(
                  (order.details?.reduce((sum, d) => sum + d.quantity * d.unitPrice, 0) || 0)
                )}
              </span>
            </div>
            {delivery && (
              <div className="flex justify-between text-slate-600">
                <span>Pengiriman</span>
                <span>{formatCurrency(delivery.deliveryFee)}</span>
              </div>
            )}
            <div className="border-t border-slate-200 pt-3">
              <div className="flex justify-between text-lg font-bold text-slate-900">
                <span>Total</span>
                <span>{formatCurrency(order.grandTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
