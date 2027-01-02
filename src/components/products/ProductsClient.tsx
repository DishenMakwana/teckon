"use client";

import type { Product } from "@/types/product";
import { useState, useEffect, useCallback, Suspense, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import BreadcrumbBar from "@/components/ui/BreadcrumbBar";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  X,
  ChevronRight,
  ChevronLeft,
  MessageSquare,
  PackageOpen,
  LayoutGrid,
  List,
} from "lucide-react";
import ProductCard from "@/components/products/ProductCard";
import FitmentFaq from "@/components/products/FitmentFaq";
import { buildWhatsAppUrl } from "@/lib/company";
import { trackFunnelEvent } from "@/lib/analytics";
import { useProductFilters } from "@/hooks/useProductFilters";
import { ProductCategoryTab } from "@/types/product-components";

const categories: ProductCategoryTab[] = [
  { id: "all", label: "All Products" },
  { id: "jcb", label: "JCB Spares" },
  { id: "hitachi", label: "Hitachi Parts" },
  { id: "terex", label: "Terex Parts" },
  { id: "cat", label: "CAT Components" },
  { id: "breakers", label: "Breakers & Tippers" },
  { id: "l770", label: "L&T / JD (Tata JD)" },
  { id: "excavator", label: "Excavator Parts" },
  { id: "filters", label: "Filters & Service" },
  { id: "general", label: "General Hydraulics" },
];

