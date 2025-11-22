import connectToDatabase from '../../../lib/mongo'
import { ensureYoutubeForUser } from '../../../lib/youtubeClient'
import { ObjectId } from 'mongodb'
import cookie from 'cookie'

export default async function handler(req, res) {
  try {
    if (req.method !== 'DELETE') return res.status(405).end()
    const { id } = req.query
    if (!id) return res.status(400).json({ error: 'id required' })

    const cookies = cookie.parse(req.headers.cookie || '')
    const uid = cookies.uid
    if (!uid) return res.status(401).json({ error: 'not signed in' })

    const db = await connectToDatabase()
    const user = await db.collection('users').findOne({ _id: new ObjectId(uid) })
    const { youtube } = await ensureYoutubeForUser(user)

    await youtube.comments.delete({ id })
    await db.collection('events').insertOne({ userId: user._id, videoId: process.env.VIDEO_ID, action: 'delete_comment', meta: { commentId: id }, createdAt: new Date() })
    res.json({ success: true })
  } catch (e) {
    console.error('DELETE COMMENT ERROR', e)
    res.status(500).json({ error: e.message })
  }
}
