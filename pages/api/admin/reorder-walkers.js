import { createClient } from '@supabase/supabase-js'
import { withAdmin } from '../../../lib/adminAuth'
import { validOrderIds } from '../../../lib/order'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

// Body: { ids: [walkerId, ...] } in the order the admin wants. Position 1 is shown first.
async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const { ids } = req.body || {}
  if (!validOrderIds(ids)) return res.status(400).json({ error: 'Invalid order' })
  const results = await Promise.all(ids.map((id, i) =>
    supabase.from('walker_applications').update({ sort_order: i + 1 }).eq('id', id)
  ))
  const failed = results.find(r => r.error)
  if (failed) return res.status(500).json({ error: failed.error.message })
  return res.status(200).json({ success: true })
}

export default withAdmin(handler)
