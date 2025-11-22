import { google } from 'googleapis'
import connectToDatabase from './mongo'
import { createOAuthClient } from './oauth'

export async function ensureYoutubeForUser(user) {
  const oauth2Client = createOAuthClient()
  const creds = {}
  if (user.refreshToken) creds.refresh_token = user.refreshToken
  if (user.accessToken) creds.access_token = user.accessToken
  oauth2Client.setCredentials(creds)

  try {
    const res = await oauth2Client.getAccessToken()
    if (res && res.token) oauth2Client.setCredentials({ access_token: res.token })
  } catch (e) {
    console.warn('token refresh issue', e?.message || e)
  }

  try {
    const db = await connectToDatabase()
    const toSave = {}
    const c = oauth2Client.credentials || {}
    if (c.access_token) toSave.accessToken = c.access_token
    if (c.expiry_date) toSave.tokenExpiry = new Date(c.expiry_date)
    if (Object.keys(toSave).length && user._id) {
      await db.collection('users').updateOne({ _id: user._id }, { $set: toSave })
    }
  } catch (e) {
    console.warn('persist token fail', e?.message || e)
  }

  const youtube = google.youtube({ version: 'v3', auth: oauth2Client })
  return { youtube, oauth2Client }
}
