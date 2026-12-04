/**
 * EcoEnzymeView - Eco Enzyme Smart Circular Solution Module
 * Tailored for sikluskita.tamankuliner.com | DKI Jakarta
 */

import React, { useMemo, useState } from "react";
import {
  Award,
  Beaker,
  CheckCircle2,
  Coins,
  Droplets,
  Flame,
  FlaskConical,
  Leaf,
  Plus,
  Recycle,
  Scale,
  ShieldCheck,
  Sparkles,
  Timer,
  TrendingUp,
  XCircle,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import confetti from "canvas-confetti";
import {
  ECO_ENZYME_ALLOWED_ITEMS,
  ECO_ENZYME_APPLICATIONS,
  ECO_ENZYME_FORBIDDEN_ITEMS,
  ECO_ENZYME_PILLARS,
  EcoEnzymeBatch,
  INITIAL_ECO_ENZYME_BATCHES,
} from "../data/ecoEnzymeData";
import { WasteLogEntry } from "../types";
import { encryptPayload } from "../utils/crypto";

interface EcoEnzymeViewProps {
  isDarkMode: boolean;
  onAddWasteLog?: (log: WasteLogEntry) => void;
}

export const EcoEnzymeView: React.FC<EcoEnzymeViewProps> = ({
  isDarkMode,
  onAddWasteLog,
}) => {
  // Interactive Formula 1:3:10 Calculator State
  const [peelsKg, setPeelsKg] = useState<number>(9);
  const [molassesType, setMolassesType] = useState<"molase" | "gula_aren" | "gula_kelapa">("molase");
  const [salePricePerLiter, setSalePricePerLiter] = useState<number>(22000);
  const [sourceName, setSourceName] = useState<string>("Kulit Buah & Sayur Tenant Taman Kuliner");

  // Active Fermentation Batches
  const [batches, setBatches] = useState<EcoEnzymeBatch[]>(INITIAL_ECO_ENZYME_BATCHES);
  const [batchLoggedNotice, setBatchLoggedNotice] = useState<string | null>(null);
  const [selectedAppId, setSelectedAppId] = useState<string>(ECO_ENZYME_APPLICATIONS[0].id);

  // 1 : 3 : 10 Calculation (1 Molase : 3 Sisa Buah/Sayur : 10 Air Bersih)
  const formulaCalc = useMemo(() => {
    const safePeels = Math.max(0.3, peelsKg);
    const molassesKg = Math.round((safePeels / 3) * 100) / 100;
    const waterLiters = Math.round(((safePeels / 3) * 10) * 10) / 10;
    // Ideal drum capacity needs ~20% headspace for fermentation gas
    const recommendedContainerLiters = Math.ceil((waterLiters + safePeels + molassesKg) * 1.2);
    const estimatedEnzymeLiters = Math.round(waterLiters * 0.92 * 10) / 10;
    const organicAmpasKg = Math.round(safePeels * 0.45 * 10) / 10;

    const molassesCostPerKg =
      molassesType === "molase" ? 11000 : molassesType === "gula_aren" ? 20000 : 18000;
    const productionCostRp = Math.round(molassesKg * molassesCostPerKg);
    const potentialRevenueRp = Math.round(estimatedEnzymeLiters * salePricePerLiter);
    const chemicalSavingRp = Math.round(estimatedEnzymeLiters * 28500);
    const netValueBenefitRp = potentialRevenueRp - productionCostRp;
    const co2eAvoidedKg = Math.round(safePeels * 1.18 * 100) / 100;
    const pointsReward = Math.max(20, Math.round(safePeels * 5));

    return {
      peelsKg: safePeels,
      molassesKg,
      waterLiters,
      recommendedContainerLiters,
      estimatedEnzymeLiters,
      organicAmpasKg,
      productionCostRp,
      potentialRevenueRp,
      chemicalSavingRp,
      netValueBenefitRp,
      co2eAvoidedKg,
      pointsReward,
    };
  }, [peelsKg, molassesType, salePricePerLiter]);

  const totalCommunitySavings = useMemo(() => {
    return ECO_ENZYME_APPLICATIONS.reduce(
      (acc, app) => {
        acc.chemical += app.monthlyChemicalCostRp;
        acc.eco += app.ecoEnzymeCostRp;
        acc.savings += app.monthlySavingsRp;
        return acc;
      },
      { chemical: 0, eco: 0, savings: 0 }
    );
  }, []);

  const chartData = useMemo(() => {
    return ECO_ENZYME_APPLICATIONS.map((app) => ({
      name: app.title.replace("Pengurai Lemak ", "").replace("Pembersih ", ""),
      KimiaKonvensional: Math.round(app.monthlyChemicalCostRp / 1000),
      BiayaEcoEnzim: Math.round(app.ecoEnzymeCostRp / 1000),
      Penghematan: Math.round(app.monthlySavingsRp / 1000),
    }));
  }, []);

  const selectedApplication =
    ECO_ENZYME_APPLICATIONS.find((a) => a.id === selectedAppId) || ECO_ENZYME_APPLICATIONS[0];

  const handleStartNewBatchAndLog = async () => {
    const newBatch: EcoEnzymeBatch = {
      id: `ee-${Date.now()}`,
      batchCode: `TK-EE-${new Date().getMinutes().toString().padStart(2, "0")}${batches.length + 1}`,
      title: sourceName.trim() || "Campuran Kulit Buah & Sayur Segar",
      sourceHub: "sikluskita.tamankuliner.com",
      peelsKg: formulaCalc.peelsKg,
      molassesKg: formulaCalc.molassesKg,
      waterLiters: formulaCalc.waterLiters,
      startDate: new Date().toISOString().slice(0, 10),
      daysElapsed: 1,
      targetDays: 90,
      phLevel: 4.3,
      aromaStatus: "Asam Segar Sitrun",
      estimatedYieldLiters: formulaCalc.estimatedEnzymeLiters,
      status: "GAS_RELEASE",
    };

    setBatches((prev) => [newBatch, ...prev]);

    if (onAddWasteLog) {
      const payload = JSON.stringify({
        batchCode: newBatch.batchCode,
        itemName: `Fermentasi Eco Enzim (${formulaCalc.peelsKg} kg bahan organik)`,
        peelsKg: formulaCalc.peelsKg,
        estimatedYieldLiters: formulaCalc.estimatedEnzymeLiters,
        timestamp: new Date().toISOString(),
      });
      const encrypted = await encryptPayload(payload);

      onAddWasteLog({
        id: `LOG-EE-${Date.now().toString(36).toUpperCase()}`,
        timestamp:
          new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) + " WIB",
        itemName: `Batch Eco Enzim ${newBatch.batchCode}: ${newBatch.title}`,
        category: "Organik / Sisa Makanan",
        weightKg: formulaCalc.peelsKg,
        points: formulaCalc.pointsReward,
        co2eKg: formulaCalc.co2eAvoidedKg,
        facility: "Sentra Fermentasi Eco Enzim sikluskita.tamankuliner.com",
        householdId: "HH-CLD-0402",
        synced: true,
        encryptedHash: encrypted.sha256Digest,
      });
    }

    setBatchLoggedNotice(
      `Batch ${newBatch.batchCode} (${formulaCalc.peelsKg} kg bahan organik -> est. ${formulaCalc.estimatedEnzymeLiters} L Eco Enzim) tercatat di buku kas sirkular (+${formulaCalc.pointsReward} Poin).`
    );

    try {
      confetti({
        particleCount: 70,
        spread: 65,
        origin: { y: 0.6 },
        colors: ["#10b981", "#f59e0b", "#14b8a6"],
      });
    } catch {
      // safe no-op
    }

    setTimeout(() => setBatchLoggedNotice(null), 6000);
  };

  const handleAdvanceDay = (batchId: string) => {
    setBatches((prev) =>
      prev.map((b) => {
        if (b.id !== batchId) return b;
        const nextDays = Math.min(90, b.daysElapsed + 15);
        const nextStatus: EcoEnzymeBatch["status"] =
          nextDays >= 90 ? "READY_HARVEST" : nextDays >= 30 ? "MATURATION" : "GAS_RELEASE";
        const nextPh = nextDays >= 90 ? 3.2 : nextDays >= 30 ? 3.5 : 4.0;
        const nextAroma: EcoEnzymeBatch["aromaStatus"] =
          nextDays >= 90
            ? "Siap Panen Matang"
            : nextDays >= 30
            ? "Fermentasi Aktif Manis-Asam"
            : "Asam Segar Sitrun";
        return {
          ...b,
          daysElapsed: nextDays,
          status: nextStatus,
          phLevel: nextPh,
          aromaStatus: nextAroma,
        };
      })
    );
  };

  const cardClass = isDarkMode
    ? "bg-slate-900 border-slate-800 text-slate-100"
    : "bg-white border-slate-200 text-slate-800";

  const subCardClass = isDarkMode
    ? "bg-slate-800/60 border-slate-700/80"
    : "bg-slate-50 border-slate-200/80";

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <section
        className={`rounded-2xl border p-5 sm:p-7 ${
          isDarkMode
            ? "bg-gradient-to-br from-emerald-950/50 via-slate-900 to-amber-950/30 border-emerald-500/30"
            : "bg-gradient-to-br from-emerald-50/90 via-white to-amber-50/60 border-emerald-200"
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              <FlaskConical className="w-4 h-4" />
              <span>sikluskita.tamankuliner.com · Bio-Fermentasi Cerdas &amp; Berdaya</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
              Solusi Cerdas Berdaya Eco Enzim untuk Ekonomi Sirkular
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Mengubah limbah kulit buah &amp; sisa sayuran segar tenant kuliner menjadi cairan{" "}
              <strong>Eco Enzim multi-guna</strong> dengan rasio emas{" "}
              <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">
                1 : 3 : 10
              </span>{" "}
              — memangkas biaya pembersih kimia, mengurai lemak <em>grease trap</em>, menetralkan bau TPS, serta bersinergi 100% dengan pakan Maggot BSF.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 shrink-0">
            <div className={`px-3.5 py-2.5 rounded-xl border ${cardClass}`}>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                Formula Emas
              </span>
              <span className="text-lg font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                1 : 3 : 10
              </span>
            </div>
            <div className={`px-3.5 py-2.5 rounded-xl border ${cardClass}`}>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                Siklus Maturasi
              </span>
              <span className="text-lg font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">
                90 Hari
              </span>
            </div>
            <div className={`px-3.5 py-2.5 rounded-xl border ${cardClass}`}>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                Hemat Kimia / Bln
              </span>
              <span className="text-lg font-bold font-mono tabular-nums text-teal-600 dark:text-teal-400">
                Rp {(totalCommunitySavings.savings / 1000000).toFixed(2)} Jt
              </span>
            </div>
            <div className={`px-3.5 py-2.5 rounded-xl border ${cardClass}`}>
              <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                Batch Aktif
              </span>
              <span className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                {batches.length} Wadah
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 4 Pillars of Eco Enzyme Empowerment */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {ECO_ENZYME_PILLARS.map((pillar) => (
          <div
            key={pillar.number}
            className={`rounded-2xl border p-5 flex flex-col justify-between gap-3 ${cardClass}`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  PILAR {pillar.number}
                </span>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  {pillar.kpiHighlight}
                </span>
              </div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                {pillar.title}
              </h2>
              <div className="text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                {pillar.subtitle}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {pillar.description}
              </p>
            </div>
          </div>
        ))}
      </section>

      {/* Interactive 1:3:10 Recipe Calculator + Fermentation Batch Logger */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Formula Studio (5 cols) */}
        <div className={`lg:col-span-5 rounded-2xl border p-5 space-y-4 ${cardClass}`}>
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Beaker className="w-4 h-4 text-emerald-500" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Kalkulator Takaran Eco Enzim (1 : 3 : 10)
              </h2>
            </div>
            <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-semibold">
              Presisi Otomatis
            </span>
          </div>

          <div className="space-y-3.5">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                Sumber Bahan Organik (Taman Kuliner / Rumah Tangga)
              </label>
              <input
                type="text"
                value={sourceName}
                onChange={(e) => setSourceName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent text-xs text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-400">
                  Berat Kulit Buah / Sayur Segar (Bagian 3)
                </span>
                <span className="font-mono font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                  {peelsKg} kg
                </span>
              </div>
              <input
                type="range"
                min="1.5"
                max="60"
                step="1.5"
                value={peelsKg}
                onChange={(e) => setPeelsKg(parseFloat(e.target.value))}
                className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
                <span>1.5 kg (Rumah)</span>
                <span>15 kg (Tenant)</span>
                <span>60 kg (Drum Komunal)</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                Jenis Sumber Karbohidrat Fermentasi (Bagian 1)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "molase", label: "Molase Tebu", price: "Rp11rb/kg" },
                  { id: "gula_kelapa", label: "Gula Kelapa", price: "Rp18rb/kg" },
                  { id: "gula_aren", label: "Gula Aren", price: "Rp20rb/kg" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setMolassesType(opt.id as typeof molassesType)}
                    className={`p-2 rounded-xl border text-left transition cursor-pointer ${
                      molassesType === opt.id
                        ? "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                        : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400"
                    }`}
                  >
                    <div className="text-xs font-semibold">{opt.label}</div>
                    <div className="text-[10px] font-mono opacity-80">{opt.price}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-400">
                  Target Harga Jual / Nilai Refill per Liter
                </span>
                <span className="font-mono font-bold tabular-nums text-amber-600 dark:text-amber-400">
                  Rp {salePricePerLiter.toLocaleString("id-ID")}
                </span>
              </div>
              <input
                type="range"
                min="12000"
                max="40000"
                step="1000"
                value={salePricePerLiter}
                onChange={(e) => setSalePricePerLiter(parseInt(e.target.value, 10))}
                className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
            </div>

            {/* Recipe Breakdown Boxes */}
            <div className="grid grid-cols-3 gap-2.5 pt-1">
              <div className={`p-3 rounded-xl border text-center ${subCardClass}`}>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                  1 · Molase/Gula
                </span>
                <span className="text-base font-bold font-mono tabular-nums text-amber-600 dark:text-amber-400">
                  {formulaCalc.molassesKg} kg
                </span>
              </div>
              <div className={`p-3 rounded-xl border text-center ${subCardClass}`}>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                  3 · Kulit Buah/Sayur
                </span>
                <span className="text-base font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                  {formulaCalc.peelsKg} kg
                </span>
              </div>
              <div className={`p-3 rounded-xl border text-center ${subCardClass}`}>
                <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                  10 · Air Bersih
                </span>
                <span className="text-base font-bold font-mono tabular-nums text-cyan-600 dark:text-cyan-400">
                  {formulaCalc.waterLiters} L
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-xs space-y-1.5">
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-300">Wadah Ideal (+20% ruang gas):</span>
                <strong className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  Min. {formulaCalc.recommendedContainerLiters} Liter
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-300">Estimasi Panen Enzim Murni:</span>
                <strong className="font-mono tabular-nums text-emerald-700 dark:text-emerald-300">
                  {formulaCalc.estimatedEnzymeLiters} Liter
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600 dark:text-slate-300">Ampas Pakan Maggot BSF / Kompos:</span>
                <strong className="font-mono tabular-nums text-slate-900 dark:text-slate-100">
                  {formulaCalc.organicAmpasKg} kg
                </strong>
              </div>
              <div className="flex justify-between border-t border-emerald-500/20 pt-1.5">
                <span className="text-slate-600 dark:text-slate-300">Proyeksi Nilai Ekonomi Bersih:</span>
                <strong className="font-mono tabular-nums text-emerald-700 dark:text-emerald-300">
                  Rp {formulaCalc.netValueBenefitRp.toLocaleString("id-ID")}
                </strong>
              </div>
            </div>

            <button
              type="button"
              onClick={handleStartNewBatchAndLog}
              className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>
                Mulai Batch &amp; Catat +{formulaCalc.pointsReward} Poin Sirkular
              </span>
            </button>

            {batchLoggedNotice && (
              <div className="p-3 rounded-xl border border-emerald-500/40 bg-emerald-500/15 text-xs text-emerald-800 dark:text-emerald-200 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <span>{batchLoggedNotice}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right: Cost Savings Recharts + Active 90-Day Batch Monitor (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Economic Impact Chart */}
          <div className={`rounded-2xl border p-5 space-y-4 ${cardClass}`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
              <div>
                <h2 className="text-sm font-bold flex items-center gap-2 text-slate-900 dark:text-slate-100">
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                  <span>Efisiensi Biaya Kimia vs Eco Enzim di Taman Kuliner (Rp Ribu/Bulan)</span>
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Perbandingan belanja pembersih kimia komersial melawan produksi Eco Enzim mandiri
                </p>
              </div>
              <span className="font-mono text-xs font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                Hemat Rp {totalCommunitySavings.savings.toLocaleString("id-ID")}/bln
              </span>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 4 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke={isDarkMode ? "#1e293b" : "#e2e8f0"}
                  />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11, fill: isDarkMode ? "#94a3b8" : "#475569" }}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: isDarkMode ? "#94a3b8" : "#475569" }}
                    tickFormatter={(v) => `${v}rb`}
                  />
                  <Tooltip
                    formatter={(val: number, name: string) => [
                      `Rp ${(val * 1000).toLocaleString("id-ID")}`,
                      name === "KimiaKonvensional"
                        ? "Biaya Kimia Konvensional"
                        : name === "BiayaEcoEnzim"
                        ? "Biaya Produksi Eco Enzim"
                        : "Penghematan Bersih",
                    ]}
                    contentStyle={{
                      backgroundColor: isDarkMode ? "#0f172a" : "#ffffff",
                      borderColor: isDarkMode ? "#334155" : "#e2e8f0",
                      borderRadius: "10px",
                      fontSize: "12px",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
                  <Bar
                    dataKey="KimiaKonvensional"
                    name="Biaya Kimia Konvensional"
                    fill="#94a3b8"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="BiayaEcoEnzim"
                    name="Biaya Eco Enzim"
                    fill="#f59e0b"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="Penghematan"
                    name="Penghematan Sirkular"
                    fill="#10b981"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 90-Day Batch Fermentation Monitor */}
          <div className={`rounded-2xl border p-5 space-y-3.5 ${cardClass}`}>
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Timer className="w-4 h-4 text-amber-500" />
                <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                  Pelacak Fermentasi 90 Hari (sikluskita.tamankuliner.com)
                </h2>
              </div>
              <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                Target pH &lt; 4.0
              </span>
            </div>

            <div className="space-y-3">
              {batches.map((batch) => {
                const progress = Math.min(100, Math.round((batch.daysElapsed / batch.targetDays) * 100));
                const isReady = batch.daysElapsed >= 90 || batch.status === "READY_HARVEST";
                return (
                  <div
                    key={batch.id}
                    className={`rounded-xl border p-3.5 space-y-2.5 ${subCardClass}`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-emerald-600 dark:text-emerald-400">
                            {batch.batchCode}
                          </span>
                          <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                            {batch.title}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {batch.sourceHub} · {batch.peelsKg} kg bahan · Est. panen{" "}
                          <span className="font-mono font-semibold">
                            {batch.estimatedYieldLiters} L
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 self-start sm:self-center">
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                            isReady
                              ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40"
                              : "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/40"
                          }`}
                        >
                          {batch.aromaStatus} · pH {batch.phLevel}
                        </span>
                        {!isReady && (
                          <button
                            type="button"
                            onClick={() => handleAdvanceDay(batch.id)}
                            className="px-2.5 py-1 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-[11px] font-semibold hover:opacity-90 transition cursor-pointer"
                          >
                            +15 Hari
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[11px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        <span>
                          Hari {batch.daysElapsed} / {batch.targetDays}
                        </span>
                        <span>{progress}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isReady ? "bg-emerald-500" : "bg-amber-500"
                          }`}
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Dilution Playbook & Material Quality Checklist */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Dilution Applications (7 cols) */}
        <div className={`lg:col-span-7 rounded-2xl border p-5 space-y-4 ${cardClass}`}>
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Droplets className="w-4 h-4 text-cyan-500" />
              <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                Panduan Pengenceran &amp; Aplikasi Operasional
              </h2>
            </div>
            <span className="text-[11px] text-slate-400">Klik aplikasi untuk detail</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {ECO_ENZYME_APPLICATIONS.map((app) => {
              const active = app.id === selectedAppId;
              return (
                <button
                  key={app.id}
                  type="button"
                  onClick={() => setSelectedAppId(app.id)}
                  className={`p-3 rounded-xl border text-left transition cursor-pointer space-y-1 ${
                    active
                      ? "border-emerald-500 bg-emerald-500/10"
                      : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-900 dark:text-slate-100">
                      {app.title}
                    </span>
                    <span className="font-mono text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      {app.dilutionRatio.split(" ")[0]} {app.dilutionRatio.split(" ")[1]}{" "}
                      {app.dilutionRatio.split(" ")[2]}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {app.targetUser} · Hemat{" "}
                    <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                      Rp {app.monthlySavingsRp.toLocaleString("id-ID")}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="p-3.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 text-xs space-y-1">
            <div className="font-bold text-slate-900 dark:text-slate-100">
              {selectedApplication.title} — Takaran {selectedApplication.dilutionRatio}
            </div>
            <p className="text-slate-600 dark:text-slate-300">
              {selectedApplication.circularBenefit}
            </p>
          </div>
        </div>

        {/* Do's and Don'ts Materials (5 cols) */}
        <div className={`lg:col-span-5 rounded-2xl border p-5 space-y-4 ${cardClass}`}>
          <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Standar Bahan Fermentasi Aman &amp; Higienis
            </h2>
          </div>

          <div className="space-y-3">
            <div className="p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 space-y-2">
              <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Bahan Direkomendasikan (Tong Hijau Segar)</span>
              </div>
              <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-200">
                {ECO_ENZYME_ALLOWED_ITEMS.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-emerald-500 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-3.5 rounded-xl border border-rose-500/30 bg-rose-500/10 space-y-2">
              <div className="text-xs font-bold text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                <XCircle className="w-4 h-4" />
                <span>Bahan Dilarang (Dialihkan ke BSF / Residu)</span>
              </div>
              <ul className="space-y-1 text-xs text-slate-700 dark:text-slate-200">
                {ECO_ENZYME_FORBIDDEN_ITEMS.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-rose-500 font-bold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
