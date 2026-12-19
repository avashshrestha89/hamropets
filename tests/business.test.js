import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  TIER_LIMITS, PUBLIC_COLUMNS, MEDIA_BASE, slugify, uniqueSlug, cleanText,
  normalizePhotos, normalizeServices, normalizeProducts,
  escapeHtml, buildLocalBusinessJsonLd,
} from '../lib/business.js'
import { generateEditToken, hashToken } from '../lib/businessTokens.js'

test('slugify joins name and district', () => {
  assert.equal(slugify('Pet Care Clinic', 'Kathmandu'), 'pet-care-clinic-kathmandu')
})

test('slugify strips non-ASCII and symbols', () => {
  assert.equal(slugify('पशु क्लिनिक!!', 'Lalitpur'), 'lalitpur')
  assert.equal(slugify('!!!', ''), 'business')
})

test('slugify caps at 60 chars with no trailing dash', () => {
  const s = slugify('a'.repeat(100), 'Kathmandu')
  assert.ok(s.length <= 60)
  assert.ok(!s.endsWith('-'))
})

test('uniqueSlug adds numbers', () => {
  assert.equal(uniqueSlug('a', ['a', 'a-2']), 'a-3')
  assert.equal(uniqueSlug('a', ['b']), 'a')
})

test('cleanText trims, collapses spaces, caps length, returns empty for non-strings', () => {
  assert.equal(cleanText('  hi   there  ', 50), 'hi there')
  assert.equal(cleanText('abcdef', 3), 'abc')
  assert.equal(cleanText(42, 10), '')
  assert.equal(cleanText(null, 10), '')
})

test('normalizeServices drops empty names and trims to the tier limit', () => {
  const list = Array.from({ length: 5 }, (_, i) => ({ name: `S${i}`, price: '100' }))
  list.push({ name: '   ', price: '5' })
  assert.equal(normalizeServices(list, 'basic').length, 3)
  assert.equal(normalizeServices(list, 'verified').length, 5)
  assert.deepEqual(normalizeServices('nope', 'basic'), [])
})

test('normalizeProducts returns none on basic and caps verified at 12', () => {
  const list = Array.from({ length: 20 }, (_, i) => ({ name: `P${i}`, price: '1', photo: MEDIA_BASE + 'businesses/a.jpg' }))
  assert.deepEqual(normalizeProducts(list, 'basic'), [])
  assert.equal(normalizeProducts(list, 'verified').length, 12)
})

test('normalizeProducts drops photos outside our media host', () => {
  const out = normalizeProducts([{ name: 'X', price: '', photo: 'https://evil.com/a.jpg' }], 'verified')
  assert.equal(out[0].photo, '')
})

test('normalizePhotos keeps only MEDIA_BASE urls', () => {
  const out = normalizePhotos([MEDIA_BASE + 'businesses/a.jpg', 'javascript:alert(1)', 'https://evil.com/a.jpg'], 'verified')
  assert.deepEqual(out, [MEDIA_BASE + 'businesses/a.jpg'])
  assert.equal(normalizePhotos(Array(10).fill(MEDIA_BASE + 'x.jpg'), 'basic').length, 3)
})

test('token hash is stable and tokens are unique', () => {
  const a = generateEditToken()
  const b = generateEditToken()
  assert.notEqual(a, b)
  assert.equal(a.length, 43)
  assert.match(a, /^[A-Za-z0-9_-]+$/)
  assert.equal(hashToken(a).length, 64)
  assert.equal(hashToken(a), hashToken(a))
  assert.notEqual(hashToken(a), hashToken(b))
})

test('PUBLIC_COLUMNS has no owner or secret fields', () => {
  assert.ok(!PUBLIC_COLUMNS.includes('owner_'))
  assert.ok(!PUBLIC_COLUMNS.includes('token'))
  assert.ok(PUBLIC_COLUMNS.includes('slug'))
})

