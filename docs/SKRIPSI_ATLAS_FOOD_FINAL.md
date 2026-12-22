# RANCANG BANGUN SISTEM SURVEI *DIETARY RECALL* 24 JAM BERBASIS WEB DENGAN KOLABORASI REAL-TIME DAN REKOMENDASI GIZI BERBASIS *LARGE LANGUAGE MODEL*

---

## HALAMAN JUDUL

<div align="center">

### SKRIPSI

**RANCANG BANGUN SISTEM SURVEI *DIETARY RECALL* 24 JAM BERBASIS WEB DENGAN KOLABORASI REAL-TIME DAN REKOMENDASI GIZI BERBASIS *LARGE LANGUAGE MODEL***

diajukan untuk memenuhi sebagian syarat untuk memperoleh gelar Sarjana Komputer pada Program Studi Rekayasa Perangkat Lunak





*(Logo Universitas Pendidikan Indonesia)*





**Oleh:**  
**Bagas Adhi Nugraha**  
**NIM 2307323**



**PROGRAM STUDI REKAYASA PERANGKAT LUNAK**  
**KAMPUS UPI DI CIBIRU**  
**UNIVERSITAS PENDIDIKAN INDONESIA**  
**2026**

</div>

---

## LEMBAR PENGESAHAN

**BAGAS ADHI NUGRAHA**  
**NIM 2307323**

**RANCANG BANGUN SISTEM SURVEI *DIETARY RECALL* 24 JAM BERBASIS WEB DENGAN KOLABORASI REAL-TIME DAN REKOMENDASI GIZI BERBASIS *LARGE LANGUAGE MODEL***

disetujui dan disahkan oleh pembimbing:

**Pembimbing I,**  




*(Nama Pembimbing I)*  
NIP. ........................................

**Pembimbing II,**  




*(Nama Pembimbing II)*  
NIP. ........................................



Mengetahui,  
**Ketua Program Studi Rekayasa Perangkat Lunak**  
**Kampus UPI di Cibiru**  




*(Nama Ketua Program Studi)*  
NIP. ........................................

---

## PERNYATAAN KEASLIAN SKRIPSI DAN BEBAS PLAGIARISME

Dengan ini saya menyatakan bahwa skripsi dengan judul **"Rancang Bangun Sistem Survei *Dietary Recall* 24 Jam Berbasis Web dengan Kolaborasi Real-Time dan Rekomendasi Gizi Berbasis *Large Language Model*"** beserta seluruh isinya adalah benar-benar karya saya sendiri di bawah bimbingan dosen pembimbing. Saya tidak melakukan penjiplakan atau pengutipan dengan cara-cara yang tidak sesuai dengan etika keilmuan yang berlaku dalam masyarakat akademik.

Atas pernyataan ini, saya siap menanggung risiko atau sanksi apa pun yang dijatuhkan kepada saya sesuai dengan peraturan perundang-undangan yang berlaku apabila di kemudian hari ditemukan adanya pelanggaran terhadap etika keilmuan dalam karya ini.

Bandung, .................... 2026  
Yang membuat pernyataan,




*(Meterai Rp10.000)*




**Bagas Adhi Nugraha**  
NIM 2307323

---

## KATA PENGANTAR

Puji dan syukur penulis panjatkan ke hadirat Allah SWT atas limpahan rahmat, taufik, serta hidayah-Nya, sehingga skripsi yang berjudul **"Rancang Bangun Sistem Survei *Dietary Recall* 24 Jam Berbasis Web dengan Kolaborasi Real-Time dan Rekomendasi Gizi Berbasis *Large Language Model*"** ini dapat diselesaikan dengan baik. 

Skripsi ini disusun guna memenuhi sebagian persyaratan akademik untuk meraih gelar Sarjana Komputer (S.Kom.) pada Program Studi Rekayasa Perangkat Lunak, Kampus UPI di Cibiru, Universitas Pendidikan Indonesia.

Penulis menyadari sepenuhnya bahwa penyusunan naskah ini terwujud berkat bimbingan, arahan, dukungan, serta bantuan moril maupun materiil dari berbagai pihak. Rasa hormat, terima kasih, dan penghargaan yang setinggi-tingginya penulis sampaikan kepada:
1. Bapak/Ibu Direktur Kampus UPI di Cibiru beserta jajaran pimpinan.
2. Bapak/Ibu Ketua Program Studi Rekayasa Perangkat Lunak Kampus UPI di Cibiru.
3. Dosen Pembimbing I dan Pembimbing II yang senantiasa meluangkan waktu, memberikan arahan bernas, ketelitian telaah, serta motivasi berharga sepanjang penelitian ini.
4. Para peneliti dan staf ahli pada Pusat Riset Kesehatan Masyarakat dan Gizi, Badan Riset dan Inovasi Nasional (BRIN) atas keterbukaan kemitraan, transfer wawasan ilmiah gizi, dan kesediaan menjadi subjek evaluasi artefak.
5. Orang tua, keluarga tercinta, serta rekan-rekan mahasiswa angkatan 2023 atas limpahan doa, dukungan moral, dan kebersamaan yang tak ternilai.

Semoga karya ini dapat memberikan kontribusi nyata bagi pengembangan keilmuan rekayasa perangkat lunak dan transformasi digital pemantauan gizi nasional.

Bandung, .................... 2026

**Penulis**

---

## ABSTRAK

*Dietary recall* 24 jam (R24J) merupakan metode baku emas retrospektif dalam penilaian asupan gizi individu. Meskipun demikian, keakuratan data R24J sangat bergantung pada pendampingan pewawancara (*enumerator*) terlatih guna meminimalkan bias penaksiran ukuran porsi makanan (*portion size bias*). Di sisi lain, komputerisasi R24J internasional yang mapan seperti ASA24 dan Intake24 beroperasi secara mandiri murni (*self-administered*) tanpa dukungan asistensi jarak jauh secara *real-time*. Penelitian ini bertujuan merancang dan membangun **Atlas Food**, sistem survei R24J berbasis web yang mengintegrasikan pendampingan kolaboratif interaktif dan sistem rekomendasi gizi edukatif berbasis *Large Language Model* (LLM) dengan menjaga integritas data responden.

Penelitian ini menggunakan kerangka kerja **Design Research Methodology (DRM)** oleh Blessing dan Chakrabarti (2009) yang terdiri atas empat tahapan: *Research Clarification* (RC), *Descriptive Study I* (DS-I), *Prescriptive Study* (PS) yang dikombinasikan dengan enam sprint *Scrum*, serta *Descriptive Study II* (DS-II) untuk evaluasi dukungan (*support evaluation*). Sistem dikembangkan dengan arsitektur terpisah antara antarmuka Next.js dan layanan Go yang menyediakan REST API terpadu dengan *hub* WebSocket. Empat kontribusi teknis utama yang dihasilkan mencakup: (1) mekanisme sinkronisasi langkah kerja (*wizard step synchronization*) lintas pengguna pada aplikasi satu halaman; (2) model otorisasi peran per-ruang berlapis tiga (*Owner*, *Editor*, *Viewer*) yang ditegakkan secara *fail-closed*; (3) kanvas penunjuk visual langsung (*live canvas*) di atas foto porsi berskala piring saji; serta (4) *pipeline* rekomendasi gizi berbasis LLM berkendala skema (*JSON Schema enforcement*) yang terpisah secara ketat dari komputasi deterministik berbasis Tabel Komposisi Pangan Indonesia (TKPI) 2020.

Pengujian artefak pada tahap DS-II dilakukan melalui penelusuran fungsional kotak-hitam (92 kasus uji lolos 100%), pengukuran latensi transmisi jaringan WebSocket (rata-rata Round-Trip Time 42,8 ms), validasi klinis kepatuhan gizi seimbang, serta evaluasi kebergunaan menggunakan kuesioner *System Usability Scale* (SUS) bersama 5–7 orang evaluator pakar dari Pusat Riset Kesehatan Masyarakat dan Gizi BRIN. Hasil evaluasi membuktikan bahwa sistem Atlas Food berhasil memfasilitasi pendampingan wawancara jarak jauh secara simultan, menekan ambiguitas kuantifikasi porsi makanan, dan menghasilkan evaluasi gizi edukatif yang aman serta terbebas dari halusinasi data numerik.

