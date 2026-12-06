import { supabase } from './supabaseClient'

// Turns a database row into the message shape the chat screen uses
export const toMsg = (row, myId) => ({
  id: row.id,
  from: row.sender === myId ? 'me' : 'them',
  text: row.body,
  ts: new Date(row.created_at).getTime(),
})

// Row Level Security means this only returns messages from your own matches
export const loadAllMessages = async () => {
  const { data, error } = await supabase.from('messages').select('*').order('created_at', { ascending: true }).limit(1000)
  if (error) { console.error('Could not load messages', error); return [] }
  return data || []
}

// { otherUserId: [messages] } from rows and the { otherUserId: matchId } map
export const groupMessages = (rows, matchIds, myId) => {
  const other = Object.fromEntries(Object.entries(matchIds).map(([o, m]) => [m, o]))
  const out = {}
  rows.forEach((r) => {
    const o = other[r.match_id]
    if (o) (out[o] = out[o] || []).push(toMsg(r, myId))
  })
  return out
}

export const sendMessage = async (matchId, myId, body) => {
  const { data, error } = await supabase.from('messages')
    .insert({ match_id: matchId, sender: myId, body: body.slice(0, 1000) }).select().single()
  if (error) throw error
  return data
}

// ---- read markers: remember how far each person has read in each chat ----
export const loadReads = async () => {
  const { data, error } = await supabase.from('chat_reads').select('match_id,read_at')
  if (error) { console.error('Could not load read markers', error); return [] }
  return data || []
}

// { otherUserId: timestamp(ms) }
export const groupReads = (rows, matchIds) => {
  const other = Object.fromEntries(Object.entries(matchIds).map(([o, m]) => [m, o]))
  const out = {}
  rows.forEach((r) => { if (other[r.match_id]) out[other[r.match_id]] = new Date(r.read_at).getTime() })
  return out
}

export const markRead = async (myId, matchId, ts) => {
  const { error } = await supabase.from('chat_reads')
    .upsert({ user_id: myId, match_id: matchId, read_at: new Date(ts).toISOString() })
  if (error) throw error
}
