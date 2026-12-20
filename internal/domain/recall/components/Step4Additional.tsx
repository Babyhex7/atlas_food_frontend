"use client";

import { useState, useEffect, useRef, useId, useCallback } from "react";
import {
  ArrowRight,
  Camera,
  Check,
  CupSoda,
  Info,
  Loader2,
  Plus,
  Search,
  SearchX,
  Sparkles,
  Trash2,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { getFoodDetailPublic, searchFoodsPublic } from "@/internal/services/food.service";
import { getApiErrorMessage } from "@/internal/pkg/utils/apiError";
import { getPublicAssociatedFoods } from "@/internal/domain/food/services/foodService";
import type { FoodSearchResult } from "@/internal/types/food.types";
import type { RecallFood, AdditionalItem } from "../types/recall";
import { getImageUrl, hideBrokenImage } from "@/internal/lib/image";
import {
  Banner,
  Button,
  Card,
  Chip,
  EmptyState,
  StepHeader,
  StepNav,
  StepShell,
} from "./ui/Primitives";
import { cn } from "@/internal/lib/cn";

/**
 * Satuan takaran bahan tambahan beserta perkiraan gramnya. Konversi ini harus
 * sama dengan additionalToGram di backend (submission/service.go) — backend yang
 * menghitung gizi final, di sini hanya untuk menampilkan perkiraan berat.
 */
export const ADDITIONAL_UNITS: { value: string; label: string; gram: number }[] = [
  { value: "g", label: "gram", gram: 1 },
  { value: "ml", label: "ml", gram: 1 },
  { value: "sdt", label: "sdt", gram: 5 },
  { value: "sdm", label: "sdm", gram: 15 },
  { value: "gelas", label: "gelas", gram: 240 },
  { value: "buah", label: "buah", gram: 15 },
  { value: "potong", label: "potong", gram: 15 },
  { value: "porsi", label: "porsi", gram: 15 },
];

export function gramPerUnit(unit: string): number {
  return ADDITIONAL_UNITS.find((u) => u.value === unit)?.gram ?? 15;
}

/** Satuan berat langsung (g/ml) memakai rentang & langkah yang lebih besar. */
function amountBounds(unit: string) {
  return unit === "g" || unit === "ml"
    ? { min: 1, max: 2000, step: 5 }
    : { min: 0.5, max: 50, step: 0.5 };
}

export function clampAmount(value: number, unit: string): number {
  const { min, max } = amountBounds(unit);
  if (!Number.isFinite(value) || value <= 0) return min;
  return Math.min(max, Math.max(min, Math.round(value * 2) / 2));
}

export function formatAmount(value: number, unit: string): string {
  return `${value} ${unit}`;
}

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

interface AdditionalSearchProps {
  foodName: string;
  onSelect: (item: {
    food_id?: string;
    name: string;
    unit: string;
    amount_value: number;
    source?: "recommendation" | "search" | "custom";
  }) => void;
}

export function AdditionalSearchBox({ foodName, onSelect }: AdditionalSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<FoodSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownId = useId();

  const debouncedQuery = useDebounce(query.trim(), 280);

  useEffect(() => {
    if (debouncedQuery.length < 2) {
      return;
    }

    let isCancelled = false;
    const timer = setTimeout(() => {
      setLoading(true);
      searchFoodsPublic(debouncedQuery, "", 12, "additional")
        .then((data) => {
          if (!isCancelled) {
            setResults(data);
            setIsOpen(true);
          }
        })
        .catch(() => {
          if (!isCancelled) {
            setResults([]);
          }
        })
        .finally(() => {
          if (!isCancelled) {
            setLoading(false);
          }
        });
    }, 0);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [debouncedQuery]);

  // Tutup dropdown saat klik di luar komponen
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleChoose = (food: FoodSearchResult) => {
    onSelect({
      food_id: food.id,
      name: food.name,
      unit: "porsi",
      amount_value: 1,
      source: "search",
    });
    setQuery("");
    setResults([]);
    setIsOpen(false);
  };

  const handleAddCustom = () => {
    if (!query.trim()) return;
    onSelect({
      name: query.trim(),
      unit: "porsi",
      amount_value: 1,
      source: "custom",
    });
    setQuery("");
    setResults([]);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative flex items-center">
        <Search className="absolute left-3.5 h-4 w-4 text-text-muted pointer-events-none" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!isOpen && e.target.value.trim().length >= 2) {
              setIsOpen(true);
            }
          }}
          onFocus={() => {
            if (results.length > 0 || query.trim().length >= 2) {
              setIsOpen(true);
            }
          }}
          placeholder={`Cari bahan tambahan untuk ${foodName} (mis. sambal, minyak, kecap, kerupuk)`}
          aria-label={`Cari bahan tambahan untuk ${foodName}`}
          aria-controls={dropdownId}
          className="h-10 w-full rounded-lg border border-border bg-surface pl-10 pr-9 text-xs sm:text-sm text-text-primary placeholder:text-text-placeholder transition-colors focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
        />
        {loading ? (
          <Loader2 className="absolute right-3 h-4 w-4 animate-spin text-primary" />
        ) : query ? (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setResults([]);
              setIsOpen(false);
              inputRef.current?.focus();
            }}
            className="absolute right-2.5 rounded-full p-1 text-text-muted hover:bg-surface-alt hover:text-text-primary"
            aria-label="Bersihkan pencarian"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        ) : null}
      </div>

      {/* Dropdown Pencarian */}
      {isOpen && query.trim().length >= 2 && (
        <div
          id={dropdownId}
          className="absolute z-30 mt-1.5 max-h-72 w-full overflow-y-auto rounded-xl border border-border bg-surface p-1.5 shadow-lg shadow-black/5 animate-in fade-in slide-in-from-top-1 duration-150"
        >
          {loading && results.length === 0 ? (
            <div className="flex items-center justify-center gap-2 py-6 text-xs text-text-muted">
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              <span>Mencari bahan tambahan...</span>
            </div>
          ) : results.length > 0 ? (
            <ul className="flex flex-col gap-0.5">
              {results.map((food) => (
                <li key={food.id}>
                  <button
                    type="button"
                    onClick={() => handleChoose(food)}
                    className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-xs sm:text-sm transition-colors hover:bg-surface-alt active:bg-primary-light"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {food.image_url || food.thumbnail_url ? (
                        <img
                          src={getImageUrl(food.image_url || food.thumbnail_url)}
                          alt=""
                          onError={hideBrokenImage}
                          className="h-8 w-8 rounded-md object-cover border border-border shrink-0 bg-surface-alt"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-surface-alt text-text-muted">
                          <UtensilsCrossed className="h-3.5 w-3.5" />
                        </div>
                      )}
                      <div className="flex flex-col min-w-0">
                        <span className="font-medium text-text-primary truncate">{food.name}</span>
                        {food.local_name && food.local_name !== food.name ? (
                          <span className="text-xs text-text-muted truncate">{food.local_name}</span>
                        ) : null}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {food.category?.name ? (
                        <span className="rounded-full bg-surface-alt px-2 py-0.5 text-[11px] font-medium text-text-muted">
                          {food.category.name}
                        </span>
                      ) : null}
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary-light text-primary hover:bg-primary hover:text-white transition-colors">
                        <Plus className="h-3.5 w-3.5" />
                      </span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          ) : !loading ? (
            <div className="flex flex-col items-center justify-center gap-2 py-4 px-3 text-center">
              <SearchX className="h-6 w-6 text-text-muted" />
              <p className="text-xs text-text-muted">
                Tidak ada makanan cocok dengan <span className="font-semibold text-text-primary">&ldquo;{query}&rdquo;</span>.
              </p>
              <button
                type="button"
                onClick={handleAddCustom}
                className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-primary-light px-3 py-1.5 text-xs font-semibold text-primary hover:bg-primary hover:text-white transition-colors"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambahkan &ldquo;{query}&rdquo; sebagai bahan tambahan
              </button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

type PhotoOption = { id: string; label: string; weight_gram: number; image_url: string; thumbnail_url?: string | null };

/**
 * Pemilih takaran bahan tambahan dari foto porsi atlas. Reviewer meminta bahan
 * tambahan tidak terkunci di "Secukupnya": selain stepper/berat manual, kini
 * bisa memilih foto porsi (mis. foto cuko pempek F sampai I).
 * Foto dimuat saat panel dibuka saja, supaya Step 4 tidak memanggil API
 * untuk setiap bahan tambahan sekaligus.
 */
function AdditionalPhotoPicker({
  foodId,
  activeLabel,
  onPick,
}: {
  foodId: string;
  activeLabel?: string;
  onPick: (photo: PhotoOption) => void;
}) {
  const [state, setState] = useState<{ photos: PhotoOption[]; error: string | null } | null>(null);

  useEffect(() => {
    let cancelled = false;
    getFoodDetailPublic(foodId)
      .then((d) => {
        if (!cancelled) setState({ photos: (d?.portion_photos ?? []) as PhotoOption[], error: null });
      })
      .catch((e) => {
        if (!cancelled) setState({ photos: [], error: getApiErrorMessage(e, "Gagal memuat foto porsi.") });
      });
    return () => {
      cancelled = true;
    };
  }, [foodId]);

  if (!state) {
    return (
      <p className="flex items-center gap-2 text-xs text-text-muted">
        <Loader2 aria-hidden className="h-3.5 w-3.5 animate-spin" /> Memuat foto porsi...
      </p>
    );
  }
  if (state.error) return <p className="text-xs text-danger">{state.error}</p>;
  if (state.photos.length === 0) {
    return (
      <p className="text-xs text-text-muted">
        Bahan ini belum punya foto porsi. Gunakan jumlah dan satuan di atas.
      </p>
    );
  }
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
      {state.photos.map((p) => {
        const src = getImageUrl(p.thumbnail_url || p.image_url);
        const active = activeLabel === p.label;
        return (
          <button
            key={p.id}
            type="button"
            onClick={() => onPick(p)}
            className={cn(
              "flex flex-col overflow-hidden rounded-lg border-2 text-left transition-colors",
              active ? "border-primary" : "border-border hover:border-primary/50"
            )}
          >
            <span className="flex aspect-square items-center justify-center bg-surface-alt">
              {src ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img onError={hideBrokenImage} src={src} alt={`Porsi ${p.label}`} className="h-full w-full object-cover" />
              ) : null}
            </span>
            <span className="px-1.5 py-1 text-[11px] font-semibold text-text-primary">
              {p.label} · {Math.round(p.weight_gram)} g
            </span>
          </button>
        );
      })}
    </div>
  );
}

interface Props {
  foods: RecallFood[];
  onSetAdditionals: (foodId: string, additionals: AdditionalItem[]) => void;
  onContinue: () => void;
  onBack: () => void;
}

export function Step4Additional({ foods, onSetAdditionals, onContinue, onBack }: Props) {
  const [foodAdditionals, setFoodAdditionals] = useState<Record<string, AdditionalItem[]>>(() =>
    Object.fromEntries(foods.map((f) => [f.food.id, f.additionals ?? []]))
  );

  // Makanan terkait (associated foods) dinamis per makanan dari konfigurasi admin
  const [dynamicAssociated, setDynamicAssociated] = useState<
    Record<
      string,
      { food_id?: string; name: string; unit: string; defaultVal: number; isDefault?: boolean }[]
    >
  >({});

  useEffect(() => {
    let isMounted = true;
    for (const rf of foods) {
      const foodId = rf.food.id;
      if (!dynamicAssociated[foodId]) {
        getPublicAssociatedFoods(foodId)
          .then((res) => {
            if (!isMounted) return;
            if (res && res.length > 0) {
              const mapped = res.map((item) => ({
                food_id: item.associated_food_id,
                name: item.associated_food?.name || item.associated_food_id,
                unit: "sdm",
                defaultVal: 1,
                isDefault: item.is_default,
              }));
              setDynamicAssociated((prev) => ({ ...prev, [foodId]: mapped }));
            }
          })
          .catch(() => {
            // Abaikan error / fallback ke default
          });
      }
    }
    return () => {
      isMounted = false;
    };
  }, [foods, dynamicAssociated]);

  const addOrUpdateItem = useCallback(
    (
      foodId: string,
      item: {
        food_id?: string;
        name: string;
        unit: string;
        amount_value: number;
        source?: "recommendation" | "search" | "custom";
      }
    ) => {
      setFoodAdditionals((prev) => {
        const existing = prev[foodId] ?? [];
        if (existing.some((a) => a.name.toLowerCase() === item.name.toLowerCase())) {
          return prev;
        }
        // Semua sumber (rekomendasi, pencarian, kustom) punya takaran yang bisa
        // diatur — dulu item hasil pencarian tercatat "Secukupnya" tanpa berat.
        const unit = item.unit || "porsi";
        const amountValue = clampAmount(item.amount_value, unit);
        const nextItems: AdditionalItem[] = [
          ...existing,
          {
            food_id: item.food_id,
            name: item.name,
            amount: formatAmount(amountValue, unit),
            amount_value: amountValue,
            unit,
            source: item.source ?? "recommendation",
          },
        ];
        onSetAdditionals(foodId, nextItems);
        return {
          ...prev,
          [foodId]: nextItems,
        };
      });
    },
    [onSetAdditionals]
  );

  const updateAmount = (foodId: string, name: string, value: string) => {
    const parsed = Number.parseFloat(value);
    setFoodAdditionals((prev) => {
      const nextItems = (prev[foodId] ?? []).map((a) => {
        if (a.name !== name) return a;
        const numVal = clampAmount(parsed, a.unit);
        // Diubah manual: label foto tidak lagi mewakili takaran ini.
        return { ...a, amount_value: numVal, amount: formatAmount(numVal, a.unit), portion_label: undefined };
      });
      onSetAdditionals(foodId, nextItems);
      return {
        ...prev,
        [foodId]: nextItems,
      };
    });
  };

  const updateUnit = (foodId: string, name: string, newUnit: string) => {
    setFoodAdditionals((prev) => {
      const nextItems = (prev[foodId] ?? []).map((a) => {
        if (a.name !== name) return a;
        // Pertahankan perkiraan berat saat ganti satuan: 1 sdm → 15 gram.
        const grams = (a.amount_value || 1) * gramPerUnit(a.unit);
        const numVal = clampAmount(grams / gramPerUnit(newUnit), newUnit);
        return {
          ...a,
          unit: newUnit,
          amount_value: numVal,
          amount: formatAmount(numVal, newUnit),
          portion_label: undefined,
        };
      });
      onSetAdditionals(foodId, nextItems);
      return {
        ...prev,
        [foodId]: nextItems,
      };
    });
  };

  /** Takaran dari foto: satuan jadi gram persis sesuai berat foto porsi. */
  const setFromPhoto = (foodId: string, name: string, photo: PhotoOption) => {
    setFoodAdditionals((prev) => {
      const nextItems = (prev[foodId] ?? []).map((a) => {
        if (a.name !== name) return a;
        const grams = clampAmount(photo.weight_gram, "g");
        return {
          ...a,
          unit: "g",
          amount_value: grams,
          amount: formatAmount(grams, "g"),
          portion_label: photo.label,
        };
      });
      onSetAdditionals(foodId, nextItems);
      return { ...prev, [foodId]: nextItems };
    });
  };

  // Bahan tambahan yang panel fotonya sedang terbuka (kunci: foodId + nama).
  const [photoOpen, setPhotoOpen] = useState<string | null>(null);

  const removeItem = (foodId: string, name: string) => {
    setFoodAdditionals((prev) => {
      const nextItems = (prev[foodId] ?? []).filter((a) => a.name !== name);
      onSetAdditionals(foodId, nextItems);
      return {
        ...prev,
        [foodId]: nextItems,
      };
    });
  };

  /** Simpan seluruh bahan tambahan ke session sebelum berpindah langkah */
  const persist = () => {
    foods.forEach((f) => onSetAdditionals(f.food.id, foodAdditionals[f.food.id] ?? []));
  };

  const handleContinue = () => {
    persist();
    onContinue();
  };

  const handleBack = () => {
    persist();
    onBack();
  };

  if (foods.length === 0) {
    return (
      <StepShell>
        <StepHeader title="Bahan Tambahan" />
        <EmptyState>Belum ada makanan pada sesi makan ini.</EmptyState>
        <StepNav>
          <Button variant="secondary" onClick={onBack}>
            Kembali
          </Button>
          <Button icon={ArrowRight} iconPosition="right" onClick={onContinue}>
            Lanjut
          </Button>
        </StepNav>
      </StepShell>
    );
  }

  return (
    <StepShell>
      <StepHeader
        title="Bahan Tambahan"
        subtitle="Atur jumlah bahan tambahan (bumbu, sambal, minyak, kerupuk, gula) yang Anda konsumsi bersama makanan di bawah. Opsional, namun dianjurkan agar asupan gizi lebih akurat."
      />

      <Banner icon={Info} tone="info">
        <strong>Tips Ahli Gizi:</strong> Makanan seperti ikan goreng sering menyerap minyak (sekitar 1 sdm)
        dan kerap dinikmati dengan sambal atau perasan jeruk nipis. Takaran bisa diisi lewat jumlah dan
        satuan, atau dipilih dari foto porsi bila tersedia.
      </Banner>

      <div className="flex flex-col gap-6">
        {foods.map((rf) => {
          const items = foodAdditionals[rf.food.id] ?? [];
          const ItemIcon = rf.food_type === "drink" ? CupSoda : UtensilsCrossed;

          return (
            <Card key={rf.food.id} className="relative overflow-visible">
              {/* Header Makanan Utama */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3.5">
                <div className="flex items-center gap-3">
                  {rf.portion?.image_url || rf.food.image_url || rf.food.thumbnail_url ? (
                    <img
                      src={getImageUrl(rf.portion?.image_url || rf.food.image_url || rf.food.thumbnail_url)}
                      alt=""
                      onError={hideBrokenImage}
                      className="h-11 w-11 rounded-lg object-cover border border-border shrink-0 bg-surface-alt"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-alt text-text-muted">
                      <ItemIcon className="h-5 w-5" />
                    </div>
                  )}
                  <div>
                    <h2 className="text-base font-bold text-text-primary leading-snug">{rf.food.name}</h2>
                    <p className="text-xs text-text-muted">
                      {rf.food.category?.name ? `${rf.food.category.name} • ` : ""}
                      Makanan Utama
                    </p>
                  </div>
                </div>

                {rf.portion ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface-alt px-3 py-1 text-xs font-semibold text-text-primary">
                    <span>Porsi:</span>
                    <span className="font-mono text-primary font-bold">{rf.portion.portion_gram}g</span>
                  </span>
                ) : null}
              </div>

              {/* Search Bar Makanan Tambahan Terpadu */}
              <div className="mb-4">
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-text-secondary">
                  <Search className="h-3.5 w-3.5 text-primary" />
                  <span>Cari Bahan Tambahan:</span>
                </label>
                <AdditionalSearchBox
                  foodName={rf.food.name}
                  onSelect={(item) => addOrUpdateItem(rf.food.id, item)}
                />
              </div>

              {/* Rekomendasi Cepat (Quick Chips) */}
              {dynamicAssociated[rf.food.id] && dynamicAssociated[rf.food.id].length > 0 ? (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-text-muted">
                    <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                    <span>Rekomendasi Cepat:</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {dynamicAssociated[rf.food.id].map((condiment) => {
                      const isAdded = items.some(
                        (fa) =>
                          (condiment.food_id && fa.food_id === condiment.food_id) ||
                          fa.name.toLowerCase() === condiment.name.toLowerCase()
                      );
                      return (
                        <Chip
                          key={condiment.food_id || condiment.name}
                          active={isAdded}
                          onClick={() =>
                            isAdded
                              ? removeItem(rf.food.id, condiment.name)
                              : addOrUpdateItem(rf.food.id, {
                                food_id: condiment.food_id,
                                name: condiment.name,
                                unit: condiment.unit || "sdm",
                                amount_value: condiment.defaultVal || 1,
                                source: "recommendation",
                              })
                          }
                        >
                          {isAdded ? (
                            <Check aria-hidden className="h-3 w-3 text-white" />
                          ) : (
                            <Plus aria-hidden className="h-3 w-3" />
                          )}
                          <span>{condiment.name}</span>
                        </Chip>
                      );
                    })}
                  </div>
                </div>
              ) : null}

              {/* Daftar Pelengkap yang Sudah Ditambahkan */}
              {items.length > 0 ? (
                <div className="mt-5 border-t border-border pt-4">
                  <div className="mb-2.5 flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                      Bahan Tambahan yang Dipakai ({items.length})
                    </span>
                    <span className="text-[11px] text-text-muted">
                      Atur jumlah & satuan sesuai yang dikonsumsi
                    </span>
                  </div>

                  <ul className="flex flex-col gap-2.5">
                    {items.map((item) => {
                      const unit = item.unit || "porsi";
                      const bounds = amountBounds(unit);
                      const value = item.amount_value || bounds.min;
                      const approxGram = Math.round(value * gramPerUnit(unit));
                      const isDirectWeight = unit === "g" || unit === "ml";

                      return (
                        <li
                          key={item.name}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border/80 bg-surface-alt/50 p-2.5 sm:px-3.5 sm:py-2.5 transition-colors"
                        >
                          <div className="flex flex-col min-w-0 flex-1">
                            <span className="text-sm font-semibold text-text-primary truncate">
                              {item.name}
                            </span>
                            {item.portion_label ? (
                              <span className="text-[11px] text-primary">Dari foto porsi {item.portion_label}</span>
                            ) : !isDirectWeight ? (
                              <span className="text-[11px] text-text-muted">≈ {approxGram} g</span>
                            ) : null}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {/* Stepper jumlah [-] [ 1 ] [+] — berlaku untuk semua item */}
                            <div className="flex items-center rounded-lg border border-border bg-surface shadow-2xs">
                              <button
                                type="button"
                                onClick={() =>
                                  updateAmount(rf.food.id, item.name, String(value - bounds.step))
                                }
                                disabled={value <= bounds.min}
                                aria-label={`Kurangi ${item.name}`}
                                className="flex h-8 w-7 items-center justify-center text-text-muted hover:bg-surface-alt hover:text-text-primary rounded-l-lg transition-colors font-bold text-sm disabled:opacity-40"
                              >
                                -
                              </button>
                              <input
                                type="number"
                                min={bounds.min}
                                max={bounds.max}
                                step={bounds.step}
                                inputMode="decimal"
                                value={value}
                                onChange={(e) => updateAmount(rf.food.id, item.name, e.target.value)}
                                aria-label={`Jumlah ${item.name}`}
                                className="h-8 w-14 border-x border-border bg-transparent text-center font-mono text-xs font-semibold text-text-primary focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  updateAmount(rf.food.id, item.name, String(value + bounds.step))
                                }
                                disabled={value >= bounds.max}
                                aria-label={`Tambah ${item.name}`}
                                className="flex h-8 w-7 items-center justify-center text-text-muted hover:bg-surface-alt hover:text-text-primary rounded-r-lg transition-colors font-bold text-sm disabled:opacity-40"
                              >
                                +
                              </button>
                            </div>

                            <select
                              value={unit}
                              onChange={(e) => updateUnit(rf.food.id, item.name, e.target.value)}
                              aria-label={`Satuan ${item.name}`}
                              className="h-8 rounded-lg border border-border bg-surface px-2 text-xs font-semibold text-text-secondary focus:border-primary focus:outline-none"
                            >
                              {ADDITIONAL_UNITS.map((u) => (
                                <option key={u.value} value={u.value}>
                                  {u.label}
                                </option>
                              ))}
                            </select>

                            {item.food_id ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setPhotoOpen((cur) =>
                                    cur === `${rf.food.id}:${item.name}` ? null : `${rf.food.id}:${item.name}`
                                  )
                                }
                                aria-label={`Pilih takaran ${item.name} dari foto`}
                                title="Pilih dari foto porsi"
                                className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:bg-primary-light hover:text-primary transition-colors"
                              >
                                <Camera className="h-4 w-4" />
                              </button>
                            ) : null}

                            {/* Tombol Hapus */}
                            <button
                              type="button"
                              onClick={() => removeItem(rf.food.id, item.name)}
                              aria-label={`Hapus ${item.name}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-text-muted hover:bg-danger-light hover:text-danger transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          {item.food_id && photoOpen === `${rf.food.id}:${item.name}` ? (
                            <div className="w-full basis-full pt-2">
                              <AdditionalPhotoPicker
                                foodId={item.food_id}
                                activeLabel={item.portion_label}
                                onPick={(photo) => setFromPhoto(rf.food.id, item.name, photo)}
                              />
                            </div>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : (
                <div className="mt-4 rounded-lg border border-dashed border-border/80 bg-surface-alt/30 p-3.5 text-center text-xs text-text-muted">
                  Belum ada bahan tambahan untuk makanan ini.
                </div>
              )}
            </Card>
          );
        })}
      </div>

      <StepNav>
        <Button variant="secondary" onClick={handleBack}>
          Kembali ke Porsi
        </Button>
        <Button icon={ArrowRight} iconPosition="right" onClick={handleContinue}>
          Lanjut ke Tinjau
        </Button>
      </StepNav>
    </StepShell>
  );
}
