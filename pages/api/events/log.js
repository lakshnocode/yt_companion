import connectToDatabase from '../../../lib/mongo'
import cookie from 'cookie'

export default async function handler(req, res) {
  try {
    const { action, videoId, meta } = req.body || {}
    const cookies = cookie.parse(req.headers.cookie || '')
    const uid = cookies.uid || null
    const db = await connectToDatabase()
    await db.collection('events').insertOne({ userId: uid, action, videoId, meta, createdAt: new Date() })
    res.json({ ok: true })
  } catch (e) {
    console.error('EVENT LOG ERROR', e)
    res.status(500).json({ error: e.message })
  }
}
