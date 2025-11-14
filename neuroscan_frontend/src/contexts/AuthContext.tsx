/**
 * Authentication Context for NeuroScan AI
 * Manages global authentication state and user session
 */

"use client";

import React, {
	createContext,
	useContext,
	useReducer,
	useEffect,
	ReactNode,
} from "react";
import { User, AuthResponse, LoginCredentials, RegisterData } from "@/types";
import { authService } from "@/lib/api";

// Auth state interface
interface AuthState {
	user: User | null;
	isAuthenticated: boolean;
	isLoading: boolean;
	error: string | null;
}

// Auth action types
type AuthAction =
	| { type: "AUTH_START" }
	| { type: "AUTH_SUCCESS"; payload: User }
	| { type: "AUTH_FAILURE"; payload: string }
	| { type: "LOGOUT" }
	| { type: "CLEAR_ERROR" }
	| { type: "INITIALIZE_AUTH"; payload: User | null };

// Initial state
const initialState: AuthState = {
	user: null,
	isAuthenticated: false,
	isLoading: false,
	error: null,
};

// Auth reducer
const authReducer = (state: AuthState, action: AuthAction): AuthState => {
	switch (action.type) {
		case "AUTH_START":
			return {
				...state,
				isLoading: true,
				error: null,
			};
		case "AUTH_SUCCESS":
			return {
				...state,
				user: action.payload,
				isAuthenticated: true,
				isLoading: false,
				error: null,
			};
		case "AUTH_FAILURE":
			return {
				...state,
				user: null,
				isAuthenticated: false,
				isLoading: false,
				error: action.payload,
			};
		case "LOGOUT":
			return {
				...state,
				user: null,
				isAuthenticated: false,
				isLoading: false,
				error: null,
			};
		case "CLEAR_ERROR":
			return {
				...state,
				error: null,
			};
		case "INITIALIZE_AUTH":
			return {
				...state,
				user: action.payload,
				isAuthenticated: !!action.payload,
				isLoading: false,
				error: null,
			};
		default:
			return state;
	}
};

// Auth context interface
interface AuthContextType extends AuthState {
	login: (credentials: LoginCredentials) => Promise<AuthResponse>;
	register: (userData: RegisterData) => Promise<AuthResponse>;
	logout: () => Promise<void>;
	clearError: () => void;
	refreshToken: () => Promise<AuthResponse>;
	updateUser: (user: User) => void;
}

// Create context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Auth provider component
interface AuthProviderProps {
	children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
	const [state, dispatch] = useReducer(authReducer, initialState);

	// Initialize auth on mount
	useEffect(() => {
		const initializeAuth = async () => {
			try {
				console.log("AuthContext initializing auth...");

				// Initialize API client with stored token
				authService.initializeAuth();

				// Check if user is authenticated and get current user data
				if (authService.isAuthenticated()) {
					console.log("User is authenticated");
					const storedUser = authService.getStoredUser();
					console.log("Stored user:", storedUser?.username);

					if (storedUser) {
						// Session is valid, use stored user data
						console.log("Using stored user data");
						dispatch({ type: "INITIALIZE_AUTH", payload: storedUser });
					} else {
						// No stored user, try to get current user from API
						console.log("No stored user, fetching from API...");
						const response = await authService.getCurrentUser();
						if (response.success && response.user) {
							console.log("Got user from API:", response.user.username);
							dispatch({ type: "INITIALIZE_AUTH", payload: response.user });
						} else {
							console.log("Failed to get user from API");
							dispatch({ type: "INITIALIZE_AUTH", payload: null });
						}
					}
				} else {
					console.log("User is not authenticated");
					dispatch({ type: "INITIALIZE_AUTH", payload: null });
				}
			} catch (error) {
				console.error("Auth initialization error:", error);
				dispatch({ type: "INITIALIZE_AUTH", payload: null });
			}
		};

		initializeAuth();

		// Listen for storage events to sync auth state across tabs
		const handleStorageChange = (e: StorageEvent) => {
			if (e.key === "neuroscan_access_token" || e.key === "neuroscan_user") {
				console.log("Storage change detected, reinitializing auth...");
				initializeAuth();
			}
		};

		// Listen for custom auth events for cookie changes
		const handleAuthChange = () => {
			console.log("Auth change detected, reinitializing auth...");
			initializeAuth();
		};

		if (typeof window !== "undefined") {
			window.addEventListener("storage", handleStorageChange);
			window.addEventListener("neuroscan_auth_changed", handleAuthChange);
		}

		return () => {
			if (typeof window !== "undefined") {
				window.removeEventListener("storage", handleStorageChange);
				window.removeEventListener("neuroscan_auth_changed", handleAuthChange);
			}
		};
	}, []);

