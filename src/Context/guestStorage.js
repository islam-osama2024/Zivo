// مفاتيح التخزين المحلي للسلة والمفضلة، ودمج بيانات الضيف في الحساب عند الدخول.
// الضيف له مفاتيحه، وكل حساب إيميل له مفاتيح مرتبطة بإيميله، والحساب الاجتماعي
// بمفاتيح مرتبطة بالـ UID — مفيش حساب يشوف سلة أو مفضلة حساب تاني.
import { MAX_QUANTITY_PER_ITEM } from "../config.js";

export const GUEST_CART_KEY = "cart_guest";
export const GUEST_WISHLIST_KEY = "wishlist_guest";

// مفاتيح قديمة كانت مشتركة بين الضيف وكل حسابات الإيميل
const LEGACY_SHARED_KEYS = { cart: "cartItems", wishlist: "wishlistItems" };

export function legacyAccountKey(kind, email) {
    return `${kind}_${String(email).trim().toLowerCase()}`;
}

export function socialAccountKey(kind, uid) {
    return `${kind}_fb_${uid}`;
}

export function guestKey(kind) {
    return kind === "cart" ? GUEST_CART_KEY : GUEST_WISHLIST_KEY;
}

export function readItems(key) {
    try {
        const parsed = JSON.parse(localStorage.getItem(key));
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function writeItems(key, items) {
    localStorage.setItem(key, JSON.stringify(items));
}

// سقف كمية المنتج الواحد: المخزون الحقيقي لو معروف، وبحد أقصى عام
export function quantityCap(product) {
    // مخزون غير معروف (null/undefined/غير رقمي) مش صفر: السقف هو الحد العام بس
    if (product?.stock === null || product?.stock === undefined || product?.stock === "") {
        return MAX_QUANTITY_PER_ITEM;
    }
    const stock = Number(product.stock);
    const stockCap = Number.isFinite(stock) ? Math.max(0, Math.floor(stock)) : Infinity;
    return Math.min(MAX_QUANTITY_PER_ITEM, stockCap);
}

// دمج سلتين: الكميات بتتجمع لنفس المنتج، وبسقف المخزون/الحد الأقصى
export function mergeCartItems(accountItems, guestItems) {
    const byId = new Map();
    for (const item of [...accountItems, ...guestItems]) {
        if (!item || item.id === undefined || item.id === null) continue;
        const existing = byId.get(item.id);
        const quantity = (existing?.quantity || 0) + (item.quantity || 1);
        // بيانات الضيف أحدث غالبًا، فبتكسب في الحقول ما عدا الكمية
        byId.set(item.id, { ...existing, ...item, quantity });
    }
    return [...byId.values()]
        .map((item) => ({ ...item, quantity: Math.min(item.quantity, quantityCap(item)) }))
        .filter((item) => item.quantity > 0);
}

// دمج مفضلتين من غير تكرار
export function mergeWishlistItems(accountItems, guestItems) {
    const byId = new Map();
    for (const item of [...accountItems, ...guestItems]) {
        if (!item || item.id === undefined || item.id === null) continue;
        if (!byId.has(item.id)) byId.set(item.id, item);
    }
    return [...byId.values()];
}

const MERGERS = { cart: mergeCartItems, wishlist: mergeWishlistItems };

// نقل عناصر من مفتاح لمفتاح تاني بالدمج. بنشيل المصدر الأول (claim) عشان
// نفس العناصر ما تتدمجش مرتين لو الدمج اتنادى تاني أو من تاب تاني،
// ولو الكتابة فشلت بنرجّع المصدر زي ما كان.
function mergeKeyInto(kind, sourceKey, targetKey) {
    if (!sourceKey || !targetKey || sourceKey === targetKey) return;
    const sourceItems = readItems(sourceKey);
    if (sourceItems.length === 0) return;
    localStorage.removeItem(sourceKey);
    try {
        writeItems(targetKey, MERGERS[kind](readItems(targetKey), sourceItems));
    } catch {
        try { writeItems(sourceKey, sourceItems); } catch { /* التخزين مليان */ }
    }
}

// دمج سلة ومفضلة الضيف في حساب لسه داخل (إيميل أو اجتماعي).
// بعد الدمج مفاتيح الضيف بتفضى، فتكرار النداء ما بيكررش الدمج.
export function mergeGuestIntoAccount({ cartKey, wishlistKey }) {
    mergeKeyInto("cart", GUEST_CART_KEY, cartKey);
    mergeKeyInto("wishlist", GUEST_WISHLIST_KEY, wishlistKey);
}

// ترحيل مرة واحدة من المفاتيح المشتركة القديمة: العناصر بتروح لحساب الإيميل
// المسجل حاليًا لو فيه جلسة، أو للضيف (وتتدمج في الحساب عند أول دخول).
// ملكية العناصر القديمة مش معروفة أصلًا لأنها كانت مشتركة بين الكل.
export function migrateLegacySharedStorage() {
    let email = null;
    try {
        if (localStorage.getItem("tkn")) email = localStorage.getItem("user_email");
    } catch {
        return;
    }
    for (const kind of ["cart", "wishlist"]) {
        const targetKey = email ? legacyAccountKey(kind, email) : guestKey(kind);
        mergeKeyInto(kind, LEGACY_SHARED_KEYS[kind], targetKey);
    }
}
