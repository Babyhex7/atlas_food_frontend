"use client";

// Landing Page dari frame Figma "Atlas Food Update" 7:470, disempurnakan dengan Framer Motion.

import Link from "next/link";
import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import {
  Apple,
  ArrowRight,
  BadgeCheck,
  BriefcaseMedical,
  Building2,
  ChartColumn,
  CircleCheck,
  GraduationCap,
  Handshake,
  MonitorSmartphone,
  NotebookPen,
  UserRoundCheck,
  UserRoundCog,
} from "lucide-react";
import { LandingCategories } from "./LandingCategories";
import { LANDING_ASSETS } from "./landingData";
import { LandingFooter } from "./LandingFooter";
import { LandingImage } from "./LandingImage";
import { LandingNavbar } from "./LandingNavbar";
import {
  FadeInView,
  CounterTicker,
  FloatingMockup,
  StaggerContainer,
  StaggerItem,
} from "./motion";
import styles from "./LandingPage.module.css";

const STATS = [
  { value: "250+", label: "Hidangan Terdata", detail: "Terverifikasi Ahli Gizi" },
  // 12 kategori pangan; Alat Makan (AH) kini ditampilkan sebagai bagian terpisah,
  // jadi tidak ikut dihitung sebagai kategori utama.
  { value: "12", label: "Kategori Utama", detail: "Berbasis Bahan Pangan" },
  { value: "3 Jenis", label: "Referensi Visual", detail: "Series, Guide, Range" },
  { value: "22+", label: "Kolaborasi", detail: "Kontributor Terlibat" },
];

type IconItem = {
  title: string;
  description: string;
  icon: LucideIcon;
};

const BENEFITS: IconItem[] = [
  {
    title: "Referensi Visual Terstandar",
    description: "Foto makanan dengan variasi porsi dan ukuran terukur untuk membantu estimasi berat makanan. Mendukung pengumpulan data survei konsumsi pangan dan penilaian asupan individu (dietary assessment).",
    icon: ChartColumn,
  },
  {
    title: "Akses Digital yang Praktis",
    description:
      "Memudahkan pengguna mengakses dan menelusuri referensi makanan melalui perangkat digital. Dapat dimanfaatkan oleh peneliti, enumerator, ahli gizi, tenaga kesehatan, dan masyarakat.",
    icon: MonitorSmartphone,
  },
  {
    title: "Database Makanan untuk Berbagai Kebutuhan",
    description:
      "Menghimpun keragaman makanan Indonesia dalam basis data digital yang dapat dikembangkan dan diintegrasikan dengan informasi zat gizi. Mendukung kegiatan penelitian, penilaian konsumsi pangan, serta edukasi gizi.",
    icon: CircleCheck,
  },
];

const AUDIENCES: IconItem[] = [
  {
    title: "Peneliti",
    description: "Referensi visual terstandar untuk estimasi porsi makanan dalam penelitian dan survei konsumsi pangan.",
    // Ikon mikroskop diganti catatan survei: konteks peneliti gizi adalah survei lapangan,
    // bukan laboratorium (masukan reviewer yang sama dengan foto mikroskop).
    icon: NotebookPen,
  },
  {
    title: "Ahli Gizi (Dietisien)",
    description: "Alat bantu visual untuk penilaian asupan individu, konseling gizi, dan perencanaan diet.",
    icon: Apple,
  },
  {
    title: "Tenaga Kesehatan",
    description: "Referensi praktis untuk membantu pengkajian konsumsi pangan dan edukasi gizi di fasilitas pelayanan kesehatan maupun masyarakat.",
    icon: BriefcaseMedical,
  },
  {
    title: "Mahasiswa & Dosen",
    description: "Media pembelajaran visual untuk memahami estimasi porsi, ukuran rumah tangga, dan metodologi penilaian konsumsi pangan.",
    icon: GraduationCap,
  },
  {
    title: "Pengelola Program",
    description: "Mendukung program surveilans dan promosi gizi di masyarakat.",
    icon: UserRoundCog,
  },
  {
    title: "Pemerintah",
    description: "Pengambilan kebijakan berbasis bukti data konsumsi pangan yang valid.",
    icon: UserRoundCheck,
  },
];

const REFERENCE_TYPES = [
  {
    title: "Series",
    description: "Variasi porsi yang umum dikonsumsi.",
    image: LANDING_ASSETS.referenceSeries,
  },
  {
    title: "Range",
    description: "jenis hidangan dengan variasi porsi alami.",
    image: LANDING_ASSETS.referenceRange,
  },
  {
    title: "Guide",
    description: "Jenis hidangan yang relatif tidak memiliki variasi porsi atau ukuran.",
    image: LANDING_ASSETS.referenceGuide,
  },
];

