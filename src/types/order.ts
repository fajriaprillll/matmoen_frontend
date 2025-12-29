export enum OrderStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

// For creating new orders
export interface CreateOrderItem {
  menuId: number;
  quantity: number;
  price: number;
  customizations?: {
    optionId: string;
    selections: string[]; // Array of selected option IDs
  }[];
}

// For received orders from API
export interface OrderItem extends CreateOrderItem {
  id?: number;
  menu?: {
    name: string;
    price: number;
  };
}

// For creating new orders
export interface CreateOrder {
  tableId: number;
  customerName: string;
  orderItems: CreateOrderItem[];
  totalPrice: number;
  status: OrderStatus;
  paymentMethod?: 'cash' | 'digital';
}

// For received orders from API
export interface Order {
  completedAt: any;
  orderDate: any;
  id: number;
  dailyOrderId: number;
  tableId: number;
  customerName?: string;
  orderItems: OrderItem[];
  totalPrice: number;
  status: OrderStatus;
  paymentMethod?: 'cash' | 'digital';
  createdAt: string;
  updatedAt: string;
}

export interface OrderHistory {
  id: number;
  orderId: number;
  number: number; // Daily order number (1, 2, 3...)
  dailyOrderId?: number; // Backward compatibility
  orderDate?: string; // Format: YYYY-MM-DD (optional for backward compatibility)
  tableId: number;
  tableCode: string;
  tableName: string;
  customerName: string;
  status: 'COMPLETED' | 'CANCELLED';
  paymentStatus: 'paid' | 'unpaid';
  paymentMethod: 'CASH' | 'DIGITAL';
  totalPrice: string | number;
  itemCount: number;
  items: {
    id: number;
    menuId: number;
    menuName: string;
    quantity: number;
    price: string | number;
    customizations?: Record<string, string[]> | null;
  }[];
  completedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface DailyOrderCounter {
  date: string; // Format: YYYY-MM-DD
  counter: number;
} 