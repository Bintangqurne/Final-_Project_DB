'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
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

export default function CreateProductPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [suppliers, setSuppliers] = useState<Supplier[]>([])
  const [loadingData, setLoadingData] = useState(true)
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    unit: '',
    purchasePrice: '',
    sellingPrice: '',
    marginPercent: '',
    categoryId: '',
    supplierId: '',
    barcode: '',
    status: 'active',
    dosageForm: '',
    composition: '',
    dosage: '',
    minStock: '',
    prescriptionRequired: false,
    drugClass: '',
  })

  useEffect(() => {
    const fetchDropdownData = async () => {
      try {
        const token = getCookie('token')
        if (!token) {
          router.push('/login')
          return
        }

        const [categoriesRes, suppliersRes] = await Promise.all([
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

        if (categoriesRes.ok) {
          const catData = await categoriesRes.json()
          setCategories(catData.data || [])
        }

        if (suppliersRes.ok) {
          const supData = await suppliersRes.json()
          setSuppliers(supData.data || [])
        }
      } catch (err) {
        console.error('Error fetching dropdown data:', err)
      } finally {
        setLoadingData(false)
      }
    }

    fetchDropdownData()
  }, [router])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const token = getCookie('token')
      if (!token) {
        router.push('/login')
        return
      }

      // Validate required fields
      if (!formData.code || !formData.name || !formData.unit || !formData.purchasePrice || !formData.sellingPrice) {
        setError('Semua field yang wajib diisi harus lengkap')
        setLoading(false)
        return
      }

      const payload = {
        code: formData.code,
        name: formData.name,
        description: formData.description || null,
        unit: formData.unit,
        purchasePrice: parseFloat(formData.purchasePrice),
        sellingPrice: parseFloat(formData.sellingPrice),
        marginPercent: formData.marginPercent ? parseFloat(formData.marginPercent) : null,
        categoryId: formData.categoryId ? parseInt(formData.categoryId) : null,
        supplierId: formData.supplierId ? parseInt(formData.supplierId) : null,
        barcode: formData.barcode || null,
        status: formData.status,
        dosageForm: formData.dosageForm || null,
        composition: formData.composition || null,
        dosage: formData.dosage || null,
        minStock: formData.minStock ? parseInt(formData.minStock) : null,
        prescriptionRequired: formData.prescriptionRequired,
        drugClass: formData.drugClass || null,
      }

      const res = await fetch(`${API_BASE}/api/products`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(payload),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.message || 'Gagal membuat produk')
      }

      setSuccess(true)
      setTimeout(() => {
        router.push('/admin/products')
      }, 1500)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Gagal membuat produk'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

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
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Tambah Produk Baru</h1>
          <p className="mt-1 text-sm text-gray-600">Isi form di bawah untuk membuat produk baru</p>
        </div>
      </div>

      {/* Success Message */}
      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-green-700">
          Produk berhasil dibuat! Mengalihkan...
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
                placeholder="Contoh: PROD001"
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
                placeholder="Contoh: Paracetamol 500mg"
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
              value={formData.description}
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
                placeholder="Contoh: Box, Strip, Pcs"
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
                value={formData.barcode}
                onChange={handleChange}
                placeholder="Contoh: 8992752000000"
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
                placeholder="0"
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
                placeholder="0"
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
                value={formData.marginPercent}
                onChange={handleChange}
                placeholder="0"
                step="0.01"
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
                value={formData.categoryId}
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
                value={formData.supplierId}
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
                value={formData.dosageForm}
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
                value={formData.composition}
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
                value={formData.dosage}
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
                value={formData.drugClass}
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
              value={formData.minStock}
              onChange={handleChange}
              placeholder="0"
              className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-2 focus:border-indigo-500 focus:ring-indigo-500"
            />
          </div>

          {/* Buttons */}
          <div className="flex gap-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:bg-gray-400"
            >
              {loading ? 'Menyimpan...' : 'Simpan Produk'}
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
