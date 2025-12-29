# 🎯 Confirm & Cancel Order - Implementation Guide

## 📋 **Overview**

Implemented fitur **Confirm Order** (WAITING → PREPARING) dan **Cancel Order** sesuai dengan backend public endpoints yang sudah tersedia.

---

## ✅ **What's Implemented**

### **1. New API Functions**
**File:** `src/api/orderApi.ts`

#### **confirmOrderPublic:**
- Endpoint: `PUT /api/orders/public/:id/confirm`
- Purpose: Mengubah status order dari `WAITING` ke `PREPARING`
- Auth: Optional (no token required)
- Returns: Updated order object

#### **cancelOrderPublic:**
- Endpoint: `PUT /api/orders/public/:id/cancel`  
- Purpose: Membatalkan order (set status ke `CANCELLED`)
- Auth: Optional
- Params: `cancellationReason` (optional string)
- Returns: Updated order object

#### **Helper Functions:**
- `canConfirmOrder(status)`: Check if order can be confirmed
- `canCancelOrderByStatus(status)`: Check if order can be cancelled

---

### **2. Updated Order Detail Modal**
**File:** `src/pages/admin/OrderPage.tsx`

#### **Confirm Order Button:**
- **Visibility:** Only for `WAITING` or `PENDING` status
- **Flow:**
  1. Show confirmation dialog dengan order details
  2. Call `OrderAPI.confirmOrderPublic(orderId)`
  3. Update local state
  4. Show success alert
  5. Close modal & refresh data

#### **Cancel Order Button:**
- **Visibility:** For `WAITING`, `PENDING`, `PREPARING`, `READY` status
- **Flow:**
  1. Show confirmation dialog
  2. Prompt for cancellation reason
  3. Call `OrderAPI.cancelOrderPublic(orderId, reason)`
  4. Update local state
  5. Show success alert
  6. Close modal & refresh data

---

## 📊 **Button Visibility Matrix**

| Order Status | Confirm Button | Cancel Button | Notes |
|-------------|----------------|---------------|-------|
| `WAITING` | ✅ Show | ✅ Show | New orders from customers |
| `PENDING` | ✅ Show | ✅ Show | Awaiting confirmation |
| `PREPARING` | ❌ Hide | ✅ Show | Already confirmed, can still cancel |
| `READY` | ❌ Hide | ✅ Show | Ready for pickup, can still cancel |
| `PROCESSING` | ❌ Hide | ❌ Hide | Old flow (keep existing) |
| `COMPLETED` | ❌ Hide | ❌ Hide | Order finished |
| `CANCELLED` | ❌ Hide | ❌ Hide | Already cancelled |

---

## 🔄 **Status Flow**

### **Confirm Order Flow:**
```
[ WAITING ] ──── Confirm Order (🟢) ───→ [ PREPARING ]
      ↓                                        ↓
   Cancel (❌)                            Cancel (❌)
      ↓                                        ↓
[ CANCELLED ]                            [ CANCELLED ]
```

### **Normal Order Flow:**
```
Customer Order
    ↓
[ WAITING ]
    ↓
Confirm Order (Admin)
    ↓
[ PREPARING ]
    ↓
Mark as Ready (Admin)
    ↓
[ READY ]
    ↓
Complete Order (Admin)
    ↓
[ COMPLETED ]
```

---

## 💻 **Code Examples**

### **API Call - Confirm Order:**
```typescript
try {
  console.log(`🟢 Confirming order ${orderId}...`);
  
  const updatedOrder = await OrderAPI.confirmOrderPublic(orderId);
  
  console.log('✅ Order confirmed:', updatedOrder);
  // updatedOrder.status === 'PREPARING'
  
} catch (error) {
  console.error('❌ Error:', error.message);
  // "Cannot confirm order in PREPARING status..."
}
```

### **API Call - Cancel Order:**
```typescript
try {
  console.log(`❌ Cancelling order ${orderId}...`);
  
  const updatedOrder = await OrderAPI.cancelOrderPublic(
    orderId,
    'Customer changed mind'
  );
  
  console.log('✅ Order cancelled:', updatedOrder);
  // updatedOrder.status === 'CANCELLED'
  // updatedOrder.cancellationReason === 'Customer changed mind'
  
} catch (error) {
  console.error('❌ Error:', error.message);
  // "Cannot cancel order in COMPLETED status"
}
```

