import { render } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { vi } from 'vitest'
import AuthContext from '../context/AuthContext'

// Ready-made sign-in states for tests
export const visitor = { user: null, token: null, isSignedIn: false, isAdmin: false }
export const normalUser = {
    user: { _id: 'u1', name: 'Sample User', email: 'user@example.com', role: 'user' },
    token: 'user-token',
    isSignedIn: true,
    isAdmin: false,
}
export const adminUser = {
    user: { _id: 'a1', name: 'Admin Sample', email: 'admin@example.com', role: 'admin' },
    token: 'admin-token',
    isSignedIn: true,
    isAdmin: true,
}

// Renders a component inside a router and a fake AuthContext.
// "path" lets a test check where the user was redirected.
export function renderWithAuth(ui, { auth = visitor, route = '/page', path = '/page' } = {}) {
    const value = { signin: vi.fn(), signout: vi.fn().mockResolvedValue(), ...auth }
    const result = render(
        <AuthContext.Provider value={value}>
            <MemoryRouter initialEntries={[route]}>
                <Routes>
                    <Route path={path} element={ui} />
                    <Route path="/signin" element={<h1>Sign In Page</h1>} />
                    <Route path="/" element={<h1>Home Page</h1>} />
                </Routes>
            </MemoryRouter>
        </AuthContext.Provider>,
    )
    return { ...result, auth: value }
}

// Makes fetch() return a JSON response
export function mockFetch(status, body) {
    return vi.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: status >= 200 && status < 300,
        status,
        json: () => Promise.resolve(body),
    })
}
