/**
 * Safari ends a line between "32-" and "0". An invisible joiner behind the hyphen keeps a record or a score in one piece.
 * Only for sentences on the screen. Shared text goes out without it.
 */
export const whole = (text: string) => text.replace(/(\d-)(?=\d)/g, '$1\u2060')
