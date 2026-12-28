export function filterListings(rows, f = {}) {
  return rows
    .filter(
      (x) =>
        (!f.category || x.category === f.category) &&
        (!f.city || x.city === f.city) &&
        (f.min === '' || f.min == null || x.price >= Number(f.min)) &&
        (f.max === '' || f.max == null || x.price <= Number(f.max)) &&
        Object.entries(f.attributes || {}).every(
          ([k, v]) => v === '' || String(x.attributes[k]) === String(v),
        ),
    )
    .sort((a, b) =>
      f.sort === 'low'
        ? a.price - b.price
        : f.sort === 'high'
          ? b.price - a.price
          : b.date.localeCompare(a.date) || a.id.localeCompare(b.id),
    );
}
export function validate(data, category) {
  const errors = [];
  for (const k of ['title', 'city', 'description'])
    if (!String(data[k] || '').trim()) errors.push(k);
  if (String(data.title || '').length > 120) errors.push('title');
  if (String(data.description || '').length > 5000) errors.push('description');
  if (
    data.price === '' ||
    data.price == null ||
    !Number.isFinite(Number(data.price)) ||
    Number(data.price) < 0 ||
    Number(data.price) > 100000000
  )
    errors.push('price');
  if (!category) return [...errors, 'category'];
  for (const f of category.fields) {
    const v = data.attributes?.[f.id];
    if ((v === '' || v == null) && f.required) {
      errors.push(f.id);
      continue;
    }
    if (v === '' || v == null) continue;
    if (
      f.type === 'number' &&
      (!Number.isFinite(Number(v)) || Number(v) < f.min || Number(v) > f.max)
    )
      errors.push(f.id);
    if (f.type === 'select' && !f.options.some((o) => o.value === v))
      errors.push(f.id);
  }
  return [...new Set(errors)];
}
export function toggleFavorite(ids, id) {
  return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
}
export function readStore(storage, key, fallback) {
  try {
    const x = JSON.parse(storage.getItem(key));
    return Array.isArray(x) ? x : fallback;
  } catch {
    return fallback;
  }
}

export function searchSnapshot(rows, filters, name) {
  return { name, filters, seen: filterListings(rows, filters).map(x => x.id) };
}

export function newMatches(rows, search) {
  const seen = new Set(search.seen);
  return filterListings(rows, search.filters).filter(x => !seen.has(x.id)).length;
}

export function validSearch(item) {
  const f = item?.filters;
  return typeof item?.name === 'string' && item.name.trim() && item.name.length <= 60 &&
    Array.isArray(item.seen) && item.seen.every(id => typeof id === 'string') &&
    ['category','city','min','max','sort'].every(k => typeof f?.[k] === 'string') &&
    f.attributes && typeof f.attributes === 'object' && !Array.isArray(f.attributes) &&
    Object.values(f.attributes).every(v => typeof v === 'string');
}