function ProductsContent(): React.JSX.Element {
  const {
    active,
    showMostUsed,
    showLimited,
    searchVal,
    setSearchVal,
    handleSearch,
    clearSearch,
    clearAllFilters,
    handleCategoryChange,
    handleMostUsedToggle,
    handleLimitedToggle,
    displayList,
    totalCatalogCount,
    matchKind,
    exactCount,
    hasActiveFilters,
    visibleCount,
    loadingMore,
    loadMore,
  } = useProductFilters();

  const [clickedSlug, setClickedSlug] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Scroll indicator fade states for horizontal category tabs
  const scrollRef = useRef<HTMLDivElement>(null);
  const [showLeftFade, setShowLeftFade] = useState(false);
  const [showRightFade, setShowRightFade] = useState(false);

  const loadMoreRef = useRef<HTMLDivElement>(null);

  // Stable callback — no deps since scrollRef never changes reference.
  const checkScroll = useCallback((): void => {
    const el = scrollRef.current;
    if (el) {
      const { scrollLeft, scrollWidth, clientWidth } = el;
      setShowLeftFade(scrollLeft > 5);
      setShowRightFade(scrollLeft < scrollWidth - clientWidth - 5);
    }
  }, []);

  // Recalculate scroll indicators on mount, resize, and when displayed list changes.
  useEffect((): (() => void) => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return (): void => window.removeEventListener("resize", checkScroll);
  }, [displayList, checkScroll]);

  // Automatically load the next batch when scrolling near the end of the catalog
  useEffect((): (() => void) | undefined => {
    if (visibleCount >= displayList.length) return;
    const sentinel = loadMoreRef.current;
    if (!sentinel) return;

    const observer: IntersectionObserver = new IntersectionObserver(
      (entries: IntersectionObserverEntry[]): void => {
        const first = entries[0];
        if (first && first.isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: "200px", threshold: 0 }
    );

    observer.observe(sentinel);
    return (): void => observer.disconnect();
  }, [visibleCount, displayList.length, loadMore]);

  const visibleProducts = displayList.slice(0, visibleCount);
  const trimmedSearch = searchVal.trim();

  // Emit privacy-safe search outcome metric (no raw query text) after typing settles.
  useEffect((): (() => void) | undefined => {
    if (!trimmedSearch) return;
    const timer = window.setTimeout((): void => {
      const outcome: "exact" | "prefix" | "text" | "none" =
        displayList.length === 0
          ? "none"
          : matchKind === "exact-id"
            ? "exact"
            : matchKind === "prefix-id"
              ? "prefix"
              : "text";
      trackFunnelEvent({ name: "catalog_search", params: { outcome } });
    }, 600);
    return (): void => window.clearTimeout(timer);
  }, [trimmedSearch, displayList.length, matchKind]);
  const activeCategoryLabel =
    categories.find((c: ProductCategoryTab): boolean => c.id === active)
      ?.label ?? active;

  const resultSummary = (): string => {
    if (displayList.length === 0) {
      return trimmedSearch
        ? `No exact match for "${trimmedSearch}"`
        : "No parts match the selected filters";
    }
    if (trimmedSearch && matchKind === "exact-id" && exactCount > 0) {
      return `${exactCount} exact ${exactCount === 1 ? "match" : "matches"} for "${trimmedSearch}"`;
    }
    if (trimmedSearch && matchKind === "prefix-id") {
      return `${displayList.length} part ${displayList.length === 1 ? "code" : "codes"} starting with "${trimmedSearch}"`;
    }
    if (hasActiveFilters) {
      return `Showing ${displayList.length} of ${totalCatalogCount} catalog parts`;
    }
    return `Showing ${totalCatalogCount} catalog parts`;
  };

  return (
    <>
      {/* Compact Header — keeps search and first product row visible above the fold */}
      <section
        id="catalog-hero"
        className="bg-teckon-dark-blue py-7 sm:py-10 relative overflow-hidden"
      >
        <div className="absolute inset-0 opacity-15">
          <Image
            src="/images/products-hero.webp"
            alt="Warehouse shelves organized with heavy machinery hydraulic spare parts"
            fill
            sizes="100vw"
            priority
            className="object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0F19] via-[#0B0F19]/92 to-[#0B0F19]/75" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <BreadcrumbBar items={[{ label: "Products" }]} />
          <h1 className="text-2xl sm:text-4xl font-black text-white mt-3 sm:mt-4 mb-1.5 sm:mb-2 leading-tight">
            Hydraulic &amp; Earthmoving Spares Catalog
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-2xl">
            Search by OEM part number, SKU, or machine model across JCB,
            Hitachi, CAT, Terex, and L&amp;T/JD replacement spares.
          </p>
        </div>
      </section>

      {/* Product Catalog Section */}
      <section id="catalog" className="py-6 sm:py-10 bg-gray-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Full-width Search & Filter Bar */}
          <div className="flex flex-col gap-3 mb-5 w-full bg-[#0B0F19] p-3.5 sm:p-4 rounded-2xl sm:rounded-3xl border border-white/10 shadow-xl">
            {/* Row 1: Full-width search + quick toggles */}
            <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center">
              <div className="relative flex-grow">
                <span className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                  <Search className="h-5 w-5 text-slate-400" />
                </span>
                <input
                  type="text"
                  aria-label="Search OEM part number, SKU, or machine model"
                  placeholder="Search OEM part no., SKU or machine model..."
                  value={searchVal}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>): void => {
                    const val = e.target.value;
                    setSearchVal(val);
                    handleSearch(val);
                  }}
                  className="w-full pl-11 pr-10 py-2.5 sm:py-3 bg-white/5 border border-white/15 rounded-xl sm:rounded-2xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FFBE00] focus:border-[#FFBE00] focus:bg-[#0B0F19] transition-all duration-200 font-semibold text-sm"
                />
                {searchVal && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={clearSearch}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="h-4.5 w-4.5" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {/* Customer Choice Toggle */}
                <button
                  type="button"
                  onClick={(): void => {
                    handleMostUsedToggle();
                    trackFunnelEvent({
                      name: "catalog_filter",
                      params: { filter_type: "most_used" },
                    });
                  }}
                  className={`flex-1 md:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl border text-xs font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap select-none ${
                    showMostUsed
                      ? "bg-[#FFBE00] text-[#0B0F19] border-[#FFBE00] shadow-sm font-extrabold"
                      : "bg-white/5 border-white/15 text-white/85 hover:bg-white hover:text-[#0B0F19] hover:border-white"
                  }`}
                >
                  <span>Customer Choice</span>
                </button>

                {/* Limited Stock Toggle */}
                <button
                  type="button"
                  onClick={(): void => {
                    handleLimitedToggle();
                    trackFunnelEvent({
                      name: "catalog_filter",
                      params: { filter_type: "limited" },
                    });
                  }}
                  className={`flex-1 md:flex-initial group flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl border text-xs font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap select-none ${
                    showLimited
                      ? "bg-amber-400 text-[#0B0F19] border-amber-400 shadow-sm font-extrabold"
                      : "bg-white/5 border-white/15 text-white/85 hover:bg-white hover:text-[#0B0F19] hover:border-white"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full transition-colors ${
                      showLimited
                        ? "bg-[#0B0F19]"
                        : "bg-amber-400/70 group-hover:bg-[#0B0F19]"
                    }`}
                  />
                  <span>Limited</span>
                </button>
              </div>
            </div>

            {/* Row 2: Horizontal Scroll Category Pills */}
            <div className="flex-grow overflow-hidden flex items-center relative min-w-0 pt-1 border-t border-white/10">
              <AnimatePresence>
                {showLeftFade && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="absolute left-0 top-0 bottom-0 flex items-center pr-8 pl-1 bg-gradient-to-r from-[#0B0F19] via-[#0B0F19]/95 to-transparent pointer-events-none z-10"
                  >
                    <ChevronLeft className="h-4 w-4 text-white/60" />
                  </motion.div>
                )}
              </AnimatePresence>

              <div
                ref={scrollRef}
                onScroll={checkScroll}
                className="flex-1 overflow-x-auto scrollbar-none py-1"
              >
                <div className="flex items-center gap-1.5 pr-8 min-w-max">
                  {categories.map(
                    (cat: ProductCategoryTab): React.JSX.Element => {
                      const isSelected = active === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={(): void => {
                            handleCategoryChange(cat.id);
                            if (cat.id !== "all") {
                              trackFunnelEvent({
                                name: "catalog_filter",
                                params: { filter_type: "category" },
                              });
                            }
                          }}
                          className={`relative px-3.5 py-2 rounded-xl text-xs font-black tracking-wide whitespace-nowrap transition-colors cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFBE00] ${
                            isSelected
                              ? "text-[#0B0F19]"
                              : "text-white/80 hover:bg-white hover:text-[#0B0F19]"
                          }`}
                        >
                          {isSelected && (
                            <motion.span
                              layoutId="activeProductCategoryPill"
                              className="absolute inset-0 bg-[#FFBE00] rounded-xl z-0 shadow-sm"
                              transition={{
                                type: "spring",
                                stiffness: 350,
                                damping: 28,
                              }}
                            />
                          )}
                          <span className="relative z-10">{cat.label}</span>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>

              <AnimatePresence>
                {showRightFade && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 top-0 bottom-0 flex items-center pl-8 pr-1 bg-gradient-to-l from-[#0B0F19] via-[#0B0F19]/95 to-transparent pointer-events-none z-10"
                  >
                    <ChevronRight className="h-4 w-4 text-white/60" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Result Count, Active Filter Chips, Clear All & View Mode Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <p className="text-sm font-bold text-[#0B0F19] tabular-nums">
                {resultSummary()}
              </p>

              {active !== "all" && (
                <button
                  type="button"
                  onClick={(): void => handleCategoryChange("all")}
                  className="inline-flex items-center gap-1 bg-white border border-slate-200 text-slate-700 text-xs font-semibold px-2.5 py-1 rounded-full hover:border-slate-400 cursor-pointer"
                >
                  <span>{activeCategoryLabel}</span>
                  <X className="w-3 h-3" />
                </button>
              )}

              {showMostUsed && (
                <button
                  type="button"
                  onClick={handleMostUsedToggle}
                  className="inline-flex items-center gap-1 bg-[#FFBE00]/20 border border-[#FFBE00]/50 text-[#0B0F19] text-xs font-semibold px-2.5 py-1 rounded-full cursor-pointer"
                >
                  <span>Customer Choice</span>
                  <X className="w-3 h-3" />
                </button>
              )}

              {showLimited && (
                <button
                  type="button"
                  onClick={handleLimitedToggle}
                  className="inline-flex items-center gap-1 bg-amber-100 border border-amber-300 text-amber-900 text-xs font-semibold px-2.5 py-1 rounded-full cursor-pointer"
                >
                  <span>Limited Stock</span>
                  <X className="w-3 h-3" />
                </button>
              )}

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs font-bold text-[#D03E0B] hover:underline px-1 cursor-pointer"
                >
                  Clear all
                </button>
              )}
            </div>

            {/* Grid / List View Switcher (pure CSS GPU-composited sliding pill) */}
            <div
              className="relative grid grid-cols-2 items-center bg-white border border-slate-200 rounded-xl p-1 shrink-0"
              role="group"
              aria-label="Catalog view mode"
            >
              <span
                aria-hidden="true"
                className={`absolute top-1 bottom-1 left-1 w-[calc(50%-0.25rem)] rounded-lg bg-[#0B0F19] transition-transform duration-200 ease-out pointer-events-none ${
                  viewMode === "list" ? "translate-x-full" : "translate-x-0"
                }`}
              />
              {(["grid", "list"] as const).map((mode) => {
                const isActive = viewMode === mode;
                const Icon = mode === "grid" ? LayoutGrid : List;
                const label = mode === "grid" ? "Grid" : "List";
                return (
                  <button
                    key={mode}
                    type="button"
                    aria-label={`${label} view`}
                    aria-pressed={isActive}
                    onClick={(): void => setViewMode(mode)}
                    className={`relative z-10 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors duration-200 cursor-pointer ${
                      isActive
                        ? "text-white"
                        : "text-slate-600 hover:text-[#0B0F19]"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {displayList.length === 0 ? (
            <div className="text-center py-16 px-4 bg-white rounded-3xl border border-slate-200/80 shadow-sm">
              <div className="w-14 h-14 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center mx-auto mb-4">
                <PackageOpen className="w-7 h-7 text-teckon-blue" />
              </div>
              <p className="font-black text-lg text-[#0B0F19]">
                {trimmedSearch
                  ? `No exact match found for "${trimmedSearch}"`
                  : "No products found matching your selected filters."}
              </p>
              <p className="text-sm text-slate-600 mt-1.5 max-w-md mx-auto">
                Have a printed part number or photo of your old part? Send it on
                WhatsApp and our team will check availability for you.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
                <a
                  href={buildWhatsAppUrl(
                    trimmedSearch
                      ? `Hello Shreeji Hydraulics, I am looking for part/model "${trimmedSearch}". I can share a photo if needed.`
                      : "Hello Shreeji Hydraulics, I need help identifying a spare part. I will attach a photo."
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-[#075E54] hover:bg-[#064e46] text-white font-bold px-6 py-3 rounded-xl text-sm transition-colors"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  <span>Send a photo on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="inline-flex items-center justify-center bg-slate-100 hover:bg-slate-200 text-[#0B0F19] font-bold px-6 py-3 rounded-xl text-sm transition-colors cursor-pointer"
                >
                  Clear all filters
                </button>
              </div>
            </div>
          ) : (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={viewMode}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
                className={
                  viewMode === "list"
                    ? "flex flex-col gap-3"
                    : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
                }
              >
                {visibleProducts.map(
                  (product: Product): React.JSX.Element => (
                    <ProductCard
                      key={product.slug}
                      product={product}
                      clickedSlug={clickedSlug}
                      setClickedSlug={setClickedSlug}
                      viewMode={viewMode}
                    />
                  )
                )}
              </motion.div>
            </AnimatePresence>
          )}

          {/* Automatic Infinite Scroll Sentinel */}
          {visibleCount < displayList.length && (
            <div
              ref={loadMoreRef}
              className="mt-10 flex flex-col items-center justify-center py-4 w-full min-h-[48px]"
              aria-live="polite"
            >
              {loadingMore && (
                <div className="inline-flex items-center gap-2.5 text-sm font-semibold text-slate-600">
                  <span className="animate-spin rounded-full h-5 w-5 border-2 border-t-transparent border-[#FFBE00]" />
                  <span>
                    Loading more parts ({visibleProducts.length} of{" "}
                    {displayList.length})...
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Fitment & Quote Help FAQ */}
          <FitmentFaq />

          {/* Inquiry CTA */}
          <div className="mt-14 bg-[#0B0F19] rounded-3xl p-8 relative overflow-hidden border border-white/5 shadow-2xl text-center">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff02_1px,transparent_1px),linear-gradient(to_bottom,#ffffff02_1px,transparent_1px)] bg-[size:16px_16px] pointer-events-none" />
            <div className="relative z-10 max-w-2xl mx-auto">
              <h3 className="text-2xl font-black text-white mb-2">
                Can&apos;t find what you need?
              </h3>
              <p className="text-slate-300 text-sm mb-6 leading-relaxed">
                Send the OEM reference number, machine model, or a clear photo
                of the existing part and our sales team will check availability
                for you.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Link
                  href="/contact"
                  className="bg-[#FFBE00] text-[#0B0F19] font-black px-8 py-3.5 rounded-2xl hover:bg-[#d99e00] transition-all duration-300 text-sm shadow-lg"
                >
                  Request a Custom Part
                </Link>
                <a
                  href={buildWhatsAppUrl(
                    "Hello Shreeji Hydraulics, I want to inquire about custom hydraulic spares"
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 bg-[#075E54] text-white font-bold px-8 py-3.5 rounded-2xl hover:bg-[#064e46] transition-colors text-sm shadow-lg"
                >
                  <MessageSquare className="w-4 h-4 shrink-0" />
                  <span>WhatsApp Sourcing</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default function ProductsClient(): React.JSX.Element {
  return (
    <Suspense
      fallback={
        <div className="py-32 text-center text-gray-500">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-teckon-blue mx-auto mb-4"></div>
          <p className="font-semibold text-lg text-teckon-blue">
            Loading products...
          </p>
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
