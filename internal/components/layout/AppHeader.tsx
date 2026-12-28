"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, User, LogOut, ClipboardList, ClipboardCheck, History } from "lucide-react";
import { useAuth } from "@/internal/domain/auth/hooks/useAuth";
import { useLogout } from "@/internal/domain/auth/hooks/useLogout";
import { CollabHeaderControls } from "@/internal/domain/collab/components/CollabHeaderControls";
import { CollabStatusStrip } from "@/internal/domain/collab/components/CollabStatusStrip";
import { CONTAINER_CLASS } from "@/internal/lib/layout";
import { cn } from "@/internal/lib/cn";
import { API_ASSET_ORIGIN } from "@/internal/pkg/api";

const NAV_ITEMS = [
  { href: "/find-food", icon: Search, label: "Find Your Food" },
  // Hub metode penilaian konsumsi (Recall, FFQ, Konseling); rute publik, lihat middleware.ts
  { href: "/penilaian-konsumsi", icon: ClipboardCheck, label: "Penilaian Konsumsi" },
  { href: "/surveys", icon: ClipboardList, label: "Survey Recall" },
  { href: "/profile?tab=history", icon: History, label: "Riwayat Recall" },
  { href: "/edukasi-konseling", icon: User, label: "Edukasi dan Konseling" },
];

export function AppHeader() {
  const pathname = usePathname();
  const { user, isAuthenticated } = useAuth();
  const logout = useLogout();

  const isActive = (href: string) => {
    const cleanHref = href.split("?")[0];
    return pathname.startsWith(cleanHref);
  };

  return (
    <header className="sticky top-0 z-50 bg-surface border-b border-border shadow-xs">
      <div className={`${CONTAINER_CLASS} h-16 flex items-center justify-center gap-6`}>
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2 no-underline shrink-0 whitespace-nowrap">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="text-primary shrink-0">
            <path d="M18 2h-1a3 3 0 0 0-3 3v7h4V5a3 3 0 0 0 0-3Z" fill="currentColor" opacity=".25" />
            <path d="M18 2h-1a3 3 0 0 0-3 3v4h4V2Z" fill="currentColor" />
            <rect x="14" y="12" width="4" height="10" rx="1" fill="currentColor" opacity=".5" />
            <path d="M3 3a1 1 0 0 0-1 1v4a5 5 0 0 0 4 4.9V21a1 1 0 0 0 2 0v-8.1A5 5 0 0 0 12 8V4a1 1 0 0 0-1-1H3Z" fill="currentColor" />
          </svg>
          <span className="hidden sm:inline text-lg font-bold text-primary tracking-tight">Atlas Makananku</span>
        </Link>

        {/* Nav */}
        <nav className="flex items-center gap-2 shrink-0">
          {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "inline-flex items-center gap-1.5 text-sm py-2 px-3 rounded-full no-underline transition-fast border-[1.5px] border-transparent whitespace-nowrap shrink-0",
                  active
                    ? "font-semibold text-primary bg-primary-light border-primary-border"
                    : "font-medium text-text-muted"
                )}
              >
                <Icon size={15} className="shrink-0" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Kolaborasi — bagikan, presence, aktivitas. Menyusut jadi null di
            halaman tanpa CollabSession. */}
        <CollabHeaderControls className="shrink-0" />

        {/* Auth */}
        <div className="flex items-center gap-2 shrink-0">
          {isAuthenticated && user ? (
            <>
              <span aria-hidden className="hidden h-6 w-px bg-border sm:block" />
              <Link
                href="/profile"
                aria-label="Buka profil"
                title={user.name}
                aria-current={isActive("/profile") ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-full py-1 pl-1 pr-1 lg:pl-2.5 no-underline transition-fast border-[1.5px] border-transparent hover:bg-primary-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                  isActive("/profile") && "bg-primary-light border-primary-border"
                )}
              >
                <span
                  className={cn(
                    "hidden max-w-28 overflow-hidden text-ellipsis whitespace-nowrap text-sm lg:inline",
                    isActive("/profile") ? "font-semibold text-primary" : "text-text-muted"
                  )}
                >
                  {user.name}
                </span>
                {user.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.photo_url.startsWith("http") ? user.photo_url : `${API_ASSET_ORIGIN}${user.photo_url}`}
                    alt={user.name}
                    className="h-8 w-8 shrink-0 rounded-full object-cover border border-primary/30"
                  />
                ) : (
                  <span
                    aria-hidden
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-light text-xs font-bold text-primary"
                  >
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={logout}
                aria-label="Keluar dari akun"
                title="Keluar dari akun"
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-[1.5px] border-transparent bg-transparent text-text-secondary transition-fast hover:bg-danger-light hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              >
                <LogOut size={16} aria-hidden />
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1 py-2 px-4 rounded-md border-[1.5px] border-primary bg-transparent text-primary text-sm font-medium no-underline transition-fast"
            >
              <User size={15} />
              <span className="hidden sm:inline">Masuk</span>
            </Link>
          )}
        </div>
      </div>

      <CollabStatusStrip />
    </header>
  );
}
