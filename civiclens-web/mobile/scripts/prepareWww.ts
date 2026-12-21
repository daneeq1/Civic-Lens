/**
 * Writes the two local pages the apps carry. index.html is never shown (the apps open the website itself) but
 * Capacitor requires it; error.html appears when the website cannot be reached.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { appUrl } from './appUrl.ts'

const escapeHtml = (value: string): string =>
  value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c)

// Same colours as frontend/src/styles/tokens.css.
const STYLE = `
:root { color-scheme: light dark; --bg: #f4f6fa; --surface: #ffffff; --text: #101c2e; --muted: #53627a; --primary: #1559b7; --on-primary: #ffffff; }
@media (prefers-color-scheme: dark) { :root { --bg: #0c1523; --surface: #131e2f; --text: #e8eef7; --muted: #97a6bc; --primary: #7fb2ff; --on-primary: #06162e; } }
* { box-sizing: border-box; }
body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: max(24px, env(safe-area-inset-top)) 24px max(24px, env(safe-area-inset-bottom));
  background: var(--bg); color: var(--text); font: 17px/1.5 -apple-system, system-ui, sans-serif; }
main { max-width: 22rem; text-align: center; }
h1 { font-size: 1.375rem; margin: 0 0 .5rem; }
p { color: var(--muted); margin: 0 0 1.5rem; }
a { display: inline-block; min-height: 48px; padding: 12px 28px; border-radius: 999px; background: var(--primary); color: var(--on-primary);
  font-weight: 700; text-decoration: none; }
a:focus-visible { outline: 3px solid var(--text); outline-offset: 3px; }`

export function errorPage(site: URL): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'">
<title>CivicLens</title>
<style>${STYLE}</style>
</head>
<body>
<main>
<h1>CivicLens can't be reached</h1>
<p>Check that your phone is connected to the internet, then try again.</p>
<a href="${escapeHtml(site.href)}">Try again</a>
</main>
</body>
</html>
`
}

const PLACEHOLDER = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>CivicLens</title></head><body></body></html>
`

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const site = appUrl(process.env.CIVICLENS_APP_URL)
  const dir = fileURLToPath(new URL('../www/', import.meta.url))
  mkdirSync(dir, { recursive: true })
  writeFileSync(`${dir}index.html`, PLACEHOLDER)
  writeFileSync(`${dir}error.html`, errorPage(site))
}
