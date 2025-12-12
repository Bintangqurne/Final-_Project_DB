'use client'

import { useState, useEffect } from 'react'
import { CalendarIcon } from '@heroicons/react/24/outline'

type Sale = {
  id: number
  grandTotal: number | string
  saleType: string
  details: Array<{ id: number }>
}

type SaleStats = {
  totalSales: number
  totalRevenue: number
  totalItems: number
  averageTransaction: number
  salesByType: Record<string, number>
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000'

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value)
}

export default function ReportsPage() {
  const [stats, setStats] = useState<SaleStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  useEffect(() => {
    const getCookie = (name: string) => {
      if (typeof document === 'undefined') return null
      const value = `; ${document.cookie}`
      const parts = value.split(`; ${name}=`)
      if (parts.length === 2) return parts.pop()!.split(';').shift() || null
      return null
    }

    const fetchStats = async () => {
      try {
        const token = getCookie('token')
        if (!token) return

        let url = `${API_BASE}/api/sales?limit=1000`
        if (startDate) url += `&startDate=${startDate}`
        if (endDate) url += `&endDate=${endDate}`

        const res = await fetch(url, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'ngrok-skip-browser-warning': 'true',
          },
          cache: 'no-store',
        })

        if (res.ok) {
          const data = await res.json()
          const sales: Sale[] = data.data || []

          // Calculate stats
          const totalSales = sales.length
          const totalRevenue = sales.reduce((sum: number, sale: Sale) => {
            const amount = typeof sale.grandTotal === 'string' ? Number(sale.grandTotal) : sale.grandTotal
            return sum + amount
          }, 0)
          const totalItems = sales.reduce((sum: number, sale: Sale) => sum + sale.details.length, 0)
          const averageTransaction = totalSales > 0 ? totalRevenue / totalSales : 0

          // Group by type
          const salesByType: Record<string, number> = {}
          sales.forEach((sale: Sale) => {
            salesByType[sale.saleType] = (salesByType[sale.saleType] || 0) + 1
          })

          setStats({
            totalSales,
            totalRevenue,
            totalItems,
            averageTransaction,
            salesByType,
          })
        }
      } catch (err) {
        console.error('Error fetching stats:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchStats()
  }, [startDate, endDate])

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Laporan Penjualan</h1>
        <p className="mt-2 text-sm text-gray-600">Analisis penjualan dan performa bisnis Anda</p>
      </div>

      {/* Date Filter */}
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h2 className="font-semibold text-gray-900 mb-4">Filter Tanggal</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Dari Tanggal</label>
            <div className="relative">
              <CalendarIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-lg border border-gray-300 pl-10 pr-4 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Sampai Tanggal</label>
            <div className="relative">
              <CalendarIcon className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-lg border border-gray-300 pl-10 pr-4 py-2 text-sm focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      {loading ? (
        <div className="text-center text-gray-600">Memuat laporan...</div>
      ) : stats ? (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {/* Total Sales */}
            <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-medium text-gray-600">Total Penjualan</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">{stats.totalSales}</p>
              <p className="mt-1 text-xs text-gray-500">transaksi</p>
            </div>

            {/* Total Revenue */}
            <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-medium text-gray-600">Total Pendapatan</p>
              <p className="mt-2 text-2xl font-bold text-emerald-600">{formatCurrency(stats.totalRevenue)}</p>
              <p className="mt-1 text-xs text-gray-500">dari semua penjualan</p>
            </div>

            {/* Total Items */}
            <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-medium text-gray-600">Total Item Terjual</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">{stats.totalItems}</p>
              <p className="mt-1 text-xs text-gray-500">produk</p>
            </div>

            {/* Average Transaction */}
            <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
              <p className="text-sm font-medium text-gray-600">Rata-rata Transaksi</p>
              <p className="mt-2 text-2xl font-bold text-blue-600">{formatCurrency(stats.averageTransaction)}</p>
              <p className="mt-1 text-xs text-gray-500">per transaksi</p>
            </div>
          </div>

          {/* Sales by Type */}
          <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
            <h2 className="font-semibold text-gray-900 mb-4">Penjualan Berdasarkan Tipe</h2>
            <div className="space-y-3">
              {Object.entries(stats.salesByType).map(([type, count]) => (
                <div key={type} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700 capitalize">{type}</span>
                  <div className="flex items-center gap-3">
                    <div className="h-2 w-32 overflow-hidden rounded-full bg-gray-200">
                      <div
                        className="h-full bg-emerald-500"
                        style={{
                          width: `${(count / stats.totalSales) * 100}%`,
                        }}
                      />
                    </div>
                    <span className="text-sm font-semibold text-gray-900 w-12 text-right">
                      {count} ({Math.round((count / stats.totalSales) * 100)}%)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Summary */}
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-6">
            <h2 className="font-semibold text-emerald-900 mb-3">Ringkasan Periode</h2>
            <div className="space-y-2 text-sm text-emerald-800">
              <p>
                Anda telah melakukan <strong>{stats.totalSales} transaksi</strong> dengan total pendapatan{' '}
                <strong>{formatCurrency(stats.totalRevenue)}</strong>
              </p>
              <p>
                Rata-rata setiap transaksi menghasilkan <strong>{formatCurrency(stats.averageTransaction)}</strong>
              </p>
              <p>
                Total <strong>{stats.totalItems} item</strong> telah terjual dalam periode ini
              </p>
            </div>
          </div>
        </>
      ) : null}
    </div>
  )
}
