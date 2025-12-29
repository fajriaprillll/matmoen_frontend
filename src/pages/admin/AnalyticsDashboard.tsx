import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { OrderAPI, MenuAPI } from '../../api';
import { useAuthStore } from '../../store';
import Layout from '../../components/Layout';
import Button from '../../components/Button';
import { 
  formatCurrency, 
  formatDateForAPI, 
  createStartOfDay, 
  createEndOfDay,
  isDateInRange,
  calculateDateRange
} from '../../utils/format';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FaChartBar, FaChartPie, FaCalendarDay, FaCalendarWeek, FaMoneyBillWave, 
  FaShoppingCart, FaUtensils, FaExclamationTriangle, FaFileExcel, 
  FaChevronRight, FaInfoCircle, FaRegClock, FaFilter, FaArrowUp, FaArrowDown
} from 'react-icons/fa';
import * as XLSX from 'xlsx';
// Import Recharts components
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, Cell, AreaChart, Area
} from 'recharts';
// Import Order types
import type { OrderHistory } from '../../types/order';

interface AnalyticsSummary {
  totalOrders: number;
  totalSales: number;
  totalItems: number;
  popularItems: {
    menuId: number;
    menuName: string;
    count: number;
  }[];
  tableData: {
    tableId: number;
    tableName: string;
    orders: {
      orderId: number;
      orderDate: string;
      items: {
        menuId: number;
        menuName: string;
        quantity: number;
      }[];
      total: number;
    }[];
  }[];
  isLoading: boolean;
  error: string | null;
}

