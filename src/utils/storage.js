const PREFIX = 'freshcart:'
export function getStorage(key, fallback = null) {
  try {
    const raw = localStorage.getItem(`${PREFIX}${key}`)
    return raw === null ? fallback : JSON.parse(raw)
  } catch { return fallback }
}
export function setStorage(key, value) {
  try { localStorage.setItem(`${PREFIX}${key}`, JSON.stringify(value)); return true } catch { return false }
}
export function removeStorage(key) {
  try { localStorage.removeItem(`${PREFIX}${key}`) } catch { /* storage may be unavailable */ }
}
export function clearFreshCartStorage() {
  try { Object.keys(localStorage).filter(k => k.startsWith(PREFIX)).forEach(k => localStorage.removeItem(k)) } catch { /* no-op */ }
}
