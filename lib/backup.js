import { timingSafeEqual } from 'crypto'

// Live tables saved by the weekly backup. Temporary backup_* copies are left out on purpose.
export const BACKUP_TABLES = [
  'pet_listings',
  'vet_listings',
  'lost_found',
  'walker_applications',
  'booking_inquiries',
  'adoption_applications',
  'collaborate',
  'groomer_applications',
  'vet_listing_edit_tokens',
]

export const KEEP_BACKUPS = 8

export function backupKey(date = new Date()) {
  return `db/${date.toISOString().slice(0, 10)}.json.gz`
}

// Returns the db backup keys older than the newest `keep`. Anything outside db/ is never returned.
export function keysToPrune(keys, keep = KEEP_BACKUPS) {
  const dbKeys = keys.filter(k => /^db\/\d{4}-\d{2}-\d{2}\.json\.gz$/.test(k)).sort()
  return keep > 0 ? dbKeys.slice(0, Math.max(0, dbKeys.length - keep)) : dbKeys
}

// Vercel Cron sends "Authorization: Bearer <CRON_SECRET>". Fails closed when the secret is missing.
export function isCronAuthorized(header, secret) {
  if (!secret || !header) return false
  const expected = Buffer.from(`Bearer ${secret}`)
  const got = Buffer.from(String(header))
  return got.length === expected.length && timingSafeEqual(got, expected)
}