### **Check Button Visibility:**
```typescript
const order = { id: 6, status: 'WAITING', ... };

// Check if can confirm
if (OrderAPI.canConfirmOrder(order.status)) {
  // Show "Confirm Order" button ✅
}

// Check if can cancel
if (OrderAPI.canCancelOrderByStatus(order.status)) {
  // Show "Cancel Order" button ✅
}
```

---

## 🧪 **Testing Guide**

### **Test Case 1: Confirm Order (WAITING → PREPARING)**

#### **Setup:**
```
1. Create new order dari customer
2. Order masuk dengan status WAITING
3. Navigate to Admin Orders page
4. Click "View" pada order
```

#### **Steps:**
```
1. Order Detail Modal muncul
2. Status badge: "WAITING" (yellow)
3. Tombol "Confirm Order" (green) terlihat ✅
4. Click "Confirm Order"
5. Confirmation dialog muncul:
   ┌────────────────────────────────────┐
   │ Confirm Order #6?                  │
   │                                    │
   │ Customer: yawwww                   │
   │ Total: Rp 62.100                   │
   │ Items: 3 items                     │
   │                                    │
   │ This will move the order to        │
   │ PREPARING status.                  │
   │                                    │
   │     [OK]        [Cancel]           │
   └────────────────────────────────────┘
6. Click [OK]
7. Loading state appears
8. Success alert muncul:
   ┌────────────────────────────────────┐
   │ ✅ Order Confirmed!                │
   │                                    │
   │ Order #6 is now being prepared.    │
   │ Status: PREPARING                  │
   │                                    │
   │          [OK]                      │
   └────────────────────────────────────┘
9. Modal closes
10. Order list refreshes
11. Order status sekarang: PREPARING (blue badge)
```

#### **Expected Console Logs:**
```
🟢 Confirm Order: #6 via Public endpoint
📤 Confirming order 6 (Public endpoint)...
✅ Order confirmed successfully: {id: 6, status: "PREPARING", ...}
```

#### **Verify:**
- [ ] Status changed to PREPARING
- [ ] "Confirm Order" button tidak muncul lagi
- [ ] Order masih di queue (belum completed)
- [ ] Success alert terlihat jelas
- [ ] Backend response correct

---

### **Test Case 2: Cancel Order (WAITING → CANCELLED)**

#### **Setup:**
```
1. Create new order (status: WAITING)
2. Navigate to Admin Orders page
3. Click "View" pada order
```

#### **Steps:**
```
1. Order Detail Modal muncul
2. Tombol "Cancel Order" (red) terlihat ✅
3. Click "Cancel Order"
4. Confirmation dialog muncul:
   ┌────────────────────────────────────┐
   │ Cancel Order #6?                   │
   │                                    │
   │ Customer: yawwww                   │
   │ Total: Rp 62.100                   │
   │                                    │
   │ ⚠️ This action cannot be undone!   │
   │                                    │
   │     [OK]        [Cancel]           │
   └────────────────────────────────────┘
5. Click [OK]
6. Reason prompt muncul:
   ┌────────────────────────────────────┐
   │ Please provide a reason for        │
   │ cancellation (optional):           │
   │                                    │
   │ [Customer changed mind          ]  │
   │                                    │
   │     [OK]        [Cancel]           │
   └────────────────────────────────────┘
7. Input reason: "Customer changed mind"
8. Click [OK]
9. Loading state appears
10. Success alert muncul:
    ┌────────────────────────────────────┐
    │ ✅ Order Cancelled!                │
    │                                    │
    │ Order #6 has been cancelled.       │
    │ Reason: Customer changed mind      │
    │                                    │
    │          [OK]                      │
    └────────────────────────────────────┘
11. Modal closes
12. Order list refreshes
13. Order status sekarang: CANCELLED (red badge)
14. Order pindah ke history section
```

#### **Expected Console Logs:**
```
❌ Cancel Order: #6 via Public endpoint
📤 Cancelling order 6 (Public endpoint)...
✅ Order cancelled successfully: {id: 6, status: "CANCELLED", cancellationReason: "Customer changed mind", ...}
```

