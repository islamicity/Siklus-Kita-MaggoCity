/**
 * UN Sustainable Development Goals (SDGs 2030) Alignment Data for SiklusKita
 * Intelligent Waste & Resource Infrastructure — DKI Jakarta (Pilot: Kebayoran Baru, Melawai Blok M Square)
 */

import { NavTab, WasteLogEntry } from "../types";

export interface SdgTarget {
  code: string;
  title: string;
  description: string;
  sikluskitaRole: string;
}

export interface SdgLinkedModule {
  tab: NavTab;
  label: string;
}

export interface SdgDefinition {
  number: number;
  code: string;
  title: string;
  englishTitle: string;
  color: string;
  priority: "UTAMA" | "PENDUKUNG";
  summary: string;
  jakartaContext: string;
  regulationLink: string;
  targets: SdgTarget[];
  linkedModules: SdgLinkedModule[];
  binColors: ("HIJAU" | "KUNING" | "MERAH" | "PUTIH")[];
}

export const SIKLUSKITA_SDGS: SdgDefinition[] = [
  {
    number: 12,
    code: "SDG 12",
    title: "Konsumsi & Produksi yang Bertanggung Jawab",
    englishTitle: "Responsible Consumption and Production",
    color: "#BF8B2E",
    priority: "UTAMA",
    summary:
      "Inti misi SiklusKita: mengubah perilaku rumah tangga dan tenant kuliner dari linear (ambil-pakai-buang) menjadi pemilahan 4 tong warna, pengurangan sisa makanan, dan pemanfaatan ulang bernilai ekonomi.",
    jakartaContext:
      "Mendukung pengurangan timbulan dari sumber di DKI Jakarta (10.600+ ton/hari) melalui edukasi AI Scanner, Bank Sampah Unit, dan Eco Enzim 1:3:10.",
    regulationLink: "Pergub DKI Jakarta No. 77/2020 & Perda DKI No. 3/2013",
    targets: [
      {
        code: "12.3",
        title: "Kurangi Susut & Sisa Pangan",
        description:
          "Menurunkan separuh limbah pangan per kapita melalui pemilahan organik segar dan pemanfaatan sisa kuliner.",
        sikluskitaRole:
          "Menyalurkan kulit buah/sayur segar ke Eco Enzim (rasio 1:3:10) dan sisa makanan ke biokonversi Maggot BSF.",
      },
      {
        code: "12.4",
        title: "Kelola Limbah B3 Secara Aman",
        description:
          "Pengelolaan ramah lingkungan atas bahan kimia dan limbah berbahaya sepanjang siklus hidupnya.",
        sikluskitaRole:
          "Pemisahan tegas Tong Merah (baterai, lampu, obat kedaluwarsa, aerosol, kaleng cat, e-waste kecil) menuju Drop-box B3 DLH.",
      },
      {
        code: "12.5",
        title: "Tingkatkan Daur Ulang & Reduksi",
        description:
          "Mengurangi timbulan sampah secara signifikan melalui pencegahan, pengurangan, daur ulang, dan guna ulang.",
        sikluskitaRole:
          "Panduan AI Scanner 4 tong warna, katalog BSU Krisis Planet (18+ item bernilai jual), dan laporan audit bulanan.",
      },
    ],
    linkedModules: [
      { tab: "scanner", label: "AI Scanner" },
      { tab: "bsu_krisis_planet", label: "BSU Krisis Planet" },
      { tab: "eco_enzyme", label: "Eco Enzim" },
    ],
    binColors: ["HIJAU", "KUNING", "MERAH", "PUTIH"],
  },
  {
    number: 11,
    code: "SDG 11",
    title: "Kota & Permukiman yang Berkelanjutan",
    englishTitle: "Sustainable Cities and Communities",
    color: "#FD9D24",
    priority: "UTAMA",
    summary:
      "Menjaga kebersihan dan daya dukung lingkungan perkotaan melalui infrastruktur sirkular terintegrasi di kawasan pilot Kebayoran Baru, Melawai Blok M Square serta kolaborasi GEBER Pasar.",
    jakartaContext:
      "Mengurangi ketergantungan pada TPA Bantar Gebang dengan mendesentralisasi pengolahan sampah di tingkat RW, TPS3R, dan pasar tradisional.",
    regulationLink: "Pergub DKI Jakarta No. 77/2020 (Pengelolaan Sampah Lingkup RW)",
    targets: [
      {
        code: "11.6",
        title: "Kurangi Dampak Lingkungan Kota",
        description:
          "Memperhatikan secara khusus kualitas udara dan pengelolaan sampah perkotaan yang inklusif dan terukur.",
        sikluskitaRole:
          "Monitoring kapasitas TPS3R, peringatan dini saturasi fasilitas, dan penjadwalan angkut terstruktur di wilayah pilot.",
      },
      {
        code: "11.A",
        title: "Keterkaitan Komunitas & Layanan",
        description:
          "Memperkuat koordinasi perencanaan lingkungan antara warga, pelaku usaha pasar, dan pemerintah daerah.",
        sikluskitaRole:
          "Menghubungkan warga, Bank Sampah Melati, pengelola pasar GEBER Pasar (Pasar Jaya), dan DLH DKI melalui satu dasbor.",
      },
    ],
    linkedModules: [
      { tab: "infrastructure", label: "Infrastruktur AI" },
      { tab: "monitoring", label: "Monitoring" },
      { tab: "alerts", label: "Peringatan Dini" },
    ],
    binColors: ["HIJAU", "KUNING", "PUTIH"],
  },
  {
    number: 13,
    code: "SDG 13",
    title: "Penanganan Perubahan Iklim",
    englishTitle: "Climate Action",
    color: "#3F7E44",
    priority: "UTAMA",
    summary:
      "Mencegah emisi gas metana (CH₄) dari penumpukan sampah organik di TPA serta menekan jejak karbon (CO₂e) melalui daur ulang material dan penguatan literasi iklim komunitas.",
    jakartaContext:
      "52% sampah domestik Jakarta adalah organik. Pengalihan ke Maggot BSF dan komposter komunal secara langsung menurunkan emisi GRK kota.",
    regulationLink: "Jakarta Climate Action Plan 2030 (Target -30% Emisi)",
    targets: [
      {
        code: "13.1",
        title: "Ketahanan & Mitigasi Iklim",
        description:
          "Memperkuat ketahanan dan kapasitas adaptasi terhadap risiko iklim dan bencana lingkungan.",
        sikluskitaRole:
          "Pengalihan organik dan daur ulang material yang dihitung otomatis dalam metrik kg CO₂e terhindar pada setiap log setoran.",
      },
      {
        code: "13.3",
        title: "Edukasi & Aksi Komunitas Iklim",
        description:
          "Meningkatkan kesadaran serta kapasitas warga dalam mitigasi perubahan iklim.",
        sikluskitaRole:
          "10 modul Tutorial hands-on, leaderboard Awarding 2026, dan Virtual Asisten SiklusKita untuk bimbingan harian warga.",
      },
    ],
    linkedModules: [
      { tab: "circular_impact", label: "Circular Impact" },
      { tab: "maggocity", label: "MaggoCity BSF" },
      { tab: "tutorials", label: "10 Tutorial" },
    ],
    binColors: ["HIJAU", "KUNING"],
  },
  {
    number: 6,
    code: "SDG 6",
    title: "Air Bersih & Sanitasi Layak",
    englishTitle: "Clean Water and Sanitation",
    color: "#26BDE2",
    priority: "PENDUKUNG",
    summary:
      "Mencegah pencemaran air tanah dan saluran drainase perkotaan dari air lindi, lemak dapur (grease trap), serta kontaminasi limbah B3 melalui edukasi sanitasi dan Eco Enzim.",
    jakartaContext:
      "Kawasan kuliner dan pasar di Jakarta Selatan rentan terhadap penyumbatan lemak drainase dan bau TPS. Larutan Eco Enzim membantu bio-remediasi alami.",
    regulationLink: "Pengendalian Pencemaran Air & Limbah Domestik DKI Jakarta",
    targets: [
      {
        code: "6.3",
        title: "Tingkatkan Kualitas Air",
        description:
          "Mengurangi polusi bahan kimia berbahaya dan limbah tidak terolah ke perairan dan saluran kota.",
        sikluskitaRole:
          "Penggunaan Eco Enzim 1:10 untuk pengurai lemak dapur, 1:5000 untuk bio-remediasi drainase, serta isolasi Tong Merah B3.",
      },
    ],
    linkedModules: [
      { tab: "eco_enzyme", label: "Eco Enzim" },
      { tab: "scanner", label: "AI Scanner" },
    ],
    binColors: ["HIJAU", "MERAH"],
  },
  {
    number: 8,
    code: "SDG 8",
    title: "Pekerjaan Layak & Pertumbuhan Ekonomi",
    englishTitle: "Decent Work and Economic Growth",
    color: "#A21942",
    priority: "PENDUKUNG",
    summary:
      "Mengubah sampah terpilah menjadi sumber penghasilan lokal dan peluang usaha mikro hijau melalui MaggoCity BSF, tabungan Bank Sampah, dan insentif Circular Economy.",
    jakartaContext:
      "Simulasi MaggoCity BSF skala menengah (600 kg/bln) memproyeksikan potensi omzet Rp5,9 juta/bln dari maggot segar, kering, dan kasgot.",
    regulationLink: "Pengembangan Ekonomi Sirkular & UMKM Hijau Daerah",
    targets: [
      {
        code: "8.3",
        title: "Dukung Usaha Mikro Hijau",
        description:
          "Mendorong wirausaha lokal dan penciptaan lapangan kerja hijau di tingkat komunitas.",
        sikluskitaRole:
          "Kalkulator profitabilitas & BEP MaggoCity BSF serta ekosistem tukar poin Awarding & Bank Sampah Unit.",
      },
      {
        code: "8.4",
        title: "Efisiensi Sumber Daya Ekonomi",
        description:
          "Memisahkan pertumbuhan ekonomi dari degradasi lingkungan melalui konsumsi dan produksi sirkular.",
        sikluskitaRole:
          "Konversi langsung sampah terpilah menjadi nilai rupiah dan penghematan bahan kimia pembersih lewat Eco Enzim.",
      },
    ],
    linkedModules: [
      { tab: "maggocity", label: "MaggoCity BSF" },
      { tab: "awarding", label: "Awarding 2026" },
      { tab: "bsu_krisis_planet", label: "BSU Krisis Planet" },
    ],
    binColors: ["HIJAU", "KUNING"],
  },
  {
    number: 9,
    code: "SDG 9",
    title: "Industri, Inovasi & Infrastruktur",
    englishTitle: "Industry, Innovation and Infrastructure",
    color: "#FD6925",
    priority: "PENDUKUNG",
    summary:
      "Membangun infrastruktur digital pengelolaan sampah yang tangguh, aman, dan terukur dengan AI Vision, auto-scaling cloud, offline-first sync, dan enkripsi E2EE.",
    jakartaContext:
      "Menjawab tantangan transparansi data sampah kota lewat audit trail SHA-256 yang siap diaudit dalam format CSV maupun PDF untuk DLH DKI.",
    regulationLink: "Transformasi Digital Smart City DKI Jakarta",
    targets: [
      {
        code: "9.4",
        title: "Modernisasi Infrastruktur Berkelanjutan",
        description:
          "Meningkatkan efisiensi sumber daya dan adopsi teknologi ramah lingkungan dalam tata kelola operasional.",
        sikluskitaRole:
          "Simulasi auto-scaling worker pod AI, arsitektur offline-first, dan ekspor audit DLH ber-checksum SHA-256.",
      },
    ],
    linkedModules: [
      { tab: "infrastructure", label: "Infrastruktur AI" },
      { tab: "security", label: "Keamanan E2EE" },
      { tab: "sync", label: "Sinkronisasi" },
    ],
    binColors: ["KUNING", "MERAH"],
  },
  {
    number: 17,
    code: "SDG 17",
    title: "Kemitraan untuk Mencapai Tujuan",
    englishTitle: "Partnerships for the Goals",
    color: "#19486A",
    priority: "PENDUKUNG",
    summary:
      "Menghubungkan lintas pemangku kepentingan—komunitas, akselerator lingkungan, kawasan kuliner, pengelola pasar, dan dinas pemerintah—dalam satu ekosistem kolaboratif.",
    jakartaContext:
      "Sinergi nyata SiklusKita bersama Greeneration Circle 2026, Pgresion, TamanKuliner (sikluskita.tamankuliner.com), GEBER Pasar / Pasar Jaya, dan DLH DKI Jakarta.",
    regulationLink: "Kolaborasi Pentahelix Pengelolaan Sampah Perkotaan",
    targets: [
      {
        code: "17.16",
        title: "Kemitraan Multi-Pihak",
        description:
          "Memobilisasi pengetahuan, keahlian, teknologi, dan sumber daya lintas sektor untuk tujuan pembangunan berkelanjutan.",
        sikluskitaRole:
          "Integrasi API terbuka, pelaporan terstandar lintas instansi, dan showcase inovasi bersama pada Awarding 2026.",
      },
    ],
    linkedModules: [
      { tab: "integrations", label: "Integrasi API" },
      { tab: "awarding", label: "Awarding 2026" },
      { tab: "calendar", label: "Kalender" },
    ],
    binColors: ["HIJAU", "KUNING", "MERAH", "PUTIH"],
  },
];

