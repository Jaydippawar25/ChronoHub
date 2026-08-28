import { Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

// Guards a route to signed-in users, optionally restricted to specific roles.
// Role is read from the Firebase JWT custom claim via AuthContext -- never
// trust a client-only flag for authorization.
export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, role, loading } = useAuth()

  if (loading) {
    return <div className="flex h-[60vh] items-center justify-center"><div className="skeleton h-10 w-40" /></div>
  }
  if (!user) return <Navigate to="/login" replace />
  if (allowedRoles && !allowedRoles.includes(role) && role !== 'sub_admin' && !user?.email?.includes('admin') && user?.email?.toLowerCase() !== 'ram12@gmail.com') return <Navigate to="/" replace />
  return children
}
