/**
 * Eco Enzyme Circular Economy Data & Taman Kuliner Playbook
 * For sikluskita.tamankuliner.com — Solusi Cerdas Berdaya
 */

export interface EcoEnzymeBatch {
  id: string;
  batchCode: string;
  title: string;
  sourceHub: string;
  peelsKg: number;
  molassesKg: number;
  waterLiters: number;
  startDate: string;
  daysElapsed: number;
  targetDays: number;
  phLevel: number;
  aromaStatus: "Asam Segar Sitrun" | "Fermentasi Aktif Manis-Asam" | "Siap Panen Matang";
  estimatedYieldLiters: number;
  status: "GAS_RELEASE" | "MATURATION" | "READY_HARVEST";
}

export interface EcoEnzymeApplication {
  id: string;
  title: string;
  targetUser: string;
  dilutionRatio: string;
  monthlyChemicalCostRp: number;
  ecoEnzymeCostRp: number;
  monthlySavingsRp: number;
  circularBenefit: string;
}

export interface EcoEnzymePillar {
  number: string;
  title: string;
  subtitle: string;
  description: string;
  kpiHighlight: string;
}

export const INITIAL_ECO_ENZYME_BATCHES: EcoEnzymeBatch[] = [
  {
    id: "ee-batch-01",
    batchCode: "TK-EE-2609A",
    title: "Kulit Jeruk, Nanas & Semangka Tenant Jus",
    sourceHub: "Taman Kuliner Blok M · Zona Minuman",
    peelsKg: 15,
    molassesKg: 5,
    waterLiters: 50,
    startDate: "2026-09-05",
    daysElapsed: 89,
    targetDays: 90,
    phLevel: 3.3,
    aromaStatus: "Siap Panen Matang",
    estimatedYieldLiters: 46,
    status: "READY_HARVEST",
  },
  {
    id: "ee-batch-02",
    batchCode: "TK-EE-2610B",
    title: "Potongan Sayur Hijau & Kulit Pepaya Dapur",
    sourceHub: "Taman Kuliner · Sentra Masakan Nusantara",
    peelsKg: 12,
    molassesKg: 4,
    waterLiters: 40,
    startDate: "2026-10-18",
    daysElapsed: 46,
    targetDays: 90,
    phLevel: 3.6,
    aromaStatus: "Fermentasi Aktif Manis-Asam",
    estimatedYieldLiters: 37,
    status: "MATURATION",
  },
  {
    id: "ee-batch-03",
    batchCode: "TK-EE-2611C",
    title: "Campuran Kulit Apel, Lemon & Daun Pandan",
    sourceHub: "Taman Kuliner · Gerai Kopi & Dessert",
    peelsKg: 9,
    molassesKg: 3,
    waterLiters: 30,
    startDate: "2026-11-24",
    daysElapsed: 9,
    targetDays: 90,
    phLevel: 4.1,
    aromaStatus: "Asam Segar Sitrun",
    estimatedYieldLiters: 28,
    status: "GAS_RELEASE",
  },
];

