import { useEffect, useState } from 'react'

export function useCountdown(deadline: number | null) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (deadline === null) {
      return
    }
    const tick = () => setNow(Date.now())
    const first = setTimeout(tick, 0)
    const timer = setInterval(tick, 200)
    return () => {
      clearTimeout(first)
      clearInterval(timer)
    }
  }, [deadline])

  return deadline === null ? null : Math.max(0, deadline - now)
}
