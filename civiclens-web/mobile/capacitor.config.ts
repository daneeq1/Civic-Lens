import type { CapacitorConfig } from '@capacitor/cli'
import { appUrl } from './scripts/appUrl'

/**
 * The apps open the CivicLens website from its own server, so that pages, API and session cookie share one origin,
 * as in a browser. The address is given at build time in CIVICLENS_APP_URL; see mobile/README.md.
 */
const url = appUrl(process.env.CIVICLENS_APP_URL)

const config: CapacitorConfig = {
  appId: 'com.veritasdan.civicLens',
  appName: 'CivicLens',
  webDir: 'www',
  loggingBehavior: 'none',
  server: {
    url: url.href,
    // Only true for this computer during development; appUrl refuses http anywhere else.
    cleartext: url.protocol === 'http:',
    errorPath: 'error.html',
  },
  // Web inspection (Safari, Chrome) stays Capacitor's default: on in debug builds, off in release builds.
  ios: { contentInset: 'never', scheme: 'CivicLens' },
  plugins: {
    SystemBars: { insetsHandling: 'native', initialViewportFitValueHint: 'cover' },
  },
}

export default config
