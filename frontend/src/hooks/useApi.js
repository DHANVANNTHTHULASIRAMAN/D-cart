import { useCallback, useEffect, useState } from 'react'
import { api } from '../api'
import { useStore } from '../context/useStore'

// GET helper: returns { data, error, loading, reload }. Re-fetches when `path` changes.
export function useApi(path, { auth = false } = {}) {
  const { token } = useStore()
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState({ key: null, data: null, error: null })
  const key = `${path}|${attempt}`

  useEffect(() => {
    let cancelled = false
    api(path, { token: auth ? token : undefined })
      .then((data) => !cancelled && setResult({ key, data, error: null }))
      .catch((err) => !cancelled && setResult({ key, data: null, error: err }))
    return () => {
      cancelled = true
    }
  }, [path, key, auth, token])

  const loading = result.key !== key
  return {
    data: loading ? null : result.data,
    error: loading ? null : result.error,
    loading,
    reload: useCallback(() => setAttempt((n) => n + 1), []),
  }
}
