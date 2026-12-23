"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import type { PortionPhoto } from "@/internal/types/food.types";
import { getImageUrl, isGuideType, isRangeType } from "@/internal/lib/image";
import { Image as ImageIcon, ChevronLeft, ChevronRight, Eye, EyeOff } from "lucide-react";
import { AnnotationHoverOverlay } from "@/internal/domain/annotation/components/AnnotationHoverOverlay";
import { usePublishedAnnotationsByFood } from "@/internal/domain/annotation/hooks/useAnnotationQueries";
import type { FoodImage } from "@/internal/domain/annotation/types/annotation";
import { cn } from "@/internal/lib/cn";
import { findAreaForPhoto, findPhotoIndexForArea } from "@/internal/lib/portionAreaMatch";

const PHOTO_TYPE_COLORS = {
  series: "#2563EB", // blue-600
  guide: "#D97706",  // amber-600
  range: "#059669",  // emerald-600
} as const;

interface PortionPhotoViewerProps {
  photos: PortionPhoto[];
  photoType?: "series" | "range" | "guide" | string;
  foodId?: string;
  activeIndex?: number;
  onSelect?: (index: number) => void;
}

// ─── Foto tunggal dengan fallback (tanpa zoom full-image) ─────────────────────
function PhotoImg({
  src,
  alt,
  className,
}: {
  src: string | null | undefined;
  alt: string;
  className?: string;
}) {
  const [errored, setErrored] = useState(false);
  const resolved = getImageUrl(src);

  if (!resolved || errored) {
    return (
      <div className={`flex flex-col items-center justify-center text-muted-foreground/30 bg-muted/20 ${className ?? ""}`}>
        <ImageIcon className="w-12 h-12 mb-2" />
        <span className="text-xs">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      className={className}
      onError={() => setErrored(true)}
      draggable={false}
    />
  );
}

// ─── Tampilan Range — 1 foto makanan sama atau foto potongan, gradasi ukuran kecil ke besar ────
function RangePhotoView({
  photos,
  foodId,
  visiblePolygons,
  setVisiblePolygons,
  selectedAreaId,
  setSelectedAreaId,
  activeIndex,
  onSelect,
}: {
  photos: PortionPhoto[];
  foodId?: string;
  visiblePolygons: boolean;
  setVisiblePolygons: (v: boolean) => void;
  selectedAreaId: string | null;
  setSelectedAreaId: (id: string | null) => void;
  activeIndex: number;
  onSelect: (i: number) => void;
}) {
  const [currentAreas, setCurrentAreas] = useState<FoodImage["areas"]>([]);

  // 1. Deteksi apakah ada foto potongan komposit (seperti Gurame LH-34_cut.jpg atau Patin LH-31_cut.jpg)
  const cutPhoto = photos.find((p) => p.image_url?.includes('_cut.'));
  // 2. Deteksi apakah porsi memiliki foto piring yang berbeda per tingkatan (seperti Kakap LH-32, Nila LH-33, Lele LH-35)
  const hasDistinctPerPortionImages = !cutPhoto && photos.some((p) => p.image_url !== photos[0]?.image_url);

  // Foto yang aktif ditampilkan di hero canvas
  const activePhoto = photos[activeIndex] || photos[0];
  const displayedPhoto = cutPhoto || (hasDistinctPerPortionImages ? activePhoto : photos[0]);
  const foodImageId = displayedPhoto?.food_image_id || activePhoto?.food_image_id || photos[0]?.food_image_id;

  // Sinkronisasi dua arah: Saat user hover/klik bagian di foto, otomatis pilih porsi terkait
  const handleAreaSelect = useCallback((area: FoodImage["areas"][number]) => {
    setSelectedAreaId(area.id);
    // Label diprioritaskan agar kepala & ekor yang beratnya sama (mis. Patin 59g) tidak tertukar
    const matchedIdx = findPhotoIndexForArea(photos, area);
    if (matchedIdx !== -1 && matchedIdx !== activeIndex) {
      onSelect(matchedIdx);
    }
  }, [photos, activeIndex, onSelect, setSelectedAreaId]);

  // Sinkronisasi terbalik: Saat activeIndex berubah dari klik tombol porsi, highlight area terkait di kanvas
  useEffect(() => {
    if (!currentAreas || currentAreas.length === 0) return;
    const curr = photos[activeIndex];
    if (!curr) return;

    const matchedArea = findAreaForPhoto(currentAreas, curr);

    if (matchedArea && matchedArea.id !== selectedAreaId) {
      setSelectedAreaId(matchedArea.id);
    }
  }, [activeIndex, currentAreas, photos, selectedAreaId, setSelectedAreaId]);

  if (!displayedPhoto) return null;

  return (
    <div className="space-y-6">
      {/* Main foto aktif — seragam & clean seperti Series */}
      <div className="bg-white rounded-xl border border-border overflow-hidden shadow-xs">
        <div className="aspect-[16/9] min-h-[320px] max-h-[480px] md:max-h-[520px] w-full bg-slate-50/40 relative flex items-center justify-center">
          <PhotoImg
            src={displayedPhoto.image_url}
            alt="Foto porsi range"
            className="w-full h-full object-contain animate-fade-in"
          />

          {/* Interactive Polygons Overlay */}
          <AnnotationHoverOverlay
            foodImageId={foodImageId}
            foodId={foodId}
            visiblePolygons={visiblePolygons}
            selectedAreaId={selectedAreaId}
            highlightColor={PHOTO_TYPE_COLORS.range}
            onAreaSelect={handleAreaSelect}
            onLoadedAreas={setCurrentAreas}
          />

          {/* Toggle Polygon Visibility */}
          {currentAreas.length > 0 && (
            <button
              type="button"
              onClick={() => setVisiblePolygons(!visiblePolygons)}
              className="absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md bg-white/95 text-text-primary border border-border hover:bg-white transition-fast shadow-xs cursor-pointer"
              title={visiblePolygons ? "Sembunyikan batas area" : "Tampilkan batas area"}
            >
              {visiblePolygons ? <Eye size={13} className="text-emerald-600" /> : <EyeOff size={13} className="text-text-muted" />}
              <span>{visiblePolygons ? "Area: ON" : "Area: OFF"}</span>
            </button>
          )}

          {/* Navigasi panah kiri/kanan pada foto utama */}
          {activeIndex > 0 && (
            <button
              type="button"
              onClick={() => onSelect(activeIndex - 1)}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full bg-white/90 text-text-primary border border-border hover:bg-white transition-fast shadow-xs cursor-pointer"
              aria-label="Porsi sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
          {activeIndex < photos.length - 1 && (
            <button
              type="button"
              onClick={() => onSelect(activeIndex + 1)}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full bg-white/90 text-text-primary border border-border hover:bg-white transition-fast shadow-xs cursor-pointer"
              aria-label="Porsi berikutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Clean Info Strip di bawah foto */}
        {activePhoto && (
          <div className="px-4 py-2.5 bg-surface border-t border-border flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-bold text-sm text-text-primary shrink-0">
                Porsi {activePhoto.label}
              </span>
              <span className="text-text-muted">·</span>
              <span className="font-bold text-emerald-600 font-mono text-sm shrink-0">
                {activePhoto.weight_gram} gram
              </span>
              {activePhoto.description && !activePhoto.description.startsWith("food_image:") && (
                <>
                  <span className="text-text-muted">·</span>
                  <span className="text-text-muted truncate max-w-[220px]">
                    {activePhoto.description}
                  </span>
                </>
              )}
            </div>

            <span className="text-[11px] text-text-muted font-medium shrink-0">
              {activeIndex + 1} dari {photos.length} porsi
            </span>
          </div>
        )}
      </div>

      {/* Pilihan ukuran / bagian potongan */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-text-secondary">
            {cutPhoto ? "Pilih bagian potongan:" : "Pilih ukuran porsi:"}
          </span>
          <span className="text-text-muted text-[11px] font-mono">{photos.length} porsi</span>
        </div>

        {hasDistinctPerPortionImages ? (
          <div className="flex gap-3 overflow-x-auto py-1 px-0.5 snap-x snap-mandatory scroll-smooth hide-scrollbar">
            {photos.map((photo, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => onSelect(index)}
                  className={cn(
                    "relative shrink-0 snap-center rounded-lg overflow-hidden border transition-fast outline-none w-32 md:w-40 aspect-[16/9] bg-surface-alt cursor-pointer",
                    isActive
                      ? "border-emerald-600 ring-2 ring-emerald-600/20 shadow-xs"
                      : "border-border hover:border-text-muted/40 opacity-75 hover:opacity-100"
                  )}
                  aria-label={`Porsi ${photo.label} — ${photo.weight_gram}g`}
                  aria-pressed={isActive}
                >
                  <PhotoImg
                    src={photo.image_url || photo.thumbnail_url}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-0 inset-x-0 bg-black/75 backdrop-blur-[2px] py-1 px-2 flex items-center justify-between text-[11px] text-white">
                    <span className="font-bold text-white leading-none">Porsi {photo.label}</span>
                    <span className="font-mono text-white/95 font-semibold leading-none">{photo.weight_gram}g</span>
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
            {photos.map((p, idx) => {
              const isSelected = activeIndex === idx;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelect(idx)}
                  className={cn(
                    "flex items-center gap-2.5 p-2.5 rounded-lg border text-left transition-fast cursor-pointer",
                    isSelected
                      ? "border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-600/15 shadow-xs"
                      : "border-border bg-surface hover:border-text-muted/40"
                  )}
                >
                  <span
                    className={cn(
                      "w-7 h-7 rounded-md flex items-center justify-center shrink-0 font-bold text-xs",
                      isSelected ? "bg-emerald-600 text-white" : "bg-surface-alt text-text-secondary"
                    )}
                  >
                    {p.label}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold font-mono text-text-primary m-0 leading-tight">
                      {p.weight_gram}g
                    </p>
                    {p.description && !p.description.startsWith("food_image:") && (
                      <p className="text-[11px] text-text-muted m-0 truncate">{p.description}</p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Tampilan Guide — 1 foto panduan komposit memuat berbagai ragam jenis ───
function GuidePhotoView({
  photos,
  foodId,
  visiblePolygons,
  setVisiblePolygons,
  selectedAreaId,
  setSelectedAreaId,
  activeIndex,
  onSelect,
}: {
  photos: PortionPhoto[];
  foodId?: string;
  visiblePolygons: boolean;
  setVisiblePolygons: (v: boolean) => void;
  selectedAreaId: string | null;
  setSelectedAreaId: (id: string | null) => void;
  activeIndex?: number;
  onSelect?: (i: number) => void;
}) {
  const guidePhoto = photos[0];
  const [currentAreas, setCurrentAreas] = useState<FoodImage["areas"]>([]);
  const safeIndex = activeIndex ?? 0;
  const activePhoto = photos[safeIndex] || guidePhoto;

  // Sinkronisasi dua arah: Saat user hover/klik bagian di foto, otomatis pilih varian terkait
  const handleAreaSelect = useCallback((area: FoodImage["areas"][number]) => {
    setSelectedAreaId(area.id);
    // Label diprioritaskan agar varian yang beratnya sama tidak tertukar
    const matchedIdx = findPhotoIndexForArea(photos, area);
    if (matchedIdx !== -1 && matchedIdx !== activeIndex) {
      onSelect?.(matchedIdx);
    }
  }, [photos, activeIndex, onSelect, setSelectedAreaId]);

  // Sinkronisasi terbalik: Saat activeIndex berubah dari klik tombol varian, highlight area terkait di kanvas
  useEffect(() => {
    if (!currentAreas || currentAreas.length === 0) return;
    const curr = activeIndex !== undefined ? photos[activeIndex] : null;
    if (!curr) return;

    const matchedArea = findAreaForPhoto(currentAreas, curr);

    if (matchedArea && matchedArea.id !== selectedAreaId) {
      setSelectedAreaId(matchedArea.id);
    }
  }, [activeIndex, currentAreas, photos, selectedAreaId, setSelectedAreaId]);

  if (!guidePhoto) return null;

  return (
    <div className="space-y-6">
      {/* Main foto panduan — seragam & clean seperti Series */}
      <div className="bg-white rounded-xl border border-border overflow-hidden shadow-xs">
        <div className="aspect-[16/9] min-h-[320px] max-h-[480px] md:max-h-[520px] w-full bg-slate-50/40 relative flex items-center justify-center">
          <PhotoImg
            src={guidePhoto.image_url}
            alt="Foto panduan varian makanan"
            className="w-full h-full object-contain animate-fade-in"
          />

          {/* Interactive Polygons Overlay */}
          <AnnotationHoverOverlay
            foodImageId={guidePhoto.food_image_id}
            foodId={foodId}
            visiblePolygons={visiblePolygons}
            selectedAreaId={selectedAreaId}
            highlightColor={PHOTO_TYPE_COLORS.guide}
            onAreaSelect={handleAreaSelect}
            onLoadedAreas={setCurrentAreas}
          />

          {/* Toggle Polygon Visibility */}
          {currentAreas.length > 0 && (
            <button
              type="button"
              onClick={() => setVisiblePolygons(!visiblePolygons)}
              className="absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md bg-white/95 text-text-primary border border-border hover:bg-white transition-fast shadow-xs cursor-pointer"
              title={visiblePolygons ? "Sembunyikan batas area" : "Tampilkan batas area"}
            >
              {visiblePolygons ? <Eye size={13} className="text-amber-600" /> : <EyeOff size={13} className="text-text-muted" />}
              <span>{visiblePolygons ? "Area: ON" : "Area: OFF"}</span>
            </button>
          )}

          {/* Navigasi panah kiri/kanan */}
          {safeIndex > 0 && (
            <button
              type="button"
              onClick={() => onSelect?.(safeIndex - 1)}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full bg-white/90 text-text-primary border border-border hover:bg-white transition-fast shadow-xs cursor-pointer"
              aria-label="Varian sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
          {safeIndex < photos.length - 1 && (
            <button
              type="button"
              onClick={() => onSelect?.(safeIndex + 1)}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full bg-white/90 text-text-primary border border-border hover:bg-white transition-fast shadow-xs cursor-pointer"
              aria-label="Varian berikutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Clean Info Strip di bawah foto */}
        {activePhoto && (
          <div className="px-4 py-2.5 bg-surface border-t border-border flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-bold text-sm text-text-primary shrink-0">
                Porsi {activePhoto.label}
              </span>
              <span className="text-text-muted">·</span>
              <span className="font-bold text-amber-600 font-mono text-sm shrink-0">
                {activePhoto.weight_gram} gram
              </span>
              {activePhoto.description && !activePhoto.description.startsWith("food_image:") && (
                <>
                  <span className="text-text-muted">·</span>
                  <span className="text-text-muted truncate max-w-[220px]">
                    {activePhoto.description}
                  </span>
                </>
              )}
            </div>

            <span className="text-[11px] text-text-muted font-medium shrink-0">
              {safeIndex + 1} dari {photos.length} porsi
            </span>
          </div>
        )}
      </div>

      {/* Pilihan varian porsi */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-text-secondary">Pilih varian porsi:</span>
          <span className="text-text-muted text-[11px] font-mono">{photos.length} porsi</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
          {photos.map((p, idx) => {
            const isSelected = safeIndex === idx;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelect?.(idx)}
                className={cn(
                  "flex items-center gap-2.5 p-2.5 rounded-lg border text-left transition-fast cursor-pointer",
                  isSelected
                    ? "border-amber-600 bg-amber-50/60 ring-2 ring-amber-600/15 shadow-xs"
                    : "border-border bg-surface hover:border-text-muted/40"
                )}
              >
                <span
                  className={cn(
                    "w-7 h-7 rounded-md flex items-center justify-center shrink-0 font-bold text-xs",
                    isSelected ? "bg-amber-600 text-white" : "bg-surface-alt text-text-secondary"
                  )}
                >
                  {p.label}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold font-mono text-text-primary m-0 leading-tight">
                    {p.weight_gram}g
                  </p>
                  {p.description && !p.description.startsWith("food_image:") && (
                    <p className="text-[11px] text-text-muted m-0 truncate">
                      {p.description}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Tampilan Series — foto terpisah per ukuran, thumbnail scrollable ─────────
function SeriesPhotoView({
  photos,
  foodId,
  activeIndex,
  onSelect,
  visiblePolygons,
  setVisiblePolygons,
  selectedAreaId,
  setSelectedAreaId,
}: {
  photos: PortionPhoto[];
  foodId?: string;
  activeIndex: number;
  onSelect: (i: number) => void;
  visiblePolygons: boolean;
  setVisiblePolygons: (v: boolean) => void;
  selectedAreaId: string | null;
  setSelectedAreaId: (id: string | null) => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(false);
  const [currentAreas, setCurrentAreas] = useState<FoodImage["areas"]>([]);

  const checkArrows = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setShowLeft(el.scrollLeft > 8);
    setShowRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  useEffect(() => {
    checkArrows();
    const el = scrollRef.current;
    if (!el) return;
    el.addEventListener("scroll", checkArrows, { passive: true });
    window.addEventListener("resize", checkArrows);
    return () => {
      el.removeEventListener("scroll", checkArrows);
      window.removeEventListener("resize", checkArrows);
    };
  }, [checkArrows, photos]);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const thumb = el.children[activeIndex] as HTMLElement | undefined;
    if (thumb) {
      thumb.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
    }
  }, [activeIndex]);

  const scrollBy = (dir: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir === "left" ? -(el.clientWidth * 0.6) : el.clientWidth * 0.6, behavior: "smooth" });
  };

  const activePhoto = photos[activeIndex];
  const needsScroll = photos.length > 5;

  useEffect(() => {
    if (currentAreas.length > 0) {
      // Label dulu, berat sebagai cadangan (hindari tertukar saat berat dua porsi sama)
      const match = findAreaForPhoto(currentAreas, activePhoto);
      setSelectedAreaId(match ? match.id : currentAreas[0].id);
    } else {
      setSelectedAreaId(null);
    }
  }, [currentAreas, activePhoto, setSelectedAreaId]);

  return (
    <div className="space-y-6">
      {/* Main foto aktif */}
      <div className="bg-white rounded-xl border border-border overflow-hidden shadow-xs">
        <div className="aspect-[16/9] min-h-[320px] max-h-[480px] md:max-h-[520px] w-full bg-slate-50/40 relative flex items-center justify-center">
          <PhotoImg
            src={activePhoto?.image_url}
            alt=""
            className="w-full h-full object-contain animate-fade-in"
          />

          {/* Interactive Polygons Overlay */}
          <AnnotationHoverOverlay
            foodImageId={activePhoto?.food_image_id}
            foodId={foodId}
            visiblePolygons={visiblePolygons}
            selectedAreaId={selectedAreaId}
            highlightColor={PHOTO_TYPE_COLORS.series}
            onAreaSelect={(area) => setSelectedAreaId(area.id)}
            onLoadedAreas={setCurrentAreas}
          />

          {/* Toggle Polygon Visibility */}
          {currentAreas.length > 0 && (
            <button
              type="button"
              onClick={() => setVisiblePolygons(!visiblePolygons)}
              className="absolute top-3 left-3 z-20 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md bg-white/95 text-text-primary border border-border hover:bg-white transition-fast shadow-xs cursor-pointer"
              title={visiblePolygons ? "Sembunyikan batas area" : "Tampilkan batas area"}
            >
              {visiblePolygons ? <Eye size={13} className="text-blue-600" /> : <EyeOff size={13} className="text-text-muted" />}
              <span>{visiblePolygons ? "Area: ON" : "Area: OFF"}</span>
            </button>
          )}

          {/* Navigasi panah kiri/kanan pada foto utama */}
          {activeIndex > 0 && (
            <button
              type="button"
              onClick={() => onSelect(activeIndex - 1)}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full bg-white/90 text-text-primary border border-border hover:bg-white transition-fast shadow-xs cursor-pointer"
              aria-label="Foto sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
          {activeIndex < photos.length - 1 && (
            <button
              type="button"
              onClick={() => onSelect(activeIndex + 1)}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full bg-white/90 text-text-primary border border-border hover:bg-white transition-fast shadow-xs cursor-pointer"
              aria-label="Foto berikutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Clean Info Strip di bawah foto (tidak menutupi makanan) */}
        {activePhoto && (
          <div className="px-4 py-2.5 bg-surface border-t border-border flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-text-primary">
                Porsi {activePhoto.label}
              </span>
              <span className="text-text-muted">·</span>
              <span className="font-bold text-primary font-mono text-sm">
                {activePhoto.weight_gram} gram
              </span>
              {activePhoto.description && !activePhoto.description.startsWith("food_image:") && (
                <>
                  <span className="text-text-muted">·</span>
                  <span className="text-text-muted truncate max-w-[200px]">
                    {activePhoto.description}
                  </span>
                </>
              )}
            </div>

            <span className="text-[11px] text-text-muted font-medium">
              {activeIndex + 1} dari {photos.length} porsi
            </span>
          </div>
        )}
      </div>


      {/* Thumbnail strip porsi */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-text-secondary">Pilih ukuran porsi:</span>
          <div className="flex items-center gap-1.5">
            {needsScroll && (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => scrollBy("left")}
                  disabled={!showLeft}
                  className="w-6 h-6 flex items-center justify-center rounded-md border border-border bg-surface hover:bg-surface-alt transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  aria-label="Scroll kiri"
                >
                  <ChevronLeft className="w-3.5 h-3.5 text-text-primary" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollBy("right")}
                  disabled={!showRight}
                  className="w-6 h-6 flex items-center justify-center rounded-md border border-border bg-surface hover:bg-surface-alt transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  aria-label="Scroll kanan"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-text-primary" />
                </button>
              </div>
            )}
            <span className="text-text-muted text-[11px] font-mono">{photos.length} porsi</span>
          </div>
        </div>

        <div
          ref={scrollRef}
          className="flex gap-3 overflow-x-auto py-1 px-0.5 snap-x snap-mandatory scroll-smooth hide-scrollbar"
        >
          {photos.map((photo, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => onSelect(index)}
                className={cn(
                  "relative shrink-0 snap-center rounded-lg overflow-hidden border transition-fast outline-none w-32 md:w-40 aspect-[16/9] bg-surface-alt cursor-pointer",
                  isActive
                    ? "border-primary ring-2 ring-primary/20 shadow-xs"
                    : "border-border hover:border-text-muted/40 opacity-75 hover:opacity-100"
                )}
                aria-label={`Porsi ${photo.label} — ${photo.weight_gram}g`}
                aria-pressed={isActive}
              >
                <PhotoImg
                  src={photo.image_url || photo.thumbnail_url}
                  alt=""
                  className="w-full h-full object-cover"
                />

                <div className="absolute bottom-0 inset-x-0 bg-black/75 backdrop-blur-[2px] py-1 px-2 flex items-center justify-between text-[11px] text-white">
                  <span className="font-bold text-white leading-none">
                    Porsi {photo.label}
                  </span>
                  <span className="font-mono text-white/95 font-semibold leading-none">
                    {photo.weight_gram}g
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Public API ───────────────────────────────────────────────────────────────
export function PortionPhotoViewer({
  photos,
  photoType,
  foodId,
  activeIndex: controlledIndex,
  onSelect,
}: PortionPhotoViewerProps) {
  const [internalIndex, setInternalIndex] = useState(0);
  const [visiblePolygons, setVisiblePolygons] = useState(true);
  const [selectedAreaId, setSelectedAreaId] = useState<string | null>(null);

  const activeIndex = controlledIndex !== undefined ? controlledIndex : internalIndex;

  // Fallback: jika photos kosong tapi foodId punya published annotation
  const { data: publishedImages } = usePublishedAnnotationsByFood(
    (!photos || photos.length === 0) && foodId ? foodId : undefined
  );

  // Jika photos kosong tapi ada published images, susun synthetic photos
  const effectivePhotos: PortionPhoto[] =
    photos && photos.length > 0
      ? photos
      : (publishedImages ?? []).map((img, idx) => ({
          id: img.id,
          label: img.title || String.fromCharCode(65 + idx),
          image_url: img.image_url,
          thumbnail_url: img.thumbnail_url || img.image_url,
          weight_gram: 0,
          description: "",
          food_image_id: img.id,
        }));

  const handleSelect = (index: number) => {
    if (controlledIndex === undefined) setInternalIndex(index);
    setSelectedAreaId(null);
    onSelect?.(index);
  };

  if (!effectivePhotos || effectivePhotos.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-2xl border border-dashed border-border">
        <ImageIcon className="w-12 h-12 mx-auto mb-4 opacity-20" />
        <p className="text-sm">Belum ada foto panduan porsi untuk makanan ini.</p>
      </div>
    );
  }

  // "range" = 1 foto makanan sama dengan gradasi tingkatan ukuran (kecil -> sedang -> besar)
  if (isRangeType(photoType)) {
    return (
      <RangePhotoView
        photos={effectivePhotos}
        foodId={foodId}
        visiblePolygons={visiblePolygons}
        setVisiblePolygons={setVisiblePolygons}
        selectedAreaId={selectedAreaId}
        setSelectedAreaId={setSelectedAreaId}
        activeIndex={activeIndex}
        onSelect={handleSelect}
      />
    );
  }

  // "guide" = 1 foto panduan komposit memuat berbagai macam ragam varian/jenis makanan
  if (isGuideType(photoType)) {
    return (
      <GuidePhotoView
        photos={effectivePhotos}
        foodId={foodId}
        visiblePolygons={visiblePolygons}
        setVisiblePolygons={setVisiblePolygons}
        selectedAreaId={selectedAreaId}
        setSelectedAreaId={setSelectedAreaId}
        activeIndex={activeIndex}
        onSelect={handleSelect}
      />
    );
  }

  // "series" = foto terpisah per ukuran porsi
  return (
    <SeriesPhotoView
      photos={effectivePhotos}
      foodId={foodId}
      activeIndex={activeIndex}
      onSelect={handleSelect}
      visiblePolygons={visiblePolygons}
      setVisiblePolygons={setVisiblePolygons}
      selectedAreaId={selectedAreaId}
      setSelectedAreaId={setSelectedAreaId}
    />
  );
}
