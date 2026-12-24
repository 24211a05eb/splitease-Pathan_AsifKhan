import { calculateSettlements } from '../utils/settlements.js'
import { Router } from 'express'
import mongoose from 'mongoose'
import Group from '../models/Group.js'
import { serializeExpense } from '../utils/expenses.js'

const router = Router()
const summary = ({ id, name, members }) => ({ id, name, members })

router.get('/', async (req, res) => {
  const groups = await Group.find({ owner: req.user.id }).select('-expenses').sort({ _id: -1 })
  res.json(groups.map(summary))
})

router.post('/', async (req, res) => {
  const { name, members } = req.body ?? {}
  if (typeof name !== 'string' || !Array.isArray(members) ||
      members.some(member => typeof member !== 'string' || !member.trim())) {
    return res.status(400).json({ error: 'Enter a group name and 2 to 6 member names.' })
  }
  const group = await Group.create({ owner: req.user.id, name, members })
  res.status(201).json(summary(group))
})

router.param('id', async (req, res, next, id) => {
  if (mongoose.isObjectIdOrHexString(id)) {
    req.group = await Group.findOne({ _id: id, owner: req.user.id })
  }
  if (!req.group) return res.status(404).json({ error: 'Group not found.' })
  next()
})

router.delete('/:id', async (req, res) => {
  await Group.deleteOne({ _id: req.group.id, owner: req.user.id })
  res.json({ id: req.group.id })
})

router.post('/:id/members', async (req, res) => {
  const name = req.body?.name
  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ error: 'Enter a member name.' })
  }
  req.group.members.push(name.trim())
  await req.group.save()
  res.json(summary(req.group))
})

router.delete('/:id/members/:name', async (req, res) => {
  const { group, params: { name } } = req
  if (!group.members.includes(name)) return res.status(404).json({ error: 'Member not found.' })
  group.members.pull(name)
  group.expenses = group.expenses.filter(expense => expense.paidBy !== name)
  await group.save()
  res.json(summary(group))
})

router.get('/:id/settlements', (req, res) => {
  res.json(calculateSettlements(req.group.members, req.group.expenses))
})

router.get('/:id/expenses', (req, res) => {
  res.json(req.group.expenses.map(serializeExpense).sort((a, b) => b.date.localeCompare(a.date)))
})

router.param('expenseId', (req, res, next, id) => {
  req.expense = req.group.expenses.id(id)
  if (!req.expense) return res.status(404).json({ error: 'Expense not found.' })
  next()
})

async function saveExpense(req, res) {
  const { group, expense } = req
  const {
    description = expense?.description, amount = expense?.amount,
    paidBy = expense?.paidBy, date,
  } = req.body ?? {}
  if (!['description', 'amount', 'paidBy', 'date'].some(key => Object.hasOwn(req.body ?? {}, key)) ||
      typeof description !== 'string' || !description.trim() ||
      !['string', 'number'].includes(typeof amount) || !Number.isFinite(+amount) || +amount <= 0 ||
      (date !== undefined && (typeof date !== 'string' || !Number.isFinite(Date.parse(date))))) {
    return res.status(400).json({ error: 'Enter a description, positive amount and valid date.' })
  }
  if (typeof paidBy !== 'string' || !group.members.includes(paidBy)) {
    return res.status(400).json({ error: 'Choose a payer from this group.' })
  }
  const details = { description, amount: +amount, paidBy }
  if (date !== undefined) details.date = new Date(date)
  if (expense) expense.set(details)
  else group.expenses.push(details)
  await group.save()
  res.status(expense ? 200 : 201).json(serializeExpense(expense ?? group.expenses.at(-1)))
}

router.post('/:id/expenses', saveExpense)
router.put('/:id/expenses/:expenseId', saveExpense)
router.delete('/:id/expenses/:expenseId', async (req, res) => {
  req.expense.deleteOne()
  await req.group.save()
  res.json({ id: req.params.expenseId })
})

export default router
