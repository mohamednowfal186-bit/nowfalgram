import { useCallback, useEffect, useRef, useState } from 'react'

export function useAsyncData(loader, dependencies = []) {
  const loaderRef = useRef(loader)
  const dependencyKey = JSON.stringify(dependencies)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  useEffect(() => { loaderRef.current = loader }, [loader])
  const reload = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setData(await loaderRef.current())
    } catch (requestError) {
      setError(requestError)
    } finally {
      setLoading(false)
    }
  }, [])
  // oxlint-disable-next-line react/set-state-in-effect
  useEffect(() => { reload() }, [reload, dependencyKey])
  return { data, setData, loading, error, reload }
}
