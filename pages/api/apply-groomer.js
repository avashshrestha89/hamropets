import { createClient } from '@supabase/supabase-js'
import { Resend } from 'resend'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
)
const resend = new Resend(process.env.RESEND_API_KEY)

const ALLOWED_SKILLS = ['Bath & brush', 'Haircut & styling', 'Nail trimming', 'Ear & eye cleaning', 'De-matting', 'Cats']
const ALLOWED_EXPERIENCE = ['Less than 1 year', '1 to 2 years', '3 to 5 years', 'More than 5 years']

// Best-effort limit per server instance: 5 applications per IP per hour.
const hits = new Map()
function tooMany(ip) {
  const now = Date.now()
  const recent = (hits.get(ip) || []).filter(t => now - t < 3600000)
  recent.push(now)
  hits.set(ip, recent)
  return recent.length > 5
}

const clean = (v, max) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max)
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })

  const body = req.body || {}

  // Honeypot: real people never fill this hidden field. Pretend success.
  if (body.website) return res.status(200).json({ success: true })

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown'
  if (tooMany(ip)) return res.status(429).json({ error: 'Too many applications. Please try again later.' })

  const fullName = clean(body.fullName, 100)
  const phone = clean(body.phone, 30)
  const area = clean(body.area, 100)
  const experience = clean(body.experience, 40)
  const expectedSalary = clean(body.expectedSalary, 60)
  const portfolioLink = clean(body.portfolioLink, 300)
  const message = String(body.message ?? '').trim().slice(0, 1000)
  const skills = (Array.isArray(body.skills) ? body.skills : []).filter(s => ALLOWED_SKILLS.includes(s))

  const digits = phone.replace(/\D/g, '')
  if (fullName.length < 2 || digits.length < 7 || digits.length > 15 || !area || !ALLOWED_EXPERIENCE.includes(experience)) {
    return res.status(400).json({ error: 'Please fill in your name, phone, area and experience.' })
  }
  if (portfolioLink && !/^https?:\/\//i.test(portfolioLink)) {
    return res.status(400).json({ error: 'The work link must start with http:// or https://' })
  }

  const { error: dbError } = await supabase.from('groomer_applications').insert([{
    full_name: fullName,
    phone,
    area,
    experience,
    skills,
    expected_salary: expectedSalary || null,
    portfolio_link: portfolioLink || null,
    message: message || null,
  }])
  if (dbError) {
    console.error('apply-groomer insert failed', dbError.message)
    return res.status(500).json({ error: 'Could not save your application. Please try again.' })
  }

  // The application is already saved. A failed email must not turn into an error for the applicant.
  try {
    await resend.emails.send({
      from: 'HamroPets <hello@hamropets.com>',
      to: process.env.ADMIN_EMAIL,
      subject: `✂️ New Groomer Application: ${fullName} (${experience})`,
      html: `
        <h2>New groomer application</h2>
        <p><strong>Name:</strong> ${esc(fullName)}</p>
        <p><strong>Phone:</strong> ${esc(phone)}</p>
        <p><strong>Area:</strong> ${esc(area)}</p>
        <p><strong>Experience:</strong> ${esc(experience)}</p>
        <p><strong>Skills:</strong> ${skills.length ? esc(skills.join(', ')) : '-'}</p>
        <p><strong>Expected salary:</strong> ${esc(expectedSalary || '-')}</p>
        <p><strong>Past work:</strong> ${portfolioLink ? esc(portfolioLink) : '-'}</p>
        <p><strong>Message:</strong><br/>${message ? esc(message).replace(/\n/g, '<br/>') : '-'}</p>
      `,
    })
  } catch (e) {
    console.error('apply-groomer email failed', e && e.message)
  }

  return res.status(200).json({ success: true })
}