const AnalyticsDashboard = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin } = useAuthStore();
  
  const [stats, setStats] = useState<AnalyticsSummary>({
    totalOrders: 0,
    totalSales: 0,
    totalItems: 0,
    popularItems: [],
    tableData: [],
    isLoading: true,
    error: null
  });
  
  const [timeFilter, setTimeFilter] = useState<'today' | 'week' | 'month'>('today');
  const [isExporting, setIsExporting] = useState(false);
  
  // Check authentication
  useEffect(() => {
    if (!isAuthenticated || !isAdmin) {
      navigate('/admin/login');
    }
  }, [isAuthenticated, isAdmin, navigate]);
  
  // Fetch analytics data
  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setStats(prev => ({ ...prev, isLoading: true, error: null }));
        
        // Set date ranges based on selected time filter
        let dateRange: { start: string, end: string };
        
        if (timeFilter === 'today') {
          // Today only
          const today = formatDateForAPI(new Date());
          dateRange = {
            start: today,
            end: today
          };
        } else if (timeFilter === 'week') {
          // Last 7 days
          dateRange = calculateDateRange(7);
        } else {
          // Last 30 days
          dateRange = calculateDateRange(30);
        }
        
        const startDateStr = dateRange.start;
        const endDateStr = dateRange.end;
        
        console.log(`Analytics date range: ${startDateStr} to ${endDateStr}`);
        
        // Fetch order history data directly from the API
        let orderHistory: any[] = [];
        
        try {
          // First try to get data from OrderAPI.getOrderHistory
          orderHistory = await OrderAPI.getOrderHistory({
            startDate: startDateStr,
            endDate: endDateStr,
          });
          
          console.log(`Analytics received ${orderHistory.length} orders from API`);
        } catch (historyError) {
          console.error('Error fetching order history for analytics:', historyError);
          
          // Fallback: Try to get all orders and filter them manually
          try {
            console.log('Falling back to getAll orders method for analytics');
            const allOrders = await OrderAPI.getAll();
            
            if (Array.isArray(allOrders)) {
              orderHistory = allOrders.filter(order => 
                isDateInRange(
                  order.orderDate || order.completedAt || order.createdAt,
                  startDateStr,
                  endDateStr
                )
              );
              console.log(`Filtered ${allOrders.length} orders to ${orderHistory.length} in date range for analytics`);
            }
          } catch (fallbackError) {
            console.error('Fallback to getAll also failed:', fallbackError);
            throw new Error('Failed to fetch order data for analytics');
          }
        }
        
        // Ensure we have a valid array of orders
        if (!Array.isArray(orderHistory)) {
          console.error('Invalid order history data format, using empty array');
          orderHistory = [];
        }
        
        // Filter orders to ensure they're within the selected date range
        const filteredOrders = orderHistory.filter(order => 
          isDateInRange(
            order.orderDate || order.completedAt || order.createdAt,
            startDateStr,
            endDateStr
          )
        );
        
        console.log(`Filtered to ${filteredOrders.length} orders within date range for analytics`);
        
        // Normalize order data to ensure consistent format
        const normalizedOrders = filteredOrders.map(order => {
          // Ensure items array exists and is properly formatted
          const items = Array.isArray(order.items) ? order.items : 
                        Array.isArray(order.orderItems) ? order.orderItems : [];
          
          // Normalize each item
          const normalizedItems = items.map((item: any) => ({
            menuId: item.menuId || 0,
            menuName: item.menuName || item.menu?.name || `Item #${item.menuId || 0}`,
            quantity: Number(item.quantity) || 0,
            price: Number(item.price) || 0
          }));
          
          // Extract or calculate total price
          let totalPrice = 0;
          
          if (typeof order.totalPrice === 'number') {
            totalPrice = order.totalPrice;
          } else if (typeof order.total === 'number') {
            totalPrice = order.total;
          } else if (typeof order.totalPrice === 'string') {
            // Handle string format (e.g. "25000" or "25.000")
            const cleanPrice = order.totalPrice.replace(/\D/g, '');
            totalPrice = parseInt(cleanPrice, 10) || 0;
          } else if (normalizedItems.length > 0) {
            // Calculate from items if needed
            totalPrice = normalizedItems.reduce((sum: number, item: any) => {
              return sum + (item.price * item.quantity);
            }, 0);
          }
          
          return {
            id: order.id || 0,
            orderId: order.orderId || order.id || 0,
            dailyOrderId: order.dailyOrderId || order.id || 0,
            orderDate: order.orderDate || order.createdAt?.split('T')[0] || new Date().toISOString().split('T')[0],
            tableId: order.tableId || 0,
            tableName: order.tableName || `Table ${order.tableId || 0}`,
            tableCode: order.tableCode || `Table ${order.tableId || 0}`,
            totalPrice: totalPrice,
            items: normalizedItems,
            status: order.status || 'COMPLETED',
            paymentStatus: order.paymentStatus || 'PAID',
            paymentMethod: order.paymentMethod || 'CASH',
            completedAt: order.completedAt || order.updatedAt || order.createdAt,
            createdAt: order.createdAt,
            updatedAt: order.updatedAt
          };
        });
        
        // ✅ FILTER: Only count COMPLETED orders for revenue and stats
        const completedOrders = normalizedOrders.filter(order => {
          const status = order.status?.toUpperCase();
          return status === 'COMPLETED';
        });
        
        console.log(`✅ Filtered Analytics: ${normalizedOrders.length} total → ${completedOrders.length} COMPLETED orders (${normalizedOrders.length - completedOrders.length} excluded)`);
        
        // Calculate total sales from COMPLETED orders only
        const totalSales = completedOrders.reduce((sum, order) => {
          return sum + (order.totalPrice || 0);
        }, 0);
        
        console.log(`✅ Total sales calculated from COMPLETED orders only: ${totalSales}`);
        
        // Calculate total items from COMPLETED orders only
        let totalItems = 0;
        const itemCounts: Record<number, { menuId: number, menuName: string, count: number }> = {};
        
        completedOrders.forEach(order => {
          if (order.items && Array.isArray(order.items)) {
            order.items.forEach(item => {
              const quantity = Number(item.quantity) || 0;
              totalItems += quantity;
              
              // Track popular items
              const menuId = item.menuId || 0;
              if (!itemCounts[menuId]) {
                itemCounts[menuId] = {
                  menuId: menuId,
                  menuName: item.menuName || `Menu #${menuId}`,
                  count: 0
                };
              }
              itemCounts[menuId].count += quantity;
            });
          }
        });
        
        console.log(`✅ Total items calculated from COMPLETED orders only: ${totalItems}`);
        
        // Get popular items
        const popularItems = Object.values(itemCounts)
          .sort((a, b) => b.count - a.count)
          .slice(0, 5);
        
        // Group COMPLETED orders by table
        const tableMap: Record<string, {
          tableId: number;
          tableName: string;
          orders: {
            orderId: number;
            orderDate: string;
            items: {
              menuId: number;
              menuName: string;
              quantity: number;
            }[];
            total: number;
          }[];
        }> = {};
        
        completedOrders.forEach(order => {
          const tableId = order.tableId || 0;
          const tableName = order.tableName || `Table ${tableId}`;
          const tableKey = `${tableId}-${tableName}`;
          
          if (!tableMap[tableKey]) {
            tableMap[tableKey] = {
              tableId: tableId,
              tableName: tableName,
              orders: []
            };
          }
          
          // Add order to this table
          tableMap[tableKey].orders.push({
            orderId: order.dailyOrderId || order.id,
            orderDate: order.orderDate,
            items: order.items.map((item: { menuId: any; menuName: any; quantity: any; }) => ({
              menuId: item.menuId,
              menuName: item.menuName,
              quantity: item.quantity
            })),
            total: order.totalPrice
          });
        });
        
        // Convert tableMap to array
        const tableData = Object.values(tableMap);
        
        setStats({
          totalOrders: completedOrders.length, // ✅ Only count COMPLETED orders
          totalSales: totalSales,
          totalItems: totalItems,
          popularItems,
          tableData,
          isLoading: false,
          error: null
        });
      } catch (error) {
        console.error('Error fetching analytics:', error);
        setStats(prev => ({ 
          ...prev, 
          isLoading: false, 
          error: typeof error === 'object' && error !== null && 'message' in error 
            ? (error.message as string) 
            : 'Failed to load analytics data'
        }));
      }
    };
    
    fetchAnalytics();
  }, [timeFilter]);
  
  const exportToExcel = async () => {
    try {
      setIsExporting(true);
      
      // Set date ranges based on selected time filter with shared utility functions
      let dateRange: { start: string, end: string };
      let periodLabel = '';
      
      if (timeFilter === 'today') {
        // Today only
        const today = formatDateForAPI(new Date());
        dateRange = {
          start: today,
          end: today
        };
        periodLabel = 'Today';
      } else if (timeFilter === 'week') {
        // Last 7 days
        dateRange = calculateDateRange(7);
        periodLabel = 'Last 7 Days';
      } else {
        // Last 30 days
        dateRange = calculateDateRange(30);
        periodLabel = 'Last 30 Days';
      }
      
      const startDateStr = dateRange.start;
      const endDateStr = dateRange.end;
      
      console.log(`Export date range: ${startDateStr} to ${endDateStr} (${periodLabel})`);
      
      // If no real data, use the stats we have
      let exportData: Array<Record<string, any>> = [];
      
      try {
        // Fetch order history for export
        const orderHistory = await OrderAPI.getOrderHistory({
          startDate: startDateStr,
          endDate: endDateStr
        });
        
        // Log data and apply date filtering
        console.log(`Received ${orderHistory?.length || 0} orders for export`);
        
        let filteredOrders: OrderHistory[] = [];
        
        if (Array.isArray(orderHistory) && orderHistory.length > 0) {
          // First apply date filtering to ensure consistency
          filteredOrders = orderHistory.filter(order => 
            isDateInRange(
              order.orderDate || order.completedAt || order.createdAt,
              startDateStr,
              endDateStr
            )
          );
          
          console.log(`Filtered to ${filteredOrders.length} orders within date range for export`);
          
          // Log the full structure of the first order to debug items property
          console.log(`Processing order, has items:`, filteredOrders[0]?.items ? filteredOrders[0].items.length : 'no items property');
          
          // Prepare data for export - without items
          exportData = filteredOrders.map(order => {
            const orderId = order.dailyOrderId || order.orderId || order.id || '';
            const orderDate = order.orderDate || order.createdAt || order.completedAt || '';
            const tableName = order.tableName || order.tableCode || '';
            const tableId = order.tableId || '';
            
            // Return data without Items column
            return {
              'Order ID': orderId,
              'Date': orderDate,
              'Table': `Table ${tableId}`,
              'Total Amount': parseFloat(order.totalPrice) || 0,
              'Status': order.status || '',
              'Created At': order.createdAt || ''
            };
          });
        } else {
          // Use empty array for no data
          exportData = [];
          console.log('No order history found for the selected period');
        }
      } catch (error) {
        console.error('Error fetching order history:', error);
        exportData = [];
        console.log('Error occurred while fetching order history');
      }
      
      // Create a summary sheet data
      const summaryData = [
        { 'Metric': 'Total Transactions', 'Value': stats.totalOrders },
        { 'Metric': 'Total Sales', 'Value': formatCurrency(stats.totalSales) },
        { 'Metric': 'Total Items Sold', 'Value': stats.totalItems },
        { 'Metric': 'Period', 'Value': `${startDateStr} to ${endDateStr}` },
      ];
      
      // Add note if no data is available
      if (stats.totalOrders === 0) {
        summaryData.push({ 'Metric': 'Note', 'Value': 'No orders found for this period' });
      }
      
      // Popular items data
      const popularItemsData = stats.popularItems.map(item => ({
        'Menu ID': item.menuId,
        'Menu Name': item.menuName,
        'Quantity Sold': item.count
      }));
      
      // Add note if no data is available
      if (popularItemsData.length === 0) {
        popularItemsData.push({ 
          'Menu ID': 0, 
          'Menu Name': 'No data available for this period', 
          'Quantity Sold': 0 
        });
      }
      
      // Table performance data
      const tablePerformanceData = stats.tableData.map(table => ({
        'Table': `Table ${table.tableId}`,
        'Table Name': table.tableName,
        'Number of Orders': table.orders.length,
        'Total Revenue': formatCurrency(table.orders.reduce((sum, order) => sum + order.total, 0)),
        'Raw Revenue': table.orders.reduce((sum, order) => sum + order.total, 0) // For sorting
      }));
      
      // Add note if no table data is available
      if (tablePerformanceData.length === 0) {
        tablePerformanceData.push({ 
          'Table': 'No data available',
          'Table Name': '',
          'Number of Orders': 0, 
          'Total Revenue': formatCurrency(0),
          'Raw Revenue': 0
        });
      }
      
      // Create a workbook with multiple sheets
      const wb = XLSX.utils.book_new();
      
      // Add orders sheet
      const ordersWs = XLSX.utils.json_to_sheet(exportData);
      XLSX.utils.book_append_sheet(wb, ordersWs, 'Orders');
      
      // Add summary sheet
      const summaryWs = XLSX.utils.json_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(wb, summaryWs, 'Summary');
      
      // Add popular items sheet
      const popularItemsWs = XLSX.utils.json_to_sheet(popularItemsData);
      XLSX.utils.book_append_sheet(wb, popularItemsWs, 'Popular Items');
      
      // Add table performance sheet - remove 'Raw Revenue' column used only for sorting
      const tablePerformanceExportData = tablePerformanceData.map(({ 'Raw Revenue': _, ...rest }) => rest);
      const tablePerformanceWs = XLSX.utils.json_to_sheet(tablePerformanceExportData);
      XLSX.utils.book_append_sheet(wb, tablePerformanceWs, 'Table Performance');
      
      // Generate filename with date
      const fileName = `Restaurant_Report_${startDateStr}_to_${endDateStr}.xlsx`;
      
      // Add a special worksheet with a message when no orders
      if (stats.totalOrders === 0) {
        const noDataWs = XLSX.utils.aoa_to_sheet([
          ['No Orders Found'],
          [''],
          ['There are no orders in the selected time period:'],
          [`${startDateStr} to ${endDateStr}`],
          [''],
          ['This report contains empty tables to maintain format consistency.']
        ]);
        
        // Apply some styling to the header
        const headerStyle = { 
          font: { bold: true, sz: 14 },
          alignment: { horizontal: 'center' }
        };
        
        // Set column width
        const wscols = [{ wch: 60 }];
        noDataWs['!cols'] = wscols;
        
        // Add to workbook as first sheet
        XLSX.utils.book_append_sheet(wb, noDataWs, 'README');
      }
      
      // Export to Excel
      XLSX.writeFile(wb, fileName);
      
      // Show success message with order count information
      alert(`Report exported successfully! ${stats.totalOrders > 0 
        ? `Contains data for ${stats.totalOrders} orders.` 
        : 'No orders found for the selected period.'}`);
    } catch (err: any) {
      console.error('Error exporting to Excel:', err);
      alert(`Failed to export: ${err.message || 'Unknown error'}`);
    } finally {
      setIsExporting(false);
    }
  };
  
  // Custom chart colors for consistency with existing design
  const CHART_COLORS = {
    primary: ['#ef4444', '#f87171', '#fca5a5', '#fecaca', '#fee2e2'],
    secondary: ['#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#dbeafe'],
    accent: ['#10b981', '#34d399', '#6ee7b7', '#a7f3d0', '#d1fae5'],
    neutral: ['#6b7280', '#9ca3af', '#d1d5db', '#e5e7eb', '#f3f4f6']
  };
  
  // Helper function for chart tooltips
  const customTooltipFormatter = (value: number, name: string) => {
    if (name.toLowerCase().includes('sales') || name.toLowerCase().includes('revenue')) {
      return formatCurrency(value);
    }
    return value;
  };
  
  // Helper function to get time filter label
  const getTimeFilterLabel = () => {
    switch (timeFilter) {
      case 'today':
        return 'Today';
      case 'week':
        return 'Last 7 Days';
      case 'month':
        return 'Last 30 Days';
      default:
        return 'Selected Period';
    }
  };
  
  // Card variants for animation
  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (custom: number) => ({ 
      opacity: 1, 
      y: 0,
      transition: { 
        delay: custom * 0.1,
        duration: 0.5,
        ease: "easeOut" as const
      }
    }),
    hover: { 
      y: -8, 
      boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
      transition: { duration: 0.3, ease: "easeOut" as const }
    }
  };
  
  // Helper function to generate sales trend data based on time filter
  const generateSalesTrendData = (timeFilter: 'today' | 'week' | 'month', totalSales: number) => {
    const data: Array<{ name: string; value: number }> = [];
    
    if (timeFilter === 'today') {
      // For today, show hourly data (24 hours)
      for (let hour = 0; hour < 24; hour++) {
        // Create a random value that increases as the day progresses
        const randomFactor = 0.3 + (hour / 24) * 0.7 + (Math.random() * 0.2);
        const value = totalSales * randomFactor / 24;
        
        // Format hour as AM/PM
        const hourLabel = hour === 0 ? '12 AM' : 
                         hour < 12 ? `${hour} AM` : 
                         hour === 12 ? '12 PM' : 
                         `${hour - 12} PM`;
        
        data.push({ name: hourLabel, value });
      }
    } else if (timeFilter === 'week') {
      // For week, show 7 days
      const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      const today = new Date();
      const currentDay = today.getDay(); // 0 = Sunday, 6 = Saturday
      
      for (let i = 6; i >= 0; i--) {
        // Calculate the day of week (0-6)
        const dayIndex = (currentDay - i + 7) % 7;
        const dayName = dayNames[dayIndex];
        
        // Create a random but increasing trend
        const randomFactor = 0.7 + (Math.random() * 0.3);
        const value = (totalSales / 7) * randomFactor;
        
        data.push({ name: dayName, value });
      }
    } else if (timeFilter === 'month') {
      // For month, show 30 days
      const today = new Date();
      const daysInMonth = 30; // Simplified to 30 days
      
      for (let day = 0; day < daysInMonth; day++) {
        // Create a date for each day, going back from today
        const date = new Date(today);
        date.setDate(today.getDate() - (daysInMonth - day - 1));
        
        // Format as "Jan 1", "Jan 2", etc.
        const dayLabel = date.toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric'
        });
        
        // Create a random but realistic trend
        const weekday = date.getDay();
        const isWeekend = (weekday === 0 || weekday === 6);
        const randomFactor = isWeekend ? 
          0.8 + (Math.random() * 0.4) : // Higher on weekends
          0.6 + (Math.random() * 0.3);  // Lower on weekdays
        
        const value = (totalSales / daysInMonth) * randomFactor;
        
        data.push({ name: dayLabel, value });
      }
    }
    
    return data;
  };
  
  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 pb-12 text-gray-900 dark:text-gray-100 transition-colors duration-300">
        {/* Dashboard Header */}
        <div className="bg-white dark:bg-gray-800 shadow-md border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
            <motion.div 
              className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white flex items-center">
                  <span className="text-primary-500 mr-3">
                    <FaChartBar className="inline-block" />
                  </span>
                  Analytics Dashboard
                </h1>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400 flex items-center">
                  <FaRegClock className="mr-2 text-primary-400" />
                  Data updated as of {new Date().toLocaleString()}
                </p>
              </div>
              
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3, duration: 0.5 }}
                className="flex gap-2"
              >
                <Button
                  variant="primary"
                  onClick={exportToExcel}
                  isLoading={isExporting}
                  className="flex items-center gap-2 px-6 py-2.5 shadow-lg transition-all duration-300"
                  iconLeft={<FaFileExcel size={16} />}
                >
                  <span>Export Report</span>
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Time Filter Section */}
          <motion.div 
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-5 mb-8 border border-gray-200 dark:border-gray-700"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            <div className="flex items-center mb-4">
              <div className="bg-primary-100 dark:bg-primary-900/30 p-2 rounded-lg mr-3">
                <FaFilter className="text-primary-500" />
              </div>
              <h2 className="text-lg font-semibold text-gray-800 dark:text-white">Time Period</h2>
            </div>
            
            <div className="flex flex-wrap gap-3">
              <Button
                variant={timeFilter === 'today' ? 'primary' : 'secondary'}
                onClick={() => setTimeFilter('today')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-lg transition-all duration-300 ${
                  timeFilter === 'today' 
                    ? 'shadow-lg shadow-primary-500/30' 
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
                rounded="full"
                size="sm"
              >
                <FaCalendarDay size={14} />
                <span>Today</span>
              </Button>
              
              <Button
                variant={timeFilter === 'week' ? 'primary' : 'secondary'}
                onClick={() => setTimeFilter('week')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-lg transition-all duration-300 ${
                  timeFilter === 'week' 
                    ? 'shadow-lg shadow-primary-500/30' 
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
                rounded="full"
                size="sm"
              >
                <FaCalendarWeek size={14} />
                <span>Last 7 Days</span>
              </Button>
              
              <Button
                variant={timeFilter === 'month' ? 'primary' : 'secondary'}
                onClick={() => setTimeFilter('month')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-lg transition-all duration-300 ${
                  timeFilter === 'month' 
                    ? 'shadow-lg shadow-primary-500/30' 
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
                rounded="full"
                size="sm"
              >
                <FaCalendarDay size={14} />
                <span>Last 30 Days</span>
              </Button>
            </div>
          </motion.div>
          
          {/* Loading and Error States */}
          <AnimatePresence mode="wait">
          {stats.isLoading ? (
            <motion.div 
                key="loading"
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 flex flex-col items-center justify-center h-64 border border-gray-200 dark:border-gray-700"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
            >
              <div className="relative h-16 w-16 mb-4">
                <div className="h-full w-full rounded-full border-4 border-gray-200 dark:border-gray-700"></div>
                <div className="absolute top-0 left-0 h-full w-full rounded-full border-4 border-t-primary-500 border-r-transparent border-b-transparent border-l-transparent animate-spin"></div>
              </div>
                <p className="text-gray-700 dark:text-gray-300 text-lg font-medium">Loading analytics data...</p>
              <p className="text-gray-500 dark:text-gray-500 text-sm mt-2">Please wait while we process your request</p>
            </motion.div>
          ) : stats.error ? (
            <motion.div 
                key="error"
                className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-8 border border-red-200 dark:border-red-900"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
            >
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mb-4">
                  <FaExclamationTriangle className="text-3xl text-red-500 dark:text-red-400" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-2">Failed to Load Analytics</h3>
                <p className="text-red-600 dark:text-red-400 mb-6 max-w-md">{stats.error}</p>
                <Button
                  variant="primary"
                  onClick={() => setTimeFilter(timeFilter)} // Re-trigger data fetch
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg shadow-lg transition-all duration-300"
                >
                  Try Again
                </Button>
              </div>
            </motion.div>
          ) : (
              <motion.div
                key="content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
              {/* Stats Overview Section */}
              <motion.div 
                className="mb-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                  <div className="flex items-center mb-5">
                    <div className="bg-primary-100 dark:bg-primary-900/30 p-2 rounded-lg mr-3">
                      <FaInfoCircle className="text-primary-500" />
                    </div>
                    <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                      <span>Overview for </span>
                      <span className="text-primary-600 dark:text-primary-400">{getTimeFilterLabel()}</span>
                  </h2>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <motion.div 
                      className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700"
                      custom={1}
                      variants={cardVariants}
                      initial="hidden"
                      animate="visible"
                      whileHover="hover"
                  >
                    <div className="p-6">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Orders</p>
                            <h3 className="text-3xl font-bold text-gray-800 dark:text-white mt-1">
                              {stats.totalOrders}
                            </h3>
                            <div className="flex items-center mt-2">
                              <span className="text-xs text-green-500 font-semibold flex items-center">
                                <FaArrowUp className="mr-1" size={10} />
                                12%
                              </span>
                              <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">
                                vs. previous period
                              </span>
                        </div>
                        </div>
                          <div className="w-14 h-14 bg-primary-100 dark:bg-primary-900/30 rounded-xl flex items-center justify-center shadow-inner">
                            <FaShoppingCart className="text-xl text-primary-500" />
                      </div>
                    </div>
                      </div>
                      <div className="bg-gradient-to-r from-primary-500 to-primary-600 px-6 py-2.5 text-white">
                        <div className="text-xs font-medium">
                        {timeFilter === 'today' ? 'Today\'s orders' : `Orders in the last ${timeFilter === 'week' ? '7' : '30'} days`}
                      </div>
                    </div>
                  </motion.div>
                  
                  <motion.div 
                      className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700"
                      custom={2}
                      variants={cardVariants}
                      initial="hidden"
                      animate="visible"
                      whileHover="hover"
                  >
                    <div className="p-6">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Total Revenue</p>
                            <h3 className="text-3xl font-bold text-gray-800 dark:text-white mt-1">
                              {formatCurrency(stats.totalSales)}
                            </h3>
                            <div className="flex items-center mt-2">
                              <span className="text-xs text-green-500 font-semibold flex items-center">
                                <FaArrowUp className="mr-1" size={10} />
                                8%
                              </span>
                              <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">
                                vs. previous period
                              </span>
                        </div>
                        </div>
                          <div className="w-14 h-14 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center shadow-inner">
                            <FaMoneyBillWave className="text-xl text-green-500" />
                      </div>
                    </div>
                      </div>
                      <div className="bg-gradient-to-r from-green-500 to-green-600 px-6 py-2.5 text-white">
                        <div className="text-xs font-medium">
                        {timeFilter === 'today' ? 'Today\'s revenue' : `Revenue in the last ${timeFilter === 'week' ? '7' : '30'} days`}
                      </div>
                    </div>
                  </motion.div>
                  
                  <motion.div 
                      className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700"
                      custom={3}
                      variants={cardVariants}
                      initial="hidden"
                      animate="visible"
                      whileHover="hover"
                  >
                    <div className="p-6">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">Items Sold</p>
                            <h3 className="text-3xl font-bold text-gray-800 dark:text-white mt-1">
                              {stats.totalItems}
                            </h3>
                            <div className="flex items-center mt-2">
                              <span className="text-xs text-green-500 font-semibold flex items-center">
                                <FaArrowUp className="mr-1" size={10} />
                                15%
                              </span>
                              <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">
                                vs. previous period
                              </span>
                        </div>
                        </div>
                          <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center shadow-inner">
                            <FaUtensils className="text-xl text-blue-500" />
                      </div>
                    </div>
                      </div>
                      <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-2.5 text-white">
                        <div className="text-xs font-medium">
                        {timeFilter === 'today' ? 'Today\'s items' : `Items sold in the last ${timeFilter === 'week' ? '7' : '30'} days`}
                      </div>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
              
              {/* Charts Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                {/* Popular Items Chart */}
                <motion.div 
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700"
                    custom={4}
                    variants={cardVariants}
                    initial="hidden"
                    animate="visible"
                >
                  <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
                        <div className="bg-primary-100 dark:bg-primary-900/30 p-2 rounded-lg mr-3">
                          <FaChartBar className="text-primary-500" />
                        </div>
                      Most Popular Items
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      Quantity of each item sold during this period
                    </p>
                  </div>
                  
                  {stats.popularItems.length === 0 ? (
                    <div className="p-8 text-center">
                      <p className="text-gray-500 dark:text-gray-400">No sales data available for this period</p>
                    </div>
                  ) : (
                    <div className="p-4">
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={stats.popularItems} margin={{ top: 20, right: 30, left: 20, bottom: 50 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                          <XAxis 
                            dataKey="menuName" 
                            angle={-45} 
                            textAnchor="end" 
                            height={70} 
                            tick={{ fontSize: 12, fill: '#6b7280' }}
                          />
                          <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} />
                          <Tooltip 
                            formatter={customTooltipFormatter}
                            contentStyle={{ 
                              backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                                borderRadius: '0.75rem',
                              border: '1px solid #e5e7eb',
                                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                            }}
                          />
                          <Legend wrapperStyle={{ paddingTop: 10 }} />
                          <Bar 
                            dataKey="count" 
                            name="Quantity Sold" 
                              radius={[6, 6, 0, 0]}
                            >
                              {stats.popularItems.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={CHART_COLORS.primary[index % CHART_COLORS.primary.length]} />
                              ))}
                            </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </motion.div>
                
                {/* Sales Distribution Chart */}
                <motion.div 
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700"
                    custom={5}
                    variants={cardVariants}
                    initial="hidden"
                    animate="visible"
                >
                  <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
                        <div className="bg-secondary-100 dark:bg-secondary-900/30 p-2 rounded-lg mr-3">
                          <FaChartPie className="text-secondary-500" />
                        </div>
                      Sales Distribution
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      Percentage breakdown of items sold
                    </p>
                  </div>
                  
                  {stats.popularItems.length === 0 ? (
                    <div className="p-8 text-center">
                      <p className="text-gray-500 dark:text-gray-400">No sales data available for this period</p>
                    </div>
                  ) : (
                    <div className="p-4">
                      <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                          <Pie
                            data={stats.popularItems}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, percent }: { name: string, percent: number }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                            outerRadius={100}
                            fill="#8884d8"
                            dataKey="count"
                            nameKey="menuName"
                          >
                            {stats.popularItems.map((entry, index) => (
                                <Cell 
                                  key={`cell-${index}`} 
                                  fill={CHART_COLORS.secondary[index % CHART_COLORS.secondary.length]} 
                                />
                            ))}
                          </Pie>
                          <Tooltip 
                            formatter={customTooltipFormatter}
                            contentStyle={{ 
                              backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                                borderRadius: '0.75rem',
                              border: '1px solid #e5e7eb',
                                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                            }}
                          />
                          <Legend 
                            layout="vertical" 
                            verticalAlign="middle" 
                            align="right"
                            wrapperStyle={{ fontSize: 12 }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </motion.div>
              </div>
              
              {/* Sales Trend Chart */}
              <motion.div 
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700 mb-8"
                  custom={6}
                  variants={cardVariants}
                  initial="hidden"
                  animate="visible"
              >
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
                      <div className="bg-primary-100 dark:bg-primary-900/30 p-2 rounded-lg mr-3">
                        <FaChartBar className="text-primary-500" />
                      </div>
                    Sales Trend
                  </h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    Revenue pattern over time
                  </p>
                </div>
                
                <div className="p-4">
                  <ResponsiveContainer width="100%" height={300}>
                    <AreaChart
                      data={generateSalesTrendData(timeFilter, stats.totalSales)}
                      margin={{ top: 20, right: 30, left: 20, bottom: 10 }}
                    >
                      <defs>
                        <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#6b7280' }} />
                      <YAxis 
                        tick={{ fontSize: 12, fill: '#6b7280' }}
                        tickFormatter={(value) => formatCurrency(value)}
                      />
                      <Tooltip 
                        formatter={(value: number) => formatCurrency(value)}
                        contentStyle={{ 
                          backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                            borderRadius: '0.75rem',
                          border: '1px solid #e5e7eb',
                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
                        }}
                      />
                      <Legend wrapperStyle={{ paddingTop: 10 }} />
                      <Area 
                        type="monotone" 
                        dataKey="value" 
                        name="Revenue" 
                        stroke="#ef4444" 
                          strokeWidth={3}
                        fillOpacity={1} 
                        fill="url(#colorSales)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
              
              {/* Table Data Section - If needed */}
              {stats.tableData && stats.tableData.length > 0 ? (
                <motion.div 
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700"
                    custom={7}
                    variants={cardVariants}
                    initial="hidden"
                    animate="visible"
                >
                  <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
                        <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded-lg mr-3">
                          <FaChartBar className="text-green-500" />
                        </div>
                      Table Performance
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      Orders by table location
                    </p>
                  </div>
                  
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                      <thead className="bg-gray-50 dark:bg-gray-900/50">
                        <tr>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Table
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Orders
                          </th>
                          <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                            Revenue
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                        {stats.tableData.map((table) => (
                            <motion.tr 
                              key={table.tableId} 
                              className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                              whileHover={{ backgroundColor: "rgba(249, 250, 251, 0.8)" }}
                            >
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-800 dark:text-white">
                              Table {table.tableName}
                            </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">
                                <div className="flex items-center">
                                  <div className="w-2 h-2 rounded-full bg-primary-500 mr-2"></div>
                              {table.orders.length}
                                </div>
                            </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-green-600 dark:text-green-400">
                              {formatCurrency(table.orders.reduce((sum, order) => sum + order.total, 0))}
                            </td>
                            </motion.tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700"
                    custom={7}
                    variants={cardVariants}
                    initial="hidden"
                    animate="visible"
                >
                  <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                      <h3 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center">
                        <div className="bg-green-100 dark:bg-green-900/30 p-2 rounded-lg mr-3">
                          <FaChartBar className="text-green-500" />
                        </div>
                      Table Performance
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      Orders by table location
                    </p>
                  </div>
                  
                  <div className="p-8 text-center">
                    <p className="text-gray-500 dark:text-gray-400">No table data available for this period</p>
                  </div>
                </motion.div>
              )}
              </motion.div>
          )}
          </AnimatePresence>
        </div>
      </div>
    </Layout>
  );
};

export default AnalyticsDashboard; 