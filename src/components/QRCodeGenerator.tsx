import React, { useState, useEffect } from 'react';
import QRCode from 'react-qr-code';
import Button from './Button';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPrint, FaDownload, FaQrcode, FaLink, FaCopy, FaCheck } from 'react-icons/fa';

interface QRCodeGeneratorProps {
  tableId: number;
  tableName: string;
}

const QRCodeGenerator: React.FC<QRCodeGeneratorProps> = ({ tableId, tableName }) => {
  const [baseUrl, setBaseUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  
  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      const base = `${url.protocol}//${url.host}`;
      setBaseUrl(base);
    } catch (err) {
      setError('Error generating QR code URL');
      console.error('Error setting base URL:', err);
    }
  }, []);

  const qrCodeUrl = `${baseUrl}/order?table=${tableId}`;
  
  const handlePrint = () => {
    setIsLoading(true);
    setError(null);

    try {
      const printWindow = window.open('', '_blank');
      if (!printWindow) {
        throw new Error('Unable to open print window');
      }

      const printContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <title>QR Code - Table ${tableName}</title>
            <style>
              body {
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                margin: 0;
                padding: 20px;
                background: white;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                min-height: 100vh;
              }
              .qr-container {
                text-align: center;
                background: white;
                padding: 2rem;
                border-radius: 12px;
                box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                max-width: 400px;
              }
              .logo {
                font-weight: bold;
                font-size: 1.5rem;
                color: #ef4444;
                margin-bottom: 0.5rem;
              }
              .subtitle {
                color: #666;
                margin-bottom: 1.5rem;
              }
              .qr-code {
                border: 2px solid #e5e7eb;
                border-radius: 8px;
                padding: 1rem;
                background: white;
                margin: 1rem 0;
                display: inline-block;
              }
              .table-info {
                margin: 1rem 0;
                padding: 1rem;
                background: #f9fafb;
                border-radius: 8px;
              }
              .url {
                word-break: break-all;
                color: #666;
                font-size: 0.875rem;
                margin-top: 0.5rem;
              }
              @media print {
                body { margin: 0; }
                .no-print { display: none; }
              }
            </style>
          </head>
          <body>
            <div class="qr-container">
              <div class="logo">Kedai Matmoen</div>
              <div class="subtitle">Restaurant QR Code</div>
              
              <div class="qr-code">
                ${document.querySelector('[data-testid="qr-code"]')?.innerHTML || '<div>QR Code generated in browser</div>'}
              </div>
              
              <div class="table-info">
                <div><strong>Table: ${tableName}</strong></div>
                <div class="url">${qrCodeUrl}</div>
              </div>
              
              <div style="margin-top: 1rem; color: #666; font-size: 0.875rem;">
                Scan with your smartphone to order food
              </div>
            </div>
          </body>
        </html>
      `;

      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.focus();

      setTimeout(() => {
        printWindow.print();
        setIsLoading(false);
        setShowSuccess('QR Code printed successfully!');
        setTimeout(() => setShowSuccess(null), 3000);
      }, 100);
    } catch (err) {
      setIsLoading(false);
      setError('Failed to print QR code');
      console.error('Print error:', err);
    }
  };

  const handleDownload = () => {
    const svgElement = document.querySelector('[data-testid="qr-code"] svg');
    if (!svgElement) {
      setError('QR Code element not found');
      return;
    }

    try {
      const svgData = new XMLSerializer().serializeToString(svgElement);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      const img = new Image();

      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx?.drawImage(img, 0, 0);

        canvas.toBlob((blob) => {
          if (!blob) return;
          
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.download = `qr-code-table-${tableName}.png`;
          link.href = url;
          link.click();
          URL.revokeObjectURL(url);
          
          setShowSuccess('QR Code downloaded successfully!');
          setTimeout(() => setShowSuccess(null), 3000);
        });
      };

      img.src = `data:image/svg+xml;base64,${btoa(svgData)}`;
    } catch (err) {
      setError('Failed to download QR code');
      console.error('Download error:', err);
    }
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(qrCodeUrl).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }).catch(() => {
      setError('Failed to copy URL');
    });
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.5,
        staggerChildren: 0.1,
        ease: "easeOut"
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 100,
        damping: 15
      }
    }
  };

  const qrVariants = {
    hidden: { scale: 0.8, rotate: 180 },
    visible: {
      scale: 1,
      rotate: 0,
      transition: {
        type: "spring",
        stiffness: 300,
        damping: 20,
        delay: 0.2
      }
    }
  };

  const buttonVariants = {
    hover: { 
      scale: 1.05,
      boxShadow: "0 10px 25px -5px rgba(239, 68, 68, 0.4)",
      transition: { duration: 0.2 }
    },
    tap: { scale: 0.95 }
  };

  return (
    <motion.div 
      className="relative w-full max-w-md mx-auto"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Background gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-red-50 via-white to-orange-50 rounded-xl opacity-60"></div>
      
      <div className="relative bg-white backdrop-blur-sm rounded-xl shadow-xl border border-gray-100 p-6 overflow-hidden">
        {/* Decorative pattern */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-red-100 to-orange-100 rounded-full transform translate-x-16 -translate-y-16 opacity-30"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-blue-100 to-purple-100 rounded-full transform -translate-x-12 translate-y-12 opacity-30"></div>

        {/* Header */}
        <motion.div variants={itemVariants} className="text-center mb-4 relative z-10">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ 
              type: "spring",
              stiffness: 300,
              delay: 0.3
            }}
            className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-xl mb-3 shadow-md"
          >
            <FaQrcode className="text-white text-lg" />
          </motion.div>
          
          <motion.h2 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-lg font-bold text-gray-800 mb-1"
          >
            Table {tableName} QR Code
          </motion.h2>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-gray-600 text-xs"
          >
            Scan to order food
          </motion.p>
        </motion.div>

        {/* QR Code */}
        <motion.div
          variants={qrVariants}
          className="flex justify-center mb-4 relative z-10"
        >
          <div className="relative">
            {/* QR Code container with modern styling */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="bg-white p-3 rounded-xl shadow-lg border-2 border-gray-100"
            >
              <QRCode 
                value={qrCodeUrl}
                size={140}
                style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                data-testid="qr-code"
              />
            </motion.div>
            
            {/* Scan animation overlay */}
            <AnimatePresence>
              <motion.div
                className="absolute inset-0 bg-gradient-to-b from-transparent via-red-200 to-transparent opacity-0 rounded-2xl"
                animate={{
                  y: [-200, 200],
                  opacity: [0, 0.3, 0]
                }}
                transition={{
                  duration: 2,
                  repeat: Infinity,
                  repeatDelay: 3,
                  ease: "easeInOut"
                }}
              />
            </AnimatePresence>
          </div>
        </motion.div>

        {/* URL Section */}
        <motion.div variants={itemVariants} className="mb-4 relative z-10">
          <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg p-3 border border-gray-200">
            <div className="flex items-center gap-2 mb-2">
              <FaLink className="text-gray-500 text-sm" />
              <span className="text-xs font-medium text-gray-700">Direct URL</span>
            </div>
            
            <div className="bg-white rounded-md p-2 border border-gray-200 mb-2">
              <code className="text-xs text-gray-600 break-all">{qrCodeUrl}</code>
            </div>
            
            <motion.button
              variants={buttonVariants}
              whileHover="hover"
              whileTap="tap"
              onClick={handleCopyUrl}
              className={`w-full py-2 px-3 rounded-md font-medium text-xs transition-all duration-200 ${
                copied 
                  ? 'bg-green-500 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <div className="flex items-center justify-center gap-1">
                {copied ? (
                  <>
                    <FaLink className="text-green-600 text-xs" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <FaCopy className="text-gray-500 text-xs" />
                    <span>Copy URL</span>
                  </>
                )}
              </div>
            </motion.button>
          </div>
        </motion.div>

        {/* Action Buttons */}
        <motion.div variants={itemVariants} className="flex gap-3 relative z-10">
          <motion.button
            variants={buttonVariants}
            whileHover="hover"
            whileTap="tap"
            onClick={handlePrint}
            disabled={isLoading}
            className="flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white py-3 px-4 rounded-lg font-medium text-xs shadow-md flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FaPrint className="text-white text-sm" />
            <span>{isLoading ? 'Printing...' : 'Print'}</span>
          </motion.button>
          
          <motion.button
            variants={buttonVariants}
            whileHover="hover"
            whileTap="tap"
            onClick={handleDownload}
            className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 text-white py-3 px-4 rounded-lg font-medium text-xs shadow-md flex items-center justify-center gap-2"
          >
            <FaDownload className="text-white text-sm" />
            <span>Download</span>
          </motion.button>
        </motion.div>

        {/* Status Messages */}
        <AnimatePresence>
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg text-sm font-medium"
            >
              {showSuccess}
            </motion.div>
          )}
          
          {error && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-4 right-4 bg-red-500 text-white px-4 py-2 rounded-lg shadow-lg text-sm font-medium"
            >
              {error}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading Overlay */}
        <AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-white bg-opacity-80 backdrop-blur-sm rounded-2xl flex items-center justify-center z-20"
            >
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-8 h-8 border-4 border-red-500 border-t-transparent rounded-full"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default QRCodeGenerator;