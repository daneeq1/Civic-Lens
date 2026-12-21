import { beforeEach, describe, expect, it, vi } from 'vitest'

// Like Capacitor's plugin proxy, which treats every property as a native method, "then" included.
const plugin = vi.hoisted(() => ({
  shareText: vi.fn(),
  shareFile: vi.fn(),
  then: () => {
    throw new Error('"NativeShare.then()" is not implemented on android')
  },
}))
const systemBars = vi.hoisted(() => ({ setStyle: vi.fn() }))
vi.mock('@capacitor/core', () => ({
  registerPlugin: () => plugin,
  SystemBars: systemBars,
  SystemBarsStyle: { Dark: 'DARK', Light: 'LIGHT', Default: 'DEFAULT' },
}))

import { api } from '@/services/api'
import { isNativeApp, matchSystemBars, mimeTypeFor, shareFileInApp } from '@/services/native'
import { share } from '@/hooks/share'
import { useDisplay } from '@/store/display'

const inApp = () => vi.stubGlobal('Capacitor', { isNativePlatform: () => true })

beforeEach(() => {
  plugin.shareText.mockReset().mockResolvedValue({ completed: true })
  plugin.shareFile.mockReset().mockResolvedValue({ completed: true })
  systemBars.setStyle.mockReset().mockResolvedValue(undefined)
})

describe('isNativeApp', () => {
  it('is false in a browser', () => {
    expect(isNativeApp()).toBe(false)
  })

  it('is true inside the iOS or Android app', () => {
    inApp()
    expect(isNativeApp()).toBe(true)
  })

  it('is false when Capacitor runs as a plain web page', () => {
    vi.stubGlobal('Capacitor', { isNativePlatform: () => false })
    expect(isNativeApp()).toBe(false)
  })
})

describe('mimeTypeFor', () => {
  it('keeps the type the server sent, without its parameters', () => {
    expect(mimeTypeFor('a.csv', 'text/csv; charset=utf-8')).toBe('text/csv')
  })

  it('falls back to the file extension when the type is missing or generic', () => {
    expect(mimeTypeFor('my-data.json', '')).toBe('application/json')
    expect(mimeTypeFor('report.xlsx', 'application/octet-stream')).toBe('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
    expect(mimeTypeFor('notes', '')).toBe('application/octet-stream')
  })
})

describe('shareFileInApp', () => {
  it('sends the name, type and contents in base64 to the share sheet', async () => {
    await shareFileInApp('civiclens-issues.csv', new Blob(['id,title\n1,Pothole'], { type: 'text/csv; charset=utf-8' }))
    expect(plugin.shareFile).toHaveBeenCalledWith({
      name: 'civiclens-issues.csv',
      mimeType: 'text/csv',
      data: btoa('id,title\n1,Pothole'),
    })
  })
})

describe('downloads in the app', () => {
  it('hand the file to the share sheet instead of a download link', async () => {
    inApp()
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click')
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        new Response('{"user":1}', { headers: { 'Content-Type': 'application/json', 'Content-Disposition': 'attachment; filename="civiclens-my-data.json"' } }),
      ),
    )
    await api.download('/me/export')
    expect(plugin.shareFile).toHaveBeenCalledWith(expect.objectContaining({ name: 'civiclens-my-data.json', mimeType: 'application/json' }))
    expect(click).not.toHaveBeenCalled()
  })

  it('explain a failure in plain words', async () => {
    inApp()
    plugin.shareFile.mockRejectedValue(new Error('WRITE_FAILED: java.io.IOException'))
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('a,b', { headers: { 'Content-Type': 'text/csv' } })))
    await expect(api.download('/admin/audit-logs/export')).rejects.toThrow('The file could not be shared. Please try again.')
  })
})

describe('sharing a page in the app', () => {
  it('uses the share sheet of the phone', async () => {
    inApp()
    await share('Pothole on Ring Road', 'Have a look at this issue')
    expect(plugin.shareText).toHaveBeenCalledWith({ title: 'Pothole on Ring Road', text: 'Have a look at this issue', url: location.href })
  })
})

describe('matchSystemBars', () => {
  it('does nothing in a browser', async () => {
    await matchSystemBars(true)
    expect(systemBars.setStyle).not.toHaveBeenCalled()
  })

  it('uses light status bar text on the dark theme and dark text on the light one', async () => {
    inApp()
    await matchSystemBars(true)
    expect(systemBars.setStyle).toHaveBeenLastCalledWith({ style: 'DARK' })
    await matchSystemBars(false)
    expect(systemBars.setStyle).toHaveBeenLastCalledWith({ style: 'LIGHT' })
  })

  it('follows the phone when Android draws the page below the status bar (WebView before Chrome 140)', async () => {
    vi.stubGlobal('Capacitor', { isNativePlatform: () => true, getPlatform: () => 'android' })
    await matchSystemBars(true)
    expect(systemBars.setStyle).toHaveBeenLastCalledWith({ style: 'DEFAULT' })
  })

  it('follows a change of theme in the settings', async () => {
    inApp()
    useDisplay.getState().change({ theme: 'dark' })
    await vi.waitFor(() => expect(systemBars.setStyle).toHaveBeenLastCalledWith({ style: 'DARK' }))
  })
})
