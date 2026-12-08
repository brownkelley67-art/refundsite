import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'
import { createApp } from './app.js'

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, PORT = '3001' } = process.env

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before starting the API.')
}

if (!process.env.CLIENT_ORIGIN) {
  throw new Error('Set CLIENT_ORIGIN to the exact frontend origin before starting the API.')
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

const app = createApp({ supabase })
app.listen(Number(PORT), () => {
  console.log(`Express API listening on port ${PORT}`)
})
