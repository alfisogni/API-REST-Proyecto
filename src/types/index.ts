export interface User {
  id: string;
  email: string;
  password_hash: string;
  full_name?: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Role {
  id: number;
  name: string;
  description?: string;
  created_at: Date;
}

export interface UserRole {
  id: number;
  user_id: string;
  role_id: number;
  assigned_at: Date;
}

export interface RefreshToken {
  id: string;
  user_id: string;
  token: string;
  device_info?: string;
  ip?: string;
  is_revoked: boolean;
  expires_at: Date;
  created_at: Date;
}

export interface Post {
  id: string;
  author_id: string;
  title: string;
  slug: string;
  content?: string;
  status: 'draft' | 'published' | 'archived';
  metadata?: any;
  created_at: Date;
  updated_at: Date;
}

export interface PasswordReset {
  id: string;
  user_id: string;
  token: string;
  expires_at: Date;
  used: boolean;
  created_at: Date;
}

export interface JWTPayload {
  userId: string;
  email: string;
  roles: string[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  full_name?: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
  offset: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}