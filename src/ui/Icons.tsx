/* The few marks the interface needs. All drawn with the court's own line weight. */
const base = { width: 24, height: 24, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2.5, 'aria-hidden': true, focusable: false } as const

export const Back = () => <svg {...base}><path d="M15 4L7 12l8 8" /></svg>
export const Close = () => <svg {...base}><path d="M5 5l14 14M19 5L5 19" /></svg>
export const Down = () => <svg {...base} width={16} height={16}><path d="M4 8l8 8 8-8" /></svg>
export const Plus = () => <svg {...base} width={20} height={20}><path d="M12 4v16M4 12h16" /></svg>
export const Minus = () => <svg {...base} width={20} height={20}><path d="M4 12h16" /></svg>
