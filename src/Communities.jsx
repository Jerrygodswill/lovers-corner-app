import { useState } from 'react'
import { ALL_INTERESTS, COMM_CATS, COMM_ICONS, PROFILES } from './data'
import { timeAgo, grad } from './utils'
import { IconButton } from './Icon'

const hue = (id) => (id * 47) % 360

function Create({ profile, comms, onCreate, onCancel }) {
  const [f, setF] = useState({ name: '', icon: COMM_ICONS[0], cat: '', tags: [], desc: '', agree: false })
  const [err, setErr] = useState({})
  const up = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  const toggleTag = (t) => setF({ ...f, tags: f.tags.includes(t) ? f.tags.filter((x) => x !== t) : [...f.tags, t] })
  const submit = (e) => {
    e.preventDefault()
    const er = {}
    const name = f.name.trim()
    if (name.length < 3 || name.length > 40) er.name = 'Use 3 to 40 characters for the name.'
    else if (comms.some((c) => c.name.toLowerCase() === name.toLowerCase())) er.name = 'A community with that name already exists.'
    if (!f.cat) er.cat = 'Pick a category.'
    if (!f.tags.length) er.tags = 'Pick at least one interest so like minds can find you.'
    if (f.desc.trim().length < 10) er.desc = 'Describe your community in at least 10 characters.'
    if (!f.agree) er.agree = 'Please agree to keep it respectful.'
    setErr(er)
    if (Object.keys(er).length) return
    onCreate({ id: Date.now(), name, icon: f.icon, cat: f.cat, tags: f.tags, desc: f.desc.trim(), host: profile.name, mine: true, members: 1, sample: [], joined: true, posts: [] })
  }
  const E = ({ k }) => (err[k] ? <em className="err" role="alert">{err[k]}</em> : null)
  return (
    <form className="form" onSubmit={submit} noValidate>
      <button type="button" className="link" onClick={onCancel}>← Back</button>
      <h2>Create a community</h2>
      <label className="field"><span>Community name</span><input value={f.name} maxLength={40} onChange={up('name')} /><E k="name" /></label>
      <div className="field"><span>Icon</span>
        <div className="chips" role="group" aria-label="Icon">
          {COMM_ICONS.map((i) => <button type="button" key={i} className={'chip icon' + (f.icon === i ? ' on' : '')} aria-pressed={f.icon === i} onClick={() => setF({ ...f, icon: i })}>{i}</button>)}
        </div></div>
      <label className="field"><span>Category</span>
        <select value={f.cat} onChange={up('cat')}><option value="">Choose one</option>{COMM_CATS.map((c) => <option key={c}>{c}</option>)}</select><E k="cat" /></label>
      <div className="field"><span>Interests it’s about</span>
        <div className="chips">{ALL_INTERESTS.map((t) => <button type="button" key={t} className={'chip' + (f.tags.includes(t) ? ' on' : '')} aria-pressed={f.tags.includes(t)} onClick={() => toggleTag(t)}>{t}</button>)}</div><E k="tags" /></div>
      <label className="field"><span>What’s it about?</span><textarea rows="3" maxLength={200} value={f.desc} onChange={up('desc')} /><small className="muted">{f.desc.length}/200</small><E k="desc" /></label>
      <label className="check"><input type="checkbox" checked={f.agree} onChange={up('agree')} /><span>I’m 18 or older and will keep this community respectful, with no harassment, hate or scams.</span></label>
      <E k="agree" />
      <button className="btn" type="submit">Create community</button>
    </form>
  )
}

function Detail({ c, profile, onBack, onJoin, onLeave, onPost, onDeletePost, onReport, onDisband }) {
  const [text, setText] = useState('')
  const submit = (e) => { e.preventDefault(); if (text.trim()) { onPost(c, text.trim()); setText('') } }
  const members = c.sample.map((id) => PROFILES.find((p) => p.id === id)).filter(Boolean)
  return (
    <div className="cdetail">
      <button className="link" onClick={onBack}>← All communities</button>
      <div className="chead">
        <span className="cicon big" style={{ background: grad(hue(c.id)) }} aria-hidden="true">{c.icon}</span>
        <div><h2>{c.name}</h2><span className="muted">{c.cat} · {c.members} member{c.members === 1 ? '' : 's'} · Hosted by {c.host}</span></div>
      </div>
      <p className="bio">{c.desc}</p>
      <div className="chips">{c.tags.map((t) => <span key={t} className="chip on">{t}</span>)}</div>
      <div className="actions">
        {c.mine
          ? <button className="btn ghost" onClick={() => onDisband(c)}>Delete community</button>
          : c.joined
            ? <button className="btn ghost" onClick={() => onLeave(c)}>Leave</button>
            : <button className="btn" onClick={() => onJoin(c)}>Join community</button>}
      </div>

      {(members.length > 0 || c.joined) && (
        <div className="mem">
          {members.map((m) => <span key={m.id} className="avatar" title={m.name} style={{ width: 34, height: 34, background: grad(m.hue) }}>{m.name[0]}</span>)}
          {c.joined && <span className="avatar" title="You" style={{ width: 34, height: 34, background: grad(330) }}>{profile.name[0]}</span>}
          <small className="muted">Members include {members.map((m) => m.name).concat(c.joined ? ['you'] : []).join(', ')}</small>
        </div>
      )}

      <h3 className="bh">Community board</h3>
      {c.joined
        ? <form className="boardform" onSubmit={submit}>
            <input value={text} maxLength={300} onChange={(e) => setText(e.target.value)} placeholder="Say something to the group" aria-label="Post to the board" />
            <IconButton name="send" label="Post to the board" className="primary" type="submit" />
          </form>
        : <p className="notice">Join this community to post on its board.</p>}
      {c.posts.length === 0 && <p className="muted">No posts yet. Start the conversation.</p>}
      {c.posts.map((p) => (
        <article key={p.id} className="bpost">
          <p><strong>{p.by}</strong> <small className="muted">{timeAgo(p.ts)}</small></p>
          <p>{p.text}</p>
          {(p.mine || c.mine)
            ? <IconButton name="trash" label="Delete post" className="sm" onClick={() => onDeletePost(c, p.id)} />
            : <IconButton name="flag" label="Report post" className="sm" onClick={() => onReport(c, p.id)} />}
        </article>
      ))}
    </div>
  )
}

