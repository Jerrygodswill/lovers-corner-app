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
