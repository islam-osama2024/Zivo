import { createContext, useContext, useState, useEffect } from "react";
import { AuthContext } from "./AuthContext";
import { GUEST_WISHLIST_KEY, readItems } from "./guestStorage";

export const WishlistContext = createContext();

export function WishlistProvider({ children }) {
    const { storageKey, authPending } = useContext(AuthContext);
    const wishlistKey = storageKey("wishlist") || GUEST_WISHLIST_KEY;

    // State carries the key its items belong to (same isolation as the cart)
    const [state, setState] = useState(() => ({ key: wishlistKey, items: readItems(wishlistKey) }));

    // ✅ تحميل المفضلة الخاصة بالهوية النشطة. دمج الضيف بيحصل في AuthContext
    // قبل تغيير المفتاح، فاللي بيتقرأ هنا هو المدموج من غير تكرار.
    useEffect(() => {
        if (state.key === wishlistKey) return;
        setState({ key: wishlistKey, items: readItems(wishlistKey) });
    }, [wishlistKey, state.key]);

    // ✅ حفظ تحت مفتاح الهوية النشطة فقط
    useEffect(() => {
        if (state.key !== wishlistKey) return;
        try {
            localStorage.setItem(wishlistKey, JSON.stringify(state.items));
        } catch { /* التخزين مليان */ }
    }, [state, wishlistKey]);

    const wishlistItems = state.items;
    const setWishlistItems = (updater) =>
        setState((prev) => ({
            key: prev.key,
            items: typeof updater === "function" ? updater(prev.items) : updater,
        }));

    const addToWishlist = (product) => {
        if (authPending || state.key !== wishlistKey) return { ok: false, reason: "auth-pending" };
        if (wishlistItems.some((item) => item.id === product.id)) {
            return { ok: true, alreadyThere: true };
        }
        setWishlistItems((prev) =>
            prev.some((item) => item.id === product.id) ? prev : [...prev, product]
        );
        return { ok: true };
    };

    const removeFromWishlist = (id) => {
        if (authPending || state.key !== wishlistKey) return { ok: false, reason: "auth-pending" };
        setWishlistItems((prev) => prev.filter((item) => item.id !== id));
        return { ok: true };
    };

    const isInWishlist = (id) => {
        return wishlistItems.some((item) => item.id === id);
    };

    const toggleWishlist = (product) => {
        if (authPending || state.key !== wishlistKey) return { ok: false, reason: "auth-pending" };
        if (isInWishlist(product.id)) {
            return removeFromWishlist(product.id);
        }
        return addToWishlist(product);
    };

    return (
        <WishlistContext.Provider
            value={{
                wishlistItems,
                authPending,
                addToWishlist,
                removeFromWishlist,
                isInWishlist,
                toggleWishlist,
            }}
        >
            {children}
        </WishlistContext.Provider>
    );
}

export const useWishlist = () => useContext(WishlistContext);
