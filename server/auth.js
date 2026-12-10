import {
  createServerClient,
  parseCookieHeader,
  serializeCookieHeader,
} from '@supabase/ssr'

export function createRequestAuthClient(request, response) {
  const { SUPABASE_URL, SUPABASE_ANON_KEY } = process.env
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error('Set SUPABASE_URL and SUPABASE_ANON_KEY to enable account authentication.')
  }

  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return parseCookieHeader(request.headers.cookie ?? '')
      },
      setAll(cookiesToSet, headers) {
        const secure = process.env.NODE_ENV === 'production'
        for (const { name, value, options } of cookiesToSet) {
          response.append('Set-Cookie', serializeCookieHeader(name, value, {
            ...options,
            httpOnly: true,
            secure,
            sameSite: 'lax',
            path: '/',
          }))
        }
        for (const [name, value] of Object.entries(headers)) {
          response.setHeader(name, value)
        }
      },
    },
  })
}
