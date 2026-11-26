import { useState } from 'react'
import { ALL_INTERESTS } from './data'
import { PhotoButton } from './Icon'

const GENDERS = ['Woman', 'Man', 'Non-binary', 'Prefer not to say']
const GOALS = ['A relationship', 'Something casual', 'Friendship first', 'Not sure yet']

const resize = (file) => new Promise((resolve, reject) => {
  const img = new Image()
  const url = URL.createObjectURL(file)
  img.onload = () => {
    const s = Math.min(1, 480 / Math.max(img.width, img.height))
    const c = document.createElement('canvas')
    c.width = img.width * s
    c.height = img.height * s
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
    URL.revokeObjectURL(url)
    resolve(c.toDataURL('image/jpeg', 0.8))
  }
  img.onerror = () => reject(new Error('Could not read image'))
  img.src = url
})

function Choice({ options, value, onPick, label }) {
  return (
    <div className="chips" role="group" aria-label={label}>
      {options.map((o) => (
        <button type="button" key={o} className={'chip' + (value === o ? ' on' : '')} aria-pressed={value === o} onClick={() => onPick(o)}>{o}</button>
      ))}
    </div>
  )
}

export default function ProfileSetup({ account, initial, onDone, onCancel }) {
  const [step, setStep] = useState(0)
  const [err, setErr] = useState({})
  const [saving, setSaving] = useState(false)
  const [p, setP] = useState(initial || {
    name: account.name, age: '', gender: '', lookingFor: '', city: '', bio: '', interests: [], photo: '',
  })
  const up = (k, v) => setP((x) => ({ ...x, [k]: v }))
  const toggle = (i) => up('interests', p.interests.includes(i) ? p.interests.filter((x) => x !== i) : [...p.interests, i])

  const validate = () => {
    const er = {}
    if (step === 0) {
      const age = Number(p.age)
      if (!p.name.trim()) er.name = 'Enter the name you want to show.'
      if (!Number.isInteger(age) || age < 18 || age > 99) er.age = 'You must be 18 or older to use Lovers Corner.'
      if (!p.gender) er.gender = 'Pick one option.'
      if (!p.lookingFor) er.lookingFor = 'Pick what you’re looking for.'
      if (!p.city.trim()) er.city = 'Enter your city.'
    }
    if (step === 1) {
      if (p.bio.trim().length < 10) er.bio = 'Write at least 10 characters about yourself.'
      if (p.interests.length < 3) er.interests = 'Pick at least 3 interests.'
    }
    setErr(er)
    return !Object.keys(er).length
  }

  const next = () => { if (validate()) setStep(step + 1) }
  const finish = async () => {
    setSaving(true)
    setErr({})
    try { await onDone({ ...p, name: p.name.trim(), age: Number(p.age), city: p.city.trim(), bio: p.bio.trim() }) } catch (e) {
      console.error(e)
      setErr({ save: 'We couldn’t save your profile. Check your connection and try again.' })
    } finally { setSaving(false) }
  }

  const pickPhoto = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setErr({ photo: 'Use a JPG, PNG or WebP image.' }); return }
    if (file.size > 8 * 1024 * 1024) { setErr({ photo: 'That photo is over 8 MB. Choose a smaller one.' }); return }
    try { up('photo', await resize(file)); setErr({}) } catch { setErr({ photo: 'That file isn’t a readable image. Try a JPG or PNG.' }) }
  }

  return (
    <div className="app gate">
      <header className="top"><span className="logo"><i aria-hidden="true" />Lovers Corner</span></header>
      <main>
        <div className="progress" role="progressbar" aria-valuemin="1" aria-valuemax="3" aria-valuenow={step + 1} aria-label="Profile setup progress">
          {[0, 1, 2].map((i) => <span key={i} className={i <= step ? 'done' : ''} />)}
        </div>
        <p className="muted small">Step {step + 1} of 3</p>

        {step === 0 && (
          <div className="form">
            <h2>The basics</h2>
            <label className="field"><span>Display name</span>
              <input value={p.name} onChange={(e) => up('name', e.target.value)} />
              {err.name && <em className="err" role="alert">{err.name}</em>}</label>
            <label className="field"><span>Age</span>
              <input type="number" inputMode="numeric" min="18" max="99" value={p.age} onChange={(e) => up('age', e.target.value)} />
              {err.age && <em className="err" role="alert">{err.age}</em>}</label>
            <div className="field"><span>I am</span><Choice label="Gender" options={GENDERS} value={p.gender} onPick={(v) => up('gender', v)} />
              {err.gender && <em className="err" role="alert">{err.gender}</em>}</div>
            <div className="field"><span>I’m looking for</span><Choice label="Looking for" options={GOALS} value={p.lookingFor} onPick={(v) => up('lookingFor', v)} />
              {err.lookingFor && <em className="err" role="alert">{err.lookingFor}</em>}</div>
            <label className="field"><span>City</span>
              <input value={p.city} onChange={(e) => up('city', e.target.value)} placeholder="Lagos" />
              {err.city && <em className="err" role="alert">{err.city}</em>}</label>
          </div>
        )}

        {step === 1 && (
          <div className="form">
            <h2>About you</h2>
            <label className="field"><span>Short bio</span>
              <textarea rows="4" maxLength="160" value={p.bio} onChange={(e) => up('bio', e.target.value)} placeholder="What should people know about you?" />
              <small className="muted">{p.bio.length}/160</small>
              {err.bio && <em className="err" role="alert">{err.bio}</em>}</label>
            <div className="field"><span>Interests (pick at least 3)</span>
              <div className="chips">
                {ALL_INTERESTS.map((i) => (
                  <button type="button" key={i} className={'chip' + (p.interests.includes(i) ? ' on' : '')} aria-pressed={p.interests.includes(i)} onClick={() => toggle(i)}>{i}</button>
                ))}
              </div>
              {err.interests && <em className="err" role="alert">{err.interests}</em>}</div>
          </div>
        )}

        {step === 2 && (
          <div className="form">
            <h2>Add a photo</h2>
            <p className="bio">A clear photo of your face gets more matches. You can skip this and add one later.</p>
            <div className="photo-pick">
              {p.photo ? <img src={p.photo} alt="Your profile preview" /> : <div className="ph" aria-hidden="true">{(p.name || '?')[0]}</div>}
              <PhotoButton onPick={pickPhoto} has={!!p.photo} className="lg" />
              {err.photo && <em className="err" role="alert">{err.photo}</em>}
              {err.save && <em className="err" role="alert">{err.save}</em>}
            </div>
          </div>
        )}

        <div className="actions">
          {step > 0
            ? <button className="btn ghost" onClick={() => setStep(step - 1)}>Back</button>
            : onCancel ? <button className="btn ghost" onClick={onCancel}>Cancel</button> : null}
          {step < 2
            ? <button className="btn" onClick={next}>Continue</button>
            : <button className="btn" onClick={finish} disabled={saving}>{saving ? 'Saving…' : initial ? 'Save profile' : 'Finish and start'}</button>}
        </div>
      </main>
    </div>
  )
}