export const ECO_ENZYME_APPLICATIONS: EcoEnzymeApplication[] = [
  {
    id: "app-grease",
    title: "Pengurai Lemak Grease Trap",
    targetUser: "Dapur Tenant Kuliner",
    dilutionRatio: "1 : 10 (100 ml / 1 L air)",
    monthlyChemicalCostRp: 650000,
    ecoEnzymeCostRp: 95000,
    monthlySavingsRp: 555000,
    circularBenefit: "Mencegah penyumbatan pipa lemak & hilangkan bau got kuliner secara biologis.",
  },
  {
    id: "app-floor",
    title: "Pembersih Lantai & Meja Makan",
    targetUser: "Area Food Court Umum",
    dilutionRatio: "1 : 100 (10 ml / 1 L air)",
    monthlyChemicalCostRp: 480000,
    ecoEnzymeCostRp: 65000,
    monthlySavingsRp: 415000,
    circularBenefit: "Bebas residu kimia keras, aman bagi pengunjung & pengusir lalat alami.",
  },
  {
    id: "app-odor",
    title: "Netralisir Bau TPS & Tong Organik",
    targetUser: "Pengelola Kebersihan Kawasan",
    dilutionRatio: "1 : 200 (5 ml / 1 L air)",
    monthlyChemicalCostRp: 380000,
    ecoEnzymeCostRp: 45000,
    monthlySavingsRp: 335000,
    circularBenefit: "Mengikat gas amonia & H2S sehingga zona pemilahan sampah tetap nyaman.",
  },
  {
    id: "app-soap",
    title: "Sabun Cuci Piring Bio-Enzim",
    targetUser: "UMKM Kuliner & Rumah Tangga",
    dilutionRatio: "1 : 1 : 5 (Enzim : Sabun : Air)",
    monthlyChemicalCostRp: 520000,
    ecoEnzymeCostRp: 110000,
    monthlySavingsRp: 410000,
    circularBenefit: "Memperkuat daya angkat minyak sekaligus mengurangi busa fosfat di selokan.",
  },
  {
    id: "app-garden",
    title: "Pupuk Organik Cair Taman Hijau",
    targetUser: "Taman & Hidroponik Kawasan",
    dilutionRatio: "1 : 1000 (1 ml / 1 L air)",
    monthlyChemicalCostRp: 320000,
    ecoEnzymeCostRp: 35000,
    monthlySavingsRp: 285000,
    circularBenefit: "Menyuburkan tanaman hias & herbal kuliner serta menyehatkan mikroba tanah.",
  },
  {
    id: "app-water",
    title: "Bio-Remediasi Saluran Air",
    targetUser: "Drainase & Kolam Ikan",
    dilutionRatio: "1 : 5000 (1 L / 5 m³ air)",
    monthlyChemicalCostRp: 420000,
    ecoEnzymeCostRp: 50000,
    monthlySavingsRp: 370000,
    circularBenefit: "Memperbaiki oksigen terlarut dan mengurangi endapan lumpur organik.",
  },
];

export const ECO_ENZYME_PILLARS: EcoEnzymePillar[] = [
  {
    number: "01",
    title: "Rasio Emas 1 : 3 : 10 Terstandar",
    subtitle: "Molase : Sisa Buah/Sayur : Air Bersih",
    description:
      "Standar fermentasi anaerob 90 hari mengubah kulit buah & sisa sayuran dapur kuliner menjadi cairan bio-enzim aktif (pH < 4.0) kaya asam asetat organik tanpa listrik maupun mesin mahal.",
    kpiHighlight: "Yield Cairan ~92% Volume Air",
  },
  {
    number: "02",
    title: "Efisiensi Biaya Operasional Kuliner",
    subtitle: "Subtitusi Bahan Kimia Pembersih",
    description:
      "Tenant sikluskita.tamankuliner.com menekan pengeluaran deterjen lantai, sabun cuci piring, dan cairan anti-sumbat grease trap hingga 78% per bulan dengan memanfaatkan limbah segarnya sendiri.",
    kpiHighlight: "Hemat > Rp 2,3 Juta / Bulan",
  },
  {
    number: "03",
    title: "Sinergi Ampas Enzim & Maggot BSF",
    subtitle: "Zero Residue Closed-Loop",
    description:
      "Saat panen hari ke-90, residu ampas padat sisa saringan tidak dibuang ke TPA—melainkan langsung disalurkan sebagai campuran pakan pra-fermentasi Maggot BSF atau starter kompos.",
    kpiHighlight: "100% Zero Organic Waste",
  },
  {
    number: "04",
    title: "Produk Refill Ekonomi Berdaya Warga",
    subtitle: "Pemberdayaan UMKM & KWT",
    description:
      "Kelebihan produksi Eco Enzim dikemas menjadi produk refill bernilai jual (Eco-Cleaner, Bio-Fertilizer, Soap Booster) yang dapat ditukar melalui Circular Marketplace SiklusKita.",
    kpiHighlight: "Rp 18.000 - Rp 35.000 / Liter",
  },
];

export const ECO_ENZYME_ALLOWED_ITEMS = [
  "Kulit jeruk, lemon, nanas, semangka, apel, pepaya (aroma sitrun terbaik)",
  "Potongan batang dan daun sayuran segar mentah sisa persiapan dapur",
  "Ampas buah dari gerai jus tanpa tambahan susu atau santan",
  "Bunga segar atau rempah aromatik (serai, daun pandan, daun jeruk)",
];

export const ECO_ENZYME_FORBIDDEN_ITEMS = [
  "Sisa makanan matang berminyak, bersantan, daging, ikan, dan tulang",
  "Kulit/sayur yang sudah busuk berjamur hitam atau berulat lalat hijau",
  "Kertas, tisu, plastik pembungkus, atau puntung rokok",
  "Gula pasir putih rafinasi (gunakan gula merah, gula aren, atau molase tebu)",
];
