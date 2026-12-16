// آخر منتجات اتشافت وآخر عمليات بحث — تخزين محلي بسيط
const VIEWED_KEY = "zivo_recently_viewed";
const SEARCHES_KEY = "zivo_recent_searches";

function readList(key) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key));
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}
function writeList(key, list) {
  try { localStorage.setItem(key, JSON.stringify(list)); } catch { /* التخزين مليان */ }
}

export function recordViewed(productId, limit = 12) {
  const id = Number(productId);
  if (!Number.isFinite(id)) return readList(VIEWED_KEY);
  const next = [id, ...readList(VIEWED_KEY).filter((x) => x !== id)].slice(0, limit);
  writeList(VIEWED_KEY, next);
  return next;
}
export const getRecentlyViewedIds = () => readList(VIEWED_KEY);

export function recordSearch(query, limit = 8) {
  const q = String(query || "").trim();
  if (q.length < 2) return readList(SEARCHES_KEY);
  const next = [q, ...readList(SEARCHES_KEY).filter(
    (x) => x.toLowerCase() !== q.toLowerCase())].slice(0, limit);
  writeList(SEARCHES_KEY, next);
  return next;
}
export const getRecentSearches = () => readList(SEARCHES_KEY);
export function clearRecentSearches() { writeList(SEARCHES_KEY, []); }