test('TIER_LIMITS match the approved design', () => {
  assert.deepEqual(TIER_LIMITS.basic, { photos: 3, services: 3, products: 0 })
  assert.deepEqual(TIER_LIMITS.verified, { photos: 8, services: 10, products: 12 })
  assert.deepEqual(TIER_LIMITS.featured, { photos: 8, services: 10, products: 12 })
})

test('escapeHtml escapes < > & " and apostrophe', () => {
  assert.equal(escapeHtml(`<a href="x">&'</a>`), '&lt;a href=&quot;x&quot;&gt;&amp;&#39;&lt;/a&gt;')
})

test('JSON-LD has LocalBusiness type, name, telephone and page url', () => {
  const ld = buildLocalBusinessJsonLd({ business_name: 'Vet One', slug: 'vet-one-kathmandu', phone: '01-4000000', address: 'Road 1', district: 'Kathmandu' }, 'https://www.hamropets.com')
  assert.equal(ld['@type'], 'LocalBusiness')
  assert.equal(ld.name, 'Vet One')
  assert.equal(ld.telephone, '01-4000000')
  assert.equal(ld.url, 'https://www.hamropets.com/vets/vet-one-kathmandu')
})

import { buildVetUpdate } from '../lib/business.js'

test('buildVetUpdate rejects an invalid tier', () => {
  assert.equal(buildVetUpdate({ id: 'x', tier: 'gold' }, 'basic').error, 'Invalid tier')
})

test('buildVetUpdate sets verified from tier', () => {
  assert.equal(buildVetUpdate({ tier: 'verified' }, 'basic').data.verified, true)
  assert.equal(buildVetUpdate({ tier: 'featured' }, 'basic').data.verified, true)
  assert.equal(buildVetUpdate({ tier: 'basic' }, 'featured').data.verified, false)
})

test('buildVetUpdate trims lists to the new tier, falls back to current tier', () => {
  const services = Array.from({ length: 5 }, (_, i) => ({ name: `S${i}`, price: '' }))
  assert.equal(buildVetUpdate({ tier: 'basic', services }, 'verified').data.services.length, 3)
  assert.equal(buildVetUpdate({ services }, 'verified').data.services.length, 5)
})

test('buildVetUpdate accepts only known statuses', () => {
  assert.equal(buildVetUpdate({ status: 'approved' }, 'basic').data.status, 'approved')
  assert.equal(buildVetUpdate({ status: 'deleted' }, 'basic').error, 'Invalid status')
})

test('buildVetUpdate errors when there is nothing to update', () => {
  assert.equal(buildVetUpdate({ id: 'x' }, 'basic').error, 'Nothing to update')
})

test('buildVetUpdate ignores unknown fields and rejects non-https logo urls', () => {
  assert.equal(buildVetUpdate({ owner_phone: '1', about: 'hi' }, 'basic').data.owner_phone, undefined)
  assert.equal(buildVetUpdate({ logo_url: 'javascript:alert(1)' }, 'basic').error, 'Invalid logo_url')
  assert.equal(buildVetUpdate({ logo_url: 'https://res.cloudinary.com/a.jpg' }, 'basic').data.logo_url, 'https://res.cloudinary.com/a.jpg')
})

import { buildNewListing } from '../lib/business.js'

const goodBody = { businessName: 'Pet Care Clinic', category: 'Vet Clinic', phone: '01-4000000', address: 'Road 1', district: 'Kathmandu', ownerName: 'Sita', ownerPhone: '9800000000', email: 'clinic@example.com', description: 'We care for pets' }

test('buildNewListing requires name, phone, owner name and owner phone', () => {
  assert.equal(buildNewListing({ ...goodBody, ownerPhone: '  ' }, []).error, 'Missing required fields')
  assert.equal(buildNewListing({ ...goodBody, businessName: '' }, []).error, 'Missing required fields')
})

test('buildNewListing stores basic and pending but remembers the requested tier', () => {
  const out = buildNewListing({ ...goodBody, tier: 'verified' }, [])
  assert.equal(out.row.tier, 'basic')
  assert.equal(out.row.status, 'pending')
  assert.equal(out.row.verified, false)
  assert.equal(out.requestedTier, 'verified')
  assert.equal(buildNewListing({ ...goodBody, tier: 'gold' }, []).requestedTier, 'basic')
})

