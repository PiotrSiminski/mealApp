import { createSampleState, normalizeState } from './normalize'

export const STORAGE_KEY = 'posilki-v1'
const DEMO_STORAGE_KEY = 'posilki-demo'

function isDemoMode() {
  if (typeof window === 'undefined') {
    return false
  }
  return new URLSearchParams(window.location.search).get('demo') === '1'
}

function storageKey() {
  return isDemoMode() ? DEMO_STORAGE_KEY : STORAGE_KEY
}

export function loadState() {
  try {
    const raw = localStorage.getItem(storageKey())
    if (!raw) {
      return isDemoMode() ? createSampleState() : normalizeState(null)
    }
    return normalizeState(JSON.parse(raw))
  } catch {
    return isDemoMode() ? createSampleState() : normalizeState(null)
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(storageKey(), JSON.stringify(state))
  } catch {
    // Ignore quota / private mode write failures.
  }
}
