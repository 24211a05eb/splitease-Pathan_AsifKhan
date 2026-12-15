import { Router } from 'express'
import mongoose from 'mongoose'
import Expense from '../models/Expense.js'
import { sendApiError } from '../utils/errors.js'
import { findPersonByName } from '../utils/people.js'
import { serializeExpense } from '../utils/expenses.js'

const router = Router()
const editableFields = ['description', 'amount', 'paidBy', 'date']

function isValidAmount(value) {
  if (
    typeof value !== 'number' &&
    (typeof value !== 'string' || value.trim() === '')
  ) {
    return false
  }
  const amount = Number(value)
  return Number.isFinite(amount) && amount > 0
}

function parseDate(value) {
  if (typeof value !== 'string' || !value.trim()) return null
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

router.get('/', async (req, res) => {
  try {
    const expenses = await Expense.find().sort({ date: -1, _id: -1 })
    return res.json(expenses.map(serializeExpense))
  } catch (error) {
    return sendApiError(res, error)
  }
})

router.post('/', async (req, res) => {
  const description =
    typeof req.body?.description === 'string' ? req.body.description.trim() : ''
  const { amount, paidBy, date: rawDate } = req.body || {}

  if (!description) {
    return res.status(400).json({ error: 'Description is required.' })
  }
  if (!isValidAmount(amount)) {
    return res.status(400).json({ error: 'Amount must be greater than zero.' })
  }
  if (typeof paidBy !== 'string' || !paidBy.trim()) {
    return res.status(400).json({ error: 'A payer is required.' })
  }

  const date = rawDate === undefined ? undefined : parseDate(rawDate)
  if (rawDate !== undefined && !date) {
    return res.status(400).json({ error: 'Date must be a valid date.' })
  }

  try {
    const person = await findPersonByName(paidBy.trim())
    if (!person) {
      return res.status(400).json({ error: 'The selected person does not exist.' })
    }

    const expense = await Expense.create({
      description,
      amount: Number(amount),
      paidBy: person.name,
      ...(date ? { date } : {}),
    })
    return res.status(201).json(serializeExpense(expense))
  } catch (error) {
    return sendApiError(res, error)
  }
})

router.put('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Expense ID is invalid.' })
  }

  const body = req.body || {}
  if (!editableFields.some((field) => Object.hasOwn(body, field))) {
    return res.status(400).json({ error: 'Provide at least one expense field to update.' })
  }

  try {
    const expense = await Expense.findById(req.params.id)
    if (!expense) {
      return res.status(404).json({ error: 'Expense was not found.' })
    }

    if (Object.hasOwn(body, 'description')) {
      const description =
        typeof body.description === 'string' ? body.description.trim() : ''
      if (!description) {
        return res.status(400).json({ error: 'Description is required.' })
      }
      expense.description = description
    }

    if (Object.hasOwn(body, 'amount')) {
      if (!isValidAmount(body.amount)) {
        return res.status(400).json({ error: 'Amount must be greater than zero.' })
      }
      expense.amount = Number(body.amount)
    }

    if (Object.hasOwn(body, 'paidBy')) {
      if (typeof body.paidBy !== 'string' || !body.paidBy.trim()) {
        return res.status(400).json({ error: 'A payer is required.' })
      }
      const person = await findPersonByName(body.paidBy.trim())
      if (!person) {
        return res.status(400).json({ error: 'The selected person does not exist.' })
      }
      expense.paidBy = person.name
    }

    if (Object.hasOwn(body, 'date')) {
      const date = parseDate(body.date)
      if (!date) {
        return res.status(400).json({ error: 'Date must be a valid date.' })
      }
      expense.date = date
    }

    await expense.save()
    return res.json(serializeExpense(expense))
  } catch (error) {
    return sendApiError(res, error)
  }
})

router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Expense ID is invalid.' })
  }

  try {
    const expense = await Expense.findByIdAndDelete(req.params.id)
    if (!expense) {
      return res.status(404).json({ error: 'Expense was not found.' })
    }

    return res.json({ message: 'Expense deleted.' })
  } catch (error) {
    return sendApiError(res, error)
  }
})

export default router
