import { useContext } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { FiHome, FiSearch, FiShoppingCart, FiHeart, FiUser } from "react-icons/fi";
import { AuthContext } from "../../Context/AuthContext.jsx";
import { useCart } from "../../Context/CartContext.jsx";
import { useUI } from "../../Context/UIContext.jsx";

// تنقل سفلي للموبايل: رئيسية، بحث، سلة (درج)، مفضلة، حساب
export default function BottomNav() {
  const { t } = useTranslation();
  const { isAuthenticated } = useContext(AuthContext);
  const { cartItems } = useCart();
  const { openCartDrawer } = useUI();
  const navigate = useNavigate();
  const count = cartItems.reduce((acc, i) => acc + (i.quantity || 1), 0);

  const itemClass = ({ isActive }) =>
    `flex-1 min-h-[56px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition ${
      isActive ? "text-emerald-600 dark:text-emerald-400" : "text-gray-500 dark:text-gray-400"}`;

  const goSearch = () => {
    navigate("/products");
    // تركيز على حقل البحث بعد التنقل
    setTimeout(() => document.getElementById("product-search")?.focus(), 350);
  };

  return (
    <nav aria-label={t("bottomNavigation")}
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700 shadow-[0_-2px_10px_rgba(0,0,0,0.06)] pb-[env(safe-area-inset-bottom)]">
      <div className="flex">
        <NavLink to="/" end className={itemClass}>
          <FiHome className="text-xl" aria-hidden="true" />{t("home")}
        </NavLink>
        <button type="button" onClick={goSearch} className={itemClass({ isActive: false })}>
          <FiSearch className="text-xl" aria-hidden="true" />{t("search")}
        </button>
        <button type="button" onClick={openCartDrawer} aria-label={t("openCart")}
          className={`${itemClass({ isActive: false })} relative`}>
          <span className="relative">
            <FiShoppingCart className="text-xl" aria-hidden="true" />
            {count > 0 && (
              <span className="absolute -top-2 -end-3 bg-red-500 text-white text-[10px] min-w-[16px] h-4 px-0.5 flex items-center justify-center rounded-full font-bold">
                {count > 9 ? "9+" : count}
              </span>
            )}
          </span>
          {t("cart")}
        </button>
        <NavLink to="/wishlist" className={itemClass}>
          <FiHeart className="text-xl" aria-hidden="true" />{t("wishlist")}
        </NavLink>
        <NavLink to={isAuthenticated ? "/profile" : "/login"} className={itemClass}>
          <FiUser className="text-xl" aria-hidden="true" />{t("account")}
        </NavLink>
      </div>
    </nav>
  );
}
