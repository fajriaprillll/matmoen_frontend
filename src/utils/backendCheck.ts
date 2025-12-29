import api from '../api/axios';

export const checkBackendConnection = async (): Promise<{
  isConnected: boolean;
  error?: string;
  message: string;
}> => {
  try {
    // Try a simple GET request to check if backend is available
    // You can adjust this endpoint based on what your backend provides
    const response = await api.get('/health', { timeout: 5000 });
    
    return {
      isConnected: true,
      message: 'Backend server is connected and running'
    };
  } catch (error: any) {
    let errorMessage = 'Unknown connection error';
    
    if (error.code === 'ECONNREFUSED') {
      errorMessage = 'Backend server is not running. Please start the backend server on http://localhost:3000';
    } else if (error.response?.status === 404) {
      errorMessage = 'Backend server is running but /health endpoint not found. Server may be working.';
    } else if (error.response?.status >= 500) {
      errorMessage = 'Backend server is running but has internal errors';
    } else if (error.message?.includes('timeout')) {
      errorMessage = 'Backend server is not responding (timeout)';
    } else if (error.message?.includes('Network Error')) {
      errorMessage = 'Network error - cannot reach backend server';
    } else {
      errorMessage = error.message || 'Connection failed';
    }
    
    return {
      isConnected: false,
      error: error.message,
      message: errorMessage
    };
  }
};

export const testBackendEndpoints = async () => {
  const results = {
    health: false,
    menu: false,
    tables: false,
    orders: false
  };
  
  try {
    // Test menu endpoint
    await api.get('/menu', { timeout: 3000 });
    results.menu = true;
  } catch (e) {
    console.log('Menu endpoint not available:', e);
  }
  
  try {
    // Test tables endpoint  
    await api.get('/tables', { timeout: 3000 });
    results.tables = true;
  } catch (e) {
    console.log('Tables endpoint not available:', e);
  }
  
  try {
    // Test orders endpoint (GET)
    await api.get('/orders', { timeout: 3000 });
    results.orders = true;
  } catch (e) {
    console.log('Orders endpoint not available:', e);
  }
  
  return results;
};
