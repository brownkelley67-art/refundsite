import { createClient } from '@supabase/supabase-js'
import { createRequestAuthClient } from './auth.js'
import { createApp } from './app.js'

const { SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY } = process.env

if (!SUPABASE_URL || !SUPABASE_ANON_KEY || !SUPABASE_SERVICE_ROLE_KEY) {
  throw new Error('Set SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY in the Vercel project environment.')
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

export const app = createApp({
  supabase,
  authClientFactory: createRequestAuthClient,
  cronSecret: process.env.CRON_SECRET,
  kycEncryptionKey: process.env.KYC_ENCRYPTION_KEY,
  adminUserIds: process.env.ADMIN_USER_IDS,
})