export default function Communities({ comms, setComms, profile, mine, toast }) {
  const [mode, setMode] = useState('list')
  const [openId, setOpenId] = useState(null)
  const [cat, setCat] = useState('All')
  const [q, setQ] = useState('')

  const upd = (id, fn) => setComms(comms.map((c) => (c.id === id ? fn(c) : c)))
  const join = (c) => { upd(c.id, (x) => ({ ...x, joined: true, members: x.members + 1 })); toast(`You joined ${c.name}`) }
  const leave = (c) => { upd(c.id, (x) => ({ ...x, joined: false, members: Math.max(0, x.members - 1) })); toast(`You left ${c.name}`) }
  const overlap = (c) => c.tags.filter((t) => mine.includes(t))
  const open = comms.find((c) => c.id === openId)

  if (mode === 'create') {
    return <Create profile={profile} comms={comms} onCancel={() => setMode('list')}
      onCreate={(c) => { setComms([c, ...comms]); setMode('list'); setOpenId(c.id); toast(`${c.name} is live`) }} />
  }
  if (open) {
    return <Detail c={open} profile={profile} onBack={() => setOpenId(null)} onJoin={join} onLeave={leave}
      onPost={(c, text) => upd(c.id, (x) => ({ ...x, posts: [{ id: Date.now(), by: profile.name, text, ts: Date.now(), mine: true }, ...x.posts] }))}
      onDeletePost={(c, pid) => upd(c.id, (x) => ({ ...x, posts: x.posts.filter((p) => p.id !== pid) }))}
      onReport={(c, pid) => { upd(c.id, (x) => ({ ...x, posts: x.posts.filter((p) => p.id !== pid) })); toast('Thanks. We’ll review this post.') }}
      onDisband={(c) => { if (window.confirm(`Delete ${c.name}? Its board and members will be removed.`)) { setComms(comms.filter((x) => x.id !== c.id)); setOpenId(null) } }} />
  }

  const term = q.trim().toLowerCase()
  const shown = comms.filter((c) =>
    (cat === 'All' || (cat === 'Joined' ? c.joined : c.cat === cat)) &&
    (c.name + ' ' + c.desc).toLowerCase().includes(term))
  const suggested = cat === 'All' && !term
    ? comms.filter((c) => !c.joined && overlap(c).length).sort((a, b) => overlap(b).length - overlap(a).length).slice(0, 2)
    : []

  const Row = ({ c }) => (
    <li className="crow">
      <button className="ccard" onClick={() => setOpenId(c.id)}>
        <span className="cicon" style={{ background: grad(hue(c.id)) }} aria-hidden="true">{c.icon}</span>
        <span><strong>{c.name}</strong><small>{c.cat} · {c.members} members</small></span>
      </button>
      {c.mine ? <span className="muted small">Yours</span>
        : c.joined ? <button className="btn ghost sm" onClick={() => leave(c)}>Joined ✓</button>
        : <button className="btn sm" onClick={() => join(c)}>Join</button>}
    </li>
  )

  return (
    <div className="comms">
      <div className="panel-head"><h2>Communities</h2><IconButton name="plus" label="Create a community" className="primary" onClick={() => setMode('create')} /></div>
      <p className="bio">Find your people. Join a community or start your own around what you love.</p>
      <input className="search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search communities" aria-label="Search communities" />
      <div className="chips cats" role="group" aria-label="Filter">
        {['All', 'Joined', ...COMM_CATS].map((c) => <button key={c} className={'chip' + (cat === c ? ' on' : '')} aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>)}
      </div>

      {suggested.length > 0 && (
        <section className="panel">
          <h3>Suggested for you</h3>
          <div>{suggested.map((c) => <div key={c.id}><ul className="clist"><Row c={c} /></ul><p className="muted small why2">Because you like {overlap(c).join(', ')}</p></div>)}</div>
        </section>
      )}

      {shown.length === 0
        ? <p className="muted">{cat === 'Joined' ? 'You haven’t joined any communities yet.' : 'No communities match. Try another search, or create one.'}</p>
        : <ul className="clist">{shown.map((c) => <Row key={c.id} c={c} />)}</ul>}
    </div>
  )
}
