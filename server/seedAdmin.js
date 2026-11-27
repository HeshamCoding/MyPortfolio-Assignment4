// Creates (or updates) the ADMIN account directly in MongoDB.
// Run from the project root:  npm run seed:admin
// The admin's name, email and password come from your .env file (never hardcode passwords in code).

import mongoose from 'mongoose'
import config from './config/config.js'
import User from './models/user.model.js'

const name = process.env.ADMIN_NAME || 'Admin'
const email = (process.env.ADMIN_EMAIL || '').toLowerCase()
const password = process.env.ADMIN_PASSWORD

if (!email || !password) {
    console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD in your .env file first.')
    process.exit(1)
}

try {
    await mongoose.connect(config.mongoUri, { dbName: 'Portfolio' })

    let admin = await User.findOne({ email })
    if (admin) {
        console.log(`Found existing account ${email} - making it admin and resetting its password.`)
    } else {
        admin = new User({ email })
        console.log(`Creating admin account ${email}.`)
    }

    admin.name = name
    admin.password = password // hashed by the model before saving
    admin.role = 'admin'
    admin.updated = Date.now()
    await admin.save()

    console.log('Admin account is ready. Sign in with ADMIN_EMAIL / ADMIN_PASSWORD.')
} catch (err) {
    console.error('Could not create admin:', err.message)
    process.exitCode = 1
} finally {
    await mongoose.disconnect()
}
