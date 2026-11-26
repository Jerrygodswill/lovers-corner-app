import { useState, useEffect } from 'react'
import { PROFILES, REPLIES, SEED_POSTS, SEED_LISTINGS, SEED_COMMS, ICEBREAKERS } from './data'
import Communities from './Communities'
import { THEMES, MODES, loadAppearance, applyAppearance } from './theme'
import Icon, { MODE_ICONS, IconButton } from './Icon'
import { supabase } from './supabaseClient'
import { loadProfile, saveProfile } from './profileApi'
import PlanDate from './PlanDate'
import Moments from './Moments'
import Nearby from './Nearby'
import { km, distLabel } from './utils'
import Market from './Market'
import Home from './Home'
import Dashboard from './Dashboard'
import Auth from './Auth'
import ProfileSetup from './ProfileSetup'

const load = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}

function Avatar({ p, size = 56 }) {
  return (
    <div className="avatar" aria-hidden="true" style={{
      width: size, height: size, fontSize: size * 0.42,
      background: `linear-gradient(150deg, hsl(${p.hue} 60% 76%), hsl(${p.hue + 30} 50% 55%))`,
    }}>{p.name[0]}</div>
  )
}

function Discover({ mine, seen, loc, onLike, onPass, onReset }) {
  const p = PROFILES.find((x) => !seen.includes(x.id))
  if (!p) {
    return (
      <div className="empty">
        <h2>You’re all caught up</h2>
        <p>New people join every day. Check your matches or start over.</p>
        <button className="btn" onClick={onReset}>Start over</button>
      </div>
    )
  }
  const shared = p.interests.filter((i) => mine.includes(i))
  return (
    <article className="card">
      <div className="hero-avatar" style={{ background: `linear-gradient(150deg, hsl(${p.hue} 60% 76%), hsl(${p.hue + 30} 50% 55%))` }}>
        <span>{p.name[0]}</span>
        <small>{loc ? distLabel(km(loc, p)) : p.city}</small>
      </div>
      <div className="who"><h2>{p.name}, {p.age}</h2><span>{p.job}</span></div>
      <p className="bio">{p.bio}</p>
      <p className="why">
        {shared.length
          ? <>You share <b>{shared.length}</b>: {shared.join(', ')}</>
          : 'No shared interests yet. Add more by editing your profile.'}
      </p>
      <div className="chips">
        {p.interests.map((i) => (
          <span key={i} className={'chip' + (mine.includes(i) ? ' on' : '')}>{i}</span>
        ))}
      </div>
      <div className="actions">
        <IconButton name="x" label="Pass" size={26} className="lg" onClick={() => onPass(p)} />
        <IconButton name="heart" label="Like" size={26} className="lg primary" onClick={() => onLike(p)} />
      </div>
    </article>
  )
}

function Matches({ matches, chats, onOpen, onUnmatch }) {
  if (!matches.length) {
    return <div className="empty"><h2>No matches yet</h2><p>Like a few people on Discover and they’ll show up here.</p></div>
  }
  return (
    <ul className="list">
      {matches.map((id) => {
        const p = PROFILES.find((x) => x.id === id)
        const last = (chats[id] || []).slice(-1)[0]
        return (
          <li key={id}>
            <button className="row" onClick={() => onOpen(id)}>
              <Avatar p={p} />
              <span><strong>{p.name}</strong><small>{last ? last.text : 'Say hi and start the conversation'}</small></span>
            </button>
            <IconButton name="user-x" label={`Unmatch ${p.name}`} className="sm" onClick={() => onUnmatch(id)} />
          </li>
        )
      })}
    </ul>
  )
}

