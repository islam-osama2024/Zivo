import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

// محتوى الصفحات الثابتة — كلام حقيقي عن المتجر الديمو، من غير أي ادعاءات
const CONTENT = {
  about: {
    ar: { title: "من نحن", blocks: [
      "زيفو متجر تجريبي (ديمو) اتعمل كمشروع واجهات أمامية للعرض في البورتفوليو.",
      "المنتجات والأسعار بتيجي من واجهة برمجة تجريبية عامة (dummyjson)، ومفيش بيع حقيقي ولا دفع حقيقي.",
      "السلة والمفضلة والطلبات بتتحفظ في المتصفح على جهازك انت بس، ومش بتوصل لأي سيرفر.",
    ]},
    en: { title: "About", blocks: [
      "Zivo is a demo storefront built as a front-end portfolio project.",
      "Products and prices come from a public demo API (dummyjson). There are no real sales and no real payments.",
      "Cart, wishlist and orders are saved only in your browser on this device; nothing is sent to a server.",
    ]},
  },
  features: {
    ar: { title: "المميزات", blocks: [
      "تصفح المنتجات مع بحث وفلترة حسب الفئة والماركة وترتيب حسب السعر والتقييم.",
      "سلة ومفضلة بتتحفظ محليًا، وطلبات سابقة بتظهر في صفحة الحساب.",
      "إتمام طلب على ٣ خطوات (شحن، دفع تجريبي، تأكيد) من غير أي بيانات بطاقة.",
      "عربي وإنجليزي مع اتجاه صحيح من اليمين للشمال، ووضع ليلي.",
    ]},
    en: { title: "Features", blocks: [
      "Browse products with search, filters by category and brand, and sorting by price and rating.",
      "Cart and wishlist are saved locally, and past orders appear in your account page.",
      "A three-step checkout (shipping, demo payment, confirmation) with no card details at all.",
      "Arabic and English with proper right-to-left layout, plus a dark mode.",
    ]},
  },
  works: {
    ar: { title: "أعمالنا", blocks: [
      "زيفو واحد من مشاريع الواجهات الأمامية للمطور. مشاريع تانية متاحة على حساب GitHub والبورتفوليو.",
    ], links: [
      { href: "https://github.com/islam-osama2024", label: "GitHub" },
      { href: "https://islam-osama2024.github.io/Portfolio/", label: "Portfolio" },
    ]},
    en: { title: "Works", blocks: [
      "Zivo is one of the developer's front-end projects. More work is on the GitHub account and the portfolio site.",
    ], links: [
      { href: "https://github.com/islam-osama2024", label: "GitHub" },
      { href: "https://islam-osama2024.github.io/Portfolio/", label: "Portfolio" },
    ]},
  },
  career: {
    ar: { title: "الوظائف", blocks: [
      "مفيش وظائف متاحة حاليًا. زيفو مشروع ديمو للعرض ومش شركة بتشغّل متجر حقيقي.",
    ]},
    en: { title: "Career", blocks: [
      "There are no open positions. Zivo is a demo project, not a company running a real store.",
    ]},
  },
  support: {
    ar: { title: "دعم العملاء", blocks: [
      "المتجر ديمو، فمفيش فريق دعم عملاء حقيقي ومفيش طلبات بتتشحن.",
      "لو عندك سؤال عن المشروع نفسه، تقدر تتواصل مع المطور من روابط التواصل في أسفل الصفحة.",
    ]},
    en: { title: "Customer Support", blocks: [
      "This is a demo store: there is no customer support team and no orders are shipped.",
      "For questions about the project itself, use the contact links in the footer.",
    ]},
  },
  delivery: {
    ar: { title: "تفاصيل الشحن", blocks: [
      "الشحن في الديمو مجرد مثال: رسوم ثابتة ١٥ دولار، ومجاني فوق ٢٠٠ دولار.",
      "مفيش شحن حقيقي ولا شركات توصيل ولا مواعيد تسليم.",
    ]},
    en: { title: "Delivery Details", blocks: [
      "Shipping here is only an example: a flat 15 USD fee, free over 200 USD.",
      "Nothing is really shipped: no couriers, no delivery times.",
    ]},
  },
  terms: {
    ar: { title: "الشروط والأحكام", blocks: [
      "زيفو موقع تجريبي للعرض. استخدامه لا ينشئ أي عقد بيع ولا أي التزام مالي.",
      "الأسعار والمنتجات بتيجي من واجهة تجريبية عامة وممكن تتغير في أي وقت.",
      "الموقع مقدّم كما هو، من غير أي ضمانات، والبيانات محفوظة على جهازك بس.",
    ]},
    en: { title: "Terms & Conditions", blocks: [
      "Zivo is a demo site. Using it creates no sale contract and no financial obligation.",
      "Prices and products come from a public demo API and may change at any time.",
      "The site is provided as is, without warranties, and your data stays on your device.",
    ]},
  },
  privacy: {
    ar: { title: "سياسة الخصوصية", blocks: [
      "مفيش حسابات على سيرفر ومفيش تتبع أو تحليلات. اللي بيتحفظ في المتصفح: السلة، المفضلة، الطلبات، الوضع الليلي، اللغة، وبريد الدخول التجريبي.",
      "الطلبات الوحيدة على الشبكة هي طلبات المنتجات والماركات من الواجهة التجريبية العامة.",
      "لو مسحت بيانات المتصفح، البيانات دي بتتمسح معاها.",
    ]},
    en: { title: "Privacy Policy", blocks: [
      "There are no server-side accounts, no tracking and no analytics. Stored in your browser: cart, wishlist, orders, theme, language, and the demo login email.",
      "The only network requests are for products and brands from the public demo API.",
      "Clearing your browser data removes all of it.",
    ]},
  },
};

// عنوان الصفحة بييجي من نفس مفتاح الترجمة اللي لينك الفوتر بيستخدمه
const TITLE_KEY = {
  about: "about",
  features: "features",
  works: "works",
  career: "career",
  support: "customerSupport",
  delivery: "deliveryDetails",
  terms: "termsConditions",
  privacy: "privacyPolicyLink",
};

export default function InfoPage({ slug }) {
  const { i18n, t } = useTranslation();
  const lang = (i18n.language || "en").startsWith("ar") ? "ar" : "en";
  const page = CONTENT[slug]?.[lang] || CONTENT.about[lang];
  const back = lang === "ar" ? "رجوع للمتجر" : "Back to the store";

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4">
      <div className="max-w-3xl mx-auto bg-white dark:bg-gray-800 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-700 p-8">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6">{t(TITLE_KEY[slug] || "about")}</h1>
        <div className="space-y-4">
          {page.blocks.map((p, i) => (
            <p key={i} className="text-sm leading-7 text-gray-600 dark:text-gray-300">{p}</p>
          ))}
        </div>
        {page.links && (
          <div className="flex flex-wrap gap-3 mt-6">
            {page.links.map((l) => (
              <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer"
                className="px-5 py-2 rounded-full bg-green-500 hover:bg-green-600 text-white text-sm font-medium transition">
                {l.label}
              </a>
            ))}
          </div>
        )}
        <Link to="/products" className="inline-block mt-8 text-sm font-medium text-green-600 hover:text-green-700">
          {back} →
        </Link>
      </div>
    </div>
  );
}
