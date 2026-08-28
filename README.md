# ChronoHub — Luxury Watch Marketplace

A multi-role (Customer / Seller / Admin) e-commerce platform for authenticated
luxury timepieces, built with React, Tailwind, Firebase, and Razorpay.

The build has been verified (`npm run build` succeeds). Firebase/Razorpay keys
are required to actually run it — see `docs/DEPLOYMENT.md`.

## Status: solid foundation, not launch-ready out of the box
This is a genuinely large product (3 roles, payments, moderation, analytics).
What's here is real, working, well-architected code you can run and extend —
not a mockup. Before taking real payments, work through the production
checklist at the bottom of `docs/DEPLOYMENT.md` (webhook reconciliation,
input validation on Cloud Functions, rate limiting, monitoring, legal).

## Folder structure
```
chronohub/
├── src/
│   ├── firebase/config.js          Firebase app init
│   ├── context/                    Auth, Cart/Wishlist/Compare, Theme (React Context)
│   ├── services/                   Firestore/Storage data access + business logic
│   │   ├── productService.js       CRUD + catalog queries + AI recommendation engine
│   │   ├── orderService.js         Order lifecycle, tracking events, stock decrement
│   │   └── paymentService.js       Razorpay Checkout client flow
│   ├── utils/jwt.js                Firebase ID-token (JWT) helpers, authFetch()
│   ├── components/
│   │   ├── layout/                 Navbar, Footer, ProtectedRoute, DashboardShell
│   │   ├── product/                ProductCard, ProductFilters
│   │   └── ui/                     Spinner, StarRating
│   └── pages/
│       ├── auth/                   Login, Register
│       ├── customer/                Home, Listing, Detail, Cart, Wishlist, Checkout, Orders, Compare
│       ├── seller/                 Dashboard shell + Products, Inventory, Orders, Analytics
│       └── admin/                  Dashboard shell + Users, Seller Approval, Moderation, Revenue
├── functions/src/                  Cloud Functions: Razorpay order+verify, role claims, seller approval
├── firestore.rules / storage.rules Role-based security rules
├── firestore.indexes.json
├── firebase.json
└── docs/
    ├── FIRESTORE_SCHEMA.md
    └── DEPLOYMENT.md
```

## How auth/roles/JWT fit together
Firebase Auth issues a signed JWT (the ID token) on sign-in. ChronoHub adds a
`role` **custom claim** to that JWT (`customer | pending_seller | seller | admin`),
set exclusively by trusted Cloud Functions (`setUserRole`, `approveSeller`) using
the Admin SDK — a client can never grant itself a role. Firestore security rules
and the React `ProtectedRoute` component both read `request.auth.token.role` /
the decoded claim, so authorization is enforced in two places: the UI (for UX)
and the database (for actual security).

## AI recommendations
`recommendWatches()` in `productService.js` is a transparent, dependency-free
content-based scorer (brand/movement/price-band overlap + rating), run
client-side against already-fetched catalog data. It's fast and needs no
external API key to demo. Swap in a hosted embeddings model behind the same
function signature if you want semantic/collaborative recommendations later.

## Local development
```bash
npm install
cp .env.example .env   # fill in your Firebase + Razorpay keys
npm run dev
```

## Design
Light/dark theme via Tailwind's `class` strategy (toggle persisted to
localStorage). Palette: warm gold (#c28d2e family) against charcoal/near-black,
Playfair Display for headings + Inter for body — a jeweler's-catalog feel
rather than generic SaaS blue. Motion is restrained: fade-up on cards,
shimmer skeletons while loading, no gratuitous animation.

See `docs/DEPLOYMENT.md` for full setup and `docs/FIRESTORE_SCHEMA.md` for the
data model.