#### **Verify:**
- [ ] Status changed to CANCELLED
- [ ] Cancellation reason tersimpan
- [ ] Order moved to history
- [ ] Success alert shows reason
- [ ] Backend response correct

---

### **Test Case 3: Cancel PREPARING Order**

#### **Setup:**
```
1. Create order → Confirm it (status: PREPARING)
2. Navigate to Admin Orders page  
3. Click "View" pada order
```

#### **Steps:**
```
1. Status badge: "PREPARING" (blue)
2. "Confirm Order" button TIDAK muncul ❌
3. "Cancel Order" button MASIH muncul ✅
4. Click "Cancel Order"
5. Confirmation dialog dengan warning:
   ┌────────────────────────────────────┐
   │ Cancel Order #6?                   │
   │                                    │
   │ ⚠️ This order is already being     │
   │    prepared!                       │
   │                                    │
   │ This action cannot be undone!      │
   │                                    │
   │     [OK]        [Cancel]           │
   └────────────────────────────────────┘
6. Continue with cancel flow...
```

#### **Verify:**
- [ ] Special warning for PREPARING status
- [ ] Cancel masih bisa dilakukan
- [ ] Reason prompt required

---

### **Test Case 4: Error Handling**

#### **Test 4a: Confirm Already PREPARING Order**
```
1. Order dengan status PREPARING
2. Try to confirm (via API directly or button if shown)
3. Expected Error:
   ❌ Error: Cannot confirm order in PREPARING status. 
      Order must be WAITING or PENDING.
```

#### **Test 4b: Cancel Already COMPLETED Order**
```
1. Order dengan status COMPLETED
2. Try to cancel (button should NOT show)
3. If forced via API:
   ❌ Error: Cannot cancel order in COMPLETED status
```

#### **Test 4c: Network Error**
```
1. Disconnect backend
2. Try to confirm/cancel order
3. Expected Error:
   ❌ Error: Failed to confirm/cancel order. Please try again.
```

#### **Test 4d: Order Not Found**
```
1. Try to confirm non-existent order ID
2. Expected Error:
   ❌ Error: Order not found
```

---

## 🎨 **UI/UX Features**

### **1. Confirmation Dialogs**
- **Confirm Order:** Shows order details for verification
- **Cancel Order:** Shows warning about action being irreversible

### **2. Reason Prompt**
- Only for cancel action
- Optional but encouraged
- Default: "Order cancelled by admin"

### **3. Loading States**
- Button shows "Processing..." during API call
- Button disabled during loading
- `updatingStatus` state: 'CONFIRMING' or 'CANCELLING'

### **4. Success Alerts**
- Clear success message
- Shows order number and new status
- Shows cancellation reason (for cancel)

### **5. Error Alerts**
- User-friendly error messages
- Specific messages for different error types
- Console logs for debugging

---

## 📊 **API Response Examples**

### **Confirm Order Response:**
```json
{
  "id": 9,
  "number": 9,
  "tableId": 1,
  "status": "PREPARING",
  "paymentStatus": "unpaid",
  "paymentMethod": "DIGITAL",
  "totalPrice": "35650",
  "customerName": "Test Customer",
  "createdAt": "2025-10-03T09:30:00.000Z",
  "updatedAt": "2025-10-03T09:31:00.000Z",
  "table": {
    "id": 1,
    "tableCode": "TBL-01",
    "name": "Table 1"
  },
  "orderitem": [...]
}
```

### **Cancel Order Response:**
```json
{
  "id": 5,
  "number": 5,
  "status": "CANCELLED",
  "cancelledAt": "2025-10-03T09:20:36.210Z",
  "cancellationReason": "Customer changed mind",
  "customerName": "Test Customer",
  "totalPrice": "35650",
  ...
}
```

### **Error Response (400):**
```json
{
  "error": "Cannot confirm order in PREPARING status. Order must be WAITING or PENDING."
}
```

---

## 🔍 **Debugging Tips**

### **Check Console Logs:**

**For Confirm:**
```
🟢 Confirm Order: #6 via Public endpoint
📤 Confirming order 6 (Public endpoint)...
✅ Order confirmed successfully: {...}
```

**For Cancel:**
```
❌ Cancel Order: #6 via Public endpoint
📤 Cancelling order 6 (Public endpoint)...
✅ Order cancelled successfully: {...}
```

