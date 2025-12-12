'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { getCookie } from '@/lib/auth'
import { ArrowLeftIcon } from '@heroicons/react/24/outline'

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000'

interface Category {
  id: number
  name: string
}

interface Supplier {
  id: number
  name: string
}

interface Product {
  id: number
  code: string
  name: string
  description: string | null
  unit: string
  purchasePrice: number
  sellingPrice: number
  marginPercent: number | null
  categoryId: number | null
  supplierId: number | null
  barcode: string | null
  status: string
  dosageForm: string | null
  composition: string | null
  dosage: string | null
  minStock: number | null
  prescriptionRequired: boolean
  drugClass: string | null
  stock?: {
    onHand: number
    reserved: number
  }
}

interface FormData extends Omit<Product, 'stock'> {
  onHand: number
  reserved: number
}

export default function EditProductPage() {
  const params = useParams()
  const router = useRouter()
  const productId = params.id as string
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [formData, setFormData] = useState<FormData | null>(null)
  const [categories, setCategories] = useState<Category[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [loadingData, setLoadingData] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = getCookie('token')
        if (!token) {
          router.push('/login')
          return
        }

        const [productRes, categoriesRes, suppliersRes] = await Promise.all([
          fetch(`${API_BASE}/api/products/${productId}`, {
            headers: {
              Authorization: `Bearer ${token}`,
              'ngrok-skip-browser-warning': 'true',
              'Content-Type': 'application/json',
            },
            cache: 'no-store',
          }),
          fetch(`${API_BASE}/api/products/categories`, {
            headers: {
              Authorization: `Bearer ${token}`,
              'ngrok-skip-browser-warning': 'true',
            },
          }),
          fetch(`${API_BASE}/api/products/suppliers`, {
            headers: {
              Authorization: `Bearer ${token}`,
              'ngrok-skip-browser-warning': 'true',
            },
          }),
        ])

        if (!productRes.ok) {
          throw new Error('Gagal memuat produk')
        }

        const productData = await productRes.json()
        const product = productData.data
        setFormData({
          ...product,
          onHand: product.stock?.onHand || 0,
          reserved: product.stock?.reserved || 0,
        })

        if (categoriesRes.ok) {
          const catData = await categoriesRes.json()
          setCategories(catData.data || [])
        }

        if (suppliersRes.ok) {
          const supData = await suppliersRes.json()
          setSuppliers(supData.data || [])
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Gagal memuat produk'
        setError(msg)
      } finally {
        setLoading(false)
        setLoadingData(false)
      }
    }

    fetchData()
  }, [productId, router])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    if (formData) {
      setFormData((prev) => {
        if (!prev) return prev
        let newValue: string | number | boolean | null = value
        
        if (type === 'checkbox') {
          newValue = (e.target as HTMLInputElement).checked
        } else if (name.includes('Price') || name === 'minStock') {
          newValue = value ? parseFloat(value) : null
        } else if (name.includes('Id')) {
          newValue = value ? parseInt(value) : null
        }
        
        return {
          ...prev,
          [name]: newValue,
        }
      })
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData) return

    setSaving(true)
    setError(null)

    try {
      const token = getCookie('token')
      if (!token) {
        router.push('/login')
        return
      }

      const payload = {
        code: formData.code,
        name: formData.name,
        description: formData.description || null,
        unit: formData.unit,
        purchasePrice: formData.purchasePrice,
        sellingPrice: formData.sellingPrice,
        marginPercent: formData.marginPercent || null,
        categoryId: formData.categoryId || null,
        supplierId: formData.supplierId || null,
        barcode: formData.barcode || null,
        status: formData.status,
        dosageForm: formData.dosageForm || null,
        composition: formData.composition || null,
        dosage: formData.dosage || null,
        minStock: formData.minStock || null,
        prescriptionRequired: formData.prescriptionRequired,
        drugClass: formData.drugClass || null,
        stock: {
          onHand: formData.onHand,
          reserved: formData.reserved,
        },
      }

      const res = await fetch(`${API_BASE}/api/products/${productId}`, {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.message || 'Gagal mengupdate produk')
      }

      setSuccess(true)
      setTimeout(() => {
        router.push('/admin/products')
      }, 1500)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal mengupdate produk'
      setError(msg)
    } finally {
      setSaving(false)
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
          <p className="text-gray-600">Memuat produk...</p>
        </div>
      </div>
    )
  }

  if (error && !formData) {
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
          {error || 'Produk tidak ditemukan'}
        </div>
      </div>
    )
  }

  if (!formData) return null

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
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Edit Produk</h1>
          <p className="mt-1 text-sm text-gray-600">{formData.name}</p>
        </div>
      </div>

      {/* Success Message */}
      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-green-700">
          Produk berhasil diupdate! Mengalihkan...
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
          {error}
        </div>
      )}

      {/* Form */}
      <div className="rounded-lg bg-white p-6 shadow">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Code and Name */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label htmlFor="code" className="block text-sm font-medium text-gray-700">
                Kode Produk <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="code"
                name="code"
                value={formData.code}
                onChange={handleChange}
                className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
                required
              />
            </div>
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                Nama Produk <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
                required
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700">
              Deskripsi
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description || ''}
              onChange={handleChange}
              placeholder="Deskripsi produk (opsional)"
              rows={3}
              className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          {/* Unit and Barcode */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label htmlFor="unit" className="block text-sm font-medium text-gray-700">
                Satuan <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="unit"
                name="unit"
                value={formData.unit}
                onChange={handleChange}
                className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
                required
              />
            </div>
            <div>
              <label htmlFor="barcode" className="block text-sm font-medium text-gray-700">
                Barcode
              </label>
              <input
                type="text"
                id="barcode"
                name="barcode"
                value={formData.barcode || ''}
                onChange={handleChange}
                className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Purchase Price and Selling Price */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div>
              <label htmlFor="purchasePrice" className="block text-sm font-medium text-gray-700">
                Harga Beli <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                id="purchasePrice"
                name="purchasePrice"
                value={formData.purchasePrice}
                onChange={handleChange}
                step="0.01"
                className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
                required
              />
            </div>
            <div>
              <label htmlFor="sellingPrice" className="block text-sm font-medium text-gray-700">
                Harga Jual <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                id="sellingPrice"
                name="sellingPrice"
                value={formData.sellingPrice}
                onChange={handleChange}
                step="0.01"
                className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
                required
              />
            </div>
            <div>
              <label htmlFor="marginPercent" className="block text-sm font-medium text-gray-700">
                Margin (%)
              </label>
              <input
                type="number"
                id="marginPercent"
                name="marginPercent"
                value={formData.marginPercent || ''}
                onChange={handleChange}
                step="0.01"
                placeholder="0"
                className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Category and Supplier */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label htmlFor="categoryId" className="block text-sm font-medium text-gray-700">
                Kategori
              </label>
              <select
                id="categoryId"
                name="categoryId"
                value={formData.categoryId || ''}
                onChange={handleChange}
                disabled={loadingData}
                className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100"
              >
                <option value="">-- Pilih Kategori --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="supplierId" className="block text-sm font-medium text-gray-700">
                Supplier
              </label>
              <select
                id="supplierId"
                name="supplierId"
                value={formData.supplierId || ''}
                onChange={handleChange}
                disabled={loadingData}
                className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500 disabled:bg-gray-100"
              >
                <option value="">-- Pilih Supplier --</option>
                {suppliers.map((sup) => (
                  <option key={sup.id} value={sup.id}>
                    {sup.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Status and Prescription Required */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700">
                Status
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
              >
                <option value="active">Aktif</option>
                <option value="inactive">Tidak Aktif</option>
                <option value="discontinued">Discontinued</option>
              </select>
            </div>
            <div>
              <label htmlFor="prescriptionRequired" className="block text-sm font-medium text-gray-700">
                Memerlukan Resep
              </label>
              <div className="mt-1 flex items-center">
                <input
                  type="checkbox"
                  id="prescriptionRequired"
                  name="prescriptionRequired"
                  checked={formData.prescriptionRequired}
                  onChange={handleChange}
                  className="h-4 w-4 rounded border-gray-300 text-indigo-600"
                />
                <label htmlFor="prescriptionRequired" className="ml-2 text-sm text-gray-600">
                  Ya, produk ini memerlukan resep dokter
                </label>
              </div>
            </div>
          </div>

          {/* Dosage Form and Composition */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label htmlFor="dosageForm" className="block text-sm font-medium text-gray-700">
                Bentuk Dosis
              </label>
              <select
                id="dosageForm"
                name="dosageForm"
                value={formData.dosageForm || ''}
                onChange={handleChange}
                className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
              >
                <option value="">-- Pilih Bentuk Dosis --</option>
                <option value="tablet">Tablet</option>
                <option value="capsule">Kapsul</option>
                <option value="syrup">Sirup</option>
                <option value="injection">Injeksi</option>
                <option value="ointment">Salep</option>
                <option value="drops">Tetes</option>
                <option value="inhaler">Inhaler</option>
                <option value="suppository">Supositoria</option>
                <option value="other">Lainnya</option>
              </select>
            </div>
            <div>
              <label htmlFor="composition" className="block text-sm font-medium text-gray-700">
                Komposisi
              </label>
              <input
                type="text"
                id="composition"
                name="composition"
                value={formData.composition || ''}
                onChange={handleChange}
                placeholder="Contoh: Paracetamol 500mg"
                className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Dosage and Drug Class */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <label htmlFor="dosage" className="block text-sm font-medium text-gray-700">
                Dosis
              </label>
              <input
                type="text"
                id="dosage"
                name="dosage"
                value={formData.dosage || ''}
                onChange={handleChange}
                placeholder="Contoh: 1 tablet 3x sehari"
                className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label htmlFor="drugClass" className="block text-sm font-medium text-gray-700">
                Klasifikasi Obat
              </label>
              <select
                id="drugClass"
                name="drugClass"
                value={formData.drugClass || ''}
                onChange={handleChange}
                className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
              >
                <option value="">-- Pilih Klasifikasi --</option>
                <option value="otc">OTC (Over The Counter)</option>
                <option value="limited_otc">Limited OTC</option>
                <option value="prescription">Resep</option>
                <option value="narcotic">Narkotika</option>
                <option value="psychotropic">Psikotropika</option>
              </select>
            </div>
          </div>

          {/* Min Stock */}
          <div>
            <label htmlFor="minStock" className="block text-sm font-medium text-gray-700">
              Stok Minimum
            </label>
            <input
              type="number"
              id="minStock"
              name="minStock"
              value={formData.minStock || ''}
              onChange={handleChange}
              placeholder="0"
              className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          {/* Stock Management */}
          <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-4">
            <h3 className="mb-4 text-sm font-semibold text-gray-900">Manajemen Stok</h3>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <label htmlFor="onHand" className="block text-sm font-medium text-gray-700">
                  Stok Tersedia (On Hand)
                </label>
                <input
                  type="number"
                  id="onHand"
                  name="onHand"
                  value={formData.onHand}
                  onChange={handleChange}
                  placeholder="0"
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
                />
                <p className="mt-1 text-xs text-gray-500">Jumlah stok yang tersedia untuk dijual</p>
              </div>
              <div>
                <label htmlFor="reserved" className="block text-sm font-medium text-gray-700">
                  Stok Dipesan (Reserved)
                </label>
                <input
                  type="number"
                  id="reserved"
                  name="reserved"
                  value={formData.reserved}
                  onChange={handleChange}
                  placeholder="0"
                  className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
                />
                <p className="mt-1 text-xs text-gray-500">Jumlah stok yang sudah dipesan tapi belum dibayar</p>
              </div>
            </div>
            <div className="mt-3 rounded bg-blue-50 p-2 text-xs text-blue-700">
              <strong>Total Stok:</strong> {formData.onHand + formData.reserved} unit
            </div>
          </div>

          {/* Buttons */}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={saving}
              className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:bg-gray-400"
            >
              {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
            <button
              type="button"
              onClick={() => router.back()}
              className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Batal
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
