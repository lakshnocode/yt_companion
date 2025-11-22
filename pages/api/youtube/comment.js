import connectToDatabase from '../../../lib/mongo'
import { ensureYoutubeForUser } from '../../../lib/youtubeClient'
import { ObjectId } from 'mongodb'
import cookie from 'cookie'

export default async function handler(req, res) {
  try {
    if (req.method !== 'POST') return res.status(405).end()
    const { text } = req.body || {}
    const cookies = cookie.parse(req.headers.cookie || '')
    const uid = cookies.uid
    if (!uid) return res.status(401).json({ error: 'not signed in' })

    const db = await connectToDatabase()
    const user = await db.collection('users').findOne({ _id: new ObjectId(uid) })
    const { youtube } = await ensureYoutubeForUser(user)
    const videoId = process.env.VIDEO_ID

    const response = await youtube.commentThreads.insert({
      part: ['snippet'],
      requestBody: {
        snippet: {
          videoId,
          topLevelComment: { snippet: { textOriginal: text } }
        }
      }
    })

    await db.collection('events').insertOne({ userId: user._id, videoId, action: 'post_comment', meta: { commentThreadId: response.data.id }, createdAt: new Date() })
    res.json({ comment: response.data })
  } catch (e) {
    console.error('POST COMMENT ERROR', e)
    res.status(500).json({ error: e.message })
  }
}
