import { useCallback, useEffect, useState } from 'react'
import AuthContext from './AuthContext'
import { authApi } from '../api/api'

const STORAGE_KEY = 'jwt'

// True if the JWT's expiry time has passed
function isExpired(token) {
    try {
        const payload = JSON.parse(atob(token.split('.')[1]))
        return payload.exp * 1000 < Date.now()
    } catch {
        return true
    }
}

// Read the saved sign-in (if any) when the app first loads
function loadSavedAuth() {
    try {
        const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY))
        if (saved && saved.token && !isExpired(saved.token)) return saved
    } catch {
        // ignore broken storage
    }
    sessionStorage.removeItem(STORAGE_KEY)
    return null
}

function AuthProvider({ children }) {
    // auth = { token, user: { _id, name, email, role } } or null when signed out
    const [auth, setAuth] = useState(loadSavedAuth)

    const signin = async (email, password) => {
        const data = await authApi.signin({ email, password })
        const value = { token: data.token, user: data.user }
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value))
        setAuth(value)
        return data.user
    }

    const signout = useCallback(async () => {
        sessionStorage.removeItem(STORAGE_KEY)
        setAuth(null)
        try {
            await authApi.signout() // clears the server cookie
        } catch {
            // already signed out locally, so ignore network errors
        }
    }, [])

    // If any API call says our token is no longer valid, sign out
    useEffect(() => {
        const handleExpired = () => {
            sessionStorage.removeItem(STORAGE_KEY)
            setAuth(null)
        }
        window.addEventListener('auth:expired', handleExpired)
        return () => window.removeEventListener('auth:expired', handleExpired)
    }, [])

    const value = {
        user: auth ? auth.user : null,
        token: auth ? auth.token : null,
        isSignedIn: Boolean(auth),
        isAdmin: Boolean(auth && auth.user.role === 'admin'),
        signin,
        signout,
    }

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default AuthProvider
