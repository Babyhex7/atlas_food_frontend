import type { AuthRole } from "../constants/authRoles";

export type User = {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  gender?: "male" | "female" | null;
  birth_date?: string | null;
  photo_url?: string | null;
  role: AuthRole;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
};

export type RefreshToken = {
  id: number;
  user_id: string;
  expires_at: string;
  created_at: string;
};

export type RegisterRequest = {
  email: string;
  password: string;
  name: string;
  gender?: "male" | "female";
  birth_date?: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type RefreshTokenRequest = {
  refresh_token: string;
};

export type UserInfo = {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  gender?: "male" | "female" | null;
  birth_date?: string | null;
  photo_url?: string | null;
  role: AuthRole;
  is_active: boolean;
};

export type AuthResponse = {
  user: UserInfo;
  access_token: string;
  refresh_token: string;
  expires_in: number;
};

export type ProfileResponse = UserInfo & {
  created_at: string;
};

export type UpdateProfileRequest = {
  name: string;
  phone?: string | null;
  gender?: "male" | "female" | "" | null;
  birth_date?: string | null;
};

export type ChangePasswordRequest = {
  current_password: string;
  new_password: string;
};

// DTO cocok dengan ForgotPasswordRequest / ResetPasswordRequest di backend (tag json)
export type ForgotPasswordRequest = {
  email: string;
};

export type ResetPasswordRequest = {
  token: string;
  new_password: string;
};

// Kedua endpoint hanya mengembalikan pesan untuk ditampilkan apa adanya ke pengguna
export type PasswordResetMessageResponse = {
  message: string;
};
