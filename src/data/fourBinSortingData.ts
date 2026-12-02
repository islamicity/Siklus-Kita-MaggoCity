/**
 * 4-Bin Color-Coded Waste Sorting Guide (Hijau, Kuning, Merah, Putih)
 * Standardized Domestic Waste Taxonomy for DKI Jakarta
 */

import { WasteAnalysisResult } from "../types";

export type BinColorId = "HIJAU" | "KUNING" | "MERAH" | "PUTIH";

export interface BinWasteItem {
  id: string;
  name: string;
  binId: BinColorId;
  scannerCategory: WasteAnalysisResult["category"];
  quickHandling: string;
  searchQuery: string;
}

export interface WasteBinDefinition {
  id: BinColorId;
  title: string;
  colorName: string;
  subtitle: string;
  destination: string;
  handlingSummary: string;
  dotClass: string;
  badgeClass: string;
  borderClass: string;
  headerBgClass: string;
  itemActiveClass: string;
  items: BinWasteItem[];
}

export const FOUR_BIN_SORTING_GUIDE: WasteBinDefinition[] = [
  {
    id: "HIJAU",
    title: "Sampah Organik",
    colorName: "Hijau",
    subtitle: "Mudah terurai alami · Bahan pakan Maggot BSF & Kompos",
    destination: "Komposter Komunal / Reaktor Maggot BSF",
    handlingSummary:
      "Tiriskan kuah/minyak berlebih, pisahkan dari plastik pembungkus, lalu tampung di wadah hijau tertutup berlubang aerasi.",
    dotClass: "bg-emerald-500",
    badgeClass:
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/35",
    borderClass: "border-emerald-500/35",
    headerBgClass: "bg-emerald-500/10 dark:bg-emerald-950/35",
    itemActiveClass:
      "bg-emerald-500/15 border-emerald-500/50 text-emerald-800 dark:text-emerald-200",
    items: [
      {
        id: "org-ampas-kopi",
        name: "Ampas kopi",
        binId: "HIJAU",
        scannerCategory: "Organik / Sisa Makanan",
        quickHandling: "Tiriskan air seduhan; cocok sebagai penetral bau & campuran kompos kaya nitrogen.",
        searchQuery: "Ampas kopi seduhan organik untuk kompos dan maggot BSF",
      },
      {
        id: "org-sisa-makanan",
        name: "Sisa makanan",
        binId: "HIJAU",
        scannerCategory: "Organik / Sisa Makanan",
        quickHandling: "Saring kuah/minyak, pastikan bebas tusuk gigi, karet, dan plastik saus.",
        searchQuery: "Sisa makanan rumah tangga organik untuk pakan biokonversi maggot BSF",
      },
      {
        id: "org-kulit-buah",
        name: "Kulit buah",
        binId: "HIJAU",
        scannerCategory: "Organik / Sisa Makanan",
        quickHandling: "Cacah ukuran 2-3 cm agar lebih cepat terurai atau diolah menjadi eco-enzyme.",
        searchQuery: "Kulit buah organik dapur untuk biokonversi maggot BSF dan eco-enzyme",
      },
      {
        id: "org-sayuran",
        name: "Sayuran",
        binId: "HIJAU",
        scannerCategory: "Organik / Sisa Makanan",
        quickHandling: "Lepas tali pengikat atau karet gelang sebelum masuk tong hijau.",
        searchQuery: "Potongan sayuran segar sisa masak dapur organik",
      },
      {
        id: "org-daun-kering",
        name: "Daun kering",
        binId: "HIJAU",
        scannerCategory: "Organik / Sisa Makanan",
        quickHandling: "Sumber karbon tinggi (elemen cokelat) penyeimbang kelembaban komposter.",
        searchQuery: "Daun kering guguran halaman sumber karbon komposter organik",
      },
      {
        id: "org-cangkang-telur",
        name: "Cangkang telur",
        binId: "HIJAU",
        scannerCategory: "Organik / Sisa Makanan",
        quickHandling: "Bilas singkat dan remukkan hingga halus untuk memperkaya kalsium pupuk kasgot.",
        searchQuery: "Cangkang telur ayam remuk kaya kalsium untuk kompos organik",
      },
    ],
  },
  {
    id: "KUNING",
    title: "Sampah Non Organik",
    colorName: "Kuning",
    subtitle: "Bernilai ekonomi sirkular · Layak setor ke Bank Sampah",
    destination: "Bank Sampah Unit / Aggregator Recycler DKI",
    handlingSummary:
      "Pastikan dalam kondisi bersih, bilas sisa minuman/makanan, keringkan, dan pipihkan agar menghemat ruang simpan.",
    dotClass: "bg-amber-400",
    badgeClass:
      "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/40",
    borderClass: "border-amber-500/35",
    headerBgClass: "bg-amber-500/10 dark:bg-amber-950/30",
    itemActiveClass:
      "bg-amber-500/15 border-amber-500/50 text-amber-900 dark:text-amber-200",
    items: [
      {
        id: "non-botol-plastik",
        name: "Botol plastik",
        binId: "KUNING",
        scannerCategory: "Plastik (PET/HDPE)",
        quickHandling: "Kosongkan, bilas, lepas label & tutup PP, lalu remas pipih.",
        searchQuery: "Botol plastik PET bekas air mineral bersih terpilah",
      },
      {
        id: "non-gelas-plastik",
        name: "Gelas Plastik",
        binId: "KUNING",
        scannerCategory: "Plastik (PET/HDPE)",
        quickHandling: "Buang sedotan & plastik lid seal atasnya, lalu bilas dan tumpuk rapi.",
        searchQuery: "Gelas plastik cup PP minuman bekas tanpa sedotan bersih",
      },
      {
        id: "non-kaleng-minuman",
        name: "Kaleng minuman",
        binId: "KUNING",
        scannerCategory: "Logam & Kaca",
        quickHandling: "Bilas sisa cairan manis lalu pipihkan; aluminium bernilai jual tinggi.",
        searchQuery: "Kaleng minuman aluminium soda bekas terpipihkan",
      },
      {
        id: "non-botol-kaca",
        name: "Botol kaca",
        binId: "KUNING",
        scannerCategory: "Logam & Kaca",
        quickHandling: "Kosongkan, bilas, jaga agar tetap utuh atau bungkus rapat jika retak.",
        searchQuery: "Botol kaca sirup atau kecap bekas bersih utuh",
      },
      {
        id: "non-kertas",
        name: "Kertas",
        binId: "KUNING",
        scannerCategory: "Kertas & Karton",
        quickHandling: "Pastikan kering, bebas noda minyak, dan lepaskan klip/staples logam.",
        searchQuery: "Kertas HVS koran dan buku bekas kering bebas minyak",
      },
      {
        id: "non-kardus",
        name: "Kardus",
        binId: "KUNING",
        scannerCategory: "Kertas & Karton",
        quickHandling: "Kupas lakban plastik & resi thermal, lipat datar lalu ikat rapi.",
        searchQuery: "Kardus karton kemasan paket belanja kering tanpa lakban",
      },
    ],
  },
  {
    id: "MERAH",
    title: "Sampah B3",
    colorName: "Merah",
    subtitle: "Bahan Berbahaya & Beracun · Isolasi khusus anti-kebocoran",
    destination: "Drop-Box Limbah B3 Dinas LH DKI Jakarta",
    handlingSummary:
      "Jangan dicampur ke sampah rumah tangga, jangan dibakar, dan jangan dibongkar. Simpan terpisah dalam wadah tertutup aman.",
    dotClass: "bg-rose-500",
    badgeClass: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/40",
    borderClass: "border-rose-500/35",
    headerBgClass: "bg-rose-500/10 dark:bg-rose-950/35",
    itemActiveClass:
      "bg-rose-500/15 border-rose-500/50 text-rose-900 dark:text-rose-200",
    items: [
      {
        id: "b3-baterai",
        name: "Baterai bekas",
        binId: "MERAH",
        scannerCategory: "B3 & Residu",
        quickHandling: "Rekatkan selotip pada kedua kutub (+) dan (-) guna mencegah korsleting.",
        searchQuery: "Baterai bekas AA alkaline limbah B3 rumah tangga",
      },
      {
        id: "b3-lampu",
        name: "Lampu",
        binId: "MERAH",
        scannerCategory: "B3 & Residu",
        quickHandling: "Masukkan kembali ke dus pelindung agar tabung merkuri/kaca tidak pecah.",
        searchQuery: "Lampu neon CFL LED rusak limbah B3 elektronik",
      },
      {
        id: "b3-obat",
        name: "Obat kadaluarsa",
        binId: "MERAH",
        scannerCategory: "B3 & Residu",
        quickHandling: "Jangan buang ke kloset; serahkan dalam kemasan asli ke drop-box B3 / apotek.",
        searchQuery: "Obat kadaluarsa tablet sirup limbah B3 farmasi rumah tangga",
      },
      {
        id: "b3-kaleng-cat",
        name: "Kaleng cat",
        binId: "MERAH",
        scannerCategory: "B3 & Residu",
        quickHandling: "Tutup rapat kaleng sisa cat/thinner agar pelarut kimia tidak menguap atau bocor.",
        searchQuery: "Kaleng cat tembok dan thinner bekas limbah B3 kimia",
      },
      {
        id: "b3-aerosol",
        name: "Aerosol",
        binId: "MERAH",
        scannerCategory: "B3 & Residu",
        quickHandling: "Jangan dilubangi atau dibakar (bertekanan tinggi & mudah meledak).",
        searchQuery: "Kaleng semprot aerosol bertekanan bekas limbah B3",
      },
      {
        id: "b3-ewaste",
        name: "Limbah elektronik kecil",
        binId: "MERAH",
        scannerCategory: "B3 & Residu",
        quickHandling: "Kabel putus, charger, powerbank, & gadget kecil disetor ke titik e-waste DLH.",
        searchQuery: "Limbah elektronik kecil charger kabel powerbank rusak B3",
      },
    ],
  },
  {
    id: "PUTIH",
    title: "Sampah Residu",
    colorName: "Putih",
    subtitle: "Tidak dapat didaur ulang · Penanganan higienis tertutup",
    destination: "Tong Residu Putih -> Angkutan Resmi / RDF Plant",
    handlingSummary:
      "Bungkus rapat agar higienis dan tidak mengontaminasi material daur ulang kuning maupun kompos hijau.",
    dotClass: "bg-slate-200 ring-1 ring-slate-400 dark:bg-slate-100",
    badgeClass:
      "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100 border-slate-300 dark:border-slate-600",
    borderClass: "border-slate-300 dark:border-slate-700",
    headerBgClass: "bg-slate-100/90 dark:bg-slate-800/70",
    itemActiveClass:
      "bg-slate-200/80 dark:bg-slate-700/70 border-slate-400 dark:border-slate-500 text-slate-900 dark:text-slate-100",
    items: [
      {
        id: "res-tisu",
        name: "Tisu bekas",
        binId: "PUTIH",
        scannerCategory: "B3 & Residu",
        quickHandling: "Serat pendek terkontaminasi tidak layak daur ulang; buang ke tong putih.",
        searchQuery: "Tisu bekas pakai terkontaminasi sampah residu putih",
      },
      {
        id: "res-popok",
        name: "Popok sekali pakai",
        binId: "PUTIH",
        scannerCategory: "B3 & Residu",
        quickHandling: "Buang kotoran padat ke toilet, gulung rapat dengan perekatnya lalu bungkus.",
        searchQuery: "Popok sekali pakai diapers bekas sampah residu putih",
      },
      {
        id: "res-pembalut",
        name: "Pembalut",
        binId: "PUTIH",
        scannerCategory: "B3 & Residu",
        quickHandling: "Lipat ke dalam dan bungkus kertas/kantong tertutup demi sanitasi petugas.",
        searchQuery: "Pembalut bekas pakai terbungkus higienis sampah residu putih",
      },
      {
        id: "res-puntung",
        name: "Puntung rokok",
        binId: "PUTIH",
        scannerCategory: "B3 & Residu",
        quickHandling: "Pastikan bara padam total dengan air; filter selulosa asetat bukan organik.",
        searchQuery: "Puntung rokok padam filter sintetis sampah residu putih",
      },
      {
        id: "res-berminyak",
        name: "Kemasan makanan berminyak",
        binId: "PUTIH",
        scannerCategory: "B3 & Residu",
        quickHandling: "Kertas nasi/dus pizza penuh minyak tidak bisa masuk pulp kertas kuning.",
        searchQuery: "Kemasan makanan berminyak kertas nasi kotak pizza sampah residu putih",
      },
    ],
  },
];

