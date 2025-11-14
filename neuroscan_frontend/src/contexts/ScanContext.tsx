/**
 * Scan Context for NeuroScan AI
 * Provides global state management for scan data across the application
 */

"use client";

import React, {
	createContext,
	useContext,
	useState,
	useEffect,
	useCallback,
	ReactNode,
} from "react";
import { Scan, ScanStatistics, ScanAnalysisResult, ScanFilters } from "@/types";
import { scanService } from "@/lib/api";

interface ScanContextType {
	// Data
	scans: Scan[];
	statistics: ScanStatistics | null;
	loading: boolean;
	error: string | null;

	// Actions
	refreshScans: (filters?: ScanFilters) => Promise<void>;
	refreshStatistics: () => Promise<void>;
	addNewScan: (scanResult: ScanAnalysisResult) => void;
	clearError: () => void;

	// Computed values
	totalScans: number;
	recentScans: Scan[];
}

const ScanContext = createContext<ScanContextType | undefined>(undefined);

interface ScanProviderProps {
	children: ReactNode;
}

export function ScanProvider({ children }: ScanProviderProps) {
	const [scans, setScans] = useState<Scan[]>([]);
	const [statistics, setStatistics] = useState<ScanStatistics | null>(null);
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	// Refresh scans data
	const refreshScans = useCallback(async (filters?: ScanFilters) => {
		try {
			setLoading(true);
			setError(null);

			console.log("Fetching scans with filters:", filters);
			const response = await scanService.getScans(filters);
			console.log("Scan service response:", response);

			if (response.success && response.data) {
				console.log("Raw scans from backend:", response.data);
				setScans(response.data);
				console.log("Set scans in context:", response.data.length, "scans");
			} else {
				console.log("Scan fetch error:", response.error);
				setError(response.error || "Failed to fetch scans");
			}
		} catch (err: any) {
			console.log("Scan fetch exception:", err);
			setError(err.message || "An error occurred while fetching scans");
		} finally {
			setLoading(false);
		}
	}, []);

	// Refresh statistics data
	const refreshStatistics = useCallback(async () => {
		try {
			setLoading(true);
			setError(null);

			const response = await scanService.getStatistics();

			if (response.success && response.data) {
				setStatistics(response.data);
			} else {
				setError(response.error || "Failed to fetch statistics");
			}
		} catch (err: any) {
			setError(err.message || "An error occurred while fetching statistics");
		} finally {
			setLoading(false);
		}
	}, []);

	// Initialize data on mount
	useEffect(() => {
		refreshScans();
		refreshStatistics();
	}, [refreshScans, refreshStatistics]);

	// Add new scan from analysis result
	const addNewScan = async (scanResult: ScanAnalysisResult) => {
		try {
			console.log("Adding new scan to context:", scanResult.scan_id);

			// Create a new scan object from the analysis result
			const newScan: Scan = {
				id: Date.now(), // Use timestamp as temporary ID to avoid conflicts
				scan_id: scanResult.scan_id,
				patient_id: scanResult.patient_id,
				filename: scanResult.filename,
				file_path: `uploads/${scanResult.filename}`,
				result: scanResult.result,
				confidence: scanResult.confidence,
				status: "Pending Review" as any,
				assigned_doctor_id: undefined,
				medical_notes: undefined,
				reviewed_by: undefined,
				reviewed_at: undefined,
				uploaded_by: 1, // Current user ID (should come from auth context)
				processing_time: undefined,
				file_size: undefined,
				created_at: new Date().toISOString(),
				updated_at: new Date().toISOString(),

				// Computed properties
				confidence_percentage: `${(scanResult.confidence * 100).toFixed(1)}%`,
				file_size_mb: 0,
				status_color: "yellow",
				result_color: scanResult.result === "TUMOR_DETECTED" ? "red" : "green",
			};

			// Add to local state immediately for instant UI update
			setScans((prevScans) => {
				console.log(
					"Adding scan to local state. Current count:",
					prevScans.length,
					"New count:",
					prevScans.length + 1
				);
				return [newScan, ...prevScans];
			});

			// Refresh statistics to include the new scan
			await refreshStatistics();

			// Also refresh scans from server to get the complete data
			// Use a longer delay to ensure server has processed the new scan
			setTimeout(async () => {
				console.log("Refreshing scans from server after adding new scan...");
				await refreshScans();
				// Refresh statistics again after scans are updated to ensure consistency
				await refreshStatistics();
			}, 1000);
		} catch (err: any) {
			console.error("Error adding new scan:", err);
			setError(err.message || "Failed to add new scan");
		}
	};

	// Clear error
	const clearError = () => {
		setError(null);
	};

	// Computed values
	const totalScans = scans.length;
	const recentScans = scans.slice(0, 5);

	const value: ScanContextType = {
		// Data
		scans,
		statistics,
		loading,
		error,

		// Actions
		refreshScans,
		refreshStatistics,
		addNewScan,
		clearError,

		// Computed values
		totalScans,
		recentScans,
	};

	return <ScanContext.Provider value={value}>{children}</ScanContext.Provider>;
}

// Hook to use the scan context
export function useScan() {
	const context = useContext(ScanContext);
	if (context === undefined) {
		throw new Error("useScan must be used within a ScanProvider");
	}
	return context;
}

// Export for convenience
export { ScanContext };
