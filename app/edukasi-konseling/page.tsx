import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Sparkles } from "lucide-react";
import { AppHeader } from "@/internal/components/layout/AppHeader";
import { CONTAINER_CLASS } from "@/internal/lib/layout";

export const metadata: Metadata = {
  title: "Edukasi dan Konseling | Atlas Makananku",
  description: "Fitur edukasi dan konseling gizi sedang dalam tahap pengembangan.",
};

export default function EdukasiKonselingPage() {
  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <AppHeader />

      <main className={`${CONTAINER_CLASS} flex-1 flex items-center justify-center py-20`}>
        <section className="max-w-lg w-full text-center rounded-2xl border border-border bg-surface p-10 shadow-xs">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light text-primary">
            <Sparkles size={28} aria-hidden />
          </div>

          <span className="inline-block mb-3 rounded-full bg-primary-light border border-primary-border px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">
            Segera Hadir
          </span>

          <h1 className="text-2xl font-bold text-text tracking-tight mb-3">
            Edukasi dan Konseling
          </h1>

          <p className="text-sm leading-relaxed text-text-muted mb-7">
            Halaman edukasi dan konseling gizi sedang kami persiapkan untuk membantu tenaga
            kesehatan dan masyarakat dalam konsultasi porsi pangan yang lebih akurat.
          </p>

          <Link
            href="/find-food"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-white no-underline transition-fast hover:opacity-90"
          >
            <ArrowLeft size={16} aria-hidden />
            Kembali ke Find Your Food
          </Link>
        </section>
      </main>
    </div>
  );
}
