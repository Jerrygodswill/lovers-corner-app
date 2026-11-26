import { supabase } from './supabaseClient'

const hueOf = (id) => [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7)

const toPerson = async (r) => {
  let photo = ''
  if (r.photo_path) {
    const { data } = await supabase.storage.from('photos').createSignedUrl(r.photo_path, 3600)
    photo = data?.signedUrl || ''
  }
  return {
    id: r.id, name: r.name, age: r.age, job: r.city || '', city: r.city || '', hue: hueOf(r.id),
    bio: r.bio || '', interests: r.interests || [], photo, lat: null, lng: null,
  }
}

// Everyone except you, plus who you've already liked or passed and who you've matched with
export const loadPeople = async (myId) => {
  const [profiles, swipes, matches] = await Promise.all([
    supabase.from('profiles').select('*').neq('id', myId),
    supabase.from('swipes').select('target').eq('swiper', myId),
    supabase.from('matches').select('id,user_a,user_b'),
  ])
  if (profiles.error) throw profiles.error
  return {
    people: await Promise.all((profiles.data || []).map(toPerson)),
    seen: (swipes.data || []).map((x) => x.target),
    matches: (matches.data || []).map((m) => (m.user_a === myId ? m.user_b : m.user_a)),
    matchIds: Object.fromEntries((matches.data || []).map((m) => [m.user_a === myId ? m.user_b : m.user_a, m.id])),
  }
}

export const swipe = async (myId, targetId, liked) => {
  const { error } = await supabase.from('swipes').insert({ swiper: myId, target: targetId, liked })
  if (error && error.code !== '23505') throw error // 23505 = already swiped, fine
}

const pair = (a, b) => (a < b ? [a, b] : [b, a])

export const isMatched = async (myId, targetId) => {
  const [a, b] = pair(myId, targetId)
  const { data } = await supabase.from('matches').select('id').eq('user_a', a).eq('user_b', b).maybeSingle()
  return !!data
}

export const removeMatch = async (myId, targetId) => {
  const [a, b] = pair(myId, targetId)
  const { error } = await supabase.from('matches').delete().eq('user_a', a).eq('user_b', b)
  if (error) throw error
}
