export function sendApiError(res, error) {
  if (error.code === 11000) {
    return res.status(400).json({ error: 'A person with this name already exists.' })
  }

  if (error.name === 'ValidationError' || error.name === 'CastError') {
    return res.status(400).json({ error: error.message })
  }

  console.error('API request failed:', error)
  return res.status(500).json({ error: 'The request could not be completed.' })
}
