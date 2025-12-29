import { translate } from './i18n';

export class LocationVerification {
  private restaurantConfig: any = null;
  private pendingRequests: Map<string, Promise<any>> = new Map();

  // Mengambil konfigurasi restoran dari backend
  async loadRestaurantConfig() {
    if (this.restaurantConfig) return this.restaurantConfig;
    
    try {
      const response = await fetch('/api/location/config');
      const result = await response.json();
      
      if (result.success) {
        this.restaurantConfig = result.data;
        return this.restaurantConfig;
      } else {
        throw new Error('Failed to load restaurant config');
      }
    } catch (error) {
      console.error('Error loading restaurant config:', error);
      throw new Error('Unable to verify restaurant location. Please try again.');
    }
  }

  // Request permission dan ambil lokasi user
  async getUserLocation(options = {}): Promise<{latitude: number, longitude: number, accuracy: number}> {
    const defaultOptions = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 60000  // Cache lokasi selama 1 menit
    };

    const finalOptions = { ...defaultOptions, ...options };

    if (!navigator.geolocation) {
      throw new Error('Browser Anda tidak mendukung GPS. Silakan gunakan browser terbaru.');
    }

    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy
          });
        },
        (error) => {
          let errorMessage: string;
          switch(error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = translate('location.locationPermissionDenied');
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = translate('location.locationUnavailable');
              break;
            case error.TIMEOUT:
              errorMessage = translate('location.locationTimeout');
              break;
            default:
              errorMessage = translate('location.locationUnavailable');
          }
          reject(new Error(errorMessage));
        },
        finalOptions
      );
    });
  }

  // Validasi lokasi dengan backend
  async validateLocation(userLocation: {latitude: number, longitude: number, accuracy?: number}, tableId: number | null = null): Promise<any> {
    const requestKey = `${userLocation.latitude},${userLocation.longitude},${tableId}`;
    
    // Cek apakah request yang sama sedang diproses
    if (this.pendingRequests.has(requestKey)) {
      return await this.pendingRequests.get(requestKey);
    }

    const requestPromise = this._performValidation(userLocation, tableId);
    this.pendingRequests.set(requestKey, requestPromise);

    try {
      const result = await requestPromise;
      return result;
    } finally {
      // Cleanup pending request
      this.pendingRequests.delete(requestKey);
    }
  }

  async _performValidation(userLocation: {latitude: number, longitude: number, accuracy?: number}, tableId: number | null) {
    const requestBody = {
      latitude: userLocation.latitude,
      longitude: userLocation.longitude,
      accuracy: userLocation.accuracy,
      ...(tableId && { tableId })
    };
      
    try {
      const response = await fetch('/api/location/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      const result = await response.json();

      if (!result.success) {
        const error = new Error(result.error || 'Location validation failed');
        (error as any).code = result.code;
        (error as any).data = result.data;
        throw error;
      }

      return result.data;
    } catch (error) {
      console.error('Location validation failed:', error);
      throw error;
    }
  }

  // Cache user location untuk session
  cacheUserLocation(location: any) {
    sessionStorage.setItem('verifiedLocation', JSON.stringify({
      ...location,
      verifiedAt: Date.now(),
      expiresAt: Date.now() + 300000 // 5 menit
    }));
  }

  // Ambil cached location jika masih valid
  getCachedLocation(): any {
    try {
      const cached = JSON.parse(sessionStorage.getItem('verifiedLocation') || 'null');
      if (cached && cached.expiresAt > Date.now()) {
        return cached;
      }
      return null;
    } catch {
      return null;
    }
  }

  // Clear cached location
  clearCachedLocation() {
    sessionStorage.removeItem('verifiedLocation');
  }

  // Check if location verification is required
  async isLocationVerificationRequired(): Promise<boolean> {
    try {
      const config = await this.loadRestaurantConfig();
      return config?.isActive || false;
    } catch {
      return false; // Default to no verification if config fails
    }
  }

  // Get restaurant information for display
  async getRestaurantInfo() {
    const config = await this.loadRestaurantConfig();
    return {
      name: config?.name || 'Restaurant',
      latitude: config?.latitude,
      longitude: config?.longitude,
      radiusMeters: config?.radiusMeters || 50
    };
  }
}
