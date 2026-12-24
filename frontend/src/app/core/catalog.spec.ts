import { CatalogFilter, filterCatalog } from './catalog';
import { ProductSummary } from './models';

function product(name: string, changes: Partial<ProductSummary> = {}): ProductSummary {
  return {
    id: 1, name, price: 5, image: '', addedOn: '2026-01-01', categoryId: 1, shopId: 1, shopName: 'Shop',
    rating: null, reviewCount: 0, ...changes,
  };
}

const everything: CatalogFilter = { text: '', categoryId: null, sort: 'newest' };

describe('filterCatalog', () => {
  const products = [
    product('Sunrise', { price: 3, addedOn: '2026-01-02', rating: 4 }),
    product('Rings', { price: 9, addedOn: '2026-01-05', categoryId: 2 }),
    product('Candles', { price: 6, addedOn: '2026-01-03', rating: 5, shopName: 'Paper Pocket' }),
  ];
  const names = (filter: Partial<CatalogFilter>) =>
    filterCatalog(products, { ...everything, ...filter }).map((p) => p.name);

  it('sorts without changing the original list', () => {
    expect(names({})).toEqual(['Rings', 'Candles', 'Sunrise']);
    expect(names({ sort: 'cheapest' })).toEqual(['Sunrise', 'Candles', 'Rings']);
    expect(names({ sort: 'dearest' })).toEqual(['Rings', 'Candles', 'Sunrise']);
    expect(products[0].name).toBe('Sunrise');
  });

  it('puts products without reviews last when sorting by rating', () => {
    expect(names({ sort: 'best' })).toEqual(['Candles', 'Sunrise', 'Rings']);
  });

  it('searches in the names of products and shops', () => {
    expect(names({ text: ' SUN ' })).toEqual(['Sunrise']);
    expect(names({ text: 'pocket' })).toEqual(['Candles']);
  });

  it('combines the search with a category', () => {
    expect(names({ categoryId: 2 })).toEqual(['Rings']);
    expect(names({ categoryId: 2, text: 'sun' })).toEqual([]);
  });
});
