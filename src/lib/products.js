// تطبيع وفلاتر وترتيب المنتجات — منطق نقي قابل للاختبار، بيشتغل على
// بيانات DummyJSON الحقيقية زي ما هي (تقييم/خصم/مخزون/مراجعات من غير توليد).

export function normalizeProduct(p) {
  if (!p || typeof p !== "object") return null;
  const discountPercentage = Number(p.discountPercentage) || 0;
  const price = Number(p.price) || 0;
  const discountedPrice =
    discountPercentage > 0 && price > 0
      ? (price * (100 - discountPercentage)) / 100
      : price;
  const stock = Number(p.stock);
  return {
    ...p,
    price,
    discountPercentage,
    discountedPrice,
    rating: Number(p.rating) || 0,
    reviews: Array.isArray(p.reviews) ? p.reviews : [],
    images: Array.isArray(p.images) && p.images.length ? p.images : [p.thumbnail].filter(Boolean),
    stock: Number.isFinite(stock) ? stock : null,
  };
}

export const normalizeProducts = (list) =>
  (Array.isArray(list) ? list : []).map(normalizeProduct).filter(Boolean);

export const effectivePrice = (p) => p?.discountedPrice ?? p?.price ?? 0;

export const DEFAULT_FILTERS = {
  q: "", category: "all", brand: "", min: "", max: "",
  rating: "", stock: "all", sale: false, sort: "default",
};

// قراءة الفلاتر من URLSearchParams — كل فلتر قابل للمشاركة والرجوع والريفريش
export function filtersFromSearchParams(params) {
  const get = (k) => (params instanceof URLSearchParams ? params.get(k) : params?.[k]) || "";
  const category = get("category");
  return {
    q: get("q"),
    category: /^[a-z0-9-]+$/i.test(category) ? category : "all",
    brand: get("brand"),
    min: get("min"),
    max: get("max"),
    rating: get("rating"),
    stock: ["in", "out", "low"].includes(get("stock")) ? get("stock") : "all",
    sale: get("sale") === "1",
    sort: ["priceAsc", "priceDesc", "rating", "discount", "newest"].includes(get("sort"))
      ? get("sort") : "default",
  };
}

export function filtersToSearchParams(filters) {
  const params = new URLSearchParams();
  if (filters.q?.trim()) params.set("q", filters.q.trim());
  if (filters.category && filters.category !== "all") params.set("category", filters.category);
  if (filters.brand) params.set("brand", filters.brand);
  if (filters.min !== "" && filters.min != null) params.set("min", String(filters.min));
  if (filters.max !== "" && filters.max != null) params.set("max", String(filters.max));
  if (filters.rating) params.set("rating", String(filters.rating));
  if (filters.stock && filters.stock !== "all") params.set("stock", filters.stock);
  if (filters.sale) params.set("sale", "1");
  if (filters.sort && filters.sort !== "default") params.set("sort", filters.sort);
  return params;
}

export const hasActiveFilters = (f) =>
  Boolean(f.q?.trim() || (f.category && f.category !== "all") || f.brand ||
    f.min !== "" && f.min != null || f.max !== "" && f.max != null ||
    f.rating || (f.stock && f.stock !== "all") || f.sale);

export function filterProducts(products, filters) {
  const q = (filters.q || "").trim().toLowerCase();
  const min = filters.min === "" || filters.min == null ? null : Number(filters.min);
  const max = filters.max === "" || filters.max == null ? null : Number(filters.max);
  const rating = filters.rating ? Number(filters.rating) : null;
  return products.filter((p) => {
    if (q) {
      const hay = `${p.title} ${p.brand || ""} ${p.category || ""} ${(p.tags || []).join(" ")} ${p.description || ""}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (filters.category && filters.category !== "all" && p.category !== filters.category) return false;
    if (filters.brand && (p.brand || "").toLowerCase() !== filters.brand.toLowerCase()) return false;
    const price = effectivePrice(p);
    if (min !== null && Number.isFinite(min) && price < min) return false;
    if (max !== null && Number.isFinite(max) && price > max) return false;
    if (rating !== null && Number.isFinite(rating) && p.rating < rating) return false;
    if (filters.sale && !(p.discountPercentage > 0)) return false;
    if (filters.stock === "in" && !(p.stock === null || p.stock > 0)) return false;
    if (filters.stock === "out" && !(p.stock !== null && p.stock <= 0)) return false;
    if (filters.stock === "low" && !(p.stock !== null && p.stock > 0 && p.stock <= 5)) return false;
    return true;
  });
}

export function sortProducts(products, sort) {
  const list = [...products];
  switch (sort) {
    case "priceAsc": return list.sort((a, b) => effectivePrice(a) - effectivePrice(b));
    case "priceDesc": return list.sort((a, b) => effectivePrice(b) - effectivePrice(a));
    case "rating": return list.sort((a, b) => b.rating - a.rating || b.reviews.length - a.reviews.length);
    case "discount": return list.sort((a, b) => b.discountPercentage - a.discountPercentage);
    case "newest": return list.sort((a, b) =>
      String(b.meta?.createdAt || "").localeCompare(String(a.meta?.createdAt || "")) || b.id - a.id);
    default: return list;
  }
}

export const applyFilters = (products, filters) =>
  sortProducts(filterProducts(products, filters), filters.sort);

export function brandFacets(products) {
  const counts = new Map();
  for (const p of products) if (p.brand) counts.set(p.brand, (counts.get(p.brand) || 0) + 1);
  return [...counts.entries()].map(([brand, count]) => ({ brand, count }))
    .sort((a, b) => b.count - a.count || a.brand.localeCompare(b.brand));
}

export function categoryFacets(products) {
  const counts = new Map();
  for (const p of products) if (p.category) counts.set(p.category, (counts.get(p.category) || 0) + 1);
  return [...counts.entries()].map(([slug, count]) => ({ slug, count }))
    .sort((a, b) => a.slug.localeCompare(b.slug));
}

// مقترحات بحث فورية من العناوين والماركات والتصنيفات الحقيقية
export function searchSuggestions(products, query, limit = 8) {
  const q = (query || "").trim().toLowerCase();
  if (q.length < 2) return [];
  const seen = new Set();
  const out = [];
  // value هي القيمة اللي تتطبق كفلتر (slug التصنيف مثلًا)، وlabel للعرض بس
  const push = (label, kind, value = label) => {
    const key = `${kind}:${value.toLowerCase()}`;
    if (!seen.has(key) && out.length < limit) { seen.add(key); out.push({ label, kind, value }); }
  };
  for (const p of products) {
    if (p.title.toLowerCase().includes(q)) push(p.title, "product");
    if (out.length >= limit) break;
  }
  for (const { brand } of brandFacets(products))
    if (brand.toLowerCase().includes(q)) push(brand, "brand", brand);
  for (const { slug } of categoryFacets(products))
    if (slug.replace(/-/g, " ").includes(q)) push(slug.replace(/-/g, " "), "category", slug);
  return out;
}

// أقسام الرئيسية — كلها من بيانات حقيقية
export const topRated = (products, n = 12) => sortProducts(products, "rating").slice(0, n);
export const dealsOfDay = (products, n = 12) =>
  sortProducts(products.filter((p) => p.discountPercentage > 0), "discount").slice(0, n);
export const newArrivals = (products, n = 12) => sortProducts(products, "newest").slice(0, n);
export const similarProducts = (products, product, n = 12) =>
  sortProducts(products.filter((p) => p.id !== product?.id && p.category === product?.category), "rating").slice(0, n);
