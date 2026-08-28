const functions = require('firebase-functions')
const admin = require('firebase-admin')
const Razorpay = require('razorpay')
const cors = require('cors')({ origin: true })

const razorpay = new Razorpay({
  key_id: functions.config().razorpay.key_id,
  key_secret: functions.config().razorpay.key_secret,
})

// Verifies the caller's Firebase ID token, re-derives the order amount from
// Firestore (never trusts a client-supplied amount), then creates the
// Razorpay order server-side.
module.exports = functions.https.onRequest((req, res) => {
  cors(req, res, async () => {
    try {
      const authHeader = req.headers.authorization || ''
      const idToken = authHeader.replace('Bearer ', '')
      const decoded = await admin.auth().verifyIdToken(idToken)

      const { orderId } = req.body
      const orderSnap = await admin.firestore().collection('orders').doc(orderId).get()
      if (!orderSnap.exists) return res.status(404).json({ error: 'Order not found' })
      const order = orderSnap.data()
      if (order.userId !== decoded.uid) return res.status(403).json({ error: 'Forbidden' })

      const amountPaise = Math.round(order.amount * 100)
      const rzpOrder = await razorpay.orders.create({
        amount: amountPaise,
        currency: 'INR',
        receipt: orderId,
      })

      await orderSnap.ref.update({ razorpayOrderId: rzpOrder.id })
      res.json({ razorpayOrderId: rzpOrder.id, amount: amountPaise, currency: 'INR' })
    } catch (err) {
      console.error(err)
      res.status(500).json({ error: err.message })
    }
  })
})
