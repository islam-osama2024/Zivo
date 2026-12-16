import { SHIPPING_FLAT, FREE_SHIPPING_OVER } from "../config.js";

// إجماليات السلة/الدفع في مكان واحد — نفس قاعدة الشحن الموجودة:
// شحن ثابت، ومجاني لما المجموع الفرعي يعدّي الحد.
export function computeTotals(items) {
  const list = Array.isArray(items) ? items : [];
  const subtotal = list.reduce(
    (acc, i) => acc + (i.discountedPrice ?? i.price ?? 0) * (i.quantity || 1), 0);
  const shipping = list.length === 0 || subtotal > FREE_SHIPPING_OVER ? 0 : SHIPPING_FLAT;
  return {
    subtotal,
    shipping,
    total: subtotal + shipping,
    itemCount: list.reduce((acc, i) => acc + (i.quantity || 1), 0),
    freeShipping: shipping === 0 && list.length > 0,
    amountToFreeShipping: Math.max(0, FREE_SHIPPING_OVER - subtotal),
    freeShippingProgress: Math.min(100, (subtotal / FREE_SHIPPING_OVER) * 100),
  };
}

// رقم موبايل مصري: 010/011/012/015 + 8 أرقام، مع قبول +20 / 0020 والمسافات
export function normalizeEgyptianMobile(raw) {
  let digits = String(raw || "").replace(/[\s()-]/g, "");
  if (digits.startsWith("+20")) digits = "0" + digits.slice(3);
  else if (digits.startsWith("0020")) digits = "0" + digits.slice(4);
  else if (/^20(1[0125]\d{8})$/.test(digits)) digits = "0" + digits.slice(2);
  return digits;
}

export const isEgyptianMobile = (raw) => /^01[0125]\d{8}$/.test(normalizeEgyptianMobile(raw));

// تحقق نموذج الدفع المصري — بيرجع خريطة أخطاء بمفاتيح ترجمة
export function validateCheckoutForm(form) {
  const errors = {};
  if (!form.fullName?.trim()) errors.fullName = "errorRequired2";
  if (!isEgyptianMobile(form.phone)) errors.phone = "errorInvalidEgyptianMobile";
  if (form.email?.trim() && !/\S+@\S+\.\S+/.test(form.email.trim())) errors.email = "errorInvalidEmail2";
  if (!form.governorate) errors.governorate = "errorRequired2";
  if (!form.city?.trim()) errors.city = "errorRequired2";
  if (!form.address?.trim()) errors.address = "errorRequired2";
  return errors;
}
