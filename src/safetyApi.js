import { supabase } from './supabaseClient'
import { removeMatch } from './peopleApi'

// Blocking hides you from each other (enforced in the database) and ends any match
export const blockUser = async (myId, targetId) => {
  const { error } = await supabase.from('blocks').insert({ blocker: myId, blocked: targetId })
  if (error && error.code !== '23505') throw error // 23505 = already blocked
  try { await removeMatch(myId, targetId) } catch (e) { console.error(e) }
}

// Reports are write-only for members; you review them in the Supabase Table Editor
export const reportUser = async (myId, targetId, reason, details) => {
  const { error } = await supabase.from('reports').insert({
    reporter: myId, reported: targetId, reason, details: details || null,
  })
  if (error) throw error
}
