import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { test } from 'node:test'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import app from '../src/app.js'
import User from '../src/models/User.js'

test('private groups and expense lifecycle across two accounts', async t => {
  process.env.JWT_SECRET = randomUUID()
  await mongoose.connect('mongodb://127.0.0.1:27017/spliteasy_test_' + randomUUID())
  const server = app.listen(0, '127.0.0.1')
  t.after(async () => {
    server.close()
    await mongoose.connection.dropDatabase()
    await mongoose.disconnect()
  })
  await User.init()
  async function request(status, token, path, method = 'GET', body) {
    const response = await fetch('http://127.0.0.1:' + server.address().port + '/api' + path, {
      method, body: JSON.stringify(body),
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    })
    const data = await response.json()
    assert.equal(response.status, status, method + ' ' + path + ' ' + (data.error ?? ''))
    assert.doesNotMatch(JSON.stringify(data), /passwordHash|private-test-password|\$2[aby]\$/)
    return data
  }

  await request(401, null, '/groups')
  await request(401, 'invalid', '/auth/me')
  const details = { name: 'Ana', email: 'Ana@example.org', password: 'private-test-password' }
  const { user, token: a } = await request(201, null, '/auth/register', 'POST', details)
  assert.equal(user.email, 'ana@example.org')
  assert.deepEqual(await request(200, a, '/auth/me'), user)
  const stored = await User.collection.findOne({ email: user.email })
  assert.ok(await bcrypt.compare(details.password, stored.passwordHash))
  assert.equal(stored.password, undefined)
  const claims = jwt.verify(a, process.env.JWT_SECRET)
  assert.equal(claims.exp - claims.iat, 604800)
  await request(401, jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: -1 }), '/groups')
  await request(400, null, '/auth/register', 'POST', { ...details, email: user.email })
  await request(401, null, '/auth/login', 'POST', { ...details, password: 'wrong' })
  assert.deepEqual((await request(200, null, '/auth/login', 'POST', details)).user, user)
  const { token: b } = await request(201, null, '/auth/register', 'POST',
    { ...details, name: 'Bo', email: 'bo@example.org' })
  const group = { name: 'Trip', members: ['Ana', 'Bo'] }
  for (const members of [['A'], ['A', ' a '], [...'ABCDEFG']]) {
    await request(400, a, '/groups', 'POST', { ...group, members })
  }
  const first = await request(201, a, '/groups', 'POST', group)
  const second = await request(201, b, '/groups', 'POST', group)
  assert.deepEqual(await request(200, a, '/groups'), [first])
  assert.deepEqual(await request(200, b, '/groups'), [second])
  const path = '/groups/' + first.id
  const list = path + '/expenses'
  const item = { description: 'Taxi', amount: 120, paidBy: 'Ana' }
  await request(400, a, list, 'POST', { ...item, paidBy: 'Lee' })
  await request(400, a, list, 'POST', { ...item, amount: -5 })
  const expense = await request(201, a, list, 'POST', item)
  const settlements = path + '/settlements'
  await request(401, null, settlements)
  await request(404, b, settlements)
  const result = await request(200, a, settlements)
  assert.deepEqual(result.payments, [{ from: 'Bo', to: 'Ana', amount: 60 }])
  for (const origin of ['http://localhost:5173', 'https://other.example']) {
    const health = await fetch('http://127.0.0.1:' + server.address().port + '/api/health', {
      headers: { origin },
    })
    assert.equal(health.status, 200)
    assert.equal(health.headers.get('access-control-allow-origin'),
      origin === 'http://localhost:5173' ? origin : null)
  }
  const url = list + '/' + expense.id
  for (const [route, method] of [[path, 'DELETE'], [list, 'GET'], [list, 'POST'],
    [url, 'PUT'], [url, 'DELETE'], [path + '/members', 'POST']]) {
    await request(404, b, route, method, method === 'GET' ? undefined : item)
    await request(401, null, route, method)
  }
  assert.deepEqual(await request(200, a, list), [expense])
  await request(400, a, url, 'PUT', { paidBy: 'Lee' })
  await request(200, a, path + '/members', 'POST', { name: 'Lee' })
  assert.equal((await request(200, a, url, 'PUT', { paidBy: 'Lee' })).paidBy, 'Lee')
  await request(200, a, path + '/members/Lee', 'DELETE')
  assert.deepEqual(await request(200, a, list), [])
  await request(400, a, path + '/members/Ana', 'DELETE')
  const next = await request(201, a, list, 'POST', item)
  await request(200, a, list + '/' + next.id, 'DELETE')
  assert.deepEqual(await request(200, a, list), [])
  await request(201, a, list, 'POST', item)
  await request(200, a, path, 'DELETE')
  await request(404, a, list)
  assert.deepEqual(await request(200, b, '/groups'), [second])
})
