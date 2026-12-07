import express from 'express'
import cookieParser from 'cookie-parser'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import path from 'path'
import { fileURLToPath } from 'url'
import { describeStore } from './db/store.js'

import contactRoutes from './routes/contact.routes.js'
import projectRoutes from './routes/project.routes.js'
import qualificationRoutes from './routes/qualification.routes.js'
import userRoutes from './routes/user.routes.js'
import authRoutes from './routes/auth.routes.js'

const app = express()

// Middleware: read JSON bodies, form bodies and cookies; add security headers; allow the React app
app.set('trust proxy', 1) // Render runs the app behind a proxy (needed for secure cookies)
app.use(compression()) // gzip responses so pages and API data download faster
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser())
app.use(helmet())
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', credentials: true }))

// Welcome message at /api (and at / during development, where React runs separately on 5173)
const welcome = (req, res) => {
    res.json({ message: 'Welcome to My Portfolio application.' })
}
app.get('/api', welcome)
if (process.env.NODE_ENV !== 'production') app.get('/', welcome)

// Health check used by the hosting service to know the app is up
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', database: describeStore() })
})

// API routes
app.use('/', contactRoutes)
app.use('/', projectRoutes)
app.use('/', qualificationRoutes)
app.use('/', userRoutes)
app.use('/', authRoutes)

// Production: serve the built React app (client/dist)
const clientDist = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'client', 'dist')
if (process.env.NODE_ENV === 'production') {
    // Files in /assets have a content hash in their name, so browsers can cache them for a year.
    // index.html is never cached, so a new deploy shows up right away.
    app.use(
        '/assets',
        express.static(path.join(clientDist, 'assets'), { immutable: true, maxAge: '1y' }),
    )
    app.use(express.static(clientDist, { maxAge: '1h', index: false }))
    app.get('/{*splat}', (req, res, next) => {
        // API URLs and missing files (e.g. /logo.png) should 404, not return the React page
        if (req.path.startsWith('/api') || req.path.startsWith('/auth') || path.extname(req.path)) {
            return next()
        }
        res.set('Cache-Control', 'no-cache')
        res.sendFile(path.join(clientDist, 'index.html'))
    })
}

// Unknown URL -> 404
app.use((req, res) => {
    res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` })
})

// Error handler (runs when something above throws or calls next(err))
app.use((err, req, res, next) => {
    // Missing, invalid or expired JWT (thrown by express-jwt)
    if (err.name === 'UnauthorizedError') {
        return res.status(401).json({ error: 'Unauthorized: please sign in.' })
    }
    // Request body is not valid JSON
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'Request body must be valid JSON.' })
    }
    console.error(err)
    res.status(500).json({ error: 'Something went wrong on the server.' })
})

export default app
