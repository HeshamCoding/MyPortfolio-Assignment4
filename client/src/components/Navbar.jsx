import { NavLink, useNavigate } from 'react-router-dom'
import useAuth from '../context/useAuth'

function Navbar() {
    const { user, isSignedIn, isAdmin, signout } = useAuth()
    const navigate = useNavigate()

    const handleSignout = async () => {
        await signout()
        navigate('/')
    }

    return (
        <nav className="navbar">

            {/* Custom portfolio logo */}
            <NavLink to="/" className="logo">
                HA
            </NavLink>

            <div className="nav-links">
                <NavLink to="/">Home</NavLink>
                <NavLink to="/about">About</NavLink>
                <NavLink to="/projects">Projects</NavLink>
                <NavLink to="/education">Education</NavLink>
                <NavLink to="/services">Services</NavLink>
                <NavLink to="/contact">Contact</NavLink>
                {isAdmin && <NavLink to="/admin">Admin</NavLink>}
            </div>

            {/* Sign in / sign out area */}
            <div className="nav-auth">
                {isSignedIn ? (
                    <>
                        <span className="nav-user">
                            {user.name}
                            <span className={`role-badge ${user.role}`}>{user.role}</span>
                        </span>
                        <button type="button" className="nav-btn" onClick={handleSignout}>
                            Sign Out
                        </button>
                    </>
                ) : (
                    <>
                        <NavLink to="/signin" className="nav-btn">Sign In</NavLink>
                        <NavLink to="/signup" className="nav-btn nav-btn-primary">Sign Up</NavLink>
                    </>
                )}
            </div>

        </nav>
    )
}

export default Navbar