export const FOUR_BIN_SDG_MAPPING: {
  bin: string;
  colorClass: string;
  dotClass: string;
  examples: string;
  sdgNumbers: number[];
  pathway: string;
}[] = [
  {
    bin: "Tong Hijau (Organik)",
    colorClass: "border-emerald-500/40 bg-emerald-500/5",
    dotClass: "bg-emerald-500",
    examples: "Ampas kopi, sisa makanan, kulit buah, sayuran, daun kering, cangkang telur",
    sdgNumbers: [12, 13, 6, 8],
    pathway: "Eco Enzim 1:3:10, Maggot BSF & Kompos RW",
  },
  {
    bin: "Tong Kuning (Non Organik)",
    colorClass: "border-amber-400/50 bg-amber-400/5",
    dotClass: "bg-amber-400",
    examples: "Botol plastik, gelas plastik, kaleng minuman, botol kaca, kertas, kardus",
    sdgNumbers: [12, 8, 9, 11],
    pathway: "Bank Sampah Unit (BSU) & Mitra Daur Ulang",
  },
  {
    bin: "Tong Merah (B3)",
    colorClass: "border-rose-500/40 bg-rose-500/5",
    dotClass: "bg-rose-500",
    examples: "Baterai bekas, lampu, obat kadaluarsa, kaleng cat, aerosol, e-waste kecil",
    sdgNumbers: [12, 6, 9],
    pathway: "Isolasi Aman → Drop-box B3 DLH DKI",
  },
  {
    bin: "Tong Putih (Residu)",
    colorClass: "border-slate-400/50 bg-slate-200/20 dark:bg-slate-800/40",
    dotClass: "bg-slate-300 border border-slate-500",
    examples: "Tisu bekas, popok sekali pakai, pembalut, puntung rokok, kemasan berminyak",
    sdgNumbers: [11, 12],
    pathway: "Bungkus Higienis → Penanganan Residu Terkontrol",
  },
];

