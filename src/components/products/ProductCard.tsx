"use client";

import { ViewTransition } from "react";
import { motion, type Variants } from "framer-motion";
import Link from "next/link";
import { Settings, ArrowRight, ChevronRight, Plus, Check } from "lucide-react";
import SafeImage from "@/components/ui/SafeImage";
import { ProductCardProps } from "@/types/product-components";
import { useQuoteList } from "@/components/products/QuoteListContext";

const cardVariants: Variants = {
  hover: {
    y: -5,
    transition: {
      type: "spring" as const,
      stiffness: 380,
      damping: 35,
      mass: 0.8,
    },
  },
};

export default function ProductCard({
  product,
  clickedSlug,
  setClickedSlug,
  viewMode = "grid",
}: ProductCardProps): React.JSX.Element {
  const { addItem, hasItem, openDrawer } = useQuoteList();
  const inQuote = hasItem(product.slug);

  const handleQuoteClick = (e: React.MouseEvent<HTMLButtonElement>): void => {
    e.preventDefault();
    e.stopPropagation();
    if (inQuote) {
      openDrawer();
      return;
    }
    addItem(product.slug, 1, "card");
  };

  if (viewMode === "list") {
    return (
      <div className="group bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md hover:border-slate-300 overflow-hidden transition-all">
        <Link
          href={`/products/${product.slug}`}
          onClick={(): void => setClickedSlug(product.slug)}
          className="flex flex-row items-center gap-3 sm:gap-4 p-2.5 sm:p-4"
        >
          {/* Left fixed square thumbnail — always horizontal on mobile too */}
          <div
            className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-xl border border-slate-200/70 overflow-hidden shrink-0"
            style={{ backgroundColor: product.backgroundColor || "#F2F3F4" }}
          >
            <ViewTransition
              name={
                clickedSlug === product.slug
                  ? `product-image-${product.slug}`
                  : undefined
              }
            >
              <SafeImage
                src={product.image}
                alt={product.name}
                fill
                sizes="(max-width: 640px) 80px, 96px"
                className="object-contain p-1.5 sm:p-2 group-hover:scale-105 transition-transform duration-300"
              />
            </ViewTransition>
          </div>

          {/* Middle content stack: Name → SKU/OEM Ref → Availability */}
          <div className="flex-1 min-w-0 space-y-1">
            <h3 className="font-extrabold text-[#0B0F19] text-sm sm:text-base leading-snug line-clamp-2 group-hover:text-[#D03E0B] transition-colors">
              {product.name}
            </h3>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] font-mono tabular-nums">
              <span className="font-bold text-[#D03E0B] bg-[#D03E0B]/10 px-1.5 py-0.5 rounded">
                {product.model}
              </span>
              <span className="font-semibold text-slate-600 truncate">
                OEM: {product.ref}
              </span>
              <span className="hidden sm:inline-block text-[10px] font-sans font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                {product.categoryLabel}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] font-semibold">
              {product.stockStatus === "limited" ? (
                <span className="inline-flex items-center gap-1.5 text-amber-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                  Limited stock
                </span>
              ) : product.stockStatus === "out-of-stock" ? (
                <span className="inline-flex items-center gap-1.5 text-red-700">
                  <span className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0" />
                  Out of stock
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
                  Confirm availability
                </span>
              )}
              <span className="sm:hidden text-[10px] text-slate-400">•</span>
              <span className="sm:hidden text-[10px] font-medium text-slate-500">
                {product.categoryLabel}
              </span>
            </div>
          </div>

          {/* Trailing action: add-to-quote + compact chevron on mobile / button on desktop */}
          <div className="shrink-0 flex items-center gap-2 pl-1">
            <button
              type="button"
              onClick={handleQuoteClick}
              aria-label={
                inQuote
                  ? `View ${product.name} in quote list`
                  : `Add ${product.name} to quote list`
              }
              title={inQuote ? "In quote list" : "Add to quote list"}
              className={`inline-flex items-center justify-center w-8 h-8 sm:w-auto sm:h-auto sm:px-3 sm:py-2 rounded-full sm:rounded-xl text-xs font-bold border transition-colors cursor-pointer shrink-0 ${
                inQuote
                  ? "bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100"
                  : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-[#FFBE00] hover:border-[#FFBE00] hover:text-[#0B0F19]"
              }`}
            >
              {inQuote ? (
                <Check className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Plus className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="hidden sm:inline ml-1">
                {inQuote ? "In quote" : "Quote"}
              </span>
            </button>
            <span className="sm:hidden inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-100 text-slate-600 group-hover:bg-[#FFBE00] group-hover:text-[#0B0F19] transition-colors">
              <ChevronRight className="w-4 h-4" />
            </span>
            <span className="hidden sm:inline-flex items-center gap-1.5 bg-[#0B0F19] group-hover:bg-[#FFBE00] text-white group-hover:text-[#0B0F19] text-xs font-black px-4 py-2.5 rounded-xl transition-colors whitespace-nowrap">
              View part
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </Link>
      </div>
    );
  }

  return (
    <motion.div
      variants={cardVariants}
      whileHover="hover"
      className="group bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-2xl overflow-hidden flex flex-col h-full w-full transition-shadow duration-300"
    >
      <Link
        href={`/products/${product.slug}`}
        className="flex flex-col flex-1 w-full relative"
        onClick={(): void => setClickedSlug(product.slug)}
      >
        {/* Image container with hover specs fader */}
        <div
          className="relative h-44 border-b border-gray-100 overflow-hidden shrink-0"
          style={{
            backgroundColor: product.backgroundColor || "#F2F3F4",
          }}
        >
          {/* Stock Badge overlay (only when explicitly verified/flagged) */}
          {product.stockStatus === "limited" && (
            <div className="absolute top-3 left-3 z-10 group-hover:opacity-0 transition-opacity duration-300">
              <span className="flex items-center gap-1 bg-white/95 backdrop-blur-md text-[#0B0F19] text-[9px] font-extrabold px-2 py-0.5 rounded-md tracking-wider border border-amber-200 select-none shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                LIMITED
              </span>
            </div>
          )}
          {product.stockStatus === "out-of-stock" && (
            <div className="absolute top-3 left-3 z-10 group-hover:opacity-0 transition-opacity duration-300">
              <span className="flex items-center gap-1 bg-white/95 backdrop-blur-md text-red-700 text-[9px] font-extrabold px-2 py-0.5 rounded-md tracking-wider border border-red-200 select-none shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
                OUT OF STOCK
              </span>
            </div>
          )}

          <ViewTransition
            name={
              clickedSlug === product.slug
                ? `product-image-${product.slug}`
                : undefined
            }
          >
            <div className="absolute inset-0">
              <SafeImage
                src={product.image}
                alt={product.name}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-contain p-4 group-hover:scale-105 transition-transform duration-500 z-0"
              />
              <span
                className={`absolute bottom-3 right-3 bg-teckon-dark-blue/80
                  backdrop-blur-md text-white text-[10px]
                  font-black px-2.5 py-1 rounded-lg tracking-wider
                  border border-white/5 select-none z-10
                  animate-fade-in group-hover:opacity-0
                  transition-opacity`}
              >
                {product.categoryLabel}
              </span>
            </div>
          </ViewTransition>

          {/* Glassmorphic Specs Hover Overlay */}
          <div className="absolute inset-0 bg-[#0B0F19]/90 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-350 flex flex-col justify-center p-4 z-20">
            <span className="text-[10px] font-mono text-[#FFBE00] uppercase tracking-widest mb-3 font-bold flex items-center gap-1.5 border-b border-white/10 pb-1.5">
              <Settings className="w-3.5 h-3.5 text-[#FFBE00] shrink-0" />
              <span>Technical Specs</span>
            </span>
            <div className="space-y-2 text-xs text-white">
              {Object.entries(product.specs || {})
                .slice(0, 3)
                .map(
                  ([key, val]: [string, string]): React.JSX.Element => (
                    <div
                      key={key}
                      className="flex justify-between items-center text-[11px]"
                    >
                      <span className="text-white/60 font-semibold truncate pr-2">
                        {key.replace(" (CC)", "")}
                      </span>
                      <span className="font-bold text-white truncate max-w-[120px] bg-white/5 px-2 py-0.5 rounded border border-white/5">
                        {val}
                      </span>
                    </div>
                  )
                )}
            </div>
            <div className="mt-4 text-[9px] text-[#FFBE00] font-mono text-right flex items-center justify-end gap-1 font-bold">
              View details <span>→</span>
            </div>
          </div>
        </div>

        {/* Content block */}
        <div className="p-5 flex flex-col flex-grow">
          <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2 tabular-nums">
            <span className="text-[11px] text-[#D03E0B] font-mono font-bold bg-[#D03E0B]/10 px-2 py-0.5 rounded-md">
              {product.model}
            </span>
            <span className="text-[11px] text-slate-600 font-mono font-semibold">
              OEM: {product.ref}
            </span>
          </div>

          <h3 className="font-extrabold text-[#0B0F19] text-base mb-2 min-h-[48px] line-clamp-2 leading-snug group-hover:text-[#FF6B35] transition-colors">
            {product.name}
          </h3>
          <p className="text-gray-500 text-xs mb-2 min-h-[32px] line-clamp-2 leading-relaxed">
            {product.description}
          </p>

          <div className="mt-auto pt-2 flex items-center justify-between gap-2 text-[11px] font-semibold">
            <div className="flex items-center gap-1.5 min-w-0">
              {product.stockStatus === "limited" ? (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                  <span className="text-amber-700 truncate">Limited stock</span>
                </>
              ) : product.stockStatus === "out-of-stock" ? (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0" />
                  <span className="text-red-700 truncate">Out of stock</span>
                </>
              ) : (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
                  <span className="text-slate-600 truncate">
                    Confirm availability
                  </span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={handleQuoteClick}
              aria-label={
                inQuote
                  ? `View ${product.name} in quote list`
                  : `Add ${product.name} to quote list`
              }
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[10px] font-bold shrink-0 transition-colors cursor-pointer ${
                inQuote
                  ? "bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100"
                  : "bg-slate-50 border-slate-200 text-slate-700 hover:bg-[#FFBE00] hover:border-[#FFBE00] hover:text-[#0B0F19]"
              }`}
            >
              {inQuote ? (
                <Check className="w-3 h-3 shrink-0" />
              ) : (
                <Plus className="w-3 h-3 shrink-0" />
              )}
              <span>{inQuote ? "In quote" : "Quote"}</span>
            </button>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
