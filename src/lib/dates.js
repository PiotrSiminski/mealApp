export function todayKey() {
  const date = new Date()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function shiftDay(key, delta) {
  const [year, month, day] = key.split('-').map(Number)
  const date = new Date(year, month - 1, day + delta)
  const nextMonth = String(date.getMonth() + 1).padStart(2, '0')
  const nextDay = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${nextMonth}-${nextDay}`
}

export function startOfWeek(key, weekStartsOn = 1) {
  const [year, month, day] = key.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  const weekday = date.getDay()
  const diff = (weekday - weekStartsOn + 7) % 7
  return shiftDay(key, -diff)
}

export function weekKeys(anchor = todayKey(), weekStartsOn = 1) {
  const start = startOfWeek(anchor, weekStartsOn)
  return Array.from({ length: 7 }, (_, index) => shiftDay(start, index))
}

export function dayLabel(key, locale = 'pl-PL') {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
}

export function weekdayShort(key, locale = 'pl-PL') {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString(locale, { weekday: 'short' })
}

export function dayNumber(key) {
  return Number(key.slice(-2))
}

export function weekRangeLabel(keys, locale = 'pl-PL') {
  if (!keys.length) {
    return ''
  }
  const first = keys[0].split('-').map(Number)
  const last = keys[keys.length - 1].split('-').map(Number)
  const start = new Date(first[0], first[1] - 1, first[2]).toLocaleDateString(locale, {
    day: 'numeric',
    month: 'short',
  })
  const end = new Date(last[0], last[1] - 1, last[2]).toLocaleDateString(locale, {
    day: 'numeric',
    month: 'short',
  })
  return `${start} – ${end}`
}
