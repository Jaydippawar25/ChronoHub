import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { collection, query, where, onSnapshot } from 'firebase/firestore'
import { db } from '../../firebase/config'
import { useAuth } from '../../context/AuthContext'
import { getUserOrders } from '../../services/orderService'
import OrderTracker from '../../components/ui/OrderTracker'

export default function Orders() {
  const { user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  async function fetchOrders() {
    if (!user) return
    try {
      const o = await getUserOrders(user.uid)
      setOrders(o || [])
    } catch (err) {
      console.warn('Get user orders error:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!user) return

    fetchOrders()

    // Real-time listener for live Firestore order tracking updates
    let unsub = () => {}
    try {
      const q = query(collection(db, 'orders'), where('userId', '==', user.uid))
      unsub = onSnapshot(
        q,
        (snap) => {
          if (snap) fetchOrders()
        },
        (err) => {
          console.warn('Orders onSnapshot error:', err)
        }
      )
    } catch (e) {}

    // Storage listener for instantaneous local storage fallback sync
    function handleStorage(e) {
      if (e.key === `orders_${user.uid}` || e.key === 'admin_orders') {
        fetchOrders()
      }
    }
    window.addEventListener('storage', handleStorage)

    return () => {
      unsub()
      window.removeEventListener('storage', handleStorage)
    }
  }, [user])

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-6 py-10 space-y-4">
        <div className="skeleton h-10 w-48" />
        <div className="skeleton h-48 w-full" />
      </div>
    )
  }

  if (!orders || orders.length === 0) {
    return (
      <div className="mx-auto max-w-md py-24 px-6 text-center">
        <p className="text-5xl">📦</p>
        <h2 className="mt-4 font-display text-2xl font-bold">No Orders Placed Yet</h2>
        <p className="mt-2 text-sm text-charcoal-400 dark:text-gold-100/60">
          Once you place an order, your purchase history and live delivery tracking will appear here.
        </p>
        <Link to="/watches" className="btn-primary mt-6 inline-block">
          Explore Luxury Watches
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-3 sm:px-6 py-6 sm:py-10">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mb-6 sm:mb-8">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">My Orders</h1>
          <p className="mt-1 text-xs sm:text-sm text-charcoal-400 dark:text-gold-100/60">
            Track your luxury timepiece orders and delivery status in real-time.
          </p>
        </div>
        <span className="shrink-0 whitespace-nowrap rounded-full bg-gold-400/10 px-3.5 py-1 text-xs font-semibold text-gold-400 border border-gold-400/20">
          {orders.length} Order{orders.length > 1 ? 's' : ''}
        </span>
      </div>

      <div className="space-y-6 sm:space-y-8">
        {orders.map((order) => (
          <div key={order.id} className="card p-4 sm:p-6 space-y-4 sm:space-y-6 bg-charcoal-950/80 border-gold-400/25 shadow-2xl">
            {/* Order Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 border-b border-white/10 pb-3.5">
              <div>
                <p className="text-[11px] sm:text-xs uppercase tracking-widest text-gold-400 font-semibold">
                  Order #{order.id?.slice(0, 10).toUpperCase()}
                </p>
                <p className="text-xs text-charcoal-400 dark:text-gold-100/50 mt-0.5">
                  Payment Method: <span className="uppercase font-semibold text-white">{order.paymentMethod || 'COD'}</span>
                </p>
              </div>
              <div className="sm:text-right">
                <p className="text-[10px] sm:text-xs text-charcoal-400 dark:text-gold-100/50">Total Amount</p>
                <p className="text-lg sm:text-xl font-bold text-gold-400">
                  ₹{(order.amount || 0).toLocaleString('en-IN')}
                </p>
              </div>
            </div>

            {/* Order Items */}
            <div className="space-y-3">
              {order.items?.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3 sm:gap-4">
                  <img
                    src={item.image || item.images?.[0] || '/images/rolex_submariner.jpg'}
                    alt={item.name}
                    className="h-14 w-14 sm:h-16 sm:w-16 rounded-xl object-cover bg-charcoal-900 border border-gold-400/20 flex-shrink-0"
                    onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/rolex_submariner.jpg' }}
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] sm:text-xs uppercase text-gold-400 font-semibold">{item.brand}</p>
                    <p className="text-xs sm:text-sm font-semibold text-white truncate">{item.name}</p>
                    <p className="text-[11px] sm:text-xs text-charcoal-400 dark:text-gold-100/60">
                      Qty: {item.qty} × ₹{(item.price || 0).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Shipping Address */}
            {order.shippingAddress && (
              <div className="rounded-xl bg-charcoal-900/60 p-3 sm:p-3.5 text-xs text-charcoal-300 dark:text-gold-100/70 border border-white/5 space-y-0.5">
                <p className="font-semibold text-gold-400">Delivery Address:</p>
                <p className="text-white font-medium">{order.shippingAddress.name} ({order.shippingAddress.phone})</p>
                <p className="break-words">{order.shippingAddress.line1}, {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</p>
              </div>
            )}

            {/* Visual Circular Order Tracker */}
            <OrderTracker status={order.status || 'paid'} />

            {/* Tracking History Timeline Logs */}
            {order.trackingEvents && order.trackingEvents.length > 0 && (
              <div className="pt-3 border-t border-white/10 space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-400">Tracking Event Timeline</p>
                <div className="space-y-1.5 text-xs">
                  {order.trackingEvents.map((evt, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-2 text-white/80 bg-charcoal-900/60 px-3 sm:px-3.5 py-2 rounded-xl border border-white/5">
                      <span className="font-medium text-gold-100/90 text-xs truncate">{evt.note || evt.status}</span>
                      <span className="text-[10px] text-white/40 font-mono shrink-0 whitespace-nowrap">
                        {evt.ts ? new Date(evt.ts).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }) : ''}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

