import mongoose from 'mongoose'
import expenseSchema from './Expense.js'

const groupSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, trim: true, required: true, maxlength: 50 },
  members: {
    type: [{ type: String, required: true, trim: true, maxlength: 40 }],
    validate: {
      validator: names => names.length >= 2 && names.length <= 6 &&
        new Set(names.map(name => name.toLowerCase())).size === names.length,
      message: 'Use 2 to 6 different member names.',
    },
  },
  expenses: [expenseSchema],
}, { optimisticConcurrency: true })

export default mongoose.model('Group', groupSchema)