type RoadmapStatus = "done" | "active" | "upcoming";

const ROADMAP: Array<{
  number: string;
  period: string;
  title: string;
  description: string;
  status: RoadmapStatus;
}> = [
  {
    number: "01",
    period: "Q1 2025",
    title: "Pengembangan Database Makanan",
    description: "Identifikasi hidangan, pengumpulan data porsi, dan penyusunan database makanan Indonesia.",
    status: "done",
  },
  {
    number: "02",
    period: "Q2 2025",
    title: "Dokumentasi dan Standardisasi Visual",
    description: "Pemotretan makanan dengan standar porsi, berat, peralatan makan, dan sudut pandang visual.",
    status: "done",
  },
  {
    number: "03",
    period: "Q3 2025",
    title: "Validasi dan Uji Usablity-Acceptability Purwarupa Atlas Cetak",
    description: "Validasi konten oleh pakar dan penyusunan purwarupa Atlas Makananku versi cetak.",
    status: "done",
  },
  {
    number: "04",
    period: "Q1 2026",
    title: "Digitalisasi Platform",
    description: "Pengembangan Atlas Makananku berbasis website untuk memperluas akses referensi visual makanan.",
    status: "active",
  },
  {
    number: "05",
    period: "Q2 2026",
    title: "Pengembangan dan Pengujian Digital",
    description: "Integrasi database makanan dan informasi zat gizi, disertai pengujian usability dan acceptability.",
    status: "upcoming",
  },
];

const STATUS_CLASS: Record<RoadmapStatus, string> = {
  done: "",
  active: styles.roadmapStepActive,
  upcoming: styles.roadmapStepUpcoming,
};

const PARTNER_SECTIONS: Array<{
  title: string;
  icon: LucideIcon;
  members: string[];
}> = [
  {
    title: "Mitra Pengembangan",
    icon: Building2,
    members: ["UPI", "FPTI", "Sekolah UPI Cibiru"],
  },
  {
    title: "Mitra Pemanfaatan",
    icon: Handshake,
    members: [
      "ASDI",
      "Universitas Sahid (USAHID)",
      "Universitas Aisyah Pringsewu",
    ],
  },
  {
    title: "Mitra Pakar dan Pendukung",
    icon: BadgeCheck,
    members: [
      "SEAMEO",
      "Universitas Gadjah Mada (UGM)",
      "Kementerian Kesehatan RI",
    ],
  },
];

