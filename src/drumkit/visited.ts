const KEY = 'drumkit:walked-in'

// Storage throws when it's blocked, for example in some private windows. The
// intro still works then, it just won't be remembered.

export function hasVisited() {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

export function rememberVisit() {
  try {
    localStorage.setItem(KEY, '1')
  } catch {
    // Nothing to do
  }
}
