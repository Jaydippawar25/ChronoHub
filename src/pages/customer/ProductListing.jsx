import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getProducts } from '../../services/productService'
import ProductCard from '../../components/product/ProductCard'
import ProductFilters from '../../components/product/ProductFilters'
import { useCart } from '../../context/CartContext'
import { Link } from 'react-router-dom'

export default function ProductListing() {
  const [searchParams] = useSearchParams()
  const q = searchParams.get('q') || ''
  const [filters, setFilters] = useState({ sortBy: 'createdAt' })
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    getProducts(filters).then(({ items }) => {
      const filtered = q
        ? items.filter((p) => `${p.name} ${p.brand}`.toLowerCase().includes(q.toLowerCase()))
        : items
      setProducts(filtered)
      setLoading(false)
    })
  }, [filters, q])

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 sm:py-10 space-y-6 sm:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">{q ? `Results for "${q}"` : 'All Luxury Watches'}</h1>
          <p className="mt-1 text-xs sm:text-sm text-charcoal-500 dark:text-gold-100/50">
            {products.length} authenticated timepiece{products.length === 1 ? '' : 's'} available
          </p>
        </div>
      </div>

      {/* Top Filter Toolbar */}
      <ProductFilters filters={filters} setFilters={setFilters} />

      {/* All Watches Grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton aspect-square rounded-2xl" />)
          : products.length === 0
            ? <p className="col-span-full py-20 text-center text-charcoal-500 dark:text-gold-100/50">No watches match your selected filters.</p>
            : products.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </div>
  )
}
