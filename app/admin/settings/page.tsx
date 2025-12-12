'use client'

import { useState } from 'react'
import { CheckIcon } from '@heroicons/react/24/outline'

export default function SettingsPage() {
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Settings</h1>
        <p className="mt-2 text-sm text-gray-600">Kelola pengaturan aplikasi Anda</p>
      </div>

      {/* Success Message */}
      {saved && (
        <div className="rounded-lg bg-green-50 p-4 ring-1 ring-green-600/20">
          <div className="flex items-center gap-3">
            <CheckIcon className="h-5 w-5 text-green-600" />
            <p className="text-sm font-medium text-green-700">Pengaturan berhasil disimpan</p>
          </div>
        </div>
      )}

      {/* Store Settings */}
      <div className="overflow-hidden rounded-lg bg-white shadow">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Store Settings</h2>
        </div>
        <div className="px-4 py-5 sm:px-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Store Name</label>
            <input
              type="text"
              defaultValue="Finpro DB"
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Store Email</label>
            <input
              type="email"
              defaultValue="store@finprodb.com"
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Store Phone</label>
            <input
              type="tel"
              defaultValue="+62 812 3456 7890"
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Store Address</label>
            <textarea
              defaultValue="Jl. Merdeka No. 123, Jakarta Pusat"
              rows={3}
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <button
            onClick={handleSave}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Save Changes
          </button>
        </div>
      </div>

      {/* Payment Settings */}
      <div className="overflow-hidden rounded-lg bg-white shadow">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Payment Settings</h2>
        </div>
        <div className="px-4 py-5 sm:px-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">Midtrans Server Key</label>
            <input
              type="password"
              placeholder="••••••••••••••••"
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Midtrans Client Key</label>
            <input
              type="password"
              placeholder="••••••••••••••••"
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center gap-3">
            <input type="checkbox" id="sandbox" defaultChecked className="rounded" />
            <label htmlFor="sandbox" className="text-sm font-medium text-gray-700">
              Use Sandbox Mode
            </label>
          </div>

          <button
            onClick={handleSave}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Save Changes
          </button>
        </div>
      </div>

      {/* Email Settings */}
      <div className="overflow-hidden rounded-lg bg-white shadow">
        <div className="px-4 py-5 sm:px-6 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Email Settings</h2>
        </div>
        <div className="px-4 py-5 sm:px-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700">SMTP Host</label>
            <input
              type="text"
              placeholder="smtp.gmail.com"
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">SMTP Port</label>
            <input
              type="number"
              placeholder="587"
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">SMTP Email</label>
            <input
              type="email"
              placeholder="your-email@gmail.com"
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">SMTP Password</label>
            <input
              type="password"
              placeholder="••••••••••••••••"
              className="mt-2 w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          <button
            onClick={handleSave}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500"
          >
            Save Changes
          </button>
        </div>
      </div>
    </div>
  )
}
