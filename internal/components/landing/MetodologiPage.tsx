"use client";

// Halaman Metodologi (Bagaimana Atlas Makananku Dikembangkan).
// Disusun berdasarkan bagian "Pendahuluan — Gambaran & Metode Pengembangan Atlas Makanan"
// pada buku Atlas Makananku cetak. Panduan penggunaan dipisahkan ke halaman /pedoman.

import Link from "next/link";
import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  BookOpenText,
  Camera,
  ChevronDown,
  ClipboardCheck,
  ExternalLink,
  GraduationCap,
  History,
  Images,
  Sparkles,
  Target,
  Utensils,
  UtensilsCrossed,
} from "lucide-react";
import { LANDING_ASSETS } from "./landingData";
import { LandingFooter } from "./LandingFooter";
import { LandingImage } from "./LandingImage";
import { LandingNavbar } from "./LandingNavbar";
import { FadeInView, FloatingMockup, StaggerContainer, StaggerItem } from "./motion";
import landing from "./LandingPage.module.css";
import styles from "./MetodologiPage.module.css";

type IconItem = { title: string; description: string; icon: LucideIcon };

// Empat keunggulan Atlas Makananku sesuai teks reviewer; deskripsi ditampilkan
// lewat klik (click-to-reveal) agar bagian ini lebih interaktif tanpa memanjangkan halaman.
const ABOUT_POINTS: IconItem[] = [
  {
    title: "Meningkatkan Akurasi Porsi",
    description:
      "Membantu memperkirakan jumlah dan ukuran porsi makanan dengan lebih tepat melalui gambar referensi",
    icon: Target,
  },
  {
    title: "Referensi Visual Terstandar",
    description:
      "Menyediakan gambar makanan dengan ukuran porsi yang jelas sebagai panduan dalam memperkirakan makanan",
    icon: Images,
  },
  {
    title: "Berbasis Penelitian Ilmiah",
    description:
      "Disusun berdasarkan penelitian ilmiah untuk mendukung estimasi porsi dan penilaian konsumsi makanan",
    icon: BookOpenText,
  },
  {
    title: "Mudah Digunakan",
    description:
      "Tampilan sederhana dan praktis, sehingga memudahkan siapa saja dalam memperkirakan porsi makanan",
    icon: Sparkles,
  },
];

// Tiap kotak "Kapan digunakan" menaut ke fitur penilaian konsumsi yang sesuai.
// FFQ belum dibangun, jadi diarahkan ke hub Penilaian Konsumsi dengan lencana "Segera hadir".
const USE_CASES: Array<IconItem & { href: string; comingSoon?: boolean }> = [
  {
    title: "Recall Konsumsi 24 Jam",
    description:
      "Membantu responden mengingat dan memperkirakan jumlah makanan yang dikonsumsi dalam sehari terakhir.",
    icon: History,
    href: "/surveys",
  },
  {
    title: "Food Frequency Questionnaire (FFQ)",
    description:
      "Sebagai standar visual dalam mengkuantifikasi frekuensi konsumsi makanan tertentu secara terperinci.",
    icon: UtensilsCrossed,
    href: "/penilaian-konsumsi",
    comingSoon: true,
  },
  {
    title: "Konseling & Edukasi Gizi",
    description:
      "Media edukasi bagi pasien atau masyarakat dalam mengatur porsi makan sesuai kebutuhan gizi.",
    icon: GraduationCap,
    href: "/edukasi-konseling",
  },
];

