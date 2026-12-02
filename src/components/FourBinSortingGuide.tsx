/**
 * FourBinSortingGuide Component
 * Interactive 4-color domestic waste sorting taxonomy (Hijau, Kuning, Merah, Putih)
 * Integrated into WasteScannerView for instant classification and item lookup.
 */

import React, { useMemo, useState } from "react";
import {
  CheckCircle2,
  MapPin,
  ScanLine,
  Search,
  ShieldAlert,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  BinColorId,
  BinWasteItem,
  FOUR_BIN_SORTING_GUIDE,
} from "../data/fourBinSortingData";

interface FourBinSortingGuideProps {
  isDarkMode: boolean;
  onScanGuideItem: (item: BinWasteItem) => void;
}

export const FourBinSortingGuide: React.FC<FourBinSortingGuideProps> = ({
  isDarkMode,
  onScanGuideItem,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBinFilter, setSelectedBinFilter] = useState<BinColorId | "ALL">("ALL");
  const [activeItem, setActiveItem] = useState<BinWasteItem>(
    FOUR_BIN_SORTING_GUIDE[0].items[0]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visibleBins = useMemo(() => {
    return FOUR_BIN_SORTING_GUIDE.filter(
      (bin) => selectedBinFilter === "ALL" || bin.id === selectedBinFilter
    ).map((bin) => ({
      ...bin,
      matchedItems: normalizedQuery
        ? bin.items.filter(
            (item) =>
              item.name.toLowerCase().includes(normalizedQuery) ||
              item.quickHandling.toLowerCase().includes(normalizedQuery)
          )
        : bin.items,
    }));
  }, [selectedBinFilter, normalizedQuery]);

  const activeBin =
    FOUR_BIN_SORTING_GUIDE.find((b) => b.id === activeItem.binId) ||
    FOUR_BIN_SORTING_GUIDE[0];

  const handleSelectItem = (item: BinWasteItem) => {
    setActiveItem(item);
    onScanGuideItem(item);
  };

  const containerClass = isDarkMode
    ? "bg-slate-900 border-slate-800 text-slate-100"
    : "bg-white border-slate-200 text-slate-800";

  return (
    <section
      id="four-bin-sorting-guide"
      className={`rounded-2xl border p-5 sm:p-6 space-y-5 ${containerClass}`}
    >
      {/* Header + Search + Color Bin Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-emerald-500" />
            <h3 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Panduan Pemilahan 4 Tong Warna (Hijau · Kuning · Merah · Putih)
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Klik item sampah di bawah untuk melihat panduan perlakuan serta langsung memindainya dengan AI Scanner.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          {/* Bin Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedBinFilter("ALL")}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                selectedBinFilter === "ALL"
                  ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              Semua (4)
            </button>
            {FOUR_BIN_SORTING_GUIDE.map((bin) => (
              <button
                key={bin.id}
                type="button"
                onClick={() => setSelectedBinFilter(bin.id)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition cursor-pointer ${
                  selectedBinFilter === bin.id
                    ? bin.badgeClass
                    : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-full ${bin.dotClass}`} />
                <span>{bin.colorName}</span>
              </button>
            ))}
          </div>

          {/* Search */}
          <div className="relative min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari: ampas kopi, aerosol, tisu..."
              aria-label="Cari item sampah pada panduan 4 tong warna"
              className="w-full pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/40"
            />
          </div>
        </div>
      </div>

      {/* 4-Column Color Bin Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {visibleBins.map((bin) => (
          <div
            key={bin.id}
            className={`rounded-xl border overflow-hidden flex flex-col justify-between ${bin.borderClass} ${
              isDarkMode ? "bg-slate-900/60" : "bg-white"
            }`}
          >
            <div>
              {/* Bin Header */}
              <div className={`p-3.5 border-b ${bin.borderClass} ${bin.headerBgClass} space-y-1`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`w-3.5 h-3.5 rounded-full shrink-0 ${bin.dotClass}`} />
                    <h4 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                      {bin.title} ({bin.colorName})
                    </h4>
                  </div>
                  <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    {bin.matchedItems.length} item
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-snug">
                  {bin.subtitle}
                </p>
              </div>

              {/* Items List */}
              <div className="p-3 space-y-1.5">
                {bin.matchedItems.length === 0 ? (
                  <p className="text-xs text-slate-400 py-3 text-center">
                    Tidak ada item cocok di tong {bin.colorName.toLowerCase()}.
                  </p>
                ) : (
                  bin.matchedItems.map((item) => {
                    const isSelected = activeItem.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleSelectItem(item)}
                        className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition flex items-center justify-between gap-2 cursor-pointer ${
                          isSelected
                            ? `${bin.itemActiveClass} font-semibold`
                            : "border-slate-200/80 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-700 dark:text-slate-200"
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${bin.dotClass}`} />
                          <span className="truncate">{item.name}</span>
                        </span>
                        <ScanLine className="w-3.5 h-3.5 opacity-55 shrink-0" />
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Bin Destination Footer */}
            <div className="px-3.5 py-2.5 border-t border-slate-200/80 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-1.5">
              <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-slate-400" />
              <span>{bin.destination}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Active Selected Item Handling Spotlight */}
      <div
        className={`rounded-xl border p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 ${activeBin.borderClass} ${activeBin.headerBgClass}`}
      >
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border text-[11px] font-bold ${activeBin.badgeClass}`}
            >
              <span className={`w-2 h-2 rounded-full ${activeBin.dotClass}`} />
              <span>
                Tong {activeBin.colorName} · {activeBin.title}
              </span>
            </span>
            <span className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {activeItem.name}
            </span>
          </div>
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            <strong className="font-semibold">Panduan Aksi:</strong> {activeItem.quickHandling}{" "}
            <span className="text-slate-500 dark:text-slate-400">
              ({activeBin.handlingSummary})
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={() => onScanGuideItem(activeItem)}
          className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 transition cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Analisis di AI Scanner</span>
        </button>
      </div>
    </section>
  );
};
