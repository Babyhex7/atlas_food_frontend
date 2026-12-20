import type { SearchFoodResult, FoodDetail, PortionPhoto } from "@/internal/domain/food/types/food";
import type { SelectedPortion } from "@/internal/domain/portion/types/portion";

/** Step flow 6 langkah */
export type RecallStep =
  | "select_meal"   // Step 1
  | "add_food"      // Step 2
  | "portion"       // Step 3
  | "additional"    // Step 4
  | "review"        // Step 5
  | "done";         // Step 6

/** Bahan tambahan / topping (Step 4) */
export type AdditionalItem = {
  food_id?: string;     // ID makanan jika dipilih dari DB melalui search
  name: string;
  amount: string;       // display: "3g", "10ml", "Secukupnya"
  amount_value: number; // numerik
  unit: string;         // "g" | "ml" | "mg" | "sdm" | "sdt" | "buah" | "porsi"
  source?: "recommendation" | "search" | "custom" | "prompt";
  /** Label foto porsi atlas (A, B, ...) bila takaran dipilih dari foto, bukan diketik. */
  portion_label?: string;
};

/** Makanan/minuman yang tidak ditemukan di DB (dicatat manual) */
export type MissingFood = {
  name: string;
  description?: string;
  /** Jenis kotak pencarian asal: menentukan satuan estimasi (g / ml). */
  food_type?: "food" | "drink";
  /** Estimasi berat (g) atau volume (ml) yang dikonsumsi. */
  estimated_gram?: number;
  category_id?: string;
  category_name?: string;
  /**
   * Estimasi porsi di Step 3 boleh meminjam foto porsi makanan setara dari
   * database (mis. "nasi liwet" memakai foto "Nasi"), karena item manual
   * tidak punya foto sendiri. Disimpan agar peneliti tahu dasar estimasinya.
   */
  equivalent_food_id?: string;
  equivalent_food_name?: string;
  portion_label?: string;
};

/** Makanan yang ditambahkan user di Step 2 */
export type RecallFood = {
  food: SearchFoodResult;
  food_type: "food" | "drink";
  // Diisi di Step 3
  portion?: SelectedPortion;
  // Diisi di Step 4
  additionals?: AdditionalItem[];
  // Snapshot detail (nutrisi + portion photos) — diambil saat masuk Step 3
  detail?: FoodDetail;
};

/** Satu sesi waktu makan (Breakfast, Lunch, dll) */
export type RecallMeal = {
  name: string;    // "Breakfast"
  time: string;    // "07:30"
  order?: number;
  foods: RecallFood[];
};

/** Opsi waktu makan dari konfigurasi survey admin */
export type RecallMealOption = {
  name: string;
  time: string;
};

/** State utama seluruh session recall */
export type RecallSession = {
  survey_id: string;
  access_token: string;
  participant_id?: string;
  respondent_name?: string;
  /** Meals dari meals_config survey — dipakai Step 1 */
  available_meals?: RecallMealOption[];
  current_step: RecallStep;
  // Data step 1
  current_meal: {
    type: string;  // "Breakfast"
    time: string;  // "07:00"
  };
  // Makanan yang sedang di-portion (index di current_meal.foods)
  portion_food_index: number;
  // Semua meals yang sudah diisi
  meals: RecallMeal[];
  // Makanan yang tidak ketemu di DB
  missing_foods: MissingFood[];
  /**
   * Diisi setelah submit berhasil (Step 5). Dipakai Step 6 untuk meminta
   * analisis gizi AI ke POST /ai/nutrition-analysis.
   */
  submission_id?: string;
  /**
   * Total gizi hasil hitung server setelah submit (sudah termasuk bahan tambahan).
   * Halaman hasil memakainya agar angkanya sama dengan riwayat.
   */
  server_daily_total?: { energy: number; protein: number; carbs: number; fat: number };
  /**
   * Terisi saat recall dibuka dari Riwayat untuk diperbaiki. Kirim di Step 5
   * menjadi PUT ke submission ini, bukan submission baru.
   */
  editing_submission_id?: string;
};
