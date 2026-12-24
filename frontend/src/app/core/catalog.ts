import { ProductSummary } from './models';

export type SortOrder = 'newest' | 'cheapest' | 'dearest' | 'best';

export interface CatalogFilter {
  text: string;
  categoryId: number | null;
  sort: SortOrder;
}

const COMPARE: Record<SortOrder, (a: ProductSummary, b: ProductSummary) => number> = {
  newest: (a, b) => b.addedOn.localeCompare(a.addedOn),
  cheapest: (a, b) => a.price - b.price,
  dearest: (a, b) => b.price - a.price,
  best: (a, b) => (b.rating ?? 0) - (a.rating ?? 0),
};

/** Returns a new list, and leaves the one it received as it was. */
export function filterCatalog(products: ProductSummary[], filter: CatalogFilter): ProductSummary[] {
  const text = filter.text.trim().toLowerCase();
  return products
    .filter((product) => !filter.categoryId || product.categoryId === filter.categoryId)
    .filter((product) => `${product.name} ${product.shopName}`.toLowerCase().includes(text))
    .sort(COMPARE[filter.sort]);
}
