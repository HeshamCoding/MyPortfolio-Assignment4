import User from '../models/user.model.js'
import { isValidId } from '../db/store.js'
import { sendError } from '../db/schema.js'

// Only these fields can be set from a request body (role/created/updated are handled by the server)
const pickFields = (body = {}) => {
    const { name, email, password } = body
    return { name, email, password }
}

// GET /api/users
const list = (req, res) => {
    try {
        const users = User.find()
            .map(User.toPublic)
            .sort((a, b) => new Date(a.created) - new Date(b.created))
        res.json(users)
    } catch (err) {
        sendError(res, err)
    }
}

// POST /api/users  (sign up)
const create = async (req, res) => {
    try {
        const user = await User.create(pickFields(req.body)) // password is hashed in the model
        res.status(201).json({ message: 'Successfully signed up!', user: User.toPublic(user) })
    } catch (err) {
        sendError(res, err)
    }
}

// Runs automatically for any route with :userId.
// Checks the id is valid, loads the user and stores it in req.profile.
const userByID = (req, res, next, id) => {
    if (!isValidId(id)) {
        return res.status(400).json({ error: 'Invalid user id' })
    }
    const user = User.findById(id)
    if (!user) {
        return res.status(404).json({ error: 'User not found' })
    }
    req.profile = user
    next()
}

// GET /api/users/:userId
const read = (req, res) => {
    res.json(User.toPublic(req.profile))
}

// PUT /api/users/:userId
const update = async (req, res) => {
    try {
        const user = await User.update(req.profile._id, pickFields(req.body))
        res.json({ message: 'User updated successfully', user: User.toPublic(user) })
    } catch (err) {
        sendError(res, err)
    }
}

// DELETE /api/users/:userId
const remove = (req, res) => {
    try {
        User.remove(req.profile._id)
        res.json({ message: 'User deleted successfully', user: User.toPublic(req.profile) })
    } catch (err) {
        sendError(res, err)
    }
}

// DELETE /api/users
const removeAll = (req, res) => {
    try {
        const count = User.removeAll()
        res.json({ message: `${count} user(s) deleted successfully` })
    } catch (err) {
        sendError(res, err)
    }
}

export default { list, create, userByID, read, update, remove, removeAll }
