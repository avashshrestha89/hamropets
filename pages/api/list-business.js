import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'
import { buildNewListing, escapeHtml } from '../../lib/business'

// Service role: needed to see every slug (pending rows are hidden from the public key).
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

const resend = new Resend(process.env.RESEND_API_KEY)

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    let row, requestedTier

    // Two people can pick the same slug at the same moment; the unique column rejects the second, so try again.
    for (let attempt = 0; attempt < 3; attempt++) {
      const { data: existing, error: readError } = await supabase.from('vet_listings').select('slug')
      if (readError) {
        console.error('Supabase error:', readError)
        return res.status(500).json({ error: 'Database error' })
      }
      const built = buildNewListing(req.body, (existing || []).map((r) => r.slug).filter(Boolean))
      if (built.error) return res.status(400).json({ error: built.error })
      row = built.row
      requestedTier = built.requestedTier

      const { error } = await supabase.from('vet_listings').insert([row])
      if (!error) break
      if (error.code === '23505' && attempt < 2) continue
      console.error('Supabase error:', error)
      return res.status(500).json({ error: 'Database error' })
    }

    const e = escapeHtml
    const line = (label, value) => `<p><strong>${label}:</strong> ${e(value || 'Not provided')}</p>`
    await resend.emails.send({
      from: 'HamroPets <onboarding@resend.dev>',
      to: process.env.ADMIN_EMAIL,
      subject: `🏥 New Business Listing: ${row.business_name.replace(/[\r\n]+/g, ' ')} (${requestedTier}) — Needs Review`,
      html: `
        <div style="font-family: system-ui, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px;">
          <div style="background: #FFD23F; padding: 24px 32px; border-radius: 16px 16px 0 0; border: 2px solid #000;">
            <h1 style="color: #000; margin: 0; font-size: 24px;">🏥 New Business Listing</h1>
            <p style="color: #666; margin: 8px 0 0;">Requested tier: <strong>${e(requestedTier.toUpperCase())}</strong> (saved as Basic until you switch it) · Needs your review</p>
          </div>
          <div style="background: #fff; padding: 32px; border: 2px solid #000; border-top: none; border-radius: 0 0 16px 16px;">
            <h2 style="font-size: 20px; margin: 0 0 20px;">${e(row.business_name)}</h2>
            ${line('Category', row.category)}
            ${line('Phone', row.phone)}
            ${line('WhatsApp', row.whatsapp)}
            ${line('Email', row.email)}
            ${line('Address', `${row.address}, ${row.district}`)}
            ${line('Description', row.description)}
            ${line('Google Maps', row.google_maps_url)}
            <p><strong>Page content:</strong> ${row.services.length} services, ${row.products.length} products, ${row.photos.length} photos</p>
            <hr style="margin: 20px 0;" />
            <h3>Owner Details</h3>
            ${line('Name', row.owner_name)}
            ${line('Phone', row.owner_phone)}
            ${line('Email', row.owner_email)}
            <div style="margin-top: 24px; text-align: center;">
              <a href="${e(process.env.NEXT_PUBLIC_SITE_URL)}/admin" style="background: #58CC02; color: #fff; padding: 12px 28px; border-radius: 10px; text-decoration: none; font-weight: 900;">Go to Admin Dashboard →</a>
            </div>
          </div>
        </div>
      `,
    })

    return res.status(200).json({ success: true })

  } catch (err) {
    console.error('List business error:', err)
    return res.status(500).json({ error: 'Something went wrong' })
  }
}
