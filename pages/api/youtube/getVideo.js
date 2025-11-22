import connectToDatabase from '../../../lib/mongo'
import { ensureYoutubeForUser } from '../../../lib/youtubeClient'
import { ObjectId } from 'mongodb'
import cookie from 'cookie'

export default async function handler(req, res) {
  try {
    const cookies = cookie.parse(req.headers.cookie || '')
    const uid = cookies.uid
    if (!uid) return res.status(401).json({ error: 'not signed in' })

    const db = await connectToDatabase()
    const user = await db.collection('users').findOne({ _id: new ObjectId(uid) })
    if (!user) return res.status(401).json({ error: 'user not found' })

    const { youtube } = await ensureYoutubeForUser(user)
    const videoId = process.env.VIDEO_ID
    const resp = await youtube.videos.list({ part: ['snippet', 'statistics', 'contentDetails', 'status'], id: [videoId] })
    const item = resp.data.items ? resp.data.items[0] : null

    if (item) {
      try {
        const threads = await youtube.commentThreads.list({ part: ['snippet', 'replies'], videoId })
        item.commentThreads = threads.data.items || []
      } catch (e) {
        console.warn('comment fetch fail', e?.message || e)
        item.commentThreads = []
      }
    }

    await db.collection('events').insertOne({ userId: user._id, videoId, action: 'fetch_video', meta: {}, createdAt: new Date() })
    res.json({ item })
  } catch (e) {
    console.error('GET VIDEO ERROR', e)
    res.status(500).json({ error: e.message })
  }
}
