import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { API_TIMEOUT_MS } from "../config.js";
import { normalizeProducts, normalizeProduct } from "../lib/products.js";

// الكتالوج الكامل مرة واحدة (194 منتج) — الفلاتر والأقسام كلها بتشتغل عليه
// محليًا فتتجمع مع بعض وتفضل سريعة، وreact-query بيكاشه.
export function useCatalog() {
  return useQuery({
    queryKey: ["catalog"],
    queryFn: async () => {
      const res = await axios.get("https://dummyjson.com/products?limit=0", {
        timeout: API_TIMEOUT_MS,
      });
      return normalizeProducts(res.data.products || []);
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useProduct(id) {
  return useQuery({
    queryKey: ["product", String(id)],
    queryFn: async () => {
      const res = await axios.get(`https://dummyjson.com/products/${encodeURIComponent(id)}`, {
        timeout: API_TIMEOUT_MS,
      });
      return normalizeProduct(res.data);
    },
    enabled: Boolean(id),
    retry: false,
  });
}
