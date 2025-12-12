'use client'

import { useEffect, useState } from 'react'
import { getCookie } from '@/lib/auth'

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000'

interface Analytics {
  totalRevenue: number
  totalOrders: number
  avgOrderValue: number
  conversionRate: number
}

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<Analytics>({
    totalRevenue: 0,
    totalOrders: 0,
    avgOrderValue: 0,
    conversionRate: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const token = getCookie('token')
        if (!token) return

        const analyticsRes = await fetch(`${API_BASE}/api/admin/analytics`, {
          headers: {
            Authorization: `Bearer ${token}`,
            'ngrok-skip-browser-warning': 'true',
            'Content-Type': 'application/json',
          },
          cache: 'no-store',
        })

        if (analyticsRes.ok) {
          const analyticsData = await analyticsRes.json()
          setAnalytics(analyticsData.data)
        }
      } catch (error) {
        console.error('Error fetching analytics:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchAnalytics()
  }, [])

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value)
  }
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Analytics</h1>
        <p className="mt-2 text-sm text-gray-600">Analisis performa bisnis Anda</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:px-6">
          <div>
            <p className="text-sm font-medium text-gray-600">Total Revenue</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">{formatCurrency(analytics.totalRevenue)}</p>
            <p className="mt-2 text-sm text-green-600">+12% from last month</p>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:px-6">
          <div>
            <p className="text-sm font-medium text-gray-600">Total Orders</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">{analytics.totalOrders}</p>
            <p className="mt-2 text-sm text-green-600">+8% from last month</p>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:px-6">
          <div>
            <p className="text-sm font-medium text-gray-600">Avg Order Value</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">{formatCurrency(analytics.avgOrderValue)}</p>
            <p className="mt-2 text-sm text-green-600">+3% from last month</p>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:px-6">
          <div>
            <p className="text-sm font-medium text-gray-600">Conversion Rate</p>
            <p className="mt-2 text-3xl font-bold text-gray-900">{analytics.conversionRate.toFixed(2)}%</p>
            <p className="mt-2 text-sm text-red-600">-0.5% from last month</p>
          </div>
        </div>
      </div>


      {/* Order Status Summary */}
      <div className="overflow-hidden rounded-lg bg-white shadow">
        <div className="px-4 py-5 sm:px-6">
          <h2 className="text-lg font-semibold text-gray-900">Order Status Summary</h2>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 px-4 py-5 sm:px-6">
          <div>
            <p className="text-sm font-medium text-gray-600">Pending</p>
            <p className="mt-2 text-2xl font-bold text-yellow-600">12</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Processing</p>
            <p className="mt-2 text-2xl font-bold text-blue-600">8</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Completed</p>
            <p className="mt-2 text-2xl font-bold text-green-600">128</p>
          </div>
          <div>
            <p className="text-sm font-medium text-gray-600">Cancelled</p>
            <p className="mt-2 text-2xl font-bold text-red-600">8</p>
          </div>
        </div>
      </div>
    </div>
  )
}
