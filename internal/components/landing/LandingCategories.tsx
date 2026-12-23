"use client";

import Link from "next/link";
import { useCategories } from "@/internal/domain/category/hooks/useCategoryQueries";
import {
  CATEGORY_DESCRIPTION_FALLBACK,
  CATEGORY_DESCRIPTIONS,
  isUtensilCategory,
  LANDING_ASSETS,
  UTENSIL_SECTION_TITLE,
} from "./landingData";
import { LandingImage } from "./LandingImage";
import styles from "./LandingPage.module.css";

const CARD_COUNT = 4;

export function LandingCategories() {
  // Tetap menggunakan sinkronisasi kategori dari backend.
  const { data: categories = [], isLoading } = useCategories();

  // Endpoint publik tidak selalu mengirim display_order; tanpa itu urutan API dipertahankan.
  const sorted = [...categories].sort(
    (first, second) => (first.display_order ?? 0) - (second.display_order ?? 0)
  );
  // Alat makan (AH) bukan kelompok pangan: dikeluarkan dari kartu kategori makanan
  // dan ditampilkan di blok tersendiri di bawahnya, mengikuti susunan atlas cetak.
  const foodCategories = sorted.filter((category) => !isUtensilCategory(category.code));
  const utensilCategories = sorted.filter((category) => isUtensilCategory(category.code));
  const [featured, ...rest] = foodCategories;
  const cards = rest.slice(0, CARD_COUNT);

  const featuredImage = (
    <LandingImage
      src={LANDING_ASSETS.categoryFeatured}
      alt="Contoh hidangan dari berbagai kategori Atlas Makananku"
      sizes="(max-width: 960px) 100vw, 584px"
      ratio="584 / 420"
    />
  );

  return (
    <section id="kategori" className={styles.categories}>
      <div className={styles.container}>
        <div className={styles.categoriesHead}>
          <div>
            <h2 className={styles.heading}>Telusuri Kategori</h2>
            <p className={styles.lead}>
              Eksplorasi database berdasarkan kelompok bahan pangan utama.
            </p>
          </div>

          <Link href="/kategori" className={styles.categoriesAll}>
            {foodCategories.length > 0
              ? `Lihat Semua ${foodCategories.length} Kategori`
              : "Lihat Semua Kategori"}
          </Link>
        </div>

        <div className={styles.categoriesGrid}>
          {featured ? (
            <Link
              href={`/find-food/category/${featured.code}`}
              className={styles.categoryFeatured}
            >
              {featuredImage}
              <span className={styles.categoryChips}>
                <span>{featured.code}</span>
                <span>{featured.name}</span>
              </span>
            </Link>
          ) : (
            <div className={styles.categoryFeatured}>{featuredImage}</div>
          )}

          <div className={styles.categoryCards}>
            {isLoading ? (
              Array.from({ length: CARD_COUNT }, (_, index) => (
                <span key={index} className={styles.categorySkeleton} />
              ))
            ) : cards.length > 0 ? (
              cards.map((category) => (
                <Link
                  key={category.id}
                  href={`/find-food/category/${category.code}`}
                  className={styles.categoryCard}
                >
                  {/* Kode kategori, bukan emoji dari seed backend. */}
                  <span className={styles.categoryCode}>{category.code}</span>
                  <h3>{category.name}</h3>
                  <p>{CATEGORY_DESCRIPTIONS[category.code] ?? CATEGORY_DESCRIPTION_FALLBACK}</p>
                </Link>
              ))
            ) : (
              <p className={styles.categoryEmpty}>
                Kategori belum dapat dimuat. Anda tetap dapat membuka katalog Find Food.
              </p>
            )}
          </div>
        </div>

        {/* Blok terpisah untuk Alat Makan / Alat Ukur Rumah Tangga; hanya dirender
            bila backend memang mengirim kategori AH agar tidak muncul judul kosong. */}
        {utensilCategories.length > 0 ? (
          <div className={styles.utensilCategories}>
            <h3 className={styles.utensilCategoriesTitle}>{UTENSIL_SECTION_TITLE}</h3>
            <div className={styles.categoryCards}>
              {utensilCategories.map((category) => (
                <Link
                  key={category.id}
                  href={`/find-food/category/${category.code}`}
                  className={styles.categoryCard}
                >
                  <span className={styles.categoryCode}>{category.code}</span>
                  <h3>{category.name}</h3>
                  <p>{CATEGORY_DESCRIPTIONS[category.code] ?? CATEGORY_DESCRIPTION_FALLBACK}</p>
                </Link>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
