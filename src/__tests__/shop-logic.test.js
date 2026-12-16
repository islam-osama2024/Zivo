import { describe, it, expect, beforeEach } from "vitest";
import {
  normalizeProduct, filterProducts, sortProducts, applyFilters,
  filtersFromSearchParams, filtersToSearchParams, searchSuggestions,
  dealsOfDay, topRated, similarProducts,
} from "../lib/products.js";
import {
  computeTotals, isEgyptianMobile, normalizeEgyptianMobile, validateCheckoutForm,
} from "../lib/totals.js";
import { createOrder, makeOrderNumber, saveOrder, readOrders, findOrder, reorderItems } from "../lib/orders.js";
import { recordViewed, getRecentlyViewedIds, recordSearch, getRecentSearches } from "../lib/recent.js";
import { GOVERNORATES } from "../lib/egypt.js";

const raw = [
  { id: 1, title: "Red Phone", brand: "Acme", category: "smartphones", price: 100, discountPercentage: 10, rating: 4.8, stock: 10, reviews: [{ rating: 5 }], tags: ["phone"], meta: { createdAt: "2024-01-01" } },
  { id: 2, title: "Blue Laptop", brand: "Globex", category: "laptops", price: 500, discountPercentage: 0, rating: 4.2, stock: 0, reviews: [], tags: [], meta: { createdAt: "2024-06-01" } },
  { id: 3, title: "Phone Case", brand: "Acme", category: "smartphones", price: 20, discountPercentage: 50, rating: 3.5, stock: 3, reviews: [], tags: ["case"], meta: { createdAt: "2024-03-01" } },
];
const products = raw.map(normalizeProduct);

describe("normalizeProduct", () => {
  it("computes discounted price from the real discount", () => {
    expect(products[0].discountedPrice).toBeCloseTo(90);
    expect(products[1].discountedPrice).toBe(500);
    expect(products[2].discountedPrice).toBeCloseTo(10);
  });
  it("keeps real rating/stock/reviews untouched", () => {
    expect(products[0].rating).toBe(4.8);
    expect(products[1].stock).toBe(0);
    expect(products[0].reviews).toHaveLength(1);
  });
});

describe("combinable URL filters", () => {
  it("combines search + category + brand + price + rating + stock + sale", () => {
    const out = filterProducts(products, {
      q: "phone", category: "smartphones", brand: "Acme",
      min: "50", max: "95", rating: "4.5", stock: "in", sale: true, sort: "default",
    });
    expect(out.map((p) => p.id)).toEqual([1]);
  });
  it("filters by availability buckets", () => {
    const base = { q: "", category: "all", brand: "", min: "", max: "", rating: "", sale: false, sort: "default" };
    expect(filterProducts(products, { ...base, stock: "out" }).map((p) => p.id)).toEqual([2]);
    expect(filterProducts(products, { ...base, stock: "low" }).map((p) => p.id)).toEqual([3]);
    expect(filterProducts(products, { ...base, stock: "in" }).map((p) => p.id)).toEqual([1, 3]);
  });
  it("round-trips through URLSearchParams (share/refresh/back)", () => {
    const filters = { q: "phone", category: "smartphones", brand: "Acme", min: "10", max: "99", rating: "4", stock: "in", sale: true, sort: "priceAsc" };
    expect(filtersFromSearchParams(filtersToSearchParams(filters))).toEqual(filters);
  });
  it("rejects junk params safely", () => {
    const f = filtersFromSearchParams(new URLSearchParams("category=<script>&stock=banana&sort=nope"));
    expect(f.category).toBe("all");
    expect(f.stock).toBe("all");
    expect(f.sort).toBe("default");
  });
  it("sorts by price/rating/discount/newest", () => {
    expect(sortProducts(products, "priceAsc").map((p) => p.id)).toEqual([3, 1, 2]);
    expect(sortProducts(products, "priceDesc").map((p) => p.id)).toEqual([2, 1, 3]);
    expect(sortProducts(products, "rating").map((p) => p.id)).toEqual([1, 2, 3]);
    expect(sortProducts(products, "discount").map((p) => p.id)).toEqual([3, 1, 2]);
    expect(sortProducts(products, "newest").map((p) => p.id)).toEqual([2, 3, 1]);
    expect(applyFilters(products, { q: "", category: "all", brand: "", min: "", max: "", rating: "", stock: "all", sale: true, sort: "discount" }).map((p) => p.id)).toEqual([3, 1]);
  });
});

