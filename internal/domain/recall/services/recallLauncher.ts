import { isAxiosError } from "axios";
import { apiClient } from "@/internal/lib/axios";
import { getFoodDetailPublic } from "@/internal/services/food.service";
import type { FoodDetail } from "@/internal/domain/food/types/food";
import type { SurveySubmission } from "@/internal/domain/submission/types/submission";
import type { SelectedPortion } from "@/internal/domain/portion/types/portion";
import type {
  AdditionalItem,
  RecallFood,
  RecallMeal,
  RecallMealOption,
  RecallSession,
} from "../types/recall";
import {
  getRecallSession,
  getRecallSessionSavedAt,
  initRecallSession,
  saveRecallSession,
} from "./recallStorage";

// ─── Akses survei ─────────────────────────────────────────────────────────────

const DEFAULT_MEALS: RecallMealOption[] = [
  { name: "Sarapan", time: "07:00" },
  { name: "Makan Siang", time: "12:00" },
  { name: "Makan Malam", time: "19:00" },
];

function parseMealsConfig(mealsConfig: unknown): RecallMealOption[] {
  const raw = Array.isArray(mealsConfig)
    ? mealsConfig
    : Array.isArray((mealsConfig as { meals?: unknown })?.meals)
      ? (mealsConfig as { meals: unknown[] }).meals
      : [];
  const parsed = raw
    .map((m) => m as Partial<RecallMealOption>)
    .filter((m) => typeof m?.name === "string" && m.name)
    .map((m) => ({ name: m.name as string, time: m.time || "07:00" }));
  return parsed.length > 0 ? parsed : DEFAULT_MEALS;
}

export type SurveyAccess = {
  surveyId: string;
  accessToken: string;
  participantId: string;
  respondentName: string;
  meals: RecallMealOption[];
};

/** POST /survey/access — gabung (atau masuk lagi) ke survei sebagai peserta. */
export async function accessSurvey(surveyId: string, alias: string): Promise<SurveyAccess> {
  const response = await apiClient.post("/survey/access", { survey_id: surveyId, alias });
  const payload = response.data.data;
  return {
    surveyId: payload.survey.id,
    accessToken: payload.access_token as string,
    participantId: payload.participant.id,
    respondentName: payload.participant.alias || alias,
    meals: parseMealsConfig(payload.survey.meals_config),
  };
}

// ─── Draft di server ──────────────────────────────────────────────────────────

export type RecallDraftSummary = { survey_id: string; updated_at: string };

export async function listRecallDrafts(): Promise<RecallDraftSummary[]> {
  const { data } = await apiClient.get("/survey/drafts");
  return Array.isArray(data?.data?.drafts) ? data.data.drafts : [];
}

async function getRecallDraft(
  surveyId: string
): Promise<{ session: RecallSession; updatedAt: number } | null> {
  try {
    const { data } = await apiClient.get(`/survey/drafts/${surveyId}`);
    const session = data?.data?.data as RecallSession | undefined;
    if (!session || typeof session !== "object") return null;
    return { session, updatedAt: Date.parse(data.data.updated_at) || 0 };
  } catch (e) {
    if (isAxiosError(e) && e.response?.status === 404) return null;
    throw e;
  }
}

/**
 * Snapshot detail (nutrisi + seluruh foto porsi) bisa ratusan KB dan selalu
 * bisa diambil ulang, jadi tidak ikut disimpan ke server.
 */
function stripDetails(session: RecallSession): RecallSession {
  return {
    ...session,
    meals: session.meals.map((m) => ({
      ...m,
      foods: m.foods.map(({ detail: _detail, ...rest }) => rest),
    })),
  };
}

/** PUT /survey/drafts/:survey_id — simpan state wizard sebagai draft. */
export async function saveRecallDraft(session: RecallSession): Promise<string> {
  const { data } = await apiClient.put(`/survey/drafts/${session.survey_id}`, {
    data: stripDetails(session),
  });
  return data?.data?.updated_at ?? new Date().toISOString();
}

export async function deleteRecallDraft(surveyId: string): Promise<void> {
  await apiClient.delete(`/survey/drafts/${surveyId}`);
}

// ─── Hidrasi detail makanan ───────────────────────────────────────────────────

/**
 * Ambil ulang detail makanan yang belum punya snapshot (draft dari server,
 * recall dari riwayat). Review butuh nilai gizinya untuk perkiraan total.
 * Kegagalan per makanan diabaikan: Step 3 akan memuat ulang saat dibuka.
 */
