# ChronoHub — Deployment Guide

## 1. Prerequisites
- Node.js 20+
- A Firebase project (console.firebase.google.com) on the **Blaze** (pay-as-you-go)
  plan — required for Cloud Functions making outbound calls (Razorpay API)
- A Razorpay account (test + live API keys)
- Firebase CLI: `npm install -g firebase-tools`

## 2. Firebase project setup
```bash
firebase login
firebase init   # select Firestore, Functions, Storage, Hosting; point to this repo
```
In the Firebase Console:
1. **Authentication** → Sign-in method → enable Email/Password and Google.
2. **Firestore Database** → create in production mode, pick your region.
3. **Storage** → create default bucket.
4. Copy your web app config (Project settings → General → Your apps) into `.env`
   (copy from `.env.example`).

## 3. Environment variables
```bash
cp .env.example .env
# fill in VITE_FIREBASE_* from the console
# VITE_CLOUD_FUNCTIONS_BASE_URL = https://<region>-<project-id>.cloudfunctions.net
# VITE_RAZORPAY_KEY_ID = rzp_test_xxxxx (public key, safe for client)
```

Cloud Functions secret config (never goes in client `.env`):
```bash
firebase functions:config:set razorpay.key_id="rzp_test_xxxxx" razorpay.key_secret="xxxxx"
```

## 4. Install dependencies
```bash
npm install
cd functions && npm install && cd ..
```

## 5. Set the first admin user
Custom claims can only be set server-side. After you register your first
account through the app (it'll default to `customer`), promote it manually
once via the Firebase Admin SDK (run locally with a service account key, or
via Cloud Shell):
```js
const admin = require('firebase-admin')
admin.initializeApp()
admin.auth().setCustomUserClaims('<uid-of-your-account>', { role: 'admin' })
  .then(() => console.log('done'))
```
Every subsequent role change (seller approval, suspensions) goes through
`setUserRole` / `approveSeller`, callable only by an existing admin.

## 6. Deploy security rules & indexes
```bash
firebase deploy --only firestore:rules,firestore:indexes,storage:rules
```

## 7. Deploy Cloud Functions
```bash
firebase deploy --only functions
```
Note the deployed HTTPS URLs and confirm they match `VITE_CLOUD_FUNCTIONS_BASE_URL`.

## 8. Build & deploy the frontend
```bash
npm run build
firebase deploy --only hosting
```
Your app is now live at `https://<project-id>.web.app`.

## 9. Razorpay webhook (recommended, in addition to client-side verification)
In the Razorpay dashboard, add a webhook pointing to a new Cloud Function
(`razorpayWebhook`, not included in this scaffold) listening for
`payment.captured` / `payment.failed`, so order status stays correct even if
the user closes the browser mid-checkout. Verify the webhook signature using
the webhook secret (different from the API key secret).

## 10. Going to production — checklist
- [ ] Switch Razorpay keys from test to live, update both `.env` and functions config
- [ ] Add the Razorpay webhook handler above for payment reconciliation
- [ ] Add rate limiting / App Check to Cloud Functions endpoints
- [ ] Add server-side input validation (zod/joi) in every Cloud Function
- [ ] Add a `reviewAggregator` trigger to keep `products.rating` in sync
- [ ] Set up Firestore backups (scheduled export to GCS)
- [ ] Add Sentry/LogRocket for error monitoring on the frontend
- [ ] Load-test the checkout flow; add idempotency keys to order creation
- [ ] Legal: returns policy, terms of service, PCI-DSS is handled by Razorpay
      Checkout (card data never touches your servers) but confirm compliance
      scope with Razorpay for your setup
- [ ] Accessibility pass (keyboard nav, focus states, alt text) and Lighthouse audit
