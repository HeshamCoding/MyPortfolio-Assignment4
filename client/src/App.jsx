import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'

import AuthProvider from './context/AuthProvider'
import Navbar from './components/Navbar'
import PrivateRoute from './components/PrivateRoute'

// Portfolio pages are small, so they load with the app (no extra wait when a visitor lands on them).
import Home from './pages/Home'
import About from './pages/About'
import Projects from './pages/Projects'
import Education from './pages/Education'
import Services from './pages/Services'
import Contact from './pages/Contact'

// Account and admin pages are only needed by signed-in users, so they are
// downloaded only when opened (code splitting keeps the first download smaller).
const Signin = lazy(() => import('./pages/Signin'))
const Signup = lazy(() => import('./pages/Signup'))
const Admin = lazy(() => import('./pages/Admin'))

import './App.css'
import './profile.css'

function App() {
  return (
    // AuthProvider shares the signed-in user with every page
    <AuthProvider>
      <BrowserRouter>
        {/* Navigation appears on every page */}
        <Navbar />

        {/* Portfolio page routes (Suspense shows a short loading state while a page downloads) */}
        <Suspense fallback={<div className="page-loading" aria-busy="true">Loading...</div>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/education" element={<Education />} />
          <Route path="/services" element={<Services />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/signin" element={<Signin />} />
          <Route path="/signup" element={<Signup />} />

          {/* Protected: only the admin can open this page */}
          <Route
            path="/admin"
            element={
              <PrivateRoute adminOnly>
                <Admin />
              </PrivateRoute>
            }
          />
        </Routes>
        </Suspense>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
