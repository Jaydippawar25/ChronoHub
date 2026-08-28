const functions = require('firebase-functions')
const admin = require('firebase-admin')
const crypto = require('crypto')
const cors = require('cors')({ origin: true })

// HMAC-SHA256 signature check per Razorpay docs, then flips the order to paid
// and decrements stock atomically -- only ever done server-side.
module.exports = functions.https.onRequest((req, res) => {
  cors(req, res, async () => {
    try {
      const authHeader = req.headers.authorization || ''
      const idToken = authHeader.replace('Bearer ', '')
      const decoded = await admin.auth().verifyIdToken(idToken)

      const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body
      const secret = functions.config().razorpay.key_secret
      const expected = crypto.createHmac('sha256', secret)
        .update(`${razorpayOrderId}|${razorpayPaymentId}`)
        .digest('hex')

      if (expected !== razorpaySignature) {
        return res.status(400).json({ error: 'Invalid payment signature' })
      }

      const db = admin.firestore()
      const orderRef = db.collection('orders').doc(orderId)
      const orderSnap = await orderRef.get()
      const order = orderSnap.data()
      if (order.userId !== decoded.uid) return res.status(403).json({ error: 'Forbidden' })

      await db.runTransaction(async (tx) => {
        for (const item of order.items) {
          const prodRef = db.collection('products').doc(item.productId)
          const prodSnap = await tx.get(prodRef)
          if (!prodSnap.exists) continue
          const stock = prodSnap.data().stock ?? 0
          tx.update(prodRef, { stock: Math.max(0, stock - item.qty) })
        }
        tx.update(orderRef, {
          paymentStatus: 'paid',
          status: 'processing',
          paymentId: razorpayPaymentId,
          razorpaySignature,
          trackingEvents: admin.firestore.FieldValue.arrayUnion({
            status: 'paid', ts: Date.now(), note: 'Payment confirmed',
          }),
        })
      })

      res.json({ success: true })
    } catch (err) {
      console.error(err)
      res.status(500).json({ error: err.message })
    }
  })
})
