import { Navigate, useLocation } from 'react-router-dom'
import { useStore } from '../context/useStore'

// Sends signed-out visitors to /login and brings them back afterwards.
export default function ProtectedRoute({ children }) {
  const { user } = useStore()
  const { pathname, search } = useLocation()
  if (!user) return <Navigate to={`/login?redirect=${encodeURIComponent(pathname + search)}`} replace />
  return children
}
