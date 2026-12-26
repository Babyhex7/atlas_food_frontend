"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  AlertCircle,
  ClipboardList,
  CupSoda,
  Droplets,
  Drumstick,
  Flame,
  Loader2,
  Pencil,
  Plus,
  Send,
  UtensilsCrossed,
  Wheat,
} from "lucide-react";
import {
  submitSurvey,
  updateMySubmission,
} from "@/internal/domain/submission/services/submissionService";
import type { CreateSubmissionRequest } from "@/internal/domain/submission/types/submission";
import type { RecallSession, RecallFood, AdditionalItem } from "../types/recall";
import { calcNutrientsForPortion } from "../utils/nutrients";
import { getApiErrorMessage } from "@/internal/pkg/utils/apiError";
import { useCollab } from "@/internal/domain/collab";
import { Button, Card, StepHeader, StepNav, StepShell } from "./ui/Primitives";
import { cn } from "@/internal/lib/cn";
import { getImageUrl } from "@/internal/lib/image";

interface Props {
  session: RecallSession;
  /** Dipanggil dengan submission_id dari backend — dibutuhkan Step 6 untuk analisis AI. */
  onSubmitted: (submissionId: string) => void;
  onBack: () => void;
  onEditPortions: () => void;
  onAddFood?: () => void;
  onAddMealTime: () => void;
  submitRef?: React.MutableRefObject<(() => void) | null>;
}

function buildSubmitPayload(session: RecallSession): CreateSubmissionRequest {
  let dailyEnergy = 0;
  let dailyProtein = 0;
  let dailyCarbs = 0;
  let dailyFat = 0;

  const meals_data = session.meals.map((meal) => {
    let mealEnergy = 0;
    let mealProtein = 0;
    let mealCarbs = 0;
    let mealFat = 0;

    const foods = meal.foods.map((rf) => {
      const portionGram = rf.portion?.portion_gram ?? 0;
      const nutrients = calcNutrientsForPortion(rf.detail?.nutrients, portionGram);

      mealEnergy += nutrients.energy;
      mealProtein += nutrients.protein;
      mealCarbs += nutrients.carbs;
      mealFat += nutrients.fat;

      return {
        food_id: rf.food.id,
        food_name: rf.food.name,
        portion_gram: portionGram,
        portion: rf.portion
          ? {
              ...rf.portion,
              custom_weight: rf.portion.method === "input" ? rf.portion.portion_gram : undefined,
            }
          : undefined,
        nutrients: {
          energy: nutrients.energy,
          protein: nutrients.protein,
          carbs: nutrients.carbs,
          fat: nutrients.fat,
        },
        additionals: rf.additionals ?? [],
      };
    });

    dailyEnergy += mealEnergy;
    dailyProtein += mealProtein;
    dailyCarbs += mealCarbs;
    dailyFat += mealFat;

    return {
      name: meal.name,
      time: meal.time,
      foods,
      meal_total: {
        energy: Math.round(mealEnergy * 10) / 10,
        protein: Math.round(mealProtein * 10) / 10,
        carbs: Math.round(mealCarbs * 10) / 10,
        fat: Math.round(mealFat * 10) / 10,
      },
    };
  });

  // Tambahkan estimasi gizi dari item manual yang memiliki makanan acuan
  session.missing_foods.forEach((mf) => {
    if (!mf.equivalent_nutrients || !mf.estimated_gram) return;
    const n = calcNutrientsForPortion(mf.equivalent_nutrients, mf.estimated_gram);
    dailyEnergy += n.energy;
    dailyProtein += n.protein;
    dailyCarbs += n.carbs;
    dailyFat += n.fat;
  });

  return {
    survey_id: session.survey_id,
    participant_id: session.participant_id,
    respondent_name: session.respondent_name,
    meals_data,
    daily_total: {
      energy: Math.round(dailyEnergy * 10) / 10,
      protein: Math.round(dailyProtein * 10) / 10,
      carbs: Math.round(dailyCarbs * 10) / 10,
      fat: Math.round(dailyFat * 10) / 10,
    },
    missing_foods: session.missing_foods,
  };
}

