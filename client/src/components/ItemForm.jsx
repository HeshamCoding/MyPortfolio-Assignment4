import { useEffect, useRef, useState } from 'react'
import { toInputDate } from '../utils/dates'

const emptyItem = {
    title: '',
    firstname: '',
    lastname: '',
    email: '',
    completion: '',
    description: '',
}

// One form used to add or edit a Project or a Qualification (they have the same fields).
// item     = the record being edited (leave out to add a new one)
// onSave   = async function that receives the form values
// onCancel = closes the form
function ItemForm({ kind, item, onSave, onCancel }) {
    const isEditing = Boolean(item)

    const [formData, setFormData] = useState(() =>
        item
            ? {
                  title: item.title,
                  firstname: item.firstname,
                  lastname: item.lastname,
                  email: item.email,
                  completion: toInputDate(item.completion),
                  description: item.description,
              }
            : emptyItem,
    )
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)
    const formRef = useRef(null)

    // Scroll the form into view when it opens
    useEffect(() => {
        formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, [])

    const handleChange = (event) => {
        const { name, value } = event.target
        setFormData((previousData) => ({ ...previousData, [name]: value }))
    }

    const handleSubmit = async (event) => {
        event.preventDefault()
        setError('')
        setSaving(true)
        try {
            await onSave(formData)
        } catch (err) {
            setError(err.message)
            setSaving(false)
        }
    }

    const idPrefix = kind.toLowerCase()


    return (
        <form ref={formRef} className="contact-form item-form" onSubmit={handleSubmit}>
            <div className="item-form-header">
                <p className="section-label">{isEditing ? 'EDIT' : 'ADD NEW'}</p>
                <h2>{isEditing ? `Edit ${kind}` : `Add ${kind}`}</h2>
            </div>

            {error && <p className="form-alert error">{error}</p>}

            <div className="form-group">
                <label htmlFor={`${idPrefix}-title`}>Title</label>
                <input
                    type="text"
                    id={`${idPrefix}-title`}
                    name="title"
                    placeholder={kind === 'Project' ? 'Project title' : 'e.g. Software Engineering Technician'}
                    value={formData.title}
                    onChange={handleChange}
                    required
                />
            </div>

            <div className="form-row">
                <div className="form-group">
                    <label htmlFor={`${idPrefix}-firstname`}>First Name</label>
                    <input
                        type="text"
                        id={`${idPrefix}-firstname`}
                        name="firstname"
                        placeholder="First name"
                        value={formData.firstname}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor={`${idPrefix}-lastname`}>Last Name</label>
                    <input
                        type="text"
                        id={`${idPrefix}-lastname`}
                        name="lastname"
                        placeholder="Last name"
                        value={formData.lastname}
                        onChange={handleChange}
                        required
                    />
                </div>
            </div>

            <div className="form-row">
                <div className="form-group">
                    <label htmlFor={`${idPrefix}-email`}>Email</label>
                    <input
                        type="email"
                        id={`${idPrefix}-email`}
                        name="email"
                        placeholder="you@example.com"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />
                </div>

                <div className="form-group">
                    <label htmlFor={`${idPrefix}-completion`}>Completion Date</label>
                    <input
                        type="date"
                        id={`${idPrefix}-completion`}
                        name="completion"
                        value={formData.completion}
                        onChange={handleChange}
                        required
                    />
                </div>
            </div>

            <div className="form-group">
                <label htmlFor={`${idPrefix}-description`}>Description</label>
                <textarea
                    id={`${idPrefix}-description`}
                    name="description"
                    rows="4"
                    placeholder="Short description"
                    value={formData.description}
                    onChange={handleChange}
                    required
                ></textarea>
            </div>

            <div className="form-actions">
                <button type="button" className="secondary-btn small-btn" onClick={onCancel}>
                    Cancel
                </button>
                <button type="submit" className="primary-btn small-btn" disabled={saving}>
                    {saving ? 'Saving...' : isEditing ? 'Save Changes' : `Add ${kind}`}
                </button>
            </div>
        </form>
    )
}

export default ItemForm
