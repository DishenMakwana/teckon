import { Product } from "@/types/product";
import {
  TermMatchResult,
  FieldWeights,
  ScoredProductItem,
  ProductFields,
  ProductSearchResult,
} from "@/types/product-search";

// Helper to compute Levenshtein distance between two strings
function getLevenshteinDistance(a: string, b: string): number {
  const matrix: number[][] = [];

  for (let i: number = 0; i <= a.length; i++) {
    matrix[i] = [i];
  }
  for (let j: number = 0; j <= b.length; j++) {
    matrix[0][j] = j;
  }

  for (let i: number = 1; i <= a.length; i++) {
    for (let j: number = 1; j <= b.length; j++) {
      const matrixI = matrix[i];
      const matrixPrev = matrix[i - 1];
      if (matrixI && matrixPrev) {
        if (a[i - 1] === b[j - 1]) {
          matrixI[j] = matrixPrev[j - 1] ?? 0;
        } else {
          matrixI[j] = Math.min(
            (matrixPrev[j] ?? 0) + 1, // deletion
            (matrixI[j - 1] ?? 0) + 1, // insertion
            (matrixPrev[j - 1] ?? 0) + 1 // substitution
          );
        }
      }
    }
  }

  const lastRow = matrix[a.length];
  return lastRow ? (lastRow[b.length] ?? 0) : 0;
}

// Tokenize text: convert to lowercase and split by non-alphanumeric chars
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/[^a-z0-9]/)
    .filter(Boolean);
}

/**
 * Normalizes a part identifier for lookup only:
 * lowercases, strips optional display prefixes (REF-, OEM-, SKU-),
 * and removes separators (slashes, hyphens, spaces, punctuation).
 */
function normalizeIdentifier(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^(ref|oem|sku)[\s:/-]+/i, "")
    .replace(/[^a-z0-9]/g, "");
}

/**
 * Returns true when a query looks like a part number / SKU / OEM reference
 * (contains digits or starts with an explicit ref/sku prefix).
 * Note: short machine descriptors with words + spaces like "jcb 3dx pump"
 * are handled via text search unless they match an identifier exactly.
 */
function isCodeLikeQuery(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (/^(ref|oem|sku)[\s:/-]/i.test(trimmed)) return true;
  if (/\s/.test(trimmed)) return false;
  return /\d/.test(trimmed);
}

// Score a single query term against a target word.
// Fuzzy Levenshtein tolerance is strictly limited to alphabetic words (never numeric codes).
function scoreTermAgainstWord(term: string, word: string): TermMatchResult {
  if (term === word) {
    return { score: 1.0, matched: true };
  }
  if (word.startsWith(term)) {
    return { score: 0.8 * (term.length / word.length), matched: true };
  }
  if (word.includes(term)) {
    return { score: 0.6 * (term.length / word.length), matched: true };
  }

  // Fuzzy matching only for alphabetic-only terms of length >= 4 (prevents noisy numeric matches)
  const isAlphaOnly = /^[a-z]+$/.test(term) && /^[a-z]+$/.test(word);
  if (isAlphaOnly && term.length >= 4) {
    const distance: number = getLevenshteinDistance(term, word);
    const maxAllowedDistance: number = term.length >= 6 ? 2 : 1;
    if (distance <= maxAllowedDistance) {
      const sim: number = 1 - distance / Math.max(term.length, word.length);
      return { score: 0.4 * sim, matched: true };
    }
  }

  return { score: 0, matched: false };
}

const FIELD_WEIGHTS: FieldWeights = {
  name: 10,
  model: 8,
  ref: 8,
  crossReferences: 6,
  categoryLabel: 5,
  category: 5,
  specs: 3,
  description: 1,
};

function getNormalizedProductIds(product: Product): {
  model: string;
  ref: string;
  crossRefs: string[];
} {
  return {
    model: normalizeIdentifier(product.model),
    ref: normalizeIdentifier(product.ref),
    crossRefs: (product.crossReferences ?? []).map(normalizeIdentifier),
  };
}

/**
 * Searches and ranks products with match metadata so the UI can clearly
 * distinguish exact part-number hits from text matches or honest no-matches.
 */
