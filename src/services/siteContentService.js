import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '../firebase/config'
import toast from 'react-hot-toast'

export const STORAGE_KEY = 'chronohub_site_content'

export const DEFAULT_SITE_CONTENT = {
  branding: {
    siteName: 'ChronoHub',
    highlightWord: 'Hub',
    tagline: "Curated timepieces from the world's most storied maisons, authenticated and delivered with care.",
  },
  hero: {
    badge: '✦ Authenticated Luxury Timepieces',
    title: 'Time, worn beautifully.',
    titleHighlight: 'worn',
    subtitle: 'Step into ChronoHub — the premier marketplace for verified luxury watches. Explore vintage Rolex Submariners, grand Patek Philippe complications, and modern Audemars Piguet Royal Oaks.',
    imageUrl: '/images/hero_watch.jpg',
    watchName: 'Audemars Piguet',
    watchModel: 'Royal Oak Chronograph 41mm',
    watchBadge: 'Verified Authentic',
    primaryCtaText: 'Explore Collection →',
    primaryCtaLink: '/watches',
    secondaryCtaText: 'Browse Arrivals',
    secondaryCtaLink: '#featured',
  },
  trustBar: {
    items: [
      '✦ 100% Certified Authentic',
      '✦ Fully Insured Worldwide Express',
      '✦ 2-Year Mechanical Warranty',
      '✦ Escrow Secured Checkout',
    ],
  },
  featured: {
    badge: 'Authenticated Catalog',
    title: 'New Arrivals & Featured Timepieces',
    subtitle: 'Explore our latest authenticated luxury additions',
  },
  brandsSection: {
    badge: 'Storied Horology Maisons',
    title: 'World-Renowned Watchmakers',
  },
  promoCta: {
    title: 'Ready to find your timepiece?',
    subtitle: 'Browse our full authenticated catalog, explore specifications, and acquire your favorite luxury timepieces with full authenticity guarantee.',
    buttonText: 'Explore Full Collection →',
    buttonLink: '/watches',
  },
  navbar: {
    searchPlaceholder: 'Search Rolex, Omega, Cartier…',
    homeLabel: 'Home',
    watchesLabel: 'Watches',
    dashboardLabel: 'Dashboard',
  },
  footer: {
    col1Title: 'Shop',
    col1Links: ['New Arrivals', 'Best Sellers', 'Limited Editions'],
    col2Title: 'Support',
    col2Links: ['Track Order', 'Returns', 'Contact Us'],
    copyrightText: 'Website Developed by JAYDIP.',
  },
  customSection: {
    enabled: true,
    badge: '✦ Collector\'s Private Reserve',
    title: 'The Vault Edition',
    subtitle: 'Explore rare horological masterpieces, unpolished vintage grails, and numbered limited editions curated directly from private collections worldwide.',
    imageUrl: '/images/patek_nautilus.jpg',
    buttonText: 'Discover Vault Collection →',
    buttonLink: '/watches?q=Patek',
  },
}

export const PHOTO_PRESETS = [
  { id: 'hero_watch', name: 'Audemars Piguet Royal Oak', url: '/images/hero_watch.jpg' },
  { id: 'rolex_submariner', name: 'Rolex Submariner Date', url: '/images/rolex_submariner.jpg' },
  { id: 'patek_nautilus', name: 'Patek Philippe Nautilus', url: '/images/patek_nautilus.jpg' },
  { id: 'omega_speedmaster', name: 'Omega Speedmaster Moonwatch', url: '/images/omega_speedmaster.jpg' },
  { id: 'cartier_santos', name: 'Santos de Cartier', url: '/images/cartier_santos.jpg' },
  { id: 'tag_heuer', name: 'TAG Heuer Carrera', url: '/images/tag_heuer_carrera.jpg' },
  { id: 'breitling', name: 'Breitling Navitimer', url: '/images/breitling_navitimer.jpg' },
  { id: 'iwc', name: 'IWC Portugieser', url: '/images/iwc_portugieser.jpg' },
]

export async function getSiteContent() {
  try {
    const snap = await getDoc(doc(db, 'site_settings', 'content'))
    if (snap.exists()) {
      const data = snap.data()
      const merged = { ...DEFAULT_SITE_CONTENT, ...data }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(merged))
      return merged
    }
  } catch (err) {
    console.warn('Firestore getSiteContent failed, checking localStorage fallback', err)
  }

  const cached = localStorage.getItem(STORAGE_KEY)
  if (cached) {
    try {
      return { ...DEFAULT_SITE_CONTENT, ...JSON.parse(cached) }
    } catch (e) {
      console.error('Error parsing cached site content:', e)
    }
  }

  return DEFAULT_SITE_CONTENT
}

export async function updateSiteContent(newContent) {
  const merged = { ...DEFAULT_SITE_CONTENT, ...newContent }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(merged))

  try {
    await setDoc(doc(db, 'site_settings', 'content'), merged, { merge: true })
  } catch (err) {
    console.warn('Firestore write site_settings failed (using localStorage persistence):', err)
  }

  window.dispatchEvent(new CustomEvent('chronohub:siteContentUpdated', { detail: merged }))
  return merged
}

export async function resetSiteContent() {
  localStorage.removeItem(STORAGE_KEY)
  try {
    await setDoc(doc(db, 'site_settings', 'content'), DEFAULT_SITE_CONTENT)
  } catch (err) {
    console.warn('Firestore reset site_settings failed:', err)
  }
  window.dispatchEvent(new CustomEvent('chronohub:siteContentUpdated', { detail: DEFAULT_SITE_CONTENT }))
  return DEFAULT_SITE_CONTENT
}
