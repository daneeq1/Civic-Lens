import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { appUrl } from '../scripts/appUrl.ts'
import { errorPage } from '../scripts/prepareWww.ts'

describe('appUrl', () => {
  it('accepts an https site address', () => {
    assert.equal(appUrl('https://civiclens.example.gh').href, 'https://civiclens.example.gh/')
  })

  it('accepts plain http only for this computer', () => {
    assert.equal(appUrl('http://localhost:5173').href, 'http://localhost:5173/')
    assert.equal(appUrl('http://127.0.0.1:4000').href, 'http://127.0.0.1:4000/')
    assert.throws(() => appUrl('http://civiclens.example.gh'), /must use https/)
    assert.throws(() => appUrl('http://192.168.1.20:5173'), /must use https/)
  })

  it('refuses a missing or broken address', () => {
    assert.throws(() => appUrl(undefined), /Set CIVICLENS_APP_URL/)
    assert.throws(() => appUrl(''), /Set CIVICLENS_APP_URL/)
    assert.throws(() => appUrl('civiclens.example.gh'), /not a valid address/)
  })

  it('refuses anything but a bare site address', () => {
    for (const value of ['https://civiclens.example.gh/app', 'https://civiclens.example.gh/?a=1', 'https://civiclens.example.gh/#x', 'https://user:pw@civiclens.example.gh']) {
      assert.throws(() => appUrl(value), /site address only/, value)
    }
  })

  it('refuses other schemes', () => {
    assert.throws(() => appUrl('javascript:alert(1)'), /site address only|must use https/)
    assert.throws(() => appUrl('file:///etc/passwd'), /site address only|must use https/)
  })
})

describe('errorPage', () => {
  it('links back to the site and allows no scripts', () => {
    const html = errorPage(new URL('https://civiclens.example.gh'))
    assert.match(html, /<a href="https:\/\/civiclens\.example\.gh\/">Try again<\/a>/)
    assert.match(html, /Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"/)
    assert.doesNotMatch(html, /<script/i)
  })

  it('escapes the address', () => {
    const html = errorPage(new URL('https://civiclens.example.gh/'))
    assert.doesNotMatch(errorPage({ href: 'https://x/"><script>' } as URL), /"><script>/)
    assert.ok(html.includes('lang="en"'))
  })
})
