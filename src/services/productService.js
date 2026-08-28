import {
  collection, doc, addDoc, setDoc, updateDoc, deleteDoc, getDoc, getDocs,
  query, where, orderBy, limit as fsLimit, startAfter, serverTimestamp,
} from 'firebase/firestore'
import { db } from '../firebase/config'
import toast from 'react-hot-toast'

const PRODUCTS = 'products'

export async function createProduct(sellerId, data) {
  return addDoc(collection(db, PRODUCTS), {
    ...data,
    sellerId,
    status: 'pending', // pending | approved | rejected — admin moderation gate
    rating: 0,
    reviewCount: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  })
}

export async function updateProduct(id, data) {
  return updateDoc(doc(db, PRODUCTS, id), { ...data, updatedAt: serverTimestamp() })
}

export async function deleteProduct(id) {
  return deleteDoc(doc(db, PRODUCTS, id))
}

export const SAMPLE_PRODUCTS = [
  {
    id: 'rolex-submariner-126610ln',
    name: 'Submariner Date 41mm',
    brand: 'Rolex',
    price: 12500,
    rating: 4.9,
    reviewCount: 38,
    stock: 3,
    movement: 'Automatic',
    caseMaterial: 'Oystersteel',
    waterResistance: '300m',
    gender: 'Men',
    description: 'The archetype of the modern diver watch. Crafted in Oystersteel with a black Cerachrom bezel and luminescent Chromalight display.',
    images: ['/images/rolex_submariner.jpg', '/images/hero_watch.jpg'],
    imageUrl: '/images/rolex_submariner.jpg',
    status: 'approved',
    createdAt: new Date('2026-01-15')
  },
  {
    id: 'patek-nautilus-5711',
    name: 'Nautilus Rose Gold 5711/1R',
    brand: 'Patek Philippe',
    price: 9800,
    rating: 5.0,
    reviewCount: 19,
    stock: 1,
    movement: 'Automatic',
    caseMaterial: 'Rose Gold',
    waterResistance: '120m',
    gender: 'Unisex',
    description: 'An iconic luxury sports watch featuring an elegant octagonal bezel and a warm brown gradient dial with gold applied hour markers.',
    images: ['/images/patek_nautilus.jpg'],
    imageUrl: '/images/patek_nautilus.jpg',
    status: 'approved',
    createdAt: new Date('2026-02-01')
  },
  {
    id: 'audemars-royaloak-26331st',
    name: 'Royal Oak Chronograph 41mm',
    brand: 'Audemars Piguet',
    price: 6200,
    rating: 4.8,
    reviewCount: 27,
    stock: 2,
    movement: 'Automatic',
    caseMaterial: 'Stainless Steel',
    waterResistance: '50m',
    gender: 'Men',
    description: 'Signature octagonal bezel with hexagonal screws, featuring the legendary Grande Tapisserie dial pattern in dark navy blue.',
    images: ['/images/hero_watch.jpg', '/images/rolex_submariner.jpg'],
    imageUrl: '/images/hero_watch.jpg',
    status: 'approved',
    createdAt: new Date('2026-02-10')
  },
  {
    id: 'omega-speedmaster-moonwatch',
    name: 'Speedmaster Professional Moonwatch',
    brand: 'Omega',
    price: 6800,
    rating: 4.9,
    reviewCount: 54,
    stock: 5,
    movement: 'Manual',
    caseMaterial: 'Stainless Steel',
    waterResistance: '50m',
    gender: 'Men',
    description: 'The famous chronograph tested by NASA for lunar missions. Features the manual-wind Master Chronometer Co-Axial Calibre 3861.',
    images: ['/images/omega_speedmaster.jpg'],
    imageUrl: '/images/omega_speedmaster.jpg',
    status: 'approved',
    createdAt: new Date('2026-01-20')
  },
  {
    id: 'cartier-santos-large',
    name: 'Santos de Cartier Large Model',
    brand: 'Cartier',
    price: 7400,
    rating: 4.7,
    reviewCount: 31,
    stock: 4,
    movement: 'Automatic',
    caseMaterial: 'Steel & Gold',
    waterResistance: '100m',
    gender: 'Unisex',
    description: 'Created in 1904 for aviator Alberto Santos-Dumont. Geometric dial shape, exposed screws, and QuickSwitch interchangeable bracelet.',
    images: ['/images/cartier_santos.jpg'],
    imageUrl: '/images/cartier_santos.jpg',
    status: 'approved',
    createdAt: new Date('2026-02-05')
  },
  {
    id: 'tag-heuer-carrera-chronograph',
    name: 'Carrera Chronograph 42mm',
    brand: 'TAG Heuer',
    price: 5200,
    rating: 4.6,
    reviewCount: 22,
    stock: 6,
    movement: 'Automatic',
    caseMaterial: 'Stainless Steel',
    waterResistance: '100m',
    gender: 'Men',
    description: 'Motorsport-inspired luxury chronograph with Calibre Heuer 02 automatic movement, blue sunray dial and sapphire crystal caseback.',
    images: ['/images/tag_heuer_carrera.jpg'],
    imageUrl: '/images/tag_heuer_carrera.jpg',
    status: 'approved',
    createdAt: new Date('2026-01-28')
  },
  {
    id: 'breitling-navitimer-b01',
    name: 'Navitimer B01 Chronograph 43',
    brand: 'Breitling',
    price: 8100,
    rating: 4.8,
    reviewCount: 16,
    stock: 2,
    movement: 'Automatic',
    caseMaterial: 'Stainless Steel',
    waterResistance: '30m',
    gender: 'Men',
    description: 'The ultimate pilot timepiece featuring Breitling’s signature circular slide rule bezel and manufacture Calibre 01 chronograph.',
    images: ['/images/breitling_navitimer.jpg'],
    imageUrl: '/images/breitling_navitimer.jpg',
    status: 'approved',
    createdAt: new Date('2026-02-12')
  },
  {
    id: 'iwc-portugieser-chronograph',
    name: 'Portugieser Chronograph 41mm',
    brand: 'IWC',
    price: 7900,
    rating: 4.8,
    reviewCount: 29,
    stock: 3,
    movement: 'Automatic',
    caseMaterial: 'Stainless Steel',
    waterResistance: '30m',
    gender: 'Men',
    description: 'Timeless dress chronograph featuring applied Arabic numerals, feuille hands, and IWC-manufactured 69355 calibre movement.',
    images: ['/images/iwc_portugieser.jpg'],
    imageUrl: '/images/iwc_portugieser.jpg',
    status: 'approved',
    createdAt: new Date('2026-02-08')
  }
]

