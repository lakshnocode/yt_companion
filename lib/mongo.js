import { MongoClient } from 'mongodb'

let cachedClient = null
let cachedDb = null

export default async function connectToDatabase() {
  if (cachedDb) return cachedDb
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('Missing MONGODB_URI in .env.local')
  const client = new MongoClient(uri)
  await client.connect()
  let dbName = 'yt_companion'
  try {
    const parts = uri.split('/')
    const last = parts[parts.length - 1]
    dbName = last.split('?')[0] || dbName
  } catch (e) {}
  const db = client.db(dbName)
  cachedClient = client
  cachedDb = db
  return db
}
