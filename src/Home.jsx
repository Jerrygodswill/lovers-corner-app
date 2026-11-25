import { useState } from 'react'

const CHIPS = [
  { label: 'Jollof debates', shared: true },
  { label: 'Sunday football', shared: true },
  { label: 'Vinyl', shared: false },
  { label: 'Road trips', shared: true },
  { label: 'Chess', shared: false },
  { label: 'Afrobeats', shared: true },
]

const STEPS = [
  ['Tell us what matters', 'Pick your interests and what you’re looking for. It takes about three minutes.'],
  ['Meet a few people daily', 'You get a short list of people who share your priorities, each with the reason you matched.'],
  ['Step into the corner', 'When you both say hi, a private chat opens. No pressure, no game playing.'],
]

const FEATURES = [
  ['Verified profiles', 'Every member confirms a selfie and phone number, so the person you meet is the person in the photos.'],
  ['Matches with reasons', 'See exactly what you have in common before you send a word.'],
  ['Your pace', 'Pause your profile any time. Leave a conversation in one tap.'],
  ['Safe first dates', 'Share your plans with a trusted friend and get a check-in reminder when you meet.'],
]

export default function Home({ onStart }) {
  const [on, setOn] = useState([])
  const toggle = (l) => setOn((o) => (o.includes(l) ? o.filter((x) => x !== l) : [...o, l]))
  const n = CHIPS.filter((c) => c.shared && on.includes(c.label)).length

  return (
    <div className="home">
      <div className="hwrap">
        <nav className="hnav" aria-label="Main">
          <span className="logo"><i aria-hidden="true" />Lovers Corner</span>
          <span className="hnav-actions">
            <button className="link" onClick={() => onStart('signin')}>Sign in</button>
            <button className="btn" onClick={() => onStart('register')}>Join free</button>
          </span>
        </nav>

        <header className="hhero">
          <div>
            <h1>Find your corner of the world.</h1>
            <p className="lead">Lovers Corner matches you on what you actually care about, then gives you a quiet space to talk. No endless swiping. Just a few good introductions each day.</p>
            <div className="actions hcta">
              <button className="btn" onClick={() => onStart('register')}>Create your account</button>
              <a className="btn ghost" href="#how">See how it works</a>
            </div>
            <p className="muted small">Free to join. You must be 18 or older.</p>
          </div>
          <div className="hstage">
            <div className="hphone">
              <div className="hphoto"><span>A</span><small>2 km away</small></div>
              <div className="who"><h3>Amara, 28</h3><span>Architect</span></div>
              <div className="chips" role="group" aria-label="Try picking your interests">
                {CHIPS.map((c) => (
                  <button key={c.label} className={'chip' + (on.includes(c.label) ? ' on' : '')} aria-pressed={on.includes(c.label)} onClick={() => toggle(c.label)}>{c.label}</button>
                ))}
              </div>
              <p className="why" aria-live="polite">
                {on.length === 0 ? 'Tap what you’re into to see what you share.'
                  : n === 0 ? 'Nothing in common yet, but opposites do attract.'
                  : <>You share <b>{n}</b> thing{n > 1 ? 's' : ''} with Amara.</>}
              </p>
            </div>
          </div>
        </header>
      </div>

      <section id="how" className="hsec"><div className="hwrap">
        <h2>Three steps to a real conversation</h2>
        <div className="hsteps">
          {STEPS.map(([t, d], i) => (
            <div className="hstep" key={t}><b>{i + 1}</b><h3>{t}</h3><p>{d}</p></div>
          ))}
        </div>
      </div></section>

      <section className="hsec"><div className="hwrap hfeat">
        <h2>Made for people who mean it</h2>
        <ul>
          {FEATURES.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}
        </ul>
      </div></section>

      <section className="hsec"><div className="hwrap">
        <div className="hquote">
          <blockquote>“We matched over a shared hatred of Lagos traffic. Six months later, he’s still the one I call when I’m stuck in it.”</blockquote>
          <cite>Tola and Emeka, matched in beta</cite>
        </div>
      </div></section>

      <section className="hsec hjoin"><div className="hwrap">
        <h2>Ready to find your corner?</h2>
        <p className="muted">It takes a few minutes to set up your profile.</p>
        <button className="btn" onClick={() => onStart('register')}>Join Lovers Corner</button>
      </div></section>

      <footer className="hwrap hfoot">
        <span>© 2026 Lovers Corner. Be kind out there.</span>
        <button className="link" onClick={() => onStart('signin')}>Sign in</button>
      </footer>
    </div>
  )
}
