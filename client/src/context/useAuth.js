import { useContext } from 'react'
import AuthContext from './AuthContext'

// Use in any component:  const { user, isAdmin, token } = useAuth()
export default function useAuth() {
    return useContext(AuthContext)
}
