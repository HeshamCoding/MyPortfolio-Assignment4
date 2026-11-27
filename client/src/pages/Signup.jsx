import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authApi } from '../api/api'

function Signup() {
    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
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

        // Check the form before sending it to the server
        if (formData.password.length < 6) {
            setError('Password must be at least 6 characters')
            return
        }
        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match')
            return
        }

        setLoading(true)
        try {
            await authApi.signup({
                name: formData.name,
                email: formData.email,
                password: formData.password,
            })
            // Go to Sign In with a success message and the email filled in
            navigate('/signin', {
                state: { message: 'Account created! Please sign in.', email: formData.email },
            })
        } catch (err) {
            setError(err.message)
            setLoading(false)
        }
    }

    return (
        <main className="auth-page">
            <section className="auth-card">
                <p className="section-label">JOIN</p>
                <h1 className="auth-title">
                    Sign <span>Up.</span>
                </h1>
                <p className="auth-subtitle">Create an account to sign in to the portfolio.</p>

                {error && <p className="form-alert error">{error}</p>}

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="name">Full Name</label>
                        <input
                            type="text"
                            id="name"
                            name="name"
                            placeholder="Your name"
                            value={formData.name}
                            onChange={handleChange}
                            autoComplete="name"
                            required
                        />
                    </div>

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

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                placeholder="At least 6 characters"
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="new-password"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="confirmPassword">Confirm Password</label>
                            <input
                                type="password"
                                id="confirmPassword"
                                name="confirmPassword"
                                placeholder="Repeat password"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                autoComplete="new-password"
                                required
                            />
                        </div>
                    </div>

                    <button type="submit" className="submit-btn" disabled={loading}>
                        {loading ? 'Creating account...' : 'Create Account'} <span>→</span>
                    </button>
                </form>

                <p className="auth-switch">
                    Already have an account? <Link to="/signin">Sign in</Link>
                </p>
            </section>
        </main>
    )
}

export default Signup
