import { createContext } from 'react'

// Shared sign-in state: { user, token, isSignedIn, isAdmin, signin, signout }
// Provided by <AuthProvider> and read with the useAuth() hook.
const AuthContext = createContext(null)

export default AuthContext
