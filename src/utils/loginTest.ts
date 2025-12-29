// Test file untuk debugging login issues
import { api } from '../api';

export const testLogin = async (username: string = 'aprill', password: string = 'password') => {
  console.log('=== LOGIN TEST STARTED ===');
  console.log('Testing with credentials:', { username, password: '***' });
  
  try {
    // Test API connection first
    console.log('1. Testing API connection...');
    console.log('API Base URL:', api.defaults.baseURL);
    
    // Test login endpoint
    console.log('2. Attempting login...');
    const loginResponse = await api.post('/auth/login', {
      username,
      password
    });
    
    console.log('3. Login response:', {
      status: loginResponse.status,
      data: loginResponse.data
    });
    
    if (loginResponse.status === 200 && loginResponse.data.token) {
      console.log('✅ Login successful!');
      console.log('Token received:', loginResponse.data.token.substring(0, 20) + '...');
      
      // Test token validation
      console.log('4. Testing token validation...');
      localStorage.setItem('authToken', loginResponse.data.token);
      
      const meResponse = await api.get('/auth/me');
      console.log('Me response:', {
        status: meResponse.status,
        data: meResponse.data
      });
      
      if (meResponse.status === 200) {
        console.log('✅ Token validation successful!');
        return {
          success: true,
          token: loginResponse.data.token,
          user: meResponse.data
        };
      }
    }
    
    console.log('❌ Login failed - unexpected response');
    return { success: false, error: 'Unexpected response' };
    
  } catch (error: any) {
    console.error('❌ Login test failed:', error);
    console.error('Error details:', {
      message: error.message,
      status: error.response?.status,
      data: error.response?.data
    });
    
    return { 
      success: false, 
      error: error.message,
      details: error.response?.data 
    };
  }
};

// Export untuk digunakan di console browser
(window as any).testLogin = testLogin;

console.log('Login test utility loaded. Use testLogin() in console to test.');
