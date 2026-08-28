const BRANDS = ['Rolex', 'Omega', 'Patek Philippe', 'Cartier', 'Audemars Piguet', 'TAG Heuer', 'Seiko', 'Tissot']
const MOVEMENTS = ['Automatic', 'Manual', 'Quartz']

export default function ProductFilters({ filters, setFilters }) {
  const update = (patch) => setFilters((f) => ({ ...f, ...patch }))

  const toggleBrand = (b) => {
    update({ brand: filters.brand === b ? '' : b })
  }

  const toggleMovement = (m) => {
    update({ movement: filters.movement === m ? '' : m })
  }

  const hasActiveFilters = filters.brand || filters.movement

  return (
    <div className="w-full rounded-2xl border border-charcoal-900/10 dark:border-gold-100/10 bg-white/50 dark:bg-charcoal-900/50 p-5 shadow-sm backdrop-blur-sm space-y-4">
      {/* Brand row */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-3">
        <div className="flex items-center justify-between sm:w-28 flex-shrink-0">
          <span className="text-xs font-display font-semibold uppercase tracking-widest text-gold-500">
            Brand
          </span>
          {filters.brand && (
            <button
              onClick={() => update({ brand: '' })}
              className="sm:hidden text-[11px] font-medium text-gold-500 hover:text-gold-400 underline"
            >
              Clear
            </button>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs font-medium flex-1">
          <button
            type="button"
            onClick={() => update({ brand: '' })}
            className={`rounded-xl px-3.5 py-1.5 transition-all duration-200 border ${
              !filters.brand
                ? 'bg-gold-500 text-charcoal-950 border-gold-400 font-semibold shadow-sm'
                : 'bg-gold-50/40 dark:bg-charcoal-850/60 border-charcoal-900/10 dark:border-gold-100/10 text-charcoal-700 dark:text-gold-100/70 hover:border-gold-400/50 hover:text-gold-500'
            }`}
          >
            All Brands
          </button>
          {BRANDS.map((b) => {
            const active = filters.brand === b
            return (
              <button
                key={b}
                type="button"
                onClick={() => toggleBrand(b)}
                className={`rounded-xl px-3.5 py-1.5 transition-all duration-200 border ${
                  active
                    ? 'bg-gold-500 text-charcoal-950 border-gold-400 font-semibold shadow-sm ring-2 ring-gold-400/30'
                    : 'bg-gold-50/40 dark:bg-charcoal-850/60 border-charcoal-900/10 dark:border-gold-100/10 text-charcoal-700 dark:text-gold-100/70 hover:border-gold-400/50 hover:text-gold-500'
                }`}
              >
                {b}
              </button>
            )
          })}
        </div>
      </div>

      <div className="h-px bg-charcoal-900/5 dark:bg-gold-100/10" />

      {/* Movement row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1">
          <span className="text-xs font-display font-semibold uppercase tracking-widest text-gold-500 sm:w-28 flex-shrink-0">
            Movement
          </span>
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
            <button
              type="button"
              onClick={() => update({ movement: '' })}
              className={`rounded-xl px-3.5 py-1.5 transition-all duration-200 border ${
                !filters.movement
                  ? 'bg-gold-500 text-charcoal-950 border-gold-400 font-semibold shadow-sm'
                  : 'bg-gold-50/40 dark:bg-charcoal-850/60 border-charcoal-900/10 dark:border-gold-100/10 text-charcoal-700 dark:text-gold-100/70 hover:border-gold-400/50 hover:text-gold-500'
              }`}
            >
              All Movements
            </button>
            {MOVEMENTS.map((m) => {
              const active = filters.movement === m
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => toggleMovement(m)}
                  className={`rounded-xl px-3.5 py-1.5 transition-all duration-200 border ${
                    active
                      ? 'bg-gold-500 text-charcoal-950 border-gold-400 font-semibold shadow-sm ring-2 ring-gold-400/30'
                      : 'bg-gold-50/40 dark:bg-charcoal-850/60 border-charcoal-900/10 dark:border-gold-100/10 text-charcoal-700 dark:text-gold-100/70 hover:border-gold-400/50 hover:text-gold-500'
                  }`}
                >
                  {m}
                </button>
              )
            })}
          </div>
        </div>

        {hasActiveFilters && (
          <button
            onClick={() => setFilters({ sortBy: 'createdAt' })}
            className="self-start sm:self-auto text-xs font-semibold text-gold-500 hover:text-gold-400 underline transition-colors"
          >
            Clear Filters
          </button>
        )}
      </div>
    </div>
  )
}
