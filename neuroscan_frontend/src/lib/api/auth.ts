/**
 * Simple and reliable authentication service
 * Focuses on token persistence and session management
 */

import apiClient from "./client";
import {
  LoginCredentials,
  RegisterData,
  AuthResponse,
  AuthTokens,
  User,
} from "@/types";
import { STORAGE_KEYS, setItem, getItem, removeItem, clearAuth } from "../cookies";

export class AuthService {
  private readonly basePath = "/auth";

  /**
   * Store authentication data reliably
   */
  private storeAuthData(tokens: AuthTokens & { user: User }): void {
    if (typeof window === "undefined") return;

    try {
      // Store tokens
      setItem(STORAGE_KEYS.ACCESS_TOKEN, tokens.access_token);
      if (tokens.refresh_token) {
        setItem(STORAGE_KEYS.REFRESH_TOKEN, tokens.refresh_token);
      }
      
      // Store user data
      setItem(STORAGE_KEYS.USER, JSON.stringify(tokens.user));
      
      // Store session start time
      setItem(STORAGE_KEYS.SESSION_START, Date.now().toString());

      // Set token in API client immediately
      apiClient.setAuthToken(tokens.access_token);

      console.log("Auth data stored for:", tokens.user.username);
    } catch (error) {
      console.error("Failed to store auth data:", error);
    }
  }

  /**
   * Clear all authentication data
   */
  private clearAuthData(): void {
    clearAuth();
    apiClient.clearAuthToken();
    console.log("Auth data cleared");
  }

  /**
   * Check if session has expired (7 days)
   */
  private isSessionExpired(): boolean {
    if (typeof window === "undefined") return false;

    const sessionStart = getItem(STORAGE_KEYS.SESSION_START);
    if (!sessionStart) return true; // No session start means expired

    const sessionAge = Date.now() - parseInt(sessionStart);
    const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

    return sessionAge > maxAge;
  }