async function hydrateRecallDetails(session: RecallSession): Promise<RecallSession> {
  const ids = new Set<string>();
  session.meals.forEach((m) => m.foods.forEach((f) => !f.detail && ids.add(f.food.id)));
  session.missing_foods?.forEach((mf) => {
    if (mf.equivalent_food_id && !mf.equivalent_nutrients) {
      ids.add(mf.equivalent_food_id);
    }
  });
  if (ids.size === 0) return session;

  const details = new Map<string, FoodDetail>();
  await Promise.all(
    [...ids].map((id) =>
      getFoodDetailPublic(id)
        .then((d) => {
          if (d) details.set(id, d);
        })
        .catch(() => undefined)
    )
  );

  return {
    ...session,
    meals: session.meals.map((m) => ({
      ...m,
      foods: m.foods.map((f) => {
        const detail = details.get(f.food.id);
        if (!detail) return f;
        const { nutrients: _n, portion_photos: _p, description: _d, ...food } = detail;
        return {
          ...f,
          detail,
          food: { ...f.food, ...food },
          food_type: detail.food_type ?? (detail.category?.code === "drinks" ? "drink" : f.food_type),
        };
      }),
    })),
    missing_foods: (session.missing_foods ?? []).map((mf) => {
      if (!mf.equivalent_food_id || mf.equivalent_nutrients) return mf;
      const detail = details.get(mf.equivalent_food_id);
      if (!detail?.nutrients) return mf;
      return {
        ...mf,
        equivalent_nutrients: detail.nutrients,
      };
    }),
  };
}

// ─── Mulai / lanjutkan recall ─────────────────────────────────────────────────

/** Sesi lokal yang masih layak dilanjutkan untuk survei ini. */
function resumableLocalSession(surveyId: string): RecallSession | null {
  const local = getRecallSession();
  if (!local || local.survey_id !== surveyId) return null;
  // Sudah terkirim (atau sesi edit riwayat) → bukan draft. Melanjutkannya
  // hanya membuka peluang laporan yang sama terkirim dua kali.
  if (local.submission_id || local.editing_submission_id) return null;
  return local;
}

/**
 * Siapkan sesi recall untuk survei (disimpan ke localStorage) sebelum
 * navigasi ke /surveys/:accessToken/recall.
 *
 * mode "resume": lanjutkan progres terakhir — sesi lokal atau draft server,
 * mana yang lebih baru. mode "fresh": buang draft lalu mulai dari awal.
 */
export async function prepareRecall(
  access: SurveyAccess,
  mode: "resume" | "fresh" = "resume"
): Promise<void> {
  const identity = {
    survey_id: access.surveyId,
    access_token: access.accessToken,
    participant_id: access.participantId,
    respondent_name: access.respondentName,
    available_meals: access.meals,
  };

  if (mode === "fresh") {
    await deleteRecallDraft(access.surveyId).catch(() => undefined);
    initRecallSession(identity);
    return;
  }

  const local = resumableLocalSession(access.surveyId);
  const localSavedAt = local ? getRecallSessionSavedAt() : 0;
  const remote = await getRecallDraft(access.surveyId).catch(() => null);

  let base: RecallSession | null = local;
  if (remote && (!local || remote.updatedAt > localSavedAt)) {
    base = remote.session;
  }

  if (!base) {
    initRecallSession(identity);
    return;
  }

  const restored = await hydrateRecallDetails({
    ...base,
    ...identity,
    // Field turunan yang tidak boleh terbawa dari draft.
    submission_id: undefined,
    editing_submission_id: undefined,
    missing_foods: base.missing_foods ?? [],
    meals: base.meals ?? [],
  });
  saveRecallSession(restored);
}

// ─── Edit hasil recall dari riwayat ──────────────────────────────────────────

function submissionToMeals(submission: SurveySubmission): RecallMeal[] {
  return (submission.meals_data ?? []).map((meal) => ({
    name: meal.name,
    time: meal.time,
    foods: (meal.foods ?? []).map((f): RecallFood => {
      const portion: SelectedPortion | undefined = f.portion
        ? { ...f.portion, portion_gram: f.portion.portion_gram || f.portion_gram }
        : {
            method: "input",
            quantity: 1,
            fraction: 0,
            total_quantity: 1,
            portion_gram: f.portion_gram,
          };
      const additionals: AdditionalItem[] = (f.additionals ?? []).map((a) => ({
        food_id: a.food_id,
        name: a.name,
        amount: a.amount,
        amount_value: a.amount_value,
        unit: a.unit,
      }));
      return {
        food: { id: f.food_id, code: "", name: f.food_name },
        food_type: "food",
        portion,
        additionals,
      };
    }),
  }));
}

/**
 * Buka hasil recall yang sudah terkirim di wizard untuk diperbaiki. Sesi
 * diawali di langkah Tinjau; tombol kirim menjadi "Simpan Perubahan" (PUT).
 * Mengembalikan accessToken untuk URL /surveys/:accessToken/recall.
 */
export async function prepareEditSubmission(
  submission: SurveySubmission,
  alias: string
): Promise<string> {
  if (!submission.survey_id) {
    throw new Error("Data survei pada riwayat ini tidak lengkap.");
  }
  const access = await accessSurvey(submission.survey_id, alias);
  const meals = submissionToMeals(submission);
  const firstMeal = meals[0] ?? access.meals[0];

  const session: RecallSession = {
    survey_id: access.surveyId,
    access_token: access.accessToken,
    participant_id: access.participantId,
    respondent_name: submission.respondent_name || access.respondentName,
    available_meals: access.meals,
    current_step: "review",
    current_meal: { type: firstMeal?.name ?? "", time: firstMeal?.time ?? "07:00" },
    portion_food_index: 0,
    meals,
    missing_foods: submission.missing_foods ?? [],
    editing_submission_id: submission.id,
  };

  saveRecallSession(await hydrateRecallDetails(session));
  return access.accessToken;
}
