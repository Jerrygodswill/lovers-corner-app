import { useState } from 'react'
import { supabase } from './supabaseClient'

function Field({ label, error, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {error && <em className="err" role="alert">{error}</em>}
    </label>
  )
}

function PasswordInput({ value, onChange, autoComplete }) {
  const [show, setShow] = useState(false)
  return (
    <span className="pw">
      <input type={show ? 'text' : 'password'} value={value} onChange={onChange} autoComplete={autoComplete} />
      <button type="button" className="pw-toggle" onClick={() => setShow(!show)} aria-pressed={show} aria-label={show ? 'Hide password' : 'Show password'}>{show ? 'Hide' : 'Show'}</button>
    </span>
  )
}

export default function Auth({ startMode, onBack }) {
  const [mode, setMode] = useState(startMode || 'register')
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '', agree: false })
  const [err, setErr] = useState({})
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const reg = mode === 'register'

  const submit = async (e) => {
    e.preventDefault()
    const er = {}
    const email = f.email.trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) er.email = 'Enter a valid email, like name@example.com.'
    if (f.password.length < 8) er.password = 'Use at least 8 characters.'
    if (reg) {
      if (!f.name.trim()) er.name = 'Enter your first name.'
      if (f.confirm !== f.password) er.confirm = 'Passwords don’t match.'
      if (!f.agree) er.agree = 'Accept the terms to continue.'
    }
    setErr(er)
    if (Object.keys(er).length) return

    setBusy(true)
    setNotice('')
    if (reg) {
      const { data, error } = await supabase.auth.signUp({ email, password: f.password, options: { data: { name: f.name.trim() } } })
      if (error) setErr({ form: error.message })
      else if (!data.session) setNotice('Check your email and tap the confirmation link, then come back and sign in.')
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password: f.password })
      if (error) setErr({ form: 'Email or password is incorrect.' })
    }
    setBusy(false)
  }

  return (
    <div className="app gate">
      <header className="top bar"><span className="logo"><i aria-hidden="true" />Lovers Corner</span>{onBack && <button className="link" onClick={onBack}>Back to home</button>}</header>
      <main>
        <h2>{reg ? 'Create your account' : 'Welcome back'}</h2>
        <p className="bio">{reg ? 'It takes a minute. Next, you’ll set up your profile.' : 'Sign in to pick up where you left off.'}</p>
        <form className="form" onSubmit={submit} noValidate>
          {reg && <Field label="First name" error={err.name}><input value={f.name} onChange={set('name')} autoComplete="given-name" /></Field>}
          <Field label="Email" error={err.email}><input type="email" value={f.email} onChange={set('email')} autoComplete="email" /></Field>
          <Field label="Password" error={err.password}><PasswordInput value={f.password} onChange={set('password')} autoComplete={reg ? 'new-password' : 'current-password'} /></Field>
          {reg && <Field label="Confirm password" error={err.confirm}><PasswordInput value={f.confirm} onChange={set('confirm')} autoComplete="new-password" /></Field>}
          {reg && (
            <label className="check">
              <input type="checkbox" checked={f.agree} onChange={set('agree')} />
              <span>I’m 18 or older and agree to the terms and privacy policy.</span>
            </label>
          )}
          {err.agree && <em className="err" role="alert">{err.agree}</em>}
          {err.form && <em className="err" role="alert">{err.form}</em>}
          {notice && <p className="notice" role="status">{notice}</p>}
          <button className="btn" type="submit" disabled={busy}>{busy ? 'Please wait…' : reg ? 'Create account' : 'Sign in'}</button>
        </form>
        <p className="swap">
          {reg ? 'Already have an account? ' : 'New here? '}
          <button className="link" onClick={() => { setMode(reg ? 'signin' : 'register'); setErr({}); setNotice('') }}>{reg ? 'Sign in' : 'Create an account'}</button>
        </p>
      </main>
    </div>
  )
}
