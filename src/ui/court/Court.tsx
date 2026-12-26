import type { ReactNode } from 'react'
import * as g from './geometry'

/**
 * The floor. Every screen lays its content on this one drawing and picks its own crop:
 * `--m` is how many pixels a metre takes, `--goal-y` is how far down the goal line sits.
 */
export function Court({ className, children }: { className: string; children?: ReactNode }) {
  return (
    <div className={`court ${className}`}>
      <svg className="court-lines" viewBox={`0 0 ${g.WIDTH} ${g.HALF}`} aria-hidden="true" focusable="false">
        <path className="goal-area" d={g.GOAL_AREA + 'Z'} />
        <g className="lines" strokeWidth={g.LINE}>
          <path d={g.OUTLINE} />
          <path d={g.GOAL_AREA} />
          <path d={g.NINE} strokeDasharray="0.5 0.36" />
          <path className="mark-seven" d={g.SEVEN} />
          <path className="four" d={g.FOUR} />
          <path className="midcourt" d={g.HALFWAY + g.CENTRE + g.SUBS} />
          <path className="net" d={g.NET} strokeWidth={0.05} />
        </g>
        <path className="bar-base" d={`M${g.POST_L} 0H${g.POST_R}`} strokeWidth={0.26} />
        <path className="bar-stripe" d={`M${g.POST_L} 0H${g.POST_R}`} strokeWidth={0.26} strokeDasharray="0.3 0.3" />
      </svg>
      {children}
    </div>
  )
}
