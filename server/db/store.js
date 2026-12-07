// A very small JSON "database" used instead of MongoDB (approved for Assignment 4).
//
// All data is kept in memory as { contacts: [], projects: [], qualifications: [], users: [] }
// and saved to one JSON file after every change, so it survives a server restart.
// Records get a 24-character hex "_id", just like MongoDB ObjectIds, so the React app is unchanged.

import fs from 'fs'
import path from 'path'
import crypto from 'crypto'

const COLLECTIONS = ['contacts', 'projects', 'qualifications', 'users']

let data = emptyData()
let filePath = null // null = memory only (nothing written to disk)

function emptyData() {
    return Object.fromEntries(COLLECTIONS.map((name) => [name, []]))
}

// Copy a record so callers can't change the stored data by accident
const copy = (value) => (value === undefined ? undefined : structuredClone(value))

// Load the JSON file (or start empty). Call once when the server starts.
export function initStore(file) {
    filePath = file || null
    data = emptyData()
    if (filePath && fs.existsSync(filePath)) {
        try {
            const saved = JSON.parse(fs.readFileSync(filePath, 'utf8'))
            for (const name of COLLECTIONS) {
                if (Array.isArray(saved[name])) data[name] = saved[name]
            }
        } catch (err) {
            console.error(`Could not read ${filePath} (${err.message}). Starting with an empty database.`)
        }
    }
}

// Write all data to the JSON file (write to a temp file first so a crash can't corrupt it)
function save() {
    if (!filePath) return
    fs.mkdirSync(path.dirname(filePath), { recursive: true })
    const temp = `${filePath}.tmp`
    fs.writeFileSync(temp, JSON.stringify(data, null, 2))
    fs.renameSync(temp, filePath)
}

export function describeStore() {
    return filePath ? `JSON file (${path.basename(filePath)})` : 'in memory'
}

// New id in the same format as a MongoDB ObjectId
export const newId = () => crypto.randomBytes(12).toString('hex')
export const isValidId = (id) => typeof id === 'string' && /^[a-f0-9]{24}$/i.test(id)

// Basic operations for one collection, e.g. collection('projects')
export function collection(name) {
    if (!COLLECTIONS.includes(name)) throw new Error(`Unknown collection: ${name}`)
    const items = () => data[name]

    return {
        all: () => copy(items()),
        findById: (id) => copy(items().find((item) => item._id === id)),
        findOne: (test) => copy(items().find(test)),

        insert(record) {
            const saved = { _id: newId(), ...record }
            items().push(saved)
            save()
            return copy(saved)
        },

        update(id, record) {
            const index = items().findIndex((item) => item._id === id)
            if (index === -1) return undefined
            items()[index] = { ...record, _id: id }
            save()
            return copy(items()[index])
        },

        remove(id) {
            const index = items().findIndex((item) => item._id === id)
            if (index === -1) return undefined
            const [removed] = items().splice(index, 1)
            save()
            return copy(removed)
        },

        clear() {
            const count = items().length
            data[name] = []
            save()
            return count
        },
    }
}
