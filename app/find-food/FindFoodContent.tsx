"use client";

// [DIUBAH] Revamp modern, clean & fresh Find Food tanpa AI slop.
// Menggunakan Plus Jakarta Sans, visual kategorisasi pangan representatif,
// quick-suggestion chips, serta interactive filter pills.

import { Suspense, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Apple,
  ArrowRight,
  Bean,
  Candy,
  ChevronDown,
  Cookie,
  Croissant,
  Droplet,
  Fish,
  Flame,
  Loader2,
  Package,
  Salad,
  Search,
  Soup,
  Utensils,
  UtensilsCrossed,
  Wheat,
  X,
} from "lucide-react";
import {
  searchFoodsPublic,
  getCategoriesPublic,
  getFoodSearchSuggestions,
} from "@/internal/services/food.service";
import { getImageUrl } from "@/internal/lib/image";
import { useDebounce } from "@/internal/hooks/use-debounce";
import type { FoodSearchResult } from "@/internal/types/food.types";
import { AppHeader } from "@/internal/components/layout/AppHeader";
import {
  useCollab,
  viewerLockLinkProps,
  viewerLockProps,
  VIEWER_LOCK_HINT,
  useCollabStore,
  withCollabParams,
} from "@/internal/domain/collab";
import {
  isUtensilCategory,
  UTENSIL_SECTION_TITLE,
} from "@/internal/components/landing/landingData";
import styles from "./FindFoodContent.module.css";

const MIN_SEARCH_LENGTH = 2;

const FALLBACK_SEARCH_SUGGESTIONS = [
  "Nasi",
  "Buncis Tumis",
  "Ayam Goreng",
  "Tempe Goreng",
  "Telur Dadar",
  "Sayur Sop",
  "Pisang Ambon",
];

type PublicCategory = {
  id: string;
  code: string;
  name: string;
  icon?: string | null;
};

type CategoryVisualMeta = {
  icon: React.ComponentType<{ size?: number; className?: string; "aria-hidden"?: boolean }>;
  accentClass: string;
  examples: string;
};

// Contoh per kategori mengikuti atlas cetak. Nama kategori sendiri diambil dari
// backend; di sini hanya ikon, warna aksen, dan contoh isi agar tidak salah kelompok
// (sebelumnya AK/MDL/KK berisi contoh kategori lain).
const CATEGORY_META: Record<string, CategoryVisualMeta> = {
  MP: {
    icon: Wheat,
    accentClass: styles.accentAmber,
    examples: "Nasi, jagung, mie, umbi-umbian",
  },
  LH: {
    icon: Fish,
    accentClass: styles.accentCoral,
    examples: "Ayam, daging sapi, ikan, telur",
  },
  LN: {
    icon: Bean,
    accentClass: styles.accentSage,
    examples: "Tempe, tahu, kacang-kacangan",
  },
  AS: {
    icon: Salad,
    accentClass: styles.accentEmerald,
    examples: "Sayur bening, sayur tumis, lalapan",
  },
  AB: {
    icon: Apple,
    accentClass: styles.accentOrange,
    examples: "Pisang, pepaya, jeruk, mangga",
  },
  AP: {
    icon: Croissant,
    accentClass: styles.accentSand,
    examples: "Roti, martabak, risoles, pempek",
  },
  AMK: {
    icon: Package,
    accentClass: styles.accentSky,
    examples: "Susu cair, teh kemasan, jus kemasan, minuman berkarbonasi",
  },
  KK: {
    icon: Cookie,
    accentClass: styles.accentGold,
    examples: "Keripik, kerupuk, rempeyek",
  },
  ABK: {
    icon: Flame,
    accentClass: styles.accentRust,
    examples: "Sambal, kecap, saus, cuko",
  },
  AK: {
    icon: Soup,
    accentClass: styles.accentRose,
    examples: "Mie bakso, soto ayam, rawon, burger, kentang goreng",
  },
  MDL: {
    icon: Droplet,
    accentClass: styles.accentTerracotta,
    examples: "Minyak goreng, mentega, margarin, santan",
  },
  GK: {
    icon: Candy,
    accentClass: styles.accentViolet,
    examples: "Gula, susu kental manis, cokelat, es krim",
  },
  AH: {
    icon: Utensils,
    accentClass: styles.accentSlate,
    examples: "Piring, mangkuk, gelas, sendok, centong",
  },
};

