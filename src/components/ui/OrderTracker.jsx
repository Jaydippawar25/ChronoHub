export default function OrderTracker({ status = 'paid' }) {
  const normalized = (status || '').toLowerCase()
  const isCancelled = normalized === 'cancelled'

  // Map status strings to 4-step progress:
  // 0: Order Placed | 1: Shipped | 2: In Transit | 3: Delivered
  let activeIndex = 0

  if (normalized === 'delivered' || normalized === 'completed') {
    activeIndex = 3
  } else if (normalized === 'in_transit' || normalized === 'transit' || normalized === 'out_for_delivery') {
    activeIndex = 2
  } else if (normalized === 'shipped' || normalized === 'processing' || normalized === 'packed') {
    activeIndex = 1
  } else {
    activeIndex = 0
  }

  const steps = [
    {
      title: 'Order Placed',
      shortTitle: 'Placed',
      subtitle: 'Order confirmed',
      icon: (
        <svg className="w-4 h-4 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
        </svg>
      ),
    },
    {
      title: 'Shipped',
      shortTitle: 'Shipped',
      subtitle: 'Packed at warehouse',
      icon: (
        <svg className="w-4 h-4 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
    },
    {
      title: 'In Transit',
      shortTitle: 'In Transit',
      subtitle: 'Out for delivery',
      icon: (
        <svg className="w-4 h-4 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16V6a1 1 0 00-1-1H4a1 1 0 00-1 1v10a1 1 0 001 1h1m8-1a1 1 0 01-1 1H9m4-1V8a1 1 0 011-1h2.586a1 1 0 01.707.293l3.414 3.414a1 1 0 01.293.707V16a1 1 0 01-1 1h-1m-6-1a1 1 0 102 0m-6 0a1 1 0 102 0" />
        </svg>
      ),
    },
    {
      title: 'Delivered',
      shortTitle: 'Delivered',
      subtitle: 'Handed over',
      icon: (
        <svg className="w-4 h-4 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
        </svg>
      ),
    },
  ]

  if (isCancelled) {
    return (
      <div className="w-full rounded-2xl bg-red-950/40 border border-red-500/30 p-4 sm:p-6 backdrop-blur-md text-center space-y-2">
        <p className="text-2xl sm:text-3xl">⚠️</p>
        <h3 className="font-display text-lg sm:text-xl font-bold text-red-400">Order Cancelled</h3>
        <p className="text-xs text-red-200/70">
          This order has been cancelled by store administrator. Please contact support for assistance.
        </p>
      </div>
    )
  }

  return (
    <div className="w-full rounded-2xl bg-charcoal-900/90 border border-gold-400/20 p-4 sm:p-6 backdrop-blur-md space-y-4 sm:space-y-6 shadow-2xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-4">
        <h3 className="font-display text-base sm:text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
          <span>📍</span> Live Order Tracking Status
        </h3>
        <span className="shrink-0 whitespace-nowrap text-[11px] sm:text-xs font-bold uppercase tracking-widest text-gold-400 px-3 py-1 rounded-full bg-gold-400/10 border border-gold-400/30">
          {steps[activeIndex]?.title || status}
        </span>
      </div>

      {/* Stepper Container */}
      <div className="relative mx-auto w-full max-w-2xl px-1 sm:px-2">
        <div className="flex items-start justify-between">
          {steps.map((step, idx) => {
            const isCompleted = idx <= activeIndex
            const hasNext = idx < steps.length - 1

            return (
              <div key={idx} className="relative flex flex-1 flex-col items-center text-center last:flex-initial">
                {/* Step Circle & Icon */}
                <div className="relative z-10 flex flex-col items-center">
                  <div
                    className={`flex h-10 w-10 sm:h-14 sm:w-14 items-center justify-center rounded-full transition-all duration-500 shadow-lg ${
                      isCompleted
                        ? 'bg-gradient-to-br from-gold-400 via-gold-500 to-gold-600 text-charcoal-950 ring-2 sm:ring-4 ring-gold-400/20 font-bold scale-105'
                        : 'border-2 border-white/20 bg-charcoal-950 text-white/40'
                    }`}
                  >
                    {step.icon}
                  </div>
                </div>

                {/* Connecting Line between step nodes */}
                {hasNext && (
                  <div className="absolute left-[50%] right-[-50%] top-5 sm:top-7 z-0 -translate-y-1/2 px-1 sm:px-4">
                    <div
                      className={`h-1 sm:h-1.5 w-full rounded-full transition-all duration-500 ${
                        idx < activeIndex
                          ? 'bg-gold-400 shadow-sm shadow-gold-400/50'
                          : 'bg-white/10'
                      }`}
                    />
                  </div>
                )}

                {/* Step Text Label */}
                <div className="mt-2 space-y-0.5 px-0.5 max-w-[70px] sm:max-w-none">
                  <p
                    className={`text-[10px] sm:text-xs font-bold leading-tight ${
                      isCompleted ? 'text-gold-400' : 'text-white/40'
                    }`}
                  >
                    <span className="sm:hidden">{step.shortTitle}</span>
                    <span className="hidden sm:inline">{step.title}</span>
                  </p>
                  <p className="hidden sm:block text-[11px] text-white/40">
                    {step.subtitle}
                  </p>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

