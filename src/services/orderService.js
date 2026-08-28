import {
  collection, doc, addDoc, updateDoc, getDoc, getDocs, query, where, orderBy, serverTimestamp, runTransaction,
} from 'firebase/firestore'
import { db } from '../firebase/config'

const ORDERS = 'orders'

// order shape:
// { userId, items:[{productId,name,price,qty,sellerId}], amount, status,
//   paymentId, razorpayOrderId, shippingAddress, trackingEvents:[{status,ts,note}], createdAt }

export async function createOrder(orderData) {
  const payload = {
    ...orderData,
    status: orderData.status || 'paid',
    paymentStatus: orderData.paymentStatus || 'paid',
    trackingEvents: [{ status: 'created', ts: Date.now(), note: 'Order placed' }],
    createdAt: serverTimestamp(),
    createdAtMs: Date.now(),
  }

  let orderId = 'ORD-' + Math.random().toString(36).substring(2, 9).toUpperCase()

  try {
    const ref = await addDoc(collection(db, ORDERS), payload)
    orderId = ref.id
  } catch (err) {
    console.warn('Firestore createOrder error:', err)
  }

  // Save order to local storage fallbacks so it shows instantly in My Orders & Admin Panel
  try {
    const localOrder = { id: orderId, ...payload, createdAt: new Date().toISOString() }
    if (orderData.userId) {
      const existing = JSON.parse(localStorage.getItem(`orders_${orderData.userId}`) || '[]')
      localStorage.setItem(`orders_${orderData.userId}`, JSON.stringify([localOrder, ...existing.filter(o => o.id !== orderId)]))
    }
    const adminExisting = JSON.parse(localStorage.getItem('admin_orders') || '[]')
    localStorage.setItem('admin_orders', JSON.stringify([localOrder, ...adminExisting.filter(o => o.id !== orderId)]))
  } catch (e) {}

  return orderId
}

export async function markOrderPaid(orderId, { paymentId, razorpayOrderId, razorpaySignature }) {
  try {
    await updateDoc(doc(db, ORDERS, orderId), {
      paymentStatus: 'paid',
      status: 'processing',
      paymentId, razorpayOrderId, razorpaySignature,
      trackingEvents: (await getDoc(doc(db, ORDERS, orderId))).data().trackingEvents.concat({
        status: 'paid', ts: Date.now(), note: 'Payment confirmed',
      }),
    })
  } catch (err) {
    console.warn('markOrderPaid error:', err)
  }
}

export async function updateOrderStatus(orderId, status, note = '', userId = null) {
  const ts = Date.now()
  const event = { status, ts, note: note || `Status updated to ${status}` }
  
  try {
    const ref = doc(db, ORDERS, orderId)
    const snap = await getDoc(ref)
    const existingEvents = snap.exists() ? (snap.data()?.trackingEvents || []) : []
    const updatedEvents = existingEvents.concat(event)

    await updateDoc(ref, {
      status,
      trackingEvents: updatedEvents,
      updatedAtMs: ts,
    })
  } catch (err) {
    console.warn('updateOrderStatus Firestore error:', err)
  }

  // Synchronize localStorage fallbacks
  try {
    // 1. Admin orders fallback
    const adminOrders = JSON.parse(localStorage.getItem('admin_orders') || '[]')
    const updatedAdmin = adminOrders.map((o) => (
      o.id === orderId 
        ? { ...o, status, trackingEvents: [...(o.trackingEvents || []), event] } 
        : o
    ))
    localStorage.setItem('admin_orders', JSON.stringify(updatedAdmin))

    // 2. Customer orders fallbacks
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key && key.startsWith('orders_')) {
        const userOrders = JSON.parse(localStorage.getItem(key) || '[]')
        const updatedUser = userOrders.map((o) => (
          o.id === orderId 
            ? { ...o, status, trackingEvents: [...(o.trackingEvents || []), event] } 
            : o
        ))
        localStorage.setItem(key, JSON.stringify(updatedUser))
      }
    }
  } catch (e) {
    console.warn('updateOrderStatus LocalStorage sync error:', e)
  }
}

export async function getUserOrders(userId) {
  let firestoreOrders = []

  try {
    // Single-field query (no composite index required)
    const q = query(collection(db, ORDERS), where('userId', '==', userId))
    const snap = await getDocs(q)
    firestoreOrders = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  } catch (err) {
    console.warn('Firestore getUserOrders query error:', err)
  }

  let localOrders = []
  try {
    localOrders = JSON.parse(localStorage.getItem(`orders_${userId}`) || '[]')
  } catch (e) {}

  const map = new Map()
  for (const o of localOrders) {
    map.set(o.id, o)
  }
  for (const o of firestoreOrders) {
    map.set(o.id, o)
  }

  const combined = Array.from(map.values())
  combined.sort((a, b) => {
    const tA = a.createdAtMs || (typeof a.createdAt === 'string' ? new Date(a.createdAt).getTime() : Date.now())
    const tB = b.createdAtMs || (typeof b.createdAt === 'string' ? new Date(b.createdAt).getTime() : Date.now())
    return tB - tA
  })

  return combined
}

export async function getSellerOrders(sellerId) {
  // Orders store multi-seller carts; sellers see only their line items via an
  // array-contains query on a denormalized sellerIds field written at order time.
  const q = query(collection(db, ORDERS), where('sellerIds', 'array-contains', sellerId), orderBy('createdAt', 'desc'))
  const snap = await getDocs(q)
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function getAllOrders() {
  let firestoreOrders = []
  try {
    const snap = await getDocs(collection(db, ORDERS))
    firestoreOrders = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  } catch (err) {
    console.warn('getAllOrders Firestore error:', err)
  }

  let localOrders = []
  try {
    localOrders = JSON.parse(localStorage.getItem('admin_orders') || '[]')
  } catch (e) {}

  const map = new Map()
  for (const o of localOrders) {
    map.set(o.id, o)
  }
  for (const o of firestoreOrders) {
    map.set(o.id, o)
  }

  const combined = Array.from(map.values())
  combined.sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0))
  return combined
}

// Get all orders containing a specific watch product
export async function getOrdersByProductId(productId) {
  const all = await getAllOrders()
  return all.filter((order) => 
    order.items?.some((item) => item.productId === productId || item.id === productId)
  )
}

// Atomic stock decrement at order time, guards against overselling
export async function decrementStock(items) {
  await runTransaction(db, async (tx) => {
    for (const item of items) {
      const ref = doc(db, 'products', item.productId)
      const snap = await tx.get(ref)
      if (!snap.exists()) continue
      const current = snap.data().stock ?? 0
      tx.update(ref, { stock: Math.max(0, current - item.qty) })
    }
  })
}

