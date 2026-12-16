import { Suspense, lazy } from "react";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import Layout from "./Components/Layout/Layout";
import ProtectedRoute from "./Components/ProtectedRoute/ProtectedRoute";

// كل صفحة بتتحمّل لوحدها لما تفتح، عشان الحزمة الأولى تفضل صغيرة
const Products = lazy(() => import("./Components/Products/Products"));
const Cart = lazy(() => import("./Components/Cart/Cart"));
const Categories = lazy(() => import("./Components/Categories/Categories"));
const Brands = lazy(() => import("./Components/Brands/Brands.jsx"));
const Checkout = lazy(() => import("./Components/Checkout/Checkout.jsx"));
const Wishlist = lazy(() => import("./Components/Wishlist/Wishlist.jsx"));
const Profile = lazy(() => import("./Components/Profile/Profile.jsx"));
const Register = lazy(() => import("./Components/Register/Register"));
const Login = lazy(() => import("./Components/Login/Login"));
const Notfound = lazy(() => import("./Components/Notfound/Notfound"));
const InfoPage = lazy(() => import("./Components/Info/InfoPage.jsx"));
const ProductDetails = lazy(() => import("./Components/ProductDetails/ProductDetails.jsx"));
const OrdersList = lazy(() => import("./Components/Orders/Orders.jsx").then((m) => ({ default: m.OrdersList })));
const OrderDetails = lazy(() => import("./Components/Orders/Orders.jsx").then((m) => ({ default: m.OrderDetails })));


const PageLoader = () => (
  <div className="min-h-[60vh] flex items-center justify-center">
    <div className="w-10 h-10 border-4 border-emerald-200 border-t-emerald-500 rounded-full animate-spin" />
  </div>
);

const infoRoutes = [
  "about",
  "features",
  "works",
  "career",
  "support",
  "delivery",
  "terms",
  "privacy",
].map((slug) => ({
  path: slug,
  element: (
    <Suspense fallback={<PageLoader />}>
      <InfoPage slug={slug} />
    </Suspense>
  ),
}));

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Suspense fallback={<PageLoader />}><Products /></Suspense>,
      },
      {
        path: "products",
        element: <Suspense fallback={<PageLoader />}><Products /></Suspense>,
      },
      {
        path: "products/:id",
        element: <Suspense fallback={<PageLoader />}><ProductDetails /></Suspense>,
      },
      {
        path: "orders",
        element: <ProtectedRoute><Suspense fallback={<PageLoader />}><OrdersList /></Suspense></ProtectedRoute>,
      },
      {
        path: "orders/:id",
        element: <ProtectedRoute><Suspense fallback={<PageLoader />}><OrderDetails /></Suspense></ProtectedRoute>,
      },
      {
        path: "categories",
        element: <Suspense fallback={<PageLoader />}><Categories /></Suspense>,
      },
      {
        path: "brands",
        element: <Suspense fallback={<PageLoader />}><Brands /></Suspense>,
      },
      {
        path: "checkout",
        element: <ProtectedRoute><Suspense fallback={<PageLoader />}><Checkout /></Suspense></ProtectedRoute>,
      },
      {
        path: "cart",
        element: <Suspense fallback={<PageLoader />}><Cart /></Suspense>,
      },
      {
        path: "wishlist",
        // المفضلة مفتوحة للضيف زي السلة، وبتتدمج في حسابه عند الدخول
        element: <Suspense fallback={<PageLoader />}><Wishlist /></Suspense>,
      },
      {
        path: "profile",
        element: <ProtectedRoute><Suspense fallback={<PageLoader />}><Profile /></Suspense></ProtectedRoute>,
      },
      ...infoRoutes,
      { path: "register", element: <Suspense fallback={<PageLoader />}><Register /></Suspense> },
      { path: "login", element: <Suspense fallback={<PageLoader />}><Login /></Suspense> },
      { path: "*", element: <Suspense fallback={<PageLoader />}><Notfound /></Suspense> },
    ],
  },
]);

// الـ Providers كلها نسخة واحدة في main.jsx — هنا الراوتر بس
export default function App() {
  return <RouterProvider router={router} />;
}
