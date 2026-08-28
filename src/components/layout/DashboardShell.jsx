import { NavLink, Outlet } from 'react-router-dom'

export default function DashboardShell({ title, links }) {
  return (
    <div className="mx-auto flex flex-col md:flex-row max-w-7xl gap-6 md:gap-8 px-4 sm:px-6 py-6 sm:py-8">
      {/* Mobile Top Navigation Tabs */}
      <div className="md:hidden border-b border-charcoal-900/10 dark:border-gold-100/10 pb-3">
        <h2 className="font-display text-lg font-bold mb-3">{title}</h2>
        <nav className="flex overflow-x-auto gap-2 pb-1 text-xs font-bold scrollbar-none">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-xl px-3.5 py-2 text-xs transition-all ${
                  isActive
                    ? 'bg-gold-500 text-charcoal-950 font-bold shadow-sm'
                    : 'bg-charcoal-900/5 dark:bg-white/5 text-charcoal-700 dark:text-gold-100/70 hover:bg-gold-400/15'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Desktop Sidebar Navigation */}
      <aside className="hidden md:block w-56 flex-shrink-0">
        <h2 className="font-display text-lg font-bold">{title}</h2>
        <nav className="mt-6 space-y-1">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              end={l.end}
              className={({ isActive }) =>
                `block rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-gold-500 text-charcoal-950 font-bold shadow-sm'
                    : 'text-charcoal-700 dark:text-gold-100/70 hover:bg-gold-400/15 hover:text-gold-600'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="min-w-0 flex-1"><Outlet /></main>
    </div>
  )
}
