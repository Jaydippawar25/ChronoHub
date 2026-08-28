// Razorpay integration.
//
// SECURITY NOTE: Order creation and signature verification MUST happen on a
// trusted server (Cloud Function) because the Razorpay key SECRET can never be
// exposed to the browser. This file only handles the client half:
//   1. Ask our Cloud Function to create a Razorpay order (amount is decided
//      server-side from the cart in Firestore, never trusted from the client)
//   2. Open Razorpay Checkout with that order id
//   3. Send the returned payment id/order id/signature back to the server to verify
// See functions/src/createRazorpayOrder.js and verifyRazorpayPayment.js.
import { authFetch } from '../utils/jwt'

const FUNCTIONS_BASE = import.meta.env.VITE_CLOUD_FUNCTIONS_BASE_URL
const RAZORPAY_KEY_ID = import.meta.env.VITE_RAZORPAY_KEY_ID

export function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true)
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })
}

export async function createRazorpayOrder(user, { orderId, amount }) {
  const res = await authFetch(user, `${FUNCTIONS_BASE}/createRazorpayOrder`, {
    method: 'POST',
    body: JSON.stringify({ orderId, amount }),
  })
  if (!res.ok) throw new Error('Failed to create payment order')
  return res.json() // { razorpayOrderId, amount, currency }
}

export async function verifyPayment(user, payload) {
  const res = await authFetch(user, `${FUNCTIONS_BASE}/verifyRazorpayPayment`, {
    method: 'POST',
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error('Payment verification failed')
  return res.json()
}

export async function openCheckout({ user, orderId, amount, name, email, contact, onSuccess, onFailure }) {
  const ok = await loadRazorpayScript()
  if (!ok) return onFailure(new Error('Could not load Razorpay checkout'))

  const { razorpayOrderId, amount: verifiedAmount, currency } = await createRazorpayOrder(user, { orderId, amount })

  const rzp = new window.Razorpay({
    key: RAZORPAY_KEY_ID,
    amount: verifiedAmount,
    currency,
    name: 'ChronoHub',
    description: 'Luxury Watch Purchase',
    order_id: razorpayOrderId,
    prefill: { name, email, contact },
    theme: { color: '#c28d2e' },
    handler: async (response) => {
      try {
        const result = await verifyPayment(user, {
          orderId,
          razorpayOrderId: response.razorpay_order_id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
        })
        onSuccess(result)
      } catch (err) {
        onFailure(err)
      }
    },
    modal: { ondismiss: () => onFailure(new Error('Payment cancelled')) },
  })
  rzp.open()
}
