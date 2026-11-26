import { useState } from 'react'
import { QUESTIONS } from './data'

const TIPS = [
  'Meet in a public place for a first date and tell a friend where you’ll be.',
  'Profiles with a clear photo and a short bio get noticeably more replies.',
  'Ask about something specific from their profile. It beats “hey”.',
  'Move at your own pace. You can leave any chat in one tap.',
]

const grad = (h) => `linear-gradient(150deg, hsl(${h} 60% 76%), hsl(${h + 30} 50% 55%))`

function Dot({ p, size = 44 }) {
  return <div className="avatar" aria-hidden="true" style={{ width: size, height: size, fontSize: size * 0.42, background: grad(p.hue) }}>{p.name[0]}</div>
}

export default function Dashboard({ people, profile, seen, matches, chats, onGo, onOpenChat, onEdit, plans, onCheckin, qa, onAnswer, onShareAnswer }) {
  const today = new Date().toISOString().slice(0, 10)
  const answered = qa && qa.day === today
  const [draft, setDraft] = useState(answered ? qa.text : '')
  const q = QUESTIONS[Math.floor(Date.now() / 86400000) % QUESTIONS.length]
  const open = plans.filter((x) => !x.checked)
  const hour = new Date().getHours()
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  const unseen = people.filter((p) => !seen.includes(p.id))
  const shared = (p) => p.interests.filter((i) => profile.interests.includes(i)).length
  const picks = [...unseen].sort((a, b) => shared(b) - shared(a)).slice(0, 3)
  const recent = matches.slice(-3).reverse().map((id) => people.find((p) => p.id === id)).filter(Boolean)
  const sent = Object.values(chats).flat().filter((m) => m.from === 'me').length

  const checks = [
    ['Add a profile photo', !!profile.photo],
    ['Write a bio', profile.bio.length >= 10],
    ['Pick 3 or more interests', profile.interests.length >= 3],
    ['Fill in the basics', true],
  ]
  const pct = checks.filter((c) => c[1]).length * 25
  const todo = checks.find((c) => !c[1])
  const tip = TIPS[new Date().getDate() % TIPS.length]

  return (
    <div className="dash">
      <h2>{greet}, {profile.name}</h2>
      <p className="bio">Here’s what’s happening in your corner today.</p>

      <div className="stats">
        <div><b>{matches.length}</b><span>Matches</span></div>
        <div><b>{unseen.length}</b><span>To meet</span></div>
        <div><b>{sent}</b><span>Messages sent</span></div>
      </div>

      {open.length > 0 && (
        <section className="panel">
          <h3>Your dates</h3>
          {open.map((pl) => (
            <div key={pl.id} className="plan-row">
              <p><strong>{pl.name}</strong> · {new Date(pl.when).toLocaleString('en-NG', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}<br /><small className="muted">{pl.idea} around {pl.area}</small></p>
              {Date.now() > pl.when
                ? <button className="btn sm" onClick={() => onCheckin(pl.id)}>I’m safe</button>
                : <span className="muted small">Upcoming</span>}
            </div>
          ))}
          {open.some((pl) => Date.now() > pl.when) && <p className="muted small">How did it go? Tap “I’m safe” to check in.</p>}
        </section>
      )}

      <section className="panel">
        <h3>Question of the day</h3>
        <p className="qq">{q}</p>
        {answered ? (
          <>
            <p className="ans">“{qa.text}”</p>
            <div className="actions">
              <button className="btn ghost sm" onClick={() => onAnswer(null)}>Edit</button>
              <button className="btn sm" onClick={() => onShareAnswer(`${q} ${qa.text}`)}>Share to Moments</button>
            </div>
          </>
        ) : (
          <form className="boardform" onSubmit={(e) => { e.preventDefault(); if (draft.trim()) onAnswer({ day: today, text: draft.trim() }) }}>
            <input value={draft} maxLength={140} onChange={(e) => setDraft(e.target.value)} placeholder="Your answer" aria-label="Your answer" />
            <button className="btn sm" type="submit">Save</button>
          </form>
        )}
      </section>

      <section className="panel">
        <div className="panel-head"><h3>Today’s top picks</h3>{unseen.length > 0 && <button className="link" onClick={() => onGo('discover')}>See all</button>}</div>
        {picks.length === 0
          ? <p className="muted">You’ve seen everyone for now. Check back soon.</p>
          : <ul className="list">{picks.map((p) => (
              <li key={p.id}>
                <button className="row" onClick={() => onGo('discover')}>
                  <Dot p={p} />
                  <span><strong>{p.name}, {p.age}</strong><small>{shared(p) ? `${shared(p)} shared interest${shared(p) > 1 ? 's' : ''}` : p.job}</small></span>
                </button>
              </li>))}
            </ul>}
      </section>

      <section className="panel">
        <div className="panel-head"><h3>Recent matches</h3></div>
        {recent.length === 0
          ? <p className="muted">No matches yet. Like someone on Discover to get started.</p>
          : <ul className="list">{recent.map((p) => (
              <li key={p.id}>
                <button className="row" onClick={() => onOpenChat(p.id)}>
                  <Dot p={p} />
                  <span><strong>{p.name}</strong><small>{(chats[p.id] || []).length ? 'Continue your conversation' : 'Say hi and start the conversation'}</small></span>
                </button>
              </li>))}
            </ul>}
      </section>

      <section className="panel">
        <div className="panel-head"><h3>Profile strength</h3><b className="pct">{pct}%</b></div>
        <div className="meter" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow={pct} aria-label="Profile strength"><span style={{ width: pct + '%' }} /></div>
        {todo
          ? <p className="muted">Next step: {todo[0].toLowerCase()}. <button className="link" onClick={onEdit}>Edit profile</button></p>
          : <p className="muted">Your profile is complete. Nice work.</p>}
      </section>

      <section className="panel tip"><h3>Dating tip</h3><p>{tip}</p></section>
    </div>
  )
}
