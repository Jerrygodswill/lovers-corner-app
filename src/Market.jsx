import { useState } from 'react'
import { MARKET_CATS } from './data'
import { readImage, naira, grad } from './utils'
import { IconButton, PhotoButton } from './Icon'

function Art({ l, big }) {
  return l.photo
    ? <img className={'lart' + (big ? ' big' : '')} src={l.photo} alt={l.title} />
    : <div className={'lart' + (big ? ' big' : '')} style={{ background: grad(l.hue) }} aria-hidden="true">{l.art}</div>
}

function Sell({ profile, onSave, onCancel }) {
  const [f, setF] = useState({ title: '', price: '', cat: '', desc: '', photo: '' })
  const [err, setErr] = useState({})
  const up = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const pick = async (e) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    try { setF({ ...f, photo: await readImage(file, 600) }); setErr({ ...err, photo: '' }) } catch (x) { setErr({ ...err, photo: x.message }) }
  }
  const submit = (e) => {
    e.preventDefault()
    const er = {}
    const price = Number(f.price)
    if (f.title.trim().length < 3) er.title = 'Give your listing a title (3+ characters).'
    if (!Number.isInteger(price) || price < 0 || price > 10000000) er.price = 'Enter a whole-number price in naira.'
    if (!f.cat) er.cat = 'Pick a category.'
    if (f.desc.trim().length < 10) er.desc = 'Describe it in at least 10 characters.'
    setErr(er)
    if (Object.keys(er).length) return
    onSave({ id: Date.now(), title: f.title.trim(), price, cat: f.cat, desc: f.desc.trim(), photo: f.photo, seller: profile.name, hue: 330, art: '🛍️', mine: true })
  }
  const E = ({ k }) => (err[k] ? <em className="err" role="alert">{err[k]}</em> : null)
  return (
    <form className="form" onSubmit={submit} noValidate>
      <h2>Sell something</h2>
      <label className="field"><span>Title</span><input value={f.title} maxLength={60} onChange={up('title')} /><E k="title" /></label>
      <label className="field"><span>Price (₦)</span><input type="number" inputMode="numeric" min="0" value={f.price} onChange={up('price')} /><E k="price" /></label>
      <label className="field"><span>Category</span>
        <select value={f.cat} onChange={up('cat')}><option value="">Choose one</option>{MARKET_CATS.map((c) => <option key={c}>{c}</option>)}</select><E k="cat" /></label>
      <label className="field"><span>Description</span><textarea rows="4" maxLength={300} value={f.desc} onChange={up('desc')} /><E k="desc" /></label>
      <div className="field"><span>Photo (optional)</span>
        {f.photo && <img className="lart big" src={f.photo} alt="Listing preview" />}
        <PhotoButton onPick={pick} has={!!f.photo} /><E k="photo" /></div>
      <div className="actions"><button type="button" className="btn ghost" onClick={onCancel}>Cancel</button><button className="btn" type="submit">List it</button></div>
    </form>
  )
}

export default function Market({ profile, listings, setListings, saved, setSaved, toast }) {
  const [cat, setCat] = useState('All')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(null)
  const [selling, setSelling] = useState(false)

  const toggleSave = (id) => setSaved(saved.includes(id) ? saved.filter((x) => x !== id) : [...saved, id])
  const shown = listings.filter((l) =>
    (cat === 'All' || (cat === 'Saved' ? saved.includes(l.id) : l.cat === cat)) &&
    (l.title + ' ' + l.desc).toLowerCase().includes(q.trim().toLowerCase()))
  const item = listings.find((l) => l.id === open)

  if (selling) return <Sell profile={profile} onCancel={() => setSelling(false)} onSave={(l) => { setListings([l, ...listings]); setSelling(false); toast('Your listing is live') }} />

  if (item) {
    return (
      <div className="detail">
        <button className="link" onClick={() => setOpen(null)}>← Back to Market</button>
        <Art l={item} big />
        <div className="who"><h2>{item.title}</h2></div>
        <p className="price">{naira(item.price)}</p>
        <p className="muted">{item.cat} · Sold by {item.seller}</p>
        <p className="bio">{item.desc}</p>
        <div className="actions">
          {item.mine
            ? <IconButton name="trash" label="Remove listing" onClick={() => { setListings(listings.filter((l) => l.id !== item.id)); setOpen(null) }} />
            : <button className="btn" onClick={() => toast(`Request sent to ${item.seller}`)}>Message seller</button>}
          <IconButton name="heart" label={saved.includes(item.id) ? 'Saved' : 'Save'} aria-pressed={saved.includes(item.id)} onClick={() => toggleSave(item.id)} />
        </div>
        <p className="notice">Safety: meet in public places and never pay a stranger in advance. Lovers Corner doesn’t process payments yet.</p>
        {!item.mine && <IconButton name="flag" label="Report this listing" className="sm" onClick={() => { setListings(listings.filter((l) => l.id !== item.id)); setOpen(null); toast('Thanks. We’ll review this listing.') }} />}
      </div>
    )
  }

  return (
    <div className="market">
      <div className="panel-head"><h2>Market</h2><IconButton name="plus" label="Sell something" className="primary" onClick={() => setSelling(true)} /></div>
      <p className="bio">Gifts, date ideas and experiences from people and businesses near you.</p>
      <input className="search" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the market" aria-label="Search the market" />
      <div className="chips cats" role="group" aria-label="Categories">
        {['All', ...MARKET_CATS, 'Saved'].map((c) => (
          <button key={c} className={'chip' + (cat === c ? ' on' : '')} aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>
      {shown.length === 0 ? <p className="muted">Nothing matches. Try another category or search.</p> : (
        <ul className="grid">
          {shown.map((l) => (
            <li key={l.id}>
              <button className="lcard" onClick={() => setOpen(l.id)}>
                <Art l={l} />
                <strong>{l.title}</strong>
                <span className="price">{naira(l.price)}</span>
                <small>{l.seller}{saved.includes(l.id) ? ' · ♥' : ''}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
