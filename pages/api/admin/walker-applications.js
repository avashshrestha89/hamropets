import { createClient } from '@supabase/supabase-js'
import { withAdmin } from '../../../lib/adminAuth'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })
  const { status = 'pending', order } = req.query
  let q = supabase.from('walker_applications').select('*').eq('status', status)
  if (order === 'custom') q = q.order('sort_order', { ascending: true, nullsFirst: false })
  const { data, error } = await q.order('created_at', { ascending: false })
  if (error) return res.status(500).json({ error: error.message })
  return res.status(200).json({ listings: data })
}

export default withAdmin(handler)
