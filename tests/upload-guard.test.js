// Run: npm test   (node --test)
import test from 'node:test'
import assert from 'node:assert'
import * as g from '../lib/uploadGuard.js'

test('same-site: own domains and previews allowed', () => {
  for (const o of ['https://www.hamropets.com', 'https://hamropets.com', 'http://localhost:3000',
    'https://hamropets-git-feat-x-avash-shresthas-projects-d9263b74.vercel.app', 'https://hamropets.vercel.app']) {
    assert.ok(g.isSameSite({ origin: o }), o)
  }
})

test('same-site: other sites, look-alikes and missing headers refused', () => {
  for (const o of ['https://evil.com', 'https://hamropets.com.evil.com', 'https://nothamropets.vercel.app', 'https://xhamropets.com', 'null']) {
    assert.strictEqual(g.isSameSite({ origin: o }), false, o)
  }
  assert.strictEqual(g.isSameSite({}), false)
  assert.ok(g.isSameSite({ referer: 'https://www.hamropets.com/submit-pet' }))
  assert.strictEqual(g.isSameSite({ referer: 'https://evil.com/page' }), false)
  // Origin wins over a spoofed-looking referer
  assert.strictEqual(g.isSameSite({ origin: 'https://evil.com', referer: 'https://www.hamropets.com/' }), false)
})

test('video content checks', () => {
  const mp4 = Buffer.from([0, 0, 0, 0x20, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d])
  const webm = Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 0x01])
  const fake = Buffer.from('<?php echo 1; ?>')
  assert.ok(g.VIDEO_MAGIC['video/mp4'](mp4))
  assert.ok(g.VIDEO_MAGIC['video/webm'](webm))
  assert.strictEqual(g.VIDEO_MAGIC['video/mp4'](fake), false)
  assert.strictEqual(g.VIDEO_MAGIC['video/webm'](fake), false)
})

test('rate limiter: 20 per window per visitor, then resets', () => {
  let t = 0
  const check = g.createRateLimiter({ limit: 20, windowMs: 1000, now: () => t })
  for (let i = 0; i < 20; i++) assert.ok(check('1.1.1.1').allowed)
  const blocked = check('1.1.1.1')
  assert.strictEqual(blocked.allowed, false)
  assert.ok(blocked.retryAfterSec >= 1)
  assert.ok(check('2.2.2.2').allowed, 'other visitors unaffected')
  t = 1001
  assert.ok(check('1.1.1.1').allowed, 'window passed')
})

test('client IP from proxy header', () => {
  assert.strictEqual(g.clientIp({ headers: { 'x-forwarded-for': '9.9.9.9, 10.0.0.1' } }), '9.9.9.9')
  assert.strictEqual(g.clientIp({ headers: {}, socket: { remoteAddress: '8.8.8.8' } }), '8.8.8.8')
})
