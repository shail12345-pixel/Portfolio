import { useCallback, useEffect, useState } from 'react'
import type { ObjectId } from './objects'
import { SECTIONS, sectionFromHash, type SectionId } from './sections'

type Open = { section: SectionId; object: ObjectId }

function fromAddress(): Open | null {
  const section = sectionFromHash(window.location.hash)
  return section && { section, object: SECTIONS[section].object }
}

/**
 * The open section, kept in step with the address. Links go straight to a
 * section, and the browser's back button closes it.
 */
export function useSection() {
  const [open, setOpen] = useState(fromAddress)

  useEffect(() => {
    const sync = () =>
      setOpen((current) => {
        const next = fromAddress()
        // The same section may be open on another of its drums
        return next?.section === current?.section ? current : next
      })
    // Covers back, forward, and editing the address by hand
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  const openSection = useCallback((section: SectionId, object?: ObjectId) => {
    const { pathname, search, hash } = window.location
    const address = `${pathname}${search}#${section}`
    // One step of history for the whole visit to the cards, however many they see
    if (sectionFromHash(hash)) window.history.replaceState(window.history.state, '', address)
    else window.history.pushState({ openedHere: true }, '', address)
    setOpen({ section, object: object ?? SECTIONS[section].object })
  }, [])

  const closeSection = useCallback(() => {
    if (window.history.state?.openedHere) {
      window.history.back()
    } else {
      // They arrived on a link to this section, so back would leave the site
      window.history.replaceState(null, '', window.location.pathname + window.location.search)
    }
    setOpen(null)
  }, [])

  return { open, openSection, closeSection }
}
