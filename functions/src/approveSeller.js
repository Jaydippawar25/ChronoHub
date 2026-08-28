const functions = require('firebase-functions')
const admin = require('firebase-admin')

// Admin action: flips a pending_seller applicant to an approved seller,
// mints the 'seller' custom claim, and logs the decision for audit purposes.
module.exports = functions.https.onCall(async (data, context) => {
  if (!context.auth || context.auth.token.role !== 'admin') {
    throw new functions.https.HttpsError('permission-denied', 'Admin only')
  }
  const { uid, approve } = data
  const newRole = approve ? 'seller' : 'customer'
  await admin.auth().setCustomUserClaims(uid, { role: newRole })
  await admin.firestore().collection('users').doc(uid).update({
    role: newRole,
    sellerStatus: approve ? 'approved' : 'rejected',
    reviewedAt: admin.firestore.FieldValue.serverTimestamp(),
    reviewedBy: context.auth.uid,
  })
  return { success: true }
})
