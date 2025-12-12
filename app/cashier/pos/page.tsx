'use client'

import { useState, useEffect } from 'react'
import { ShoppingCartIcon, XMarkIcon, PlusIcon, MinusIcon } from '@heroicons/react/24/outline'

type Product = {
  id: number
  name: string
  code?: string
  sellingPrice?: number | string
  description?: string | null
  category?: { name: string } | null
  stock?: { onHand: number; reserved: number } | null
}

type CartItem = Product & {
  quantity: number
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000'

const formatCurrency = (value?: number | string) => {
  const num = typeof value === 'string' ? Number(value) : value
  if (Number.isNaN(num) || num === undefined) return 'Rp0'
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num)
}

export default function POSPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [discount, setDiscount] = useState(0)
  const [paymentMethod, setPaymentMethod] = useState('cash')

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/catalog/products?skip=0&take=100`, {
          headers: { 'ngrok-skip-browser-warning': 'true' },
          cache: 'no-store',
        })
        const data = await res.json()
        if (data.success) {
          setProducts(data.data)
        }
      } catch (err) {
        console.error('Error fetching products:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [])

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.code?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const addToCart = (product: Product) => {
    const existing = cart.find(item => item.id === product.id)
    if (existing) {
      setCart(cart.map(item =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      ))
    } else {
      setCart([...cart, { ...product, quantity: 1 }])
    }
  }

  const updateQuantity = (productId: number, quantity: number) => {
    if (quantity <= 0) {
      setCart(cart.filter(item => item.id !== productId))
    } else {
      setCart(cart.map(item =>
        item.id === productId ? { ...item, quantity } : item
      ))
    }
  }

  const removeFromCart = (productId: number) => {
    setCart(cart.filter(item => item.id !== productId))
  }

  const subtotal = cart.reduce((sum, item) => {
    const price = typeof item.sellingPrice === 'string' ? Number(item.sellingPrice) : item.sellingPrice || 0
    return sum + price * item.quantity
  }, 0)

  const total = subtotal - discount

  const handleCheckout = async () => {
    if (cart.length === 0) {
      alert('Keranjang kosong')
      return
    }

    if (!customerName.trim()) {
      alert('Nama pelanggan harus diisi')
      return
    }

    try {
      // Get token from cookie
      const getCookie = (name: string) => {
        if (typeof document === 'undefined') return null
        const value = `; ${document.cookie}`
        const parts = value.split(`; ${name}=`)
        if (parts.length === 2) return parts.pop()!.split(';').shift() || null
        return null
      }

      const token = getCookie('token')
      if (!token) {
        alert('Token tidak ditemukan, silakan login kembali')
        return
      }

      // Create offline sale
      const saleData = {
        customerName,
        items: cart.map(item => ({
          productId: item.id,
          quantity: item.quantity,
          unitPrice: typeof item.sellingPrice === 'string' ? Number(item.sellingPrice) : item.sellingPrice,
        })),
        subtotal,
        discount,
        total,
        paymentMethod,
      }

      const res = await fetch(`${API_BASE}/api/sales/create-offline`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(saleData),
      })

      const data = await res.json()

      if (res.ok) {
        alert('Penjualan berhasil disimpan')
        setCart([])
        setCustomerName('')
        setDiscount(0)
      } else {
        alert(`Gagal menyimpan penjualan: ${data.message || 'Unknown error'}`)
      }
    } catch (err) {
      console.error('Error:', err)
      alert('Terjadi kesalahan')
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {/* Products Section */}
      <div className="lg:col-span-2">
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Produk</h2>

          {/* Search */}
          <input
            type="text"
            placeholder="Cari produk..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-4 py-2 mb-4 text-sm focus:border-emerald-500 focus:outline-none"
          />

          {/* Products Grid */}
          {loading ? (
            <p className="text-gray-600">Memuat produk...</p>
          ) : (
            <div className="grid grid-cols-2 gap-4 max-h-96 overflow-y-auto">
              {filteredProducts.map(product => (
                <div
                  key={product.id}
                  className="rounded-lg border border-gray-200 p-3 hover:border-emerald-500 hover:shadow-md transition"
                >
                  <p className="font-medium text-sm text-gray-900">{product.name}</p>
                  <p className="text-xs text-gray-500 mt-1">{product.code}</p>
                  <p className="text-sm font-semibold text-emerald-600 mt-2">
                    {formatCurrency(product.sellingPrice)}
                  </p>
                  <p className="text-xs text-gray-500">Stok: {product.stock?.onHand ?? 0}</p>
                  <button
                    onClick={() => addToCart(product)}
                    disabled={(product.stock?.onHand ?? 0) === 0}
                    className="w-full mt-2 rounded bg-emerald-500 px-2 py-1 text-xs font-semibold text-white hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <PlusIcon className="inline h-4 w-4 mr-1" />
                    Tambah
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Cart Section */}
      <div className="lg:col-span-1">
        <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm sticky top-20">
          <div className="flex items-center gap-2 mb-4">
            <ShoppingCartIcon className="h-5 w-5 text-emerald-600" />
            <h2 className="text-lg font-semibold text-gray-900">Keranjang</h2>
          </div>

          {/* Customer Name */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">Nama Pelanggan</label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Nama pelanggan"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {/* Cart Items */}
          <div className="max-h-48 overflow-y-auto mb-4 border-t border-b border-gray-200 py-3">
            {cart.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-4">Keranjang kosong</p>
            ) : (
              <div className="space-y-3">
                {cart.map(item => (
                  <div key={item.id} className="flex items-center justify-between text-sm">
                    <div className="flex-1">
                      <p className="font-medium text-gray-900">{item.name}</p>
                      <p className="text-xs text-gray-500">{formatCurrency(item.sellingPrice)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="rounded bg-gray-100 p-1 hover:bg-gray-200"
                      >
                        <MinusIcon className="h-3 w-3" />
                      </button>
                      <span className="w-6 text-center font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="rounded bg-gray-100 p-1 hover:bg-gray-200"
                      >
                        <PlusIcon className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="rounded bg-red-100 p-1 hover:bg-red-200 text-red-600"
                      >
                        <XMarkIcon className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Summary */}
          <div className="space-y-2 mb-4">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Subtotal:</span>
              <span className="font-medium">{formatCurrency(subtotal)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Diskon:</span>
              <input
                type="number"
                value={discount}
                onChange={(e) => setDiscount(Number(e.target.value))}
                className="w-24 rounded border border-gray-300 px-2 py-1 text-right text-sm"
              />
            </div>
            <div className="border-t border-gray-200 pt-2 flex justify-between font-semibold">
              <span>Total:</span>
              <span className="text-emerald-600 text-lg">{formatCurrency(total)}</span>
            </div>
          </div>

          {/* Payment Method */}
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">Metode Pembayaran</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
            >
              <option value="cash">Tunai</option>
              <option value="card">Kartu</option>
              <option value="transfer">Transfer</option>
            </select>
          </div>

          {/* Checkout Button */}
          <button
            onClick={handleCheckout}
            disabled={cart.length === 0}
            className="w-full rounded-lg bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Selesaikan Penjualan
          </button>
        </div>
      </div>
    </div>
  )
}
