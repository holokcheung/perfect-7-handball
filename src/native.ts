import { Capacitor } from '@capacitor/core'

/* The only file that knows whether we run on an iPhone or on the web. Plugins load only when they are needed. */
export const isNative = Capacitor.isNativePlatform()

type Buzz = 'light' | 'medium' | 'win' | 'loss'

export function haptic(kind: Buzz) {
  if (!isNative) return
  void import('@capacitor/haptics').then(({ Haptics, ImpactStyle, NotificationType }) => {
    if (kind === 'win') return Haptics.notification({ type: NotificationType.Success })
    if (kind === 'loss') return Haptics.notification({ type: NotificationType.Error })
    return Haptics.impact({ style: kind === 'medium' ? ImpactStyle.Medium : ImpactStyle.Light })
  }).catch(() => { /* a phone without haptics */ })
}

/** Dark text in the status bar on the mint floor, light text while the lights are out. */
export function statusBar(floor: 'light' | 'dark') {
  if (!isNative) return
  void import('@capacitor/status-bar')
    .then(({ StatusBar, Style }) => StatusBar.setStyle({ style: floor === 'light' ? Style.Light : Style.Dark }))
    .catch(() => { /* not available */ })
}

const frame = () => new Promise((done) => requestAnimationFrame(done))

/** The launch screen stays until the game is painted in its own letters, so nobody sees an empty floor. */
export function ready() {
  statusBar('light')
  if (!isNative) return
  const painted = document.fonts.ready.then(frame).then(frame)
  void Promise.all([import('@capacitor/splash-screen'), Promise.race([painted, new Promise((done) => setTimeout(done, 1000))])])
    .then(([{ SplashScreen }]) => SplashScreen.hide())
    .catch(() => { /* not available */ })
}

const base64 = (blob: Blob) => new Promise<string>((done, fail) => {
  const r = new FileReader()
  r.onload = () => done(String(r.result).split(',')[1] ?? '')
  r.onerror = () => fail(r.error)
  r.readAsDataURL(blob)
})

const FILE = 'handball-perfect-7.png'
/** 'unsupported' means the caller should offer copy and save instead. */
export type Shared = 'shared' | 'cancelled' | 'unsupported'

export async function share(text: string, image: Blob | null): Promise<Shared> {
  if (isNative) {
    try {
      const { Share } = await import('@capacitor/share')
      const files: string[] = []
      if (image) {
        const { Filesystem, Directory } = await import('@capacitor/filesystem')
        const { uri } = await Filesystem.writeFile({ path: FILE, data: await base64(image), directory: Directory.Cache })
        files.push(uri)
      }
      await Share.share({ text, ...(files.length && { files }) })
      return 'shared'
    } catch (e) {
      return /cancel/i.test(String((e as Error)?.message)) ? 'cancelled' : 'unsupported'
    }
  }
  const file = image && new File([image], FILE, { type: 'image/png' })
  if (!file || !navigator.canShare?.({ files: [file] })) return 'unsupported'
  try {
    await navigator.share({ files: [file], text })
    return 'shared'
  } catch (e) {
    return (e as Error)?.name === 'AbortError' ? 'cancelled' : 'unsupported'
  }
}

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

/** Not every browser can put a picture on the clipboard. */
export const canCopyImage = () => typeof ClipboardItem !== 'undefined' && !!navigator.clipboard?.write

export async function copyImage(image: Blob): Promise<boolean> {
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': image })])
    return true
  } catch {
    return false
  }
}

export function saveImage(image: Blob) {
  const url = URL.createObjectURL(image)
  const a = document.createElement('a')
  a.href = url
  a.download = FILE
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
