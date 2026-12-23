"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { Button } from "@/internal/pkg/components/Button";
import { cn } from "@/internal/lib/cn";
import { forgotPasswordSchema, type ForgotPasswordFormValues } from "../schemas/authSchema";
import { AuthRequestError, resetPassword } from "../services/authService";

const FALLBACK_SUCCESS_MESSAGE =
  "Kata sandi berhasil diperbarui. Silakan masuk dengan kata sandi baru.";

const inputClass = (hasError: boolean) =>
  cn(
    "w-full px-3.5 py-2.5 bg-white border rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none transition-colors shadow-2xs font-sans",
    hasError
      ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
      : "border-slate-300 hover:border-slate-400 focus:border-[#C0001B] focus:ring-1 focus:ring-[#C0001B]"
  );

/**
 * Form lupa kata sandi: pengguna membuktikan identitas dengan email + tanggal lahir
 * yang tersimpan di akun, lalu langsung membuat kata sandi baru (tanpa email/SMTP).
 */
export function ForgotPasswordForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "", birth_date: "", password: "", confirmPassword: "" },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await resetPassword({
        email: values.email,
        birth_date: values.birth_date,
        new_password: values.password,
      });
      setSuccessMessage(res?.message || FALLBACK_SUCCESS_MESSAGE);
    } catch (err) {
      // 429 tanpa kode = rate limiter per IP (tidak membawa pesan); 429 dengan kode
      // TOO_MANY_ATTEMPTS = akun terkunci, pesannya sudah dijelaskan backend.
      if (err instanceof AuthRequestError && err.status === 429 && !err.code) {
        setErrorMessage("Terlalu banyak percobaan. Tunggu sekitar satu menit, lalu coba lagi.");
      } else {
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
          Lupa Kata Sandi
        </h1>
        <p className="text-sm text-slate-500 mt-2 leading-relaxed">
          Masukkan email dan tanggal lahir yang tersimpan di akun Anda, lalu buat kata sandi baru.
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
          <label htmlFor="email" className="block text-xs font-semibold text-slate-700">
            Email
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="nama@instansi.id"
            className={inputClass(Boolean(errors.email))}
            {...register("email")}
          />
          {errors.email?.message && (
            <p className="text-xs text-red-600 mt-1 font-medium">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="birth_date" className="block text-xs font-semibold text-slate-700">
            Tanggal Lahir
          </label>
          <input
            id="birth_date"
            type="date"
            max={new Date().toISOString().split("T")[0]}
            className={inputClass(Boolean(errors.birth_date))}
            {...register("birth_date")}
          />
          {errors.birth_date?.message && (
            <p className="text-xs text-red-600 mt-1 font-medium">{errors.birth_date.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="password" className="block text-xs font-semibold text-slate-700">
            Kata Sandi Baru
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="Minimal 8 karakter"
              className={cn(inputClass(Boolean(errors.password)), "pr-10")}
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password?.message && (
            <p className="text-xs text-red-600 mt-1 font-medium">{errors.password.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="confirmPassword" className="block text-xs font-semibold text-slate-700">
            Konfirmasi Kata Sandi
          </label>
          <input
            id="confirmPassword"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
            className={inputClass(Boolean(errors.confirmPassword))}
            {...register("confirmPassword")}
          />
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
          Atur Ulang Kata Sandi
        </Button>
      </form>

      <p className="mt-8 text-center text-xs text-slate-500">
        Sudah ingat kata sandi?{" "}
        <Link href="/login" className="font-semibold text-[#C0001B] hover:underline">
          Masuk
        </Link>
      </p>
    </div>
  );
}
