// Makes sure the ADMIN account exists, using ADMIN_NAME / ADMIN_EMAIL / ADMIN_PASSWORD from .env.
// This runs automatically every time the server starts (see server.js),
// so the admin can always sign in, even on a fresh deployment.
// You can also run it by itself:  npm run seed:admin

import { fileURLToPath } from 'url'
import config from './config/config.js'
import { initStore } from './db/store.js'
import User from './models/user.model.js'

export async function ensureAdmin() {
    const { name, email, password } = config.admin
    if (!email || !password) {
        console.warn('ADMIN_EMAIL / ADMIN_PASSWORD not set, so no admin account was created.')
        return null
    }

    const existing = User.findByEmail(email)
    const admin = existing
        ? await User.update(existing._id, { name, password, role: 'admin' })
        : await User.create({ name, email, password }, 'admin')

    console.log(`Admin account ready: ${admin.email}`)
    return admin
}

// When run directly with "node server/seedAdmin.js"
if (process.argv[1] === fileURLToPath(import.meta.url)) {
    initStore(config.dataFile)
    ensureAdmin().catch((err) => {
        console.error('Could not create admin:', err.message)
        process.exitCode = 1
    })
}
