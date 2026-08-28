import { useState } from 'react'
import { useSiteContent } from '../../context/SiteContentContext'
import { PHOTO_PRESETS } from '../../services/siteContentService'
import toast from 'react-hot-toast'

export default function SiteContentManagement() {
  const { siteContent, updateContent, resetContent } = useSiteContent()
  const [formData, setFormData] = useState(siteContent)
  const [activeTab, setActiveTab] = useState('hero')
  const [saving, setSaving] = useState(false)
  const [showResetConfirm, setShowResetConfirm] = useState(false)
  const [previewMode, setPreviewMode] = useState(false)

  const content = formData

  function updateNestedState(path, value) {
    setFormData((prev) => {
      const keys = path.split('.')
      const updated = { ...prev }
      let curr = updated
      for (let i = 0; i < keys.length - 1; i++) {
        if (!curr[keys[i]]) curr[keys[i]] = {}
        curr[keys[i]] = { ...curr[keys[i]] }
        curr = curr[keys[i]]
      }
      curr[keys[keys.length - 1]] = value
      return updated
    })
  }

  function handleImageFileUpload(e, targetPath = 'hero.imageUrl') {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      toast.error('Please select a valid image file (PNG, JPG, WEBP, etc.)')
      return
    }

    const reader = new FileReader()
    reader.onload = () => {
      updateNestedState(targetPath, reader.result)
      toast.success('Custom image uploaded successfully!')
    }
    reader.onerror = () => toast.error('Failed to read image file')
    reader.readAsDataURL(file)
  }

  function handleTrustItemChange(index, value) {
    const updated = [...(formData.trustBar?.items || [])]
    updated[index] = value
    updateNestedState('trustBar.items', updated)
  }

  function addTrustItem() {
    const updated = [...(formData.trustBar?.items || []), '✦ New Guarantee Feature']
    updateNestedState('trustBar.items', updated)
  }

  function removeTrustItem(index) {
    if ((formData.trustBar?.items || []).length <= 1) {
      toast.error('At least one trust item is required')
      return
    }
    const updated = formData.trustBar.items.filter((_, i) => i !== index)
    updateNestedState('trustBar.items', updated)
  }

  function handleFooterLinkChange(colKey, index, value) {
    const currentList = [...(formData.footer?.[colKey] || [])]
    currentList[index] = value
    updateNestedState(`footer.${colKey}`, currentList)
  }

  function addFooterLink(colKey) {
    const currentList = [...(formData.footer?.[colKey] || []), 'New Link Item']
    updateNestedState(`footer.${colKey}`, currentList)
  }

  function removeFooterLink(colKey, index) {
    const currentList = (formData.footer?.[colKey] || []).filter((_, i) => i !== index)
    updateNestedState(`footer.${colKey}`, currentList)
  }

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    try {
      await updateContent(formData)
    } finally {
      setSaving(false)
    }
  }

  async function handleConfirmReset() {
    setSaving(true)
    try {
      const res = await resetContent()
      setFormData(res)
      setShowResetConfirm(false)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-charcoal-900/10 dark:border-gold-100/10 pb-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-gold-500">Admin CMS</span>
          <h1 className="font-display text-3xl font-bold text-charcoal-900 dark:text-gold-50">Website Content & Photos</h1>
          <p className="mt-1 text-sm text-charcoal-500 dark:text-gold-100/60">
            Edit hero copy, photos, navbar links, footer columns, section headers, and create custom new sections.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPreviewMode(!previewMode)}
            className="btn-outline !text-xs !py-2.5 !px-4"
          >
            {previewMode ? '✏️ Edit Mode' : '👁️ Live Preview'}
          </button>
          <button
            type="button"
            onClick={() => setShowResetConfirm(true)}
            className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs font-semibold text-red-500 hover:bg-red-500/20"
          >
            ↺ Reset Defaults
          </button>
        </div>
      </div>

      {/* Reset Confirmation Modal */}
      {showResetConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-950/80 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-gold-400/20 bg-white dark:bg-charcoal-900 p-6 shadow-2xl">
            <h3 className="font-display text-xl font-bold text-charcoal-900 dark:text-gold-50">Reset All Site Content?</h3>
            <p className="mt-2 text-sm text-charcoal-500 dark:text-gold-100/70">
              This will restore all hero text, photo URLs, navbar links, custom section, and footer details back to factory defaults.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => setShowResetConfirm(false)}
                className="btn-outline !py-2 !px-4 !text-xs"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmReset}
                disabled={saving}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
              >
                {saving ? 'Resetting...' : 'Yes, Reset Defaults'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Tabs Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-charcoal-900/10 dark:border-gold-100/10 pb-3">
        {[
          { id: 'hero', label: '✨ Hero Banner & Photo' },
          { id: 'photos', label: '🖼️ Photo Gallery & Presets' },
          { id: 'navbar', label: '🧭 Navbar & Navigation' },
          { id: 'newsection', label: '🌟 Custom New Section' },
          { id: 'trust', label: '🛡️ Trust & Guarantees' },
          { id: 'sections', label: '📌 Section Titles & Banners' },
          { id: 'branding', label: '🏷️ Site Branding & Footer' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => { setActiveTab(tab.id); setPreviewMode(false); }}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
              activeTab === tab.id
                ? 'bg-gold-400 text-charcoal-950 shadow-md font-bold'
                : 'bg-charcoal-900/5 dark:bg-white/5 text-charcoal-700 dark:text-gold-100/70 hover:bg-gold-400/10 hover:text-gold-500'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Live Preview Card view */}
      {previewMode ? (
        <div className="rounded-2xl border border-gold-400/20 bg-charcoal-950 p-6 text-gold-50 shadow-2xl space-y-6">
          <div className="flex items-center justify-between border-b border-gold-400/20 pb-3">
            <span className="text-xs uppercase tracking-widest text-gold-400 font-semibold">Live Preview Mode</span>
            <span className="text-xs text-gold-100/50">Changes update instantly below</span>
          </div>

          {/* Mini Navbar Preview */}
          <div className="rounded-xl border border-gold-400/20 bg-charcoal-900 p-4 flex items-center justify-between text-xs">
            <span className="font-bold text-gold-200">{content.branding?.siteName}</span>
            <span className="text-gold-100/60 bg-charcoal-950 px-3 py-1 rounded-md">{content.navbar?.searchPlaceholder}</span>
            <div className="flex gap-4 text-gold-300 font-medium">
              <span>{content.navbar?.homeLabel}</span>
              <span>{content.navbar?.watchesLabel}</span>
            </div>
          </div>

          {/* Mini Hero Preview */}
          <div className="rounded-xl border border-gold-400/20 bg-charcoal-900 p-6 grid md:grid-cols-2 gap-6 items-center">
            <div>
              <span className="inline-block rounded-full border border-gold-400/30 bg-gold-400/10 px-3 py-1 text-[11px] text-gold-400 font-medium">
                {content.hero?.badge}
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold leading-tight">
                {content.hero?.title}
              </h2>
              <p className="mt-3 text-xs text-gold-100/70 leading-relaxed">
                {content.hero?.subtitle}
              </p>
              <div className="mt-6 flex items-center gap-3">
                <span className="btn-primary !bg-gold-400 !text-charcoal-950 !px-4 !py-2 text-xs font-semibold">
                  {content.hero?.primaryCtaText}
                </span>
                <span className="btn-outline !border-gold-400/30 !text-gold-100 !px-4 !py-2 text-xs">
                  {content.hero?.secondaryCtaText}
                </span>
              </div>
            </div>
            <div className="relative h-56 rounded-xl overflow-hidden border border-gold-400/20 shadow-lg">
              <img
                src={content.hero?.imageUrl}
                alt="Hero Preview"
                className="h-full w-full object-cover"
                onError={(e) => {
                  e.currentTarget.onerror = null
                  e.currentTarget.src = '/images/rolex_submariner.jpg'
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-charcoal-950/80 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px]">
                <div>
                  <p className="font-bold text-gold-200">{content.hero?.watchName}</p>
                  <p className="text-gold-400/80 text-[10px]">{content.hero?.watchModel}</p>
                </div>
                <span className="rounded-full bg-gold-400/20 px-2 py-0.5 text-gold-300 text-[10px] border border-gold-400/30">
                  {content.hero?.watchBadge}
                </span>
              </div>
            </div>
          </div>

          {/* Custom Section Preview */}
          {content.customSection?.enabled !== false && (
            <div className="rounded-xl border border-gold-400/30 bg-gradient-to-br from-charcoal-900 to-charcoal-950 p-6">
              <span className="text-[10px] uppercase tracking-widest text-gold-400 font-semibold">{content.customSection?.badge}</span>
              <h3 className="font-display text-xl font-bold mt-1">{content.customSection?.title}</h3>
              <p className="text-xs text-gold-100/70 mt-2">{content.customSection?.subtitle}</p>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSave} className="space-y-8">
          {/* TAB 1: HERO BANNER & PHOTO */}
          {activeTab === 'hero' && (
            <div className="space-y-6 rounded-2xl border border-charcoal-900/10 dark:border-gold-100/10 bg-white dark:bg-charcoal-900 p-6 shadow-sm">
              <h2 className="font-display text-xl font-bold text-charcoal-900 dark:text-gold-50">
                Hero Section Content & Main Photo
              </h2>

              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-600 dark:text-gold-200">
                    Hero Badge Text
                  </label>
                  <input
                    type="text"
                    value={content.hero?.badge || ''}
                    onChange={(e) => updateNestedState('hero.badge', e.target.value)}
                    className="input-field mt-1.5 w-full text-sm"
                    placeholder="e.g. ✦ Authenticated Luxury Timepieces"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-600 dark:text-gold-200">
                    Main Hero Heading
                  </label>
                  <input
                    type="text"
                    value={content.hero?.title || ''}
                    onChange={(e) => updateNestedState('hero.title', e.target.value)}
                    className="input-field mt-1.5 w-full text-sm"
                    placeholder="e.g. Time, worn beautifully."
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-600 dark:text-gold-200">
                    Hero Subtitle / Description Text
                  </label>
                  <textarea
                    rows={3}
                    value={content.hero?.subtitle || ''}
                    onChange={(e) => updateNestedState('hero.subtitle', e.target.value)}
                    className="input-field mt-1.5 w-full text-sm"
                    placeholder="Describe your marketplace or collection..."
                  />
                </div>

                {/* Photo Uploader / URL Field */}
                <div className="md:col-span-2 rounded-xl border border-gold-400/20 bg-gold-500/5 p-4 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-gold-600 dark:text-gold-300">
                      Hero Main Watch Photo
                    </label>
                    <span className="text-xs text-charcoal-500 dark:text-gold-100/50">
                      Enter URL, upload local file, or pick preset below
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-3">
                    <input
                      type="text"
                      value={content.hero?.imageUrl || ''}
                      onChange={(e) => updateNestedState('hero.imageUrl', e.target.value)}
                      className="input-field flex-1 text-sm"
                      placeholder="https://example.com/watch.jpg or /images/hero_watch.jpg"
                    />

                    <label className="btn-primary cursor-pointer !bg-gold-500 !text-charcoal-950 hover:!bg-gold-400 text-xs !py-2.5 !px-4 whitespace-nowrap">
                      📁 Upload Photo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageFileUpload(e, 'hero.imageUrl')}
                        className="hidden"
                      />
                    </label>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4 items-center pt-2">
                    <div className="relative h-32 rounded-lg overflow-hidden border border-gold-400/30 bg-charcoal-950">
                      <img
                        src={content.hero?.imageUrl}
                        alt="Hero preview"
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          e.currentTarget.onerror = null
                          e.currentTarget.src = '/images/rolex_submariner.jpg'
                        }}
                      />
                    </div>
                    <div className="sm:col-span-2 space-y-2">
                      <div>
                        <label className="text-[11px] font-medium text-charcoal-500 dark:text-gold-100/60">Overlay Watch Brand / Title</label>
                        <input
                          type="text"
                          value={content.hero?.watchName || ''}
                          onChange={(e) => updateNestedState('hero.watchName', e.target.value)}
                          className="input-field w-full text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-medium text-charcoal-500 dark:text-gold-100/60">Overlay Model Name</label>
                        <input
                          type="text"
                          value={content.hero?.watchModel || ''}
                          onChange={(e) => updateNestedState('hero.watchModel', e.target.value)}
                          className="input-field w-full text-xs"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-600 dark:text-gold-200">
                    Primary Button Label
                  </label>
                  <input
                    type="text"
                    value={content.hero?.primaryCtaText || ''}
                    onChange={(e) => updateNestedState('hero.primaryCtaText', e.target.value)}
                    className="input-field mt-1.5 w-full text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-600 dark:text-gold-200">
                    Secondary Button Label
                  </label>
                  <input
                    type="text"
                    value={content.hero?.secondaryCtaText || ''}
                    onChange={(e) => updateNestedState('hero.secondaryCtaText', e.target.value)}
                    className="input-field mt-1.5 w-full text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PHOTO GALLERY & PRESETS */}
          {activeTab === 'photos' && (
            <div className="space-y-6 rounded-2xl border border-charcoal-900/10 dark:border-gold-100/10 bg-white dark:bg-charcoal-900 p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-charcoal-900/10 dark:border-gold-100/10 pb-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-charcoal-900 dark:text-gold-50">
                    Photo Library & Presets
                  </h2>
                  <p className="mt-1 text-xs text-charcoal-500 dark:text-gold-100/60">
                    Click any watch photo preset below to set it as the primary Hero photo, or upload custom image files from your computer.
                  </p>
                </div>

                <label className="btn-primary cursor-pointer !bg-gold-400 !text-charcoal-950 hover:!bg-gold-300 text-xs !py-2.5 !px-4 self-start">
                  📷 Upload Custom Image
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageFileUpload(e, 'hero.imageUrl')}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <p className="text-xs uppercase tracking-widest text-gold-500 font-semibold mb-3">Available Timepiece Presets</p>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {PHOTO_PRESETS.map((preset) => {
                    const isSelected = content.hero?.imageUrl === preset.url
                    return (
                      <div
                        key={preset.id}
                        onClick={() => {
                          updateNestedState('hero.imageUrl', preset.url)
                          updateNestedState('hero.watchName', preset.name.split(' ')[0] + ' ' + (preset.name.split(' ')[1] || ''))
                          updateNestedState('hero.watchModel', preset.name)
                          toast.success(`Set hero photo to ${preset.name}`)
                        }}
                        className={`group relative cursor-pointer overflow-hidden rounded-xl border p-2 transition-all ${
                          isSelected
                            ? 'border-gold-400 ring-2 ring-gold-400/50 bg-gold-400/10'
                            : 'border-charcoal-900/10 dark:border-gold-100/10 hover:border-gold-400/50 bg-charcoal-950/20'
                        }`}
                      >
                        <div className="aspect-square w-full overflow-hidden rounded-lg bg-charcoal-950">
                          <img
                            src={preset.url}
                            alt={preset.name}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-xs font-semibold text-charcoal-900 dark:text-gold-100 truncate">
                            {preset.name}
                          </span>
                          {isSelected && (
                            <span className="rounded-full bg-gold-400 px-2 py-0.5 text-[10px] font-bold text-charcoal-950">
                              Active
                            </span>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: NAVBAR & NAVIGATION */}
          {activeTab === 'navbar' && (
            <div className="space-y-6 rounded-2xl border border-charcoal-900/10 dark:border-gold-100/10 bg-white dark:bg-charcoal-900 p-6 shadow-sm">
              <h2 className="font-display text-xl font-bold text-charcoal-900 dark:text-gold-50">
                Navbar & Navigation Link Settings
              </h2>
              <p className="text-xs text-charcoal-500 dark:text-gold-100/60">
                Customize the search box placeholder text and navigation menu link names.
              </p>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-600 dark:text-gold-200">
                    Search Input Placeholder Text
                  </label>
                  <input
                    type="text"
                    value={content.navbar?.searchPlaceholder || ''}
                    onChange={(e) => updateNestedState('navbar.searchPlaceholder', e.target.value)}
                    className="input-field mt-1.5 w-full text-sm"
                    placeholder="e.g. Search Rolex, Omega, Cartier…"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-600 dark:text-gold-200">
                    'Home' Navigation Link Text
                  </label>
                  <input
                    type="text"
                    value={content.navbar?.homeLabel || ''}
                    onChange={(e) => updateNestedState('navbar.homeLabel', e.target.value)}
                    className="input-field mt-1.5 w-full text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-600 dark:text-gold-200">
                    'Watches' Navigation Link Text
                  </label>
                  <input
                    type="text"
                    value={content.navbar?.watchesLabel || ''}
                    onChange={(e) => updateNestedState('navbar.watchesLabel', e.target.value)}
                    className="input-field mt-1.5 w-full text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-600 dark:text-gold-200">
                    'Dashboard' Link Text (For Admin/Users)
                  </label>
                  <input
                    type="text"
                    value={content.navbar?.dashboardLabel || ''}
                    onChange={(e) => updateNestedState('navbar.dashboardLabel', e.target.value)}
                    className="input-field mt-1.5 w-full text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: CUSTOM NEW SECTION */}
          {activeTab === 'newsection' && (
            <div className="space-y-6 rounded-2xl border border-charcoal-900/10 dark:border-gold-100/10 bg-white dark:bg-charcoal-900 p-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-charcoal-900/10 dark:border-gold-100/10 pb-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-charcoal-900 dark:text-gold-50">
                    Create & Customize New Homepage Section
                  </h2>
                  <p className="mt-1 text-xs text-charcoal-500 dark:text-gold-100/60">
                    Add a brand new promotional or featured collection section to the Home page.
                  </p>
                </div>

                <label className="flex items-center gap-3 cursor-pointer">
                  <span className="text-xs font-semibold text-charcoal-700 dark:text-gold-200">
                    {content.customSection?.enabled !== false ? '✅ Enabled on Home' : '❌ Disabled'}
                  </span>
                  <input
                    type="checkbox"
                    checked={content.customSection?.enabled !== false}
                    onChange={(e) => updateNestedState('customSection.enabled', e.target.checked)}
                    className="h-5 w-5 rounded border-gold-400 accent-gold-500"
                  />
                </label>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-600 dark:text-gold-200">
                    Section Badge Tag
                  </label>
                  <input
                    type="text"
                    value={content.customSection?.badge || ''}
                    onChange={(e) => updateNestedState('customSection.badge', e.target.value)}
                    className="input-field mt-1.5 w-full text-sm"
                    placeholder="e.g. ✦ Collector's Private Reserve"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-600 dark:text-gold-200">
                    Section Title / Heading
                  </label>
                  <input
                    type="text"
                    value={content.customSection?.title || ''}
                    onChange={(e) => updateNestedState('customSection.title', e.target.value)}
                    className="input-field mt-1.5 w-full text-sm"
                    placeholder="e.g. The Vault Edition"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-600 dark:text-gold-200">
                    Section Description / Subtitle
                  </label>
                  <textarea
                    rows={3}
                    value={content.customSection?.subtitle || ''}
                    onChange={(e) => updateNestedState('customSection.subtitle', e.target.value)}
                    className="input-field mt-1.5 w-full text-sm"
                    placeholder="Describe this special feature or release..."
                  />
                </div>

                <div className="md:col-span-2 rounded-xl border border-gold-400/20 bg-gold-500/5 p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-gold-600 dark:text-gold-300">
                      Section Feature Photo
                    </label>
                    <label className="btn-primary cursor-pointer !bg-gold-500 !text-charcoal-950 hover:!bg-gold-400 text-xs !py-2 !px-3">
                      📁 Select Photo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageFileUpload(e, 'customSection.imageUrl')}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={content.customSection?.imageUrl || ''}
                    onChange={(e) => updateNestedState('customSection.imageUrl', e.target.value)}
                    className="input-field w-full text-sm"
                    placeholder="https://example.com/vault.jpg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-600 dark:text-gold-200">
                    Button Label Text
                  </label>
                  <input
                    type="text"
                    value={content.customSection?.buttonText || ''}
                    onChange={(e) => updateNestedState('customSection.buttonText', e.target.value)}
                    className="input-field mt-1.5 w-full text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-600 dark:text-gold-200">
                    Button Target Link
                  </label>
                  <input
                    type="text"
                    value={content.customSection?.buttonLink || ''}
                    onChange={(e) => updateNestedState('customSection.buttonLink', e.target.value)}
                    className="input-field mt-1.5 w-full text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: TRUST & GUARANTEES */}
          {activeTab === 'trust' && (
            <div className="space-y-6 rounded-2xl border border-charcoal-900/10 dark:border-gold-100/10 bg-white dark:bg-charcoal-900 p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-xl font-bold text-charcoal-900 dark:text-gold-50">
                    Trust & Guarantee Bar Text
                  </h2>
                  <p className="mt-1 text-xs text-charcoal-500 dark:text-gold-100/60">
                    Customize the trust badges displayed right below the Hero banner.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={addTrustItem}
                  className="btn-outline !py-2 !px-3.5 !text-xs"
                >
                  + Add Item
                </button>
              </div>

              <div className="space-y-3">
                {(content.trustBar?.items || []).map((item, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <span className="text-xs font-bold text-gold-500 w-6">#{index + 1}</span>
                    <input
                      type="text"
                      value={item}
                      onChange={(e) => handleTrustItemChange(index, e.target.value)}
                      className="input-field flex-1 text-sm"
                      placeholder="e.g. ✦ 100% Certified Authentic"
                    />
                    <button
                      type="button"
                      onClick={() => removeTrustItem(index)}
                      className="rounded-lg p-2 text-xs text-red-500 hover:bg-red-500/10"
                      title="Remove item"
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: SECTION TITLES & BANNERS */}
          {activeTab === 'sections' && (
            <div className="space-y-8 rounded-2xl border border-charcoal-900/10 dark:border-gold-100/10 bg-white dark:bg-charcoal-900 p-6 shadow-sm">
              {/* Featured Section */}
              <div className="space-y-4 border-b border-charcoal-900/10 dark:border-gold-100/10 pb-6">
                <h3 className="font-display text-lg font-bold text-charcoal-900 dark:text-gold-50">
                  Featured Products Section Copy
                </h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-600 dark:text-gold-200">
                      Section Badge
                    </label>
                    <input
                      type="text"
                      value={content.featured?.badge || ''}
                      onChange={(e) => updateNestedState('featured.badge', e.target.value)}
                      className="input-field mt-1 w-full text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-600 dark:text-gold-200">
                      Section Heading
                    </label>
                    <input
                      type="text"
                      value={content.featured?.title || ''}
                      onChange={(e) => updateNestedState('featured.title', e.target.value)}
                      className="input-field mt-1 w-full text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-600 dark:text-gold-200">
                      Section Subtitle
                    </label>
                    <input
                      type="text"
                      value={content.featured?.subtitle || ''}
                      onChange={(e) => updateNestedState('featured.subtitle', e.target.value)}
                      className="input-field mt-1 w-full text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Maisons / Brands Section */}
              <div className="space-y-4 border-b border-charcoal-900/10 dark:border-gold-100/10 pb-6">
                <h3 className="font-display text-lg font-bold text-charcoal-900 dark:text-gold-50">
                  Brands / Maisons Section
                </h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-600 dark:text-gold-200">
                      Badge Text
                    </label>
                    <input
                      type="text"
                      value={content.brandsSection?.badge || ''}
                      onChange={(e) => updateNestedState('brandsSection.badge', e.target.value)}
                      className="input-field mt-1 w-full text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-600 dark:text-gold-200">
                      Main Heading
                    </label>
                    <input
                      type="text"
                      value={content.brandsSection?.title || ''}
                      onChange={(e) => updateNestedState('brandsSection.title', e.target.value)}
                      className="input-field mt-1 w-full text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Promotional Call-to-Action Banner */}
              <div className="space-y-4">
                <h3 className="font-display text-lg font-bold text-charcoal-900 dark:text-gold-50">
                  Bottom Promotional CTA Banner
                </h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-600 dark:text-gold-200">
                      Banner Heading
                    </label>
                    <input
                      type="text"
                      value={content.promoCta?.title || ''}
                      onChange={(e) => updateNestedState('promoCta.title', e.target.value)}
                      className="input-field mt-1 w-full text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-600 dark:text-gold-200">
                      Button Label
                    </label>
                    <input
                      type="text"
                      value={content.promoCta?.buttonText || ''}
                      onChange={(e) => updateNestedState('promoCta.buttonText', e.target.value)}
                      className="input-field mt-1 w-full text-sm"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-600 dark:text-gold-200">
                      Banner Subtitle Text
                    </label>
                    <textarea
                      rows={2}
                      value={content.promoCta?.subtitle || ''}
                      onChange={(e) => updateNestedState('promoCta.subtitle', e.target.value)}
                      className="input-field mt-1 w-full text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: BRANDING & FOOTER */}
          {activeTab === 'branding' && (
            <div className="space-y-8 rounded-2xl border border-charcoal-900/10 dark:border-gold-100/10 bg-white dark:bg-charcoal-900 p-6 shadow-sm">
              <div className="space-y-6 border-b border-charcoal-900/10 dark:border-gold-100/10 pb-6">
                <h2 className="font-display text-xl font-bold text-charcoal-900 dark:text-gold-50">
                  Site Branding
                </h2>

                <div className="grid gap-6 md:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-600 dark:text-gold-200">
                      Website Name / Title
                    </label>
                    <input
                      type="text"
                      value={content.branding?.siteName || ''}
                      onChange={(e) => updateNestedState('branding.siteName', e.target.value)}
                      className="input-field mt-1.5 w-full text-sm"
                      placeholder="e.g. ChronoHub"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-600 dark:text-gold-200">
                      Logo Highlight Text
                    </label>
                    <input
                      type="text"
                      value={content.branding?.highlightWord || ''}
                      onChange={(e) => updateNestedState('branding.highlightWord', e.target.value)}
                      className="input-field mt-1.5 w-full text-sm"
                      placeholder="e.g. Hub"
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-600 dark:text-gold-200">
                      Footer Tagline / About Description
                    </label>
                    <textarea
                      rows={3}
                      value={content.branding?.tagline || ''}
                      onChange={(e) => updateNestedState('branding.tagline', e.target.value)}
                      className="input-field mt-1.5 w-full text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Footer Column 1 & 2 Customizer */}
              <div className="space-y-6 border-b border-charcoal-900/10 dark:border-gold-100/10 pb-6">
                <h3 className="font-display text-lg font-bold text-charcoal-900 dark:text-gold-50">
                  Footer Navigation Columns
                </h3>

                <div className="grid gap-6 md:grid-cols-2">
                  {/* Column 1 */}
                  <div className="space-y-3 rounded-xl border border-charcoal-900/10 dark:border-gold-100/10 p-4">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-gold-500">
                      Column 1 Heading
                    </label>
                    <input
                      type="text"
                      value={content.footer?.col1Title || ''}
                      onChange={(e) => updateNestedState('footer.col1Title', e.target.value)}
                      className="input-field w-full text-sm font-bold"
                    />
                    <div className="space-y-2 pt-2">
                      <div className="flex items-center justify-between text-xs text-charcoal-500 dark:text-gold-100/60">
                        <span>Column 1 Links</span>
                        <button type="button" onClick={() => addFooterLink('col1Links')} className="text-gold-500 font-bold">+ Add</button>
                      </div>
                      {(content.footer?.col1Links || []).map((link, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={link}
                            onChange={(e) => handleFooterLinkChange('col1Links', idx, e.target.value)}
                            className="input-field flex-1 text-xs"
                          />
                          <button type="button" onClick={() => removeFooterLink('col1Links', idx)} className="text-xs text-red-500 p-1">🗑️</button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Column 2 */}
                  <div className="space-y-3 rounded-xl border border-charcoal-900/10 dark:border-gold-100/10 p-4">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-gold-500">
                      Column 2 Heading
                    </label>
                    <input
                      type="text"
                      value={content.footer?.col2Title || ''}
                      onChange={(e) => updateNestedState('footer.col2Title', e.target.value)}
                      className="input-field w-full text-sm font-bold"
                    />
                    <div className="space-y-2 pt-2">
                      <div className="flex items-center justify-between text-xs text-charcoal-500 dark:text-gold-100/60">
                        <span>Column 2 Links</span>
                        <button type="button" onClick={() => addFooterLink('col2Links')} className="text-gold-500 font-bold">+ Add</button>
                      </div>
                      {(content.footer?.col2Links || []).map((link, idx) => (
                        <div key={idx} className="flex items-center gap-2">
                          <input
                            type="text"
                            value={link}
                            onChange={(e) => handleFooterLinkChange('col2Links', idx, e.target.value)}
                            className="input-field flex-1 text-xs"
                          />
                          <button type="button" onClick={() => removeFooterLink('col2Links', idx)} className="text-xs text-red-500 p-1">🗑️</button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Copyright Text (Protected System Notice) */}
              <div className="rounded-xl border border-gold-400/20 bg-gold-500/5 p-4 space-y-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-gold-500">
                  Copyright Notice Text (Protected)
                </label>
                <div className="flex items-center justify-between rounded-xl border border-charcoal-900/10 dark:border-gold-100/10 bg-charcoal-900/10 dark:bg-charcoal-950/60 px-4 py-3 text-xs font-semibold text-charcoal-800 dark:text-gold-100">
                  <span>© {new Date().getFullYear()} {content.branding?.siteName || 'ChronoHub'}. Website Developed by JAYDIP.</span>
                  <span className="rounded-full bg-gold-400/20 px-2.5 py-0.5 text-[10px] font-bold text-gold-400 border border-gold-400/30">
                    🔒 Protected
                  </span>
                </div>
                <p className="text-[11px] text-charcoal-500 dark:text-gold-100/50">
                  This copyright attribution notice is protected system-wide and cannot be changed by Admin edits.
                </p>
              </div>
            </div>
          )}

          {/* Save Action Bar */}
          <div className="sticky bottom-4 z-20 flex items-center justify-between rounded-xl border border-gold-400/30 bg-charcoal-950/90 p-4 shadow-2xl backdrop-blur-md">
            <span className="text-xs text-gold-100/70">
              Changes will save to Cloud Firestore & update the live website immediately.
            </span>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary !bg-gold-400 !text-charcoal-950 hover:!bg-gold-300 font-bold text-sm !px-6 !py-3 shadow-luxe"
            >
              {saving ? 'Saving Changes...' : '💾 Save All Changes'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
