import { useEffect } from "react";

// تحديث title وOG/Twitter meta حسب المسار — أقصى ما يمكن في SPA من غير SSR
function setMeta(selector, attr, value) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    const [name, val] = selector.replace(/[[\]"]/g, "").split("=");
    el.setAttribute(name, val);
    document.head.appendChild(el);
  }
  el.setAttribute(attr, value);
}

export function usePageMeta({ title, description, image } = {}) {
  useEffect(() => {
    if (!title) return;
    document.title = title;
    const desc = description || title;
    setMeta('meta[name="description"]', "content", desc);
    setMeta('meta[property="og:title"]', "content", title);
    setMeta('meta[property="og:description"]', "content", desc);
    setMeta('meta[property="og:url"]', "content", window.location.href);
    setMeta('meta[property="og:type"]', "content", "website");
    setMeta('meta[name="twitter:title"]', "content", title);
    setMeta('meta[name="twitter:description"]', "content", desc);
    if (image) {
      setMeta('meta[property="og:image"]', "content", image);
      setMeta('meta[name="twitter:image"]', "content", image);
    }
  }, [title, description, image]);
}
