/* global document, matchMedia */
/*
 * Runs before the first paint, so that a dark page never flashes white. It is a file of its own because the
 * Content-Security-Policy allows no inline scripts. src/store/display.ts writes the same entry.
 */
;(function () {
  var saved = {}
  try {
    saved = JSON.parse(localStorage.getItem('civiclens.display')) || {}
  } catch {
    // Blocked or broken storage: the defaults apply.
  }
  var root = document.documentElement
  var dark = saved.theme === 'dark' || (saved.theme !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches)
  root.dataset.theme = dark ? 'dark' : 'light'
  root.dataset.density = saved.density === 'compact' ? 'compact' : 'comfortable'
})()
