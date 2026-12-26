import { FLAGS } from './flags'

/** For the eye only: the name always stands next to it. Nothing for a team that has none. TeamMark puts its letters there. */
export function Flag({ id }: { id: string }) {
  const flag = FLAGS[id]
  if (!flag) return null
  // Part of the page and not a picture: the page allows no pictures from data: addresses.
  return (
    <svg className="flag" viewBox="0 0 36 24" aria-hidden="true" focusable="false">
      {flag.map(([fill, d], i) => <path key={i} fill={fill} d={d} />)}
    </svg>
  )
}
