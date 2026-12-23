"use client";

// Halaman Metodologi (Pedoman Penggunaan Atlas Makananku).
// Navbar dan footer dipakai bersama dengan Landing; hanya tab panduan yang berjalan di client.

import Link from "next/link";
import type { ReactNode } from "react";
import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Ban,
  BookOpenText,
  ChevronDown,
  CircleAlert,
  CircleCheck,
  CircleHelp,
  ExternalLink,
  GraduationCap,
  History,
  Images,
  Layers,
  Scale,
  Sparkles,
  Target,
  TrendingUp,
  TriangleAlert,
  Utensils,
  UtensilsCrossed,
} from "lucide-react";
import { LANDING_ASSETS } from "./landingData";
import { LandingFooter } from "./LandingFooter";
import { LandingImage } from "./LandingImage";
import { LandingNavbar } from "./LandingNavbar";
import { MetodologiGuide } from "./MetodologiGuide";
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

const PHOTO_TYPES = [
  {
    title: "Foto Seri (Series)",
    description:
      "Menampilkan 3-8 foto porsi makanan yang bertahap dari kecil ke besar untuk hidangan campuran.",
    image: LANDING_ASSETS.referenceSeries,
  },
  {
    title: "Foto Rentang (Range)",
    description:
      "Variasi ukuran untuk bahan tunggal alami seperti potongan daging, buah, atau sayuran utuh.",
    image: LANDING_ASSETS.referenceRange,
  },
  {
    title: "Foto Panduan (Guide)",
    description:
      "Foto spesifik untuk makanan bermerek atau kemasan yang memiliki ukuran standar industri.",
    image: LANDING_ASSETS.referenceGuide,
  },
];

const UTENSILS = [
  { name: "Piring", detail: "22cm x 3cm" },
  { name: "Mangkok", detail: "14cm x 6cm" },
  { name: "Gelas", detail: "220ml Std" },
  { name: "Sendok Makan", detail: "15ml Cap" },
  { name: "Sendok Sayur", detail: "Plastic/Wood" },
  { name: "Centong Nasi", detail: "Traditional" },
];

const SIDE_TIPS: IconItem[] = [
  {
    title: "Fokus pada Isi",
    description:
      "Abaikan perbedaan piring atau wadah, fokuslah sepenuhnya pada volume makanan di dalamnya.",
    icon: Utensils,
  },
  {
    title: "Cek Gramasi",
    description:
      "Pastikan melihat keterangan porsi yang tertulis pada aplikasi untuk konversi data yang tepat.",
    icon: Scale,
  },
];

const MORE_TIPS: IconItem[] = [
  {
    title: "Referensi Alat Makan",
    description:
      "Gunakan foto referensi alat makan untuk membantu responden membayangkan skala porsi yang sebenarnya.",
    icon: Utensils,
  },
  {
    title: "Konfirmasi Tekstur",
    description:
      "Tanyakan kepadatan makanan (misal: nasi pulen vs pera) karena mempengaruhi berat meskipun volume tampak sama.",
    icon: Layers,
  },
];

