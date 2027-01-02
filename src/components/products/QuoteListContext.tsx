"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import { ClipboardList, X } from "lucide-react";
import { PRODUCTS } from "@/lib/data";
import type { Product } from "@/types/product";
import QuoteListDrawer from "@/components/products/QuoteListDrawer";
import { trackFunnelEvent } from "@/lib/analytics";

const STORAGE_KEY = "teckon_quote_list_v1";
const MIN_QTY = 1;
const MAX_QTY = 99999;

interface QuoteDraftEntry {
  slug: string;
  qty: number;
}

interface ResolvedQuoteItem {
  slug: string;
  qty: number;
  product: Product;
}

interface QuoteListContextValue {
  items: QuoteDraftEntry[];
  resolvedItems: ResolvedQuoteItem[];
  totalUnits: number;
  isOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (slug: string, qty?: number, source?: "card" | "detail") => void;
  removeItem: (slug: string) => void;
  updateQty: (slug: string, qty: number) => void;
  clearList: () => void;
  hasItem: (slug: string) => boolean;
}

const PRODUCT_BY_SLUG: Map<string, Product> = new Map(
  PRODUCTS.map((p: Product): [string, Product] => [p.slug, p])
);

const QuoteListContext = createContext<QuoteListContextValue | null>(null);

function clampQty(qty: number): number {
  if (!Number.isFinite(qty)) return MIN_QTY;
  return Math.min(MAX_QTY, Math.max(MIN_QTY, Math.round(qty)));
}

function readStoredEntries(): QuoteDraftEntry[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const cleaned: QuoteDraftEntry[] = [];
    const seen = new Set<string>();
    for (const entry of parsed) {
      if (
        entry &&
        typeof entry === "object" &&
        "slug" in entry &&
        "qty" in entry &&
        typeof (entry as { slug: unknown }).slug === "string" &&
        typeof (entry as { qty: unknown }).qty === "number"
      ) {
        const slug = (entry as { slug: string }).slug;
        // Gracefully skip removed/renamed slugs and duplicates.
        if (PRODUCT_BY_SLUG.has(slug) && !seen.has(slug)) {
          seen.add(slug);
          cleaned.push({
            slug,
            qty: clampQty((entry as { qty: number }).qty),
          });
        }
      }
    }
    return cleaned;
  } catch {
    return [];
  }
}

export function QuoteListProvider({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const [items, setItems] = useState<QuoteDraftEntry[]>([]);
  const [hydrated, setHydrated] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<boolean>(false);

  useEffect((): void => {
    setItems(readStoredEntries());
    setHydrated(true);
  }, []);

  useEffect((): void => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota or private-mode failures.
    }
  }, [items, hydrated]);

  const openDrawer = useCallback((): void => setIsOpen(true), []);
  const closeDrawer = useCallback((): void => setIsOpen(false), []);

  const addItem = useCallback(
    (
      slug: string,
      qty: number = 1,
      source: "card" | "detail" = "card"
    ): void => {
      if (!PRODUCT_BY_SLUG.has(slug)) return;
      const safeQty = clampQty(qty);
      setItems((prev): QuoteDraftEntry[] => {
        const existing = prev.find((item) => item.slug === slug);
        if (existing) {
          return prev.map((item) =>
            item.slug === slug
              ? { ...item, qty: clampQty(item.qty + safeQty) }
              : item
          );
        }
        return [...prev, { slug, qty: safeQty }];
      });
      trackFunnelEvent({ name: "quote_list_add", params: { source } });
    },
    []
  );

  const removeItem = useCallback((slug: string): void => {
    setItems((prev): QuoteDraftEntry[] =>
      prev.filter((item) => item.slug !== slug)
    );
  }, []);

  const updateQty = useCallback((slug: string, qty: number): void => {
    const safeQty = clampQty(qty);
    setItems((prev): QuoteDraftEntry[] =>
      prev.map((item) =>
        item.slug === slug ? { ...item, qty: safeQty } : item
      )
    );
  }, []);

  const clearList = useCallback((): void => setItems([]), []);

  const resolvedItems: ResolvedQuoteItem[] =
    useMemo((): ResolvedQuoteItem[] => {
      const out: ResolvedQuoteItem[] = [];
      for (const entry of items) {
        const product = PRODUCT_BY_SLUG.get(entry.slug);
        if (product) {
          out.push({ slug: entry.slug, qty: entry.qty, product });
        }
      }
      return out;
    }, [items]);

  const totalUnits: number = useMemo(
    (): number => resolvedItems.reduce((sum, item) => sum + item.qty, 0),
    [resolvedItems]
  );

  const hasItem = useCallback(
    (slug: string): boolean => items.some((item) => item.slug === slug),
    [items]
  );

  const value: QuoteListContextValue = useMemo(
    (): QuoteListContextValue => ({
      items,
      resolvedItems,
      totalUnits,
      isOpen,
      openDrawer,
      closeDrawer,
      addItem,
      removeItem,
      updateQty,
      clearList,
      hasItem,
    }),
    [
      items,
      resolvedItems,
      totalUnits,
      isOpen,
      openDrawer,
      closeDrawer,
      addItem,
      removeItem,
      updateQty,
      clearList,
      hasItem,
    ]
  );

  return (
    <QuoteListContext.Provider value={value}>
      {children}

      {/* Floating Quote List trigger + quick clear (bottom-left to avoid BackToTop & QuickAccessRail) */}
      {hydrated && resolvedItems.length > 0 && (
        <div className="fixed bottom-5 left-4 z-40 inline-flex items-stretch bg-[#0B0F19] text-white rounded-full shadow-2xl border border-white/10 overflow-hidden">
          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Open quotes (${resolvedItems.length} ${resolvedItems.length === 1 ? "part" : "parts"})`}
            className="inline-flex items-center gap-2 hover:bg-[#1a2234] font-bold text-xs pl-4 pr-2.5 py-2.5 transition-colors cursor-pointer"
          >
            <ClipboardList className="w-4 h-4 text-[#FFBE00] shrink-0" />
            <span>Quotes</span>
            <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#FFBE00] text-[#0B0F19] text-[11px] font-black tabular-nums">
              {resolvedItems.length}
            </span>
          </button>
          <button
            type="button"
            onClick={clearList}
            aria-label="Clear quotes"
            title="Clear quotes"
            className="inline-flex items-center justify-center self-stretch px-3 border-l border-white/10 text-slate-300 hover:text-white hover:bg-red-600 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <QuoteListDrawer />
    </QuoteListContext.Provider>
  );
}

export function useQuoteList(): QuoteListContextValue {
  const ctx = useContext(QuoteListContext);
  if (!ctx) {
    throw new Error("useQuoteList must be used within a QuoteListProvider");
  }
  return ctx;
}
