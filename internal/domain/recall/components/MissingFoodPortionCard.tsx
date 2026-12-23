"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ImageOff, Loader2, Search, SearchX, X } from "lucide-react";
import { getFoodDetailPublic, searchFoodsPublic } from "@/internal/services/food.service";
import { getApiErrorMessage } from "@/internal/pkg/utils/apiError";
import type { FoodDetail, SearchFoodResult } from "@/internal/domain/food/types/food";
import type { MissingFood } from "../types/recall";
import { getImageUrl } from "@/internal/lib/image";
import { cn } from "@/internal/lib/cn";

const MAX_GRAM = 10000;

interface Props {
  item: MissingFood;
  onUpdate: (patch: Partial<MissingFood>) => void;
}

/**
 * Estimasi porsi untuk item yang dicatat manual (tidak ada di database).
 * Reviewer meminta item manual tetap bisa diestimasi porsinya di Step 3:
 * (1) meminjam foto porsi makanan setara dari database, atau (2) berat manual.
 */
export function MissingFoodPortionCard({ item, onUpdate }: Props) {
  const isDrink = item.food_type === "drink";
  const unit = isDrink ? "ml" : "g";
  const inputId = useId();

  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchFoodResult[]>([]);
  const [searching, setSearching] = useState(false);
  // Hasil fetch disimpan bersama id asalnya; status loading diturunkan dari
  // perbandingan id sehingga tidak perlu setState sinkron di dalam effect.
  const [fetched, setFetched] = useState<{
    id: string;
    detail: FoodDetail | null;
    error: string | null;
  } | null>(null);
  // Draft teks agar field bisa dikosongkan saat mengetik.
  const [gramText, setGramText] = useState(
    item.estimated_gram && !item.portion_label ? String(item.estimated_gram) : ""
  );

  // Cari makanan setara; jenisnya mengikuti jenis item (makanan/minuman).
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return;
    let cancelled = false;
    const t = setTimeout(() => {
      setSearching(true);
      searchFoodsPublic(q, isDrink ? "drink" : "food", 6)
        .then((found) => !cancelled && setResults(found))
        .catch(() => !cancelled && setResults([]))
        .finally(() => !cancelled && setSearching(false));
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(t);
      // Request yang dibatalkan tidak akan menjalankan finally-nya; matikan
      // spinner di sini agar tidak berputar terus saat query dihapus.
      setSearching(false);
    };
  }, [query, isDrink]);

  const onUpdateRef = useRef(onUpdate);
  useEffect(() => {
    onUpdateRef.current = onUpdate;
  }, [onUpdate]);

  // Muat ulang foto porsi bila acuan setara sudah dipilih sebelumnya (mis. dari draft).
  const equivalentId = item.equivalent_food_id;
  useEffect(() => {
    if (!equivalentId) return;
    let cancelled = false;
    getFoodDetailPublic(equivalentId)
      .then((d) => {
        if (!cancelled) {
          const detailData = d as unknown as FoodDetail;
          setFetched({ id: equivalentId, detail: detailData, error: null });
          if (detailData?.nutrients) {
            onUpdateRef.current({ equivalent_nutrients: detailData.nutrients });
          }
        }
      })
      .catch((e) => {
        if (!cancelled)
          setFetched({ id: equivalentId, detail: null, error: getApiErrorMessage(e, "Gagal memuat foto porsi.") });
      });
    return () => {
      cancelled = true;
    };
  }, [equivalentId]);
  const isCurrent = Boolean(equivalentId) && fetched?.id === equivalentId;
  const detail = isCurrent ? fetched?.detail ?? null : null;
  const detailError = isCurrent ? fetched?.error ?? null : null;
  const loadingDetail = Boolean(equivalentId) && !isCurrent;

  const pickEquivalent = (food: SearchFoodResult) => {
    setQuery("");
    setResults([]);
    onUpdate({
      equivalent_food_id: food.id,
      equivalent_food_name: food.name,
      portion_label: undefined,
      equivalent_nutrients: undefined,
    });
  };

  const clearEquivalent = () => {
    onUpdate({
      equivalent_food_id: undefined,
      equivalent_food_name: undefined,
      portion_label: undefined,
      equivalent_nutrients: undefined,
    });
  };

  const commitGram = (text: string) => {
    setGramText(text);
    const parsed = Number.parseFloat(text);
    // Berat manual menggantikan pilihan foto; acuan setara tetap disimpan sebagai konteks.
    onUpdate({
      estimated_gram:
        Number.isFinite(parsed) && parsed > 0 ? Math.min(MAX_GRAM, Math.round(parsed)) : undefined,
      portion_label: undefined,
    });
  };

  const photos = detail?.portion_photos ?? [];

  return (
    <li className="flex flex-col gap-3 border-b border-border px-4 py-4 last:border-b-0">
      <div className="flex items-center justify-between gap-3">
        <span className="flex min-w-0 items-center gap-2 text-sm font-semibold text-text-primary">
          <SearchX aria-hidden className="h-4 w-4 shrink-0 text-warning" />
          <span className="truncate">{item.name}</span>
        </span>
        <span
          className={cn(
            "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold",
            item.estimated_gram ? "bg-success-light text-success" : "bg-surface-alt text-text-muted"
          )}
        >
          {item.estimated_gram
            ? `${item.estimated_gram} ${unit}${item.portion_label ? ` (porsi ${item.portion_label})` : ""}`
            : "Belum diisi"}
        </span>
      </div>

      {/* Opsi 1: foto porsi makanan setara */}
      <div className="flex flex-col gap-2">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
          Pilih dari foto {isDrink ? "minuman" : "makanan"} setara
        </span>
        {item.equivalent_food_name ? (
          <div className="flex items-center gap-2 text-xs">
            <span className="rounded-full bg-primary-light px-2.5 py-1 font-semibold text-primary">
              Acuan: {item.equivalent_food_name}
            </span>
            <button
              type="button"
              onClick={clearEquivalent}
              aria-label="Ganti makanan setara"
              className="rounded-md p-1 text-text-muted hover:bg-surface-alt hover:text-text-primary"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <div className="relative">
            <Search
              aria-hidden
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Cari yang mirip (mis. ${isDrink ? "Teh" : "Nasi"})`}
              aria-label={`Cari makanan setara untuk ${item.name}`}
              className="h-9 w-full rounded-lg border border-border bg-surface pl-9 pr-9 text-sm outline-none focus:border-primary focus:shadow-focus"
            />
            {searching ? (
              <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-primary" />
            ) : null}
            {query.trim().length >= 2 && results.length > 0 ? (
              <ul className="absolute left-0 right-0 top-full z-dropdown mt-1 overflow-hidden rounded-lg border border-border bg-surface shadow-lg">
                {results.map((f) => (
                  <li key={f.id}>
                    <button
                      type="button"
                      onClick={() => pickEquivalent(f)}
                      className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-primary-light hover:text-primary"
                    >
                      <span className="truncate">{f.name}</span>
                      {f.category?.name ? (
                        <span className="shrink-0 text-[11px] text-text-muted">{f.category.name}</span>
                      ) : null}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        )}

        {loadingDetail ? (
          <span className="flex items-center gap-2 text-xs text-text-muted">
            <Loader2 className="h-3.5 w-3.5 animate-spin" /> Memuat foto porsi...
          </span>
        ) : detailError ? (
          <span className="text-xs text-danger">{detailError}</span>
        ) : item.equivalent_food_id && photos.length === 0 && detail ? (
          <span className="text-xs text-text-muted">
            Makanan ini belum punya foto porsi. Isi berat secara manual di bawah.
          </span>
        ) : null}

        {photos.length > 0 ? (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {photos.map((p) => {
              const active = item.portion_label === p.label && item.estimated_gram === Math.round(p.weight_gram);
              const src = getImageUrl(p.thumbnail_url || p.image_url);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setGramText("");
                    onUpdate({ estimated_gram: Math.round(p.weight_gram), portion_label: p.label });
                  }}
                  className={cn(
                    "relative flex flex-col overflow-hidden rounded-lg border-2 text-left transition-colors",
                    active ? "border-primary" : "border-border hover:border-primary/50"
                  )}
                >
                  <span className="flex aspect-square items-center justify-center bg-surface-alt">
                    {src ? (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img src={src} alt={`Porsi ${p.label}`} className="h-full w-full object-cover" />
                    ) : (
                      <ImageOff className="h-5 w-5 text-text-placeholder" />
                    )}
                  </span>
                  <span className="px-1.5 py-1 text-[11px] font-semibold text-text-primary">
                    {p.label} · {Math.round(p.weight_gram)} {unit}
                  </span>
                  {active ? (
                    <span className="absolute right-1 top-1 rounded-full bg-primary p-0.5 text-white">
                      <Check className="h-3 w-3" />
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      {/* Opsi 2: berat manual */}
      <label htmlFor={`${inputId}-gram`} className="flex flex-col gap-1">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
          Atau isi {isDrink ? "volume" : "berat"} manual
        </span>
        <div className="relative max-w-48">
          <input
            id={`${inputId}-gram`}
            type="number"
            inputMode="numeric"
            min={1}
            max={MAX_GRAM}
            step={5}
            placeholder={isDrink ? "mis. 250" : "mis. 150"}
            value={gramText}
            onChange={(e) => commitGram(e.target.value)}
            className="h-9 w-full rounded-lg border border-border bg-surface pl-3 pr-10 text-sm outline-none focus:border-primary focus:shadow-focus"
          />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-text-muted">
            {unit}
          </span>
        </div>
      </label>
    </li>
  );
}
