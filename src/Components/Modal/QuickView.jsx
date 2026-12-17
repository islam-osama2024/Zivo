import { useCallback } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useCart } from "../../Context/CartContext.jsx";
import { useUI } from "../../Context/UIContext.jsx";
import { useFocusTrap } from "../../hooks/useFocusTrap.js";
import { Stars, Price } from "../ProductCard/ProductCard.jsx";
import { stockInfo } from "../../lib/stockInfo.js";
import { showAddedToCartToast, cartErrorToast } from "../../lib/cartFeedback.jsx";

// عرض سريع: اختصار بس، والتفاصيل الكاملة في صفحة المنتج
export default function QuickView({ product, onClose }) {
  const { t } = useTranslation();
  const { addToCart, authPending } = useCart();
  const { openCartDrawer } = useUI();
  const close = useCallback(() => onClose(), [onClose]);
  const trapRef = useFocusTrap(Boolean(product), close);
  if (!product) return null;
  const outOfStock = product.stock !== null && product.stock <= 0;
  const stock = stockInfo(t, product);

  const handleAdd = () => {
    const result = addToCart(product);
    if (result.ok) { onClose(); showAddedToCartToast({ t, product, openCartDrawer }); }
    else cartErrorToast(t, result, product);
  };

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-[60] p-4" onClick={onClose}>
      <div ref={trapRef} role="dialog" aria-modal="true" aria-label={`${t("quickView")}: ${product.title}`}
        tabIndex={-1}
        className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md overflow-y-auto max-h-[90vh] shadow-2xl outline-none"
        onClick={(e) => e.stopPropagation()}>
        <div className="relative">
          <div className="aspect-[4/3] bg-gray-50 dark:bg-gray-700 flex items-center justify-center rounded-t-2xl overflow-hidden">
            <img src={product.thumbnail} alt={product.title} width="448" height="336" loading="lazy" decoding="async"
              className="h-full w-full object-contain p-4" />
          </div>
          <button type="button" onClick={onClose} aria-label={t("close")}
            className="absolute top-2 end-2 min-w-[44px] min-h-[44px] bg-white dark:bg-gray-700 rounded-full flex items-center justify-center shadow text-gray-500 dark:text-gray-300 text-lg font-bold">✕</button>
          {product.discountPercentage > 0 && (
            <span className="absolute top-3 start-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
              {t("percentOff", { percent: Math.round(product.discountPercentage) })}
            </span>
          )}
        </div>
        <div className="p-5">
          {product.brand && (
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-bold bg-emerald-50 dark:bg-emerald-900/30 px-2 py-0.5 rounded-full">{product.brand}</span>
          )}
          <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mt-2">{product.title}</h2>
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <Stars rating={product.rating} />
            <span className="text-xs text-gray-400 dark:text-gray-500">{product.rating.toFixed(1)} ({product.reviews.length})</span>
            {stock && <span className={`text-xs font-medium ${stock.className}`}>{stock.text}</span>}
          </div>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-2 leading-relaxed line-clamp-3">{product.description}</p>
          <div className="mt-4"><Price product={product} large /></div>
          <div className="mt-5 flex gap-2">
            <button type="button" disabled={outOfStock || authPending} onClick={handleAdd}
              className="flex-1 min-h-[44px] bg-green-500 hover:bg-green-600 disabled:bg-gray-300 dark:disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-full font-medium transition text-sm">
              {outOfStock ? t("outOfStock") : t("addToCartBtn")}
            </button>
            <Link to={`/products/${product.id}`} onClick={onClose}
              className="min-h-[44px] px-5 inline-flex items-center border border-emerald-500 text-emerald-600 dark:text-emerald-400 rounded-full font-medium text-sm hover:bg-emerald-50 dark:hover:bg-emerald-900/30">
              {t("viewDetails")}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
