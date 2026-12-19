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

// Like cleanText but keeps line breaks, one trimmed line per row (used for opening hours).
export function cleanLines(value, max) {
  if (typeof value !== 'string') return ''
  return value.split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean).join('\n').slice(0, max)
}

export function isValidEmail(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
}

// Switch off the founding-business banner on the signup form by setting this to false.
export const FOUNDING_OFFER_ACTIVE = true

// 'YYYY-MM-DD' plus n calendar months, clamped to the last day of a shorter month. null if the date is bad.
export function addMonthsISO(iso, n) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '')
  if (!m) return null
  const y = +m[1], mo = +m[2] - 1, d = +m[3]
  const total = mo + n
  const ty = y + Math.floor(total / 12), tm = ((total % 12) + 12) % 12
  const last = new Date(Date.UTC(ty, tm + 1, 0)).getUTCDate()
  return `${ty}-${String(tm + 1).padStart(2, '0')}-${String(Math.min(d, last)).padStart(2, '0')}`
}

export const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

// 30-minute choices from 5:00 AM to 11:30 PM, as '9:00 AM' strings.
export const TIME_OPTIONS = (() => {
  const out = []
  for (let m = 5 * 60; m < 24 * 60; m += 30) {
    const h24 = Math.floor(m / 60)
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12
    out.push(`${h12}:${m % 60 === 0 ? '00' : '30'} ${h24 < 12 ? 'AM' : 'PM'}`)
  }
  return out
})()

// schedule: 7 items { open, close } in DAYS order; open '' means closed. Returns '' if nothing is open.
export function buildHoursText(schedule) {
  if (!Array.isArray(schedule) || schedule.length !== 7) return ''
  const isOpen = (d) => d && TIME_OPTIONS.includes(d.open) && TIME_OPTIONS.includes(d.close)
  if (!schedule.some(isOpen)) return ''
  return DAYS.map((day, i) => (isOpen(schedule[i]) ? `${day} ${schedule[i].open} - ${schedule[i].close}` : `${day} Closed`)).join('\n')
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
  if (b.tier_until !== undefined) {
    if (b.tier_until !== null && !/^\d{4}-\d{2}-\d{2}$/.test(String(b.tier_until))) return { error: 'Invalid tier_until' }
    data.tier_until = b.tier_until
  }
  if (b.about !== undefined) data.about = cleanText(b.about, 3000)
  if (b.hours !== undefined) data.hours = cleanLines(b.hours, 300)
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

const CATEGORIES = ['vet_clinic', 'grooming', 'pet_boarding', 'pet_shop', 'dog_trainer', 'other']
const httpsOrNull = (u) => (typeof u === 'string' && /^https:\/\//.test(u.trim()) ? u.trim() : null)

// Turns the public signup form into a pending database row. Returns { row, requestedTier } or { error }.
export function buildNewListing(body, takenSlugs) {
  const b = body || {}
  const businessName = cleanText(b.businessName, 120)
  const phone = cleanText(b.phone, 30)
  const ownerName = cleanText(b.ownerName, 120)
  const ownerPhone = cleanText(b.ownerPhone, 30)
  const email = cleanText(b.email, 120)
  const description = cleanText(b.description, 2000)
  if (!businessName || !phone || !ownerName || !ownerPhone) return { error: 'Missing required fields' }
  if (!isValidEmail(email) || !description) return { error: 'Missing required fields' }

  const wanted = cleanText(b.category, 40).toLowerCase().replace(/\s+/g, '_')
  const category = CATEGORIES.includes(wanted) ? wanted : 'other'
  const requestedTier = TIER_LIMITS[b.tier] ? b.tier : 'basic'
  const district = cleanText(b.district, 60)

  return {
    requestedTier,
    row: {
      business_name: businessName,
      slug: uniqueSlug(slugify(businessName, district), takenSlugs),
      category,
      phone,
      whatsapp: cleanText(b.whatsapp, 30) || null,
      email,
      address: cleanText(b.address, 200),
      district,
      description,
      about: cleanText(b.about, 3000) || null,
      hours: cleanLines(b.hours, 300) || null,
      google_maps_url: httpsOrNull(b.googleMapsUrl),
      logo_url: httpsOrNull(b.logoUrl),
      cover_url: httpsOrNull(b.coverUrl),
      photos: normalizePhotos(b.photos, requestedTier),
      services: normalizeServices(b.services, requestedTier),
      products: normalizeProducts(b.products, requestedTier),
      tier: 'basic',
      verified: false,
      status: 'pending',
      owner_name: ownerName,
      owner_phone: ownerPhone,
      owner_email: cleanText(b.ownerEmail, 120) || null,
    },
  }
}

// Fields an owner may change through their private edit link. Name, slug, tier, status and owner details are never editable here.
export function buildOwnerEdit(fields, current) {
  const f = fields || {}
  const cur = current || {}
  const tier = TIER_LIMITS[cur.tier] ? cur.tier : 'basic'
  const data = {}

  if (f.phone !== undefined) {
    const phone = cleanText(f.phone, 30)
    if (!phone) return { error: 'Phone is required' }
    data.phone = phone
  }
  if (f.whatsapp !== undefined) data.whatsapp = cleanText(f.whatsapp, 30) || null
  if (f.address !== undefined) data.address = cleanText(f.address, 200)
  if (f.about !== undefined) data.about = cleanText(f.about, 3000)
  if (f.hours !== undefined) data.hours = cleanLines(f.hours, 300)
  if (f.google_maps_url !== undefined) data.google_maps_url = httpsOrNull(f.google_maps_url)
  for (const key of ['logo_url', 'cover_url']) {
    if (f[key] === undefined) continue
    const url = typeof f[key] === 'string' ? f[key].trim() : ''
    if (url && url !== (cur[key] || '').trim() && !MEDIA_URL.test(url)) return { error: `Invalid ${key}` }
    data[key] = url || null
  }
  if (f.services !== undefined) data.services = normalizeServices(f.services, tier)
  if (f.products !== undefined) data.products = normalizeProducts(f.products, tier)
  if (f.photos !== undefined) data.photos = normalizePhotos(f.photos, tier)

  if (Object.keys(data).length === 0) return { error: 'Nothing to update' }
  return { data }
}
