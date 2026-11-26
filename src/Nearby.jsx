import { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { AREAS } from './data'
import { km, distLabel, grad } from './utils'
import { IconButton } from './Icon'

export default function Nearby({ people: everyone, mine, loc, setLoc, seen, matches, onLike, onPass, onOpenChat }) {
  const [radius, setRadius] = useState(15)
  const [sel, setSel] = useState(null)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const divRef = useRef(null)
  const mapRef = useRef(null)
  const layerRef = useRef(null)

  const people = useMemo(() => {
    if (!loc) return []
    return everyone
      .filter((p) => p.lat != null && (!seen.includes(p.id) || matches.includes(p.id)))
      .map((p) => ({ ...p, d: km(loc, p) }))
      .filter((p) => p.d <= radius)
      .sort((a, b) => a.d - b.d)
  }, [everyone, loc, radius, seen, matches])
  const person = people.find((p) => p.id === sel)
  const shared = (p) => p.interests.filter((i) => mine.includes(i)).length

  const locate = () => {
    if (!navigator.geolocation) return setErr('Your browser doesn’t support location. Choose your area instead.')
    setBusy(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setBusy(false); setErr('')
        // Round to 2 decimals (about 1 km) so the exact position is never stored
        setLoc({ lat: Math.round(pos.coords.latitude * 100) / 100, lng: Math.round(pos.coords.longitude * 100) / 100, label: 'Your area (approximate)' })
      },
      (e) => { setBusy(false); setErr(e.code === 1 ? 'Location permission was denied. Choose your area below instead.' : 'We couldn’t get your location. Choose your area below instead.') },
      { timeout: 10000, maximumAge: 600000 },
    )
  }

  // create the map once a location is set
  useEffect(() => {
    if (!loc || !divRef.current) return
    const map = L.map(divRef.current).setView([loc.lat, loc.lng], 12)
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© OpenStreetMap contributors' }).addTo(map)
    layerRef.current = L.layerGroup().addTo(map)
    mapRef.current = map
    return () => { map.remove(); mapRef.current = null; layerRef.current = null }
  }, [loc])

  // draw the radius, "you" and people pins
  useEffect(() => {
    const map = mapRef.current, layer = layerRef.current
    if (!map || !layer) return
    layer.clearLayers()
    const css = getComputedStyle(document.documentElement)
    const brand = css.getPropertyValue('--brand').trim()
    const ink = css.getPropertyValue('--ink').trim()
    L.circle([loc.lat, loc.lng], { radius: radius * 1000, color: brand, weight: 1.5, fillOpacity: 0.07 }).addTo(layer)
    L.circleMarker([loc.lat, loc.lng], { radius: 7, color: '#fff', weight: 2, fillColor: ink, fillOpacity: 1 }).bindTooltip('You (approximate area)').addTo(layer)
    people.forEach((p) => {
      const el = document.createElement('span')
      el.className = 'pin' + (p.id === sel ? ' sel' : '')
      el.textContent = p.name[0]
      el.style.background = grad(p.hue)
      L.marker([p.lat, p.lng], { icon: L.divIcon({ className: 'pin-wrap', html: el, iconSize: [38, 38], iconAnchor: [19, 19] }), title: p.name })
        .on('click', () => setSel(p.id)).addTo(layer)
    })
  }, [loc, radius, people, sel])

  // zoom to the chosen radius
  useEffect(() => {
    if (mapRef.current && loc) mapRef.current.fitBounds(L.latLng(loc.lat, loc.lng).toBounds(radius * 2000), { padding: [16, 16] })
  }, [loc, radius])

  if (!loc) {
    return (
      <section className="panel">
        <h3>See who’s nearby</h3>
        <p className="muted">Share your approximate location to see people around you on a map. We round it, so your exact spot is never used, and you can turn it off any time.</p>
        <button className="btn" onClick={locate} disabled={busy}>{busy ? 'Finding you…' : 'Use my location'}</button>
        <label className="field area"><span>Or choose your area</span>
          <select defaultValue="" onChange={(e) => { const a = AREAS.find((x) => x.name === e.target.value); if (a) setLoc({ lat: a.lat, lng: a.lng, label: a.name }) }}>
            <option value="" disabled>Choose an area</option>
            {AREAS.map((a) => <option key={a.name}>{a.name}</option>)}
          </select>
        </label>
        {err && <em className="err" role="alert">{err}</em>}
      </section>
    )
  }

  return (
    <div className="nearby">
      <div className="map-bar"><span>📍 {loc.label}</span><button className="link small" onClick={() => { setLoc(null); setSel(null) }}>Stop sharing location</button></div>
      <label className="range">Within {radius} km
        <input type="range" min="1" max="30" value={radius} onChange={(e) => setRadius(Number(e.target.value))} />
      </label>
      <div ref={divRef} className="map" role="region" aria-label="Map of people nearby" />

      {person && (
        <section className="panel sel-card">
          <div className="panel-head"><h3>{person.name}, {person.age}</h3><button className="link small" onClick={() => setSel(null)}>Close</button></div>
          <p className="muted">{person.job} · {distLabel(person.d)} · {shared(person)} shared interest{shared(person) === 1 ? '' : 's'}</p>
          <p>{person.bio}</p>
          <div className="actions">
            {matches.includes(person.id)
              ? <button className="btn" onClick={() => onOpenChat(person.id)}>Open chat</button>
              : <><IconButton name="x" label="Pass" size={24} className="lg" onClick={() => { onPass(person); setSel(null) }} /><IconButton name="heart" label="Like" size={24} className="lg primary" onClick={() => { onLike(person); setSel(null) }} /></>}
          </div>
        </section>
      )}

      <p className="muted small count">{people.length} {people.length === 1 ? 'person' : 'people'} within {radius} km</p>
      {people.length === 0 && <p className="muted">No one in range yet. Try a larger distance or a different area.</p>}
      <ul className="list">
        {people.map((p) => (
          <li key={p.id}>
            <button className="row" onClick={() => setSel(p.id)}>
              <div className="avatar" style={{ width: 44, height: 44, background: grad(p.hue) }} aria-hidden="true">{p.name[0]}</div>
              <span><strong>{p.name}, {p.age}{matches.includes(p.id) ? ' · Matched' : ''}</strong><small>{distLabel(p.d)} · {shared(p)} shared</small></span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
