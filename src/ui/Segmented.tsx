import { useId } from 'react'

/** Radio buttons that look like one bar. Arrow keys work because they are real radios. */
export function Segmented<T extends string>({ legend, options, value, onChange }: {
  legend: string
  options: { value: T; label: string }[]
  value: T
  onChange: (v: T) => void
}) {
  const name = useId()
  return (
    <fieldset className="choice">
      <legend className="sr">{legend}</legend>
      <div className="segments">
        {options.map((o) => (
          <label key={o.value} className="segment">
            <input type="radio" name={name} value={o.value} checked={o.value === value} onChange={() => onChange(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
