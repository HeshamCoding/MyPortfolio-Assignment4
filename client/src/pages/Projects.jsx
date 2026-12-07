import { useState } from 'react'
import useAuth from '../context/useAuth'
import useCrudList from '../hooks/useCrudList'
import { projectApi } from '../api/api'
import { formatDate } from '../utils/dates'
import ItemForm from '../components/ItemForm'
import AdminToolbar from '../components/AdminToolbar'

// Featured projects from Assignment 1 (always shown)
const featuredProjects = [
    {
        number: "01",
        title: "Personal Portfolio Website",
        description:
            "A modern responsive portfolio built with React to showcase my skills, education, projects, and development experience.",
        role: "Front-End Developer",
        outcome:
            "Created a responsive multi-page React application with reusable components and modern UI design.",
        technologies: ["React", "JavaScript", "CSS"],
    },
    {
        number: "02",
        title: "Web Design Project",
        description:
            "A collaborative website project focused on creating an attractive and user-friendly web experience.",
        role: "Web Designer & Developer",
        outcome:
            "Helped design the interface, organize page layouts, add visual content, and build navigation between pages.",
        technologies: ["HTML", "CSS", "JavaScript"],
    },
    {
        number: "03",
        title: "C# Application",
        description:
            "A programming project developed using C# to practice application logic, user input, validation, and problem solving.",
        role: "Software Developer",
        outcome:
            "Built a functional application while strengthening my understanding of programming fundamentals and clean code.",
        technologies: ["C#", ".NET", "Programming"],
    },
]

function Projects() {
    const { isAdmin, token } = useAuth()

    // Projects stored in the database (via the API)
    const { items, loading, error, create, update, remove, removeAll } = useCrudList(
        projectApi,
        'project',
        token,
    )

    // null = form closed, 'new' = adding, otherwise = the project being edited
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

    const handleDelete = async (project) => {
        if (!window.confirm(`Delete "${project.title}"?`)) return
        setActionError('')
        try {
            await remove(project._id)
        } catch (err) {
            setActionError(err.message)
        }
    }

    const handleDeleteAll = async () => {
        if (!window.confirm('Delete ALL projects saved in the database?')) return
        setActionError('')
        try {
            await removeAll()
        } catch (err) {
            setActionError(err.message)
        }
    }

    // Numbering continues after the featured projects (04, 05, ...)
    const projectNumber = (index) => String(featuredProjects.length + index + 1).padStart(2, '0')

    return (
        <main className="projects-page">
            <section className="projects-container">

                <div className="page-heading">
                    <p className="section-label">SELECTED WORK</p>

                    <h1>
                        My <span>Projects.</span>
                    </h1>

                    <p>
                        A collection of projects that represent my development journey,
                        technical skills, and passion for building.
                    </p>
                </div>

                <div className="projects-grid">
                    {featuredProjects.map((project) => (
                        <article className="project-card" key={project.number}>

                            <div className="project-image">
                                <span>{project.number}</span>
                                <p>Project Preview</p>
                            </div>

                            <div className="project-content">
                                <p className="project-number">
                                    PROJECT {project.number}
                                </p>

                                <h2>{project.title}</h2>

                                <p className="project-description">
                                    {project.description}
                                </p>

                                <div className="project-details">
                                    <p>
                                        <strong>My Role</strong>
                                        {project.role}
                                    </p>

                                    <p>
                                        <strong>Outcome</strong>
                                        {project.outcome}
                                    </p>
                                </div>

                                <div className="project-technologies">
                                    {project.technologies.map((technology) => (
                                        <span key={technology}>{technology}</span>
                                    ))}
                                </div>
                            </div>

                        </article>
                    ))}
                </div>

                {/* ===== Projects from the database ===== */}
                {(isAdmin || items.length > 0 || error) && (
                    <div className="db-section">
                        <div className="db-section-heading">
                            <p className="section-label">MORE PROJECTS</p>
                            <h2>Recent Work</h2>
                        </div>

                        {isAdmin && (
                            <AdminToolbar
                                label="projects"
                                count={items.length}
                                onAdd={() => setEditing('new')}
                                onDeleteAll={handleDeleteAll}
                            />
                        )}

                        {isAdmin && editing && (
                            <ItemForm
                                key={editing === 'new' ? 'new' : editing._id}
                                kind="Project"
                                item={editing === 'new' ? null : editing}
                                onSave={handleSave}
                                onCancel={() => setEditing(null)}
                            />
                        )}

                        {error && <p className="form-alert error">Could not load projects: {error}</p>}
                        {actionError && <p className="form-alert error">{actionError}</p>}
                        {loading && <p className="db-empty">Loading projects...</p>}
                        {!loading && !error && items.length === 0 && (
                            <p className="db-empty">No projects in the database yet. Click "+ Add" to create one.</p>
                        )}

                        <div className="projects-grid">
                            {items.map((project, index) => (
                                <article className="project-card" key={project._id}>
                                    <div className="project-image">
                                        <span>{projectNumber(index)}</span>
                                        <p>Project Preview</p>
                                    </div>

                                    <div className="project-content">
                                        <p className="project-number">PROJECT {projectNumber(index)}</p>

                                        <h2>{project.title}</h2>

                                        <p className="project-description">{project.description}</p>

                                        <div className="project-details">
                                            <p>
                                                <strong>Completed</strong>
                                                {formatDate(project.completion)}
                                            </p>
                                            <p>
                                                <strong>By</strong>
                                                {project.firstname} {project.lastname} · {project.email}
                                            </p>
                                        </div>

                                        {isAdmin && (
                                            <div className="card-actions">
                                                <button
                                                    type="button"
                                                    className="secondary-btn small-btn"
                                                    onClick={() => setEditing(project)}
                                                >
                                                    Edit
                                                </button>
                                                <button
                                                    type="button"
                                                    className="danger-btn small-btn"
                                                    onClick={() => handleDelete(project)}
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    </div>
                )}

            </section>
        </main>
    )
}

export default Projects
