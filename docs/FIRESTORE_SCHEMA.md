# ChronoHub — Firestore Schema

## `users/{uid}`
```
{
  uid: string,
  name: string,
  email: string,
  role: 'customer' | 'pending_seller' | 'seller' | 'admin',
  status: 'active' | 'suspended',
  sellerStatus?: 'approved' | 'rejected',
  createdAt: Timestamp
}
```
Authoritative `role` lives in the Firebase Auth **custom claim** (part of the JWT).
This doc mirrors it for querying/UI. Client writes can never change `role` directly
(enforced in `firestore.rules`) — only the `setUserRole` / `approveSeller` Cloud
Functions can, via the Admin SDK.

## `products/{productId}`
```
{
  sellerId: string,
  name: string,
  brand: string,
  price: number,
  stock: number,
  movement: 'Automatic' | 'Manual' | 'Quartz',
  caseMaterial: string,
  waterResistance: string,
  gender: 'Men' | 'Women' | 'Unisex',
  description: string,
  images: string[],           // Firebase Storage download URLs
  status: 'pending' | 'approved' | 'rejected',
  rating: number,              // denormalized avg from reviews
  reviewCount: number,
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

## `orders/{orderId}`
```
{
  userId: string,
  items: [{ productId, name, price, qty, sellerId }],
  sellerIds: string[],          // denormalized for seller queries (array-contains)
  amount: number,
  shippingAddress: { line1, city, state, pincode, phone },
  status: 'created'|'processing'|'shipped'|'delivered'|'cancelled'|'returned',
  paymentStatus: 'pending' | 'paid' | 'failed',
  paymentId?: string,           // Razorpay payment id
  razorpayOrderId?: string,
  razorpaySignature?: string,
  trackingEvents: [{ status, ts, note }],
  createdAt: Timestamp
}
```

## `cart/{uid}/items/{productId}` (subcollection, private)
```
{ productId, name, brand, price, image, qty, sellerId, addedAt }
```

## `wishlist/{uid}/items/{productId}` (subcollection, private)
```
{ productId, name, brand, price, image, addedAt }
```

## `reviews/{reviewId}`
```
{
  productId: string,
  userId: string,
  userName: string,
  rating: number (1-5),
  comment: string,
  createdAt: Timestamp
}
```
Recompute `products.rating` / `reviewCount` via a Cloud Function trigger on
review create/update/delete (`onWrite`) for consistency — not included in this
scaffold's Cloud Functions, but the hook point is `functions/src/reviewAggregator.js`
if you add it.

## Indexes
Composite indexes required for the query patterns used in `productService.js`
and `orderService.js` are defined in `firestore.indexes.json`. Deploy with
`firebase deploy --only firestore:indexes`.

## Design notes
- **Cart/Wishlist as subcollections** keyed by uid keep security rules simple
  (`isOwner(uid)`) and avoid needing a `userId` filter on every read.
- **Denormalization** (`sellerIds` on orders, product name/price snapshotted
  into cart/order line items) trades storage for cheap, index-friendly reads —
  standard practice in Firestore, which has no server-side joins.
- **Stock decrement** happens transactionally, server-side, only after Razorpay
  signature verification (`verifyRazorpayPayment` Cloud Function) — never
  trust the client to decrement stock.