const DEFAULT_CATEGORY_META: CategoryVisualMeta = {
  icon: UtensilsCrossed,
  accentClass: styles.accentDefault,
  examples: "Daftar referensi porsi pangan",
};

type PhotoFilter = "all" | "series" | "range" | "guide";
type FoodTypeFilter = "" | "food" | "drink";

function FindFoodBody() {
  const searchParams = useSearchParams();
  const { send, isConnected, isViewer } = useCollab();
  const followingUserId = useCollabStore((state) => state.followingUserId);
  const remoteSearch = useCollabStore((state) => state.remoteSearch);

  const queryFromUrl = searchParams.get("q") ?? "";
  const roomParam = searchParams.get("room");
  const inviteParam = searchParams.get("invite");
  const isFollowing = Boolean(followingUserId);

  const remoteQuery =
    isFollowing &&
    remoteSearch?.query &&
    remoteSearch.userId === followingUserId
      ? remoteSearch.query
      : null;

  const sourceQuery = remoteQuery ?? queryFromUrl;
  const [searchTerm, setSearchTerm] = useState(sourceQuery);
  const [previousSourceQuery, setPreviousSourceQuery] =
    useState(sourceQuery);

  // [DIUBAH] URL browser dan leader kolaborasi boleh menjadi sumber query.
  if (sourceQuery !== previousSourceQuery) {
    setPreviousSourceQuery(sourceQuery);
    setSearchTerm(sourceQuery);
  }

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedPhotoType, setSelectedPhotoType] =
    useState<PhotoFilter>("all");
  const [selectedFoodType, setSelectedFoodType] =
    useState<FoodTypeFilter>("");

  const controlsLocked = isViewer || isFollowing;
  const debouncedSearch = useDebounce(searchTerm, 300);
  const normalizedQuery = debouncedSearch.trim();
  const canSearch = normalizedQuery.length >= MIN_SEARCH_LENGTH;

  const {
    data: categories = [],
    isLoading: isCategoriesLoading,
    isError: isCategoriesError,
  } = useQuery<PublicCategory[]>({
    queryKey: ["public-categories"],
    queryFn: getCategoriesPublic,
    staleTime: 5 * 60 * 1000,
  });

  // Alat makan (AH) bukan kelompok pangan: grid utama hanya berisi 12 kategori
  // makanan, sedangkan AH dirender di bawahnya dengan judul tersendiri.
  const foodCategories = categories.filter(
    (category) => !isUtensilCategory(category.code)
  );
  const utensilCategories = categories.filter((category) =>
    isUtensilCategory(category.code)
  );

  const { data: dynamicSuggestions = [] } = useQuery<string[]>({
    queryKey: ["public-food-suggestions"],
    queryFn: getFoodSearchSuggestions,
    staleTime: 5 * 60 * 1000,
  });

  const suggestionsList = useMemo(() => {
    return dynamicSuggestions.length > 0
      ? dynamicSuggestions
      : FALLBACK_SEARCH_SUGGESTIONS;
  }, [dynamicSuggestions]);

  const {
    data: searchResults = [],
    isFetching: isSearching,
    isError: isSearchError,
  } = useQuery<FoodSearchResult[]>({
    queryKey: ["public-search", normalizedQuery, selectedFoodType],
    queryFn: () =>
      searchFoodsPublic(normalizedQuery, selectedFoodType, 100),
    enabled: canSearch,
    staleTime: 30 * 1000,
  });

  const filteredResults = useMemo(() => {
    return searchResults.filter((food) => {
      const categoryMatches =
        selectedCategory === "all" ||
        food.category?.code === selectedCategory;

      const photoTypeMatches =
        selectedPhotoType === "all" ||
        food.photo_type === selectedPhotoType;

      return categoryMatches && photoTypeMatches;
    });
  }, [searchResults, selectedCategory, selectedPhotoType]);

  const hasActiveFilters =
    selectedCategory !== "all" ||
    selectedPhotoType !== "all" ||
    selectedFoodType !== "";

  const resetFilters = () => {
    setSelectedCategory("all");
    setSelectedPhotoType("all");
    setSelectedFoodType("");
  };

  const clearSearch = () => {
    setSearchTerm("");
    resetFilters();
  };

  // q tetap dapat dibagikan dan dipertahankan saat refresh/navigasi.
  useEffect(() => {
    if (typeof window === "undefined" || isViewer || isFollowing) return;

    const url = new URL(window.location.href);
    const currentQuery = url.searchParams.get("q") ?? "";
    let changed = false;

    if (
      normalizedQuery.length >= MIN_SEARCH_LENGTH &&
      currentQuery !== normalizedQuery
    ) {
      url.searchParams.set("q", normalizedQuery);
      changed = true;
    }

    if (
      normalizedQuery.length < MIN_SEARCH_LENGTH &&
      url.searchParams.has("q")
    ) {
      url.searchParams.delete("q");
      changed = true;
    }

    if (!changed) return;

    const queryString = url.searchParams.toString();
    window.history.replaceState(
      null,
      "",
      `${url.pathname}${queryString ? `?${queryString}` : ""}`
    );

    if (isConnected) {
      send("viewport_update", {
        page: window.location.pathname,
        path: window.location.pathname + window.location.search,
        scroll_x: window.scrollX,
        scroll_y: window.scrollY,
      });
    }
  }, [normalizedQuery, isViewer, isFollowing, isConnected, send]);

  useEffect(() => {
    if (!isConnected || !canSearch || isViewer || isFollowing) return;

    send("food_search", {
      query: normalizedQuery,
      filters: {},
    });
  }, [
    normalizedQuery,
    canSearch,
    isConnected,
    isViewer,
    isFollowing,
    send,
  ]);

  // Satu renderer kartu dipakai untuk grid pangan dan bagian Alat Makan agar
  // perilaku kolaborasi (kunci viewer, parameter room/invite) tetap identik.
  const renderCategoryCard = (category: PublicCategory) => {
    const meta = CATEGORY_META[category.code] ?? DEFAULT_CATEGORY_META;
    const IconComp = meta.icon;

    return (
      <Link
        key={category.id}
        href={withCollabParams(`/find-food/category/${category.code}`, {
          room: roomParam,
          invite: inviteParam,
        })}
        {...viewerLockLinkProps(isViewer)}
        className={`${styles.categoryCard} ${meta.accentClass} ${
          isViewer ? styles.lockedLink : ""
        }`}
      >
        <div className={styles.categoryCardHeader}>
          <div className={styles.categoryIconWrap}>
            <IconComp size={20} aria-hidden className={styles.categoryIcon} />
          </div>
        </div>

        <div className={styles.categoryCardBody}>
          <h3 className={styles.categoryName}>{category.name}</h3>
          <p className={styles.categoryExamples}>{meta.examples}</p>
        </div>

        <div className={styles.categoryCardFooter}>
          <span className={styles.categoryActionText}>Lihat porsi</span>
          <ArrowRight size={15} aria-hidden className={styles.categoryArrow} />
        </div>
      </Link>
    );
  };

  return (
    <main className={styles.catalogPage}>
      {/* ── Hero Search Section ── */}
      <section className={styles.heroSection} aria-labelledby="find-food-title">
        <div className={styles.heroInner}>
          <h1 id="find-food-title" className={styles.heroTitle}>
            Temukan Referensi Porsi Makanan
          </h1>

          <p className={styles.heroDescription}>
            Cari makanan berdasarkan nama atau kode untuk melihat referensi
            visual porsi dan informasi gizinya.
          </p>

          <div className={styles.searchPanel}>
            <Search
              size={20}
              aria-hidden
              className={styles.searchIcon}
            />

            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder={
                controlsLocked
                  ? isFollowing
                    ? "Mengikuti pencarian rekan…"
                    : "Pencarian dikunci (mode Can view)"
                  : "Cari nama atau kode makanan, misal: Nasi Goreng, MP-01..."
              }
              {...viewerLockProps(controlsLocked)}
              className={styles.searchInput}
              aria-label="Cari makanan"
            />

            {isSearching ? (
              <Loader2
                size={18}
                className={styles.searchLoader}
                aria-label="Memuat hasil"
              />
            ) : normalizedQuery.length > 0 ? (
              <button
                type="button"
                className={styles.clearSearchButton}
                onClick={clearSearch}
                disabled={controlsLocked}
                aria-label="Hapus pencarian"
              >
                <X size={16} aria-hidden />
              </button>
            ) : null}
          </div>

          {/* Quick suggestions chips */}
          <div className={styles.suggestionsRow}>
            <span className={styles.suggestionsLabel}>Sering dicari:</span>
            <div className={styles.suggestionsList}>
              {suggestionsList.slice(0, 8).map((keyword) => (
                <button
                  key={keyword}
                  type="button"
                  disabled={controlsLocked}
                  onClick={() => {
                    if (!controlsLocked) {
                      setSearchTerm(keyword);
                    }
                  }}
                  className={styles.suggestionChip}
                >
                  {keyword}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Main Content Section ── */}
      <section className={styles.contentSection} aria-live="polite">
        <div className={styles.contentInner}>
          {isViewer ? (
            <p className={styles.viewerNotice}>{VIEWER_LOCK_HINT}</p>
          ) : null}

          {normalizedQuery.length > 0 && !canSearch ? (
            <section className={styles.noticeCard}>
              <Search size={20} aria-hidden />
              <div>
                <h2>Masukkan kata kunci yang lebih lengkap</h2>
                <p>
                  Ketik minimal {MIN_SEARCH_LENGTH} karakter untuk mencari
                  makanan.
                </p>
              </div>
            </section>
          ) : null}

          {/* ── Katalog Kategori (Saat Tidak Ada Query) ── */}
          {normalizedQuery.length === 0 ? (
            <section
              className={styles.categoriesSection}
              aria-labelledby="food-categories-title"
            >
              <div className={styles.sectionHeading}>
                <div>
                  <p className={styles.sectionEyebrow}>Jelajahi Katalog</p>
                  <h2 id="food-categories-title">Kategori Makanan</h2>
                </div>

                <p className={styles.sectionSubtext}>
                  Pilih kategori untuk melihat daftar makanan dan referensi
                  porsi terstandarisasi.
                </p>
              </div>

              {isCategoriesLoading ? (
                <div
                  className={styles.categoryGrid}
                  aria-label="Memuat kategori"
                >
                  {Array.from({ length: 8 }, (_, index) => (
                    <span key={index} className={styles.categorySkeleton} />
                  ))}
                </div>
              ) : isCategoriesError ? (
                <section className={styles.noticeCard}>
                  <UtensilsCrossed size={22} aria-hidden />
                  <div>
                    <h2>Kategori belum dapat dimuat</h2>
                    <p>
                      Periksa koneksi backend lalu coba muat ulang halaman ini.
                    </p>
                  </div>
                </section>
              ) : (
                <>
                  <div className={styles.categoryGrid}>
                    {foodCategories.map(renderCategoryCard)}
                  </div>

                  {/* Bagian terpisah untuk AH; hanya muncul bila backend mengirimnya
                      agar tidak ada judul tanpa kartu. */}
                  {utensilCategories.length > 0 ? (
                    <div className={styles.utensilBlock}>
                      <h3 className={styles.utensilTitle}>
                        {UTENSIL_SECTION_TITLE}
                      </h3>
                      <div className={styles.categoryGrid}>
                        {utensilCategories.map(renderCategoryCard)}
                      </div>
                    </div>
                  ) : null}
                </>
              )}
            </section>
          ) : null}

          {/* ── Hasil Pencarian ── */}
          {canSearch ? (
            <section
              className={styles.resultsSection}
              aria-labelledby="search-results-title"
            >
              <div className={styles.resultsTopbar}>
                <div>
                  <p className={styles.sectionEyebrow}>Hasil pencarian</p>
                  <h2 id="search-results-title">
                    {isSearching
                      ? "Mencari makanan…"
                      : `Hasil untuk “${normalizedQuery}”`}
                  </h2>
                </div>

                {!isSearching ? (
                  <span className={styles.resultsCount}>
                    {filteredResults.length} hasil
                  </span>
                ) : null}
              </div>

              {/* ── Interactive Filter Bar ── */}
              <div className={styles.filterBar}>
                {/* Tipe Pangan Segment */}
                <div className={styles.filterGroup}>
                  <span className={styles.filterLabel}>Jenis:</span>
                  <div className={styles.pillGroup}>
                    <button
                      type="button"
                      disabled={controlsLocked}
                      onClick={() => setSelectedFoodType("")}
                      className={`${styles.filterPill} ${
                        selectedFoodType === "" ? styles.filterPillActive : ""
                      }`}
                    >
                      Semua
                    </button>
                    <button
                      type="button"
                      disabled={controlsLocked}
                      onClick={() => setSelectedFoodType("food")}
                      className={`${styles.filterPill} ${
                        selectedFoodType === "food" ? styles.filterPillActive : ""
                      }`}
                    >
                      Makanan
                    </button>
                    <button
                      type="button"
                      disabled={controlsLocked}
                      onClick={() => setSelectedFoodType("drink")}
                      className={`${styles.filterPill} ${
                        selectedFoodType === "drink" ? styles.filterPillActive : ""
                      }`}
                    >
                      Minuman
                    </button>
                  </div>
                </div>

                <div className={styles.filterDivider} />

                {/* Referensi Visual Segment */}
                <div className={styles.filterGroup}>
                  <span className={styles.filterLabel}>Format Porsi:</span>
                  <div className={styles.pillGroup}>
                    <button
                      type="button"
                      disabled={controlsLocked}
                      onClick={() => setSelectedPhotoType("all")}
                      className={`${styles.filterPill} ${
                        selectedPhotoType === "all" ? styles.filterPillActive : ""
                      }`}
                    >
                      Semua
                    </button>
                    <button
                      type="button"
                      disabled={controlsLocked}
                      onClick={() => setSelectedPhotoType("series")}
                      className={`${styles.filterPill} ${
                        selectedPhotoType === "series" ? styles.filterPillActive : ""
                      }`}
                    >
                      Series (A-D)
                    </button>
                    <button
                      type="button"
                      disabled={controlsLocked}
                      onClick={() => setSelectedPhotoType("range")}
                      className={`${styles.filterPill} ${
                        selectedPhotoType === "range" ? styles.filterPillActive : ""
                      }`}
                    >
                      Rentang
                    </button>
                    <button
                      type="button"
                      disabled={controlsLocked}
                      onClick={() => setSelectedPhotoType("guide")}
                      className={`${styles.filterPill} ${
                        selectedPhotoType === "guide" ? styles.filterPillActive : ""
                      }`}
                    >
                      Panduan
                    </button>
                  </div>
                </div>

                <div className={styles.filterDivider} />

                {/* Kategori Dropdown */}
                <div className={styles.categorySelectWrap}>
                  <select
                    value={selectedCategory}
                    onChange={(event) =>
                      setSelectedCategory(event.target.value)
                    }
                    disabled={controlsLocked}
                    className={styles.categorySelect}
                    aria-label="Filter kategori"
                  >
                    <option value="all">Semua Kategori</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.code}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={14}
                    aria-hidden
                    className={styles.selectArrow}
                  />
                </div>

                {hasActiveFilters ? (
                  <button
                    type="button"
                    className={styles.resetFiltersButton}
                    onClick={resetFilters}
                    disabled={controlsLocked}
                  >
                    Reset Filter
                  </button>
                ) : null}
              </div>

              {isSearchError ? (
                <section className={styles.noticeCard}>
                  <Search size={22} aria-hidden />
                  <div>
                    <h2>Hasil pencarian belum dapat dimuat</h2>
                    <p>
                      Pastikan backend Atlas Makananku aktif, lalu coba ulangi
                      pencarian.
                    </p>
                  </div>
                </section>
              ) : null}

              {!isSearchError &&
              !isSearching &&
              filteredResults.length === 0 ? (
                <section className={styles.emptyState}>
                  <div className={styles.emptyIcon}>
                    <Search size={24} aria-hidden />
                  </div>

                  <h3>
                    {searchResults.length === 0
                      ? "Makanan tidak ditemukan"
                      : "Tidak ada hasil yang sesuai dengan filter"}
                  </h3>

                  <p>
                    {searchResults.length === 0
                      ? "Coba gunakan kata kunci umum (misal: 'nasi', 'buncis', 'ayam'), nama lokal, atau kode kategori."
                      : "Ubah atau reset filter untuk menampilkan kembali semua hasil pencarian."}
                  </p>

                  {searchResults.length === 0 ? (
                    <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-xs text-text-muted">
                      <span>Rekomendasi kata kunci:</span>
                      {suggestionsList.slice(0, 7).map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          onClick={() => setSearchTerm(suggestion)}
                          className="rounded-md border border-border bg-surface px-2.5 py-1 font-medium text-primary hover:border-primary cursor-pointer transition-colors"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  ) : null}

                  {hasActiveFilters ? (
                    <button
                      type="button"
                      className={styles.emptyAction}
                      onClick={resetFilters}
                      disabled={controlsLocked}
                    >
                      Reset Filter
                    </button>
                  ) : null}
                </section>
              ) : null}

              {!isSearchError &&
              (isSearching || filteredResults.length > 0) ? (
                <div className={styles.foodGrid}>
                  {isSearching && searchResults.length === 0
                    ? Array.from({ length: 8 }, (_, index) => (
                        <span key={index} className={styles.foodSkeleton} />
                      ))
                    : filteredResults.map((food) => {
                        const foodHref = withCollabParams(
                          `/find-food/${food.id}`,
                          {
                            room: roomParam,
                            invite: inviteParam,
                          },
                          {
                            q: normalizedQuery,
                          }
                        );

                        return (
                          <Link
                            key={food.id}
                            href={foodHref}
                            {...viewerLockLinkProps(isViewer)}
                            onClick={(event) => {
                              if (isViewer) {
                                event.preventDefault();
                                return;
                              }

                              if (isConnected && !isFollowing) {
                                send("food_select", {
                                  food_id: food.id,
                                  food_name: food.name,
                                });
                              }
                            }}
                            className={`${styles.foodCard} ${
                              isViewer ? styles.lockedLink : ""
                            }`}
                          >
                            <div className={styles.foodVisual} aria-hidden>
                              {food.image_url || food.thumbnail_url ? (
                                <img
                                  src={getImageUrl(
                                    food.image_url || food.thumbnail_url
                                  )}
                                  alt={food.name}
                                  className={styles.foodRealImg}
                                  loading="lazy"
                                />
                              ) : (
                                <div className={styles.foodPlaceholder}>
                                  <UtensilsCrossed size={28} />
                                  <span>{food.code}</span>
                                </div>
                              )}

                              <span
                                className={`${styles.photoBadge} ${
                                  food.photo_type === "series"
                                    ? styles.seriesBadge
                                    : food.photo_type === "range"
                                      ? styles.rangeBadge
                                      : styles.guideBadge
                                }`}
                              >
                                {food.photo_type === "series"
                                  ? "Series"
                                  : food.photo_type === "range"
                                    ? "Range"
                                    : "Guide"}
                              </span>
                            </div>

                            <div className={styles.foodInfo}>
                              <div className={styles.foodMeta}>
                                <span className={styles.foodCode}>
                                  {food.code}
                                </span>

                                <span className={styles.foodCategoryTag}>
                                  {food.category?.name ?? "Umum"}
                                </span>
                              </div>

                              <h3 className={styles.foodTitle}>{food.name}</h3>

                              {food.local_name ? (
                                <p className={styles.foodLocalName}>
                                  {food.local_name}
                                </p>
                              ) : null}

                              <div className={styles.foodCardFooter}>
                                <span className={styles.viewDetailText}>
                                  Lihat porsi
                                </span>
                                <ArrowRight
                                  size={14}
                                  aria-hidden
                                  className={styles.foodArrow}
                                />
                              </div>
                            </div>
                          </Link>
                        );
                      })}
                </div>
              ) : null}
            </section>
          ) : null}
        </div>
      </section>
    </main>
  );
}

export function FindFoodContent() {
  return (
    <div className={styles.pageShell}>
      <AppHeader />

      <Suspense fallback={null}>
        <FindFoodBody />
      </Suspense>
    </div>
  );
}
