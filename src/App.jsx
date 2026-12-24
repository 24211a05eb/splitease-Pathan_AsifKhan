import { useEffect, useState } from 'react'
import { logout, spliteasyApi as api } from './api/spliteasyApi.js'
import GroupPanel from './components/GroupPanel.jsx'
import Expenses from './Expenses.jsx'
import './App.css'

function Auth({ onLogin }) {
  const [register, setRegister] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const action = register ? 'Create account' : 'Log in'

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const body = Object.fromEntries(new FormData(event.currentTarget))
      const session = await api.authenticate(register ? 'register' : 'login', body)
      sessionStorage.setItem('token', session.token)
      onLogin(session.user)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <section className="panel auth-panel">
      <p className="eyebrow">SPLITEASY</p>
      <h1>{register ? 'Create your account' : 'Welcome back'}</h1>
      <p className="welcome-copy">{register ? 'Set up your first private group.' : 'Log in to manage your groups and expenses.'}</p>
      <form className="stacked-form" onSubmit={submit} key={action}>
        {register && <label>Name<input required name="name" autoComplete="name" maxLength={80} /></label>}
        <label>Email<input required type="email" name="email" autoComplete="email" /></label>
        <label>Password<input required type="password" name="password"
          autoComplete={register ? 'new-password' : 'current-password'} /></label>
        {error && <p role="alert" className="form-error">{error}</p>}
        <button disabled={busy} className="button button-primary">{busy ? "Please wait…" : action}</button>
      </form>
      <button className="text-button" disabled={busy} onClick={() => {
        setRegister(!register)
        setError('')
      }}>
        {register ? 'Already registered? Log in' : 'New to SplitEasy? Create account'}
      </button>
    </section>
  )
}

function Groups({ open }) {
  const [busy, setBusy] = useState(false)
  const [groups, setGroups] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api.groups()
      .then(items => { if (active) setGroups(items) })
      .catch(err => { if (active) setError(err.message) })
    return () => { active = false }
  }, [])

  async function create(name, members) {
    try {
      setBusy(true)
      open(await api.createGroup(name, members))
      return true
    } catch (err) {
      setError(err.message)
      return false
    } finally {
      setBusy(false)
    }
  }

  async function remove(group) {
    if (!window.confirm('Delete ' + group.name + ' and all its expenses?')) return
    try {
      setBusy(true)
      await api.deleteGroup(group.id)
      setGroups(items => items.filter(item => item.id !== group.id))
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <div className="welcome-row">
        <div>
          <p className="eyebrow">YOUR WORKSPACE</p>
          <h1>My groups</h1>
          <p className="welcome-copy">Open a group to record expenses and check balances.</p>
        </div>
      </div>
      {error && <p role="alert" className="api-error">{error}</p>}
      {busy && <p role="status">Saving groups…</p>}
      <fieldset className="dashboard-grid expense-fields" disabled={busy}>
        <section className="dashboard-main-column">
          {!groups && !error && <p role="status">Loading groups…</p>}
          {groups?.length === 0 && <div className="panel empty-state">
            <h2>No groups yet</h2>
            <p>Create a group with two names. You can add up to four more inside.</p>
          </div>}
          {groups?.map(group => (
            <div className="panel group-entry" key={group.id}>
              <button className="open-group" onClick={() => open(group)}>
                <strong>{group.name}</strong>
                <span>{group.members.join(' · ')}</span>
              </button>
              <button className="text-button" onClick={() => remove(group)}>Delete</button>
            </div>
          ))}
        </section>
        <GroupPanel onCreateGroup={create} />
      </fieldset>
    </>
  )
}

export default function App() {
  const [user, setUser] = useState(() => sessionStorage.getItem('token') ? undefined : null)
  const [group, setGroup] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (user !== undefined) return
    let active = true
    api.me()
      .then(profile => { if (active) setUser(profile) })
      .catch(err => { if (active) setError(err.message) })
    return () => { active = false }
  }, [user])

  return (
    <div className="app">
      <header className="app-header">
        <a className="brand" href="/"><span className="brand-mark">S</span>SplitEasy</a>
        {user && <div className="header-right">
          <span className="header-note">{user.name}</span>
          <button className="text-button" onClick={logout}>Log out</button>
        </div>}
      </header>
      <main className="dashboard">
        {error ? <p role="alert" className="api-error">{error} <button onClick={logout}>Log out</button></p>
          : user === undefined ? <p role="status">Loading account…</p>
          : !user ? <Auth onLogin={setUser} />
          : group ? <Expenses group={group} onBack={() => setGroup(null)} />
          : <Groups open={setGroup} />}
      </main>
    </div>
  )
}
