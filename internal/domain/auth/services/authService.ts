import { API_BASE_URL, apiClient, apiEndpoints, apiUpload } from "@/internal/pkg/api";
import type { ApiResponse } from "@/internal/pkg/utils/response";
import type {
  AuthResponse,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  LoginRequest,
  PasswordResetMessageResponse,
  ProfileResponse,
  RefreshTokenRequest,
  RegisterRequest,
  ResetPasswordRequest,
  UpdateProfileRequest,
} from "../types/auth";

/**
 * Error untuk alur lupa/reset kata sandi yang tetap membawa status HTTP dan kode error API.
 *
 * apiClient hanya melempar Error berisi pesan, padahal UI perlu membedakan
 * 429 (rate limit, body-nya tanpa error.message) dan INVALID_TOKEN (link kedaluwarsa)
 * untuk menampilkan pesan dan tombol yang tepat.
 */
export class AuthRequestError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "AuthRequestError";
    this.status = status;
    this.code = code;
  }
}

/**
 * POST JSON ke endpoint auth publik (forgot/reset password).
 *
 * Sengaja tidak lewat apiClient: endpoint ini tidak butuh Authorization maupun
 * refresh token otomatis, dan kita perlu status + kode error utuh (lihat AuthRequestError).
 */
async function postPublicAuth<T>(path: string, body: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    // fetch hanya gagal di level jaringan (server mati / offline), bukan karena status 4xx/5xx
    throw new AuthRequestError(
      "Tidak dapat terhubung ke server. Periksa koneksi internet Anda lalu coba lagi.",
      0
    );
  }

  const payload = (await response.json().catch(() => null)) as ApiResponse<T> | null;

  // Envelope error backend: {status:"error", error:{code,message}}; 429 dari rate limiter tidak punya error.message
  if (!response.ok || payload?.status === "error") {
    throw new AuthRequestError(
      payload?.error?.message ?? `Request gagal (status ${response.status})`,
      response.status,
      payload?.error?.code
    );
  }

  return payload?.data as T;
}

export function login(payload: LoginRequest) {
  return apiClient<AuthResponse>(apiEndpoints.auth.login, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function register(payload: RegisterRequest) {
  return apiClient<AuthResponse>(apiEndpoints.auth.register, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function refreshToken(payload: RefreshTokenRequest) {
  return apiClient<AuthResponse>(apiEndpoints.auth.refresh, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getProfile(token: string) {
  return apiClient<ProfileResponse>(apiEndpoints.auth.me, { token });
}

export function updateProfile(payload: UpdateProfileRequest, token: string) {
  return apiClient<ProfileResponse>(apiEndpoints.auth.updateProfile, {
    method: "PATCH",
    body: JSON.stringify(payload),
    token,
  });
}

export function changePassword(payload: ChangePasswordRequest, token: string) {
  return apiClient<{ message: string }>(apiEndpoints.auth.changePassword, {
    method: "PUT",
    body: JSON.stringify(payload),
    token,
  });
}

// Minta link reset ke email. Backend selalu membalas pesan generik (tanpa membocorkan email terdaftar atau tidak).
export function forgotPassword(email: string) {
  const payload: ForgotPasswordRequest = { email };
  return postPublicAuth<PasswordResetMessageResponse>(apiEndpoints.auth.forgotPassword, payload);
}

// Setel kata sandi baru memakai token sekali pakai dari link email
export function resetPassword(token: string, newPassword: string) {
  const payload: ResetPasswordRequest = { token, new_password: newPassword };
  return postPublicAuth<PasswordResetMessageResponse>(apiEndpoints.auth.resetPassword, payload);
}

export function uploadProfilePhoto(file: File, token: string) {
  const formData = new FormData();
  formData.append("image", file);
  return apiUpload<ProfileResponse>(apiEndpoints.auth.uploadPhoto, formData, token);
}
