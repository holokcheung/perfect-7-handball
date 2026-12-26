// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('../data/game.json', async () => ({ default: (await import('../engine/fixture')).fixture }))
/** What the server still has, and how long it takes to say so. */
const server = vi.hoisted(() => ({ there: true, takes: 0, asked: [] as string[] }))
vi.mock('../i18n/load', () => ({ loadTexts: async () => { throw new Error('404') }, loadNames: async () => { throw new Error('404') } }))

const { renew } = await import('./renew')
const { setLanguage, startLanguage, reload } = await import('./store')
const again = vi.fn()
const settled = () => vi.advanceTimersByTimeAsync(server.takes + 10)

beforeEach(() => {
  vi.useFakeTimers()
  again.mockReset()
  Object.assign(server, { there: true, takes: 0, asked: [] })
  vi.stubGlobal('location', { reload: again, hash: '' })
  vi.stubGlobal('Image', class {
    onload?: () => void
    onerror?: () => void
    set src(src: string) { server.asked.push(src); setTimeout(() => (server.there ? this.onload : this.onerror)?.(), server.takes) }
  })
  localStorage.clear()
  sessionStorage.clear()
  reload()
})
afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers() })

describe('a file that is gone because the game was updated in the meantime', () => {
  it('makes the page load itself again, once and not in circles', async () => {
    renew()
    await settled()
    expect(again).toHaveBeenCalledTimes(1)
    expect(server.asked[0]).toMatch(/^\.\/favicon\.png\?\d+$/)
    renew()
    await settled()
    expect(again).toHaveBeenCalledTimes(1)
    // The same tab after the next update.
    vi.advanceTimersByTime(11 * 60_000)
    renew()
    await settled()
    expect(again).toHaveBeenCalledTimes(2)
  })

  it('leaves the page alone without a connection, or one so slow that somebody is playing again', async () => {
    server.there = false
    renew()
    await settled()
    server.there = true
    server.takes = 8000
    renew()
    await settled()
    expect(again).not.toHaveBeenCalled()
  })

  it('leaves the page alone where it cannot remember that it has done it', async () => {
    vi.stubGlobal('sessionStorage', { getItem: () => null, setItem: () => { throw new Error('blocked') } })
    renew()
    await settled()
    expect(again).not.toHaveBeenCalled()
  })

  it('comes back in the language that was asked for', async () => {
    await expect(setLanguage('de')).rejects.toThrow()
    expect(localStorage.getItem('perfect-seven') ?? '').not.toContain('"lang":"de"')
    await settled()
    expect(again).toHaveBeenCalledTimes(1)
    expect(JSON.parse(localStorage.getItem('perfect-seven')!).lang).toBe('de')
  })

  it('also counts when the game starts, and then nothing is written down', async () => {
    vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['de'])
    await startLanguage()
    await settled()
    expect(again).toHaveBeenCalledTimes(1)
    expect(localStorage.getItem('perfect-seven')).toBeNull()
  })
})
