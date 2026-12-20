"use client";

import { useState, useEffect, useRef, useCallback, useMemo, useId } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  ArrowRight,
  CupSoda,
  Info,
  Loader2,
  Plus,
  Search,
  SearchX,
  Sparkles,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { getCategoriesPublic, searchFoodsPublic } from "@/internal/services/food.service";
import { getApiErrorMessage } from "@/internal/pkg/utils/apiError";
import type { SearchFoodResult } from "@/internal/domain/food/types/food";
import type { RecallFood, MissingFood, AdditionalItem } from "../types/recall";
import { AddonPromptModal } from "./AddonPromptModal";
import { shouldPromptAddons } from "../utils/addonSuggestions";
import { useCollab } from "@/internal/domain/collab";
import { Banner, Button, StepHeader, StepNav, StepShell } from "./ui/Primitives";
import { cn } from "@/internal/lib/cn";
import { getImageUrl, hideBrokenImage } from "@/internal/lib/image";

/**
 * Panjang minimum query. Disamakan dengan halaman Cari Makanan dan pencarian
 * Bahan Tambahan (2 huruf) supaya perilaku pencarian seragam di seluruh aplikasi.
 */
const MIN_QUERY_LENGTH = 2;

interface Props {
  mealType: string;
  addedFoods: RecallFood[];
  missingFoods: MissingFood[];
  onAddFood: (food: SearchFoodResult, type: "food" | "drink") => void;
  onRemoveFood: (foodId: string) => void;
  onAddMissing: (missing: MissingFood) => void;
  onUpdateMissing: (name: string, patch: Partial<MissingFood>) => void;
  onRemoveMissing: (name: string) => void;
  onSetAdditionals: (foodId: string, additionals: AdditionalItem[]) => void;
  onContinue: () => void;
  onBack: () => void;
}

function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

type SearchStatus = "idle" | "loading" | "success" | "error";

