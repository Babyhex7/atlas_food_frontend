import type { Metadata } from "next";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, BookOpenText, ClipboardList, History, Lock } from "lucide-react";
import { AppHeader } from "@/internal/components/layout/AppHeader";
import { CONTAINER_CLASS } from "@/internal/lib/layout";

export const metadata: Metadata = {
  title: "Penilaian Konsumsi | Atlas Makananku",
  description:
    "Pilih metode penilaian konsumsi makanan: Recall 24 Jam, Food Frequency Questionnaire (FFQ), atau Konseling & Edukasi Gizi.",
};

type AssessmentMethod = {
  title: string;
  description: string;
  icon: LucideIcon;
  /** null berarti fitur belum tersedia sehingga kartu dirender nonaktif. */
  href: string | null;
  actionLabel: string;
};

// Hub penilaian konsumsi: halaman publik (tidak terdaftar di middleware) yang mengarahkan
// ke fitur sebenarnya. Proteksi login tetap ditangani oleh rute tujuan (/surveys, /find-food).
const METHODS: AssessmentMethod[] = [
  {
    title: "Recall 24 Jam",
    description:
      "Catat seluruh makanan dan minuman yang dikonsumsi dalam 24 jam terakhir, lalu perkirakan porsinya dengan bantuan foto referensi Atlas Makananku.",
    icon: History,
    href: "/surveys",
    actionLabel: "Mulai Recall",
  },
  {
    title: "Food Frequency Questionnaire (FFQ)",
    description:
      "Kuesioner frekuensi konsumsi makanan dalam periode tertentu dengan referensi visual porsi untuk kuantifikasi yang lebih terperinci.",
    icon: ClipboardList,
    // FFQ belum dibangun; kartu tetap ditampilkan agar pengguna tahu fitur ini direncanakan
    href: null,
    actionLabel: "Segera hadir",
  },
  {
    title: "Konseling & Edukasi Gizi",
    description:
      "Materi edukasi untuk konseling: jelajahi makanan dalam atlas beserta contoh ukuran porsinya untuk membantu mengatur porsi makan sesuai kebutuhan gizi.",
    icon: BookOpenText,
    href: "/edukasi-konseling",
    actionLabel: "Jelajahi Atlas",
  },
];

export default function PenilaianKonsumsiPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col selection:bg-primary/20">
      <AppHeader />

      <main className={`${CONTAINER_CLASS} py-8 sm:py-12 flex-1`}>
        <header className="max-w-2xl">
          <span className="inline-block px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold mb-3">
            Penilaian Konsumsi
          </span>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground tracking-tight">
            Pilih Metode Penilaian Konsumsi
          </h1>
          <p className="text-sm sm:text-base text-muted mt-2">
            Atlas Makananku mendukung beberapa metode penilaian konsumsi makanan. Pilih metode
            yang sesuai dengan kebutuhan survei, penelitian, atau konseling Anda.
          </p>
        </header>

        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {METHODS.map((method) => (
            <li key={method.title} className="h-full">
              <MethodCard method={method} />
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}

/**
 * Kartu satu metode penilaian. Kartu aktif seluruhnya dapat diklik (Link),
 * kartu nonaktif (href null) dirender sebagai elemen biasa dengan lencana "Segera hadir"
 * supaya tidak ada tautan menuju halaman yang belum ada.
 */
function MethodCard({ method }: { method: AssessmentMethod }) {
  const { title, description, icon: Icon, href, actionLabel } = method;
  const isAvailable = href !== null;

  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span
          className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
            isAvailable
              ? "bg-primary text-white shadow-lg shadow-primary/25"
              : "bg-muted/10 text-muted"
          }`}
        >
          <Icon className="w-6 h-6" aria-hidden />
        </span>
        {!isAvailable ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold">
            <Lock className="w-3 h-3" aria-hidden />
            Segera hadir
          </span>
        ) : null}
      </div>

      <h2 className="mt-5 text-lg font-bold text-foreground">{title}</h2>
      <p className="mt-2 text-sm text-muted leading-relaxed">{description}</p>

      <span
        className={`mt-auto pt-6 inline-flex items-center gap-1.5 text-sm font-semibold ${
          isAvailable ? "text-primary" : "text-muted"
        }`}
      >
        {actionLabel}
        {isAvailable ? (
          <ArrowRight
            className="w-4 h-4 transition-transform group-hover:translate-x-1"
            aria-hidden
          />
        ) : null}
      </span>
    </>
  );

  // Guard: fitur belum tersedia tidak boleh punya tautan aktif
  if (!isAvailable) {
    return (
      <div
        aria-disabled="true"
        className="h-full flex flex-col rounded-2xl border border-dashed border-border bg-surface p-6 opacity-80"
      >
        {body}
      </div>
    );
  }

  return (
    <Link
      href={href}
      className="group h-full flex flex-col rounded-2xl border border-border bg-surface p-6 shadow-sm no-underline transition-all duration-200 hover:-translate-y-1 hover:border-primary/40 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
    >
      {body}
    </Link>
  );
}
