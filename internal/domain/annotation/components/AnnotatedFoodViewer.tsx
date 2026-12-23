"use client";

import { useState, useEffect, useRef } from "react";
import { API_ASSET_ORIGIN } from "@/internal/pkg/api";
import { areaColor } from "../constants/annotationStatus";
import { polygonCentroid, toSvgPoints } from "../utils/polygonMath";
import type { FoodImage } from "../types/annotation";

type AnnotatedFoodViewerProps = {
  image: FoodImage;
  /** Mode overlay di gallery: sembunyikan border container/klik, fokuskan hover area */
  overlay?: boolean;
  /** Apakah poligon terlihat jelas saat diam (default: true agar tidak membingungkan pengguna) */
  visiblePolygons?: boolean;
  /** Tampilkan label teks di atas poligon (default: true) */
  showLabels?: boolean;
  /** ID area yang sedang disorot/dipilih dari komponen luar (misal chip list) */
  selectedAreaId?: string | null;
  /** Override warna garis & indikator hover (misal berdasarkan tipe foto: series/guide/range) */
  highlightColor?: string;
  onAreaSelect?: (area: FoodImage["areas"][number]) => void;
};

/**
 * Tampilan anotasi untuk responden dan pratinjau admin — read-only.
 * Poligon kini tampak dengan jelas secara default (bukan 0% transparan).
 */
