// Google Analytics 4 events. Safe to call anywhere: does nothing when GA is not loaded or is blocked.
// Never pass names, phone numbers or other personal details in params.
export function trackEvent(name, params = {}) {
  try {
    if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
      window.gtag('event', name, params)
    }
  } catch (e) { /* tracking must never break the page */ }
}

// Returns the event name for a link the visitor tapped, or null when it is not one we track.
export function linkEventFor(href) {
  if (typeof href !== 'string') return null
  if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href)) return 'whatsapp_tap'
  if (/^tel:/i.test(href)) return 'phone_tap'
  return null
}

// Short, fixed names only (letters, digits, _ and -), so free text can never reach GA.
const SAFE_NAME = /^[a-z0-9_-]{1,40}$/i
export function safeLabel(value) {
  return typeof value === 'string' && SAFE_NAME.test(value) ? value : null
}

// Which homepage area a tap came from, read from the nearest data-section attribute.
export function sectionOf(el) {
  const s = el && el.closest && el.closest('[data-section]')
  return (s && safeLabel(s.getAttribute('data-section'))) || 'none'
}

// Remembers which event keys were already sent in this page view.
export function createOnceGuard() {
  const seen = new Set()
  return function once(key) {
    if (seen.has(key)) return false
    seen.add(key)
    return true
  }
}

// One shared guard per page view for funnel events (form start, steps, profile views).
let pageGuard = createOnceGuard()
export function resetPageGuard() { pageGuard = createOnceGuard() }
export function trackOnce(key, name, params = {}) {
  if (!pageGuard(key)) return false
  trackEvent(name, params)
  return true
}
