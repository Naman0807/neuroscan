/**
 * User-related types for NeuroScan AI
 */

export enum UserRole {
  LAB_TECHNICIAN = 'Laboratory Technician',
  DOCTOR = 'Doctor'
}

export interface User {
  id: number
  username: string
  email?: string
  role: UserRole
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface AuthTokens {
  access_token: string
  refresh_token: string
  user: User
}

export interface LoginCredentials {
  username: string
  password: string
}

export interface RegisterData {
  username: string
  password: string
  role: UserRole
  email?: string
}

export interface AuthResponse {
  success: boolean
  message?: string
  access_token?: string
  refresh_token?: string
  user?: User
  error?: string
}