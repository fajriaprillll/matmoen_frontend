# 🔧 PROMPT: FIX BACKEND PAYMENT FLOW

## 📋 KONTEKS

Frontend sudah sesuai dengan format yang diharapkan, tapi backend mengalami error saat membuat order:

**Error yang Terjadi:**
```
Invalid `prisma.order.findFirst()` invocation in
D:\kuliah\semester 6\PUI\aplikasi qr\backend-qr\src\controllers\orderController.ts:1377:42

Unknown argument `number`. Available options are marked with ?.
```

**Request dari Frontend (SUDAH BENAR):**
```json
{
  "tableId": 1,
  "customerName": "Test User",
  "paymentMethod": "CASH",
  "items": [
    {
      "menuId": 1,
      "quantity": 2
    }
  ],
  "customerEmail": "",
  "customerPhone": ""
}
```

---

## 🎯 TUGAS

Fix backend payment flow agar:
1. ✅ Order dapat dibuat dengan sukses (POST /api/orders)
2. ✅ CASH payment dapat diproses (POST /api/payment/cash)
3. ✅ DIGITAL payment mengembalikan Midtrans token
4. ✅ Tidak ada error Prisma validation

---

## 🔍 LANGKAH-LANGKAH FIX

### **STEP 1: Analisis Prisma Schema**

Cek file `prisma/schema.prisma` untuk model `order`:

**Yang Perlu Dicek:**
1. Apakah ada field `number`?
2. Apakah field `number` optional atau required?
3. Apakah field `number` punya default value?

**Kemungkinan 1: Field `number` ADA tapi tidak di-generate**
```bash
# Solution:
npx prisma generate
npx prisma db push
```

**Kemungkinan 2: Field `number` TIDAK ADA di schema**

Tambahkan field `number` ke schema:
```prisma
model order {
  id                  Int       @id @default(autoincrement())
  number              Int?      @unique  // ← TAMBAHKAN INI
  tableId             Int
  customerName        String?
  status              String    @default("WAITING")
  totalPrice          Float     @default(0)
  paymentMethod       String?   @default("CASH")
  paymentStatus       String    @default("unpaid")
  paymentDetail       String?
  snapOrderId         String?
  isProcessed         Boolean   @default(false)
  cancellationReason  String?
  cancelledAt         DateTime?
  createdAt           DateTime  @default(now())
  updatedAt           DateTime  @updatedAt
  
  table               table     @relation(fields: [tableId], references: [id])
  orderitem           orderitem[]
  orderstatuslog      orderstatuslog[]
  
  @@index([tableId])
  @@index([status])
  @@index([paymentStatus])
  @@map("order")
}
```

Kemudian run migration:
```bash
npx prisma migrate dev --name add_order_number_field
# atau jika tidak mau migration history:
npx prisma db push
```

---

### **STEP 2: Fix orderController.ts (Line 1377)**

**File:** `src/controllers/orderController.ts`

**Lokasi Error:** Line 1377

**Sebelum (SALAH):**
```javascript
const lastOrder = await prisma.order.findFirst({
  orderBy: {
    number: "desc",  // ❌ Field mungkin tidak ada atau typo
  }
});
```

**Sesudah (BENAR - Option A):**
```javascript
// Option A: Jika field number SUDAH ADA di schema
const lastOrder = await prisma.order.findFirst({
  orderBy: {
    number: "desc",
  },
  select: {
    number: true,
  }
});

const nextOrderNumber = lastOrder?.number ? lastOrder.number + 1 : 1;
```

**Sesudah (BENAR - Option B):**
```javascript
// Option B: Jika field number TIDAK ADA, gunakan id
const lastOrder = await prisma.order.findFirst({
  orderBy: {
    id: "desc",
  },
  select: {
    id: true,
  }
});

const nextOrderNumber = lastOrder ? lastOrder.id + 1 : 1;
```

**Sesudah (BENAR - Option C - RECOMMENDED):**
```javascript
// Option C: Count orders untuk auto-increment number
const orderCount = await prisma.order.count();
const nextOrderNumber = orderCount + 1;
```

---

### **STEP 3: Pastikan Order Creation Logic Benar**

**File:** `src/controllers/orderController.ts`

**Create Order Function harus:**

1. **Validate Request:**
```typescript
// Validate required fields
if (!tableId || !items || items.length === 0) {
  return res.status(400).json({
    success: false,
    message: 'tableId and items are required'
  });
}

// Validate items structure
for (const item of items) {
  if (!item.menuId || !item.quantity) {
    return res.status(400).json({
      success: false,
      message: 'Each item must have menuId and quantity'
    });
  }
}
```

