import cors from 'cors'
import express from 'express'
import rateLimit from 'express-rate-limit'
import helmet from 'helmet'

const MAX_NAME_LENGTH = 100
const MAX_EMAIL_LENGTH = 254
const MAX_MESSAGE_LENGTH = 5000

function validateContact(body) {
  const { name, email, message } = body ?? {}
  if (
    typeof name !== 'string'
    || typeof email !== 'string'
    || typeof message !== 'string'
  ) {
    return { error: 'Name, email, and message are required.' }
  }

  const normalized = {
    name: name.trim(),
    email: email.trim(),
    message: message.trim(),
  }
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized.email)

  if (
    normalized.name.length < 1
    || normalized.name.length > MAX_NAME_LENGTH
    || normalized.email.length > MAX_EMAIL_LENGTH
    || !validEmail
    || normalized.message.length < 1
    || normalized.message.length > MAX_MESSAGE_LENGTH
  ) {
    return { error: 'Please check the form fields and try again.' }
  }

  return { data: normalized }
}

export function createApp({ supabase, clientOrigin = process.env.CLIENT_ORIGIN } = {}) {
  if (!supabase) {
    throw new Error('A Supabase client is required to create the API.')
  }

  const app = express()
  app.use(helmet())
  app.use(cors({
    origin: (origin, callback) => {
      callback(null, !origin || origin === clientOrigin)
    },
  }))
  app.use(express.json({ limit: '10kb' }))
  app.use((request, _response, next) => {
    if (request.url.startsWith('/api/')) {
      request.url = request.url.slice(4)
    }
    next()
  })

  app.get('/health', (_request, response) => {
    response.json({ status: 'ok' })
  })

  app.post('/contact', rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
  }), async (request, response) => {
    const validation = validateContact(request.body)
    if (validation.error) {
      return response.status(400).json({ error: validation.error })
    }

    const { error } = await supabase
      .from('contact_messages')
      .insert(validation.data)

    if (error) {
      console.error('Contact submission storage failed:', error.code ?? 'unknown')
      return response.status(503).json({ error: 'We could not save your message. Please try again later.' })
    }

    return response.status(201).json({ message: 'Your message was sent.' })
  })

  app.use((error, _request, response, _next) => {
    if (error instanceof SyntaxError && 'body' in error) {
      return response.status(400).json({ error: 'The request body must be valid JSON.' })
    }
    if (error?.type === 'entity.too.large') {
      return response.status(413).json({ error: 'The request is too large.' })
    }

    console.error('API request failed:', error)
    return response.status(500).json({ error: 'The service encountered an error.' })
  })

  return app
}

export { validateContact }