function Chat({ id, messages, onSend, onBack, onUnmatch, mine, loc, listings, onPlan, toast }) {
  const p = PROFILES.find((x) => x.id === id)
  const [text, setText] = useState('')
  const [planning, setPlanning] = useState(false)
  const common = p.interests.filter((i) => mine.includes(i))
  const starters = [...common.map((i) => ICEBREAKERS[i]).filter(Boolean), 'What’s the best part of your week so far?'].slice(0, 3)
  const submit = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    onSend(id, text.trim())
    setText('')
  }
  return (
    <section className="chat">
      <header><IconButton name="arrow-left" label="Back to matches" className="sm" onClick={onBack} /><Avatar p={p} size={40} /><strong>{p.name}</strong><IconButton name="calendar" label="Plan a date" className="sm plan" onClick={() => setPlanning(true)} /><IconButton name="user-x" label="Unmatch" className="sm unmatch" onClick={() => onUnmatch(id)} /></header>
      {planning ? <PlanDate p={p} loc={loc} listings={listings} onClose={() => setPlanning(false)} onSend={(t) => onSend(id, t)} onPlan={onPlan} toast={toast} /> : <>
      <div className="msgs" aria-live="polite">
        {messages.length === 0 && (
          <div className="starters">
            <p className="hint">You matched with {p.name}{common.length ? ` over ${common.join(', ')}` : ''}. Break the ice!</p>
            <div className="chips">{starters.map((s) => <button key={s} className="chip" onClick={() => setText(s)}>{s}</button>)}</div>
          </div>
        )}
        {messages.map((m, i) => <p key={i} className={'msg ' + m.from}>{m.text}</p>)}
      </div>
      <form onSubmit={submit}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Write a message" aria-label="Message" />
        <IconButton name="send" label="Send message" className="primary" type="submit" />
      </form>
      </>}
    </section>
  )
}

function You({ profile, account, onEdit, onSignOut, onDelete, look, setLook }) {
  return (
    <div className="you">
      <div className="me">
        {profile.photo
          ? <img className="me-photo" src={profile.photo} alt="Your profile" />
          : <Avatar p={{ name: profile.name, hue: 330 }} size={96} />}
        <div><h2>{profile.name}, {profile.age}</h2><span className="muted">{profile.city} · {profile.gender}</span></div>
      </div>
      <p className="bio">{profile.bio}</p>
      <div className="chips">{profile.interests.map((i) => <span key={i} className="chip on">{i}</span>)}</div>
      <p className="muted small">Looking for: {profile.lookingFor}. Signed in as {account.email}.</p>
      <section className="panel appearance">
        <h3>Appearance</h3>
        <div className="seg" role="group" aria-label="Color mode">
          {MODES.map(([k, label]) => (
            <button key={k} className={look.mode === k ? 'on' : ''} aria-pressed={look.mode === k} onClick={() => setLook({ ...look, mode: k })}><Icon name={MODE_ICONS[k]} size={16} />{label}</button>
          ))}
        </div>
        <div className="themes" role="group" aria-label="Color theme">
          {THEMES.map((th) => (
            <button key={th.id} className={'theme' + (look.theme === th.id ? ' on' : '')} aria-pressed={look.theme === th.id} onClick={() => setLook({ ...look, theme: th.id })}>
              <span className="sw" style={{ background: `linear-gradient(135deg, ${th.swatch[0]} 50%, ${th.swatch[1]} 50%)` }} />
              <small>{th.name}</small>
            </button>
          ))}
        </div>
      </section>
      <div className="actions">
        <button className="btn ghost" onClick={onEdit}>Edit profile</button>
        <button className="btn ghost" onClick={onSignOut}>Sign out</button>
      </div>
      <button className="link danger" onClick={onDelete}>Delete my account and data</button>
    </div>
  )
}

