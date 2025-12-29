# Testing Checklist - Payment Flow Fix

## ✅ Pre-Testing Checklist

1. **Backend sudah running?**
   ```bash
   cd backend-qr
   npm run dev
   ```
   Expected output:
   ```
   Server is running on port 3000
   ```

2. **Frontend sudah running?**
   ```bash
   npm run dev
   ```
   Expected: Running on http://localhost:5173

3. **Database connection OK?**
   - Check backend logs tidak ada error database

4. **Midtrans configured?** (untuk digital payment)
   - Check backend logs ada:
     ```
     MIDTRANS_SERVER_KEY: Mid-server...
     MIDTRANS_CLIENT_KEY: Mid-client...
     ```

## 🧪 Test 1: Pembayaran Tunai (CASH)

### Steps:
1. ✅ Buka `http://localhost:5173/order?table=1`
2. ✅ Pilih beberapa menu → Klik "Add to Cart"
3. ✅ Klik icon cart (floating button kanan bawah)
4. ✅ Masukkan nama: "Test User"
5. ✅ Pilih metode pembayaran: **Tunai** ✅
6. ✅ Klik "Pesan & Bayar di Kasir"

### Expected Console Logs:

**Frontend Console:**
```
========== CREATING ORDER ==========
Payment Method: CASH
Table ID: 1
Customer Name: Test User
Items Count: 2
Order Items: [
  {
    "menuId": 1,
    "quantity": 2,
    "price": 25000
  }
]
Total Price: 50000
Full Order Data: {
  "tableId": 1,
  "customerName": "Test User",
  "orderItems": [...],
  "totalPrice": 50000,
  "status": "PENDING",
  "isProcessed": false,
  "paymentMethod": "cash",  ← HARUS LOWERCASE!
  ...
}

========== ORDER API ==========
Sending order data to API: {...}
Payment method: cash  ← HARUS LOWERCASE!

OUTGOING API REQUEST: POST /orders
[Success Response]
INCOMING API RESPONSE: 200 from /orders

========== ORDER CREATION SUCCESS ==========
Processing CASH payment...
```

### Expected Result:
- ✅ Alert muncul: "Pesanan berhasil dibuat! Mohon lakukan pembayaran di kasir."
- ✅ Popup success muncul
- ✅ Cart dikosongkan
- ✅ Bisa kembali ke menu

### Verify in Admin:
1. ✅ Buka `http://localhost:5173/admin/orders`
2. ✅ Pesanan muncul dengan:
   - Status: PENDING
   - Payment Method: cash
   - Customer Name: Test User
   - Items benar
   - Total Price benar

---

## 🧪 Test 2: Error Handling

### Test 2.1: Nama Kosong
**Steps:**
1. Add items to cart
2. Klik checkout
3. **Jangan isi nama**
4. Klik "Pesan & Bayar di Kasir"

**Expected:**
- ✅ Alert: "Silakan masukkan nama Anda"
- ✅ Order TIDAK dibuat

### Test 2.2: Cart Kosong
**Steps:**
1. Buka order page
2. Langsung klik checkout (tanpa add items)

**Expected:**
- ✅ Alert: "Silakan tambahkan minimal satu item ke pesanan"

### Test 2.3: Backend Tidak Running
**Steps:**
1. Stop backend server
2. Coba buat order

**Expected:**
- ✅ Alert: "Tidak dapat terhubung ke server. Pastikan backend sedang berjalan."

---

## 🔍 Debugging Guide

### Jika masih error 500:

1. **Check Backend Logs:**
   - Buka terminal backend
   - Lihat error message detail

2. **Check Request Format:**
   ```javascript
   // Di browser console, cari log:
   "Sending order data to API:"
   
   // Pastikan formatnya:
   {
     "orderItems": [...],  // ← BUKAN "items"
     "paymentMethod": "cash",  // ← LOWERCASE
     "totalPrice": 50000,  // ← ADA
     "status": "PENDING",  // ← ADA
     "isProcessed": false  // ← ADA
   }
   ```

3. **Check Backend Endpoint:**
   - Pastikan backend punya endpoint `POST /api/orders`
   - Bukan `/api/orders/create`

4. **Check Database:**
   - Apakah table `orders` dan `order_items` ada?
   - Apakah columns match dengan data yang dikirim?

### Common Issues:

| Error | Cause | Solution |
|-------|-------|----------|
| 500 Internal Server Error | Data format salah | Check request format match BACKEND_SETUP.md |
| "Network Error" | Backend tidak running | Start backend: `npm run dev` |
| Order tidak muncul di admin | Order created tapi tidak fetch | Refresh admin page |
| Payment method "CASH" instead of "cash" | Uppercase vs lowercase | Fixed! Frontend sekarang kirim lowercase |

---

## ✅ Success Criteria

**Pembayaran TUNAI berhasil jika:**
1. ✅ Tidak ada error 500
2. ✅ Console logs menunjukkan "ORDER CREATION SUCCESS"
3. ✅ Alert sukses muncul
4. ✅ Order muncul di admin page
5. ✅ Status = PENDING
6. ✅ Payment Method = cash (lowercase)
7. ✅ Customer name, items, dan total price benar

---

## 📝 Next Steps After CASH Works

1. Test pembayaran DIGITAL (Midtrans)
2. Test customizations (jika ada)
3. Test multiple items dengan quantities berbeda
4. Test edge cases (max quantity, special characters in name, dll)

