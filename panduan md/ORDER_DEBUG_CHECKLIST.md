# 🐛 Order Not Showing - Debug Checklist

## Issues Reported:
1. ✅ Order berhasil dibuat (cash payment success message)
2. ❌ Order tidak muncul di admin page
3. ❌ Antrian tidak kelihatan
4. ❓ Mungkin karena customization menu?

## Possible Causes:

### 1. **Backend Not Saving Order**
- Order API returns success tapi tidak save ke database
- Check backend logs

### 2. **Order Status Wrong**
- Order dibuat dengan status yang salah
- Expected: PENDING → PREPARING (after cash payment)
- Actual: Mungkin langsung COMPLETED?

### 3. **Time Filter Issue**
- Order punya createdAt yang salah (timezone issue?)
- Filter "Today" tidak match order hari ini

### 4. **Frontend Filter Logic**
- Order Queue filter: `order.status === PENDING || PROCESSING`
- Kalau status bukan ini, tidak akan muncul di queue

## Debug Steps:

### Step 1: Check Console Logs
Saat submit order, lihat console logs:
```
========== CREATING ORDER ==========
...
========== ORDER CREATION SUCCESS ==========
Result: { success: true, order: { id: X, status: "???" } }
Processing CASH payment...
Cash payment result: { success: true/false }
```

### Step 2: Check Backend Response
- Apakah backend return order dengan ID?
- Apakah order punya `createdAt`?
- Apakah status = "PENDING" atau "PREPARING"?

### Step 3: Check Admin Fetch
- Refresh admin page
- Check console: `OrderAPI.getAll: Fetching from /orders`
- Check console: `Menu data loaded: X orders`
- Lihat array orders yang di-return

### Step 4: Check Time Filter
- Set time filter ke "All Time"
- Apakah order muncul?
- Kalau muncul → Time filter issue
- Kalau tidak → Order tidak di-fetch dari backend

## Quick Fixes to Try:

### Fix 1: Force Refresh Admin Page
```
1. Buka admin page
2. Klik "Refresh" button
3. Check apakah order muncul
```

### Fix 2: Change Time Filter
```
1. Klik dropdown "Today"
2. Pilih "All Time"
3. Check apakah order muncul
```

### Fix 3: Check Backend
```
1. Buka backend terminal
2. Check logs untuk POST /api/orders
3. Check logs untuk POST /api/payment/cash
4. Pastikan order tersimpan di database
```

## Expected Flow:

### Customer Side:
1. Add items to cart
2. Click checkout
3. Fill customer name
4. Select "Tunai" payment
5. Click "Pesan & Bayar di Kasir"
6. Order created with status PENDING
7. Cash payment processed → status PREPARING
8. Success message shown

### Admin Side:
1. Refresh page
2. See order in "🔥 ANTRIAN PESANAN"
3. Order has Daily ID #1, #2, etc
4. Status shows "PREPARING"
5. Can update status to COMPLETED

## What We'll Fix:

1. ✅ Add extensive console logging
2. ✅ Fix time filter if broken
3. ✅ Ensure order queue always shows
4. ✅ Add fallback for missing data
5. ✅ Better error messages

