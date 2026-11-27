import { BrowserRouter, Routes, Route } from 'react-router-dom'

import AuthProvider from './context/AuthProvider'
import Navbar from './components/Navbar'
import PrivateRoute from './components/PrivateRoute'

import Home from './pages/Home'
import About from './pages/About'
import Projects from './pages/Projects'
import Education from './pages/Education'
import Services from './pages/Services'
import Contact from './pages/Contact'
import Signin from './pages/Signin'
import Signup from './pages/Signup'
import Admin from './pages/Admin'

import './App.css'
import './profile.css'

function App() {
  return (
    // AuthProvider shares the signed-in user with every page
    <AuthProvider>
      <BrowserRouter>
        {/* Navigation appears on every page */}
        <Navbar />

        {/* Portfolio page routes */}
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
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
