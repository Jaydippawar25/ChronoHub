import { Link } from 'react-router-dom'
import { useCart } from '../../context/CartContext'
import StarRating from '../ui/StarRating'

export default function ProductCard({ product }) {
  const { addToCart, toggleWishlist, wishlist } = useCart()
  const isWishlisted = wishlist.some((w) => w.id === product.id)
  const imageSrc = product.images?.[0] || product.imageUrl || '/images/rolex_submariner.jpg'

  return (
    <div className="card relative overflow-hidden flex flex-col justify-between">
      <button
        onClick={() => toggleWishlist(product)}
        aria-label="Toggle wishlist"
        className={`absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 dark:bg-charcoal-900/90 shadow transition-colors ${isWishlisted ? 'text-red-500' : 'text-charcoal-400 hover:text-red-400'}`}
      >♥</button>

      <Link to={`/watches/${product.id}`} className="group relative block aspect-square overflow-hidden bg-[#F2ECE1] dark:bg-charcoal-850">
        <img
          src={imageSrc}
          alt={product.name || 'Watch'}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          onError={(e) => {
            e.currentTarget.onerror = null
            e.currentTarget.src = '/images/rolex_submariner.jpg'
          }}
        />
      </Link>

      <div className="p-3 sm:p-4 flex flex-1 flex-col justify-between bg-white dark:bg-charcoal-900">
        <div>
          <p className="text-[10px] sm:text-xs uppercase tracking-widest text-gold-600 dark:text-gold-400 font-bold">{product.brand}</p>
          <Link to={`/watches/${product.id}`}>
            <h3 className="mt-0.5 sm:mt-1 font-display text-xs sm:text-base font-bold text-charcoal-900 dark:text-gold-50 leading-snug line-clamp-1 hover:text-gold-500 transition-colors">{product.name}</h3>
          </Link>
          <div className="mt-1"><StarRating value={product.rating} /></div>
        </div>
        <div className="mt-3 sm:mt-4">
          <div className="flex items-center justify-between">
            <p className="font-bold text-sm sm:text-lg text-charcoal-950 dark:text-gold-50">₹{product.price?.toLocaleString('en-IN')}</p>
          </div>
          <button onClick={() => addToCart(product)} disabled={product.stock === 0} className="btn-primary mt-2 sm:mt-3 w-full !py-2 sm:!py-2.5 text-[11px] sm:text-xs font-bold">
            {product.stock === 0 ? 'Out of stock' : 'Add to Cart'}
          </button>
        </div>
      </div>
    </div>
  )
}
