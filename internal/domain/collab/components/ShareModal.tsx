"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useQuery } from "@tanstack/react-query";
import { Check, Copy, Eye, Link2, Pencil, Users, X } from "lucide-react";
import { createCollabInvite, type InviteRole } from "../services/inviteService";
import { useCollab } from "./CollabSession";
import { useCollabStore } from "../store/collabStore";
import { cn } from "@/internal/lib/cn";

type Props = {
  open: boolean;
  roomId: string;
  onClose: () => void;
};

/**
 * Share modal — di-portal ke document.body supaya tidak kena containing block
 * dari sticky/backdrop-blur CollaborationBar (biar fixed = viewport penuh).
 */
export function ShareModal({ open, roomId, onClose }: Props) {
  const [role, setRole] = useState<InviteRole>("editor");
  const [copied, setCopied] = useState(false);
  const { updateUserRole } = useCollab();
  const users = useCollabStore((s) => s.users);
  const selfUserId = useCollabStore((s) => s.selfUserId);
  const otherUsers = users.filter((u) => u.userId !== selfUserId);
  // createPortal butuh document, jadi render pertama (server / hidrasi) harus
  // menghasilkan null. Ditentukan saat render — pola yang sama dipakai
  // CollabSession — bukan lewat efek yang memicu render berantai.
  const [mounted, setMounted] = useState(false);
  if (typeof window !== "undefined" && !mounted) {
    setMounted(true);
  }

  const { data: invite, isFetching } = useQuery({
    queryKey: ["collab-invite", roomId, role],
    enabled: open && Boolean(roomId),
    refetchOnWindowFocus: false,
    gcTime: 0,
    queryFn: async () => {
      try {
        const inv = await createCollabInvite(roomId, role, window.location.href);
        return { shareUrl: inv.shareUrl, expiresAt: inv.expiresAt, error: null as string | null };
      } catch (err) {
        // Bersihkan query lama dulu — jangan ikutkan param milik pengundang
        // (bisa membingungkan / berisiko jika URL sempat terpolusi).
        const url = new URL(window.location.href);
        url.search = "";
        url.searchParams.set("room", roomId);
        return {
          shareUrl: url.toString(),
          expiresAt: null,
          // Link tanpa token hanya memberi hak menonton — sejak backend
          // menurunkan default join menjadi viewer. Katakan apa adanya supaya
          // pengundang tidak mengira rekannya bisa ikut mengisi.
          error: `${
            err instanceof Error ? err.message : "Gagal membuat undangan"
          } — link cadangan ini hanya memberi akses lihat.`,
        };
      }
    },
  });

  const link = invite?.shareUrl ?? "";
  const expiresAt = invite?.expiresAt ?? null;
  const error = invite?.error ?? null;
  const loading = isFetching;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const copy = async () => {
    if (!link) return;
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Salin link:", link);
    }
  };

  if (!open || !mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 font-sans"
      role="presentation"
    >
      <button
        type="button"
        aria-label="Tutup bagikan"
        className="absolute inset-0 border-none bg-black/50 cursor-pointer"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="collab-share-title"
        className="relative z-[1] w-full max-w-[420px] rounded-xl border border-border bg-surface shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-light text-primary">
              <Link2 className="h-4 w-4" aria-hidden />
            </span>
            <div className="min-w-0">
              <h2 id="collab-share-title" className="m-0 text-sm font-semibold text-text-primary">
                Bagikan room
              </h2>
              <p className="m-0 text-[11px] text-text-muted">Pilih izin, lalu salin link undangan</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 cursor-pointer rounded-md border border-border bg-surface-alt p-1.5 text-text-muted hover:text-text-primary"
            aria-label="Tutup"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col gap-4 p-4">
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.07em] text-text-muted">
              Izin undangan
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRole("editor")}
                className={cn(
                  "flex cursor-pointer flex-col items-start gap-1 rounded-lg border px-3 py-2.5 text-left font-sans transition-fast",
                  role === "editor"
                    ? "border-primary bg-primary-light text-primary"
                    : "border-border bg-surface text-text-secondary hover:border-primary-border"
                )}
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                  <Pencil className="h-3.5 w-3.5" />
                  Can edit
                </span>
                <span className="text-[10px] opacity-80">Cari, pilih, isi recall bersama</span>
              </button>
              <button
                type="button"
                onClick={() => setRole("viewer")}
                className={cn(
                  "flex cursor-pointer flex-col items-start gap-1 rounded-lg border px-3 py-2.5 text-left font-sans transition-fast",
                  role === "viewer"
                    ? "border-primary bg-primary-light text-primary"
                    : "border-border bg-surface text-text-secondary hover:border-primary-border"
                )}
              >
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                  <Eye className="h-3.5 w-3.5" />
                  Can view
                </span>
                <span className="text-[10px] opacity-80">Hanya lihat + follow viewport</span>
              </button>
            </div>
          </div>

          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.07em] text-text-muted">
              Link undangan
            </p>
            <div className="flex gap-2">
              <input
                readOnly
                value={loading ? "Membuat undangan…" : link}
                className="min-w-0 flex-1 rounded-lg border border-border bg-surface-alt px-3 py-2 font-mono text-[11px] text-text-secondary"
              />
              <button
                type="button"
                onClick={copy}
                disabled={loading || !link}
                className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-xs font-semibold text-white font-sans hover:bg-primary-hover disabled:opacity-50"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "Tersalin" : "Salin"}
              </button>
            </div>
            {expiresAt ? (
              <p className="mt-2 m-0 text-[10px] text-text-muted">
                Berlaku sampai {new Date(expiresAt).toLocaleString("id-ID")} · penerima harus login
              </p>
            ) : (
              <p className="mt-2 m-0 text-[10px] text-text-muted">
                Penerima harus login sebelum masuk room
              </p>
            )}
            {error ? <p className="mt-1 m-0 text-[10px] text-warning">{error}</p> : null}
          </div>

          {otherUsers.length > 0 ? (
            <div className="border-t border-border pt-3">
              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.07em] text-text-muted">
                <Users className="h-3.5 w-3.5" aria-hidden />
                Peserta di room ({otherUsers.length})
              </p>
              <div className="flex max-h-40 flex-col gap-1.5 overflow-y-auto">
                {otherUsers.map((u) => {
                  const isOwnerTarget = u.roomRole === "owner";
                  const currentRole: InviteRole = u.roomRole === "editor" ? "editor" : "viewer";
                  return (
                    <div
                      key={u.userId}
                      className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface-alt/60 px-2.5 py-1.5"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white"
                          style={{ backgroundColor: u.color }}
                        >
                          {(u.displayName || "?").charAt(0).toUpperCase()}
                        </span>
                        <span className="truncate text-xs font-medium text-text-primary">
                          {u.displayName}
                        </span>
                      </div>
                      {updateUserRole && !isOwnerTarget ? (
                        <div className="inline-flex shrink-0 rounded-md border border-border bg-surface p-0.5">
                          <button
                            type="button"
                            onClick={() => updateUserRole(u.userId, "editor")}
                            className={cn(
                              "cursor-pointer rounded px-2 py-0.5 text-[10px] font-semibold border-none transition-fast font-sans",
                              currentRole === "editor"
                                ? "bg-primary text-white"
                                : "bg-transparent text-text-muted hover:text-text-primary"
                            )}
                          >
                            Can edit
                          </button>
                          <button
                            type="button"
                            onClick={() => updateUserRole(u.userId, "viewer")}
                            className={cn(
                              "cursor-pointer rounded px-2 py-0.5 text-[10px] font-semibold border-none transition-fast font-sans",
                              currentRole === "viewer"
                                ? "bg-primary text-white"
                                : "bg-transparent text-text-muted hover:text-text-primary"
                            )}
                          >
                            Can view
                          </button>
                        </div>
                      ) : (
                        <span className="shrink-0 text-[10px] font-medium text-text-muted capitalize">
                          {u.roomRole ?? u.role}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
              {updateUserRole ? (
                <p className="mt-1.5 m-0 text-[10px] text-text-muted">
                  Perubahan izin peserta di atas langsung berlaku otomatis tanpa refresh.
                </p>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </div>,
    document.body
  );
}
