import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import useAuth from '../context/useAuth'

function Signin() {
    const { signin } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()

    // Message/email passed from the Sign Up page, and the page to return to after signing in
    const signupMessage = location.state?.message || ''
    const returnTo = location.state?.from || '/'

    const [formData, setFormData] = useState({
        email: location.state?.email || '',
        password: '',
    })
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleChange = (event) => {
        const { name, value } = event.target
        setFormData((previousData) => ({ ...previousData, [name]: value }))
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        setError('')
        setLoading(true)
        try {
            await signin(formData.email, formData.password)
            navigate(returnTo, { replace: true })
        } catch (err) {
            setError(err.message)
            setLoading(false)
        }
    }

    return (
        <main className="auth-page">
            <section className="auth-card">
                <p className="section-label">WELCOME BACK</p>
                <h1 className="auth-title">
                    Sign <span>In.</span>
                </h1>
                <p className="auth-subtitle">Sign in to your portfolio account.</p>

                {signupMessage && !error && <p className="form-alert success">{signupMessage}</p>}
                {error && <p className="form-alert error">{error}</p>}

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="email">Email Address</label>
                        <input
                            type="email"
                            id="email"
                            name="email"
                            placeholder="you@example.com"
                            value={formData.email}
                            onChange={handleChange}
                            autoComplete="email"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            placeholder="Your password"
                            value={formData.password}
                            onChange={handleChange}
                            autoComplete="current-password"
                            required
                        />
                    </div>

                    <button type="submit" className="submit-btn" disabled={loading}>
                        {loading ? 'Signing in...' : 'Sign In'} <span>→</span>
                    </button>
                </form>

                <p className="auth-switch">
                    Don't have an account? <Link to="/signup">Sign up</Link>
                </p>
            </section>
        </main>
    )
}

export default Signin
