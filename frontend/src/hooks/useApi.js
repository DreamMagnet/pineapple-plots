import { useCallback, useEffect, useState } from 'react'

// Loads data from an API call and gives back { data, error, loading, reload }.
export function useApi(fn, deps = []) {
  const [state, setState] = useState({ data: undefined, error: null, loading: true })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(fn, deps)
  const reload = useCallback(async () => {
    setState(s => ({ ...s, loading: true }))
    try { setState({ data: await run(), error: null, loading: false }) }
    catch (error) { setState(s => ({ ...s, error, loading: false })) }
  }, [run])
  useEffect(() => { reload() }, [reload])
  return { ...state, reload }
}
