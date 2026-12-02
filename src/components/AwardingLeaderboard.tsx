/**
 * Awarding Leaderboard Section
 * Aggregates WasteLogEntry data by householdId to rank DKI Jakarta circular economy contributors
 * and dynamically award personalized badges for high-achievers.
 */

import React, { useMemo, useState } from "react";
import {
  Award,
  ChevronDown,
  ChevronUp,
  Coins,
  Crown,
  Filter,
  Flame,
  Layers,
  Leaf,
  Medal,
  Recycle,
  Scale,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Trophy,
  UserCheck,
  Zap,
} from "lucide-react";
import { WasteLogEntry } from "../types";

type SortMetric = "points" | "weightKg" | "co2eKg" | "entriesCount";
type CategoryFilter = "ALL" | "ORGANIK" | "PLASTIK" | "KERTAS" | "LOGAM_KACA" | "B3";

interface HouseholdProfile {
  alias: string;
  district: string;
  rwLabel: string;
  isCurrentUser?: boolean;
}

const HOUSEHOLD_PROFILES: Record<string, HouseholdProfile> = {
  "HH-CLD-0402": {
    alias: "Ibu Sari (Rumah Anda)",
    district: "Cilandak Barat, Jakarta Selatan",
    rwLabel: "RW 04 · RT 02",
    isCurrentUser: true,
  },
  "HH-CLD-0408": {
    alias: "Keluarga Lestari",
    district: "Cilandak Barat, Jakarta Selatan",
    rwLabel: "RW 04 · RT 01",
  },
  "HH-PLB-0415": {
    alias: "Sentra Maggot Pondok Labu",
    district: "Pondok Labu, Jakarta Selatan",
    rwLabel: "RW 03 · RT 05",
  },
  "HH-MNT-0204": {
    alias: "Kader Pilah Menteng",
    district: "Menteng, Jakarta Pusat",
    rwLabel: "RW 02 · RT 04",
  },
  "HH-KMR-0311": {
    alias: "Komunitas BSU Kemayoran",
    district: "Kemayoran, Jakarta Pusat",
    rwLabel: "RW 06 · RT 03",
  },
  "HH-TBT-0109": {
    alias: "Warga Zero-Waste Tebet",
    district: "Tebet Timur, Jakarta Selatan",
    rwLabel: "RW 05 · RT 01",
  },
  "HH-KBY-0512": {
    alias: "EcoHub Kebayoran Baru",
    district: "Kebayoran Baru, Jakarta Selatan",
    rwLabel: "RW 07 · RT 02",
  },
  "HH-PLG-0603": {
    alias: "Garda Pilah Pulogadung",
    district: "Pulogadung, Jakarta Timur",
    rwLabel: "RW 08 · RT 06",
  },
};

/**
 * Community household waste logs across DKI Jakarta neighborhoods.
 * Combined with the active user's live wasteLogs state and aggregated dynamically by householdId.
 */
