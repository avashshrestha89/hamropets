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
  return null
}
