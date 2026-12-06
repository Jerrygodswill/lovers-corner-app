import { useState } from 'react'
import Icon from './Icon'

const REASONS = [
  ['harassment', 'Harassment or threats'],
  ['fake', 'Fake profile'],
  ['inappropriate', 'Inappropriate photos or messages'],
  ['scam', 'Scam or asking for money'],
  ['underage', 'Seems under 18'],
  ['other', 'Something else'],
]

export default function SafetySheet({ p, onClose, onUnmatch, onBlock, onReport }) {
  const [step, setStep] = useState('menu')
  const [reason, setReason] = useState('')
  const [details, setDetails] = useState('')
  const [alsoBlock, setAlsoBlock] = useState(true)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!reason) return setErr('Pick a reason.')
    setBusy(true)
    setErr('')
    try { await onReport(reason, details.trim(), alsoBlock) } catch (x) {
      console.error(x)
      setErr('We couldn’t send your report. Please try again.')
      setBusy(false)
    }
  }

  if (step === 'report') {
    return (
      <form className="form" onSubmit={submit} noValidate>
        <button type="button" className="link" onClick={() => setStep('menu')}>← Back</button>
        <h2>Report {p.name}</h2>
        <p className="bio">Tell us what happened. Reports are private, and the other person won’t know it was you.</p>
        <div className="chips" role="group" aria-label="Reason">
          {REASONS.map(([k, label]) => (
            <button type="button" key={k} className={'chip' + (reason === k ? ' on' : '')} aria-pressed={reason === k} onClick={() => setReason(k)}>{label}</button>
          ))}
        </div>
        <label className="field"><span>Details (optional)</span>
          <textarea rows="3" maxLength={500} value={details} onChange={(e) => setDetails(e.target.value)} />
          <small className="muted">{details.length}/500</small>
        </label>
        <label className="check"><input type="checkbox" checked={alsoBlock} onChange={(e) => setAlsoBlock(e.target.checked)} /><span>Also block {p.name}</span></label>
        {err && <em className="err" role="alert">{err}</em>}
        <button className="btn" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send report'}</button>
      </form>
    )
  }

  return (
    <div className="form safety">
      <button type="button" className="link" onClick={onClose}>← Back to chat</button>
      <h2>Safety</h2>
      <button className="srow" onClick={onUnmatch}>
        <Icon name="user-x" />
        <span><strong>Unmatch</strong><small>Ends the chat and deletes it for both of you.</small></span>
      </button>
      <button className="srow" onClick={() => { if (window.confirm(`Block ${p.name}? You won’t see each other again, and your chat will be deleted.`)) onBlock() }}>
        <Icon name="shield" />
        <span><strong>Block {p.name}</strong><small>You’ll never see each other in the app again.</small></span>
      </button>
      <button className="srow danger" onClick={() => setStep('report')}>
        <Icon name="flag" />
        <span><strong>Report {p.name}</strong><small>Tell us about harassment, scams or fake profiles.</small></span>
      </button>
      <p className="notice">If you ever feel unsafe, leave the conversation and contact local emergency services.</p>
    </div>
  )
}
