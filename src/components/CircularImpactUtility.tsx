/**
 * Circular Impact Utility Component
 * Interactive processed waste input workbench calculating projected carbon offset
 * and estimated economic value using current DKI Jakarta market rates.
 * Fahira Shanin Nadifa | Greeneration Circle 2026 | DKI Jakarta
 */

import React, { useState, useMemo } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from "recharts";
import {
  Leaf,
  Coins,
  Scale,
  Recycle,
  Search,
  Plus,
  Minus,
  RotateCcw,
  Copy,
  Check,
  TreeDeciduous,
  Zap,
  Car,
  Droplets,
  CheckCircle2,
  Trash2,
  Building2,
  FileText,
  Download,
  X,
} from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { WasteLogEntry } from "../types";

export type WasteMaterialGroup = "LOGAM" | "PLASTIK" | "KERTAS" | "KHUSUS_ORGANIK";
export type MarketChannelId = "bsu" | "lapak" | "industri";
export type ProjectionHorizonId = "single" | "monthly" | "annual";

export interface JakartaWasteCommodity {
  id: string;
  name: string;
  subLabel: string;
  group: WasteMaterialGroup;
  unit: "kg" | "liter";
  jakartaBasePriceIdr: number; // Standard BSU DKI Jakarta rate
  carbonOffsetPerUnitKg: number; // IPCC / JCAP kg CO2e avoided per unit
  waterSavedLitersPerUnit: number;
  pointsPerUnit: number;
  endProduct: string;
  isCustom?: boolean;
}

interface CircularImpactUtilityProps {
  isDarkMode: boolean;
  onAddWasteLog?: (log: WasteLogEntry) => void;
}

const JAKARTA_MARKET_CHANNELS: Record<
  MarketChannelId,
  { label: string; shortLabel: string; multiplier: number; description: string }
> = {
  bsu: {
    label: "Bank Sampah Unit (BSU RW)",
    shortLabel: "BSU RW (1.0×)",
    multiplier: 1.0,
    description: "Harga beli standar tabungan warga tingkat RT/RW DKI Jakarta",
  },
  lapak: {
    label: "Lapak Induk / Pengepul",
    shortLabel: "Lapak Induk (1.18×)",
    multiplier: 1.18,
    description: "Tarif pengumpulan terpilah volume menengah (≥25 kg)",
  },
  industri: {
    label: "Off-Taker Industri / Smelter",
    shortLabel: "Off-Taker Industri (1.32×)",
    multiplier: 1.32,
    description: "Penyaluran langsung ke pabrik daur ulang, peleburan & RDF",
  },
};

const PROJECTION_HORIZONS: Record<
  ProjectionHorizonId,
  { label: string; factor: number; periodText: string }
> = {
  single: {
    label: "Batch Aktual (1×)",
    factor: 1,
    periodText: "per setoran",
  },
  monthly: {
    label: "Rutin Mingguan (×4/Bln)",
    factor: 4,
    periodText: "per bulan",
  },
  annual: {
    label: "Proyeksi Tahunan (×12/Thn)",
    factor: 12,
    periodText: "per tahun",
  },
};

const INITIAL_JAKARTA_COMMODITIES: JakartaWasteCommodity[] = [
  // Logam / Metal
  {
    id: "logam-aluminium",
    name: "Aluminium Rongsok & Panci",
    subLabel: "Logam Non-Ferro",
    group: "LOGAM",
    unit: "kg",
    jakartaBasePriceIdr: 18000,
    carbonOffsetPerUnitKg: 9.1,
    waterSavedLitersPerUnit: 40,
    pointsPerUnit: 120,
    endProduct: "Ingot aluminium peleburan sekunder",
  },
  {
    id: "logam-kaleng",
    name: "Kaleng Minuman & Tinplate",
    subLabel: "Logam Kemasan",
    group: "LOGAM",
    unit: "kg",
    jakartaBasePriceIdr: 14000,
    carbonOffsetPerUnitKg: 4.8,
    waterSavedLitersPerUnit: 32,
    pointsPerUnit: 95,
    endProduct: "Can-to-can & baja pelat ringan",
  },
  {
    id: "logam-besi",
    name: "Besi Tua Padat & Per Besi",
    subLabel: "Logam Ferro",
    group: "LOGAM",
    unit: "kg",
    jakartaBasePriceIdr: 5500,
    carbonOffsetPerUnitKg: 3.2,
    waterSavedLitersPerUnit: 22,
    pointsPerUnit: 60,
    endProduct: "Besi beton & profil baja konstruksi",
  },
  {
    id: "logam-seng",
    name: "Seng Gelombang & Plat Tipis",
    subLabel: "Logam Ringan",
    group: "LOGAM",
    unit: "kg",
    jakartaBasePriceIdr: 3500,
    carbonOffsetPerUnitKg: 2.3,
    waterSavedLitersPerUnit: 16,
    pointsPerUnit: 40,
    endProduct: "Baja tulangan cor tanur tinggi",
  },
  {
    id: "logam-tembaga",
    name: "Tembaga Kupasan Kabel",
    subLabel: "Logam Premium",
    group: "LOGAM",
    unit: "kg",
    jakartaBasePriceIdr: 95000,
    carbonOffsetPerUnitKg: 6.5,
    waterSavedLitersPerUnit: 45,
    pointsPerUnit: 220,
    endProduct: "Konduktor kabel & komponen listrik",
  },
  // Plastik / Plastic
  {
    id: "plastik-pet",
    name: "Botol PET Bening (Bodong A)",
    subLabel: "Polimer PET #1",
    group: "PLASTIK",
    unit: "kg",
    jakartaBasePriceIdr: 5200,
    carbonOffsetPerUnitKg: 2.8,
    waterSavedLitersPerUnit: 18,
    pointsPerUnit: 65,
    endProduct: "Benang rPET tekstil & botol food-grade",
  },
  {
    id: "plastik-tutup-galon",
    name: "Tutup Galon Air Mineral",
    subLabel: "Polimer LDPE Murni #4",
    group: "PLASTIK",
    unit: "kg",
    jakartaBasePriceIdr: 5000,
    carbonOffsetPerUnitKg: 2.6,
    waterSavedLitersPerUnit: 16,
    pointsPerUnit: 60,
    endProduct: "Pelapis kabel & geomembran lentur",
  },
  {
    id: "plastik-naso",
    name: "Gelas PP Bening Tanpa Sablon",
    subLabel: "Polimer PP Natural #5",
    group: "PLASTIK",
    unit: "kg",
    jakartaBasePriceIdr: 4500,
    carbonOffsetPerUnitKg: 2.4,
    waterSavedLitersPerUnit: 15,
    pointsPerUnit: 55,
    endProduct: "Pelet PP natural wadah penyimpanan",
  },
  {
    id: "plastik-emberan",
    name: "Plastik Keras (Emberan HDPE/PP)",
    subLabel: "Polimer HDPE #2",
    group: "PLASTIK",
    unit: "kg",
    jakartaBasePriceIdr: 3800,
    carbonOffsetPerUnitKg: 2.2,
    waterSavedLitersPerUnit: 14,
    pointsPerUnit: 50,
    endProduct: "Palet industri & pipa conduit",
  },
  {
    id: "plastik-kresek",
    name: "Kantong Kresek Bersih (PE Assoy)",
    subLabel: "Film LDPE #4",
    group: "PLASTIK",
    unit: "kg",
    jakartaBasePriceIdr: 1800,
    carbonOffsetPerUnitKg: 1.5,
    waterSavedLitersPerUnit: 10,
    pointsPerUnit: 25,
    endProduct: "Plastik mulsa & kantong daur ulang",
  },
  {
    id: "plastik-mlp",
    name: "Kemasan Sachet Foil (MLP)",
    subLabel: "Multilayer Off-Taker",
    group: "PLASTIK",
    unit: "kg",
    jakartaBasePriceIdr: 1200,
    carbonOffsetPerUnitKg: 2.1,
    waterSavedLitersPerUnit: 8,
    pointsPerUnit: 30,
    endProduct: "Ecobrick papan furnitur & bahan RDF",
  },
  // Kertas & Karton / Paper
  {
    id: "kertas-hvs",
    name: "Kertas Putih HVS & Arsip Kantor",
    subLabel: "Serat Putih SWL",
    group: "KERTAS",
    unit: "kg",
    jakartaBasePriceIdr: 3200,
    carbonOffsetPerUnitKg: 1.6,
    waterSavedLitersPerUnit: 28,
    pointsPerUnit: 45,
    endProduct: "Pulp kertas tulis & tisu daur ulang",
  },
  {
    id: "kertas-kardus",
    name: "Kardus Bergelombang (Kraft)",
    subLabel: "Karton Cokelat OCC",
    group: "KERTAS",
    unit: "kg",
    jakartaBasePriceIdr: 2200,
    carbonOffsetPerUnitKg: 1.4,
    waterSavedLitersPerUnit: 26,
    pointsPerUnit: 30,
    endProduct: "Karton box kemasan & egg tray",
  },
  {
    id: "kertas-duplek",
    name: "Koran, Buku & Karton Duplek",
    subLabel: "Serat Campuran",
    group: "KERTAS",
    unit: "kg",
    jakartaBasePriceIdr: 1600,
    carbonOffsetPerUnitKg: 1.2,
    waterSavedLitersPerUnit: 22,
    pointsPerUnit: 25,
    endProduct: "Karton abu-abu & paper bag",
  },
  // Khusus & Organik
  {
    id: "khusus-jelantah",
    name: "Minyak Jelantah Tersaring (UCO)",
    subLabel: "Limbah Cair Biodiesel",
    group: "KHUSUS_ORGANIK",
    unit: "liter",
    jakartaBasePriceIdr: 7500,
    carbonOffsetPerUnitKg: 3.6,
    waterSavedLitersPerUnit: 50,
    pointsPerUnit: 100,
    endProduct: "Biodiesel B100 & sabun BSU",
  },
  {
    id: "organik-bsf",
    name: "Sampah Organik (Biokonversi BSF)",
    subLabel: "Kompos & Pakan Larva",
    group: "KHUSUS_ORGANIK",
    unit: "kg",
    jakartaBasePriceIdr: 1600,
    carbonOffsetPerUnitKg: 1.25,
    waterSavedLitersPerUnit: 6,
    pointsPerUnit: 25,
    endProduct: "Biomassa maggot 45% protein & kasgot",
  },
  {
    id: "khusus-beling",
    name: "Botol Kaca Utuh & Beling Cullet",
    subLabel: "Kaca Silika",
    group: "KHUSUS_ORGANIK",
    unit: "kg",
    jakartaBasePriceIdr: 800,
    carbonOffsetPerUnitKg: 0.9,
    waterSavedLitersPerUnit: 5,
    pointsPerUnit: 15,
    endProduct: "Botol kaca isi ulang & cullet pabrik",
  },
];

