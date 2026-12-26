import { readFileSync } from 'node:fs'
import { expect, it } from 'vitest'
import config from '../capacitor.config'
import { APP, HTML_LANG, LANGS } from './i18n/app'

const read = (file: string) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')

it('lets the page scroll on an iPhone: Home, the matches and the result are longer than the screen', () => {
  // Capacitor switches the web view's own scrolling off for false, and nothing in the page can switch it on again.
  expect(config.ios?.scrollEnabled).not.toBe(false)
})

it('has one name everywhere: Handball Perfect 7, and Perfect 7 under the icon', () => {
  expect(config.appName).toBe('Perfect 7')
  expect(APP).toBe('Handball Perfect 7')
  expect(JSON.parse(read('public/manifest.webmanifest'))).toMatchObject({ name: APP, short_name: config.appName })
  expect(read('index.html')).toContain(`<title>${APP}</title>`)
  for (const file of ['index.html', 'public/manifest.webmanifest', 'public/privacy.html', 'public/support.html', 'src/i18n/en.ts', 'ios/App/App/Info.plist']) {
    expect(read(file), file).not.toContain('Perfect Seven')
  }
})

it('knows every language of the game outside of it, too: without JavaScript, and in the list of an iPhone', () => {
  const without = /<noscript>(.*?)<\/noscript>/s.exec(read('index.html'))![1]!
  expect([...without.matchAll(/<p(?: lang="([\w-]+)")?>/g)].map((m) => m[1] ?? 'en')).toEqual(LANGS.map((l) => HTML_LANG[l]))
  const list = /<key>CFBundleLocalizations<\/key>\s*<array>(.*?)<\/array>/s.exec(read('ios/App/App/Info.plist'))![1]!
  // Apple names the Chinese ones by their letters only.
  expect([...list.matchAll(/<string>(.*?)<\/string>/g)].map((m) => m[1])).toEqual(LANGS.map((l) => HTML_LANG[l].replace(/-(HK|CN)$/, '')))
})

// Without the sentence the share sheet of the iPhone has no "Save Image".
it('says in every language why it wants to add a picture to the photos, and never asks to see them', () => {
  const [info, project] = [read('ios/App/App/Info.plist'), read('ios/App/App.xcodeproj/project.pbxproj')]
  const KEY = 'NSPhotoLibraryAddUsageDescription'
  expect(info).toMatch(new RegExp(`<key>${KEY}</key>\\s*<string>[^<]{20,}</string>`))
  expect(info).not.toContain('NSPhotoLibraryUsageDescription')
  expect(project).toContain('/* InfoPlist.strings in Resources */,')
  const said = LANGS.map((l) => {
    const name = HTML_LANG[l].replace(/-(HK|CN)$/, '')
    expect(project, l).toContain(`path = ${name.includes('-') ? `"${name}.lproj/InfoPlist.strings"` : `${name}.lproj/InfoPlist.strings`};`)
    return new RegExp(`^"?${KEY}"? = "([^"]{15,})";$`, 'm').exec(read(`ios/App/App/${name}.lproj/InfoPlist.strings`))![1]
  })
  expect(new Set(said).size).toBe(LANGS.length)
  expect(info).toContain(`<string>${said[LANGS.indexOf('en')]}</string>`)
})