test('buildNewListing keeps lists up to the requested tier limit', () => {
  const services = Array.from({ length: 12 }, (_, i) => ({ name: `S${i}`, price: '' }))
  assert.equal(buildNewListing({ ...goodBody, tier: 'verified', services }, []).row.services.length, 10)
  assert.equal(buildNewListing({ ...goodBody, services }, []).row.services.length, 3)
})

test('buildNewListing maps categories and falls back to other', () => {
  assert.equal(buildNewListing(goodBody, []).row.category, 'vet_clinic')
  assert.equal(buildNewListing({ ...goodBody, category: 'Pet Shop' }, []).row.category, 'pet_shop')
  assert.equal(buildNewListing({ ...goodBody, category: 'Dog Trainer' }, []).row.category, 'dog_trainer')
  assert.equal(buildNewListing({ ...goodBody, category: 'Zoo' }, []).row.category, 'other')
  assert.equal(buildNewListing({ ...goodBody, category: undefined }, []).row.category, 'other')
})

test('buildNewListing makes a unique slug and caps long names', () => {
  assert.equal(buildNewListing(goodBody, []).row.slug, 'pet-care-clinic-kathmandu')
  assert.equal(buildNewListing(goodBody, ['pet-care-clinic-kathmandu']).row.slug, 'pet-care-clinic-kathmandu-2')
  assert.equal(buildNewListing({ ...goodBody, businessName: 'x'.repeat(500) }, []).row.business_name.length, 120)
})

test('buildNewListing drops non-https logo and map links', () => {
  const out = buildNewListing({ ...goodBody, logoUrl: 'javascript:alert(1)', googleMapsUrl: 'http://x.com' }, [])
  assert.equal(out.row.logo_url, null)
  assert.equal(out.row.google_maps_url, null)
})

import { buildOwnerEdit } from '../lib/business.js'

const current = { tier: 'basic', logo_url: 'https://res.cloudinary.com/old/logo.jpg', cover_url: null }

test('buildOwnerEdit ignores fields owners may not change', () => {
  const out = buildOwnerEdit({ about: 'hi', tier: 'featured', status: 'approved', slug: 'x', business_name: 'New', verified: true, owner_phone: '1', email: 'a@b.c' }, current)
  assert.deepEqual(Object.keys(out.data), ['about'])
})

test('buildOwnerEdit trims lists to the listing tier, not a tier sent by the owner', () => {
  const services = Array.from({ length: 8 }, (_, i) => ({ name: `S${i}`, price: '' }))
  assert.equal(buildOwnerEdit({ services, tier: 'featured' }, current).data.services.length, 3)
  assert.equal(buildOwnerEdit({ services }, { ...current, tier: 'verified' }).data.services.length, 8)
})

test('buildOwnerEdit rejects an empty phone', () => {
  assert.equal(buildOwnerEdit({ phone: '   ' }, current).error, 'Phone is required')
})

test('buildOwnerEdit keeps an unchanged old logo but only accepts new ones from our media host', () => {
  assert.equal(buildOwnerEdit({ logo_url: current.logo_url }, current).data.logo_url, current.logo_url)
  assert.equal(buildOwnerEdit({ logo_url: MEDIA_BASE + 'businesses/a.jpg' }, current).data.logo_url, MEDIA_BASE + 'businesses/a.jpg')
  assert.equal(buildOwnerEdit({ logo_url: 'https://evil.com/a.jpg' }, current).error, 'Invalid logo_url')
  assert.equal(buildOwnerEdit({ cover_url: '' }, current).data.cover_url, null)
})

test('buildOwnerEdit errors when nothing editable is sent and caps about', () => {
  assert.equal(buildOwnerEdit({ tier: 'featured' }, current).error, 'Nothing to update')
  assert.equal(buildOwnerEdit({ about: 'a'.repeat(5000) }, current).data.about.length, 3000)
})

