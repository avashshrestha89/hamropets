import { createClient } from '@supabase/supabase-js'
import { withAdmin } from '../../../lib/adminAuth'
import { buildVetUpdate } from '../../../lib/business'
import { sendFirstEditLink } from '../../../lib/businessServer'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const { id } = req.body || {}
  if (!id) return res.status(400).json({ error: 'Missing id' })

  const { data: current, error: findError } = await supabase
    .from('vet_listings')
    .select('tier')
    .eq('id', id)
    .maybeSingle()
  if (findError) return res.status(500).json({ error: findError.message })
  if (!current) return res.status(404).json({ error: 'Listing not found' })

  const { data, error: badRequest } = buildVetUpdate(req.body, current.tier)
  if (badRequest) return res.status(400).json({ error: badRequest })

  const { error } = await supabase
    .from('vet_listings')
    .update({ ...data, updated_at: new Date().toISOString() })
    .eq('id', id)
  if (error) return res.status(500).json({ error: error.message })
  // First approval: email the owner their private edit link (needs an owner email; failures are logged, not fatal).
  if (data.status === 'approved') await sendFirstEditLink(id)
  return res.status(200).json({ success: true })
}

export default withAdmin(handler)