function validateSession(session: RecallSession): string | null {
  if (!session.survey_id) {
    return "Survei belum diinisialisasi. Silakan mulai ulang dari halaman join.";
  }
  const filledMeals = session.meals.filter((m) => m.foods.length > 0);
  if (filledMeals.length === 0 && session.missing_foods.length === 0) {
    return "Minimal satu waktu makan atau catatan makanan harus diisi sebelum mengirim.";
  }
  const incomplete = filledMeals.some((m) =>
    m.foods.some((f) => !f.portion || f.portion.portion_gram <= 0)
  );
  if (incomplete) {
    return "Semua makanan harus memiliki porsi yang valid sebelum dikirim.";
  }
  return null;
}

export function Step5Review({
  session,
  onSubmitted,
  onBack,
  onEditPortions,
  onAddFood,
  onAddMealTime,
  submitRef,
}: Props) {
  const isEditing = Boolean(session.editing_submission_id);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { send, isConnected } = useCollab();

  // Item di-flatten bersama waktu makannya: makanan yang sama bisa muncul di dua
  // waktu makan, jadi identitas baris harus mencakup meal agar key tetap unik.
  const rows = session.meals.flatMap((meal) => meal.foods.map((food) => ({ meal, food })));

  const allFoodNames = useMemo(
    () => session.meals.flatMap((m) => m.foods.map((f) => f.food.name)),
    [session.meals]
  );

  const allAdditionals: AdditionalItem[] = rows
    .flatMap(({ food }) => food.additionals ?? [])
    .filter((a) => a.amount_value > 0);

  const validationError = validateSession(session);
  const canSubmit = !validationError && (rows.length > 0 || session.missing_foods.length > 0);

  const totals = session.meals.reduce(
    (acc, meal) => {
      meal.foods.forEach((rf: RecallFood) => {
        const n = calcNutrientsForPortion(rf.detail?.nutrients, rf.portion?.portion_gram ?? 0);
        acc.energy += n.energy;
        acc.protein += n.protein;
        acc.carbs += n.carbs;
        acc.fat += n.fat;
      });
      return acc;
    },
    { energy: 0, protein: 0, carbs: 0, fat: 0 }
  );

  session.missing_foods.forEach((mf) => {
    if (!mf.equivalent_nutrients || !mf.estimated_gram) return;
    const n = calcNutrientsForPortion(mf.equivalent_nutrients, mf.estimated_gram);
    totals.energy += n.energy;
    totals.protein += n.protein;
    totals.carbs += n.carbs;
    totals.fat += n.fat;
  });

  const handleSubmit = useCallback(async () => {
    const err = validateSession(session);
    if (err) {
      setError(err);
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const payload = buildSubmitPayload(session);
      // Dibuka dari Riwayat → perbarui laporan yang sama, jangan buat baru.
      const result = session.editing_submission_id
        ? await updateMySubmission(session.editing_submission_id, payload)
        : await submitSurvey(payload);
      if (isConnected) {
        send("review_submit", { survey_id: session.survey_id });
      }
      // submission_id diteruskan ke atas: tanpa ini Step 6 tidak bisa meminta
      // analisis gizi AI karena endpoint-nya mewajibkan submission_id.
      onSubmitted(result.submission_id);
    } catch (e) {
      setError(
        getApiErrorMessage(
          e,
          isEditing ? "Gagal menyimpan perubahan. Silakan coba lagi." : "Gagal mengirim. Silakan coba lagi."
        )
      );
    } finally {
      setSubmitting(false);
    }
  }, [session, isEditing, isConnected, send, onSubmitted]);

  useEffect(() => {
    if (submitRef) {
      submitRef.current = handleSubmit;
    }
    return () => {
      if (submitRef) submitRef.current = null;
    };
  }, [submitRef, handleSubmit]);

  return (
    <StepShell>
      <StepHeader
        title={isEditing ? "Ubah Laporan Recall" : "Tinjau Laporan Recall"}
        subtitle={
          isEditing
            ? "Tambahkan makanan yang belum/lupa terinput atau perbaiki porsi yang salah, lalu klik Simpan Perubahan. Total gizi akan dihitung ulang."
            : "Rincian makanan dan perkiraan kandungan gizi berdasarkan data yang Anda isi."
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        {/* ── Daftar item ────────────────────────────────────────────── */}
        <Card padded={false}>
          <div className="flex items-center justify-between gap-2 border-b border-border px-5 py-4">
            <h3 className="text-base font-semibold text-text-primary">Item Makanan</h3>
            <div className="flex items-center gap-3">
              {onAddFood ? (
                <button
                  type="button"
                  onClick={onAddFood}
                  className="inline-flex items-center gap-1 rounded-md text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <Plus aria-hidden className="h-3.5 w-3.5" />
                  Tambah Makanan
                </button>
              ) : null}
              <button
                type="button"
                onClick={onEditPortions}
                className="rounded-md text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                Ubah Porsi
              </button>
            </div>
          </div>

          <ul>
            {rows.map(({ meal, food }) => {
              const ItemIcon = food.food_type === "drink" ? CupSoda : UtensilsCrossed;
              const photoUrl =
                food.portion?.image_url ||
                food.detail?.portion_photos?.find(
                  (p) => p.id === food.portion?.image_id || p.label === food.portion?.image_label
                )?.image_url ||
                food.detail?.portion_photos?.find(
                  (p) => p.id === food.portion?.image_id || p.label === food.portion?.image_label
                )?.thumbnail_url ||
                food.food.image_url ||
                food.food.thumbnail_url;

              return (
                <li
                  key={`${meal.name}-${food.food.id}`}
                  className="flex items-center gap-3.5 border-b border-border px-5 py-3.5 last:border-b-0"
                >
                  {photoUrl ? (
                    <img
                      src={getImageUrl(photoUrl)}
                      alt=""
                      className="h-12 w-12 rounded-lg object-cover border border-border shrink-0 bg-surface-alt shadow-2xs"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-border bg-surface-alt text-text-muted">
                      <ItemIcon aria-hidden className="h-5 w-5" />
                    </div>
                  )}
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="text-sm font-medium text-text-primary">{food.food.name}</span>
                    <span className="text-xs text-text-muted">
                      {meal.name}
                      {meal.time ? ` · ${meal.time}` : ""}
                    </span>
                    {food.additionals && food.additionals.length > 0 ? (
                      <span className="mt-1 text-xs text-text-muted">
                        dengan {food.additionals.map((a) => a.name.toLowerCase()).join(", ")}
                      </span>
                    ) : null}
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="whitespace-nowrap font-mono text-sm font-semibold text-text-secondary">
                      {food.portion ? `${food.portion.portion_gram}g` : "—"}
                    </span>
                    {food.portion?.image_label ? (
                      <span className="text-[11px] text-text-muted">
                        {food.portion.total_quantity && food.portion.total_quantity !== 1
                          ? `${food.portion.total_quantity}x · ${food.portion.image_label}`
                          : food.portion.image_label}
                      </span>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Item manual ikut terkirim ke backend, jadi harus terbaca di review —
              kalau tidak, responden mengira catatannya hilang. */}
          {session.missing_foods.length > 0 ? (
            <div className="border-t border-warning-border bg-warning-light px-5 py-4">
              <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.07em] text-warning">
                {session.missing_foods.some((mf) => mf.equivalent_nutrients && mf.estimated_gram)
                  ? "Dicatat manual · gizi mengikuti acuan"
                  : "Dicatat manual · tanpa nilai gizi"}
              </span>
              <div className="flex flex-wrap gap-2">
                {session.missing_foods.map((mf) => {
                  const details = [
                    mf.estimated_gram
                      ? `≈${mf.estimated_gram} ${mf.food_type === "drink" ? "ml" : "g"}`
                      : null,
                    mf.category_name || null,
                    // Acuan foto setara dari Step 3 ikut ditampilkan agar bisa dicek ulang.
                    mf.equivalent_food_name
                      ? `setara ${mf.equivalent_food_name}${mf.portion_label ? ` porsi ${mf.portion_label}` : ""}`
                      : null,
                  ].filter(Boolean);
                  return (
                    <span
                      key={mf.name}
                      className="rounded-full border border-warning-border bg-surface px-3 py-1 text-xs font-medium text-text-secondary"
                    >
                      {mf.name}
                      {details.length > 0 ? (
                        <span className="ml-1 text-text-muted">· {details.join(" · ")}</span>
                      ) : null}
                    </span>
                  );
                })}
              </div>
            </div>
          ) : null}

          {allAdditionals.length > 0 ? (
            <div className="border-t border-border bg-surface-alt px-5 py-4">
              <span className="mb-3 block text-xs font-semibold uppercase tracking-[0.07em] text-text-muted">
                Bahan tambahan
              </span>
              <div className="flex flex-wrap gap-2">
                {allAdditionals.map((a, i) => (
                  <span
                    key={`${a.name}-${i}`}
                    className="flex flex-col items-center rounded-md border border-border bg-surface px-3 py-2 text-center"
                  >
                    <span className="text-[10px] text-text-muted">{a.name}</span>
                    <span className="font-mono text-xs font-bold text-primary">{a.amount}</span>
                  </span>
                ))}
              </div>
            </div>
          ) : null}
        </Card>

        {/* ── Ringkasan & aksi ───────────────────────────────────────── */}
        <div className="flex flex-col gap-4">
          <Card>
            <div className="mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-text-muted">
                Perkiraan Total Gizi Harian
              </span>
            </div>
            <dl className="grid grid-cols-2 gap-3">
              <NutrientStat
                label="Energi"
                value={Math.round(totals.energy)}
                unit="kkal"
                icon={Flame}
                tone="text-amber-500"
              />
              <NutrientStat
                label="Protein"
                value={Math.round(totals.protein * 10) / 10}
                unit="g"
                icon={Drumstick}
                tone="text-rose-500"
              />
              <NutrientStat
                label="Karbohidrat"
                value={Math.round(totals.carbs * 10) / 10}
                unit="g"
                icon={Wheat}
                tone="text-emerald-500"
              />
              <NutrientStat
                label="Lemak"
                value={Math.round(totals.fat * 10) / 10}
                unit="g"
                icon={Droplets}
                tone="text-blue-500"
              />
            </dl>
          </Card>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.07em] text-text-muted">
              Aksi cepat
            </span>
            {onAddFood ? (
              <Button variant="secondary" fullWidth icon={Plus} onClick={onAddFood}>
                Tambah makanan / minuman
              </Button>
            ) : null}
            <Button variant="secondary" fullWidth icon={Pencil} onClick={onEditPortions}>
              Ubah porsi
            </Button>
            <Button variant="secondary" fullWidth icon={Plus} onClick={onAddMealTime}>
              Tambah waktu makan
            </Button>
          </div>

          {error || validationError ? (
            <p
              role="alert"
              className="flex items-start gap-2 rounded-md bg-danger-light p-3 text-xs text-danger"
            >
              <AlertCircle aria-hidden className="mt-px h-4 w-4 shrink-0" />
              {error ?? validationError}
            </p>
          ) : null}
        </div>
      </div>

      <p className="text-center text-xs text-text-muted">
        Dengan mengirim, Anda menyetujui Kebijakan Data Gizi Klinis kami.
      </p>

      <StepNav>
        <Button variant="secondary" onClick={onBack} disabled={submitting}>
          Kembali
        </Button>
        <Button
          size="lg"
          icon={submitting ? Loader2 : Send}
          iconPosition="right"
          onClick={handleSubmit}
          disabled={!canSubmit || submitting}
          className={submitting ? "[&>svg]:animate-spin" : undefined}
        >
          {submitting
            ? isEditing
              ? "Menyimpan..."
              : "Mengirim..."
            : isEditing
              ? "Simpan Perubahan"
              : "Kirim Laporan Recall"}
        </Button>
      </StepNav>
    </StepShell>
  );
}

function NutrientStat({
  label,
  value,
  unit,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number;
  unit: string;
  icon: typeof Flame;
  tone: string;
}) {
  return (
    <div className="rounded-xl border border-border/80 bg-surface-alt/70 p-3 shadow-2xs">
      <div className="flex items-center justify-between gap-1 mb-1">
        <dt className="text-[10px] font-bold uppercase tracking-wider text-text-muted">
          {label}
        </dt>
        <Icon className={cn("h-3.5 w-3.5", tone)} />
      </div>
      <dd className="font-mono text-base font-bold text-text-primary">
        {value}
        <span className="ml-1 text-xs font-semibold text-text-muted">{unit}</span>
      </dd>
    </div>
  );
}

