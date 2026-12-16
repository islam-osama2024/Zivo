import { useContext, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { FaShoppingCart, FaUserCircle } from "react-icons/fa";
import { FiSun, FiMoon, FiMenu, FiX } from "react-icons/fi";
import { useTranslation } from "react-i18next";
import { AuthContext } from "../../Context/AuthContext";
import { CartContext } from "../../Context/CartContext";
import { useTheme } from "../../Context/ThemeContext";
import { useUI } from "../../Context/UIContext";
// ← اللوجو مباشرة كـ component بدل صورة
const ZivoLogo = ({ white = false }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="62" height="30" viewBox="0 0 75 36" style={{ direction: "ltr" }}>
        <circle cx="8" cy="18" r="7" fill={white ? "white" : "#10b981"} />
        <circle cx="8" cy="18" r="3.5" fill={white ? "#10b981" : "white"} />
        <text
            x="22" y="24"
            fontFamily="system-ui,sans-serif"
            fontWeight="700"
            fontSize="22"
            fill={white ? "white" : "#10b981"}
            letterSpacing="-0.5"
        >
            Zivo
        </text>
    </svg>
);

const navLinks = [
    { key: "products", to: "/products" },
    { key: "categories", to: "/categories" },
    { key: "brands", to: "/brands" },
    { key: "wishlist", to: "/wishlist" },
];

export default function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const { darkMode, toggleDarkMode } = useTheme();

    const { isAuthenticated, logout } = useContext(AuthContext);
    const { cartItems } = useContext(CartContext);
    const { openCartDrawer } = useUI();
    const cartCount = cartItems.reduce((acc, i) => acc + (i.quantity || 1), 0);
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();

    function changeLanguage(lng) {
        i18n.changeLanguage(lng);
    }


    function handleLogout() { logout(); navigate("/login"); }
    function handleNavLinkClick() { setMenuOpen(false); }

    return (
        <nav className="bg-emerald-500 dark:bg-gray-900 shadow-md sticky top-0 z-50 transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">

                    {/* Logo */}
                    <Link to="/" className="flex-shrink-0">
                        <ZivoLogo white />
                    </Link>

                    {/* روابط Desktop — ظاهرة للضيف كمان */}
                    <ul className="hidden md:flex items-center gap-1">
                            {navLinks.map(({ key, to }) => (
                                <li key={to}>
                                    <NavLink
                                        to={to}
                                        className={({ isActive }) =>
                                            `min-h-[44px] inline-flex items-center px-4 rounded-lg text-sm font-medium transition-all duration-200 ${isActive
                                                ? "bg-white/30 text-white dark:bg-emerald-500 dark:text-white"
                                                : "text-white/80 hover:bg-white/20 hover:text-white dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white"
                                            }`
                                        }
                                    >
                                        {t(key)}
                                    </NavLink>
                                </li>
                            ))}
                    </ul>

                    {/* الجانب الأيمن */}
                    <div className="flex items-center gap-3">

                        {/* Language toggle */}
                        <button
                            onClick={() => changeLanguage(i18n.language === "ar" ? "en" : "ar")}
                            aria-label={t("toggleLanguage")}
                            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/20 dark:bg-gray-700 text-white text-xs font-bold hover:bg-white/30 dark:hover:bg-gray-600 hover:scale-110 transition-all duration-200"
                        >
                            {i18n.language === "ar" ? "EN" : "AR"}
                        </button>

                        {/* Dark / Light toggle */}
                        <button
                            onClick={toggleDarkMode}
                            aria-label={t("toggleTheme")}
                            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/20 dark:bg-gray-700 text-white dark:text-yellow-300 hover:bg-white/30 dark:hover:bg-gray-600 hover:scale-110 transition-all duration-200"
                        >
                            {darkMode ? <FiSun className="text-base" /> : <FiMoon className="text-base" />}
                        </button>

                        {/* Cart — سلة الضيف ظاهرة وبتتدمج عند الدخول */}
                        <button
                                type="button"
                                onClick={openCartDrawer}
                                className="relative min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/20 dark:bg-gray-700 text-white hover:bg-white/30 dark:hover:bg-gray-600 transition-all duration-200"
                                aria-label={t("openCart")}
                            >
                                <FaShoppingCart className="text-base" aria-hidden="true" />
                                {cartCount > 0 && (
                                    <span className="absolute -top-1 -end-1 bg-red-500 text-white text-xs min-w-[16px] h-4 px-0.5 flex items-center justify-center rounded-full font-bold">
                                        {cartCount > 9 ? "9+" : cartCount}
                                    </span>
                                )}
                        </button>
                        {/* Profile */}
                        {isAuthenticated && (
                            <Link
                                to="/profile"
                                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/20 dark:bg-gray-700 text-white hover:bg-white/30 dark:hover:bg-gray-600 hover:scale-110 transition-all duration-200"
                                aria-label={t("profile")}
                            >
                                <FaUserCircle className="text-lg" />
                            </Link>
                        )}

                        {/* Auth Desktop */}
                        <div className="hidden md:flex items-center gap-2">
                            {!isAuthenticated ? (
                                <>
                                    <NavLink
                                        to="/register"
                                        className="min-h-[44px] inline-flex items-center px-4 text-sm font-medium text-white/90 hover:text-white dark:text-gray-300 dark:hover:text-white transition"
                                    >
                                        {t("register")}
                                    </NavLink>
                                    <NavLink
                                        to="/login"
                                        className="min-h-[44px] inline-flex items-center px-4 text-sm font-medium bg-white text-emerald-600 rounded-lg hover:bg-emerald-50 dark:bg-emerald-500 dark:text-white dark:hover:bg-emerald-600 transition"
                                    >
                                        {t("login")}
                                    </NavLink>
                                </>
                            ) : (
                                <button
                                    onClick={handleLogout}
                                    className="min-h-[44px] inline-flex items-center px-4 text-sm font-medium bg-white/20 text-white rounded-lg hover:bg-white/30 dark:bg-gray-700 dark:hover:bg-gray-600 transition"
                                >
                                    {t("logout")}
                                </button>
                            )}
                        </div>

                        {/* Hamburger Mobile */}
                        <button
                            type="button"
                            aria-expanded={menuOpen}
                            onClick={() => setMenuOpen((o) => !o)}
                            aria-label={menuOpen ? t("closeMenu") : t("openMenu")}
                            className="md:hidden min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/20 dark:bg-gray-700 text-white hover:bg-white/30 transition"
                        >
                            {menuOpen ? <FiX className="text-lg" /> : <FiMenu className="text-lg" />}
                        </button>
                    </div>
                </div>

                {/* Mobile Menu */}
                <div className={`md:hidden overflow-hidden transition-all duration-300 ${menuOpen ? "max-h-96 pb-4" : "max-h-0"}`}>
                    <ul className="flex flex-col gap-1 pt-2">
                            {navLinks.map(({ key, to }) => (
                                <li key={to}>
                                    <NavLink
                                        to={to}
                                        onClick={handleNavLinkClick}
                                        className={({ isActive }) =>
                                            `min-h-[44px] flex items-center px-4 rounded-lg text-sm font-medium transition-all ${isActive
                                                ? "bg-white/30 text-white dark:bg-emerald-500"
                                                : "text-white/80 hover:bg-white/20 hover:text-white dark:text-gray-300 dark:hover:bg-gray-700"
                                            }`
                                        }
                                    >
                                        {t(key)}
                                    </NavLink>
                                </li>
                            ))}
                        </ul>

                    <div className="flex flex-col gap-2 mt-3 pt-3 border-t border-white/20 dark:border-gray-700">
                        {!isAuthenticated ? (
                            <>
                                <NavLink
                                    to="/register"
                                    onClick={handleNavLinkClick}
                                    className="min-h-[44px] flex items-center px-4 text-sm text-white/90 hover:text-white dark:text-gray-300 rounded-lg hover:bg-white/20 transition"
                                >
                                    {t("register")}
                                </NavLink>
                                <NavLink
                                    to="/login"
                                    onClick={handleNavLinkClick}
                                    className="min-h-[44px] flex items-center justify-center px-4 text-sm font-medium bg-white text-emerald-600 rounded-lg hover:bg-emerald-50 dark:bg-emerald-500 dark:text-white transition text-center"
                                >
                                    {t("login")}
                                </NavLink>
                            </>
                        ) : (
                            <button
                                onClick={() => { handleNavLinkClick(); handleLogout(); }}
                                className="w-full min-h-[44px] px-4 text-sm text-white bg-white/20 rounded-lg hover:bg-white/30 dark:bg-gray-700 dark:hover:bg-gray-600 transition text-left"
                            >
                                {t("logout")}
                            </button>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}

