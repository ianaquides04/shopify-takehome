/* Frontend-only helpers. Nothing here is stored in the database.

   dropScore() is a readiness heuristic made up for this preview: how
   complete and healthy a drop looks. It is NOT sales performance. When
   the backend has real scoring, replace this with the stored value. */

export function stockLevel(quantity, threshold) {
  if (quantity <= 0) return 'out';
  if (quantity <= threshold) return 'low';
  return 'ok';
}

export function inventorySummary(products, threshold) {
  const summary = { units: 0, out: 0, low: 0, ok: 0 };
  for (const item of products) {
    summary.units += item.inventoryQuantity;
    summary[stockLevel(item.inventoryQuantity, threshold)] += 1;
  }
  return summary;
}

export function dropScore(drop, products, threshold) {
  const parts = [];
  const count = products.length;

  const assigned = Math.round((Math.min(count, 5) / 5) * 25);
  parts.push({ label: 'Products assigned', points: assigned, max: 25 });

  const featured = products.some((x) => x.isFeatured) ? 15 : 0;
  parts.push({ label: 'Has a featured product', points: featured, max: 15 });

  const described = drop.description && drop.description.trim().length >= 20 ? 10 : 0;
  parts.push({ label: 'Has a description', points: described, max: 10 });

  const scheduled = (drop.startAt ? 10 : 0) + (drop.endAt ? 5 : 0);
  parts.push({ label: 'Dates set', points: scheduled, max: 15 });

  let healthy = 0;
  let noOut = 0;
  if (count > 0) {
    const ok = products.filter((x) => stockLevel(x.inventoryQuantity, threshold) === 'ok').length;
    const out = products.filter((x) => x.inventoryQuantity <= 0).length;
    healthy = Math.round((ok / count) * 25);
    noOut = out === 0 ? 10 : 0;
  }
  parts.push({ label: 'Healthy stock levels', points: healthy, max: 25 });
  parts.push({ label: 'Nothing sold out', points: noOut, max: 10 });

  const total = parts.reduce((sum, x) => sum + x.points, 0);
  return { total, parts };
}

export const scoreTone = (score) => (score >= 75 ? 'high' : score >= 45 ? 'mid' : 'low');
