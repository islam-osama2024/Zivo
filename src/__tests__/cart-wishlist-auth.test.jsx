import { describe, it, expect, beforeEach } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { AuthContext } from "../Context/AuthContext.jsx";
import { CartProvider, useCart } from "../Context/CartContext.jsx";
import { WishlistProvider, useWishlist } from "../Context/WishlistContext.jsx";
import {
  mergeCartItems, mergeWishlistItems, mergeGuestIntoAccount,
  GUEST_CART_KEY, GUEST_WISHLIST_KEY,
} from "../Context/guestStorage.js";

const phone = { id: 1, title: "Phone", price: 100, discountedPrice: 90, stock: 3 };
const caseItem = { id: 2, title: "Case", price: 20, discountedPrice: 10, stock: 0 };

function Harness() {
  const cart = useCart();
  const wish = useWishlist();
  return (
    <div>
      <span data-testid="cart">{JSON.stringify(cart.cartItems.map((i) => [i.id, i.quantity]))}</span>
      <span data-testid="wish">{JSON.stringify(wish.wishlistItems.map((i) => i.id))}</span>
      <button onClick={() => cart.addToCart(phone)}>add-phone</button>
      <button onClick={() => cart.addToCart(phone, 5)}>add-phone-5</button>
      <button onClick={() => cart.addToCart(caseItem)}>add-case</button>
      <button onClick={() => cart.increaseQty(1)}>inc</button>
      <button onClick={() => cart.decreaseQty(1)}>dec</button>
      <button onClick={() => cart.removeFromCart(1)}>remove</button>
      <button onClick={() => cart.restoreItem({ ...phone, quantity: 2 }, 0)}>restore</button>
      <button onClick={() => cart.clearCart()}>clear</button>
      <button onClick={() => wish.toggleWishlist(phone)}>toggle-wish</button>
    </div>
  );
}

function renderShop({ authPending = false } = {}) {
  const auth = {
    storageKey: (kind) => (kind === "cart" ? GUEST_CART_KEY : GUEST_WISHLIST_KEY),
    authPending,
  };
  return render(
    <AuthContext.Provider value={auth}>
      <CartProvider>
        <WishlistProvider>
          <Harness />
        </WishlistProvider>
      </CartProvider>
    </AuthContext.Provider>
  );
}
const click = (label) => act(() => { screen.getByText(label).click(); });
const cartState = () => JSON.parse(screen.getByTestId("cart").textContent);
const wishState = () => JSON.parse(screen.getByTestId("wish").textContent);

describe("Cart context", () => {
  beforeEach(() => localStorage.clear());

  it("adds, merges quantities and respects the stock cap", () => {
    renderShop();
    click("add-phone");
    expect(cartState()).toEqual([[1, 1]]);
    click("add-phone-5"); // stock is 3, so it caps at 3
    expect(cartState()).toEqual([[1, 3]]);
    click("inc"); // already at cap
    expect(cartState()).toEqual([[1, 3]]);
    click("dec");
    expect(cartState()).toEqual([[1, 2]]);
    expect(JSON.parse(localStorage.getItem(GUEST_CART_KEY))).toHaveLength(1);
  });

  it("refuses out-of-stock products", () => {
    renderShop();
    click("add-case");
    expect(cartState()).toEqual([]);
  });

  it("remove + restore (undo) puts the item back, clear empties", () => {
    renderShop();
    click("add-phone");
    click("remove");
    expect(cartState()).toEqual([]);
    click("restore");
    expect(cartState()).toEqual([[1, 2]]);
    click("clear");
    expect(cartState()).toEqual([]);
  });

  it("blocks adds while auth is pending (no guest-cart loss on sign-in)", () => {
    renderShop({ authPending: true });
    click("add-phone");
    click("toggle-wish");
    expect(cartState()).toEqual([]);
    expect(wishState()).toEqual([]);
  });
});

describe("Wishlist context", () => {
  beforeEach(() => localStorage.clear());
  it("toggles without duplicates", () => {
    renderShop();
    click("toggle-wish");
    expect(wishState()).toEqual([1]);
    click("toggle-wish");
    expect(wishState()).toEqual([]);
    click("toggle-wish");
    click("toggle-wish");
    click("toggle-wish");
    expect(wishState()).toEqual([1]);
  });
});

describe("guest → account merge (auth)", () => {
  beforeEach(() => localStorage.clear());

  it("mergeCartItems sums quantities with stock cap and drops empty", () => {
    const merged = mergeCartItems(
      [{ id: 1, title: "Phone", quantity: 2, stock: 3 }],
      [{ id: 1, title: "Phone", quantity: 2, stock: 3 }, { id: 2, title: "Case", quantity: 1, stock: 5 }]
    );
    expect(merged.map((i) => [i.id, i.quantity])).toEqual([[1, 3], [2, 1]]);
  });

  it("mergeWishlistItems dedupes by id", () => {
    expect(mergeWishlistItems([{ id: 1 }], [{ id: 1 }, { id: 2 }]).map((i) => i.id)).toEqual([1, 2]);
  });

  it("mergeGuestIntoAccount moves guest data once and clears guest keys", () => {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify([{ id: 1, quantity: 1, stock: 9 }]));
    localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify([{ id: 5 }]));
    localStorage.setItem("cart_user@test.com", JSON.stringify([{ id: 1, quantity: 1, stock: 9 }]));
    mergeGuestIntoAccount({ cartKey: "cart_user@test.com", wishlistKey: "wishlist_user@test.com" });
    expect(JSON.parse(localStorage.getItem("cart_user@test.com"))[0].quantity).toBe(2);
    expect(JSON.parse(localStorage.getItem("wishlist_user@test.com"))).toHaveLength(1);
    expect(localStorage.getItem(GUEST_CART_KEY)).toBeNull();
    // second call is a no-op — no double merge
    mergeGuestIntoAccount({ cartKey: "cart_user@test.com", wishlistKey: "wishlist_user@test.com" });
    expect(JSON.parse(localStorage.getItem("cart_user@test.com"))[0].quantity).toBe(2);
  });
});
