import { LOW_STOCK_THRESHOLD } from "../config.js";

// وصف حالة المخزون الحقيقي للعرض
export function stockInfo(t, product) {
  if (product.stock === null || product.stock === undefined) return null;
  if (product.stock <= 0) return { text: t("outOfStock"), className: "text-red-500 dark:text-red-400" };
  if (product.stock <= LOW_STOCK_THRESHOLD)
    return { text: t("onlyLeftCount", { count: product.stock }), className: "text-amber-600 dark:text-amber-400" };
  return { text: t("inStockCount", { count: product.stock }), className: "text-emerald-600 dark:text-emerald-400" };
}
