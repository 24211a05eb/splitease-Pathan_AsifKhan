import mongoose from 'mongoose'

const personSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required.'],
    trim: true,
    minlength: [1, 'Name is required.'],
    maxlength: [40, 'Name must be 40 characters or fewer.'],
  },
})

personSchema.index(
  { name: 1 },
  { unique: true, collation: { locale: 'en', strength: 2 } },
)

export default mongoose.model('Person', personSchema)
