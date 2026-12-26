import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import config from '../capacitor.config'
import { APP } from './i18n/app'

it('lets the page scroll on an iPhone: Home, the matches and the result are longer than the screen', () => {
  // Capacitor switches the web view's own scrolling off for false, and nothing in the page can switch it on again.
  expect(config.ios?.scrollEnabled).not.toBe(false)
})

it('has one name everywhere: Perfect 7 Handball, and Perfect 7 under the icon', () => {
  const read = (file: string) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
  expect(config.appName).toBe('Perfect 7')
  expect(APP).toBe('Perfect 7 Handball')
  expect(JSON.parse(read('public/manifest.webmanifest'))).toMatchObject({ name: APP, short_name: config.appName })
  expect(read('index.html')).toContain(`<title>${APP}</title>`)
  for (const file of ['index.html', 'public/manifest.webmanifest', 'public/privacy.html', 'public/support.html', 'src/i18n/en.ts', 'ios/App/App/Info.plist']) {
    expect(read(file), file).not.toContain('Perfect Seven')
  }
})
