// src/components/LanguageSwitcher.tsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from '../utils/i18n';

interface LanguageSwitcherProps {
  className?: string;
  variant?: 'default' | 'floating' | 'inline';
  showLabels?: boolean;
}

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ 
  className = '', 
  variant = 'default',
  showLabels = true
}) => {
  const { language, changeLanguage } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const languageOptions = [
    { code: 'id', name: 'Indonesia', flag: '🇮🇩' },
    { code: 'en', name: 'English', flag: '🇺🇸' }
  ];

  const currentLang = languageOptions.find(lang => lang.code === language) || languageOptions[0];

  const handleLanguageChange = (newLang: string) => {
    changeLanguage(newLang);
    setIsOpen(false);
    console.log(`🌐 Language switched to: ${newLang}`);
  };

  // Floating dropdown (untuk customer page)
  if (variant === 'floating') {
    return (
      <div className={`fixed top-16 left-3 sm:top-4 sm:right-4 sm:left-auto z-[100] ${className}`}>
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="relative"
        >
          {/* Globe Button */}
          <motion.button
            onClick={() => setIsOpen(!isOpen)}
            className={`
              w-8 h-8 sm:w-10 sm:h-10 rounded-full shadow-lg border flex items-center justify-center text-sm sm:text-lg transition-all duration-300
              ${isOpen 
                ? 'bg-blue-500 text-white border-blue-400 shadow-xl' 
                : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50 hover:shadow-xl'
              }
            `}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            title="Select Language"
          >
            🌐
          </motion.button>

          {/* Dropdown Menu */}
          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="absolute top-10 sm:top-12 right-0 sm:right-0 left-0 sm:left-auto bg-white rounded-lg shadow-xl border border-gray-200 py-2 min-w-[140px] sm:min-w-[160px]"
              >
                {languageOptions.map((option) => (
                  <button
                    key={option.code}
                    onClick={() => handleLanguageChange(option.code)}
                    className={`
                      w-full px-4 py-3 text-left flex items-center gap-3 transition-all duration-200
                      ${currentLang.code === option.code
                        ? 'bg-blue-50 text-blue-700 font-semibold' 
                        : 'text-gray-700 hover:bg-gray-50'
                      }
                    `}
                  >
                    <span className="text-lg">{option.flag}</span>
                    <span className="text-sm">{option.name}</span>
                    {currentLang.code === option.code && (
                      <span className="ml-auto text-blue-500">✓</span>
                    )}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    );
  }

  // Inline variant (untuk admin pages)
  if (variant === 'inline') {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <span className="text-sm text-gray-600 font-medium">Language:</span>
        <motion.button
          onClick={() => setIsOpen(!isOpen)}
          className={`
            px-3 py-2 rounded-lg border flex items-center gap-2 transition-all duration-200
            ${isOpen 
              ? 'bg-blue-50 border-blue-300 text-blue-700' 
              : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50'
            }
          `}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <span>{currentLang.flag}</span>
          <span className="text-sm font-medium">{currentLang.name}</span>
          <span className="text-gray-400">
            {isOpen ? '▲' : '▼'}
          </span>
        </motion.button>
        
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-full mt-2 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50"
            >
              {languageOptions.map((option) => (
                <button
                  key={option.code}
                  onClick={() => handleLanguageChange(option.code)}
                  className={`
                    w-full px-4 py-2 text-left flex items-center gap-3 transition-all duration-200
                    ${currentLang.code === option.code
                      ? 'bg-blue-50 text-blue-700 font-semibold' 
                      : 'text-gray-700 hover:bg-gray-50'
                    }
                  `}
                >
                  <span>{option.flag}</span>
                  <span className="text-sm">{option.name}</span>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Default variant - simple toggle
  return (
    <div className={`inline-flex items-center gap-2 ${className}`}>
      {languageOptions.map((option) => (
        <motion.button
          key={option.code}
          onClick={() => handleLanguageChange(option.code)}
          className={`
            px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2
            ${language === option.code 
              ? 'bg-blue-500 text-white' 
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }
          `}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <span>{option.flag}</span>
          {showLabels && <span>{option.code.toUpperCase()}</span>}
        </motion.button>
      ))}
    </div>
  );
};

export default LanguageSwitcher;