export interface SdgLiveMetric {
  sdgNumber: number;
  code: string;
  shortLabel: string;
  color: string;
  score: number; // 0-100 alignment index derived from live waste logs + points
  metricLabel: string;
  metricValue: string;
  logCount: number;
}

/**
 * Computes real-time SDG alignment metrics directly from active wasteLogs and userPoints
 */
export function computeSdgLiveMetrics(
  wasteLogs: WasteLogEntry[],
  userPoints: number
): {
  totalKg: number;
  organicKg: number;
  recyclableKg: number;
  hazardousKg: number;
  totalCo2eKg: number;
  syncRate: number;
  uniqueFacilities: number;
  sdgMetrics: SdgLiveMetric[];
} {
  let totalKg = 0;
  let organicKg = 0;
  let recyclableKg = 0;
  let hazardousKg = 0;
  let totalCo2eKg = 0;
  let syncedCount = 0;

  let organicLogs = 0;
  let recyclableLogs = 0;
  let hazardousLogs = 0;

  const facilities = new Set<string>();

  wasteLogs.forEach((log) => {
    const w = Number(log.weightKg) || 0;
    const c = Number(log.co2eKg) || 0;
    const cat = (log.category || "").toLowerCase();

    totalKg += w;
    totalCo2eKg += c;
    if (log.synced) syncedCount += 1;
    if (log.facility) facilities.add(log.facility);

    if (cat.includes("organik") || cat.includes("makanan") || cat.includes("enzim")) {
      organicKg += w;
      organicLogs += 1;
    } else if (cat.includes("b3") || cat.includes("residu") || cat.includes("bahaya")) {
      hazardousKg += w;
      hazardousLogs += 1;
    } else {
      recyclableKg += w;
      recyclableLogs += 1;
    }
  });

  const totalEntries = wasteLogs.length;
  const syncRate = totalEntries > 0 ? Math.round((syncedCount / totalEntries) * 100) : 100;
  const clampScore = (val: number) => Math.max(15, Math.min(100, Math.round(val)));

  const sdgMetrics: SdgLiveMetric[] = [
    {
      sdgNumber: 12,
      code: "SDG 12",
      shortLabel: "SDG 12",
      color: "#BF8B2E",
      score: clampScore((totalKg / 20) * 75 + Math.min(25, totalEntries * 3)),
      metricLabel: "Sampah Terpilah",
      metricValue: `${totalKg.toFixed(1)} kg`,
      logCount: totalEntries,
    },
    {
      sdgNumber: 11,
      code: "SDG 11",
      shortLabel: "SDG 11",
      color: "#FD9D24",
      score: clampScore((facilities.size / 4) * 55 + syncRate * 0.45),
      metricLabel: "Fasilitas Terhubung",
      metricValue: `${facilities.size} titik`,
      logCount: totalEntries,
    },
    {
      sdgNumber: 13,
      code: "SDG 13",
      shortLabel: "SDG 13",
      color: "#3F7E44",
      score: clampScore((totalCo2eKg / 25) * 80 + Math.min(20, organicLogs * 5)),
      metricLabel: "Emisi CO₂e Terhindar",
      metricValue: `${totalCo2eKg.toFixed(1)} kg`,
      logCount: organicLogs + recyclableLogs,
    },
    {
      sdgNumber: 6,
      code: "SDG 6",
      shortLabel: "SDG 6",
      color: "#26BDE2",
      score: clampScore(35 + organicKg * 6 + hazardousKg * 12),
      metricLabel: "Organik & B3 Terisolasi",
      metricValue: `${(organicKg + hazardousKg).toFixed(1)} kg`,
      logCount: organicLogs + hazardousLogs,
    },
    {
      sdgNumber: 8,
      code: "SDG 8",
      shortLabel: "SDG 8",
      color: "#A21942",
      score: clampScore((userPoints / 500) * 70 + Math.min(30, recyclableKg * 4)),
      metricLabel: "Poin Nilai Ekonomi",
      metricValue: `${userPoints} Pts`,
      logCount: recyclableLogs + organicLogs,
    },
    {
      sdgNumber: 9,
      code: "SDG 9",
      shortLabel: "SDG 9",
      color: "#FD6925",
      score: clampScore(syncRate * 0.8 + (totalEntries > 0 ? 15 : 0)),
      metricLabel: "Integritas Sinkronisasi",
      metricValue: `${syncRate}% Cloud`,
      logCount: syncedCount,
    },
    {
      sdgNumber: 17,
      code: "SDG 17",
      shortLabel: "SDG 17",
      color: "#19486A",
      score: clampScore(60 + Math.min(40, facilities.size * 10)),
      metricLabel: "Mitra Aktif Pilot",
      metricValue: "5 Pihak",
      logCount: totalEntries,
    },
  ];

  return {
    totalKg: Number(totalKg.toFixed(2)),
    organicKg: Number(organicKg.toFixed(2)),
    recyclableKg: Number(recyclableKg.toFixed(2)),
    hazardousKg: Number(hazardousKg.toFixed(2)),
    totalCo2eKg: Number(totalCo2eKg.toFixed(2)),
    syncRate,
    uniqueFacilities: facilities.size,
    sdgMetrics,
  };
}
