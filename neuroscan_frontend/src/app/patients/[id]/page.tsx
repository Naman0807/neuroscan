"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { useScan } from "@/contexts/ScanContext";
import { Patient, Gender, Scan } from "@/types";

export default function PatientDetailsPage() {
	const router = useRouter();
	const params = useParams();
	const { scans } = useScan();
	const patientId = params.id as string;

	const [patient, setPatient] = useState<Patient | null>(null);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	useEffect(() => {
		if (patientId) {
			loadPatient();
		}
	}, [patientId]);

	const loadPatient = async () => {
		setLoading(true);
		setError("");

		try {
			// Mock data - replace with actual API calls
			const mockPatient: Patient = {
				id: parseInt(patientId),
				patient_id: "PATIENT_001",
				name: "John Doe",
				age: 45,
				gender: Gender.MALE,
				phone: "+1-555-0123",
				email: "john.doe@email.com",
				medical_history:
					"Hypertension, diabetes type 2, occasional headaches. No previous brain imaging studies.",
				created_at: "2024-01-15T10:30:00Z",
				updated_at: "2024-01-20T14:15:00Z",
				scan_count: 3,
			};

			const mockScans: Scan[] = [
				{
					id: 1,
					scan_id: "SCAN_000001",
					patient_id: "PATIENT_001",
					filename: "mri_brain_001.jpg",
					file_path: "/uploads/mri_brain_001.jpg",
					result: "No Tumor Detected" as any,
					confidence: 0.95,
					status: "Reviewed" as any,
					uploaded_by: 1,
					created_at: "2024-01-15T10:30:00Z",
					updated_at: "2024-01-15T11:45:00Z",
					confidence_percentage: "95.0%",
					file_size_mb: 2.4,
					status_color: "green",
					result_color: "green",
				},
				{
					id: 2,
					scan_id: "SCAN_000002",
					patient_id: "PATIENT_001",
					filename: "mri_brain_002.jpg",
					file_path: "/uploads/mri_brain_002.jpg",
					result: "Tumor Detected" as any,
					confidence: 0.87,
					status: "Pending Review" as any,
					uploaded_by: 1,
					created_at: "2024-01-18T14:20:00Z",
					updated_at: "2024-01-18T14:20:00Z",
					confidence_percentage: "87.0%",
					file_size_mb: 3.1,
					status_color: "yellow",
					result_color: "red",
				},
			];

			setPatient(mockPatient);
		} catch (err: any) {
			setError(err.message || "Failed to load patient information");
		} finally {
			setLoading(false);
		}
	};

	const getGenderColor = (gender: string) => {
		switch (gender) {
			case Gender.MALE:
				return "bg-blue-100 text-blue-800";
			case Gender.FEMALE:
				return "bg-pink-100 text-pink-800";
			case Gender.OTHER:
				return "bg-purple-100 text-purple-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getStatusColor = (status: string) => {
		switch (status) {
			case "Pending Review":
				return "bg-yellow-100 text-yellow-800";
			case "Reviewed":
				return "bg-green-100 text-green-800";
			case "Processing":
				return "bg-blue-100 text-blue-800";
			case "Failed":
				return "bg-red-100 text-red-800";
			default:
				return "bg-gray-100 text-gray-800";
		}
	};

	const getResultColor = (result: string) => {
		switch (result) {
			case "Tumor Detected":
				return "bg-red-100 text-red-800";
			case "No Tumor Detected":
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

	if (error || !patient) {
		return (
			<div className="min-h-screen bg-gray-50 py-8">
				<div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
					<div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
						{error || "Patient not found"}
					</div>
					<div className="mt-4">
						<Link
							href="/patients"
							className="text-blue-600 hover:text-blue-800"
						>
							← Back to Patients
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
								href="/patients"
								className="text-blue-600 hover:text-blue-800 text-sm mb-2 inline-block"
							>
								← Back to Patients
							</Link>
							<h1 className="text-3xl font-bold text-gray-900">
								Patient Details
							</h1>
							<p className="mt-1 text-sm text-gray-600">
								Patient ID: {patient.patient_id}
							</p>
						</div>
						<div className="flex space-x-3">
							<button
								onClick={() => router.refresh()}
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
							<Link
								href={`/scans/upload?patient_id=${patient.patient_id}`}
								className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
							>
								Upload New Scan
							</Link>
							<Link
								href={`/patients/${patient.id}/edit`}
								className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md text-sm font-medium"
							>
								Edit Patient
							</Link>
						</div>
					</div>
				</div>

				<div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
					{/* Patient Information */}
					<div className="lg:col-span-1 space-y-6">
						<div className="bg-white shadow rounded-lg p-6">
							<h2 className="text-lg font-semibold text-gray-900 mb-4">
								Patient Information
							</h2>
							<div className="space-y-4">
								<div>
									<span className="text-sm text-gray-600">Full Name:</span>
									<p className="font-medium text-gray-900">{patient.name}</p>
								</div>
								<div>
									<span className="text-sm text-gray-600">Age:</span>
									<p className="font-medium text-gray-900">
										{patient.age} years
									</p>
								</div>
								<div>
									<span className="text-sm text-gray-600">Gender:</span>
									<div className="mt-1">
										<span
											className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getGenderColor(
												patient.gender
											)}`}
										>
											{patient.gender}
										</span>
									</div>
								</div>
								<div>
									<span className="text-sm text-gray-600">Patient ID:</span>
									<p className="font-medium text-gray-900">
										{patient.patient_id}
									</p>
								</div>
								<div>
									<span className="text-sm text-gray-600">Email:</span>
									<p className="font-medium text-gray-900">
										{patient.email || "Not provided"}
									</p>
								</div>
								<div>
									<span className="text-sm text-gray-600">Phone:</span>
									<p className="font-medium text-gray-900">
										{patient.phone || "Not provided"}
									</p>
								</div>
								<div>
									<span className="text-sm text-gray-600">Total Scans:</span>
									<p className="font-medium text-gray-900">
										{patient.scan_count || 0}
									</p>
								</div>
								<div>
									<span className="text-sm text-gray-600">Registered:</span>
									<p className="font-medium text-gray-900">
										{new Date(patient.created_at).toLocaleDateString()}
									</p>
								</div>
							</div>
						</div>

						{/* Medical History */}
						{patient.medical_history && (
							<div className="bg-white shadow rounded-lg p-6">
								<h2 className="text-lg font-semibold text-gray-900 mb-4">
									Medical History
								</h2>
								<p className="text-gray-700 whitespace-pre-wrap">
									{patient.medical_history}
								</p>
							</div>
						)}
					</div>

					{/* Scans */}
					<div className="lg:col-span-2">
						<div className="bg-white shadow rounded-lg p-6">
							<div className="flex justify-between items-center mb-6">
								<h2 className="text-lg font-semibold text-gray-900">
									MRI Scans ({scans.length})
								</h2>
								<Link
									href={`/scans/upload?patient_id=${patient.patient_id}`}
									className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium"
								>
									Upload New Scan
								</Link>
							</div>

							{scans.length === 0 ? (
								<div className="text-center py-12">
									<div className="text-gray-400 mb-4">
										<svg
											className="mx-auto h-12 w-12"
											fill="none"
											viewBox="0 0 24 24"
											stroke="currentColor"
										>
											<path
												strokeLinecap="round"
												strokeLinejoin="round"
												strokeWidth={2}
												d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
											/>
										</svg>
									</div>
									<h3 className="text-lg font-medium text-gray-900 mb-2">
										No Scans Found
									</h3>
									<p className="text-gray-600 mb-4">
										This patient does not have any MRI scans yet.
									</p>
									<Link
										href={`/scans/upload?patient_id=${patient.patient_id}`}
										className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium inline-block"
									>
										Upload First Scan
									</Link>
								</div>
							) : (
								<div className="space-y-4">
									{scans.map((scan) => (
										<div
											key={scan.id}
											className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50"
										>
											<div className="flex items-center justify-between">
												<div className="flex-1">
													<div className="flex items-center space-x-3">
														<Link
															href={`/scans/${scan.scan_id}`}
															className="text-lg font-medium text-blue-600 hover:text-blue-800"
														>
															{scan.scan_id}
														</Link>
														<span
															className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(
																scan.status
															)}`}
														>
															{scan.status}
														</span>
														<span
															className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getResultColor(
																scan.result
															)}`}
														>
															{scan.result}
														</span>
													</div>
													<div className="mt-2 flex items-center space-x-4 text-sm text-gray-600">
														<span>
															Confidence: {scan.confidence_percentage}
														</span>
														<span>
															File Size: {scan.file_size_mb?.toFixed(1)} MB
														</span>
														<span>
															{new Date(scan.created_at).toLocaleDateString()}
														</span>
													</div>
												</div>
												<div className="flex space-x-2">
													<Link
														href={`/scans/${scan.scan_id}`}
														className="text-blue-600 hover:text-blue-800 text-sm"
													>
														View
													</Link>
												</div>
											</div>
										</div>
									))}
								</div>
							)}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
