import { supabase } from './supabaseClient'

const fromRow = async (r) => {
  let photo = ''
  if (r.photo_path) {
    const { data } = await supabase.storage.from('photos').createSignedUrl(r.photo_path, 3600)
    photo = data?.signedUrl || ''
  }
  return {
    name: r.name, age: r.age, gender: r.gender || '', lookingFor: r.looking_for || '',
    city: r.city || '', bio: r.bio || '', interests: r.interests || [], photo,
  }
}

export const loadProfile = async (uid) => {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', uid).maybeSingle()
  if (error) { console.error('Could not load profile', error); return null }
  return data ? fromRow(data) : null
}

export const saveProfile = async (uid, p) => {
  let photo_path
  if (p.photo && p.photo.startsWith('data:')) {
    const blob = await (await fetch(p.photo)).blob()
    photo_path = `${uid}/avatar-${Date.now()}.jpg`
    const { error } = await supabase.storage.from('photos').upload(photo_path, blob, { contentType: 'image/jpeg' })
    if (error) throw error
  }
  const row = {
    id: uid, name: p.name, age: p.age, gender: p.gender, looking_for: p.lookingFor,
    city: p.city, bio: p.bio, interests: p.interests, updated_at: new Date().toISOString(),
  }
  if (photo_path) row.photo_path = photo_path
  const { error } = await supabase.from('profiles').upsert(row)
  if (error) throw error
}
