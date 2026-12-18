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