const COMMUNITY_WASTE_LOGS: WasteLogEntry[] = [
  // HH-CLD-0408 — Keluarga Lestari (High achiever across plastic, metal, organic & paper)
  {
    id: "comm-408-1",
    timestamp: "2026-09-13 08:10 WIB",
    itemName: "Botol PET Bening & Galon HDPE Terpilah",
    category: "Plastik (PET/HDPE)",
    weightKg: 4.8,
    points: 115,
    co2eKg: 8.6,
    facility: "Bank Sampah Melati",
    householdId: "HH-CLD-0408",
    synced: true,
    encryptedHash: "comm-hash-408-1",
  },
  {
    id: "comm-408-2",
    timestamp: "2026-09-11 16:30 WIB",
    itemName: "Kaleng Aluminium Minuman & Besi Ringan",
    category: "Logam & Kaca",
    weightKg: 3.9,
    points: 120,
    co2eKg: 9.8,
    facility: "TPS3R Lingkungan RW 04 Cilandak",
    householdId: "HH-CLD-0408",
    synced: true,
    encryptedHash: "comm-hash-408-2",
  },
  {
    id: "comm-408-3",
    timestamp: "2026-09-09 07:45 WIB",
    itemName: "Sisa Sayuran Dapur & Kulit Buah",
    category: "Organik / Sisa Makanan",
    weightKg: 6.4,
    points: 95,
    co2eKg: 7.4,
    facility: "Fasilitas Maggot BSF Pondok Labu",
    householdId: "HH-CLD-0408",
    synced: true,
    encryptedHash: "comm-hash-408-3",
  },
  {
    id: "comm-408-4",
    timestamp: "2026-09-07 14:20 WIB",
    itemName: "Kardus Paket & Majalah Bekas",
    category: "Kertas & Karton",
    weightKg: 5.8,
    points: 85,
    co2eKg: 6.7,
    facility: "Bank Sampah Melati",
    householdId: "HH-CLD-0408",
    synced: true,
    encryptedHash: "comm-hash-408-4",
  },
  {
    id: "comm-408-5",
    timestamp: "2026-09-04 10:05 WIB",
    itemName: "Baterai Bekas & Lampu LED Rusak",
    category: "B3 & Residu",
    weightKg: 0.7,
    points: 45,
    co2eKg: 1.9,
    facility: "Drop-Box B3 Dinas LH Cilandak",
    householdId: "HH-CLD-0408",
    synced: true,
    encryptedHash: "comm-hash-408-5",
  },
  {
    id: "comm-408-6",
    timestamp: "2026-09-02 09:00 WIB",
    itemName: "Sisa Ampas Kopi & Daun Kebun",
    category: "Organik / Sisa Makanan",
    weightKg: 3.1,
    points: 40,
    co2eKg: 3.5,
    facility: "TPS3R Lingkungan RW 04 Cilandak",
    householdId: "HH-CLD-0408",
    synced: true,
    encryptedHash: "comm-hash-408-6",
  },

  // HH-PLB-0415 — Sentra Maggot Pondok Labu (Organik & BSF high achiever)
  {
    id: "comm-415-1",
    timestamp: "2026-09-13 07:20 WIB",
    itemName: "Sisa Pasar Sayur & Buah Fermentasi BSF",
    category: "Organik / Sisa Makanan",
    weightKg: 9.5,
    points: 125,
    co2eKg: 11.4,
    facility: "Fasilitas Maggot BSF Pondok Labu",
    householdId: "HH-PLB-0415",
    synced: true,
    encryptedHash: "comm-hash-415-1",
  },
  {
    id: "comm-415-2",
    timestamp: "2026-09-11 08:15 WIB",
    itemName: "Ampas Tahu & Limbah Dapur Katering",
    category: "Organik / Sisa Makanan",
    weightKg: 8.2,
    points: 110,
    co2eKg: 9.8,
    facility: "Fasilitas Maggot BSF Pondok Labu",
    householdId: "HH-PLB-0415",
    synced: true,
    encryptedHash: "comm-hash-415-2",
  },
  {
    id: "comm-415-3",
    timestamp: "2026-09-09 15:40 WIB",
    itemName: "Jerigen Minyak & Botol HDPE Bersih",
    category: "Plastik (PET/HDPE)",
    weightKg: 3.8,
    points: 85,
    co2eKg: 5.9,
    facility: "TPS3R Pondok Labu",
    householdId: "HH-PLB-0415",
    synced: true,
    encryptedHash: "comm-hash-415-3",
  },
  {
    id: "comm-415-4",
    timestamp: "2026-09-06 11:30 WIB",
    itemName: "Kardus Kemasan Bahan Pangan",
    category: "Kertas & Karton",
    weightKg: 4.4,
    points: 65,
    co2eKg: 5.1,
    facility: "Bank Sampah Melati",
    householdId: "HH-PLB-0415",
    synced: true,
    encryptedHash: "comm-hash-415-4",
  },
  {
    id: "comm-415-5",
    timestamp: "2026-09-03 08:00 WIB",
    itemName: "Sisa Potongan Buah & Daun",
    category: "Organik / Sisa Makanan",
    weightKg: 4.6,
    points: 55,
    co2eKg: 5.4,
    facility: "Fasilitas Maggot BSF Pondok Labu",
    householdId: "HH-PLB-0415",
    synced: true,
    encryptedHash: "comm-hash-415-5",
  },

  // HH-MNT-0204 — Kader Pilah Menteng (Multi-stream & Paper/Plastic specialist)
  {
    id: "comm-204-1",
    timestamp: "2026-09-12 16:10 WIB",
    itemName: "Arsip Kertas HVS & Kardus Kantor",
    category: "Kertas & Karton",
    weightKg: 6.8,
    points: 110,
    co2eKg: 8.2,
    facility: "Bank Sampah Induk Jakarta Pusat",
    householdId: "HH-MNT-0204",
    synced: true,
    encryptedHash: "comm-hash-204-1",
  },
  {
    id: "comm-204-2",
    timestamp: "2026-09-10 13:25 WIB",
    itemName: "Botol PET & Kemasan Skincare PP",
    category: "Plastik (PET/HDPE)",
    weightKg: 4.2,
    points: 95,
    co2eKg: 6.9,
    facility: "Bank Sampah Induk Jakarta Pusat",
    householdId: "HH-MNT-0204",
    synced: true,
    encryptedHash: "comm-hash-204-2",
  },
  {
    id: "comm-204-3",
    timestamp: "2026-09-08 09:40 WIB",
    itemName: "Kaleng Biskuit & Botol Kaca Sirup",
    category: "Logam & Kaca",
    weightKg: 3.4,
    points: 85,
    co2eKg: 6.1,
    facility: "TPS3R Menteng",
    householdId: "HH-MNT-0204",
    synced: true,
    encryptedHash: "comm-hash-204-3",
  },
  {
    id: "comm-204-4",
    timestamp: "2026-09-05 17:00 WIB",
    itemName: "Aki Kering Mini & Elektronik Kecil",
    category: "B3 & Residu",
    weightKg: 1.1,
    points: 50,
    co2eKg: 2.6,
    facility: "Drop-Box B3 Balai Kota",
    householdId: "HH-MNT-0204",
    synced: true,
    encryptedHash: "comm-hash-204-4",
  },
  {
    id: "comm-204-5",
    timestamp: "2026-09-02 08:30 WIB",
    itemName: "Sisa Teh & Kulit Buah Organik",
    category: "Organik / Sisa Makanan",
    weightKg: 3.6,
    points: 45,
    co2eKg: 4.2,
    facility: "Komposter Komunal Menteng",
    householdId: "HH-MNT-0204",
    synced: true,
    encryptedHash: "comm-hash-204-5",
  },

  // HH-KMR-0311 — Komunitas BSU Kemayoran
  {
    id: "comm-311-1",
    timestamp: "2026-09-12 11:00 WIB",
    itemName: "Aluminium Kaleng & Tembaga Kabel Bekas",
    category: "Logam & Kaca",
    weightKg: 4.5,
    points: 120,
    co2eKg: 10.4,
    facility: "BSU Pencegah Krisis Planet",
    householdId: "HH-KMR-0311",
    synced: true,
    encryptedHash: "comm-hash-311-1",
  },
  {
    id: "comm-311-2",
    timestamp: "2026-09-09 14:45 WIB",
    itemName: "Botol PET Terkompresi & Tutup Galon",
    category: "Plastik (PET/HDPE)",
    weightKg: 3.9,
    points: 85,
    co2eKg: 6.2,
    facility: "BSU Pencegah Krisis Planet",
    householdId: "HH-KMR-0311",
    synced: true,
    encryptedHash: "comm-hash-311-2",
  },
  {
    id: "comm-311-3",
    timestamp: "2026-09-06 10:20 WIB",
    itemName: "Kardus Lipat & Karton Kemasan",
    category: "Kertas & Karton",
    weightKg: 4.2,
    points: 65,
    co2eKg: 4.8,
    facility: "Bank Sampah Kemayoran",
    householdId: "HH-KMR-0311",
    synced: true,
    encryptedHash: "comm-hash-311-3",
  },
  {
    id: "comm-311-4",
    timestamp: "2026-09-03 08:50 WIB",
    itemName: "Sisa Organik Dapur Terpilah",
    category: "Organik / Sisa Makanan",
    weightKg: 2.8,
    points: 40,
    co2eKg: 3.2,
    facility: "Biopori RW 06 Kemayoran",
    householdId: "HH-KMR-0311",
    synced: true,
    encryptedHash: "comm-hash-311-4",
  },

  // HH-TBT-0109 — Warga Zero-Waste Tebet
  {
    id: "comm-109-1",
    timestamp: "2026-09-11 10:15 WIB",
    itemName: "Kardus Belanja & Kertas Buku Bekas",
    category: "Kertas & Karton",
    weightKg: 5.5,
    points: 90,
    co2eKg: 6.4,
    facility: "TPS3R Tebet Timur",
    householdId: "HH-TBT-0109",
    synced: true,
    encryptedHash: "comm-hash-109-1",
  },
  {
    id: "comm-109-2",
    timestamp: "2026-09-08 07:50 WIB",
    itemName: "Sisa Masak & Sayuran Segar",
    category: "Organik / Sisa Makanan",
    weightKg: 6.1,
    points: 85,
    co2eKg: 7.2,
    facility: "TPS3R Tebet Timur",
    householdId: "HH-TBT-0109",
    synced: true,
    encryptedHash: "comm-hash-109-2",
  },
  {
    id: "comm-109-3",
    timestamp: "2026-09-05 16:00 WIB",
    itemName: "Botol Minuman PET & Gelas PP",
    category: "Plastik (PET/HDPE)",
    weightKg: 2.7,
    points: 60,
    co2eKg: 4.1,
    facility: "Bank Sampah Tebet Asri",
    householdId: "HH-TBT-0109",
    synced: true,
    encryptedHash: "comm-hash-109-3",
  },

  // HH-KBY-0512 — EcoHub Kebayoran Baru
  {
    id: "comm-512-1",
    timestamp: "2026-09-10 15:00 WIB",
    itemName: "Botol Kaca Kecap & Kaleng Soda",
    category: "Logam & Kaca",
    weightKg: 3.3,
    points: 80,
    co2eKg: 5.4,
    facility: "Bank Sampah Kebayoran",
    householdId: "HH-KBY-0512",
    synced: true,
    encryptedHash: "comm-hash-512-1",
  },
  {
    id: "comm-512-2",
    timestamp: "2026-09-07 12:30 WIB",
    itemName: "Kemasan HDPE Detergen & Botol PET",
    category: "Plastik (PET/HDPE)",
    weightKg: 3.9,
    points: 85,
    co2eKg: 6.0,
    facility: "Bank Sampah Kebayoran",
    householdId: "HH-KBY-0512",
    synced: true,
    encryptedHash: "comm-hash-512-2",
  },
  {
    id: "comm-512-3",
    timestamp: "2026-09-03 09:20 WIB",
    itemName: "Sisa Daun & Sampah Organik",
    category: "Organik / Sisa Makanan",
    weightKg: 3.4,
    points: 45,
    co2eKg: 3.9,
    facility: "TPS3R Kebayoran Baru",
    householdId: "HH-KBY-0512",
    synced: true,
    encryptedHash: "comm-hash-512-3",
  },

  // HH-PLG-0603 — Garda Pilah Pulogadung
  {
    id: "comm-603-1",
    timestamp: "2026-09-12 09:40 WIB",
    itemName: "Kardus Kemasan & Koran Lama",
    category: "Kertas & Karton",
    weightKg: 3.2,
    points: 55,
    co2eKg: 3.7,
    facility: "Bank Sampah Pulogadung",
    householdId: "HH-PLG-0603",
    synced: true,
    encryptedHash: "comm-hash-603-1",
  },
  {
    id: "comm-603-2",
    timestamp: "2026-09-09 13:15 WIB",
    itemName: "Botol Plastik Air Mineral",
    category: "Plastik (PET/HDPE)",
    weightKg: 2.1,
    points: 50,
    co2eKg: 3.1,
    facility: "Bank Sampah Pulogadung",
    householdId: "HH-PLG-0603",
    synced: true,
    encryptedHash: "comm-hash-603-2",
  },
  {
    id: "comm-603-3",
    timestamp: "2026-09-04 08:10 WIB",
    itemName: "Sisa Sayur & Buah Rumah Tangga",
    category: "Organik / Sisa Makanan",
    weightKg: 2.5,
    points: 40,
    co2eKg: 2.8,
    facility: "TPS3R Pulogadung",
    householdId: "HH-PLG-0603",
    synced: true,
    encryptedHash: "comm-hash-603-3",
  },
];

