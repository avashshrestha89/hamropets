import test from 'node:test'
import assert from 'node:assert/strict'
import { backupKey, keysToPrune, isCronAuthorized, BACKUP_TABLES } from '../lib/backup.js'

test('backupKey names the file by UTC date under db/', () => {
  assert.equal(backupKey(new Date('2026-12-27T21:00:00Z')), 'db/2026-12-27.json.gz')
})

test('keysToPrune keeps the newest N and returns the older ones', () => {
  const keys = ['db/2026-12-06.json.gz', 'db/2026-12-27.json.gz', 'db/2026-12-13.json.gz', 'db/2026-12-20.json.gz']
  assert.deepEqual(keysToPrune(keys, 2), ['db/2026-12-06.json.gz', 'db/2026-12-13.json.gz'])
  assert.deepEqual(keysToPrune(keys, 8), [])
})

test('keysToPrune ignores keys that are not db backups', () => {
  assert.deepEqual(keysToPrune(['media/a.jpg', 'db/2026-12-06.json.gz'], 0), ['db/2026-12-06.json.gz'])
})

test('isCronAuthorized needs the exact bearer secret and fails closed', () => {
  assert.equal(isCronAuthorized('Bearer abc', 'abc'), true)
  assert.equal(isCronAuthorized('Bearer abd', 'abc'), false)
  assert.equal(isCronAuthorized(undefined, 'abc'), false)
  assert.equal(isCronAuthorized('Bearer ', ''), false)
  assert.equal(isCronAuthorized('Bearer undefined', undefined), false)
})

test('BACKUP_TABLES lists live tables and no backup_ copies', () => {
  assert.ok(BACKUP_TABLES.includes('pet_listings'))
  assert.ok(BACKUP_TABLES.includes('adoption_applications'))
  assert.ok(BACKUP_TABLES.every(t => !t.startsWith('backup_')))
})
