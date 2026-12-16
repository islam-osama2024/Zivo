import { useContext, useMemo } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-hot-toast";
import { AuthContext } from "../../Context/AuthContext.jsx";
import { useCart } from "../../Context/CartContext.jsx";
import { useUI } from "../../Context/UIContext.jsx";
import { readOrders, findOrder, reorderItems } from "../../lib/orders.js";
import { governorateLabel } from "../../lib/egypt.js";
import { usePageMeta } from "../../hooks/usePageMeta.js";

function useOrders() {
  const { storageKey } = useContext(AuthContext);
  const ordersKey = storageKey("orders");
  return useMemo(() => readOrders(ordersKey), [ordersKey]);
}

const statusBadge = (t, status) => (
  <span className="text-[11px] font-bold bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 px-2.5 py-1 rounded-full">
    {t(`status_${status || "confirmed"}`)}
  </span>
);

// قائمة الطلبات المحلية
export function OrdersList() {
  const { t, i18n } = useTranslation();
  const orders = useOrders();
  usePageMeta({ title: `${t("myOrders")} — Zivo` });

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 pb-12">
      <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6">{t("myOrders")}</h1>
      {orders.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-5xl mb-3" aria-hidden="true">📦</p>
          <p className="font-medium text-gray-700 dark:text-gray-200">{t("noOrdersYet")}</p>
          <p className="text-sm text-gray-400 mt-1 mb-6">{t("noOrdersMessage")}</p>
          <Link to="/products" className="min-h-[44px] px-6 inline-flex items-center bg-green-500 hover:bg-green-600 text-white rounded-full font-medium">
            {t("startShoppingBtn")}
          </Link>
        </div>
      ) : (
        <ul className="space-y-4">
          {orders.map((order) => (
            <li key={order.id} className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="font-bold text-gray-800 dark:text-gray-100" dir="ltr">
                  {order.number || `#${order.id}`}
                </span>
                {statusBadge(t, order.status)}
              </div>
              <p className="text-xs text-gray-400">
                {order.date ? t("orderPlacedOn", { date: new Date(order.date).toLocaleDateString(i18n.language) }) : ""}
                {" · "}{t("orderItemsCount", { count: order.items?.length || 0 })}
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 line-clamp-1 mt-1">
                {(order.items || []).map((i) => i.title).join(", ")}
              </p>
              <div className="flex items-center justify-between mt-3">
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  ${Number(order.total || 0).toFixed(2)}
                </span>
                <Link to={`/orders/${order.id}`}
                  className="min-h-[44px] px-4 inline-flex items-center border border-emerald-500 text-emerald-600 dark:text-emerald-400 rounded-full text-sm font-medium hover:bg-emerald-50 dark:hover:bg-emerald-900/30">
                  {t("orderDetails")}
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// تفاصيل طلب + إعادة طلب + فاتورة قابلة للطباعة
export function OrderDetails() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const orders = useOrders();
  const order = findOrder(orders, id);
  const { addToCart } = useCart();
  const { openCartDrawer } = useUI();
  const navigate = useNavigate();
  usePageMeta({ title: order ? `${t("orderNumber")} ${order.number || order.id} — Zivo` : `${t("myOrders")} — Zivo` });

  if (!order) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <p className="text-5xl mb-3" aria-hidden="true">📦</p>
        <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">{t("noOrdersYet")}</h1>
        <Link to="/orders" className="min-h-[44px] px-6 inline-flex items-center bg-green-500 hover:bg-green-600 text-white rounded-full font-medium mt-4">
          {t("viewOrders")}
        </Link>
      </div>
    );
  }

  const handleReorder = () => {
    let added = 0;
    for (const { item, quantity } of reorderItems(order)) {
      if (addToCart(item, quantity).ok) added += 1;
    }
    if (added > 0) {
      toast.success(t("reorderedToast"));
      openCartDrawer();
    }
  };

  const form = order.form || {};

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">
            {t("orderNumber")} <span dir="ltr">{order.number || `#${order.id}`}</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            {order.date ? t("orderPlacedOn", { date: new Date(order.date).toLocaleString(i18n.language) }) : ""}
          </p>
        </div>
        {statusBadge(t, order.status)}
      </div>

      {/* الفاتورة — الجزء الوحيد اللي بيطبع */}
      <section id="invoice" aria-label={t("invoice")}
        className="bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl p-6 print:border-0 print:shadow-none">
        <div className="flex justify-between items-start mb-5">
          <div>
            <p className="text-xl font-extrabold text-emerald-600">Zivo</p>
            <p className="text-xs text-gray-400">{t("invoiceDemoNote")}</p>
          </div>
          <div className="text-end text-sm">
            <p className="font-bold text-gray-800 dark:text-gray-100">{t("invoice")}</p>
            <p className="text-gray-400" dir="ltr">{order.number || `#${order.id}`}</p>
            <p className="text-gray-400">{order.date ? new Date(order.date).toLocaleDateString(i18n.language) : ""}</p>
          </div>
        </div>

        {(form.fullName || form.phone) && (
          <div className="text-sm text-gray-600 dark:text-gray-300 mb-5 space-y-0.5">
            {form.fullName && <p className="font-semibold text-gray-800 dark:text-gray-100">{form.fullName}</p>}
            {form.phone && <p dir="ltr" className="text-start">{form.phone}</p>}
            <p>{[form.address, form.city, governorateLabel(form.governorate, i18n.language)].filter(Boolean).join(", ")}</p>
            {form.notes && <p className="text-gray-400">{t("orderNotes")}: {form.notes}</p>}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-start text-xs text-gray-400 border-b border-gray-100 dark:border-gray-700">
                <th className="py-2 pe-2 font-medium text-start">{t("products")}</th>
                <th className="py-2 px-2 font-medium">{t("unitPrice")}</th>
                <th className="py-2 px-2 font-medium">{t("quantity")}</th>
                <th className="py-2 ps-2 font-medium text-end">{t("lineTotal")}</th>
              </tr>
            </thead>
            <tbody>
              {(order.items || []).map((item) => {
                const price = item.discountedPrice ?? item.price;
                return (
                  <tr key={item.id} className="border-b border-gray-50 dark:border-gray-700/50">
                    <td className="py-2.5 pe-2">
                      <span className="flex items-center gap-2">
                        <img src={item.thumbnail} alt="" width="40" height="40" loading="lazy" decoding="async"
                          className="w-10 h-10 object-contain rounded-lg bg-gray-50 dark:bg-gray-700 p-0.5 print:hidden" />
                        <span className="text-gray-700 dark:text-gray-200">{item.title}</span>
                      </span>
                    </td>
                    <td className="py-2.5 px-2 text-center text-gray-500 dark:text-gray-400">${price.toFixed(2)}</td>
                    <td className="py-2.5 px-2 text-center text-gray-500 dark:text-gray-400">{item.quantity || 1}</td>
                    <td className="py-2.5 ps-2 text-end font-semibold text-gray-800 dark:text-gray-100">
                      ${(price * (item.quantity || 1)).toFixed(2)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-4 space-y-1.5 text-sm max-w-xs ms-auto">
          <div className="flex justify-between text-gray-500 dark:text-gray-400">
            <span>{t("subtotal")}</span><span>${Number(order.subtotal ?? order.total ?? 0).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gray-500 dark:text-gray-400">
            <span>{t("shipping")}</span>
            <span>{order.shipping === 0 ? t("free") : `$${Number(order.shipping || 0).toFixed(2)}`}</span>
          </div>
          <div className="flex justify-between font-bold text-gray-800 dark:text-gray-100 pt-2 border-t border-gray-100 dark:border-gray-700">
            <span>{t("total")}</span><span className="text-emerald-600">${Number(order.total || 0).toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-gray-400">
            <span>{t("paymentMethod")}</span><span>{t("codDemoLabel")}</span>
          </div>
          <div className="flex justify-between text-gray-400">
            <span>{t("orderStatus")}</span><span>{t(`status_${order.status || "confirmed"}`)}</span>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap gap-2 mt-6 print:hidden">
        <button type="button" onClick={handleReorder}
          className="min-h-[44px] px-6 bg-green-500 hover:bg-green-600 text-white rounded-full font-medium transition">
          {t("reorder")}
        </button>
        <button type="button" onClick={() => window.print()}
          className="min-h-[44px] px-6 border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 rounded-full font-medium">
          🖨 {t("printInvoice")}
        </button>
        <button type="button" onClick={() => navigate("/orders")}
          className="min-h-[44px] px-6 text-emerald-600 dark:text-emerald-400 font-medium">
          {t("viewOrders")}
        </button>
      </div>
    </div>
  );
}
