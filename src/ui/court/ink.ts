/** Ink or white, whichever reads better on a team colour. */
export function inkOn(hex: string): string {
  const n = parseInt(hex.slice(1), 16)
  const lin = (v: number) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }
  const l = 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255)
  return (l + 0.05) / 0.0613 >= 1.05 / (l + 0.05) ? '#2A1036' : '#FFFFFF'
}
