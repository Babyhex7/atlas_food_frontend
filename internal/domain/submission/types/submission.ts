import type { NutritionMap } from "@/internal/domain/nutrition/types/nutrition";
import type { SelectedPortion } from "@/internal/domain/portion/types/portion";

export type NutrientTotals = {
  energy: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type SubmissionFood = {
  food_id: string;
  food_name: string;
  portion_gram: number;
  portion?: SelectedPortion;
  nutrients?: NutrientTotals;
  additionals?: Array<{
    food_id?: string;
    name: string;
    amount: string;
    amount_value: number;
    unit: string;
  }>;
};

export type SubmissionMeal = {
  name: string;
  time: string;
  foods: SubmissionFood[];
  meal_total?: NutrientTotals;
};

export type MissingFood = {
  name: string;
  description?: string;
  food_type?: "food" | "drink";
  estimated_gram?: number;
  category_id?: string;
  category_name?: string;
  equivalent_food_id?: string;
  equivalent_food_name?: string;
  portion_label?: string;
};

export type SurveySubmission = {
  id: string;
  survey_id?: string;
  participant_id?: string | null;
  respondent_name?: string | null;
  respondent_email?: string | null;
  meals_data?: SubmissionMeal[];
  missing_foods?: MissingFood[];
  meal_count?: number;
  total_foods?: number;
  daily_total?: NutrientTotals;
  total_energy?: number;
  total_protein?: number;
  total_carbs?: number;
  total_fat?: number;
  submitted_at: string;
  created_at?: string;
  edited_at?: string | null;
};

export type CreateSubmissionRequest = {
  local_id?: string;
  survey_id: string;
  participant_id?: string;
  respondent_name?: string;
  respondent_email?: string;
  meals_data: SubmissionMeal[];
  daily_total?: NutrientTotals;
  missing_foods?: MissingFood[];
};
