'use client';
import Link from 'next/link';
import Image from 'next/image';
import { Footer } from '@/components/Footer';
import { ChevronDown, Check, Clock } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:3000';

type CartItem = {
  id: number;
  quantity: number;
  unitPrice: number | string;
  product: {
    id: number;
    name: string;
    description?: string | null;
    category?: { name: string } | null;
    sellingPrice?: number | string;
    stock?: { onHand: number; reserved: number } | null;
  };
};

type CartResponse = {
  cartId: number;
  items: CartItem[];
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
  if (parts.length === 2) return parts.pop()!.split(';').shift() || null;
  return null;
};

const formatCurrency = (value?: number | string) => {
  const num = typeof value === 'string' ? Number(value) : value;
  if (Number.isNaN(num) || num === undefined) return 'Rp0';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(num);
};

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tokenMissing, setTokenMissing] = useState(false);
  const [quantities, setQuantities] = useState<Record<number, number>>({});

  useEffect(() => {
    const token = getTokenFromCookie();
    if (!token) {
      setTokenMissing(true);
      setLoading(false);
      return;
    }

    const fetchCart = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/customer/cart`, {
          headers: { 
            Authorization: `Bearer ${token}`,
            'ngrok-skip-browser-warning': 'true',
          },
        });
        const data = (await res.json()) as ApiResponse<CartResponse>;
        if (!res.ok || !data?.success) {
          throw new Error(data?.message || 'Gagal memuat keranjang');
        }
        const cartItems = data.data.items || [];
        setItems(cartItems);
        
        // Initialize quantities
        const initialQuantities: Record<number, number> = {};
        cartItems.forEach(item => {
          initialQuantities[item.id] = item.quantity;
        });
        setQuantities(initialQuantities);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Gagal memuat keranjang';
        setError(msg);
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, []);

  const handleQuantityChange = (itemId: number, newQuantity: number) => {
    setQuantities(prev => ({
      ...prev,
      [itemId]: newQuantity
    }));
  };

  const handleRemove = (itemId: number) => {
    setItems(prev => prev.filter(item => item.id !== itemId));
  };

  const subtotal = useMemo(
    () =>
      items.reduce((sum, item) => {
        const qty = quantities[item.id] || item.quantity;
        return sum + qty * Number(item.unitPrice ?? item.product.sellingPrice ?? 0);
      }, 0),
    [items, quantities]
  );

  const shipping = 5000;
  const tax = subtotal * 0.11;
  const total = subtotal + shipping + tax;

  if (tokenMissing) {
    return (
      <div className="bg-white">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700">
            Anda belum login. Silakan <Link href="/login" className="font-semibold text-indigo-600">login</Link> untuk melihat keranjang.
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="bg-white">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-white">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900">Shopping Cart</h1>
          <div className="mt-8 rounded-lg border border-gray-200 bg-white p-6 text-center">
            <p className="text-lg font-semibold text-gray-900">Keranjang masih kosong</p>
            <p className="mt-2 text-sm text-gray-600">Tambahkan produk dari katalog untuk mulai berbelanja.</p>
            <Link
              href="/catalog"
              className="mt-4 inline-flex items-center justify-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-indigo-700"
            >
              Lihat katalog
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Shopping Cart</h1>

        <div className="mt-12">
          <div>
            <h2 className="sr-only">Items in your shopping cart</h2>

            <ul role="list" className="divide-y divide-gray-200 border-t border-b border-gray-200">
              {items.map((item, productIdx) => {
                const currentQty = quantities[item.id] || item.quantity;
                const itemTotal = currentQty * Number(item.unitPrice ?? item.product.sellingPrice ?? 0);
                const inStock = (item.product.stock?.onHand ?? 0) > 0;

                return (
                  <li key={item.id} className="flex py-6 sm:py-10">
                    <div className="shrink-0">
                      <Image
                        alt={item.product.name}
                        src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=600&q=80"
                        width={128}
                        height={128}
                        className="size-24 rounded-lg object-cover sm:size-32"
                      />
                    </div>

                    <div className="relative ml-4 flex flex-1 flex-col justify-between sm:ml-6">
                      <div>
                        <div className="flex justify-between sm:grid sm:grid-cols-2">
                          <div className="pr-6">
                            <h3 className="text-sm">
                              <a href="#" className="font-medium text-gray-700 hover:text-gray-800">
                                {item.product.name}
                              </a>
                            </h3>
                            <p className="mt-1 text-sm text-gray-500">{item.product.category?.name || 'Umum'}</p>
                            {item.product.description && (
                              <p className="mt-1 text-sm text-gray-500">{item.product.description}</p>
                            )}
                          </div>

                          <p className="text-right text-sm font-medium text-gray-900">{formatCurrency(itemTotal)}</p>
                        </div>

                        <div className="mt-4 flex items-center sm:absolute sm:top-0 sm:left-1/2 sm:mt-0 sm:block">
                          <div className="inline-grid w-full max-w-16 grid-cols-1">
                            <select
                              name={`quantity-${productIdx}`}
                              aria-label={`Quantity, ${item.product.name}`}
                              value={currentQty}
                              onChange={(e) => handleQuantityChange(item.id, parseInt(e.target.value))}
                              className="col-start-1 row-start-1 appearance-none rounded-md bg-white py-1.5 pr-8 pl-3 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600 sm:text-sm/6"
                            >
                              <option value={1}>1</option>
                              <option value={2}>2</option>
                              <option value={3}>3</option>
                              <option value={4}>4</option>
                              <option value={5}>5</option>
                              <option value={6}>6</option>
                              <option value={7}>7</option>
                              <option value={8}>8</option>
                            </select>
                            <ChevronDown
                              aria-hidden="true"
                              className="pointer-events-none col-start-1 row-start-1 mr-2 size-5 self-center justify-self-end text-gray-500 sm:size-4"
                            />
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemove(item.id)}
                            className="ml-4 text-sm font-medium text-indigo-600 hover:text-indigo-500 sm:mt-3 sm:ml-0"
                          >
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>

                      <p className="mt-4 flex space-x-2 text-sm text-gray-700">
                        {inStock ? (
                          <Check aria-hidden="true" className="size-5 shrink-0 text-green-500" />
                        ) : (
                          <Clock aria-hidden="true" className="size-5 shrink-0 text-gray-300" />
                        )}
                        <span>{inStock ? 'In stock' : 'Out of stock'}</span>
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Order summary */}
          <div className="mt-10 sm:ml-32 sm:pl-6">
            <div className="rounded-lg bg-gray-50 px-4 py-6 sm:p-6 lg:p-8">
              <h2 className="sr-only">Order summary</h2>

              <div className="flow-root">
                <dl className="-my-4 divide-y divide-gray-200 text-sm">
                  <div className="flex items-center justify-between py-4">
                    <dt className="text-gray-600">Subtotal</dt>
                    <dd className="font-medium text-gray-900">{formatCurrency(subtotal)}</dd>
                  </div>
                  <div className="flex items-center justify-between py-4">
                    <dt className="text-gray-600">Shipping</dt>
                    <dd className="font-medium text-gray-900">{formatCurrency(shipping)}</dd>
                  </div>
                  <div className="flex items-center justify-between py-4">
                    <dt className="text-gray-600">Tax</dt>
                    <dd className="font-medium text-gray-900">{formatCurrency(tax)}</dd>
                  </div>
                  <div className="flex items-center justify-between py-4">
                    <dt className="text-base font-medium text-gray-900">Order total</dt>
                    <dd className="text-base font-medium text-gray-900">{formatCurrency(total)}</dd>
                  </div>
                </dl>
              </div>
            </div>
            <div className="mt-10">
              <Link
                href="/checkout"
                className="block w-full rounded-md border border-transparent bg-indigo-600 px-4 py-3 text-base font-medium text-white text-center shadow-xs hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-50 focus:outline-hidden"
              >
                Checkout
              </Link>
            </div>

            <div className="mt-6 text-center text-sm text-gray-500">
              <p>
                or{' '}
                <Link href="/catalog" className="font-medium text-indigo-600 hover:text-indigo-500">
                  Continue Shopping
                  <span aria-hidden="true"> &rarr;</span>
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}