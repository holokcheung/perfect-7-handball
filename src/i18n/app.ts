/** The name of the game. It is the same in every language. */
export const APP = 'Perfect 7 Handball'
/** The same name on two lines, for the corner of the home screen. */
export const APP_LINES = ['Perfect 7', 'Handball'] as const

export const LANGS = ['en', 'de', 'fr', 'da'] as const
export type Lang = (typeof LANGS)[number]
/** Each language named in itself, so that people find their own whatever the app speaks right now. */
export const LANG_NAME: Record<Lang, string> = { en: 'English', de: 'Deutsch', fr: 'Français', da: 'Dansk' }
