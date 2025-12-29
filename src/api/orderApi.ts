import type { Order, OrderHistory, DailyOrderCounter, CreateOrder, OrderItem } from '../types/order';
import type { Table, Menu } from '../types';
import { OrderStatus } from '../types';
import type { AxiosResponse } from 'axios';
import axios from 'axios';
import api from './axios';
import { createStartOfDay, createEndOfDay, isDateInRange } from '../utils/format';

// Create a specialized function to handle order status updates with retries
const updateOrderStatusWithRetry = async (id: number, status: any): Promise<Order> => {
  // Maximum number of retries
  const MAX_RETRIES = 3;
  // Initial delay in ms (will be doubled each retry)
  let delay = 500;
  
  // Try different payload formats
  const payloadFormats = [
    // Format 1: Use the status directly
    { status },
    // Format 2: Ensure it's a string and uppercase
    { status: typeof status === 'string' ? status.toUpperCase() : String(status).toUpperCase() },
    // Format 3: Raw string without property name transformation
    { "status": status.toString().toUpperCase() }
  ];
  
  // Try different endpoints
  const endpoints = [
    `/orders/${id}/status`,
    `/orders/${id}`
  ];
  
  // Try combinations of endpoints and payload formats
  for (let endpoint of endpoints) {
    for (let payload of payloadFormats) {
      let retries = 0;
      
      console.log(`Trying endpoint: ${endpoint} with payload:`, payload);
      
      // Retry loop
      while (retries < MAX_RETRIES) {
        try {
          console.log(`Attempt ${retries + 1}/${MAX_RETRIES} to ${endpoint}`);
          const response = await api.put<Order>(endpoint, payload);
          console.log('Success!', response.data);
          return response.data;
        } catch (error: any) {
          if (error.response?.status === 400) {
            console.error(`400 error on attempt ${retries + 1}:`, error.response.data);
            
            // Check for specific error messages
            const errorMsg = error.response.data?.message || '';
            if (errorMsg.includes('invalid') || errorMsg.includes('format')) {
              console.log('Format error detected, trying next payload format');
              break; // Try next payload format
            }
          }
          
          retries++;
          
          if (retries >= MAX_RETRIES) {
            console.log(`All ${MAX_RETRIES} attempts failed for endpoint ${endpoint} with payload`, payload);
            break;
          }
          
          // Exponential backoff
          console.log(`Retrying in ${delay}ms...`);
          await new Promise(resolve => setTimeout(resolve, delay));
          delay *= 2; // Double the delay for next retry
        }
      }
    }
  }
  
  // If we've tried all combinations and nothing worked, throw an error
  throw new Error(`Failed to update order #${id} status to ${status} after trying all methods`);
};

