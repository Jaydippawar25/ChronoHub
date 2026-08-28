import { useSiteContent } from '../../context/SiteContentContext'

export default function Footer() {
  const { siteContent } = useSiteContent()
  const branding = siteContent?.branding || { siteName: 'ChronoHub', highlightWord: 'Hub', tagline: 'Curated timepieces...' }
  const siteName = branding.siteName || 'ChronoHub'
  const highlightWord = branding.highlightWord || 'Hub'

  let prefix = siteName
  let highlight = ''
  if (siteName.endsWith(highlightWord) && highlightWord.length > 0) {
    prefix = siteName.slice(0, siteName.length - highlightWord.length)
    highlight = highlightWord
  }

  const footerConfig = siteContent?.footer || {
    col1Title: 'Shop',
    col1Links: ['New Arrivals', 'Best Sellers', 'Limited Editions'],
    col2Title: 'Support',
    col2Links: ['Track Order', 'Returns', 'Contact Us'],
    copyrightText: 'Website Developed by JAYDIP.',
  }

  return (
    <footer className="mt-12 sm:mt-24 border-t border-charcoal-900/10 dark:border-gold-100/10 bg-white dark:bg-charcoal-950 text-charcoal-900 dark:text-gold-50 shadow-inner">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14 grid grid-cols-2 gap-6 sm:gap-8 md:grid-cols-4">
        <div className="col-span-2">
          <p className="font-display text-xl sm:text-2xl font-bold text-charcoal-950 dark:text-gold-50">{prefix}<span className="text-gold-500">{highlight}</span></p>
          <p className="mt-2.5 max-w-xs text-xs sm:text-sm text-charcoal-600 dark:text-gold-100/60 font-medium leading-relaxed">{branding.tagline}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-widest text-gold-600 dark:text-gold-400 font-bold">{footerConfig.col1Title}</p>
          <ul className="mt-3 space-y-2 text-xs sm:text-sm text-charcoal-700 dark:text-gold-100/70 font-medium">
            {(footerConfig.col1Links || []).map((item, i) => (
              <li key={i} className="hover:text-gold-600 dark:hover:text-gold-300 transition-colors cursor-pointer">{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-xs uppercase tracking-widest text-gold-600 dark:text-gold-400 font-bold">{footerConfig.col2Title}</p>
          <ul className="mt-3 space-y-2 text-xs sm:text-sm text-charcoal-700 dark:text-gold-100/70 font-medium">
            {(footerConfig.col2Links || []).map((item, i) => (
              <li key={i} className="hover:text-gold-600 dark:hover:text-gold-300 transition-colors cursor-pointer">{item}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-charcoal-900/10 dark:border-white/5 py-5 text-center text-xs text-charcoal-500 dark:text-gold-100/40 font-medium px-4">
        © {new Date().getFullYear()} {siteName}.Developed by JAYDIP.
      </div>
    </footer>
  )
}
