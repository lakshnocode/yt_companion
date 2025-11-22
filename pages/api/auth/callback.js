import { createOAuthClient } from '../../../lib/oauth'
import connectToDatabase from '../../../lib/mongo'
import cookie from 'cookie'
import { google } from 'googleapis'

export default async function handler(req, res) {
  try {
    const { code } = req.query
    if (!code) return res.status(400).send('Missing code')
    const oauth2Client = createOAuthClient()
    const { tokens } = await oauth2Client.getToken(code)
    oauth2Client.setCredentials(tokens)

    const people = google.people('v1')
    const me = await people.people.get({
      resourceName: 'people/me',
      personFields: 'emailAddresses,names',
      auth: oauth2Client
    })

    const email = me.data.emailAddresses?.[0]?.value
    const name = me.data.names?.[0]?.displayName

    const db = await connectToDatabase()
    const now = new Date()
    const update = {
      $set: {
        googleId: email,
        email,
        name,
        accessToken: tokens.access_token || null,
        tokenExpiry: tokens.expiry_date ? new Date(tokens.expiry_date) : null,
        updatedAt: now
      }
    }
    if (tokens.refresh_token) update.$set.refreshToken = tokens.refresh_token

    const result = await db.collection('users').findOneAndUpdate(
      { email },
      { ...update, $setOnInsert: { createdAt: now } },
      { upsert: true, returnDocument: 'after' }
    )

    const user = result.value
    res.setHeader('Set-Cookie', cookie.serialize('uid', String(user._id), {
      httpOnly: true,
      path: '/',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 30
    }))

    res.redirect('/')
  } catch (e) {
    console.error('AUTH CALLBACK ERROR', e)
    res.status(500).json({ error: e.message })
  }
}
