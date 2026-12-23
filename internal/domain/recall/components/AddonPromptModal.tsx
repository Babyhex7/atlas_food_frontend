"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Loader2, Plus, Sparkles, X } from "lucide-react";
import { searchFoodsPublic } from "@/internal/services/food.service";
import { getPublicAssociatedFoods } from "@/internal/domain/food/services/foodService";
import type { SearchFoodResult } from "@/internal/domain/food/types/food";
import type { AdditionalItem } from "../types/recall";
import { addonKeywordsFor } from "../utils/addonSuggestions";
import { AdditionalSearchBox, clampAmount, formatAmount } from "./Step4Additional";
import { Button, Chip } from "./ui/Primitives";

type Suggestion = { key: string; food_id?: string; name: string; unit: string };

/**
 * Takaran awal per saran. Hanya titik awal: jumlah sebenarnya diatur di langkah
 * Bahan Tambahan (stepper, satuan, atau foto porsi).
 */
function defaultUnitFor(name: string): string {
  const n = name.toLowerCase();
  if (/(telur|kerupuk|udang|lontong)/.test(n)) return "buah";
  if (/(gula|krimer|garam)/.test(n)) return "sdt";
  if (/^air/.test(n)) return "gelas";
  return "sdm";
}

interface Props {
  food: SearchFoodResult;
  foodType: "food" | "drink";
  existing: AdditionalItem[];
  onSave: (items: AdditionalItem[]) => void;
  onClose: () => void;
}

/**
 * Pop-up "Ada bahan tambahan?" yang muncul setelah sebuah hidangan ditambahkan
 * di Step 2 (permintaan reviewer). Tujuannya agar tambahan yang sering lupa
 * dilaporkan (kecap, kerupuk, gula di kopi) langsung tercatat; detail takarannya
 * tetap diatur di Step 4 sehingga alur lama tidak berubah.
 */