export function searchProductsWithMeta(
  products: Product[],
  query: string
): ProductSearchResult {
  const cleanQuery: string = query.trim();
  if (!cleanQuery) {
    return { items: products, matchKind: "text", exactCount: 0 };
  }

  const normalizedQuery = normalizeIdentifier(cleanQuery);

  // 1. Exact identifier check (works even for multi-word inputs like "REF 20/925345")
  if (normalizedQuery.length >= 3) {
    const exactTiered: Array<{ product: Product; tier: number }> = [];
    for (const product of products) {
      const ids = getNormalizedProductIds(product);
      if (ids.model === normalizedQuery) {
        exactTiered.push({ product, tier: 1 });
      } else if (ids.ref === normalizedQuery) {
        exactTiered.push({ product, tier: 2 });
      } else if (ids.crossRefs.includes(normalizedQuery)) {
        exactTiered.push({ product, tier: 3 });
      }
    }

    if (exactTiered.length > 0) {
      exactTiered.sort((a, b) => a.tier - b.tier);
      return {
        items: exactTiered.map((entry) => entry.product),
        matchKind: "exact-id",
        exactCount: exactTiered.length,
      };
    }
  }

  // 2. For code-like queries (e.g. "20/925", "TQS-JCB", "99/999999"),
  //    check prefix matches only and NEVER fall back to fuzzy numeric guesses.
  if (isCodeLikeQuery(cleanQuery)) {
    if (normalizedQuery.length >= 3) {
      const prefixMatches: Product[] = [];
      for (const product of products) {
        const ids = getNormalizedProductIds(product);
        if (
          ids.model.startsWith(normalizedQuery) ||
          ids.ref.startsWith(normalizedQuery) ||
          ids.crossRefs.some((cr) => cr.startsWith(normalizedQuery))
        ) {
          prefixMatches.push(product);
        }
      }
      if (prefixMatches.length > 0) {
        return {
          items: prefixMatches,
          matchKind: "prefix-id",
          exactCount: 0,
        };
      }
    }
    return { items: [], matchKind: "none", exactCount: 0 };
  }

  // 3. Text search with full-token ranking and alphabetic-only typo tolerance
  const queryTerms: string[] = tokenize(cleanQuery);
  if (queryTerms.length === 0) {
    return { items: products, matchKind: "text", exactCount: 0 };
  }

  const scoredProducts: ScoredProductItem[] = products
    .map((product: Product): ScoredProductItem => {
      const fields: ProductFields = {
        name: tokenize(product.name),
        model: tokenize(product.model),
        ref: tokenize(product.ref),
        crossReferences: (product.crossReferences || []).flatMap(tokenize),
        categoryLabel: tokenize(product.categoryLabel || ""),
        category: tokenize(product.category),
        specs: Object.entries(product.specs || {}).flatMap(
          ([k, v]: [string, string]): string[] => [
            ...tokenize(k),
            ...tokenize(v || ""),
          ]
        ),
        description: tokenize(product.description || ""),
      };

      let totalScore: number = 0;
      let matchedTermsCount: number = 0;

      for (const term of queryTerms) {
        let bestTermScoreForProduct: number = 0;
        let termMatched: boolean = false;

        const entries = Object.entries(fields) as [
          keyof ProductFields,
          string[],
        ][];
        for (const [fieldName, words] of entries) {
          const weight: number = FIELD_WEIGHTS[fieldName] || 1;
          for (const word of words) {
            const { score, matched } = scoreTermAgainstWord(term, word);
            if (matched) {
              termMatched = true;
              const weightedScore: number = score * weight;
              if (weightedScore > bestTermScoreForProduct) {
                bestTermScoreForProduct = weightedScore;
              }
            }
          }
        }

        if (termMatched) {
          matchedTermsCount++;
          totalScore += bestTermScoreForProduct;
        }
      }

      return {
        product,
        matchedTermsCount,
        totalScore,
      };
    })
    .filter((item: ScoredProductItem): boolean => item.matchedTermsCount > 0)
    .sort((a: ScoredProductItem, b: ScoredProductItem): number => {
      // Strictly rank products matching ALL query terms ahead of partial matches
      const aAll = a.matchedTermsCount === queryTerms.length ? 1 : 0;
      const bAll = b.matchedTermsCount === queryTerms.length ? 1 : 0;
      if (bAll !== aAll) return bAll - aAll;
      if (b.matchedTermsCount !== a.matchedTermsCount) {
        return b.matchedTermsCount - a.matchedTermsCount;
      }
      return b.totalScore - a.totalScore;
    });

  const items = scoredProducts.map(
    (item: ScoredProductItem): Product => item.product
  );
  return {
    items,
    matchKind: items.length > 0 ? "text" : "none",
    exactCount: 0,
  };
}
