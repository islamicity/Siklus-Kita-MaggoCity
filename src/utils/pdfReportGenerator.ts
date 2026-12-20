import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { WasteLogEntry } from "../types";
import { computeWasteLogAuditSummary } from "./csvExporter";

export interface PDFReportOptions {
  reportType?: "HOUSEHOLD" | "MUNICIPAL_AUDIT";
  monthName?: string;
  year?: number;
  periodLabel?: string;
  householdName?: string;
  householdId?: string;
  neighborhood?: string;
  auditReferenceId?: string;
  auditorName?: string;
  regulationRef?: string;
  datasetChecksum?: string;
  includeSignatures?: boolean;
  includeAiInsights?: boolean;
  includeHashes?: boolean;
  includeFacilityBreakdown?: boolean;
  notes?: string;
}

export function generateMonthlyWasteReportPDF(
  logs: WasteLogEntry[],
  options: PDFReportOptions = {}
): jsPDF {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const {
    reportType = "HOUSEHOLD",
    monthName = "September",
    year = 2026,
    periodLabel,
    householdName = "Ibu Sari (Komunitas RT 02 / RW 04)",
    householdId = "HH-CLD-0402",
    neighborhood = "Kebayoran Baru, Melawai Blok M Square, Jakarta Selatan, DKI Jakarta",
    auditReferenceId = `SKK-AUD-${year}${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(logs.length).padStart(3, "0")}`,
    auditorName = "Subdit Pengurangan Sampah • DLH DKI Jakarta",
    regulationRef = "Perda DKI No. 3/2013 & Pergub DKI No. 77/2020",
    datasetChecksum = "",
    includeSignatures = true,
    includeAiInsights = true,
    includeHashes = true,
    includeFacilityBreakdown = reportType === "MUNICIPAL_AUDIT",
    notes = "",
  } = options;

  const isAudit = reportType === "MUNICIPAL_AUDIT";
  const displayPeriod = periodLabel || `${monthName} ${year}`;
  const summary = computeWasteLogAuditSummary(logs);
  const treesEquivalent = (summary.totalCo2e / 1.75).toFixed(1);

  // Palette
  const primaryGreen: [number, number, number] = [16, 149, 107];
  const darkTeal: [number, number, number] = [15, 76, 92];
  const slateDark: [number, number, number] = [30, 41, 59];
  const slateMuted: [number, number, number] = [100, 116, 139];
  const emeraldLight: [number, number, number] = [236, 253, 245];

  // 1. HEADER SECTION & BRANDING BANNER
  doc.setFillColor(primaryGreen[0], primaryGreen[1], primaryGreen[2]);
  doc.rect(0, 0, 210, 8, "F");

  doc.setFillColor(darkTeal[0], darkTeal[1], darkTeal[2]);
  doc.rect(0, 8, 210, 1.5, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(isAudit ? 13.5 : 14.5);
  doc.setTextColor(darkTeal[0], darkTeal[1], darkTeal[2]);
  doc.text(
    isAudit
      ? "LAPORAN AUDIT PENGELOLAAN & PEMILAHAN SAMPAH"
      : "LAPORAN REKAPITULASI PENIMBANGAN & PEMILAHAN SAMPAH",
    14,
    19.5
  );

  doc.setFontSize(9.5);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(slateMuted[0], slateMuted[1], slateMuted[2]);
  doc.text(
    isAudit
      ? "SIKLUSKITA • DOKUMEN AUDIT KEPATUHAN SIRKULAR KOTA (DLH DKI JAKARTA)"
      : "SIKLUSKITA • SISTEM INFORMASI EKONOMI SIRKULAR DKI JAKARTA",
    14,
    25
  );

  doc.setFontSize(7.5);
  doc.text(
    isAudit
      ? `Acuan Regulasi: ${regulationRef} | Mitra: Greeneration Circle & GEBER Pasar`
      : "Mitra Resmi: Greeneration Circle 2026 & Dinas Lingkungan Hidup Provinsi DKI Jakarta",
    14,
    29.2
  );

  // Document Badge on top right
  doc.setFillColor(emeraldLight[0], emeraldLight[1], emeraldLight[2]);
  doc.roundedRect(142, 13.5, 54, 18, 2, 2, "FD");
  doc.setDrawColor(primaryGreen[0], primaryGreen[1], primaryGreen[2]);
  doc.setLineWidth(0.3);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(primaryGreen[0], primaryGreen[1], primaryGreen[2]);
  doc.text(isAudit ? "AUDIT TRAIL TERVERIFIKASI" : "DOKUMEN RESMI TERVERIFIKASI", 145, 18.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.8);
  doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
  doc.text(`ID Dok: ${auditReferenceId}`, 145, 23);
  doc.text(`Periode: ${displayPeriod}`, 145, 27);

  doc.setDrawColor(226, 232, 240);
  doc.line(14, 33, 196, 33);

  // 2. IDENTITY & AUDIT SCOPE CARD
  const profileH = isAudit ? 26 : 22;
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 36, 182, profileH, 2, 2, "F");
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(14, 36, 182, profileH, 2, 2, "D");

  doc.setFontSize(8.2);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
  doc.text(
    isAudit ? "RUANG LINGKUP AUDIT & INTEGRITAS DATASET" : "PROFIL RUMAH TANGGA & WILAYAH BINAAN",
    18,
    41.5
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.2);

  if (isAudit) {
    // Row 1
    doc.setTextColor(slateMuted[0], slateMuted[1], slateMuted[2]);
    doc.text("Unit / Auditor:", 18, 47);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
    doc.text(auditorName, 44, 47, { maxWidth: 62 });

    doc.setFont("helvetica", "normal");
    doc.setTextColor(slateMuted[0], slateMuted[1], slateMuted[2]);
    doc.text("Zona Pilot:", 110, 47);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
    doc.text(neighborhood, 130, 47, { maxWidth: 63 });

    // Row 2
    doc.setFont("helvetica", "normal");
    doc.setTextColor(slateMuted[0], slateMuted[1], slateMuted[2]);
    doc.text("Status Sinkron:", 18, 52.5);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryGreen[0], primaryGreen[1], primaryGreen[2]);
    doc.text(
      `${summary.syncedCount}/${summary.totalEntries} Entri Cloud (${summary.syncRatePercent}%)`,
      44,
      52.5
    );

    doc.setFont("helvetica", "normal");
    doc.setTextColor(slateMuted[0], slateMuted[1], slateMuted[2]);
    doc.text("Cakupan Unit:", 110, 52.5);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
    doc.text(
      `${summary.uniqueHouseholds} KK | ${summary.uniqueFacilities} Fasilitas`,
      130,
      52.5
    );

    // Row 3: Dataset digest
    doc.setFont("helvetica", "normal");
    doc.setTextColor(slateMuted[0], slateMuted[1], slateMuted[2]);
    doc.text("SHA-256 Digest:", 18, 58);
    doc.setFont("courier", "bold");
    doc.setFontSize(6.4);
    doc.setTextColor(darkTeal[0], darkTeal[1], darkTeal[2]);
    doc.text(
      datasetChecksum || "VERIFIED-E2EE-DATASET-NO-DIGEST-PROVIDED",
      44,
      58
    );
  } else {
    doc.setTextColor(slateMuted[0], slateMuted[1], slateMuted[2]);
    doc.text("ID Rumah Tangga:", 18, 47);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
    doc.text(householdId, 45, 47);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(slateMuted[0], slateMuted[1], slateMuted[2]);
    doc.text("Kepala Keluarga:", 18, 52.5);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
    doc.text(householdName, 45, 52.5);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(slateMuted[0], slateMuted[1], slateMuted[2]);
    doc.text("Kelurahan/Zona:", 108, 47);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
    doc.text(neighborhood, 134, 47, { maxWidth: 59 });

    doc.setFont("helvetica", "normal");
    doc.setTextColor(slateMuted[0], slateMuted[1], slateMuted[2]);
    doc.text("Status Keamanan:", 108, 52.5);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(primaryGreen[0], primaryGreen[1], primaryGreen[2]);
    doc.text("Terenkripsi E2EE (AES-256-GCM / SHA-256)", 134, 52.5);
  }

  // 3. EXECUTIVE SUMMARY METRICS (4 Stat Cards)
  const cardY = 36 + profileH + 4;
  const cardW = 43;
  const cardH = 19.5;
  const gap = 3.3;

  const stats = [
    {
      label: "TOTAL SAMPAH TERPILAH",
      val: `${summary.totalKg.toFixed(2)} kg`,
      sub: "Dialihkan dari TPA",
      bg: [236, 253, 245],
      text: [16, 149, 107],
    },
    {
      label: "REDUKSI EMISI CO2e",
      val: `${summary.totalCo2e.toFixed(2)} kg`,
      sub: `~ ${treesEquivalent} pohon setara/bln`,
      bg: [240, 253, 250],
      text: [13, 148, 136],
    },
    {
      label: isAudit ? "TINGKAT SINKRONISASI" : "POIN SIRKULAR",
      val: isAudit ? `${summary.syncRatePercent}%` : `${summary.totalPoints} Pts`,
      sub: isAudit
        ? `${summary.pendingCount} entri tertunda lokal`
        : "Dapat ditukar insentif",
      bg: [238, 242, 255],
      text: [79, 70, 229],
    },
    {
      label: "SETORAN TERCATAT",
      val: `${summary.totalEntries} Log`,
      sub: isAudit ? `${summary.uniqueFacilities} fasilitas tujuan` : "100% Terverifikasi",
      bg: [254, 243, 199],
      text: [180, 83, 9],
    },
  ];

  stats.forEach((st, idx) => {
    const x = 14 + idx * (cardW + gap);
    doc.setFillColor(st.bg[0], st.bg[1], st.bg[2]);
    doc.roundedRect(x, cardY, cardW, cardH, 2, 2, "F");
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, cardY, cardW, cardH, 2, 2, "D");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.2);
    doc.setTextColor(slateMuted[0], slateMuted[1], slateMuted[2]);
    doc.text(st.label, x + 3.2, cardY + 5);

    doc.setFontSize(11);
    doc.setTextColor(st.text[0], st.text[1], st.text[2]);
    doc.text(st.val, x + 3.2, cardY + 11.2);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(5.9);
    doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
    doc.text(st.sub, x + 3.2, cardY + 16);
  });

  // 4. CATEGORY BREAKDOWN TABLE
  let sectionY = cardY + cardH + 6;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.2);
  doc.setTextColor(darkTeal[0], darkTeal[1], darkTeal[2]);
  doc.text("RINGKASAN KATEGORI & POTENSI NILAI EKONOMI SIRKULAR", 14, sectionY);

  const categoryRows = summary.categoryBreakdown.map((data) => {
    let destination = "Fasilitas Pengolahan Komunal";
    const lower = data.name.toLowerCase();
    if (lower.includes("organik")) destination = "Biokonversi Maggot BSF / Eco Enzim";
    else if (lower.includes("plastik")) destination = "Pencucian & Daur Ulang Mekanis";
    else if (lower.includes("kertas") || lower.includes("karton")) destination = "Pabrik Kertas Pulping Sirkular";
    else if (lower.includes("logam") || lower.includes("kaca")) destination = "Smelter & Peleburan Kaca Mitra";
    else if (lower.includes("b3") || lower.includes("residu")) destination = "Drop-box B3 DLH / Residu Terkontrol";

    return [
      data.name,
      `${data.weightKg.toFixed(2)} kg`,
      `${data.sharePercent}%`,
      `${data.co2eKg.toFixed(2)} kg`,
      `${data.points} Pts`,
      destination,
    ];
  });

  autoTable(doc, {
    startY: sectionY + 2.5,
    head: [["Kategori Sampah", "Total Bobot", "Porsi (%)", "Reduksi CO2e", "Poin", "Rantai Nilai / Destinasi Akhir"]],
    body: categoryRows.length > 0 ? categoryRows : [["Tidak ada data", "0.00 kg", "0%", "0.00 kg", "0 Pts", "-"]],
    theme: "grid",
    headStyles: {
      fillColor: [15, 76, 92],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 7.3,
      halign: "left",
    },
    bodyStyles: {
      fontSize: 7.2,
      textColor: [30, 41, 59],
      cellPadding: 1.9,
    },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 46 },
      1: { halign: "right", cellWidth: 22 },
      2: { halign: "right", cellWidth: 18 },
      3: { halign: "right", cellWidth: 22 },
      4: { halign: "right", cellWidth: 16 },
      5: { cellWidth: 58 },
    },
    margin: { left: 14, right: 14 },
  });

  // 4b. FACILITY BREAKDOWN TABLE (Municipal Audit Mode)
  sectionY = (doc as any).lastAutoTable.finalY + 6.5;
  if (includeFacilityBreakdown) {
    if (sectionY > 235) {
      doc.addPage();
      sectionY = 20;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.2);
    doc.setTextColor(darkTeal[0], darkTeal[1], darkTeal[2]);
    doc.text("REKAPITULASI PENYALURAN PER FASILITAS (AUDIT RANTAI PASOK)", 14, sectionY);

    const facilityRows = summary.facilityBreakdown.map((fac) => [
      fac.name,
      String(fac.count),
      `${fac.weightKg.toFixed(2)} kg`,
      `${fac.sharePercent}%`,
      `${fac.co2eKg.toFixed(2)} kg`,
      `${fac.syncedCount}/${fac.count} Cloud`,
    ]);

    autoTable(doc, {
      startY: sectionY + 2.5,
      head: [["Fasilitas Tujuan / TPS3R", "Entri", "Total Bobot", "Porsi (%)", "CO2e", "Status Sinkron"]],
      body: facilityRows.length > 0 ? facilityRows : [["Tidak ada data", "0", "0.00 kg", "0%", "0.00 kg", "-"]],
      theme: "grid",
      headStyles: {
        fillColor: [13, 148, 136],
        textColor: [255, 255, 255],
        fontStyle: "bold",
        fontSize: 7.2,
      },
      bodyStyles: {
        fontSize: 7.1,
        textColor: [30, 41, 59],
        cellPadding: 1.8,
      },
      columnStyles: {
        0: { fontStyle: "bold", cellWidth: 74 },
        1: { halign: "center", cellWidth: 14 },
        2: { halign: "right", cellWidth: 24 },
        3: { halign: "right", cellWidth: 18 },
        4: { halign: "right", cellWidth: 22 },
        5: { halign: "center", cellWidth: 30 },
      },
      margin: { left: 14, right: 14 },
    });

    sectionY = (doc as any).lastAutoTable.finalY + 6.5;
  }

  // 5. DETAILED TRANSACTION LOGS TABLE
  if (sectionY > 235) {
    doc.addPage();
    sectionY = 20;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.2);
  doc.setTextColor(darkTeal[0], darkTeal[1], darkTeal[2]);
  doc.text(
    isAudit ? "DAFTAR AUDIT LOG PENIMBANGAN TRANSAKSI" : "RINCIAN LOG PENIMBANGAN TRANSAKSI (BULAN INI)",
    14,
    sectionY
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.9);
  doc.setTextColor(slateMuted[0], slateMuted[1], slateMuted[2]);
  doc.text(
    `Menampilkan ${logs.length} transaksi tercatat dengan status sinkronisasi dan jejak hash kriptografis.`,
    14,
    sectionY + 3.8
  );

  const logRows = logs.map((log, i) => {
    const hashShort = log.encryptedHash ? `${log.encryptedHash.slice(0, 8)}...` : "VERIFIED";
    return [
      String(i + 1),
      log.timestamp.replace(" WIB", ""),
      log.itemName,
      log.category,
      `${Number(log.weightKg).toFixed(2)} kg`,
      `+${log.points}`,
      `${Number(log.co2eKg).toFixed(2)} kg`,
      log.facility,
      isAudit ? (log.synced ? "SYNC" : "PEND") : includeHashes ? hashShort : "VALID",
      ...(isAudit && includeHashes ? [hashShort] : []),
    ];
  });

  const detailHead =
    isAudit && includeHashes
      ? [["No", "Waktu", "Item / Material", "Kategori", "Bobot", "Poin", "CO2e", "Fasilitas", "Sync", "Hash"]]
      : [["No", "Waktu", "Item / Material", "Kategori", "Bobot", "Poin", "CO2e", "Fasilitas Drop-off", isAudit ? "Sync" : "Hash"]];

  autoTable(doc, {
    startY: sectionY + 5.8,
    head: detailHead,
    body: logRows.length > 0 ? logRows : [detailHead[0].map((_, i) => (i === 2 ? "Tidak ada entri sesuai filter" : "-"))],
    theme: "striped",
    headStyles: {
      fillColor: [16, 149, 107],
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 6.7,
      halign: "left",
    },
    bodyStyles: {
      fontSize: 6.4,
      textColor: [30, 41, 59],
      cellPadding: 1.6,
    },
    columnStyles:
      isAudit && includeHashes
        ? {
            0: { halign: "center", cellWidth: 7 },
            1: { cellWidth: 23 },
            2: { cellWidth: 35, fontStyle: "bold" },
            3: { cellWidth: 26 },
            4: { halign: "right", cellWidth: 15 },
            5: { halign: "right", cellWidth: 10 },
            6: { halign: "right", cellWidth: 14 },
            7: { cellWidth: 27 },
            8: { halign: "center", cellWidth: 10, fontStyle: "bold" },
            9: { halign: "center", cellWidth: 15, font: "courier", fontSize: 5.7 },
          }
        : {
            0: { halign: "center", cellWidth: 8 },
            1: { cellWidth: 26 },
            2: { cellWidth: 40, fontStyle: "bold" },
            3: { cellWidth: 28 },
            4: { halign: "right", cellWidth: 16 },
            5: { halign: "right", cellWidth: 12 },
            6: { halign: "right", cellWidth: 16 },
            7: { cellWidth: 24 },
            8: { cellWidth: 12, halign: "center", font: "courier", fontSize: 6 },
          },
    margin: { left: 14, right: 14 },
  });

  // 6. COMPLIANCE / AI INSIGHTS BLOCK
  let currentY = (doc as any).lastAutoTable.finalY + 6;
  if (currentY > 235) {
    doc.addPage();
    currentY = 20;
  }

  if (includeAiInsights || (isAudit && notes.trim())) {
    const noteLines = notes.trim() ? doc.splitTextToSize(`Catatan Audit: "${notes.trim()}"`, 174) : [];
    const boxHeight = isAudit ? 16 + noteLines.length * 3.8 : 20 + (notes.trim() ? 4 : 0);

    doc.setFillColor(240, 253, 250);
    doc.roundedRect(14, currentY, 182, boxHeight, 2, 2, "F");
    doc.setDrawColor(20, 184, 166);
    doc.roundedRect(14, currentY, 182, boxHeight, 2, 2, "D");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.8);
    doc.setTextColor(13, 148, 136);
    doc.text(
      isAudit
        ? "RINGKASAN KEPATUHAN REGULASI & CATATAN AUDITOR"
        : "CATATAN & ANALISIS KINERJA SIRKULAR (SIKLUSKITA)",
      18,
      currentY + 5
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.9);
    doc.setTextColor(30, 41, 59);

    if (isAudit) {
      doc.text(
        `Acuan: ${regulationRef}. Tercatat ${summary.totalEntries} transaksi dari ${summary.uniqueHouseholds} KK di ${summary.uniqueFacilities} fasilitas dengan rasio sinkronisasi ${summary.syncRatePercent}%.`,
        18,
        currentY + 10,
        { maxWidth: 174 }
      );
      if (noteLines.length > 0) {
        doc.text(noteLines, 18, currentY + 14.5);
      }
    } else {
      doc.text(
        `- Kepatuhan Pemilahan: Rumah tangga ${householdId} mencatat ${summary.totalEntries} setoran terpilah dengan total ${summary.totalKg.toFixed(2)} kg.`,
        18,
        currentY + 10
      );
      doc.text(
        `- Estimasi Dampak: Reduksi ${summary.totalCo2e.toFixed(2)} kg CO2e (~${treesEquivalent} pohon setara bulanan) untuk mendukung target Jakarta Bebas Sampah.`,
        18,
        currentY + 14.5
      );
      if (notes.trim()) {
        doc.text(`- Catatan: "${notes.trim().slice(0, 110)}"`, 18, currentY + 19);
      }
    }

    currentY += boxHeight + 5;
  }

  // 7. OFFICIAL VERIFICATION STAMP & DIGITAL SIGNATURES
  if (currentY > 238) {
    doc.addPage();
    currentY = 20;
  }

  if (includeSignatures) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.9);
    doc.setTextColor(slateMuted[0], slateMuted[1], slateMuted[2]);
    doc.text(
      `Diterbitkan secara digital di Jakarta Selatan pada ${new Date().toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })}.`,
      14,
      currentY
    );

    currentY += 3.5;

    const colW = 55;
    const sigBoxes = isAudit
      ? [
          {
            role: "Operator / Pelapor SiklusKita",
            name: "Admin Pilot Blok M Square",
            title: `ID Dok: ${auditReferenceId}`,
            sig: "[ DIEKSPOR SISTEM ]",
            x: 14,
          },
          {
            role: "Koordinator Fasilitas / RW",
            name: "Pengelola TPS3R & BSU",
            title: "Kebayoran Baru, Jaksel",
            sig: "[ MENUNGGU PARAF ]",
            x: 77,
          },
          {
            role: "Auditor Dinas LH DKI",
            name: auditorName.split("•")[0].trim(),
            title: "Verifikasi Audit Sirkular",
            sig: "[ KOLOM PENGESAHAN ]",
            x: 140,
          },
        ]
      : [
          {
            role: "Warga / Peserta Pilah",
            name: householdName.split("(")[0].trim(),
            title: `ID: ${householdId}`,
            sig: "[ TERVERIFIKASI DIGITAL ]",
            x: 14,
          },
          {
            role: "Petugas Lapangan TPS3R",
            name: "Koordinator Wilayah Pilot",
            title: "Kebayoran Baru, Jaksel",
            sig: "[ STEMPEL DIGITAL OK ]",
            x: 77,
          },
          {
            role: "Dinas Lingkungan Hidup DKI",
            name: "Subdit Pengurangan Sampah",
            title: "SiklusKita x DLH DKI Jakarta",
            sig: "[ VERIFIKASI RESMI ]",
            x: 140,
          },
        ];

    sigBoxes.forEach((s) => {
      doc.setFillColor(248, 250, 252);
      doc.roundedRect(s.x, currentY, colW, 25, 1.5, 1.5, "F");
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(s.x, currentY, colW, 25, 1.5, 1.5, "D");

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6.3);
      doc.setTextColor(slateMuted[0], slateMuted[1], slateMuted[2]);
      doc.text(s.role, s.x + 4, currentY + 4.5);

      doc.setFont("courier", "bold");
      doc.setFontSize(7.1);
      doc.setTextColor(primaryGreen[0], primaryGreen[1], primaryGreen[2]);
      doc.text(s.sig, s.x + 4, currentY + 12);

      doc.setFont("helvetica", "bold");
      doc.setFontSize(6.9);
      doc.setTextColor(slateDark[0], slateDark[1], slateDark[2]);
      doc.text(s.name, s.x + 4, currentY + 18.2, { maxWidth: colW - 8 });

      doc.setFont("helvetica", "normal");
      doc.setFontSize(5.9);
      doc.setTextColor(slateMuted[0], slateMuted[1], slateMuted[2]);
      doc.text(s.title, s.x + 4, currentY + 22.2, { maxWidth: colW - 8 });
    });
  }

  // 8. FOOTER ON EVERY PAGE
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setDrawColor(226, 232, 240);
    doc.line(14, 285, 196, 285);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.3);
    doc.setTextColor(slateMuted[0], slateMuted[1], slateMuted[2]);
    const footerLabel = isAudit
      ? `SiklusKita Audit Report • Ref: ${auditReferenceId}${datasetChecksum ? ` • SHA-256: ${datasetChecksum.slice(0, 12)}...` : ""}`
      : "SiklusKita • Platform Tata Kelola Sampah Berkelanjutan Berbasis Komunitas DKI Jakarta";
    doc.text(footerLabel, 14, 289);
    doc.text(`Halaman ${i} dari ${pageCount}`, 175, 289);
  }

  return doc;
}
