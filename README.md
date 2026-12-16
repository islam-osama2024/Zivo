# Zivo

A React e-commerce storefront demo, live at https://zivo-six.vercel.app/

Built as a front-end practice project: a complete shopping flow (browse, search, cart, wishlist, checkout, auth) wired to public test APIs, so anyone can try it without a private server.

## Features

- Product browsing with search, pagination, and category filtering
  (the category and sale filters live in the URL, e.g. `/products?category=laptops`)
- Categories and brands pages
- Cart and wishlist with shared state (React Context), open to guests and
  merged into the account on sign-in; each account keeps its own cart/wishlist
- Real rating, discount, reviews, and stock from DummyJSON — quantities are
  capped by stock, and out-of-stock products cannot be added
- Demo checkout flow with form validation (no real payment)
- Register / login with protected routes
- English / Arabic localization
- Light / dark theme

## Tech stack

- React 19 + Vite 7
- React Router 7
- TanStack Query + Axios for data fetching
- Formik + Yup for forms and validation
- Tailwind CSS + Bootstrap 5, react-slick sliders
- i18next (en/ar), react-hot-toast, react-icons

## Demo data sources

This demo uses public test APIs instead of a private backend:

- Products, categories, brands, search, ratings, discounts, reviews, stock:
  [DummyJSON](https://dummyjson.com)
- Email register / login: [Route e-commerce training API](https://ecommerce.routemisr.com)
- Social sign-in (Google / Facebook / GitHub): Firebase Authentication,
  when `VITE_FIREBASE_CONFIG` is configured at build time
- Checkout is a demo: no payment is processed, no card details are collected,
  and the order is saved only in the browser (`localStorage`)
- The footer newsletter is a demo too: the email is saved only in the browser
  and nothing is sent

## Demo limitations

This is a front-end demo, not a real store: no real orders, shipping, or
payments, and no private backend. A banner at the top of every page says so.
Cart, wishlist, demo orders, and the newsletter email live in the browser;
clearing browser data removes them.

A separate genuine Express + MongoDB API for this project lives in the
[zivo-backend](https://github.com/islam-osama2024/zivo-backend) repo.

## Run locally

```bash
npm install
npm run dev
```

Then open the printed local URL (default http://localhost:5173).

## Build

```bash
npm run build
npm run preview
```

The production build outputs to `dist/`. The site is deployed on Vercel;
`vercel.json` at the repo root rewrites all paths to `index.html` so deep
links like `/products` work on refresh.
