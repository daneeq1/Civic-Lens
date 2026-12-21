/** Addresses that only reach this computer, where plain http is acceptable during development. */
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]'])

/**
 * Checks the CivicLens address the apps open. It must be https, except for a server on this computer, and must be a
 * bare origin: the apps only ever show pages of that one site.
 */
export function appUrl(value: string | undefined): URL {
  if (!value) throw new Error('Set CIVICLENS_APP_URL to the address of the CivicLens website, for example https://civiclens.example.gh')
  let url: URL
  try {
    url = new URL(value)
  } catch {
    throw new Error(`CIVICLENS_APP_URL is not a valid address: ${value}`)
  }
  if (url.username || url.password || url.search || url.hash || url.pathname !== '/') {
    throw new Error('CIVICLENS_APP_URL must be the site address only, without a path, query or user name')
  }
  const local = LOCAL_HOSTS.has(url.hostname)
  if (url.protocol !== 'https:' && !(url.protocol === 'http:' && local)) {
    throw new Error('CIVICLENS_APP_URL must use https (plain http is only allowed for localhost)')
  }
  return url
}
