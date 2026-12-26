/** Seed of the daily draw. Date is YYYY-MM-DD, and nothing else goes in. */
export function dailySeed(date: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error(`Not a date: ${date}`)
  return `daily:${date}`
}
