import { createClient } from '@supabase/supabase-js'
import { S3Client, PutObjectCommand, ListObjectsV2Command, DeleteObjectCommand } from '@aws-sdk/client-s3'
import { gzipSync } from 'zlib'
import { BACKUP_TABLES, KEEP_BACKUPS, backupKey, keysToPrune, isCronAuthorized } from '../../../lib/backup'

// Weekly copy of the database, saved outside Supabase in the private R2 bucket hamropets-backup.
// Called by Vercel Cron (see vercel.json). Needs CRON_SECRET, SUPABASE_SERVICE_ROLE_KEY and the R2_* env vars.
export const config = { maxDuration: 60 }

const PAGE = 1000

async function readTable(supabase, table) {
  const rows = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase.from(table).select('*').range(from, from + PAGE - 1)
    if (error) throw new Error(`${table}: ${error.message}`)
    rows.push(...data)
    if (data.length < PAGE) break
  }
  return rows
}

export default async function handler(req, res) {
  if (!isCronAuthorized(req.headers.authorization, process.env.CRON_SECRET)) {
    return res.status(401).json({ error: 'Unauthorized' })
  }
  const bucket = process.env.R2_BACKUP_BUCKET || 'hamropets-backup'
  try {
    const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY)
    const tables = {}
    const counts = {}
    for (const t of BACKUP_TABLES) {
      tables[t] = await readTable(supabase, t)
      counts[t] = tables[t].length
    }
    const body = gzipSync(JSON.stringify({ taken_at: new Date().toISOString(), counts, tables }))
    const r2 = new S3Client({
      region: 'auto',
      endpoint: process.env.R2_ENDPOINT,
      credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY },
    })
    const key = backupKey()
    await r2.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: 'application/gzip' }))
    const listed = await r2.send(new ListObjectsV2Command({ Bucket: bucket, Prefix: 'db/' }))
    const old = keysToPrune((listed.Contents || []).map(o => o.Key), KEEP_BACKUPS)
    for (const k of old) await r2.send(new DeleteObjectCommand({ Bucket: bucket, Key: k }))
    return res.status(200).json({ ok: true, key, bytes: body.length, counts, pruned: old.length })
  } catch (e) {
    console.error('backup-db failed:', e.message)
    return res.status(500).json({ error: 'Backup failed' })
  }
}
