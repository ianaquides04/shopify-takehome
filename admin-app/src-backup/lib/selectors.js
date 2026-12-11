import { dropScore, inventorySummary } from './scoring.js';

/* Group assigned-product rows by drop id */
export function groupByDrop(dropProducts) {
  const map = new Map();
  for (const row of dropProducts) {
    if (!map.has(row.dropId)) map.set(row.dropId, []);
    map.get(row.dropId).push(row);
  }
  return map;
}

/* Everything the list pages need to know about each drop */
export function enrichDrops(drops, dropProducts, threshold) {
  const grouped = groupByDrop(dropProducts);
  return drops.map((drop) => {
    const products = grouped.get(drop.id) ?? [];
    return {
      ...drop,
      products,
      productCount: products.length,
      featuredCount: products.filter((x) => x.isFeatured).length,
      inventory: inventorySummary(products, threshold),
      score: dropScore(drop, products, threshold),
    };
  });
}

export function sortList(list, { field, dir }, getters) {
  const get = getters[field];
  if (!get) return list;
  const factor = dir === 'asc' ? 1 : -1;
  return [...list].sort((a, b) => {
    const x = get(a);
    const y = get(b);
    if (x == null && y == null) return 0;
    if (x == null) return 1; // empty values always last
    if (y == null) return -1;
    if (typeof x === 'string') return x.localeCompare(y, 'en', { sensitivity: 'base' }) * factor;
    return (x - y) * factor;
  });
}
