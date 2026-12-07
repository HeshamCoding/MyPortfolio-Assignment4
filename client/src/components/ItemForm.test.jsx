import { describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ItemForm from './ItemForm'

const savedProject = {
    _id: 'p1',
    title: 'Sample Project',
    firstname: 'Hesham',
    lastname: 'Aryan',
    email: 'sample@example.com',
    completion: '2026-12-15T00:00:00.000Z',
    description: 'Sample description',
}

describe('ItemForm (add / edit a project or qualification)', () => {
    it('starts empty when adding a new item', () => {
        render(<ItemForm kind="Project" onSave={vi.fn()} onCancel={vi.fn()} />)
        expect(screen.getByRole('heading', { name: 'Add Project' })).toBeInTheDocument()
        expect(screen.getByLabelText('Title')).toHaveValue('')
    })

    it('fills in the saved values when editing (including the date)', () => {
        render(<ItemForm kind="Project" item={savedProject} onSave={vi.fn()} onCancel={vi.fn()} />)
        expect(screen.getByRole('heading', { name: 'Edit Project' })).toBeInTheDocument()
        expect(screen.getByLabelText('Title')).toHaveValue('Sample Project')
        expect(screen.getByLabelText('Completion Date')).toHaveValue('2026-12-15')
    })

    it('passes the edited values to onSave', async () => {
        const onSave = vi.fn().mockResolvedValue()
        const user = userEvent.setup()
        render(<ItemForm kind="Project" item={savedProject} onSave={onSave} onCancel={vi.fn()} />)

        await user.clear(screen.getByLabelText('Title'))
        await user.type(screen.getByLabelText('Title'), 'Renamed Project')
        await user.click(screen.getByRole('button', { name: 'Save Changes' }))

        expect(onSave).toHaveBeenCalledWith({
            title: 'Renamed Project',
            firstname: 'Hesham',
            lastname: 'Aryan',
            email: 'sample@example.com',
            completion: '2026-12-15',
            description: 'Sample description',
        })
    })

    it('shows the error message if saving fails', async () => {
        const onSave = vi.fn().mockRejectedValue(new Error('Admin access required'))
        const user = userEvent.setup()
        render(<ItemForm kind="Qualification" item={savedProject} onSave={onSave} onCancel={vi.fn()} />)

        await user.click(screen.getByRole('button', { name: 'Save Changes' }))
        expect(await screen.findByText('Admin access required')).toBeInTheDocument()
    })

    it('calls onCancel when Cancel is clicked', async () => {
        const onCancel = vi.fn()
        render(<ItemForm kind="Project" onSave={vi.fn()} onCancel={onCancel} />)
        await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))
        expect(onCancel).toHaveBeenCalled()
    })
})
