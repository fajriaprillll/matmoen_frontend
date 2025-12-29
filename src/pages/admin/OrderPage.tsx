import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { OrderAPI, TableAPI, MenuAPI } from '../../api';
import api from '../../api/axios';
import { useAuthStore } from '../../store';
import type { Order, Table, Menu } from '../../types';
import { OrderStatus } from '../../types';
import Layout from '../../components/Layout';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import { formatCurrency, formatDate } from '../../utils/format';
import { motion, AnimatePresence } from 'framer-motion';
import { FaSync, FaFilter, FaSearch, FaCalendarAlt, FaCheck, FaTimes, FaInfo, FaUtensils, FaBell, FaClipboardCheck, FaAngleRight, FaCalendarDay, FaCalendarWeek, FaCalendarAlt as FaCalendarMonth, FaListUl, FaTag, FaChair, FaUser, FaMoneyBillWave, FaExclamationTriangle, FaHistory, FaTrash, FaCheckCircle, FaClock, FaCreditCard, FaWallet, FaMobileAlt, FaUniversity } from 'react-icons/fa';
import ConfirmationDialog from '../../components/ConfirmationDialog';

const OrderPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin } = useAuthStore();
  
  const [orders, setOrders] = useState<Order[]>([]);
  const [tables, setTables] = useState<Record<number, Table>>({});
  const [menus, setMenus] = useState<Record<number, Menu>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [timeFilter, setTimeFilter] = useState<'today' | 'week' | 'month' | 'all'>('today');
  const [updatingStatus, setUpdatingStatus] = useState<OrderStatus | null>(null);
  const [dailyOrderId, setDailyOrderId] = useState<number | null>(null);
  
  // Confirmation dialog state
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [confirmDialogData, setConfirmDialogData] = useState<{
    orderId: number;
    status?: OrderStatus;
    action?: 'complete' | 'cancel' | 'process';
    message: string;
  } | null>(null);
  
  const updateProcessedStatusRef = useRef<{ orderId: number; isProcessed: boolean } | null>(null);
  
  // Check authentication
  useEffect(() => {
    if (!isAuthenticated || !isAdmin) {
      navigate('/admin/login');
    }
  }, [isAuthenticated, isAdmin, navigate]);
  
  // Fetch orders, tables, and menus
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        
        console.log('🔄 Fetching orders from backend...');
        console.log('📊 Status filter:', statusFilter || 'ALL');
        console.log('📅 Time filter:', timeFilter);
        
        // Fetch all required data in parallel
        const [ordersData, tablesData, menusData] = await Promise.all([
          OrderAPI.getAll(statusFilter || undefined),
          TableAPI.getAll(),
          MenuAPI.getAll(),
        ]);
        
        // Ensure data is an array
        const ordersArray = Array.isArray(ordersData) ? ordersData : [];
        const tablesArray = Array.isArray(tablesData) ? tablesData : [];
        const menusArray = Array.isArray(menusData) ? menusData : [];
        
        // Add additional defensive check against undefined data
        if (ordersData === undefined) {
          console.error('❌ OrderPage - ordersData is undefined');
          setError('Gagal memuat data pesanan. Silakan coba lagi nanti.');
          setOrders([]);
          setIsLoading(false);
          return;
        }
        
        console.log('✅ OrderPage - Data fetched:', {
          orders: ordersArray.length,
          tables: tablesArray.length,
          menus: menusArray.length
        });
        
        // Log order details for debugging
        if (ordersArray.length > 0) {
          console.log('📋 Orders received:', ordersArray.map(o => ({
            id: o.id,
            dailyId: o.dailyOrderId,
            status: o.status,
            createdAt: o.createdAt,
            table: o.tableId,
            customer: o.customerName
          })));
        } else {
          console.warn('⚠️ No orders found in backend response!');
        }
        
        // Convert arrays to lookup objects
        const tablesMap: Record<number, Table> = {};
        tablesArray.forEach(table => {
          tablesMap[table.id] = table;
        });
        
        const menusMap: Record<number, Menu> = {};
        menusArray.forEach(menu => {
          menusMap[menu.id] = menu;
        });
        
        setOrders(ordersArray as Order[]);
        setTables(tablesMap);
        setMenus(menusMap);
      } catch (err) {
        console.error('Gagal mengambil data:', err);
        setError('Gagal memuat pesanan. Silakan coba lagi nanti.');
        setOrders([]);
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
  }, [statusFilter]);
  
  const handleUpdateOrderStatus = async (orderId: number, status: OrderStatus) => {
    try {
      // Prevent changing from completed to pending
      if (selectedOrder?.status === OrderStatus.COMPLETED && status === OrderStatus.PENDING) {
        alert('Tidak dapat mengubah status kembali ke pending setelah selesai.');
        return;
      }

      // Show confirmation dialog for completing order
      if (status === OrderStatus.COMPLETED) {
        const confirmMessage = 'Apakah Anda yakin ingin menyelesaikan pesanan ini?\n\nCatatan: Tindakan ini tidak dapat dibatalkan dan status pesanan tidak dapat diubah kembali ke pending.';
        setConfirmDialogData({
          orderId,
          status,
          message: confirmMessage
        });
        setIsConfirmDialogOpen(true);
        return;
      }

      // For other status changes, proceed without confirmation
      await updateOrderStatusRequest(orderId, status);
    } catch (err: any) {
      console.error('Failed in outer try block:', err);
      
      let errorMsg = 'Gagal memperbarui status pesanan.';
      if (err.response?.data?.message) {
        errorMsg += ` ${err.response.data.message}`;
      } else if (err.message) {
        errorMsg += ` Error: ${err.message}`;
      }
      
      alert(errorMsg + ' Silakan coba lagi.');
      setUpdatingStatus(null);
    }
  };
  
  const updateOrderStatusRequest = async (orderId: number, status: OrderStatus) => {
    console.log(`Updating order #${orderId} status to ${status}`);
    setUpdatingStatus(status);
    
    try {
      // Log the enum value we're sending to help diagnose issues
      console.log('Status enum value:', status);
      console.log('Status type:', typeof status);
      
      // Direct API call without delay
      const updatedOrder = await OrderAPI.updateStatus(orderId, status);
      console.log('Successfully updated order:', updatedOrder);
      
      // Update orders list with type casting
      setOrders(prevOrders => 
        prevOrders.map(order => 
          order.id === updatedOrder.id ? (updatedOrder as Order) : order
        )
      );
      
      // Update selected order if open in modal
      if (selectedOrder && selectedOrder.id === updatedOrder.id) {
        setSelectedOrder(updatedOrder as Order);
      }
      
      // Show success message
      alert(`Status pesanan berhasil diubah menjadi ${updatedOrder.status}`);
      
      // Only refresh for COMPLETED or CANCELLED status, not PROCESSING
      if (status === OrderStatus.COMPLETED || status === OrderStatus.CANCELLED) {
      window.location.reload();
      }
      
    } catch (err: any) {
      console.error('Failed to update order status:', err);
      
      // Retry with a different approach if the first attempt failed
      try {
        console.log('Retrying status update with basic method...');
        
        // Try a simpler update approach as fallback - using raw string instead of enum
        const statusString = status.toString();
        console.log('Using string value for status:', statusString);
        
        const simpleUpdate = await api.put(`/orders/${orderId}/status`, { 
          status: statusString
        });
        
        if (simpleUpdate?.data) {
          console.log('Update succeeded with simple method:', simpleUpdate.data);
          alert(`Status pesanan berhasil diubah menjadi ${status}`);
          
          // Only refresh for COMPLETED or CANCELLED status, not PROCESSING
          if (status === OrderStatus.COMPLETED || status === OrderStatus.CANCELLED) {
          window.location.reload();
          } else {
            // Update local state instead of refreshing for PROCESSING
            setOrders(prevOrders => 
              prevOrders.map(order => 
                order.id === orderId ? {...order, status} : order
              )
            );
          }
          return;
        }
      } catch (retryErr: any) {
        console.error('Retry also failed:', retryErr);
        
        // Try a third approach with different casing
        try {
          console.log('Trying third approach with status value normalization');
          
          // Try with uppercase value explicitly
          const upperStatus = status.toString().toUpperCase();
          console.log('Using uppercase status:', upperStatus);
          
          const thirdTry = await api.put(`/orders/${orderId}/status`, { 
            status: upperStatus
          });
          
          if (thirdTry?.data) {
            console.log('Third attempt succeeded:', thirdTry.data);
            alert(`Status pesanan berhasil diubah menjadi ${status}`);
            
            // Only refresh for COMPLETED or CANCELLED status, not PROCESSING
            if (status === OrderStatus.COMPLETED || status === OrderStatus.CANCELLED) {
            window.location.reload();
            } else {
              // Update local state instead of refreshing for PROCESSING
              setOrders(prevOrders => 
                prevOrders.map(order => 
                  order.id === orderId ? {...order, status} : order
                )
              );
            }
            return;
          }
        } catch (thirdErr: any) {
          console.error('Third attempt also failed:', thirdErr);
          
          // Log request details for debugging
          if (thirdErr.response) {
            console.error('Error details:', {
              status: thirdErr.response.status,
              data: thirdErr.response.data,
              headers: thirdErr.response.headers
            });
          }
        }
      }
      
      let errorMsg = 'Gagal memperbarui status pesanan.';
      if (err.response?.data?.message) {
        errorMsg += ` ${err.response.data.message}`;
      } else if (err.message) {
        errorMsg += ` Error: ${err.message}`;
      }
      
      alert(errorMsg + ' Silakan coba lagi.');
    } finally {
      setUpdatingStatus(null);
    }
  };
  
  const handleDeleteOrder = async (orderId: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus pesanan ini?')) return;
    
    try {
      await OrderAPI.delete(orderId);
      
      // Remove from state - ensure orders is an array first
      const currentOrders = Array.isArray(orders) ? orders : [];
      setOrders(currentOrders.filter(order => order.id !== orderId));
      
      // Close modal if open
      if (selectedOrder && selectedOrder.id === orderId) {
        setIsDetailModalOpen(false);
        setSelectedOrder(null);
      }
    } catch (err) {
      console.error('Gagal menghapus pesanan:', err);
      alert('Gagal menghapus pesanan. Silakan coba lagi.');
    }
  };
  
  const handleViewOrder = (order: Order) => {
    console.log('📋 Opening order detail modal for order:', order.id);
    console.log('📦 Order items (orderItems field):', order.orderItems);
    console.log('📦 Order items (items field):', (order as any).items);
    console.log('💰 Order total:', order.totalPrice);
    console.log('🍽️ Full order object:', order);
    
    // Ensure order has items in the correct field
    // Backend might return 'items' instead of 'orderItems'
    const normalizedOrder = {
      ...order,
      orderItems: order.orderItems || (order as any).items || []
    };
    
    console.log('✅ Normalized order items:', normalizedOrder.orderItems);
    
    setSelectedOrder(normalizedOrder as Order);
    setIsDetailModalOpen(true);
  };
  
  const getStatusClass = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING:
        return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400';
      case OrderStatus.PROCESSING:
        return 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400';
      case OrderStatus.COMPLETED:
        return 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400';
      default:
        return 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-300';
    }
  };
  
  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING:
        return <FaBell className="text-yellow-500" />;
      case OrderStatus.PROCESSING:
        return <FaUtensils className="text-blue-500" />;
      case OrderStatus.COMPLETED:
        return <FaCheck className="text-green-500" />;
      case OrderStatus.CANCELLED:
        return <FaTimes className="text-red-500" />;
      default:
        return <FaInfo className="text-gray-500" />;
    }
  };
  
  // Get payment method icon and info
  const getPaymentMethodDisplay = (order: Order) => {
    const paymentMethod = order.paymentMethod?.toUpperCase();
    const paymentType = order.paymentType || (order as any).payment_type;
    const paymentBrand = order.paymentBrand || (order as any).payment_brand;
    
    if (paymentMethod === 'CASH') {
      return {
        icon: <FaMoneyBillWave className="text-green-500" size={14} />,
        label: 'Tunai',
        color: 'bg-green-50 text-green-700 border-green-200',
        detail: null
      };
    } else if (paymentMethod === 'DIGITAL') {
      // Determine digital payment type
      let icon = <FaCreditCard className="text-blue-500" size={14} />;
      let detail = paymentBrand?.toUpperCase() || paymentType?.replace('_', ' ').toUpperCase() || 'Digital';
      
      if (paymentType?.includes('gopay') || detail?.includes('GOPAY')) {
        icon = <FaMobileAlt className="text-blue-500" size={14} />;
        detail = 'GoPay';
      } else if (paymentType?.includes('bank') || detail?.includes('BANK')) {
        icon = <FaUniversity className="text-blue-500" size={14} />;
        detail = detail.replace('BANK TRANSFER', 'Transfer Bank');
      } else if (paymentType?.includes('qris')) {
        icon = <FaMobileAlt className="text-blue-500" size={14} />;
        detail = 'QRIS';
      } else if (paymentType?.includes('credit') || paymentBrand) {
        icon = <FaCreditCard className="text-blue-500" size={14} />;
        detail = paymentBrand?.toUpperCase() || 'Credit Card';
      } else if (paymentType?.includes('wallet') || paymentType?.includes('ovo') || paymentType?.includes('dana')) {
        icon = <FaWallet className="text-blue-500" size={14} />;
        detail = paymentType?.toUpperCase();
      }
      
      return {
        icon,
        label: 'Digital',
        color: 'bg-blue-50 text-blue-700 border-blue-200',
        detail
      };
    }
    
    // Default fallback
    return {
      icon: <FaMoneyBillWave className="text-gray-400" size={14} />,
      label: 'Unknown',
      color: 'bg-gray-50 text-gray-600 border-gray-200',
      detail: null
    };
  };
  
  // Get next status for an order
  const getNextStatus = (currentStatus: OrderStatus): OrderStatus => {
    switch (currentStatus) {
      case OrderStatus.PENDING:
        return OrderStatus.PROCESSING;
      case OrderStatus.PROCESSING:
        return OrderStatus.COMPLETED;
      default:
        return currentStatus;
    }
  };
  
  // Enable or disable status change buttons based on current status
  const isStatusChangeAllowed = (currentStatus: OrderStatus, targetStatus: OrderStatus): boolean => {
    // Don't allow changing back from completed
    if (currentStatus === OrderStatus.COMPLETED) return false;
    
    // Allow processing to pending (rare case of error)
    if (currentStatus === OrderStatus.PROCESSING && targetStatus === OrderStatus.PENDING) return true;
    
    // Allow sequential progression
    if (currentStatus === OrderStatus.PENDING && targetStatus === OrderStatus.PROCESSING) return true;
    if (currentStatus === OrderStatus.PROCESSING && targetStatus === OrderStatus.COMPLETED) return true;
    
    // Allow direct pending to completed (skip processing)
    if (currentStatus === OrderStatus.PENDING && targetStatus === OrderStatus.COMPLETED) return true;
    
    return false;
  };
  
  // Generate daily order ID for orders that don't have one
  // This is a fallback if backend doesn't provide dailyOrderId
  const enhanceOrdersWithDailyId = (orders: Order[]): Order[] => {
    // Group orders by date
    const ordersByDate: Record<string, Order[]> = {};
    
    orders.forEach(order => {
      if (!order.createdAt) return;
      const dateStr = new Date(order.createdAt).toISOString().split('T')[0];
      if (!ordersByDate[dateStr]) {
        ordersByDate[dateStr] = [];
      }
      ordersByDate[dateStr].push(order);
    });
    
    // Assign daily IDs for each date
    Object.keys(ordersByDate).forEach(dateStr => {
      const dateOrders = ordersByDate[dateStr];
      // Sort by creation time (oldest first)
      dateOrders.sort((a, b) => {
        const dateA = new Date(a.createdAt || '').getTime();
        const dateB = new Date(b.createdAt || '').getTime();
        return dateA - dateB;
      });
      
      // Assign sequential daily IDs
      dateOrders.forEach((order, index) => {
        if (!order.dailyOrderId || order.dailyOrderId === 0) {
          order.dailyOrderId = index + 1;
        }
      });
    });
    
    return orders;
  };
  
  // Ensure orders is always an array and enhance with daily IDs if missing
  const safeOrders = enhanceOrdersWithDailyId(Array.isArray(orders) ? orders : []);
  
  // Filter orders by time (FIXED: proper date comparison without mutation)
  const filterOrdersByTime = (order: Order) => {
    if (timeFilter === 'all') return true;
    
    const orderDate = new Date(order.createdAt || '');
    
    if (timeFilter === 'today') {
      // Create separate date objects to avoid mutation
      const orderDay = new Date(orderDate);
      orderDay.setHours(0, 0, 0, 0);
      
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      return orderDay.getTime() === today.getTime();
    }
    
    if (timeFilter === 'week') {
      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      oneWeekAgo.setHours(0, 0, 0, 0);
      return orderDate >= oneWeekAgo;
    }
    
    if (timeFilter === 'month') {
      const oneMonthAgo = new Date();
      oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
      oneMonthAgo.setHours(0, 0, 0, 0);
      return orderDate >= oneMonthAgo;
    }
    
    return true;
  };

  // Helper to sort orders by creation time for queue display
  const sortOrdersByCreationTime = (orders: Order[]): Order[] => {
    return [...orders].sort((a, b) => {
      const dateA = new Date(a.createdAt || '').getTime();
      const dateB = new Date(b.createdAt || '').getTime();
      return dateA - dateB; // Sort by oldest first for the queue
    });
  };

  // Get queue of pending orders sorted by creation time
  const getOrderQueue = (): Order[] => {
    // Show orders that are NOT completed or cancelled (more inclusive filter)
    // This handles cases where backend might return "PREPARING", "PAID", or other statuses
    const queueOrders = sortOrdersByCreationTime(
      safeOrders.filter(order => {
        const status = order.status?.toUpperCase();
        // Include: PENDING, PROCESSING, PREPARING, PAID, or any unknown status (default to pending)
        return status !== 'COMPLETED' && status !== 'CANCELLED';
      })
    );
    
    // AUTO-FIX: Digital payments should NEVER be WAITING (they're auto-paid via Midtrans)
    // Silently auto-upgrade digital payments from WAITING → PREPARING (no warn/alert)
    queueOrders.forEach(order => {
      const isDigital = order.paymentMethod?.toUpperCase() === 'DIGITAL';
      const isWaiting = order.status?.toUpperCase() === 'WAITING';
      
      if (isDigital && isWaiting && order.id) {
        // Silently auto-upgrade (no console warning, no visual alert)
        OrderAPI.updateStatus(order.id, OrderStatus.PROCESSING)
          .then(() => {
            // Silently refresh data
            fetchData();
          })
          .catch(() => {
            // Silently ignore errors (don't spam console)
          });
      }
    });
    
    return queueOrders;
  };

  // Get today's date in YYYY-MM-DD format
  const getTodayDateString = (): string => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  // Check if an order was created today
  const isOrderCreatedToday = (order: Order): boolean => {
    if (!order.createdAt) return false;
    const orderDate = new Date(order.createdAt).toISOString().split('T')[0];
    return orderDate === getTodayDateString();
  };

  // Filter orders by status, search term, and time
  const filteredOrders = safeOrders
    .filter(order => {
      if (!searchTerm) return true;
      const tableName = tables[order.tableId]?.name || '';
      const searchTermLower = searchTerm.toLowerCase();
      return order.id?.toString().includes(searchTermLower) || 
             tableName.toLowerCase().includes(searchTermLower);
    })
    .filter(filterOrdersByTime)
    // UPDATED: Hanya tampilkan COMPLETED (HIDE cancelled dari history)
    // PENDING dan PROCESSING ada di Order Queue, CANCELLED di-hide
    .filter(order => order.status === OrderStatus.COMPLETED)
    .sort((a, b) => new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime()); // Newest first
  
  // Add display numbering for completed orders (sequential without gaps)
  const completedOrdersWithDisplayNumber = filteredOrders.map((order, index) => ({
    ...order,
    displayNumber: filteredOrders.length - index, // Reverse numbering (newest = highest number)
  }));

  // Queue for pending and processing orders (akan tampil di bagian atas)
  const orderQueue = getOrderQueue();
  
  // Debug logging
  console.log('🔍 Order Queue Analysis:');
  console.log('  - Total orders from backend:', safeOrders.length);
  console.log('  - Orders in queue (PENDING/PROCESSING/PREPARING/READY):', orderQueue.length);
  console.log('  - Orders in history (COMPLETED only, CANCELLED hidden):', filteredOrders.length);
  
  
  if (safeOrders.length > 0) {
    console.log('  - Order statuses:', safeOrders.map(o => ({ id: o.id, status: o.status, createdAt: o.createdAt })));
    console.log('  - Full order details (first order):', safeOrders[0]);
  }
  
  if (orderQueue.length === 0 && safeOrders.length > 0) {
    console.warn('⚠️ WARNING: Orders exist but queue is empty!');
    console.warn('  This means no orders have PENDING or PROCESSING status');
    console.warn('  Check backend order creation - status might be wrong');
    console.warn('  Order statuses found:', safeOrders.map(o => o.status).join(', '));
  }

  // Cek apakah ada gap pada ID order
  let hasIdGap = false;
  if (filteredOrders.length > 1) {
    const sortedIds = filteredOrders.map(o => o.id).filter((id): id is number => id !== undefined).sort((a, b) => a - b);
    for (let i = 1; i < sortedIds.length; i++) {
      if (sortedIds[i] !== sortedIds[i - 1] + 1) {
        hasIdGap = true;
        break;
      }
    }
  }

  // Get order statistics
  const getOrderStats = () => {
    // Count pending/processing orders from queue (not from filteredOrders since those only have completed/cancelled)
    const pendingCount = orderQueue.length;
    const completedCount = filteredOrders.filter(order => order.status === OrderStatus.COMPLETED).length;
    
    // First calculate from items to have a reference value
    let itemBasedTotal = 0;
    filteredOrders
      .filter(order => order.status === OrderStatus.COMPLETED)
      .forEach(order => {
        if (order.orderItems && Array.isArray(order.orderItems)) {
          order.orderItems.forEach(item => {
            const price = Number(item.price) || 0;
            const quantity = Number(item.quantity) || 0;
            itemBasedTotal += price * quantity;
          });
        }
      });
    
    // Improved revenue calculation with aggressive scaling for IDR
    const totalRevenue = filteredOrders
      .filter(order => order.status === OrderStatus.COMPLETED)
      .reduce((sum, order) => {
        // Get the raw price
        const rawPrice = order.totalPrice;
        let orderTotal = 0;
        
        // For numeric values, use directly
        if (typeof rawPrice === 'number') {
          orderTotal = rawPrice;
        } 
        // For string values
        else if (typeof rawPrice === 'string') {
          const priceStr = rawPrice as string; // Type assertion
          if (priceStr.includes('Rp')) {
            // Clean currency symbols
            const cleanPrice = priceStr.replace(/[^0-9]/g, '');
            orderTotal = parseInt(cleanPrice, 10) || 0;
          } else {
            // Try direct conversion
            orderTotal = Number(priceStr) || 0;
          }
        }
        
        // CRITICAL FIX: For Indonesian Rupiah values
        // If the value seems too small (less than 1000), multiply by 1000
        if (orderTotal > 0 && orderTotal < 1000) {
          orderTotal *= 1000;
        }
        
        // Double-check against the item-based calculation
        if (itemBasedTotal > 10000 && orderTotal < 1000) {
          orderTotal *= 1000; // Apply additional scaling if needed
        }
        
        return sum + (orderTotal || 0);
      }, 0);
    
    // Final safety check - if our calculated revenue is suspiciously low
    // but we have a reasonable item-based total, use that instead
    let finalRevenue = totalRevenue;
    if (totalRevenue < 1000 && itemBasedTotal > 10000) {
      finalRevenue = itemBasedTotal;
    }
    
    // If the total still seems too small with multiple orders, apply scaling
    if (finalRevenue > 0 && finalRevenue < 1000 && completedCount > 0) {
      finalRevenue *= 1000;
    }
    
    return {
      pendingCount,
      completedCount,
      totalRevenue: finalRevenue
    };
  };
  
  const stats = getOrderStats();
  
  // Format helper functions to handle undefined values
  const safeDateFormat = (dateString?: string): string => {
    return dateString ? formatDate(dateString) : '-';
  };
  
  const safeDeleteOrder = (orderId?: number): void => {
    if (orderId !== undefined) {
      handleDeleteOrder(orderId);
    } else {
      console.error('Cannot delete order: ID is undefined');
      alert('Error: Cannot delete this order due to missing ID');
    }
  };
  
  const safeUpdateStatus = (orderId: number | undefined, status: OrderStatus): void => {
    if (orderId !== undefined) {
      handleUpdateOrderStatus(orderId, status);
    } else {
      console.error('Cannot update order status: ID is undefined');
      alert('Error: Cannot update this order due to missing ID');
    }
  };
  
  const handleCancelOrder = async (orderId: number) => {
    try {
      // Show confirmation dialog for cancelling order
      const confirmMessage = 'Apakah Anda yakin ingin membatalkan pesanan ini? Pastikan pesanan belum diproses oleh dapur.';
      setConfirmDialogData({
        orderId,
        action: 'cancel',
        message: confirmMessage
      });
      setIsConfirmDialogOpen(true);
    } catch (err) {
      console.error('Error in handleCancelOrder:', err);
      alert('Terjadi kesalahan saat membatalkan pesanan.');
    }
  };

  const handleCancelOrderRequest = async (orderId: number) => {
    try {
      console.log(`Cancelling order #${orderId}`);
      
      const cancelledOrder = await OrderAPI.cancelOrder(orderId);
      console.log('Successfully cancelled order:', cancelledOrder);
      
      // Update orders list
      setOrders(prevOrders => 
        prevOrders.map(order => 
          order.id === cancelledOrder.id ? (cancelledOrder as Order) : order
        )
      );
      
      // Close modal after successful cancel
      setIsDetailModalOpen(false);
      
      // Update selected order if open in modal
      if (selectedOrder && selectedOrder.id === cancelledOrder.id) {
        setSelectedOrder(cancelledOrder as Order);
      }
      
      // Show success message
      alert('Pesanan berhasil dibatalkan.');
      
      // Refresh the page to get the latest data
      window.location.reload();
      
    } catch (err: any) {
      console.error('Failed to cancel order:', err);
      alert(err.message || 'Gagal membatalkan pesanan. Silakan coba lagi.');
    }
  };
  
  const handleUpdateProcessedStatus = async (orderId: number, isProcessed: boolean) => {
    try {
      // Show confirmation dialog for updating processed status
      const confirmMessage = `Apakah Anda yakin ingin menandai pesanan ini sebagai ${isProcessed ? 'sudah' : 'belum'} diproses oleh dapur?`;
      setConfirmDialogData({
        orderId,
        action: 'process',
        message: confirmMessage
      });
      setIsConfirmDialogOpen(true);
      
      // Store the processed status in a ref to access it in the confirmation handler
      updateProcessedStatusRef.current = { orderId, isProcessed };
    } catch (err) {
      console.error('Error in handleUpdateProcessedStatus:', err);
      alert('Terjadi kesalahan saat memperbarui status proses pesanan.');
    }
  };
  
  const handleUpdateProcessedStatusRequest = async (orderId: number, isProcessed: boolean) => {
    try {
      console.log(`Updating order #${orderId} processed status to ${isProcessed}`);
      
      const updatedOrder = await OrderAPI.updateProcessedStatus(orderId, isProcessed);
      console.log('Successfully updated order processed status:', updatedOrder);
      
      // If marking as processed, also update order status to PROCESSING if it's currently PENDING
      if (isProcessed) {
        const orderToUpdate = orders.find(o => o.id === orderId);
        if (orderToUpdate && orderToUpdate.status === OrderStatus.PENDING) {
          await updateOrderStatusRequest(orderId, OrderStatus.PROCESSING);
        }
      }
      
      // Update orders list
      setOrders(prevOrders => 
        prevOrders.map(order => 
          order.id === updatedOrder.id ? (updatedOrder as Order) : order
        )
      );
      
      // Update selected order if open in modal
      if (selectedOrder && selectedOrder.id === updatedOrder.id) {
        setSelectedOrder(updatedOrder as Order);
      }
      
      // Show success message
      alert(`Pesanan berhasil ditandai sebagai ${isProcessed ? 'sudah' : 'belum'} diproses oleh dapur.`);
      
    } catch (err: any) {
      console.error('Failed to update order processed status:', err);
      alert(err.message || 'Gagal memperbarui status proses pesanan. Silakan coba lagi.');
    }
  };
  
  // Handle confirmation dialog actions
  const handleConfirmDialogClose = () => {
    setIsConfirmDialogOpen(false);
    setConfirmDialogData(null);
  };

  const handleConfirmDialogConfirm = () => {
    if (confirmDialogData) {
      if (confirmDialogData.action === 'cancel') {
        handleCancelOrderRequest(confirmDialogData.orderId);
      } else if (confirmDialogData.action === 'process' && updateProcessedStatusRef.current) {
        const { orderId, isProcessed } = updateProcessedStatusRef.current;
        handleUpdateProcessedStatusRequest(orderId, isProcessed);
        updateProcessedStatusRef.current = null;
      } else if (confirmDialogData.status !== undefined) {
        updateOrderStatusRequest(confirmDialogData.orderId, confirmDialogData.status);
      }
      setIsConfirmDialogOpen(false);
      setConfirmDialogData(null);
    }
  };
  
  const renderContent = () => {
    if (isLoading) {
      return (
        <motion.div 
          className="flex flex-col justify-center items-center py-20"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="relative">
            <motion.div 
              className="h-28 w-28 mb-8 relative"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <div className="h-full w-full rounded-full border-4 border-gray-200 dark:border-gray-700"></div>
              <motion.div 
                className="absolute top-0 left-0 h-full w-full rounded-full border-4 border-t-primary-500 dark:border-t-primary-400 border-r-transparent border-b-transparent border-l-transparent"
                animate={{ rotate: 360 }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
              ></motion.div>
              <motion.div 
                className="absolute top-0 left-0 h-full w-full rounded-full border-4 border-t-transparent border-r-primary-400 dark:border-r-primary-300 border-b-transparent border-l-transparent"
                animate={{ rotate: -180 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              ></motion.div>
            </motion.div>
            
            <motion.div
              className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
            >
              <div className="w-14 h-14 rounded-full bg-primary-500 dark:bg-primary-600 flex items-center justify-center text-white shadow-lg">
                <FaUtensils size={24} />
              </div>
            </motion.div>
          </div>
          
          <motion.p 
            className="text-gray-700 dark:text-gray-300 font-medium text-xl mt-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            Loading Orders
          </motion.p>
          
          <motion.div 
            className="mt-2 text-gray-500 dark:text-gray-400 text-base"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
          >
            Please wait while we fetch the latest data
          </motion.div>
        </motion.div>
      );
    }
    
    if (error) {
      return (
        <motion.div 
          className="text-center py-16 px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <motion.div 
            className="w-28 h-28 bg-red-100 dark:bg-red-900/30 rounded-full mx-auto mb-8 flex items-center justify-center"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 15 }}
          >
            <motion.div
              initial={{ rotate: 0 }}
              animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
              transition={{ delay: 0.5, duration: 0.5, times: [0, 0.2, 0.4, 0.6, 0.8, 1], repeat: 1 }}
            >
              <FaExclamationTriangle className="text-red-500 dark:text-red-400 text-5xl" />
            </motion.div>
          </motion.div>
          
          <motion.h2 
            className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            Something Went Wrong
          </motion.h2>
          
          <motion.div 
            className="text-red-500 dark:text-red-400 mb-8 max-w-md mx-auto bg-red-50 dark:bg-red-900/20 p-5 rounded-xl border border-red-100 dark:border-red-800/30 shadow-sm"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <p>{error}</p>
          </motion.div>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="inline-block"
          >
            <Button 
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 flex items-center gap-2 justify-center"
              variant="primary"
              iconLeft={<FaSync size={16} />}
              elevation="floating"
            >
              Try Again
            </Button>
          </motion.div>
        </motion.div>
      );
    }
    
    if (safeOrders.length === 0) {
      return (
        <motion.div 
          className="text-center py-16 px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <motion.div 
            className="w-28 h-28 bg-gray-100 dark:bg-gray-800 rounded-full mx-auto mb-8 flex items-center justify-center relative overflow-hidden"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 300, damping: 15 }}
          >
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600"
              animate={{ 
                rotate: 360,
                backgroundPosition: ["0% 0%", "100% 100%"],
              }}
              transition={{ 
                rotate: { duration: 8, repeat: Infinity, ease: "linear" },
                backgroundPosition: { duration: 3, repeat: Infinity, repeatType: "reverse" }
              }}
            />
            <motion.div 
              className="relative z-10"
              animate={{ 
                scale: [1, 1.1, 1],
                rotate: [0, 5, -5, 0],
              }}
              transition={{ 
                duration: 3, 
                repeat: Infinity, 
                repeatType: "reverse",
                ease: "easeInOut" 
              }}
            >
              <FaUtensils className="text-gray-400 dark:text-gray-500 text-5xl" />
            </motion.div>
          </motion.div>
          
          <motion.h2 
            className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-3"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            No Orders Available
          </motion.h2>
          
          <motion.p 
            className="text-gray-500 dark:text-gray-400 mb-8 max-w-md mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            Orders will appear here after customers place them. Check back later or refresh the page.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="flex justify-center"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              variant="primary"
              className="px-6 py-2.5"
              onClick={() => window.location.reload()}
              iconLeft={<FaSync size={16} />}
              elevation="floating"
            >
              Refresh
            </Button>
          </motion.div>
        </motion.div>
      );
    }
    
    // Render Order Queue first
    const orderQueueContent = renderOrderQueue();
    
    return (
      <div>
        {/* First render the order queue if there are pending orders */}
        {orderQueueContent}
        
        {/* Order History Section Header */}
        {/* Clean Order History Header */}
        <motion.div
          className="mb-6 mt-8"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          <div className="bg-gray-900 dark:bg-gray-800 text-white rounded-2xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-gray-700 dark:bg-gray-600 rounded-lg flex items-center justify-center mr-4">
                  <FaCheckCircle size={18} className="text-gray-300" />
              </div>
              <div>
                  <h3 className="text-xl font-semibold text-white">
                    RIWAYAT PESANAN / ORDER HISTORY
                </h3>
                  <p className="text-gray-400 text-sm">
                    Hanya pesanan COMPLETED (penomoran berurutan tanpa gap)
                </p>
              </div>
            </div>
              
              <div className="flex items-center gap-3">
                <div className="text-gray-300 text-sm font-medium bg-gray-700 dark:bg-gray-600 px-3 py-1.5 rounded-lg">
                  Orders yang di-cancel tidak tampil di history
                </div>
                <div className="w-12 h-12 bg-white text-gray-900 rounded-lg flex items-center justify-center font-bold text-lg">
                  {filteredOrders.length}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
        
        {/* Clean Order History Table */}
        <motion.div 
          className="overflow-x-auto bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          {hasIdGap && (
            <motion.div 
              className="m-4 text-sm text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/30 rounded-lg px-4 py-3 flex items-start"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              transition={{ duration: 0.3 }}
            >
              <FaExclamationTriangle className="text-amber-500 dark:text-amber-400 mt-0.5 mr-3 flex-shrink-0" />
              <p>Some orders may have been deleted, resulting in non-sequential ID numbers.</p>
            </motion.div>
          )}
          
          {/* Clean table container */}
          <div className="overflow-x-auto">
            <div className="min-w-full">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-700">
              <tr>
                <motion.th 
                      className="px-4 sm:px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: 0.1 }}
                >
                      <div className="flex items-center gap-2">
                        <span className="hidden sm:inline">Daily ID</span>
                        <span className="sm:hidden">#</span>
                      </div>
                </motion.th>
                <motion.th 
                      className="px-4 sm:px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: 0.15 }}
                >
                  Table
                </motion.th>
                <motion.th 
                      className="px-4 sm:px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: 0.2 }}
                >
                  Customer
                </motion.th>
                <motion.th 
                      className="px-4 sm:px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: 0.25 }}
                >
                  Items
                </motion.th>
                <motion.th 
                      className="px-4 sm:px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: 0.3 }}
                >
                  Total
                </motion.th>
                <motion.th 
                      className="px-4 sm:px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: 0.35 }}
                >
                  Status
                </motion.th>
                <motion.th 
                      className="px-4 sm:px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: 0.4 }}
                >
                      Date
                </motion.th>
                <motion.th 
                      className="px-4 sm:px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.3, delay: 0.45 }}
                >
                  Actions
                </motion.th>
              </tr>
            </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {completedOrdersWithDisplayNumber.map((order, index) => (
                <motion.tr 
                  key={order.id} 
                      className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-all duration-200"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: 0.05 * (index % 10) }}
                      whileHover={{ backgroundColor: "#f9fafb", scale: 1.001 }}
                >
                      <td className="px-4 sm:px-6 py-5 whitespace-nowrap">
                    <motion.span 
                      className="bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 font-medium px-2.5 py-1 rounded-md"
                      whileHover={{ scale: 1.05 }}
                    >
                      #{order.displayNumber || '-'}
                    </motion.span>
                  </td>
                      <td className="px-4 sm:px-6 py-5 whitespace-nowrap">
                    <div className="flex items-center">
                      <FaChair className="text-primary-400 dark:text-primary-500 mr-2" size={14} />
                      <span className="dark:text-gray-300">
                        <span className="hidden sm:inline">{tables[order.tableId]?.name || `Table ${order.tableId}`}</span>
                        <span className="sm:hidden">{order.tableId}</span>
                      </span>
                    </div>
                  </td>
                      <td className="px-4 sm:px-6 py-5 whitespace-nowrap">
                    {order.customerName ? (
                      <div className="flex items-center">
                        <FaUser className="text-primary-400 dark:text-primary-500 mr-2" size={14} />
                        <span className="font-medium dark:text-gray-300 truncate max-w-[120px] sm:max-w-none">{order.customerName}</span>
                      </div>
                    ) : (
                      <span className="text-gray-400 dark:text-gray-500 italic">Not provided</span>
                    )}
                  </td>
                      <td className="px-4 sm:px-6 py-5 whitespace-nowrap">
                    <span className="px-2.5 py-1 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-full text-xs font-medium">
                      {(order.orderItems?.length || (order as any).items?.length || (order as any).orderitem?.length || 0)} 
                      <span className="hidden sm:inline">items</span>
                    </span>
                  </td>
                      <td className="px-4 sm:px-6 py-5 whitespace-nowrap">
                    <div className="flex items-center text-primary-600 dark:text-primary-400 font-medium">
                      <FaMoneyBillWave className="text-gray-400 dark:text-gray-500 mr-2" size={14} />
                      {formatCurrency(Number(order.totalPrice))}
                    </div>
                  </td>
                      <td className="px-4 sm:px-6 py-5 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      {getStatusIcon(order.status)}
                      <span className={`px-3 py-1.5 text-xs font-medium rounded-lg ${getStatusClass(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                    <span className="hidden sm:inline">{safeDateFormat(order.createdAt)}</span>
                    <span className="sm:hidden">{new Date(order.createdAt).toLocaleDateString('id-ID', { month: 'short', day: 'numeric' })}</span>
                  </td>
                      <td className="px-4 sm:px-6 py-5 whitespace-nowrap">
                    <div className="flex gap-2">
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/30 px-3 py-2 rounded-lg text-sm transition-colors flex items-center gap-1.5 font-medium"
                        onClick={() => handleViewOrder(order)}
                      >
                        <FaInfo size={14} />
                        View
                      </motion.button>
                      
                      {/* Cancel button only for PENDING orders */}
                      {order.status === OrderStatus.PENDING && (
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 px-3 py-2 rounded-lg text-sm flex items-center gap-1.5 font-medium transition-colors"
                          onClick={() => order.id && handleCancelOrder(order.id)}
                      >
                        <FaTimes size={14} />
                          Cancel
                      </motion.button>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
            </div>
          </div>
          
          {/* Scroll indicator jika ada banyak order */}
          {filteredOrders.length > 8 && (
            <div className="text-center py-2 text-xs text-gray-500 bg-gradient-to-t from-white dark:from-gray-800 to-transparent border-t border-gray-100 dark:border-gray-700">
              ⬇️ Scroll untuk melihat lebih banyak order ({filteredOrders.length} total)
            </div>
          )}
        </motion.div>
      </div>
    );
  };
  
  const renderOrderQueue = () => {
    // Always render queue section, even if empty (to show helpful message)
    return (
      <motion.div 
        className="mb-8 bg-white dark:bg-gray-800 rounded-2xl shadow-sm overflow-hidden border border-gray-200 dark:border-gray-700"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Clean Order Queue Header */}
        <div className="px-6 py-5 bg-gray-900 dark:bg-gray-800 text-white border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-gray-700 dark:bg-gray-600 rounded-lg flex items-center justify-center mr-4">
                <FaBell size={18} className="text-gray-300" />
          </div>
              <div>
                <h3 className="text-xl font-semibold text-white">
                  ANTRIAN PESANAN / ORDER QUEUE
                </h3>
                <p className="text-gray-400 text-sm">
                  Orders diurutkan dari atas ke bawah (paling atas = paling prioritas)
          </p>
              </div>
        </div>

            <div className="flex items-center gap-3">
              <div className="text-gray-300 text-sm font-medium bg-gray-700 dark:bg-gray-600 px-3 py-1.5 rounded-lg">
                Pending & Processing
              </div>
              <div className="w-12 h-12 bg-white text-gray-900 rounded-lg flex items-center justify-center font-bold text-lg">
                {orderQueue.length}
              </div>
            </div>
          </div>
        </div>

        {/* Clean Order Queue Container */}
        <div className="p-5 max-h-[600px] overflow-y-auto custom-scrollbar">
          {orderQueue.length === 0 ? (
            // Clean Empty State
            <motion.div
              className="text-center py-16 bg-gray-50 dark:bg-gray-900/50 rounded-xl border border-gray-200 dark:border-gray-700"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
            >
              <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-xl mx-auto mb-4 flex items-center justify-center">
                <FaUtensils className="text-gray-500 dark:text-gray-400" size={24} />
              </div>
              <h4 className="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
                Tidak Ada Pesanan Pending
              </h4>
              <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 max-w-md mx-auto">
                Semua pesanan sudah diproses atau belum ada pesanan baru
              </p>
              <div className="inline-flex items-center gap-2 text-xs text-gray-500 dark:text-gray-500 bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-lg">
                <FaInfo className="text-gray-400" size={12} />
                <span>Orders akan muncul di sini dengan status PENDING atau PROCESSING</span>
              </div>
            </motion.div>
          ) : (
            // Single column layout untuk urutan yang jelas (first in, first out)
            <div className="flex flex-col gap-3">
              <AnimatePresence>
                {orderQueue.map((order, index) => (
                <motion.div 
                  key={order.id} 
                  className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm overflow-hidden border ${
                    order.status === OrderStatus.PROCESSING 
                      ? 'border-blue-200 dark:border-blue-700' 
                      : 'border-gray-200 dark:border-gray-700'
                  }`}
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, height: 0, scale: 0.9 }}
                  transition={{ duration: 0.3, delay: 0.05 * index }}
                  whileHover={{ y: -2, boxShadow: "0 8px 25px -5px rgba(0, 0, 0, 0.1)" }}
                >
                  <div className="flex items-center justify-between p-4">
                    <div className="flex items-center">
                      <motion.div 
                        className={`w-10 h-10 rounded-lg ${
                          order.status === OrderStatus.PROCESSING
                            ? 'bg-blue-500 dark:bg-blue-600'
                            : index === 0 
                              ? 'bg-red-500 dark:bg-red-600' 
                              : index === 1
                              ? 'bg-orange-500 dark:bg-orange-600'
                              : 'bg-gray-500 dark:bg-gray-600'
                        } text-white font-bold flex items-center justify-center mr-3 text-sm`}
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        whileTap={{ scale: 0.9 }}
                        initial={{ rotate: -10, scale: 0.8 }}
                        animate={{ rotate: 0, scale: 1 }}
                        transition={{ type: "spring", stiffness: 300, damping: 15 }}
                      >
                        {index + 1}
                      </motion.div>
                      <div>
                        <div className="flex items-center mb-1 flex-wrap gap-1">
                          {/* Priority Badge untuk order pertama */}
                          {index === 0 && (
                            <motion.span 
                              className="bg-red-600 text-white text-xs px-2.5 py-0.5 rounded-md font-bold mr-1 shadow-sm"
                              initial={{ scale: 0, rotate: -45 }}
                              animate={{ scale: 1, rotate: 0 }}
                              transition={{ type: "spring", delay: 0.2 }}
                            >
                              🔥 PRIORITAS
                            </motion.span>
                          )}
                          
                          <FaChair className="text-primary-400 dark:text-primary-500 mr-1" size={14} />
                          <span className="font-medium text-gray-800 dark:text-gray-200">
                            {tables[order.tableId]?.name || `Table ${order.tableId}`}
                          </span>
                          <span className="mx-2 text-gray-300 dark:text-gray-600">•</span>
                          <motion.span 
                            className="bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 text-sm px-2.5 py-0.5 rounded-md font-medium"
                            whileHover={{ scale: 1.05 }}
                          >
                            #{order.dailyOrderId || order.id}
                          </motion.span>
                          
                          {/* Status Badge - Show actual backend status */}
                          <span className={`text-xs px-2 py-0.5 rounded-md font-medium ${
                            order.status === OrderStatus.PROCESSING 
                              ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                              : order.status === OrderStatus.PENDING
                              ? 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400'
                              : 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                          }`}>
                            {order.status || 'UNKNOWN'}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-600 dark:text-gray-400">
                          <div className="flex items-center">
                            <FaUser className="text-gray-400 dark:text-gray-500 mr-1" size={12} />
                            <span>{order.customerName || 'Anonymous'}</span>
                          </div>
                          
                          <div className="flex items-center">
                            <FaTag className="text-gray-400 dark:text-gray-500 mr-1" size={12} />
                            <span>
                              {(order.orderItems?.length || (order as any).items?.length || (order as any).orderitem?.length || 0)} items
                            </span>
                          </div>
                          
                          <div className="flex items-center font-medium text-primary-600 dark:text-primary-400">
                            <FaMoneyBillWave className="text-gray-400 dark:text-gray-500 mr-1" size={12} />
                            <span>{formatCurrency(Number(order.totalPrice))}</span>
                          </div>
                          
                          {/* Timestamp untuk urutan yang jelas */}
                          <div className="flex items-center text-xs text-gray-500 dark:text-gray-500">
                            <FaClock className="mr-1" size={11} />
                            <span>{new Date(order.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </div>
                        
                        {/* Payment Method Display */}
                        <div className="mt-2 pt-2 border-t border-gray-100 dark:border-gray-700">
                          {(() => {
                            const payment = getPaymentMethodDisplay(order);
                            const isDigital = order.paymentMethod?.toUpperCase() === 'DIGITAL';
                            const isWaiting = order.status?.toUpperCase() === 'WAITING';
                            
                            return (
                              <div className="flex flex-col gap-2">
                                <div className="flex items-center gap-2">
                                  <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${payment.color}`}>
                                    {payment.icon}
                                    <span>{payment.label}</span>
                                  </div>
                                  {payment.detail && (
                                    <motion.div 
                                      className="flex items-center gap-1 px-2.5 py-1 bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 text-blue-700 dark:text-blue-400 rounded-md text-xs font-semibold border border-blue-200 dark:border-blue-800"
                                      initial={{ scale: 0, x: -10 }}
                                      animate={{ scale: 1, x: 0 }}
                                      transition={{ type: "spring", delay: 0.1 }}
                                    >
                                      <span>💳</span>
                                      <span>{payment.detail}</span>
                                    </motion.div>
                                  )}
                                </div>
                                
                              </div>
                            );
                          })()}
                        </div>
                      </div>
                    </div>
                  
                    <div className="flex gap-2">
                      {order.status === OrderStatus.PENDING && (
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="bg-blue-500 dark:bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm flex items-center gap-1.5 font-medium hover:bg-blue-600 dark:hover:bg-blue-700 transition-colors"
                          onClick={() => safeUpdateStatus(order.id, OrderStatus.PROCESSING)}
                        >
                          <FaUtensils size={12} />
                          Process
                        </motion.button>
                      )}
                    
                      {order.status === OrderStatus.PROCESSING && (
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="bg-green-500 dark:bg-green-600 text-white px-3 py-1.5 rounded-lg text-sm flex items-center gap-1.5 font-medium hover:bg-green-600 dark:hover:bg-green-700 transition-colors"
                        onClick={() => safeUpdateStatus(order.id, OrderStatus.COMPLETED)}
                      >
                        <FaCheck size={12} />
                        Complete
                      </motion.button>
                      )}
                      
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600 px-3 py-1.5 rounded-lg text-sm flex items-center gap-1.5 font-medium transition-colors"
                        onClick={() => handleViewOrder(order)}
                      >
                        <FaInfo size={12} />
                        View
                      </motion.button>
                    </div>
                  </div>
                </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
        
        {/* Scroll indicator jika ada banyak order */}
        {orderQueue.length > 6 && (
          <div className="text-center py-2 text-xs text-gray-500 bg-gradient-to-t from-white dark:from-gray-800 to-transparent border-t border-gray-200 dark:border-gray-700">
            ⬇️ Scroll untuk melihat lebih banyak order (Total: {orderQueue.length} antrian)
          </div>
        )}
      </motion.div>
    );
  };
  
  console.log('OrderPage - Rendering');
  
  return (
    <Layout>
      <div className="min-h-screen flex flex-col container mx-auto px-4 py-6 text-gray-900 dark:text-gray-100 transition-colors duration-300">
        {/* Page Header with Animations */}
        <motion.div 
          className="mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
              className="flex items-center gap-3"
            >
              <div className="h-12 w-12 rounded-xl bg-primary-100 dark:bg-primary-900/30 text-primary-500 dark:text-primary-400 flex items-center justify-center">
                <FaUtensils size={24} />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Order Management</h1>
                <p className="text-gray-500 dark:text-gray-400">Manage and track customer orders</p>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="flex gap-3"
            >
              <Button
                variant="primary"
                onClick={() => navigate('/order-history')}
                className="flex items-center gap-2 px-5 py-2.5"
                iconLeft={<FaHistory size={16} />}
                elevation="floating"
              >
                Order History
              </Button>
              
              <Button
                variant="light"
                onClick={() => window.location.reload()}
                className="flex items-center gap-2 px-4 py-2.5"
                iconLeft={<FaSync size={14} />}
              >
                Refresh
              </Button>
            </motion.div>
          </div>
          
          {/* Stats Cards */}
          <motion.div 
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <motion.div 
              key="pending"
              className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-md border border-gray-100 dark:border-gray-700 flex items-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.4 }}
              whileHover={{ y: -5, boxShadow: "0 15px 30px -5px rgba(0, 0, 0, 0.1)" }}
            >
              <div className="w-14 h-14 rounded-xl bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 flex items-center justify-center mr-5 shadow-sm">
                <FaBell size={24} />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.pendingCount}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm">Pending Orders</p>
              </div>
            </motion.div>
            
            <motion.div 
              key="completed"
              className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-md border border-gray-100 dark:border-gray-700 flex items-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.4 }}
              whileHover={{ y: -5, boxShadow: "0 15px 30px -5px rgba(0, 0, 0, 0.1)" }}
            >
              <div className="w-14 h-14 rounded-xl bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 flex items-center justify-center mr-5 shadow-sm">
                <FaClipboardCheck size={24} />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{stats.completedCount}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm">Completed Orders</p>
              </div>
            </motion.div>
            
            <motion.div 
              key="revenue"
              className="bg-white dark:bg-gray-800 rounded-xl p-5 shadow-md border border-gray-100 dark:border-gray-700 flex items-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.4 }}
              whileHover={{ y: -5, boxShadow: "0 15px 30px -5px rgba(0, 0, 0, 0.1)" }}
            >
              <div className="w-14 h-14 rounded-xl bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 flex items-center justify-center mr-5 shadow-sm">
                <FaMoneyBillWave size={24} />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{formatCurrency(stats.totalRevenue)}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm">Total Revenue</p>
              </div>
            </motion.div>
          </motion.div>
          
          {/* Filters */}
          <motion.div 
            className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-5 mb-8 flex flex-col md:flex-row md:items-center gap-4 border border-gray-100 dark:border-gray-700"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            whileHover={{ boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)" }}
          >
            {/* Search input */}
            <div className="relative flex-1">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 dark:text-gray-500">
                <FaSearch size={16} />
              </span>
              <input
                type="text"
                placeholder="Search orders by table or id..."
                className="pl-12 pr-4 py-3 w-full rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:border-primary-300 dark:focus:border-primary-500 focus:ring focus:ring-primary-200 dark:focus:ring-primary-500/30 focus:ring-opacity-50 transition-all shadow-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            {/* Status filter */}
            <div className="flex-none md:w-52">
              <div className="relative inline-block w-full">
                <select
                  value={statusFilter || ''}
                  onChange={(e) => setStatusFilter(e.target.value || null)}
                  className="appearance-none pl-12 pr-10 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:border-primary-300 dark:focus:border-primary-500 focus:ring focus:ring-primary-200 dark:focus:ring-primary-500/30 focus:ring-opacity-50 w-full transition-all shadow-sm"
                >
                  <option value="">All Status</option>
                  <option value={OrderStatus.PENDING}>Pending</option>
                  <option value={OrderStatus.PROCESSING}>Processing</option>
                  <option value={OrderStatus.COMPLETED}>Completed</option>
                </select>
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 dark:text-gray-500">
                  <FaFilter size={16} />
                </div>
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-400 dark:text-gray-500">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
          
            {/* Time filter */}
            <div className="flex-none md:w-52">
              <div className="relative inline-block w-full">
                <select
                  value={timeFilter}
                  onChange={(e) => setTimeFilter(e.target.value as 'today' | 'week' | 'month' | 'all')}
                  className="appearance-none pl-12 pr-10 py-3 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 focus:border-primary-300 dark:focus:border-primary-500 focus:ring focus:ring-primary-200 dark:focus:ring-primary-500/30 focus:ring-opacity-50 w-full transition-all shadow-sm"
                >
                  <option value="today">Today</option>
                  <option value="week">This Week</option>
                  <option value="month">This Month</option>
                  <option value="all">All Time</option>
                </select>
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400 dark:text-gray-500">
                  <FaCalendarAlt size={16} />
                </div>
                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none text-gray-400 dark:text-gray-500">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      
        {/* Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`content-${isLoading ? 'loading' : 'loaded'}-${error ? 'error' : 'success'}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </div>
      
      {/* Enhanced Order Detail Modal */}
      {isDetailModalOpen && selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md"
          onClick={() => setIsDetailModalOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 30 }}
            transition={{ duration: 0.3, type: 'spring', stiffness: 300, damping: 30 }}
            className="bg-white dark:bg-gray-800 rounded-2xl max-w-2xl w-full shadow-2xl relative overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            {/* Header with gradient */}
            <div className="bg-gradient-to-r from-red-500 via-red-600 to-orange-600 p-6 text-white relative overflow-hidden">
              {/* Animated background pattern */}
              <div className="absolute inset-0 opacity-10">
                <div className="absolute inset-0" style={{
                  backgroundImage: 'radial-gradient(circle at 20% 50%, white 1px, transparent 1px)',
                  backgroundSize: '30px 30px'
                }} />
              </div>
              
              <button
                className="absolute top-4 right-4 text-white/80 hover:text-white hover:bg-white/20 w-8 h-8 rounded-lg flex items-center justify-center transition-all z-10"
                onClick={() => setIsDetailModalOpen(false)}
                aria-label="Close"
              >
                <FaTimes size={18} />
              </button>
              
              <div className="flex items-center relative z-10">
                <motion.div 
                  className="h-16 w-16 flex-shrink-0 rounded-xl bg-white/25 backdrop-blur-sm flex items-center justify-center text-white mr-4 shadow-lg"
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.2, type: 'spring' }}
                >
                  <FaClipboardCheck size={28} />
                </motion.div>
                <div>
                  <h3 className="text-2xl font-bold">
                    Order #{selectedOrder.dailyOrderId || selectedOrder.id}
                  </h3>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className={`px-3 py-1 text-xs rounded-lg font-semibold ${
                      selectedOrder.status?.toUpperCase() === 'PENDING' ? 'bg-yellow-400 text-yellow-900' :
                      selectedOrder.status?.toUpperCase() === 'PROCESSING' || selectedOrder.status?.toUpperCase() === 'PREPARING' ? 'bg-blue-400 text-blue-900' :
                      selectedOrder.status?.toUpperCase() === 'WAITING' ? 'bg-amber-400 text-amber-900' :
                      selectedOrder.status?.toUpperCase() === 'COMPLETED' ? 'bg-green-400 text-green-900' :
                      'bg-gray-400 text-gray-900'
                    }`}>
                      {selectedOrder.status?.toUpperCase() || 'UNKNOWN'}
                    </span>
                    <span className="text-white/90 text-sm flex items-center gap-1">
                      <FaClock size={12} />
                      {safeDateFormat(selectedOrder.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Scrollable Content */}
            <div className="p-6 max-h-[60vh] overflow-y-auto">
              {/* Info Cards */}
              <div className="grid grid-cols-3 gap-3 mb-6">
                <motion.div 
                  className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800"
                  whileHover={{ y: -2, boxShadow: '0 8px 16px rgba(59, 130, 246, 0.15)' }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center">
                      <FaChair className="text-white" size={14} />
                    </div>
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Table</p>
                  </div>
                  <p className="font-bold text-lg text-gray-900 dark:text-white">
                    {tables[selectedOrder.tableId]?.name || `Table ${selectedOrder.tableId}`}
                  </p>
                </motion.div>
                
                <motion.div 
                  className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 border border-green-200 dark:border-green-800"
                  whileHover={{ y: -2, boxShadow: '0 8px 16px rgba(34, 197, 94, 0.15)' }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-green-500 flex items-center justify-center">
                      <FaMoneyBillWave className="text-white" size={14} />
                    </div>
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Total</p>
                  </div>
                  <p className="font-bold text-lg text-gray-900 dark:text-white">
                    {formatCurrency(selectedOrder.totalPrice)}
                  </p>
                </motion.div>
                
                <motion.div 
                  className="bg-amber-50 dark:bg-amber-900/20 rounded-xl p-4 border border-amber-200 dark:border-amber-800"
                  whileHover={{ y: -2, boxShadow: '0 8px 16px rgba(245, 158, 11, 0.15)' }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-8 h-8 rounded-lg bg-amber-500 flex items-center justify-center">
                      <FaUser className="text-white" size={14} />
                    </div>
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Customer</p>
                  </div>
                  <p className="font-bold text-lg text-gray-900 dark:text-white truncate">
                    {selectedOrder.customerName || 'Anonymous'}
                  </p>
                </motion.div>
              </div>
              
              {/* Payment Method Info */}
              <motion.div 
                className="mb-6 p-4 bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 rounded-xl border-2 border-purple-200 dark:border-purple-800"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-purple-500 flex items-center justify-center">
                      <FaMoneyBillWave className="text-white" size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-purple-600 dark:text-purple-400 mb-1">Payment Method</p>
                      {(() => {
                        const payment = getPaymentMethodDisplay(selectedOrder);
                        return (
                          <div className="flex items-center gap-2">
                            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold border-2 ${payment.color}`}>
                              {payment.icon}
                              <span>{payment.label}</span>
                            </div>
                            {payment.detail && (
                              <motion.div 
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg text-sm font-bold shadow-md"
                                initial={{ scale: 0, rotate: -10 }}
                                animate={{ scale: 1, rotate: 0 }}
                                transition={{ type: "spring", stiffness: 300, delay: 0.3 }}
                              >
                                <span>💳</span>
                                <span>{payment.detail}</span>
                              </motion.div>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                  
                  {/* Payment Status Badge */}
                  {selectedOrder.paymentMethod?.toUpperCase() === 'DIGITAL' && (
                    <motion.div
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500 text-white rounded-lg text-xs font-bold shadow-md"
                      initial={{ scale: 0, x: 20 }}
                      animate={{ scale: 1, x: 0 }}
                      transition={{ type: "spring", delay: 0.4 }}
                    >
                      <FaCheckCircle size={14} />
                      <span>PAID</span>
                    </motion.div>
                  )}
                  
                  {selectedOrder.paymentMethod?.toUpperCase() === 'CASH' && (
                    <motion.div
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500 text-white rounded-lg text-xs font-bold shadow-md"
                      initial={{ scale: 0, x: 20 }}
                      animate={{ scale: 1, x: 0 }}
                      transition={{ type: "spring", delay: 0.4 }}
                    >
                      <FaClock size={14} />
                      <span>PAY ON PICKUP</span>
                    </motion.div>
                  )}
                </div>
              </motion.div>
              
              {/* Order Items */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-3">
                  <h3 className="text-base font-bold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                    <FaUtensils className="text-red-500" size={16} />
                    Order Items
                  </h3>
                  <span className="bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs font-bold px-3 py-1.5 rounded-full">
                    {selectedOrder.orderItems?.length || 0} items
                  </span>
                </div>
                
                <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-700 dark:to-gray-800 rounded-xl border-2 border-gray-200 dark:border-gray-600 overflow-hidden">
                  {selectedOrder.orderItems && selectedOrder.orderItems.length > 0 ? (
                    <div className="divide-y divide-gray-200 dark:divide-gray-600">
                      {selectedOrder.orderItems.map((item, index) => {
                        const menu = menus[item.menuId];
                        return (
                          <motion.div 
                            key={index} 
                            className="p-4 flex justify-between items-center hover:bg-white dark:hover:bg-gray-700 transition-all group"
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                          >
                            <div className="flex items-start gap-3 flex-1">
                              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500 to-orange-500 text-white flex items-center justify-center text-sm font-bold shadow-md group-hover:scale-110 transition-transform">
                                {item.quantity}x
                              </div>
                              <div className="flex-1">
                                <p className="font-bold text-gray-900 dark:text-white mb-1">
                                  {menu?.name || `Item #${item.menuId}`}
                                </p>
                                <div className="flex flex-col gap-1">
                                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                                    <span className="bg-gray-200 dark:bg-gray-600 px-2 py-0.5 rounded-md text-xs font-medium">
                                      {formatCurrency(item.price)} each
                                    </span>
                                  </div>
                                  
                                  {/* Display Customizations Details */}
                                  {item.customizations && (() => {
                                    try {
                                      const customizationsData = typeof item.customizations === 'string' 
                                        ? JSON.parse(item.customizations) 
                                        : item.customizations;
                                      
                                      // Helper function to get icon for customization type
                                      const getCustomizationIcon = (key: string) => {
                                        const iconMap: { [key: string]: string } = {
                                          'spice-level': '🌶️',
                                          'spicy-level': '🌶️',
                                          'portion': '🍽️',
                                          'size': '📏',
                                          'topping': '🧀',
                                          'extra': '➕',
                                          'sauce': '🥫',
                                          'cooking': '👨‍🍳',
                                          'level': '🌶️',
                                          'add-ons': '➕'
                                        };
                                        return iconMap[key] || '⚙️';
                                      };
                                      
                                      // Helper function to format key name
                                      const formatKey = (key: string) => {
                                        return key
                                          .split('-')
                                          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                                          .join(' ');
                                      };
                                      
                                      // Helper function to format value
                                      const formatValue = (value: string) => {
                                        return value
                                          .split('-')
                                          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                                          .join(' ');
                                      };
                                      
                                      // Check if new backend format (object with key-value arrays)
                                      if (typeof customizationsData === 'object' && !Array.isArray(customizationsData)) {
                                        // New backend format: { "spice-level": ["extra-spicy"], "portion": ["large"] }
                                        const hasNewFormat = Object.values(customizationsData).some(val => Array.isArray(val));
                                        
                                        if (hasNewFormat) {
                                          return (
                                            <div className="mt-2 space-y-1">
                                              {Object.entries(customizationsData).map(([key, values]: [string, any]) => (
                                                <div 
                                                  key={key}
                                                  className="flex items-center gap-2 text-sm bg-gray-50 dark:bg-gray-700 rounded-md px-2 py-1.5"
                                                >
                                                  <span className="text-base">{getCustomizationIcon(key)}</span>
                                                  <span className="text-gray-600 dark:text-gray-400 font-medium text-xs">
                                                    {formatKey(key)}:
                                                  </span>
                                                  <span className="text-gray-900 dark:text-white font-semibold text-xs">
                                                    {Array.isArray(values) 
                                                      ? values.map(formatValue).join(', ')
                                                      : formatValue(String(values))}
                                                  </span>
                                                </div>
                                              ))}
                                            </div>
                                          );
                                        }
                                        
                                        // Old format with selectedOptions, spicyLevel, notes
                                        return (
                                          <div className="mt-1 space-y-1">
                                            {customizationsData.selectedOptions && customizationsData.selectedOptions.length > 0 && (
                                              <div className="flex flex-wrap gap-1">
                                                {customizationsData.selectedOptions.map((opt: any, idx: number) => (
                                                  <span 
                                                    key={idx}
                                                    className="inline-flex items-center gap-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-md text-xs font-medium"
                                                  >
                                                    <span>✓</span>
                                                    <span>{opt.name}</span>
                                                    {opt.extraPrice > 0 && (
                                                      <span className="text-blue-600 dark:text-blue-400">
                                                        +{formatCurrency(opt.extraPrice)}
                                                      </span>
                                                    )}
                                                  </span>
                                                ))}
                                              </div>
                                            )}
                                            
                                            {customizationsData.spicyLevel && (
                                              <span className="inline-flex items-center gap-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 px-2 py-0.5 rounded-md text-xs font-medium">
                                                🌶️ Level {customizationsData.spicyLevel}
                                              </span>
                                            )}
                                            
                                            {customizationsData.notes && (
                                              <div className="bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300 px-2 py-1 rounded-md text-xs italic border border-amber-200 dark:border-amber-800">
                                                💬 {customizationsData.notes}
                                              </div>
                                            )}
                                          </div>
                                        );
                                      }
                                      
                                      return null;
                                    } catch (e) {
                                      console.error('Failed to parse customizations:', e, 'Data:', item.customizations);
                                      return (
                                        <span className="text-xs text-gray-500 dark:text-gray-400 italic">
                                          + customizations (format error)
                                        </span>
                                      );
                                    }
                                  })()}
                                </div>
                              </div>
                            </div>
                            <div className="text-right ml-4">
                              <p className="font-bold text-lg text-red-600 dark:text-red-400">
                                {formatCurrency((item.price || 0) * (item.quantity || 0))}
                              </p>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="p-8 text-center">
                      <div className="w-16 h-16 bg-gray-200 dark:bg-gray-700 rounded-full mx-auto mb-3 flex items-center justify-center">
                        <FaUtensils className="text-gray-400 dark:text-gray-500" size={24} />
                      </div>
                      <p className="text-gray-500 dark:text-gray-400 font-medium">No items in this order</p>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Order might be incomplete or corrupted</p>
                    </div>
                  )}
                </div>
              </div>
              
              {/* Total */}
              <div className="bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 rounded-xl p-4 border-2 border-red-200 dark:border-red-800">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700 dark:text-gray-300 font-semibold">Grand Total:</span>
                  <span className="text-2xl font-bold text-red-600 dark:text-red-400">
                    {formatCurrency(selectedOrder.totalPrice)}
                  </span>
                </div>
              </div>
            </div>
            
            {/* Action Buttons - Status Based */}
            <div className="bg-gray-50 dark:bg-gray-900 p-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex flex-wrap gap-2">
                {/* WAITING/PENDING Status Buttons - Use Public Endpoints */}
                {OrderAPI.canConfirmOrder(selectedOrder.status || '') && (
                  <>
                    <Button
                      variant="success"
                      onClick={async () => {
                        if (selectedOrder.id === undefined) return;
                        
                        // Show confirmation dialog
                        const isConfirmed = window.confirm(
                          `Confirm Order #${selectedOrder.dailyOrderId || selectedOrder.id}?\n\n` +
                          `Customer: ${selectedOrder.customerName}\n` +
                          `Total: Rp ${Number(selectedOrder.totalPrice).toLocaleString('id-ID')}\n` +
                          `Items: ${selectedOrder.orderItems?.length || 0} items\n\n` +
                          `This will move the order to PREPARING status.`
                        );
                        
                        if (!isConfirmed) return;
                        
                        try {
                          console.log(`🟢 Confirm Order: #${selectedOrder.id} via Public endpoint`);
                          setUpdatingStatus('CONFIRMING');
                          
                          const updatedOrder = await OrderAPI.confirmOrderPublic(selectedOrder.id);
                          
                          console.log('✅ Backend response:', updatedOrder);
                          console.log('📦 Response items/orderitem:', (updatedOrder as any).orderitem || (updatedOrder as any).items);
                          
                          // Normalize backend response - backend might return 'orderitem' (singular)
                          const normalizedOrder = {
                            ...updatedOrder,
                            orderItems: (updatedOrder as any).orderitem || (updatedOrder as any).items || updatedOrder.orderItems || []
                          };
                          
                          console.log('✅ Normalized orderItems:', normalizedOrder.orderItems);
                          
                          // Update local state with normalized order
                          setOrders(prevOrders => 
                            prevOrders.map(order => 
                              order.id === normalizedOrder.id ? (normalizedOrder as Order) : order
                            )
                          );
                          
                          // Show success message
                          alert(
                            `✅ Order Confirmed!\n\n` +
                            `Order #${normalizedOrder.number || selectedOrder.dailyOrderId} is now being prepared.\n` +
                            `Status: ${normalizedOrder.status}`
                          );
                          
                          // Close modal and refresh data
                          setIsDetailModalOpen(false);
                          
                          // Call fetchData to reload all orders
                          await fetchData();
                          
                        } catch (error: any) {
                          console.error('❌ Confirm order error:', error);
                          alert(`❌ Error: ${error.message || 'Failed to confirm order'}`);
                        } finally {
                          setUpdatingStatus(null);
                        }
                      }}
                      className="flex-1"
                      iconLeft={<FaCheck size={14} />}
                    >
                      Confirm Order
                    </Button>
                    <Button
                      variant="danger"
                      onClick={async () => {
                        if (selectedOrder.id === undefined) return;
                        
                        // Show confirmation dialog
                        const isConfirmed = window.confirm(
                          `Cancel Order #${selectedOrder.dailyOrderId || selectedOrder.id}?\n\n` +
                          `Customer: ${selectedOrder.customerName}\n` +
                          `Total: Rp ${Number(selectedOrder.totalPrice).toLocaleString('id-ID')}\n\n` +
                          `⚠️ This action cannot be undone!`
                        );
                        
                        if (!isConfirmed) return;
                        
                        // Prompt for cancellation reason
                        const reason = window.prompt(
                          'Please provide a reason for cancellation (optional):',
                          ''
                        );
                        
                        // User clicked Cancel on prompt
                        if (reason === null) return;
                        
                        try {
                          console.log(`❌ Cancel Order: #${selectedOrder.id} via Public endpoint`);
                          setUpdatingStatus('CANCELLING');
                          
                          const updatedOrder = await OrderAPI.cancelOrderPublic(
                            selectedOrder.id,
                            reason || 'Order cancelled by admin'
                          );
                          
                          console.log('✅ Backend response:', updatedOrder);
                          
                          // Normalize backend response
                          const normalizedOrder = {
                            ...updatedOrder,
                            orderItems: (updatedOrder as any).orderitem || (updatedOrder as any).items || updatedOrder.orderItems || []
                          };
                          
                          // Update local state with normalized order
                          setOrders(prevOrders => 
                            prevOrders.map(order => 
                              order.id === normalizedOrder.id ? (normalizedOrder as Order) : order
                            )
                          );
                          
                          // Show success message
                          alert(
                            `✅ Order Cancelled!\n\n` +
                            `Order #${normalizedOrder.number || selectedOrder.dailyOrderId} has been cancelled.\n` +
                            `Reason: ${reason || 'No reason provided'}`
                          );
                          
                          // Close modal and refresh data
                          setIsDetailModalOpen(false);
                          
                          // Call fetchData to reload all orders
                          await fetchData();
                          
                        } catch (error: any) {
                          console.error('❌ Cancel order error:', error);
                          alert(`❌ Error: ${error.message || 'Failed to cancel order'}`);
                        } finally {
                          setUpdatingStatus(null);
                        }
                      }}
                      className="flex-1"
                      iconLeft={<FaTimes size={14} />}
                    >
                      Cancel Order
                    </Button>
                  </>
                )}
                
                {/* PREPARING Status Buttons */}
                {(selectedOrder.status?.toUpperCase() === 'PREPARING' || selectedOrder.status?.toUpperCase() === 'READY') && (
                  <>
                    <Button
                      variant="primary"
                      onClick={() => {
                        setIsDetailModalOpen(false);
                        if (selectedOrder.id !== undefined) {
                          safeUpdateStatus(selectedOrder.id, OrderStatus.COMPLETED);
                        }
                      }}
                      className="flex-1"
                      iconLeft={<FaUtensils size={14} />}
                    >
                      Mark as Ready
                    </Button>
                    {/* Cancel button for PREPARING/READY - Use Public endpoint */}
                    {OrderAPI.canCancelOrderByStatus(selectedOrder.status || '') && (
                      <Button
                        variant="danger"
                        onClick={async () => {
                          if (selectedOrder.id === undefined) return;
                          
                          const isConfirmed = window.confirm(
                            `Cancel Order #${selectedOrder.dailyOrderId || selectedOrder.id}?\n\n` +
                            `⚠️ This order is already being prepared!\n\n` +
                            `This action cannot be undone!`
                          );
                          
                          if (!isConfirmed) return;
                          
                          const reason = window.prompt(
                            'Please provide a reason for cancellation:',
                            ''
                          );
                          
                          if (reason === null) return;
                          
                          try {
                            console.log(`❌ Cancel Order: #${selectedOrder.id} via Public endpoint`);
                            setUpdatingStatus('CANCELLING');
                            
                            const updatedOrder = await OrderAPI.cancelOrderPublic(
                              selectedOrder.id,
                              reason || 'Order cancelled by admin'
                            );
                            
                            console.log('✅ Backend response:', updatedOrder);
                            
                            // Normalize backend response
                            const normalizedOrder = {
                              ...updatedOrder,
                              orderItems: (updatedOrder as any).orderitem || (updatedOrder as any).items || updatedOrder.orderItems || []
                            };
                            
                            // Update local state with normalized order
                            setOrders(prevOrders => 
                              prevOrders.map(order => 
                                order.id === normalizedOrder.id ? (normalizedOrder as Order) : order
                              )
                            );
                            
                            alert(`✅ Order Cancelled!\n\nReason: ${reason || 'No reason provided'}`);
                            
                            // Close modal and refresh data
                            setIsDetailModalOpen(false);
                            
                            // Call fetchData to reload all orders
                            await fetchData();
                            
                          } catch (error: any) {
                            console.error('❌ Cancel order error:', error);
                            alert(`❌ Error: ${error.message || 'Failed to cancel order'}`);
                          } finally {
                            setUpdatingStatus(null);
                          }
                        }}
                        iconLeft={<FaTimes size={14} />}
                      >
                        Cancel Order
                      </Button>
                    )}
                  </>
                )}
                
                {/* PROCESSING Status Buttons */}
                {selectedOrder.status === OrderStatus.PROCESSING && (
                  <>
                    <Button
                      variant="success"
                      onClick={() => {
                        setIsDetailModalOpen(false);
                        if (selectedOrder.id !== undefined) {
                          safeUpdateStatus(selectedOrder.id, OrderStatus.COMPLETED);
                        }
                      }}
                      className="flex-1"
                      iconLeft={<FaCheckCircle size={14} />}
                    >
                      Complete Order
                    </Button>
                  </>
                )}
                
                {/* COMPLETED Status Buttons */}
                {selectedOrder.status === OrderStatus.COMPLETED && (
                  <>
                    <Button
                      variant="primary"
                      onClick={() => {
                        window.print();
                      }}
                      className="flex-1"
                      iconLeft={<FaClipboardCheck size={14} />}
                    >
                      Print Receipt
                    </Button>
                    <Button
                      variant="danger"
                      onClick={() => {
                        setIsDetailModalOpen(false);
                        if (selectedOrder.id !== undefined) {
                          safeDeleteOrder(selectedOrder.id);
                        }
                      }}
                      iconLeft={<FaTrash size={14} />}
                    >
                      Delete
                    </Button>
                  </>
                )}
                
                {/* CANCELLED Status Buttons */}
                {selectedOrder.status === OrderStatus.CANCELLED && (
                  <>
                    <Button
                      variant="danger"
                      onClick={() => {
                        setIsDetailModalOpen(false);
                        if (selectedOrder.id !== undefined) {
                          safeDeleteOrder(selectedOrder.id);
                        }
                      }}
                      className="flex-1"
                      iconLeft={<FaTrash size={14} />}
                    >
                      Delete Order
                    </Button>
                  </>
                )}
                
                {/* Always show Close button */}
                <Button
                  variant="light"
                  onClick={() => setIsDetailModalOpen(false)}
                  className="px-6"
                >
                  Close
                </Button>
              </div>
            </div>
          </motion.div>
          </div>
        )}
      
      {/* Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={isConfirmDialogOpen}
        onClose={handleConfirmDialogClose}
        onConfirm={handleConfirmDialogConfirm}
        title="Confirm Action"
        message={confirmDialogData?.message || ''}
      />
    </Layout>
  );
};

export default OrderPage; 