export async function getProduct(id) {
  try {
    const snap = await getDoc(doc(db, PRODUCTS, id))
    if (snap.exists()) return { id: snap.id, ...snap.data() }
  } catch (err) {
    console.warn('Firestore getProduct failed, using sample product', err)
  }
  return SAMPLE_PRODUCTS.find((p) => p.id === id) || SAMPLE_PRODUCTS[0]
}

export async function getProductsBySeller(sellerId) {
  try {
    const q = query(collection(db, PRODUCTS), where('sellerId', '==', sellerId), orderBy('createdAt', 'desc'))
    const snap = await getDocs(q)
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  } catch (err) {
    return []
  }
}

export async function getPendingProducts() {
  try {
    const q = query(collection(db, PRODUCTS), where('status', '==', 'pending'))
    const snap = await getDocs(q)
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  } catch (err) {
    return []
  }
}

export async function seedInitialProductsToFirestore(force = false) {
  try {
    const snap = await getDocs(collection(db, PRODUCTS))
    if (snap.empty || force) {
      let count = 0
      for (const p of SAMPLE_PRODUCTS) {
        const { id, ...data } = p
        await setDoc(doc(db, PRODUCTS, id), {
          ...data,
          sellerId: 'demo-seller-1',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
        count++
      }
      toast.success(`Successfully stored ${count} watches in Cloud Firestore!`)
      return true
    }
  } catch (err) {
    console.error('Firestore Database write error:', err)
    if (err.code === 'permission-denied') {
      toast.error('Firestore Permission Denied! Update Rules in Firebase Console to allow read/write.')
    } else {
      toast.error(`Firestore Database Error: ${err.message}`)
    }
    return false
  }
}

export async function getProducts({
  brand, minPrice, maxPrice, movement, gender, sortBy = 'createdAt', pageSize = 24, cursor,
} = {}) {
  let items = []
  let lastDoc = null

  try {
    const clauses = [where('status', '==', 'approved')]
    if (brand) clauses.push(where('brand', '==', brand))
    if (movement) clauses.push(where('movement', '==', movement))
    if (gender) clauses.push(where('gender', '==', gender))

    let snap
    try {
      let q = query(collection(db, PRODUCTS), ...clauses, orderBy(sortBy, sortBy === 'price' ? 'asc' : 'desc'), fsLimit(pageSize))
      if (cursor) q = query(collection(db, PRODUCTS), ...clauses, orderBy(sortBy), startAfter(cursor), fsLimit(pageSize))
      snap = await getDocs(q)
    } catch (indexErr) {
      let fallbackQ = query(collection(db, PRODUCTS), ...clauses)
      snap = await getDocs(fallbackQ)
    }

    // If Firestore is empty, auto-seed products to Firestore database!
    if (snap.empty && !brand && !movement && !gender) {
      await seedInitialProductsToFirestore()
      try {
        let q = query(collection(db, PRODUCTS), ...clauses, orderBy(sortBy, sortBy === 'price' ? 'asc' : 'desc'), fsLimit(pageSize))
        snap = await getDocs(q)
      } catch (e) {
        let fallbackQ = query(collection(db, PRODUCTS), ...clauses)
        snap = await getDocs(fallbackQ)
      }
    }

    items = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
    lastDoc = snap.docs[snap.docs.length - 1] || null
  } catch (err) {
    // Fallback to sample catalog if Firestore is offline or uninitialized
  }

  if (!items || items.length === 0) {
    items = [...SAMPLE_PRODUCTS]
    if (brand) items = items.filter((p) => p.brand === brand)
    if (movement) items = items.filter((p) => p.movement === movement)
    if (gender) items = items.filter((p) => p.gender === gender)
  }

  if (minPrice) items = items.filter((p) => p.price >= minPrice)
  if (maxPrice) items = items.filter((p) => p.price <= maxPrice)

  return { items, lastDoc }
}

export function recommendWatches(allProducts, signals) {
  const { likedBrands = [], likedMovements = [], avgPrice = 0, excludeIds = [] } = signals
  const source = (allProducts && allProducts.length > 0) ? allProducts : SAMPLE_PRODUCTS
  return source
    .filter((p) => !excludeIds.includes(p.id))
    .map((p) => {
      let score = 0
      if (likedBrands.includes(p.brand)) score += 3
      if (likedMovements.includes(p.movement)) score += 2
      if (avgPrice > 0) {
        const priceDelta = Math.abs(p.price - avgPrice) / avgPrice
        score += Math.max(0, 2 - priceDelta * 2)
      }
      score += (p.rating || 0) * 0.5
      return { ...p, _score: score }
    })
    .sort((a, b) => b._score - a._score)
    .slice(0, 12)
}
