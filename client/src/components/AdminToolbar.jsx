// Buttons shown above a list for the admin only: "Add" and "Delete All"
function AdminToolbar({ label, count, onAdd, onDeleteAll }) {
    return (
        <div className="admin-toolbar">
            <span className="admin-toolbar-note">
                <span className="role-badge admin">admin</span>
                You can add, edit and delete {label}.
            </span>
            <div className="admin-toolbar-buttons">
                {count > 0 && (
                    <button type="button" className="danger-btn small-btn" onClick={onDeleteAll}>
                        Delete All
                    </button>
                )}
                <button type="button" className="primary-btn small-btn" onClick={onAdd}>
                    + Add
                </button>
            </div>
        </div>
    )
}

export default AdminToolbar
