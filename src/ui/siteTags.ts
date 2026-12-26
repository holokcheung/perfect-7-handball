/** A tag for the head of index.html, in the shape Vite's transformIndexHtml takes. */
export interface Tag { tag: 'meta'; attrs: Record<string, string>; injectTo: 'head' | 'head-prepend' }

/**
 * What the page may load: only what comes with it, and the share picture, which the app draws itself (blob:). Nothing
 * may be fetched or sent. It comes first, because it only counts for what follows it. Styles in the page are allowed,
 * because the browser of the iPhone puts some into every menu and would call that a violation.
 */
export const policy: Tag = {
  tag: 'meta',
  attrs: {
    'http-equiv': 'Content-Security-Policy',
    content: "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' blob:; manifest-src 'self'; base-uri 'none'; form-action 'none'",
  },
  injectTo: 'head-prepend',
}

const meta = (attrs: Record<string, string>): Tag => ({ tag: 'meta', attrs, injectTo: 'head' })

/**
 * Link previews need full addresses, and only the build knows where the site will live: VITE_SITE_URL. Without it these
 * tags are left out, because a preview with a broken picture is worse than none. The picture is public/preview.png.
 */
export function siteTags(site: string | undefined): Tag[] {
  if (!site?.trim()) return []
  let home: URL
  try { home = new URL(site.trim()) } catch { throw new Error(`VITE_SITE_URL has to be a full address like https://example.com, not "${site}"`) }
  if (home.protocol !== 'https:' && home.protocol !== 'http:') throw new Error(`VITE_SITE_URL has to start with https://, not "${site}"`)
  home.search = home.hash = ''
  if (!home.pathname.endsWith('/')) home.pathname += '/'
  const picture = new URL('preview.png', home).href
  return [
    meta({ property: 'og:url', content: home.href }),
    meta({ property: 'og:image', content: picture }),
    meta({ property: 'og:image:width', content: '1200' }),
    meta({ property: 'og:image:height', content: '630' }),
    meta({ name: 'twitter:card', content: 'summary_large_image' }),
    meta({ name: 'twitter:image', content: picture }),
  ]
}