export function AddonPromptModal({ food, foodType, existing, onSave, onClose }: Props) {
  const keywords = useMemo(() => addonKeywordsFor(food, foodType), [food, foodType]);
  const [suggestions, setSuggestions] = useState<Suggestion[] | null>(null);
  const [picked, setPicked] = useState<Map<string, Suggestion>>(() => {
    // Tambahan yang sudah ada tetap tercentang saat pop-up dibuka ulang.
    const m = new Map<string, Suggestion>();
    existing.forEach((a) =>
      m.set(a.food_id ?? a.name.toLowerCase(), {
        key: a.food_id ?? a.name.toLowerCase(),
        food_id: a.food_id,
        name: a.name,
        unit: a.unit,
      })
    );
    return m;
  });

  // Saran = pelengkap yang dikonfigurasi admin + kata kunci yang dicocokkan ke
  // database. Item yang tidak ditemukan tetap ditawarkan sebagai teks bebas.
  useEffect(() => {
    let cancelled = false;
    const fromAdmin = getPublicAssociatedFoods(food.id)
      .then((res) =>
        (Array.isArray(res) ? res : []).map<Suggestion>((a) => ({
          key: a.associated_food_id,
          food_id: a.associated_food_id,
          name: a.associated_food?.name || a.associated_food_id,
          unit: defaultUnitFor(a.associated_food?.name || ""),
        }))
      )
      .catch(() => [] as Suggestion[]);

    const fromKeywords = Promise.all(
      keywords.map((kw) =>
        searchFoodsPublic(kw, "", 3, "additional")
          .then((found): Suggestion => {
            const hit = found.find((f) => f.name.toLowerCase().includes(kw.toLowerCase()));
            return hit
              ? { key: hit.id, food_id: hit.id, name: hit.name, unit: defaultUnitFor(kw) }
              : { key: kw.toLowerCase(), name: kw, unit: defaultUnitFor(kw) };
          })
          .catch((): Suggestion => ({ key: kw.toLowerCase(), name: kw, unit: defaultUnitFor(kw) }))
      )
    );

    Promise.all([fromAdmin, fromKeywords]).then(([admin, kw]) => {
      if (cancelled) return;
      const seen = new Set<string>();
      const merged = [...admin, ...kw].filter((s) => {
        if (s.food_id === food.id || seen.has(s.key)) return false;
        seen.add(s.key);
        return true;
      });
      setSuggestions(merged);
    });
    return () => {
      cancelled = true;
    };
  }, [food.id, keywords]);

  // Aksesibilitas: fokus dipindah ke dialog saat dibuka dan dikembalikan ke
  // elemen sebelumnya saat ditutup; Tab dikurung di dalam dialog dan Esc menutup.
  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();
    return () => previous?.focus?.();
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const toggle = (s: Suggestion) =>
    setPicked((prev) => {
      const next = new Map(prev);
      if (next.has(s.key)) next.delete(s.key);
      else next.set(s.key, s);
      return next;
    });

  // Item dari kotak pencarian ikut tampil sebagai chip agar bisa dibatalkan.
  const extraPicked = [...picked.values()].filter(
    (p) => !(suggestions ?? []).some((s) => s.key === p.key)
  );

  const handleSave = () => {
    const items: AdditionalItem[] = [...picked.values()].map((p) => {
      // Takaran yang sudah diatur sebelumnya jangan ditimpa nilai awal.
      const prev = existing.find((a) => (a.food_id ?? a.name.toLowerCase()) === p.key);
      if (prev) return prev;
      const amountValue = clampAmount(1, p.unit);
      return {
        food_id: p.food_id,
        name: p.name,
        unit: p.unit,
        amount_value: amountValue,
        amount: formatAmount(amountValue, p.unit),
        source: "prompt",
      };
    });
    onSave(items);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="addon-prompt-title"
        className="relative z-10 flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl outline-none"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
          <div className="min-w-0">
            <h3 id="addon-prompt-title" className="text-base font-bold text-text-primary">
              Ada bahan tambahan untuk {food.name}?
            </h3>
            <p className="mt-0.5 text-xs text-text-muted">
              Pilih yang ikut Anda konsumsi. Jumlahnya bisa diatur pada langkah Bahan Tambahan.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-md p-1 text-text-muted hover:bg-surface-alt hover:text-text-primary"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col gap-4 overflow-y-auto px-5 py-4">
          <div className="flex flex-col gap-2">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-text-muted">
              <Sparkles aria-hidden className="h-3.5 w-3.5 text-amber-500" />
              Sering dikonsumsi bersama
            </span>
            {suggestions === null ? (
              <span className="flex items-center gap-2 text-xs text-text-muted">
                <Loader2 aria-hidden className="h-3.5 w-3.5 animate-spin" /> Memuat saran...
              </span>
            ) : (
              <div className="flex flex-wrap gap-2">
                {[...suggestions, ...extraPicked].map((s) => {
                  const active = picked.has(s.key);
                  return (
                    <Chip key={s.key} active={active} onClick={() => toggle(s)}>
                      {active ? (
                        <Check aria-hidden className="h-3 w-3 text-white" />
                      ) : (
                        <Plus aria-hidden className="h-3 w-3" />
                      )}
                      <span>{s.name}</span>
                    </Chip>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-text-muted">Cari bahan tambahan lain:</span>
            <AdditionalSearchBox
              foodName={food.name}
              onSelect={(item) => {
                const key = item.food_id ?? item.name.toLowerCase();
                setPicked((prev) =>
                  new Map(prev).set(key, {
                    key,
                    food_id: item.food_id,
                    name: item.name,
                    unit: defaultUnitFor(item.name),
                  })
                );
              }}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-border bg-surface-alt px-5 py-3">
          <Button variant="secondary" onClick={onClose}>
            Tidak ada
          </Button>
          <Button icon={Check} onClick={handleSave} disabled={picked.size === 0 && existing.length === 0}>
            Simpan{picked.size > 0 ? ` (${picked.size})` : ""}
          </Button>
        </div>
      </div>
    </div>
  );
}
