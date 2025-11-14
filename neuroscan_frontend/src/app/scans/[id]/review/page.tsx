"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Link from "next/link";
import { scanService } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useScan } from "@/contexts/ScanContext";
import { Scan, ScanStatus, ScanResult } from "@/types";

export default function ScanReviewPage() {
  const router = useRouter();
  const params = useParams();
  const { user } = useAuth();
  const { refreshScans, refreshStatistics } = useScan();
  const scanId = params.id as string;
  
  const [scan, setScan] = useState<Scan | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [reviewData, setReviewData] = useState({
    status: ScanStatus.REVIEWED,
    medical_notes: ""
  });

  useEffect(() => {
    if (scanId) {
      loadScan();
    }
  }, [scanId]);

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!scan) return;
    
    setSubmitting(true);
    setError("");
    
    try {
      const response = await scanService.reviewScan(scan.scan_id, reviewData);
      if (response.success) {
        // Refresh context data after successful review
        await refreshScans();
        await refreshStatistics();
        router.push(`/scans/${scan.scan_id}?message=Review submitted successfully`);
      } else {
        setError(response.error || "Failed to submit review");
      }
    } catch (err: any) {
      setError(err.message || "An error occurred while submitting review");
    } finally {
      setSubmitting(false);
    }
  };

  const getResultColor = (result: string) => {
    switch (result) {
      case ScanResult.TUMOR_DETECTED: return "bg-red-100 text-red-800";
      case ScanResult.NO_TUMOR_DETECTED: return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  // Check if user can review this scan
  const canReview = scan && 
    user?.role === 'Doctor' && 
    scan.status === ScanStatus.PENDING_REVIEW;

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
            <Link
              href="/scans"
              className="text-blue-600 hover:text-blue-800"
            >
              ← Back to Scans
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!canReview) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded">
            You don't have permission to review this scan. Only doctors can review scans that are pending review.
          </div>
          <div className="mt-4">
            <Link
              href={`/scans/${scan.scan_id}`}
              className="text-blue-600 hover:text-blue-800"
            >
              ← Back to Scan Details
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
                href={`/scans/${scan.scan_id}`}
                className="text-blue-600 hover:text-blue-800 text-sm mb-2 inline-block"
              >
                ← Back to Scan Details
              </Link>
              <h1 className="text-3xl font-bold text-gray-900">Review Scan</h1>
              <p className="mt-1 text-sm text-gray-600">
                Scan ID: {scan.scan_id} • Patient ID: {scan.patient_id}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Scan Preview */}
          <div className="space-y-6">
            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">MRI Image</h2>
              <div className="bg-gray-100 rounded-lg overflow-hidden">
                <img
                  src={scanService.getScanImageUrl(scan.scan_id)}
                  alt={`MRI scan ${scan.scan_id}`}
                  className="w-full h-auto max-h-96 object-contain"
                  onError={(e) => {
                    e.currentTarget.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23f3f4f6'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='system-ui' font-size='16' fill='%236b7280'%3EImage not available%3C/text%3E%3C/svg%3E";
                  }}
                />
              </div>
            </div>

            <div className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">AI Analysis Results</h2>
              <div className="space-y-4">
                <div className={`p-4 rounded-lg ${getResultColor(scan.result)}`}>
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Detection Result:</span>
                    <span className="font-bold text-lg">{scan.result}</span>
                  </div>
                </div>
                
                <div className="p-4 bg-gray-100 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">Confidence:</span>
                    <span className="font-bold text-lg">
                      {scan.confidence_percentage || `${(scan.confidence * 100).toFixed(1)}%`}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">Processing Time:</span>
                    <p className="font-medium text-gray-900">
                      {scan.processing_time ? `${scan.processing_time.toFixed(2)}s` : 'Unknown'}
                    </p>
                  </div>
                  <div>
                    <span className="text-gray-600">File Size:</span>
                    <p className="font-medium text-gray-900">
                      {scan.file_size_mb ? `${scan.file_size_mb.toFixed(2)} MB` : 'Unknown'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Review Form */}
          <div className="space-y-6">
            <form onSubmit={handleSubmit} className="bg-white shadow rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6">Review Form</h2>
              
              <div className="space-y-6">
                {/* Review Status */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Review Status
                  </label>
                  <select
                    value={reviewData.status}
                    onChange={(e) => setReviewData(prev => ({
                      ...prev,
                      status: e.target.value as ScanStatus
                    }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value={ScanStatus.REVIEWED}>Reviewed</option>
                    <option value={ScanStatus.PENDING_REVIEW}>Keep Pending</option>
                    <option value={ScanStatus.FAILED}>Failed Review</option>
                  </select>
                </div>

                {/* Medical Notes */}
                <div>
                  <label htmlFor="medical_notes" className="block text-sm font-medium text-gray-700 mb-2">
                    Medical Notes
                  </label>
                  <textarea
                    id="medical_notes"
                    value={reviewData.medical_notes}
                    onChange={(e) => setReviewData(prev => ({
                      ...prev,
                      medical_notes: e.target.value
                    }))}
                    rows={8}
                    placeholder="Enter your medical review notes, observations, and recommendations..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Detailed notes about your findings, recommendations for further testing, or treatment suggestions.
                  </p>
                </div>

                {/* Error Message */}
                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded">
                    {error}
                  </div>
                )}

                {/* Submit Buttons */}
                <div className="flex space-x-3">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-medium py-3 px-4 rounded-md transition-colors disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <div className="flex items-center justify-center space-x-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span>Submitting Review...</span>
                      </div>
                    ) : (
                      "Submit Review"
                    )}
                  </button>
                  
                  <Link
                    href={`/scans/${scan.scan_id}`}
                    className="flex-1 bg-gray-600 hover:bg-gray-700 text-white font-medium py-3 px-4 rounded-md text-center transition-colors"
                  >
                    Cancel
                  </Link>
                </div>
              </div>
            </form>

            {/* Review Guidelines */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-3">Review Guidelines</h3>
              <ul className="space-y-2 text-sm text-blue-800">
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  Carefully examine the MRI image for any abnormalities
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  Compare your findings with the AI analysis results
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  Provide detailed medical notes for future reference
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  Include recommendations for further testing or treatment
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  Mark as "Failed Review" only if the image quality is insufficient
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}