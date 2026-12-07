import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Navbar from './Navbar'
import { adminUser, normalUser, renderWithAuth, visitor } from '../test/helpers'

describe('Navbar', () => {
    it('shows all six portfolio links', () => {
        renderWithAuth(<Navbar />, { auth: visitor })
        for (const name of ['Home', 'About', 'Projects', 'Education', 'Services', 'Contact']) {
            expect(screen.getByRole('link', { name })).toBeInTheDocument()
        }
    })

    it('shows Sign In and Sign Up when nobody is signed in', () => {
        renderWithAuth(<Navbar />, { auth: visitor })
        expect(screen.getByRole('link', { name: 'Sign In' })).toHaveAttribute('href', '/signin')
        expect(screen.getByRole('link', { name: 'Sign Up' })).toHaveAttribute('href', '/signup')
        expect(screen.queryByRole('button', { name: 'Sign Out' })).not.toBeInTheDocument()
    })

    it('shows the user name and "user" role, but no Admin link, for a normal user', () => {
        renderWithAuth(<Navbar />, { auth: normalUser })
        expect(screen.getByText('Sample User')).toBeInTheDocument()
        expect(screen.getByText('user')).toHaveClass('role-badge')
        expect(screen.queryByRole('link', { name: 'Admin' })).not.toBeInTheDocument()
    })

    it('shows the Admin link for an admin', () => {
        renderWithAuth(<Navbar />, { auth: adminUser })
        expect(screen.getByRole('link', { name: 'Admin' })).toHaveAttribute('href', '/admin')
    })

    it('signs out and goes to the home page when Sign Out is clicked', async () => {
        const { auth } = renderWithAuth(<Navbar />, { auth: normalUser })
        await userEvent.click(screen.getByRole('button', { name: 'Sign Out' }))
        expect(auth.signout).toHaveBeenCalledTimes(1)
        expect(await screen.findByText('Home Page')).toBeInTheDocument()
    })
})
