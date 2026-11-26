import { createClient } from '@supabase/supabase-js'

// Only the publishable key belongs here. Never put a secret key or the database password in the app.
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
)
