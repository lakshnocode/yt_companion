import connectToDatabase from '../../../lib/mongo'
import { ensureYoutubeForUser } from '../../../lib/youtubeClient'
import { ObjectId } from 'mongodb'
import cookie from 'cookie'

export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') return res.status(405).end()
    const { title, description } = req.body || {}
    const cookies = cookie.parse(req.headers.cookie || '')
    const uid = cookies.uid
    if (!uid) return res.status(401).json({ error: 'not signed in' })

    const db = await connectToDatabase()
    const user = await db.collection('users').findOne({ _id: new ObjectId(uid) })
    const { youtube } = await ensureYoutubeForUser(user)
    const videoId = process.env.VIDEO_ID

    const existing = await youtube.videos.list({ part: ['snippet'], id: [videoId] })
    const snippet = existing.data.items[0].snippet
    if (title) snippet.title = title
    if (description) snippet.description = description

    const response = await youtube.videos.update({ part: ['snippet'], requestBody: { id: videoId, snippet } })

    await db.collection('events').insertOne({ userId: user._id, videoId, action: 'update_video', meta: { title, description }, createdAt: new Date() })
    res.json({ updated: response.data })
  } catch (e) {
    console.error('UPDATE VIDEO ERROR', e)
    res.status(500).json({ error: e.message })
  }
}
