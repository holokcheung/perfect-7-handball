import { useEffect } from 'react'
import { parse, under } from './router'
import { hush } from './sound'

const here = () => under(parse(location.hash).screen)

/** Whoever leaves takes no sound along, except on the way forward: into the line-up, and from the matches into the result. */
export function useHush() {
  useEffect(() => {
    const from = here()
    return () => {
      const to = here()
      if (to !== from && to !== 'run' && to !== 'result') hush()
    }
  }, [])
}
