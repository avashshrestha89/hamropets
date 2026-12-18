import test from 'node:test'
import assert from 'node:assert/strict'
import { moveItem, validOrderIds } from '../lib/order.js'

test('moveItem moves an item up and down without mutating the input', () => {
  const a = ['a', 'b', 'c', 'd']
  assert.deepEqual(moveItem(a, 2, 1), ['a', 'c', 'b', 'd'])
  assert.deepEqual(moveItem(a, 1, 2), ['a', 'c', 'b', 'd'])
  assert.deepEqual(a, ['a', 'b', 'c', 'd'])
})

test('moveItem can send an item to the top and ignores out-of-range moves', () => {
  assert.deepEqual(moveItem(['a', 'b', 'c'], 2, 0), ['c', 'a', 'b'])
  assert.deepEqual(moveItem(['a', 'b'], 0, -1), ['a', 'b'])
  assert.deepEqual(moveItem(['a', 'b'], 1, 2), ['a', 'b'])
})

test('validOrderIds accepts a non-empty list of unique strings only', () => {
  assert.equal(validOrderIds(['x', 'y']), true)
  assert.equal(validOrderIds([]), false)
  assert.equal(validOrderIds(['x', 'x']), false)
  assert.equal(validOrderIds(['x', 5]), false)
  assert.equal(validOrderIds('x'), false)
  assert.equal(validOrderIds(Array.from({ length: 501 }, (_, i) => `id${i}`)), false)
})
