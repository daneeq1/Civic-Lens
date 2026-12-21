/**
 * The CivicLens iOS and Android apps (mobile/) show this website in a native window. There a WebView cannot save
 * downloads, and Android has no navigator.share, so both go to the phone's share sheet through the apps' own
 * NativeShare plugin. In a browser nothing here loads: @capacitor/core is only imported inside the apps.
 */
import type { SystemBarsStyle } from '@capacitor/core'

interface ShareResult {
  completed?: boolean
}
interface NativeSharePlugin {
  shareText(options: { title: string; text: string; url: string }): Promise<ShareResult>
  shareFile(options: { name: string; mimeType: string; data: string }): Promise<ShareResult>
}
interface CapacitorGlobal {
  isNativePlatform?: () => boolean
  getPlatform?: () => string
}
const capacitorGlobal = () => (window as Window & { Capacitor?: CapacitorGlobal }).Capacitor

/** The apps add window.Capacitor before the page's own scripts run. */
export function isNativeApp(): boolean {
  return capacitorGlobal()?.isNativePlatform?.() === true
}

/**
 * Android draws the page under the status bar only with a WebView of Chrome 140 or later. Before that, the bar sits on
 * the app's window background, which follows the phone's own light or dark setting (res/values-night).
 */
function pageUnderStatusBar(): boolean {
  if (capacitorGlobal()?.getPlatform?.() !== 'android') return true
  const probe = document.createElement('div')
  probe.style.cssText = 'position:fixed;top:0;height:env(safe-area-inset-top);visibility:hidden;pointer-events:none'
  document.body.append(probe)
  const height = probe.getBoundingClientRect().height
  probe.remove()
  return height > 0
}

const core = () => import('@capacitor/core')
/**
 * Capacitor's plugin object answers every property, "then" included, so a promise must never resolve to it directly:
 * it would be taken for a promise itself. It travels in a plain object instead.
 */
let loading: Promise<{ plugin: NativeSharePlugin }> | undefined
const nativeShare = (): Promise<{ plugin: NativeSharePlugin }> =>
  (loading ??= core().then(({ registerPlugin }) => ({ plugin: registerPlugin<NativeSharePlugin>('NativeShare') })))

const BY_EXTENSION: Readonly<Record<string, string>> = {
  csv: 'text/csv',
  json: 'application/json',
  txt: 'text/plain',
  pdf: 'application/pdf',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
}
const GENERIC = 'application/octet-stream'

/** The server's type without parameters, or one guessed from the file name. */
export function mimeTypeFor(name: string, type: string): string {
  const bare = type.split(';')[0]?.trim().toLowerCase() ?? ''
  if (bare && bare !== GENERIC) return bare
  const extension = /\.([a-z0-9]+)$/i.exec(name)?.[1]?.toLowerCase() ?? ''
  return BY_EXTENSION[extension] ?? GENERIC
}

function toBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).slice(String(reader.result).indexOf(',') + 1))
    reader.onerror = () => reject(reader.error ?? new Error('The file could not be read'))
    reader.readAsDataURL(blob)
  })
}

export async function shareFileInApp(name: string, blob: Blob): Promise<void> {
  const data = await toBase64(blob)
  const { plugin } = await nativeShare()
  await plugin.shareFile({ name, mimeType: mimeTypeFor(name, blob.type), data })
}

export async function shareLinkInApp(title: string, text: string, url: string): Promise<void> {
  const { plugin } = await nativeShare()
  await plugin.shareText({ title, text, url })
}

/**
 * Light status bar text on the dark theme, dark text on the light one, whatever the phone itself uses; but where the
 * page does not reach under the bar, the text follows the phone like the background behind it.
 */
export async function matchSystemBars(dark: boolean): Promise<void> {
  if (!isNativeApp()) return
  const { SystemBars, SystemBarsStyle: Style } = await core()
  const themed: SystemBarsStyle = dark ? Style.Dark : Style.Light
  const style = pageUnderStatusBar() ? themed : Style.Default
  await SystemBars.setStyle({ style })
}
