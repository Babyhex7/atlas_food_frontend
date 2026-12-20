import { AuthShell } from "@/internal/domain/auth/components/AuthShell";
import { ForgotPasswordForm } from "@/internal/domain/auth/components/ForgotPasswordForm";

export const metadata = {
  title: "Lupa Kata Sandi | Atlas Makananku",
  description: "Minta link untuk mengatur ulang kata sandi akun Atlas Makananku.",
};

// Halaman publik: middleware mengalihkan pengguna yang sudah login (lihat AUTH_ROUTES)
export default function ForgotPasswordPage() {
  return (
    <AuthShell>
      <ForgotPasswordForm />
    </AuthShell>
  );
}
