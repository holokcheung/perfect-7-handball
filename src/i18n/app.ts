/** The name of the game. It is the same in every language. */
export const APP = 'Handball Perfect 7'
/** The same name on two lines, for the corner of the home screen. */
export const APP_LINES = ['Handball', 'Perfect 7'] as const

export const LANGS = ['en', 'de', 'fr', 'da', 'zh'] as const
export type Lang = (typeof LANGS)[number]
/** Each language named in itself, so that people find their own whatever the app speaks right now. */
export const LANG_NAME: Record<Lang, string> = { en: 'English', de: 'Deutsch', fr: 'Français', da: 'Dansk', zh: '繁體中文' }
/** What a page says about itself in its lang attribute. Chinese names its letters and the place, so that a browser picks the Hong Kong shapes. */
export const HTML_LANG: Record<Lang, string> = { en: 'en', de: 'de', fr: 'fr', da: 'da', zh: 'zh-Hant-HK' }
