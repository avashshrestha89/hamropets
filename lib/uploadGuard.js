// Extra protection for /api/upload. The public forms (submit a pet, lost & found, walkers,
// business listings) upload without a login, so the endpoint cannot simply require one.
// These checks stop the easy kinds of abuse without breaking those forms:
//   1. Same-site: the request must come from a HamroPets page (Origin or Referer header).
//   2. The 'admin' folder needs the admin session cookie.
//   3. Videos are checked by their content, like images already are.
//   4. A per-visitor rate limit (best effort: each server instance keeps its own count).

const ALLOWED_HOSTS = new Set(['hamropets.com', 'www.hamropets.com', 'localhost', '127.0.0.1'])

// Vercel preview and production URLs for this project, e.g. hamropets-abc123-team.vercel.app
const VERCEL_HOST = /^hamropets(-[a-z0-9-]+)?\.vercel\.app$/i

export function hostAllowed(host, extraHosts = []) {
  if (!host) return false
  const h = String(host).toLowerCase()
  return ALLOWED_HOSTS.has(h) || VERCEL_HOST.test(h) || extraHosts.includes(h)
}

function hostOf(url) {
  try { return new URL(url).hostname } catch { return null }
}

// True when the browser says the request came from one of our own pages.
// Browsers always send Origin on a POST fetch; Referer is the fallback.
export function isSameSite(headers = {}, extraHosts = []) {
  const origin = headers.origin
  if (origin) return hostAllowed(hostOf(origin), extraHosts)
  const referer = headers.referer || headers.referrer
  if (referer) return hostAllowed(hostOf(referer), extraHosts)
  return false
}

const hasBytes = (buffer, offset, bytes) =>
  buffer.length >= offset + bytes.length && bytes.every((byte, i) => buffer[offset + i] === byte)

// MP4 / MOV family: 'ftyp' box at byte 4. WebM / Matroska: EBML header 1A 45 DF A3.
export const VIDEO_MAGIC = {
  'video/mp4': (buffer) => hasBytes(buffer, 4, [0x66, 0x74, 0x79, 0x70]),
  'video/webm': (buffer) => hasBytes(buffer, 0, [0x1a, 0x45, 0xdf, 0xa3]),
}

export function clientIp(req) {
  const fwd = req.headers?.['x-forwarded-for']
  if (typeof fwd === 'string' && fwd) return fwd.split(',')[0].trim()
  return req.headers?.['x-real-ip'] || req.socket?.remoteAddress || 'unknown'
}

// Sliding-window limiter. Returns { allowed, retryAfterSec }.
export function createRateLimiter({ limit = 20, windowMs = 10 * 60 * 1000, now = () => Date.now() } = {}) {
  const hits = new Map()
  return function check(key) {
    const t = now()
    const list = (hits.get(key) || []).filter((ts) => t - ts < windowMs)
    if (list.length >= limit) {
      hits.set(key, list)
      return { allowed: false, retryAfterSec: Math.ceil((windowMs - (t - list[0])) / 1000) }
    }
    list.push(t)
    hits.set(key, list)
    // Keep memory bounded on a long-lived instance.
    if (hits.size > 5000) for (const k of hits.keys()) { hits.delete(k); if (hits.size <= 4000) break }
    return { allowed: true, retryAfterSec: 0 }
  }
}
