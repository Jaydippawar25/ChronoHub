import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts, recommendWatches } from '../../services/productService'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { useSiteContent } from '../../context/SiteContentContext'
import ProductCard from '../../components/product/ProductCard'

const HERO_SLIDES = [
  {
    image: '/images/hero_watch.jpg',
    watchName: 'Audemars Piguet',
    watchModel: 'Royal Oak Chronograph 41mm',
    badge: 'Verified Authentic',
  },
  {
    image: '/images/rolex_submariner.jpg',
    watchName: 'Rolex',
    watchModel: 'Submariner Date 41mm',
    badge: 'Private Reserve',
  },
  {
    image: '/images/patek_nautilus.jpg',
    watchName: 'Patek Philippe',
    watchModel: 'Nautilus Rose Gold 5711',
    badge: 'Grand Complication',
  },
  {
    image: '/images/omega_speedmaster.jpg',
    watchName: 'Omega',
    watchModel: 'Speedmaster Moonwatch Pro',
    badge: 'Certified Master',
  },
]

export default function Home() {
  const { user } = useAuth()
  const { wishlist } = useCart()
  const { siteContent } = useSiteContent()
  const [featured, setFeatured] = useState([])
  const [recommended, setRecommended] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentSlide, setCurrentSlide] = useState(0)

  const hero = siteContent.hero
  const trustBar = siteContent.trustBar
  const featuredCopy = siteContent.featured
  const brandsCopy = siteContent.brandsSection
  const promoCta = siteContent.promoCta

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % HERO_SLIDES.length)
    }, 3500)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    (async () => {
      const { items } = await getProducts({ sortBy: 'createdAt', pageSize: 24 })
      setFeatured(items)
      if (user) {
        const likedBrands = wishlist.map((w) => w.brand)
        const avgPrice = wishlist.length ? wishlist.reduce((s, w) => s + w.price, 0) / wishlist.length : 0
        setRecommended(recommendWatches(items, { likedBrands, avgPrice, excludeIds: wishlist.map((w) => w.id) }).slice(0, 8))
      }
      setLoading(false)
    })()
  }, [user, wishlist.length])

  return (
    <div className="min-h-screen bg-[#FAF8F5] dark:bg-charcoal-950 text-charcoal-900 dark:text-gold-50">
      {/* Universal Full Width Hero Background Section */}
      <section className="relative overflow-hidden bg-charcoal-950 text-gold-50 border-b border-gold-400/10 min-h-[500px] sm:min-h-[580px] md:min-h-[640px] flex items-center">
        {/* Full-width Animated Background Watch Images */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          {HERO_SLIDES.map((slide, idx) => (
            <div
              key={idx}
              className={`absolute inset-0 transition-all duration-1000 ease-in-out ${
                idx === currentSlide ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
              }`}
            >
              <img
                src={hero.imageUrl && idx === 0 ? hero.imageUrl : slide.image}
                alt={slide.watchModel}
                className="h-full w-full object-cover object-center transform transition-transform duration-1000"
                onError={(e) => {
                  e.currentTarget.onerror = null
                  e.currentTarget.src = '/images/rolex_submariner.jpg'
                }}
              />
              {/* Responsive Gradient Masks: Vertical on Mobile, Horizontal on Desktop */}
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950 via-charcoal-950/70 to-charcoal-950/40 md:hidden" />
              <div className="hidden md:block absolute inset-0 bg-gradient-to-r from-charcoal-950 via-charcoal-950/75 to-transparent" />
              <div className="hidden md:block absolute inset-0 bg-gradient-to-t from-charcoal-950/80 via-transparent to-charcoal-950/30" />
            </div>
          ))}
        </div>

        {/* Content Layer */}
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-20 md:py-28 w-full flex flex-col justify-between min-h-[500px] sm:min-h-[580px] md:min-h-[640px]">
          {/* Top/Left Section: Title & CTAs */}
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-3.5 py-1 text-[10px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.25em] text-gold-400 font-medium backdrop-blur-md">
              {hero.badge}
            </div>
            <h1 className="mt-4 sm:mt-6 font-display text-3xl sm:text-5xl md:text-6xl font-bold leading-tight text-gold-50 drop-shadow-lg">
              {hero.title}
            </h1>
            <p className="hidden sm:block mt-3 sm:mt-6 max-w-lg text-xs sm:text-base text-gold-100/90 leading-relaxed font-medium drop-shadow-md">
              {hero.subtitle}
            </p>
            <div className="mt-6 sm:mt-10 flex flex-wrap items-center gap-3 sm:gap-4">
              <Link to={hero.primaryCtaLink || '/watches'} className="btn-primary !bg-gold-400 !text-charcoal-950 hover:!bg-gold-300 shadow-luxe text-xs sm:text-sm font-semibold !px-6 sm:!px-8 !py-3 sm:!py-3.5">
                {hero.primaryCtaText}
              </Link>
              <a href={hero.secondaryCtaLink || '#featured'} className="btn-outline !border-gold-400/30 !text-gold-100 hover:!bg-gold-400/10 text-xs sm:text-sm !px-5 sm:!px-7 !py-3 sm:!py-3.5 backdrop-blur-md">
                {hero.secondaryCtaText}
              </a>
            </div>
          </div>

          {/* Bottom Right: Timepiece Info & Slide Controls Pill */}
          <div className="mt-8 md:mt-0 flex justify-end w-full">
            <div className="w-full sm:w-auto rounded-2xl border border-gold-400/30 bg-charcoal-950/80 p-4 sm:p-5 backdrop-blur-md shadow-2xl space-y-3 sm:min-w-[340px]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-display font-bold text-sm sm:text-lg text-gold-200">{HERO_SLIDES[currentSlide].watchName}</p>
                  <p className="text-[11px] sm:text-xs text-gold-400/90 font-medium">{HERO_SLIDES[currentSlide].watchModel}</p>
                </div>
                <span className="rounded-full bg-gold-400/20 px-2.5 sm:px-3.5 py-1 text-gold-300 border border-gold-400/40 backdrop-blur-md text-[10px] sm:text-[11px] font-bold tracking-wider uppercase shadow-md whitespace-nowrap">
                  {HERO_SLIDES[currentSlide].badge}
                </span>
              </div>

              {/* Slide Indicator Dots */}
              <div className="flex items-center justify-between pt-2.5 border-t border-gold-400/20">
                <span className="text-[10px] sm:text-[11px] text-gold-100/60 font-semibold tracking-wider">0{currentSlide + 1} / 0{HERO_SLIDES.length}</span>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  {HERO_SLIDES.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentSlide(idx)}
                      className={`h-1.5 sm:h-2 rounded-full transition-all duration-300 ${
                        idx === currentSlide ? 'w-6 sm:w-8 bg-gold-400' : 'w-1.5 sm:w-2 bg-gold-100/30 hover:bg-gold-100/60'
                      }`}
                      aria-label={`Go to slide ${idx + 1}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Guarantee & Trust Bar */}
      <section className="border-b border-charcoal-900/10 dark:border-gold-100/10 bg-charcoal-900/90 text-gold-400 py-5 sm:py-6 backdrop-blur-sm shadow-inner">
        <div className="mx-auto grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-6 max-w-7xl px-4 sm:px-6 text-[10px] sm:text-xs uppercase tracking-wider font-bold text-center">
          {trustBar.items.map((item, idx) => (
            <div key={idx} className="flex items-center justify-center gap-1.5 sm:gap-2.5 text-center">
              {item}
            </div>
          ))}
        </div>
      </section>

      {/* Personalized Recommendations for Logged In Users */}
      {user && recommended.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16 border-b border-charcoal-900/10 dark:border-gold-100/10">
          <p className="text-xs uppercase tracking-widest text-gold-600 dark:text-gold-400 font-bold">Tailored Selections</p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-charcoal-900 dark:text-gold-50">Picked For You</h2>
          <p className="mt-1 text-xs sm:text-sm text-charcoal-600 dark:text-gold-100/60 font-medium">Based on your wishlist and luxury watch preferences</p>
          <div className="mt-6 sm:mt-8 grid grid-cols-2 gap-3 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {recommended.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      {/* Featured New Arrivals Section */}
      <section id="featured" className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-gold-600 dark:text-gold-400 font-bold">{featuredCopy.badge}</p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-charcoal-900 dark:text-gold-50">{featuredCopy.title}</h2>
            <p className="mt-1 text-xs sm:text-sm text-charcoal-600 dark:text-gold-100/60 font-medium">{featuredCopy.subtitle}</p>
          </div>
          <Link to="/watches" className="text-xs sm:text-sm font-bold text-gold-600 dark:text-gold-400 hover:text-gold-500">
            View All Watches →
          </Link>
        </div>

        <div className="mt-8 sm:mt-10 grid grid-cols-2 gap-3 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="skeleton aspect-square" />)
            : featured.slice(0, 8).map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      </section>

      {/* Storied Horology Maisons */}
      <section className="border-t border-b border-charcoal-900/10 dark:border-gold-100/10 bg-[#F3ECE1] dark:bg-charcoal-900/30 py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 text-center">
          <p className="text-xs uppercase tracking-[0.25em] text-gold-600 dark:text-gold-400 font-bold">{brandsCopy.badge}</p>
          <h2 className="mt-2 font-display text-xl sm:text-2xl font-bold text-charcoal-900 dark:text-gold-50">{brandsCopy.title}</h2>
          <div className="mt-8 sm:mt-10 grid grid-cols-2 gap-2.5 sm:gap-4 sm:grid-cols-4 lg:grid-cols-8">
            {['Rolex', 'Patek Philippe', 'Audemars Piguet', 'Omega', 'Cartier', 'TAG Heuer', 'Breitling', 'IWC'].map((b) => (
              <Link
                key={b}
                to={`/watches?q=${encodeURIComponent(b)}`}
                className="card flex items-center justify-center p-3 sm:p-4 text-[10px] sm:text-xs uppercase tracking-wider font-bold text-charcoal-900 dark:text-gold-100 hover:border-gold-500 hover:text-gold-600 transition-colors"
              >
                {b}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Dynamic Custom Admin New Section */}
      {siteContent.customSection?.enabled !== false && (
        <section className="mx-auto max-w-7xl px-6 py-20 border-t border-charcoal-900/10 dark:border-gold-100/10">
          <div className="relative overflow-hidden rounded-3xl border border-gold-400/30 bg-gradient-to-br from-white via-[#F7F2EA] to-white dark:from-charcoal-950 dark:via-charcoal-900 dark:to-charcoal-950 p-8 md:p-12 text-charcoal-900 dark:text-gold-50 shadow-2xl">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <span className="inline-block rounded-full border border-gold-500/30 bg-gold-500/10 px-3.5 py-1 text-xs uppercase tracking-widest text-gold-700 dark:text-gold-400 font-bold">
                  {siteContent.customSection?.badge || '✦ Special Feature'}
                </span>
                <h2 className="mt-4 font-display text-3xl md:text-4xl font-bold tracking-tight text-charcoal-950 dark:text-gold-50">
                  {siteContent.customSection?.title || 'Featured Showcase'}
                </h2>
                <p className="mt-4 text-sm md:text-base text-charcoal-700 dark:text-gold-100/70 leading-relaxed font-medium">
                  {siteContent.customSection?.subtitle}
                </p>
                <div className="mt-8">
                  <Link
                    to={siteContent.customSection?.buttonLink || '/watches'}
                    className="btn-primary !bg-gold-500 !text-charcoal-950 hover:!bg-gold-400 font-bold text-sm !px-7 !py-3 shadow-luxe"
                  >
                    {siteContent.customSection?.buttonText || 'Explore Collection →'}
                  </Link>
                </div>
              </div>

              {siteContent.customSection?.imageUrl && (
                <div className="relative h-64 md:h-80 rounded-2xl overflow-hidden border border-gold-400/20 shadow-xl">
                  <img
                    src={siteContent.customSection.imageUrl}
                    alt={siteContent.customSection.title || "Custom Section"}
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.currentTarget.onerror = null
                      e.currentTarget.src = '/images/patek_nautilus.jpg'
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/40 via-transparent to-transparent" />
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* CTA Banner */}
      <section className="relative overflow-hidden border-t border-b border-gold-400/20 bg-gradient-to-r from-[#F2ECE1] via-[#FAF8F5] to-[#F2ECE1] dark:from-charcoal-950 dark:via-charcoal-900 dark:to-charcoal-950 py-20 text-center text-charcoal-900 dark:text-gold-50">
        <div className="relative mx-auto max-w-3xl px-6">
          <h2 className="font-display text-4xl font-bold text-charcoal-950 dark:text-gold-50">{promoCta.title}</h2>
          <p className="mt-4 text-sm text-charcoal-700 dark:text-gold-100/60 leading-relaxed font-medium">
            {promoCta.subtitle}
          </p>
          <div className="mt-8 flex justify-center gap-4">
            <Link to={promoCta.buttonLink || '/watches'} className="btn-primary !bg-gold-500 !text-charcoal-950 hover:!bg-gold-400 font-bold !px-8">
              {promoCta.buttonText}
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
