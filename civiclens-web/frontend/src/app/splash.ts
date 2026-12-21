const FADE_MS = 260

/** Uncovers the page. Called once the first page has loaded and the session is known, or has failed. */
export function hideSplash(): void {
  const splash = document.getElementById('splash')
  if (!splash || splash.classList.contains('done')) return
  splash.classList.add('done')
  splash.removeAttribute('role')
  setTimeout(() => splash.remove(), FADE_MS)
}
