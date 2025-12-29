// src/utils/apiService.ts
// API service with language parameter support

import { detectLanguage } from './i18n';

class ApiService {
  constructor() {
    this.baseURL = 'http://localhost:3000/api';
    this.currentLanguage = detectLanguage();
  }

  // Update language preference
  setLanguage(language: string) {
    this.currentLanguage = language;
    localStorage.setItem('preferredLanguage', language);
    window.currentLanguage = language; // Global reference for easy access
  }

  // Update current language from window or localStorage
  updateLanguageFromStorage() {
    const savedLang = localStorage.getItem('preferredLanguage');
    if (savedLang && ['id', 'en'].includes(savedLang)) {
      this.currentLanguage = savedLang;
      window.currentLanguage = savedLang;
    }
  }

  // Helper untuk get current language
  getLanguageParam() {
    // Always use current language preference
    this.updateLanguageFromStorage();
    return this.currentLanguage !== 'id' ? `?lang=${this.currentLanguage}` : '';
  }

  // Generic API call dengan language support
  async apiCall(endpoint: string, options: RequestInit = {}) {
    // Update language from storage before each call
    this.updateLanguageFromStorage();
    
    const url = `${this.baseURL}${endpoint}`;
    const langParam = this.getLanguageParam();
    const fullUrl = `${url}${langParam}`;

    console.log(`🌐 API Call (${this.currentLanguage}): ${fullUrl}`);

    const defaultOptions: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        'Accept-Language': this.currentLanguage,
        ...options.headers
      }
    };

    const mergedOptions = { ...defaultOptions, ...options };
    
    try {
      const response = await fetch(fullUrl, mergedOptions);
      
      // Check if response is ok
      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }
      
      return response;
    } catch (error) {
      console.error(`API Call Error (${this.currentLanguage}):`, error);
      throw error;
    }
  }

  // Location Validation dengan Language Support
  async validateLocation(locationData: {
    latitude: number;
    longitude: number;
    accuracy?: number;
    tableId?: number;
  }) {
    try {
      // Update language before making call
      this.updateLanguageFromStorage();
      
      const formData = new FormData();
      formData.append('latitude', locationData.latitude.toString());
      formData.append('longitude', locationData.longitude.toString());
      formData.append('accuracy', locationData.accuracy?.toString() || '');
      
      if (locationData.tableId) {
        formData.append('locationData.tableId', locationData.tableId.toString());
      }

      const languageParam = this.getLanguageParam();
      const fullUrl = `${this.baseURL}/location/validate${languageParam}`;
      
      console.log(`🌐 Location validation (${this.currentLanguage}): ${fullUrl}`);

      const response = await fetch(fullUrl, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept-Language': this.currentLanguage
        }
      });

      const result = await response.json();
      
      // Log untuk debugging
      console.log(`🌐 Location validation result (${this.currentLanguage}):`, {
        success: result.success,
        message: result.message,
        language: this.currentLanguage,
        content: result.content
      });

      return result;
    } catch (error) {
      console.error(`Location validation error (${this.currentLanguage}):`, error);
      throw error;
    }
  }

  // Order Management dengan Language Support
  async getAllOrders(searchParams: Record<string, any> = {}) {
    try {
      this.updateLanguageFromStorage();
      
      const query = new URLSearchParams({
        ...searchParams,
        lang: this.currentLanguage
      });

      const endpoint = `/orders/all?${query}`;
      const response = await this.apiCall(endpoint, {
        method: 'GET',
        cache: 'no-store'
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error(`Order fetch error (${this.currentLanguage}):`, error);
      throw error;
    }
  }

  // Menu API dengan Language Support
  async getMenus() {
    try {
      this.updateLanguageFromStorage();
      
      const response = await this.apiCall('/menus/', {
        method: 'GET',
        cache: 'no-store'
      });

      const result = await response.json();
      
      console.log(`🌐 Menus fetched (${this.currentLanguage}):`, result);
      return result;
    } catch (error) {
      console.error(`Menu fetch error (${this.currentLanguage}):`, error);
      throw error;
    }
  }

  // Table API dengan Language Support
  async getTableById(tableId: number) {
    try {
      this.updateLanguageFromStorage();
      
      const response = await this.apiCall(`/tables/${tableId}`, {
        method: 'GET'
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error(`Table fetch error (${this.currentLanguage}):`, error);
      throw error;
    }
  }

  // Create Order dengan Language Support
  async createOrder(orderData: any) {
    try {
      this.updateLanguageFromStorage();
      
      const response = await this.apiCall('/orders', {
        method: 'POST',
        body: JSON.stringify({
          ...orderData,
          language: this.currentLanguage // Include language in request body if backend supports it
        })
      });

      const result = await response.json();
      
      console.log(`🌐 Order created (${this.currentLanguage}):`, result);
      return result;
    } catch (error) {
      console.error(`Order creation error (${this.currentLanguage}):`, error);
      throw error;
    }
  }

  // Payment Status Check dengan Language Support
  async checkPaymentStatus(orderId: string) {
    try {
      this.updateLanguageFromStorage();
      
      const response = await this.apiCall(`/payment/status/${orderId}`, {
        method: 'GET'
      });

      const result = await response.json();
      return result;
    } catch (error) {
      console.error(`Payment status check error (${this.currentLanguage}):`, error);
      throw error;
    }
  }
}

// Create singleton instance
const apiService = new ApiService();

export default apiService;
