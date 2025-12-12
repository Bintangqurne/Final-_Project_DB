# Admin Panel Documentation

## Overview

Admin Panel adalah dashboard khusus untuk administrator yang mengelola seluruh operasi e-commerce. Panel ini menyediakan fitur manajemen order, produk, pelanggan, dan analytics.

## Features

### 1. Role-Based Access Control
- **Automatic Redirect**: User dengan role `admin` atau `superadmin` akan otomatis diarahkan ke `/admin/dashboard` setelah login
- **User Role**: User dengan role `customer` akan diarahkan ke `/catalog`
- **Protected Routes**: Admin panel dilindungi dengan middleware yang mengecek role user

### 2. Dashboard (`/admin/dashboard`)
- **Key Metrics**: Tampilan ringkas total orders, revenue, customers, dan completed orders
- **Recent Orders**: Tabel 5 order terbaru dengan status dan detail
- **Quick Stats**: Breakdown order status (Pending, Processing, Completed, Cancelled)

### 3. Orders Management (`/admin/orders`)
- **Order List**: Tabel lengkap semua order dengan pencarian dan filter
- **Status Filter**: Filter berdasarkan status (Pending, Processing, Completed, Cancelled)
- **Search**: Cari order berdasarkan order number atau customer name
- **Order Details**: Klik "View" untuk melihat detail order lengkap

### 4. Products Management (`/admin/products`)
- **Product List**: Tabel semua produk dengan kategori, harga, dan stock
- **Add Product**: Tombol untuk menambah produk baru
- **Edit Product**: Klik icon pensil untuk edit produk
- **Delete Product**: Klik icon trash untuk hapus produk
- **Category Filter**: Filter produk berdasarkan kategori

### 5. Customers Management (`/admin/customers`)
- **Customer List**: Tabel semua pelanggan dengan email, phone, dan order history
- **Customer Details**: Lihat total order dan total spending per customer
- **Status Tracking**: Lihat status customer (Active/Inactive)
- **Search**: Cari customer berdasarkan nama atau email

### 6. Analytics (`/admin/analytics`)
- **Key Metrics**: Total revenue, orders, average order value, conversion rate
- **Sales Trend**: Visualisasi trend penjualan per bulan
- **Category Distribution**: Breakdown penjualan per kategori
- **Order Status Summary**: Ringkas order status distribution

### 7. Settings (`/admin/settings`)
- **Store Settings**: Kelola nama toko, email, phone, dan address
- **Payment Settings**: Konfigurasi Midtrans (Server Key, Client Key, Sandbox mode)
- **Email Settings**: Setup SMTP untuk email notifications

## Architecture

### File Structure
```
app/admin/
├── layout.tsx                 # Admin layout dengan sidebar navigation
├── dashboard/
│   └── page.tsx              # Dashboard utama
├── orders/
│   ├── page.tsx              # Orders list
│   └── [id]/
│       └── page.tsx          # Order detail (future)
├── products/
│   ├── page.tsx              # Products list
│   ├── new/
│   │   └── page.tsx          # Add product (future)
│   └── [id]/
│       └── edit/
│           └── page.tsx      # Edit product (future)
├── customers/
│   ├── page.tsx              # Customers list
│   └── [id]/
│       └── page.tsx          # Customer detail (future)
├── analytics/
│   └── page.tsx              # Analytics dashboard
└── settings/
    └── page.tsx              # Settings page

lib/
└── auth.ts                    # Authentication utilities
```

### Authentication Flow

1. **Login Page** (`/login`)
   - User login dengan username dan password
   - Backend return `user` object dengan `roles` array
   - Frontend menyimpan token, roles, dan user info di cookies

2. **Role Check**
   - Login handler mengecek apakah user memiliki role `admin` atau `superadmin`
   - Jika admin → redirect ke `/admin/dashboard`
   - Jika customer → redirect ke `/catalog`

3. **Admin Layout Protection**
   - Admin layout mengecek role saat mount
   - Jika bukan admin → redirect ke `/catalog`
   - Jika admin → render admin interface dengan sidebar

### Key Components

#### Admin Layout (`app/admin/layout.tsx`)
- Sidebar navigation dengan menu items
- Top header dengan user profile dropdown
- Mobile responsive dengan hamburger menu
- Logout functionality

#### Sidebar Navigation
```
- Dashboard
- Orders
- Products
- Customers
- Analytics
- Settings
```

## Authentication Utilities

File `lib/auth.ts` menyediakan helper functions:

```typescript
// Get user roles from cookie
getRoles(): string[]

// Check if user is admin
isAdmin(): boolean

// Check if user is staff
isStaff(): boolean

// Check if user is customer
isCustomer(): boolean

// Get user object from cookie
getUser(): UserObject | null

// Logout user
logout(): void
```

## Styling

Admin panel menggunakan:
- **Tailwind CSS**: Utility-first CSS framework
- **Heroicons**: Icon library dari Tailwind Labs
- **Headless UI**: Unstyled, accessible components

## Future Enhancements

1. **Order Management**
   - Order detail page dengan item breakdown
   - Update order status
   - Print order invoice
   - Refund functionality

2. **Product Management**
   - Add/edit/delete products
   - Product images upload
   - Inventory management
   - Product categories

3. **Customer Management**
   - Customer detail page
   - Order history per customer
   - Customer communication

4. **Analytics**
   - Real charts using Recharts
   - Date range filtering
   - Export reports to PDF/Excel
   - Custom metrics

5. **Notifications**
   - Email notifications for orders
   - SMS notifications
   - In-app notifications

6. **User Management**
   - Manage admin users
   - Role and permissions management
   - Activity logs

## Usage

### Starting the Admin Panel

1. Make sure backend is running on `http://localhost:3000`
2. Frontend running on `http://localhost:3001` (or configured port)
3. Login with admin credentials
4. You'll be automatically redirected to `/admin/dashboard`

### Accessing Admin Pages

- Dashboard: `/admin/dashboard`
- Orders: `/admin/orders`
- Products: `/admin/products`
- Customers: `/admin/customers`
- Analytics: `/admin/analytics`
- Settings: `/admin/settings`

## Security Notes

1. **Cookie-based Authentication**
   - Token stored in HTTP-only cookie (recommended for production)
   - Roles stored in cookie for quick access
   - Implement CSRF protection

2. **Role Verification**
   - Always verify role on backend before allowing operations
   - Frontend role check is for UX only
   - Backend should enforce authorization

3. **Protected Routes**
   - Admin routes should require authentication middleware
   - Backend should verify admin role for all admin endpoints

## Environment Variables

Frontend (`.env.local`):
```
NEXT_PUBLIC_API_BASE=http://localhost:3000
```

Backend should have:
```
ADMIN_ROUTES_PROTECTED=true
JWT_SECRET=your_secret_key
```

## Troubleshooting

### User not redirected to admin dashboard
- Check if user has `admin` or `superadmin` role in database
- Verify login response includes `roles` array
- Check browser cookies for `roles` cookie

### Admin pages showing 404
- Ensure all admin page files exist
- Check file naming (must be `page.tsx`)
- Verify Next.js routing

### Sidebar not showing
- Check if layout.tsx is in correct location
- Verify Headless UI and Heroicons are installed
- Check browser console for errors

## Support

For issues or questions, please contact the development team.