// 3 tahap utama Metode Pengembangan Atlas Makanan dari buku Atlas Makananku cetak (hal. 11–12).
const DEVELOPMENT_STAGES: Array<{
  number: string;
  title: string;
  description: string;
  highlights: string[];
  icon: LucideIcon;
}> = [
  {
    number: "01",
    title: "Penyusunan Daftar Hidangan dan Penentuan Porsi",
    description:
      "Identifikasi sekitar 250 hidangan umum masyarakat Indonesia berdasarkan Buku Studi Diet Total ACKM (2017) dan data pengeluaran konsumsi Susenas BPS (2024), mencakup hidangan amorphous (nasi, bubur, mie) dan non-amorphous (buah, kue).",
    highlights: [
      "Konfirmasi porsi melalui survei lapangan pada responden dewasa dan survei pasar",
      "Klasifikasi karakteristik foto: Series (4–8 porsi), Range (variasi alami), dan Guide (seragam)",
      "Setiap porsi dilengkapi berat dalam gram bagian yang dapat dimakan (g BDD)",
    ],
    icon: ClipboardCheck,
  },
  {
    number: "02",
    title: "Penetapan Alat Makan dan Fiducial Marker",
    description:
      "Hidangan disajikan menggunakan alat makan standar yang lazim digunakan masyarakat Indonesia—piring, mangkuk, gelas, dan sendok—untuk menjaga konsistensi skala visual di setiap foto.",
    highlights: [
      "Sendok makan standar berfungsi sebagai fiducial marker pembanding ukuran",
      "Katalog alat makan rumah tangga turut didokumentasikan sebagai referensi URT",
      "Membantu estimasi porsi untuk hidangan yang belum diilustrasikan di dalam atlas",
    ],
    icon: Utensils,
  },
  {
    number: "03",
    title: "Pemotretan Terstandar, Validasi Pakar, dan Digitalisasi",
    description:
      "Seluruh persiapan hidangan dan pemotretan dilakukan di Laboratorium Teaching Factory, Universitas Pendidikan Indonesia (UPI) Bandung oleh fotografer profesional dengan pencahayaan, sudut pengambilan gambar, dan tata hidang yang konsisten.",
    highlights: [
      "Validasi konten oleh pakar gizi dan survei konsumsi pangan (2025)",
      "Penyusunan purwarupa Atlas Makananku versi cetak sebagai acuan standar",
      "Pengembangan versi digital (2026) untuk memperluas akses dan pembaruan database",
    ],
    icon: Camera,
  },
];

const PROCESS = [
  "Seleksi Hidangan",
  "Survei Lapangan",
  "Survei Pasar",
  "Pemotretan Terstandar",
  "Validasi Pakar",
  "Atlas Digital",
];

const REFERENCES = [
  {
    title: "Nelson et al. (1997)",
    description: "Photographic methods for estimating food portion sizes in nutrition surveys.",
  },
  {
    title: "Shinozaki et al. (2022)",
    description: "Validity of a digital food atlas for portion size estimation in diverse populations.",
  },
  {
    title: "Wong & Wong (2020)",
    description:
      "Modern applications of visual aids in semi-quantitative food frequency questionnaires.",
  },
];