test('buildOwnerEdit only accepts https map links', () => {
  assert.equal(buildOwnerEdit({ google_maps_url: 'http://maps.example' }, current).data.google_maps_url, null)
  assert.equal(buildOwnerEdit({ google_maps_url: 'https://maps.app.goo.gl/x' }, current).data.google_maps_url, 'https://maps.app.goo.gl/x')
})

// ---- required email/description and weekly hours ----
import { buildHoursText, cleanLines, DAYS } from '../lib/business.js'

test('buildHoursText lists each open day on its own line and skips closed days', () => {
  const sched = DAYS.map(() => ({ open: '', close: '' }))
  sched[0] = { open: '9:00 AM', close: '6:00 PM' }
  sched[1] = { open: '10:00 AM', close: '5:30 PM' }
  assert.equal(buildHoursText(sched), 'Sun 9:00 AM - 6:00 PM\nMon 10:00 AM - 5:30 PM\nTue Closed\nWed Closed\nThu Closed\nFri Closed\nSat Closed')
})

test('buildHoursText returns empty string when every day is closed or schedule is bad', () => {
  assert.equal(buildHoursText(DAYS.map(() => ({ open: '', close: '' }))), '')
  assert.equal(buildHoursText(null), '')
})

test('buildHoursText treats an open time with no closing time as closed', () => {
  const sched = DAYS.map(() => ({ open: '', close: '' }))
  sched[0] = { open: '9:00 AM', close: '' }
  assert.equal(buildHoursText(sched), '')
})

test('cleanLines keeps line breaks but trims each line', () => {
  assert.equal(cleanLines('  Sun 9 AM  \n\n Mon   10 AM ', 300), 'Sun 9 AM\nMon 10 AM')
  assert.equal(cleanLines(5, 300), '')
})

test('buildNewListing keeps hours line breaks', () => {
  const r = buildNewListing({ ...goodBody, email: 'a@b.com', description: 'x', hours: 'Sun 9:00 AM - 6:00 PM\nMon Closed' }, [])
  assert.equal(r.row.hours, 'Sun 9:00 AM - 6:00 PM\nMon Closed')
})

test('buildNewListing requires a valid business email and a description', () => {
  assert.equal(buildNewListing({ ...goodBody, email: '', description: 'x' }, []).error, 'Missing required fields')
  assert.equal(buildNewListing({ ...goodBody, email: 'not-an-email', description: 'x' }, []).error, 'Missing required fields')
  assert.equal(buildNewListing({ ...goodBody, email: 'a@b.com', description: '  ' }, []).error, 'Missing required fields')
  assert.ok(buildNewListing({ ...goodBody, email: 'a@b.com', description: 'We treat pets' }, []).row)
})

import { isValidEmail } from '../lib/business.js'
test('isValidEmail accepts normal addresses and rejects junk', () => {
  assert.equal(isValidEmail('clinic@example.com'), true)
  assert.equal(isValidEmail('  pets.care@mail.co.np '), true)
  assert.equal(isValidEmail('sita@gmail.com'), true)
  assert.equal(isValidEmail('no-at-sign.com'), false)
  assert.equal(isValidEmail('a@b'), false)
  assert.equal(isValidEmail(''), false)
  assert.equal(isValidEmail(null), false)
})

import { addMonthsISO } from '../lib/business.js'
test('addMonthsISO adds calendar months and clamps to month end', () => {
  assert.equal(addMonthsISO('2026-12-19', 3), '2027-03-19')
  assert.equal(addMonthsISO('2026-11-30', 3), '2027-02-28')
  assert.equal(addMonthsISO('2026-01-31', 1), '2026-02-28')
  assert.equal(addMonthsISO('garbage', 3), null)
})

test('buildVetUpdate accepts tier_until as a date or null and rejects junk', () => {
  assert.equal(buildVetUpdate({ tier_until: '2027-03-19' }, 'verified').data.tier_until, '2027-03-19')
  assert.equal(buildVetUpdate({ tier_until: null }, 'verified').data.tier_until, null)
  assert.equal(buildVetUpdate({ tier_until: 'tomorrow' }, 'verified').error, 'Invalid tier_until')
})