export const OrderAPI = {
  getAll: async (status?: string): Promise<Order[]> => {
    try {
      // The correct endpoint is /api/orders
      let url = '/orders';
      
      // Add query parameter for status if provided
      if (status) {
        url += `?status=${status}`;
      }
      
      console.log(`📡 OrderAPI.getAll: Fetching from ${url}`);
      const response = await api.get(url);
      
      if (!response.data) {
        console.warn('⚠️ OrderAPI.getAll: Empty response data');
        return [];
      }
      
      const orders = response.data;
      console.log(`✅ OrderAPI.getAll: Received ${Array.isArray(orders) ? orders.length : 0} orders`);
      
      if (Array.isArray(orders) && orders.length > 0) {
        console.log('📋 First order sample:', {
          id: orders[0].id,
          status: orders[0].status,
          createdAt: orders[0].createdAt,
          table: orders[0].tableId,
          customer: orders[0].customerName
        });
      }
      
    return orders;
    } catch (error) {
      console.error('❌ OrderAPI.getAll error:', error);
      throw error;
    }
  },

  getById: async (id: number): Promise<Order> => {
    try {
      // The correct endpoint is /api/orders/:id
    const response = await api.get(`/orders/${id}`);
    return response.data;
    } catch (error) {
      console.error(`Error fetching order ${id}:`, error);
      throw error;
    }
  },

  create: async (data: any): Promise<any> => {
    try {
      // Pastikan data memiliki properti yang dibutuhkan
      if (!data.tableId) {
        throw new Error('Table ID is required');
      }
      
      if (!data.customerName) {
        throw new Error('Customer name is required');
      }
      
      // Periksa items
      const items = data.items;
      if (!items || !Array.isArray(items) || items.length === 0) {
        throw new Error('At least one order item is required');
      }
      
      // Send data EXACT sesuai format backend
      // Backend expect: { tableId, customerName, paymentMethod, items, customerEmail?, customerPhone? }
      const requestData: any = {
        tableId: Number(data.tableId),
        customerName: String(data.customerName).trim(),
        paymentMethod: String(data.paymentMethod || 'CASH'),  // Backend expect uppercase
        items: items,  // Backend expect "items" (bukan "orderItems")
        customerEmail: data.customerEmail || '',
        customerPhone: data.customerPhone || ''
      };
      
      // The correct endpoint is /api/orders
      console.log('========== ORDER API ==========');
      console.log('Sending order data to API:', requestData);
      console.log('Items:', items);
      console.log('Items count:', items.length);
      console.log('Payment method:', requestData.paymentMethod);
      console.log('Table ID:', requestData.tableId);
      
      const response = await api.post('/orders', requestData);
      console.log('✅ Order API response:', response.data);
      
      // Backend return: { success: true, order: {...}, payment?: {...} }
      return response.data;
    } catch (error: any) {
      console.error('❌ Error creating order:', error);
      
      // Log full error details for debugging
      if (error.response) {
        console.error('📛 Response Status:', error.response.status);
        console.error('📛 Response Headers:', error.response.headers);
        console.error('📛 Response Data:', error.response.data);
        console.error('📛 Full Response:', JSON.stringify(error.response.data, null, 2));
      } else if (error.request) {
        console.error('📛 No response received. Request:', error.request);
      } else {
        console.error('📛 Error message:', error.message);
      }
      
      // Provide more specific error messages with backend details
      if (error.response?.status === 400) {
        const errorMsg = error.response.data?.message || error.response.data?.error || 'Data pesanan tidak valid';
        console.error('📛 400 Error details:', error.response.data);
        throw new Error(errorMsg);
      } else if (error.response?.status === 500) {
        const backendError = error.response.data?.message || error.response.data?.error || error.response.data?.detail;
        const errorMsg = backendError || 'Terjadi kesalahan server. Check backend logs untuk detail.';
        console.error('📛 500 Error details:', error.response.data);
        throw new Error(errorMsg);
      } else if (error.response?.data?.message || error.response?.data?.error) {
        throw new Error(error.response.data.message || error.response.data.error);
      }
      
      throw error;
    }
  },

  // Process cash payment (Step 2 for CASH payment)
  processCashPayment: async (data: {
    orderId: number;
    amount: number;
    customerName: string;
    tableId: number;
  }): Promise<any> => {
    try {
      console.log('========== CASH PAYMENT API ==========');
      console.log('Processing cash payment:', data);
      
      const response = await api.post('/payment/cash', {
        orderId: String(data.orderId),
        amount: Number(data.amount),
        customerName: String(data.customerName),
        tableId: Number(data.tableId)
      });
      
      console.log('Cash payment response:', response.data);
      return response.data;
    } catch (error: any) {
      console.error('Error processing cash payment:', error);
      if (error.response?.data) {
        console.error('Error response data:', error.response.data);
      }
      throw error;
    }
  },

  update: async (id: number, data: Partial<Order>): Promise<Order> => {
    // The correct endpoint is /api/orders/:id
    const response = await api.put(`/orders/${id}`, data);
    return response.data;
  },

  updateStatus: async (id: number, status: OrderStatus): Promise<Order> => {
    try {
      console.log(`Updating order #${id} status to ${status}`);
      
      // Use the specialized retry function
      return await updateOrderStatusWithRetry(id, status);
    } catch (error: any) {
      console.error('Error in updateStatus:', error);
      
      // Create a more descriptive error message
      let errorMessage = `Failed to update order #${id} status to ${status}`;
      if (error.response?.data?.message) {
        errorMessage += `: ${error.response.data.message}`;
      } else if (error.message) {
        errorMessage += `: ${error.message}`;
      }
      
      throw new Error(errorMessage);
    }
  },

  updateProcessedStatus: async (id: number, isProcessed: boolean): Promise<Order> => {
    try {
      console.log(`Updating order #${id} processed status to ${isProcessed}`);
      const response = await api.patch(`/orders/${id}/processed`, { isProcessed });
      return response.data;
    } catch (error: any) {
      console.error('Error updating processed status:', error);
      let errorMessage = `Failed to update order #${id} processed status to ${isProcessed}`;
      if (error.response?.data?.message) {
        errorMessage += `: ${error.response.data.message}`;
      } else if (error.message) {
        errorMessage += `: ${error.message}`;
      }
      throw new Error(errorMessage);
    }
  },

  cancelOrder: async (id: number): Promise<Order> => {
    try {
      console.log(`❌ Cancelling order #${id}`);
      
      // Try multiple approaches to cancel the order
      
      // Approach 1: Try dedicated cancel endpoint (PATCH)
      try {
        console.log('Trying PATCH /orders/${id}/cancel');
        const response = await api.patch(`/orders/${id}/cancel`, {});
        console.log('✅ Success with PATCH /orders/${id}/cancel');
        return response.data;
      } catch (error: any) {
        console.log('⚠️ PATCH /orders/${id}/cancel failed:', error.message);
        
        // If it's already processed, throw immediately
        if (error.response?.status === 400 && error.response?.data?.message?.includes('processed')) {
          throw new Error('Pesanan sudah diproses oleh dapur dan tidak bisa dibatalkan.');
        }
      }
      
      // Approach 2: Try PUT with status CANCELLED
      try {
        console.log('Trying PUT /orders/${id} with status CANCELLED');
        const response = await api.put(`/orders/${id}`, { status: 'CANCELLED' });
        console.log('✅ Success with PUT /orders/${id}');
        return response.data;
      } catch (error: any) {
        console.log('⚠️ PUT /orders/${id} failed:', error.message);
      }
      
      // Approach 3: Try PUT /orders/${id}/status with status CANCELLED
      try {
        console.log('Trying PUT /orders/${id}/status with status CANCELLED');
        const response = await api.put(`/orders/${id}/status`, { status: 'CANCELLED' });
        console.log('✅ Success with PUT /orders/${id}/status');
        return response.data;
      } catch (error: any) {
        console.log('⚠️ PUT /orders/${id}/status failed:', error.message);
      }
      
      // Approach 4: Use the existing updateStatus with retry logic
      console.log('Trying updateStatus with CANCELLED status');
      return await OrderAPI.updateStatus(id, OrderStatus.CANCELLED);
      
    } catch (error: any) {
      console.error('❌ All cancel attempts failed:', error);
      
      let errorMessage = `Failed to cancel order #${id}`;
      if (error.response?.data?.message) {
        errorMessage += `: ${error.response.data.message}`;
      } else if (error.message) {
        errorMessage += `: ${error.message}`;
      }
      throw new Error(errorMessage);
    }
  },

  delete: async (id: number): Promise<void> => {
    try {
      // The correct endpoint is /api/orders/:id
    await api.delete(`/orders/${id}`);
    } catch (error) {
      console.error(`Error deleting order ${id}:`, error);
      throw error;
    }
  },

  getOrderHistory: async (params: { 
    month?: string;
    startDate?: string;
    endDate?: string;
    searchTerm?: string;
    searchField?: 'all' | 'orderId' | 'tableCode' | 'date';
  }): Promise<OrderHistory[]> => {
    try {
      console.log('OrderAPI.getOrderHistory called with params:', JSON.stringify(params));
      
      const queryParams = new URLSearchParams();
      
      // Input validation for date parameters
      if (params.startDate && params.endDate) {
        // Basic validation - ensure they're strings in YYYY-MM-DD format
        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        
        if (!dateRegex.test(params.startDate)) {
          console.error('Invalid startDate format:', params.startDate);
          throw new Error('Start date must be in YYYY-MM-DD format');
        }
        
        if (!dateRegex.test(params.endDate)) {
          console.error('Invalid endDate format:', params.endDate);
          throw new Error('End date must be in YYYY-MM-DD format');
        }
        
        queryParams.append('startDate', params.startDate);
        queryParams.append('endDate', params.endDate);
        
        console.log(`API Query: Date range ${params.startDate} to ${params.endDate}`);
      } else if (params.month) {
        queryParams.append('month', params.month);
        console.log(`API Query: Month ${params.month}`);
      }
      
      if (params.searchTerm) {
        queryParams.append('search', params.searchTerm);
      }
      if (params.searchField && params.searchField !== 'all') {
        queryParams.append('searchField', params.searchField);
      }

      const url = `/history?${queryParams.toString()}`;
      console.log(`✅ Fetching order history from NEW endpoint: ${url}`);
      
      const response = await api.get<OrderHistory[]>(url);
      
      if (!response.data) {
        console.log('⚠️ API returned empty data');
        return []; // Return empty array if no data
      }

      console.log(`✅ API returned ${response.data.length} orders`);
      
      // Log first order for debugging
      if (response.data.length > 0) {
        console.log('📦 First order sample:', {
          id: response.data[0].id,
          orderId: response.data[0].orderId,
          number: response.data[0].number,
          tableCode: response.data[0].tableCode,
          tableName: response.data[0].tableName,
          totalPrice: response.data[0].totalPrice,
          status: response.data[0].status,
          itemCount: response.data[0].itemCount
        });
      }
      
      // ALWAYS perform client-side date filtering for consistency
      if (params.startDate && params.endDate) {
        const filteredData = response.data.filter(order => 
          isDateInRange(
            order.orderDate || order.completedAt || order.createdAt,
            params.startDate!,
            params.endDate!
          )
        );
        
        if (filteredData.length !== response.data.length) {
          console.warn(`Client-side date filtering removed ${response.data.length - filteredData.length} orders outside of date range`);
          console.log(`Returning ${filteredData.length} orders after date filtering`);
        }
        
        return filteredData;
      }

      return response.data;
    } catch (error) {
      console.error('Error fetching order history:', error);
      if (axios.isAxiosError(error)) {
        // Check if it's a 404 (Not Found) error
        if (error.response?.status === 404) {
          return []; // Return empty array if no history found
        }
        // For other errors, throw with more specific message
        throw new Error(error.response?.data?.message || `Failed to fetch order history: ${error.message}`);
      }
      throw new Error('Failed to fetch order history');
    }
  },

  // New method to get order history by daily ID
  getOrderHistoryByDailyId: async (date: string, dailyOrderId: number): Promise<OrderHistory | null> => {
    // The correct endpoint structure would be similar to other endpoints
    const response = await api.get(`/order-history/daily/${date}/${dailyOrderId}`);
    return response.data;
  },

  // Safe utility functions for handling null/undefined IDs
  safeUpdateStatus: async (id: number | undefined, status: OrderStatus): Promise<Order | null> => {
    if (!id) return null;
    return await OrderAPI.updateStatus(id, status);
  },

  safeUpdateProcessedStatus: async (id: number | undefined, isProcessed: boolean): Promise<Order | null> => {
    if (!id) return null;
    return await OrderAPI.updateProcessedStatus(id, isProcessed);
  },

  safeCancelOrder: async (id: number | undefined): Promise<Order | null> => {
    if (!id) return null;
    return await OrderAPI.cancelOrder(id);
  },

  /**
   * Confirm Order - Change status from WAITING to PREPARING (Public endpoint)
   * @param orderId - Order ID to confirm
   * @returns Updated order object
   */
  confirmOrderPublic: async (orderId: number): Promise<Order> => {
    try {
      console.log(`📤 Confirming order ${orderId} (Public endpoint)...`);
      
      const response = await api.put<Order>(
        `/orders/public/${orderId}/confirm`,
        {} // Empty body
      );
      
      console.log('✅ Order confirmed successfully:', response.data);
      return response.data;
      
    } catch (error: any) {
      console.error('❌ Error confirming order:', error);
      
      // Handle specific error cases
      if (error.response?.status === 400) {
        const errorMsg = error.response.data.error || 'Cannot confirm this order';
        throw new Error(errorMsg);
      }
      
      if (error.response?.status === 404) {
        throw new Error('Order not found');
      }
      
      throw new Error('Failed to confirm order. Please try again.');
    }
  },

  /**
   * Cancel Order - Set order status to CANCELLED (Public endpoint)
   * @param orderId - Order ID to cancel
   * @param cancellationReason - Reason for cancellation (optional)
   * @returns Updated order object
   */
  cancelOrderPublic: async (
    orderId: number,
    cancellationReason?: string
  ): Promise<Order> => {
    try {
      console.log(`📤 Cancelling order ${orderId} (Public endpoint)...`);
      
      const response = await api.put<Order>(
        `/orders/public/${orderId}/cancel`,
        {
          cancellationReason: cancellationReason || 'Order cancelled by admin'
        }
      );
      
      console.log('✅ Order cancelled successfully:', response.data);
      return response.data;
      
    } catch (error: any) {
      console.error('❌ Error cancelling order:', error);
      
      if (error.response?.status === 400) {
        const errorMsg = error.response.data.error || 'Cannot cancel this order';
        throw new Error(errorMsg);
      }
      
      if (error.response?.status === 404) {
        throw new Error('Order not found');
      }
      
      throw new Error('Failed to cancel order. Please try again.');
    }
  },

  /**
   * Helper function to check if order can be confirmed
   */
  canConfirmOrder: (status: string): boolean => {
    const upperStatus = status?.toUpperCase();
    return upperStatus === 'WAITING' || upperStatus === 'PENDING';
  },

  /**
   * Helper function to check if order can be cancelled
   * Note: PREPARING orders should NOT be cancelled (already being prepared)
   */
  canCancelOrderByStatus: (status: string): boolean => {
    const upperStatus = status?.toUpperCase();
    // Only WAITING and PENDING can be cancelled
    // PREPARING/READY cannot be cancelled (already in kitchen)
    return ['WAITING', 'PENDING'].includes(upperStatus);
  },
}; 