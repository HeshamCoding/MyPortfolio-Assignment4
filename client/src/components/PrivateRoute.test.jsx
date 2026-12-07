import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import PrivateRoute from './PrivateRoute'
import { adminUser, normalUser, renderWithAuth, visitor } from '../test/helpers'

const protectedPage = (
    <PrivateRoute adminOnly>
        <h1>Secret Admin Page</h1>
    </PrivateRoute>
)

describe('PrivateRoute (protected pages)', () => {
    it('sends visitors to the Sign In page', () => {
        renderWithAuth(protectedPage, { auth: visitor })
        expect(screen.getByText('Sign In Page')).toBeInTheDocument()
        expect(screen.queryByText('Secret Admin Page')).not.toBeInTheDocument()
    })

    it('blocks a normal user from an admin-only page', () => {
        renderWithAuth(protectedPage, { auth: normalUser })
        expect(screen.getByText('Admins only.')).toBeInTheDocument()
        expect(screen.queryByText('Secret Admin Page')).not.toBeInTheDocument()
    })

    it('lets the admin see the page', () => {
        renderWithAuth(protectedPage, { auth: adminUser })
        expect(screen.getByText('Secret Admin Page')).toBeInTheDocument()
    })
})
