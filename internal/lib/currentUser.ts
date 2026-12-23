import { getAccessToken } from "./cookies";
import { useAuthStore } from "@/internal/domain/auth/store/authStore";

/**
 * Id user yang sedang login, tersedia sinkron sejak render pertama.
 *
 * Store auth baru terisi setelah /auth/me selesai, padahal beberapa keputusan
 * (room kolaborasi recall, kepemilikan sesi recall lokal) harus diambil sebelum
 * itu. Klaim `user_id` di JWT cukup untuk keperluan pemisahan data di sisi
 * client — keabsahan token tetap diperiksa backend di setiap request.
 */
export function getCurrentUserId(): string | null {
  const fromStore = useAuthStore.getState().session?.user?.id;
  if (fromStore) return fromStore;

  const token = getAccessToken();
  if (!token) return null;
  const payload = token.split(".")[1];
  if (!payload) return null;
  try {
    const normalized = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
    const claims = JSON.parse(atob(padded)) as { user_id?: unknown };
    return typeof claims.user_id === "string" && claims.user_id ? claims.user_id : null;
  } catch {
    return null;
  }
}
