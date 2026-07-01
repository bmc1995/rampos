import { useCallback, useEffect, useState } from 'react'
import { fetchCustomers, fetchFlights, fetchWeather } from './arrivalsClient'
import type { CustomerProfile, Flight, Weather } from './types'

export interface ArrivalsState {
  flights: Flight[]
  /** Customer intelligence keyed by tail number for O(1) lookup on the board. */
  customers: Map<string, CustomerProfile>
  weather: Weather | null
  /** True only on the very first load, so the board can show a skeleton once. */
  loading: boolean
  error: string | null
  /** Manually re-pull the feed (also runs automatically on `pollMs`). */
  refresh: () => void
}

/**
 * Loads the arrival board's data (flights + customers + weather) and re-polls
 * on an interval, mirroring how the board will consume the real API's REST
 * endpoints (a WebSocket/Realtime channel can replace the poll later).
 */
export function useArrivals(pollMs = 30_000): ArrivalsState {
  const [flights, setFlights] = useState<Flight[]>([])
  const [customers, setCustomers] = useState<Map<string, CustomerProfile>>(
    () => new Map(),
  )
  const [weather, setWeather] = useState<Weather | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const [nextFlights, nextCustomers, nextWeather] = await Promise.all([
        fetchFlights(),
        fetchCustomers(),
        fetchWeather(),
      ])
      setFlights(nextFlights)
      setCustomers(new Map(nextCustomers.map((c) => [c.tailNumber, c])))
      setWeather(nextWeather)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load arrival data')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // `load` only updates state after awaiting the fetches, so this is not a
    // synchronous in-effect setState — the lint rule can't see past the await.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load()
    const id = setInterval(() => void load(), pollMs)
    return () => clearInterval(id)
  }, [load, pollMs])

  return { flights, customers, weather, loading, error, refresh: load }
}
