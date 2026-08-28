import { createContext, useContext, useEffect, useState } from 'react'
import {
  DEFAULT_SITE_CONTENT,
  getSiteContent,
  updateSiteContent,
  resetSiteContent,
} from '../services/siteContentService'
import toast from 'react-hot-toast'

const SiteContentContext = createContext({
  siteContent: DEFAULT_SITE_CONTENT,
  updateContent: async () => {},
  resetContent: async () => {},
  loading: true,
})

export function SiteContentProvider({ children }) {
  const [siteContent, setSiteContent] = useState(DEFAULT_SITE_CONTENT)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let isMounted = true

    async function loadContent() {
      const content = await getSiteContent()
      if (isMounted) {
        setSiteContent(content)
        setLoading(false)
      }
    }

    loadContent()

    function handleContentUpdate(e) {
      if (e.detail) {
        setSiteContent(e.detail)
      }
    }

    window.addEventListener('chronohub:siteContentUpdated', handleContentUpdate)
    return () => {
      isMounted = false
      window.removeEventListener('chronohub:siteContentUpdated', handleContentUpdate)
    }
  }, [])

  async function handleUpdateContent(newContent) {
    try {
      const updated = await updateSiteContent(newContent)
      setSiteContent(updated)
      toast.success('Website text and photos updated successfully!')
      return updated
    } catch (err) {
      toast.error(`Failed to update site content: ${err.message}`)
      throw err
    }
  }

  async function handleResetContent() {
    try {
      const reset = await resetSiteContent()
      setSiteContent(reset)
      toast.success('Website content reset to factory defaults!')
      return reset
    } catch (err) {
      toast.error(`Failed to reset site content: ${err.message}`)
      throw err
    }
  }

  return (
    <SiteContentContext.Provider
      value={{
        siteContent,
        updateContent: handleUpdateContent,
        resetContent: handleResetContent,
        loading,
      }}
    >
      {children}
    </SiteContentContext.Provider>
  )
}

export function useSiteContent() {
  return useContext(SiteContentContext)
}
