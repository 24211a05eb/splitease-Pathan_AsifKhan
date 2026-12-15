import mongoose from 'mongoose'

const expenseSchema = new mongoose.Schema({
  description: {
    type: String,
    required: [true, 'Description is required.'],
    trim: true,
    minlength: [1, 'Description is required.'],
    maxlength: [80, 'Description must be 80 characters or fewer.'],
  },
  amount: {
    type: Number,
    required: [true, 'Amount is required.'],
    validate: {
      validator: (amount) => Number.isFinite(amount) && amount > 0,
      message: 'Amount must be greater than zero.',
    },
  },
  paidBy: {
    type: String,
    required: [true, 'A payer is required.'],
    trim: true,
  },
  date: {
    type: Date,
    default: Date.now,
  },
})

export default mongoose.model('Expense', expenseSchema)