describe("home sections from real data", () => {
  it("deals are only real discounts, biggest first", () => {
    expect(dealsOfDay(products).map((p) => p.id)).toEqual([3, 1]);
  });
  it("top rated and similar by category", () => {
    expect(topRated(products, 2).map((p) => p.id)).toEqual([1, 2]);
    expect(similarProducts(products, products[0]).map((p) => p.id)).toEqual([3]);
  });
  it("search suggestions come from titles/brands/categories", () => {
    const s = searchSuggestions(products, "pho");
    expect(s.some((x) => x.label === "Red Phone")).toBe(true);
    expect(searchSuggestions(products, "acm").some((x) => x.kind === "brand")).toBe(true);
    expect(searchSuggestions(products, "x")).toEqual([]);
    // مقترح التصنيف شايل الـ slug كقيمة فلتر، مش اسم العرض
    const cat = searchSuggestions(
      [{ ...products[0], category: "home-decoration" }], "home deco");
    expect(cat).toContainEqual({ label: "home decoration", kind: "category", value: "home-decoration" });
  });
});

describe("checkout totals", () => {
  it("empty cart has no shipping", () => {
    expect(computeTotals([])).toMatchObject({ subtotal: 0, shipping: 0, total: 0, itemCount: 0 });
  });
  it("flat shipping under the free threshold, free above it", () => {
    const under = computeTotals([{ price: 100, discountedPrice: 90, quantity: 2 }]);
    expect(under).toMatchObject({ subtotal: 180, shipping: 15, total: 195, itemCount: 2 });
    expect(under.amountToFreeShipping).toBe(20);
    expect(under.freeShippingProgress).toBe(90);
    const over = computeTotals([{ price: 201, quantity: 1 }]);
    expect(over).toMatchObject({ subtotal: 201, shipping: 0, total: 201, freeShipping: true });
  });
  it("falls back to price when no discount", () => {
    expect(computeTotals([{ price: 50, quantity: 3 }]).subtotal).toBe(150);
  });
});

describe("Egyptian checkout validation", () => {
  it("accepts 010/011/012/015 with optional country code", () => {
    for (const n of ["01012345678", "01112345678", "01212345678", "01512345678",
      "+201012345678", "00201012345678", "010 1234 5678"]) {
      expect(isEgyptianMobile(n), n).toBe(true);
    }
    expect(normalizeEgyptianMobile("+20 101 234 5678")).toBe("01012345678");
  });
  it("rejects invalid numbers", () => {
    for (const n of ["01312345678", "0101234567", "010123456789", "12345", "", "abcdefghijk"]) {
      expect(isEgyptianMobile(n), n).toBe(false);
    }
  });
  it("validates the full form and reports translation keys", () => {
    const ok = { fullName: "Islam", phone: "01012345678", email: "", governorate: "Cairo", city: "Nasr City", address: "Street 1" };
    expect(validateCheckoutForm(ok)).toEqual({});
    const bad = validateCheckoutForm({ ...ok, phone: "123", governorate: "", email: "nope" });
    expect(bad.phone).toBe("errorInvalidEgyptianMobile");
    expect(bad.governorate).toBe("errorRequired2");
    expect(bad.email).toBe("errorInvalidEmail2");
  });
  it("has all 27 governorates with Arabic labels", () => {
    expect(GOVERNORATES).toHaveLength(27);
    expect(GOVERNORATES.find((g) => g.value === "Cairo").ar).toBe("القاهرة");
  });
});

describe("local orders", () => {
  beforeEach(() => localStorage.clear());
  it("creates an order with number, status, COD-demo and totals", () => {
    const order = createOrder({
      items: [{ id: 1, title: "Phone", price: 100, discountedPrice: 90, quantity: 3 }],
      form: { fullName: "Islam", phone: "01012345678", governorate: "Cairo", city: "Nasr City", address: "St" },
      date: new Date("2026-12-17T10:00:00Z"), random: () => 0.5,
    });
    expect(order.number).toMatch(/^ZV-20261217-\d{4}$/);
    expect(order.status).toBe("confirmed");
    expect(order.paymentMethod).toBe("cod-demo");
    expect(order).toMatchObject({ subtotal: 270, shipping: 0, total: 270 });
    expect(makeOrderNumber(new Date("2026-01-02T00:00:00Z"), () => 0)).toBe("ZV-20260102-1000");
  });
  it("saves, reads, finds and reorders", () => {
    const order = createOrder({ items: [{ id: 7, title: "X", price: 10, quantity: 2 }], form: {} });
    saveOrder("orders_test", order);
    const orders = readOrders("orders_test");
    expect(orders).toHaveLength(1);
    expect(findOrder(orders, order.id).number).toBe(order.number);
    expect(findOrder(orders, order.number).id).toBe(order.id);
    expect(reorderItems(order)).toEqual([{ item: { id: 7, title: "X", price: 10 }, quantity: 2 }]);
    expect(readOrders("missing_key")).toEqual([]);
    expect(readOrders(null)).toEqual([]);
  });
});

describe("recently viewed & recent searches", () => {
  beforeEach(() => localStorage.clear());
  it("dedupes and keeps most recent first", () => {
    recordViewed(1); recordViewed(2); recordViewed(1);
    expect(getRecentlyViewedIds()).toEqual([1, 2]);
    recordSearch("phone"); recordSearch("laptop"); recordSearch("Phone");
    expect(getRecentSearches()).toEqual(["Phone", "laptop"]);
  });
});