export function AnnotatedFoodViewer({
  image,
  overlay = false,
  visiblePolygons = true,
  showLabels = true,
  selectedAreaId = null,
  highlightColor,
  onAreaSelect,
}: AnnotatedFoodViewerProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
  // Sentuhan (touch) tidak punya hover: tampilkan poligon sesaat setelah ditekan
  const [pressId, setPressId] = useState<string | null>(null);
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [trackedSelectedId, setTrackedSelectedId] = useState(selectedAreaId);
  if (trackedSelectedId !== selectedAreaId) {
    setTrackedSelectedId(selectedAreaId);
    if (selectedAreaId) setActiveId(selectedAreaId);
  }

  useEffect(() => {
    return () => {
      if (pressTimer.current) clearTimeout(pressTimer.current);
    };
  }, []);

  // Ganti foto = bersihkan sisa hover/tekan agar poligon tidak tertinggal menyala
  const [trackedImageId, setTrackedImageId] = useState(image.id);
  if (trackedImageId !== image.id) {
    setTrackedImageId(image.id);
    setHoverId(null);
    setPressId(null);
  }

  function flashPress(areaId: string) {
    if (pressTimer.current) clearTimeout(pressTimer.current);
    setPressId(areaId);
    pressTimer.current = setTimeout(() => setPressId(null), 1500);
  }

  const src = image.image_url.startsWith("http")
    ? image.image_url
    : `${API_ASSET_ORIGIN}${image.image_url}`;

  const areas = image.areas ?? [];
  // Mode overlay (find-food & recall): hanya hover/tekan yang menyalakan poligon.
  // Pilihan porsi (selectedAreaId) tetap disinkronkan, tetapi tidak membuat garis menempel.
  const transientId = visiblePolygons ? (hoverId ?? pressId) : null;
  const highlightedId = overlay ? transientId : hoverId ?? selectedAreaId ?? activeId;
  const highlighted = areas.find((area) => area.id === highlightedId) ?? null;

  function handleSelect(area: FoodImage["areas"][number]) {
    setActiveId(area.id);
    onAreaSelect?.(area);
  }

  return (
    <div className={overlay ? "absolute inset-0 pointer-events-none" : "flex flex-col gap-2"}>
      <div
        className={
          overlay
            ? "absolute inset-0"
            : "relative overflow-hidden rounded-md border border-border bg-surface-alt"
        }
      >
        <svg
          viewBox={`0 0 ${image.width} ${image.height}`}
          preserveAspectRatio="xMidYMid meet"
          className={overlay ? "absolute inset-0 w-full h-full pointer-events-none" : "block w-full h-auto"}
          role="group"
          aria-label={`Area makanan pada ${image.title}`}
        >
          {!overlay && (
            <image href={src} xlinkHref={src} x={0} y={0} width={image.width} height={image.height} />
          )}

          {areas.map((area, index) => {
            const color = highlightColor ?? areaColor(index);
            // Mode overlay: menyala saat kursor hover di atas makanan atau saat porsi dipilih dari tombol
            const isSelected = area.id === selectedAreaId || area.id === activeId;
            const isHot = overlay ? area.id === transientId : hoverId === area.id || isSelected;
            const isVisible = overlay ? isHot : (visiblePolygons || isHot);
            const strokeOpacity = isVisible ? (isHot ? 1 : 0.85) : 0;
            const strokeWidth = isHot ? 3.5 : 2;

            return (
              <polygon
                key={area.id}
                points={toSvgPoints(area.polygon)}
                fill="transparent"
                fillOpacity={0}
                stroke={color}
                strokeOpacity={strokeOpacity}
                strokeWidth={strokeWidth}
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
                strokeLinecap="round"
                className="cursor-pointer transition-[stroke-width,stroke-opacity] duration-150 ease-out pointer-events-auto"
                style={{
                  pointerEvents: "all",
                  filter: isHot
                    ? `drop-shadow(0 0 6px ${color})`
                    : isVisible
                    ? `drop-shadow(0 0 2px ${color}88)`
                    : "none",
                }}
                tabIndex={0}
                role="button"
                aria-label={area.name}
                aria-pressed={isSelected}
                onPointerEnter={(event) => {
                  if (event.pointerType !== "touch") setHoverId(area.id);
                }}
                onPointerLeave={() => setHoverId(null)}
                onPointerDown={(event) => {
                  if (event.pointerType === "touch") flashPress(area.id);
                }}
                onFocus={(event) => {
                  // Fokus dari klik mouse tidak dihitung; hanya navigasi keyboard
                  if (event.currentTarget.matches(":focus-visible")) setHoverId(area.id);
                }}
                onBlur={() => setHoverId(null)}
                onClick={() => handleSelect(area)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    handleSelect(area);
                  }
                }}
              />
            );
          })}

          {/* Label area di tengah centroid masing-masing poligon (hanya di admin preview jika showLabels aktif) */}
          {showLabels &&
            !overlay &&
            areas.map((area, index) => {
              const centroid = polygonCentroid(area.polygon);
              if (!centroid) return null;
              const isHot = area.id === highlightedId;
              const isLabelVisible = visiblePolygons && (showLabels || isHot);

              if (!isLabelVisible) return null;

              const color = highlightColor ?? areaColor(index);
              const labelText =
                area.weight_gram != null && area.weight_gram > 0
                  ? `${area.name} (${area.weight_gram}g)`
                  : area.name;
              const charCount = Math.min(labelText.length, 24);
              const pillWidth = Math.max(80, Math.min(200, charCount * 8 + 28));
              const pillHeight = 26;

              return (
                <g key={`label-${area.id}`} className="pointer-events-none transition-opacity animate-fade-in">
                  <rect
                    x={centroid[0] - pillWidth / 2}
                    y={centroid[1] - pillHeight / 2}
                    width={pillWidth}
                    height={pillHeight}
                    rx={pillHeight / 2}
                    fill="rgba(15, 23, 42, 0.9)"
                    stroke={color}
                    strokeWidth={isHot ? 2.5 : 1.5}
                    vectorEffect="non-scaling-stroke"
                    className="backdrop-blur-sm"
                  />
                  <circle
                    cx={centroid[0] - pillWidth / 2 + 12}
                    cy={centroid[1]}
                    r={3.5}
                    fill={color}
                  />
                  <text
                    x={centroid[0] + 5}
                    y={centroid[1]}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fill="#ffffff"
                    fontSize={12}
                    fontWeight="600"
                    className="select-none font-sans"
                  >
                    {labelText.length > 20 ? `${labelText.slice(0, 19)}…` : labelText}
                  </text>
                </g>
              );
            })}
        </svg>

        {overlay && highlighted && (
          <div className="absolute left-3 bottom-3 z-10 pointer-events-none transition-all duration-200 animate-fade-in">
            <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/90 text-white text-xs font-semibold shadow-lg backdrop-blur-md border border-white/20">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{
                  backgroundColor:
                    highlightColor ??
                    areaColor(Math.max(0, areas.findIndex((a) => a.id === highlighted.id))),
                }}
              />
              <span>{highlighted.name}</span>
              {highlighted.weight_gram != null && highlighted.weight_gram > 0 && (
                <span
                  className="text-[11px] px-2 py-0.5 rounded-full text-white font-bold"
                  style={{ backgroundColor: highlightColor ?? "var(--color-primary)" }}
                >
                  {highlighted.weight_gram} g
                </span>
              )}
            </span>
          </div>
        )}
      </div>

      {!overlay && (
        highlighted ? (
          <div className="flex items-center gap-2 p-3 rounded-md border border-border bg-surface animate-fade-in">
            <span className="text-sm font-semibold text-text-primary">{highlighted.name}</span>
            {highlighted.weight_gram != null && highlighted.weight_gram > 0 && (
              <span className="text-xs font-semibold text-primary bg-primary-light px-2.5 py-0.5 rounded-full border border-primary/20">
                {highlighted.weight_gram} gram
              </span>
            )}
            {highlighted.food_id && (
              <a href={`/find-food/${highlighted.food_id}`} className="btn btn-outline btn-xs ml-auto">
                Lihat detail gizi
              </a>
            )}
          </div>
        ) : (
          <p className="text-xs text-text-muted m-0">
            Arahkan kursor atau klik bagian makanan untuk melihat rincian berat gram.
          </p>
        )
      )}
    </div>
  );
}
