import { google } from 'googleapis'

export function createOAuthClient() {
  const redirect = (process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000') + '/api/auth/callback'
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    redirect
  )
}
