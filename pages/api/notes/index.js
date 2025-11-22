import connectToDatabase from '../../../lib/mongo'
import { ObjectId } from 'mongodb'
import cookie from 'cookie'

export default async function handler(req, res) {
  try {
    const cookies = cookie.parse(req.headers.cookie || '')
    const uid = cookies.uid
    if (!uid) return res.status(401).json({ error: 'not signed in' })

    const db = await connectToDatabase()
    const userId = new ObjectId(uid)

    if (req.method === 'GET') {
      const notes = await db.collection('notes').find({ userId }).sort({ createdAt: -1 }).toArray()
      return res.json({ notes })
    }

    if (req.method === 'POST') {
      const { videoId, text } = req.body || {}
      const now = new Date()
      const r = await db.collection('notes').insertOne({ userId, videoId, text, createdAt: now, updatedAt: now })
      await db.collection('events').insertOne({ userId, videoId, action: 'add_note', meta: { text }, createdAt: now })
      return res.json({ noteId: r.insertedId })
    }

    res.status(405).end()
  } catch (e) {
    console.error('NOTES ERROR', e)
    res.status(500).json({ error: e.message })
  }
}
