import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3'
import { withAdmin } from '../../../lib/adminAuth'

// Streams a file from the private R2 bucket to a logged-in admin.
// Stored links look like private://hamropets-private/walkers/<file>.
const r2 = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
  },
})

const PRIVATE_BUCKET = 'hamropets-private'
const PREFIX = `private://${PRIVATE_BUCKET}/`
const SAFE_KEY = /^walkers\/[A-Za-z0-9._-]+$/

async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })

  const link = typeof req.query.link === 'string' ? req.query.link : ''
  if (!link.startsWith(PREFIX)) return res.status(400).json({ error: 'Not a private file link' })

  const key = link.slice(PREFIX.length)
  if (!SAFE_KEY.test(key) || key.includes('..')) return res.status(400).json({ error: 'Invalid file key' })

  try {
    const obj = await r2.send(new GetObjectCommand({ Bucket: PRIVATE_BUCKET, Key: key }))
    res.setHeader('Content-Type', obj.ContentType || 'application/octet-stream')
    if (obj.ContentLength) res.setHeader('Content-Length', String(obj.ContentLength))
    res.setHeader('Cache-Control', 'private, no-store')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    const bytes = await obj.Body.transformToByteArray()
    return res.status(200).send(Buffer.from(bytes))
  } catch (err) {
    console.error('Private file error:', err?.name || err)
    const status = err?.name === 'NoSuchKey' ? 404 : 500
    return res.status(status).json({ error: status === 404 ? 'File not found' : 'Could not read file' })
  }
}

export default withAdmin(handler)