2. **Calculate Total Price:**
```typescript
// Get menu prices from database
const menuIds = items.map(item => item.menuId);
const menus = await prisma.menu.findMany({
  where: {
    id: { in: menuIds }
  },
  select: {
    id: true,
    price: true,
    name: true
  }
});

// Calculate total price
let totalPrice = 0;
const orderItems = items.map(item => {
  const menu = menus.find(m => m.id === item.menuId);
  if (!menu) {
    throw new Error(`Menu with id ${item.menuId} not found`);
  }
  
  const itemTotal = menu.price * item.quantity;
  totalPrice += itemTotal;
  
  return {
    menuId: item.menuId,
    quantity: item.quantity,
    price: menu.price,
    total: itemTotal,
    notes: item.notes || null,
    customizations: item.customizations ? JSON.stringify(item.customizations) : null
  };
});
```

3. **Create Order in Transaction:**
```typescript
// Create order dengan transaction untuk data consistency
const order = await prisma.$transaction(async (tx) => {
  // Get next order number
  const orderCount = await tx.order.count();
  const nextOrderNumber = orderCount + 1;
  
  // Create order
  const newOrder = await tx.order.create({
    data: {
      number: nextOrderNumber,  // Jika field ada
      tableId: tableId,
      customerName: customerName,
      status: 'WAITING',
      paymentStatus: 'unpaid',
      paymentMethod: paymentMethod || 'CASH',
      totalPrice: totalPrice,
      isProcessed: false
    }
  });
  
  // Create order items
  const createdItems = await Promise.all(
    orderItems.map(item =>
      tx.orderitem.create({
        data: {
          orderId: newOrder.id,
          menuId: item.menuId,
          quantity: item.quantity,
          price: item.price,
          total: item.total,
          notes: item.notes,
          customizations: item.customizations
        }
      })
    )
  );
  
  // Return order with items
  return {
    ...newOrder,
    orderitem: createdItems
  };
});
```

4. **Handle Payment Method:**

**For CASH:**
```typescript
if (paymentMethod === 'CASH') {
  return res.status(200).json({
    success: true,
    message: 'Order created successfully',
    order: {
      ...order,
      // Include items and table info
      orderitem: order.orderitem,
      table: await prisma.table.findUnique({ where: { id: tableId } })
    }
  });
}
```

**For DIGITAL (Midtrans):**
```typescript
if (paymentMethod === 'DIGITAL') {
  // Initialize Midtrans
  const snap = require('midtrans-client').Snap;
  const snapClient = new snap({
    isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
    serverKey: process.env.MIDTRANS_SERVER_KEY,
    clientKey: process.env.MIDTRANS_CLIENT_KEY
  });
  
  // Create Midtrans transaction
  const parameter = {
    transaction_details: {
      order_id: `ORDER-${order.id}-${Date.now()}`,
      gross_amount: totalPrice
    },
    customer_details: {
      first_name: customerName,
      email: customerEmail || 'noemail@example.com',
      phone: customerPhone || '081234567890'
    },
    item_details: orderItems.map(item => ({
      id: item.menuId,
      name: menus.find(m => m.id === item.menuId)?.name || 'Menu Item',
      price: item.price,
      quantity: item.quantity
    }))
  };
  
  try {
    const transaction = await snapClient.createTransaction(parameter);
    
    // Update order with payment details
    await prisma.order.update({
      where: { id: order.id },
      data: {
        snapOrderId: parameter.transaction_details.order_id,
        paymentDetail: JSON.stringify({
          token: transaction.token,
          redirect_url: transaction.redirect_url,
          customerEmail: customerEmail,
          customerPhone: customerPhone
        })
      }
    });
    
    return res.status(200).json({
      success: true,
      message: 'Order created with digital payment',
      order: {
        ...order,
        orderitem: order.orderitem,
        table: await prisma.table.findUnique({ where: { id: tableId } })
      },
      payment: {
        token: transaction.token,
        redirect_url: transaction.redirect_url
      },
      status: 'WAITING',
      paymentStatus: 'unpaid'
    });
  } catch (midtransError) {
    console.error('Midtrans error:', midtransError);
    
    // Rollback: Delete order if Midtrans fails
    await prisma.order.delete({ where: { id: order.id } });
    
    return res.status(500).json({
      success: false,
      message: 'Failed to initialize payment',
      error: midtransError.message
    });
  }
}
```

---

### **STEP 4: Implement Cash Payment Endpoint**

**File:** `src/controllers/paymentController.ts` (or create if not exists)

**Endpoint:** `POST /api/payment/cash`

