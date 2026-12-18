// Returns a copy of list with the item at `from` moved to index `to`. Out-of-range moves return an unchanged copy.
export function moveItem(list, from, to) {
  const out = list.slice()
  if (from < 0 || from >= out.length || to < 0 || to >= out.length) return out
  const [item] = out.splice(from, 1)
  out.splice(to, 0, item)
  return out
}

// A reorder request is a non-empty list of at most 500 unique string ids.
export function validOrderIds(ids) {
  return Array.isArray(ids) && ids.length > 0 && ids.length <= 500 &&
    ids.every(i => typeof i === 'string' && i) && new Set(ids).size === ids.length
}
