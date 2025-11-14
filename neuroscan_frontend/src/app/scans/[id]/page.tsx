"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { scanService } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useScan } from "@/contexts/ScanContext";
import { Scan, ScanStatus, ScanResult } from "@/types";

export default function ScanDetailsPage() {
	const router = useRouter();
	const params = useParams();
	const { user, isLoading: authLoading } = useAuth();
	const { refreshScans, refreshStatistics } = useScan();
	const scanId = params.id as string;

	const [scan, setScan] = useState<Scan | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");
	const [downloading, setDownloading] = useState(false);

	useEffect(() => {
		// Only attempt to load scan after auth check is complete and user is authenticated
		if (scanId && !authLoading && user) {
			loadScan();
		} else if (scanId && !authLoading && !user) {
			// User is not authenticated, redirect to login
			router.push("/auth/login");
			setLoading(false);
		}
	}, [scanId, authLoading, user, router]);

	const loadScan = async () => {
		setLoading(true);
		setError("");

		try {
			const response = await scanService.getScanById(scanId);
			if (response.success) {
				setScan(response.data || null);
			} else {
				setError(response.error || "Failed to load scan");
			}
		} catch (err: any) {
			setError(err.message || "An error occurred while loading scan");
		} finally {
			setLoading(false);
		}
	};

	const handleDownload = async () => {
		if (!scan) return;

		setDownloading(true);
		try {
			const downloadUrl = await scanService.downloadScanFile(scan.scan_id);

			// Create a temporary link and trigger download
			const link = document.createElement("a");
			link.href = downloadUrl;
			link.download = scan.filename;
			document.body.appendChild(link);
			link.click();
			document.body.removeChild(link);

			// Clean up the object URL
			setTimeout(() => {
				window.URL.revokeObjectURL(downloadUrl);
			}, 100);
		} catch (err: any) {
			setError(err.message || "Failed to download scan file");
		} finally {
			setDownloading(false);
		}
	};

	const getStatusColor = (status: string) => {
		switch (status) {
			case ScanStatus.PENDING_REVIEW:
				return "bg-yellow-100 text-yellow-800";
			case ScanStatus.REVIEWED:
				return "bg-green-100 text-green-800";
			case ScanStatus.PROCESSING:
				return "bg-blue-100 text-blue-800";
			case ScanStatus.FAILED:
				return "bg-red-100 text-red-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getResultColor = (result: string) => {
		switch (result) {
			case ScanResult.TUMOR_DETECTED:
				return "bg-red-100 text-red-800";
			case ScanResult.NO_TUMOR_DETECTED:
				return "bg-green-100 text-green-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	if (loading) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
			</div>
		);
	}

	if (error || !scan) {
		return (
			<div className="min-h-screen bg-gray-50 py-8">
				<div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
					<div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
						{error || "Scan not found"}
					</div>
					<div className="mt-4">
						<Link href="/scans" className="text-blue-600 hover:text-blue-800">
							← Back to Scans
						</Link>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-gray-50 py-8">
			<div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
				{/* Header */}
				<div className="mb-8">
					<div className="flex items-center justify-between">
						<div>
							<Link
								href="/scans"
								className="text-blue-600 hover:text-blue-800 text-sm mb-2 inline-block"
							>
								← Back to Scans
							</Link>
							<h1 className="text-3xl font-bold text-gray-900">Scan Details</h1>
							<p className="mt-1 text-sm text-gray-600">
								Scan ID: {scan.scan_id}
							</p>
						</div>
						<div className="flex space-x-3">
							<button
								onClick={() => {
									refreshScans();
									refreshStatistics();
								}}
								className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center space-x-2"
							>
								<svg
									className="w-4 h-4"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth={2}
										d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
									/>
								</svg>
								<span>Refresh</span>
							</button>
							<button
								onClick={handleDownload}
								disabled={downloading}
								className="bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-md text-sm font-medium"
							>
								{downloading ? "Downloading..." : "Download File"}
							</button>
							{scan.status === ScanStatus.PENDING_REVIEW &&
								user?.role === "Doctor" && (
									<Link
										href={`/scans/${scan.scan_id}/review`}
										className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium"
									>
										Review Scan
									</Link>
								)}
						</div>
					</div>
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
					{/* Main Content */}
					<div className="lg:col-span-2 space-y-6">
						{/* Scan Image */}
						<div className="bg-white shadow rounded-lg p-6">
							<h2 className="text-lg font-semibold text-gray-900 mb-4">
								MRI Image
							</h2>
							<div className="bg-gray-100 rounded-lg overflow-hidden">
								<img
									src={scanService.getScanImageUrl(scan.scan_id)}
									alt={`MRI scan ${scan.scan_id}`}
									className="w-full h-auto max-h-96 object-contain"
									onError={(e) => {
										e.currentTarget.src =
											"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='system-ui' font-size='16' fill='%236b7280'%3EImage not available%3C/text%3E%3C/svg%3E";
									}}
								/>
							</div>
						</div>

						{/* Analysis Results */}
						<div className="bg-white shadow rounded-lg p-6">
							<h2 className="text-lg font-semibold text-gray-900 mb-4">
								Analysis Results
							</h2>
							<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
								<div
									className={`p-4 rounded-lg ${getResultColor(scan.result)}`}
								>
									<div className="flex items-center justify-between">
										<span className="font-medium">Detection Result:</span>
										<span className="font-bold text-lg">{scan.result}</span>
									</div>
								</div>

								<div className="p-4 bg-gray-100 rounded-lg">
									<div className="flex items-center justify-between">
										<span className="font-medium">Confidence:</span>
										<span className="font-bold text-lg">
											{scan.confidence_percentage ||
												`${(scan.confidence * 100).toFixed(1)}%`}
										</span>
									</div>
								</div>
							</div>

							{scan.medical_notes && (
								<div className="mt-4 p-4 bg-blue-50 rounded-lg">
									<h3 className="font-medium text-blue-900 mb-2">
										Medical Notes
									</h3>
									<p className="text-blue-800 whitespace-pre-wrap">
										{scan.medical_notes}
									</p>
								</div>
							)}
						</div>
					</div>

					{/* Sidebar */}
					<div className="space-y-6">
						{/* Scan Information */}
						<div className="bg-white shadow rounded-lg p-6">
							<h2 className="text-lg font-semibold text-gray-900 mb-4">
								Scan Information
							</h2>
							<div className="space-y-3">
								<div>
									<span className="text-sm text-gray-600">Scan ID:</span>
									<p className="font-medium text-gray-900">{scan.scan_id}</p>
								</div>
								<div>
									<span className="text-sm text-gray-600">Patient ID:</span>
									<p className="font-medium text-gray-900">{scan.patient_id}</p>
								</div>
								<div>
									<span className="text-sm text-gray-600">Filename:</span>
									<p className="font-medium text-gray-900 text-sm">
										{scan.filename}
									</p>
								</div>
								<div>
									<span className="text-sm text-gray-600">File Size:</span>
									<p className="font-medium text-gray-900">
										{scan.file_size_mb
											? `${scan.file_size_mb.toFixed(2)} MB`
											: "Unknown"}
									</p>
								</div>
								<div>
									<span className="text-sm text-gray-600">Status:</span>
									<div className="mt-1">
										<span
											className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
												scan.status
											)}`}
										>
											{scan.status}
										</span>
									</div>
								</div>
								<div>
									<span className="text-sm text-gray-600">Uploaded:</span>
									<p className="font-medium text-gray-900">
										{new Date(scan.created_at).toLocaleString()}
									</p>
								</div>
								{scan.processing_time && (
									<div>
										<span className="text-sm text-gray-600">
											Processing Time:
										</span>
										<p className="font-medium text-gray-900">
											{scan.processing_time.toFixed(2)}s
										</p>
									</div>
								)}
							</div>
						</div>

						{/* Review Information */}
						{scan.status === ScanStatus.REVIEWED && (
							<div className="bg-white shadow rounded-lg p-6">
								<h2 className="text-lg font-semibold text-gray-900 mb-4">
									Review Information
								</h2>
								<div className="space-y-3">
									{scan.reviewed_by && (
										<div>
											<span className="text-sm text-gray-600">
												Reviewed By:
											</span>
											<p className="font-medium text-gray-900">
												{scan.reviewer?.username ||
													`User ID: ${scan.reviewed_by}`}
											</p>
										</div>
									)}
									{scan.reviewed_at && (
										<div>
											<span className="text-sm text-gray-600">
												Reviewed At:
											</span>
											<p className="font-medium text-gray-900">
												{new Date(scan.reviewed_at).toLocaleString()}
											</p>
										</div>
									)}
									{scan.assigned_doctor_id && (
										<div>
											<span className="text-sm text-gray-600">
												Assigned Doctor:
											</span>
											<p className="font-medium text-gray-900">
												{scan.assigned_doctor?.username ||
													`User ID: ${scan.assigned_doctor_id}`}
											</p>
										</div>
									)}
								</div>
							</div>
						)}

						{/* Actions */}
						<div className="bg-white shadow rounded-lg p-6">
							<h2 className="text-lg font-semibold text-gray-900 mb-4">
								Actions
							</h2>
							<div className="space-y-3">
								<button
									onClick={handleDownload}
									disabled={downloading}
									className="w-full bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-md text-sm font-medium"
								>
									{downloading ? "Downloading..." : "Download Original File"}
								</button>

								{scan.status === ScanStatus.PENDING_REVIEW &&
									user?.role === "Doctor" && (
										<Link
											href={`/scans/${scan.scan_id}/review`}
											className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md text-sm font-medium text-center inline-block"
										>
											Review This Scan
										</Link>
									)}

								<Link
									href="/scans"
									className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium text-center inline-block"
								>
									Back to All Scans
								</Link>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