```typescript
export const processCashPayment = async (req: Request, res: Response) => {
  try {
    const { orderId, amount, customerName, tableId } = req.body;
    
    // Validate required fields
    if (!orderId || !amount) {
      return res.status(400).json({
        success: false,
        message: 'orderId and amount are required'
      });
    }
    
    // Find order
    const order = await prisma.order.findUnique({
      where: { id: parseInt(orderId) }
    });
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    // Check if already paid
    if (order.paymentStatus === 'paid') {
      return res.status(400).json({
        success: false,
        message: 'Order already paid'
      });
    }
    
    // Update order to PAID
    const updatedOrder = await prisma.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: 'paid',
        paymentDetail: JSON.stringify({
          paymentId: `CASH-${order.id}-${Date.now()}`,
          amount: amount,
          method: 'CASH',
          paidAt: new Date().toISOString()
        })
      }
    });
    
    return res.status(200).json({
      success: true,
      message: 'Cash payment processed successfully',
      data: {
        orderId: updatedOrder.id,
        paymentId: `CASH-${order.id}-${Date.now()}`,
        amount: amount,
        paymentMethod: 'CASH',
        paymentStatus: 'paid',
        updatedAt: updatedOrder.updatedAt
      }
    });
  } catch (error) {
    console.error('Error processing cash payment:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to process cash payment',
      error: error.message
    });
  }
};
```

**Register Route:**

**File:** `src/routes/paymentRoutes.ts` (or similar)

```typescript
import express from 'express';
import { processCashPayment } from '../controllers/paymentController';

const router = express.Router();

router.post('/cash', processCashPayment);

export default router;
```

**File:** `src/index.ts` or `src/app.ts`

```typescript
import paymentRoutes from './routes/paymentRoutes';

app.use('/api/payment', paymentRoutes);
```

---

### **STEP 5: Test Endpoints**

**Test 1: Create Order (CASH)**

```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "tableId": 1,
    "customerName": "Test User",
    "paymentMethod": "CASH",
    "items": [
      {
        "menuId": 1,
        "quantity": 2
      }
    ],
    "customerEmail": "",
    "customerPhone": ""
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Order created successfully",
  "order": {
    "id": 1,
    "number": 1,
    "tableId": 1,
    "customerName": "Test User",
    "status": "WAITING",
    "paymentStatus": "unpaid",
    "paymentMethod": "CASH",
    "totalPrice": 50000,
    "orderitem": [...],
    "table": {...}
  }
}
```

**Test 2: Process Cash Payment**

```bash
curl -X POST http://localhost:3000/api/payment/cash \
  -H "Content-Type: application/json" \
  -d '{
    "orderId": "1",
    "amount": 50000,
    "customerName": "Test User",
    "tableId": 1
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Cash payment processed successfully",
  "data": {
    "orderId": 1,
    "paymentId": "CASH-1-1234567890",
    "amount": 50000,
    "paymentMethod": "CASH",
    "paymentStatus": "paid",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  }
}
```

---

## ✅ CHECKLIST

Setelah fix, pastikan:

- [ ] `npx prisma generate` berhasil tanpa error
- [ ] Backend server start tanpa error
- [ ] POST /api/orders berhasil (return success: true)
- [ ] POST /api/payment/cash berhasil (return success: true)
- [ ] Order muncul di database dengan status yang benar
- [ ] Frontend dapat create order tanpa error 500
- [ ] Console logs tidak ada error Prisma

---

## 🐛 TROUBLESHOOTING

### Error: "Unknown argument `number`"
**Fix:** Field `number` tidak ada di schema → tambahkan atau ubah logic

### Error: "Menu not found"
**Fix:** Pastikan ada menu dengan id yang di-request di database

### Error: "Table not found"
**Fix:** Pastikan ada table dengan id yang di-request

### Error: "Midtrans credentials invalid"
**Fix:** Check .env file punya MIDTRANS_SERVER_KEY dan MIDTRANS_CLIENT_KEY

---

## 📋 ENV VARIABLES YANG DIPERLUKAN

```env
DATABASE_URL="postgresql://..."
MIDTRANS_SERVER_KEY="Mid-server-..."
MIDTRANS_CLIENT_KEY="Mid-client-..."
MIDTRANS_IS_PRODUCTION=false
```

---

## 🎯 EXPECTED RESULT

Setelah fix semua:

1. ✅ Frontend order dengan CASH → Backend create order → Frontend call cash payment → Success
2. ✅ Frontend order dengan DIGITAL → Backend create order + Midtrans token → Redirect ke Midtrans
3. ✅ Tidak ada error 500
4. ✅ Orders muncul di database
5. ✅ Admin page dapat melihat orders

---

**PRIORITAS FIX:**
1. 🔴 HIGH: Fix Prisma schema / orderController.ts line 1377
2. 🟡 MEDIUM: Implement cash payment endpoint
3. 🟢 LOW: Polish error messages

**MULAI DARI:** Step 1 & 2 dulu (fix Prisma error)