export interface PersonalizedBadge {
  id: string;
  label: string;
  description: string;
  tier: "LEGENDARY" | "GOLD" | "SPECIALIST" | "MILESTONE";
  toneClass: string;
  iconKey:
    | "crown"
    | "trophy"
    | "shield"
    | "leaf"
    | "flame"
    | "recycle"
    | "layers"
    | "zap"
    | "alert"
    | "sparkles"
    | "star";
}

interface CategoryBreakdown {
  organikKg: number;
  plastikKg: number;
  kertasKg: number;
  logamKacaKg: number;
  b3Count: number;
  b3Kg: number;
}

export interface AggregatedContributor {
  householdId: string;
  alias: string;
  district: string;
  rwLabel: string;
  isCurrentUser: boolean;
  totalPoints: number;
  totalWeightKg: number;
  totalCo2eKg: number;
  entriesCount: number;
  activeCategoriesCount: number;
  primaryFacility: string;
  lastTimestamp: string;
  breakdown: CategoryBreakdown;
  logs: WasteLogEntry[];
  rank: number;
  personalizedBadges: PersonalizedBadge[];
}

function normalizeCategory(category: string): Exclude<CategoryFilter, "ALL"> {
  const c = category.toLowerCase();
  if (c.includes("organik") || c.includes("makanan") || c.includes("maggot") || c.includes("daun")) {
    return "ORGANIK";
  }
  if (c.includes("plastik") || c.includes("pet") || c.includes("hdpe")) {
    return "PLASTIK";
  }
  if (c.includes("kertas") || c.includes("karton") || c.includes("kardus")) {
    return "KERTAS";
  }
  if (c.includes("logam") || c.includes("kaca") || c.includes("aluminium") || c.includes("besi")) {
    return "LOGAM_KACA";
  }
  return "B3";
}

