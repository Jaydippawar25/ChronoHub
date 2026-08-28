import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  doc, collection, onSnapshot, setDoc, deleteDoc, updateDoc, getDocs,
} from 'firebase/firestore'
import { db } from '../firebase/config'
import { useAuth } from './AuthContext'
import toast from 'react-hot-toast'

const CartContext = createContext()

export function CartProvider({ children }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [cart, setCart] = useState([])
  const [wishlist, setWishlist] = useState([])

  useEffect(() => {
    if (!user) { setCart([]); setWishlist([]); return }
    const cartUnsub = onSnapshot(collection(db, 'cart', user.uid, 'items'), (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      setCart(items)
    }, (err) => console.warn('Cart snapshot error:', err))

    const wishUnsub = onSnapshot(collection(db, 'wishlist', user.uid, 'items'), (snap) => {
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      setWishlist(items)
    }, (err) => console.warn('Wishlist snapshot error:', err))

    return () => { cartUnsub(); wishUnsub() }
  }, [user])

  const addToCart = useCallback(async (product, qty = 1) => {
    if (!user) {
      toast.error('Please sign in to add items to cart')
      navigate('/login')
      return
    }

    const newItem = {
      id: product.id,
      productId: product.id,
      name: product.name,
      brand: product.brand,
      price: Number(product.price),
      images: product.images || [product.image || '/images/rolex_submariner.jpg'],
      image: product.images?.[0] || product.image || '/images/rolex_submariner.jpg',
      qty,
      sellerId: product.sellerId || 'demo-seller-1',
      addedAt: Date.now(),
    }

    setCart((prev) => {
      const idx = prev.findIndex((i) => (i.productId || i.id) === product.id)
      if (idx >= 0) {
        const updated = [...prev]
        updated[idx] = { ...updated[idx], qty: updated[idx].qty + qty }
        return updated
      }
      return [...prev, newItem]
    })

    try {
      const ref = doc(db, 'cart', user.uid, 'items', product.id)
      await setDoc(ref, newItem, { merge: true })
    } catch (err) {
      console.warn('Firestore cart update fallback:', err)
    }
    toast.success(`${product.name} added to cart!`)
    navigate('/cart')
  }, [user, navigate])

  const updateQty = useCallback(async (productId, qty) => {
    if (!user) return
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => (i.productId || i.id) !== productId))
      try { await deleteDoc(doc(db, 'cart', user.uid, 'items', productId)) } catch (err) {}
      return
    }
    setCart((prev) => prev.map((i) => ((i.productId || i.id) === productId ? { ...i, qty } : i)))
    try {
      await updateDoc(doc(db, 'cart', user.uid, 'items', productId), { qty })
    } catch (err) {}
  }, [user])

  const removeFromCart = useCallback(async (productId) => {
    if (!user) return
    setCart((prev) => prev.filter((i) => (i.productId || i.id) !== productId))
    try {
      await deleteDoc(doc(db, 'cart', user.uid, 'items', productId))
    } catch (err) {}
  }, [user])

  const clearCart = useCallback(async () => {
    setCart([])
    if (!user) return
    try {
      const snap = await getDocs(collection(db, 'cart', user.uid, 'items'))
      await Promise.all(snap.docs.map((d) => deleteDoc(d.ref)))
    } catch (err) {
      console.warn('Clear cart error:', err)
    }
  }, [user])

  const toggleWishlist = useCallback(async (product) => {
    if (!user) {
      toast.error('Please sign in to save favorites')
      navigate('/login')
      return
    }
    const exists = wishlist.some((w) => w.id === product.id)
    const ref = doc(db, 'wishlist', user.uid, 'items', product.id)
    if (exists) { await deleteDoc(ref); toast('Removed from wishlist') }
    else {
      await setDoc(ref, {
        productId: product.id, name: product.name, brand: product.brand,
        price: product.price, image: product.images?.[0] || '', addedAt: Date.now(),
      })
      toast.success('Added to wishlist')
    }
  }, [user, wishlist, navigate])

  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.qty, 0)
  const cartCount = cart.reduce((sum, i) => sum + i.qty, 0)

  const value = {
    cart, wishlist, cartTotal, cartCount,
    addToCart, updateQty, removeFromCart, clearCart, toggleWishlist,
  }
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export const useCart = () => useContext(CartContext)
