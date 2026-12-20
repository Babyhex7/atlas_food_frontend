"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { AlertCircle, MailCheck } from "lucide-react";
import { Button } from "@/internal/pkg/components/Button";
import { cn } from "@/internal/lib/cn";
import { forgotPasswordSchema, type ForgotPasswordFormValues } from "../schemas/authSchema";
import { AuthRequestError, forgotPassword } from "../services/authService";

// Dipakai bila backend sukses tapi tanpa data.message (seharusnya tidak terjadi, tetap jaga-jaga)
const FALLBACK_SUCCESS_MESSAGE =
  "Jika email terdaftar, link untuk mengatur ulang kata sandi sudah dikirim. Periksa kotak masuk atau folder spam.";

/**
 * Form permintaan link reset kata sandi.
 * Setelah sukses, form diganti pesan generik dari backend (sama untuk email terdaftar
 * maupun tidak) supaya halaman ini tidak bisa dipakai menebak akun.
 */
export function ForgotPasswordForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      // Panggil API lupa kata sandi; respons selalu generik
      const res = await forgotPassword(values.email);
      setSuccessMessage(res?.message || FALLBACK_SUCCESS_MESSAGE);
    } catch (err) {
      // 429: endpoint dibatasi 5 kali per menit per IP, beri arahan menunggu alih-alih pesan teknis
      if (err instanceof AuthRequestError && err.status === 429) {
        setErrorMessage("Terlalu banyak percobaan. Tunggu sekitar satu menit, lalu coba lagi.");
      } else {
        setErrorMessage(
          err instanceof Error && err.message
            ? err.message
            : "Gagal mengirim permintaan. Silakan coba lagi."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  // State sukses: sembunyikan form agar pengguna tidak mengirim ulang berkali-kali tanpa sengaja
  if (successMessage) {
    return (
      <div className="w-full">
        <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 mb-5">
          <MailCheck className="w-5 h-5" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight font-display">
          Periksa Email Anda
        </h1>
        <p className="text-sm text-slate-600 mt-3 leading-relaxed" role="status">
          {successMessage}
        </p>
        <p className="text-xs text-slate-500 mt-3 leading-relaxed">
          Link berlaku selama 30 menit dan hanya dapat dipakai satu kali.
        </p>

        <Link
          href="/login"
          className="mt-8 inline-flex w-full h-10 items-center justify-center rounded-lg bg-[#C0001B] hover:bg-[#A80017] text-white font-medium text-sm transition-colors shadow-2xs"
        >
          Kembali ke Halaman Masuk
        </Link>
        <button
          type="button"
          onClick={() => setSuccessMessage(null)}
          className="mt-4 w-full text-center text-xs font-semibold text-[#C0001B] hover:underline cursor-pointer"
        >
          Tidak menerima email? Kirim ulang
        </button>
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
          Masukkan email akun Anda. Kami akan mengirimkan link untuk mengatur ulang kata sandi.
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
            className={cn(
              "w-full px-3.5 py-2.5 bg-white border rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none transition-colors shadow-2xs font-sans",
              errors.email
                ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                : "border-slate-300 hover:border-slate-400 focus:border-[#C0001B] focus:ring-1 focus:ring-[#C0001B]"
            )}
            {...register("email")}
          />
          {errors.email?.message && (
            <p className="text-xs text-red-600 mt-1 font-medium">{errors.email.message}</p>
          )}
        </div>

        <Button
          type="submit"
          size="lg"
          isLoading={isLoading}
          className="w-full h-10 rounded-lg bg-[#C0001B] hover:bg-[#A80017] text-white font-medium text-sm transition-colors shadow-2xs mt-3 cursor-pointer"
        >
          Kirim Link Reset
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
