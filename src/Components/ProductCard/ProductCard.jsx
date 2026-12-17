import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useCart } from "../../Context/CartContext.jsx";
import { useWishlist } from "../../Context/WishlistContext.jsx";
import { useUI } from "../../Context/UIContext.jsx";
import { stockInfo } from "../../lib/stockInfo.js";
import { showAddedToCartToast, cartErrorToast } from "../../lib/cartFeedback.jsx";

export function Stars({ rating }) {
  return (
    <span aria-hidden="true" className="flex items-center gap-0.5">
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={`text-sm ${i < Math.round(rating) ? "text-yellow-400" : "text-gray-200 dark:text-gray-600"}`}>★</span>
      ))}
    </span>
  );
}

export function Price({ product, large = false }) {
  const size = large ? "text-2xl" : "text-sm";
  if (product.discountPercentage > 0) {
    return (
      <span className="flex items-center gap-1.5 flex-wrap">
        <span className="line-through text-gray-400 dark:text-gray-500 text-xs">${product.price.toFixed(2)}</span>
        <span className={`text-red-500 dark:text-red-400 font-bold ${size}`}>${product.discountedPrice.toFixed(2)}</span>
      </span>
    );
  }
  return <span className={`font-bold ${size} text-gray-800 dark:text-gray-100`}>${product.price.toFixed(2)}</span>;
}

// كارت منتج قابل للوصول: العنوان والصورة لينكات حقيقية لصفحة المنتج،
// وأزرار منفصلة للمفضلة والعرض السريع والإضافة — كلها أهداف لمس 44px.
export default function ProductCard({ product, onQuickView, layout = "grid" }) {
  const { t } = useTranslation();
  const { addToCart, authPending } = useCart();
  const { toggleWishlist, isInWishlist } = useWishlist();
  const { openCartDrawer } = useUI();
  const inWishlist = isInWishlist(product.id);
  const outOfStock = product.stock !== null && product.stock <= 0;
  const stock = stockInfo(t, product);
  const discountPercent = Math.round(product.discountPercentage);
  const detailUrl = `/products/${product.id}`;

  const handleAdd = () => {
    const result = addToCart(product);
    if (result.ok) showAddedToCartToast({ t, product, openCartDrawer });
    else cartErrorToast(t, result, product);
  };
  const handleWishlist = () => {
    const result = toggleWishlist(product);
    if (!result.ok) cartErrorToast(t, result, product);
  };

  const wishlistBtn = (
    <button type="button" disabled={authPending} onClick={handleWishlist}
      aria-label={inWishlist ? t("removeFromWishlist") : t("addToWishlist")}
      aria-pressed={inWishlist}
      className={`min-w-[44px] min-h-[44px] flex items-center justify-center text-xl transition disabled:opacity-40 ${inWishlist ? "text-red-500" : "text-gray-300 dark:text-gray-500 hover:text-red-400"}`}>
      <span aria-hidden="true">{inWishlist ? "♥" : "♡"}</span>
    </button>
  );
  const addBtn = (
    <button type="button" disabled={outOfStock || authPending} onClick={handleAdd}
      className="min-h-[44px] w-full bg-green-500 hover:bg-green-600 disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-4 text-xs rounded-full font-medium transition">
      {outOfStock ? t("outOfStock") : t("addToCartBtn")}
    </button>
  );
  const badges = (
    <div className="absolute top-2 start-2 flex flex-col gap-1 z-10">
      {discountPercent > 0 && <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{t("percentOff", { percent: discountPercent })}</span>}
      {outOfStock && <span className="bg-gray-700 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">{t("outOfStock")}</span>}
    </div>
  );
  const ratingLine = (
    <div className="flex items-center gap-1">
      <Stars rating={product.rating} />
      <span className="text-[11px] text-gray-400 dark:text-gray-500">
        {product.rating.toFixed(1)} ({product.reviews.length})
      </span>
    </div>
  );

  if (layout === "list") {
    return (
      <article className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl flex gap-4 p-4 hover:shadow-lg transition items-center relative">
        {badges}
        <Link to={detailUrl} aria-label={product.title}
          className="w-24 h-24 bg-gray-50 dark:bg-gray-700 rounded-xl flex-shrink-0 flex items-center justify-center overflow-hidden">
          <img src={product.thumbnail} alt={product.title} width="96" height="96" loading="lazy" decoding="async"
            className="w-full h-full object-contain p-1" />
        </Link>
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-sm text-gray-800 dark:text-gray-100 line-clamp-1">
            <Link to={detailUrl} className="hover:text-emerald-600 dark:hover:text-emerald-400">{product.title}</Link>
          </h3>
          {product.brand && <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">{product.brand}</span>}
          <p className="text-xs text-gray-400 dark:text-gray-500 line-clamp-1 mt-0.5">{product.description}</p>
          <div className="mt-1 flex items-center gap-2 flex-wrap">
            {ratingLine}
            {stock && <span className={`text-[11px] font-medium ${stock.className}`}>{stock.text}</span>}
          </div>
        </div>
        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          <Price product={product} />
          <div className="flex items-center">
            {wishlistBtn}
            {onQuickView && (
              <button type="button" onClick={() => onQuickView(product)} aria-label={`${t("quickView")}: ${product.title}`}
                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-gray-400 hover:text-emerald-600 text-lg">
                <span aria-hidden="true">👁</span>
              </button>
            )}
          </div>
          <div className="w-32">{addBtn}</div>
        </div>
      </article>
    );
  }

  return (
    <article className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl overflow-hidden flex flex-col hover:shadow-xl transition-shadow relative">
      {badges}
      <div className="absolute top-0 end-0 z-10">{wishlistBtn}</div>
      <Link to={detailUrl} aria-label={product.title}
        className="aspect-[4/3] bg-gray-50 dark:bg-gray-700 flex items-center justify-center overflow-hidden">
        <img src={product.thumbnail} alt={product.title} width="320" height="240" loading="lazy" decoding="async"
          className="h-full w-full object-contain p-2" />
      </Link>
      <div className="p-3 flex flex-col flex-1">
        <h3 className="text-xs font-medium line-clamp-2 mb-1 text-gray-700 dark:text-gray-200 min-h-[2rem]">
          <Link to={detailUrl} className="hover:text-emerald-600 dark:hover:text-emerald-400">{product.title}</Link>
        </h3>
        {product.brand && <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold mb-1">{product.brand}</span>}
        {ratingLine}
        {stock && <p className={`text-[11px] font-medium mt-1 ${stock.className}`}>{stock.text}</p>}
        <div className="mt-2 mb-2"><Price product={product} /></div>
        <div className="mt-auto flex items-center gap-1">
          <div className="flex-1">{addBtn}</div>
          {onQuickView && (
            <button type="button" onClick={() => onQuickView(product)} aria-label={`${t("quickView")}: ${product.title}`}
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full border border-gray-200 dark:border-gray-600 text-gray-500 dark:text-gray-300 hover:text-emerald-600 hover:border-emerald-400 text-lg">
              <span aria-hidden="true">👁</span>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
