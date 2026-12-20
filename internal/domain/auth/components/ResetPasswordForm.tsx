"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Eye, EyeOff, LinkIcon } from "lucide-react";
import { Button } from "@/internal/pkg/components/Button";
import { cn } from "@/internal/lib/cn";
import { resetPasswordSchema, type ResetPasswordFormValues } from "../schemas/authSchema";
import { AuthRequestError, resetPassword } from "../services/authService";

const INVALID_LINK_MESSAGE =
  "Link reset tidak valid atau sudah kedaluwarsa. Silakan minta link baru.";

const inputClass = (hasError: boolean) =>
  cn(
    "w-full px-3.5 pr-10 py-2.5 bg-white border rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none transition-colors shadow-2xs font-sans",
    hasError
      ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
      : "border-slate-300 hover:border-slate-400 focus:border-[#C0001B] focus:ring-1 focus:ring-[#C0001B]"
  );

/** Tampilan saat link tidak bisa dipakai (token kosong atau ditolak backend), dengan jalan keluar ke /forgot-password. */
function InvalidLinkState({ message }: { message: string }) {
  return (
    <div className="w-full">
      <div className="w-11 h-11 rounded-xl bg-red-50 border border-red-200 flex items-center justify-center text-[#C0001B] mb-5">
        <LinkIcon className="w-5 h-5" />
      </div>
      <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight font-display">
        Link Tidak Berlaku
      </h1>
      <p className="text-sm text-slate-600 mt-3 leading-relaxed" role="alert">
        {message}
      </p>
      <Link
        href="/forgot-password"
        className="mt-8 inline-flex w-full h-10 items-center justify-center rounded-lg bg-[#C0001B] hover:bg-[#A80017] text-white font-medium text-sm transition-colors shadow-2xs"
      >
        Minta Link Baru
      </Link>
      <p className="mt-6 text-center text-xs text-slate-500">
        <Link href="/login" className="font-semibold text-[#C0001B] hover:underline">
          Kembali ke Halaman Masuk
        </Link>
      </p>
    </div>
  );
}

/**
 * Form atur ulang kata sandi dari link email (?token=...).
 * Wajib dirender di dalam <Suspense> karena memakai useSearchParams.
 */
export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  // Token 64-hex dari link email; trim untuk menoleransi spasi/baris baru saat link disalin manual
  const token = searchParams.get("token")?.trim() ?? "";

  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isTokenInvalid, setIsTokenInvalid] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = async (values: ResetPasswordFormValues) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      // Kirim kata sandi baru; backend menandai token terpakai dan mencabut semua sesi lama
      const res = await resetPassword(token, values.password);
      setSuccessMessage(
        res?.message || "Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru."
      );
    } catch (err) {
      if (err instanceof AuthRequestError && err.code === "INVALID_TOKEN") {
        // Token kedaluwarsa/terpakai: form tidak berguna lagi, alihkan ke state minta link baru
        setIsTokenInvalid(true);
        setErrorMessage(err.message || INVALID_LINK_MESSAGE);
      } else if (err instanceof AuthRequestError && err.status === 429) {
        setErrorMessage("Terlalu banyak percobaan. Tunggu sekitar satu menit, lalu coba lagi.");
      } else {
        // Error lain (VALIDATION_ERROR, jaringan, server) tetap di form agar pengguna bisa mencoba lagi
        setErrorMessage(
          err instanceof Error && err.message
            ? err.message
            : "Gagal mengatur ulang kata sandi. Silakan coba lagi."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Guard: tanpa token, tidak ada yang bisa direset; jangan tampilkan form yang pasti gagal
  if (!token) {
    return <InvalidLinkState message="Link reset tidak lengkap. Pastikan Anda membuka link lengkap dari email, atau minta link baru." />;
  }

  if (isTokenInvalid) {
    return <InvalidLinkState message={errorMessage ?? INVALID_LINK_MESSAGE} />;
  }

  // Sukses: arahkan manual ke login (tanpa auto-redirect) agar pesan sempat terbaca
  if (successMessage) {
    return (
      <div className="w-full">
        <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mb-5">
          <CheckCircle2 className="w-5 h-5" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight font-display">
          Kata Sandi Diperbarui
        </h1>
        <p className="text-sm text-slate-600 mt-3 leading-relaxed" role="status">
          {successMessage}
        </p>
        <Link
          href="/login"
          className="mt-8 inline-flex w-full h-10 items-center justify-center rounded-lg bg-[#C0001B] hover:bg-[#A80017] text-white font-medium text-sm transition-colors shadow-2xs"
        >
          Masuk Sekarang
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight font-display">
          Atur Ulang Kata Sandi
        </h1>
        <p className="text-sm text-slate-500 mt-2 leading-relaxed">
          Buat kata sandi baru minimal 8 karakter untuk akun Atlas Makananku Anda.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-px" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="password" className="block text-xs font-semibold text-slate-700">
            Kata sandi baru
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Minimal 8 karakter"
              className={inputClass(Boolean(errors.password))}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1.5 transition-colors"
              aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.password?.message && (
            <p className="text-xs text-red-600 mt-1 font-medium">{errors.password.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="confirmPassword" className="block text-xs font-semibold text-slate-700">
            Konfirmasi kata sandi
          </label>
          <div className="relative">
            <input
              id="confirmPassword"
              type={showConfirm ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Ulangi kata sandi baru"
              className={inputClass(Boolean(errors.confirmPassword))}
              {...register("confirmPassword")}
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1.5 transition-colors"
              aria-label={showConfirm ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
            >
              {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {errors.confirmPassword?.message && (
            <p className="text-xs text-red-600 mt-1 font-medium">{errors.confirmPassword.message}</p>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          isLoading={isLoading}
          className="w-full h-10 rounded-lg bg-[#C0001B] hover:bg-[#A80017] text-white font-medium text-sm transition-colors shadow-2xs mt-3 cursor-pointer"
        >
          Simpan Kata Sandi Baru
        </Button>
      </form>
    </div>
  );
}
