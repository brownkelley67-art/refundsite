import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { createApp } from './app.js'

let server
let apiUrl
const savedMessages = []
let insertError = null

const supabase = {
  from(table) {
    assert.equal(table, 'contact_messages')
    return {
      insert(message) {
        savedMessages.push(message)
        return Promise.resolve({ error: insertError })
      },
    }
  },
}

before(async () => {
  server = createApp({ supabase, clientOrigin: 'http://localhost:5173' })
    .listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  apiUrl = `http://127.0.0.1:${server.address().port}`
})

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve())
  })
})

test('health endpoint responds with status', async () => {
  const response = await fetch(`${apiUrl}/api/health`)
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { status: 'ok' })
})

test('contact endpoint validates and stores a normalized message', async () => {
  const response = await fetch(`${apiUrl}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: '  Test User ',
      email: ' test@example.com ',
      message: '  Please contact me. ',
    }),
  })

  assert.equal(response.status, 201)
  assert.deepEqual(savedMessages.at(-1), {
    name: 'Test User',
    email: 'test@example.com',
    message: 'Please contact me.',
  })
})

test('contact endpoint rejects invalid email without saving', async () => {
  const messageCount = savedMessages.length
  const response = await fetch(`${apiUrl}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test User',
      email: 'not-an-email',
      message: 'Please contact me.',
    }),
  })

  assert.equal(response.status, 400)
  assert.equal(savedMessages.length, messageCount)
})

test('contact endpoint reports database failures', async () => {
  insertError = { message: 'database unavailable' }
  const response = await fetch(`${apiUrl}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test User',
      email: 'test@example.com',
      message: 'Please contact me.',
    }),
  })
  insertError = null

  assert.equal(response.status, 503)
  assert.deepEqual(await response.json(), {
    error: 'We could not save your message. Please try again later.',
  })
})