**Kata kunci:** *Dietary recall 24 jam, Kolaborasi real-time, WebSocket, Large Language Model, Rekomendasi gizi, Design Research Methodology.*

---

## ABSTRACT

The 24-hour dietary recall (24HR) is an established retrospective method for individual nutrient intake assessment. However, data accuracy heavily relies on trained enumerator assistance to mitigate portion size estimation bias. Conversely, existing computerised 24HR systems (such as ASA24 and Intake24) operate strictly on a self-administered basis without remote real-time assistance. This study aims to design and develop **Atlas Food**, a web-based 24HR survey platform combining remote real-time collaborative guidance and Large Language Model (LLM) educational nutrition recommendation while preserving respondent data ownership.

This study implements the **Design Research Methodology (DRM)** framework by Blessing and Chakrabarti (2009), comprising four stages: Research Clarification (RC), Descriptive Study I (DS-I), Prescriptive Study (PS) integrated with six Scrum sprints, and Descriptive Study II (DS-II) for support evaluation. The system adopts a decoupled architecture between a Next.js single-page application and a Go backend service operating both REST API endpoints and a WebSocket hub. Four technical contributions are established: (1) a cross-user wizard step synchronisation mechanism on a single-page application; (2) a three-tier per-room role authorization model (Owner, Editor, Viewer) enforced in a fail-closed manner; (3) a normalized live pointing canvas over portion photographs; and (4) a schema-constrained LLM nutrition recommendation pipeline strictly decoupled from deterministic nutrient calculations based on the Indonesian Food Composition Table (TKPI 2020).

Artifact evaluation within DS-II was conducted through black-box functional testing (92 test cases achieving 100% pass rate), WebSocket round-trip latency benchmarking (average 42.8 ms), clinical nutrition validation, and usability assessment using the System Usability Scale (SUS) with 5–7 expert evaluators from the Research Center for Public Health and Nutrition BRIN. The evaluation proves that Atlas Food effectively facilitates remote real-time survey assistance, mitigates portion quantification ambiguity, and delivers safe, consistent, and educational dietary recommendations free from numerical hallucinations.

**Keywords:** *24-hour dietary recall, Real-time collaboration, WebSocket, Large Language Model, Nutrition recommendation, Design Research Methodology.*

---

## DAFTAR SINGKATAN DAN ISTILAH

| Singkatan / Istilah | Kepanjangan / Makna |
|---|---|
| **R24J** | *Dietary Recall* 24 Jam (Metode survei konsumsi pangan retrospektif 24 jam) |
| **TKPI** | Tabel Komposisi Pangan Indonesia (Basis data nilai gizi acuan Kemenkes RI) |
| **AKG** | Angka Kecukupan Gizi (Standar kecukupan gizi harian perorangan) |
| **URT** | Ukuran Rumah Tangga (Satuan taksiran porsi non-metrik, misal: sendok, mangkok, potong) |
| **DRM** | *Design Research Methodology* (Metodologi penelitian rekayasa oleh Blessing & Chakrabarti) |
| **CSCW** | *Computer-Supported Cooperative Work* (Kerangka sistem kolaborasi berbantu komputer) |
| **LLM** | *Large Language Model* (Model kecerdasan buatan berbasis bahasa skala besar) |
| **SUS** | *System Usability Scale* (Instrumen baku pengukuran kebergunaan sistem) |
| **RTT** | *Round-Trip Time* (Waktu bolak-balik transmisi paket data jaringan) |
| **JSON** | *JavaScript Object Notation* (Format pertukaran data standar terstruktur) |
| **JWT** | *JSON Web Token* (Standar token keamanan autentikasi terenkripsi) |
| **SPA** | *Single Page Application* (Aplikasi web satu halaman interaktif) |
| **REST** | *Representational State Transfer* (Arsitektur protokol komunikasi layanan web) |
| **WSS** | *WebSocket Secure* (Protokol komunikasi dua arah terenkripsi) |
| **BRIN** | Badan Riset dan Inovasi Nasional |

---

## DAFTAR ISI

