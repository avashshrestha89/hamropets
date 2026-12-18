// Pure helpers for business pages. No network, no database.

export const MEDIA_BASE = 'https://media.hamropets.com/'
const MEDIA_URL = /^https:\/\/media\.hamropets\.com\/[A-Za-z0-9._\/-]+$/

export const TIER_LIMITS = {
  basic: { photos: 3, services: 3, products: 0 },
  verified: { photos: 8, services: 10, products: 12 },
  featured: { photos: 8, services: 10, products: 12 },
}

const limitsFor = (tier) => TIER_LIMITS[tier] || TIER_LIMITS.basic

// Columns safe to send to any visitor. No owner_* fields, no secrets.
export const PUBLIC_COLUMNS = [
  'id', 'business_name', 'slug', 'category', 'phone', 'whatsapp', 'email', 'address',
  'district', 'description', 'about', 'hours', 'google_maps_url', 'tier', 'verified',
  'logo_url', 'cover_url', 'photos', 'services', 'products', 'created_at',
].join(', ')

export function slugify(name, district) {
  const base = `${name || ''} ${district || ''}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '')
  return base || 'business'
}

export function uniqueSlug(base, taken) {
  const used = new Set(taken || [])
  if (!used.has(base)) return base
  let n = 2
  while (used.has(`${base}-${n}`)) n++
  return `${base}-${n}`
}

export function cleanText(value, max) {
  if (typeof value !== 'string') return ''
  return value.replace(/\s+/g, ' ').trim().slice(0, max)
}

export function normalizePhotos(list, tier) {
  if (!Array.isArray(list)) return []
  return list
    .filter((u) => typeof u === 'string' && MEDIA_URL.test(u))
    .slice(0, limitsFor(tier).photos)
}

export function normalizeServices(list, tier) {
  if (!Array.isArray(list)) return []
  return list
    .map((s) => ({ name: cleanText(s && s.name, 80), price: cleanText(s && s.price, 40) }))
    .filter((s) => s.name)
    .slice(0, limitsFor(tier).services)
}

export function normalizeProducts(list, tier) {
  if (!Array.isArray(list)) return []
  return list
    .map((p) => ({
      name: cleanText(p && p.name, 80),
      price: cleanText(p && p.price, 40),
      photo: p && typeof p.photo === 'string' && MEDIA_URL.test(p.photo) ? p.photo : '',
    }))
    .filter((p) => p.name)
    .slice(0, limitsFor(tier).products)
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function buildLocalBusinessJsonLd(listing, siteUrl) {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: listing.business_name,
    url: `${siteUrl}/vets/${listing.slug}`,
    telephone: listing.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: listing.address || '',
      addressLocality: listing.district || '',
      addressCountry: 'NP',
    },
  }
  if (listing.logo_url) ld.image = listing.logo_url
  if (listing.description) ld.description = listing.description
  return ld
}

const STATUSES = ['pending', 'approved', 'rejected']

// Turns an admin edit request into a safe database update. Returns { data } or { error }.
export function buildVetUpdate(body, currentTier) {
  const b = body || {}
  const data = {}

  if (b.tier !== undefined && !TIER_LIMITS[b.tier]) return { error: 'Invalid tier' }
  if (b.status !== undefined && !STATUSES.includes(b.status)) return { error: 'Invalid status' }
  const tier = b.tier !== undefined ? b.tier : (TIER_LIMITS[currentTier] ? currentTier : 'basic')

  if (b.status !== undefined) data.status = b.status
  if (b.tier !== undefined) {
    data.tier = b.tier
    data.verified = b.tier !== 'basic'
  } else if (typeof b.verified === 'boolean') {
    data.verified = b.verified
  }
  if (b.about !== undefined) data.about = cleanText(b.about, 3000)
  if (b.hours !== undefined) data.hours = cleanText(b.hours, 300)
  for (const key of ['logo_url', 'cover_url']) {
    if (b[key] === undefined) continue
    const url = typeof b[key] === 'string' ? b[key].trim() : ''
    if (url && !/^https:\/\//.test(url)) return { error: `Invalid ${key}` }
    data[key] = url || null
  }
  if (b.services !== undefined) data.services = normalizeServices(b.services, tier)
  if (b.products !== undefined) data.products = normalizeProducts(b.products, tier)
  if (b.photos !== undefined) data.photos = normalizePhotos(b.photos, tier)

  if (Object.keys(data).length === 0) return { error: 'Nothing to update' }
  return { data }
}
