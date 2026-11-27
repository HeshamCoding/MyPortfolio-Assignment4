import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import useAuth from '../context/useAuth'
import { contactApi, userApi } from '../api/api'
import { formatDate } from '../utils/dates'

// Small form for editing one contact message
function ContactEditForm({ contact, onSave, onCancel }) {
    const [formData, setFormData] = useState({
        firstname: contact.firstname,
        lastname: contact.lastname,
        email: contact.email,
        contactNumber: contact.contactNumber || '',
        message: contact.message || '',
    })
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

    return (
        <form ref={formRef} className="contact-form item-form" onSubmit={handleSubmit}>
            <div className="item-form-header">
                <p className="section-label">EDIT</p>
                <h2>Edit Contact</h2>
            </div>

            {error && <p className="form-alert error">{error}</p>}

            <div className="form-row">
                <div className="form-group">
                    <label htmlFor="edit-firstname">First Name</label>
                    <input id="edit-firstname" name="firstname" value={formData.firstname} onChange={handleChange} required />
                </div>
                <div className="form-group">
                    <label htmlFor="edit-lastname">Last Name</label>
                    <input id="edit-lastname" name="lastname" value={formData.lastname} onChange={handleChange} required />
                </div>
            </div>

            <div className="form-row">
                <div className="form-group">
                    <label htmlFor="edit-email">Email</label>
                    <input type="email" id="edit-email" name="email" value={formData.email} onChange={handleChange} required />
                </div>
                <div className="form-group">
                    <label htmlFor="edit-contactNumber">Contact Number</label>
                    <input type="tel" id="edit-contactNumber" name="contactNumber" value={formData.contactNumber} onChange={handleChange} />
                </div>
            </div>

            <div className="form-group">
                <label htmlFor="edit-message">Message</label>
                <textarea id="edit-message" name="message" rows="4" value={formData.message} onChange={handleChange}></textarea>
            </div>

            <div className="form-actions">
                <button type="button" className="secondary-btn small-btn" onClick={onCancel}>
                    Cancel
                </button>
                <button type="submit" className="primary-btn small-btn" disabled={saving}>
                    {saving ? 'Saving...' : 'Save Changes'}
                </button>
            </div>
        </form>
    )
}

function Admin() {
    const { user, token } = useAuth()

    const [contacts, setContacts] = useState([])
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [editingContact, setEditingContact] = useState(null)

    // Load contacts and users when the page opens
    useEffect(() => {
        let ignore = false
        Promise.all([contactApi.list(token), userApi.list(token)])
            .then(([contactData, userData]) => {
                if (ignore) return
                setContacts(contactData)
                setUsers(userData)
            })
            .catch((err) => {
                if (!ignore) setError(err.message)
            })
            .finally(() => {
                if (!ignore) setLoading(false)
            })
        return () => {
            ignore = true
        }
    }, [token])

    // Runs an action and shows any error at the top of the page
    const run = async (action) => {
        setError('')
        try {
            await action()
        } catch (err) {
            setError(err.message)
        }
    }

    const saveContact = async (values) => {
        const data = await contactApi.update(editingContact._id, values, token)
        setContacts((current) => current.map((c) => (c._id === data.contact._id ? data.contact : c)))
        setEditingContact(null)
    }

    const deleteContact = (contact) => {
        if (!window.confirm(`Delete the message from ${contact.firstname} ${contact.lastname}?`)) return
        run(async () => {
            await contactApi.remove(contact._id, token)
            setContacts((current) => current.filter((c) => c._id !== contact._id))
        })
    }

    const deleteAllContacts = () => {
        if (!window.confirm('Delete ALL contact messages?')) return
        run(async () => {
            await contactApi.removeAll(token)
            setContacts([])
        })
    }

    const deleteUser = (account) => {
        if (!window.confirm(`Delete the account for ${account.email}?`)) return
        run(async () => {
            await userApi.remove(account._id, token)
            setUsers((current) => current.filter((u) => u._id !== account._id))
        })
    }

    return (
        <main className="admin-page">
            <section className="admin-container">

                <div className="page-heading">
                    <p className="section-label">DASHBOARD</p>
                    <h1>
                        Admin <span>Panel.</span>
                    </h1>
                    <p>
                        Signed in as {user.name}. Manage contact messages and user accounts here.
                        Projects and qualifications are managed on the{' '}
                        <Link to="/projects" className="text-link">Projects</Link> and{' '}
                        <Link to="/education" className="text-link">Education</Link> pages.
                    </p>
                </div>

                {error && <p className="form-alert error">{error}</p>}
                {loading && <p className="db-empty">Loading...</p>}

                {/* ===== Contact messages ===== */}
                <div className="admin-panel">
                    <div className="admin-panel-header">
                        <div>
                            <p className="section-label">CONTACTS</p>
                            <h2>Messages ({contacts.length})</h2>
                        </div>
                        {contacts.length > 0 && (
                            <button type="button" className="danger-btn small-btn" onClick={deleteAllContacts}>
                                Delete All
                            </button>
                        )}
                    </div>

                    {editingContact && (
                        <ContactEditForm
                            key={editingContact._id}
                            contact={editingContact}
                            onSave={saveContact}
                            onCancel={() => setEditingContact(null)}
                        />
                    )}

                    {!loading && contacts.length === 0 ? (
                        <p className="db-empty">No messages yet. Messages sent from the Contact page appear here.</p>
                    ) : (
                        <div className="table-wrapper">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Email</th>
                                        <th>Phone</th>
                                        <th>Message</th>
                                        <th>Received</th>
                                        <th></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {contacts.map((contact) => (
                                        <tr key={contact._id}>
                                            <td>{contact.firstname} {contact.lastname}</td>
                                            <td>{contact.email}</td>
                                            <td>{contact.contactNumber || '—'}</td>
                                            <td className="message-cell">{contact.message || '—'}</td>
                                            <td>{contact.created ? formatDate(contact.created) : '—'}</td>
                                            <td className="actions-cell">
                                                <button type="button" className="secondary-btn small-btn" onClick={() => setEditingContact(contact)}>
                                                    Edit
                                                </button>
                                                <button type="button" className="danger-btn small-btn" onClick={() => deleteContact(contact)}>
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                {/* ===== Users ===== */}
                <div className="admin-panel">
                    <div className="admin-panel-header">
                        <div>
                            <p className="section-label">USERS</p>
                            <h2>Accounts ({users.length})</h2>
                        </div>
                    </div>

                    <div className="table-wrapper">
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Joined</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map((account) => (
                                    <tr key={account._id}>
                                        <td>{account.name}</td>
                                        <td>{account.email}</td>
                                        <td><span className={`role-badge ${account.role}`}>{account.role}</span></td>
                                        <td>{formatDate(account.created)}</td>
                                        <td className="actions-cell">
                                            {account._id !== user._id && (
                                                <button type="button" className="danger-btn small-btn" onClick={() => deleteUser(account)}>
                                                    Delete
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

            </section>
        </main>
    )
}

export default Admin
