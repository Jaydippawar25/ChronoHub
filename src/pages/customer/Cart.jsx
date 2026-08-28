import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../../context/CartContext'

export default function Cart() {
  const { cart, updateQty, removeFromCart, cartTotal } = useCart()
  const navigate = useNavigate()

  if (cart.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center py-24 text-center">
        <p className="text-5xl">🛍</p>
        <h2 className="mt-4 font-display text-2xl font-bold">Your Cart is Empty</h2>
        <p className="mt-1 text-sm text-charcoal-500 dark:text-gold-100/50">Explore our luxury timepiece collection and add your favorite watch.</p>
        <Link to="/watches" className="btn-primary mt-6">Browse Luxury Watches</Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="font-display text-3xl font-bold">Your Shopping Cart</h1>
      <p className="mt-1 text-sm text-charcoal-400 dark:text-gold-100/60">
        Review your selected timepieces before proceeding to order.
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Cart Item Cards */}
        <div className="space-y-4 lg:col-span-2">
          {cart.map((item) => (
            <div key={item.id || item.productId} className="card flex flex-col sm:flex-row items-center gap-4 p-4">
              <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl bg-charcoal-900 border border-gold-400/20">
                <img
                  src={item.images?.[0] || item.image || '/images/rolex_submariner.jpg'}
                  alt={item.name}
                  className="h-full w-full object-cover"
                  onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/rolex_submariner.jpg' }}
                />
              </div>

              <div className="flex-1 min-w-0 text-center sm:text-left">
                <p className="text-xs uppercase tracking-widest text-gold-400 font-semibold">{item.brand}</p>
                <p className="font-semibold text-lg text-white truncate">{item.name}</p>
                <p className="text-sm font-bold text-gold-400">₹{(item.price || 0).toLocaleString('en-IN')}</p>
              </div>

              <div className="flex items-center gap-3">
                <div className="flex items-center rounded-full border border-gold-400/30 bg-charcoal-950 px-2 py-1">
                  <button
                    onClick={() => updateQty(item.productId || item.id, item.qty - 1)}
                    className="px-2.5 py-1 text-gold-400 hover:text-white font-bold text-lg"
                  >
                    −
                  </button>
                  <span className="px-3 text-sm font-semibold text-white">{item.qty}</span>
                  <button
                    onClick={() => updateQty(item.productId || item.id, item.qty + 1)}
                    className="px-2.5 py-1 text-gold-400 hover:text-white font-bold text-lg"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={() => removeFromCart(item.productId || item.id)}
                  className="text-xs text-red-400 hover:text-red-300 font-semibold px-2 py-1"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary Sidebar */}
        <div className="card h-fit p-6 space-y-4">
          <h3 className="font-display text-xl font-bold">Order Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-charcoal-400 dark:text-gold-100/60">Subtotal</span>
              <span>₹{cartTotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-charcoal-400 dark:text-gold-100/60">Insured Express Shipping</span>
              <span className="text-green-400 font-semibold">FREE</span>
            </div>
            <div className="border-t border-white/10 pt-3 flex justify-between font-bold text-lg">
              <span>Total Price</span>
              <span className="text-gold-400">₹{cartTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <button
            onClick={() => navigate('/checkout')}
            className="btn-primary mt-4 w-full py-3 text-base font-bold shadow-lg shadow-gold-400/10"
          >
            Proceed to Place Order →
          </button>
        </div>
      </div>
    </div>
  )
}