const PROCESS = [
  "Food Selection",
  "Field Survey",
  "Market Survey",
  "Photography",
  "Expert Validation",
  "Digital Atlas",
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
        <section className={styles.hero}>
          <div className={`${styles.container} ${styles.heroInner}`}>
            <FadeInView direction="left" distance={30} duration={0.6}>
              <p className={styles.heroBadge}>
                <BadgeCheck size={16} aria-hidden />
                BRIN × Universitas Pendidikan Indonesia
              </p>
              <h1 className={styles.heroTitle}>
                Pedoman Penggunaan <em>Atlas Makananku</em>
              </h1>
              <p className={styles.heroDescription}>
                Panduan penggunaan Atlas Makananku untuk membantu estimasi ukuran porsi makanan secara
                lebih praktis, konsisten, dan berbasis referensi visual yang tervalidasi secara
                ilmiah.
              </p>
            </FadeInView>

            <FadeInView direction="right" distance={30} duration={0.6}>
              <FloatingMockup amplitude={6} duration={5}>
                <LandingImage
                  src={LANDING_ASSETS.methodologyHero}
                  alt="Ilustrasi pencatatan konsumsi makanan dengan Atlas Makananku"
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
                dikembangkan untuk mengatasi kendala saat penimbangan makanan tidak memungkinkan.
                Platform ini dirancang khusus untuk mendukung peneliti, praktisi kesehatan, dan
                edukator gizi dalam mendapatkan data asupan yang akurat.
              </p>
              <AboutPoints />
            </FadeInView>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.container}>
            <FadeInView direction="up" distance={20} className={styles.intro}>
              <h2 className={styles.title}>Kapan Atlas Makananku Digunakan?</h2>
              <p className={styles.lead}>
                Instrumen ini sangat fleksibel dan dapat diintegrasikan dalam berbagai metode
                penilaian konsumsi pangan.
              </p>
            </FadeInView>

            <StaggerContainer className={styles.useGrid} staggerDelay={0.12}>
              {USE_CASES.map(({ title, description, icon: Icon, href, comingSoon }) => (
                <StaggerItem key={title} yOffset={25}>
                  {/* Setiap kotak kini menjadi tautan ke fitur penilaian konsumsi terkait,
                      sehingga pembaca metodologi bisa langsung mencoba fiturnya. */}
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
                      {/* FFQ belum tersedia: tampilkan lencana alih-alih ajakan membuka fitur */}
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

        <section className={`${styles.section} ${styles.sectionDark}`}>
          <div className={styles.container}>
            <FadeInView direction="up" distance={20}>
              <h2 className={styles.title}>Tiga Jenis Referensi Foto</h2>
              <p className={styles.lead}>
                Atlas Makananku menyediakan tiga kategori visual untuk mencakup semua jenis makanan.
              </p>
            </FadeInView>

            <StaggerContainer className={styles.photoGrid} staggerDelay={0.15}>
              {PHOTO_TYPES.map((type) => (
                <StaggerItem key={type.title} yOffset={25}>
                  <motion.article
                    className={styles.photoCard}
                    whileHover={{ y: -6, transition: { duration: 0.22, ease: "easeOut" } }}
                  >
                    <LandingImage
                      src={type.image}
                      alt=""
                      sizes="(max-width: 960px) 100vw, 362px"
                      className={styles.photoImage}
                    />
                    <div className={styles.photoBody}>
                      <h3>{type.title}</h3>
                      <p>{type.description}</p>
                    </div>
                  </motion.article>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.container}>
            <FadeInView direction="up" distance={20} className={styles.intro}>
              <h2 className={styles.title}>Cara Menggunakan Atlas Makananku</h2>
              <p className={styles.lead}>
                Panduan langkah demi langkah untuk setiap kategori referensi visual.
              </p>
            </FadeInView>

            <MetodologiGuide />
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.container}>
            <FadeInView direction="up" distance={20} className={styles.intro}>
              <h2 className={styles.flowTitle}>Bagaimana Atlas Makananku Digunakan?</h2>
              <p className={styles.lead}>
                Alur kerja estimasi porsi makanan dari perspektif wawancara gizi.
              </p>
            </FadeInView>

            <StaggerContainer className={styles.flowGrid} staggerDelay={0.1}>
              <StaggerItem yOffset={20}>
                <FlowStep number="01" title="Responden Mengingat Konsumsi Makanan">
                  <div className={`${styles.mock} ${styles.chat}`}>
                    <p className={styles.chatBubble}>
                      <small>PETUGAS</small>
                      &quot;Apa saja makanan yang Anda konsumsi dalam 24 jam terakhir?&quot;
                    </p>
                    <p className={`${styles.chatBubble} ${styles.chatBubbleReply}`}>
                      <small>RESPONDEN</small>
                      &quot;Saya makan nasi putih, ayam goreng, tumis kangkung, dan teh manis.&quot;
                    </p>
                  </div>
                </FlowStep>
              </StaggerItem>

              <StaggerItem yOffset={20}>
                <FlowStep number="02" title="Petugas Membuka Atlas Makananku">
                  <LandingImage
                    src={LANDING_ASSETS.flowOpenAtlas}
                    alt="Atlas Makananku dibuka pada perangkat petugas"
                    sizes="(max-width: 640px) 100vw, 352px"
                    ratio="340 / 234"
                    className={`${styles.flowImage} ${styles.flowImageDevice}`}
                  />
                </FlowStep>
              </StaggerItem>

              <StaggerItem yOffset={20}>
                <FlowStep number="03" title="Responden Membandingkan Foto">
                  <LandingImage
                    src={LANDING_ASSETS.flowComparePhoto}
                    alt="Rangkaian foto porsi pisang yang dibandingkan responden"
                    sizes="(max-width: 640px) 100vw, 352px"
                    ratio="352 / 196"
                    className={styles.flowImage}
                  />
                  <p className={styles.flowQuote}>
                    &quot;Porsi saya paling mirip dengan gambar ini.&quot;
                  </p>
                </FlowStep>
              </StaggerItem>

              <StaggerItem yOffset={20}>
                <FlowStep number="04" title="Atlas Makananku Mengonversi Estimasi">
                  <div className={styles.mock}>
                    <div className={styles.mockHead}>
                      <div>
                        <p className={styles.mockLabel}>Estimated Weight</p>
                        <p className={styles.mockValue}>210 gram</p>
                      </div>
                      <Scale size={32} aria-hidden />
                    </div>
                    <p className={styles.mockRow}>
                      Edible Portion <strong>100%</strong>
                    </p>
                    <p className={styles.mockStatus}>
                      <BadgeCheck size={16} aria-hidden />
                      Estimasi Berhasil
                    </p>
                  </div>
                </FlowStep>
              </StaggerItem>

              <StaggerItem yOffset={20}>
                <FlowStep number="05" title="Data Dicatat">
                  <div className={`${styles.mock} ${styles.form}`}>
                    <p className={styles.formHead}>Digital Recall Form</p>
                    <ul className={styles.formRows}>
                      <li>
                        <span>Nasi Putih</span>
                        <span>210 g</span>
                      </li>
                      <li>
                        <span>Ayam Goreng</span>
                        <span>---</span>
                      </li>
                      <li>
                        <span>Tumis Kangkung</span>
                        <span>---</span>
                      </li>
                    </ul>
                  </div>
                </FlowStep>
              </StaggerItem>

              <StaggerItem yOffset={20}>
                <FlowStep number="06" title="Analisis Asupan Gizi">
                  <div className={styles.nutrients}>
                    <div className={`${styles.mock} ${styles.nutrient}`}>
                      <p className={styles.mockLabel}>Energi</p>
                      <p>
                        350<small>kcal</small>
                      </p>
                      <div className={styles.meter}>
                        <span style={{ width: "70%" }} />
                      </div>
                    </div>
                    <div className={`${styles.mock} ${styles.nutrient}`}>
                      <p className={styles.mockLabel}>Protein</p>
                      <p>
                        12<small>g</small>
                      </p>
                      <div className={`${styles.meter} ${styles.meterMuted}`}>
                        <span style={{ width: "45%" }} />
                      </div>
                    </div>
                    <p className={styles.nutrientTotal}>
                      Total Gizi Harian
                      <TrendingUp size={16} aria-hidden />
                    </p>
                  </div>
                </FlowStep>
              </StaggerItem>
            </StaggerContainer>

            <div className={styles.compare}>
              <FadeInView direction="left" distance={25} duration={0.55}>
                <article className={styles.compareCard}>
                  <span className={styles.comparePill}>KONDISI SAAT INI</span>
                  <span className={styles.compareIcon}>
                    <Ban size={32} aria-hidden />
                  </span>
                  <h3>Tanpa Atlas Makananku</h3>
                  <ul className={styles.compareList}>
                    <li>
                      <span>
                        <CircleAlert size={20} aria-hidden />
                      </span>
                      Interpretasi porsi berbeda antar responden
                    </li>
                    <li>
                      <span>
                        <TriangleAlert size={20} aria-hidden />
                      </span>
                      Risiko bias sangat tinggi
                    </li>
                  </ul>
                </article>
              </FadeInView>

              <FadeInView direction="right" distance={25} duration={0.55}>
                <article className={`${styles.compareCard} ${styles.compareCardGood}`}>
                  <span className={styles.comparePill}>REKOMENDASI</span>
                  <span className={styles.compareIcon}>
                    <BadgeCheck size={36} aria-hidden />
                  </span>
                  <h3>Dengan Atlas Makananku</h3>
                  <ul className={styles.compareList}>
                    <li>
                      <CircleCheck size={22} aria-hidden />
                      Referensi visual terstandarisasi
                    </li>
                    <li>
                      <Sparkles size={22} aria-hidden />
                      Konversi gramasi otomatis
                    </li>
                  </ul>
                </article>
              </FadeInView>
            </div>

            <FadeInView direction="up" distance={20} duration={0.6}>
              <blockquote className={styles.quote}>
                <LandingImage
                  src={LANDING_ASSETS.methodologyQuote}
                  alt=""
                  sizes="(max-width: 1280px) 100vw, 1152px"
                  className={styles.quoteBackdrop}
                  missingClassName={styles.quoteBackdropMissing}
                />
                <p>
                  Atlas Makananku membantu menjembatani persepsi visual responden dengan kebutuhan
                  kuantifikasi objektif peneliti.
                </p>
              </blockquote>
            </FadeInView>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.container}>
            <FadeInView direction="up" distance={20} className={styles.intro}>
              <h2 className={styles.title}>Referensi Alat Makan</h2>
              <p className={styles.lead}>
                Standarisasi ukuran alat makan yang digunakan dalam pemotretan referensi Atlas
                Makananku.
              </p>
            </FadeInView>

            <FadeInView direction="up" distance={25} duration={0.6}>
              <LandingImage
                src={LANDING_ASSETS.utensilsCatalog}
                alt="Alat makan referensi Atlas Makananku beserta dimensinya"
                sizes="(max-width: 1280px) 100vw, 1152px"
                ratio="1152 / 642"
                fit="contain"
                className={styles.utensilImage}
              />
            </FadeInView>

            <StaggerContainer className={styles.utensilList} staggerDelay={0.06}>
              {UTENSILS.map((utensil) => (
                <StaggerItem key={utensil.name} yOffset={15}>
                  <motion.li whileHover={{ scale: 1.03, y: -2 }}>
                    <strong>{utensil.name}</strong>
                    <span>{utensil.detail}</span>
                  </motion.li>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>

        <section className={styles.section}>
          <div className={styles.container}>
            <FadeInView direction="up" distance={20} className={styles.intro}>
              <h2 className={styles.title}>Tips Penggunaan Profesional</h2>
            </FadeInView>

            <StaggerContainer className={styles.tips} staggerDelay={0.08}>
              <StaggerItem
                className={`${styles.tip} ${styles.tipMain}`}
                yOffset={20}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
              >
                <span className={styles.tipIcon}>
                  <Images size={40} aria-hidden />
                </span>
                <div>
                  <span className={styles.tipTag}>TIPS UTAMA</span>
                  <h3>Foto Terdekat</h3>
                  <p>
                    Pilih foto yang porsinya paling mendekati konsumsi responden untuk akurasi
                    maksimal. Jika porsi berada di antara dua foto, gunakan nilai tengah
                    (interpolasi).
                  </p>
                </div>
              </StaggerItem>

              {SIDE_TIPS.map(({ title, description, icon: Icon }) => (
                <StaggerItem
                  key={title}
                  className={`${styles.tip} ${styles.tipSide}`}
                  yOffset={20}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                >
                  <span className={styles.tipIcon}>
                    <Icon size={22} aria-hidden />
                  </span>
                  <div>
                    <h3>{title}</h3>
                    <p>{description}</p>
                  </div>
                </StaggerItem>
              ))}

              {MORE_TIPS.map(({ title, description, icon: Icon }) => (
                <StaggerItem
                  key={title}
                  className={styles.tip}
                  yOffset={20}
                  whileHover={{ y: -4, transition: { duration: 0.2 } }}
                >
                  <span className={styles.tipIcon}>
                    <Icon size={20} aria-hidden />
                  </span>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </StaggerItem>
              ))}

              <StaggerItem
                className={`${styles.tip} ${styles.tipAlert}`}
                yOffset={20}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
              >
                <span className={styles.tipIcon}>
                  <CircleHelp size={20} aria-hidden />
                </span>
                <h3>Jangan Ragu</h3>
                <p>
                  Jangan ragu untuk bertanya kembali jika pilihan responden terasa tidak konsisten
                  dengan deskripsi verbalnya.
                </p>
              </StaggerItem>
            </StaggerContainer>
          </div>
        </section>

        <section className={`${styles.section} ${styles.sectionDark}`}>
          <div className={styles.container}>
            <FadeInView direction="up" distance={20} className={styles.intro}>
              <h2 className={styles.title}>Dasar Pengembangan Atlas</h2>
              <p className={styles.lead}>
                Proses panjang di balik akurasi data Atlas Makananku Indonesia.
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

        <section className={styles.section}>
          <div className={styles.container}>
            <div className={styles.referenceHead}>
              <FadeInView direction="left" distance={20}>
                <h2 className={styles.title}>Referensi Ilmiah</h2>
                <p className={styles.lead}>
                  Metodologi kami didasarkan pada standar penelitian global terkemuka.
                </p>
              </FadeInView>
              {/* Halaman publikasi belum tersedia; tautan sementara ke kontak di footer. */}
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

        <section className={styles.cta}>
          <FadeInView direction="up" distance={25} duration={0.6}>
            <BookOpenText className={styles.ctaMark} strokeWidth={1.5} aria-hidden />
            <h2 className={styles.ctaTitle}>Siap Menggunakan Atlas Makananku?</h2>
            <p className={styles.ctaText}>
              Mulai survey nutrisi Anda hari ini dengan alat bantu visual tercanggih untuk kuliner
              Indonesia.
            </p>
            <div className={styles.ctaActions}>
              <motion.div whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }}>
                <Link href="/find-food" className={`${styles.ctaButton} ${styles.ctaButtonLight}`}>
                  Jelajahi Atlas
                </Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.04, y: -2 }} whileTap={{ scale: 0.96 }}>
                <Link href="/surveys" className={styles.ctaButton}>
                  Mulai Survey Recall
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
 * Memakai <button> + aria-expanded supaya bisa dioperasikan keyboard dan di layar sentuh
 * (efek hover saja tidak berfungsi di ponsel).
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
              // Klik kartu yang sedang terbuka akan menutupnya; kartu lain menggantikan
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
                // Wrapper overflow hidden dianimasikan tingginya; padding ada di <p> dalam
                // agar animasi buka/tutup tidak "melompat".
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

function FlowStep({
  number,
  title,
  children,
}: {
  number: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <motion.li
      className={styles.flowStep}
      whileHover={{ y: -5, transition: { duration: 0.2, ease: "easeOut" } }}
    >
      <span className={styles.flowNumber} aria-hidden>
        {number}
      </span>
      <h3>{title}</h3>
      {children}
    </motion.li>
  );
}
