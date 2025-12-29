import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import type { Menu } from '../types';
import Button from './Button';
import { FaClipboardCheck, FaImage } from 'react-icons/fa';
import { motion } from 'framer-motion';
import { useAlert } from '../contexts/AlertContext';
import { useTranslation } from '../utils/i18n';

interface MenuFormProps {
  initialData?: Menu;
  onSubmit: (data: any) => void;
  onCancel: () => void;
  isSubmitting: boolean;
  error?: string | null;
}

const MenuForm: React.FC<MenuFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
  isSubmitting,
  error,
}) => {
  const { t } = useTranslation();
  const { register, handleSubmit, formState: { errors }, reset, setValue } = useForm<Menu>({
    defaultValues: initialData || {
      name: '',
      price: 0,
      description: '',
      category: '',
      imageUrl: '',
      status: 'AVAILABLE'
    }
  });

  const { showAlert } = useAlert();
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const isEditing = !!initialData;

  // Set form values if initialData is provided
  useEffect(() => {
    if (initialData) {
      reset(initialData);
      if (initialData.imageUrl) {
        // For existing images, display the preview
        setPreviewUrl(initialData.imageUrl);
      }
    }
  }, [initialData, reset]);

  // Clean up object URLs to prevent memory leaks
  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // Handle image upload preview
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type and size
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      showAlert('Please select a valid image file (JPEG, PNG, GIF, WEBP)', {
        type: 'warning',
        title: 'Invalid File Type'
      });
      return;
    }

    // Limit file size to 5MB
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      showAlert('Image file size must be less than 5MB', {
        type: 'warning',
        title: 'File Too Large'
      });
      return;
    }

    // Store the selected file for later use
    setImageFile(file);

    // Create a preview URL
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    
    console.log('File selected for upload:', file.name);
  };

  const submitHandler = handleSubmit((data) => {
    console.log('Form submitted with data:', data);
    
    try {
      // Validate required fields
      if (!data.name || data.name.trim() === '') {
        showAlert('Menu name is required', {
          type: 'warning',
          title: 'Validation Error',
          duration: 3000
        });
        return;
      }
      
      if (!data.price || data.price <= 0) {
        showAlert('Price must be greater than 0', {
          type: 'warning',
          title: 'Validation Error',
          duration: 3000
        });
        return;
      }
      
      // Create a FormData object for all submissions
        const formData = new FormData();
      
      // Add all form fields to the FormData except imageUrl which we'll handle separately
        Object.entries(data).forEach(([key, value]) => {
        if (key !== 'imageUrl' && value !== null && value !== undefined) {
          // Convert price to a number if it's a string
            if (key === 'price' && typeof value === 'string') {
              formData.append(key, String(parseFloat(value)));
            } else {
              formData.append(key, String(value));
            }
          
          // Debug what's being added to FormData
          console.log(`Adding to FormData: ${key} = ${value}`);
          }
        });
      
      // Add required fields for the API
      if (!formData.has('isAvailable')) {
        const status = data.status || 'AVAILABLE';
        formData.append('isAvailable', status === 'AVAILABLE' ? 'true' : 'false');
      }
      
      // Add the image file if available
      if (imageFile) {
        console.log('Adding image file to FormData:', imageFile.name);
        formData.append('image', imageFile);
        }
      
      console.log('Submitting form with FormData');
      onSubmit(formData);
    } catch (error) {
      console.error('Error preparing form data:', error);
      showAlert('Error preparing form data. Please try again.', {
        type: 'warning',
        title: 'Form Error'
      });
    }
  });

  return (
    <motion.div
      className="fixed inset-0 z-[9999] flex items-start sm:items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-sm overflow-y-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
      onClick={onCancel}
      style={{ paddingTop: '84px', paddingBottom: '44px' }}
    >
      <motion.form
        onSubmit={submitHandler}
        className="flex flex-col w-full max-w-xl sm:max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden my-auto sm:my-0"
        style={{ maxHeight: 'calc(100vh - 120px)' }}
        noValidate
        encType="multipart/form-data"
        initial={{ opacity: 0, scale: 0.85, y: 50, rotateY: -10 }}
        animate={{ opacity: 1, scale: 1, y: 0, rotateY: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 30 }}
        transition={{ 
          duration: 0.5,
          type: 'spring',
          stiffness: 280,
          damping: 35,
          ease: [0.25, 0.1, 0.25, 1]
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with improved gradient */}
        <motion.div 
          className="relative bg-gradient-to-br from-red-600 via-red-500 to-orange-500 p-5 text-white overflow-hidden"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          {/* Animated background waves */}
          <motion.div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: 'radial-gradient(circle at 30% 50%, white 1px, transparent 1px), radial-gradient(circle at 70% 50%, white 1px, transparent 1px)',
              backgroundSize: '50px 50px'
            }}
            animate={{
              backgroundPosition: ['0px 0px', '50px 50px']
            }}
            transition={{
              duration: 15,
              repeat: Infinity,
              ease: 'linear'
            }}
          />
          
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center">
              <motion.div 
                className="h-12 w-12 flex-shrink-0 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center mr-3 shadow-lg"
                initial={{ scale: 0, rotate: -90 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ 
                  type: "spring", 
                  stiffness: 300, 
                  damping: 20,
                  delay: 0.1
                }}
                whileHover={{ scale: 1.05, rotate: 5 }}
              >
                <FaClipboardCheck size={22} />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15, duration: 0.3 }}
              >
                <h3 className="text-lg font-bold leading-tight">
                  {isEditing ? t('adminMenuForm.headerEdit') : t('adminMenuForm.headerAdd')}
                </h3>
                <p className="text-white/90 text-xs mt-0.5">
                  {isEditing ? t('adminMenuForm.headerSubtitleEdit') : t('adminMenuForm.headerSubtitleAdd')}
                </p>
              </motion.div>
            </div>
            
            <motion.button
              type="button"
              className="text-white/80 hover:text-white hover:bg-white/20 rounded-lg p-2 transition-all duration-200"
              onClick={onCancel}
              aria-label="Close menu form"
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 300 }}
              whileHover={{ scale: 1.1, backgroundColor: 'rgba(255, 255, 255, 0.25)' }}
              whileTap={{ scale: 0.9 }}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </motion.button>
          </div>
        </motion.div>

        {/* Scrollable content with better styling */}
        <div 
          className="flex-1 overflow-y-auto p-5 bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 custom-scrollbar" 
          style={{ 
            maxHeight: 'calc(100vh - 280px)',
            scrollBehavior: 'smooth',
            WebkitOverflowScrolling: 'touch'
          }}
        >
          {error && (
            <motion.div 
              className="bg-red-100 border-l-4 border-red-500 text-red-700 px-4 py-3 rounded-lg mb-6 shadow-sm" 
              role="alert"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <div className="flex items-center">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <p className="text-sm font-medium">{error}</p>
              </div>
            </motion.div>
          )}
          
          {/* Form fields */}
          <div className="space-y-3">
            {/* Menu Name */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <label htmlFor="name" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                {t('adminMenuForm.nameLabel')} *
              </label>
                <input
                  id="name"
                  type="text"
                  placeholder={t('adminMenuForm.namePlaceholder')}
                  className={`w-full px-3 py-2 border-2 rounded-lg transition-all duration-300 focus:ring-4 focus:ring-red-500/20 hover:border-red-300 ${
                    errors.name 
                      ? 'border-red-500 bg-red-50 shake' 
                      : 'border-gray-200 focus:border-red-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white'
                  }`}
                  {...register('name', { required: t('adminMenuForm.nameRequired') })}
                />
              {errors.name && (
                <motion.p 
                  className="mt-1.5 text-sm text-red-600 flex items-center"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  {errors.name.message}
                </motion.p>
              )}
            </motion.div>

            {/* Status and Price Row */}
            <div className="grid grid-cols-2 gap-4">
              {/* Status */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
              >
                <label htmlFor="status" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  {t('adminMenuForm.statusLabel')}
                </label>
                <select
                  id="status"
                  className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg transition-all duration-300 focus:ring-4 focus:ring-red-500/20 focus:border-red-500 hover:border-red-300 cursor-pointer dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  {...register('status')}
                >
                  <option value="AVAILABLE">✅ {t('adminMenuForm.statusAvailable')}</option>
                  <option value="OUT_OF_STOCK">❌ {t('adminMenuForm.statusOut')}</option>
                </select>
              </motion.div>

              {/* Price */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <label htmlFor="price" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  {t('adminMenuForm.priceLabel')} *
                </label>
                <input
                  id="price"
                  type="number"
                  min="0"
                  step="1000"
                  placeholder={t('adminMenuForm.pricePlaceholder')}
                  className={`w-full px-3 py-2 border-2 rounded-lg transition-all duration-300 focus:ring-4 focus:ring-red-500/20 hover:border-red-300 ${
                    errors.price 
                      ? 'border-red-500 bg-red-50 shake' 
                      : 'border-gray-200 focus:border-red-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white'
                  }`}
                  {...register('price', { 
                    required: t('adminMenuForm.priceRequired'),
                    min: { value: 0, message: t('adminMenuForm.pricePositive') },
                    valueAsNumber: true,
                  })}
                />
                {errors.price && (
                  <motion.p 
                    className="mt-1.5 text-sm text-red-600 flex items-center"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                  >
                    <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    {errors.price.message}
                  </motion.p>
                )}
              </motion.div>
            </div>

            {/* Category */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
              <label htmlFor="category" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                {t('adminMenuForm.categoryLabel')}
              </label>
              <input
                id="category"
                type="text"
                placeholder={t('adminMenuForm.categoryPlaceholder')}
                className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg transition-all duration-300 focus:ring-4 focus:ring-red-500/20 focus:border-red-500 hover:border-red-300 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                {...register('category')}
              />
            </motion.div>

            {/* Description */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <label htmlFor="description" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                {t('adminMenuForm.descriptionLabel')} *
              </label>
              <textarea
                id="description"
                rows={3}
                placeholder={t('adminMenuForm.descriptionPlaceholder')}
                className="w-full px-3 py-2 border-2 border-gray-200 rounded-lg transition-all duration-300 focus:ring-4 focus:ring-red-500/20 focus:border-red-500 hover:border-red-300 dark:bg-gray-700 dark:border-gray-600 dark:text-white resize-none"
                {...register('description')}
              ></textarea>
            </motion.div>

            {/* Image Upload */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
              className="bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 rounded-xl p-5 border-2 border-dashed border-gray-300 dark:border-gray-600 hover:border-red-300 hover:bg-gradient-to-br hover:from-red-50 hover:to-white dark:hover:border-red-500 transition-all duration-300"
            >
              <label htmlFor="image" className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center">
                <motion.div
                  animate={{ rotate: [0, 10, -10, 0] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                >
                  <FaImage className="inline mr-2 text-red-500" />
                </motion.div>
                {t('adminMenuForm.imageUploadLabel')}
              </label>
              
              <input
                id="image"
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                className="w-full text-sm text-gray-600 dark:text-gray-300 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-gradient-to-r file:from-red-500 file:to-red-600 file:text-white hover:file:from-red-600 hover:file:to-red-700 file:cursor-pointer file:shadow-md hover:file:shadow-lg file:transition-all file:duration-300 transition-all duration-200"
                onChange={handleImageChange}
              />
              
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                {t('adminMenuForm.imageUploadHint')}
              </p>
              
              <input type="hidden" {...register('imageUrl')} />
              
              {/* Image Preview with enhanced styling */}
              {previewUrl && (
                <motion.div 
                  className="mt-4"
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ duration: 0.4, type: 'spring' }}
                >
                  <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center">
                    <motion.span
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      ✨
                    </motion.span>
                    <span className="ml-2">Preview:</span>
                  </p>
                  <motion.div 
                    className="relative inline-block w-full group"
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="relative overflow-hidden rounded-lg">
                      <img
                        src={previewUrl}
                        alt="Menu preview"
                        className="w-full h-48 object-cover border-2 border-gray-300 dark:border-gray-600 shadow-lg group-hover:shadow-xl transition-all duration-300" 
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent group-hover:from-black/40 transition-all duration-300"></div>
                      <motion.div 
                        className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/60 to-transparent"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                      >
                        <p className="text-white text-sm font-medium flex items-center">
                          <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          {t('adminMenuForm.imageLoaded')}
                        </p>
                      </motion.div>
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </motion.div>
          </div>
        </div>

        {/* Footer with gradient instead of flat white */}
        <motion.div 
          className="flex flex-row justify-end gap-3 p-3 bg-gradient-to-t from-gray-50 via-white to-white dark:from-gray-900 dark:via-gray-800 dark:to-gray-800 border-t border-gray-100 dark:border-gray-700 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.25 }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.35, type: 'spring', stiffness: 300 }}
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
          >
            <Button 
              type="button" 
              variant="secondary" 
              onClick={onCancel} 
              disabled={isSubmitting}
              className="px-5 py-2 shadow-sm hover:shadow-md transition-all duration-200"
            >
              {t('adminMenuForm.cancel')}
            </Button>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, type: 'spring', stiffness: 300 }}
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
          >
            <Button 
              type="submit" 
              variant="primary" 
              isLoading={isSubmitting}
              className="px-5 py-2 shadow-md hover:shadow-lg transition-all duration-200"
            >
              {isEditing ? t('adminMenuForm.submitEdit') : t('adminMenuForm.submitAdd')}
            </Button>
          </motion.div>
        </motion.div>
      </motion.form>
    </motion.div>
  );
};

export default MenuForm; 