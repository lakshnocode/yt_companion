import connectToDatabase from '../../../lib/mongo'
import { ensureYoutubeForUser } from '../../../lib/youtubeClient'
import { ObjectId } from 'mongodb'
import cookie from 'cookie'

export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') return res.status(405).end()
    const { parentId, text } = req.body || {}
    const cookies = cookie.parse(req.headers.cookie || '')
    const uid = cookies.uid
    if (!uid) return res.status(401).json({ error: 'not signed in' })

    const db = await connectToDatabase()
    const user = await db.collection('users').findOne({ _id: new ObjectId(uid) })
    const { youtube } = await ensureYoutubeForUser(user)

    const response = await youtube.comments.insert({
      part: ['snippet'],
      requestBody: {
        snippet: { parentId, textOriginal: text }
      }
    })

    await db.collection('events').insertOne({ userId: user._id, videoId: process.env.VIDEO_ID, action: 'reply_comment', meta: { parentId }, createdAt: new Date() })
    res.json({ reply: response.data })
  } catch (e) {
    console.error('POST REPLY ERROR', e)
    res.status(500).json({ error: e.message })
  }
}
