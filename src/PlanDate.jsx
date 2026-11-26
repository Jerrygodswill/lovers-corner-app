import { useState } from 'react'
import { AREAS } from './data'
import { km } from './utils'

const IDEAS = ['Coffee', 'A walk', 'Lunch', 'Dinner']
const fmt = (t) => new Date(t).toLocaleString('en-NG', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

export default function PlanDate({ p, loc, listings, onClose, onSend, onPlan, toast }) {
  const [date, setDate] = useState('')
  const [time, setTime] = useState('')
  const [idea, setIdea] = useState('Coffee')
  const [err, setErr] = useState('')
  const [done, setDone] = useState(null)

  const spots = listings.filter((l) => !l.mine && (l.cat === 'Date ideas' || l.cat === 'Experiences')).slice(0, 3)
  let area = p.city, fromYou = null, fromThem = null
  if (loc && p.lat != null) {
    const mid = { lat: (loc.lat + p.lat) / 2, lng: (loc.lng + p.lng) / 2 }
    const best = AREAS.reduce((a, b) => (km(mid, a) <= km(mid, b) ? a : b))
    area = best.name
    fromYou = km(loc, best)
    fromThem = km(p, best)
  }

  const submit = (e) => {
    e.preventDefault()
    const when = new Date(`${date}T${time}`).getTime()
    if (!date || !time || Number.isNaN(when)) return setErr('Pick a date and a time.')
    if (when < Date.now()) return setErr('Choose a time in the future.')
    onSend(`Date idea: ${idea} on ${fmt(when)}, around ${area}. Does that work for you?`)
    onPlan({ id: Date.now(), withId: p.id, name: p.name, when, area, idea, checked: false })
    setDone({ text: `I’m meeting ${p.name} on ${fmt(when)} for ${idea.toLowerCase()} around ${area}. I’ll message you when I’m home safe.` })
  }
  const share = async () => {
    try {
      if (navigator.share) await navigator.share({ text: done.text })
      else { await navigator.clipboard.writeText(done.text); toast('Copied. Paste it to a friend you trust.') }
    } catch { /* cancelled */ }
  }

  if (done) {
    return (
      <div className="form plan">
        <h2>Invite sent</h2>
        <p className="bio">We’ve sent {p.name} your idea and saved it to your Home tab, where you can check in after the date.</p>
        <section className="panel"><h3>Tell a friend you trust</h3><p className="muted">{done.text}</p>
          <div className="actions"><button className="btn" onClick={share}>Share with a friend</button></div></section>
        <p className="notice">Safety: meet somewhere busy and public, arrange your own travel, and leave if anything feels off.</p>
        <button className="btn ghost" onClick={onClose}>Back to chat</button>
      </div>
    )
  }

  return (
    <form className="form plan" onSubmit={submit} noValidate>
      <button type="button" className="link" onClick={onClose}>← Back to chat</button>
      <h2>Plan a date with {p.name}</h2>
      <section className="panel">
        <h3>Suggested meeting area: {area}</h3>
        <p className="muted">{fromYou !== null ? `Roughly halfway between you. About ${Math.round(fromYou)} km for you and ${Math.round(fromThem)} km for ${p.name}.` : `Set your location in Discover → Map to get a halfway spot. For now we’re using ${p.name}’s area.`} Pick a busy public place like a café or restaurant.</p>
      </section>
      <div className="field"><span>What would you like to do?</span>
        <div className="chips" role="group" aria-label="Date idea">
          {[...IDEAS, ...spots.map((s) => s.title)].map((i) => (
            <button type="button" key={i} className={'chip' + (idea === i ? ' on' : '')} aria-pressed={idea === i} onClick={() => setIdea(i)}>{i}</button>
          ))}
        </div>
        {spots.length > 0 && <small className="muted">Extra ideas come from the Market.</small>}
      </div>
      <label className="field"><span>Date</span><input type="date" min={new Date().toISOString().slice(0, 10)} value={date} onChange={(e) => setDate(e.target.value)} /></label>
      <label className="field"><span>Time</span><input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label>
      {err && <em className="err" role="alert">{err}</em>}
      <button className="btn" type="submit">Send invite</button>
    </form>
  )
}
