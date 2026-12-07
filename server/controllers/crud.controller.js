import { isValidId } from '../db/store.js'
import { sendError } from '../db/schema.js'

// Builds the CRUD request handlers for contacts, projects and qualifications.
//   Model    = the model (e.g. Project)
//   key      = name used in responses ("project")
//   label    = name used in messages ("Project")
//   sortList = how GET all orders the records
export function createCrudController({ Model, key, label, pickFields, sortList }) {
    const plural = `${label.toLowerCase()}(s)`

    return {
        // GET /api/<items>
        list(req, res) {
            try {
                res.json(sortList(Model.find()))
            } catch (err) {
                sendError(res, err)
            }
        },

        // POST /api/<items>
        create(req, res) {
            try {
                const record = Model.create(pickFields(req.body))
                res.status(201).json({ message: `${label} created successfully`, [key]: record })
            } catch (err) {
                sendError(res, err)
            }
        },

        // Runs for any route with :<item>Id. Checks the id and loads the record into req.record.
        byID(req, res, next, id) {
            if (!isValidId(id)) {
                return res.status(400).json({ error: `Invalid ${label.toLowerCase()} id` })
            }
            const record = Model.findById(id)
            if (!record) {
                return res.status(404).json({ error: `${label} not found` })
            }
            req.record = record
            next()
        },

        // GET /api/<items>/:id
        read(req, res) {
            res.json(req.record)
        },

        // PUT /api/<items>/:id  (only the fields that are sent are changed)
        update(req, res) {
            try {
                const record = Model.update(req.record._id, pickFields(req.body))
                res.json({ message: `${label} updated successfully`, [key]: record })
            } catch (err) {
                sendError(res, err)
            }
        },

        // DELETE /api/<items>/:id
        remove(req, res) {
            try {
                Model.remove(req.record._id)
                res.json({ message: `${label} deleted successfully`, [key]: req.record })
            } catch (err) {
                sendError(res, err)
            }
        },

        // DELETE /api/<items>
        removeAll(req, res) {
            try {
                const count = Model.removeAll()
                res.json({ message: `${count} ${plural} deleted successfully` })
            } catch (err) {
                sendError(res, err)
            }
        },
    }
}

// Sort helpers
export const newestCreatedFirst = (items) =>
    items.sort((a, b) => new Date(b.created) - new Date(a.created))
export const newestCompletionFirst = (items) =>
    items.sort((a, b) => new Date(b.completion) - new Date(a.completion))
