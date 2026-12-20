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

test('linkEventFor names WhatsApp links and nothing else', () => {
  assert.equal(linkEventFor('https://wa.me/9779851405178?text=hi'), 'whatsapp_tap')
  assert.equal(linkEventFor('https://wa.me/?text=share'), 'whatsapp_tap')
  assert.equal(linkEventFor('https://api.whatsapp.com/send?phone=1'), 'whatsapp_tap')
  assert.equal(linkEventFor('/adopt'), null)
  assert.equal(linkEventFor('https://example.com/wa.me/x'), null)
  assert.equal(linkEventFor(undefined), null)
})
