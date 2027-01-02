import { Product } from "@/types/product";
import { SearchMatchKind } from "@/types/product-search";

/**
 * Interface representing the state and methods returned by the useProductFilters hook.
 */
export interface UseProductFiltersReturn {
  active: string;
  showMostUsed: boolean;
  showLimited: boolean;
  searchVal: string;
  setSearchVal: React.Dispatch<React.SetStateAction<string>>;
  handleSearch: (term: string) => void;
  clearSearch: () => void;
  clearAllFilters: () => void;
  handleCategoryChange: (categoryId: string) => void;
  handleMostUsedToggle: () => void;
  handleLimitedToggle: () => void;
  displayList: Product[];
  totalCatalogCount: number;
  matchKind: SearchMatchKind;
  exactCount: number;
  hasActiveFilters: boolean;
  visibleCount: number;
  loadingMore: boolean;
  loadMore: () => void;
}
