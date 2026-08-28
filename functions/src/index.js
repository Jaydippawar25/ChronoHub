const admin = require('firebase-admin')
admin.initializeApp()

exports.createRazorpayOrder = require('./createRazorpayOrder')
exports.verifyRazorpayPayment = require('./verifyRazorpayPayment')
exports.setUserRole = require('./setUserRole')
exports.approveSeller = require('./approveSeller')
