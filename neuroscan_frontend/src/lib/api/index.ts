/**
 * API services index for NeuroScan AI
 * Central export point for all API services
 */

export { default as apiClient } from './client'
export { authService } from './auth'
export { scanService } from './scan'

// Re-export types for convenience
export type {
  ApiResponse,
  ApiError,
  LoadingState,
  NotificationState
} from '@/types'