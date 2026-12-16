import { useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useCart } from "../../Context/CartContext.jsx";
import { useUI } from "../../Context/UIContext.jsx";
import { useFocusTrap } from "../../hooks/useFocusTrap.js";
import { computeTotals } from "../../lib/totals.js";
import { showRemovedFromCartToast } from "../../lib/cartFeedback.jsx";
import { quantityCap } from "../../Context/guestStorage.js";

// درج سلة جانبي: كمية، إجمالي، شريط شحن مجاني، checkout، وUndo عند الحذف
export default function CartDrawer() {
  const { t } = useTranslation();
  const { cartItems, removeFromCart, restoreItem, increaseQty, decreaseQty } = useCart();
  const { cartDrawerOpen, closeCartDrawer } = useUI();
  const navigate = useNavigate();
  const close = useCallback(() => closeCartDrawer(), [closeCartDrawer]);
  const trapRef = useFocusTrap(cartDrawerOpen, close);
  if (!cartDrawerOpen) return null;

  const totals = computeTotals(cartItems);

  const handleRemove = (item, index) => {
    const result = removeFromCart(item.id);
    if (result.ok) {
      showRemovedFromCartToast({ t, product: item, onUndo: () => restoreItem(item, index) });
    }
  };

  return (
    <div className="fixed inset-0 z-[70]">
      <div className="absolute inset-0 bg-black/50" onClick={close} aria-hidden="true" />
      <aside ref={trapRef} role="dialog" aria-modal="true" aria-label={t("cartDrawerTitle")} tabIndex={-1}
        className="absolute top-0 end-0 h-full w-full max-w-sm bg-white dark:bg-gray-800 shadow-2xl flex flex-col outline-none">
        <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 dark:border-gray-700">
          <h2 className="text-base font-bold text-gray-800 dark:text-gray-100">
            {t("cartDrawerTitle")}
            <span className="ms-2 text-xs text-gray-400 font-normal">{t("itemsInCart", { count: totals.itemCount })}</span>
          </h2>
          <button type="button" onClick={close} aria-label={t("closeCart")}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-300 text-lg">✕</button>
        </div>

        {/* شريط تقدم الشحن المجاني */}
        <div className="px-5 py-3 border-b border-gray-100 dark:border-gray-700">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">
            {totals.freeShipping
              ? t("freeShippingUnlocked")
              : t("freeShippingProgress", { amount: totals.amountToFreeShipping.toFixed(2) })}
          </p>
          <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden"
            role="progressbar" aria-label={t("freeShippingBarLabel")}
            aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(totals.freeShippingProgress)}>
            <div className="h-full bg-emerald-500 rounded-full transition-all"
              style={{ width: `${totals.freeShippingProgress}%` }} />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cartItems.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-5xl mb-3" aria-hidden="true">🛒</p>
              <p className="font-medium text-gray-700 dark:text-gray-200">{t("cartEmpty")}</p>
              <button type="button" onClick={() => { close(); navigate("/products"); }}
                className="mt-5 min-h-[44px] px-6 bg-green-500 hover:bg-green-600 text-white rounded-full font-medium transition">
                {t("startShopping")}
              </button>
            </div>
          ) : (
            <ul className="space-y-4">
              {cartItems.map((item, index) => {
                const price = item.discountedPrice ?? item.price;
                const atCap = (item.quantity || 1) >= quantityCap(item);
                return (
                  <li key={item.id} className="flex gap-3 items-center">
                    <Link to={`/products/${item.id}`} onClick={close}
                      className="w-16 h-16 bg-gray-50 dark:bg-gray-700 rounded-xl overflow-hidden flex-shrink-0 border border-gray-100 dark:border-gray-600">
                      <img src={item.thumbnail} alt={item.title} width="64" height="64" loading="lazy" decoding="async"
                        className="w-full h-full object-contain p-1" />
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link to={`/products/${item.id}`} onClick={close}
                        className="text-xs font-medium text-gray-700 dark:text-gray-200 line-clamp-2 hover:text-emerald-600">{item.title}</Link>
                      <p className="text-xs text-gray-400 mt-0.5">${price.toFixed(2)} {t("each")}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <button type="button" onClick={() => decreaseQty(item.id)}
                          aria-label={t("decreaseItem", { name: item.title })}
                          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700 dark:text-gray-100 font-bold">−</button>
                        <span className="text-sm font-semibold w-6 text-center dark:text-gray-100" aria-label={t("quantity")}>{item.quantity || 1}</span>
                        <button type="button" onClick={() => increaseQty(item.id)} disabled={atCap}
                          aria-label={t("increaseItem", { name: item.title })}
                          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700 dark:text-gray-100 font-bold disabled:opacity-40">+</button>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1 flex-shrink-0">
                      <span className="text-sm font-bold text-gray-800 dark:text-gray-100">${(price * (item.quantity || 1)).toFixed(2)}</span>
                      <button type="button" onClick={() => handleRemove(item, index)}
                        aria-label={t("removeItem", { name: item.title })}
                        className="min-h-[44px] px-2 text-xs text-red-400 hover:text-red-600">
                        🗑 {t("remove")}
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="border-t border-gray-100 dark:border-gray-700 px-5 py-4 space-y-2">
            <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400">
              <span>{t("subtotal")}</span><span>${totals.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400">
              <span>{t("shipping")}</span>
              <span className={totals.shipping === 0 ? "text-green-600 dark:text-green-400 font-medium" : ""}>
                {totals.shipping === 0 ? t("free") : `$${totals.shipping.toFixed(2)}`}
              </span>
            </div>
            <div className="flex justify-between font-bold text-gray-800 dark:text-gray-100 pt-2 border-t border-gray-100 dark:border-gray-700">
              <span>{t("total")}</span><span className="text-green-600 dark:text-green-400">${totals.total.toFixed(2)}</span>
            </div>
            <button type="button" onClick={() => { close(); navigate("/checkout"); }}
              className="w-full min-h-[44px] mt-2 bg-green-500 hover:bg-green-600 text-white rounded-full font-semibold transition shadow-md">
              {t("proceedToCheckout")}
            </button>
            <button type="button" onClick={() => { close(); navigate("/cart"); }}
              className="w-full min-h-[44px] text-sm text-emerald-600 dark:text-emerald-400 font-medium">
              {t("viewCart")}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
