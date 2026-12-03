import { createClient } from '@supabase/supabase-js'
import { demoClient } from './demo'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY
// With no database keys (or with ?demo in the address), the app runs on sample data kept in this browser.
export const demo = !(url && key) || new URLSearchParams(location.search).has('demo')
export const configured = true
export const supabase = demo ? demoClient : createClient(url, key)
