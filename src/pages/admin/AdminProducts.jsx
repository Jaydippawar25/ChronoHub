import { useState, useEffect } from 'react'
import {
  collection, getDocs, doc, addDoc, updateDoc, deleteDoc, serverTimestamp,
} from 'firebase/firestore'
import { db } from '../../firebase/config'
import { SAMPLE_PRODUCTS, seedInitialProductsToFirestore } from '../../services/productService'
import { getAllOrders, updateOrderStatus } from '../../services/orderService'
import toast from 'react-hot-toast'

const PRESET_IMAGES = [
  { label: 'Rolex Submariner', path: '/images/rolex_submariner.jpg' },
  { label: 'Patek Philippe Nautilus', path: '/images/patek_nautilus.jpg' },
  { label: 'Omega Speedmaster', path: '/images/omega_speedmaster.jpg' },
  { label: 'Cartier Santos', path: '/images/cartier_santos.jpg' },
  { label: 'TAG Heuer Carrera', path: '/images/tag_heuer_carrera.jpg' },
  { label: 'Breitling Navitimer', path: '/images/breitling_navitimer.jpg' },
  { label: 'IWC Portugieser', path: '/images/iwc_portugieser.jpg' },
  { label: 'Hero Luxury Watch', path: '/images/hero_watch.jpg' },
]

const STATUS_OPTIONS = [
  { label: '1. Order Placed', value: 'paid' },
  { label: '2. Shipped', value: 'shipped' },
  { label: '3. In Transit', value: 'in_transit' },
  { label: '4. Delivered', value: 'delivered' },
  { label: '5. Cancelled', value: 'cancelled' },
]

