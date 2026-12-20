/**
 * Municipal Audit Export Modal (CSV & PDF)
 * Generates tamper-evident waste log audit exports compliant with DLH DKI Jakarta reporting standards.
 */

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Eye,
  FileDown,
  FileSpreadsheet,
  Filter,
  ShieldCheck,
  Table,
  X,
} from "lucide-react";
import { WasteLogEntry } from "../types";
import {
  computeAuditDatasetChecksum,
  computeWasteLogAuditSummary,
  downloadWasteLogsCSV,
  generateWasteLogsCSV,
} from "../utils/csvExporter";
import { generateMonthlyWasteReportPDF } from "../utils/pdfReportGenerator";

interface MunicipalAuditExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  wasteLogs: WasteLogEntry[];
  isDarkMode: boolean;
}

type SyncFilter = "ALL" | "SYNCED" | "PENDING";
type PreviewMode = "NONE" | "CSV" | "PDF";

export const MunicipalAuditExportModal: React.FC<MunicipalAuditExportModalProps> = ({
  isOpen,
  onClose,
  wasteLogs,
  isDarkMode,
}) => {
  const todayIso = new Date().toISOString().split("T")[0];
  const defaultRefId = `SKK-AUD-${todayIso.replace(/-/g, "")}-${String(wasteLogs.length).padStart(3, "0")}`;

  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [facilityFilter, setFacilityFilter] = useState<string>("ALL");
  const [syncFilter, setSyncFilter] = useState<SyncFilter>("ALL");

  const [auditReferenceId, setAuditReferenceId] = useState<string>(defaultRefId);
  const [reportingZone, setReportingZone] = useState<string>(
    "Kebayoran Baru, Melawai Blok M Square, Jakarta Selatan, DKI Jakarta"
  );
  const [auditorName, setAuditorName] = useState<string>(
    "Subdit Pengurangan Sampah • DLH DKI Jakarta"
  );
  const [regulationRef, setRegulationRef] = useState<string>(
    "Perda DKI No. 3/2013 & Pergub DKI No. 77/2020"
  );
  const [periodLabel, setPeriodLabel] = useState<string>(
    new Date().toLocaleDateString("id-ID", { month: "long", year: "numeric" })
  );
  const [notes, setNotes] = useState<string>(
    "Ekspor data audit operasional pemilahan sampah sumber wilayah percontohan untuk verifikasi dinas terkait."
  );

  // CSV options
  const [delimiter, setDelimiter] = useState<"," | ";">(",");
  const [includeBOM, setIncludeBOM] = useState<boolean>(true);
  const [includeAuditHeader, setIncludeAuditHeader] = useState<boolean>(true);
  const [includeSummaryRow, setIncludeSummaryRow] = useState<boolean>(true);

  // PDF options
  const [includeFacilityBreakdown, setIncludeFacilityBreakdown] = useState<boolean>(true);
  const [includeHashes, setIncludeHashes] = useState<boolean>(true);
  const [includeSignatures, setIncludeSignatures] = useState<boolean>(true);

  // Integrity & preview states
  const [datasetChecksum, setDatasetChecksum] = useState<string>("Menghitung SHA-256...");
  const [copiedDigest, setCopiedDigest] = useState<boolean>(false);
  const [previewMode, setPreviewMode] = useState<PreviewMode>("NONE");
  const [pdfPreviewUrl, setPdfPreviewUrl] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState<"CSV" | "PDF" | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const uniqueCategories = useMemo(
    () => Array.from(new Set(wasteLogs.map((l) => l.category).filter(Boolean))).sort(),
    [wasteLogs]
  );

  const uniqueFacilities = useMemo(
    () => Array.from(new Set(wasteLogs.map((l) => l.facility).filter(Boolean))).sort(),
    [wasteLogs]
  );

  const filteredLogs = useMemo(() => {
    return wasteLogs.filter((log) => {
      if (categoryFilter !== "ALL" && log.category !== categoryFilter) return false;
      if (facilityFilter !== "ALL" && log.facility !== facilityFilter) return false;
      if (syncFilter === "SYNCED" && !log.synced) return false;
      if (syncFilter === "PENDING" && log.synced) return false;
      return true;
    });
  }, [wasteLogs, categoryFilter, facilityFilter, syncFilter]);

  const summary = useMemo(() => computeWasteLogAuditSummary(filteredLogs), [filteredLogs]);

  // Compute live SHA-256 digest of the filtered audit dataset
  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    computeAuditDatasetChecksum(filteredLogs).then((digest) => {
      if (active) setDatasetChecksum(digest);
    });
    return () => {
      active = false;
    };
  }, [filteredLogs, isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  // Revoke PDF object URL on cleanup or modal close
  useEffect(() => {
    return () => {
      if (pdfPreviewUrl) URL.revokeObjectURL(pdfPreviewUrl);
    };
  }, [pdfPreviewUrl]);

  useEffect(() => {
    if (!isOpen && pdfPreviewUrl) {
      URL.revokeObjectURL(pdfPreviewUrl);
      setPdfPreviewUrl(null);
      setPreviewMode("NONE");
    }
  }, [isOpen, pdfPreviewUrl]);

  const csvPreviewLines = useMemo(() => {
    if (previewMode !== "CSV") return [];
    const { csvString } = generateWasteLogsCSV(filteredLogs.slice(0, 5), {
      delimiter,
      includeBOM: false,
      includeAuditHeader,
      includeSummaryRow,
      auditReferenceId,
      reportingZone,
      auditorName,
      regulationRef,
      datasetChecksum: datasetChecksum.length === 64 ? datasetChecksum : "",
    });
    return csvString.split("\r\n");
  }, [
    previewMode,
    filteredLogs,
    delimiter,
    includeAuditHeader,
    includeSummaryRow,
    auditReferenceId,
    reportingZone,
    auditorName,
    regulationRef,
    datasetChecksum,
  ]);

  if (!isOpen) return null;

  const buildPdfDoc = (checksum: string) =>
    generateMonthlyWasteReportPDF(filteredLogs, {
      reportType: "MUNICIPAL_AUDIT",
      periodLabel,
      neighborhood: reportingZone,
      auditReferenceId,
      auditorName,
      regulationRef,
      datasetChecksum: checksum,
      includeFacilityBreakdown,
      includeHashes,
      includeSignatures,
      includeAiInsights: false,
      notes,
    });

  const handleTogglePdfPreview = async () => {
    if (previewMode === "PDF") {
      setPreviewMode("NONE");
      return;
    }
    const checksum =
      datasetChecksum.length === 64
        ? datasetChecksum
        : await computeAuditDatasetChecksum(filteredLogs);
    const doc = buildPdfDoc(checksum);
    const blob = doc.output("blob");
    if (pdfPreviewUrl) URL.revokeObjectURL(pdfPreviewUrl);
    setPdfPreviewUrl(URL.createObjectURL(blob));
    setPreviewMode("PDF");
  };

  const handleExportCSV = async () => {
    setIsExporting("CSV");
    setFeedback(null);
    try {
      const checksum = await computeAuditDatasetChecksum(filteredLogs);
      const safeRef = auditReferenceId.replace(/[^a-zA-Z0-9_-]/g, "_") || todayIso;
      const result = downloadWasteLogsCSV(filteredLogs, {
        filename: `SiklusKita_Audit_${safeRef}.csv`,
        delimiter,
        includeBOM,
        includeAuditHeader,
        includeSummaryRow,
        auditReferenceId,
        reportingZone,
        auditorName,
        regulationRef,
        datasetChecksum: checksum,
      });
      setFeedback(
        `CSV Audit berhasil diunduh: ${result.filename} (${result.rowCount} entri, ${result.totalKg.toFixed(2)} kg).`
      );
    } catch (err) {
      console.error("Gagal mengekspor CSV audit:", err);
      setFeedback("Gagal membuat berkas CSV audit. Silakan coba kembali.");
    } finally {
      setIsExporting(null);
    }
  };

  const handleExportPDF = async () => {
    setIsExporting("PDF");
    setFeedback(null);
    try {
      const checksum = await computeAuditDatasetChecksum(filteredLogs);
      const safeRef = auditReferenceId.replace(/[^a-zA-Z0-9_-]/g, "_") || todayIso;
      const filename = `SiklusKita_Audit_${safeRef}.pdf`;
      const doc = buildPdfDoc(checksum);
      doc.save(filename);
      setFeedback(
        `Laporan PDF Audit berhasil diunduh: ${filename} (${summary.totalEntries} entri, ${summary.totalKg.toFixed(2)} kg).`
      );
    } catch (err) {
      console.error("Gagal membuat PDF audit:", err);
      setFeedback("Gagal membuat laporan PDF audit. Silakan coba kembali.");
    } finally {
      setIsExporting(null);
    }
  };

  const handleCopyDigest = async () => {
    if (datasetChecksum.length !== 64) return;
    try {
      await navigator.clipboard.writeText(datasetChecksum);
      setCopiedDigest(true);
      setTimeout(() => setCopiedDigest(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  const panelSurface = isDarkMode
    ? "bg-slate-900 border-slate-700 text-slate-100"
    : "bg-white border-slate-200 text-slate-900";

  const fieldClass = isDarkMode
    ? "w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100 outline-none focus:border-emerald-500"
    : "w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-emerald-500";

  return (
    <div
      id="municipal-audit-export-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Ekspor Audit Log Sampah (CSV & PDF)"
    >
      <div
        className={`w-full max-w-3xl max-h-[92vh] rounded-2xl border shadow-2xl flex flex-col overflow-hidden ${panelSurface}`}
      >
        {/* Header */}
        <div
          className={`px-5 py-4 border-b flex items-center justify-between gap-3 shrink-0 ${
            isDarkMode
              ? "bg-slate-950 border-slate-800"
              : "bg-emerald-50/70 border-emerald-100"
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/15 border border-emerald-500/30 flex items-center justify-center shrink-0">
              <ClipboardCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold tracking-tight truncate">
                Ekspor Audit Log Sampah (CSV &amp; PDF)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Format audit resmi DLH DKI Jakarta dengan filter, rekap fasilitas, dan checksum SHA-256
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal ekspor audit"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          {/* KPI Summary Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div
              className={`p-3 rounded-xl border ${
                isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-200"
              }`}
            >
              <span className="text-[10px] uppercase tracking-wide text-slate-500 font-semibold block">
                Entri Terfilter
              </span>
              <span className="text-lg font-bold tabular-nums">{summary.totalEntries}</span>
              <span className="text-[10px] text-slate-400 block">
                dari {wasteLogs.length} total log
              </span>
            </div>
            <div
              className={`p-3 rounded-xl border ${
                isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-200"
              }`}
            >
              <span className="text-[10px] uppercase tracking-wide text-slate-500 font-semibold block">
                Total Berat
              </span>
              <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {summary.totalKg.toFixed(2)} kg
              </span>
              <span className="text-[10px] text-slate-400 block">
                {summary.uniqueFacilities} fasilitas tujuan
              </span>
            </div>
            <div
              className={`p-3 rounded-xl border ${
                isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-200"
              }`}
            >
              <span className="text-[10px] uppercase tracking-wide text-slate-500 font-semibold block">
                Reduksi Emisi
              </span>
              <span className="text-lg font-bold text-teal-600 dark:text-teal-400 tabular-nums">
                {summary.totalCo2e.toFixed(2)} kg
              </span>
              <span className="text-[10px] text-slate-400 block">CO₂e terhindar</span>
            </div>
            <div
              className={`p-3 rounded-xl border ${
                isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-200"
              }`}
            >
              <span className="text-[10px] uppercase tracking-wide text-slate-500 font-semibold block">
                Sinkronisasi Cloud
              </span>
              <span className="text-lg font-bold tabular-nums">{summary.syncRatePercent}%</span>
              <span className="text-[10px] text-slate-400 block">
                {summary.syncedCount} sync • {summary.pendingCount} tertunda
              </span>
            </div>
          </div>

          {/* Dataset Filters */}
          <div
            className={`p-4 rounded-xl border space-y-3 ${
              isDarkMode ? "bg-slate-950/60 border-slate-800" : "bg-slate-50/70 border-slate-200"
            }`}
          >
            <div className="font-semibold flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Filter Cakupan Data Audit</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] text-slate-500 block">Kategori Sampah</label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className={fieldClass}
                >
                  <option value="ALL">Semua Kategori ({wasteLogs.length})</option>
                  {uniqueCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-500 block">Fasilitas Tujuan / TPS3R</label>
                <select
                  value={facilityFilter}
                  onChange={(e) => setFacilityFilter(e.target.value)}
                  className={fieldClass}
                >
                  <option value="ALL">Semua Fasilitas</option>
                  {uniqueFacilities.map((fac) => (
                    <option key={fac} value={fac}>
                      {fac}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-500 block">Status Sinkronisasi</label>
                <select
                  value={syncFilter}
                  onChange={(e) => setSyncFilter(e.target.value as SyncFilter)}
                  className={fieldClass}
                >
                  <option value="ALL">Semua Status</option>
                  <option value="SYNCED">Tersinkronisasi Cloud</option>
                  <option value="PENDING">Lokal / Tertunda</option>
                </select>
              </div>
            </div>
          </div>

          {/* Audit Metadata */}
          <div className="space-y-3">
            <h3 className="font-semibold text-xs uppercase tracking-wide text-slate-500">
              Identitas &amp; Parameter Audit
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] text-slate-500 block">Nomor Referensi Audit</label>
                <input
                  type="text"
                  value={auditReferenceId}
                  onChange={(e) => setAuditReferenceId(e.target.value)}
                  className={`${fieldClass} font-mono`}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-500 block">Periode Pelaporan</label>
                <input
                  type="text"
                  value={periodLabel}
                  onChange={(e) => setPeriodLabel(e.target.value)}
                  className={fieldClass}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-500 block">Wilayah / Zona Pilot</label>
                <input
                  type="text"
                  value={reportingZone}
                  onChange={(e) => setReportingZone(e.target.value)}
                  className={fieldClass}
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-500 block">Unit / Auditor Penerima</label>
                <input
                  type="text"
                  value={auditorName}
                  onChange={(e) => setAuditorName(e.target.value)}
                  className={fieldClass}
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-[11px] text-slate-500 block">Acuan Regulasi</label>
                <input
                  type="text"
                  value={regulationRef}
                  onChange={(e) => setRegulationRef(e.target.value)}
                  className={fieldClass}
                />
              </div>
              <div className="space-y-1 sm:col-span-2">
                <label className="text-[11px] text-slate-500 block">Catatan Audit (opsional)</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className={fieldClass}
                />
              </div>
            </div>
          </div>

          {/* Export Format Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div
              className={`p-3.5 rounded-xl border space-y-2.5 ${
                isDarkMode ? "bg-slate-950/60 border-slate-800" : "bg-slate-50/70 border-slate-200"
              }`}
            >
              <div className="font-semibold flex items-center gap-1.5 text-teal-700 dark:text-teal-300">
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Opsi Berkas CSV</span>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] text-slate-500 block">Pemisah Kolom</label>
                <select
                  value={delimiter}
                  onChange={(e) => setDelimiter(e.target.value as "," | ";")}
                  className={`${fieldClass} font-mono`}
                >
                  <option value=",">Koma (,) — Standar RFC 4180</option>
                  <option value=";">Titik koma (;) — Excel Indonesia</option>
                </select>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeAuditHeader}
                  onChange={(e) => setIncludeAuditHeader(e.target.checked)}
                  className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                />
                <span>Sertakan header metadata &amp; digest audit</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeSummaryRow}
                  onChange={(e) => setIncludeSummaryRow(e.target.checked)}
                  className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                />
                <span>Sertakan baris total rekapitulasi</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeBOM}
                  onChange={(e) => setIncludeBOM(e.target.checked)}
                  className="rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                />
                <span>UTF-8 BOM untuk kompatibilitas Excel</span>
              </label>
            </div>

            <div
              className={`p-3.5 rounded-xl border space-y-2.5 ${
                isDarkMode ? "bg-slate-950/60 border-slate-800" : "bg-slate-50/70 border-slate-200"
              }`}
            >
              <div className="font-semibold flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300">
                <FileDown className="w-3.5 h-3.5" />
                <span>Opsi Laporan PDF</span>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeFacilityBreakdown}
                  onChange={(e) => setIncludeFacilityBreakdown(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span>Tabel rekapitulasi penyaluran per fasilitas</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeHashes}
                  onChange={(e) => setIncludeHashes(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span>Kolom segel hash SHA-256 tiap transaksi</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeSignatures}
                  onChange={(e) => setIncludeSignatures(e.target.checked)}
                  className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span>Blok pengesahan operator, TPS3R &amp; DLH</span>
              </label>
              <div className="pt-1 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewMode((m) => (m === "CSV" ? "NONE" : "CSV"))}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors ${
                    previewMode === "CSV"
                      ? "bg-teal-600 border-teal-600 text-white"
                      : isDarkMode
                      ? "border-slate-700 hover:bg-slate-800"
                      : "border-slate-300 bg-white hover:bg-slate-100"
                  }`}
                >
                  <Table className="w-3.5 h-3.5" />
                  <span>Pratinjau CSV</span>
                </button>
                <button
                  type="button"
                  onClick={handleTogglePdfPreview}
                  disabled={filteredLogs.length === 0}
                  className={`flex-1 inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors disabled:opacity-40 ${
                    previewMode === "PDF"
                      ? "bg-emerald-600 border-emerald-600 text-white"
                      : isDarkMode
                      ? "border-slate-700 hover:bg-slate-800"
                      : "border-slate-300 bg-white hover:bg-slate-100"
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Pratinjau PDF</span>
                </button>
              </div>
            </div>
          </div>

          {/* Dataset SHA-256 Digest */}
          <div
            className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
              isDarkMode
                ? "bg-emerald-950/25 border-emerald-800/50"
                : "bg-emerald-50/60 border-emerald-200"
            }`}
          >
            <div className="flex items-start gap-2 min-w-0">
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <span className="text-[11px] font-semibold block">
                  Digest Integritas Dataset (SHA-256)
                </span>
                <code className="text-[10px] font-mono break-all text-slate-600 dark:text-slate-300">
                  {datasetChecksum}
                </code>
              </div>
            </div>
            <button
              type="button"
              onClick={handleCopyDigest}
              className="self-start sm:self-center inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-500/30 bg-white dark:bg-slate-900 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-slate-800 shrink-0"
            >
              {copiedDigest ? (
                <>
                  <Check className="w-3 h-3" />
                  <span>Disalin</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Salin</span>
                </>
              )}
            </button>
          </div>

          {/* Inline Preview Panel */}
          {previewMode === "CSV" && (
            <div className="rounded-xl bg-slate-950 border border-slate-800 p-3 font-mono text-[10px] text-slate-300 overflow-x-auto max-h-48 space-y-0.5">
              {csvPreviewLines.map((line, i) => (
                <div
                  key={i}
                  className={
                    line.startsWith("#")
                      ? "text-emerald-400"
                      : i === (includeAuditHeader ? 8 : 0)
                      ? "text-teal-300 font-bold"
                      : "text-slate-300"
                  }
                >
                  {line}
                </div>
              ))}
            </div>
          )}

          {previewMode === "PDF" && pdfPreviewUrl && (
            <div className="rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700 bg-slate-100 h-80">
              <iframe
                src={pdfPreviewUrl}
                title="Pratinjau Laporan PDF Audit"
                className="w-full h-full"
              />
            </div>
          )}

          {/* Success / Error Feedback */}
          {feedback && (
            <div
              role="status"
              className={`p-3 rounded-xl border flex items-center gap-2 font-medium ${
                feedback.startsWith("Gagal")
                  ? "bg-rose-500/10 border-rose-500/30 text-rose-700 dark:text-rose-300"
                  : "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
              }`}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{feedback}</span>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div
          className={`px-5 py-3.5 border-t flex flex-col sm:flex-row items-center justify-between gap-2.5 shrink-0 ${
            isDarkMode ? "bg-slate-950 border-slate-800" : "bg-slate-50 border-slate-200"
          }`}
        >
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Tutup
          </button>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              id="btn-audit-download-csv"
              type="button"
              onClick={handleExportCSV}
              disabled={isExporting !== null || filteredLogs.length === 0}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-40 text-white text-xs font-bold transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>{isExporting === "CSV" ? "Membuat CSV..." : "Unduh CSV Audit"}</span>
            </button>

            <button
              id="btn-audit-download-pdf"
              type="button"
              onClick={handleExportPDF}
              disabled={isExporting !== null || filteredLogs.length === 0}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-bold transition-colors"
            >
              <FileDown className="w-4 h-4" />
              <span>{isExporting === "PDF" ? "Membuat PDF..." : "Unduh PDF Audit"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
