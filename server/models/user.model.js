import bcrypt from 'bcryptjs'
import { collection } from '../db/store.js'
import { applySchema, emailRule, ValidationError } from '../db/schema.js'

// "users" collection
const UserSchema = {
    name: { trim: true, required: 'Name is required' },
    email: { trim: true, lowercase: true, match: emailRule, required: 'Email is required' },
    // Stores the HASHED password, never the plain text
    password: { required: 'Password is required' },
    // "user" can only view; "admin" can create, update and delete.
    // Sign-up always creates "user". The admin is created from .env when the server starts.
    role: { enum: ['user', 'admin'], default: 'user' },
    created: { type: 'date', default: () => new Date() },
    updated: { type: 'date', default: () => new Date() },
}

const users = collection('users')

// Check a new plain-text password, then hash it with bcrypt
async function hashPassword(plain) {
    if (typeof plain !== 'string' || plain.length < 6) {
        throw new ValidationError('Password must be at least 6 characters')
    }
    return bcrypt.hash(plain, 10)
}

function checkEmailIsFree(email, ownId) {
    const taken = users.findOne((u) => u.email === String(email).trim().toLowerCase() && u._id !== ownId)
    if (taken) throw new ValidationError('email already exists')
}

const User = {
    find: () => users.all(),
    findById: (id) => users.findById(id),
    findByEmail: (email) => users.findOne((u) => u.email === String(email || '').trim().toLowerCase()),

    // role is only set by the server (seeding the admin), never from a sign-up form
    async create({ name, email, password }, role = 'user') {
        if (password === undefined || password === '') throw new ValidationError('Password is required')
        const record = applySchema(UserSchema, { name, email, password: 'placeholder', role })
        checkEmailIsFree(record.email)
        record.password = await hashPassword(password)
        return users.insert(record)
    },

    async update(id, { name, email, password, role }) {
        const existing = users.findById(id)
        if (!existing) return undefined
        const record = applySchema(UserSchema, { name, email, role, updated: new Date() }, existing)
        checkEmailIsFree(record.email, id)
        if (password !== undefined) record.password = await hashPassword(password)
        return users.update(id, record)
    },

    remove: (id) => users.remove(id),
    removeAll: () => users.clear(),

    // Compare a plain-text password with the stored hash (used at sign-in)
    authenticate: (user, plain) => bcrypt.compare(String(plain), user.password),

    // What the API sends back: never the password hash
    toPublic(user) {
        if (!user) return user
        const safe = { ...user }
        delete safe.password
        return safe
    },
}

export default User
