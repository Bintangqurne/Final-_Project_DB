'use client';

const policies = [
  {
    name: 'Pengiriman Cepat',
    description: 'Kurir terpercaya dan pelacakan real-time untuk pesanan Anda.',
    imageSrc: 'https://tailwindui.com/plus-assets/img/logos/48x48/tuple.svg',
  },
  {
    name: 'Pembayaran Aman',
    description: 'Metode pembayaran digital yang dilindungi enkripsi.',
    imageSrc: 'https://tailwindui.com/plus-assets/img/logos/48x48/laravel.svg',
  },
  {
    name: 'Dukungan 24/7',
    description: 'Tim support siap membantu kebutuhan resep dan pesanan.',
    imageSrc: 'https://tailwindui.com/plus-assets/img/logos/48x48/reform.svg',
  },
  {
    name: 'Produk Terverifikasi',
    description: 'Obat dan alat kesehatan resmi dengan kualitas terjaga.',
    imageSrc: 'https://tailwindui.com/plus-assets/img/logos/48x48/tuple.svg',
  },
];

const footerNavigation = {
  products: [
    { name: 'Obat Resep', href: '#' },
    { name: 'Obat Bebas', href: '#' },
    { name: 'Vitamin & Suplemen', href: '#' },
    { name: 'Alat Kesehatan', href: '#' },
    { name: 'Perawatan Pribadi', href: '#' },
  ],
  company: [
    { name: 'Tentang Kami', href: '#' },
    { name: 'Karier', href: '#' },
    { name: 'Blog & Artikel', href: '#' },
    { name: 'Mitra & Supplier', href: '#' },
    { name: 'Press', href: '#' },
  ],
  customerService: [
    { name: 'FAQ & Bantuan', href: '#' },
    { name: 'Pengiriman & Tracking', href: '#' },
    { name: 'Pengembalian & Refund', href: '#' },
    { name: 'Syarat & Ketentuan', href: '#' },
    { name: 'Kebijakan Privasi', href: '#' },
  ],
};

export function Footer() {
  return (
    <div className="bg-gray-50">
      <section aria-labelledby="policies-heading" className="border-t border-gray-200">
        <h2 id="policies-heading" className="sr-only">
          Kebijakan kami
        </h2>

        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
          <div className="grid grid-cols-1 gap-y-12 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-4 lg:gap-x-8 lg:gap-y-0">
            {policies.map((policy) => (
              <div
                key={policy.name}
                className="text-center md:flex md:items-start md:text-left lg:block lg:text-center"
              >
                <div className="md:shrink-0">
                  <div className="flow-root">
                    <img alt="" src={policy.imageSrc} className="mx-auto -my-1 h-24 w-auto" />
                  </div>
                </div>
                <div className="mt-6 md:mt-0 md:ml-4 lg:mt-6 lg:ml-0">
                  <h3 className="text-base font-medium text-gray-900">{policy.name}</h3>
                  <p className="mt-3 text-sm text-gray-500">{policy.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer aria-labelledby="footer-heading" className="bg-gray-50">
        <h2 id="footer-heading" className="sr-only">
          Footer
        </h2>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="border-t border-gray-200 py-20">
            <div className="grid grid-cols-1 md:grid-flow-col md:auto-rows-min md:grid-cols-12 md:gap-x-8 md:gap-y-16">
              <div className="col-span-1 md:col-span-2 lg:col-start-1 lg:row-start-1">
                <img
                  alt="Finpro"
                  src="https://tailwindui.com/plus-assets/img/logos/mark.svg?color=indigo&shade=600"
                  className="h-8 w-auto"
                />
              </div>

              <div className="col-span-6 mt-10 grid grid-cols-2 gap-8 sm:grid-cols-3 md:col-span-8 md:col-start-3 md:row-start-1 md:mt-0 lg:col-span-6 lg:col-start-2">
                <div className="grid grid-cols-1 gap-y-12 sm:col-span-2 sm:grid-cols-2 sm:gap-x-8">
                  <div>
                    <h3 className="text-sm font-medium text-gray-900">Produk</h3>
                    <ul role="list" className="mt-6 space-y-6">
                      {footerNavigation.products.map((item) => (
                        <li key={item.name} className="text-sm">
                          <a href={item.href} className="text-gray-500 hover:text-gray-600">
                            {item.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h3 className="text-sm font-medium text-gray-900">Perusahaan</h3>
                    <ul role="list" className="mt-6 space-y-6">
                      {footerNavigation.company.map((item) => (
                        <li key={item.name} className="text-sm">
                          <a href={item.href} className="text-gray-500 hover:text-gray-600">
                            {item.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Layanan Pelanggan</h3>
                  <ul role="list" className="mt-6 space-y-6">
                    {footerNavigation.customerService.map((item) => (
                      <li key={item.name} className="text-sm">
                        <a href={item.href} className="text-gray-500 hover:text-gray-600">
                          {item.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-12 md:col-span-8 md:col-start-3 md:row-start-2 md:mt-0 lg:col-span-4 lg:col-start-9 lg:row-start-1">
                <h3 className="text-sm font-medium text-gray-900">Berlangganan newsletter</h3>
                <p className="mt-6 text-sm text-gray-500">
                  Promo terbaru dan info kesehatan pilihan langsung ke inbox Anda.
                </p>
                <form className="mt-2 flex sm:max-w-md">
                  <input
                    id="email-address"
                    type="text"
                    required
                    autoComplete="email"
                    aria-label="Email address"
                    className="block w-full rounded-md bg-white px-4 py-2 text-base text-gray-900 outline-1 -outline-offset-1 outline-gray-300 placeholder:text-gray-400 focus:outline-2 focus:-outline-offset-2 focus:outline-indigo-600"
                  />
                  <div className="ml-4 shrink-0">
                    <button
                      type="submit"
                      className="flex w-full items-center justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-base font-medium text-white shadow-xs hover:bg-indigo-700 focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:outline-hidden"
                    >
                      Sign up
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100 py-10 text-center">
            <p className="text-sm text-gray-500">
              © {new Date().getFullYear()} Finpro Pharmacy. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
