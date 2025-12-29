# Perbaikan Flow Pembayaran

## Masalah yang Diperbaiki

1. **Endpoint yang salah**: Frontend menggunakan `/orders/create` tapi seharusnya `/orders`
2. **Direct fetch tanpa error handling**: Tidak menggunakan axios instance yang sudah dikonfigurasi
3. **Response handling tidak robust**: Tidak support multiple format response dari backend

## Perubahan yang Dilakukan

### 1. OrderPage.tsx (src/pages/customer/OrderPage.tsx)

#### Sebelum:
- Menggunakan direct `fetch()` call ke `/orders/create`
- Error handling basic
- Hanya support 1 format response payment

#### Sesudah:
- Menggunakan `OrderAPI.create()` yang sudah dikonfigurasi dengan axios
- Error handling lebih informatif dengan pesan spesifik
- Support multiple format response:
  - `result.payment.redirect_url`
  - `result.payment.redirectUrl`
  - `result.paymentUrl`
  - `result.redirectUrl`

### 2. orderApi.ts (src/api/orderApi.ts)

#### Perubahan:
- Return type `Promise<any>` untuk support payment data
- Menambahkan logging untuk payment method
- Error messages lebih spesifik (400, 500, dll)
- Return full response data termasuk payment info

## Testing Instructions

### Test 1: Pembayaran Tunai (CASH)

1. Scan QR code meja atau akses dengan `?table=1`
2. Tambahkan beberapa item ke cart
3. Klik checkout
4. Masukkan nama customer
5. Pilih metode pembayaran **Tunai**
6. Klik "Pesan & Bayar di Kasir"

**Expected Result:**
- ✅ Pesanan berhasil dibuat
- ✅ Muncul alert sukses: "Pesanan berhasil dibuat! Mohon lakukan pembayaran di kasir."
- ✅ Cart dikosongkan
- ✅ Popup success muncul
- ✅ Pesanan muncul di Admin Orders Page dengan status PENDING

### Test 2: Pembayaran Digital (Midtrans)

1. Scan QR code meja atau akses dengan `?table=1`
2. Tambahkan beberapa item ke cart
3. Klik checkout
4. Masukkan nama customer
5. Pilih metode pembayaran **Digital**
6. Klik "Bayar Sekarang"

**Expected Result:**
- ✅ Pesanan berhasil dibuat
- ✅ Muncul alert: "Mengarahkan ke halaman pembayaran Midtrans..."
- ✅ Cart dikosongkan
- ✅ Redirect ke halaman Midtrans Snap
- ✅ Di Midtrans, bisa pilih metode pembayaran (Credit Card, GoPay, dll)
- ✅ Setelah bayar, pesanan di Admin Orders Page updated

### Test 3: Error Handling

#### Test 3.1: Backend Tidak Running
1. Stop backend server
2. Coba buat pesanan

**Expected Result:**
- ✅ Muncul error: "Tidak dapat terhubung ke server. Pastikan backend sedang berjalan."

#### Test 3.2: Data Tidak Valid
1. Coba submit tanpa nama customer
2. Coba submit dengan cart kosong

**Expected Result:**
- ✅ Muncul validation error yang jelas

## Console Logs untuk Debugging

Ketika membuat pesanan, check browser console untuk logs ini:

```
========== CREATING ORDER ==========
Payment Method: CASH atau DIGITAL
Table ID: 1
Customer Name: ...
Items Count: ...
Items: [...]
Full Order Data: {...}

[Axios Request]
OUTGOING API REQUEST: POST /orders
Request payload: {...}

[Axios Response]
INCOMING API RESPONSE: 200 from /orders
Response data: {...}

========== ORDER CREATION SUCCESS ==========
Result: {...}
```

Untuk pembayaran DIGITAL, pastikan ada:
```
Processing DIGITAL payment...
Checking payment data: {
  result: {...},
  redirectUrl: "https://app.sandbox.midtrans.com/snap/...",
  hasPayment: true,
  paymentObject: {...}
}
Redirecting to: https://app.sandbox.midtrans.com/snap/...
```

## Backend Requirements

### Request Format (Yang Dikirim Frontend):
Frontend mengirim data dengan format ini ke `POST /api/orders`:

```json
{
  "tableId": 1,
  "customerName": "John Doe",
  "orderItems": [
    {
      "menuId": 1,
      "quantity": 2,
      "price": 25000
    }
  ],
  "totalPrice": 50000,
  "status": "PENDING",
  "isProcessed": false,
  "paymentMethod": "cash",  // lowercase: "cash" or "digital"
  "customerEmail": "",
  "customerPhone": "",
  "notes": ""
}
```

**Key Points:**
- ✅ Property name: `orderItems` (bukan `items`)
- ✅ Payment method: lowercase `"cash"` atau `"digital"` (bukan uppercase)
- ✅ Setiap item punya `menuId`, `quantity`, dan `price`
- ✅ Ada `totalPrice`, `status`, dan `isProcessed`

### Response Format (Yang Dikembalikan Backend):

### Untuk CASH Payment:
```json
{
  "id": 123,
  "customerName": "John Doe",
  "status": "PENDING",
  "paymentMethod": "cash",
  ...
}
```

### Untuk DIGITAL Payment:
```json
{
  "id": 123,
  "customerName": "John Doe", 
  "status": "PENDING",
  "paymentMethod": "DIGITAL",
  "payment": {
    "redirect_url": "https://app.sandbox.midtrans.com/snap/v1/...",
    "token": "..."
  }
}
```

Atau format alternatif:
```json
{
  "order": {...},
  "paymentUrl": "https://app.sandbox.midtrans.com/snap/v1/..."
}
```

## Common Issues & Solutions

### Issue 1: "Server error while creating order"
**Solusi:**
- Check backend logs untuk error detail
- Pastikan database connection OK
- Pastikan Midtrans credentials benar (untuk DIGITAL payment)

### Issue 2: "URL pembayaran tidak diterima dari server"
**Solusi:**
- Check backend response format
- Pastikan backend mengembalikan `payment.redirect_url` atau `paymentUrl`
- Verify Midtrans configuration di backend

### Issue 3: Orders tidak muncul di Admin Page
**Solusi:**
- Check backend database
- Pastikan order berhasil disimpan
- Refresh admin page
- Check API endpoint `/api/orders` returns data

## Environment Variables

Pastikan `.env` file dikonfigurasi dengan benar:

```env
VITE_API_URL=http://localhost:3000/api
```

Atau untuk production:
```env
VITE_API_URL=https://your-backend-domain.com/api
```

## Next Steps

Setelah testing berhasil:
1. Test di production environment
2. Monitor error logs
3. Setup error tracking (Sentry, etc.)
4. Add unit tests untuk order creation flow

