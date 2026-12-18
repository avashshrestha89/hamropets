import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'
import { generateEditToken, hashToken } from './businessTokens'
import { escapeHtml } from './business'

// Server-only helpers for owner edit links. Uses the service role: the token table has no public access.
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)

const SITE_URL = () => (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.hamropets.com').replace(/\/$/, '')
const TOKEN_SHAPE = /^[A-Za-z0-9_-]{43}$/

// Creates (or replaces) the listing's edit link. Any older link stops working.
export async function issueEditLink(listingId) {
  const token = generateEditToken()
  const { error } = await supabase
    .from('vet_listing_edit_tokens')
    .upsert({ listing_id: listingId, token_hash: hashToken(token), created_at: new Date().toISOString() }, { onConflict: 'listing_id' })
  if (error) throw new Error(error.message)
  return `${SITE_URL()}/vets/edit/${token}`
}

// Returns the approved listing this token belongs to, or null.
export async function findListingByToken(token) {
  if (typeof token !== 'string' || !TOKEN_SHAPE.test(token)) return null
  const { data: found } = await supabase
    .from('vet_listing_edit_tokens')
    .select('listing_id')
    .eq('token_hash', hashToken(token))
    .maybeSingle()
  if (!found) return null
  const { data: listing } = await supabase
    .from('vet_listings')
    .select('*')
    .eq('id', found.listing_id)
    .eq('status', 'approved')
    .maybeSingle()
  return listing || null
}

// Emails the owner their private link. Returns true when Resend accepted it.
export async function emailEditLink(listing, link) {
  if (!listing.owner_email) return false
  try {
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: process.env.RESEND_FROM || 'HamroPets <onboarding@resend.dev>',
      to: listing.owner_email,
      subject: `Your HamroPets page is live: ${String(listing.business_name).replace(/[\r\n]+/g, ' ')}`,
      html: `
        <div style="font-family: system-ui, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px;">
          <h2 style="margin: 0 0 12px;">${escapeHtml(listing.business_name)} is live on HamroPets 🐾</h2>
          <p>Your page: <a href="${escapeHtml(SITE_URL())}/vets/${escapeHtml(listing.slug)}">${escapeHtml(SITE_URL())}/vets/${escapeHtml(listing.slug)}</a></p>
          <p>Use this private link to add photos, services and products, or change your hours and contact details. No password needed.</p>
          <p><a href="${escapeHtml(link)}" style="background: #58CC02; color: #fff; padding: 12px 24px; border-radius: 10px; text-decoration: none; font-weight: 800; display: inline-block;">Edit my page</a></p>
          <p style="color: #92400E;"><strong>Keep this link private.</strong> Anyone who has it can edit your page.</p>
          <p style="color: #555;">तपाईंको पेज सम्पादन गर्न माथिको लिंक प्रयोग गर्नुहोस्। यो लिंक अरू कसैलाई नदिनुहोस्।</p>
        </div>`,
    })
    return !error
  } catch (err) {
    console.error('Edit link email failed')
    return false
  }
}

// On approval: if the listing has no link yet and an owner email, issue one and email it. Never throws.
export async function sendFirstEditLink(listingId) {
  try {
    const { data: existing } = await supabase.from('vet_listing_edit_tokens').select('listing_id').eq('listing_id', listingId).maybeSingle()
    if (existing) return
    const { data: listing } = await supabase.from('vet_listings').select('id, business_name, slug, owner_email').eq('id', listingId).maybeSingle()
    if (!listing || !listing.owner_email) return
    await emailEditLink(listing, await issueEditLink(listingId))
  } catch (err) {
    console.error('First edit link failed')
  }
}
