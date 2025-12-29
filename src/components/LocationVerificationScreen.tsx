import React, { useState, useEffect } from 'react';
import { LocationVerification } from '../utils/locationHelpers';
import { useTranslation } from '../utils/i18n';
import { motion } from 'framer-motion';

interface LocationVerificationScreenProps {
  onSuccess: (locationData: any) => void;
  onError: (error: Error) => void;
  showSkip?: boolean;
  tableId?: number | null;
}

const LocationVerificationScreen: React.FC<LocationVerificationScreenProps> = ({ 
  onSuccess, 
  onError, 
  showSkip = false,
  tableId = null
}) => {
  const { t } = useTranslation();
  const [status, setStatus] = useState<'loading' | 'requesting' | 'validating' | 'success' | 'error'>('loading');
  const [step, setStep] = useState(1);
  const [error, setError] = useState<Error | null>(null);
  const [locationData, setLocationData] = useState<any>(null);
  const [progress, setProgress] = useState(0);
  
  const locationVerifier = new LocationVerification();

  useEffect(() => {
    startLocationVerification();
  }, []);

  const startLocationVerification = async () => {
    try {
      setStatus('loading');
      setProgress(10);
      setError(null);
      
      // Step 1: Load restaurant config
      setStep(1);
      await locationVerifier.loadRestaurantConfig();
      setProgress(30);
      
      // Step 2: Check cached location
      setStep(2);
      const cachedLocation = locationVerifier.getCachedLocation();
      if (cachedLocation) {
        console.log('Using cached location:', cachedLocation);
        setLocationData(cachedLocation);
        setStatus('success');
        setProgress(100);
        setTimeout(() => onSuccess(cachedLocation), 500);
        return;
      }
      setProgress(50);
      
      // Step 3: Request user location
      setStatus('requesting');
      setStep(3);
      const userLocation = await locationVerifier.getUserLocation({
        enableHighAccuracy: true,
        timeout: 15000
      });
      setProgress(70);
      
      // Step 4: Validate location
      setStatus('validating');
      setStep(4);
      const validationResult = await locationVerifier.validateLocation(userLocation, tableId);
      setProgress(90);
      
      // Success!
      setLocationData({
        ...userLocation,
        ...validationResult,
        verifiedAt: Date.now()
      });
      
      // Cache valid location
      locationVerifier.cacheUserLocation({
        ...userLocation,
        ...validationResult,
        verifiedAt: Date.now()
      });
      
      setStatus('success');
      setProgress(100);
      
      // Panggil callback setelah delay kecil
      setTimeout(() => onSuccess({
        ...userLocation,
        ...validationResult
      }), 1000);
      
    } catch (error) {
      console.error('Location verification failed:', error);
      setError(error as Error);
      setStatus('error');
    }
  };

  const handleRetry = () => {
    locationVerifier.clearCachedLocation();
    startLocationVerification();
  };

  const handleSkip = () => {
    if (showSkip && onError) {
      onError(new Error('Location verification skipped by user'));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600 p-4">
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
          <div className="mb-4">
            <motion.div 
              className="text-6xl mb-4"
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 1, repeat: Infinity, repeatDelay: 2 }}
            >
              📍
            </motion.div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">{t('location.verification')}</h1>
            <p className="text-gray-600 text-sm">{t('location.allowLocationAccess')}</p>
          </div>
        </motion.div>

        {/* Progress */}
        <motion.div 
          className="mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <div className="w-full bg-gray-200 rounded-full h-3 mb-3">
            <motion.div 
              className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            ></motion.div>
          </div>
          <div className="text-blue-600 font-semibold text-sm">
            {status === 'loading' && t('location.configurationLoading')}
            {status === 'requesting' && t('location.retrievingLocation')}
            {status === 'validating' && t('location.validatingLocation')}
            {status === 'success' && t('location.verificationSuccess')}
            {status === 'error' && t('location.verificationFailed')}
          </div>
        </motion.div>

        {/* Step indicators */}
        <motion.div 
          className="flex justify-between mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          {[1, 2, 3, 4].map((stepNumber) => (
            <motion.div 
              key={stepNumber}
              className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                step >= stepNumber 
                  ? 'bg-blue-500 text-white shadow-lg' 
                  : 'bg-gray-200 text-gray-500'
              }`}
              animate={step >= stepNumber ? { scale: [1, 1.1, 1] } : {}}
              transition={{ duration: 0.3 }}
            >
              {stepNumber}
            </motion.div>
          ))}
        </motion.div>

        {/* Success state */}
        {status === 'success' && locationData && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="text-green-600"
          >
            <div className="text-5xl mb-4">✅</div>
            <h3 className="text-lg font-bold mb-3">{t('location.locationVerified')}</h3>
            <div className="bg-green-50 p-4 rounded-lg mb-4 text-left">
              <p className="text-sm mb-1"><strong>{t('location.currentDistance')}:</strong> {Math.round(locationData.distance)}m</p>
              <p className="text-sm mb-1"><strong>{t('location.maximumDistance')}:</strong> {locationData.maxDistance}m</p>
              <p className="text-sm"><strong>{t('location.accuracy')}:</strong> {Math.round(locationData.accuracy)}m</p>
            </div>
            <p className="text-sm text-green-600 font-semibold">{t('success.locationVerified')}</p>
          </motion.div>
        )}

        {/* Error state */}
        {status === 'error' && error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="text-red-600"
          >
            <div className="text-5xl mb-4">❌</div>
            <h3 className="text-lg font-bold mb-3">{t('location.verificationFailed')}</h3>
            <p className="text-sm text-gray-700 mb-4">{error.message}</p>
            
            {/* Specific error handling */}
            {(error as any).code === 'LOCATION_OUT_OF_RANGE' && (error as any).data && (
              <div className="bg-yellow-50 p-4 rounded-lg mb-4 text-left">
                <p className="text-sm mb-1"><strong>{t('location.currentDistance')}:</strong> {Math.round((error as any).data.distance)}m</p>
                <p className="text-sm mb-1"><strong>{t('location.maximumDistance')}:</strong> {(error as any).data.maxDistance}m</p>
                <p className="text-sm text-yellow-700 font-semibold">📍 {t('location.pleaseMoveCloser')}</p>
              </div>
            )}
            
            <div className="space-y-2">
              <motion.button 
                onClick={handleRetry}
                className="w-full bg-blue-500 text-white py-2 px-4 rounded-lg font-semibold hover:bg-blue-600 transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                🔄 {t('general.retry')}
              </motion.button>
              
              <motion.button 
                onClick={() => window.open('https://maps.google.com', '_blank')}
                className="w-full bg-green-500 text-white py-2 px-4 rounded-lg font-semibold hover:bg-green-600 transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                📱 Google Maps
              </motion.button>
              
              {showSkip && (
                <motion.button 
                  onClick={handleSkip}
                  className="w-full bg-gray-500 text-white py-2 px-4 rounded-lg font-semibold hover:bg-gray-600 transition-colors"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  ⏭️ Skip
                </motion.button>
              )}
            </div>
            
            <div className="mt-6 bg-gray-50 p-4 rounded-lg text-left">
              <h4 className="text-sm font-bold text-gray-800 mb-2">💡 {t('location.locationHelpTitle')}:</h4>
              <ul className="text-xs text-gray-600 space-y-1">
                <li>• {t('location.locationHelpContent')}</li>
              </ul>
            </div>
          </motion.div>
        )}

        {/* Loading animation */}
        {(status === 'loading' || status === 'requesting' || status === 'validating') && (
          <motion.div 
            className="text-blue-500"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-sm font-semibold">{t('location.pleaseWait')}</p>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
};

export default LocationVerificationScreen;
