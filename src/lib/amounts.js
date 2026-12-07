export function parseAmount(value) {
  const match = String(value ?? '').replace(',', '.').match(/-?\d+(\.\d+)?/)
  return match ? Number(match[0]) : null
}

export function scaleAmount(amount, factor) {
  const value = parseAmount(amount)
  if (value == null || !Number.isFinite(factor) || factor === 1) {
    return String(amount ?? '').trim()
  }
  const scaled = Math.round(value * factor * 100) / 100
  return String(scaled)
}

export function mergeAmounts(left, right) {
  const a = parseAmount(left)
  const b = parseAmount(right)
  if (a == null && b == null) {
    return String(right || left || '').trim()
  }
  if (a == null) {
    return String(right ?? '').trim()
  }
  if (b == null) {
    return String(left ?? '').trim()
  }
  return String(Math.round((a + b) * 100) / 100)
}

export function subtractAmount(left, right) {
  const a = parseAmount(left)
  const b = parseAmount(right)
  if (a == null || b == null) {
    return String(left ?? '').trim()
  }
  return String(Math.max(0, Math.round((a - b) * 100) / 100))
}

export function isLowStock(amount, lowAt) {
  const current = parseAmount(amount)
  const limit = parseAmount(lowAt)
  if (current == null || limit == null) {
    return false
  }
  return current <= limit
}
