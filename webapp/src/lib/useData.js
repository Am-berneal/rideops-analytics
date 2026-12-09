import { useEffect, useState } from 'react'

const cache = {}

async function fetchJson(path) {
  if (cache[path]) return cache[path]
  const res = await fetch(path)
  if (!res.ok) throw new Error(`Failed to load ${path}: ${res.status}`)
  const json = await res.json()
  cache[path] = json
  return json
}

// Loads one or more dataset JSON files (by relative path under /data) and
// returns { loading, error, data } where data is keyed by the same keys
// passed in. Usage: useData({ revenue: '/data/dash/revenue_by_city.json' })
export function useData(paths) {
  const [state, setState] = useState({ loading: true, error: null, data: {} })

  useEffect(() => {
    let cancelled = false
    setState({ loading: true, error: null, data: {} })
    const keys = Object.keys(paths)
    Promise.all(keys.map((k) => fetchJson(paths[k])))
      .then((results) => {
        if (cancelled) return
        const data = {}
        keys.forEach((k, i) => { data[k] = results[i] })
        setState({ loading: false, error: null, data })
      })
      .catch((err) => {
        if (cancelled) return
        setState({ loading: false, error: err.message, data: {} })
      })
    return () => { cancelled = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(paths)])

  return state
}
