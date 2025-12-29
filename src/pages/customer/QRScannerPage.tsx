import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import LocationVerificationScreen from '../../components/LocationVerificationScreen';
import { LocationVerification } from '../../utils/locationHelpers';
import { motion } from 'framer-motion';
import { FaQrcode, FaMapMarkerAlt } from 'react-icons/fa';

const QRScannerPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const sessionKey = searchParams.get('sessionKey');
  const tableId = searchParams.get('tableId');
  
  const [showLocationVerification, setShowLocationVerification] = useState(true);
  const [showQRInstructions, setShowQRInstructions] = useState(false);

  useEffect(() => {
    // If sessionKey and tableId exist, redirect directly to menu
    if (sessionKey && tableId) {
      navigate(`/orders?sessionKey=${sessionKey}&table=${tableId}`);
      return;
    }
    
    // Otherwise, show location verification
    setShowLocationVerification(true);
  }, [sessionKey, tableId, navigate]);

  const checkLocationRequirement = async () => {
    try {
      const locationVerifier = new LocationVerification();
      const isRequired = await locationVerifier.isLocationVerificationRequired();
      
      if (!isRequired) {
        // Skip location verification
        setShowLocationVerification(false);
        setShowQRInstructions(true);
        return;
      }
      
      // Location verification is required
      setShowLocationVerification(true);
      
    } catch (error) {
      console.error('Failed to check location requirement:', error);
      // Default to requiring verification
      setShowLocationVerification(true);
    }
  };

  useEffect(() => {
    checkLocationRequirement();
  }, []);

  const handleLocationSuccess = (locationData: any) => {
    console.log('Location verified for QR scanner:', locationData);
    setShowLocationVerification(false);
    setShowQRInstructions(true);
  };

  const handleLocationError = (error: Error) => {
    console.error('Location verification failed:', error);
    
    // Show error message and allow retry or skip
    alert(`❌ Location verification failed: ${error.message}`);
  };

  if (showLocationVerification) {
    return (
      <LocationVerificationScreen 
        onSuccess={handleLocationSuccess}
        onError={handleLocationError}
        showSkip={true}
      />
    );
  }

  if (showQRInstructions) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center p-4">
        <motion.div 
          className="bg-white rounded-3xl shadow-2xl p-8 max-w-md w-full text-center"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Header */}
          <motion.div 
            className="mb-8"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="text-6xl mb-4">🍜</div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Kedai Matmoen</h1>
            <div className="flex items-center justify-center gap-2 text-green-600 font-semibold">
              <FaMapMarkerAlt size={16} />
              <span>✅ Location vérifiée</span>
            </div>
          </motion.div>

          {/* QR Scan Instructions */}
          <motion.div 
            className="mb-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
          >
            <motion.div 
              className="bg-red-50 border-2 border-red-200 rounded-xl p-6 mb-6"
              whileHover={{ scale: 1.02 }}
            >
              <FaQrcode className="text-6xl text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-bold text-gray-800 mb-3">Scannez le QR Code</h2>
              <p className="text-gray-600 leading-relaxed">
                Pointez votre appareil photo vers le QR code sur votre table pour accéder au menu et passer votre commande.
              </p>
            </motion.div>

            <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4 text-left">
              <h3 className="font-bold text-blue-800 mb-2 flex items-center gap-2">
                <span>💡</span> Instructions:
              </h3>
              <ul className="text-blue-700 text-sm space-y-1">
                <li>• Trouvez le QR code sur votre table</li>
                <li>• Ouvrez l'appareil photo de votre téléphone</li>
                <li>• Pointez vers le QR code jusqu'à ce qu'il soit scanné</li>
                <li>• Cliquez sur la notification qui apparaît</li>
              </ul>
            </div>
          </motion.div>

          {/* Action Buttons */}
          <motion.div 
            className="space-y-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
          >
            <motion.button 
              onClick={() => navigator.mediaDevices && navigator.mediaDevices.getUserMedia({video: true})}
              className="w-full bg-red-500 text-white py-3 px-6 rounded-xl font-bold text-lg hover:bg-red-600 transition-colors"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              📱 Ouvrir l'appareil photo
            </motion.button>

            <motion.button 
              onClick={() => setShowLocationVerification(true)}
              className="w-full bg-gray-100 text-gray-700 py-3 px-6 rounded-xl font-medium hover:bg-gray-200 transition-colors"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              🔄 Revérifier la localisation
            </motion.button>
          </motion.div>

          {/* Footer */}
          <motion.div 
            className="mt-8 text-sm text-gray-500"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <p>
              Une fois le QR code scanné, vous serez dirigé vers notre menu numérique.
            </p>
          </motion.div>
        </motion.div>
      </div>
    );
  }

  return null;
};

export default QRScannerPage;
