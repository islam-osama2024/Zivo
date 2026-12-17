import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import ProductCard from "../ProductCard/ProductCard.jsx";
import QuickView from "../Modal/QuickView.jsx";
import {
  topRated, dealsOfDay, newArrivals, brandFacets, similarProducts,
} from "../../lib/products.js";
import { getRecentlyViewedIds } from "../../lib/recent.js";

function Section({ title, note, viewAllTo, children }) {
  const { t } = useTranslation();
  return (
    <section className="max-w-7xl mx-auto px-4 py-6" aria-label={title}>
      <div className="flex items-end justify-between gap-3 mb-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-gray-100">{title}</h2>
          {note && <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{note}</p>}
        </div>
        {viewAllTo && (
          <Link to={viewAllTo} className="min-h-[44px] inline-flex items-center text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:underline whitespace-nowrap">
            {t("viewAll")} →
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

function ProductRow({ products, onQuickView }) {
  return (
    <div className="flex gap-4 overflow-x-auto pb-2 -mx-4 px-4 snap-x">
      {products.map((p) => (
        <div key={p.id} className="w-44 sm:w-52 flex-shrink-0 snap-start">
          <ProductCard product={p} onQuickView={onQuickView} />
        </div>
      ))}
    </div>
  );
}

// أقسام الصفحة الرئيسية — كلها محسوبة من بيانات الكتالوج الحقيقية
export default function HomeSections({ products }) {
  const { t } = useTranslation();
  const [quickView, setQuickView] = useState(null);

  const sections = useMemo(() => {
    if (!products?.length) return null;
    const byId = new Map(products.map((p) => [p.id, p]));
    const viewedIds = getRecentlyViewedIds();
    const viewed = viewedIds.map((id) => byId.get(id)).filter(Boolean);
    const lastViewed = viewed[0];
    return {
      best: topRated(products, 12),
      deals: dealsOfDay(products, 12),
      fresh: newArrivals(products, 12),
      brands: brandFacets(products).slice(0, 12),
      viewed,
      recommended: lastViewed
        ? similarProducts(products, lastViewed, 12).filter((p) => !viewedIds.includes(p.id))
        : [],
    };
  }, [products]);

  if (!sections) return null;

  return (
    <>
      <Section title={t("bestSellersSection")} note={t("bestSellersNote")} viewAllTo="/products?sort=rating">
        <ProductRow products={sections.best} onQuickView={setQuickView} />
      </Section>

      <Section title={t("dealsToday")} viewAllTo="/products?sale=1&sort=discount">
        <ProductRow products={sections.deals} onQuickView={setQuickView} />
      </Section>

      <Section title={t("newArrivals")} viewAllTo="/products?sort=newest">
        <ProductRow products={sections.fresh} onQuickView={setQuickView} />
      </Section>

      <Section title={t("featuredBrands")} viewAllTo="/brands">
        <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4">
          {sections.brands.map(({ brand, count }) => (
            <Link key={brand} to={`/products?brand=${encodeURIComponent(brand)}`}
              className="flex-shrink-0 min-h-[44px] bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl px-5 py-3 text-center hover:shadow-md hover:border-emerald-300 transition">
              <span className="block font-bold text-gray-800 dark:text-gray-100 text-sm">{brand}</span>
              <span className="block text-[11px] text-gray-400 dark:text-gray-500 mt-0.5">
                {t("productsCount", { count })}
              </span>
            </Link>
          ))}
        </div>
      </Section>

      {sections.viewed.length > 0 && (
        <Section title={t("recentlyViewed")}>
          <ProductRow products={sections.viewed} onQuickView={setQuickView} />
        </Section>
      )}

      {sections.recommended.length > 0 && (
        <Section title={t("recommendedForYou")}>
          <ProductRow products={sections.recommended} onQuickView={setQuickView} />
        </Section>
      )}

      <QuickView product={quickView} onClose={() => setQuickView(null)} />
    </>
  );
}