  /**
   * Login user with credentials
   */
  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    try {
      console.log("Attempting login for:", credentials.username);
      
      const response = await apiClient.post<AuthTokens>(
        `${this.basePath}/login`,
        credentials
      );

      if (response.success && response.access_token && response.user) {
        this.storeAuthData({
          access_token: response.access_token,
          refresh_token: response.refresh_token,
          user: response.user,
        });

        console.log("Login successful:", response.user.username);
        return response;
      } else {
        console.log("Login failed - invalid response");
        return {
          success: false,
          error: "LOGIN_FAILED",
          message: "Invalid login response",
        };
      }
    } catch (error: any) {
      console.error("Login error:", error);
      return {
        success: false,
        error: error.error || "LOGIN_FAILED",
        message: error.message || "Login failed",
      };
    }
  }

  /**
   * Register new user
   */
  async register(userData: RegisterData): Promise<AuthResponse> {
    try {
      console.log("Attempting registration for:", userData.username);
      
      const response = await apiClient.post<AuthTokens>(
        `${this.basePath}/register`,
        userData
      );

      if (response.success && response.access_token && response.user) {
        this.storeAuthData({
          access_token: response.access_token,
          refresh_token: response.refresh_token,
          user: response.user,
        });

        console.log("Registration successful:", response.user.username);
        return response;
      } else {
        console.log("Registration failed - invalid response");
        return {
          success: false,
          error: "REGISTRATION_FAILED",
          message: "Invalid registration response",
        };
      }
    } catch (error: any) {
      console.error("Registration error:", error);
      return {
        success: false,
        error: error.error || "REGISTRATION_FAILED",
        message: error.message || "Registration failed",
      };
    }
  }

  /**
   * Get current user information
   */
  async getCurrentUser(): Promise<AuthResponse> {
    try {
      const response = await apiClient.get<User>(`${this.basePath}/me`);
      return {
        success: true,
        user: response.data,
      };
    } catch (error: any) {
      console.error("Get current user error:", error);
      return {
        success: false,
        error: error.error || "GET_USER_FAILED",
        message: error.message || "Failed to get user information",
      };
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(): Promise<AuthResponse> {
    try {
      const refreshToken = getItem(STORAGE_KEYS.REFRESH_TOKEN);
      
      if (!refreshToken) {
        throw new Error("No refresh token available");
      }

      console.log("Refreshing access token");
      
      const response = await apiClient.post<{ access_token: string }>(
        `${this.basePath}/refresh`,
        { refresh_token: refreshToken }
      );

      if (response.success && response.data?.access_token) {
        // Update access token
        setItem(STORAGE_KEYS.ACCESS_TOKEN, response.data.access_token);
        apiClient.setAuthToken(response.data.access_token);
        
        console.log("Access token refreshed successfully");
        return response;
      } else {
        throw new Error("Invalid refresh response");
      }
    } catch (error: any) {
      console.error("Token refresh error:", error);
      // Clear auth data on refresh failure
      this.clearAuthData();
      return {
        success: false,
        error: "TOKEN_REFRESH_FAILED",
        message: error.message || "Failed to refresh authentication token",
      };
    }
  }

  /**
   * Logout user and clear all authentication data
   */
  async logout(): Promise<AuthResponse> {
    try {
      console.log("Logging out user");
      
      // Try to call logout endpoint, but don't wait for it
      apiClient.post(`${this.basePath}/logout`).catch(() => {
        // Ignore logout API errors
      });

      // Clear local auth data
      this.clearAuthData();

      console.log("Logout successful");
      return { success: true };
    } catch (error: any) {
      console.error("Logout error:", error);
      // Even if API call fails, clear local data
      this.clearAuthData();
      return {
        success: false,
        error: "LOGOUT_FAILED",
        message: error.message || "Logout failed",
      };
    }
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    if (typeof window === "undefined") return false;

    // Check if session has expired
    if (this.isSessionExpired()) {
      console.log("Session expired, clearing auth data");
      this.clearAuthData();
      return false;
    }

    // Check for access token
    const token = getItem(STORAGE_KEYS.ACCESS_TOKEN);
    const isAuth = !!token;
    
    console.log(`Authentication check: ${isAuth ? 'authenticated' : 'not authenticated'}`);
    return isAuth;
  }

  /**
   * Get stored user data
   */
  getStoredUser(): User | null {
    if (typeof window === "undefined") return null;

    try {
      const userData = getItem(STORAGE_KEYS.USER);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error("Failed to parse stored user data:", error);
      return null;
    }
  }

  /**
   * Get session age in days
   */
  getSessionAge(): number {
    if (typeof window === "undefined") return 0;

    const sessionStart = getItem(STORAGE_KEYS.SESSION_START);
    if (!sessionStart) return 0;

    const sessionAge = Date.now() - parseInt(sessionStart);
    return sessionAge / (24 * 60 * 60 * 1000); // Convert to days
  }

  /**
   * Check if stored session is still valid (not older than specified days)
   */
  isSessionValid(maxDays: number = 7): boolean {
    if (typeof window === "undefined") return false;

    const sessionStart = getItem(STORAGE_KEYS.SESSION_START);
    if (!sessionStart) return false;

    const sessionAge = Date.now() - parseInt(sessionStart);
    const maxAge = maxDays * 24 * 60 * 60 * 1000; // Convert days to milliseconds

    return sessionAge < maxAge;
  }

  /**
   * Initialize auth state from stored tokens
   * This is called on app startup to restore authentication
   */
  initializeAuth(): void {
    if (typeof window === "undefined") return;

    console.log("Initializing authentication...");

    // Check if session has expired
    if (this.isSessionExpired()) {
      console.log("Session expired during initialization");
      this.clearAuthData();
      return;
    }

    // Get stored token
    const token = getItem(STORAGE_KEYS.ACCESS_TOKEN);
    
    if (token) {
      console.log("Valid token found, setting in API client");
      apiClient.setAuthToken(token);
    } else {
      console.log("No token found during initialization");
    }
  }
}

// Create singleton instance
export const authService = new AuthService();
