import { supabase } from './supabaseClient'

// Coordinates are rounded to 2 decimals (about 1 km) before they are saved
const round2 = (n) => Math.round(n * 100) / 100

export const saveLocation = async (uid, loc) => {
  const { error } = await supabase.from('locations').upsert({
    user_id: uid, lat: round2(loc.lat), lng: round2(loc.lng), share: true, updated_at: new Date().toISOString(),
  })
  if (error) throw error
}

export const clearLocation = async (uid) => {
  const { error } = await supabase.from('locations').delete().eq('user_id', uid)
  if (error) throw error
}

// Only your own row is readable by you; nobody can read anyone else's coordinates
export const loadMyLocation = async (uid) => {
  const { data } = await supabase.from('locations').select('lat,lng').eq('user_id', uid).maybeSingle()
  return data ? { lat: data.lat, lng: data.lng, label: 'Your area (approximate)' } : null
}

// { otherUserId: kilometres }, worked out inside the database so coordinates never leave it
export const loadDistances = async () => {
  const { data, error } = await supabase.rpc('nearby_people', { max_km: 50 })
  if (error) { console.error('Could not load distances', error); return {} }
  return Object.fromEntries((data || []).map((r) => [r.id, r.km]))
}
