import cors from 'cors'
import express from 'express'
import authRouter, { authenticate } from './routes/auth.js'
import groupsRouter from './routes/groups.js'

const app = express()

const client = process.env.CLIENT_URL || 'http://localhost:5173'
app.use(cors({ origin: [client.replace(/\/$/, '')] }))
app.get('/api/health', (req, res) => res.json({ status: 'ok' }))
app.use(express.json())
app.use('/api/auth', authRouter)
app.use('/api/groups', authenticate, groupsRouter)

app.use((req, res) => {
  res.status(404).json({ error: 'API route was not found.' })
})

app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Request body must contain valid JSON.' })
  }

  if (res.headersSent) {
    return next(error)
  }

  if (error.name === 'ValidationError') {
    return res.status(400).json({ error: Object.values(error.errors)[0].message })
  }
  if (error.name === 'VersionError' || error.name === 'DocumentNotFoundError') {
    return res.status(409).json({ error: 'Group changed. Reopen it and try again.' })
  }
  console.error('Unhandled API error:', error)
  return res.status(500).json({ error: 'The request could not be completed.' })
})

export default app
