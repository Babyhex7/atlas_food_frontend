import { z } from "zod";

export const authValidation = {
  name: {
    minLength: 2,
    maxLength: 100,
  },
  password: {
    minLength: 8,
  },
} as const;

// Validasi klien halaman lupa kata sandi: verifikasi dengan email + tanggal lahir akun.
// Minimal 8 karakter mengikuti aturan backend (binding min=8); konfirmasi dicek di klien saja.
export const forgotPasswordSchema = z
  .object({
    email: z.string().trim().min(1, "Email wajib diisi").email("Format email tidak valid"),
    birth_date: z.string().min(1, "Tanggal lahir wajib diisi"),
    password: z
      .string()
      .min(
        authValidation.password.minLength,
        `Kata sandi baru minimal ${authValidation.password.minLength} karakter`
      ),
    confirmPassword: z.string().min(1, "Konfirmasi kata sandi wajib diisi"),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: "Konfirmasi kata sandi tidak sama",
    path: ["confirmPassword"],
  });

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;
