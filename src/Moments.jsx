import { useState } from 'react'
import { readImage, timeAgo, grad } from './utils'
import Icon, { IconButton, PhotoButton } from './Icon'

function Post({ p, onLike, onComment, onReport, onDelete }) {
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const send = (e) => {
    e.preventDefault()
    if (!text.trim()) return
    onComment(p.id, text.trim())
    setText('')
  }
  return (
    <article className="post">
      <header>
        <div className="avatar" style={{ width: 40, height: 40, background: grad(p.hue) }} aria-hidden="true">{p.author[0]}</div>
        <span><strong>{p.author}</strong><small>{timeAgo(p.ts)}</small></span>
      </header>
      {p.photo
        ? <img className="media" src={p.photo} alt={`Photo shared by ${p.author}`} />
        : p.art && <div className="media art" style={{ background: grad(p.hue) }} aria-hidden="true">{p.art}</div>}
      {p.text && <p className="cap">{p.text}</p>}
      <div className="pacts">
        <button onClick={() => onLike(p.id)} aria-pressed={p.liked} aria-label="Like"><Icon name="heart" size={20} /> {p.likes}</button>
        <button onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Comments"><Icon name="message" size={20} /> {p.comments.length}</button>
        {p.mine
          ? <button onClick={() => onDelete(p.id)} aria-label="Delete post" title="Delete post"><Icon name="trash" size={20} /></button>
          : <button onClick={() => onReport(p.id)} aria-label="Report post" title="Report post"><Icon name="flag" size={20} /></button>}
      </div>
      {open && (
        <div className="comments">
          {p.comments.map((c, i) => <p key={i}><b>{c.by}</b> {c.text}</p>)}
          <form onSubmit={send}>
            <input value={text} maxLength={120} onChange={(e) => setText(e.target.value)} placeholder="Add a kind comment" aria-label="Comment" />
            <IconButton name="send" label="Post comment" className="primary" type="submit" />
          </form>
        </div>
      )}
    </article>
  )
}

export default function Moments({ profile, posts, setPosts, toast }) {
  const [text, setText] = useState('')
  const [photo, setPhoto] = useState('')
  const [err, setErr] = useState('')

  const pick = async (e) => {
    const f = e.target.files[0]
    e.target.value = ''
    if (!f) return
    try { setPhoto(await readImage(f)); setErr('') } catch (x) { setErr(x.message) }
  }
  const share = () => {
    if (!text.trim() && !photo) return setErr('Add a photo or write something first.')
    if (photo && posts.filter((p) => p.mine && p.photo).length >= 8) return setErr('You can keep up to 8 photo posts. Delete one to add more.')
    setPosts([{ id: Date.now(), author: profile.name, hue: 330, text: text.trim(), photo, ts: Date.now(), likes: 0, liked: false, comments: [], mine: true }, ...posts])
    setText(''); setPhoto(''); setErr('')
    toast('Shared to Moments')
  }
  const upd = (id, fn) => setPosts(posts.map((p) => (p.id === id ? fn(p) : p)))

  return (
    <div className="moments">
      <h2>Moments</h2>
      <p className="bio">Share a photo from your week and see what others are up to.</p>

      <section className="panel composer">
        <textarea rows="2" maxLength="200" value={text} onChange={(e) => setText(e.target.value)} placeholder="What’s happening in your corner?" aria-label="Caption" />
        {photo && <img className="media preview" src={photo} alt="Your photo preview" />}
        {err && <em className="err" role="alert">{err}</em>}
        <div className="actions">
          <PhotoButton onPick={pick} has={!!photo} />
          <IconButton name="send" label="Share to Moments" className="primary" onClick={share} />
        </div>
      </section>

      {posts.length === 0 && <p className="muted">Nothing here yet. Be the first to share.</p>}
      {posts.map((p) => (
        <Post key={p.id} p={p}
          onLike={(id) => upd(id, (x) => ({ ...x, liked: !x.liked, likes: x.likes + (x.liked ? -1 : 1) }))}
          onComment={(id, t) => upd(id, (x) => ({ ...x, comments: [...x.comments, { by: profile.name, text: t }] }))}
          onReport={(id) => { setPosts(posts.filter((x) => x.id !== id)); toast('Thanks. We’ll review this post.') }}
          onDelete={(id) => setPosts(posts.filter((x) => x.id !== id))} />
      ))}
    </div>
  )
}
