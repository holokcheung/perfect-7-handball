import { isNative } from '../native'

const KEY = 'perfect-seven-renewed'
/** So long a server may still hand out the old page after an update. */
const PAUSE = 10 * 60_000
/** Whoever has waited longer than this for an answer is busy with something else by now. */
const SOON = 5000

/**
 * A file of the game didn't come. Either there is no connection, or the game was updated while this page was open, and
 * then its old files are gone from the server. A picture that is always there tells the two apart. After an update the page
 * loads itself again, once. Drafts are saved, and `first` can save more. Until then the screen says what is wrong.
 */
export function renew(first?: () => void) {
  if (isNative) return
  const asked = Date.now()
  const picture = new Image()
  picture.onload = () => {
    try {
      const now = Date.now()
      if (now - asked > SOON || now - Number(sessionStorage.getItem(KEY) ?? 0) < PAUSE) return
      sessionStorage.setItem(KEY, String(now))
    } catch { return /* It couldn't remember that it did it, and would do it for ever. */ }
    first?.()
    location.reload()
  }
  picture.src = `./favicon.png?${asked}`
}
