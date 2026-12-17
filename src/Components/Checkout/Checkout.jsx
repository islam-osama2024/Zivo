import React, { useContext, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useCart } from "../../Context/CartContext.jsx";
import { AuthContext } from "../../Context/AuthContext.jsx";
import { quantityCap } from "../../Context/guestStorage.js";
import { computeTotals, validateCheckoutForm, normalizeEgyptianMobile } from "../../lib/totals.js";
import { GOVERNORATES, governorateLabel } from "../../lib/egypt.js";
import { createOrder, saveOrder } from "../../lib/orders.js";
import { usePageMeta } from "../../hooks/usePageMeta.js";

const EMPTY_FORM = {
  fullName: "", phone: "", email: "", governorate: "", city: "", address: "", notes: "",
};

// دفع مصري (ديمو): موبايل مصري متحقق، محافظة ومدينة، عنوان، ملاحظات،
// دفع عند الاستلام كديمو صريح، وملخص قابل للتعديل. مفيش دفع حقيقي ولا باك إند.
export default function Checkout() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { cartItems, removeFromCart, increaseQty, decreaseQty, clearCart } = useCart();
  const { isAuthenticated, storageKey } = useContext(AuthContext);
  const shippingKey = storageKey("shipping") || "shippingInfo";
  const ordersKey = storageKey("orders");
  const lastOrderKey = storageKey("lastOrder") || "lastOrder";

  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  usePageMeta({ title: `${t("checkout")} — Zivo` });

  // العنوان المحفوظ بيتعبّى لوحده (ومش بيمسح أي حاجة مكتوبة)
  useEffect(() => {
    if (!isAuthenticated) return;
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(shippingKey) || "null"); } catch { saved = null; }
    if (!saved || typeof saved !== "object") return;
    setForm((prev) => {
      const next = { ...prev };
      Object.keys(EMPTY_FORM).forEach((k) => { if (!next[k] && saved[k]) next[k] = saved[k]; });
      return next;
    });
  }, [isAuthenticated, shippingKey]);

  // ريفريش بعد الطلب: التأكيد بيفضل ظاهر من آخر طلب محفوظ
  useEffect(() => {
    if (!isAuthenticated || placedOrder || cartItems.length > 0) return;
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(lastOrderKey) || "null"); } catch { saved = null; }
    if (saved?.number && Array.isArray(saved.items) && saved.items.length > 0) setPlacedOrder(saved);
  }, [isAuthenticated, placedOrder, cartItems.length, lastOrderKey]);

  const totals = computeTotals(cartItems);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0 || submitting) return;
    const validation = validateCheckoutForm(form);
    if (Object.keys(validation).length > 0) {
      setErrors(Object.fromEntries(Object.entries(validation).map(([k, v]) => [k, t(v)])));
      document.getElementById(`checkout-${Object.keys(validation)[0]}`)?.focus();
      return;
    }
    setSubmitting(true);
    // ديمو: مفيش دفع حقيقي ومفيش حاجة بتطلع بره المتصفح
    await new Promise((r) => setTimeout(r, 600));
    const order = createOrder({
      items: cartItems,
      form: { ...form, phone: normalizeEgyptianMobile(form.phone) },
    });
    try {
      if (ordersKey) saveOrder(ordersKey, order);
      localStorage.setItem(lastOrderKey, JSON.stringify(order));
      localStorage.setItem(shippingKey, JSON.stringify({ ...form, notes: "" }));
    } catch { /* التخزين مليان: التأكيد بيظهر للجلسة دي */ }
    clearCart();
    setPlacedOrder(order);
    setSubmitting(false);
    window.scrollTo({ top: 0 });
  };

  if (!submitting && !placedOrder && cartItems.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-5xl mb-4" aria-hidden="true">🛒</p>
          <h1 className="text-xl font-bold text-gray-700 dark:text-gray-200 mb-2">{t("cartEmptyCheckout")}</h1>
          <p className="text-gray-400 text-sm mb-6">{t("addProductsBeforeCheckout")}</p>
          <button type="button" onClick={() => navigate("/products")}
            className="min-h-[44px] px-6 bg-green-500 hover:bg-green-600 text-white rounded-full font-medium transition">
            {t("browseProductsBtn")}
          </button>
        </div>
      </div>
    );
  }

  if (placedOrder) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4 py-10">
        <div className="bg-white dark:bg-gray-800 rounded-3xl shadow-2xl p-8 max-w-lg w-full">
          <div className="text-center mb-6">
            <div className="w-20 h-20 bg-green-100 dark:bg-green-900/40 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl" aria-hidden="true">✓</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{t("orderConfirmed")}</h1>
            <p className="text-sm mt-2 text-gray-500 dark:text-gray-400">
              {t("orderNumber")}: <span className="font-bold text-emerald-600 dark:text-emerald-400" dir="ltr">{placedOrder.number}</span>
            </p>
            <p className="text-xs mt-1 text-gray-400">{t("demoOrderSavedNote")}</p>
          </div>
          <ul className="space-y-2 mb-5">
            {placedOrder.items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3">
                <img src={item.thumbnail} alt={item.title} width="48" height="48" loading="lazy" decoding="async"
                  className="w-12 h-12 object-contain rounded-lg bg-white dark:bg-gray-600 p-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-gray-700 dark:text-gray-200 line-clamp-1">{item.title}</p>
                  <p className="text-[11px] text-gray-400">{t("qty")} {item.quantity || 1}</p>
                </div>
                <span className="text-sm font-bold text-green-600">
                  ${((item.discountedPrice ?? item.price) * (item.quantity || 1)).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
          <div className="border-t border-gray-100 dark:border-gray-700 pt-4 space-y-2 mb-6 text-sm">
            <div className="flex justify-between text-gray-500 dark:text-gray-400">
              <span>{t("subtotal")}</span><span>${placedOrder.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-500 dark:text-gray-400">
              <span>{t("shipping")}</span>
              <span>{placedOrder.shipping === 0 ? t("free") : `$${placedOrder.shipping.toFixed(2)}`}</span>
            </div>
            <div className="flex justify-between font-bold text-gray-800 dark:text-gray-100 pt-2 border-t border-gray-100 dark:border-gray-700">
              <span>{t("total")}</span><span className="text-green-600">${placedOrder.total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-400">
              <span>{t("paymentMethod")}</span><span>{t("codDemoLabel")}</span>
            </div>
            <div className="flex justify-between text-gray-400">
              <span>{t("deliveryTo")}</span>
              <span>{placedOrder.form?.city}, {governorateLabel(placedOrder.form?.governorate, i18n.language)}</span>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <Link to={`/orders/${placedOrder.id}`}
              className="flex-1 min-h-[44px] inline-flex items-center justify-center bg-green-500 hover:bg-green-600 text-white rounded-full font-medium transition">
              {t("viewOrder")}
            </Link>
            <button type="button"
              onClick={() => { try { localStorage.removeItem(lastOrderKey); } catch { /* تجاهل */ } navigate("/products"); }}
              className="flex-1 min-h-[44px] border border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 rounded-full font-medium">
              {t("continueShoppingBtn")}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const fieldClass = (name) =>
    `min-h-[44px] w-full px-4 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-400 transition ${
      errors[name]
        ? "border-red-400 bg-red-50 dark:bg-red-900/20"
        : "border-gray-200 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 dark:placeholder-gray-400"}`;
  const labelClass = "text-xs font-medium text-gray-500 dark:text-gray-400 mb-1 block";

  const field = (name, label, props = {}) => (
    <div>
      <label htmlFor={`checkout-${name}`} className={labelClass}>{label}</label>
      <input id={`checkout-${name}`} name={name} value={form[name]} onChange={handleChange}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `checkout-${name}-error` : undefined}
        className={fieldClass(name)} {...props} />
      {errors[name] && <p id={`checkout-${name}-error`} role="alert" className="text-red-500 text-xs mt-1">{errors[name]}</p>}
    </div>
  );

  return (
    <div className="py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 text-center mb-8">{t("checkout")}</h1>
        <form onSubmit={handleSubmit} noValidate className="grid lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 space-y-6">
            <section aria-label={t("shippingInformation")}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
              <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-5">{t("shippingInformation")}</h2>
              <div className="space-y-4">
                {field("fullName", t("fullName"), { type: "text", autoComplete: "name", placeholder: "Islam Ahmed" })}
                <div className="grid sm:grid-cols-2 gap-3">
                  {field("phone", t("phone"), {
                    type: "tel", autoComplete: "tel", inputMode: "tel", dir: "ltr",
                    placeholder: t("phonePlaceholder"),
                  })}
                  {field("email", t("emailOptional"), { type: "email", autoComplete: "email", placeholder: "islam@example.com" })}
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="checkout-governorate" className={labelClass}>{t("governorate")}</label>
                    <select id="checkout-governorate" name="governorate" value={form.governorate}
                      onChange={handleChange} aria-invalid={Boolean(errors.governorate)}
                      aria-describedby={errors.governorate ? "checkout-governorate-error" : undefined}
                      className={fieldClass("governorate")}>
                      <option value="">{t("selectGovernorate")}</option>
                      {GOVERNORATES.map((g) => (
                        <option key={g.value} value={g.value}>{i18n.language === "ar" ? g.ar : g.en}</option>
                      ))}
                    </select>
                    {errors.governorate && <p id="checkout-governorate-error" role="alert" className="text-red-500 text-xs mt-1">{errors.governorate}</p>}
                  </div>
                  {field("city", t("cityArea"), { type: "text", autoComplete: "address-level2", placeholder: i18n.language === "ar" ? "مدينة نصر" : "Nasr City" })}
                </div>
                {field("address", t("address"), { type: "text", autoComplete: "street-address", placeholder: t("addressPlaceholder") })}
                <div>
                  <label htmlFor="checkout-notes" className={labelClass}>{t("orderNotes")}</label>
                  <textarea id="checkout-notes" name="notes" value={form.notes} onChange={handleChange}
                    rows={2} placeholder={t("orderNotesPlaceholder")} className={`${fieldClass("notes")} py-2.5`} />
                </div>
              </div>
            </section>

            <section aria-label={t("paymentDetails")}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
              <h2 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-4">{t("paymentDetails")}</h2>
              <label className="flex items-start gap-3 border-2 border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl p-4 cursor-pointer min-h-[44px]">
                <input type="radio" name="paymentMethod" value="cod-demo" checked readOnly className="mt-1 accent-emerald-500" />
                <span>
                  <span className="block font-semibold text-gray-800 dark:text-gray-100 text-sm">💵 {t("cashOnDelivery")}</span>
                  <span className="block text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">{t("cashOnDeliveryDemo")}</span>
                </span>
              </label>
              {errors.submit && (
                <div role="alert" className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl px-4 py-3 text-red-500 text-sm mt-4">
                  ⚠️ {errors.submit}
                </div>
              )}
              <button type="submit" disabled={submitting || cartItems.length === 0}
                className="w-full min-h-[44px] mt-5 bg-green-500 hover:bg-green-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-full font-medium transition flex items-center justify-center gap-2">
                {submitting
                  ? <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" aria-hidden="true" />{t("processing")}</>
                  : t("placeOrderCod", { amount: totals.total.toFixed(2) })}
              </button>
            </section>
          </div>

          {/* ملخص قابل للتعديل */}
          <div className="lg:col-span-2">
            <section aria-label={t("orderSummary")}
              className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 lg:sticky lg:top-24">
              <div className="flex justify-between items-center mb-1">
                <h2 className="text-base font-bold text-gray-800 dark:text-gray-100">
                  {t("orderSummary")}
                  <span className="ms-2 text-xs text-gray-400 font-normal">{t("orderSummaryItems", { count: totals.itemCount })}</span>
                </h2>
                <Link to="/cart" className="min-h-[44px] inline-flex items-center text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                  {t("editCart")}
                </Link>
              </div>
              <p className="text-[11px] text-gray-400 mb-4">{t("checkoutSummaryEditable")}</p>
              <ul className="space-y-3 mb-4 max-h-80 overflow-y-auto pe-1">
                {cartItems.map((item) => (
                  <li key={item.id} className="flex gap-3 items-center">
                    <img src={item.thumbnail} alt={item.title} width="56" height="56" loading="lazy" decoding="async"
                      className="w-14 h-14 object-contain rounded-xl bg-gray-50 dark:bg-gray-600 border border-gray-100 dark:border-gray-500 p-0.5 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-gray-700 dark:text-gray-200 line-clamp-1">{item.title}</p>
                      <p className="text-xs text-gray-400">${(item.discountedPrice ?? item.price).toFixed(2)} {t("each")}</p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <button type="button" onClick={() => decreaseQty(item.id)}
                          aria-label={t("decreaseItem", { name: item.title })}
                          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700 dark:text-gray-200 font-bold">−</button>
                        <span className="text-xs font-medium w-5 text-center dark:text-gray-200">{item.quantity || 1}</span>
                        <button type="button" onClick={() => increaseQty(item.id)}
                          disabled={(item.quantity || 1) >= quantityCap(item)}
                          aria-label={t("increaseItem", { name: item.title })}
                          className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-gray-100 dark:bg-gray-700 dark:text-gray-200 font-bold disabled:opacity-40">+</button>
                      </div>
                    </div>
                    <div className="text-end flex-shrink-0">
                      <p className="text-sm font-bold text-gray-800 dark:text-gray-100">
                        ${((item.discountedPrice ?? item.price) * (item.quantity || 1)).toFixed(2)}
                      </p>
                      <button type="button" onClick={() => removeFromCart(item.id)}
                        aria-label={t("removeItem", { name: item.title })}
                        className="min-h-[44px] px-1 text-[11px] text-red-400 hover:text-red-600">
                        {t("remove")}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="border-t border-gray-100 dark:border-gray-700 pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-gray-500 dark:text-gray-400">
                  <span>{t("subtotal")}</span><span>${totals.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-500 dark:text-gray-400">
                  <span>{t("shipping")}</span>
                  <span className={totals.shipping === 0 ? "text-green-600 font-medium" : ""}>
                    {totals.shipping === 0 ? t("free") : `$${totals.shipping.toFixed(2)}`}
                  </span>
                </div>
                {totals.shipping > 0 && (
                  <p className="text-[11px] text-gray-400">
                    {t("freeShippingProgress", { amount: totals.amountToFreeShipping.toFixed(2) })}
                  </p>
                )}
                <div className="flex justify-between font-bold text-gray-800 dark:text-gray-100 text-base pt-2 border-t border-gray-100 dark:border-gray-700">
                  <span>{t("total")}</span><span className="text-green-600">${totals.total.toFixed(2)}</span>
                </div>
              </div>
            </section>
          </div>
        </form>
      </div>
    </div>
  );
}
