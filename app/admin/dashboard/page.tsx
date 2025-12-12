'use client'

import { cache, useEffect, useState } from 'react'
import Link from 'next/link'
import { getCookie } from '@/lib/auth'
import {
  ShoppingBagIcon,
  UserGroupIcon,
  CurrencyDollarIcon,
  CheckCircleIcon,
  ArrowTopRightOnSquareIcon,
} from '@heroicons/react/24/outline'

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000'

const statusStyles: Record<string, string> = {
  Completed: 'inline-flex items-center rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20',
  Pending: 'inline-flex items-center rounded-full bg-yellow-50 px-2 py-1 text-xs font-medium text-yellow-700 ring-1 ring-inset ring-yellow-600/20',
  Processing: 'inline-flex items-center rounded-full bg-blue-50 px-2 py-1 text-xs font-medium text-blue-700 ring-1 ring-inset ring-blue-600/20',
  Cancelled: 'inline-flex items-center rounded-full bg-red-50 px-2 py-1 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-600/20',
}

interface DashboardStats {
  totalOrders: number
  totalRevenue: number
  totalCustomers: number
  completedOrders: number
}

interface RecentOrder {
  id: number
  orderNumber: string
  customer: string
  amount: number
  status: string
  date: string
}

const statsConfig = [
  { name: 'Total Orders', key: 'totalOrders', icon: ShoppingBagIcon },
  { name: 'Total Revenue', key: 'totalRevenue', icon: CurrencyDollarIcon },
  { name: 'Total Customers', key: 'totalCustomers', icon: UserGroupIcon },
  { name: 'Completed Orders', key: 'completedOrders', icon: CheckCircleIcon },
]

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalOrders: 0,
    totalRevenue: 0,
    totalCustomers: 0,
    completedOrders: 0,
  })
  const [recentOrders, setRecentOrders] = useState<RecentOrder[]>([])
  const [orderStatus, setOrderStatus] = useState({ pending: 0, processing: 0, completed: 0, cancelled: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = getCookie('token')
        if (!token) return

        // Fetch stats
        const statsRes = await fetch(`${API_BASE}/api/admin/dashboard/stats`, { 
          headers: { 
            Authorization: `Bearer ${token}`, 
            'ngrok-skip-browser-warning': 'true',
            'Content-Type': 'application/json',
          }, 
          cache: 'no-store'
        })
        if (statsRes.ok) {
          const statsData = await statsRes.json()
          setStats(statsData.data)
        }

        // Fetch recent orders
        const ordersRes = await fetch(`${API_BASE}/api/admin/dashboard/recent-orders`, {
          headers: { 
            Authorization: `Bearer ${token}`, 
            'ngrok-skip-browser-warning': 'true',
            'Content-Type': 'application/json',
          }, 
          cache: 'no-store'
        })
        if (ordersRes.ok) {
          const ordersData = await ordersRes.json()
          setRecentOrders(ordersData.data)
        }

        // Fetch order status summary
        const statusRes = await fetch(`${API_BASE}/api/admin/dashboard/order-status`, {
          headers: { 
            Authorization: `Bearer ${token}`, 
            'ngrok-skip-browser-warning': 'true',
            'Content-Type': 'application/json',
          }, 
          cache: 'no-store'
        })
        if (statusRes.ok) {
          const statusData = await statusRes.json()
          setOrderStatus(statusData.data)
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(value)
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Dashboard</h1>
        <p className="mt-2 text-sm text-gray-600">Selamat datang di admin panel Finpro DB</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {statsConfig.map((config) => {
          const Icon = config.icon
          const value = stats[config.key as keyof DashboardStats]
          const displayValue = config.key === 'totalRevenue' ? formatCurrency(value as number) : value
          return (
            <div key={config.name} className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:px-6">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Icon className="h-6 w-6 text-indigo-600" aria-hidden="true" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="truncate text-sm font-medium text-gray-500">{config.name}</dt>
                    <dd className="flex items-baseline">
                      <div className="text-2xl font-semibold text-gray-900">{displayValue}</div>
                      <div className="ml-2 flex items-baseline text-sm font-semibold text-green-600">
                        +0%
                      </div>
                    </dd>
                  </dl>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Recent Orders Table */}
      <div className="overflow-hidden rounded-lg bg-white shadow">
        <div className="px-4 py-5 sm:px-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
            >
              View all
            </Link>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Order
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Date
                </th>
                <th className="relative px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 bg-white">
              {recentOrders.length > 0 ? (
                recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-gray-900">
                      {order.orderNumber}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                      {order.customer}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-900 font-medium">
                      {formatCurrency(order.amount)}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm">
                      <span className={statusStyles[order.status]}>
                        {order.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-sm text-gray-600">
                      {order.date}
                    </td>
                    <td className="relative whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-900"
                      >
                        View
                        <ArrowTopRightOnSquareIcon className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-500">
                    No orders yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:px-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending Orders</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">{orderStatus.pending}</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-yellow-100">
              <ShoppingBagIcon className="h-6 w-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:px-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Processing Orders</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">{orderStatus.processing}</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-100">
              <ShoppingBagIcon className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg bg-white px-4 py-5 shadow sm:px-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Completed Orders</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">{orderStatus.completed}</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-100">
              <CheckCircleIcon className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
