// Konstanta bersama Landing. Sengaja di luar file "use client" agar bisa
// dibaca langsung oleh server component.

// Semua gambar Landing adalah aset ekspor Figma di public/images/landing.
export const LANDING_ASSETS = {
  logoBrin: "/images/landing/logo-brin.png",
  logoUpi: "/images/landing/logo-upi.png",
  logoAtlas: "/images/landing/atlas-food-logo.png",
  foodGrid: "/images/landing/food-grid.png",
  databaseGrid: "/images/landing/database-grid.png",
  visualReference: "/images/landing/visual-reference.png",
  referenceSeries: "/images/landing/reference-series.png",
  // Isi kedua berkas ekspor tertukar: reference-guide.png berisi foto Range (jeruk
  // bertingkat ukuran), reference-range.png berisi foto Guide (biskuit kemasan).
  // Dipetakan silang di sini agar Landing, Metodologi, dan tab panduan sekaligus benar.
  referenceRange: "/images/landing/reference-guide.png",
  referenceGuide: "/images/landing/reference-range.png",
  utensilsCatalog: "/images/landing/utensils-catalog.png",
  categoryFeatured: "/images/landing/category-featured.png",
  ctaCollage: "/images/landing/cta-collage.png",
  categoriesHero: "/images/landing/kategori-hero.png",
  categoriesCta: "",
  methodologyHero: "/images/landing/metodologi-hero.png",
  atlasCover: "/images/landing/atlas-makananku-cover.png",
  flowOpenAtlas: "/images/landing/metodologi-buka-atlas.png",
  flowComparePhoto: "/images/landing/metodologi-bandingkan-foto.png",
  methodologyQuote: "/images/landing/metodologi-kutipan.png",
  teamHero: "/images/landing/tim-hero.png",
} as const;

/** Foto sampul per kategori: public/images/landing/kategori/<KODE>.png */
export function categoryCoverImage(code: string): string {
  return `/images/landing/kategori/${code}.png`;
}

/** Foto contoh hidangan yang ditampilkan di kartu kategori unggulan. */
export const CATEGORY_SAMPLE_PHOTOS: Record<string, Array<{ name: string; image: string }>> = {
  MP: [
    { name: "Nasi Putih", image: "/images/landing/kategori/sampel/nasi-putih.png" },
    { name: "Nasi Goreng", image: "/images/landing/kategori/sampel/nasi-goreng.png" },
    { name: "Bubur", image: "/images/landing/kategori/sampel/bubur.png" },
    { name: "Mi Goreng", image: "/images/landing/kategori/sampel/mi-goreng.png" },
  ],
};

/** Foto anggota tim: public/images/landing/tim/<nama-anggota>.png */
export function teamPhoto(slug: string): string {
  return `/images/landing/tim/${slug}.png`;
}

export const LANDING_NAVIGATION: Array<{ href: string; label: string; desktop?: boolean }> = [
  { href: "/", label: "Beranda" },
  { href: "/kategori", label: "Kategori Makanan" },
  { href: "/metodologi", label: "Metodologi" },
  { href: "/pedoman", label: "Pedoman" },
  // Hub fitur penilaian konsumsi (Recall, FFQ, Konseling) bersifat publik, jadi aman
  // ditautkan untuk pengunjung yang belum login. desktop: false karena baris navbar
  // desktop (logo mitra + 4 menu + tombol akun) sudah penuh di lebar 1200px; menu ini
  // tetap muncul di menu mobile dan footer.
  { href: "/penilaian-konsumsi", label: "Penilaian Konsumsi", desktop: false },
];

// Sesuai revisi reviewer: menu "Tim Peneliti" dihilangkan dari navbar utama (diganti
// "Pedoman") dan cukup ditampilkan di footer dengan narasi "Tim".
export const FOOTER_NAVIGATION: Array<{ href: string; label: string }> = [
  ...LANDING_NAVIGATION.map(({ href, label }) => ({ href, label })),
  { href: "/tim-peneliti", label: "Tim" },
];

// Backend belum menyimpan deskripsi kategori, jadi ringkasannya dipetakan per kode.
// Isi contoh mengikuti pengelompokan atlas cetak (bukan kudapan/kue kering).
export const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  MP: "Nasi, Mie, Jagung, dan Umbi-umbian",
  LH: "Daging, Ikan, Unggas, dan Telur",
  LN: "Tahu, Tempe, dan Kacang-kacangan",
  SR: "Sayur Segar, Tumis, dan Berkuah",
  AS: "Sayur Segar, Tumis, dan Berkuah",
  BH: "Buah Segar dan Potong Terstandar",
  AB: "Buah Segar dan Potong Terstandar",
  AP: "Roti, Martabak, Risoles, dan Pempek",
  AMK: "Susu Cair, Teh, Jus, dan Minuman Berkarbonasi Kemasan",
  KK: "Keripik, Kerupuk, dan Rempeyek",
  ABK: "Sambal, Kecap, Saus, dan Cuko",
  AK: "Mie Bakso, Soto Ayam, Rawon, Burger, dan Kentang Goreng",
  MDL: "Minyak Goreng, Mentega, Margarin, dan Santan",
  GK: "Gula, Susu Kental Manis, Cokelat, dan Es Krim",
  AH: "Piring, Mangkuk, Gelas, Sendok, dan Centong Standar",
};

// Kode kategori Alat Makan / Alat Ukur Rumah Tangga. Di atlas cetak AH bukan
// kelompok pangan, jadi UI menampilkannya di bagian terpisah dari 12 kategori makanan.
export const UTENSIL_CATEGORY_CODE = "AH";

export const UTENSIL_SECTION_TITLE = "Alat Makan / Alat Ukur Rumah Tangga";

/** true bila kategori adalah alat makan (bukan kelompok pangan). */
export function isUtensilCategory(code: string | null | undefined): boolean {
  // Normalisasi huruf besar agar data seed lama yang huruf kecil tetap terpisah dengan benar
  return code?.toUpperCase() === UTENSIL_CATEGORY_CODE;
}

export const CATEGORY_DESCRIPTION_FALLBACK = "Koleksi bahan pangan Indonesia.";
