/**
 * SDGs 2030 Alignment & Impact View
 * SiklusKita - Intelligent Waste & Resource Infrastructure
 */

import React, { useMemo, useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  ArrowUpRight,
  CheckCircle2,
  FileDown,
  Globe,
  Layers,
  Leaf,
  Scale,
  Target,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { NavTab, WasteLogEntry } from "../types";
import {
  FOUR_BIN_SDG_MAPPING,
  SIKLUSKITA_SDGS,
  computeSdgLiveMetrics,
} from "../data/sdgsData";

interface SdgsViewProps {
  isDarkMode: boolean;
  wasteLogs: WasteLogEntry[];
  userPoints: number;
  onNavigateTab: (tab: NavTab) => void;
}

type PriorityFilter = "ALL" | "UTAMA" | "PENDUKUNG";

export const SdgsView: React.FC<SdgsViewProps> = ({
  isDarkMode,
  wasteLogs,
  userPoints,
  onNavigateTab,
}) => {
  const [selectedSdgNumber, setSelectedSdgNumber] = useState<number>(12);
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("ALL");
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const liveImpact = useMemo(
    () => computeSdgLiveMetrics(wasteLogs, userPoints),
    [wasteLogs, userPoints]
  );

  const filteredSdgs = useMemo(() => {
    if (priorityFilter === "ALL") return SIKLUSKITA_SDGS;
    return SIKLUSKITA_SDGS.filter((s) => s.priority === priorityFilter);
  }, [priorityFilter]);

  const selectedSdg = useMemo(() => {
    return (
      SIKLUSKITA_SDGS.find((s) => s.number === selectedSdgNumber) ||
      SIKLUSKITA_SDGS[0]
    );
  }, [selectedSdgNumber]);

  const selectedMetric = useMemo(() => {
    return liveImpact.sdgMetrics.find((m) => m.sdgNumber === selectedSdg.number);
  }, [liveImpact.sdgMetrics, selectedSdg.number]);

  const avgAlignmentScore = useMemo(() => {
    const sum = liveImpact.sdgMetrics.reduce((acc, m) => acc + m.score, 0);
    return Math.round(sum / liveImpact.sdgMetrics.length);
  }, [liveImpact.sdgMetrics]);

  const handleExportPdf = () => {
    try {
      const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

      // Header bar
      doc.setFillColor(16, 149, 107);
      doc.rect(0, 0, 210, 8, "F");
      doc.setFillColor(25, 72, 106);
      doc.rect(0, 8, 210, 1.5, "F");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.setTextColor(15, 76, 92);
      doc.text("LAPORAN PENYELARASAN SDGs PBB 2030", 14, 20);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(100, 116, 139);
      doc.text(
        "SiklusKita - Intelligent Waste & Resource Infrastructure | Pilot: Kebayoran Baru, Melawai Blok M Square",
        14,
        25.5
      );
      doc.text(
        `Total Terpilah: ${liveImpact.totalKg.toFixed(2)} kg | Reduksi CO2e: ${liveImpact.totalCo2eKg.toFixed(2)} kg | Poin: ${userPoints} Pts | Skor Indeks Rata-rata: ${avgAlignmentScore}%`,
        14,
        30.5
      );

      autoTable(doc, {
        startY: 36,
        head: [["SDG", "Tujuan", "Prioritas", "Indikator Sesi", "Skor", "Target PBB"]],
        body: SIKLUSKITA_SDGS.map((sdg) => {
          const metric = liveImpact.sdgMetrics.find((m) => m.sdgNumber === sdg.number);
          return [
            sdg.code,
            sdg.title,
            sdg.priority,
            metric ? `${metric.metricLabel}: ${metric.metricValue}` : "-",
            `${metric?.score ?? 0}%`,
            sdg.targets.map((t) => t.code).join(", "),
          ];
        }),
        headStyles: { fillColor: [25, 72, 106], textColor: [255, 255, 255], fontSize: 8 },
        bodyStyles: { fontSize: 7.6, textColor: [30, 41, 59], cellPadding: 2.2 },
        columnStyles: {
          0: { fontStyle: "bold", cellWidth: 16 },
          1: { cellWidth: 52 },
          2: { halign: "center", cellWidth: 20 },
          3: { cellWidth: 46 },
          4: { halign: "right", cellWidth: 14 },
          5: { cellWidth: 34 },
        },
        margin: { left: 14, right: 14 },
      });

      const afterY = (doc as any).lastAutoTable.finalY + 8;
      doc.setFont("helvetica", "bold");
      doc.setFontSize(9.5);
      doc.setTextColor(15, 76, 92);
      doc.text("PEMETAAN 4 TONG WARNA TERHADAP SDGs", 14, afterY);

      autoTable(doc, {
        startY: afterY + 3,
        head: [["Tong Warna", "Contoh Material", "SDG Terkait", "Jalur Pengolahan"]],
        body: FOUR_BIN_SDG_MAPPING.map((b) => [
          b.bin,
          b.examples,
          b.sdgNumbers.map((n) => `SDG ${n}`).join(", "),
          b.pathway,
        ]),
        headStyles: { fillColor: [16, 149, 107], textColor: [255, 255, 255], fontSize: 8 },
        bodyStyles: { fontSize: 7.5, textColor: [30, 41, 59], cellPadding: 2 },
        margin: { left: 14, right: 14 },
      });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6.5);
      doc.setTextColor(100, 116, 139);
      doc.text(
        `Dicetak dari SiklusKita pada ${new Date().toLocaleDateString("id-ID")} | Greeneration Circle 2026 & DLH DKI Jakarta`,
        14,
        289
      );

      const filename = `SiklusKita_SDGs_2030_${new Date().toISOString().split("T")[0]}.pdf`;
      doc.save(filename);
      setExportNotice(`Rekap SDGs PDF berhasil diunduh (${filename}).`);
      setTimeout(() => setExportNotice(null), 4000);
    } catch (err) {
      console.error("Gagal mengekspor PDF SDGs:", err);
      setExportNotice("Gagal membuat PDF SDGs. Silakan coba kembali.");
    }
  };

  const cardSurface = isDarkMode
    ? "bg-slate-900 border-slate-800 text-slate-100"
    : "bg-white border-slate-200 text-slate-900";

  return (
    <div className="space-y-6">
      {/* Executive Header */}
      <section
        className={`rounded-2xl border p-5 sm:p-6 ${
          isDarkMode
            ? "bg-slate-900 border-slate-800"
            : "bg-white border-emerald-100 shadow-xs"
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <Globe className="w-4 h-4" />
              <span>Agenda Pembangunan Berkelanjutan PBB 2030</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
              SDGs dalam SiklusKita
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-2xl leading-relaxed">
              Pemetaan langsung <strong>7 Tujuan Pembangunan Berkelanjutan (SDGs)</strong> yang
              digerakkan oleh pemilahan 4 tong warna, Eco Enzim 1:3:10, MaggoCity BSF, dan
              infrastruktur data cerdas di pilot{" "}
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                Kebayoran Baru, Melawai Blok M Square
              </span>
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              id="btn-export-sdgs-pdf"
              type="button"
              onClick={handleExportPdf}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
            >
              <FileDown className="w-4 h-4" />
              <span>Unduh Rekap SDGs (PDF)</span>
            </button>
          </div>
        </div>

        {exportNotice && (
          <div
            role="status"
            className="mt-4 px-3 py-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-medium flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{exportNotice}</span>
          </div>
        )}

        {/* Live Session KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-5 pt-5 border-t border-slate-200 dark:border-slate-800">
          <div className="space-y-0.5">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-emerald-500" />
              Indeks Keselarasan Rata-rata
            </span>
            <p className="text-2xl font-bold tabular-nums">{avgAlignmentScore}%</p>
            <p className="text-[11px] text-slate-400">Dari 7 SDGs aktif</p>
          </div>
          <div className="space-y-0.5">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Scale className="w-3.5 h-3.5 text-amber-500" />
              Total Sampah Terpilah
            </span>
            <p className="text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {liveImpact.totalKg.toFixed(1)} kg
            </p>
            <p className="text-[11px] text-slate-400">{wasteLogs.length} log transaksi</p>
          </div>
          <div className="space-y-0.5">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Leaf className="w-3.5 h-3.5 text-teal-500" />
              Emisi CO₂e Terhindar
            </span>
            <p className="text-2xl font-bold tabular-nums text-teal-600 dark:text-teal-400">
              {liveImpact.totalCo2eKg.toFixed(1)} kg
            </p>
            <p className="text-[11px] text-slate-400">Mendukung SDG 13</p>
          </div>
          <div className="space-y-0.5">
            <span className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-sky-500" />
              Kolaborasi Pilot
            </span>
            <p className="text-2xl font-bold tabular-nums">1.240 KK</p>
            <p className="text-[11px] text-slate-400">5 mitra multi-pihak (SDG 17)</p>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          {(
            [
              { id: "ALL", label: "Semua SDGs (7)" },
              { id: "UTAMA", label: "Prioritas Utama (3)" },
              { id: "PENDUKUNG", label: "Pendukung (4)" },
            ] as { id: PriorityFilter; label: string }[]
          ).map((tab) => {
            const active = priorityFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setPriorityFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  active
                    ? "bg-emerald-600 text-white"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <span className="text-xs text-slate-500 dark:text-slate-400">
          Pilih kartu SDG untuk melihat rincian target resmi PBB &amp; modul terkait
        </span>
      </div>

      {/* SDG Color Tiles Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-3">
        {filteredSdgs.map((sdg) => {
          const metric = liveImpact.sdgMetrics.find((m) => m.sdgNumber === sdg.number);
          const isSelected = selectedSdg.number === sdg.number;
          return (
            <button
              key={sdg.number}
              id={`sdg-card-${sdg.number}`}
              type="button"
              onClick={() => setSelectedSdgNumber(sdg.number)}
              className={`group text-left rounded-2xl border overflow-hidden flex flex-col transition-all ${cardSurface} ${
                isSelected
                  ? "ring-2 ring-emerald-500 border-emerald-500 -translate-y-0.5 shadow-md"
                  : "hover:border-slate-400 dark:hover:border-slate-600 hover:-translate-y-0.5"
              }`}
            >
              <div
                className="px-3.5 py-3 text-white flex items-end justify-between"
                style={{ backgroundColor: sdg.color }}
              >
                <span className="text-3xl font-black leading-none tabular-nums">
                  {sdg.number}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-black/20 px-1.5 py-0.5 rounded">
                  {sdg.priority === "UTAMA" ? "Utama" : "Dukung"}
                </span>
              </div>

              <div className="p-3 flex-1 flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <h2 className="text-xs font-bold leading-snug line-clamp-2">
                    {sdg.title}
                  </h2>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400">
                    {metric?.metricLabel}:{" "}
                    <strong className="text-slate-800 dark:text-slate-200 tabular-nums">
                      {metric?.metricValue}
                    </strong>
                  </p>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] font-mono tabular-nums">
                    <span className="text-slate-400">Indeks</span>
                    <span className="font-bold">{metric?.score ?? 0}%</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${metric?.score ?? 0}%`,
                        backgroundColor: sdg.color,
                      }}
                    />
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </section>

      {/* Detail Panel + Live Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Selected SDG Detail */}
        <section className={`lg:col-span-7 rounded-2xl border overflow-hidden ${cardSurface}`}>
          <div
            className="px-5 py-4 text-white flex items-start justify-between gap-4"
            style={{ backgroundColor: selectedSdg.color }}
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider opacity-90">
                <span>{selectedSdg.code}</span>
                <span>•</span>
                <span>{selectedSdg.englishTitle}</span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold leading-tight">
                {selectedSdg.title}
              </h2>
            </div>
            <div className="text-right shrink-0">
              <span className="block text-[10px] uppercase tracking-wider opacity-85">
                Skor Sesi
              </span>
              <span className="text-2xl font-black tabular-nums">
                {selectedMetric?.score ?? 0}%
              </span>
            </div>
          </div>

          <div className="p-5 space-y-5">
            <p className="text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {selectedSdg.summary}
            </p>

            {/* Context & Regulation */}
            <div
              className={`rounded-xl border p-3.5 text-xs space-y-1.5 ${
                isDarkMode
                  ? "bg-slate-950/70 border-slate-800"
                  : "bg-slate-50 border-slate-200"
              }`}
            >
              <p className="text-slate-700 dark:text-slate-200">
                <strong>Konteks DKI Jakarta:</strong> {selectedSdg.jakartaContext}
              </p>
              <p className="text-slate-500 dark:text-slate-400">
                <strong>Acuan Kebijakan:</strong> {selectedSdg.regulationLink}
              </p>
            </div>

            {/* UN Targets List */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                <span>Target Resmi PBB &amp; Peran SiklusKita</span>
              </h3>
              <div className="space-y-2.5">
                {selectedSdg.targets.map((target) => (
                  <div
                    key={target.code}
                    className={`rounded-xl border p-3.5 space-y-1 ${
                      isDarkMode
                        ? "bg-slate-950/50 border-slate-800"
                        : "bg-white border-slate-200"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="text-[11px] font-bold px-2 py-0.5 rounded text-white font-mono"
                        style={{ backgroundColor: selectedSdg.color }}
                      >
                        Target {target.code}
                      </span>
                      <span className="text-xs font-bold">{target.title}</span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {target.description}
                    </p>
                    <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium pt-0.5">
                      → {target.sikluskitaRole}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Linked Platform Modules */}
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block">
                Buka Modul Terkait di SiklusKita
              </span>
              <div className="flex flex-wrap gap-2">
                {selectedSdg.linkedModules.map((mod) => (
                  <button
                    key={mod.tab}
                    type="button"
                    onClick={() => onNavigateTab(mod.tab)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                      isDarkMode
                        ? "bg-slate-800 border-slate-700 text-slate-100 hover:border-emerald-500 hover:text-emerald-300"
                        : "bg-slate-50 border-slate-200 text-slate-800 hover:border-emerald-400 hover:bg-emerald-50 hover:text-emerald-800"
                    }`}
                  >
                    <span>{mod.label}</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Live SDG Impact Chart */}
        <section className={`lg:col-span-5 rounded-2xl border p-5 flex flex-col gap-4 ${cardSurface}`}>
          <div>
            <h2 className="text-sm font-bold">Indeks Kontribusi Langsung per SDG</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Dihitung otomatis dari {wasteLogs.length} log sampah, total{" "}
              {liveImpact.totalKg.toFixed(1)} kg terpilah, dan {userPoints} poin aktif.
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={liveImpact.sdgMetrics}
                margin={{ top: 8, right: 12, left: -18, bottom: 4 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={isDarkMode ? "#1e293b" : "#e2e8f0"}
                  vertical={false}
                />
                <XAxis
                  dataKey="shortLabel"
                  tick={{ fill: isDarkMode ? "#94a3b8" : "#475569", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: isDarkMode ? "#94a3b8" : "#475569", fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: isDarkMode ? "rgba(148,163,184,0.08)" : "rgba(15,23,42,0.04)" }}
                  contentStyle={{
                    backgroundColor: isDarkMode ? "#0f172a" : "#ffffff",
                    borderColor: isDarkMode ? "#334155" : "#e2e8f0",
                    borderRadius: 12,
                    fontSize: 12,
                    color: isDarkMode ? "#f8fafc" : "#0f172a",
                  }}
                  formatter={(value: any, _name: any, item: any) => [
                    `${value}% (${item?.payload?.metricLabel}: ${item?.payload?.metricValue})`,
                    "Indeks",
                  ]}
                />
                <Bar
                  dataKey="score"
                  radius={[8, 8, 0, 0]}
                  onClick={(entry: any) => {
                    if (entry?.sdgNumber) setSelectedSdgNumber(entry.sdgNumber);
                  }}
                  className="cursor-pointer"
                >
                  {liveImpact.sdgMetrics.map((metric) => (
                    <Cell
                      key={metric.sdgNumber}
                      fill={metric.color}
                      fillOpacity={selectedSdg.number === metric.sdgNumber ? 1 : 0.72}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div
            className={`mt-auto rounded-xl border p-3.5 text-xs space-y-1 ${
              isDarkMode
                ? "bg-slate-950/60 border-slate-800 text-slate-300"
                : "bg-emerald-50/60 border-emerald-200/80 text-slate-700"
            }`}
          >
            <p className="font-semibold text-emerald-700 dark:text-emerald-400">
              Cara Meningkatkan Skor SDGs Anda
            </p>
            <p className="leading-relaxed">
              Setiap setoran baru di <strong>AI Scanner</strong>, <strong>Eco Enzim</strong>,
              atau <strong>BSU Krisis Planet</strong> otomatis memperbarui indeks SDG 12, 13, 6,
              dan 8 pada grafik ini.
            </p>
          </div>
        </section>
      </div>

      {/* 4-Bin Color Taxonomy to SDGs */}
      <section className={`rounded-2xl border p-5 space-y-4 ${cardSurface}`}>
        <div>
          <h2 className="text-sm font-bold">
            Keterkaitan Pemilahan 4 Tong Warna dengan SDGs
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Setiap keputusan pemilahan di rumah atau kawasan kuliner berdampak langsung pada
            target pembangunan berkelanjutan.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {FOUR_BIN_SDG_MAPPING.map((item) => (
            <div
              key={item.bin}
              className={`rounded-xl border p-4 space-y-2.5 ${item.colorClass}`}
            >
              <div className="flex items-center gap-2">
                <span className={`w-3 h-3 rounded-full shrink-0 ${item.dotClass}`} />
                <h3 className="text-xs font-bold">{item.bin}</h3>
              </div>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                {item.examples}
              </p>
              <p className="text-[11px] font-medium text-slate-800 dark:text-slate-200">
                Jalur: {item.pathway}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {item.sdgNumbers.map((num) => {
                  const def = SIKLUSKITA_SDGS.find((s) => s.number === num);
                  return (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setSelectedSdgNumber(num)}
                      className="text-[10px] font-bold px-2 py-0.5 rounded text-white hover:opacity-90 transition-opacity"
                      style={{ backgroundColor: def?.color || "#10956b" }}
                    >
                      SDG {num}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
