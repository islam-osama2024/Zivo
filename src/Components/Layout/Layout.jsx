import { useEffect } from "react";
import Navbar from "../Navbar/Navbar";
import Footer from "../Footer/Footer";
import CartDrawer from "../CartDrawer/CartDrawer.jsx";
import BottomNav from "../BottomNav/BottomNav.jsx";
import { Outlet, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Toaster } from "react-hot-toast";
import { usePageMeta } from "../../hooks/usePageMeta.js";

// عناوين وOG لكل مسار رئيسي (أقصى ما يمكن في SPA)
const ROUTE_META = {
  "/categories": "categories",
  "/brands": "brands",
  "/cart": "cart",
  "/wishlist": "wishlist",
  "/checkout": "checkout",
  "/orders": "myOrders",
  "/profile": "profile",
  "/login": "login",
  "/register": "register",
};

export default function Layout() {
  const { t } = useTranslation();
  const location = useLocation();
  const metaKey = ROUTE_META[location.pathname];
  usePageMeta(metaKey ? {
    title: `${t(metaKey)} — Zivo`,
    description: "Zivo is a demo storefront. Products come from a public test API; no real sales or payments.",
  } : {});

  // الرجوع لأعلى الصفحة عند تغيير المسار (مش عند تغيير الفلاتر)
  useEffect(() => { window.scrollTo({ top: 0 }); }, [location.pathname]);

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-300">
      <a href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-[80] focus:bg-emerald-600 focus:text-white focus:px-4 focus:py-2 focus:rounded-br-xl">
        {t("skipToContent")}
      </a>
      {/* شريط إعلان صادق: ده ديمو، مفيش بيع أو دفع حقيقي */}
      <div className="bg-emerald-700 dark:bg-emerald-900 text-white text-center text-xs sm:text-sm font-medium px-4 py-2 print:hidden">
        {t("demoAnnouncement")}
      </div>
      <div className="print:hidden"><Navbar /></div>
      <main id="main-content" className="flex-1 pb-16 md:pb-0">
        <Outlet />
      </main>
      <div className="print:hidden"><Footer /></div>
      <CartDrawer />
      <BottomNav />
      <Toaster position="top-right" reverseOrder={false} />
    </div>
  );
}
