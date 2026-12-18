import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'
import { buildOwnerEdit, escapeHtml } from '../../lib/business'
import { findListingByToken } from '../../lib/businessServer'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const { token, fields } = req.body || {}

  const listing = await findListingByToken(token)
  if (!listing) return res.status(404).json({ error: 'Not found' })

  const { data, error: badRequest } = buildOwnerEdit(fields, listing)
  if (badRequest) return res.status(400).json({ error: badRequest })

  const { error } = await supabase
    .from('vet_listings')
    .update({ ...data, updated_at: new Date().toISOString() })
    .eq('id', listing.id)
  if (error) {
    console.error('Business edit error:', error.message)
    return res.status(500).json({ error: 'Could not save' })
  }

  // Edits go live at once. This notice lets you take a page down if something looks wrong.
  try {
    const site = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.hamropets.com').replace(/\/$/, '')
    await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: process.env.RESEND_FROM || 'HamroPets <onboarding@resend.dev>',
      to: process.env.ADMIN_EMAIL,
      subject: `✏️ Business page edited: ${String(listing.business_name).replace(/[\r\n]+/g, ' ')}`,
      html: `<p><strong>${escapeHtml(listing.business_name)}</strong> changed: ${escapeHtml(Object.keys(data).join(', '))}.</p><p><a href="${escapeHtml(site)}/vets/${escapeHtml(listing.slug)}">View the page</a></p>`,
    })
  } catch (err) {
    console.error('Edit notice failed')
  }

  return res.status(200).json({ success: true })
}
