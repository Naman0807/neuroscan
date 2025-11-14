/**
 * Simple and reliable API client for NeuroScan AI backend
 * Focuses on reliable token management and error handling
 */

import axios, { AxiosInstance, AxiosResponse, AxiosError } from "axios";
import { ApiResponse, ApiError } from "@/types";
import { STORAGE_KEYS, getItem, setItem, removeItem } from "../cookies";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:5000";

class ApiClient {
  private client: AxiosInstance;
  private currentToken: string | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      timeout: 30000,
      headers: {
        "Content-Type": "application/json",
      },
      withCredentials: true,
    });

    // Request interceptor to add auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = this.getAuthToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
          console.log(`Request to ${config.url} - Authorization added`);
        } else {
          console.warn(`Request to ${config.url} - NO TOKEN`);
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response: AxiosResponse) => {
        return response;
      },
      (error: AxiosError) => {
        // Handle 401 errors
        if (error.response?.status === 401) {
          console.error("401 UNAUTHORIZED - Clearing auth data");
          
          // Clear invalid auth data
          this.clearAuthToken();
          
          // Dispatch auth failure event
          if (typeof window !== "undefined") {
            window.dispatchEvent(new CustomEvent("auth_failure"));
          }
        }

        const apiError: ApiError = this.handleError(error);
        return Promise.reject(apiError);
      }
    );
  }

  /**
   * Get current auth token from storage
   */
  private getAuthToken(): string | null {
    if (typeof window === "undefined") {
      return null;
    }

    // Use current token if available
    if (this.currentToken) {
      return this.currentToken;
    }

    // Get token from storage
    const token = getItem(STORAGE_KEYS.ACCESS_TOKEN);
    
    if (token) {
      this.currentToken = token;
      console.log("Token retrieved from storage");
    } else {
      console.log("No token found in storage");
    }

    return token;
  }

  /**
   * Handle API errors consistently
   */
  private handleError(error: AxiosError): ApiError {
    if (error.response) {
      // Server responded with error status
      const status = error.response.status;
      const data = error.response.data as any;

      return {
        error: data?.error || "Server Error",
        message: data?.message || `Request failed with status ${status}`,
        status_code: status,
      };
    } else if (error.request) {
      // Request was made but no response received
      return {
        error: "Network Error",
        message: "Unable to connect to server. Please check your internet connection.",
      };
    } else {
      // Something else happened
      return {
        error: "Client Error",
        message: error.message || "An unexpected error occurred.",
      };
    }
  }

  // Generic HTTP methods
  async get<T>(url: string, params?: any): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.get(url, { params });
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async post<T>(
    url: string,
    data?: any,
    config?: any
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.post(url, data, config);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async put<T>(url: string, data?: any): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.put(url, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async patch<T>(url: string, data?: any): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.patch(url, data);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  async delete<T>(url: string): Promise<ApiResponse<T>> {
    try {
      const response = await this.client.delete(url);
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // File upload method
  async upload<T>(
    url: string,
    file: File,
    additionalData?: any
  ): Promise<ApiResponse<T>> {
    try {
      const formData = new FormData();
      formData.append("file", file);

      if (additionalData) {
        Object.keys(additionalData).forEach((key) => {
          if (
            additionalData[key] !== null &&
            additionalData[key] !== undefined
          ) {
            formData.append(key, additionalData[key]);
          }
        });
      }

      const response = await this.client.post(url, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      return response.data;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Set auth token in storage and memory
   */
  setAuthToken(token: string): void {
    if (typeof window === "undefined") return;

    try {
      // Store in persistent storage
      setItem(STORAGE_KEYS.ACCESS_TOKEN, token);
      
      // Update memory cache
      this.currentToken = token;

      console.log("Auth token set successfully");
    } catch (error) {
      console.error("Failed to set auth token:", error);
    }
  }

  /**
   * Clear auth token from storage and memory
   */
  clearAuthToken(): void {
    if (typeof window === "undefined") return;

    try {
      // Clear from persistent storage
      removeItem(STORAGE_KEYS.ACCESS_TOKEN);
      removeItem(STORAGE_KEYS.REFRESH_TOKEN);
      
      // Clear memory cache
      this.currentToken = null;

      console.log("Auth token cleared successfully");
    } catch (error) {
      console.error("Failed to clear auth token:", error);
    }
  }

  /**
   * Get current auth token
   */
  getCurrentToken(): string | null {
    return this.getAuthToken();
  }

  /**
   * Force refresh token from storage
   */
  refreshToken(): void {
    this.currentToken = null;
    console.log("Token cache cleared, will refresh from storage");
  }
}

// Create singleton instance
const apiClient = new ApiClient();

export default apiClient;
