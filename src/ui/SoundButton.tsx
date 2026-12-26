import { SoundOff, SoundOn } from './Icons'
import { useSound } from './sound'
import { useWords } from './words'

/** Whether a tap or a key means the button below. Where every tap hurries something on, that one doesn't. */
export const onSound = (e: Event) => e.target instanceof Element && !!e.target.closest('.sound-btn')

/** Whether a tap or a key ends what is running on the screen. Tab and the arrows lead to the button for the sound, for example. */
export const ends = (e: Event) => !onSound(e) && (!(e instanceof KeyboardEvent) || e.key === 'Enter' || e.key === ' ' || e.key === 'Escape')

/** Turns the sound off and on. The screen it stands on places it. */
export function SoundButton() {
  const { t } = useWords()
  const [on, set] = useSound()
  return (
    <button type="button" className="icon-btn sound-btn" aria-pressed={on} aria-label={t.sound} onClick={() => set(!on)}>
      {on ? <SoundOn /> : <SoundOff />}
    </button>
  )
}
