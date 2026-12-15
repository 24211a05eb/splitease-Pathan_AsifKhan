import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import app from '../src/app.js'

let server
let baseUrl

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, resolve)
  })
  baseUrl = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()))
  })
})

async function sendJson(path, method, body) {
  return fetch(`${baseUrl}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

test('rejects a person without a name', async () => {
  const response = await sendJson('/api/people', 'POST', {})
  assert.equal(response.status, 400)
  assert.deepEqual(await response.json(), { error: 'Name is required.' })
})

test('rejects an expense without a description', async () => {
  const response = await sendJson('/api/expenses', 'POST', {
    amount: 10,
    paidBy: 'Aman',
  })
  assert.equal(response.status, 400)
  assert.deepEqual(await response.json(), { error: 'Description is required.' })
})

test('rejects non-positive expense amounts', async () => {
  const response = await sendJson('/api/expenses', 'POST', {
    description: 'Dinner',
    amount: 0,
    paidBy: 'Aman',
  })
  assert.equal(response.status, 400)
  assert.deepEqual(await response.json(), {
    error: 'Amount must be greater than zero.',
  })
})

test('rejects a non-numeric expense amount', async () => {
  const response = await sendJson('/api/expenses', 'POST', {
    description: 'Dinner',
    amount: 'not a number',
    paidBy: 'Aman',
  })
  assert.equal(response.status, 400)
  assert.deepEqual(await response.json(), {
    error: 'Amount must be greater than zero.',
  })
})

test('rejects malformed IDs before looking up records', async () => {
  const personResponse = await fetch(`${baseUrl}/api/people/not-an-id`, {
    method: 'DELETE',
  })
  const updateResponse = await sendJson(
    '/api/expenses/not-an-id',
    'PUT',
    { description: 'Updated dinner' },
  )
  const deleteResponse = await fetch(`${baseUrl}/api/expenses/not-an-id`, {
    method: 'DELETE',
  })

  assert.equal(personResponse.status, 400)
  assert.equal(updateResponse.status, 400)
  assert.equal(deleteResponse.status, 400)
})

test('returns JSON errors for malformed JSON', async () => {
  const response = await fetch(`${baseUrl}/api/people`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{',
  })

  assert.equal(response.status, 400)
  assert.deepEqual(await response.json(), {
    error: 'Request body must contain valid JSON.',
  })
})
