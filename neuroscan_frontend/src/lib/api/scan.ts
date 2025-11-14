/**
 * Scan API service
 * Handles all scan-related API calls
 */

import apiClient from "./client";
import {
	Scan,
	ScanFilters,
	ScanStatistics,
	ScanUploadData,
	ScanAnalysisResult,
	ApiResponse,
} from "@/types";

export class ScanService {
	/**
	 * Upload and analyze MRI scan
	 */
	async analyzeScan(
		data: ScanUploadData
	): Promise<ApiResponse<ScanAnalysisResult>> {
		try {
			const response = await apiClient.upload<ScanAnalysisResult>(
				"/analyze",
				data.file,
				{ patient_id: data.patient_id }
			);

			return response;
		} catch (error: any) {
			return {
				success: false,
				error: error.error || "Scan analysis failed",
				message: error.message || "An error occurred during scan analysis",
			};
		}
	}

	/**
	 * Get all scans with optional filtering
	 */
	async getScans(filters?: ScanFilters): Promise<ApiResponse<Scan[]>> {
		try {
			// API may return either { success, data: { scans: [...] } }
			// or { success, scans: [...], total }
			const response = await apiClient.get<any>("/scans", filters);

			const scans: Scan[] =
				(response && response.data && response.data.scans) ||
				(response && response.scans) ||
				(response && response.data) ||
				[];

			return {
				success: response?.success ?? true,
				data: scans,
			};
		} catch (error: any) {
			return {
				success: false,
				error: error.error || "Failed to fetch scans",
				message: error.message || "An error occurred while fetching scans",
			};
		}
	}

	/**
	 * Get scan by ID
	 */
	async getScanById(scanId: string): Promise<ApiResponse<Scan>> {
		try {
			console.log(`🔍 Fetching scan: ${scanId}`);
			const response = await apiClient.get<Scan>(`/scans/${scanId}`);
			console.log(`✅ Scan fetched successfully:`, response);
			return response;
		} catch (error: any) {
			console.error(`❌ Failed to fetch scan ${scanId}:`, error);
			return {
				success: false,
				error: error.error || "Failed to fetch scan",
				message: error.message || "An error occurred while fetching the scan",
			};
		}
	}

	/**
	 * Get scans by patient ID
	 */
	async getScansByPatient(patientId: string): Promise<ApiResponse<Scan[]>> {
		try {
			const response = await this.getScans({ patient_id: patientId });
			return response;
		} catch (error: any) {
			return {
				success: false,
				error: error.error || "Failed to fetch patient scans",
				message:
					error.message || "An error occurred while fetching patient scans",
			};
		}
	}

	/**
	 * Get scans assigned to current doctor
	 */
	async getMyAssignedScans(): Promise<ApiResponse<Scan[]>> {
		try {
			const response = await apiClient.get<any>("/scans/my-assigned");

			const scans: Scan[] =
				(response && response.data && response.data.scans) ||
				(response && response.scans) ||
				(response && response.data) ||
				[];

			return {
				success: response?.success ?? true,
				data: scans,
			};
		} catch (error: any) {
			return {
				success: false,
				error: error.error || "Failed to fetch assigned scans",
				message:
					error.message || "An error occurred while fetching assigned scans",
			};
		}
	}

	/**
	 * Update scan review status
	 */
	async reviewScan(
		scanId: string,
		reviewData: {
			status: string;
			medical_notes?: string;
		}
	): Promise<ApiResponse<Scan>> {
		try {
			const response = await apiClient.patch<Scan>(
				`/scans/${scanId}/review`,
				reviewData
			);

			return response;
		} catch (error: any) {
			return {
				success: false,
				error: error.error || "Failed to update scan review",
				message:
					error.message || "An error occurred while updating the scan review",
			};
		}
	}

	/**
	 * Assign scan to a doctor
	 */
	async assignScan(
		scanId: string,
		doctorId: number
	): Promise<ApiResponse<Scan>> {
		try {
			const response = await apiClient.patch<Scan>(`/scans/${scanId}/assign`, {
				assigned_doctor_id: doctorId,
			});

			return response;
		} catch (error: any) {
			return {
				success: false,
				error: error.error || "Failed to assign scan",
				message: error.message || "An error occurred while assigning the scan",
			};
		}
	}

	/**
	 * Get scan statistics
	 */
	async getStatistics(): Promise<ApiResponse<ScanStatistics>> {
		try {
			const response = await apiClient.get<ScanStatistics>("/statistics");

			return response;
		} catch (error: any) {
			return {
				success: false,
				error: error.error || "Failed to fetch statistics",
				message: error.message || "An error occurred while fetching statistics",
			};
		}
	}

	/**
	 * Delete scan
	 */
	async deleteScan(scanId: string): Promise<ApiResponse<void>> {
		try {
			const response = await apiClient.delete<void>(`/scans/${scanId}`);

			return response;
		} catch (error: any) {
			return {
				success: false,
				error: error.error || "Failed to delete scan",
				message: error.message || "An error occurred while deleting the scan",
			};
		}
	}

	/**
	 * Download scan file
	 */
	async downloadScanFile(scanId: string): Promise<string> {
		try {
			const response = await apiClient.post(
				`/scans/${scanId}/download`,
				{},
				{
					responseType: "blob",
				}
			);

			// Create download URL
			const blob = new Blob([response.data as BlobPart]);
			const url = window.URL.createObjectURL(blob);

			return url;
		} catch (error: any) {
			throw new Error(error.message || "Failed to download scan file");
		}
	}

	/**
	 * Get scan image preview URL
	 */
	getScanImageUrl(scanId: string): string {
		const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:5000";
		return `${baseUrl}/scans/${scanId}/image`;
	}

	/**
	 * Filter scans by status
	 */
	async getScansByStatus(status: string): Promise<ApiResponse<Scan[]>> {
		try {
			const response = await this.getScans({ status: status as any });
			return response;
		} catch (error: any) {
			return {
				success: false,
				error: error.error || "Failed to fetch scans by status",
				message:
					error.message || "An error occurred while fetching scans by status",
			};
		}
	}

	/**
	 * Get recent scans
	 */
	async getRecentScans(limit: number = 10): Promise<ApiResponse<Scan[]>> {
		try {
			const response = await this.getScans({ limit });
			return response;
		} catch (error: any) {
			return {
				success: false,
				error: error.error || "Failed to fetch recent scans",
				message:
					error.message || "An error occurred while fetching recent scans",
			};
		}
	}
}

// Create singleton instance
export const scanService = new ScanService();