const DEFAULT_QUANTITIES: Record<string, number> = {
  "logam-kaleng": 2.5,
  "plastik-pet": 4.0,
  "plastik-emberan": 3.0,
  "kertas-kardus": 6.0,
  "khusus-jelantah": 1.5,
};

const GROUP_META: Record<
  WasteMaterialGroup,
  { label: string; color: string; chartColor: string }
> = {
  LOGAM: { label: "Logam", color: "text-amber-600 dark:text-amber-400", chartColor: "#d97706" },
  PLASTIK: { label: "Plastik", color: "text-sky-600 dark:text-sky-400", chartColor: "#0284c7" },
  KERTAS: { label: "Kertas", color: "text-emerald-600 dark:text-emerald-400", chartColor: "#059669" },
  KHUSUS_ORGANIK: { label: "Khusus & Organik", color: "text-teal-600 dark:text-teal-400", chartColor: "#0d9488" },
};

const TREE_CO2_YEAR_KG = 21.77;
const KWH_CO2_KG = 0.78;
const CAR_KM_CO2_KG = 0.192;

export const CircularImpactUtility: React.FC<CircularImpactUtilityProps> = ({
  isDarkMode,
  onAddWasteLog,
}) => {
  const [commodities, setCommodities] = useState<JakartaWasteCommodity[]>(INITIAL_JAKARTA_COMMODITIES);
  const [quantities, setQuantities] = useState<Record<string, number>>(DEFAULT_QUANTITIES);
  const [customPrices, setCustomPrices] = useState<Record<string, number>>({});
  const [marketChannel, setMarketChannel] = useState<MarketChannelId>("bsu");
  const [projectionHorizon, setProjectionHorizon] = useState<ProjectionHorizonId>("single");
  const [activeGroup, setActiveGroup] = useState<"ALL" | WasteMaterialGroup>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [chartMetric, setChartMetric] = useState<"value" | "carbon">("value");

  // Custom Material Form State
  const [showCustomForm, setShowCustomForm] = useState<boolean>(false);
  const [customName, setCustomName] = useState<string>("");
  const [customGroup, setCustomGroup] = useState<WasteMaterialGroup>("LOGAM");
  const [customPrice, setCustomPrice] = useState<number>(6000);
  const [customCo2Factor, setCustomCo2Factor] = useState<number>(2.5);
  const [customWeight, setCustomWeight] = useState<number>(2);

  // Feedback States
  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);
  const [loggedToast, setLoggedToast] = useState<string | null>(null);

  // Monthly Report Modal States
  const [isMonthlyReportOpen, setIsMonthlyReportOpen] = useState<boolean>(false);
  const [reportMonth, setReportMonth] = useState<string>("November 2026");
  const [contributorName, setContributorName] = useState<string>("Komunitas RT 02 / RW 04 Cilandak");
  const [reportCadenceFactor, setReportCadenceFactor] = useState<1 | 4>(1);
  const [copiedMonthlyReport, setCopiedMonthlyReport] = useState<boolean>(false);

  const channelMultiplier = JAKARTA_MARKET_CHANNELS[marketChannel].multiplier;
  const horizonConfig = PROJECTION_HORIZONS[projectionHorizon];

  // Effective unit price in IDR (either manual override or Jakarta base * channel multiplier)
  const getEffectivePrice = (item: JakartaWasteCommodity) => {
    if (typeof customPrices[item.id] === "number" && !Number.isNaN(customPrices[item.id])) {
      return customPrices[item.id];
    }
    return Math.round((item.jakartaBasePriceIdr * channelMultiplier) / 50) * 50;
  };

  // Filtered commodity rows
  const filteredCommodities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return commodities.filter((item) => {
      const matchGroup = activeGroup === "ALL" || item.group === activeGroup;
      const matchQuery =
        q === "" ||
        item.name.toLowerCase().includes(q) ||
        item.subLabel.toLowerCase().includes(q) ||
        item.endProduct.toLowerCase().includes(q);
      return matchGroup && matchQuery;
    });
  }, [commodities, activeGroup, searchQuery]);

  // Core calculation across all entered materials
  const impactSummary = useMemo(() => {
    let baseWeightKg = 0;
    let baseCarbonKg = 0;
    let baseEconomicIdr = 0;
    let baseWaterLiters = 0;
    let basePoints = 0;
    let activeItemCount = 0;

    const byGroup: Record<
      WasteMaterialGroup,
      { weightKg: number; carbonKg: number; economicIdr: number; count: number }
    > = {
      LOGAM: { weightKg: 0, carbonKg: 0, economicIdr: 0, count: 0 },
      PLASTIK: { weightKg: 0, carbonKg: 0, economicIdr: 0, count: 0 },
      KERTAS: { weightKg: 0, carbonKg: 0, economicIdr: 0, count: 0 },
      KHUSUS_ORGANIK: { weightKg: 0, carbonKg: 0, economicIdr: 0, count: 0 },
    };

    const activeItems: Array<{
      item: JakartaWasteCommodity;
      qty: number;
      unitPrice: number;
      subtotalIdr: number;
      subtotalCarbon: number;
    }> = [];

    commodities.forEach((item) => {
      const qty = Math.max(0, Number(quantities[item.id]) || 0);
      if (qty > 0) {
        const unitPrice = getEffectivePrice(item);
        const subtotalIdr = qty * unitPrice;
        const subtotalCarbon = qty * item.carbonOffsetPerUnitKg;

        activeItemCount += 1;
        baseWeightKg += qty;
        baseCarbonKg += subtotalCarbon;
        baseEconomicIdr += subtotalIdr;
        baseWaterLiters += qty * item.waterSavedLitersPerUnit;
        basePoints += Math.round(qty * item.pointsPerUnit);

        byGroup[item.group].weightKg += qty;
        byGroup[item.group].carbonKg += subtotalCarbon;
        byGroup[item.group].economicIdr += subtotalIdr;
        byGroup[item.group].count += 1;

        activeItems.push({
          item,
          qty,
          unitPrice,
          subtotalIdr,
          subtotalCarbon,
        });
      }
    });

    const factor = horizonConfig.factor;
    const totalWeightKg = baseWeightKg * factor;
    const totalCarbonKg = baseCarbonKg * factor;
    const totalEconomicIdr = Math.round(baseEconomicIdr * factor);
    const totalWaterLiters = baseWaterLiters * factor;
    const totalPoints = basePoints * factor;

    const chartData = (Object.keys(GROUP_META) as WasteMaterialGroup[]).map((groupKey) => ({
      groupKey,
      name: GROUP_META[groupKey].label,
      economicIdr: Math.round(byGroup[groupKey].economicIdr * factor),
      carbonKg: Number((byGroup[groupKey].carbonKg * factor).toFixed(2)),
      weightKg: Number((byGroup[groupKey].weightKg * factor).toFixed(1)),
      color: GROUP_META[groupKey].chartColor,
    }));

    return {
      activeItemCount,
      activeItems,
      totalWeightKg,
      totalCarbonKg,
      totalEconomicIdr,
      totalWaterLiters,
      totalPoints,
      treesEquivalent: totalCarbonKg / TREE_CO2_YEAR_KG,
      electricityKwhSaved: totalCarbonKg / KWH_CO2_KG,
      carKmAvoided: totalCarbonKg / CAR_KM_CO2_KG,
      chartData,
    };
  }, [commodities, quantities, customPrices, marketChannel, projectionHorizon]);

  const handleQuantityChange = (id: string, nextValue: number) => {
    const safeVal = Number.isNaN(nextValue) ? 0 : Math.max(0, Math.round(nextValue * 100) / 100);
    setQuantities((prev) => ({
      ...prev,
      [id]: safeVal,
    }));
  };

  const handleStepQuantity = (id: string, delta: number) => {
    const current = Number(quantities[id]) || 0;
    handleQuantityChange(id, current + delta);
  };

  const handlePriceOverride = (id: string, price: number) => {
    if (Number.isNaN(price) || price < 0) return;
    setCustomPrices((prev) => ({
      ...prev,
      [id]: Math.round(price),
    }));
  };

  const handleResetPrice = (id: string) => {
    setCustomPrices((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handleApplyPreset = (preset: "household" | "community" | "tps3r" | "clear") => {
    if (preset === "clear") {
      setQuantities({});
      return;
    }
    if (preset === "household") {
      setQuantities({
        "logam-kaleng": 1.0,
        "plastik-pet": 2.0,
        "kertas-kardus": 2.5,
        "khusus-jelantah": 0.5,
      });
      setMarketChannel("bsu");
    } else if (preset === "community") {
      setQuantities({
        "logam-aluminium": 3.5,
        "logam-kaleng": 5.0,
        "plastik-pet": 12.0,
        "plastik-emberan": 8.0,
        "kertas-kardus": 14.0,
        "khusus-jelantah": 4.0,
      });
      setMarketChannel("lapak");
    } else if (preset === "tps3r") {
      setQuantities({
        "logam-aluminium": 18.0,
        "logam-besi": 35.0,
        "logam-kaleng": 22.0,
        "plastik-pet": 75.0,
        "plastik-emberan": 45.0,
        "plastik-mlp": 30.0,
        "kertas-kardus": 95.0,
        "organik-bsf": 120.0,
      });
      setMarketChannel("industri");
    }
  };

  const handleAddCustomMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customName.trim();
    if (!trimmed) return;
    const newId = `custom-${Date.now().toString(36)}`;
    const newCommodity: JakartaWasteCommodity = {
      id: newId,
      name: trimmed,
      subLabel: "Material Kustom",
      group: customGroup,
      unit: "kg",
      jakartaBasePriceIdr: Math.max(0, Math.round(customPrice)),
      carbonOffsetPerUnitKg: Math.max(0.1, Number(customCo2Factor) || 1.0),
      waterSavedLitersPerUnit: 12,
      pointsPerUnit: 40,
      endProduct: "Material olahan sirkular terpilah",
      isCustom: true,
    };

    setCommodities((prev) => [newCommodity, ...prev]);
    setQuantities((prev) => ({ ...prev, [newId]: Math.max(0, Number(customWeight) || 0) }));
    setCustomName("");
    setCustomWeight(2);
    setShowCustomForm(false);
    setActiveGroup("ALL");
  };

  const handleRemoveCustomCommodity = (id: string) => {
    setCommodities((prev) => prev.filter((c) => c.id !== id));
    setQuantities((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const handleCopySummary = () => {
    const lines = impactSummary.activeItems
      .map(
        ({ item, qty, unitPrice, subtotalIdr, subtotalCarbon }) =>
          `- ${item.name}: ${(qty * horizonConfig.factor).toFixed(1)} ${item.unit} @ Rp ${unitPrice.toLocaleString(
            "id-ID"
          )} -> Rp ${Math.round(subtotalIdr * horizonConfig.factor).toLocaleString("id-ID")} | ${(
            subtotalCarbon * horizonConfig.factor
          ).toFixed(2)} kg CO2e`
      )
      .join("\n");

    const report = `Ringkasan Circular Impact (Tarif Pasar DKI Jakarta - ${JAKARTA_MARKET_CHANNELS[marketChannel].label})
Horizon: ${horizonConfig.label}
Total Limbah Terolah: ${impactSummary.totalWeightKg.toFixed(1)} kg/L
Proyeksi Offset Karbon: ${impactSummary.totalCarbonKg.toFixed(2)} kg CO2e (setara ${impactSummary.treesEquivalent.toFixed(1)} pohon/thn)
Estimasi Nilai Ekonomi: Rp ${impactSummary.totalEconomicIdr.toLocaleString("id-ID")}
Rincian Material:
${lines || "- Belum ada material terinput"}`;

    navigator.clipboard.writeText(report);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2400);
  };

  const handleLogToActiveWasteTracker = () => {
    if (!onAddWasteLog || impactSummary.activeItems.length === 0) return;

    const topItem = [...impactSummary.activeItems].sort((a, b) => b.qty - a.qty)[0];
    const baseWeight = impactSummary.activeItems.reduce((acc, cur) => acc + cur.qty, 0);
    const baseCo2 = impactSummary.activeItems.reduce((acc, cur) => acc + cur.subtotalCarbon, 0);
    const basePoints = impactSummary.activeItems.reduce(
      (acc, cur) => acc + Math.round(cur.qty * cur.item.pointsPerUnit),
      0
    );

    const groupLabelMap: Record<WasteMaterialGroup, string> = {
      LOGAM: "Logam & Kaca",
      PLASTIK: "Plastik (PET/HDPE)",
      KERTAS: "Kertas / Karton",
      KHUSUS_ORGANIK: "Organik / Sisa Makanan",
    };

    const newLog: WasteLogEntry = {
      id: `LOG-CI-${Date.now().toString(36).toUpperCase()}`,
      timestamp:
        new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB",
      itemName:
        impactSummary.activeItems.length === 1
          ? topItem.item.name
          : `${topItem.item.name} (+${impactSummary.activeItems.length - 1} jenis lain)`,
      category: groupLabelMap[topItem.item.group],
      weightKg: Number(baseWeight.toFixed(2)),
      points: basePoints,
      co2eKg: Number(baseCo2.toFixed(2)),
      facility: `${JAKARTA_MARKET_CHANNELS[marketChannel].label}`,
      householdId: "HH-CLD-0402",
      synced: true,
      encryptedHash: Array.from({ length: 64 }, () =>
        Math.floor(Math.random() * 16).toString(16)
      ).join(""),
    };

    onAddWasteLog(newLog);
    setLoggedToast(
      `Berhasil mencatat ${baseWeight.toFixed(1)} kg limbah (+${basePoints} pts, ${baseCo2.toFixed(
        2
      )} kg CO2e) ke Buku Kas Sirkular.`
    );
    setTimeout(() => setLoggedToast(null), 4000);
  };

  // Monthly Report Structured Computation
  const monthlyReportData = useMemo(() => {
    const f = reportCadenceFactor;
    const totalWeightKg = impactSummary.activeItems.reduce((acc, cur) => acc + cur.qty * f, 0);
    const totalCarbonKg = impactSummary.activeItems.reduce(
      (acc, cur) => acc + cur.subtotalCarbon * f,
      0
    );
    const totalEconomicIdr = Math.round(
      impactSummary.activeItems.reduce((acc, cur) => acc + cur.subtotalIdr * f, 0)
    );
    const totalPoints = impactSummary.activeItems.reduce(
      (acc, cur) => acc + Math.round(cur.qty * cur.item.pointsPerUnit) * f,
      0
    );
    const totalWaterLiters = impactSummary.activeItems.reduce(
      (acc, cur) => acc + cur.qty * cur.item.waterSavedLitersPerUnit * f,
      0
    );

    const categoryRows = (Object.keys(GROUP_META) as WasteMaterialGroup[]).map((groupKey) => {
      const groupItems = impactSummary.activeItems.filter((a) => a.item.group === groupKey);
      const weightKg = groupItems.reduce((acc, cur) => acc + cur.qty * f, 0);
      const carbonKg = groupItems.reduce((acc, cur) => acc + cur.subtotalCarbon * f, 0);
      const economicIdr = Math.round(
        groupItems.reduce((acc, cur) => acc + cur.subtotalIdr * f, 0)
      );
      const weightSharePct = totalWeightKg > 0 ? (weightKg / totalWeightKg) * 100 : 0;
      const valueSharePct = totalEconomicIdr > 0 ? (economicIdr / totalEconomicIdr) * 100 : 0;
      return {
        groupKey,
        label: GROUP_META[groupKey].label,
        colorClass: GROUP_META[groupKey].color,
        itemCount: groupItems.length,
        weightKg,
        carbonKg,
        economicIdr,
        weightSharePct,
        valueSharePct,
      };
    });

    const itemizedRows = impactSummary.activeItems.map(
      ({ item, qty, unitPrice, subtotalIdr, subtotalCarbon }) => ({
        id: item.id,
        name: item.name,
        groupLabel: GROUP_META[item.group].label,
        unit: item.unit,
        quantity: qty * f,
        unitPrice,
        carbonOffsetKg: subtotalCarbon * f,
        economicValueIdr: Math.round(subtotalIdr * f),
        endProduct: item.endProduct,
      })
    );

    const treesEquivalent = totalCarbonKg / TREE_CO2_YEAR_KG;
    const electricityKwhSaved = totalCarbonKg / KWH_CO2_KG;
    const carKmAvoided = totalCarbonKg / CAR_KM_CO2_KG;
    const reportCode = `SK-CIR-${reportMonth.replace(/\s+/g, "-").toUpperCase()}`;

    const generatedAt = new Date().toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });

    const formattedText = [
      "================================================================",
      "LAPORAN BULANAN CIRCULAR IMPACT — SIKLUSKITA DKI JAKARTA",
      "================================================================",
      `Kode Laporan     : ${reportCode}`,
      `Periode          : ${reportMonth} (${f === 4 ? "Akumulasi 4 Pekan" : "Total Kontribusi Bulanan"})`,
      `Kontributor      : ${contributorName}`,
      `Kanal Pasar DKI  : ${JAKARTA_MARKET_CHANNELS[marketChannel].label}`,
      `Tanggal Cetak    : ${generatedAt}`,
      "",
      "1. RINGKASAN KONTRIBUSI & DAMPAK LINGKUNGAN",
      "----------------------------------------------------------------",
      `- Total Limbah Terolah    : ${totalWeightKg.toFixed(1)} kg/L (${itemizedRows.length} komoditas)`,
      `- Offset Emisi Karbon     : ${totalCarbonKg.toFixed(2)} kg CO2e (${(totalCarbonKg / 1000).toFixed(3)} Ton CO2e)`,
      `- Nilai Ekonomi Jakarta   : Rp ${totalEconomicIdr.toLocaleString("id-ID")}`,
      `- Kredit Sirkular Diraih  : +${totalPoints.toLocaleString("id-ID")} Pts`,
      "",
      "2. EKIVALENSI DAMPAK LINGKUNGAN (IPCC & JCAP DKI JAKARTA)",
      "----------------------------------------------------------------",
      `- Serapan Karbon Pohon    : ${treesEquivalent.toFixed(1)} pohon dewasa / tahun`,
      `- Penghematan Listrik PLN : ${electricityKwhSaved.toFixed(0)} kWh`,
      `- Air Bersih Diselamatkan : ${totalWaterLiters.toFixed(0)} Liter`,
      `- Jarak Emisi Kendaraan   : ${carKmAvoided.toFixed(0)} km kendaraan bermotor`,
      "",
      "3. RINGKASAN PER KATEGORI MATERIAL",
      "----------------------------------------------------------------",
      ...categoryRows
        .filter((c) => c.weightKg > 0)
        .map(
          (c) =>
            `- ${c.label.padEnd(18)} | ${c.weightKg.toFixed(1).padStart(6)} kg/L (${c.weightSharePct.toFixed(
              1
            )}%) | ${c.carbonKg.toFixed(2)} kg CO2e | Rp ${c.economicIdr.toLocaleString("id-ID")}`
        ),
      "",
      "4. RINCIAN KONTRIBUSI KOMODITAS TERPILAH",
      "----------------------------------------------------------------",
      ...itemizedRows.map(
        (r, i) =>
          `${i + 1}. ${r.name} (${r.groupLabel})\n   Bobot: ${r.quantity.toFixed(1)} ${
            r.unit
          } @ Rp ${r.unitPrice.toLocaleString("id-ID")}/${r.unit} = Rp ${r.economicValueIdr.toLocaleString(
            "id-ID"
          )} | Offset: ${r.carbonOffsetKg.toFixed(2)} kg CO2e\n   Hilirisasi: ${r.endProduct}`
      ),
      "================================================================",
    ].join("\n");

    return {
      reportCode,
      generatedAt,
      totalWeightKg,
      totalCarbonKg,
      totalEconomicIdr,
      totalPoints,
      totalWaterLiters,
      treesEquivalent,
      electricityKwhSaved,
      carKmAvoided,
      categoryRows,
      itemizedRows,
      formattedText,
    };
  }, [impactSummary.activeItems, reportCadenceFactor, reportMonth, contributorName, marketChannel]);

  const handleOpenMonthlyReport = () => {
    setReportCadenceFactor(projectionHorizon === "monthly" ? 4 : 1);
    setIsMonthlyReportOpen(true);
  };

  const handleCopyMonthlyReport = () => {
    navigator.clipboard.writeText(monthlyReportData.formattedText);
    setCopiedMonthlyReport(true);
    setTimeout(() => setCopiedMonthlyReport(false), 2400);
  };

  const handleDownloadMonthlyText = () => {
    const blob = new Blob([monthlyReportData.formattedText], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Circular_Impact_Report_${reportMonth.replace(/\s+/g, "_")}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadMonthlyPdf = () => {
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

    doc.setFillColor(16, 149, 107);
    doc.rect(0, 0, 210, 8, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.setTextColor(15, 23, 42);
    doc.text("Laporan Bulanan Circular Impact — DKI Jakarta", 14, 22);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Periode: ${reportMonth} | Kontributor: ${contributorName} | Kanal: ${JAKARTA_MARKET_CHANNELS[marketChannel].label}`,
      14,
      29
    );
    doc.text(`Kode: ${monthlyReportData.reportCode} | Dicetak: ${monthlyReportData.generatedAt}`, 14, 34);

    autoTable(doc, {
      startY: 40,
      head: [["Total Limbah Terolah", "Offset Emisi Karbon", "Estimasi Nilai Jakarta", "Kredit Sirkular"]],
      body: [
        [
          `${monthlyReportData.totalWeightKg.toFixed(1)} kg/L`,
          `${monthlyReportData.totalCarbonKg.toFixed(2)} kg CO2e`,
          `Rp ${monthlyReportData.totalEconomicIdr.toLocaleString("id-ID")}`,
          `+${monthlyReportData.totalPoints.toLocaleString("id-ID")} Pts`,
        ],
      ],
      theme: "grid",
      headStyles: { fillColor: [16, 149, 107], textColor: 255, fontSize: 9 },
      bodyStyles: { fontStyle: "bold", fontSize: 10, textColor: [15, 23, 42] },
    });

    const afterSummaryY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 62;

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text("Rincian Kontribusi Komoditas Terpilah", 14, afterSummaryY + 10);

    autoTable(doc, {
      startY: afterSummaryY + 14,
      head: [["Komoditas", "Kategori", "Bobot", "Tarif Jakarta", "Offset CO2e", "Nilai Ekonomi"]],
      body: monthlyReportData.itemizedRows.map((r) => [
        r.name,
        r.groupLabel,
        `${r.quantity.toFixed(1)} ${r.unit}`,
        `Rp ${r.unitPrice.toLocaleString("id-ID")}`,
        `${r.carbonOffsetKg.toFixed(2)} kg`,
        `Rp ${r.economicValueIdr.toLocaleString("id-ID")}`,
      ]),
      theme: "striped",
      headStyles: { fillColor: [15, 76, 92], textColor: 255, fontSize: 8.5 },
      bodyStyles: { fontSize: 8.5 },
    });

    const afterItemsY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 140;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.text("Ekivalensi Dampak Lingkungan Nyata:", 14, afterItemsY + 10);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(
      `• Setara serapan ${monthlyReportData.treesEquivalent.toFixed(1)} pohon/thn   • Hemat ${monthlyReportData.electricityKwhSaved.toFixed(
        0
      )} kWh listrik PLN   • Selamatkan ${monthlyReportData.totalWaterLiters.toFixed(
        0
      )} L air bersih   • Tekan ${monthlyReportData.carKmAvoided.toFixed(0)} km emisi kendaraan`,
      14,
      afterItemsY + 16,
      { maxWidth: 182 }
    );

    doc.save(`Laporan_Bulanan_Circular_Impact_${reportMonth.replace(/\s+/g, "_")}.pdf`);
  };

  const surfaceCard = isDarkMode
    ? "bg-slate-900 border-slate-800 text-slate-100"
    : "bg-white border-slate-200 text-slate-900";

  const mutedText = isDarkMode ? "text-slate-400" : "text-slate-500";

  return (
    <section
      id="circular-impact-utility"
      aria-label="Circular Impact Utility"
      className={`rounded-2xl border p-6 space-y-6 transition-colors ${surfaceCard}`}
    >
      {/* Header & Top Action Controls */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1.5 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
            <Recycle className="w-4 h-4" />
            <span>Utilitas Ekonomi Sirkular</span>
            <span aria-hidden="true">·</span>
            <span>Tarif Pasar DKI Jakarta</span>
            <span aria-hidden="true">·</span>
            <span>Faktor Emisi IPCC &amp; DLH</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
            Circular Impact: Kalkulator Offset Karbon &amp; Nilai Ekonomi Jakarta
          </h2>
          <p className={`text-xs sm:text-sm leading-relaxed ${mutedText}`}>
            Masukkan bobot sampah terolah Anda (logam, plastik, kertas, minyak jelantah, atau organik) untuk
            menghitung proyeksi pengurangan emisi karbon dan estimasi pendapatan sesuai harga pasar aktual Jakarta.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            id="btn-generate-monthly-report"
            onClick={handleOpenMonthlyReport}
            disabled={impactSummary.activeItems.length === 0}
            className="px-4 py-2 rounded-lg border border-emerald-600/40 bg-emerald-500/10 hover:bg-emerald-500/20 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-semibold text-emerald-700 dark:text-emerald-300 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Generate Monthly Report</span>
          </button>

          <button
            type="button"
            onClick={handleCopySummary}
            className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedSummary ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>Ringkasan Tersalin</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Salin Ringkasan</span>
              </>
            )}
          </button>

          {onAddWasteLog && (
            <button
              type="button"
              onClick={handleLogToActiveWasteTracker}
              disabled={impactSummary.activeItems.length === 0}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Simpan ke Log Sampah</span>
            </button>
          )}
        </div>
      </div>

      {/* Confirmation Toast */}
      {loggedToast && (
        <div
          role="status"
          className="px-4 py-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-xs font-medium text-emerald-800 dark:text-emerald-200 flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>{loggedToast}</span>
          </div>
          <button
            type="button"
            onClick={() => setLoggedToast(null)}
            className="text-xs font-semibold hover:underline cursor-pointer shrink-0"
          >
            Tutup
          </button>
        </div>
      )}

      {/* 4-Column Top KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Total Limbah Terolah</span>
            <Scale className="w-4 h-4 text-teal-600 dark:text-teal-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            {impactSummary.totalWeightKg.toFixed(1)} <span className="text-sm font-semibold">kg/L</span>
          </div>
          <p className={`text-xs ${mutedText}`}>
            {impactSummary.activeItemCount} komoditas aktif · {horizonConfig.periodText}
          </p>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Proyeksi Offset Karbon</span>
            <Leaf className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
            {impactSummary.totalCarbonKg.toFixed(2)} <span className="text-sm font-semibold">kg CO₂e</span>
          </div>
          <p className={`text-xs ${mutedText}`}>
            {(impactSummary.totalCarbonKg / 1000).toFixed(3)} metrik ton CO₂e dicegah
          </p>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Estimasi Nilai Ekonomi</span>
            <Coins className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
            Rp {impactSummary.totalEconomicIdr.toLocaleString("id-ID")}
          </div>
          <p className={`text-xs ${mutedText}`}>
            Kanal: {JAKARTA_MARKET_CHANNELS[marketChannel].shortLabel}
          </p>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>Kredit Sirkular</span>
            <Building2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-sky-600 dark:text-sky-400">
            +{impactSummary.totalPoints.toLocaleString("id-ID")} <span className="text-sm font-semibold">Pts</span>
          </div>
          <p className={`text-xs ${mutedText}`}>
            Dapat ditukar di Circular Marketplace
          </p>
        </div>
      </div>

      {/* Controls Toolbar: Market Channel, Projection Horizon & Presets */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Market Channel & Horizon */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80">
            {(Object.keys(JAKARTA_MARKET_CHANNELS) as MarketChannelId[]).map((channelId) => {
              const active = marketChannel === channelId;
              return (
                <button
                  key={channelId}
                  type="button"
                  onClick={() => setMarketChannel(channelId)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs font-semibold"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                  }`}
                >
                  {JAKARTA_MARKET_CHANNELS[channelId].shortLabel}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80">
            {(Object.keys(PROJECTION_HORIZONS) as ProjectionHorizonId[]).map((hId) => {
              const active = projectionHorizon === hId;
              return (
                <button
                  key={hId}
                  type="button"
                  onClick={() => setProjectionHorizon(hId)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? "bg-emerald-600 text-white font-semibold"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                  }`}
                >
                  {PROJECTION_HORIZONS[hId].label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scenario Presets */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className={`mr-1 font-medium ${mutedText}`}>Preset Cepat:</span>
          <button
            type="button"
            onClick={() => handleApplyPreset("household")}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Rumah Tangga (6.5 kg)
          </button>
          <button
            type="button"
            onClick={() => handleApplyPreset("community")}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Komunitas RW (46.5 kg)
          </button>
          <button
            type="button"
            onClick={() => handleApplyPreset("tps3r")}
            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sentra TPS3R (440 kg)
          </button>
          <button
            type="button"
            onClick={() => handleApplyPreset("clear")}
            className="px-2.5 py-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 font-medium transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            title="Kosongkan semua bobot input"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Main 12-Column Workbench Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT 7 COLUMNS: Interactive Waste Input Table & Custom Entry */}
        <div className="lg:col-span-7 space-y-4">
          {/* Category Filter Bar + Search + Custom Material Button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 overflow-x-auto">
              {[
                { key: "ALL", label: "Semua" },
                { key: "LOGAM", label: "Logam" },
                { key: "PLASTIK", label: "Plastik" },
                { key: "KERTAS", label: "Kertas" },
                { key: "KHUSUS_ORGANIK", label: "Khusus & Organik" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveGroup(tab.key as "ALL" | WasteMaterialGroup)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeGroup === tab.key
                      ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs font-semibold"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-48">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari material..."
                  aria-label="Cari material limbah"
                  className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
                />
              </div>

              <button
                type="button"
                onClick={() => setShowCustomForm((prev) => !prev)}
                className="px-3 py-1.5 rounded-lg border border-emerald-600/40 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-500/10 text-xs font-semibold flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Material Kustom</span>
              </button>
            </div>
          </div>

          {/* Inline Add Custom Waste Material Form */}
          {showCustomForm && (
            <form
              onSubmit={handleAddCustomMaterial}
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  Tambah Komoditas Limbah Kustom
                </h3>
                <button
                  type="button"
                  onClick={() => setShowCustomForm(false)}
                  className="text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                >
                  Batal
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 text-xs">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                    Nama Material
                  </label>
                  <input
                    type="text"
                    required
                    value={customName}
                    onChange={(e) => setCustomName(e.target.value)}
                    placeholder="cth. Kabel Kuningan"
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                    Kategori
                  </label>
                  <select
                    value={customGroup}
                    onChange={(e) => setCustomGroup(e.target.value as WasteMaterialGroup)}
                    className="w-full px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                  >
                    <option value="LOGAM">Logam</option>
                    <option value="PLASTIK">Plastik</option>
                    <option value="KERTAS">Kertas</option>
                    <option value="KHUSUS_ORGANIK">Khusus &amp; Organik</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                    Harga Jakarta (Rp/kg)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    value={customPrice}
                    onChange={(e) => setCustomPrice(Number(e.target.value))}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono tabular-nums text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                    Bobot Awal (kg)
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="number"
                      min="0"
                      step="0.5"
                      value={customWeight}
                      onChange={(e) => setCustomWeight(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono tabular-nums text-slate-900 dark:text-slate-100"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shrink-0 cursor-pointer"
                    >
                      Tambah
                    </button>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-slate-500 dark:text-slate-400">
                <label className="flex items-center gap-2">
                  <span>Faktor Offset Karbon (kg CO₂e/kg):</span>
                  <input
                    type="number"
                    min="0.1"
                    step="0.1"
                    value={customCo2Factor}
                    onChange={(e) => setCustomCo2Factor(Number(e.target.value))}
                    className="w-20 px-2 py-0.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono tabular-nums text-slate-900 dark:text-slate-100"
                  />
                </label>
              </div>
            </form>
          )}

          {/* High-Density Jakarta Market Input Table */}
          <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 px-3">Komoditas Limbah</th>
                  <th className="py-2.5 px-2 text-right">Harga Jakarta (Rp)</th>
                  <th className="py-2.5 px-2 text-center">Input Bobot</th>
                  <th className="py-2.5 px-2 text-right">Offset CO₂e</th>
                  <th className="py-2.5 px-3 text-right">Estimasi Nilai</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                {filteredCommodities.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      Tidak ada material yang cocok dengan kata kunci pencarian Anda.
                    </td>
                  </tr>
                ) : (
                  filteredCommodities.map((item) => {
                    const qty = Number(quantities[item.id]) || 0;
                    const unitPrice = getEffectivePrice(item);
                    const hasCustomPrice = typeof customPrices[item.id] === "number";
                    const rowCarbon = qty * item.carbonOffsetPerUnitKg * horizonConfig.factor;
                    const rowValue = Math.round(qty * unitPrice * horizonConfig.factor);
                    const isActive = qty > 0;

                    return (
                      <tr
                        key={item.id}
                        className={`transition-colors ${
                          isActive
                            ? "bg-emerald-50/50 dark:bg-emerald-950/20"
                            : "hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                        }`}
                      >
                        <td className="py-2.5 px-3 align-middle">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                                {item.name}
                              </div>
                              <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5">
                                <span className={`font-medium ${GROUP_META[item.group].color}`}>
                                  {GROUP_META[item.group].label}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums">
                                  {item.carbonOffsetPerUnitKg.toFixed(1)} kg CO₂e/{item.unit}
                                </span>
                              </div>
                            </div>
                            {item.isCustom && (
                              <button
                                type="button"
                                onClick={() => handleRemoveCustomCommodity(item.id)}
                                className="text-slate-400 hover:text-rose-500 p-1 cursor-pointer"
                                title="Hapus material kustom"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>

                        <td className="py-2.5 px-2 text-right align-middle">
                          <div className="inline-flex flex-col items-end">
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                min="0"
                                step="100"
                                aria-label={`Harga pasar Jakarta untuk ${item.name}`}
                                value={unitPrice}
                                onChange={(e) => handlePriceOverride(item.id, Number(e.target.value))}
                                className="w-20 px-1.5 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-right font-mono tabular-nums font-medium text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                              />
                              <span className="text-[10px] text-slate-400">/{item.unit}</span>
                            </div>
                            {hasCustomPrice && (
                              <button
                                type="button"
                                onClick={() => handleResetPrice(item.id)}
                                className="text-[10px] text-emerald-600 dark:text-emerald-400 hover:underline mt-0.5 cursor-pointer"
                              >
                                Reset tarif DKI
                              </button>
                            )}
                          </div>
                        </td>

                        <td className="py-2.5 px-2 align-middle">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleStepQuantity(item.id, -0.5)}
                              aria-label={`Kurangi ${item.name}`}
                              className="w-7 h-7 rounded-md border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <input
                              type="number"
                              min="0"
                              step="0.5"
                              aria-label={`Bobot ${item.name} dalam ${item.unit}`}
                              value={qty === 0 ? "" : qty}
                              placeholder="0"
                              onChange={(e) => handleQuantityChange(item.id, Number(e.target.value))}
                              className="w-16 px-1.5 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-center font-mono tabular-nums font-bold text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                            />
                            <button
                              type="button"
                              onClick={() => handleStepQuantity(item.id, 0.5)}
                              aria-label={`Tambah ${item.name}`}
                              className="w-7 h-7 rounded-md border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>
                        </td>

                        <td className="py-2.5 px-2 text-right font-mono tabular-nums align-middle">
                          <span
                            className={
                              isActive
                                ? "font-semibold text-emerald-600 dark:text-emerald-400"
                                : "text-slate-400"
                            }
                          >
                            {rowCarbon.toFixed(2)} kg
                          </span>
                        </td>

                        <td className="py-2.5 px-3 text-right font-mono tabular-nums align-middle">
                          <span
                            className={
                              isActive
                                ? "font-bold text-slate-900 dark:text-slate-100"
                                : "text-slate-400"
                            }
                          >
                            Rp {rowValue.toLocaleString("id-ID")}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* RIGHT 5 COLUMNS: Recharts Breakdown + Equivalencies + Active Recovery List */}
        <div className="lg:col-span-5 space-y-6">
          {/* Chart Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Distribusi Dampak per Kategori
                </h3>
                <p className={`text-xs ${mutedText}`}>
                  Perbandingan nilai pasar Jakarta &amp; reduksi CO₂e ({horizonConfig.periodText})
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 text-xs">
                <button
                  type="button"
                  onClick={() => setChartMetric("value")}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    chartMetric === "value"
                      ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs font-semibold"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                  }`}
                >
                  Nilai (Rp)
                </button>
                <button
                  type="button"
                  onClick={() => setChartMetric("carbon")}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    chartMetric === "carbon"
                      ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs font-semibold"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                  }`}
                >
                  Karbon (CO₂e)
                </button>
              </div>
            </div>

            {impactSummary.activeItemCount === 0 ? (
              <div className="h-[240px] rounded-xl border border-dashed border-slate-300 dark:border-slate-700 flex flex-col items-center justify-center p-6 text-center space-y-3">
                <Scale className="w-7 h-7 text-slate-400" />
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Belum ada bobot limbah yang dimasukkan
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Isi jumlah kg pada tabel di kiri atau muat contoh setoran Jakarta untuk melihat proyeksi.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleApplyPreset("community")}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  Muat Contoh Komunitas RW
                </button>
              </div>
            ) : (
              <div className="h-[240px] w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={impactSummary.chartData}
                    margin={{ top: 10, right: 12, left: 4, bottom: 8 }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={isDarkMode ? "#334155" : "#e2e8f0"}
                      opacity={0.6}
                    />
                    <XAxis
                      dataKey="name"
                      stroke={isDarkMode ? "#94a3b8" : "#64748b"}
                      tick={{ fill: isDarkMode ? "#94a3b8" : "#64748b", fontSize: 11 }}
                    />
                    <YAxis
                      stroke={isDarkMode ? "#94a3b8" : "#64748b"}
                      tick={{ fill: isDarkMode ? "#94a3b8" : "#64748b", fontSize: 10 }}
                      tickFormatter={(v: number) =>
                        chartMetric === "value"
                          ? v >= 1000000
                            ? `${(v / 1000000).toFixed(1)}Jt`
                            : v >= 1000
                            ? `${(v / 1000).toFixed(0)}rb`
                            : `${v}`
                          : `${v} kg`
                      }
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const row = payload[0].payload as {
                            name: string;
                            economicIdr: number;
                            carbonKg: number;
                            weightKg: number;
                            color: string;
                          };
                          return (
                            <div
                              className={`p-3 rounded-xl border shadow-lg text-xs space-y-1 ${
                                isDarkMode
                                  ? "bg-slate-900 border-slate-700 text-slate-100"
                                  : "bg-white border-slate-200 text-slate-900"
                              }`}
                            >
                              <div className="font-bold pb-1 border-b border-slate-200 dark:border-slate-800">
                                {row.name} ({row.weightKg} kg/L)
                              </div>
                              <div className="font-mono tabular-nums flex justify-between gap-4">
                                <span className="text-slate-400">Nilai Jakarta:</span>
                                <span className="font-bold">
                                  Rp {row.economicIdr.toLocaleString("id-ID")}
                                </span>
                              </div>
                              <div className="font-mono tabular-nums flex justify-between gap-4">
                                <span className="text-slate-400">Offset Karbon:</span>
                                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                  {row.carbonKg.toFixed(2)} kg CO₂e
                                </span>
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar
                      dataKey={chartMetric === "value" ? "economicIdr" : "carbonKg"}
                      radius={[6, 6, 0, 0]}
                    >
                      {impactSummary.chartData.map((entry) => (
                        <Cell key={entry.groupKey} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Environmental Equivalencies */}
          <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <h3 className="font-bold text-slate-900 dark:text-slate-100">
                Ekivalensi Dampak Lingkungan Nyata
              </h3>
              <span className={mutedText}>IPCC &amp; JCAP DKI</span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 flex items-center gap-3">
                <TreeDeciduous className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <div>
                  <div className="font-bold font-mono tabular-nums text-sm text-slate-900 dark:text-slate-100">
                    {impactSummary.treesEquivalent.toFixed(1)} Pohon
                  </div>
                  <div className={`text-[11px] ${mutedText}`}>Serapan CO₂ tahunan</div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 flex items-center gap-3">
                <Zap className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />
                <div>
                  <div className="font-bold font-mono tabular-nums text-sm text-slate-900 dark:text-slate-100">
                    {impactSummary.electricityKwhSaved.toFixed(0)} kWh
                  </div>
                  <div className={`text-[11px] ${mutedText}`}>Listrik PLN dihemat</div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 flex items-center gap-3">
                <Droplets className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0" />
                <div>
                  <div className="font-bold font-mono tabular-nums text-sm text-slate-900 dark:text-slate-100">
                    {impactSummary.totalWaterLiters.toFixed(0)} Liter
                  </div>
                  <div className={`text-[11px] ${mutedText}`}>Air bersih terselamatkan</div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 flex items-center gap-3">
                <Car className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0" />
                <div>
                  <div className="font-bold font-mono tabular-nums text-sm text-slate-900 dark:text-slate-100">
                    {impactSummary.carKmAvoided.toFixed(0)} km
                  </div>
                  <div className={`text-[11px] ${mutedText}`}>Emisi jarak berkendara</div>
                </div>
              </div>
            </div>
          </div>

          {/* Active Material Circular Off-Take Summary */}
          {impactSummary.activeItems.length > 0 && (
            <div className="pt-5 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <h3 className="font-bold text-slate-900 dark:text-slate-100">
                  Rincian Hilirisasi Komoditas Aktif
                </h3>
                <span className={mutedText}>{impactSummary.activeItems.length} item</span>
              </div>
              <div className="divide-y divide-slate-200/70 dark:divide-slate-800 max-h-48 overflow-y-auto pr-1 text-xs">
                {impactSummary.activeItems.map(({ item, qty, subtotalIdr, subtotalCarbon }) => (
                  <div key={item.id} className="py-2 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-medium text-slate-900 dark:text-slate-100 truncate">
                        {item.name}
                      </div>
                      <div className={`text-[11px] truncate ${mutedText}`}>
                        Output: {item.endProduct}
                      </div>
                    </div>
                    <div className="text-right font-mono tabular-nums shrink-0">
                      <div className="font-bold text-slate-900 dark:text-slate-100">
                        Rp {Math.round(subtotalIdr * horizonConfig.factor).toLocaleString("id-ID")}
                      </div>
                      <div className="text-[11px] text-emerald-600 dark:text-emerald-400">
                        {(qty * horizonConfig.factor).toFixed(1)} {item.unit} ·{" "}
                        {(subtotalCarbon * horizonConfig.factor).toFixed(1)} kg CO₂e
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Formatted Monthly Report Modal */}
      {isMonthlyReportOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="monthly-report-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs"
          onClick={() => setIsMonthlyReportOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl border p-6 space-y-6 shadow-2xl ${
              isDarkMode
                ? "bg-slate-900 border-slate-700 text-slate-100"
                : "bg-white border-slate-200 text-slate-900"
            }`}
          >
            {/* Modal Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                  <FileText className="w-4 h-4" />
                  <span>Laporan Bulanan Terformat</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{monthlyReportData.reportCode}</span>
                  <span aria-hidden="true">·</span>
                  <span>{monthlyReportData.generatedAt}</span>
                </div>
                <h3
                  id="monthly-report-modal-title"
                  className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100"
                >
                  Laporan Kontribusi Sampah &amp; Dampak Lingkungan — {reportMonth}
                </h3>
                <p className={`text-xs ${mutedText}`}>
                  {contributorName} · Kanal Pasar: {JAKARTA_MARKET_CHANNELS[marketChannel].label}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsMonthlyReportOpen(false)}
                aria-label="Tutup laporan bulanan"
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer self-end sm:self-start"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Report Configuration Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className={`block text-[11px] font-medium mb-1 ${mutedText}`}>
                  Periode Bulan Laporan
                </label>
                <select
                  value={reportMonth}
                  onChange={(e) => setReportMonth(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-slate-900 dark:text-slate-100 font-medium"
                >
                  <option value="September 2026" className="dark:bg-slate-900">September 2026</option>
                  <option value="Oktober 2026" className="dark:bg-slate-900">Oktober 2026</option>
                  <option value="November 2026" className="dark:bg-slate-900">November 2026</option>
                  <option value="Desember 2026" className="dark:bg-slate-900">Desember 2026</option>
                </select>
              </div>

              <div>
                <label className={`block text-[11px] font-medium mb-1 ${mutedText}`}>
                  Nama Kontributor / Wilayah RW
                </label>
                <input
                  type="text"
                  value={contributorName}
                  onChange={(e) => setContributorName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-slate-900 dark:text-slate-100 font-medium"
                />
              </div>

              <div>
                <label className={`block text-[11px] font-medium mb-1 ${mutedText}`}>
                  Basis Kalkulasi Bulanan
                </label>
                <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setReportCadenceFactor(1)}
                    className={`flex-1 py-1.5 px-2 rounded-md font-medium transition-colors cursor-pointer ${
                      reportCadenceFactor === 1
                        ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs font-semibold"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    Total Bulan Ini (1×)
                  </button>
                  <button
                    type="button"
                    onClick={() => setReportCadenceFactor(4)}
                    className={`flex-1 py-1.5 px-2 rounded-md font-medium transition-colors cursor-pointer ${
                      reportCadenceFactor === 4
                        ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs font-semibold"
                        : "text-slate-500 dark:text-slate-400"
                    }`}
                  >
                    4 Pekan Rutin (4×)
                  </button>
                </div>
              </div>
            </div>

            {/* Executive Summary Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-slate-200 dark:border-slate-800">
              <div>
                <span className={`text-[11px] font-medium block ${mutedText}`}>Total Kontribusi</span>
                <span className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {monthlyReportData.totalWeightKg.toFixed(1)} kg/L
                </span>
              </div>
              <div>
                <span className={`text-[11px] font-medium block ${mutedText}`}>Offset Emisi Karbon</span>
                <span className="text-xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                  {monthlyReportData.totalCarbonKg.toFixed(2)} kg CO₂e
                </span>
              </div>
              <div>
                <span className={`text-[11px] font-medium block ${mutedText}`}>Nilai Ekonomi Jakarta</span>
                <span className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  Rp {monthlyReportData.totalEconomicIdr.toLocaleString("id-ID")}
                </span>
              </div>
              <div>
                <span className={`text-[11px] font-medium block ${mutedText}`}>Kredit Sirkular</span>
                <span className="text-xl font-bold font-mono tabular-nums text-sky-600 dark:text-sky-400">
                  +{monthlyReportData.totalPoints.toLocaleString("id-ID")} Pts
                </span>
              </div>
            </div>

            {/* Category Summary Table */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Ringkasan Kontribusi per Kategori Material
              </h4>
              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      <th className="py-2 px-3">Kategori</th>
                      <th className="py-2 px-3 text-right">Bobot</th>
                      <th className="py-2 px-3 text-right">Porsi Berat</th>
                      <th className="py-2 px-3 text-right">Offset CO₂e</th>
                      <th className="py-2 px-3 text-right">Nilai Pasar DKI</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800 font-mono tabular-nums">
                    {monthlyReportData.categoryRows
                      .filter((row) => row.weightKg > 0)
                      .map((row) => (
                        <tr key={row.groupKey}>
                          <td className={`py-2 px-3 font-sans font-semibold ${row.colorClass}`}>
                            {row.label}
                          </td>
                          <td className="py-2 px-3 text-right">{row.weightKg.toFixed(1)} kg/L</td>
                          <td className="py-2 px-3 text-right">{row.weightSharePct.toFixed(1)}%</td>
                          <td className="py-2 px-3 text-right text-emerald-600 dark:text-emerald-400">
                            {row.carbonKg.toFixed(2)} kg
                          </td>
                          <td className="py-2 px-3 text-right font-bold">
                            Rp {row.economicIdr.toLocaleString("id-ID")}
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Itemized Commodities Table */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Rincian Komoditas Terpilah &amp; Hilirisasi ({monthlyReportData.itemizedRows.length} item)
              </h4>
              <div className="overflow-x-auto border border-slate-200 dark:border-slate-800 rounded-xl max-h-56 overflow-y-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      <th className="py-2 px-3">Komoditas</th>
                      <th className="py-2 px-3 text-right">Bobot</th>
                      <th className="py-2 px-3 text-right">Tarif Jakarta</th>
                      <th className="py-2 px-3 text-right">Offset CO₂e</th>
                      <th className="py-2 px-3 text-right">Subtotal Nilai</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                    {monthlyReportData.itemizedRows.map((item) => (
                      <tr key={item.id}>
                        <td className="py-2 px-3">
                          <div className="font-medium text-slate-900 dark:text-slate-100">{item.name}</div>
                          <div className={`text-[11px] ${mutedText}`}>{item.endProduct}</div>
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums">
                          {item.quantity.toFixed(1)} {item.unit}
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums">
                          Rp {item.unitPrice.toLocaleString("id-ID")}
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                          {item.carbonOffsetKg.toFixed(2)} kg
                        </td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums font-bold">
                          Rp {item.economicValueIdr.toLocaleString("id-ID")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Environmental Impact Equivalency Summary Line */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950/60 text-xs flex flex-wrap items-center justify-between gap-3">
              <div className="font-semibold text-slate-800 dark:text-slate-200">
                Dampak Lingkungan Setara:
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono tabular-nums text-slate-700 dark:text-slate-300">
                <span>{monthlyReportData.treesEquivalent.toFixed(1)} pohon/thn</span>
                <span aria-hidden="true">·</span>
                <span>{monthlyReportData.electricityKwhSaved.toFixed(0)} kWh listrik</span>
                <span aria-hidden="true">·</span>
                <span>{monthlyReportData.totalWaterLiters.toFixed(0)} L air bersih</span>
                <span aria-hidden="true">·</span>
                <span>{monthlyReportData.carKmAvoided.toFixed(0)} km kendaraan</span>
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setIsMonthlyReportOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Tutup
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyMonthlyReport}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedMonthlyReport ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                      <span>Laporan Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Salin Teks Laporan</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadMonthlyText}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh .TXT</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadMonthlyPdf}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