	// Login function
	const login = async (
		credentials: LoginCredentials
	): Promise<AuthResponse> => {
		dispatch({ type: "AUTH_START" });

		try {
			const response = await authService.login(credentials);

			if (response.success && response.user) {
				console.log("User logged in successfully:", response.user.username);
				dispatch({ type: "AUTH_SUCCESS", payload: response.user });
			} else {
				dispatch({
					type: "AUTH_FAILURE",
					payload: response.error || "Login failed",
				});
			}

			return response;
		} catch (error: any) {
			const errorMessage = error.message || "An unexpected error occurred";
			dispatch({ type: "AUTH_FAILURE", payload: errorMessage });

			return {
				success: false,
				error: "Login failed",
				message: errorMessage,
			};
		}
	};

	// Register function
	const register = async (userData: RegisterData): Promise<AuthResponse> => {
		dispatch({ type: "AUTH_START" });

		try {
			const response = await authService.register(userData);

			if (response.success && response.user) {
				console.log(
					"User registered and logged in successfully:",
					response.user.username
				);
				dispatch({ type: "AUTH_SUCCESS", payload: response.user });
			} else {
				dispatch({
					type: "AUTH_FAILURE",
					payload: response.error || "Registration failed",
				});
			}

			return response;
		} catch (error: any) {
			const errorMessage = error.message || "An unexpected error occurred";
			dispatch({ type: "AUTH_FAILURE", payload: errorMessage });

			return {
				success: false,
				error: "Registration failed",
				message: errorMessage,
			};
		}
	};

	// Logout function
	const logout = async (): Promise<void> => {
		try {
			await authService.logout();
			console.log("User logged out successfully");
		} catch (error) {
			console.error("Logout error:", error);
		} finally {
			dispatch({ type: "LOGOUT" });
		}
	};

	// Clear error function
	const clearError = (): void => {
		dispatch({ type: "CLEAR_ERROR" });
	};

	// Refresh token function
	const refreshToken = async (): Promise<AuthResponse> => {
		try {
			const response = await authService.refreshToken();

			if (response.success && state.user) {
				// User remains the same, just token is refreshed
				dispatch({ type: "AUTH_SUCCESS", payload: state.user });
			} else {
				// Refresh failed, logout user
				dispatch({ type: "LOGOUT" });
			}

			return response;
		} catch (error: any) {
			dispatch({ type: "LOGOUT" });

			return {
				success: false,
				error: "Token refresh failed",
				message: error.message || "Failed to refresh authentication token",
			};
		}
	};

	// Update user function
	const updateUser = (user: User): void => {
		dispatch({ type: "AUTH_SUCCESS", payload: user });

		// Update stored user data
		if (typeof window !== "undefined") {
			localStorage.setItem("neuroscan_user", JSON.stringify(user));
		}
	};

	const value: AuthContextType = {
		...state,
		login,
		register,
		logout,
		clearError,
		refreshToken,
		updateUser,
	};

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Hook to use auth context
export const useAuth = (): AuthContextType => {
	const context = useContext(AuthContext);
	if (context === undefined) {
		throw new Error("useAuth must be used within an AuthProvider");
	}
	return context;
};

// Hook to check if user has specific role
export const useRole = (requiredRole: string): boolean => {
	const { user } = useAuth();
	return user?.role === requiredRole;
};

// Hook to check if user is doctor
export const useIsDoctor = (): boolean => {
	const { user } = useAuth();
	return user?.role === "Doctor";
};

// Hook to check if user is lab technician
export const useIsLabTechnician = (): boolean => {
	const { user } = useAuth();
	return user?.role === "Laboratory Technician";
};
