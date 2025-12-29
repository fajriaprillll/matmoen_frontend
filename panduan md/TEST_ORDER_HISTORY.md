# 🧪 Quick Test Guide - Order History

## 🎯 **5-Minute Test**

### **Step 1: Start Application**
```bash
# Make sure backend is running
# Then open browser
```

### **Step 2: Navigate to Order History**
```
http://localhost:5173/order-history
```

### **Step 3: Open Browser Console (F12)**
Look for these logs:

```
✅ Fetching order history from NEW endpoint: /history?startDate=2025-09-04&endDate=2025-10-03
✅ API returned 2 orders
📦 First order sample: {...}
```

### **Step 4: Verify Display**

#### **Statistics Cards (Top):**
```
┌────────────────────┐  ┌────────────────────┐  ┌────────────────────┐
│ 📊 Total Orders    │  │ 💰 Total Revenue   │  │ 🪑 Unique Tables   │
│     2              │  │     Rp 117.300     │  │     1              │
└────────────────────┘  └────────────────────┘  └────────────────────┘
```

#### **Table Display:**
```
┌─────────┬──────────┬──────────┬─────────┬─────────────┬───────────┬─────────┬──────────────┐
│ DAILY   │ TABLE    │ CUSTOMER │ ITEMS   │ TOTAL       │ STATUS    │ PAYMENT │ COMPLETED    │
├─────────┼──────────┼──────────┼─────────┼─────────────┼───────────┼─────────┼──────────────┤
│ #4      │ 🪑 Table │ 👤 ki,nn │ ✅ 3    │ 💰 Rp       │ ✅ COMPLET│ 💵 CASH │ 3 Okt 2025,  │
│         │    1     │          │   items │    55.200   │    ED     │         │ 14:49        │
│         │ TBL-01   │          │         │             │           │         │              │
├─────────┼──────────┼──────────┼─────────┼─────────────┼───────────┼─────────┼──────────────┤
│ #3      │ 🪑 Table │ 👤 ki.nn │ ✅ 4    │ 💰 Rp       │ ✅ COMPLET│ 💳 DIGIT│ 3 Okt 2025,  │
│         │    1     │   n      │   items │    62.100   │    ED     │   AL    │ 14:45        │
│         │ TBL-01   │          │         │             │           │         │              │
└─────────┴──────────┴──────────┴─────────┴─────────────┴───────────┴─────────┴──────────────┘
```

---

## ✅ **What You Should See**

### **1. Statistics Cards:**
- ✅ Total Orders: Number of orders
- ✅ Total Revenue: Sum formatted as Rupiah
- ✅ Unique Tables: Count of different tables

### **2. Each Order Row Shows:**
- ✅ **Daily ID**: Red bold number (e.g., `#4`)
- ✅ **Table**: Icon + name + code
- ✅ **Customer**: Avatar with initial + name
- ✅ **Items**: Badge with count
- ✅ **Total**: Money icon + formatted price
- ✅ **Status**: Green badge for COMPLETED, red for CANCELLED
- ✅ **Payment**: Icon (💵 for CASH, 💳 for DIGITAL) + method name
- ✅ **Date**: Formatted as "3 Okt 2025, 14:49"

### **3. Filters Working:**
- ✅ Can change date range
- ✅ Can search by order ID
- ✅ Can search by table
- ✅ "Reset Filters" button works

---

## ❌ **If You See "No orders found"**

### **Check Console (F12):**

**Good Response:**
```
✅ Fetching order history from NEW endpoint: /history?startDate=...
✅ API returned 2 orders
```

**Bad Response (401 Error):**
```
❌ Error fetching order history: 401 Unauthorized
```
**Fix:** Re-login to get new JWT token

**Bad Response (Empty):**
```
✅ API returned 0 orders
```
**Fix:** Check date range - make sure it includes your completed orders

---

## 🔍 **Test Backend Directly (PowerShell)**

```powershell
# Login
$login = Invoke-WebRequest -Uri "http://localhost:3000/api/auth/login" -Method POST -Headers @{"Content-Type"="application/json"} -Body '{"username":"admin","password":"admin123"}' | ConvertFrom-Json
$token = $login.token

# Fetch orders
$response = Invoke-WebRequest -Uri "http://localhost:3000/api/history" -Headers @{"Authorization"="Bearer $token"}
$orders = $response.Content | ConvertFrom-Json

# Show results
Write-Host "Found: $($orders.length) orders" -ForegroundColor Green
$orders | Select-Object number, tableName, customerName, itemCount, totalPrice, status
```

**Expected Output:**
```
Found: 2 orders

number tableName customerName itemCount totalPrice status
------ --------- ------------ --------- ---------- ------
     4 Table 1   ki,nn                3 55200      COMPLETED
     3 Table 1   ki.nnn               4 62.100     COMPLETED
```

---

## 📸 **Visual Checklist**

Before:
```
❌ No orders found
❌ Empty table
❌ Console shows: GET /api/order-history 404 (Not Found)
```

After:
```
✅ Statistics showing correct numbers
✅ Table showing orders with all columns
✅ Icons and badges displaying correctly
✅ Console shows: ✅ API returned X orders
```

---

## 🚀 **Quick Actions**

### **Reload Page:**
```
Ctrl + Shift + R (hard reload)
```

### **Check Console:**
```
F12 → Console tab
```

### **Change Date Range:**
```
Set: Start Date = 2025-09-04
     End Date   = 2025-10-03
```

### **Reset Everything:**
```
Click "Reset Filters" button
```

---

## 📞 **If Still Not Working**

1. **Check Backend:**
   - Is it running on http://localhost:3000?
   - Can you access http://localhost:3000/api/health?

2. **Check Database:**
   - Are there completed orders?
   - Run: `SELECT * FROM "order" WHERE status = 'COMPLETED';`

3. **Check Console:**
   - Any CORS errors?
   - Any 401/404/500 errors?
   - What does the API response look like?

4. **Check Network Tab (F12):**
   - Look for request to `/api/history`
   - Check response status (should be 200)
   - Check response data (should be array of orders)

---

## ✅ **Success Criteria**

- [x] No console errors
- [x] Statistics cards showing numbers
- [x] Table displaying orders
- [x] All 8 columns visible
- [x] Icons and badges rendering
- [x] Date filters working
- [x] Data matches backend

**If all checked, integration is successful!** 🎉

