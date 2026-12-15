import cors from 'cors'
import express from 'express'
import expensesRouter from './routes/expenses.js'
import peopleRouter from './routes/people.js'

const app = express()

app.use(cors())
app.use(express.json())
app.use('/api/people', peopleRouter)
app.use('/api/expenses', expensesRouter)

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

  console.error('Unhandled API error:', error)
  return res.status(500).json({ error: 'The request could not be completed.' })
})

export default app