export default function App() {
  const [tab, setTab] = useState('home')
  const [session, setSession] = useState(undefined) // undefined = still checking
  const [profile, setProfile] = useState(undefined)
  const [editing, setEditing] = useState(false)
  const [view, setView] = useState('home')
  const [authMode, setAuthMode] = useState('register')
  const [posts, setPosts] = useState(() => load('lc-posts', SEED_POSTS))
  const [listings, setListings] = useState(() => load('lc-listings', SEED_LISTINGS))
  const [saved, setSaved] = useState(() => load('lc-saved', []))
  const [loc, setLoc] = useState(() => load('lc-loc', null))
  const [dview, setDview] = useState('cards')
  const [comms, setComms] = useState(() => load('lc-comms', SEED_COMMS))
  const [plans, setPlans] = useState(() => load('lc-plans', []))
  const [qa, setQa] = useState(() => load('lc-qa', null))
  const [burst, setBurst] = useState(false)
  const [look, setLook] = useState(loadAppearance)
  useEffect(() => {
    applyAppearance(look)
    if (look.mode !== 'system') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const f = () => applyAppearance(look)
    mq.addEventListener('change', f)
    return () => mq.removeEventListener('change', f)
  }, [look])
  useEffect(() => {
    try {
      localStorage.setItem('lc-posts', JSON.stringify(posts))
      localStorage.setItem('lc-listings', JSON.stringify(listings))
      localStorage.setItem('lc-saved', JSON.stringify(saved))
      localStorage.setItem('lc-loc', JSON.stringify(loc))
      localStorage.setItem('lc-comms', JSON.stringify(comms))
      localStorage.setItem('lc-plans', JSON.stringify(plans))
      localStorage.setItem('lc-qa', JSON.stringify(qa))
    } catch { /* storage full or unavailable */ }
  }, [posts, listings, saved, loc, comms, plans, qa])
  const mine = profile ? profile.interests : []
  const account = session ? { email: session.user.email, name: session.user.user_metadata?.name || '' } : null

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => sub.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (session === undefined) return
    if (!session) { setProfile(null); return }
    setProfile(undefined)
    let alive = true
    loadProfile(session.user.id).then((p) => { if (alive) setProfile(p) })
    return () => { alive = false }
  }, [session?.user.id])
  const [seen, setSeen] = useState(() => load('lc-seen', []))
  const [matches, setMatches] = useState(() => load('lc-matches', []))
  const [chats, setChats] = useState(() => load('lc-chats', {}))
  const [open, setOpen] = useState(null)
  const [toast, setToast] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem('lc-seen', JSON.stringify(seen))
      localStorage.setItem('lc-matches', JSON.stringify(matches))
      localStorage.setItem('lc-chats', JSON.stringify(chats))
    } catch { /* storage unavailable */ }
  }, [seen, matches, chats])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(''), 2600)
    return () => clearTimeout(t)
  }, [toast])

  const onLike = (p) => {
    setSeen((s) => [...s, p.id])
    if (p.likesYou) {
      setMatches((m) => (m.includes(p.id) ? m : [...m, p.id]))
      setToast(`It’s a match with ${p.name}!`)
      setBurst(true)
      setTimeout(() => setBurst(false), 2400)
    }
  }
  const onPass = (p) => setSeen((s) => [...s, p.id])
  const onUnmatch = (id) => {
    const p = PROFILES.find((x) => x.id === id)
    if (!window.confirm(`Unmatch with ${p.name}? Your chat will be deleted and you won’t see each other again.`)) return
    setMatches((m) => m.filter((x) => x !== id))
    setChats((c) => { const rest = { ...c }; delete rest[id]; return rest })
    setOpen(null)
    setToast(`You unmatched with ${p.name}`)
  }
  const onReset = () => setSeen([])
  const onPlan = (plan) => setPlans((x) => [...x, plan])
  const onCheckin = (id) => { setPlans(plans.map((x) => (x.id === id ? { ...x, checked: true } : x))); setToast('Glad you’re safe. Hope it went well!') }
  const onShareAnswer = (t) => {
    setPosts([{ id: Date.now(), author: profile.name, hue: 330, text: t, photo: '', ts: Date.now(), likes: 0, liked: false, comments: [], mine: true }, ...posts])
    setToast('Shared to Moments')
  }

  const onSend = (id, text) => {
    setChats((c) => ({ ...c, [id]: [...(c[id] || []), { from: 'me', text }] }))
    setTimeout(() => {
      setChats((c) => {
        const list = c[id] || []
        const reply = REPLIES[Math.floor(list.length / 2) % REPLIES.length]
        return { ...c, [id]: [...list, { from: 'them', text: reply }] }
      })
    }, 1100)
  }

  const go = (t) => { setTab(t); setOpen(null) }

  if (session === undefined || (session && profile === undefined)) {
    return <div className="app gate"><main><p className="muted">Loading…</p></main></div>
  }
  if (!session) {
    if (view === 'home') return <Home onStart={(m) => { setAuthMode(m); setView('auth') }} />
    return <Auth startMode={authMode} onBack={() => setView('home')} />
  }
  if (!profile || editing) {
    return (
      <ProfileSetup account={account} initial={profile} onCancel={profile ? () => setEditing(false) : null}
        onDone={async (p) => { await saveProfile(session.user.id, p); setProfile(p); setEditing(false) }} />
    )
  }

  return (
    <div className="app">
      <header className="top bar">
        <span className="logo"><i aria-hidden="true" />Lovers Corner</span>
        <button className="me-btn" onClick={() => go('you')} aria-label="Your profile">{profile.photo ? <img src={profile.photo} alt="" /> : profile.name[0]}</button>
      </header>
      <main>
        {tab === 'home' && <Dashboard profile={profile} seen={seen} matches={matches} chats={chats} onGo={go} plans={plans} onCheckin={onCheckin} qa={qa} onAnswer={setQa} onShareAnswer={onShareAnswer} onEdit={() => setEditing(true)} onOpenChat={(id) => { setTab('matches'); setOpen(id) }} />}
        {tab === 'discover' && (
          <>
            <div className="seg" role="group" aria-label="Discover view">
              <button className={dview === 'cards' ? 'on' : ''} aria-pressed={dview === 'cards'} onClick={() => setDview('cards')}><Icon name="layers" size={16} />Cards</button>
              <button className={dview === 'map' ? 'on' : ''} aria-pressed={dview === 'map'} onClick={() => setDview('map')}><Icon name="pin" size={16} />Map</button>
            </div>
            {dview === 'cards'
              ? <Discover mine={mine} seen={seen} loc={loc} onLike={onLike} onPass={onPass} onReset={onReset} />
              : <Nearby mine={mine} loc={loc} setLoc={setLoc} seen={seen} matches={matches} onLike={onLike} onPass={onPass} onOpenChat={(id) => { setTab('matches'); setOpen(id) }} />}
          </>
        )}
        {tab === 'communities' && <Communities comms={comms} setComms={setComms} profile={profile} mine={mine} toast={setToast} />}
        {tab === 'moments' && <Moments profile={profile} posts={posts} setPosts={setPosts} toast={setToast} />}
        {tab === 'market' && <Market profile={profile} listings={listings} setListings={setListings} saved={saved} setSaved={setSaved} toast={setToast} />}
        {tab === 'matches' && (open
          ? <Chat id={open} messages={chats[open] || []} onSend={onSend} onBack={() => setOpen(null)} onUnmatch={onUnmatch} mine={mine} loc={loc} listings={listings} onPlan={onPlan} toast={setToast} />
          : <Matches matches={matches} chats={chats} onOpen={setOpen} onUnmatch={onUnmatch} />)}
        {tab === 'you' && <You look={look} setLook={setLook} profile={profile} account={account} onEdit={() => setEditing(true)} onSignOut={() => { supabase.auth.signOut(); setView('home'); setTab('home') }} onDelete={() => { if (window.confirm('Delete your account and all saved data on this device? This can’t be undone.')) { supabase.from('profiles').delete().eq('id', session.user.id).then(() => supabase.auth.signOut()); setProfile(null); setSeen([]); setMatches([]); setChats({}); setPosts(SEED_POSTS); setListings(SEED_LISTINGS); setSaved([]); setLoc(null); setComms(SEED_COMMS); setPlans([]); setQa(null); setView('home'); setTab('home') } }} />}
      </main>
      {burst && <div className="burst" aria-hidden="true">{Array.from({ length: 14 }, (_, i) => <span key={i} style={{ '--i': i }}>♥</span>)}</div>}
      {toast && <div className="toast" role="status">{toast}</div>}
      <nav className="tabs" aria-label="Main">
        {[['home', 'Home', 'home'], ['discover', 'Discover', 'compass'], ['moments', 'Moments', 'image'], ['market', 'Market', 'bag'], ['communities', 'Groups', 'users'], ['matches', 'Matches', 'heart']].map(([k, label, icon]) => (
          <button key={k} className={tab === k ? 'active' : ''} aria-current={tab === k ? 'page' : undefined} onClick={() => go(k)}>
            <span className="ti"><Icon name={icon} />{k === 'matches' && matches.length > 0 && <b className="badge" aria-label={`${matches.length} matches`}>{matches.length}</b>}</span>
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}
