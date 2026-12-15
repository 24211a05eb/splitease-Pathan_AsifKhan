const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '')

async function request(path, { method = 'GET', body } = {}) {
  let response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        'Cannot reach the backend. Check that the server is running.',
        { cause: error },
      )
    }
    throw error
  }

  let data
  try {
    data = await response.json()
  } catch {
    throw new Error('The backend returned an invalid response.')
  }

  if (!response.ok) {
    throw new Error(data.error || 'The request could not be completed.')
  }

  return data
}

export const spliteasyApi = {
  getPeople: () => request('/people'),
  addPerson: (name) =>
    request('/people', { method: 'POST', body: { name } }),
  deletePerson: (id) => request(`/people/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  getExpenses: () => request('/expenses'),
  addExpense: (details) =>
    request('/expenses', { method: 'POST', body: details }),
  updateExpense: (id, details) =>
    request(`/expenses/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: details,
    }),
  deleteExpense: (id) =>
    request(`/expenses/${encodeURIComponent(id)}`, { method: 'DELETE' }),
}
