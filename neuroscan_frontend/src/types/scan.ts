/**
 * Scan-related types for NeuroScan AI
 */

import { User } from './user'

export enum ScanStatus {
  PENDING_REVIEW = 'Pending Review',
  REVIEWED = 'Reviewed',
  PROCESSING = 'Processing',
  FAILED = 'Failed'
}

export enum ScanResult {
  TUMOR_DETECTED = 'TUMOR_DETECTED',
  NO_TUMOR_DETECTED = 'NO_TUMOR_DETECTED'
}

// Helper function to get user-friendly display text for scan results
export const getScanResultDisplay = (result: ScanResult | string): string => {
  // Handle string values from backend
  if (typeof result === 'string') {
    if (result === 'TUMOR_DETECTED') return 'Tumor Detected'
    if (result === 'NO_TUMOR_DETECTED') return 'No Tumor Detected'
    // Handle backend enum values
    if (result === 'Tumor Detected') return 'Tumor Detected'
    if (result === 'No Tumor Detected') return 'No Tumor Detected'
    return result
  }
  
  // Handle enum values
  switch (result) {
    case ScanResult.TUMOR_DETECTED:
      return 'Tumor Detected'
    case ScanResult.NO_TUMOR_DETECTED:
      return 'No Tumor Detected'
    default:
      return 'Unknown'
  }
}

// Helper function to normalize result to enum
export const normalizeScanResult = (result: ScanResult | string): ScanResult => {
  if (typeof result === 'string') {
    if (result === 'TUMOR_DETECTED' || result === 'Tumor Detected') {
      return ScanResult.TUMOR_DETECTED
    }
    if (result === 'NO_TUMOR_DETECTED' || result === 'No Tumor Detected') {
      return ScanResult.NO_TUMOR_DETECTED
    }
  }
  return result as ScanResult
}

export interface Scan {
  id: number
  scan_id: string
  patient_id: string
  filename: string
  file_path: string
  result: ScanResult
  confidence: number
  status: ScanStatus
  assigned_doctor_id?: number
  medical_notes?: string
  reviewed_by?: number
  reviewed_at?: string
  uploaded_by: number
  processing_time?: number
  file_size?: number
  created_at: string
  updated_at: string
  
  // Computed properties
  confidence_percentage?: string
  file_size_mb?: number
  status_color?: string
  result_color?: string
  
  // Related objects (when included)
  patient?: Patient
  assigned_doctor?: User
  reviewer?: User
  uploader?: User
}

export interface Patient {
  id: number
  patient_id: string
  name: string
  age: number
  gender: Gender
  phone?: string
  email?: string
  medical_history?: string
  created_at: string
  updated_at: string
  
  // Computed properties
  age_group?: string
  full_info?: string
  scan_count?: number
  
  // Related objects
  scans?: Scan[]
}

export enum Gender {
  MALE = 'Male',
  FEMALE = 'Female',
  OTHER = 'Other'
}

export interface ScanStatistics {
  total_scans: number
  tumor_detected: number
  no_tumor_detected: number
  detection_rate: number
  pending_review: number
  reviewed: number
  review_rate: number
}

export interface ScanFilters {
  patient_id?: string
  status?: ScanStatus
  result?: ScanResult
  assigned_doctor_id?: number
  limit?: number
  offset?: number
}

export interface ScanUploadData {
  file: File
  patient_id?: string
}

export interface ScanAnalysisResult {
  success: boolean
  result: ScanResult
  confidence: number
  scan_id: string
  patient_id: string
  filename: string
  message: string
}