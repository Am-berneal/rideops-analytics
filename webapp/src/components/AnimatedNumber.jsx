import { useEffect, useRef, useState } from 'react'

// Animates a numeric value counting up from 0 whenever `value` changes,
// then renders through `format`. Respects prefers-reduced-motion.
export default function AnimatedNumber({ value, format = (n) => n, duration = 700 }) {
  const [display, setDisplay] = useState(0)
  const rafRef = useRef()
  const fromRef = useRef(0)

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (value === null || value === undefined || isNaN(value)) {
      setDisplay(value)
      return
    }
    if (reduceMotion) {
      setDisplay(value)
      return
    }
    const from = fromRef.current || 0
    const to = value
    const start = performance.now()

    function tick(now) {
      const t = Math.min(1, (now - start) / duration)
      const eased = 1 - Math.pow(1 - t, 3) // ease-out-cubic
      const current = from + (to - from) * eased
      setDisplay(current)
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        fromRef.current = to
      }
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return <>{format(display)}</>
}
