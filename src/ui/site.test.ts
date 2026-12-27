import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { HTML_LANG, LANGS } from '../i18n'
import { page } from './Info'
import { policy, siteTags } from './siteTags'

const file = (path: string) => new URL(`../../${path}`, import.meta.url)
const read = (path: string) => readFileSync(file(path), 'utf8')

describe('tags for link previews', () => {
  it('have full addresses, with or without a slash at the end', () => {
    for (const site of ['https://seven.example', 'https://seven.example/', ' https://seven.example/#/how ']) {
      const tags = siteTags(site).map((t) => [t.attrs.property ?? t.attrs.name, t.attrs.content])
      expect(tags).toContainEqual(['og:url', 'https://seven.example/'])
      expect(tags).toContainEqual(['og:image', 'https://seven.example/preview.png'])
      expect(tags).toContainEqual(['twitter:card', 'summary_large_image'])
    }
    expect(siteTags('https://example.com/seven')[1]!.attrs.content).toBe('https://example.com/seven/preview.png')
    expect(existsSync(file('public/preview.png'))).toBe(true)
  })

  it('are left out without an address, and a wrong one stops the build', () => {
    expect(siteTags(undefined)).toEqual([])
    expect(siteTags('  ')).toEqual([])
    expect(() => siteTags('seven.example')).toThrow(/VITE_SITE_URL/)
    expect(() => siteTags('ftp://seven.example')).toThrow(/VITE_SITE_URL/)
    expect(read('index.html')).not.toMatch(/og:image|og:url|twitter:/)
  })
})

it('lets the built page load nothing but its own files and the share picture', () => {
  const rules = Object.fromEntries(policy.attrs.content!.split('; ').map((r) => r.split(/ (.*)/) as [string, string]))
  expect(rules).toMatchObject({ 'default-src': "'none'", 'script-src': "'self'", 'img-src': "'self' blob:" })
  expect(policy.attrs.content).not.toMatch(/https?:|\*|connect-src/)
  expect(read('index.html')).not.toMatch(/<style|style=|<script>|(?:src|href)="(?:https?:)?\/\//)
})

it('has a focus ring in the colour of the lines wherever the ground is dark', () => {
  const css = read('src/ui/styles.css')
  expect(css).toMatch(/^:focus-visible \{ outline: var\(--w\) solid var\(--focus\)/m)
  for (const dark of ["[data-mood='out']", ".row[aria-pressed='true']"]) {
    const [, rule] = css.split(`\n${dark} {`)
    expect(rule!.split('}')[0], dark).toContain('--focus: var(--line)')
  }
})

// Whatever sticks out on the right of the result is cut off, and nobody can scroll there.
it('lets nothing push the result off the screen: not a long name in a table, not the big record next to the panel', () => {
  const css = read('src/ui/styles.css')
  expect(/^tbody th \{[^}]*overflow-wrap: anywhere/m.test(css)).toBe(true)
  // A bare 1fr is never narrower than what stands in it.
  expect(/grid-template-columns: minmax\(0, 1fr\) var\(--panel\)/.test(css)).toBe(true)
  // Privatlivspolitik, one word, pushed the close button of the sheet over the edge at 320 px.
  expect(/\.sheet-head h2 \{ font-stretch: 90%/.test(css)).toBe(true)
})

// At 360 px "Switzerland" lay under the score of the final, and on a phone on its side "Deutschland" did.
it('never prints the score of the final over the opponent, or a rating over a long country', () => {
  const css = read('src/ui/styles.css')
  // minmax(0, 1fr) would let the name's column get narrower than its longest word.
  expect(/^\.match-final \{ grid-template-columns: [^;]*minmax\(min-content, 1fr\) auto;/m.test(css)).toBe(true)
  expect(/^\.seven \.row-pos \{ overflow-wrap: anywhere/m.test(css)).toBe(true)
})

it('has a privacy and a support page in every language, with a way back to the game', () => {
  for (const lang of LANGS) for (const name of ['privacy', 'support'] as const) {
    const path = page(name, lang)
    const html = read(`public/${path}`)
    expect(html, path).toContain(`<html lang="${HTML_LANG[lang]}">`)
    // A placeholder that was forgotten.
    expect(html, path).not.toMatch(/\b[A-Z]+_[A-Z_]+\b|lorem|example\./i)
    // From /privacy.html and from /de/privacy.html this is the address the app itself has.
    const back = [...html.matchAll(/href="(\.\.?\/)"/g)].map((m) => new URL(m[1]!, new URL(path, 'https://x.example/')).pathname)
    expect(back.length, path).toBeGreaterThan(0)
    expect(new Set(back), path).toEqual(new Set(['/']))
  }
})

// Whoever shortens /de/privacy.html to /de/ would otherwise get the error page of the host.
it('leads from the folder of a language to the game in that language', () => {
  for (const lang of LANGS.filter((l) => l !== 'en')) {
    const html = read(`public/${lang}/index.html`)
    expect(html, lang).toContain(`<html lang="${HTML_LANG[lang]}">`)
    expect(html, lang).toContain(`<meta http-equiv="refresh" content="0; url=../?lang=${lang}">`)
    // For browsers that don't do that by themselves.
    expect(html, lang).toMatch(new RegExp(`<a href="\\.\\./\\?lang=${lang}">[^<]+</a>`))
    expect(html, lang).not.toContain('<script')
  }
})

// On a phone without a mail app a tap on a mailto link does nothing, and the text of a link is hard to select.
it('shows the support address as plain text, next to the link that writes to it', () => {
  const addresses = LANGS.map((lang) => {
    const html = read(`public/${page('support', lang)}`)
    const [, words, address] = /<b class="mail"([^>]*)>([^<]+@[^<]+)<\/b>/.exec(html) ?? []
    expect(words, lang).toMatch(/data-copy="[^"]+" data-copied="[^"]+"/)
    expect(html, lang).toContain(`<p class="mail-do"><a href="mailto:${address}`)
    expect(html, lang).not.toMatch(/<a [^>]*>[^<]*@/)
    expect(html, lang).toMatch(/\.mail \{[^}]*[^-]user-select: all/)
    return address
  })
  expect(new Set(addresses).size).toBe(1)
})

it('uses one icon: every icon the page and the manifest ask for is there', () => {
  const icons = [...read('index.html').matchAll(/rel="(?:apple-touch-)?icon" href="\.\/([^"]+)"/g)].map((m) => m[1]!)
  expect(icons).toEqual(['favicon.png', 'icon-192.png', 'apple-touch-icon.png'])
  for (const icon of icons) expect(existsSync(file(`public/${icon}`)), icon).toBe(true)
  expect(existsSync(file('public/icon.svg')) || existsSync(file('public/favicon.svg'))).toBe(false)
  expect(read('public/manifest.webmanifest')).not.toContain('.svg')
  for (const { src } of JSON.parse(read('public/manifest.webmanifest')).icons as { src: string }[]) expect(existsSync(file(`public/${src}`)), src).toBe(true)
})

it('says on every privacy page who delivers the website', () => {
  for (const lang of LANGS) expect(read(`public/${page('privacy', lang)}`), lang).toContain('GitHub')
})
