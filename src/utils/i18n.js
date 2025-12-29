// src/utils/i18n.js
// Internationalization helper for frontend

import { useState, useEffect } from 'react';
import translations from './translations.js';

// Language constants
const SUPPORTED_LANGUAGES = ['id', 'en'];
const DEFAULT_LANGUAGE = 'id';

// Global language state untuk auto-refresh semua komponen
let globalLanguageState = DEFAULT_LANGUAGE; // Initialize with default first
const languageListeners = new Set();

// Language detection
const detectLanguage = () => {
  // 1. Check localStorage preference
  const savedLang = localStorage.getItem('preferredLanguage');
  if (savedLang && SUPPORTED_LANGUAGES.includes(savedLang)) {
    return savedLang;
  }
  
  // 2. Check browser language
  const browserLang = navigator.language.split('-')[0];
  if (SUPPORTED_LANGUAGES.includes(browserLang)) {
    return browserLang;
  }
  
  // 3. Default ke Indonesian
  return DEFAULT_LANGUAGE;
};

// Translation function
const translate = (key, lang = null, params = {}) => {
  const language = lang || detectLanguage();
  
  const keys = key.split('.');
  let translation = translations[language];
  
  // Navigate through nested keys
  for (const k of keys) {
    translation = translation?.[k];
  }
  
  // Return key if translation not found
  if (typeof translation !== 'string') {
    console.warn(`Translation missing for key: ${key} in language: ${language}`);
    return key;
  }
  
  // Replace parameters in translation string
  let result = translation;
  for (const [paramKey, paramValue] of Object.entries(params)) {
    result = result.replace(`{${paramKey}}`, String(paramValue));
  }
  
  return result;
};

// Initialize global state sekarang setelah detectLanguage sudah didefinisikan
globalLanguageState = detectLanguage();

// Hook untuk React
const useTranslation = () => {
  const [language, setLanguage] = useState(globalLanguageState);
  
  useEffect(() => {
    const updateLanguage = () => {
      setLanguage(globalLanguageState);
    };
    
    languageListeners.add(updateLanguage);
    
    return () => {
      languageListeners.delete(updateLanguage);
    };
  }, []);
  
  const changeLanguage = (newLang) => {
    if (SUPPORTED_LANGUAGES.includes(newLang)) {
      globalLanguageState = newLang;
      localStorage.setItem('preferredLanguage', newLang);
      
      // Update API language preference
      window.currentLanguage = newLang;
      
      // Trigger semua listeners untuk update language
      languageListeners.forEach(listener => listener());
      
      console.log(`🌐 Language changed globally to: ${newLang}`);
    }
  };
  
  const t = (key, params) => translate(key, language, params);
  
  return { t, language, changeLanguage, supportedLanguages: SUPPORTED_LANGUAGES };
};

// Helper functions
const getTranslationsForNamespace = (namespace, language = detectLanguage()) => {
  return translations[language]?.[namespace] || {};
};

const getAllTranslationsForKey = (key) => {
  const result = {};
  for (const lang of SUPPORTED_LANGUAGES) {
    result[lang] = translate(key, lang);
  }
  return result;
};

export {
  translate,
  useTranslation,
  detectLanguage,
  getTranslationsForNamespace,
  getAllTranslationsForKey,
  SUPPORTED_LANGUAGES,
  DEFAULT_LANGUAGE
};

export default translate;
