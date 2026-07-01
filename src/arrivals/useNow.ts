import { useEffect, useState } from 'react'

/**
 * Returns the current time in epoch milliseconds, re-rendering the caller on a
 * fixed interval so live countdowns update. One interval per caller — the
 * arrival board reads `now` once at the top and passes it down, so the whole
 * board ticks off a single timer.
 *
 * @param intervalMs how often to update (default 1000ms).
 */
export function useNow(intervalMs = 1000): number {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])

  return now
}
