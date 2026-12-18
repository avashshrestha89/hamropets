import { createClient } from '@supabase/supabase-js'
import { withAdmin } from '../../../lib/adminAuth'
import { issueEditLink, emailEditLink } from '../../../lib/businessServer'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const { id } = req.body || {}
  if (!id) return res.status(400).json({ error: 'Missing id' })

  const { data: listing, error } = await supabase
    .from('vet_listings')
    .select('id, business_name, slug, status, owner_email')
    .eq('id', id)
    .maybeSingle()
  if (error) return res.status(500).json({ error: error.message })
  if (!listing) return res.status(404).json({ error: 'Listing not found' })
  if (listing.status !== 'approved') return res.status(400).json({ error: 'Approve the listing first' })

  try {
    // A fresh link replaces the old one. The link is returned so you can send it by WhatsApp if email fails.
    const link = await issueEditLink(id)
    const emailed = await emailEditLink(listing, link)
    res.setHeader('Cache-Control', 'no-store')
    return res.status(200).json({ success: true, emailed, link, owner_email: listing.owner_email || null })
  } catch (err) {
    console.error('Send edit link error')
    return res.status(500).json({ error: 'Could not create the link' })
  }
}

export default withAdmin(handler)
