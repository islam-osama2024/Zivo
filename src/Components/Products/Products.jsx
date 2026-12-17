import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams, Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import SimpleSlider from "../HomeSlider/HomeSlider.jsx";
import Categories from "../Categories/Categories.jsx";
import HomeSections from "../HomeSections/HomeSections.jsx";
import ProductCard from "../ProductCard/ProductCard.jsx";
import QuickView from "../Modal/QuickView.jsx";
import { useCatalog } from "../../hooks/useCatalog.js";
import { usePageMeta } from "../../hooks/usePageMeta.js";
import {
  filtersFromSearchParams, filtersToSearchParams, applyFilters, hasActiveFilters,
  brandFacets, categoryFacets, searchSuggestions,
} from "../../lib/products.js";
import {
  recordSearch, getRecentSearches, clearRecentSearches,
} from "../../lib/recent.js";
import image1 from "../../assets/image/clotes.avif";
import image2 from "../../assets/image/ele.avif";

const PAGE_SIZE = 12;
const formatCategory = (slug) =>
  slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export default function ProductsPage() {
  const { t } = useTranslation();
  const location = useLocation();
  const isHome = location.pathname === "/";
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = useMemo(() => filtersFromSearchParams(searchParams), [searchParams]);
  const visibleCount = Math.max(PAGE_SIZE, Number(searchParams.get("n")) || PAGE_SIZE);

  const [gridView, setGridView] = useState(true);
  const [quickView, setQuickView] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(filters.q);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const [recentSearches, setRecentSearches] = useState(() => getRecentSearches());
  const lastUrlQuery = useRef(filters.q);

  const { data: catalog = [], isLoading, isError, error, refetch } = useCatalog();

  // تحديث الفلاتر في الـ URL — أي تغيير بيرجع العرض لأول صفحة (n بتتشال)
  const updateFilters = (changes, { replace = false, keepCount = false } = {}) => {
    const next = { ...filters, ...changes };
    const params = filtersToSearchParams(next);
    if (keepCount && visibleCount > PAGE_SIZE) params.set("n", String(visibleCount));
    setSearchParams(params, { replace });
  };

  // مزامنة حقل البحث مع الـ URL عند الرجوع/التقدم أو لينك خارجي
  useEffect(() => {
    if (filters.q !== lastUrlQuery.current) {
      lastUrlQuery.current = filters.q;
      setSearchInput(filters.q);
    }
  }, [filters.q]);

  // بحث بـ debounce: الكتابة بتحدّث الـ URL بعد 300ms من غير ما تزحم الـ history
  useEffect(() => {
    if (searchInput.trim() === filters.q) return undefined;
    const timer = setTimeout(() => {
      lastUrlQuery.current = searchInput.trim();
      updateFilters({ q: searchInput.trim() }, { replace: true });
    }, 300);
    return () => clearTimeout(timer);
    // filters في الاعتماديات عشان تغيير فلتر أثناء الـ debounce ما يتلغيش
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput, filters]);

  const submitSearch = (value) => {
    const q = value.trim();
    lastUrlQuery.current = q;
    setSearchInput(q);
    setSuggestOpen(false);
    setHighlight(-1);
    if (q) setRecentSearches(recordSearch(q));
    updateFilters({ q });
  };

  // مقترح تصنيف/ماركة بيتطبق كفلتر بقيمته الحقيقية، مش كنص بحث
  const submitSuggestion = (item) => {
    if (!item || (item.kind !== "category" && item.kind !== "brand")) {
      submitSearch(item?.label ?? searchInput);
      return;
    }
    lastUrlQuery.current = "";
    setSearchInput("");
    setSuggestOpen(false);
    setHighlight(-1);
    updateFilters(item.kind === "category"
      ? { q: "", category: item.value }
      : { q: "", brand: item.value });
  };

  const suggestions = useMemo(
    () => searchSuggestions(catalog, searchInput),
    [catalog, searchInput]);
  const showRecent = suggestOpen && searchInput.trim().length < 2 && recentSearches.length > 0;
  const dropdownItems = showRecent
    ? recentSearches.map((label) => ({ label, kind: "recent" }))
    : suggestions;

  const filtered = useMemo(() => applyFilters(catalog, filters), [catalog, filters]);
  const displayed = filtered.slice(0, visibleCount);
  const brands = useMemo(() => brandFacets(catalog), [catalog]);
  const categories = useMemo(() => categoryFacets(catalog), [catalog]);
  const active = hasActiveFilters(filters);

  usePageMeta({
    title: filters.brand
      ? `${filters.brand} — Zivo`
      : filters.category !== "all"
        ? `${formatCategory(filters.category)} — Zivo`
        : filters.q
          ? `${t("searchFor", { query: filters.q })} — Zivo`
          : isHome
            ? "Zivo — Shop the Best Brands at the Best Prices"
            : `${t("products")} — Zivo`,
    description: "Zivo is a demo storefront. Products come from a public test API; no real sales or payments.",
  });

  const loadMore = () => {
    const params = filtersToSearchParams(filters);
    params.set("n", String(visibleCount + PAGE_SIZE));
    setSearchParams(params);
  };

  const selectCategory = (cat) => {
    updateFilters({ category: cat });
    document.getElementById("catalog")?.scrollIntoView({ behavior: "smooth" });
  };

  const inputClass =
    "min-h-[44px] w-full px-3 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400";
  const labelClass = "block text-xs font-medium text-gray-500 dark:text-gray-400 mb-1";

  const activeChips = [];
  if (filters.q) activeChips.push({ key: "q", label: `"${filters.q}"`, clear: () => submitSearch("") });
  if (filters.category !== "all") activeChips.push({ key: "category", label: formatCategory(filters.category), clear: () => updateFilters({ category: "all" }) });
  if (filters.brand) activeChips.push({ key: "brand", label: filters.brand, clear: () => updateFilters({ brand: "" }) });
  if (filters.min !== "" || filters.max !== "")
    activeChips.push({ key: "price", label: `$${filters.min || 0} – $${filters.max || "∞"}`, clear: () => updateFilters({ min: "", max: "" }) });
  if (filters.rating) activeChips.push({ key: "rating", label: `★ ${filters.rating}+`, clear: () => updateFilters({ rating: "" }) });
  if (filters.stock !== "all") activeChips.push({ key: "stock", label: t(filters.stock === "in" ? "inStockOnly" : filters.stock === "out" ? "outOfStockOnly" : "lowStockOnly"), clear: () => updateFilters({ stock: "all" }) });
  if (filters.sale) activeChips.push({ key: "sale", label: t("saleOnly"), clear: () => updateFilters({ sale: false }) });

  return (
    <>
      {/* Hero — أقصر على الموبايل، والصور الجانبية للديسكتوب بس */}
      {isHome && (
        <div className="w-full">
          <div className="grid grid-cols-12">
            <div className="col-span-12 lg:col-span-9 h-60 sm:h-80 lg:h-[36rem]">
              <SimpleSlider />
            </div>
            <div className="hidden lg:flex lg:col-span-3 h-[36rem] flex-col">
              <Link to="/products?category=womens-dresses" aria-label={t("fashion")} className="relative flex-1 overflow-hidden group block">
                <img src={image1} width="480" height="288" loading="lazy" decoding="async" className="w-full h-full object-cover" alt={t("fashion")} />
                <div className="absolute inset-0 bg-black/30" />
                <div className="absolute bottom-3 start-3 text-white">
                  <p className="text-xs font-semibold tracking-widest text-green-300">{t("slide1Cta")}</p>
                  <p className="text-base font-bold">{t("fashion")}</p>
                </div>
              </Link>
              <Link to="/products?category=laptops" aria-label={t("electronics")} className="relative flex-1 overflow-hidden group block">
                <img src={image2} width="480" height="288" loading="lazy" decoding="async" className="w-full h-full object-cover" alt={t("electronics")} />
                <div className="absolute inset-0 bg-black/30" />
                <div className="absolute bottom-3 start-3 text-white">
                  <p className="text-xs font-semibold tracking-widest text-green-300">{t("slide1Cta")}</p>
                  <p className="text-base font-bold">{t("electronics")}</p>
                </div>
              </Link>
            </div>
          </div>
        </div>
      )}

      {isHome && !isLoading && catalog.length > 0 && <HomeSections products={catalog} />}
      {isHome && (
        <Categories selectedCategory={filters.category} onSelectCategory={selectCategory} />
      )}

      {/* شريط بحث وفلاتر لاصق */}
      <div id="catalog" className="sticky top-16 z-30 bg-gray-50/95 dark:bg-gray-900/95 backdrop-blur border-b border-gray-100 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
            <div className="relative flex-1 max-w-xl">
              <label htmlFor="product-search" className="sr-only">{t("searchLabel")}</label>
              <span className="absolute start-3 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true">🔍</span>
              <input
                id="product-search"
                type="search"
                role="combobox"
                aria-expanded={suggestOpen && dropdownItems.length > 0}
                aria-controls="search-suggestions"
                aria-activedescendant={highlight >= 0 ? `suggestion-${highlight}` : undefined}
                autoComplete="off"
                placeholder={t("searchProducts")}
                value={searchInput}
                onChange={(e) => { setSearchInput(e.target.value); setSuggestOpen(true); setHighlight(-1); }}
                onFocus={() => setSuggestOpen(true)}
                onBlur={() => setTimeout(() => setSuggestOpen(false), 150)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") { e.preventDefault(); setHighlight((h) => Math.min(h + 1, dropdownItems.length - 1)); }
                  else if (e.key === "ArrowUp") { e.preventDefault(); setHighlight((h) => Math.max(h - 1, -1)); }
                  else if (e.key === "Enter") {
                    e.preventDefault();
                    if (highlight >= 0 && dropdownItems[highlight]) submitSuggestion(dropdownItems[highlight]);
                    else submitSearch(searchInput);
                  } else if (e.key === "Escape") setSuggestOpen(false);
                }}
                className="min-h-[44px] w-full ps-9 pe-11 border border-gray-200 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-green-400 shadow-sm"
              />
              {searchInput && (
                <button type="button" aria-label={t("clearFilter")} onClick={() => submitSearch("")}
                  className="absolute end-0 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">✕</button>
              )}
              {suggestOpen && dropdownItems.length > 0 && (
                <div className="absolute inset-x-0 top-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-xl overflow-hidden z-40">
                  {showRecent && (
                    <div className="flex items-center justify-between px-4 pt-2">
                      <span className="text-[11px] font-semibold text-gray-400">{t("recentSearches")}</span>
                      <button type="button" className="min-h-[44px] px-2 text-[11px] text-red-400"
                        onMouseDown={(e) => { e.preventDefault(); clearRecentSearches(); setRecentSearches([]); }}>
                        {t("clearRecentSearches")}
                      </button>
                    </div>
                  )}
                  <ul id="search-suggestions" role="listbox" aria-label={t("searchSuggestions")}>
                    {dropdownItems.map((item, i) => (
                      <li key={`${item.kind}-${item.label}`} id={`suggestion-${i}`} role="option"
                        aria-selected={i === highlight}>
                        <button type="button"
                          onMouseDown={(e) => { e.preventDefault(); submitSuggestion(item); }}
                          onMouseEnter={() => setHighlight(i)}
                          className={`w-full min-h-[44px] px-4 text-start text-sm flex items-center gap-2 ${i === highlight ? "bg-emerald-50 dark:bg-emerald-900/30" : ""} text-gray-700 dark:text-gray-200`}>
                          <span aria-hidden="true">{item.kind === "recent" ? "🕘" : item.kind === "brand" ? "🏷" : item.kind === "category" ? "🗂" : "🔍"}</span>
                          <span className="line-clamp-1">{item.label}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="flex gap-2 items-center flex-wrap">
              <label htmlFor="sort-select" className="sr-only">{t("sortLabel")}</label>
              <select id="sort-select" value={filters.sort}
                onChange={(e) => updateFilters({ sort: e.target.value })}
                className="min-h-[44px] border border-gray-200 dark:border-gray-700 px-3 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-green-400 shadow-sm bg-white dark:bg-gray-800 dark:text-white">
                <option value="default">{t("sortDefault")}</option>
                <option value="priceAsc">{t("sortPriceAsc")}</option>
                <option value="priceDesc">{t("sortPriceDesc")}</option>
                <option value="rating">{t("sortRating")}</option>
                <option value="discount">{t("sortDiscount")}</option>
                <option value="newest">{t("sortNewest")}</option>
              </select>

              <button type="button" aria-expanded={filtersOpen} onClick={() => setFiltersOpen((o) => !o)}
                className={`min-h-[44px] px-4 rounded-full text-sm font-medium border shadow-sm transition ${active ? "bg-emerald-500 text-white border-emerald-500" : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700"}`}>
                ⚙ {t("filters")}{activeChips.length > 0 ? ` (${activeChips.length})` : ""}
              </button>

              <button type="button" aria-pressed={filters.sale}
                onClick={() => updateFilters({ sale: !filters.sale })}
                className={`min-h-[44px] px-4 rounded-full text-sm font-medium border transition shadow-sm ${filters.sale ? "bg-red-500 text-white border-red-500" : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-gray-700"}`}>
                {t("saleOnly")}
              </button>

              <div className="flex border border-gray-200 dark:border-gray-700 rounded-full overflow-hidden shadow-sm" role="group" aria-label={t("grid")}>
                <button type="button" aria-pressed={gridView} onClick={() => setGridView(true)}
                  className={`min-h-[44px] px-4 text-sm transition ${gridView ? "bg-green-500 text-white" : "bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-300"}`}>{t("grid")}</button>
                <button type="button" aria-pressed={!gridView} onClick={() => setGridView(false)}
                  className={`min-h-[44px] px-4 text-sm transition ${!gridView ? "bg-green-500 text-white" : "bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-300"}`}>{t("list")}</button>
              </div>
            </div>
          </div>

          {/* لوحة الفلاتر القابلة للجمع */}
          {filtersOpen && (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 pt-3">
              <div>
                <label htmlFor="filter-category" className={labelClass}>{t("categoryLabel")}</label>
                <select id="filter-category" value={filters.category}
                  onChange={(e) => updateFilters({ category: e.target.value })} className={inputClass}>
                  <option value="all">{t("allCategories")}</option>
                  {categories.map(({ slug, count }) => (
                    <option key={slug} value={slug}>{formatCategory(slug)} ({count})</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="filter-brand" className={labelClass}>{t("brandFilterLabel")}</label>
                <select id="filter-brand" value={filters.brand}
                  onChange={(e) => updateFilters({ brand: e.target.value })} className={inputClass}>
                  <option value="">{t("allBrands")}</option>
                  {brands.map(({ brand, count }) => (
                    <option key={brand} value={brand}>{brand} ({count})</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="filter-min" className={labelClass}>{t("minPrice")}</label>
                <input id="filter-min" type="number" min="0" inputMode="decimal" value={filters.min}
                  onChange={(e) => updateFilters({ min: e.target.value }, { replace: true })}
                  placeholder="0" className={inputClass} />
              </div>
              <div>
                <label htmlFor="filter-max" className={labelClass}>{t("maxPrice")}</label>
                <input id="filter-max" type="number" min="0" inputMode="decimal" value={filters.max}
                  onChange={(e) => updateFilters({ max: e.target.value }, { replace: true })}
                  placeholder="∞" className={inputClass} />
              </div>
              <div>
                <label htmlFor="filter-rating" className={labelClass}>{t("minRating")}</label>
                <select id="filter-rating" value={filters.rating}
                  onChange={(e) => updateFilters({ rating: e.target.value })} className={inputClass}>
                  <option value="">{t("anyRating")}</option>
                  {[4.5, 4, 3.5, 3].map((r) => <option key={r} value={r}>★ {r}+</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="filter-stock" className={labelClass}>{t("availabilityFilter")}</label>
                <select id="filter-stock" value={filters.stock}
                  onChange={(e) => updateFilters({ stock: e.target.value })} className={inputClass}>
                  <option value="all">{t("allAvailability")}</option>
                  <option value="in">{t("inStockOnly")}</option>
                  <option value="low">{t("lowStockOnly")}</option>
                  <option value="out">{t("outOfStockOnly")}</option>
                </select>
              </div>
            </div>
          )}

          {activeChips.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-3">
              {activeChips.map((chip) => (
                <button key={chip.key} type="button" onClick={chip.clear}
                  aria-label={`${t("clearFilter")}: ${chip.label}`}
                  className="min-h-[44px] px-3 rounded-full bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 text-xs font-medium">
                  {chip.label} ✕
                </button>
              ))}
              <button type="button"
                onClick={() => { setSearchInput(""); lastUrlQuery.current = ""; setSearchParams(new URLSearchParams()); }}
                className="min-h-[44px] px-3 text-xs text-red-500 font-medium hover:underline">
                {t("clearAllFilters")}
              </button>
            </div>
          )}

          {!isLoading && !isError && (
            <p className="text-xs text-gray-400 dark:text-gray-500 pt-2" role="status">
              {t("showingResults", { shown: displayed.length, total: filtered.length })}
            </p>
          )}
        </div>
      </div>

      {/* شبكة المنتجات */}
      <div className="max-w-7xl mx-auto px-4 py-6 pb-10">
        {isError && (
          <div className="text-center py-16 text-gray-400 dark:text-gray-500">
            <p className="text-4xl mb-3" aria-hidden="true">⚠️</p>
            <p className="text-red-500 dark:text-red-400 font-medium">{t("failedToLoadProducts")}</p>
            <p className="text-xs mt-1 break-words px-4">{error?.message}</p>
            <button type="button" onClick={() => refetch()}
              className="mt-5 min-h-[44px] px-6 bg-green-500 hover:bg-green-600 text-white rounded-full font-medium transition">
              {t("tryAgain")}
            </button>
          </div>
        )}

        {!isLoading && !isError && filtered.length === 0 && (
          <div className="text-center py-16 text-gray-400 dark:text-gray-500">
            <p className="text-5xl mb-3" aria-hidden="true">🔎</p>
            <p className="font-medium text-gray-600 dark:text-gray-300">{t("noResultsTitle")}</p>
            <p className="text-sm mt-1">{t("tryDifferentSearch")}</p>
            <p className="text-sm mt-5 mb-2">{t("noResultsSuggestions")}</p>
            <div className="flex flex-wrap justify-center gap-2">
              {brands.slice(0, 5).map(({ brand }) => (
                <button key={brand} type="button"
                  onClick={() => { setSearchInput(""); lastUrlQuery.current = ""; updateFilters({ q: "", category: "all", brand, min: "", max: "", rating: "", stock: "all", sale: false }); }}
                  className="min-h-[44px] px-4 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-600 dark:text-gray-300 hover:border-emerald-400">
                  {brand}
                </button>
              ))}
              {categories.slice(0, 5).map(({ slug }) => (
                <button key={slug} type="button"
                  onClick={() => { setSearchInput(""); lastUrlQuery.current = ""; updateFilters({ q: "", category: slug, brand: "", min: "", max: "", rating: "", stock: "all", sale: false }); }}
                  className="min-h-[44px] px-4 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-sm text-gray-600 dark:text-gray-300 hover:border-emerald-400">
                  {formatCategory(slug)}
                </button>
              ))}
            </div>
            <button type="button"
              onClick={() => { setSearchInput(""); lastUrlQuery.current = ""; setSearchParams(new URLSearchParams()); }}
              className="mt-6 min-h-[44px] px-6 bg-emerald-500 text-white rounded-full text-sm font-medium hover:bg-emerald-600 transition">
              {t("clearAllFilters")}
            </button>
          </div>
        )}

        <div className={`grid gap-5 ${gridView ? "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6" : "grid-cols-1"}`}>
          {isLoading
            ? Array.from({ length: PAGE_SIZE }).map((_, i) => (
                <div key={i} className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl overflow-hidden animate-pulse" aria-hidden="true">
                  <div className="aspect-[4/3] bg-gray-100 dark:bg-gray-700" />
                  <div className="p-3 space-y-2">
                    <div className="h-3 bg-gray-100 dark:bg-gray-700 rounded w-3/4" />
                    <div className="h-3 bg-gray-100 dark:bg-gray-700 rounded w-1/2" />
                    <div className="h-11 bg-gray-100 dark:bg-gray-700 rounded-full mt-3" />
                  </div>
                </div>
              ))
            : displayed.map((product) => (
                <ProductCard key={product.id} product={product}
                  layout={gridView ? "grid" : "list"} onQuickView={setQuickView} />
              ))}
        </div>

        {/* Load More حقيقي: بيضيف على اللي ظاهر، مع إجمالي النتائج */}
        {!isLoading && displayed.length < filtered.length && (
          <div className="flex flex-col items-center gap-2 mt-10">
            <button type="button" onClick={loadMore}
              className="min-h-[44px] px-8 bg-green-500 hover:bg-green-600 text-white rounded-full font-medium transition shadow-md hover:shadow-lg">
              {t("loadMoreProducts")}
            </button>
            <p className="text-xs text-gray-400 dark:text-gray-500">
              {t("showingResults", { shown: displayed.length, total: filtered.length })}
            </p>
          </div>
        )}
      </div>

      <QuickView product={quickView} onClose={() => setQuickView(null)} />
    </>
  );
}