export function MetodologiPage() {
  return (
    <div className={landing.page}>
      <LandingNavbar />

      <main className={styles.main}>
        {/* ================= HERO ================= */}
        <section className={styles.hero}>
          <div className={`${styles.container} ${styles.heroInner}`}>
            <FadeInView direction="left" distance={30} duration={0.6}>
              <p className={styles.heroBadge}>
                <BadgeCheck size={16} aria-hidden />
                BRIN × Universitas Pendidikan Indonesia
              </p>
              <h1 className={styles.heroTitle}>
                Metodologi Pengembangan <em>Atlas Makananku</em>
              </h1>
              <p className={styles.heroDescription}>
                Bagaimana Atlas Makananku dikembangkan secara ilmiah—mulai dari seleksi daftar
                hidangan, survei lapangan dan pasar, penetapan alat makan standar, pemotretan
                terstandar, hingga validasi konten oleh pakar.
              </p>
            </FadeInView>

            <FadeInView direction="right" distance={30} duration={0.6}>
              <FloatingMockup amplitude={6} duration={5}>
                <LandingImage
                  src={LANDING_ASSETS.methodologyHero}
                  alt="Ilustrasi pengembangan Atlas Makananku"
                  sizes="(max-width: 960px) 100vw, 552px"
                  ratio="552 / 312"
                  fit="contain"
                  className={styles.heroImage}
                  priority
                />
              </FloatingMockup>
            </FadeInView>
          </div>
        </section>

        {/* ================= APA ITU ATLAS MAKANANKU ================= */}
        <section className={`${styles.section} ${styles.sectionTint}`}>
          <div className={`${styles.container} ${styles.about}`}>
            <FadeInView direction="left" distance={25} duration={0.6}>
              <FloatingMockup amplitude={10} duration={5.5}>
                <LandingImage
                  src={LANDING_ASSETS.atlasCover}
                  alt="Sampul buku Atlas Makananku"
                  sizes="360px"
                  ratio="360 / 500"
                  className={styles.aboutCover}
                />
              </FloatingMockup>
            </FadeInView>

            <FadeInView direction="right" distance={25} duration={0.6}>
              <h2 className={styles.title}>Apa itu Atlas Makananku?</h2>
              <p className={styles.aboutText}>
                Atlas Makananku adalah alat bantu estimasi porsi makanan berbasis foto digital yang
                dikembangkan sebagai alternatif ketika penimbangan makanan langsung tidak dapat
                dilakukan. Platform ini menampilkan sekitar 250 hidangan umum masyarakat Indonesia
                untuk mendukung peneliti, praktisi kesehatan, dan edukator gizi dalam memperoleh
                data asupan yang konsisten.
              </p>
              <AboutPoints />
            </FadeInView>
          </div>
        </section>

        {/* ================= METODE PENGEMBANGAN (3 TAHAP BUKU) ================= */}
        <section className={styles.section}>
          <div className={styles.container}>
            <FadeInView direction="up" distance={20} className={styles.intro}>
              <h2 className={styles.title}>Tahapan Metode Pengembangan Atlas</h2>
              <p className={styles.lead}>
                Pengembangan Atlas Makananku dilakukan secara bertahap dan terstandar dari riset
                konsumsi pangan hingga penyusunan atlas cetak dan digital.
              </p>
            </FadeInView>

            <StaggerContainer className={styles.useGrid} staggerDelay={0.12}>
              {DEVELOPMENT_STAGES.map(({ number, title, description, highlights, icon: Icon }) => (
                <StaggerItem key={number} yOffset={25}>
                  <motion.article
                    className={styles.useCard}
                    whileHover={{ y: -6, transition: { duration: 0.22, ease: "easeOut" } }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        marginBottom: "0.75rem",
                      }}
                    >
                      <span className={styles.useIcon}>
                        <Icon size={26} aria-hidden />
                      </span>
                      <span
                        style={{
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          letterSpacing: "0.08em",
                          opacity: 0.65,
                        }}
                      >
                        TAHAP {number}
                      </span>
                    </div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                    <ul
                      style={{
                        margin: "0.75rem 0 0",
                        paddingLeft: "1.1rem",
                        fontSize: "0.875rem",
                        lineHeight: 1.55,
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.4rem",
                      }}
                    >
                      {highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </motion.article>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>

        {/* ================= DASAR PENGEMBANGAN (6 LANGKAH) ================= */}
        <section className={`${styles.section} ${styles.sectionDark}`}>
          <div className={styles.container}>
            <FadeInView direction="up" distance={20} className={styles.intro}>
              <h2 className={styles.title}>Dasar Pengembangan Atlas</h2>
              <p className={styles.lead}>
                Alur riset di balik akurasi dan standardisasi data Atlas Makananku Indonesia.
              </p>
            </FadeInView>

            <StaggerContainer className={styles.process} staggerDelay={0.08}>
              {PROCESS.map((step, index) => (
                <StaggerItem key={step} yOffset={15}>
                  <motion.li whileHover={{ y: -3, scale: 1.02 }}>
                    <span aria-hidden>{index + 1}</span>
                    {step}
                  </motion.li>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>

        {/* ================= KAPAN DIGUNAKAN ================= */}
        <section className={styles.section}>
          <div className={styles.container}>
            <FadeInView direction="up" distance={20} className={styles.intro}>
              <h2 className={styles.title}>Kapan Atlas Makananku Digunakan?</h2>
              <p className={styles.lead}>
                Instrumen ini dirancang untuk diintegrasikan dalam berbagai metode penilaian
                konsumsi pangan dan edukasi gizi.
              </p>
            </FadeInView>

            <StaggerContainer className={styles.useGrid} staggerDelay={0.12}>
              {USE_CASES.map(({ title, description, icon: Icon, href, comingSoon }) => (
                <StaggerItem key={title} yOffset={25}>
                  <Link href={href} className={styles.useLink}>
                    <motion.article
                      className={styles.useCard}
                      whileHover={{ y: -6, transition: { duration: 0.22, ease: "easeOut" } }}
                    >
                      <span className={styles.useIcon}>
                        <Icon size={26} aria-hidden />
                      </span>
                      <h3>{title}</h3>
                      <p>{description}</p>
                      {comingSoon ? (
                        <span className={styles.useBadge}>Segera hadir</span>
                      ) : (
                        <span className={styles.useAction}>
                          Buka fitur
                          <ArrowRight size={16} aria-hidden />
                        </span>
                      )}
                    </motion.article>
                  </Link>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>

        {/* ================= REFERENSI ILMIAH ================= */}
        <section className={`${styles.section} ${styles.sectionTint}`}>
          <div className={styles.container}>
            <div className={styles.referenceHead}>
              <FadeInView direction="left" distance={20}>
                <h2 className={styles.title}>Referensi Ilmiah</h2>
                <p className={styles.lead}>
                  Metodologi kami didasarkan pada standar penelitian penilaian konsumsi pangan
                  global.
                </p>
              </FadeInView>
              <motion.a
                href="#kontak"
                className={styles.referenceLink}
                whileHover={{ scale: 1.03, x: 2 }}
                whileTap={{ scale: 0.97 }}
              >
                Lihat Publikasi Lengkap
                <ExternalLink size={18} aria-hidden />
              </motion.a>
            </div>

            <StaggerContainer className={styles.referenceGrid} staggerDelay={0.12}>
              {REFERENCES.map((reference) => (
                <StaggerItem key={reference.title} yOffset={25}>
                  <motion.article
                    className={styles.referenceCard}
                    whileHover={{ y: -6, transition: { duration: 0.2 } }}
                  >
                    <BookOpenText size={24} aria-hidden />
                    <h3>{reference.title}</h3>
                    <p>{reference.description}</p>
                  </motion.article>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>

        {/* ================= CTA ================= */}
        <section className={styles.cta}>
          <FadeInView direction="up" distance={25} duration={0.6}>
            <BookOpenText className={styles.ctaMark} strokeWidth={1.5} aria-hidden />
            <h2 className={styles.ctaTitle}>Pelajari Cara Menggunakan Atlas Makananku</h2>
            <p className={styles.ctaText}>
              Lihat pedoman lengkap penggunaan foto Series, Range, Guide, dan pendekatan alat ukur
              rumah tangga (URT) dalam wawancara gizi.
            </p>
            <div className={styles.ctaActions}>
              <motion.div whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }}>
                <Link href="/pedoman" className={`${styles.ctaButton} ${styles.ctaButtonLight}`}>
                  Buka Pedoman Penggunaan
                </Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }}>
                <Link href="/find-food" className={styles.ctaButton}>
                  Jelajahi Atlas
                </Link>
              </motion.div>
            </div>
          </FadeInView>
        </section>
      </main>

      <LandingFooter />
    </div>
  );
}

/**
 * Kartu keunggulan "Apa itu Atlas Makananku?".
 * Klik kartu untuk membuka/menutup deskripsinya (satu kartu terbuka sekaligus);
 * kartu pertama dibuka sejak awal agar pengunjung langsung paham polanya.
 */
function AboutPoints() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <ul className={styles.aboutPoints}>
      {ABOUT_POINTS.map(({ title, description, icon: Icon }, index) => {
        const isOpen = openIndex === index;
        const panelId = `about-point-${index}`;

        return (
          <motion.li
            key={title}
            className={`${styles.aboutPoint} ${isOpen ? styles.aboutPointOpen : ""}`}
            whileHover={{ y: -4, transition: { duration: 0.18, ease: "easeOut" } }}
          >
            <button
              type="button"
              className={styles.aboutPointButton}
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => setOpenIndex(isOpen ? null : index)}
            >
              <span className={styles.aboutPointIcon}>
                <Icon size={18} aria-hidden />
              </span>
              <span className={styles.aboutPointTitle}>{title}</span>
              <motion.span
                className={styles.aboutPointChevron}
                animate={{ rotate: isOpen ? 180 : 0 }}
                transition={{ duration: 0.2 }}
                aria-hidden
              >
                <ChevronDown size={16} />
              </motion.span>
            </button>

            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  id={panelId}
                  key="panel"
                  className={styles.aboutPointPanel}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.22, ease: "easeOut" }}
                >
                  <p className={styles.aboutPointText}>{description}</p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </motion.li>
        );
      })}
    </ul>
  );
}
