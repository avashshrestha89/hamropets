import test from 'node:test'
import assert from 'node:assert/strict'
import { trackEvent, linkEventFor } from '../lib/analytics.js'

test('trackEvent does nothing when there is no window or no gtag', () => {
  assert.doesNotThrow(() => trackEvent('submit_pet'))
  globalThis.window = {}
  assert.doesNotThrow(() => trackEvent('submit_pet'))
  delete globalThis.window
})

test('trackEvent sends the event name and params to gtag', () => {
  const calls = []
  globalThis.window = { gtag: (...a) => calls.push(a) }
  trackEvent('submit_pet', { boost_tier: 'free' })
  trackEvent('list_business')
  delete globalThis.window
  assert.deepEqual(calls, [
    ['event', 'submit_pet', { boost_tier: 'free' }],
    ['event', 'list_business', {}],
  ])
})

test('trackEvent never throws when gtag throws', () => {
  globalThis.window = { gtag: () => { throw new Error('blocked') } }
  assert.doesNotThrow(() => trackEvent('x'))
  delete globalThis.window
})

test('linkEventFor names WhatsApp and phone links and nothing else', () => {
  assert.equal(linkEventFor('https://wa.me/9779851405178?text=hi'), 'whatsapp_tap')
  assert.equal(linkEventFor('https://wa.me/?text=share'), 'whatsapp_tap')
  assert.equal(linkEventFor('https://api.whatsapp.com/send?phone=1'), 'whatsapp_tap')
  assert.equal(linkEventFor('tel:9851405178'), 'phone_tap')
  assert.equal(linkEventFor('TEL:+977-1'), 'phone_tap')
  assert.equal(linkEventFor('/adopt'), null)
  assert.equal(linkEventFor('https://example.com/wa.me/x'), null)
  assert.equal(linkEventFor(undefined), null)
})

import { safeLabel, createOnceGuard, trackOnce, resetPageGuard, sectionOf } from '../lib/analytics.js'

test('safeLabel only lets short fixed names through', () => {
  assert.equal(safeLabel('hero_find_pet'), 'hero_find_pet')
  assert.equal(safeLabel('Ram Bahadur 9851405178'), null)
  assert.equal(safeLabel(''), null)
  assert.equal(safeLabel('x'.repeat(41)), null)
  assert.equal(safeLabel(undefined), null)
})

test('sectionOf reads the nearest data-section, else none', () => {
  const sec = { getAttribute: () => 'urgent_pets' }
  assert.equal(sectionOf({ closest: () => sec }), 'urgent_pets')
  assert.equal(sectionOf({ closest: () => null }), 'none')
  assert.equal(sectionOf({ closest: () => ({ getAttribute: () => 'bad value!' }) }), 'none')
})

test('trackOnce sends each key once per page view, again after reset', () => {
  const sent = []
  globalThis.window = { gtag: (_e, name, p) => sent.push([name, p]) }
  resetPageGuard()
  assert.equal(trackOnce('adopt_step_1', 'adoption_form_start', { step: 1 }), true)
  assert.equal(trackOnce('adopt_step_1', 'adoption_form_start', { step: 1 }), false)
  assert.equal(trackOnce('adopt_step_2', 'adoption_form_step', { step: 2 }), true)
  resetPageGuard()
  assert.equal(trackOnce('adopt_step_1', 'adoption_form_start', { step: 1 }), true)
  assert.deepEqual(sent.map(s => s[0]), ['adoption_form_start', 'adoption_form_step', 'adoption_form_start'])
  delete globalThis.window
})

test('createOnceGuard is independent per instance', () => {
  const a = createOnceGuard(), b = createOnceGuard()
  assert.equal(a('k'), true); assert.equal(a('k'), false); assert.equal(b('k'), true)
})
