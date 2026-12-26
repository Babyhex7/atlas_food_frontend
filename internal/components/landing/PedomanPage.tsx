"use client";

// Halaman Pedoman Penggunaan Atlas Makananku (Bagaimana Atlas Makananku digunakan).
// Disusun berdasarkan bagian "Pedoman Penggunaan Atlas Makanan" & "Pendekatan estimasi
// porsi pada hidangan belum tersedia di Atlas Makanan" pada buku Atlas Makananku cetak.

import Link from "next/link";
import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";
import {
  BadgeCheck,
  Ban,
  BookOpenText,
  CircleAlert,
  CircleCheck,
  CircleHelp,
  ClipboardList,
  Images,
  Layers,
  MessageSquareText,
  Scale,
  Search,
  Sparkles,
  TrendingUp,
  TriangleAlert,
  Utensils,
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

const PHOTO_TYPES = [
  {
    title: "Foto Series (Serial Photographs)",
    description:
      "Urutan 4–8 foto porsi bertahap dari kecil hingga besar untuk makanan amorphous yang bentuknya mengikuti wadah, seperti nasi, bubur, mie, atau sayuran.",
    image: LANDING_ASSETS.referenceSeries,
  },
  {
    title: "Foto Range (Range Photographs)",
    description:
      "Menampilkan cakupan variasi ukuran atau bentuk alami yang tidak bertahap (kecil, sedang, besar), seperti potongan daging ayam, ikan, buah, atau roti.",
    image: LANDING_ASSETS.referenceRange,
  },
  {
    title: "Foto Guide (Guide Photographs)",
    description:
      "Satu foto yang mencakup beberapa ukuran porsi atau variasi bentuk sekaligus untuk makanan yang relatif seragam atau utuh, seperti biskuit, kue, snack, dan kemasan.",
    image: LANDING_ASSETS.referenceGuide,
  },
];

// 6 langkah pendekatan estimasi porsi untuk hidangan yang belum tersedia di Atlas Makananku
// (sumber: buku Atlas Makananku cetak, halaman "Pendekatan estimasi porsi pada hidangan
// belum tersedia di Atlas Makanan").
const FALLBACK_APPROACH_STEPS: Array<{ number: string; title: string; detail: string; icon: LucideIcon }> = [
  {
    number: "01",
    title: "Minta Deskripsi Mendetail",
    detail:
      "Tanyakan bahan, cara pengolahan, dan perkiraan porsi kepada responden. Minta responden mendeskripsikan ukuran hidangan secara visual.",
    icon: MessageSquareText,
  },
  {
    number: "02",
    title: "Cari Foto Makanan Sejenis",
    detail:
      "Temukan foto di dalam atlas yang memiliki bentuk, ukuran, dan kepadatan serupa. Contoh: bebek goreng → ayam goreng; daun pepaya rebus → daun singkong rebus.",
    icon: Search,
  },
  {
    number: "03",
    title: "Gunakan Foto Sejenis untuk Estimasi",
    detail:
      "Tunjukkan foto pembanding yang dipilih kepada responden dan minta mereka menunjuk jumlah serta porsi yang paling mendekati konsumsi sebenarnya.",
    icon: Images,
  },
  {
    number: "04",
    title: "Gunakan Pendekatan URT",
    detail:
      "Jika tidak ada foto sejenis, tanyakan ukuran deskriptif (gelas, centong, sendok makan), tunjukkan foto alat ukur yang sesuai, lalu konversi ke gram atau mL menggunakan tabel URT.",
    icon: Utensils,
  },
  {
    number: "05",
    title: "Catat Porsi dan Deskripsi Detail",
    detail:
      "Tuliskan hasil estimasi berat/volume beserta metode konversi yang digunakan pada formulir recall 24 jam.",
    icon: ClipboardList,
  },
  {
    number: "06",
    title: "Sertakan Deskripsi Tambahan",
    detail:
      "Tambahkan catatan pelengkap agar tidak membingungkan, misalnya: \"Bebek goreng (tidak ada di atlas), diperkirakan 1,5 paha bawah ayam; berat dihitung berdasarkan URT\".",
    icon: Sparkles,
  },
];

const UTENSILS = [
  { name: "Piring", detail: "22cm x 3cm" },
  { name: "Mangkok", detail: "14cm x 6cm" },
  { name: "Gelas", detail: "220ml Std" },
  { name: "Sendok Makan", detail: "Fiducial Marker (15ml)" },
  { name: "Sendok Sayur", detail: "Plastik / Kayu" },
  { name: "Centong Nasi", detail: "Standar Rumah Tangga" },
];

const SIDE_TIPS: IconItem[] = [
  {
    title: "Fokus pada Isi",
    description:
      "Abaikan perbedaan piring atau wadah, fokuslah sepenuhnya pada volume makanan di dalamnya.",
    icon: Utensils,
  },
  {
    title: "Cek Gramasi (g BDD)",
    description:
      "Pastikan melihat keterangan porsi dalam gram bagian yang dapat dimakan (BDD) untuk konversi data yang tepat.",
    icon: Scale,
  },
];

const MORE_TIPS: IconItem[] = [
  {
    title: "Manfaatkan Sendok sebagai Fiducial Marker",
    description:
      "Sendok makan standar di samping piring membantu responden membayangkan skala porsi yang sebenarnya.",
    icon: Utensils,
  },
  {
    title: "Konfirmasi Bagian & Bentuk Sajian",
    description:
      "Tanyakan apakah hidangan dimakan seluruhnya atau sebagian, serta apakah ada tambahan gula, saus, atau pelengkap.",
    icon: Layers,
  },
];

export function PedomanPage() {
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
                Pedoman Resmi · Buku Atlas Makananku
              </p>
              <h1 className={styles.heroTitle}>
                Pedoman Penggunaan <em>Atlas Makananku</em>
              </h1>
              <p className={styles.heroDescription}>
                Panduan praktis bagaimana Atlas Makananku digunakan untuk memperkirakan porsi dan
                berat makanan secara konsisten pada survei recall 24 jam, FFQ semi-kuantitatif,
                maupun konseling gizi.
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

        {/* ================= PRINSIP PENGGUNAAN ================= */}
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
              <h2 className={styles.title}>Penggunaan Atlas Makanan</h2>
              <p className={styles.aboutText}>
                Atlas Makananku dikembangkan khusus untuk kelompok usia dewasa sebagai alat bantu
                estimasi porsi ketika penimbangan makanan secara langsung tidak memungkinkan. Atlas
                ini juga dapat dimanfaatkan untuk kelompok usia lain (seperti anak-anak) dengan
                catatan pilihan hidangan dan visualisasi alat makan lebih terbatas.
              </p>
              <p className={styles.aboutText}>
                Tanpa bantuan visual, istilah seperti &ldquo;satu mangkuk&rdquo; atau &ldquo;satu
                piring&rdquo; dapat ditafsirkan berbeda antar individu. Dengan foto porsi terstandar
                dan sendok makan sebagai <em>fiducial marker</em>, Atlas Makananku menjembatani
                persepsi subjektif responden dengan kebutuhan kuantifikasi objektif peneliti.
              </p>
            </FadeInView>
          </div>
        </section>

        {/* ================= TIGA JENIS FOTO ================= */}
        <section className={`${styles.section} ${styles.sectionDark}`}>
          <div className={styles.container}>
            <FadeInView direction="up" distance={20}>
              <h2 className={styles.title}>Mengenali Tiga Jenis Foto Makanan</h2>
              <p className={styles.lead}>
                Atlas Makananku menampilkan hidangan dalam tiga format foto utama sesuai
                karakteristik bentuk dan variasi porsi makanan.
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
                      alt={type.title}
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

        {/* ================= LANGKAH PER JENIS FOTO ================= */}
        <section className={styles.section}>
          <div className={styles.container}>
            <FadeInView direction="up" distance={20} className={styles.intro}>
              <h2 className={styles.title}>Cara Menggunakan Atlas Makananku</h2>
              <p className={styles.lead}>
                Panduan langkah demi langkah untuk estimasi porsi menggunakan foto Series, Guide,
                dan Range.
              </p>
            </FadeInView>

            <MetodologiGuide />
          </div>
        </section>

        {/* ================= ALUR WAWANCARA ================= */}
        <section className={`${styles.section} ${styles.sectionTint}`}>
          <div className={styles.container}>
            <FadeInView direction="up" distance={20} className={styles.intro}>
              <h2 className={styles.flowTitle}>Bagaimana Atlas Makananku Digunakan?</h2>
              <p className={styles.lead}>
                Alur kerja estimasi porsi makanan dalam wawancara survei konsumsi pangan.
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
                    alt="Rangkaian foto porsi makanan yang dibandingkan responden"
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
                        <p className={styles.mockLabel}>Estimasi Berat</p>
                        <p className={styles.mockValue}>210 gram</p>
                      </div>
                      <Scale size={32} aria-hidden />
                    </div>
                    <p className={styles.mockRow}>
                      Bagian Dapat Dimakan (BDD) <strong>100%</strong>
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
                    <p className={styles.formHead}>Formulir Recall Digital</p>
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
                        350<small>kkal</small>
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
                      Risiko bias estimasi sangat tinggi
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

        {/* ================= HIDANGAN BELUM TERSEDIA ================= */}
        <section className={styles.section}>
          <div className={styles.container}>
            <FadeInView direction="up" distance={20} className={styles.intro}>
              <h2 className={styles.title}>
                Estimasi Porsi Hidangan yang Belum Tersedia di Atlas
              </h2>
              <p className={styles.lead}>
                Jika makanan yang dikonsumsi responden belum tercantum dalam Atlas Makananku, foto
                referensi dan alat ukur tetap dapat digunakan melalui 6 langkah berikut:
              </p>
            </FadeInView>

            <StaggerContainer className={styles.flowGrid} staggerDelay={0.08}>
              {FALLBACK_APPROACH_STEPS.map(({ number, title, detail, icon: Icon }) => (
                <StaggerItem key={number} yOffset={20}>
                  <article className={styles.flowStep}>
                    <div className={styles.flowHead}>
                      <span>{number}</span>
                      <h3>{title}</h3>
                    </div>
                    <div className={styles.mock}>
                      <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem" }}>
                        <Icon size={20} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden />
                        <p style={{ margin: 0, fontSize: "0.9rem", lineHeight: 1.6 }}>{detail}</p>
                      </div>
                    </div>
                  </article>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>
        </section>

        {/* ================= REFERENSI ALAT MAKAN ================= */}
        <section className={`${styles.section} ${styles.sectionTint}`}>
          <div className={styles.container}>
            <FadeInView direction="up" distance={20} className={styles.intro}>
              <h2 className={styles.title}>Referensi Alat Makan &amp; Fiducial Marker</h2>
              <p className={styles.lead}>
                Standarisasi ukuran alat makan rumah tangga yang digunakan dalam pemotretan
                referensi Atlas Makananku.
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

        {/* ================= TIPS PROFESIONAL ================= */}
        <section className={styles.section}>
          <div className={styles.container}>
            <FadeInView direction="up" distance={20} className={styles.intro}>
              <h2 className={styles.title}>Tips Penggunaan Profesional</h2>
            </FadeInView>

            <StaggerContainer className={styles.tips} staggerDelay={0.08}>
              <StaggerItem
                className={`${styles.tip} ${styles.tipMain}`}
                yOffset={20}
              >
                <span className={styles.tipIcon}>
                  <Images size={40} aria-hidden />
                </span>
                <div>
                  <span className={styles.tipTag}>TIPS UTAMA</span>
                  <h3>Foto Terdekat &amp; Kelipatan</h3>
                  <p>
                    Pilih foto yang porsinya paling mendekati konsumsi responden. Jika porsi berada
                    di antara dua foto, pilih yang paling mendekati atau gunakan nilai tengah; jika
                    lebih besar/kecil dari rentang foto, tanyakan kelipatan atau pecahannya.
                  </p>
                </div>
              </StaggerItem>

              {SIDE_TIPS.map(({ title, description, icon: Icon }) => (
                <StaggerItem
                  key={title}
                  className={`${styles.tip} ${styles.tipSide}`}
                  yOffset={20}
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
              >
                <span className={styles.tipIcon}>
                  <CircleHelp size={20} aria-hidden />
                </span>
                <h3>Jangan Ragu Mengonfirmasi</h3>
                <p>
                  Jangan ragu bertanya kembali jika pilihan foto responden terasa tidak konsisten
                  dengan deskripsi verbalnya.
                </p>
              </StaggerItem>
            </StaggerContainer>
          </div>
        </section>

        {/* ================= CTA ================= */}
        <section className={styles.cta}>
          <FadeInView direction="up" distance={25} duration={0.6}>
            <BookOpenText className={styles.ctaMark} strokeWidth={1.5} aria-hidden />
            <h2 className={styles.ctaTitle}>Siap Menggunakan Atlas Makananku?</h2>
            <p className={styles.ctaText}>
              Mulai eksplorasi katalog foto porsi atau lakukan pengisian survei recall 24 jam
              sekarang.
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
    <article className={styles.flowStep}>
      <div className={styles.flowHead}>
        <span>{number}</span>
        <h3>{title}</h3>
      </div>
      {children}
    </article>
  );
}
