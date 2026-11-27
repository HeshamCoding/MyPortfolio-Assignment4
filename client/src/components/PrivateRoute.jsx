import { Navigate, useLocation } from 'react-router-dom'
import useAuth from '../context/useAuth'

// Wrap a page with this to require sign-in (and optionally the admin role).
// Example: <PrivateRoute adminOnly><Admin /></PrivateRoute>
function PrivateRoute({ children, adminOnly = false }) {
    const { isSignedIn, isAdmin } = useAuth()
    const location = useLocation()

    if (!isSignedIn) {
        // Send them to Sign In, then bring them back here afterwards
        return <Navigate to="/signin" replace state={{ from: location.pathname }} />
    }

    if (adminOnly && !isAdmin) {
        return (
            <main className="auth-page">
                <section className="auth-card">
                    <p className="section-label">ACCESS DENIED</p>
                    <h1 className="auth-title">Admins only.</h1>
                    <p className="auth-subtitle">
                        Your account can view the portfolio, but only the admin can manage it.
                    </p>
                </section>
            </main>
        )
    }

    return children
}

export default PrivateRoute
