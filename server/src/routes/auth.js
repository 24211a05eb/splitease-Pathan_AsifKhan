import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const router = Router()
const profile = ({ id, name, email }) => ({ id, name, email })

function session(user) {
  const token = jwt.sign({ sub: user.id }, process.env.JWT_SECRET, { expiresIn: '7d' })
  return { token, user: profile(user) }
}

export async function authenticate(req, res, next) {
  const token = req.get('Authorization')?.match(/^Bearer (\S+)$/i)?.[1]
  try {
    const { sub } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] })
    if (/^[a-f\d]{24}$/i.test(sub)) req.user = await User.findById(sub)
  } catch (error) {
    if (!(error instanceof jwt.JsonWebTokenError)) throw error
  }
  if (!req.user) return res.status(401).json({ error: 'Please log in again.' })
  next()
}

router.get('/me', authenticate, (req, res) => res.json(profile(req.user)))

router.post(['/register', '/login'], (req, res, next) => {
  const { email, password } = req.body ?? {}
  if (typeof email !== 'string' || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim()) ||
      typeof password !== 'string' || !password.trim() || Buffer.byteLength(password) > 72) {
    return res.status(400).json({ error: 'Enter a valid email and a password of up to 72 bytes.' })
  }
  req.body.email = email.trim().toLowerCase()
  next()
})

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 80) {
    return res.status(400).json({ error: 'Enter a name of up to 80 characters.' })
  }
  try {
    const user = await User.create({ name, email, passwordHash: await bcrypt.hash(password, 12) })
    res.status(201).json(session(user))
  } catch (error) {
    if (error.code !== 11000) throw error
    res.status(400).json({ error: 'This email is already registered. Try logging in.' })
  }
})

router.post('/login', async (req, res) => {
  const { email, password } = req.body
  const user = await User.findOne({ email }).select('+passwordHash')
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ error: 'Incorrect email or password.' })
  }
  res.json(session(user))
})

export default router
