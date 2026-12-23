import type { SearchFoodResult } from "@/internal/domain/food/types/food";

/**
 * Saran bahan tambahan yang ditanyakan lewat pop-up setelah responden menambah
 * hidangan di Step 2. Reviewer meminta contoh: nasi goreng (telur, udang, kecap,
 * kerupuk), roti tawar (margarin, cokelat, selai), kopi bubuk (gula, krimer,
 * susu kental manis, air). Daftar ini hanya kata kunci; item yang ada di
 * database dicocokkan lewat pencarian supaya nilai gizinya ikut terhitung.
 */
type AddonRule = { match: string[]; suggestions: string[] };

const ADDON_RULES: AddonRule[] = [
  { match: ["nasi goreng"], suggestions: ["Telur", "Udang", "Kecap", "Kerupuk", "Acar"] },
  { match: ["mie goreng", "mi goreng", "mie rebus", "mi rebus"], suggestions: ["Telur", "Sawi", "Kecap", "Kerupuk"] },
  { match: ["roti"], suggestions: ["Margarin", "Cokelat", "Selai", "Keju", "Kental Manis"] },
  { match: ["kopi"], suggestions: ["Gula", "Krimer", "Kental Manis", "Air Putih"] },
  { match: ["teh"], suggestions: ["Gula", "Kental Manis", "Jeruk Nipis"] },
  { match: ["susu", "cokelat serbuk", "minuman cokelat"], suggestions: ["Gula"] },
  { match: ["bubur"], suggestions: ["Kerupuk", "Kecap", "Telur", "Bawang Goreng"] },
  { match: ["pempek"], suggestions: ["Cuko Pempek", "Mentimun"] },
  { match: ["goreng"], suggestions: ["Sambal", "Minyak", "Lalapan"] },
  { match: ["nasi", "lontong", "ketupat"], suggestions: ["Sambal", "Kerupuk", "Kecap"] },
  { match: ["sayur", "sop", "sup"], suggestions: ["Sambal", "Kerupuk"] },
  { match: ["pisang", "singkong", "ubi"], suggestions: ["Gula", "Kental Manis", "Keju"] },
];

const DEFAULT_FOOD_SUGGESTIONS = ["Sambal", "Kecap", "Kerupuk"];
const DEFAULT_DRINK_SUGGESTIONS = ["Gula"];

/**
 * Kategori yang dilewati: Makanan Siap Saji (AK) sudah berupa hidangan lengkap
 * (sesuai arahan reviewer), dan Alat Makan (AH) bukan makanan.
 */
const SKIP_CATEGORY_CODES = new Set(["AK", "AH"]);

export function shouldPromptAddons(food: SearchFoodResult): boolean {
  const code = food.category?.code?.toUpperCase() ?? food.code?.split("-")[0]?.toUpperCase() ?? "";
  return !SKIP_CATEGORY_CODES.has(code);
}

/** Kata kunci saran untuk satu hidangan; aturan pertama yang cocok dipakai. */
export function addonKeywordsFor(food: SearchFoodResult, type: "food" | "drink"): string[] {
  const name = food.name.toLowerCase();
  const rule = ADDON_RULES.find((r) => r.match.some((m) => name.includes(m)));
  if (rule) {
    // Jangan menyarankan hidangan itu sendiri (mis. "Teh" untuk "Teh Manis").
    return rule.suggestions.filter((s) => !name.includes(s.toLowerCase()));
  }
  return type === "drink" ? DEFAULT_DRINK_SUGGESTIONS : DEFAULT_FOOD_SUGGESTIONS;
}
