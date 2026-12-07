import { describe, expect, it } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Contact from './Contact'
import { mockFetch, renderWithAuth } from '../test/helpers'

// Fills in every field of the contact form
async function fillForm(user) {
    await user.type(screen.getByLabelText('First Name'), 'Sample')
    await user.type(screen.getByLabelText('Last Name'), 'Visitor')
    await user.type(screen.getByLabelText('Contact Number'), '416-555-0100')
    await user.type(screen.getByLabelText('Email Address'), 'sample@example.com')
    await user.type(screen.getByLabelText('Message'), 'Hello from a unit test')
}

describe('Contact page', () => {
    it('sends the form to POST /api/contacts with the field names the API expects', async () => {
        const fetchSpy = mockFetch(201, { message: 'Contact created successfully' })
        const user = userEvent.setup()
        renderWithAuth(<Contact />)

        await fillForm(user)
        await user.click(screen.getByRole('button', { name: /send message/i }))

        expect(fetchSpy).toHaveBeenCalledTimes(1)
        const [url, options] = fetchSpy.mock.calls[0]
        expect(url).toBe('/api/contacts')
        expect(options.method).toBe('POST')
        expect(JSON.parse(options.body)).toEqual({
            firstname: 'Sample',
            lastname: 'Visitor',
            email: 'sample@example.com',
            contactNumber: '416-555-0100',
            message: 'Hello from a unit test',
        })
    })

    it('shows a success message and clears the form after sending', async () => {
        mockFetch(201, { message: 'Contact created successfully' })
        const user = userEvent.setup()
        renderWithAuth(<Contact />)

        await fillForm(user)
        await user.click(screen.getByRole('button', { name: /send message/i }))

        expect(await screen.findByText(/your message was sent/i)).toBeInTheDocument()
        expect(screen.getByLabelText('First Name')).toHaveValue('')
        expect(screen.getByLabelText('Message')).toHaveValue('')
    })

    it('shows the error from the server and keeps what the user typed', async () => {
        mockFetch(400, { error: 'Please enter a valid email address' })
        const user = userEvent.setup()
        renderWithAuth(<Contact />)

        await fillForm(user)
        await user.click(screen.getByRole('button', { name: /send message/i }))

        expect(await screen.findByText('Please enter a valid email address')).toBeInTheDocument()
        expect(screen.getByLabelText('First Name')).toHaveValue('Sample')
    })
})
