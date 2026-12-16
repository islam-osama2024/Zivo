import Navbar from "../Navbar/Navbar";
import Footer from "../Footer/Footer";
import { Outlet } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function Layout() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-300">
      {/* شريط إعلان صادق: ده ديمو، مفيش بيع أو دفع حقيقي */}
      <div className="bg-emerald-700 dark:bg-emerald-900 text-white text-center text-xs sm:text-sm font-medium px-4 py-2">
        {t("demoAnnouncement")}
      </div>
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
