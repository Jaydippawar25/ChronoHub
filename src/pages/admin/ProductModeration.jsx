import { useEffect, useState } from 'react'
import { getPendingProducts, updateProduct } from '../../services/productService'
import toast from 'react-hot-toast'

export default function ProductModeration() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  async function load() { const p = await getPendingProducts(); setProducts(p); setLoading(false) }
  useEffect(() => { load() }, [])

  async function decide(id, status) {
    await updateProduct(id, { status })
    toast.success(`Product ${status}`)
    load()
  }

  if (loading) return <div className="skeleton h-64 w-full" />

  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Product Moderation</h1>
      {products.length === 0 && <p className="mt-4 text-sm text-charcoal-500">Nothing pending review.</p>}
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        {products.map((p) => (
          <div key={p.id} className="card p-4">
            <p className="font-semibold">{p.name}</p>
            <p className="text-xs text-charcoal-500">{p.brand} · ₹{p.price?.toLocaleString('en-IN')}</p>
            <div className="mt-3 flex gap-2">
              <button onClick={() => decide(p.id, 'approved')} className="btn-primary !py-1.5 !px-4 text-xs">Approve</button>
              <button onClick={() => decide(p.id, 'rejected')} className="btn-outline !py-1.5 !px-4 text-xs">Reject</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