export function detectBinFromWaste(itemName: string, category: string): {
  binId: BinColorId;
  binLabel: string;
  badgeClass: string;
  dotClass: string;
} {
  const combined = `${itemName} ${category}`.toLowerCase();

  // Check explicit Residu keywords first
  if (
    combined.includes("tisu") ||
    combined.includes("popok") ||
    combined.includes("pembalut") ||
    combined.includes("puntung") ||
    combined.includes("rokok") ||
    combined.includes("berminyak") ||
    combined.includes("residu")
  ) {
    // Unless explicitly B3
    if (
      !combined.includes("baterai") &&
      !combined.includes("lampu") &&
      !combined.includes("obat") &&
      !combined.includes("cat") &&
      !combined.includes("aerosol") &&
      !combined.includes("elektronik")
    ) {
      return {
        binId: "PUTIH",
        binLabel: "Tong Putih · Residu",
        badgeClass:
          "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100 border-slate-300 dark:border-slate-600",
        dotClass: "bg-slate-200 ring-1 ring-slate-400",
      };
    }
  }

  if (
    combined.includes("b3") ||
    combined.includes("baterai") ||
    combined.includes("lampu") ||
    combined.includes("obat") ||
    combined.includes("kadaluarsa") ||
    combined.includes("kaleng cat") ||
    combined.includes("aerosol") ||
    combined.includes("elektronik")
  ) {
    return {
      binId: "MERAH",
      binLabel: "Tong Merah · B3",
      badgeClass: "bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/40",
      dotClass: "bg-rose-500",
    };
  }

  if (
    combined.includes("organik") ||
    combined.includes("makanan") ||
    combined.includes("kopi") ||
    combined.includes("buah") ||
    combined.includes("sayur") ||
    combined.includes("daun") ||
    combined.includes("cangkang") ||
    combined.includes("telur")
  ) {
    return {
      binId: "HIJAU",
      binLabel: "Tong Hijau · Organik",
      badgeClass:
        "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/40",
      dotClass: "bg-emerald-500",
    };
  }

  return {
    binId: "KUNING",
    binLabel: "Tong Kuning · Non Organik",
    badgeClass: "bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/40",
    dotClass: "bg-amber-400",
  };
}
