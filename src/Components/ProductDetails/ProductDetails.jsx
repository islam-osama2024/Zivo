import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-hot-toast";
import { useProduct, useCatalog } from "../../hooks/useCatalog.js";
import { usePageMeta } from "../../hooks/usePageMeta.js";
import { useCart } from "../../Context/CartContext.jsx";
import { useWishlist } from "../../Context/WishlistContext.jsx";
import { useUI } from "../../Context/UIContext.jsx";
import ProductCard, { Stars, Price } from "../ProductCard/ProductCard.jsx";
import { stockInfo } from "../../lib/stockInfo.js";
import QuickView from "../Modal/QuickView.jsx";
import { similarProducts } from "../../lib/products.js";
import { recordViewed } from "../../lib/recent.js";
import { quantityCap } from "../../Context/guestStorage.js";
import { showAddedToCartToast, cartErrorToast } from "../../lib/cartFeedback.jsx";

// صفحة منتج كاملة: معرض، وصف، مواصفات، مخزون، كمية، مراجعات حقيقية،
// منتجات مشابهة، مشاركة، سلة ومفضلة
export default function ProductDetails() {
  const { id } = useParams();
  const { t } = useTranslation();
  const { data: product, isLoading, isError } = useProduct(id);
  const { data: catalog = [] } = useCatalog();
  const { addToCart, authPending } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { openCartDrawer } = useUI();
  const [imageIndex, setImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [quickView, setQuickView] = useState(null);

  useEffect(() => { setImageIndex(0); setQuantity(1); }, [id]);
  useEffect(() => { if (product) recordViewed(product.id); }, [product]);

  usePageMeta({
    title: product ? `${product.title} — Zivo` : `${t("products")} — Zivo`,
    description: product?.description,
    image: product?.thumbnail,
  });

  const similar = useMemo(
    () => (product ? similarProducts(catalog, product, 6) : []),
    [catalog, product]);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10 grid md:grid-cols-2 gap-8" aria-busy="true">
        <div className="aspect-square bg-gray-100 dark:bg-gray-800 rounded-3xl animate-pulse" />
        <div className="space-y-3">
          <div className="h-8 bg-gray-100 dark:bg-gray-800 rounded w-3/4 animate-pulse" />
          <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded w-1/2 animate-pulse" />
          <div className="h-24 bg-gray-100 dark:bg-gray-800 rounded animate-pulse" />
          <div className="h-11 bg-gray-100 dark:bg-gray-800 rounded-full animate-pulse" />
        </div>
      </div>
    );
  }

  if (isError || !product) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <p className="text-5xl mb-3" aria-hidden="true">🔎</p>
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">{t("productNotFound")}</h1>
        <p className="text-gray-400 dark:text-gray-500 text-sm mb-6">{t("productNotFoundMessage")}</p>
        <Link to="/products" className="min-h-[44px] px-6 inline-flex items-center bg-green-500 hover:bg-green-600 text-white rounded-full font-medium">
          {t("backToProducts")}
        </Link>
      </div>
    );
  }

  const outOfStock = product.stock !== null && product.stock <= 0;
  const stock = stockInfo(t, product);
  const cap = Math.max(quantityCap(product), 0);
  const inWishlist = isInWishlist(product.id);
  const images = product.images.length ? product.images : [product.thumbnail];

  const handleAdd = () => {
    const result = addToCart(product, quantity);
    if (result.ok) showAddedToCartToast({ t, product, quantity: result.added, openCartDrawer });
    else cartErrorToast(t, result, product);
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: product.title, text: product.description, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success(t("linkCopied"));
      }
    } catch (err) {
      if (err?.name !== "AbortError") toast.error(t("shareFailed"));
    }
  };

  const specs = [
    [t("brand"), product.brand],
    [t("categoryLabel"), product.category?.replace(/-/g, " ")],
    [t("sku"), product.sku],
    [t("weight"), product.weight != null ? `${product.weight} kg` : null],
    [t("dimensions"), product.dimensions
      ? `${product.dimensions.width} × ${product.dimensions.height} × ${product.dimensions.depth} cm` : null],
    [t("warranty"), product.warrantyInformation],
    [t("shippingInfo"), product.shippingInformation],
    [t("returnPolicy"), product.returnPolicy],
    [t("availability"), product.availabilityStatus],
    [t("tags"), product.tags?.join(", ")],
  ].filter(([, v]) => v);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 pb-12">
      <nav aria-label="Breadcrumb" className="text-xs text-gray-400 dark:text-gray-500 mb-4 flex flex-wrap gap-1 items-center">
        <Link to="/" className="min-h-[44px] inline-flex items-center hover:text-emerald-600">{t("home")}</Link>
        <span aria-hidden="true">/</span>
        <Link to="/products" className="min-h-[44px] inline-flex items-center hover:text-emerald-600">{t("products")}</Link>
        {product.category && (
          <>
            <span aria-hidden="true">/</span>
            <Link to={`/products?category=${product.category}`} className="min-h-[44px] inline-flex items-center hover:text-emerald-600 capitalize">
              {product.category.replace(/-/g, " ")}
            </Link>
          </>
        )}
        <span aria-hidden="true">/</span>
        <span className="text-gray-600 dark:text-gray-300 line-clamp-1">{product.title}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-8">
        {/* معرض الصور */}
        <div>
          <div className="relative aspect-square bg-gray-50 dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-3xl overflow-hidden flex items-center justify-center">
            <img src={images[imageIndex]} alt={product.title} width="800" height="800"
              decoding="async" className="w-full h-full object-contain p-6" />
            {product.discountPercentage > 0 && (
              <span className="absolute top-4 start-4 bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                {t("percentOff", { percent: Math.round(product.discountPercentage) })}
              </span>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 mt-3 overflow-x-auto pb-1" role="group" aria-label={t("galleryImage", { number: "" })}>
              {images.map((src, i) => (
                <button key={src + i} type="button" onClick={() => setImageIndex(i)}
                  aria-label={t("galleryImage", { number: i + 1 })} aria-pressed={i === imageIndex}
                  className={`min-w-[64px] min-h-[64px] w-16 h-16 rounded-xl overflow-hidden border-2 bg-gray-50 dark:bg-gray-800 flex-shrink-0 ${i === imageIndex ? "border-emerald-500" : "border-gray-100 dark:border-gray-700"}`}>
                  <img src={src} alt="" width="64" height="64" loading="lazy" decoding="async"
                    className="w-full h-full object-contain p-1" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* التفاصيل */}
        <div>
          {product.brand && (
            <Link to={`/products?brand=${encodeURIComponent(product.brand)}`}
              className="text-xs text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-900/30 px-2.5 py-1 rounded-full">
              {product.brand}
            </Link>
          )}
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-gray-100 mt-3">{product.title}</h1>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <Stars rating={product.rating} />
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {product.rating.toFixed(1)} · {t("reviewsCount", { count: product.reviews.length })}
            </span>
            {stock && <span className={`text-sm font-medium ${stock.className}`}>{stock.text}</span>}
          </div>
          <p className="text-gray-500 dark:text-gray-400 leading-relaxed mt-4">{product.description}</p>
          <div className="mt-5 flex items-center gap-3 flex-wrap">
            <Price product={product} large />
            {product.discountPercentage > 0 && (
              <span className="bg-red-100 dark:bg-red-900/30 text-red-500 dark:text-red-400 text-xs font-bold px-2 py-1 rounded-full">
                {t("saveBadge", { percent: Math.round(product.discountPercentage) })}
              </span>
            )}
          </div>

          {/* الكمية + الإجراءات */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center border border-gray-200 dark:border-gray-700 rounded-full">
              <button type="button" aria-label={t("decreaseQuantity")} disabled={quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center font-bold dark:text-gray-100 disabled:opacity-40">−</button>
              <label htmlFor="product-quantity" className="sr-only">{t("quantity")}</label>
              <input id="product-quantity" type="number" min="1" max={cap || 1} value={quantity}
                onChange={(e) => setQuantity(Math.min(Math.max(1, Number(e.target.value) || 1), Math.max(cap, 1)))}
                className="w-12 text-center bg-transparent dark:text-gray-100 font-semibold focus:outline-none" />
              <button type="button" aria-label={t("increaseQuantity")} disabled={quantity >= cap}
                onClick={() => setQuantity((q) => Math.min(cap, q + 1))}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center font-bold dark:text-gray-100 disabled:opacity-40">+</button>
            </div>
            <button type="button" disabled={outOfStock || authPending} onClick={handleAdd}
              className="flex-1 min-w-[160px] min-h-[44px] bg-green-500 hover:bg-green-600 disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-full font-semibold transition shadow-md">
              {outOfStock ? t("outOfStock") : t("addToCartBtn")}
            </button>
            <button type="button" disabled={authPending}
              aria-label={inWishlist ? t("removeFromWishlist") : t("addToWishlist")} aria-pressed={inWishlist}
              onClick={() => { const r = toggleWishlist(product); if (!r.ok) cartErrorToast(t, r, product); }}
              className={`min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full border text-xl transition disabled:opacity-40 ${inWishlist ? "border-red-300 text-red-500 bg-red-50 dark:bg-red-900/20" : "border-gray-200 dark:border-gray-600 text-gray-400 hover:text-red-400"}`}>
              <span aria-hidden="true">{inWishlist ? "♥" : "♡"}</span>
            </button>
            <button type="button" onClick={handleShare} aria-label={t("share")}
              className="min-h-[44px] px-4 flex items-center gap-1.5 rounded-full border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 text-sm font-medium hover:border-emerald-400 hover:text-emerald-600">
              <span aria-hidden="true">↗</span> {t("share")}
            </button>
          </div>

          {/* المواصفات */}
          {specs.length > 0 && (
            <section aria-label={t("specifications")} className="mt-8">
              <h2 className="text-base font-bold text-gray-800 dark:text-gray-100 mb-3">{t("specifications")}</h2>
              <dl className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl divide-y divide-gray-50 dark:divide-gray-700">
                {specs.map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-4 px-4 py-2.5 text-sm">
                    <dt className="text-gray-400 dark:text-gray-500 font-medium">{label}</dt>
                    <dd className="text-gray-700 dark:text-gray-200 text-end">{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>
      </div>

      {/* مراجعات حقيقية من DummyJSON */}
      {product.reviews.length > 0 && (
        <section aria-label={t("customerReviews")} className="mt-10">
          <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4">
            {t("customerReviews")} ({product.reviews.length})
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {product.reviews.map((r, i) => (
              <article key={i} className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-200">{r.reviewerName}</span>
                  <time className="text-xs text-gray-400 dark:text-gray-500">{String(r.date || "").slice(0, 10)}</time>
                </div>
                <Stars rating={r.rating} />
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">{r.comment}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* منتجات مشابهة من نفس التصنيف */}
      {similar.length > 0 && (
        <section aria-label={t("similarProducts")} className="mt-10">
          <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-4">{t("similarProducts")}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5">
            {similar.map((p) => (
              <ProductCard key={p.id} product={p} onQuickView={setQuickView} />
            ))}
          </div>
        </section>
      )}

      <QuickView product={quickView} onClose={() => setQuickView(null)} />
    </div>
  );
}
