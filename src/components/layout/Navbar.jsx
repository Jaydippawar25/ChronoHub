import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useCart } from '../../context/CartContext'
import { useTheme } from '../../context/ThemeContext'
import { useSiteContent } from '../../context/SiteContentContext'

export default function Navbar() {
  const { user, role, logout } = useAuth()
  const { cartCount, wishlist } = useCart()
  const { theme, toggleTheme } = useTheme()
  const { siteContent } = useSiteContent()
  const [query, setQuery] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const navigate = useNavigate()

  const branding = siteContent?.branding || { siteName: 'ChronoHub', highlightWord: 'Hub' }
  const siteName = branding.siteName || 'ChronoHub'
  const highlightWord = branding.highlightWord || 'Hub'

  let prefix = siteName
  let highlight = ''
  if (siteName.endsWith(highlightWord) && highlightWord.length > 0) {
    prefix = siteName.slice(0, siteName.length - highlightWord.length)
    highlight = highlightWord
  }

  const navConfig = siteContent?.navbar || {}
  const searchPlaceholder = navConfig.searchPlaceholder || 'Search Rolex, Omega, Cartier…'
  const homeLabel = navConfig.homeLabel || 'Home'
  const watchesLabel = navConfig.watchesLabel || 'Watches'
  const dashboardLabel = navConfig.dashboardLabel || 'Dashboard'

  function submitSearch(e) {
    e.preventDefault()
    if (!query.trim()) return
    navigate(`/watches?q=${encodeURIComponent(query)}`)
    setMobileNavOpen(false)
  }

  const dashboardPath = role === 'admin' || role === 'sub_admin' || user?.email?.includes('admin') || user?.email?.toLowerCase() === 'ram12@gmail.com' ? '/admin' : null

  return (
    <header className="sticky top-0 z-40 border-b border-charcoal-900/10 dark:border-gold-100/10 bg-white/95 dark:bg-charcoal-950/95 backdrop-blur-md shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-display text-xl sm:text-2xl font-bold tracking-tight text-charcoal-900 dark:text-gold-100">
          <img src="/favicon.png" alt="ChronoHub Logo" className="h-7 w-7 sm:h-8 sm:w-8 rounded-full object-cover border border-gold-400/40 shadow-sm" />
          <span>{prefix}<span className="text-gold-500">{highlight}</span></span>
        </Link>

        {/* Desktop Search */}
        <form onSubmit={submitSearch} className="hidden flex-1 max-w-md md:block">
          <input
            value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            className="input-field w-full text-xs sm:text-sm"
          />
        </form>

        {/* Desktop Nav Links */}
        <nav className="ml-auto hidden items-center gap-6 text-sm font-bold text-charcoal-800 dark:text-gold-100 md:flex">
          <Link to="/" className="hover:text-gold-500 transition-colors">{homeLabel}</Link>
          <Link to="/watches" className="hover:text-gold-500 transition-colors">{watchesLabel}</Link>
          {dashboardPath && <Link to={dashboardPath} className="hover:text-gold-500 transition-colors">{dashboardLabel}</Link>}
        </nav>

        {/* Action icons */}
        <div className="ml-auto md:ml-0 flex items-center gap-1.5 sm:gap-2">
          <button onClick={toggleTheme} aria-label="Toggle theme" className="rounded-full p-2 text-sm hover:bg-gold-100/40 dark:hover:bg-gold-900/20">
            {theme === 'light' ? '🌙' : '☀️'}
          </button>

          <Link to="/wishlist" className="relative rounded-full p-2 text-sm hover:bg-gold-100/40 dark:hover:bg-gold-900/20" aria-label="Wishlist">
            ♥
            {wishlist.length > 0 && <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-gold-500 text-[10px] font-bold text-white">{wishlist.length}</span>}
          </Link>

          <Link to="/cart" className="relative rounded-full p-2 text-sm hover:bg-gold-100/40 dark:hover:bg-gold-900/20" aria-label="Cart">
            🛍
            {cartCount > 0 && <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-gold-500 text-[10px] font-bold text-white">{cartCount}</span>}
          </Link>

          {user ? (
            <div className="relative">
              <button onClick={() => setMenuOpen((o) => !o)} className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-charcoal-900 text-xs sm:text-sm font-bold text-white dark:bg-gold-400 dark:text-charcoal-950">
                {(user.displayName || user.email || '?')[0].toUpperCase()}
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-48 rounded-xl border border-charcoal-900/10 dark:border-gold-100/10 bg-white dark:bg-charcoal-900 py-2 shadow-luxe z-50">
                  <Link to="/orders" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-xs font-semibold hover:bg-gold-50 dark:hover:bg-charcoal-850">My Orders</Link>
                  {dashboardPath && <Link to={dashboardPath} onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-xs font-semibold hover:bg-gold-50 dark:hover:bg-charcoal-850">Dashboard</Link>}
                  <button onClick={() => { logout(); setMenuOpen(false) }} className="block w-full px-4 py-2 text-left text-xs font-bold text-red-500 hover:bg-gold-50 dark:hover:bg-charcoal-850">Sign out</button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="hidden sm:inline-flex btn-primary !px-3.5 !py-1.5 text-xs font-bold">Sign in</Link>
          )}

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setMobileNavOpen((o) => !o)}
            className="md:hidden rounded-lg p-2 text-lg text-charcoal-900 dark:text-gold-100 hover:bg-gold-100/40 dark:hover:bg-gold-900/20"
            aria-label="Toggle mobile menu"
          >
            {mobileNavOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      {/* Always Visible Mobile Search Bar */}
      <div className="px-4 pb-3 md:hidden">
        <form onSubmit={submitSearch} className="w-full">
          <div className="relative flex items-center">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="input-field w-full text-xs py-2 pr-9 pl-3.5 shadow-sm"
            />
            <button
              type="submit"
              className="absolute right-2.5 text-xs text-gold-500 hover:text-gold-400 font-bold"
              aria-label="Search"
            >
              🔍
            </button>
          </div>
        </form>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="md:hidden border-t border-charcoal-900/10 dark:border-gold-100/10 bg-white dark:bg-charcoal-900 px-4 py-4 space-y-3 shadow-xl animate-fadeIn">
          <nav className="flex flex-col gap-2.5 font-bold text-sm text-charcoal-800 dark:text-gold-100">
            <Link to="/" onClick={() => setMobileNavOpen(false)} className="px-2 py-1.5 rounded-lg hover:bg-gold-50 dark:hover:bg-charcoal-850">{homeLabel}</Link>
            <Link to="/watches" onClick={() => setMobileNavOpen(false)} className="px-2 py-1.5 rounded-lg hover:bg-gold-50 dark:hover:bg-charcoal-850">{watchesLabel}</Link>
            {dashboardPath && <Link to={dashboardPath} onClick={() => setMobileNavOpen(false)} className="px-2 py-1.5 rounded-lg hover:bg-gold-50 dark:hover:bg-charcoal-850">{dashboardLabel}</Link>}
            {!user && (
              <Link to="/login" onClick={() => setMobileNavOpen(false)} className="mt-2 btn-primary w-full text-center py-2.5 text-xs font-bold">
                Sign in
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  )
}
