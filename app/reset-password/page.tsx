import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { AuthShell } from "@/internal/domain/auth/components/AuthShell";
import { ResetPasswordForm } from "@/internal/domain/auth/components/ResetPasswordForm";

export const metadata = {
  title: "Atur Ulang Kata Sandi | Atlas Makananku",
  description: "Buat kata sandi baru untuk akun Atlas Makananku.",
};

export default function ResetPasswordPage() {
  return (
    <AuthShell>
      {/* Suspense wajib: ResetPasswordForm membaca ?token= lewat useSearchParams */}
      <Suspense
        fallback={
          <div className="flex flex-col items-center justify-center p-12 text-slate-400 gap-3">
            <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
            <span className="text-xs">Memuat formulir...</span>
          </div>
        }
      >
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
