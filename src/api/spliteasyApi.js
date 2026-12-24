const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '')

async function request(path, { method = 'GET', body } = {}) {
  const token = sessionStorage.getItem('token')
  let response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: 'Bearer ' + token }),
      },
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

  if (response.status === 401 && token) logout()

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

export function logout() {
  sessionStorage.removeItem('token')
  window.location.reload()
}

export const spliteasyApi = {
  authenticate: (mode, body) => request('/auth/' + mode, { method: 'POST', body }),
  me: () => request('/auth/me'),
  groups: () => request('/groups'),
  createGroup: (name, members) => request('/groups', { method: 'POST', body: { name, members } }),
  deleteGroup: id => request('/groups/' + id, { method: 'DELETE' }),
}

export function groupApi(id) {
  const path = '/groups/' + id
  const expenses = path + '/expenses'
  return {
    getSettlements: () => request(path + '/settlements'),
    getExpenses: () => request(expenses),
    addExpense: body => request(expenses, { method: 'POST', body }),
    updateExpense: (expenseId, body) => request(expenses + '/' + expenseId, { method: 'PUT', body }),
    deleteExpense: expenseId => request(expenses + '/' + expenseId, { method: 'DELETE' }),
    addMember: name => request(path + '/members', { method: 'POST', body: { name } }),
    removeMember: name => request(path + '/members/' + encodeURIComponent(name), { method: 'DELETE' }),
  }
}
