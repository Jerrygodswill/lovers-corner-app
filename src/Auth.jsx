import { useState } from 'react'

// Demo only: salted PBKDF2 in the browser. A real app must check passwords on a server.
const toHex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
const fromHex = (h) => new Uint8Array(h.match(/.{2}/g).map((x) => parseInt(x, 16)))
const newSalt = () => toHex(crypto.getRandomValues(new Uint8Array(16)))
const derive = async (password, saltHex) => {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: fromHex(saltHex), iterations: 210000 }, key, 256)
  return toHex(bits)
}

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

export default function Auth({ account, startMode, onRegister, onSignIn, onBack }) {
  const [mode, setMode] = useState(startMode || (account ? 'signin' : 'register'))
  const [f, setF] = useState({ name: '', email: '', password: '', confirm: '', agree: false })
  const [err, setErr] = useState({})
  const [fails, setFails] = useState(0)
  const [lockedUntil, setLockedUntil] = useState(0)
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
    if (reg) {
      const salt = newSalt()
      onRegister({ name: f.name.trim(), email, salt, hash: await derive(f.password, salt) })
      return
    }
    if (Date.now() < lockedUntil) {
      setErr({ form: `Too many attempts. Try again in ${Math.ceil((lockedUntil - Date.now()) / 1000)} seconds.` })
      return
    }
    if (account && !account.salt) {
      setErr({ form: 'This account was made with an older version. Clear saved data and register again.' })
      return
    }
    const ok = account && account.email === email && (await derive(f.password, account.salt)) === account.hash
    if (ok) { onSignIn(); return }
    const n = fails + 1
    setFails(n)
    if (n >= 5) { setLockedUntil(Date.now() + 30000); setFails(0) }
    setErr({ form: 'Email or password is incorrect.' })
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
          <button className="btn" type="submit">{reg ? 'Create account' : 'Sign in'}</button>
        </form>
        <p className="swap">
          {reg ? 'Already have an account? ' : 'New here? '}
          <button className="link" onClick={() => { setMode(reg ? 'signin' : 'register'); setErr({}) }}>{reg ? 'Sign in' : 'Create an account'}</button>
        </p>
      </main>
    </div>
  )
}
