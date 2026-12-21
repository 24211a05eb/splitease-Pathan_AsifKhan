import 'dotenv/config'
import app from './app.js'
import connectDB from './config/db.js'

const port = process.env.PORT || 5000

try {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'change_me') {
    throw new Error('Set a private JWT_SECRET in server/.env.')
  }
  await connectDB()
  app.listen(port, () => {
    console.log(`SplitEasy API listening on port ${port}`)
  })
} catch (error) {
  console.error('Unable to start the SplitEasy API:', error.message)
  process.exitCode = 1
}