function computePersonalizedBadges(
  rank: number,
  totalCo2eKg: number,
  entriesCount: number,
  activeCategoriesCount: number,
  breakdown: CategoryBreakdown
): PersonalizedBadge[] {
  const badges: PersonalizedBadge[] = [];

  if (rank === 1) {
    badges.push({
      id: "rank-1",
      label: "Juara #1 Sirkular DKI",
      description: "Peringkat #1 kontribusi ekonomi sirkular agregat pada kategori aktif.",
      tier: "LEGENDARY",
      toneClass: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40",
      iconKey: "crown",
    });
  } else if (rank <= 3) {
    badges.push({
      id: "top-3",
      label: "Podium Top 3 Leader",
      description: "Masuk jajaran 3 besar kontributor tertinggi berbasis log setoran terverifikasi.",
      tier: "GOLD",
      toneClass: "bg-yellow-500/15 text-yellow-700 dark:text-yellow-300 border-yellow-500/35",
      iconKey: "trophy",
    });
  }

  if (totalCo2eKg >= 30) {
    badges.push({
      id: "carbon-elite",
      label: "Pelindung Karbon 30kg+",
      description: `Berhasil mencegah ${totalCo2eKg.toFixed(1)} kg CO₂e emisi gas rumah kaca.`,
      tier: "GOLD",
      toneClass: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35",
      iconKey: "shield",
    });
  } else if (totalCo2eKg >= 20) {
    badges.push({
      id: "carbon-guardian",
      label: "Penjaga Karbon 20kg+",
      description: `Mencapai ${totalCo2eKg.toFixed(1)} kg CO₂e penghindaran emisi karbon.`,
      tier: "MILESTONE",
      toneClass: "bg-teal-500/15 text-teal-700 dark:text-teal-300 border-teal-500/35",
      iconKey: "leaf",
    });
  }

  if (breakdown.organikKg >= 8) {
    badges.push({
      id: "bsf-master",
      label: "Master Biokonversi BSF",
      description: `Menyalurkan ${breakdown.organikKg.toFixed(1)} kg sampah organik untuk pakan maggot BSF & kompos.`,
      tier: "SPECIALIST",
      toneClass: "bg-lime-500/15 text-lime-700 dark:text-lime-300 border-lime-500/35",
      iconKey: "flame",
    });
  }

  if (breakdown.plastikKg >= 3.5) {
    badges.push({
      id: "plastic-collector",
      label: "Kolektor Plastik rPET",
      description: `Memilah ${breakdown.plastikKg.toFixed(1)} kg plastik PET/HDPE bernilai sirkular tinggi.`,
      tier: "SPECIALIST",
      toneClass: "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/35",
      iconKey: "recycle",
    });
  }

  if (breakdown.kertasKg >= 5) {
    badges.push({
      id: "paper-guardian",
      label: "Penjaga Hutan & Karton",
      description: `Menyelamatkan ${breakdown.kertasKg.toFixed(1)} kg kertas & kardus bebas kontaminasi.`,
      tier: "SPECIALIST",
      toneClass: "bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/35",
      iconKey: "layers",
    });
  }

  if (breakdown.logamKacaKg >= 3) {
    badges.push({
      id: "metal-hunter",
      label: "Pemburu Logam & Kaca",
      description: `Mengumpulkan ${breakdown.logamKacaKg.toFixed(1)} kg material logam & kaca siap lebur.`,
      tier: "SPECIALIST",
      toneClass: "bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-500/35",
      iconKey: "zap",
    });
  }

  if (breakdown.b3Count >= 1) {
    badges.push({
      id: "b3-sentinel",
      label: "Garda Aman Limbah B3",
      description: "Mengamankan limbah B3 rumah tangga agar tidak mencemari tanah & air.",
      tier: "SPECIALIST",
      toneClass: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/35",
      iconKey: "alert",
    });
  }

  if (activeCategoriesCount >= 3) {
    badges.push({
      id: "multi-stream",
      label: "Pilah Multi-Aliran",
      description: `Aktif memilah ${activeCategoriesCount} kategori material berbeda secara konsisten.`,
      tier: "MILESTONE",
      toneClass: "bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-500/35",
      iconKey: "sparkles",
    });
  }

  if (entriesCount >= 6) {
    badges.push({
      id: "consistency-star",
      label: "Kontributor Konsisten",
      description: `Mencatat ${entriesCount} kali setoran terverifikasi dengan jejak audit E2EE.`,
      tier: "MILESTONE",
      toneClass: "bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-500/35",
      iconKey: "star",
    });
  }

  return badges;
}

function renderBadgeIcon(iconKey: PersonalizedBadge["iconKey"], className = "w-3.5 h-3.5") {
  switch (iconKey) {
    case "crown":
      return <Crown className={className} />;
    case "trophy":
      return <Trophy className={className} />;
    case "shield":
      return <ShieldCheck className={className} />;
    case "leaf":
      return <Leaf className={className} />;
    case "flame":
      return <Flame className={className} />;
    case "recycle":
      return <Recycle className={className} />;
    case "layers":
      return <Layers className={className} />;
    case "zap":
      return <Zap className={className} />;
    case "alert":
      return <ShieldAlert className={className} />;
    case "sparkles":
      return <Sparkles className={className} />;
    default:
      return <Star className={className} />;
  }
}

interface AwardingLeaderboardProps {
  wasteLogs: WasteLogEntry[];
  isDarkMode: boolean;
}