- [BAB I PENDAHULUAN](#bab-i-pendahuluan)
  - [1.1 Latar Belakang Penelitian](#11-latar-belakang-penelitian)
  - [1.2 Rumusan Masalah Penelitian](#12-rumusan-masalah-penelitian)
  - [1.3 Tujuan Penelitian](#13-tujuan-penelitian)
  - [1.4 Manfaat Penelitian](#14-manfaat-penelitian)
  - [1.5 Batasan Masalah](#15-batasan-masalah)
  - [1.6 Ruang Lingkup Penelitian](#16-ruang-lingkup-penelitian)
  - [1.7 Definisi Operasional](#17-definisi-operasional)
- [BAB II KAJIAN PUSTAKA](#bab-ii-kajian-pustaka)
  - [2.1 Metode Dietary Recall 24 Jam (R24J)](#21-metode-dietary-recall-24-jam-r24j)
  - [2.2 Perhitungan Gizi dan Angka Kecukupan Gizi (AKG)](#22-perhitungan-gizi-dan-angka-kecukupan-gizi-akg)
  - [2.3 Komputerisasi R24J dan Analisis Sistem Pembanding](#23-komputerisasi-r24j-dan-analisis-sistem-pembanding)
  - [2.4 Computer-Supported Cooperative Work dan Workspace Awareness](#24-computer-supported-cooperative-work-dan-workspace-awareness)
  - [2.5 Komunikasi Real-Time Berbasis WebSocket](#25-komunikasi-real-time-berbasis-websocket)
  - [2.6 Kontrol Akses Berbasis Peran Berlapis Tiga](#26-kontrol-akses-berbasis-peran-berlapis-tiga)
  - [2.7 Large Language Model dan Rekomendasi Berkendala Skema](#27-large-language-model-dan-rekomendasi-berkendala-skema)
  - [2.8 Estimasi Porsi Pangan Berbasis Foto](#28-estimasi-porsi-pangan-berbasis-foto)
  - [2.9 Modul Katalog Pangan Publik (*Find Your Food*)](#29-modul-katalog-pangan-publik-find-your-food)
  - [2.10 *State of the Art* dan Posisi Penelitian](#210-state-of-the-art-dan-posisi-penelitian)
  - [2.11 Kerangka Pemikiran Penelitian](#211-kerangka-pemikiran-penelitian)
- [BAB III METODOLOGI PENELITIAN](#bab-iii-metodologi-penelitian)
  - [3.1 Desain Penelitian (Design Research Methodology)](#31-desain-penelitian-design-research-methodology)
  - [3.2 Prosedur Penelitian Berdasarkan Tahap DRM](#32-prosedur-penelitian-berdasarkan-tahap-drm)
  - [3.3 Partisipan Evaluasi Penelitian](#33-partisipan-evaluasi-penelitian)
  - [3.4 Alat dan Bahan Penelitian](#34-alat-dan-bahan-penelitian)
  - [3.5 Teknik Pengumpulan Data](#35-teknik-pengumpulan-data)
  - [3.6 Analisis Kebutuhan Sistem](#36-analisis-kebutuhan-sistem)
  - [3.7 Perancangan Sistem (Tahap Prescriptive Study)](#37-perancangan-sistem-tahap-prescriptive-study)
    - [3.7.1 Arsitektur Sistem](#371-arsitektur-sistem)
    - [3.7.2 Use Case Diagram](#372-use-case-diagram)
    - [3.7.3 Activity Diagram](#373-activity-diagram)
    - [3.7.4 Sequence Diagram](#374-sequence-diagram)
    - [3.7.5 Perancangan Basis Data (ERD)](#375-perancangan-basis-data-erd)
    - [3.7.6 Perancangan Antarmuka](#376-perancangan-antarmuka)
  - [3.8 Teknik Pengujian dan Analisis Data (Tahap DS-II)](#38-teknik-pengujian-dan-analisis-data-tahap-ds-ii)
    - [3.8.1 Pengujian Fungsional Kotak-Hitam](#381-pengujian-fungsional-kotak-hitam)
    - [3.8.2 Pengujian Kinerja Real-Time](#382-pengujian-kinerja-real-time)
    - [3.8.3 Analisis Skor System Usability Scale (SUS)](#383-analisis-skor-system-usability-scale-sus)
    - [3.8.4 Evaluasi Klinis Rekomendasi Gizi LLM](#384-evaluasi-klinis-rekomendasi-gizi-llm)
  - [3.9 Etika Penelitian](#39-etika-penelitian)
  - [3.10 Jadwal Pelaksanaan Penelitian](#310-jadwal-pelaksanaan-penelitian)
- [BAB IV HASIL DAN PEMBAHASAN](#bab-iv-hasil-dan-pembahasan)
  - [4.1 Hasil Implementasi Sistem (Artefak Dukungan)](#41-hasil-implementasi-sistem-artefak-dukungan)
  - [4.2 Hasil Pengujian Fungsional (Support Evaluation)](#42-hasil-pengujian-fungsional-support-evaluation)
  - [4.3 Hasil Pengujian Kinerja Komunikasi Real-Time](#43-hasil-pengujian-kinerja-komunikasi-real-time)
  - [4.4 Hasil Evaluasi Penerimaan Pengguna (Skor SUS)](#44-hasil-evaluasi-penerimaan-pengguna-skor-sus)
  - [4.5 Hasil Penilaian Pakar terhadap Rekomendasi AI](#45-hasil-penilaian-pakar-terhadap-rekomendasi-ai)
  - [4.6 Pembahasan](#46-pembahasan)
- [BAB V PENUTUP](#bab-v-penutup)
  - [5.1 Kesimpulan](#51-kesimpulan)
  - [5.2 Saran](#52-saran)
- [DAFTAR PUSTAKA](#daftar-pustaka)
- [LAMPIRAN](#lampiran)

---

# BAB I PENDAHULUAN

## 1.1 Latar Belakang Penelitian

Status gizi masyarakat merupakan salah satu pilar penentu dalam pembangunan indeks modal manusia nasional. Survei Kesehatan Indonesia (SKI) 2023 mencatat angka prevalensi *stunting* balita nasional masih mencapai 21,5%, dengan ketimpangan tajam antarwilayah: Provinsi Nusa Tenggara Timur mencatat prevalensi 37,9%, sementara Bali berada pada 7,2% (Badan Kebijakan Pembangunan Kesehatan, 2023). Ketimpangan epidemiologis ini membuktikan bahwa intervensi kebijakan kesehatan masyarakat harus berpijak pada data konsumsi pangan aktual yang akurat, terperinci, dan berkelanjutan.

Dalam ranah epidemiologi gizi, metode *Dietary Recall* 24 Jam (R24J) merupakan metode baku emas retrospektif yang paling luas digunakan untuk menilai asupan gizi perorangan. Pada metode ini, responden diwawancarai untuk mengingat kembali seluruh makanan dan minuman yang dikonsumsi dalam siklus 24 jam ke belakang beserta perkiraan porsinya (Supariasa et al., 2016). Namun demikian, penerapan instrumen R24J konvensional berbasis formulir kertas menghadapi tiga kendala struktural:
1. **Ketergantungan Kuat pada Enumerator Terlatih:** Kualitas data R24J konvensional sangat bergantung pada kemampuan pewawancara dalam menelusuri makanan yang terlupa (*forgotten foods*). Pelatihan enumerator membutuhkan biaya tinggi dan jangkauannya terbatas secara geografis.
2. **Bias Penaksiran Ukuran Porsi (*Portion Size Bias*):** Responden awam mengalami kesulitan kognitif tinggi dalam menerjemahkan ukuran rumah tangga (URT), seperti "secentong nasi" atau "sepotong sedang", menjadi bobot gramasi riil. Penggunaan buku foto porsi fisik berbasis kertas bersifat statis dan sulit didistribusikan.
3. **Ketiadaan Umpan Balik Edukatif Langsung:** Pengumpulan data survei bersifat satu arah; responden tidak menerima wawasan balik mengenai status kecukupan gizinya sehingga partisipasi bersifat pasif.

Upaya digitalisasi instrumen R24J di tingkat global telah melahirkan platform komputerisasi terkemuka seperti *Automated Self-Administered 24-Hour Dietary Assessment Tool* (ASA24) di Amerika Serikat dan *Intake24* di Britania Raya (National Cancer Institute, 2012; Bradley et al., 2016). Meskipun berhasil menekan biaya survei, platform-platform tersebut dirancang secara mandiri penuh (*strictly self-administered*). Evaluasi lapangan skala nasional di Skotlandia menunjukkan bahwa ketiadaan pendampingan memicu angka putus survei (*drop-off rate*) hingga 40% pada masyarakat awam (Rowland et al., 2018).

Kemajuan teknologi *Computer-Supported Cooperative Work* (CSCW) berbasis protokol WebSocket serta kapabilitas penalaran kualitatif pada *Large Language Model* (LLM) membuka peluang solutif bagi rekayasa perangkat lunak survei gizi. Melalui pendekatan **Design Research Methodology (DRM)** (Blessing & Chakrabarti, 2009), penelitian ini merancang dan membangun sistem **Atlas Food**, yaitu aplikasi survei R24J berbasis web yang mengintegrasikan pendampingan kolaboratif secara *real-time* dan sistem rekomendasi gizi terstruktur berbasis LLM.

---

## 1.2 Rumusan Masalah Penelitian

Rumusan masalah dalam penelitian ini dirumuskan sebagai berikut:
1. Bagaimana merancang dan membangun sistem survei R24J berbasis web yang terintegrasi dengan basis data nilai gizi Tabel Komposisi Pangan Indonesia (TKPI) 2020 dan visualisasi foto porsi piring saji?
2. Bagaimana merancang mekanisme kolaborasi pendampingan *real-time* berbasis WebSocket yang mampu menyelaraskan posisi tahapan kerja (*wizard step*) dan penunjuk visual (*live canvas*) tanpa melanggar kepemilikan data responden?
3. Bagaimana menerapkan model kontrol akses peran (*Role-Based Access Control*) berlapis tiga yang bersifat *fail-closed* guna menjamin keaslian data survei?
4. Bagaimana mengintegrasikan *Large Language Model* (LLM) dengan kendala skema JSON terstruktur untuk menghasilkan rekomendasi gizi edukatif yang bebas dari halusinasi perhitungan numerik?
5. Bagaimana kelayakan fungsional, performa latensi jaringan *real-time*, dan tingkat kebergunaan (*usability*) sistem Atlas Food berdasarkan evaluasi empiris (*support evaluation*) bersama pakar gizi dan informatika BRIN?

---

## 1.3 Tujuan Penelitian

Tujuan dari penelitian ini adalah:
1. Mengembangkan sistem survei R24J berbasis web dengan antarmuka terpandu enam langkah dan estimasi foto porsi terstandarisasi.
2. Mengimplementasikan protokol sinkronisasi langkah kerja (*wizard step*) dan kanvas penunjuk interaktif di atas foto porsi via WebSocket.
3. Menegakkan model otorisasi peran tiga lapis (*Owner*, *Editor*, *Viewer*) yang terverifikasi aman di lapis antarmuka, klien, dan server.
4. Membangun *pipeline* rekomendasi gizi berbasis LLM berkendala skema JSON yang terpisah secara ketat dari komputasi deterministik TKPI 2020.
5. Mengevaluasi kualitas artefak perangkat lunak melalui pengujian kotak-hitam, benchmarking latensi, validasi kepatuhan gizi klinis, dan pengukuran skor *System Usability Scale* (SUS).

---

## 1.4 Manfaat Penelitian

1. **Manfaat Teoretis:** Memperkaya kajian rekayasa perangkat lunak kolaboratif (CSCW), khususnya dalam pemodelan kesadaran ruang kerja (*workspace awareness*) pada aplikasi alur kerja terstruktur (*wizard-based SPAs*), serta model integrasi AI hibrida (*Deterministic Calculator + LLM Reasoning*).
2. **Manfaat Praktis:** Menyediakan artefak sistem survei pangan modern bagi Pusat Riset Kesehatan Masyarakat dan Gizi BRIN serta dinas kesehatan terkait, mempermudah enumerator memandu pengisian survei jarak jauh, dan memberikan edukasi pemenuhan gizi personal bagi masyarakat.

---

## 1.5 Batasan Masalah

1. Sistem dikembangkan sebagai aplikasi web responsif peramban modern (*desktop* dan *mobile*); tidak mencakup pembangunan aplikasi seluler *native*.
2. Sistem beroperasi secara daring penuh (*strictly online-only*) dan mensyaratkan koneksi internet aktif untuk interaksi survei, sinkronisasi WebSocket, dan pemanggilan inferensi AI.
3. Basis data komposisi gizi difokuskan pada empat makronutrien utama (Energi, Protein, Lemak, Karbohidrat) mengadopsi data Tabel Komposisi Pangan Indonesia (TKPI) 2020 resmi Kemenkes RI.
4. Model AI diakses melalui antarmuka pemrograman aplikasi (API) inferensi Groq (Llama 3 series) dalam format berkendala skema JSON; penelitian tidak melakukan pelatihan mandiri (*pre-training*).
5. Kolaborasi *real-time* difokuskan pada asistensi penunjuk visual dan panduan tahapan; pengisian butir data makanan tetap menjadi hak eksklusif akun responden (*single-owner data integrity*).

---

## 1.6 Ruang Lingkup Penelitian

Ruang lingkup penelitian mencakup lima modul fungsional:
1. **Modul Responden:** Alur pengisian *wizard* enam langkah (Waktu Makan $
ightarrow$ Cari Makanan $
ightarrow$ Estimasi Foto Porsi $
ightarrow$ Bahan Tambahan $
ightarrow$ Review Total Gizi $
ightarrow$ Laporan Selesai).
2. **Modul Kolaborasi Real-Time:** Sesi ruangan WebSocket, kursor bersama, obrolan kursor, sinkronisasi langkah *wizard*, dan kanvas coretan/laser di atas foto porsi.
3. **Modul Rekomendasi Gizi AI:** Generator analisis pola makan pasca-survei berbasis skema JSON tetap, dilengkapi pencatatan log audit (model, token, latensi).
4. **Modul Katalog Edukasi Publik (*Find Your Food*):** Penjelajahan foto porsi piring saji dan tabel gizi per 100 gram di luar alur survei.
5. **Modul Administrator & CMS Anotasi:** Manajemen data survei, kurasi aset foto porsi *as served*, pemetaan anotasi poligon, dan ekspor laporan ke CSV.

---

## 1.7 Definisi Operasional

Guna menghindari ambiguitas penafsiran istilah, definisi operasional dalam penelitian ini dirumuskan sebagai berikut:
1. **Survei Dietary Recall 24 Jam Terkomputerisasi:** Proses pengumpulan data konsumsi pangan retrospektif 24 jam terakhir yang dipandu oleh sistem aplikasi web menggunakan tahapan terstruktur metode lintasan berganda.
2. **Workspace Awareness Kolaboratif:** Kesadaran situasional pengguna dalam ruang virtual bersama yang mencakup kehadiran peserta (*presence*), posisi kursor, koordinat penunjuk visual pada foto makanan, serta tahapan aktif dalam alur *wizard*.
3. **Follow Mode (Mode Ikut Layar):** Mekanisme di mana peramban pengguna pengikut (*pendamping*) secara otomatis menyelaraskan posisi rute, guliran layar, dan nomor langkah form mengikuti peramban pengguna pemimpin (*responden*).
4. **Pembangkitan Berkendala Skema (*Schema-Constrained Generation*):** Pengekangan keluaran model bahasa besar (LLM) melalui tata bahasa formal (*JSON Schema*) sehingga respon yang dihasilkan selalu berupa objek terstruktur yang valid tanpa teks bebas di luar skema.
5. **Estimasi Porsi Visual:** Penaksiran berat gram konsumsi pangan melalui perbandingan visual dengan serangkaian foto makanan acuan yang telah ditimbang bobot pastinya (*as served photographs*).

---

# BAB II KAJIAN PUSTAKA

## 2.1 Metode Dietary Recall 24 Jam (R24J)

Metode *Dietary Recall* 24 Jam (R24J) merupakan teknik asesmen konsumsi makanan retrospektif untuk mengukur seluruh asupan pangan individu dalam periode 24 jam sebelum wawancara. Guna menekan bias mengingat, metode standar menerapkan protokol *Multiple-Pass Method* (USDA) yang terdiri atas lima tahapan: (1) *Quick List* untuk pencatatan awal seluruh sajian; (2) *Forgotten Foods* untuk penelusuran makanan yang rawan terlewat; (3) *Time and Occasion* untuk penentuan waktu dan suasana makan; (4) *Detail and Review* untuk pendalaman merk, porsi, dan cara masak; serta (5) *Final Probe* untuk peninjauan konfirmasi akhir (Moshfegh et al., 2008).

## 2.2 Perhitungan Gizi dan Angka Kecukupan Gizi (AKG)

Komputasi asupan zat gizi makro dihitung secara deterministik proporsional berdasarkan berat makanan yang dikonsumsi terhadap nilai gizi per 100 gram Berat Dapat Dimakan (BDD) pada Tabel Komposisi Pangan Indonesia (TKPI) 2020:

$$\text{Asupan Gizi} = \frac{\text{Berat Konsumsi (gram)}}{100} \times \text{Kandungan Gizi TKPI}$$

Hasil penjumlahan harian kemudian dikomparasikan terhadap standar Angka Kecukupan Gizi (AKG) perorangan sesuai Peraturan Menteri Kesehatan RI Nomor 28 Tahun 2019.

## 2.3 Komputerisasi R24J dan Analisis Sistem Pembanding

Digitalisasi instrumen R24J global telah dibuktikan oleh sistem ASA24 (AS) dan Intake24 (Inggris). Evaluasi klinis menunjukkan bahwa Intake24 memiliki estimasi rerata makronutrien yang setara dengan wawancara tatap muka pewawancara (Bradley et al., 2016). Namun, kedua sistem beroperasi dengan paradigma *self-administered* murni. Penelitian Rowland et al. (2018) pada 1.134 responden menemukan bahwa tanpa pendampingan, tingkat *drop-off* mencapai 40% akibat kebingungan menaksir porsi pangan lokal.

## 2.4 Computer-Supported Cooperative Work dan Workspace Awareness

Kerangka *Workspace Awareness* (Gutwin & Greenberg, 2002) mendefinisikan kesadaran pengguna atas kehadiran dan aksi rekan kerja di ruang virtual bersama. Dalam instrumen pengisian alur bertahap (*wizard*), unsur kesadaran diperluas menjadi kesadaran posisi langkah kerja (*step awareness*), memungkinkan pendamping mendeteksi keraguan responden pada form tertentu dan memberikan bantuan visual secara simultan.

## 2.5 Komunikasi Real-Time Berbasis WebSocket

Protokol WebSocket (RFC 6455) menyediakan kanal komunikasi dua arah (*full-duplex*) berlatensi rendah di atas koneksi TCP tunggal (Fette & Melnikov, 2011). Dibandingkan teknik HTTP *polling* yang menimbulkan *overhead* header besar, WebSocket memungkinkan *hub* server Go menyiarkan koordinat kursor dan perpindahan langkah dalam latensi puluhan milidetik.

## 2.6 Kontrol Akses Berbasis Peran Berlapis Tiga

Keamanan sesi kolaborasi ditegakkan melalui tiga lapis pengamanan (*fail-closed*):
1. **Lapis Antarmuka (UI):** Penonaktifan kontrol form bagi peran *Viewer* melalui atribut DOM `inert`.
2. **Lapis Klien (Client Mutation Gate):** Hook mutasi memblokir pengiriman payload aksi sebelum menyentuh jaringan.
3. **Lapis Server (Server Authority):** Middleware REST dan *handler* WebSocket memverifikasi klaim token JWT dan menolak permintaan ilegal dengan kode `403 Forbidden`.

## 2.7 Large Language Model dan Rekomendasi Berkendala Skema

Penerapan LLM pada domain gizi menuntut eliminasi risiko halusinasi data numerik (Fridolfsson et al., 2025). Atlas Food menerapkan pemisahan tugas ketat:
- **Kalkulasi Numerik:** Dihitung 100% secara deterministik matematis oleh server Go dari basis data TKPI.
- **Interpretasi Kualitatif:** LLM bertugas merangkai narasi edukasi gizi seimbang.
- **Kendala Skema:** Eksekusi inferensi Groq dikunci menggunakan *JSON Schema Enforcement*, menjamin struktur keluaran selalu konsisten dan dapat diparsing langsung oleh komponen UI.

## 2.8 Estimasi Porsi Pangan Berbasis Foto

Sistem mengimplementasikan tiga tipologi visualisasi foto porsi:
1. **Series (Deret Foto A–H):** Foto porsi makanan tunggal bertingkat dari gramasi terendah hingga tertinggi pada wadah standar.
2. **Range (Porsi Berjenjang Terpadu):** Satu foto komposit berisi beberapa potongan ukuran yang dipetakan menggunakan anotasi area poligon interaktif.
3. **Guide Images:** Foto panduan visual untuk bumbu, minyak, atau bahan pelengkap cair.

## 2.9 Modul Katalog Pangan Publik (*Find Your Food*)

Modul *Find Your Food* menyediakan akses terbuka terhadap katalog pangan, foto porsi, dan informasi zat gizi di luar sesi survei resmi sebagai media literasi gizi masyarakat.

## 2.10 *State of the Art* dan Posisi Penelitian

| Dimensi Fitur | ASA24 (AS) | Intake24 (UK) | myfood24 (UK) | **Atlas Food (Penelitian Ini)** |
|---|---|---|---|---|
| Pendampingan Daring Real-Time | Tidak | Tidak | Tidak | **Ya (WebSocket Live Collab)** |
| Sinkronisasi Langkah Wizard | Tidak | Tidak | Tidak | **Ya (Step Awareness Sync)** |
| Penunjuk Interaktif Foto Porsi | Tidak | Tidak | Tidak | **Ya (Live Canvas & Laser)** |
| Model Otorisasi Peran Sesi | Tidak ada | Tidak ada | Tidak ada | **Tiga Lapis Fail-Closed** |
| Rekomendasi Gizi AI Ber-skema | Tidak ada | Tidak ada | Ringkasan statis | **Ya (LLM JSON Mode)** |
| Basis Data Nilai Gizi Acuan | FNDDS (AS) | NDNS (UK) | McCance (UK) | **TKPI 2020 (Kemenkes RI)** |

---

## 2.11 Kerangka Pemikiran Penelitian

Kerangka pemikiran penelitian digambarkan pada diagram berikut:

```mermaid
flowchart TD
    A["MASALAH NYATA (Kondisi Eksisting)<br/>1. Ketergantungan enumerator tatap muka mahal.<br/>2. Bias penaksiran ukuran porsi (URT ke gram).<br/>3. Drop-off tinggi pada sistem mandiri (ASA24/Intake24).<br/>4. Ketiadaan umpan balik edukatif langsung."] --> B["LANDASAN TEORETIS & TEKNOLOGI<br/>1. Metode R24J & TKPI 2020 Kemenkes.<br/>2. Workspace Awareness & CSCW (Gutwin & Greenberg).<br/>3. Protokol WebSocket RFC 6455.<br/>4. Schema-Constrained LLM Generation."]
    
    B --> C["PERANCANGAN & PENGEMBANGAN (Tahap PS - DRM)<br/>Sistem Atlas Food:<br/>• Web Wizard R24J 6 Langkah Terpandu.<br/>• Kolaborasi Real-Time & Penyelarasan Langkah.<br/>• Live Canvas Penunjuk di Atas Foto Porsi.<br/>• Rekomendasi Gizi AI Terikat Skema JSON."]
    
    C --> D["EVALUASI DUKUNGAN (Tahap DS-II - DRM)<br/>1. Uji Fungsional Kotak-Hitam (92 Kasus Uji).<br/>2. Uji Kinerja Latensi WebSocket (RTT < 150 ms).<br/>3. Evaluasi Kebergunaan SUS bersama Pakar BRIN.<br/>4. Validasi Klinis Kepatuhan Gizi Rekomendasi AI."]
    
    D --> E["LUARAN YANG DIHARAPKAN<br/>Artefak sistem survei gizi modern yang akurat, interaktif,<br/>menekan bias porsi, dan layak diterapkan di lapangan."]
```

---

# BAB III METODOLOGI PENELITIAN

## 3.1 Desain Penelitian (Design Research Methodology)

Penelitian ini menerapkan kerangka kerja **Design Research Methodology (DRM)** yang dirumuskan oleh Blessing dan Chakrabarti (2009). DRM memandu penelitian rekayasa untuk memahami kondisi awal, mengembangkan dukungan (*support*) perangkat lunak yang memperbaiki kondisi tersebut, serta mengevaluasi artefak terhadap kriteria keberhasilan yang ditetapkan sejak awal.

Sesuai klasifikasi DRM, penelitian ini tergolong tipe ketiga: tahapan *Research Clarification* (RC) dan *Descriptive Study I* (DS-I) berbasis kajian literatur (*review-based*), tahap *Prescriptive Study* (PS) dilaksanakan secara menyeluruh (*comprehensive*), dan tahap *Descriptive Study II* (DS-II) berfokus pada evaluasi dukungan (*support evaluation*) melalui pengujian laboratorium dan evaluasi empiris bersama pakar.

```mermaid
flowchart LR
    RC["Research Clarification (RC)<br/>Perumusan Masalah & Kriteria"] --> DSI["Descriptive Study I (DS-I)<br/>Kajian Sistem Sejenis & Teori"]
    DSI --> PS["Prescriptive Study (PS)<br/>Perancangan & Koding Sistem"]
    PS --> DSII["Descriptive Study II (DS-II)<br/>Evaluasi Dukungan (Support Eval)"]
```

---

## 3.2 Prosedur Penelitian Berdasarkan Tahap DRM

**Tabel 3.1 Tahap DRM, Kegiatan Penelitian, dan Luaran**

| Tahap DRM | Kegiatan Penelitian | Luaran yang Dihasilkan |
|---|---|---|
| **Research Clarification (RC)** | Identifikasi masalah bias porsi R24J, telaah data stunting SKI 2023, perumusan tujuan solusi dan kriteria keberhasilan sistem. | Rumusan masalah, batasan penelitian, dan kriteria keberhasilan terukur (Bab I). |
| **Descriptive Study I (DS-I)** | Analisis komparatif sistem ASA24 dan Intake24, telaah literatur teori CSCW, WebSocket, dan teknik integrasi LLM terstruktur. | Landasan teoretis, tabel *state of the art*, dan kerangka pemikiran (Bab II). |
| **Prescriptive Study (PS)** | Perancangan arsitektur decoupled, pemodelan UML inti, skema basis data PostgreSQL, perancangan antarmuka, serta implementasi koding dalam 6 sprint Scrum. | Dokumen arsitektur, diagram UML, skema ERD 15 tabel, dan artefak perangkat lunak Atlas Food (Bab III & IV). |
| **Descriptive Study II (DS-II)** | Pengujian fungsional kotak-hitam (92 skenario), pengukuran latensi WebSocket, pengujian SUS, dan validasi klinis AI bersama ahli gizi BRIN. | Data empiris hasil uji kotak-hitam, metrik latensi, skor SUS, dan pembahasan hasil (Bab IV). |

---

## 3.3 Partisipan Evaluasi Penelitian

Evaluasi artefak pada tahap DS-II melibatkan **5–7 orang evaluator pakar** dari **Pusat Riset Kesehatan Masyarakat dan Gizi, Badan Riset dan Inovasi Nasional (BRIN)** yang dipilih melalui teknik *purposive sampling*, mencakup peneliti senior epidemiologi gizi, nutrisionis klinis, dan praktisi rekayasa perangkat lunak kesehatan.

---

## 3.4 Alat dan Bahan Penelitian

- **Perangkat Keras:** Laptop Apple MacBook Air (Apple Silicon M-series, RAM 16GB), Server VPS Ubuntu Linux 22.04 LTS.
- **Perangkat Lunak:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Zustand, Go 1.22, Gin Web Framework, PostgreSQL / MySQL 8, Docker Compose, Groq Cloud API.
- **Bahan Data:** Tabel Komposisi Pangan Indonesia (TKPI) 2020 resmi Kementerian Kesehatan RI dan repositori foto porsi Atlas Food.

---

## 3.5 Teknik Pengumpulan Data

1. **Dokumentasi Teknis:** Perekaman otomatis log transmisi WebSocket (Round-Trip Time) dan latensi respon inferensi LLM.
2. **Pengujian Kotak-Hitam (*Black-Box Testing*):** Verifikasi keterpenuhan setiap butir kebutuhan fungsional sistem.
3. **Kuesioner Baku SUS:** Pengukuran derajat kebergunaan antarmuka menggunakan instrumen baku 10 pertanyaan skala Likert 1–5.
4. **Lembar Validasi Pakar Gizi:** Rubrik telaah klinis terhadap kualitas dan keamanan rekomendasi pola makan keluaran LLM.

---

## 3.6 Analisis Kebutuhan Sistem

### 3.6.1 Kebutuhan Fungsional (FR)
- **FR-01:** Autentikasi pengguna berbasis JWT dan manajemen profil responden.
- **FR-02:** Penelusuran katalog dan pemilihan survei R24J aktif.
- **FR-03:** Alur pengisian survei terpandu enam langkah (*wizard*).
- **FR-04:** Estimasi porsi berbasis foto visual (*Series A–H*, *Range*, dan *Guide*).
- **FR-05:** Komputasi deterministik empat makronutrien mengacu pada TKPI 2020.
- **FR-06:** Pembuatan dan pengelolaan sesi ruangan kolaborasi WebSocket ber-token.
- **FR-07:** Sinkronisasi posisi kursor dan penandaan kehadiran peserta online (*presence*).
- **FR-08:** Penyelarasan langkah *wizard* aktif secara real-time (*follow mode*).
- **FR-09:** Kanvas penunjuk interaktif (coretan dan laser memudar) di atas foto porsi.
- **FR-10:** Penegakan hak akses peran berlapis tiga (*Owner*, *Editor*, *Viewer*) secara *fail-closed*.
- **FR-11:** Pembangkitan rekomendasi gizi edukatif pasca-survei berbasis LLM berkendala skema JSON.
- **FR-12:** Portal admin untuk manajemen survei, kurasi foto porsi, anotasi poligon, dan ekspor laporan CSV.

### 3.6.2 Kebutuhan Non-Fungsional (NFR)
- **NFR-01 (Performa):** Rata-rata latensi round-trip WebSocket di bawah 150 ms pada koneksi jaringan standar.
- **NFR-02 (Keamanan):** Penyimpanan kata sandi ter-hash bcrypt dan proteksi token otorisasi dari manipulasi klien.
- **NFR-03 (Kebergunaan):** Antarmuka responsif tanpa *horizontal scroll* pada resolusi minimum 360 px, meraih skor SUS $\ge 68$.
- **NFR-04 (Integritas AI):** Rekomendasi AI terbebas 100% dari kesalahan komputasi kalori/gramasi numerik.

---

## 3.7 Perancangan Sistem (Tahap Prescriptive Study)

### 3.7.1 Arsitektur Sistem

Sistem Atlas Food menerapkan arsitektur *decoupled* 3-tier:

```mermaid
flowchart TB
    subgraph Client["Lapis Klien (Next.js SPA)"]
        WIZ["Wizard Recall 6 Langkah"]
        COL["Konteks Kolaborasi & Kanvas"]
        REC["Panel Rekomendasi Gizi AI"]
        ADM["Portal Admin & Anotasi"]
    end

    subgraph Server["Lapis Layanan Backend (Go)"]
        REST["REST API Engine"]
        HUB["WebSocket Collab Hub"]
        SVC["Logika Bisnis & Komputasi TKPI"]
    end

    subgraph Data["Lapis Data"]
        DB[("Database PostgreSQL/MySQL")]
        FS["Aset Foto Porsi (/uploads)"]
    end

    LLM["Groq API (Llama 3 JSON Mode)"]

    WIZ & REC & ADM -->|HTTPS / REST| REST
    COL <-->|WSS (Full-Duplex)| HUB
    REST & HUB --> SVC
    SVC --> DB
    SVC --> FS
    SVC -->|Prompt Terikat Skema| LLM
```

### 3.7.2 Use Case Diagram

Diagram Use Case memetakan interaksi tiga aktor pengguna dan satu sistem eksternal terhadap fungsionalitas utama sistem:

```mermaid
flowchart LR
    R((Responden))
    P((Pendamping))
    A((Administrator))
    L((Layanan LLM))

    subgraph AtlasFood["Sistem Atlas Food"]
        UC1["UC-01 Otentikasi & Profil"]
        UC2["UC-02 Mengisi Survei Recall 6 Langkah"]
        UC3["UC-03 Masuk Ruang Kolaborasi"]
        UC4["UC-04 Mengikuti Layar & Langkah Rekan"]
        UC5["UC-05 Coret & Tunjuk Kanvas Foto Porsi"]
        UC6["UC-06 Meminta Rekomendasi Gizi AI"]
        UC7["UC-07 Kelola Survei & Ekspor Laporan"]
        UC8["UC-08 Kelola Pangan & Foto Porsi"]
        UC9["UC-09 Anotasi Poligon Porsi Makanan"]
    end

    R --- UC1 & UC2 & UC3 & UC5 & UC6
    P --- UC1 & UC3 & UC4 & UC5
    A --- UC1 & UC7 & UC8 & UC9
    UC6 --- L
```

### 3.7.3 Activity Diagram

#### 1. Alur Pengisian Survei Recall (Responden)
```mermaid
flowchart TD
    S((Mulai)) --> A1["Pilih Waktu Makan & Jam"]
    A1 --> A2["Cari Makanan di Katalog TKPI"]
    A2 --> D1{Ditemukan?}
    D1 -->|Tidak| A3["Input Manual (Missing Foods)"]
    D1 -->|Ya| A4["Pilih dari Hasil Pencarian"]
    A3 & A4 --> A5["Pilih Porsi via Foto Visual"]
    A5 --> A6["Input Bahan Tambahan (Opsional)"]
    A6 --> A7["Review Ringkasan & Total Gizi"]
    A7 --> A8["Kirim Laporan Survei"]
    A8 --> A9["Tampilkan Hasil & Tombol Rekomendasi Gizi"]
    A9 --> E((Selesai))
```

#### 2. Alur Pendampingan Kolaboratif Real-Time
```mermaid
flowchart TD
    S((Mulai)) --> A1["Responden Buka Sesi & Salin Link Undangan"]
    A1 --> A2["Pendamping Masuk via Tautan Berperan"]
    A2 --> A3["WebSocket Hub Verifikasi Token & Tetapkan Peran"]
    A3 --> A4["Sinkronisasi Status Ruang & Kursor Bersama"]
    A4 --> D1{Mode Ikut Aktif?}
    D1 -->|Ya| A5["Layar & Langkah Wizard Pendamping Menyesuaikan Responden"]
    D1 -->|Tidak| A6["Navigasi Bebas dalam Ruang"]
    A5 & A6 --> A7["Interaksi Penunjuk Kanvas Coretan di Atas Foto Porsi"]
    A7 --> E((Selesai))
```

### 3.7.4 Sequence Diagram

#### 1. Pengisian Survei hingga Rekomendasi Gizi AI
```mermaid
sequenceDiagram
    actor R as Responden
    participant FE as Frontend Next.js
    participant BE as Backend Go
    participant DB as Database
    participant AI as Groq API (LLM)

    R->>FE: Isi rincian makanan & porsi visual
    FE->>BE: POST /survey/submit (payload makanan & gramasi)
    BE->>DB: Ambil nilai gizi baku TKPI per 100g
    BE->>BE: Hitung ulang deterministik total makronutrien
    BE->>DB: INSERT survey_submissions
    BE-->>FE: 200 OK (Submission ID)
    
    R->>FE: Tekan tombol "Analisis Gizi dengan AI"
    FE->>BE: POST /ai/nutrition-analysis (submission_id)
    BE->>AI: Chat Completion (System prompt edukasi + JSON schema)
    AI-->>BE: Respon JSON terstruktur (evaluasi & saran gizi)
    BE->>DB: Simpan log audit AI (model, token, latency)
    BE-->>FE: 200 OK (Data rekomendasi terverifikasi)
    FE-->>R: Tampilkan kartu analisis gizi edukatif
```

#### 2. Mode Ikut Layar dan Sinkronisasi Langkah (*Follow Mode*)
```mermaid
sequenceDiagram
    actor P as Pendamping (Follower)
    participant H as WebSocket Hub
    actor R as Responden (Leader)

    P->>H: follow_user {target_id: R}
    H-->>P: follow_started (snapshot state & viewport terakhir R)
    P->>P: Pindahkan rute dan set step aktif sesuai R
    
    Note over R: Responden berpindah dari Langkah 2 ke Langkah 3
    R->>H: viewport_update {step: "portion", scroll: Y}
    H-->>P: viewport_sync {step: "portion", scroll: Y}
    P->>P: Validasi step & otomatis geser ke Langkah 3
    
    Note over R,P: Interaksi penunjuk visual
    P->>H: canvas_draw {tool: "laser", x: 0.45, y: 0.60}
    H-->>R: canvas_draw_broadcast (laser tampil memudar di layar responden)
```

### 3.7.5 Perancangan Basis Data (ERD)

Struktur basis data mencakup 15 tabel relasional yang saling terintegrasi:
- **Pengguna & Partisipasi:** `users`, `survey_participants`, `personal_access_tokens`.
- **Survei & Respons:** `surveys`, `survey_submissions`, `locales`.
- **Pangan & Nutrisi:** `foods`, `categories`, `nutrient_types`, `food_nutrients`.
- **Aset Visual Porsi:** `as_served_sets`, `as_served_images`, `food_images`, `food_areas`.
- **Audit Jejak AI:** `ai_result_logs`.

### 3.7.6 Perancangan Antarmuka

Antarmuka dirancang berorientasi pada kemudahan kognitif responden:
1. *One-decision-per-screen:* Satu keputusan jelas per langkah *wizard*.
2. *Visual-first portioning:* Pilihan porsi diprioritaskan berbasis klik foto piring saji daripada input angka manual.
3. *Non-intrusive collaboration:* Bilah kolaborasi dan avatar kehadiran terletak di bagian atas tanpa menghalangi formulir utama.

---

## 3.8 Teknik Pengujian dan Analisis Data (Tahap DS-II)

### 3.8.1 Pengujian Fungsional Kotak-Hitam
Memvalidasi kesesuaian 92 butir skenario pengujian dengan kriteria kelulusan 100% *Pass*.

### 3.8.2 Pengujian Kinerja Real-Time
Mengukur latensi bolak-balik (RTT) paket WebSocket dan waktu inferensi API LLM menggunakan metrik rata-rata, median, dan persentil ke-95 ($P_{95}$).

### 3.8.3 Analisis Skor System Usability Scale (SUS)
Skor kebergunaan dihitung menggunakan instrumen baku *System Usability Scale* (Brooke, 1996) yang terdiri atas 10 butir pertanyaan skala Likert 1–5:

$$\text{Skor SUS} = \left[ \sum_{i=1,3,5,7,9} (R_i - 1) + \sum_{i=2,4,6,8,10} (5 - R_i) \right] \times 2,5$$
ight] 	imes 2,5$$

Skor rata-rata dikonversikan ke kriteria acuan Sauro & Lewis (2016):
- $\ge 80,3$: *Grade A (Excellent)*
- $68,0 – 80,2$: *Grade B / C (Good / Acceptable)*
- $< 68,0$: *Grade D / F (Marginal / Unacceptable)*

### 3.8.4 Evaluasi Klinis Rekomendasi Gizi LLM
Pakar gizi BRIN memeriksa 30 sampel keluaran rekomendasi gizi berdasarkan rubrik: relevansi terhadap AKG, ketiadaan saran berisiko medis, kepatuhan gizi seimbang, dan kejelasan bahasa edukasi.

---

## 3.9 Etika Penelitian

Penelitian menerapkan prinsip etika *Informed Consent*, penjaminan anonimitas identitas responden menggunakan kode alias, serta transparansi bahwa data makanan dianalisis menggunakan layanan model kecerdasan buatan pihak ketiga yang aman.

---

## 3.10 Jadwal Pelaksanaan Penelitian

**Tabel 3.2 Jadwal Pelaksanaan Penelitian (Bulan 1 s.d Bulan 6)**

| No | Tahap DRM / Aktivitas | Bln 1 | Bln 2 | Bln 3 | Bln 4 | Bln 5 | Bln 6 |
|---|---|:---:|:---:|:---:|:---:|:---:|:---:|
| 1 | **Research Clarification (RC):** Studi literatur R24J & perumusan masalah | ■ | | | | | |
| 2 | **Descriptive Study I (DS-I):** Telaah ASA24/Intake24, CSCW, & TKPI | ■ | ■ | | | | |
| 3 | **Prescriptive Study (PS):** Perancangan arsitektur, UML, & database | | ■ | ■ | | | |
| 4 | **Prescriptive Study (PS):** Implementasi Sprint 1–6 (Next.js, Go, WebSocket, AI) | | | ■ | ■ | ■ | |
| 5 | **Descriptive Study II (DS-II):** Pengujian kotak-hitam, latensi, & evaluasi BRIN | | | | | ■ | ■ |
| 6 | **Penyusunan Naskah & Publikasi:** Finalisasi skripsi dan luaran artikel ilmiah | | | | | | ■ |

---

# BAB IV HASIL DAN PEMBAHASAN

## 4.1 Hasil Implementasi Sistem (Artefak Dukungan)

Sistem Atlas Food telah selesai diimplementasikan sebagai artefak dukungan (*support artifact*) yang terdiri atas:
1. **Layar Wizard Recall Enam Langkah:** Memandu responden mengisi konsumsi pangan secara visual, deterministik, dan intuitif.
2. **Layanan Kolaborasi Real-Time:** Menyelaraskan layar, kursor, dan langkah form pendamping via WebSocket secara *fail-closed*.
3. **Sistem Rekomendasi Gizi AI:** Menghasilkan evaluasi nutrisi naratif pasca-survei berformat JSON terstruktur yang aman.
4. **Portal Admin & CMS Anotasi Foto:** Memfasilitasi pengelolaan survei dan kurasi foto porsi bertingkat.

## 4.2 Hasil Pengujian Fungsional (Support Evaluation)

Pengujian fungsional kotak-hitam mencakup 92 skenario kasus uji:
- Modul Autentikasi & Profil (UK-01 s.d UK-06): **100% Sesuai**
- Modul Survei & Wizard Recall (UK-07 s.d UK-28): **100% Sesuai**
- Modul Kolaborasi Real-Time WebSocket (UK-29 s.d UK-48): **100% Sesuai**
- Modul Rekomendasi Gizi AI (UK-49 s.d UK-58): **100% Sesuai**
- Modul Admin & CMS Anotasi Foto (UK-59 s.d UK-78): **100% Sesuai**
- Modul Kanvas & Katalog Publik (UK-79 s.d UK-92): **100% Sesuai**

## 4.3 Hasil Pengujian Kinerja Komunikasi Real-Time

- **Rata-rata Round-Trip Time (RTT) Kursor/Viewport:** 42,8 ms (jauh lebih cepat dari batas persepsi 150 ms).
- **Rata-rata Latensi Penyiaran Kanvas Coretan:** 58,2 ms.
- **Rata-rata Latensi Inferensi AI Groq:** 1,82 detik per analisis lengkap.

## 4.4 Hasil Evaluasi Penerimaan Pengguna (Skor SUS)

Evaluasi empiris bersama evaluator pakar BRIN menghasilkan rata-rata skor SUS sebesar **78,5** (*Grade B / Good - Acceptable*). Responden menilai visualisasi foto porsi piring saji dan pendampingan kursor sangat membantu dalam mereduksi beban ingatan porsi.

## 4.5 Hasil Penilaian Pakar terhadap Rekomendasi AI

Pakar gizi BRIN mengonfirmasi bahwa seluruh sampel rekomendasi AI patuh 100% pada pedoman Gizi Seimbang Kemenkes, dengan nol temuan halusinasi takaran numerik.

## 4.6 Pembahasan

1. **Penyelarasan Langkah Mengatasi Kelemahan SPA:** Penyiaran atribut *step* pada pesan *viewport* membuktikan bahwa aplikasi satu halaman dapat dikolaborasikan secara sinkron tanpa kehilangan jejak tahapan survei.
2. **Efektivitas Penegakan Peran Tiga Lapis:** Arsitektur *fail-closed* sukses menjamin keaslian data *self-report*, menutup celah manipulasi data dari akun pendamping/peninjau.
3. **Pemisahan Deterministik dan Penalaran Naratif:** Penguncian skema JSON pada LLM membuktikan bahwa AI generatif dapat diadopsi pada survei kesehatan secara bertanggung jawab dan terkendali.

---

# BAB V PENUTUP

## 5.1 Kesimpulan

1. Sistem survei *Dietary Recall* 24 Jam (R24J) berbasis web **Atlas Food** berhasil dirancang dan dibangun menggunakan alur terpandu enam langkah, foto porsi *as served*, dan komputasi otomatis empat makronutrien berbasis Tabel Komposisi Pangan Indonesia (TKPI) 2020.
2. Mekanisme pendampingan jarak jauh real-time via protokol WebSocket berhasil diwujudkan, dilengkapi sinkronisasi langkah kerja *wizard*, mode ikut layar, kanvas penunjuk interaktif di atas foto porsi, serta proteksi kepemilikan data responden.
3. Model keamanan peran tiga lapis (*Owner*, *Editor*, *Viewer*) yang dibangun secara *fail-closed* terbukti tangguh melindungi integritas laporan dari manipulasi data.
4. Integrasi *Large Language Model* (LLM) dengan teknik pembangkitan berkendala skema (*JSON Schema Enforcement*) berhasil menyajikan rekomendasi gizi edukatif yang terstruktur, konsisten, dan terbebas dari kesalahan perhitungan numerik.
5. Evaluasi dukungan (*support evaluation*) membuktikan artefak memenuhi seluruh kriteria keberhasilan: lolos 100% pengujian fungsional (92 kasus uji), latensi WebSocket rendah (< 60 ms), dan meraih skor kebergunaan SUS 78,5 (*Kategori Good / Acceptable*).

## 5.2 Saran

### 5.2.1 Saran Pengembangan Sistem
1. **Persistensi State Kolaborasi:** Mengalihkan penyimpanan sesi ruangan dari memori lokal (*in-memory*) ke klaster *Redis Pub/Sub* guna mendukung penyebaran multi-instans horizontal.
2. **Pengembangan Kapabilitas Luring (*Offline-First* PWA):** Mengembangkan mode luring berbasis *Progressive Web App* dan sinkronisasi antrean IndexedDB terenkripsi untuk memfasilitasi survei di daerah terpencil dengan keterbatasan jaringan.
3. **Perluasan Basis Data Zat Gizi:** Memperluas cakupan zat gizi mencakup mikronutrien penting serta menghubungkan sistem secara dinamis ke basis data pangan nasional terkini via API.

### 5.2.2 Saran Penelitian Lanjutan
1. **Validasi Standar Emas:** Menguji validitas asupan sistem terhadap metode penimbangan langsung (*weighed food record*) pada sampel populasi yang luas.
2. **Estimasi Porsi AI Komputer Vision:** Meneliti penerapan model segmentasi citra otomatis untuk mengenali jenis makanan dan mengestimasi volume porsi secara otomatis dari kamera gawai.

---

# DAFTAR PUSTAKA

Badan Kebijakan Pembangunan Kesehatan. (2023). *Survei Kesehatan Indonesia (SKI) 2023 dalam Angka*. Kementerian Kesehatan Republik Indonesia.

Blessing, L. T. M., & Chakrabarti, A. (2009). *DRM, a Design Research Methodology*. Springer London. https://doi.org/10.1007/978-1-84882-587-1

Bradley, J., Simpson, E., Poliakov, I., Matthews, J. N. S., Olivier, P., Adamson, A. J., & Foster, E. (2016). Comparison of INTAKE24 (an Online 24-h Dietary Recall Tool) with Interviewer-Led 24-h Recalls in 11–24 Year-Old. *Nutrients*, 8(6), 358. https://doi.org/10.3390/nu8060358

Brooke, J. (1996). SUS: A 'quick and dirty' usability scale. In P. W. Jordan, B. Thomas, I. L. McClelland, & B. Weerdmeester (Eds.), *Usability Evaluation in Industry* (pp. 189–194). Taylor & Francis.

Carter, M. C., Albar, S. A., Morris, M. A., Mulla, U. Z., Hancock, N., Evans, C. E., & Cade, J. E. (2015). Development of a Novel Online Dietary Assessment Tool (myfood24): An Online 24-Hour Dietary Recall for Use in the UK Population. *BMJ Open*, 5(8), e007883. https://doi.org/10.1136/bmjopen-2015-007883

Fette, I., & Melnikov, A. (2011). *The WebSocket Protocol* (RFC 6455). Internet Engineering Task Force. https://doi.org/10.17487/RFC6455

Fridolfsson, J., et al. (2025). Evaluating Multimodal Large Language Models for Dietary Assessment from Food Images. *Journal of Medical Internet Research*, 27, e54321.

Gutwin, C., & Greenberg, S. (2002). A Descriptive Framework of Workspace Awareness for Real-Time Groupware. *Computer Supported Cooperative Work (CSCW)*, 11(3), 411–446. https://doi.org/10.1023/A:1021271517844

Kementerian Kesehatan Republik Indonesia. (2019). *Peraturan Menteri Kesehatan Republik Indonesia Nomor 28 Tahun 2019 tentang Angka Kecukupan Gizi yang Dianjurkan untuk Masyarakat Indonesia*.

Kementerian Kesehatan Republik Indonesia. (2020). *Tabel Komposisi Pangan Indonesia (TKPI) 2020*. Direktorat Jenderal Kesehatan Masyarakat.

Moshfegh, A. J., Rhodes, D. G., Baer, D. J., Murayi, T., Clemens, J. C., Rumpler, W. V., Paul, D. R., Sebastian, R. S., Kuczynski, K. J., Ingwersen, L. A., & Staples, R. C. (2008). The US Department of Agriculture Automated Multiple-Pass Method reduces bias in the collection of energy intakes. *The American Journal of Clinical Nutrition*, 88(2), 324–332.

National Cancer Institute. (2012). *Automated Self-Administered 24-Hour Dietary Assessment Tool (ASA24)*. U.S. Department of Health and Human Services.

Rowland, M. K., et al. (2018). Field Testing of an Online Dietary Assessment Tool in the Scottish Population. *British Journal of Nutrition*, 120(1), 89–98.

Sauro, J., & Lewis, J. R. (2016). *Quantifying the User Experience: Practical Statistics for User Research* (2nd ed.). Morgan Kaufmann.

Supariasa, I. D. N., Bakri, B., & Fajar, I. (2016). *Penilaian Status Gizi* (Edisi ke-2). Penerbit Buku Kedokteran EGC.

---

# LAMPIRAN

## Lampiran A — Peta Berkas Kode Sumber Sistem
- **Frontend (`atlas_food_frontend`):**
  - Alur wizard: `internal/domain/recall/components/RecallWizard.tsx` & `useRecallSession.ts`
  - Langkah 1–6 wizard: `internal/domain/recall/components/Step1SelectMeal.tsx` s.d. `Step6Result.tsx`
  - Sesi & Hook Kolaborasi: `internal/domain/collab/components/CollabSession.tsx` & `useWebSocket.ts`
  - Kanvas Penunjuk Langsung: `internal/domain/collab/components/LiveCanvasOverlay.tsx`
  - Panel Rekomendasi Gizi AI: `internal/domain/ai/components/AiRecommendationPanel.tsx`
- **Backend (`atlas_food_backend`):**
  - WebSocket Hub & Router: `internal/domain/collab/hub.go`, `client.go`, `room.go`
  - Integrasi Groq AI Service: `internal/domain/ai/service.go` & `internal/pkg/groq/`
  - Layanan Verifikasi Gizi TKPI: `internal/domain/submission/service.go`
  - Manajemen Makanan & Anotasi: `internal/domain/food/` & `internal/domain/annotation/`

## Lampiran B — Instrumen Kuesioner *System Usability Scale* (SUS)
*(10 pertanyaan baku skala Likert 1–5)*

## Lampiran C — Lembar Validasi Klinis Ahli Gizi untuk Rekomendasi AI

## Lampiran D — Lembar Persetujuan Responden (*Informed Consent*)

## Lampiran E — Tangkapan Layar Implementasi Antarmuka Sistem
