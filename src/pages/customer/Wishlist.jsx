import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext'

export default function Wishlist() {
  const { wishlist, toggleWishlist, addToCart } = useCart()

  if (wishlist.length === 0) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center py-24 text-center">
        <p className="text-5xl">♥</p>
        <h2 className="mt-4 font-display text-2xl font-bold">No favorites yet</h2>
        <Link to="/watches" className="btn-primary mt-6">Browse Watches</Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl px-6 py-10">
      <h1 className="font-display text-3xl font-bold">Wishlist</h1>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {wishlist.map((item) => (
          <div key={item.id} className="card p-4">
            <div className="aspect-square overflow-hidden rounded-xl bg-gold-50 dark:bg-charcoal-850 border border-charcoal-900/10 dark:border-gold-100/10">
              <img
                src={item.images?.[0] || item.imageUrl || '/images/rolex_submariner.jpg'}
                alt={item.name}
                className="h-full w-full object-cover"
                onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/rolex_submariner.jpg' }}
              />
            </div>
            <p className="mt-3 text-xs uppercase text-gold-500">{item.brand}</p>
            <p className="font-semibold">{item.name}</p>
            <p className="text-sm">₹{item.price.toLocaleString('en-IN')}</p>
            <div className="mt-3 flex gap-2">
              <button onClick={() => addToCart({ id: item.productId, ...item })} className="btn-primary flex-1 !py-1.5 text-xs">Add to Cart</button>
              <button onClick={() => toggleWishlist({ id: item.productId })} className="btn-outline !py-1.5 !px-3 text-xs">Remove</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
