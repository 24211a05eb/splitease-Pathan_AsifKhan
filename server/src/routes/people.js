import { Router } from 'express'
import mongoose from 'mongoose'
import Expense from '../models/Expense.js'
import Person from '../models/Person.js'
import { sendApiError } from '../utils/errors.js'
import {
  findPersonByName,
  PERSON_NAME_COLLATION,
  serializePerson,
} from '../utils/people.js'

const router = Router()

router.get('/', async (req, res) => {
  try {
    const people = await Person.find().sort({ _id: 1 })
    return res.json(people.map(serializePerson))
  } catch (error) {
    return sendApiError(res, error)
  }
})

router.post('/', async (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : ''
  if (!name) {
    return res.status(400).json({ error: 'Name is required.' })
  }

  try {
    if (await findPersonByName(name)) {
      return res.status(400).json({ error: 'A person with this name already exists.' })
    }

    const person = await Person.create({ name })
    return res.status(201).json(serializePerson(person))
  } catch (error) {
    return sendApiError(res, error)
  }
})

router.delete('/:id', async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: 'Person ID is invalid.' })
  }

  try {
    const person = await Person.findById(req.params.id)
    if (!person) {
      return res.status(404).json({ error: 'Person was not found.' })
    }

    await Expense.deleteMany({
      paidBy: person.name,
    }).collation(PERSON_NAME_COLLATION)
    await person.deleteOne()

    return res.json({ message: 'Person and related expenses deleted.' })
  } catch (error) {
    return sendApiError(res, error)
  }
})

export default router
