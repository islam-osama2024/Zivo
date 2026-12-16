import { createContext, useContext, useState, useEffect } from "react";
import { AuthContext } from "./AuthContext";
import { GUEST_CART_KEY, readItems, quantityCap } from "./guestStorage";
import { MAX_QUANTITY_PER_ITEM } from "../config.js";

export const CartContext = createContext();

export function CartProvider({ children }) {
    const { storageKey, authPending } = useContext(AuthContext);
    const cartKey = storageKey("cart") || GUEST_CART_KEY;

    // State carries the key its items belong to, so switching identity never
    // writes one session's cart over another's
    const [state, setState] = useState(() => ({ key: cartKey, items: readItems(cartKey) }));

    // ✅ Load when the active identity's key changes. دمج الضيف في الحساب
    // بيحصل في AuthContext قبل تغيير المفتاح، فاللي بيتقرأ هنا هو المدموج.
    useEffect(() => {
        if (state.key === cartKey) return;
        setState({ key: cartKey, items: readItems(cartKey) });
    }, [cartKey, state.key]);

    // ✅ Save only items that belong to the current key
    useEffect(() => {
        if (state.key !== cartKey) return;
        try {
            localStorage.setItem(cartKey, JSON.stringify(state.items));
        } catch { /* التخزين مليان: السلة تفضل في الذاكرة للجلسة دي */ }
    }, [state, cartKey]);

    const cartItems = state.items;
    const setCartItems = (updater) =>
        setState((prev) => ({
            key: prev.key,
            items: typeof updater === "function" ? updater(prev.items) : updater,
        }));

    // بيرجع { ok } أو { ok: false, reason } عشان الواجهة تقول للمستخدم ليه
    // الإضافة ما تمتش: auth-pending / out-of-stock / stock-limit / max-quantity
    const addToCart = (product) => {
        if (authPending || state.key !== cartKey) return { ok: false, reason: "auth-pending" };
        const cap = quantityCap(product);
        if (cap <= 0) return { ok: false, reason: "out-of-stock" };
        const existing = cartItems.find((item) => item.id === product.id);
        if (existing && (existing.quantity || 1) >= cap) {
            return {
                ok: false,
                reason: cap >= MAX_QUANTITY_PER_ITEM ? "max-quantity" : "stock-limit",
            };
        }
        setCartItems((prev) => {
            const current = prev.find((item) => item.id === product.id);
            if (current) {
                return prev.map((item) =>
                    item.id === product.id
                        ? { ...item, ...product, quantity: Math.min((item.quantity || 1) + 1, cap) }
                        : item
                );
            }
            return [...prev, { ...product, quantity: 1 }];
        });
        return { ok: true };
    };

    const removeFromCart = (id) => {
        if (authPending || state.key !== cartKey) return { ok: false, reason: "auth-pending" };
        setCartItems((prev) => prev.filter((item) => item.id !== id));
        return { ok: true };
    };

    const increaseQty = (id) => {
        if (authPending || state.key !== cartKey) return { ok: false, reason: "auth-pending" };
        const item = cartItems.find((i) => i.id === id);
        if (!item) return { ok: false, reason: "not-found" };
        const cap = quantityCap(item);
        if ((item.quantity || 1) >= cap) {
            return {
                ok: false,
                reason: cap <= 0 ? "out-of-stock" : cap >= MAX_QUANTITY_PER_ITEM ? "max-quantity" : "stock-limit",
            };
        }
        setCartItems((prev) =>
            prev.map((i) =>
                i.id === id
                    ? { ...i, quantity: Math.min((i.quantity || 1) + 1, cap) }
                    : i
            )
        );
        return { ok: true };
    };

    const decreaseQty = (id) => {
        if (authPending || state.key !== cartKey) return { ok: false, reason: "auth-pending" };
        setCartItems((prev) =>
            prev
                .map((item) =>
                    item.id === id
                        ? { ...item, quantity: Math.max((item.quantity || 1) - 1, 1) }
                        : item
                )
                .filter((item) => item.quantity > 0)
        );
        return { ok: true };
    };

    return (
        <CartContext.Provider
            value={{
                cartItems,
                authPending,
                addToCart,
                removeFromCart,
                increaseQty,
                decreaseQty,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export const useCart = () => useContext(CartContext);