**For Errors:**
```
❌ Error confirming order: Error: Cannot confirm...
// or
❌ Error cancelling order: Error: Cannot cancel...
```

### **Check Network Tab (F12):**

**Confirm Order Request:**
```
PUT http://localhost:3000/api/orders/public/6/confirm
Body: {}
Response: 200 OK
```

**Cancel Order Request:**
```
PUT http://localhost:3000/api/orders/public/6/cancel
Body: {"cancellationReason": "Customer changed mind"}
Response: 200 OK
```

---

## 🐛 **Common Issues & Solutions**

### **Issue 1: Buttons tidak muncul**

**Symptom:** Confirm/Cancel buttons tidak terlihat di modal

**Causes:**
- Status checking salah
- Status case-sensitive mismatch

**Solution:**
```typescript
// ✅ CORRECT - Using helper function
OrderAPI.canConfirmOrder(order.status)

// ❌ WRONG - Manual check tanpa uppercase
order.status === 'waiting'  // Should be 'WAITING'
```

---

### **Issue 2: Error "Cannot confirm order"**

**Symptom:** Alert shows error when confirming

**Causes:**
- Order already in PREPARING status
- Backend status restrictions

**Solution:**
- Check current order status in console
- Verify button visibility logic
- Only WAITING/PENDING can be confirmed

---

### **Issue 3: Modal tidak refresh setelah action**

**Symptom:** Status tidak berubah di list

**Causes:**
- `fetchData()` tidak dipanggil
- State tidak di-update

**Solution:**
```typescript
// After success
setOrders(prevOrders => 
  prevOrders.map(order => 
    order.id === updatedOrder.id ? updatedOrder : order
  )
);
setIsDetailModalOpen(false);
fetchData(); // ✅ Refresh data
```

---

### **Issue 4: CORS Error**

**Symptom:** Network error in console

**Solution:**
- Backend already configured for CORS
- Ensure frontend runs on `http://localhost:5173`
- Check backend is running on `http://localhost:3000`

---

## ✅ **Implementation Checklist**

- [x] API functions added to `orderApi.ts`
- [x] Helper functions for status checking
- [x] Confirm Order button with proper flow
- [x] Cancel Order button with reason prompt
- [x] Button visibility based on status
- [x] Confirmation dialogs
- [x] Loading states
- [x] Error handling
- [x] Success alerts
- [x] Local state updates
- [x] Data refresh after actions
- [x] Console logging for debugging
- [x] No linting errors

---

## 📝 **Files Changed**

1. **`src/api/orderApi.ts`**
   - Added `confirmOrderPublic()`
   - Added `cancelOrderPublic()`
   - Added `canConfirmOrder()`
   - Added `canCancelOrderByStatus()`

2. **`src/pages/admin/OrderPage.tsx`**
   - Updated WAITING status buttons
   - Updated PREPARING status buttons
   - Integrated public endpoints
   - Added confirmation dialogs
   - Added reason prompts
   - Improved error handling

---

## 🚀 **Testing Commands**

### **Quick Test via Console:**
```javascript
// In browser console (with order ID = 6)

// Test confirm order
await OrderAPI.confirmOrderPublic(6);

// Test cancel order
await OrderAPI.cancelOrderPublic(6, 'Test cancellation');

// Test status checks
OrderAPI.canConfirmOrder('WAITING');  // true
OrderAPI.canConfirmOrder('PREPARING'); // false

OrderAPI.canCancelOrderByStatus('WAITING');    // true
OrderAPI.canCancelOrderByStatus('COMPLETED');  // false
```

---

## 📊 **Summary**

**What's Working:**
- ✅ Confirm Order (WAITING → PREPARING)
- ✅ Cancel Order with reason
- ✅ Proper button visibility
- ✅ Confirmation dialogs
- ✅ Error handling
- ✅ Success feedback
- ✅ State management
- ✅ Data refresh

**Status Flow:**
```
WAITING → [Confirm] → PREPARING → [Mark Ready] → COMPLETED
   ↓                      ↓
[Cancel]              [Cancel]
   ↓                      ↓
CANCELLED            CANCELLED
```

**Ready for production!** 🎉

