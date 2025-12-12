'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { getCookie } from '@/lib/auth'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000'

interface OrderDetail {
  id: number
  invoiceNo: string
  grandTotal: number
  subtotal: number
  totalDiscount: number
  tax: number
  paymentStatus: 'pending' | 'paid' | 'failed'
  saleType: string
  createdAt: string
  transactedAt: string
  buyer: {
    id: number
    username: string
    fullName: string
    email: string
    phone: string
  }
  details: Array<{
    id: number
    productId: number
    quantity: number
    unitPrice: number
    itemDiscount: number
    product: {
      id: number
      name: string
      code: string
    }
  }>
  deliveryOrders: Array<{
    id: number
    deliveryNo: string
    deliveryFee: number
    destinationAddress: string
    deliveryStatus: string
    provider: {
      name: string
    }
  }>
  payments: Array<{
    id: number
    amount: number
    status: 'pending' | 'paid' | 'failed'
    provider: string
    paidAt: string | null
    createdAt: string
  }>
}

export default function AdminOrderDetailPage() {
  const params = useParams()
  const router = useRouter()
  const orderId = params.id as string
  const [order, setOrder] = useState<OrderDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const token = getCookie('token')
        if (!token) {
          router.push('/login')
          return
        }

        const res = await fetch(`${API_BASE}/api/admin/orders/${orderId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            'ngrok-skip-browser-warning': 'true',
            'Content-Type': 'application/json',
          },
          cache: 'no-store',
        })

        if (!res.ok) {
          throw new Error('Gagal memuat order')
        }

        const data = await res.json()
        setOrder(data.data)
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Gagal memuat order'
        setError(msg)
      } finally {
        setLoading(false)
      }
    }

    fetchOrder()
  }, [orderId, router])

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'failed':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'paid':
        return 'Lunas'
      case 'pending':
        return 'Menunggu Pembayaran'
      case 'failed':
        return 'Pembayaran Gagal'
      default:
        return status
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="rounded-lg p-2 hover:bg-gray-100"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </button>
          <p className="text-gray-600">Memuat order...</p>
        </div>
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="rounded-lg p-2 hover:bg-gray-100"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </button>
        </div>
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          {error || 'Order tidak ditemukan'}
        </div>
      </div>
    )
  }

  const payment = order.payments?.[0]
  const delivery = order.deliveryOrders?.[0]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.back()}
          className="rounded-lg p-2 hover:bg-gray-100"
        >
          <ArrowLeftIcon className="h-5 w-5" />
        </button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Order Detail</h1>
          <p className="mt-1 text-sm text-gray-600">Invoice: {order.invoiceNo}</p>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {/* Payment Status */}
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="text-sm font-medium text-gray-600">Status Pembayaran</p>
          <div className="mt-3">
            <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${getStatusColor(order.paymentStatus)}`}>
              {getStatusLabel(order.paymentStatus)}
            </span>
          </div>
        </div>

        {/* Order Date */}
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="text-sm font-medium text-gray-600">Tanggal Order</p>
          <p className="mt-3 text-lg font-semibold text-gray-900">
            {new Date(order.transactedAt).toLocaleDateString('id-ID')}
          </p>
        </div>

        {/* Total */}
        <div className="rounded-lg bg-white p-6 shadow">
          <p className="text-sm font-medium text-gray-600">Total Order</p>
          <p className="mt-3 text-lg font-semibold text-gray-900">
            {formatCurrency(order.grandTotal)}
          </p>
        </div>
      </div>

      {/* Customer Info */}
      <div className="rounded-lg bg-white p-6 shadow">
        <h2 className="text-lg font-semibold text-gray-900">Informasi Pelanggan</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <p className="text-sm text-gray-600">Nama</p>
            <p className="mt-1 font-medium text-gray-900">{order.buyer.fullName || order.buyer.username}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Email</p>
            <p className="mt-1 font-medium text-gray-900">{order.buyer.email || '-'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Telepon</p>
            <p className="mt-1 font-medium text-gray-900">{order.buyer.phone || '-'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Username</p>
            <p className="mt-1 font-medium text-gray-900">{order.buyer.username}</p>
          </div>
        </div>
      </div>

      {/* Order Items */}
      <div className="rounded-lg bg-white p-6 shadow">
        <h2 className="text-lg font-semibold text-gray-900">Item Pesanan</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Produk</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Kode</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-900">Qty</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-900">Harga Unit</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-900">Diskon</th>
                <th className="px-4 py-3 text-right text-sm font-semibold text-gray-900">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {order.details.map((detail) => (
                <tr key={detail.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-900">{detail.product.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{detail.product.code}</td>
                  <td className="px-4 py-3 text-right text-sm text-gray-900">{detail.quantity}</td>
                  <td className="px-4 py-3 text-right text-sm text-gray-900">{formatCurrency(detail.unitPrice)}</td>
                  <td className="px-4 py-3 text-right text-sm text-gray-900">
                    {detail.itemDiscount > 0 ? formatCurrency(detail.itemDiscount) : '-'}
                  </td>
                  <td className="px-4 py-3 text-right text-sm font-medium text-gray-900">
                    {formatCurrency(detail.quantity * detail.unitPrice - detail.itemDiscount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delivery Info */}
      {delivery && (
        <div className="rounded-lg bg-white p-6 shadow">
          <h2 className="text-lg font-semibold text-gray-900">Informasi Pengiriman</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm text-gray-600">Nomor Pengiriman</p>
              <p className="mt-1 font-medium text-gray-900">{delivery.deliveryNo}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Kurir</p>
              <p className="mt-1 font-medium text-gray-900">{delivery.provider.name}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Biaya Pengiriman</p>
              <p className="mt-1 font-medium text-gray-900">{formatCurrency(delivery.deliveryFee)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Status Pengiriman</p>
              <p className="mt-1 font-medium text-gray-900">{delivery.deliveryStatus}</p>
            </div>
            <div className="md:col-span-2">
              <p className="text-sm text-gray-600">Alamat Tujuan</p>
              <p className="mt-1 font-medium text-gray-900">{delivery.destinationAddress}</p>
            </div>
          </div>
        </div>
      )}

      {/* Payment Info */}
      {payment && (
        <div className="rounded-lg bg-white p-6 shadow">
          <h2 className="text-lg font-semibold text-gray-900">Informasi Pembayaran</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <p className="text-sm text-gray-600">Metode Pembayaran</p>
              <p className="mt-1 font-medium text-gray-900 capitalize">{payment.provider}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Jumlah Pembayaran</p>
              <p className="mt-1 font-medium text-gray-900">{formatCurrency(payment.amount)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600">Status Pembayaran</p>
              <p className="mt-1">
                <span className={`inline-flex items-center rounded-full px-3 py-1 text-sm font-medium ${getStatusColor(payment.status)}`}>
                  {getStatusLabel(payment.status)}
                </span>
              </p>
            </div>
            {payment.paidAt && (
              <div>
                <p className="text-sm text-gray-600">Waktu Pembayaran</p>
                <p className="mt-1 font-medium text-gray-900">
                  {new Date(payment.paidAt).toLocaleString('id-ID')}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Order Summary */}
      <div className="rounded-lg bg-white p-6 shadow">
        <h2 className="text-lg font-semibold text-gray-900">Ringkasan Order</h2>
        <div className="mt-4 space-y-3">
          <div className="flex justify-between text-gray-600">
            <span>Subtotal</span>
            <span>{formatCurrency(order.subtotal)}</span>
          </div>
          {order.totalDiscount > 0 && (
            <div className="flex justify-between text-gray-600">
              <span>Diskon</span>
              <span>-{formatCurrency(order.totalDiscount)}</span>
            </div>
          )}
          {order.tax > 0 && (
            <div className="flex justify-between text-gray-600">
              <span>Pajak</span>
              <span>{formatCurrency(order.tax)}</span>
            </div>
          )}
          {delivery && (
            <div className="flex justify-between text-gray-600">
              <span>Pengiriman</span>
              <span>{formatCurrency(delivery.deliveryFee)}</span>
            </div>
          )}
          <div className="border-t border-gray-200 pt-3">
            <div className="flex justify-between text-lg font-bold text-gray-900">
              <span>Total</span>
              <span>{formatCurrency(order.grandTotal)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