function FoodSearchBox({
  label,
  placeholder,
  foodType,
  mealType,
  addedIds,
  onAdd,
  onAddMissing,
}: {
  label: string;
  placeholder: string;
  foodType: "food" | "drink";
  /** Nama waktu makan aktif — ikut dikirim ke room agar feed aktivitas benar. */
  mealType: string;
  addedIds: Set<string>;
  onAdd: (food: SearchFoodResult, type: "food" | "drink") => void;
  onAddMissing: (missing: MissingFood) => void;
}) {
  const [query, setQuery] = useState("");
  // Hasil disimpan bersama query asalnya. Dengan begitu seluruh state turunan
  // (loading, error, dropdown terbuka) bisa dihitung dari perbandingan query —
  // tidak perlu meng-“reset” state lewat efek, yang memicu cascading render.
  const [settled, setSettled] = useState<{
    query: string;
    results: SearchFoodResult[];
    error: string | null;
  } | null>(null);
  const [dismissedQuery, setDismissedQuery] = useState<string | null>(null);
  const [duplicateNotice, setDuplicateNotice] = useState<string | null>(null);
  const [highlight, setHighlight] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listboxId = useId();

  const debouncedQuery = useDebounce(query.trim(), 300);
  const { send, isConnected, isFollowing } = useCollab();
  // Saat mengikuti rekan, layar kita adalah cerminan miliknya — menyiarkan
  // pencarian sendiri hanya membuat indikator "sedang mencari" saling tumpang
  // tindih. Aturan yang sama sudah dipakai di halaman Cari Makanan.
  const canBroadcast = isConnected && !isFollowing;

  const isSearchable = debouncedQuery.length >= MIN_QUERY_LENGTH;
  const tooShort = debouncedQuery.length > 0 && !isSearchable;
  const isSettled = settled?.query === debouncedQuery;

  // Semua state tampilan diturunkan, bukan disinkronkan.
  const results = isSearchable && isSettled ? settled.results : [];
  const status: SearchStatus = !isSearchable
    ? "idle"
    : !isSettled
      ? "loading"
      : settled.error
        ? "error"
        : "success";
  const errorMessage = duplicateNotice ?? (isSearchable && isSettled ? settled.error : null);
  const open = isSearchable && dismissedQuery !== debouncedQuery;

  // Tutup dropdown saat klik di luar komponen.
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setDismissedQuery(debouncedQuery);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [debouncedQuery]);

  // Pencarian ke API. Tidak ada setState sinkron di badan efek — state hanya
  // ditulis dari callback async saat respons benar-benar tiba.
  useEffect(() => {
    if (debouncedQuery.length < MIN_QUERY_LENGTH) return;

    let cancelled = false;

    if (canBroadcast) {
      send("food_search", { query: debouncedQuery, filters: { food_type: foodType } });
    }

    searchFoodsPublic(debouncedQuery, foodType, 10)
      .then((found) => {
        if (cancelled) return;
        // Normalisasi ulang di sisi konsumen: apa pun bentuk response, state ini
        // harus selalu array supaya render tidak pernah menyentuh null.
        setSettled({
          query: debouncedQuery,
          results: Array.isArray(found) ? found : [],
          error: null,
        });
        setHighlight(0);
      })
      .catch((e) => {
        if (cancelled) return;
        // Error dimunculkan ke UI. Sebelumnya kegagalan (mis. token kedaluwarsa
        // atau backend mati) ditelan diam-diam sehingga search terlihat "rusak".
        setSettled({
          query: debouncedQuery,
          results: [],
          error: getApiErrorMessage(e, "Pencarian gagal. Periksa koneksi Anda."),
        });
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, foodType, canBroadcast, send]);

  const resetSearch = useCallback(() => {
    setQuery("");
    setSettled(null);
    setDismissedQuery(null);
    setDuplicateNotice(null);
  }, []);

  const handleSelect = useCallback(
    (food: SearchFoodResult) => {
      if (addedIds.has(food.id)) {
        setDuplicateNotice(`"${food.name}" sudah ada di daftar.`);
        return;
      }
      // Backend mengirim food_type; kalau tidak ada, pakai jenis kotak pencarian.
      onAdd(food, food.food_type ?? foodType);
      if (canBroadcast) {
        send("food_select", { food_id: food.id, food_name: food.name });
        // meal_type harus nama waktu makan ("Sarapan"), bukan jenis kotak
        // pencarian ("food"/"drink") — feed aktivitas rekan membacanya apa adanya.
        send("meal_add", { meal_type: mealType, food_id: food.id, food_name: food.name });
      }
      resetSearch();
      inputRef.current?.focus();
    },
    [addedIds, onAdd, foodType, mealType, canBroadcast, send, resetSearch]
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      setDismissedQuery(debouncedQuery);
      return;
    }
    if (!open || results.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => (h + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => (h - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const picked = results[highlight];
      if (picked) handleSelect(picked);
    }
  };

  const showMissingHint = status === "success" && results.length === 0;
  const TypeIcon = foodType === "drink" ? CupSoda : UtensilsCrossed;

  return (
    <div ref={containerRef} className="flex flex-col gap-2">
      <label
        htmlFor={`${listboxId}-input`}
        className="text-xs font-semibold uppercase tracking-[0.07em] text-text-muted"
      >
        {label}
      </label>

      <div className="relative flex gap-2">
        <div className="relative flex-1">
          <Search
            aria-hidden
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
          />
          <input
            id={`${listboxId}-input`}
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-controls={listboxId}
            aria-autocomplete="list"
            autoComplete="off"
            className="h-10 w-full rounded-lg border border-border bg-surface pl-10 pr-10 text-sm text-text-primary outline-none transition-colors placeholder:text-text-placeholder focus:border-primary focus:shadow-focus"
            placeholder={placeholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setDuplicateNotice(null);
              setDismissedQuery(null);
            }}
            onKeyDown={handleKeyDown}
            onFocus={() => setDismissedQuery(null)}
          />
          {status === "loading" ? (
            <Loader2
              aria-hidden
              className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-primary"
            />
          ) : null}
        </div>

        <Button
          icon={Plus}
          onClick={() => results[0] && handleSelect(results[0])}
          disabled={results.length === 0}
          aria-label={`Tambah hasil teratas ke daftar`}
        >
          Tambah
        </Button>
      </div>

      {/* Petunjuk & error selalu terlihat — inilah yang dulu hilang sehingga
          pencarian terasa tidak berfungsi padahal hanya kurang karakter. */}
      {tooShort ? (
        <p className="text-xs text-text-muted">
          Ketik minimal {MIN_QUERY_LENGTH} karakter untuk mulai mencari.
        </p>
      ) : null}

      {errorMessage ? (
        <p role="alert" className="flex items-center gap-2 text-xs text-danger">
          <AlertCircle aria-hidden className="h-4 w-4 shrink-0" />
          {errorMessage}
        </p>
      ) : null}

      {/* Dropdown hasil */}
      {open && (status === "success" || status === "loading") ? (
        <div className="relative">
          <div
            id={listboxId}
            role="listbox"
            className="absolute left-0 right-0 top-1 z-dropdown overflow-hidden rounded-lg border border-border bg-surface shadow-lg"
          >
            {status === "loading" && results.length === 0 ? (
              <p className="px-4 py-3 text-xs text-text-muted">Mencari…</p>
            ) : null}

            {results.map((food, i) => {
              const already = addedIds.has(food.id);
              return (
                <button
                  key={food.id}
                  type="button"
                  role="option"
                  aria-selected={i === highlight}
                  disabled={already}
                  onMouseEnter={() => setHighlight(i)}
                  onClick={() => handleSelect(food)}
                  className={cn(
                    "flex w-full items-center gap-3 border-b border-border px-4 py-2.5 text-left text-sm transition-colors last:border-b-0",
                    already
                      ? "cursor-not-allowed text-text-disabled"
                      : "text-text-secondary hover:bg-primary-light hover:text-primary",
                    i === highlight && !already && "bg-primary-light text-primary"
                  )}
                >
                  {food.image_url || food.thumbnail_url ? (
                    <img
                      src={getImageUrl(food.image_url || food.thumbnail_url)}
                      alt=""
                      onError={hideBrokenImage}
                      className="h-10 w-10 rounded-lg object-cover border border-border shrink-0 bg-surface-alt"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-alt text-text-muted">
                      <TypeIcon aria-hidden className="h-4 w-4" />
                    </div>
                  )}
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-medium">{food.name}</span>
                    {food.local_name ? (
                      <span className="truncate text-xs text-text-muted">{food.local_name}</span>
                    ) : null}
                  </div>
                  {already ? (
                    <span className="text-xs font-semibold shrink-0">Sudah ditambahkan</span>
                  ) : food.category ? (
                    <span className="rounded-full bg-surface-alt px-2 py-px text-xs text-text-muted shrink-0">
                      {food.category.name}
                    </span>
                  ) : null}
                </button>
              );
            })}

            {showMissingHint ? (
              <div className="flex flex-col gap-1.5 bg-surface-alt px-4 py-3 text-xs text-text-muted border-t border-border">
                <div className="flex items-center gap-1.5">
                  <Sparkles aria-hidden className="h-3.5 w-3.5 shrink-0 text-primary" />
                  <span className="font-medium text-text-primary">Makanan tidak ditemukan di katalog?</span>
                </div>
                <div className="flex flex-wrap items-center gap-1">
                  <span>Klik untuk</span>
                  <button
                    type="button"
                    className="font-semibold text-primary underline underline-offset-2 hover:text-primary-dark"
                    onClick={() => {
                      onAddMissing({ name: debouncedQuery, food_type: foodType });
                      resetSearch();
                    }}
                  >
                    catat &quot;{debouncedQuery}&quot; secara manual
                  </button>
                  <span>lalu perkirakan porsinya pada langkah berikutnya.</span>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}

type CategoryOption = { id: string; code: string; name: string };

/**
 * Baris item yang dicatat manual: kategori (estimasi porsi diisi di Step 3). Item ini tidak
 * punya nilai gizi, tapi berat & kategorinya memberi peneliti cukup konteks
 * untuk menambahkannya ke katalog atau menaksir asupannya.
 */
function MissingFoodRow({
  item,
  categories,
  onUpdate,
  onRemove,
}: {
  item: MissingFood;
  categories: CategoryOption[];
  onUpdate: (patch: Partial<MissingFood>) => void;
  onRemove: () => void;
}) {
  const isDrink = item.food_type === "drink";
  const inputId = useId();

  return (
    <li className="flex flex-col gap-2.5 border-b border-border px-4 py-3 last:border-b-0">
      <div className="flex items-center gap-3">
        {isDrink ? (
          <CupSoda aria-hidden className="h-4 w-4 shrink-0 text-text-muted" />
        ) : (
          <SearchX aria-hidden className="h-4 w-4 shrink-0 text-text-muted" />
        )}
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-text-primary">
          {item.name}
        </span>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Hapus catatan ${item.name}`}
          className="rounded-md p-1 text-text-muted transition-colors hover:bg-danger-light hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Trash2 aria-hidden className="h-4 w-4" />
        </button>
      </div>

      {/* Estimasi berat dipindah ke Step 3 (Estimasi Porsi) agar item manual
          diperkirakan dengan cara yang sama seperti item database: lewat foto
          makanan setara atau berat manual. Di sini cukup kategorinya. */}
      <div className="grid grid-cols-1 gap-2 pl-7 sm:grid-cols-2">
        <label htmlFor={`${inputId}-category`} className="flex flex-col gap-1">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
            Kategori
          </span>
          <select
            id={`${inputId}-category`}
            value={item.category_id ?? ""}
            onChange={(e) => {
              const picked = categories.find((c) => c.id === e.target.value);
              onUpdate({
                category_id: picked?.id,
                category_name: picked?.name,
              });
            }}
            className="h-9 w-full rounded-lg border border-border bg-surface px-3 text-sm text-text-primary outline-none transition-colors focus:border-primary focus:shadow-focus"
          >
            <option value="">Pilih kategori…</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
      </div>
    </li>
  );
}

/** Kategori publik, tanpa duplikat nama (data lama punya dua "Makanan Pokok"). */
function useCategoryOptions(): CategoryOption[] {
  const { data } = useQuery<CategoryOption[]>({
    queryKey: ["public-categories"],
    queryFn: getCategoriesPublic,
    staleTime: 5 * 60 * 1000,
  });
  return useMemo(() => {
    const seen = new Set<string>();
    return (Array.isArray(data) ? data : []).filter((c) => {
      const key = c.name.trim().toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [data]);
}

/** Satu baris item database di daftar Step 2, beserta ringkasan bahan tambahannya. */
function AddedFoodRow({
  rf,
  onRemove,
  onEditAddons,
}: {
  rf: RecallFood;
  onRemove: () => void;
  onEditAddons?: () => void;
}) {
  const ItemIcon = rf.food_type === "drink" ? CupSoda : UtensilsCrossed;
  const addons = rf.additionals ?? [];
  return (
    <li className="flex items-center gap-3 border-b border-border px-4 py-2.5 last:border-b-0">
      {rf.food.image_url || rf.food.thumbnail_url ? (
        <img
          src={getImageUrl(rf.food.image_url || rf.food.thumbnail_url)}
          alt=""
          onError={hideBrokenImage}
          className="h-10 w-10 rounded-lg object-cover border border-border shrink-0 bg-surface-alt"
          loading="lazy"
        />
      ) : (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-alt text-text-muted">
          <ItemIcon aria-hidden className="h-5 w-5" />
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm font-medium text-text-primary">{rf.food.name}</span>
        {addons.length > 0 ? (
          <span className="truncate text-xs text-text-muted">
            + {addons.map((a) => a.name).join(", ")}
          </span>
        ) : rf.food.local_name ? (
          <span className="truncate text-xs text-text-muted">{rf.food.local_name}</span>
        ) : null}
      </div>
      {onEditAddons ? (
        <button
          type="button"
          onClick={onEditAddons}
          className="shrink-0 rounded-md px-2 py-1 text-xs font-semibold text-primary hover:bg-primary-light"
        >
          {addons.length > 0 ? "Ubah tambahan" : "+ Tambahan"}
        </button>
      ) : null}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Hapus ${rf.food.name}`}
        className="rounded-md p-1.5 text-text-muted transition-colors hover:bg-danger-light hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <Trash2 aria-hidden className="h-4 w-4" />
      </button>
    </li>
  );
}

/** Kelompok daftar (Makanan / Minuman) supaya keduanya terlihat terpisah jelas. */
function AddedGroup({
  title,
  icon: Icon,
  items,
  onRemoveFood,
  onEditAddons,
}: {
  title: string;
  icon: typeof UtensilsCrossed;
  items: RecallFood[];
  onRemoveFood: (foodId: string) => void;
  onEditAddons: (rf: RecallFood) => void;
}) {
  if (items.length === 0) return null;
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-surface-alt px-4 py-3">
        <span className="flex items-center gap-2 text-sm font-semibold text-text-secondary">
          <Icon aria-hidden className="h-4 w-4 text-primary" />
          {title}
        </span>
        <span className="rounded-full bg-border px-2 py-px text-xs font-medium text-text-muted">
          {items.length} item
        </span>
      </div>
      <ul>
        {items.map((rf) => (
          <AddedFoodRow
            key={rf.food.id}
            rf={rf}
            onRemove={() => onRemoveFood(rf.food.id)}
            onEditAddons={shouldPromptAddons(rf.food) ? () => onEditAddons(rf) : undefined}
          />
        ))}
      </ul>
    </div>
  );
}

export function Step2AddFood({
  mealType,
  addedFoods,
  missingFoods,
  onAddFood,
  onRemoveFood,
  onAddMissing,
  onUpdateMissing,
  onRemoveMissing,
  onSetAdditionals,
  onContinue,
  onBack,
}: Props) {
  const categories = useCategoryOptions();
  const canContinue = addedFoods.length > 0 || missingFoods.length > 0;
  const addedIds = useMemo(() => new Set(addedFoods.map((f) => f.food.id)), [addedFoods]);
  const foodItems = addedFoods.filter((f) => f.food_type !== "drink");
  const drinkItems = addedFoods.filter((f) => f.food_type === "drink");

  // Hidangan yang sedang ditanyakan bahan tambahannya (pop-up).
  const [promptFor, setPromptFor] = useState<{ food: SearchFoodResult; type: "food" | "drink" } | null>(
    null
  );

  // Setiap hidangan yang baru ditambahkan langsung ditanya tambahannya, kecuali
  // Makanan Siap Saji (sudah lengkap) dan alat makan.
  const handleAdd = useCallback(
    (food: SearchFoodResult, type: "food" | "drink") => {
      onAddFood(food, type);
      if (shouldPromptAddons(food)) setPromptFor({ food, type });
    },
    [onAddFood]
  );

  const promptExisting = promptFor
    ? addedFoods.find((f) => f.food.id === promptFor.food.id)?.additionals ?? []
    : [];

  return (
    <StepShell>
      <StepHeader
        title={`Apa yang Anda konsumsi saat ${mealType}?`}
        subtitle="Cari makanan dan minuman yang Anda konsumsi pada kotak masing-masing."
      />

      <Banner icon={Info}>
        Setelah menambahkan hidangan, Anda akan ditanya bahan tambahannya. Misalnya untuk Nasi
        Goreng: telur, udang, kecap, atau kerupuk, agar perhitungan gizinya lebih akurat.
      </Banner>

      {/* Makanan dan minuman dipisah dalam dua kotak berbeda (arahan reviewer):
          kotak minuman hanya mencari item minuman, begitu pula sebaliknya. */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-4">
          <FoodSearchBox
            label="Tambah makanan"
            placeholder="Cari makanan (mis. Nasi Goreng, Ayam Goreng, Bubur)"
            foodType="food"
            mealType={mealType}
            addedIds={addedIds}
            onAdd={handleAdd}
            onAddMissing={onAddMissing}
          />
        </div>
        <div className="rounded-xl border border-info-border bg-info-light/40 p-4">
          <FoodSearchBox
            label="Tambah minuman"
            placeholder="Cari minuman (mis. Air Putih, Kopi, Teh, Susu)"
            foodType="drink"
            mealType={mealType}
            addedIds={addedIds}
            onAdd={handleAdd}
            onAddMissing={onAddMissing}
          />
        </div>
      </div>

      {addedFoods.length > 0 ? (
        <div className="flex gap-2 rounded-lg border border-primary-border bg-primary-light px-4 py-2 text-xs text-primary">
          <Info aria-hidden className="mt-px h-4 w-4 shrink-0" />
          Ukuran porsi dan jumlah bahan tambahan diatur pada langkah berikutnya.
        </div>
      ) : null}

      <AddedGroup
        title="Makanan"
        icon={UtensilsCrossed}
        items={foodItems}
        onRemoveFood={onRemoveFood}
        onEditAddons={(rf) => setPromptFor({ food: rf.food, type: rf.food_type })}
      />
      <AddedGroup
        title="Minuman"
        icon={CupSoda}
        items={drinkItems}
        onRemoveFood={onRemoveFood}
        onEditAddons={(rf) => setPromptFor({ food: rf.food, type: rf.food_type })}
      />

      {/* ── Item yang dicatat manual ───────────────────────────────────── */}
      {missingFoods.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-warning-border bg-surface">
          <div className="flex items-center justify-between gap-3 border-b border-warning-border bg-warning-light px-4 py-3">
            <span className="flex items-center gap-2 text-sm font-semibold text-warning">
              <SearchX aria-hidden className="h-4 w-4 shrink-0" />
              Dicatat manual
            </span>
            <span className="rounded-full bg-surface px-2 py-px text-xs font-medium text-warning">
              {missingFoods.length} item
            </span>
          </div>

          <p className="border-b border-border px-4 py-2 text-xs leading-relaxed text-text-muted">
            Item ini belum ada di basis data. Pilih kategorinya di sini, lalu perkirakan porsinya
            pada langkah Estimasi Porsi. Catatan ini dikirim bersama laporan agar tim gizi bisa
            menambahkannya.
          </p>

          <ul>
            {missingFoods.map((mf) => (
              <MissingFoodRow
                key={mf.name}
                item={mf}
                categories={categories}
                onUpdate={(patch) => onUpdateMissing(mf.name, patch)}
                onRemove={() => onRemoveMissing(mf.name)}
              />
            ))}
          </ul>
        </div>
      ) : null}

      <StepNav>
        <Button variant="secondary" onClick={onBack}>
          Kembali
        </Button>
        <Button
          icon={ArrowRight}
          iconPosition="right"
          onClick={onContinue}
          disabled={!canContinue}
        >
          Lanjut ke Estimasi Porsi
        </Button>
      </StepNav>

      {promptFor ? (
        <AddonPromptModal
          key={promptFor.food.id}
          food={promptFor.food}
          foodType={promptFor.type}
          existing={promptExisting}
          onClose={() => setPromptFor(null)}
          onSave={(items) => {
            onSetAdditionals(promptFor.food.id, items);
            setPromptFor(null);
          }}
        />
      ) : null}
    </StepShell>
  );
}
