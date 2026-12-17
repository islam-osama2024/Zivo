// طلبات محلية (ديمو): بتتخزن في المتصفح تحت مفتاح الحساب، من غير أي باك إند
import { computeTotals } from "./totals.js";

export const ORDER_STATUSES = ["confirmed", "preparing", "shipped", "delivered"];

export function makeOrderNumber(date = new Date(), random = Math.random) {
  const stamp = date.toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = Math.floor(random() * 9000 + 1000);
  return `ZV-${stamp}-${suffix}`;
}

export function createOrder({ items, form, date = new Date(), random } = {}) {
  const totals = computeTotals(items);
  return {
    id: date.getTime(),
    number: makeOrderNumber(date, random),
    date: date.toISOString(),
    status: "confirmed",
    paymentMethod: "cod-demo",
    items: (items || []).map((i) => ({ ...i, quantity: i.quantity || 1 })),
    subtotal: totals.subtotal,
    shipping: totals.shipping,
    total: totals.total,
    form: { ...form },
  };
}

export function readOrders(key) {
  if (!key) return [];
  try {
    const parsed = JSON.parse(localStorage.getItem(key));
    return Array.isArray(parsed) ? parsed : [];
  } catch { return []; }
}

export function saveOrder(key, order) {
  const orders = [order, ...readOrders(key).filter((o) => o.id !== order.id)];
  localStorage.setItem(key, JSON.stringify(orders));
  return orders;
}

export const findOrder = (orders, id) =>
  orders.find((o) => String(o.id) === String(id) || o.number === id) || null;

// عناصر إعادة الطلب: نفس المنتجات بكمياتها (السلة بتطبق سقف المخزون)
export const reorderItems = (order) =>
  (order?.items || []).map(({ quantity, ...item }) => ({ item, quantity: quantity || 1 }));