export function LandingPage() {
  return (
    <div className={styles.page}>
      <LandingNavbar />

      <main>
        {/* ================= HERO SECTION ================= */}
        <section id="beranda" className={styles.hero}>
          <div className={`${styles.container} ${styles.heroInner}`}>
            <FadeInView direction="up" duration={0.6}>
              <div>
                <h1 className={styles.heroTitle}>
                  <motion.span
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                  >
                    {/* Nama produk resmi versi Indonesia (situs belum punya toggle bahasa;
                        varian Inggris yang disepakati adalah "Food Atlas"). */}
                    Atlas Makananku
                  </motion.span>
                  <motion.span
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                  >
                    Referensi Visual
                  </motion.span>
                  <motion.span
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                  >
                    Estimasi Porsi Makanan
                  </motion.span>
                  <motion.span
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                  >
                    Orang <em>Indonesia</em>
                  </motion.span>
                </h1>

                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                  className={styles.heroDescription}
                >
                  Jelajahi koleksi foto makanan terstandar untuk membantu memperkirakan porsi dan berat makanan dalam survei konsumsi pangan, penilaian asupan gizi individu, dan edukasi gizi.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.5 }}
                  className={styles.actions}
                >
                  <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                    <Link href="/find-food" className={`${styles.button} ${styles.buttonPrimary}`}>
                      Jelajahi Atlas Makananku
                      <ArrowRight size={20} aria-hidden />
                    </Link>
                  </motion.div>
                  <motion.div whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
                    <Link href="/metodologi" className={`${styles.button} ${styles.buttonSecondary}`}>
                      Pelajari Metodologi
                    </Link>
                  </motion.div>
                </motion.div>
              </div>
            </FadeInView>

            <FadeInView direction="left" duration={0.7} delay={0.2}>
              <FloatingMockup>
                <LandingImage
                  src={LANDING_ASSETS.foodGrid}
                  alt="Contoh foto porsi makanan pada Atlas Makananku"
                  sizes="(max-width: 960px) 100vw, 600px"
                  ratio="600 / 334"
                  className={styles.heroVisual}
                  priority
                />
              </FloatingMockup>
            </FadeInView>
          </div>
        </section>

        {/* ================= STATS SECTION ================= */}
        <section className={styles.stats} aria-label="Statistik Atlas Makananku">
          <StaggerContainer className={styles.statsInner} staggerDelay={0.12}>
            {STATS.map((stat) => (
              <StaggerItem key={stat.label}>
                <motion.div
                  whileHover={{ y: -3, transition: { duration: 0.2 } }}
                  className={styles.stat}
                >
                  <strong>
                    <CounterTicker value={stat.value} />
                  </strong>
                  <span>{stat.label}</span>
                  <small>{stat.detail}</small>
                </motion.div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </section>

        {/* ================= WHY SECTION ================= */}
        <section className={styles.why}>
          <div className={`${styles.container} ${styles.whyInner}`}>
            <FadeInView direction="right" duration={0.6}>
              {/* Foto mikroskop (whyDeveloped) diganti sampul buku Atlas Makananku:
                  reviewer menilai nuansa laboratorium tidak mewakili produk. Slot rasio
                  tetap 500 / 472 dengan fit "contain" agar tata letak dua kolom tidak bergeser. */}
              <FloatingMockup>
                <LandingImage
                  src={LANDING_ASSETS.atlasCover}
                  alt="Sampul buku Atlas Makananku"
                  sizes="(max-width: 960px) 100vw, 500px"
                  ratio="500 / 472"
                  fit="contain"
                  className={styles.whyImage}
                />
              </FloatingMockup>
            </FadeInView>

            <FadeInView direction="left" duration={0.6} className={styles.whyCopy}>
              <div>
                <h2 className={styles.heading}>Mengapa Atlas Makananku Dikembangkan?</h2>
                <p className={styles.lead}>
                  Penilaian konsumsi pangan menghadapi tantangan dalam memperkirakan porsi dan berat makanan yang dikonsumsi. <em>Atlas Makananku</em> menyediakan referensi visual berbasis foto makanan yang terstandar untuk mendukung estimasi porsi makanan secara lebih konsisten, dengan mempertimbangkan keragaman makanan dan kebiasaan makan masyarakat Indonesia.
                </p>

                <StaggerContainer className={styles.benefits} staggerDelay={0.15}>
                  {BENEFITS.map(({ title, description, icon: Icon }) => (
                    <StaggerItem key={title}>
                      <motion.article
                        whileHover={{ x: 4, transition: { duration: 0.15 } }}
                        className={styles.benefit}
                      >
                        <Icon size={20} aria-hidden />
                        <div>
                          <h3>{title}</h3>
                          <p>{description}</p>
                        </div>
                      </motion.article>
                    </StaggerItem>
                  ))}
                </StaggerContainer>
              </div>
            </FadeInView>
          </div>
        </section>

        {/* ================= AUDIENCE SECTION ================= */}
        <section className={styles.audience}>
          <div className={styles.container}>
            <FadeInView direction="up" className={styles.sectionIntro}>
              <h2 className={styles.heading}>Dikembangkan Berbasis Riset, Dirancang untuk Profesional</h2>
              <p className={styles.lead}>
                Ekosistem pendukung keputusan gizi yang melayani berbagai peran kunci dalam
                kesehatan masyarakat.
              </p>
            </FadeInView>

            <StaggerContainer className={styles.audienceGrid} staggerDelay={0.08}>
              {AUDIENCES.map(({ title, description, icon: Icon }) => (
                <StaggerItem key={title}>
                  <motion.article
                    whileHover={{ y: -4, transition: { duration: 0.2 } }}
                    className={styles.audienceItem}
                  >
                    <span className={styles.audienceIcon}>
                      <Icon size={26} aria-hidden />
                    </span>
                    <div>
                      <h3>{title}</h3>
                      <p>{description}</p>
                    </div>
                  </motion.article>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>

        {/* ================= FEATURES SECTION ================= */}
        <section id="metodologi" className={styles.features}>
          <div className={styles.featuresInner}>
            <article className={styles.featureRow}>
              <FadeInView direction="right" duration={0.6} className="w-full">
                <LandingImage
                  src={LANDING_ASSETS.visualReference}
                  alt="Contoh referensi visual porsi makanan Atlas Makananku"
                  sizes="(max-width: 960px) 100vw, 528px"
                  ratio="528 / 295"
                  className={styles.featureImage}
                />
              </FadeInView>

              <FadeInView direction="left" duration={0.6} className={styles.featureCopy}>
                <div>
                  <h2 className={styles.heading}>Atlas Makanan Digital Pertama di Indonesia</h2>
                  <p className={styles.lead}>
                    Atlas makanan digital berbasis riset untuk mendukung survei konsumsi pangan, dietary assessment, dan edukasi gizi.
                  </p>
                  {/* <ul className={styles.bullets}>
                    <li>Validasi Konten Oleh Pakar</li>
                    <li>Pencahayaan Studio Konsisten</li>
                    <li>Perspektif Sudut Pandang Manusia</li>
                  </ul> */}
                </div>
              </FadeInView>
            </article>

            <article className={`${styles.featureRow} ${styles.featureRowReverse}`}>
              <FadeInView direction="right" duration={0.6} className={`${styles.featureCopy} ${styles.featureCopyEnd}`}>
                <div>
                  <h2 className={styles.heading}>Referensi Visual Terstandarisasi</h2>
                  <p className={styles.lead}>
                    Foto makanan terstandar, dilengkapi variasi porsi dan berat, serta melalui validasi konten oleh pakar.
                  </p>
                  {/* "Kudapan Tradisional" bukan nama kategori di atlas cetak; diganti nama
                      kategori AP agar konsisten dengan pengelompokan resmi. */}
                  {/* <ul className={styles.bullets}>
                    <li>Lauk Pauk Nusantara</li>
                    <li>Roti, Kue, dan Jajanan Pasar</li>
                    <li>Update Data Berkala</li>
                  </ul> */}
                </div>
              </FadeInView>

              <FadeInView direction="left" duration={0.6} className="w-full">
                <LandingImage
                  src={LANDING_ASSETS.databaseGrid}
                  alt="Koleksi hidangan pada database Atlas Makananku"
                  sizes="(max-width: 960px) 100vw, 528px"
                  ratio="528 / 295"
                  className={styles.featureImage}
                />
              </FadeInView>
            </article>

            <article className={styles.featureRow}>
              <FadeInView direction="right" duration={0.6} className="w-full">
                <LandingImage
                  src={LANDING_ASSETS.visualReference}
                  alt="Contoh referensi visual porsi makanan Atlas Makananku"
                  sizes="(max-width: 960px) 100vw, 528px"
                  ratio="528 / 295"
                  className={styles.featureImage}
                />
              </FadeInView>

              <FadeInView direction="left" duration={0.6} className={styles.featureCopy}>
                <div>
                  <h2 className={styles.heading}>Database Hidangan Nusantara</h2>
                  <p className={styles.lead}>
                    Koleksi beragam makanan Indonesia yang terus dikembangkan dan diintegrasikan dengan informasi zat gizi.
                  </p>
                  {/* <ul className={styles.bullets}>
                    <li>Validasi Konten Oleh Pakar</li>
                    <li>Pencahayaan Studio Konsisten</li>
                    <li>Perspektif Sudut Pandang Manusia</li>
                  </ul> */}
                </div>
              </FadeInView>
            </article>
          </div>
        </section>

        {/* ================= REFERENCE TYPES SECTION ================= */}
        <section className={styles.reference}>
          <div className={styles.container}>
            <FadeInView direction="up" className={styles.sectionIntro}>
              <h2 className={styles.heading}>Tiga Jenis Referensi Visual</h2>
            </FadeInView>

            <StaggerContainer className={styles.referenceGrid} staggerDelay={0.12}>
              {REFERENCE_TYPES.map((type) => (
                <StaggerItem key={type.title}>
                  <motion.article
                    whileHover={{ y: -6, transition: { duration: 0.2 } }}
                    className={styles.referenceCard}
                  >
                    <LandingImage
                      src={type.image}
                      alt={`Contoh referensi visual ${type.title}`}
                      sizes="(max-width: 640px) 100vw, (max-width: 960px) 50vw, 368px"
                      ratio="368 / 455"
                      fit="contain"
                      className={styles.referenceImage}
                    />
                    <h3>{type.title}</h3>
                    <p>{type.description}</p>
                  </motion.article>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>

        {/* ================= UTENSILS SECTION ================= */}
        <section className={styles.utensils}>
          <div className={`${styles.container} ${styles.utensilsInner}`}>
            <FadeInView direction="right" duration={0.6} className={styles.utensilsCopy}>
              <div>
                <h2 className={styles.heading}>Katalog Alat Ukur Rumah Tangga (URT)</h2>
                <p className={styles.lead}>
                  Menyediakan referensi visual berbagai alat ukur rumah tangga yang umum digunakan masyarakat Indonesia, seperti piring, mangkuk, gelas, sendok, cangkir, dan mug, dilengkapi informasi ukuran dan kapasitas sebagai acuan untuk membantu estimasi volume dan porsi makanan.
                </p>
                <ul className={styles.bullets}>
                  <li>Diameter Piring Standar</li>
                  <li>Volume Gelas &amp; Cangkir</li>
                  <li>Kapasitas Sendok &amp; Centong</li>
                </ul>
              </div>
            </FadeInView>

            <FadeInView direction="left" duration={0.6} className="w-full">
              <LandingImage
                src={LANDING_ASSETS.utensilsCatalog}
                alt="Katalog alat makan Indonesia beserta dimensinya"
                sizes="(max-width: 960px) 100vw, 778px"
                ratio="778 / 434"
                fit="contain"
                className={styles.utensilsImage}
              />
            </FadeInView>
          </div>
        </section>

        {/* ================= CATEGORIES SECTION ================= */}
        <FadeInView direction="up" duration={0.6}>
          <LandingCategories />
        </FadeInView>

        {/* ================= ROADMAP SECTION ================= */}
        <section className={styles.roadmap}>
          <div className={styles.container}>
            <FadeInView direction="up" className={styles.sectionIntro}>
              <h2 className={styles.heading}>Dibangun Melalui Riset Berkelanjutan</h2>
              <p className={styles.lead}>
                Peta jalan pengembangan Atlas Makananku menuju standar nasional estimasi porsi pangan
                digital.
              </p>
            </FadeInView>

            <StaggerContainer className={styles.roadmapList} staggerDelay={0.1}>
              {ROADMAP.map((step) => (
                <StaggerItem key={step.number}>
                  <li
                    className={`${styles.roadmapStep} ${STATUS_CLASS[step.status]}`}
                    aria-current={step.status === "active" ? "step" : undefined}
                  >
                    <span className={styles.roadmapNumber}>{step.number}</span>
                    <article className={styles.roadmapCard}>
                      {step.status === "active" ? (
                        <span className={styles.roadmapPill}>FASE AKTIF</span>
                      ) : null}
                      <p className={styles.roadmapPeriod}>{step.period}</p>
                      <h3>{step.title}</h3>
                      <p>{step.description}</p>
                    </article>
                  </li>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>

        {/* ================= PARTNERS SECTION ================= */}
        <section
          className={styles.trust}
          aria-label="Mitra Pengembangan dan Pemanfaatan Atlas Makananku"
        >
          <div className={styles.container}>
            <FadeInView direction="up" className={styles.trustHeader}>
              <h2 className={styles.trustHeading}>
                Mitra Pengembangan dan Pemanfaatan Atlas Makananku
              </h2>
            </FadeInView>

            <StaggerContainer className={styles.trustGrid} staggerDelay={0.12}>
              {PARTNER_SECTIONS.map(({ title, icon: Icon, members }) => (
                <StaggerItem key={title}>
                  <motion.div
                    whileHover={{ y: -4, transition: { duration: 0.18 } }}
                    className={styles.trustCard}
                  >
                    <div className={styles.trustCardHeader}>
                      <span className={styles.trustIconWrap} aria-hidden>
                        <Icon size={24} />
                      </span>
                      <h3 className={styles.trustCardTitle}>{title}</h3>
                    </div>
                    <ul className={styles.trustList}>
                      {members.map((member) => (
                        <li key={member}>{member}</li>
                      ))}
                    </ul>
                  </motion.div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>

        {/* ================= FINAL CTA ================= */}
        <section className={styles.cta}>
          <LandingImage
            src={LANDING_ASSETS.ctaCollage}
            alt=""
            sizes="100vw"
            className={styles.ctaBackdrop}
          />

          <FadeInView direction="up" duration={0.6}>
            <h2 className={styles.ctaTitle}>Mulai Tingkatkan Akurasi Data Gizi Anda</h2>
            <p className={styles.lead}>
              Bergabunglah dalam transformasi digital sistem gizi Indonesia. Dapatkan akses ke
              referensi visual porsi makanan terlengkap.
            </p>

            <div className={styles.actions}>
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
                <Link
                  href="/register"
                  className={`${styles.button} ${styles.buttonLarge} ${styles.buttonPrimary}`}
                >
                  Daftar Akun Gratis
                </Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
                <Link
                  href="/tim-peneliti"
                  className={`${styles.button} ${styles.buttonLarge} ${styles.buttonSecondary}`}
                >
                  Hubungi Tim Peneliti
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