export const AwardingLeaderboard: React.FC<AwardingLeaderboardProps> = ({
  wasteLogs,
  isDarkMode,
}) => {
  const [sortMetric, setSortMetric] = useState<SortMetric>("points");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedHouseholdId, setExpandedHouseholdId] = useState<string | null>("HH-CLD-0402");

  // Merge user's live wasteLogs with community household logs (deduplicated by log ID)
  const combinedLogs = useMemo(() => {
    const seen = new Set<string>();
    const merged: WasteLogEntry[] = [];
    for (const log of [...wasteLogs, ...COMMUNITY_WASTE_LOGS]) {
      if (!seen.has(log.id)) {
        seen.add(log.id);
        merged.push(log);
      }
    }
    return merged;
  }, [wasteLogs]);

  // Aggregate logs dynamically by householdId
  const rankedContributors = useMemo<AggregatedContributor[]>(() => {
    const filteredLogs =
      categoryFilter === "ALL"
        ? combinedLogs
        : combinedLogs.filter((log) => normalizeCategory(log.category) === categoryFilter);

    const grouped = new Map<string, WasteLogEntry[]>();
    for (const log of filteredLogs) {
      const hhId = log.householdId || "HH-CLD-0402";
      const bucket = grouped.get(hhId);
      if (bucket) {
        bucket.push(log);
      } else {
        grouped.set(hhId, [log]);
      }
    }

    const aggregatedRaw = Array.from(grouped.entries()).map(([householdId, logs]) => {
      const profile = HOUSEHOLD_PROFILES[householdId] ?? {
        alias: `Warga Sirkular ${householdId}`,
        district: "DKI Jakarta",
        rwLabel: "Komunitas Terverifikasi",
        isCurrentUser: householdId === "HH-CLD-0402",
      };

      const breakdown: CategoryBreakdown = {
        organikKg: 0,
        plastikKg: 0,
        kertasKg: 0,
        logamKacaKg: 0,
        b3Count: 0,
        b3Kg: 0,
      };

      let totalPoints = 0;
      let totalWeightKg = 0;
      let totalCo2eKg = 0;
      const facilityCounts = new Map<string, number>();
      const activeCatSet = new Set<Exclude<CategoryFilter, "ALL">>();

      for (const entry of logs) {
        totalPoints += entry.points || 0;
        totalWeightKg += entry.weightKg || 0;
        totalCo2eKg += entry.co2eKg || 0;

        const normCat = normalizeCategory(entry.category);
        activeCatSet.add(normCat);
        if (normCat === "ORGANIK") breakdown.organikKg += entry.weightKg || 0;
        else if (normCat === "PLASTIK") breakdown.plastikKg += entry.weightKg || 0;
        else if (normCat === "KERTAS") breakdown.kertasKg += entry.weightKg || 0;
        else if (normCat === "LOGAM_KACA") breakdown.logamKacaKg += entry.weightKg || 0;
        else {
          breakdown.b3Count += 1;
          breakdown.b3Kg += entry.weightKg || 0;
        }

        const fac = entry.facility || "Bank Sampah DKI";
        facilityCounts.set(fac, (facilityCounts.get(fac) || 0) + 1);
      }

      let primaryFacility = "TPS3R DKI Jakarta";
      let maxFacCount = -1;
      facilityCounts.forEach((count, fac) => {
        if (count > maxFacCount) {
          maxFacCount = count;
          primaryFacility = fac;
        }
      });

      const sortedLogs = [...logs].sort((a, b) => b.timestamp.localeCompare(a.timestamp));

      return {
        householdId,
        alias: profile.alias,
        district: profile.district,
        rwLabel: profile.rwLabel,
        isCurrentUser: Boolean(profile.isCurrentUser),
        totalPoints,
        totalWeightKg: Math.round(totalWeightKg * 100) / 100,
        totalCo2eKg: Math.round(totalCo2eKg * 100) / 100,
        entriesCount: logs.length,
        activeCategoriesCount: activeCatSet.size,
        primaryFacility,
        lastTimestamp: sortedLogs[0]?.timestamp || "-",
        breakdown,
        logs: sortedLogs,
      };
    });

    // Sort descending by selected metric, tie-break by points then weight
    aggregatedRaw.sort((a, b) => {
      const diff = b[sortMetric] - a[sortMetric];
      if (diff !== 0) return diff;
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      return b.totalWeightKg - a.totalWeightKg;
    });

    return aggregatedRaw.map((item, idx) => {
      const rank = idx + 1;
      const personalizedBadges = computePersonalizedBadges(
        rank,
        item.totalCo2eKg,
        item.entriesCount,
        item.activeCategoriesCount,
        item.breakdown
      );
      return {
        ...item,
        rank,
        personalizedBadges,
      };
    });
  }, [combinedLogs, categoryFilter, sortMetric]);

  const visibleContributors = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return rankedContributors;
    return rankedContributors.filter(
      (c) =>
        c.alias.toLowerCase().includes(q) ||
        c.householdId.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q) ||
        c.primaryFacility.toLowerCase().includes(q)
    );
  }, [rankedContributors, searchQuery]);

  const communitySummary = useMemo(() => {
    const totalPts = rankedContributors.reduce((s, c) => s + c.totalPoints, 0);
    const totalKg = rankedContributors.reduce((s, c) => s + c.totalWeightKg, 0);
    const totalCo2 = rankedContributors.reduce((s, c) => s + c.totalCo2eKg, 0);
    const totalBadgesAwarded = rankedContributors.reduce(
      (s, c) => s + c.personalizedBadges.length,
      0
    );
    return {
      contributorsCount: rankedContributors.length,
      totalPts,
      totalKg: Math.round(totalKg * 10) / 10,
      totalCo2: Math.round(totalCo2 * 10) / 10,
      totalBadgesAwarded,
    };
  }, [rankedContributors]);

  const currentUserEntry = rankedContributors.find((c) => c.isCurrentUser);
  const nextHigherEntry = currentUserEntry
    ? rankedContributors.find((c) => c.rank === currentUserEntry.rank - 1)
    : undefined;

  // Personalized "Next Badge Target" recommendation for current user
  const nextBadgeGoal = useMemo(() => {
    if (!currentUserEntry) return null;
    const earnedIds = new Set(currentUserEntry.personalizedBadges.map((b) => b.id));
    if (!earnedIds.has("carbon-elite")) {
      const remaining = Math.max(0, 30 - currentUserEntry.totalCo2eKg);
      return {
        title: "Pelindung Karbon 30kg+",
        remainingText: `Tambah ${remaining.toFixed(1)} kg CO₂e lagi`,
        progressPercent: Math.min(100, Math.round((currentUserEntry.totalCo2eKg / 30) * 100)),
      };
    }
    if (!earnedIds.has("plastic-collector")) {
      const remaining = Math.max(0, 3.5 - currentUserEntry.breakdown.plastikKg);
      return {
        title: "Kolektor Plastik rPET",
        remainingText: `Pilah ${remaining.toFixed(1)} kg plastik lagi`,
        progressPercent: Math.min(100, Math.round((currentUserEntry.breakdown.plastikKg / 3.5) * 100)),
      };
    }
    if (!earnedIds.has("metal-hunter")) {
      const remaining = Math.max(0, 3 - currentUserEntry.breakdown.logamKacaKg);
      return {
        title: "Pemburu Logam & Kaca",
        remainingText: `Setor ${remaining.toFixed(1)} kg logam/kaca lagi`,
        progressPercent: Math.min(100, Math.round((currentUserEntry.breakdown.logamKacaKg / 3) * 100)),
      };
    }
    return {
      title: "Juara #1 Sirkular DKI",
      remainingText:
        currentUserEntry.rank === 1
          ? "Anda memimpin klasemen teratas!"
          : `Kejar ${Math.max(1, (nextHigherEntry?.totalPoints || 0) - currentUserEntry.totalPoints)} pts untuk naik peringkat`,
      progressPercent: currentUserEntry.rank === 1 ? 100 : 88,
    };
  }, [currentUserEntry, nextHigherEntry]);

  const podiumTopThree = rankedContributors.slice(0, 3);

  const surfaceClass = isDarkMode
    ? "bg-slate-900 border-slate-800 text-slate-100"
    : "bg-white border-slate-200 text-slate-800";

  const mutedSurfaceClass = isDarkMode
    ? "bg-slate-800/60 border-slate-700/80"
    : "bg-slate-50 border-slate-200/80";

  return (
    <section
      id="awarding-leaderboard-section"
      className={`rounded-2xl border p-5 sm:p-6 space-y-6 ${surfaceClass}`}
    >
      {/* Header & Aggregate KPI Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Leaderboard Kontributor Ekonomi Sirkular
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
            Peringkat agregat real-time dari log setoran terverifikasi (<span className="font-mono">wasteLogs</span>), lengkap dengan lencana personalisasi otomatis bagi kontributor berprestasi tinggi.
          </p>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
          <div className={`px-3.5 py-2.5 rounded-xl border ${mutedSurfaceClass}`}>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Kontributor</span>
            <span className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {communitySummary.contributorsCount} KK
            </span>
          </div>
          <div className={`px-3.5 py-2.5 rounded-xl border ${mutedSurfaceClass}`}>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Total Terpilah</span>
            <span className="text-base font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
              {communitySummary.totalKg} kg
            </span>
          </div>
          <div className={`px-3.5 py-2.5 rounded-xl border ${mutedSurfaceClass}`}>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Emisi Dicegah</span>
            <span className="text-base font-bold font-mono tabular-nums text-teal-600 dark:text-teal-400">
              {communitySummary.totalCo2} kg CO₂e
            </span>
          </div>
          <div className={`px-3.5 py-2.5 rounded-xl border ${mutedSurfaceClass}`}>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block">Lencana Aktif</span>
            <span className="text-base font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">
              {communitySummary.totalBadgesAwarded}
            </span>
          </div>
        </div>
      </div>

      {/* Current User Personalized Rank & Next Badge Banner */}
      {currentUserEntry && nextBadgeGoal && (
        <div
          className={`rounded-xl border p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
            isDarkMode
              ? "bg-emerald-950/25 border-emerald-500/30"
              : "bg-emerald-50/70 border-emerald-200"
          }`}
        >
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white font-mono tabular-nums font-bold flex items-center justify-center text-base shrink-0">
              #{currentUserEntry.rank}
            </div>
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-slate-900 dark:text-slate-100">
                <span>Posisi Anda: {currentUserEntry.alias}</span>
                <span className="text-slate-400 font-normal">·</span>
                <span className="font-mono text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {currentUserEntry.totalPoints} Pts · {currentUserEntry.totalWeightKg} kg ·{" "}
                  {currentUserEntry.entriesCount} Setoran
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                {currentUserEntry.rank === 1 ? (
                  <span>Anda memimpin klasemen teratas kontributor sirkular DKI Jakarta.</span>
                ) : (
                  <span>
                    Selisih{" "}
                    <strong className="font-mono tabular-nums text-emerald-700 dark:text-emerald-300">
                      {Math.max(1, (nextHigherEntry?.totalPoints || 0) - currentUserEntry.totalPoints)}{" "}
                      Pts
                    </strong>{" "}
                    untuk melampaui peringkat #{currentUserEntry.rank - 1} (
                    {nextHigherEntry?.alias}).
                  </span>
                )}
              </p>
            </div>
          </div>

          <div className="min-w-[230px] space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1">
                <Target className="w-3.5 h-3.5 text-emerald-500" />
                <span>Target: {nextBadgeGoal.title}</span>
              </span>
              <span className="font-mono tabular-nums text-emerald-600 dark:text-emerald-400 font-semibold">
                {nextBadgeGoal.progressPercent}%
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${nextBadgeGoal.progressPercent}%` }}
              />
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              {nextBadgeGoal.remainingText}
            </div>
          </div>
        </div>
      )}

      {/* Top 3 High-Achievers Podium */}
      {podiumTopThree.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Podium 3 Kontributor Tertinggi & Lencana Personalisasi
            </h3>
            <span className="text-[11px] text-slate-400 font-mono">
              Dihitung langsung dari agregasi wasteLogs
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {podiumTopThree.map((entry) => {
              const isGold = entry.rank === 1;
              const isSilver = entry.rank === 2;
              const rankTone = isGold
                ? "border-amber-400/60 bg-amber-50/40 dark:bg-amber-950/15"
                : isSilver
                ? "border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40"
                : "border-orange-300/60 dark:border-orange-700/50 bg-orange-50/30 dark:bg-orange-950/10";

              const rankBadgeTone = isGold
                ? "bg-amber-500 text-white"
                : isSilver
                ? "bg-slate-600 text-white"
                : "bg-orange-600 text-white";

              return (
                <div
                  key={entry.householdId}
                  className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition-colors ${rankTone}`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-8 h-8 rounded-lg font-mono font-bold text-xs flex items-center justify-center shrink-0 ${rankBadgeTone}`}
                        >
                          #{entry.rank}
                        </span>
                        <div>
                          <div className="text-sm font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                            <span>{entry.alias}</span>
                            {entry.isCurrentUser && (
                              <UserCheck className="w-3.5 h-3.5 text-emerald-500" />
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {entry.householdId} · {entry.rwLabel}
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div className="text-base font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">
                          {entry.totalPoints}
                        </div>
                        <div className="text-[10px] text-slate-400">Poin Sirkular</div>
                      </div>
                    </div>

                    {/* Personalized Badges for Podium Winner */}
                    <div className="flex flex-wrap gap-1.5">
                      {entry.personalizedBadges.slice(0, 3).map((badge) => (
                        <span
                          key={badge.id}
                          title={badge.description}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold ${badge.toneClass}`}
                        >
                          {renderBadgeIcon(badge.iconKey, "w-3 h-3")}
                          <span>{badge.label}</span>
                        </span>
                      ))}
                      {entry.personalizedBadges.length > 3 && (
                        <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 px-1.5 py-0.5">
                          +{entry.personalizedBadges.length - 3} lencana
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-slate-200/80 dark:border-slate-700/70 grid grid-cols-3 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-400 block">Berat</span>
                      <span className="font-mono font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                        {entry.totalWeightKg} kg
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">CO₂e Dicegah</span>
                      <span className="font-mono font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                        {entry.totalCo2eKg} kg
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-400 block">Setoran</span>
                      <span className="font-mono font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                        {entry.entriesCount}x
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filter, Sort & Search Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1">
        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mr-1">
            <Filter className="w-3.5 h-3.5" />
            <span>Aliran:</span>
          </span>
          {(
            [
              { id: "ALL", label: "Semua" },
              { id: "ORGANIK", label: "Organik" },
              { id: "PLASTIK", label: "Plastik" },
              { id: "KERTAS", label: "Kertas" },
              { id: "LOGAM_KACA", label: "Logam & Kaca" },
              { id: "B3", label: "B3" },
            ] as const
          ).map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                categoryFilter === cat.id
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Sort Metric + Search */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden text-xs">
            {(
              [
                { id: "points", label: "Poin", icon: Coins },
                { id: "weightKg", label: "Berat", icon: Scale },
                { id: "co2eKg", label: "CO₂e", icon: Leaf },
                { id: "entriesCount", label: "Setoran", icon: Award },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = sortMetric === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => setSortMetric(opt.id)}
                  className={`px-2.5 py-1.5 font-semibold flex items-center gap-1 transition cursor-pointer ${
                    active
                      ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                      : "bg-transparent text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>

          <div className="relative flex-1 sm:flex-initial min-w-[190px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari warga / ID / fasilitas..."
              aria-label="Cari kontributor leaderboard"
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
          </div>
        </div>
      </div>

      {/* Ranked Leaderboard Table / Accordion List */}
      {visibleContributors.length === 0 ? (
        <div className={`rounded-xl border p-8 text-center space-y-1.5 ${mutedSurfaceClass}`}>
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Tidak ada kontributor yang cocok dengan filter aktif
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Coba pilih kategori aliran "Semua" atau hapus kata kunci pencarian.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden divide-y divide-slate-200 dark:divide-slate-800">
          {/* Desktop Table Header */}
          <div className="hidden lg:grid lg:grid-cols-12 gap-3 px-4 py-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60">
            <div className="col-span-1">Rank</div>
            <div className="col-span-3">Kontributor & Lokasi</div>
            <div className="col-span-4">Lencana Personalisasi</div>
            <div className="col-span-1 text-right">Berat</div>
            <div className="col-span-1 text-right">CO₂e</div>
            <div className="col-span-2 text-right">Skor Sirkular</div>
          </div>

          {visibleContributors.map((contributor) => {
            const isExpanded = expandedHouseholdId === contributor.householdId;
            const totalKgForBar = Math.max(contributor.totalWeightKg, 0.01);

            return (
              <div
                key={contributor.householdId}
                className={`transition-colors ${
                  contributor.isCurrentUser
                    ? isDarkMode
                      ? "bg-emerald-950/20"
                      : "bg-emerald-50/50"
                    : "hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                }`}
              >
                <button
                  type="button"
                  onClick={() =>
                    setExpandedHouseholdId(isExpanded ? null : contributor.householdId)
                  }
                  className="w-full text-left px-4 py-3.5 grid grid-cols-1 lg:grid-cols-12 gap-3 items-center cursor-pointer"
                >
                  {/* Rank */}
                  <div className="lg:col-span-1 flex items-center justify-between lg:justify-start gap-2">
                    <span
                      className={`inline-flex items-center justify-center w-8 h-8 rounded-lg font-mono font-bold text-xs ${
                        contributor.rank === 1
                          ? "bg-amber-500 text-white"
                          : contributor.rank === 2
                          ? "bg-slate-600 text-white"
                          : contributor.rank === 3
                          ? "bg-orange-600 text-white"
                          : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      #{contributor.rank}
                    </span>
                    <span className="lg:hidden font-mono font-bold text-sm text-amber-600 dark:text-amber-400">
                      {contributor.totalPoints} Pts
                    </span>
                  </div>

                  {/* Contributor & District */}
                  <div className="lg:col-span-3 min-w-0">
                    <div className="flex items-center gap-1.5 font-bold text-sm text-slate-900 dark:text-slate-100 truncate">
                      <span className="truncate">{contributor.alias}</span>
                      {contributor.isCurrentUser && (
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-600 text-white shrink-0">
                          Anda
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                      {contributor.householdId} · {contributor.district}
                    </div>
                  </div>

                  {/* Personalized Badges */}
                  <div className="lg:col-span-4 flex flex-wrap items-center gap-1.5">
                    {contributor.personalizedBadges.length === 0 ? (
                      <span className="text-[11px] text-slate-400 italic">
                        Pegiat Sirkular Pemula ({contributor.entriesCount} setoran)
                      </span>
                    ) : (
                      <>
                        {contributor.personalizedBadges.slice(0, 2).map((badge) => (
                          <span
                            key={badge.id}
                            title={badge.description}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-semibold ${badge.toneClass}`}
                          >
                            {renderBadgeIcon(badge.iconKey, "w-3 h-3")}
                            <span>{badge.label}</span>
                          </span>
                        ))}
                        {contributor.personalizedBadges.length > 2 && (
                          <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                            +{contributor.personalizedBadges.length - 2} lainnya
                          </span>
                        )}
                      </>
                    )}
                  </div>

                  {/* Weight */}
                  <div className="lg:col-span-1 flex lg:block justify-between text-xs lg:text-right">
                    <span className="lg:hidden text-slate-400">Berat Terpilah</span>
                    <span className="font-mono font-semibold tabular-nums text-slate-800 dark:text-slate-200">
                      {contributor.totalWeightKg} kg
                    </span>
                  </div>

                  {/* CO2e */}
                  <div className="lg:col-span-1 flex lg:block justify-between text-xs lg:text-right">
                    <span className="lg:hidden text-slate-400">Emisi Dicegah</span>
                    <span className="font-mono font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
                      {contributor.totalCo2eKg} kg
                    </span>
                  </div>

                  {/* Points & Expand Toggle */}
                  <div className="lg:col-span-2 flex items-center justify-between lg:justify-end gap-3">
                    <div className="text-left lg:text-right">
                      <div className="hidden lg:block font-mono font-bold tabular-nums text-sm text-amber-600 dark:text-amber-400">
                        {contributor.totalPoints} Pts
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                        {contributor.entriesCount} setoran · {contributor.activeCategoriesCount} kategori
                      </div>
                    </div>
                    <span className="text-slate-400 shrink-0">
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4" />
                      ) : (
                        <ChevronDown className="w-4 h-4" />
                      )}
                    </span>
                  </div>
                </button>

                {/* Expanded Personalized Breakdown & Verified Log Drawer */}
                {isExpanded && (
                  <div
                    className={`px-4 pb-4 pt-2 border-t border-slate-200/80 dark:border-slate-800 space-y-4 ${
                      isDarkMode ? "bg-slate-950/40" : "bg-slate-50/70"
                    }`}
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {/* All Personalized Badges Earned */}
                      <div className="space-y-2">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                          <Medal className="w-3.5 h-3.5 text-amber-500" />
                          <span>
                            Lencana Personalisasi Diraih ({contributor.personalizedBadges.length})
                          </span>
                        </div>

                        {contributor.personalizedBadges.length === 0 ? (
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Teruskan setoran terpilah untuk membuka lencana kategori dan karbon pertama.
                          </p>
                        ) : (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {contributor.personalizedBadges.map((badge) => (
                              <div
                                key={badge.id}
                                className={`p-2.5 rounded-lg border text-xs space-y-0.5 ${badge.toneClass}`}
                              >
                                <div className="font-bold flex items-center gap-1.5">
                                  {renderBadgeIcon(badge.iconKey, "w-3.5 h-3.5")}
                                  <span>{badge.label}</span>
                                </div>
                                <p className="text-[11px] opacity-85 leading-snug">
                                  {badge.description}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Material Composition & Recent Logs */}
                      <div className="space-y-3">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              Komposisi Material Terpilah
                            </span>
                            <span className="text-slate-500 dark:text-slate-400">
                              Fasilitas utama: <strong>{contributor.primaryFacility}</strong>
                            </span>
                          </div>

                          {/* Stacked Horizontal Distribution Bar */}
                          <div className="w-full h-2.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden flex">
                            <div
                              style={{
                                width: `${(contributor.breakdown.organikKg / totalKgForBar) * 100}%`,
                              }}
                              className="bg-lime-500"
                              title={`Organik: ${contributor.breakdown.organikKg.toFixed(1)} kg`}
                            />
                            <div
                              style={{
                                width: `${(contributor.breakdown.plastikKg / totalKgForBar) * 100}%`,
                              }}
                              className="bg-cyan-500"
                              title={`Plastik: ${contributor.breakdown.plastikKg.toFixed(1)} kg`}
                            />
                            <div
                              style={{
                                width: `${(contributor.breakdown.kertasKg / totalKgForBar) * 100}%`,
                              }}
                              className="bg-amber-500"
                              title={`Kertas: ${contributor.breakdown.kertasKg.toFixed(1)} kg`}
                            />
                            <div
                              style={{
                                width: `${(contributor.breakdown.logamKacaKg / totalKgForBar) * 100}%`,
                              }}
                              className="bg-violet-500"
                              title={`Logam & Kaca: ${contributor.breakdown.logamKacaKg.toFixed(1)} kg`}
                            />
                            <div
                              style={{
                                width: `${(contributor.breakdown.b3Kg / totalKgForBar) * 100}%`,
                              }}
                              className="bg-rose-500"
                              title={`B3: ${contributor.breakdown.b3Kg.toFixed(1)} kg`}
                            />
                          </div>

                          <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300">
                            <span className="flex items-center gap-1">
                              <span className="w-2 h-2 rounded-full bg-lime-500" />
                              Organik {contributor.breakdown.organikKg.toFixed(1)} kg
                            </span>
                            <span className="flex items-center gap-1">
                              <span className="w-2 h-2 rounded-full bg-cyan-500" />
                              Plastik {contributor.breakdown.plastikKg.toFixed(1)} kg
                            </span>
                            <span className="flex items-center gap-1">
                              <span className="w-2 h-2 rounded-full bg-amber-500" />
                              Kertas {contributor.breakdown.kertasKg.toFixed(1)} kg
                            </span>
                            <span className="flex items-center gap-1">
                              <span className="w-2 h-2 rounded-full bg-violet-500" />
                              Logam/Kaca {contributor.breakdown.logamKacaKg.toFixed(1)} kg
                            </span>
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            Riwayat Setoran Terbaru ({Math.min(3, contributor.logs.length)} dari{" "}
                            {contributor.logs.length})
                          </div>
                          <div className="space-y-1">
                            {contributor.logs.slice(0, 3).map((log) => (
                              <div
                                key={log.id}
                                className="flex items-center justify-between gap-2 text-xs py-1 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800"
                              >
                                <div className="min-w-0">
                                  <span className="font-medium text-slate-800 dark:text-slate-200 truncate block">
                                    {log.itemName}
                                  </span>
                                  <span className="text-[10px] text-slate-400">
                                    {log.category} · {log.timestamp}
                                  </span>
                                </div>
                                <div className="text-right font-mono tabular-nums shrink-0">
                                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold block">
                                    +{log.points} Pts
                                  </span>
                                  <span className="text-[10px] text-slate-400">
                                    {log.weightKg} kg
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};
