import config from './server/config/config.js'
import { initStore, describeStore } from './server/db/store.js'
import { ensureAdmin } from './server/seedAdmin.js'
import app from './server/express.js'

// Load the demo database (JSON file instead of MongoDB, as approved for Assignment 4)
initStore(config.dataFile)
console.log(`Database ready (${describeStore()}).`)

// Create/refresh the admin account from .env, then start listening
await ensureAdmin()

app.listen(config.port, () => {
    console.info(`Server started on port ${config.port}.`)
})
