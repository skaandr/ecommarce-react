# FreshCart

React + Vite storefront using the official Route E-commerce API (`https://ecommerce.routemisr.com/api/v1`).

## Run
```
npm install
npm run dev      # development
npm run build    # production build
```
Optional: copy `.env.example` to `.env` to override `VITE_API_BASE_URL`.

## Structure
- `src/services/` – API layer (`api.js` axios instance + auth token header, `auth.js`, `products.js`, `store.js` cart/wishlist/addresses/orders, `orders.js`)
- `src/context/` – `AuthContext` (JWT session), `StoreCountsContext` (server-backed cart & wishlist)
- `src/pages/`, `src/components/` – UI (unchanged design)

## Notes
- Auth token comes from `/auth/signin` and is sent in the `token` header; it is stored in localStorage and re-verified on load.
- Cart/Wishlist/Checkout/Orders require sign-in.
- Prices are in EGP (the API's currency).
