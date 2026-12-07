// Tests for the JSON file database (server/db/store.js)

import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { initStore, collection, isValidId } from '../db/store.js'

test('records are saved to the JSON file and still there after a restart', () => {
    const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'portfolio-')), 'db.json')

    initStore(file)
    const saved = collection('projects').insert({ title: 'Saved project' })
    assert.ok(isValidId(saved._id))
    assert.ok(fs.existsSync(file))

    // "Restart": load the same file again
    initStore(file)
    assert.equal(collection('projects').findById(saved._id).title, 'Saved project')
})

test('update, remove and clear work', () => {
    initStore(null)
    const items = collection('contacts')
    const a = items.insert({ firstname: 'A' })
    items.insert({ firstname: 'B' })

    assert.equal(items.update(a._id, { firstname: 'A2' }).firstname, 'A2')
    assert.equal(items.remove(a._id).firstname, 'A2')
    assert.equal(items.findById(a._id), undefined)
    assert.equal(items.clear(), 1)
    assert.deepEqual(items.all(), [])
})

test('returned records are copies (changing them does not change the database)', () => {
    initStore(null)
    const items = collection('users')
    const user = items.insert({ name: 'Original' })
    user.name = 'Changed outside'
    assert.equal(items.findById(user._id).name, 'Original')
})

test('ids look like MongoDB ObjectIds', () => {
    assert.ok(isValidId('0123456789abcdef01234567'))
    assert.ok(!isValidId('123'))
    assert.ok(!isValidId('../../etc/passwd'))
})
