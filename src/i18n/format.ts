/** Dates and lists the way a language writes them. Every catalogue makes its own: `const f = formats('de-DE')`. */
export function formats(locale: string) {
  const or = new Intl.ListFormat(locale, { type: 'disjunction' })
  const and = new Intl.ListFormat(locale, { type: 'conjunction' })
  // A day has no time zone. Reading and writing it in UTC keeps it the same day everywhere.
  const day = new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })
  const date = new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'long', timeZone: 'UTC' })
  return {
    /** "a, b or c" */
    or: (items: string[]) => or.format(items),
    /** "a, b and c" */
    and: (items: string[]) => and.format(items),
    /** "Wednesday 13 January". `iso` is YYYY-MM-DD. */
    day: (iso: string) => day.format(new Date(`${iso}T00:00:00Z`)),
    /** "13 January" */
    date: (iso: string) => date.format(new Date(`${iso}T00:00:00Z`)),
  }
}

/** Big first letter, for a sentence that opens with a name like "von Behren" or a date like "onsdag". */
export const capital = (text: string, locale: string) => text.charAt(0).toLocaleUpperCase(locale) + text.slice(1)
