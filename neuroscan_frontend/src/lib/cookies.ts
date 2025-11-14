/**
 * Simple and reliable cookie utilities for NeuroScan AI
 * Uses localStorage as primary storage with cookies as fallback
 */

// Storage keys - using consistent naming
const STORAGE_KEYS = {
  ACCESS_TOKEN: "neuroscan_access_token",
  REFRESH_TOKEN: "neuroscan_refresh_token", 
  USER: "neuroscan_user",
  SESSION_START: "neuroscan_session_start",
} as const;

/**
 * Simple storage that works reliably across all browsers
 * Uses localStorage as primary, cookies as fallback
 */
class TokenStorage {
  /**
   * Store a value in both localStorage and cookies
   */
  static setItem(key: string, value: string): void {
    if (typeof window === "undefined") return;

    try {
      // Primary: localStorage (most reliable)
      localStorage.setItem(key, value);
      
      // Fallback: cookies (for additional persistence)
      this.setCookie(key, value);
      
      console.log(`Stored ${key}`);
    } catch (error) {
      console.error(`Failed to store ${key}:`, error);
    }
  }

  /**
   * Get a value from localStorage first, then cookies
   */
  static getItem(key: string): string | null {
    if (typeof window === "undefined") return null;

    try {
      // Try localStorage first (most reliable)
      let value = localStorage.getItem(key);
      
      if (value) {
        console.log(`Retrieved ${key} from localStorage`);
        return value;
      }

      // Fallback to cookies
      value = this.getCookie(key);
      if (value) {
        console.log(`Retrieved ${key} from cookies`);
        // Sync back to localStorage for future use
        localStorage.setItem(key, value);
        return value;
      }

      console.log(`No value found for ${key}`);
      return null;
    } catch (error) {
      console.error(`Failed to retrieve ${key}:`, error);
      return null;
    }
  }

  /**
   * Remove a value from both localStorage and cookies
   */
  static removeItem(key: string): void {
    if (typeof window === "undefined") return;

    try {
      localStorage.removeItem(key);
      this.deleteCookie(key);
      console.log(`Removed ${key} from storage`);
    } catch (error) {
      console.error(`Failed to remove ${key}:`, error);
    }
  }

  /**
   * Clear all auth data
   */
  static clearAuth(): void {
    if (typeof window === "undefined") return;

    try {
      Object.values(STORAGE_KEYS).forEach(key => {
        this.removeItem(key);
      });
      console.log("All auth data cleared from storage");
    } catch (error) {
      console.error("Failed to clear auth data:", error);
    }
  }

  /**
   * Set a simple cookie (fallback only)
   */
  private static setCookie(name: string, value: string): void {
    try {
      const encodedValue = encodeURIComponent(value);
      const date = new Date();
      date.setTime(date.getTime() + (7 * 24 * 60 * 60 * 1000)); // 7 days
      
      let cookieString = `${name}=${encodedValue}; expires=${date.toUTCString()}; path=/; SameSite=Lax`;
      
      // Only add secure flag for HTTPS
      if (window.location.protocol === "https:") {
        cookieString += "; Secure";
      }
      
      document.cookie = cookieString;
    } catch (error) {
      console.error(`Failed to set cookie ${name}:`, error);
    }
  }

  /**
   * Get a cookie value
   */
  private static getCookie(name: string): string | null {
    try {
      const nameEQ = `${name}=`;
      const cookies = document.cookie.split(';');
      
      for (const cookie of cookies) {
        const trimmedCookie = cookie.trim();
        if (trimmedCookie.startsWith(nameEQ)) {
          return decodeURIComponent(trimmedCookie.substring(nameEQ.length));
        }
      }
    } catch (error) {
      console.error(`Failed to get cookie ${name}:`, error);
    }
    
    return null;
  }

  /**
   * Delete a cookie
   */
  private static deleteCookie(name: string): void {
    try {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Lax`;
    } catch (error) {
      console.error(`Failed to delete cookie ${name}:`, error);
    }
  }
}

// Export storage keys and storage class
export { STORAGE_KEYS };
export const setItem = TokenStorage.setItem.bind(TokenStorage);
export const getItem = TokenStorage.getItem.bind(TokenStorage);
export const removeItem = TokenStorage.removeItem.bind(TokenStorage);
export const clearAuth = TokenStorage.clearAuth.bind(TokenStorage);

// Legacy exports for compatibility
export const setCookie = (name: string, value: string) => TokenStorage.setItem(name, value);
export const getCookie = (name: string) => TokenStorage.getItem(name);
export const deleteCookie = (name: string) => TokenStorage.removeItem(name);
export const areCookiesEnabled = (): boolean => {
  if (typeof window === "undefined") return false;
  try {
    return navigator.cookieEnabled;
  } catch {
    return false;
  }
};
