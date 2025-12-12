'use client'

import { useState, useEffect } from 'react'
import { MagnifyingGlassIcon, EyeIcon } from '@heroicons/react/24/outline'

type Sale = {
  id: number
  invoiceNo: string
  saleType: string
  subtotal: number | string
  totalDiscount: number | string
  grandTotal: number | string
  paymentStatus: string
  transactedAt: string
  details: Array<{
    id: number
    productId: number
    quantity: number
    unitPrice: number | string
    product: {
      name: string
    }
  }>
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000'

const formatCurrency = (value: number | string) => {
  const num = typeof value === 'string' ? Number(value) : value
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num)
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('id-ID', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export default function SalesPage() {
  const [sales, setSales] = useState<Sale[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null)

  useEffect(() => {
    const getCookie = (name: string) => {
      if (typeof document === 'undefined') return null
      const value = `; ${document.cookie}`
      const parts = value.split(`; ${name}=`)
      if (parts.length === 2) return parts.pop()!.split(';').shift() || null
      return null
    }

    const fetchSales = async () => {
      try {
        const token = getCookie('token')
        if (!token) return

        const res = await fetch(`${API_BASE}/api/sales?limit=100`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'ngrok-skip-browser-warning': 'true',
          },
          cache: 'no-store',
        })

        if (res.ok) {
          const data = await res.json()
          setSales(data.data || [])
        }
      } catch (err) {
        console.error('Error fetching sales:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchSales()
  }, [])

  const filteredSales = sales.filter(sale =>
    sale.invoiceNo.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Riwayat Penjualan</h1>
        <p className="mt-2 text-sm text-gray-600">Kelola dan lihat semua penjualan offline Anda</p>
      </div>

      {/* Search */}
      <div className="relative">
        <MagnifyingGlassIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
        <input
          type="text"
          placeholder="Cari nomor invoice..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full rounded-lg border border-gray-300 pl-10 pr-4 py-2 text-sm focus:border-emerald-500 focus:outline-none"
        />
      </div>

      {/* Sales Table */}
      <div className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-6 text-center text-gray-600">Memuat data...</div>
        ) : filteredSales.length === 0 ? (
          <div className="p-6 text-center text-gray-600">Tidak ada penjualan</div>
        ) : (
          <table className="w-full">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Invoice</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Tanggal</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Tipe</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Items</th>
                <th className="px-6 py-3 text-right text-sm font-semibold text-gray-900">Total</th>
                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Status</th>
                <th className="px-6 py-3 text-center text-sm font-semibold text-gray-900">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredSales.map((sale) => (
                <tr key={sale.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{sale.invoiceNo}</td>
                  <td className="px-6 py-4 text-sm text-gray-600">{formatDate(sale.transactedAt)}</td>
                  <td className="px-6 py-4 text-sm">
                    <span className="inline-flex rounded-full bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-800">
                      {sale.saleType}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-600">{sale.details.length} item</td>
                  <td className="px-6 py-4 text-right text-sm font-semibold text-gray-900">
                    {formatCurrency(sale.grandTotal)}
                  </td>
                  <td className="px-6 py-4 text-sm">
                    <span className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                      sale.paymentStatus === 'paid'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {sale.paymentStatus}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <button
                      onClick={() => setSelectedSale(sale)}
                      className="inline-flex items-center gap-2 rounded-lg bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-700 hover:bg-emerald-200"
                    >
                      <EyeIcon className="h-4 w-4" />
                      Lihat
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Detail Modal */}
      {selectedSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-2xl rounded-lg border border-gray-200 bg-white p-6 shadow-lg">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Detail Penjualan</h2>
              <button
                onClick={() => setSelectedSale(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-600">Invoice</p>
                  <p className="font-semibold text-gray-900">{selectedSale.invoiceNo}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Tanggal</p>
                  <p className="font-semibold text-gray-900">{formatDate(selectedSale.transactedAt)}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Tipe Penjualan</p>
                  <p className="font-semibold text-gray-900">{selectedSale.saleType}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Status Pembayaran</p>
                  <p className="font-semibold text-gray-900">{selectedSale.paymentStatus}</p>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <h3 className="font-semibold text-gray-900 mb-3">Item Penjualan</h3>
                <div className="space-y-2">
                  {selectedSale.details.map((detail) => {
                    const unitPrice = typeof detail.unitPrice === 'string' ? Number(detail.unitPrice) : detail.unitPrice
                    return (
                      <div key={detail.id} className="flex justify-between text-sm">
                        <span className="text-gray-600">
                          {detail.product.name} x {detail.quantity}
                        </span>
                        <span className="font-medium text-gray-900">
                          {formatCurrency(detail.quantity * unitPrice)}
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium text-gray-900">{formatCurrency(selectedSale.subtotal)}</span>
                </div>
                {(() => {
                  const discount = typeof selectedSale.totalDiscount === 'string' ? Number(selectedSale.totalDiscount) : selectedSale.totalDiscount
                  return discount > 0 ? (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Diskon</span>
                      <span className="font-medium text-gray-900">-{formatCurrency(discount)}</span>
                    </div>
                  ) : null
                })()}
                <div className="flex justify-between border-t border-gray-200 pt-2 font-semibold">
                  <span className="text-gray-900">Total</span>
                  <span className="text-emerald-600 text-lg">{formatCurrency(selectedSale.grandTotal)}</span>
                </div>
              </div>

              <button
                onClick={() => setSelectedSale(null)}
                className="w-full rounded-lg bg-gray-200 px-4 py-2 font-semibold text-gray-900 hover:bg-gray-300"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
