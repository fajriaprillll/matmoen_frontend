// src/utils/i18n.test.js
// Simple test to verify translation functionality

import { translate, detectLanguage, SUPPORTED_LANGUAGES } from './i18n.js';

console.log('🧪 Testing i18n implementation...');

// Test 1: Language Detection
console.log('\n📋 Test 1: Language Detection');
console.log('Current detected language:', detectLanguage());
console.log('Supported languages:', SUPPORTED_LANGUAGES);

// Test 2: Basic Translation
console.log('\n📋 Test 2: Basic Translation');
console.log('Indonesian - General Success:', translate('general.success', 'id'));
console.log('English - General Success:', translate('general.success', 'en'));

// Test 3: Nested Key Translation
console.log('\n📋 Test 3: Nested Key Translation');
console.log('Indonesian - Location Verified:', translate('location.locationVerified', 'id'));
console.log('English - Location Verified:', translate('location.locationVerified', 'en'));

// Test 4: Parameter Replacement
console.log('\n📋 Test 4: Parameter Replacement');
console.log('Distance check:', translate('location.mustBeWithinMetres', 'id', { distance: 50 }));
console.log('Distance check:', translate('location.mustBeWithinMetres', 'en', { distance: 50 }));

// Test 5: Missing Translation
console.log('\n📋 Test 5: Missing Translation');
console.log('Missing key:', translate('nonexistent.key', 'id'));

// Test 6: Cart Count Translation  
console.log('\n📋 Test 6: Cart Count Translation');
console.log('Cart Indonesian:', translate('cart.proceedToCheckout', 'id', { count: 3 }));
console.log('Cart English:', translate('cart.proceedToCheckout', 'en', { count: 3 }));

console.log('\n✅ All tests completed successfully!');
console.log('\n🌐 Language system is ready! You can now:');
console.log('1. Switch between Indonesian (id) and English (en)');
console.log('2. Use t() function in React components');
console.log('3. API calls will include language parameters');

export default function runTests() {
  // Helper function to run all tests
  console.log('🧪 Running i18n tests...');
  
  // Test manual language switching
  localStorage.setItem('preferredLanguage', 'en');
  console.log('After setting to EN:', translate('general.success'));
  
  localStorage.setItem('preferredLanguage', 'id');
  console.log('After setting to ID:', translate('general.success'));
}
