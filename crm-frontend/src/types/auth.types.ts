// ─── User Types ──────────────────────────────────────────────────────────────
export type UserType =
  | 'super_admin'
  | 'admin'
  | 'doctor'
  | 'doctor_assistant'
  | 'patient'
  | 'teacher'
  | 'student';

// Legacy compatibility
export type UserRole = 'admin' | 'doctor' | 'patient' | 'teacher' | 'student' | 'staff';
export type OrgType = 'clinic' | 'education' | 'shared';

// ─── User Model ───────────────────────────────────────────────────────────────
export interface User {
  id: number;
  phone_number: string;
  first_name: string | null;
  last_name: string | null;
  middle_name: string | null;
  full_name: string;
  email: string | null;
  username: string | null;
  user_type: UserType;
  language: string;
  is_active: boolean;
  roles: string[];
  org_type?: OrgType;   // backend login response ichida qaytariladi
}

// ─── Auth Requests / Responses ───────────────────────────────────────────────
export interface SendCodeRequest {
  phone_number: string;
}

export interface SendCodeResponse {
  message: string;
  expires_in: number;
}

export interface VerifyCodeRequest {
  phone_number: string;
  code: string;
  device_model: string;
  device_type: 'android' | 'ios' | 'web';
  device_id: string;
  ip_address: string;
  app_version: string;
  firebase_token?: string;
}

export interface VerifyCodeResponse {
  status: string;
  data: {
    access: string;
    refresh: string;
    token_type: string;
    expires_at: string;
    refresh_expires_at: string;
    user: User;
  };
}

// ─── Me / Permissions ────────────────────────────────────────────────────────
export interface MePermissionsResponse {
  permissions: string[];
  roles: { id: number; name: string; role_type: string }[];
  user_type: UserType;
}

// ─── Auth State ───────────────────────────────────────────────────────────────
export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  permissions: string[];
}

// Legacy
export interface LoginResponse {
  access: string;
  refresh: string;
  user: User;
}
