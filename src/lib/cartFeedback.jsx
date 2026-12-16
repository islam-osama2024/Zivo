import { toast } from "react-hot-toast";

// توست إضافة للسلة فيه زر "عرض السلة" بيفتح الدرج
export function showAddedToCartToast({ t, product, quantity = 1, openCartDrawer }) {
  toast.custom((toastObj) => (
    <div className={`flex items-center gap-3 bg-gray-900 dark:bg-gray-700 text-white rounded-2xl shadow-xl px-4 py-3 max-w-sm ${toastObj.visible ? "animate-enter" : "animate-leave"}`}
      role="status">
      <span className="text-sm flex-1">
        {quantity > 1
          ? t("addedQuantityToast", { count: quantity, name: product.title })
          : t("addedToCartToast", { name: product.title })}
      </span>
      <button
        className="min-h-[44px] px-3 text-sm font-bold text-emerald-300 hover:text-emerald-200 whitespace-nowrap"
        onClick={() => { toast.dismiss(toastObj.id); openCartDrawer?.(); }}>
        {t("viewCart")}
      </button>
      <button aria-label={t("close")} className="min-w-[44px] min-h-[44px] text-gray-300 hover:text-white"
        onClick={() => toast.dismiss(toastObj.id)}>✕</button>
    </div>
  ), { duration: 4000 });
}

// توست حذف فيه Undo بيرجع العنصر مكانه
export function showRemovedFromCartToast({ t, product, onUndo }) {
  toast.custom((toastObj) => (
    <div className="flex items-center gap-3 bg-gray-900 dark:bg-gray-700 text-white rounded-2xl shadow-xl px-4 py-3 max-w-sm" role="status">
      <span className="text-sm flex-1">{t("removedFromCart")}: {product.title}</span>
      <button className="min-h-[44px] px-3 text-sm font-bold text-emerald-300 hover:text-emerald-200"
        onClick={() => { toast.dismiss(toastObj.id); onUndo?.(); }}>
        {t("undo")}
      </button>
      <button aria-label={t("close")} className="min-w-[44px] min-h-[44px] text-gray-300 hover:text-white"
        onClick={() => toast.dismiss(toastObj.id)}>✕</button>
    </div>
  ), { duration: 5000 });
}

export function cartErrorToast(t, result, product) {
  if (result.reason === "out-of-stock") toast.error(t("outOfStock"));
  else if (result.reason === "stock-limit") toast.error(t("stockLimitReached", { count: product?.stock }));
  else if (result.reason === "max-quantity") toast.error(t("maxQuantityReached"));
  else toast.error(t("authPendingWait"));
}
