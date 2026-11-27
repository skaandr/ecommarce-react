import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
export function ProtectedRoute({ children }) {
  const { isAuthenticated, initializing } = useAuth()
  const location = useLocation()
  if (initializing) return <div className="auth-page"><div className="auth-card"><div className="state-wrap"><span className="spinner-border spinner-border-sm" /> Checking your session…</div></div></div>
  return isAuthenticated ? children : <Navigate to="/login" replace state={{ from: location }} />
}
export function GuestRoute({ children }) {
  const { isAuthenticated, initializing } = useAuth()
  if (initializing) return <div className="auth-page"><div className="auth-card"><div className="state-wrap"><span className="spinner-border spinner-border-sm" /> Loading…</div></div></div>
  return isAuthenticated ? <Navigate to="/" replace /> : children
}
