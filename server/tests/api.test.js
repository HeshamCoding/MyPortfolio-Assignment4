// Backend tests: run with  npm test  (from the project root)
// Uses Node's built-in test runner and an in-memory database, so nothing on disk is changed.

import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'

// Test settings must be set BEFORE the app is imported
process.env.DATA_FILE = 'memory'
process.env.JWT_SECRET = 'test-secret'
process.env.ADMIN_EMAIL = 'admin@test.com'
process.env.ADMIN_PASSWORD = 'admin-pass-123'
process.env.ADMIN_NAME = 'Test Admin'

const { initStore } = await import('../db/store.js')
const { ensureAdmin } = await import('../seedAdmin.js')
const { default: app } = await import('../express.js')

let server
let base

before(async () => {
    initStore(null)
    await ensureAdmin()
    server = app.listen(0)
    base = `http://localhost:${server.address().port}`
})

after(() => server.close())

// Small helper: call the API and return { status, body }
async function call(method, path, body, token) {
    const headers = { 'Content-Type': 'application/json' }
    if (token) headers.Authorization = `Bearer ${token}`
    const res = await fetch(base + path, { method, headers, body: body ? JSON.stringify(body) : undefined })
    return { status: res.status, body: await res.json().catch(() => ({})) }
}

async function signin(email, password) {
    const { body } = await call('POST', '/auth/signin', { email, password })
    return body.token
}

const sampleProject = {
    title: 'Sample Project (test data)',
    firstname: 'Test',
    lastname: 'User',
    email: 'test@example.com',
    completion: '2026-12-15',
    description: 'Created by an automated test',
}

test('health check reports the JSON database', async () => {
    const { status, body } = await call('GET', '/api/health')
    assert.equal(status, 200)
    assert.equal(body.status, 'ok')
    assert.equal(body.database, 'in memory')
})

test('sign up creates a "user" (role cannot be chosen) and never returns the password', async () => {
    const { status, body } = await call('POST', '/api/users', {
        name: 'Sample User',
        email: 'User@Test.com',
        password: 'secret123',
        role: 'admin',
    })
    assert.equal(status, 201)
    assert.equal(body.user.role, 'user')
    assert.equal(body.user.email, 'user@test.com')
    assert.equal(body.user.password, undefined)
})

test('sign up is rejected for a duplicate email, bad email or short password', async () => {
    const dup = await call('POST', '/api/users', { name: 'X', email: 'user@test.com', password: 'secret123' })
    assert.equal(dup.status, 400)
    assert.match(dup.body.error, /already exists/)

    const badEmail = await call('POST', '/api/users', { name: 'X', email: 'nope', password: 'secret123' })
    assert.equal(badEmail.status, 400)

    const shortPw = await call('POST', '/api/users', { name: 'X', email: 'x@test.com', password: '123' })
    assert.equal(shortPw.status, 400)
})

test('sign in returns a JWT for correct details and 401 for a wrong password', async () => {
    const good = await call('POST', '/auth/signin', { email: 'user@test.com', password: 'secret123' })
    assert.equal(good.status, 200)
    assert.ok(good.body.token)
    assert.equal(good.body.user.role, 'user')

    const bad = await call('POST', '/auth/signin', { email: 'user@test.com', password: 'wrong' })
    assert.equal(bad.status, 401)
})

test('protected routes need a token (401) and the admin role (403)', async () => {
    const userToken = await signin('user@test.com', 'secret123')

    assert.equal((await call('POST', '/api/projects', sampleProject)).status, 401)
    assert.equal((await call('POST', '/api/projects', sampleProject, 'bad.token.here')).status, 401)
    assert.equal((await call('POST', '/api/projects', sampleProject, userToken)).status, 403)
    assert.equal((await call('GET', '/api/contacts', null, userToken)).status, 403)

    // ...but a user can still view projects
    assert.equal((await call('GET', '/api/projects', null, userToken)).status, 200)
})

test('admin can create, read, update and delete a project', async () => {
    const token = await signin('admin@test.com', 'admin-pass-123')

    const created = await call('POST', '/api/projects', sampleProject, token)
    assert.equal(created.status, 201)
    const id = created.body.project._id
    assert.match(id, /^[a-f0-9]{24}$/)
    assert.equal(created.body.project.completion, '2026-12-15T00:00:00.000Z')

    const read = await call('GET', `/api/projects/${id}`)
    assert.equal(read.body.title, sampleProject.title)

    const updated = await call('PUT', `/api/projects/${id}`, { description: 'Updated' }, token)
    assert.equal(updated.status, 200)
    assert.equal(updated.body.project.description, 'Updated')
    assert.equal(updated.body.project.title, sampleProject.title) // unchanged fields kept

    const removed = await call('DELETE', `/api/projects/${id}`, null, token)
    assert.equal(removed.status, 200)
    assert.equal((await call('GET', `/api/projects/${id}`)).status, 404)
})

test('invalid input, invalid ids and unknown ids are handled', async () => {
    const token = await signin('admin@test.com', 'admin-pass-123')

    const missing = await call('POST', '/api/qualifications', { title: 'Only a title' }, token)
    assert.equal(missing.status, 400)
    assert.match(missing.body.error, /First name is required/)

    const badDate = await call('POST', '/api/projects', { ...sampleProject, completion: 'not-a-date' }, token)
    assert.equal(badDate.status, 400)

    assert.equal((await call('GET', '/api/projects/123')).status, 400)
    assert.equal((await call('GET', '/api/projects/000000000000000000000000')).status, 404)
})

test('anyone can send a contact message; only the admin can read them', async () => {
    const sent = await call('POST', '/api/contacts', {
        firstname: 'Sample',
        lastname: 'Visitor',
        email: 'visitor@test.com',
        message: 'Hello',
    })
    assert.equal(sent.status, 201)

    assert.equal((await call('GET', '/api/contacts')).status, 401)
    const token = await signin('admin@test.com', 'admin-pass-123')
    const list = await call('GET', '/api/contacts', null, token)
    assert.equal(list.status, 200)
    assert.equal(list.body[0].email, 'visitor@test.com')
})

test('a user can edit their own account but not someone else\'s', async () => {
    const userToken = await signin('user@test.com', 'secret123')
    const adminToken = await signin('admin@test.com', 'admin-pass-123')
    const users = (await call('GET', '/api/users', null, adminToken)).body
    const me = users.find((u) => u.email === 'user@test.com')
    const admin = users.find((u) => u.email === 'admin@test.com')

    assert.equal((await call('PUT', `/api/users/${me._id}`, { name: 'New Name' }, userToken)).status, 200)
    assert.equal((await call('PUT', `/api/users/${admin._id}`, { name: 'Hacked' }, userToken)).status, 403)
})
