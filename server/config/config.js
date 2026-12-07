import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'

// Load .env from the project root, no matter which folder the server is started from.
// (Needed because "npm run dev" in client/ starts the server from inside client/.)
const __dirname = path.dirname(fileURLToPath(import.meta.url))
dotenv.config({ path: path.join(__dirname, '..', '..', '.env'), quiet: true })

// Where the demo database (a JSON file) is saved.
// DATA_FILE=memory keeps everything in memory only (used by automated tests).
const dataFile =
    process.env.DATA_FILE === 'memory'
        ? null
        : process.env.DATA_FILE || path.join(__dirname, '..', 'data', 'portfolio.json')

const config = {
    env: process.env.NODE_ENV || 'development',
    port: process.env.PORT || 3000,
    jwtSecret: process.env.JWT_SECRET,
    dataFile,
    admin: {
        name: process.env.ADMIN_NAME || 'Admin',
        email: (process.env.ADMIN_EMAIL || '').toLowerCase(),
        password: process.env.ADMIN_PASSWORD || '',
    },
}

// Stop early with a clear message if a required setting is missing
if (!config.jwtSecret) {
    console.error('Missing JWT_SECRET. Create a .env file (see .env.example).')
    process.exit(1)
}

export default config
