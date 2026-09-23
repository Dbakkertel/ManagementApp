import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Zonder VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY draait de app volledig lokaal (localStorage).
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const supabase: SupabaseClient | null = url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null
export const cloudMode = supabase !== null
