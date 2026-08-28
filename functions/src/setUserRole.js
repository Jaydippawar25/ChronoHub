const functions = require('firebase-functions')
const admin = require('firebase-admin')

// Callable function -- only an existing admin (checked via their own custom
// claim) may grant roles. Sets a custom claim (the JWT payload) AND mirrors it
// onto the Firestore user doc for easy querying/UI display.
module.exports = functions.https.onCall(async (data, context) => {
  if (!context.auth || context.auth.token.role !== 'admin') {
    throw new functions.https.HttpsError('permission-denied', 'Admin only')
  }
  const { uid, role } = data
  if (!['customer', 'seller', 'admin', 'pending_seller'].includes(role)) {
    throw new functions.https.HttpsError('invalid-argument', 'Invalid role')
  }
  await admin.auth().setCustomUserClaims(uid, { role })
  await admin.firestore().collection('users').doc(uid).update({ role })
  return { success: true }
})
