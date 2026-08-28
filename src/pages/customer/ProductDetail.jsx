import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { getProduct } from '../../services/productService'
import { useCart } from '../../context/CartContext'
import StarRating from '../../components/ui/StarRating'

export default function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [product, setProduct] = useState(null)
  const [activeImage, setActiveImage] = useState(0)
  const [qty, setQty] = useState(1)
  const { addToCart, toggleWishlist, wishlist } = useCart()

  useEffect(() => {
    getProduct(id).then((p) => {
      setProduct(p)
      setActiveImage(0)
    })
  }, [id])

  if (!product) return <div className="mx-auto max-w-7xl px-6 py-16"><div className="skeleton h-96 w-full" /></div>

  const isWishlisted = wishlist.some((w) => w.id === product.id)
  const images = product.images && product.images.length > 0
    ? product.images
    : [product.imageUrl || '/images/rolex_submariner.jpg']

  const handleBuyNow = async () => {
    await addToCart(product, qty)
    navigate('/checkout')
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-10">
      <div className="grid gap-6 md:gap-10 md:grid-cols-2">
        <div className="space-y-4">
          <div className="relative aspect-square overflow-hidden rounded-2xl border border-charcoal-900/10 dark:border-gold-100/10 bg-gold-50 dark:bg-charcoal-850 shadow-md">
            <img
              src={images[activeImage] || images[0]}
              alt={product.name}
              className="h-full w-full object-cover transition-opacity duration-300"
              onError={(e) => {
                e.currentTarget.onerror = null
                e.currentTarget.src = '/images/rolex_submariner.jpg'
              }}
            />
          </div>
          {images.length > 1 && (
            <div className="flex gap-2.5 overflow-x-auto pb-2 scrollbar-none">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={`h-16 w-16 sm:h-20 sm:w-20 flex-shrink-0 overflow-hidden rounded-xl border-2 transition-all ${
                    activeImage === idx ? 'border-gold-500 ring-2 ring-gold-400/30' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="text-xs uppercase tracking-widest text-gold-500 font-bold">{product.brand}</p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold">{product.name}</h1>
          <div className="mt-2 flex items-center gap-2">
            <StarRating value={product.rating} /> <span className="text-xs text-charcoal-500 dark:text-gold-100/50">({product.reviewCount || 0} reviews)</span>
          </div>
          <p className="mt-3 sm:mt-4 text-2xl sm:text-3xl font-bold">₹{product.price?.toLocaleString('en-IN')}</p>
          <p className="mt-1 text-xs sm:text-sm">{product.stock > 0 ? <span className="text-green-600 font-semibold">In stock</span> : <span className="text-red-500 font-semibold">Out of stock</span>}</p>

          <p className="mt-4 sm:mt-6 text-xs sm:text-sm leading-relaxed text-charcoal-600 dark:text-gold-100/60 font-medium">{product.description}</p>

          <dl className="mt-6 grid grid-cols-2 gap-3 text-xs sm:text-sm border-t border-b border-charcoal-900/10 dark:border-gold-100/10 py-4">
            <div><dt className="text-charcoal-500 dark:text-gold-100/50">Movement</dt><dd className="font-semibold">{product.movement}</dd></div>
            <div><dt className="text-charcoal-500 dark:text-gold-100/50">Case Material</dt><dd className="font-semibold">{product.caseMaterial}</dd></div>
            <div><dt className="text-charcoal-500 dark:text-gold-100/50">Water Resistance</dt><dd className="font-semibold">{product.waterResistance}</dd></div>
            <div><dt className="text-charcoal-500 dark:text-gold-100/50">Gender</dt><dd className="font-semibold">{product.gender}</dd></div>
          </dl>

          <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex items-center justify-between sm:justify-start rounded-xl border border-charcoal-900/15 dark:border-gold-100/15 px-3 py-1">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3 py-1.5 text-base font-bold">−</button>
              <span className="px-3 text-sm font-bold">{qty}</span>
              <button onClick={() => setQty((q) => q + 1)} className="px-3 py-1.5 text-base font-bold">+</button>
            </div>
            <div className="flex flex-1 items-center gap-2">
              <button onClick={() => addToCart(product, qty)} disabled={product.stock === 0} className="btn-primary flex-1 !py-3 text-xs font-bold">
                Add to Cart
              </button>
              <button onClick={handleBuyNow} disabled={product.stock === 0} className="flex-1 rounded-xl border border-gold-400/40 bg-gold-400/20 py-3 text-xs font-bold text-gold-600 dark:text-gold-300 hover:bg-gold-400/30 transition-colors text-center">
                Buy Now
              </button>
              <button onClick={() => toggleWishlist(product)} className={`btn-outline !px-3.5 !py-2.5 text-sm ${isWishlisted ? 'text-red-500 border-red-300' : ''}`}>♥</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
