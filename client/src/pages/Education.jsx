import { useState } from 'react'
import useAuth from '../context/useAuth'
import useCrudList from '../hooks/useCrudList'
import { qualificationApi } from '../api/api'
import { formatDate, formatYear } from '../utils/dates'
import ItemForm from '../components/ItemForm'
import AdminToolbar from '../components/AdminToolbar'

function Education() {
    const { isAdmin, token } = useAuth()

    // Qualifications stored in the database (via the API)
    const { items, loading, error, create, update, remove, removeAll } = useCrudList(
        qualificationApi,
        'qualification',
        token,
    )

    // null = form closed, 'new' = adding, otherwise = the qualification being edited
    const [editing, setEditing] = useState(null)
    const [actionError, setActionError] = useState('')

    const handleSave = async (values) => {
        if (editing === 'new') {
            await create(values)
        } else {
            await update(editing._id, values)
        }
        setEditing(null)
    }

    const handleDelete = async (qualification) => {
        if (!window.confirm(`Delete "${qualification.title}"?`)) return
        setActionError('')
        try {
            await remove(qualification._id)
        } catch (err) {
            setActionError(err.message)
        }
    }

    const handleDeleteAll = async () => {
        if (!window.confirm('Delete ALL qualifications saved in the database?')) return
        setActionError('')
        try {
            await removeAll()
        } catch (err) {
            setActionError(err.message)
        }
    }

    return (
        <main className="education-page">
            <section className="education-container">

                <div className="page-heading">
                    <p className="section-label">MY JOURNEY</p>

                    <h1>
                        Education <span>& Growth.</span>
                    </h1>

                    <p>
                        My academic journey and the technical skills I have developed
                        while preparing for a career in software development.
                    </p>
                </div>

                <div className="education-layout">

                    <div className="education-card">
                        <div className="education-year">2024 — Present</div>

                        <div className="education-icon">🎓</div>

                        <div className="education-content">
                            <p className="education-type">COLLEGE EDUCATION</p>

                            <h2>Software Engineering</h2>

                            <h3>Centennial College</h3>

                            <p>
                                Studying software development with hands-on experience in
                                programming, web application development, databases, and
                                software engineering concepts.
                            </p>

                            <div className="education-tags">
                                <span>React</span>
                                <span>JavaScript</span>
                                <span>C#</span>
                                <span>Python</span>
                                <span>HTML & CSS</span>
                            </div>
                        </div>
                    </div>

                    <div className="skills-panel">
                        <p className="section-label">TECHNICAL DEVELOPMENT</p>

                        <h2>What I'm Learning</h2>

                        <div className="skill-item">
                            <div>
                                <strong>Front-End Development</strong>
                                <span>React • JavaScript • HTML • CSS</span>
                            </div>
                            <span className="skill-number">01</span>
                        </div>

                        <div className="skill-item">
                            <div>
                                <strong>Software Development</strong>
                                <span>C# • Python • Programming Fundamentals</span>
                            </div>
                            <span className="skill-number">02</span>
                        </div>

                        <div className="skill-item">
                            <div>
                                <strong>Problem Solving</strong>
                                <span>Logic • Debugging • Application Design</span>
                            </div>
                            <span className="skill-number">03</span>
                        </div>

                        <div className="skill-item">
                            <div>
                                <strong>Version Control</strong>
                                <span>Git • GitHub • Collaborative Development</span>
                            </div>
                            <span className="skill-number">04</span>
                        </div>
                    </div>

                </div>

                {/* ===== Qualifications from the database ===== */}
                {(isAdmin || items.length > 0 || error) && (
                    <div className="db-section">
                        <div className="db-section-heading">
                            <p className="section-label">QUALIFICATIONS</p>
                            <h2>Certificates & Courses</h2>
                        </div>

                        {isAdmin && (
                            <AdminToolbar
                                label="qualifications"
                                count={items.length}
                                onAdd={() => setEditing('new')}
                                onDeleteAll={handleDeleteAll}
                            />
                        )}

                        {isAdmin && editing && (
                            <ItemForm
                                key={editing === 'new' ? 'new' : editing._id}
                                kind="Qualification"
                                item={editing === 'new' ? null : editing}
                                onSave={handleSave}
                                onCancel={() => setEditing(null)}
                            />
                        )}

                        {error && <p className="form-alert error">Could not load qualifications: {error}</p>}
                        {actionError && <p className="form-alert error">{actionError}</p>}
                        {loading && <p className="db-empty">Loading qualifications...</p>}
                        {!loading && !error && items.length === 0 && (
                            <p className="db-empty">No qualifications in the database yet. Click "+ Add" to create one.</p>
                        )}

                        <div className="qualification-grid">
                            {items.map((qualification) => (
                                <div className="education-card" key={qualification._id}>
                                    <div className="education-year">{formatYear(qualification.completion)}</div>

                                    <div className="education-content">
                                        <p className="education-type">QUALIFICATION</p>

                                        <h2>{qualification.title}</h2>

                                        <h3>Completed {formatDate(qualification.completion)}</h3>

                                        <p>{qualification.description}</p>

                                        <p className="qualification-owner">
                                            {qualification.firstname} {qualification.lastname} · {qualification.email}
                                        </p>
                                    </div>

                                    {isAdmin && (
                                        <div className="card-actions">
                                            <button
                                                type="button"
                                                className="secondary-btn small-btn"
                                                onClick={() => setEditing(qualification)}
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                className="danger-btn small-btn"
                                                onClick={() => handleDelete(qualification)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}

            </section>
        </main>
    )
}

export default Education