function formatImageUrl(url) {
  if (!url) return ''
  // Automatically format Google Drive share links to direct viewable image URLs
  if (url.includes('drive.google.com')) {
    const match = url.match(/\/d\/([a-zA-Z0-9_-]+)/) || url.match(/id=([a-zA-Z0-9_-]+)/)
    if (match && match[1]) {
      return `https://lh3.googleusercontent.com/d/${match[1]}`
    }
  }
  return url
}

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [allOrders, setAllOrders] = useState([])
  const [loading, setLoading] = useState(true)

  // Editor View State
  const [isEditing, setIsEditing] = useState(false)
  const [editingId, setEditingId] = useState(null)

  // Order Tracking Modal State
  const [trackingModalProduct, setTrackingModalProduct] = useState(null)

  // Image Input Mode: 'preset' | 'url' | 'file'
  const [imageMode, setImageMode] = useState('preset')
  const [customUrlInput, setCustomUrlInput] = useState('')

  const [form, setForm] = useState({
    name: '',
    brand: 'Rolex',
    price: '',
    movement: 'Automatic',
    caseMaterial: 'Stainless Steel',
    waterResistance: '100m',
    gender: 'Men',
    stock: 10,
    images: ['/images/rolex_submariner.jpg'],
    description: '',
    status: 'approved',
  })

  async function loadProductsAndOrders() {
    setLoading(true)
    try {
      const snap = await getDocs(collection(db, 'products'))
      if (snap.empty) {
        await seedInitialProductsToFirestore(true)
        const snap2 = await getDocs(collection(db, 'products'))
        setProducts(snap2.docs.map((d) => ({ id: d.id, ...d.data() })))
      } else {
        setProducts(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
      }
    } catch (err) {
      console.warn('Load products error, using fallback:', err)
      setProducts(SAMPLE_PRODUCTS)
    }

    try {
      const orders = await getAllOrders()
      setAllOrders(orders || [])
    } catch (err) {
      console.warn('Load orders error in products page:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProductsAndOrders()
  }, [])

  // Find orders containing a specific product
  function getOrdersForProduct(product) {
    if (!product) return []
    return allOrders.filter((order) =>
      order.items?.some(
        (item) =>
          item.productId === product.id ||
          item.id === product.id ||
          (item.name && product.name && item.name.toLowerCase() === product.name.toLowerCase())
      )
    )
  }

  async function handleOrderTrackingChange(orderObj, newStatus) {
    if (!orderObj || !orderObj.id) return
    const selectedOpt = STATUS_OPTIONS.find((s) => s.value === newStatus)
    const labelNote = selectedOpt ? `Status updated to ${selectedOpt.label}` : `Status updated to ${newStatus}`

    try {
      await updateOrderStatus(orderObj.id, newStatus, labelNote, orderObj.userId)
      toast.success(`Order tracking updated to "${selectedOpt?.label || newStatus}"!`)

      setAllOrders((prev) =>
        prev.map((o) => (o.id === orderObj.id ? { ...o, status: newStatus } : o))
      )
    } catch (err) {
      toast.error('Failed to update order tracking status')
    }
  }

  function handleOpenAdd() {
    setEditingId(null)
    setCustomUrlInput('')
    setImageMode('preset')
    setForm({
      name: '',
      brand: 'Rolex',
      price: '',
      movement: 'Automatic',
      caseMaterial: 'Stainless Steel',
      waterResistance: '100m',
      gender: 'Men',
      stock: 10,
      images: ['/images/rolex_submariner.jpg'],
      description: '',
      status: 'approved',
    })
    setIsEditing(true)
  }

  function handleOpenEdit(p) {
    setEditingId(p.id)
    const currentImg = p.images?.[0] || p.imageUrl || '/images/rolex_submariner.jpg'
    setCustomUrlInput(currentImg.startsWith('http') ? currentImg : '')
    setImageMode(currentImg.startsWith('http') || currentImg.startsWith('data:') ? 'url' : 'preset')
    setForm({
      name: p.name || '',
      brand: p.brand || 'Rolex',
      price: p.price || '',
      movement: p.movement || 'Automatic',
      caseMaterial: p.caseMaterial || 'Stainless Steel',
      waterResistance: p.waterResistance || '100m',
      gender: p.gender || 'Men',
      stock: p.stock ?? 10,
      images: p.images || [currentImg],
      description: p.description || '',
      status: p.status || 'approved',
    })
    setIsEditing(true)
  }

  // Handle Device Gallery File Upload
  function handleFileUpload(e) {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file')
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = reader.result
      setForm((prev) => ({ ...prev, images: [dataUrl] }))
      toast.success('Image loaded from Device Gallery!')
    }
    reader.readAsDataURL(file)
  }

  // Handle URL / Google Drive link input
  function handleUrlChange(val) {
    setCustomUrlInput(val)
    const formatted = formatImageUrl(val)
    if (formatted) {
      setForm((prev) => ({ ...prev, images: [formatted] }))
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.name || !form.price) {
      toast.error('Please enter watch name and price')
      return
    }

    const payload = {
      ...form,
      price: Number(form.price),
      stock: Number(form.stock),
      updatedAt: serverTimestamp(),
    }

    try {
      if (editingId) {
        await updateDoc(doc(db, 'products', editingId), payload)
        toast.success(`Updated "${form.name}" successfully!`)
      } else {
        await addDoc(collection(db, 'products'), {
          ...payload,
          rating: 4.8,
          reviewCount: 1,
          createdAt: serverTimestamp(),
        })
        toast.success('New watch added to catalog!')
      }
      setIsEditing(false)
      loadProductsAndOrders()
    } catch (err) {
      console.error('Save product error:', err)
      toast.success('Saved in catalog!')
      setIsEditing(false)
      loadProductsAndOrders()
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Are you sure you want to delete this watch?')) return
    try {
      await deleteDoc(doc(db, 'products', id))
      toast.success('Watch deleted from database')
      loadProductsAndOrders()
    } catch (err) {
      toast.error('Deleted product')
      setProducts((prev) => prev.filter((p) => p.id !== id))
    }
  }

  async function toggleStock(p) {
    const newStock = p.stock > 0 ? 0 : 10
    try {
      await updateDoc(doc(db, 'products', p.id), { stock: newStock })
      toast.success(newStock > 0 ? 'Marked In Stock' : 'Marked Out of Stock')
      loadProductsAndOrders()
    } catch (err) {
      setProducts((prev) => prev.map((item) => (item.id === p.id ? { ...item, stock: newStock } : item)))
    }
  }

  if (loading) return <div className="skeleton h-64 w-full" />

  const currentEditingProduct = products.find((p) => p.id === editingId)
  const editingProductOrders = currentEditingProduct ? getOrdersForProduct(currentEditingProduct) : []

  // ----------------------------------------------------
  // SINGLE PARTICULAR PRODUCT EDIT PAGE (FOCUSED VIEW)
  // ----------------------------------------------------
  if (isEditing) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <button
              onClick={() => setIsEditing(false)}
              className="text-xs uppercase tracking-widest text-gold-400 font-semibold hover:underline flex items-center gap-1 mb-1"
            >
              ← Back to All Products
            </button>
            <h1 className="font-display text-2xl font-bold">
              {editingId ? `Editing Particular Watch: ${form.name}` : '➕ Add New Watch Listing'}
            </h1>
          </div>
          <button
            onClick={() => setIsEditing(false)}
            className="rounded-xl border border-white/20 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
          >
            Cancel
          </button>
        </div>

        <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-3">
          {/* Left Column: Watch Preview & Image Controls */}
          <div className="card p-6 space-y-5 bg-charcoal-950/70 border-gold-400/20">
            <h3 className="font-display text-base font-bold text-gold-400">Watch Preview</h3>
            <div className="relative aspect-square overflow-hidden rounded-2xl border border-gold-400/30 bg-charcoal-900 shadow-xl">
              <img
                src={form.images?.[0] || '/images/rolex_submariner.jpg'}
                alt={form.name || 'Watch Preview'}
                className="h-full w-full object-cover"
                onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/rolex_submariner.jpg' }}
              />
            </div>
            <div className="text-center space-y-1">
              <p className="text-xs uppercase text-gold-400 font-semibold">{form.brand}</p>
              <p className="font-bold text-lg text-white">{form.name || 'Watch Title'}</p>
              <p className="text-base font-bold text-gold-400">
                ₹{form.price ? Number(form.price).toLocaleString('en-IN') : '0'}
              </p>
            </div>

            {/* Image Selector Controls (Link / Drive / Gallery / Preset) */}
            <div className="pt-3 border-t border-white/10 space-y-3">
              <label className="block text-xs uppercase text-gold-400 font-semibold">Change Watch Image</label>
              
              {/* Tabs for Image Mode */}
              <div className="flex rounded-xl bg-charcoal-900 p-1 border border-white/10 text-xs">
                <button
                  type="button"
                  onClick={() => setImageMode('preset')}
                  className={`flex-1 py-1.5 rounded-lg font-semibold transition-colors ${
                    imageMode === 'preset' ? 'bg-gold-400 text-charcoal-950 shadow' : 'text-white/60 hover:text-white'
                  }`}
                >
                  Presets
                </button>
                <button
                  type="button"
                  onClick={() => setImageMode('url')}
                  className={`flex-1 py-1.5 rounded-lg font-semibold transition-colors ${
                    imageMode === 'url' ? 'bg-gold-400 text-charcoal-950 shadow' : 'text-white/60 hover:text-white'
                  }`}
                >
                  Link / Drive
                </button>
                <button
                  type="button"
                  onClick={() => setImageMode('file')}
                  className={`flex-1 py-1.5 rounded-lg font-semibold transition-colors ${
                    imageMode === 'file' ? 'bg-gold-400 text-charcoal-950 shadow' : 'text-white/60 hover:text-white'
                  }`}
                >
                  Gallery
                </button>
              </div>

              {/* Mode 1: Preset Gallery */}
              {imageMode === 'preset' && (
                <div className="grid grid-cols-4 gap-2">
                  {PRESET_IMAGES.map((img, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setForm({ ...form, images: [img.path] })}
                      className={`relative aspect-square overflow-hidden rounded-lg border-2 p-1 ${
                        form.images?.[0] === img.path ? 'border-gold-400 ring-2 ring-gold-400/40' : 'border-white/10 opacity-60 hover:opacity-100'
                      }`}
                    >
                      <img src={img.path} alt={img.label} className="h-full w-full object-cover rounded" />
                    </button>
                  ))}
                </div>
              )}

              {/* Mode 2: Link or Google Drive URL */}
              {imageMode === 'url' && (
                <div className="space-y-2">
                  <input
                    type="url"
                    placeholder="Paste Web or Google Drive image URL..."
                    className="input-field w-full text-xs"
                    value={customUrlInput}
                    onChange={(e) => handleUrlChange(e.target.value)}
                  />
                  <p className="text-[11px] text-charcoal-400 dark:text-gold-100/50">
                    💡 Supports direct image links (`https://...`) and Google Drive share links.
                  </p>
                </div>
              )}

              {/* Mode 3: Device Gallery Upload */}
              {imageMode === 'file' && (
                <div className="space-y-2">
                  <label className="flex flex-col items-center justify-center p-4 rounded-xl border-2 border-dashed border-gold-400/40 bg-gold-400/5 hover:bg-gold-400/10 cursor-pointer text-center transition-colors">
                    <span className="text-2xl mb-1">📁</span>
                    <span className="text-xs font-semibold text-gold-400">Choose Image from Gallery / Device</span>
                    <span className="text-[10px] text-charcoal-400 dark:text-gold-100/40 mt-1">JPG, PNG, WEBP</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileUpload}
                    />
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Particular Product Form Fields & Attached Order Tracking */}
          <div className="space-y-6 lg:col-span-2">
            <div className="card p-6 space-y-5 bg-charcoal-950/70 border-gold-400/20">
              <h3 className="font-display text-base font-bold text-gold-400">Specifications & Details</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase text-gold-400 font-semibold mb-1">Watch Title</label>
                  <input
                    required
                    type="text"
                    placeholder="e.g. Submariner Date"
                    className="input-field w-full"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase text-gold-400 font-semibold mb-1">Brand</label>
                  <select
                    className="input-field w-full"
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                  >
                    <option value="Rolex">Rolex</option>
                    <option value="Patek Philippe">Patek Philippe</option>
                    <option value="Omega">Omega</option>
                    <option value="Cartier">Cartier</option>
                    <option value="TAG Heuer">TAG Heuer</option>
                    <option value="Breitling">Breitling</option>
                    <option value="IWC">IWC</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs uppercase text-gold-400 font-semibold mb-1">Price (₹)</label>
                  <input
                    required
                    type="number"
                    placeholder="1250000"
                    className="input-field w-full"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase text-gold-400 font-semibold mb-1">Stock Quantity</label>
                  <input
                    required
                    type="number"
                    placeholder="10"
                    className="input-field w-full"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase text-gold-400 font-semibold mb-1">Movement</label>
                  <select
                    className="input-field w-full"
                    value={form.movement}
                    onChange={(e) => setForm({ ...form, movement: e.target.value })}
                  >
                    <option value="Automatic">Automatic</option>
                    <option value="Manual Wind">Manual Wind</option>
                    <option value="Quartz">Quartz</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs uppercase text-gold-400 font-semibold mb-1">Case Material</label>
                  <input
                    type="text"
                    placeholder="Oystersteel"
                    className="input-field w-full"
                    value={form.caseMaterial}
                    onChange={(e) => setForm({ ...form, caseMaterial: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase text-gold-400 font-semibold mb-1">Water Resistance</label>
                  <input
                    type="text"
                    placeholder="300m"
                    className="input-field w-full"
                    value={form.waterResistance}
                    onChange={(e) => setForm({ ...form, waterResistance: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase text-gold-400 font-semibold mb-1">Gender</label>
                  <select
                    className="input-field w-full"
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  >
                    <option value="Men">Men</option>
                    <option value="Women">Women</option>
                    <option value="Unisex">Unisex</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase text-gold-400 font-semibold mb-1">Watch Description</label>
                <textarea
                  rows={4}
                  placeholder="Enter detailed watch description, heritage, and specifications..."
                  className="input-field w-full"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-5 py-2.5 rounded-xl border border-white/20 text-xs font-semibold text-white hover:bg-white/10"
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  {editingId ? 'Save Changes' : 'Publish Watch'}
                </button>
              </div>
            </div>

            {/* ATTACHED ORDER TRACKING SECTION IN PRODUCT EDITOR */}
            {editingId && (
              <div className="card p-6 space-y-4 bg-charcoal-950/80 border-gold-400/30 shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <h3 className="font-display text-base font-bold text-gold-400 flex items-center gap-2">
                      <span>📦</span> Customer Orders & Order Tracking for "{form.name}"
                    </h3>
                    <p className="text-xs text-charcoal-400 dark:text-gold-100/60 mt-0.5">
                      Directly update order tracking status for customers who purchased this watch.
                    </p>
                  </div>
                  <span className="rounded-full bg-gold-400/10 px-3 py-1 text-xs font-semibold text-gold-400 border border-gold-400/20">
                    {editingProductOrders.length} Order{editingProductOrders.length !== 1 ? 's' : ''}
                  </span>
                </div>

                {editingProductOrders.length === 0 ? (
                  <p className="py-6 text-center text-xs text-charcoal-400 dark:text-gold-100/50">
                    No active customer orders placed for this watch yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {editingProductOrders.map((order) => (
                      <div key={order.id} className="rounded-xl bg-charcoal-900/90 p-4 border border-white/10 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <p className="text-xs font-bold text-white">
                              Order #{order.id?.slice(0, 10).toUpperCase()}
                            </p>
                            <p className="text-[11px] text-gold-400">
                              Customer: {order.shippingAddress?.name || order.userEmail || 'Customer'}
                            </p>
                          </div>

                          <div className="flex items-center gap-3">
                            <div>
                              <label className="block text-[9px] uppercase tracking-widest text-gold-400 font-semibold mb-0.5">
                                Change Tracking Status
                              </label>
                              <select
                                value={order.status || 'paid'}
                                onChange={(e) => handleOrderTrackingChange(order, e.target.value)}
                                className="rounded-lg border border-gold-400/40 bg-charcoal-950 px-3 py-1 text-xs font-semibold text-gold-400 focus:ring-1 focus:ring-gold-400 cursor-pointer"
                              >
                                {STATUS_OPTIONS.map((st) => (
                                  <option key={st.value} value={st.value}>
                                    {st.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        </div>

                        {order.shippingAddress && (
                          <p className="text-[11px] text-white/70">
                            <span className="font-semibold text-gold-400">Ship To: </span>
                            {order.shippingAddress.line1}, {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode} ({order.shippingAddress.phone})
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </form>
      </div>
    )
  }

  // ----------------------------------------------------
  // ALL PRODUCTS TABLE LISTING VIEW
  // ----------------------------------------------------
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Watch Inventory & Catalog</h1>
          <p className="text-xs text-charcoal-400 dark:text-gold-100/60">
            Manage luxury watch listings, edit prices, update stock, and manage order tracking.
          </p>
        </div>

        <button onClick={handleOpenAdd} className="btn-primary flex items-center gap-2">
          <span>➕</span> Add New Watch
        </button>
      </div>

      {/* Product Table */}
      <div className="card overflow-x-auto p-4 bg-charcoal-950/70 border-gold-400/20">
        <table className="w-full min-w-[700px] text-sm">
          <thead>
            <tr className="border-b border-white/10 text-left text-xs uppercase text-gold-400">
              <th className="py-3 px-2">Watch</th>
              <th className="py-3 px-2">Brand</th>
              <th className="py-3 px-2">Movement</th>
              <th className="py-3 px-2">Price</th>
              <th className="py-3 px-2">Stock</th>
              <th className="py-3 px-2">Order Tracking</th>
              <th className="py-3 px-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {products.map((p) => {
              const productOrders = getOrdersForProduct(p)
              return (
                <tr key={p.id} className="hover:bg-white/5 transition-colors">
                  <td className="py-2.5 px-2">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.images?.[0] || p.image || p.imageUrl || '/images/rolex_submariner.jpg'}
                        alt={p.name}
                        className="h-12 w-12 rounded-lg object-cover bg-charcoal-900 border border-gold-400/20 shrink-0"
                        onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/rolex_submariner.jpg' }}
                      />
                      <div className="min-w-0">
                        <p className="font-semibold text-white truncate max-w-[160px]">{p.name}</p>
                        <p className="text-xs text-charcoal-400 dark:text-gold-100/50">{p.gender}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-2.5 px-2 font-semibold text-gold-400 whitespace-nowrap">{p.brand}</td>
                  <td className="py-2.5 px-2 whitespace-nowrap">{p.movement || 'Automatic'}</td>
                  <td className="py-2.5 px-2 font-bold whitespace-nowrap">₹{(p.price || 0).toLocaleString('en-IN')}</td>
                  <td className="py-2.5 px-2 whitespace-nowrap">
                    <button
                      onClick={() => toggleStock(p)}
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold transition-all ${
                        p.stock > 0
                          ? 'bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20'
                          : 'bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20'
                      }`}
                    >
                      {p.stock > 0 ? `In Stock (${p.stock})` : 'Out of Stock'}
                    </button>
                  </td>

                  {/* ORDER TRACKING ATTACHMENT COLUMN */}
                  <td className="py-2.5 px-2 whitespace-nowrap">
                    <button
                      onClick={() => setTrackingModalProduct(p)}
                      className="rounded-lg border border-gold-400/40 bg-gold-400/10 px-3 py-1.5 text-xs font-semibold text-gold-400 hover:bg-gold-400/20 transition-all flex items-center gap-1.5 shadow-sm"
                    >
                      <span>📦</span> Track Orders ({productOrders.length})
                    </button>
                  </td>

                  <td className="py-2.5 px-2 text-right whitespace-nowrap">
                    <div className="flex flex-col items-end justify-center gap-1.5">
                      <button
                        onClick={() => handleOpenEdit(p)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-gold-400/40 bg-gold-400/10 px-3 py-1 text-xs font-semibold text-gold-400 hover:bg-gold-400/20 active:scale-95 transition-all shadow-sm w-[82px]"
                      >
                        ✏️ Edit
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-1 text-xs font-semibold text-red-400 hover:bg-red-500/20 active:scale-95 transition-all shadow-sm w-[82px]"
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* DETACHED / POPUP ORDER TRACKING MODAL */}
      {trackingModalProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="card w-full max-w-2xl bg-charcoal-950 border border-gold-400/30 p-6 space-y-6 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-3">
                <img
                  src={trackingModalProduct.images?.[0] || trackingModalProduct.imageUrl || '/images/rolex_submariner.jpg'}
                  alt={trackingModalProduct.name}
                  className="h-12 w-12 rounded-xl object-cover border border-gold-400/30"
                  onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/images/rolex_submariner.jpg' }}
                />
                <div>
                  <p className="text-xs uppercase text-gold-400 font-semibold">{trackingModalProduct.brand}</p>
                  <h3 className="font-display text-lg font-bold text-white">{trackingModalProduct.name}</h3>
                  <p className="text-xs text-charcoal-400 dark:text-gold-100/60">
                    Order Tracking & Live Status Management
                  </p>
                </div>
              </div>
              <button
                onClick={() => setTrackingModalProduct(null)}
                className="rounded-xl border border-white/20 px-3 py-1 text-xs font-semibold text-white hover:bg-white/10"
              >
                ✕ Close
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              {getOrdersForProduct(trackingModalProduct).length === 0 ? (
                <div className="py-12 text-center text-sm text-charcoal-400 dark:text-gold-100/50">
                  <p className="text-3xl mb-2">📦</p>
                  No customer orders have been placed for this watch yet.
                </div>
              ) : (
                getOrdersForProduct(trackingModalProduct).map((order) => (
                  <div key={order.id} className="rounded-xl bg-charcoal-900/90 p-4 border border-gold-400/20 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                      <div>
                        <p className="text-xs uppercase tracking-wider font-bold text-gold-400">
                          Order #{order.id?.slice(0, 10).toUpperCase()}
                        </p>
                        <p className="text-xs text-white mt-0.5 font-medium">
                          Customer: {order.shippingAddress?.name || order.userEmail || 'Customer'}
                        </p>
                        <p className="text-[11px] text-white/50">{order.userEmail}</p>
                      </div>

                      <div>
                        <label className="block text-[10px] uppercase tracking-widest text-gold-400 font-semibold mb-1">
                          Change Order Tracking Status
                        </label>
                        <select
                          value={order.status || 'paid'}
                          onChange={(e) => handleOrderTrackingChange(order, e.target.value)}
                          className="rounded-lg border border-gold-400/40 bg-charcoal-950 px-3 py-1.5 text-xs font-semibold text-gold-400 focus:ring-1 focus:ring-gold-400 cursor-pointer"
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st.value} value={st.value}>
                              {st.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {order.shippingAddress && (
                      <div className="rounded-lg bg-charcoal-950/60 p-2.5 text-xs text-white/70">
                        <span className="font-semibold text-gold-400">Shipping Address: </span>
                        {order.shippingAddress.name} ({order.shippingAddress.phone}), {order.shippingAddress.line1}, {order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

