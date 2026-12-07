import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Signup from './Signup'
import { mockFetch, renderWithAuth } from '../test/helpers'

async function fillForm(user, password, confirmPassword) {
    await user.type(screen.getByLabelText('Full Name'), 'Sample User')
    await user.type(screen.getByLabelText('Email Address'), 'sample@example.com')
    await user.type(screen.getByLabelText('Password'), password)
    await user.type(screen.getByLabelText('Confirm Password'), confirmPassword)
    await user.click(screen.getByRole('button', { name: /create account/i }))
}

describe('Sign Up page', () => {
    it('stops and shows an error when the passwords do not match', async () => {
        const fetchSpy = mockFetch(201, {})
        renderWithAuth(<Signup />)
        await fillForm(userEvent.setup(), 'secret123', 'different')

        expect(screen.getByText('Passwords do not match')).toBeInTheDocument()
        expect(fetchSpy).not.toHaveBeenCalled()
    })

    it('stops and shows an error when the password is too short', async () => {
        const fetchSpy = mockFetch(201, {})
        renderWithAuth(<Signup />)
        await fillForm(userEvent.setup(), '123', '123')

        expect(screen.getByText('Password must be at least 6 characters')).toBeInTheDocument()
        expect(fetchSpy).not.toHaveBeenCalled()
    })

    it('creates the account (without sending confirmPassword) and goes to Sign In', async () => {
        const fetchSpy = mockFetch(201, { message: 'Successfully signed up!' })
        renderWithAuth(<Signup />)
        await fillForm(userEvent.setup(), 'secret123', 'secret123')

        expect(await screen.findByText('Sign In Page')).toBeInTheDocument()
        const [url, options] = fetchSpy.mock.calls[0]
        expect(url).toBe('/api/users')
        expect(JSON.parse(options.body)).toEqual({
            name: 'Sample User',
            email: 'sample@example.com',
            password: 'secret123',
        })
    })
})
