import { trackEvent } from '../lib/analytics'
import Head from 'next/head'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { TIER_LIMITS, DAYS, TIME_OPTIONS, buildHoursText, isValidEmail, FOUNDING_OFFER_ACTIVE } from '../lib/business'

// English line with the Nepali line directly under it (stacked, same on phone and desktop).
function Bi({ en, ne, size = 13 }) {
  return (
    <span style={{ display: 'block' }}>
      <span style={{ display: 'block' }}>{en}</span>
      <span style={{ display: 'block', fontSize: size - 1, opacity: 0.85, marginTop: 1 }}>{ne}</span>
    </span>
  )
}

export default function ListBusiness() {
  const [isMobile, setIsMobile] = useState(false)
  const [step, setStep] = useState(1)
  const [submitted, setSubmitted] = useState(false)
  const [showPlans, setShowPlans] = useState(false)
  const [form, setForm] = useState({
    businessName: '', category: 'Vet Clinic', phone: '', whatsapp: '',
    email: '', address: '', district: 'Kathmandu', description: '',
    ownerName: '', ownerPhone: '', ownerEmail: '',
    googleMapsUrl: '', tier: 'basic',
    hours: '', about: '', logoUrl: '', coverUrl: '',
    photos: [], services: [], products: [],
  })
  const [schedule, setSchedule] = useState(DAYS.map(() => ({ open: '', close: '' })))
  const [uploadingKey, setUploadingKey] = useState('')

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const update = (f, v) => setForm(p => ({ ...p, [f]: v }))

  const limits = TIER_LIMITS[form.tier] || TIER_LIMITS.basic
  const addItem = (key, blank) => setForm(p => ({ ...p, [key]: [...p[key], blank] }))
  const removeItem = (key, i) => setForm(p => ({ ...p, [key]: p[key].filter((_, j) => j !== i) }))
  const patchItem = (key, i, patch) => setForm(p => ({ ...p, [key]: p[key].map((it, j) => (j === i ? { ...it, ...patch } : it)) }))

  // Sends one image to the shared upload route and returns its public URL, or '' on failure.
  const uploadImage = (file, busyKey) => new Promise((resolve) => {
    if (!file) return resolve('')
    if (file.size > 5 * 1024 * 1024) { alert('Please choose a photo under 5 MB.'); return resolve('') }
    setUploadingKey(busyKey)
    const reader = new FileReader()
    reader.onload = async (ev) => {
      try {
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ file: ev.target.result, folder: 'businesses', resourceType: 'image' }),
        })
        const data = await res.json()
        if (!data.url) alert('Upload failed. Please try again.')
        resolve(data.url || '')
      } catch (err) {
        alert('Upload failed. Please try again.')
        resolve('')
      }
      setUploadingKey('')
    }
    reader.onerror = () => { alert('Could not read that file.'); setUploadingKey(''); resolve('') }
    reader.readAsDataURL(file)
  })

  const handleSubmit = async () => {
    try {
      const res = await fetch('/api/list-business', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, hours: buildHoursText(schedule) }),
      })
      if (res.ok) { trackEvent('list_business'); setSubmitted(true) }
      else alert('Something went wrong. Please try again.')
    } catch (err) {
      alert('Something went wrong. Please try again.')
    }
  }

  const inputStyle = { width: '100%', padding: '12px 16px', borderRadius: 12, border: '2px solid #1A1A1A', fontSize: 14, fontFamily: 'inherit', boxSizing: 'border-box', outline: 'none', background: '#fff', fontWeight: 500 }
  const labelStyle = { fontSize: 13, fontWeight: 800, color: '#1A1A1A', display: 'block', marginBottom: 7, textTransform: 'uppercase', letterSpacing: 0.3 }

  if (submitted) {
    return (
      <>
        <Head><title>Submitted — HamroPets</title></Head>
        <div style={{ minHeight: '100vh', background: '#F9FAFB', fontFamily: 'system-ui, sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
          <div style={{ textAlign: 'center', maxWidth: 480, padding: isMobile ? '32px 20px' : '40px' }}>
            <div style={{ fontSize: isMobile ? 60 : 80, marginBottom: 20 }}>🎉</div>
            <h1 style={{ fontSize: isMobile ? 26 : 32, fontWeight: 900, color: '#1A1A1A', marginBottom: 12 }}>Application Received!</h1>
            <p style={{ color: '#6B7280', fontSize: isMobile ? 14 : 16, lineHeight: 1.7, marginBottom: 28, fontWeight: 500 }}>
              <Bi en="Thank you! Your business listing is under review. We'll get back to you within 24 hours." ne="धन्यवाद! तपाईंको business listing review मा छ। हामी 24 घण्टाभित्र सम्पर्क गर्नेछौं।" size={isMobile ? 14 : 16} />
            </p>
            {form.tier !== 'basic' && (
              <div style={{ background: '#FFF6CC', borderRadius: 14, padding: '14px 16px', border: '2px solid #1A1A1A', marginBottom: 16, fontSize: 13, color: '#374151', fontWeight: 600, lineHeight: 1.6 }}>
                <Bi en={`You picked the ${form.tier === 'verified' ? 'Verified' : 'Featured'} plan. Our team will call or WhatsApp you to arrange payment. Your page stays on the Free plan until we receive payment.`} ne={`तपाईंले ${form.tier === 'verified' ? 'Verified' : 'Featured'} plan छान्नुभयो। हाम्रो team ले फोन वा WhatsApp गरेर payment मिलाउनेछ। Payment नआउञ्जेल तपाईंको page Free Plan मै रहन्छ।`} />
              </div>
            )}
            <div style={{ background: '#E8F9ED', borderRadius: 16, padding: '20px', border: '2px solid #1A1A1A', marginBottom: 24 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#1A1A1A' }}>✅ What happens next?</div>
              <div style={{ fontSize: 13, color: '#555', marginTop: 8, lineHeight: 1.7 }}>
                Our team reviews your business details.<br />
                Once approved, your listing goes live on HamroPets.<br />
                Pet owners in your area will find you directly.
              </div>
            </div>
            <Link href="/vets" style={{ background: '#58CC02', color: '#fff', padding: '13px 28px', borderRadius: 12, fontSize: 15, fontWeight: 900, textDecoration: 'none', border: '2px solid #1A1A1A', boxShadow: '3px 3px 0px #166534', display: 'inline-block' }}>← Back to Directory</Link>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
    <Head>
  <title>List Your Vet Clinic or Pet Business on HamroPets — Nepal's First Pet Platform</title>
  <meta name="description" content="List your vet clinic, grooming salon, pet shop or pet care service on HamroPets — Nepal's first dedicated pet platform. Reach thousands of pet owners across Kathmandu, Lalitpur and Bhaktapur. Free basic listing available." />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="index, follow" />
  <meta httpEquiv="content-language" content="en-NP, ne-NP" />
  <link rel="canonical" href="https://www.hamropets.com/list-business" />
  <meta property="og:title" content="List Your Vet Clinic or Pet Business on HamroPets Nepal" />
  <meta property="og:description" content="Reach thousands of pet owners across Kathmandu Valley. List your vet clinic, grooming salon or pet service on HamroPets — Nepal's first pet platform." />
  <meta property="og:url" content="https://www.hamropets.com/list-business" />
  <meta property="og:type" content="website" />
</Head>

<div style={{ minHeight: '100vh', background: '#F9FAFB', fontFamily: 'system-ui, -apple-system, sans-serif', overflowX: 'hidden', width: '100%', maxWidth: '100%' }}>
        {/* NAV */}
        <nav style={{ background: '#FFFFFF', borderBottom: '3px solid #1A1A1A', position: 'sticky', top: 0, zIndex: 100 }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', padding: isMobile ? '0 16px' : '0 28px', height: isMobile ? 60 : 72, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
              <div style={{ width: isMobile ? 34 : 42, height: isMobile ? 34 : 42, borderRadius: 10, background: '#FFD23F', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: isMobile ? 18 : 22, border: '2.5px solid #1A1A1A', boxShadow: '3px 3px 0px #1A1A1A', flexShrink: 0 }}>🐾</div>
              <div>
                <div style={{ fontWeight: 900, fontSize: isMobile ? 16 : 22, color: '#1A1A1A', letterSpacing: -0.5, lineHeight: 1 }}>HamroPets</div>
                <div style={{ fontSize: 9, color: '#58CC02', fontWeight: 800, letterSpacing: 0.5 }}>NEPAL'S PET HOME</div>
              </div>
            </Link>
            {!isMobile && (
              <div style={{ display: 'flex', gap: 2 }}>
                {[['Adopt', '/adopt'], ['Vets', '/vets'], ['Walk & Sit', '/walk-sit'], ['Lost & Found', '/lost-found']].map(([label, href]) => (
                  <Link key={label} href={href} style={{ padding: '8px 14px', borderRadius: 10, fontSize: 14, fontWeight: 600, color: '#1A1A1A', textDecoration: 'none' }}>{label}</Link>
                ))}
              </div>
            )}
            <Link href="/vets" style={{ background: '#fff', color: '#1A1A1A', padding: isMobile ? '8px 12px' : '10px 20px', borderRadius: 12, fontSize: isMobile ? 12 : 13, fontWeight: 800, textDecoration: 'none', border: '2px solid #1A1A1A', boxShadow: '2px 2px 0px #1A1A1A', whiteSpace: 'nowrap' }}>← Directory</Link>
          </div>
        </nav>

        {/* MOBILE NAV */}
        {isMobile && (
          <div style={{ background: '#FFFFFF', borderBottom: '2px solid #1A1A1A', padding: '10px 16px', display: 'flex', gap: 8, overflowX: 'auto' }}>
            {[['Adopt', '/adopt'], ['Vets', '/vets'], ['Walk & Sit', '/walk-sit'], ['Lost & Found', '/lost-found']].map(([label, href]) => (
              <Link key={label} href={href} style={{ padding: '6px 12px', borderRadius: 999, fontSize: 12, fontWeight: 600, color: '#1A1A1A', textDecoration: 'none', background: '#fff', border: '1.5px solid #1A1A1A', whiteSpace: 'nowrap', flexShrink: 0 }}>{label}</Link>
            ))}
          </div>
        )}

        <div style={{ maxWidth: 680, margin: '0 auto', padding: isMobile ? '24px 16px 60px' : '48px 28px 80px' }}>

          {/* HEADER */}
          <span style={{ background: '#FFD23F', color: '#1A1A1A', padding: '5px 14px', borderRadius: 999, fontSize: 12, fontWeight: 900, display: 'inline-block', marginBottom: 12, border: '2px solid #1A1A1A', boxShadow: '2px 2px 0px #B45309' }}>🏥 For Businesses</span>
          <h1 style={{ fontSize: isMobile ? 28 : 38, fontWeight: 900, color: '#1A1A1A', margin: '0 0 8px', letterSpacing: -1 }}>List Your Business</h1>
          <div style={{ color: '#6B7280', fontSize: isMobile ? 14 : 15, fontWeight: 500, marginBottom: 20 }}><Bi en="Free to list · Takes about 3 minutes" ne="FREE मा list गर्नुहोस् · करिब 3 मिनेट लाग्छ" size={isMobile ? 14 : 15} /></div>
          {FOUNDING_OFFER_ACTIVE && step === 1 && (
            <div style={{ background: '#E8F9ED', border: '2px solid #1A1A1A', borderRadius: 14, padding: '12px 16px', marginBottom: 22, boxShadow: '3px 3px 0px #1A1A1A', fontSize: 13, color: '#14532D', fontWeight: 700, lineHeight: 1.55 }}>
              <div style={{ fontWeight: 900, fontSize: 14, marginBottom: 4 }}>🎁 Founding Business offer</div>
              <Bi en="The first 30 businesses get the green Verified badge FREE for 3 months. Complete your page (opening hours, about, logo and at least 1 photo) to qualify." ne="पहिलो 30 वटा business ले 3 महिनासम्म हरियो Verified Badge FREE पाउँछन्। योग्य हुन आफ्नो page पूरा गर्नुहोस् (खुल्ने समय, business को बारेमा, logo र कम्तिमा 1 वटा फोटो)।" />
            </div>
          )}

          {/* STEP INDICATOR */}
          <div style={{ display: 'flex', gap: 0, marginBottom: 28, border: '2px solid #1A1A1A', borderRadius: 14, overflow: 'hidden', boxShadow: '3px 3px 0px #1A1A1A' }}>
            {['1. Business Info', '2. Location', '3. Page Content', '4. Your Contact'].map((s, i) => (
              <div key={s} onClick={() => i + 1 < step && setStep(i + 1)} style={{ flex: 1, padding: isMobile ? '10px 4px' : '13px 8px', textAlign: 'center', background: step === i + 1 ? '#FFD23F' : step > i + 1 ? '#FFFBDE' : '#fff', color: step === i + 1 ? '#1A1A1A' : step > i + 1 ? '#92400E' : '#888', fontSize: isMobile ? 11 : 13, fontWeight: 800, cursor: i + 1 < step ? 'pointer' : 'default', borderRight: i < 2 ? '2px solid #1A1A1A' : 'none' }}>
                {step > i + 1 ? '✓ ' : ''}{s}
              </div>
            ))}
          </div>

          {/* STEP 1 — BUSINESS INFO */}
          {step === 1 && (
            <div style={{ background: '#fff', borderRadius: 20, border: '2px solid #1A1A1A', padding: isMobile ? '20px 16px' : '32px', boxShadow: '4px 4px 0px #1A1A1A' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div>
                  <label style={labelStyle}>Business Name *</label>
                  <input value={form.businessName} onChange={e => update('businessName', e.target.value)} placeholder="e.g. Kathmandu Veterinary Hospital" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Category *</label>
                  <select value={form.category} onChange={e => update('category', e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
                    {['Vet Clinic', 'Grooming', 'Pet Boarding', 'Pet Shop', 'Dog Trainer', 'Other'].map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 14 }}>
                  <div>
                    <label style={labelStyle}>Phone *</label>
                    <input type="tel" value={form.phone} onChange={e => update('phone', e.target.value)} placeholder="01-XXXXXXX" style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>WhatsApp</label>
                    <input type="tel" value={form.whatsapp} onChange={e => update('whatsapp', e.target.value)} placeholder="98XXXXXXXX" style={inputStyle} />
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>Email *</label>
                  <input type="email" value={form.email} onChange={e => update('email', e.target.value)} placeholder="clinic@email.com" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Description *</label>
                  <textarea rows={4} value={form.description} onChange={e => update('description', e.target.value)} placeholder="Tell pet owners about your services, experience, specialties..." style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }} />
                </div>
                <button onClick={() => { if (!form.businessName || !form.phone) { alert('Please fill in Business Name and Phone.'); return } if (!isValidEmail(form.email)) { alert('Please enter a valid business email.'); return } if (!form.description.trim()) { alert('Please add a short description of your business.'); return } setStep(2) }} style={{ background: '#FFD23F', color: '#1A1A1A', padding: '14px', borderRadius: 12, border: '2px solid #1A1A1A', fontSize: 15, fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '3px 3px 0px #B45309' }}>
                  Next: Location →
                </button>
              </div>
            </div>
          )}

          {/* STEP 2 — LOCATION */}
          {step === 2 && (
            <div style={{ background: '#fff', borderRadius: 20, border: '2px solid #1A1A1A', padding: isMobile ? '20px 16px' : '32px', boxShadow: '4px 4px 0px #1A1A1A' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div>
                  <label style={labelStyle}>Full Address *</label>
                  <input value={form.address} onChange={e => update('address', e.target.value)} placeholder="e.g. Maharajgunj, near Civil Mall" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>District *</label>
                  <select value={form.district} onChange={e => update('district', e.target.value)} style={{ ...inputStyle, cursor: 'pointer' }}>
                    {['Kathmandu', 'Lalitpur', 'Bhaktapur', 'Pokhara', 'Chitwan', 'Biratnagar', 'Other'].map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
                <div>
                  <label style={labelStyle}>Google Maps Link (optional)</label>
                  <input value={form.googleMapsUrl} onChange={e => update('googleMapsUrl', e.target.value)} placeholder="https://maps.google.com/..." style={inputStyle} />
                  <div style={{ fontSize: 12, color: '#888', marginTop: 6, fontWeight: 500 }}>Paste your Google Maps link so customers can find you easily</div>
                </div>
                <div style={{ display: 'flex', gap: 12 }}>
                  <button onClick={() => setStep(1)} style={{ flex: 1, background: '#fff', color: '#1A1A1A', padding: '13px', borderRadius: 12, border: '2px solid #1A1A1A', fontSize: 14, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '2px 2px 0px #1A1A1A' }}>← Back</button>
                  <button onClick={() => { if (!form.address) { alert('Please fill in your address.'); return } setStep(3) }} style={{ flex: 2, background: '#FFD23F', color: '#1A1A1A', padding: '13px', borderRadius: 12, border: '2px solid #1A1A1A', fontSize: 15, fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '3px 3px 0px #B45309' }}>Next: Your Contact →</button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3 — PAGE CONTENT */}
          {step === 3 && (
            <div style={{ background: '#fff', borderRadius: 20, border: '2px solid #1A1A1A', padding: isMobile ? '20px 16px' : '32px', boxShadow: '4px 4px 0px #1A1A1A' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div style={{ background: '#FFFBDE', borderRadius: 12, padding: '12px 16px', border: '1.5px solid #FFD23F', fontSize: 13, color: '#92400E', fontWeight: 600 }}>
                  <Bi en={`This fills your own page on HamroPets. Everything here is optional, and you can edit it later.${form.tier === 'basic' ? ` A free listing shows up to ${limits.photos} photos and ${limits.services} services.` : ''}`} ne={`यो तपाईंको आफ्नै HamroPets page हो। यहाँ सबै optional छ, पछि पनि edit गर्न मिल्छ।${form.tier === 'basic' ? ` Free मा बढीमा ${limits.photos} वटा फोटो र ${limits.services} वटा service देखिन्छ।` : ''}`} />
                </div>
                {FOUNDING_OFFER_ACTIVE && (() => {
                  const checks = [
                    { ok: buildHoursText(schedule) !== '', en: 'Opening hours', ne: 'खुल्ने समय' },
                    { ok: form.about.trim().length > 0, en: 'About your business', ne: 'Business को बारेमा' },
                    { ok: !!form.logoUrl, en: 'Logo', ne: 'Logo' },
                    { ok: form.photos.length >= 1, en: 'At least 1 photo', ne: 'कम्तिमा 1 वटा फोटो' },
                  ]
                  const done = checks.every(c => c.ok)
                  return (
                    <div style={{ background: done ? '#DCFCE7' : '#E8F9ED', border: '2px solid #1A1A1A', borderRadius: 12, padding: '12px 14px', fontSize: 13, color: '#14532D', fontWeight: 700 }}>
                      <div style={{ fontWeight: 900, marginBottom: 6 }}>🎁 {done ? 'You qualify for the Founding Business offer!' : 'Complete these to get Verified FREE for 3 months:'}</div>
                      <div style={{ fontSize: 12, marginBottom: 6, opacity: 0.85 }}>{done ? 'तपाईं Founding Business offer को लागि योग्य हुनुभयो!' : '3 महिना Verified FREE पाउन यी पूरा गर्नुहोस्:'}</div>
                      {checks.map(c => <div key={c.en} style={{ lineHeight: 1.7 }}>{c.ok ? '✅' : '⬜'} {c.en} <span style={{ opacity: 0.75 }}>/ {c.ne}</span></div>)}
                    </div>
                  )
                })()}
                <div>
                  <label style={labelStyle}>Opening hours</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {DAYS.map((day, i) => {
                      const d = schedule[i]
                      const setDay = (patch) => setSchedule(prev => prev.map((x, j) => (j === i ? { ...x, ...patch } : x)))
                      const selectStyle = { ...inputStyle, padding: '9px 10px', flex: 1, minWidth: 0 }
                      return (
                        <div key={day} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ width: 40, fontWeight: 800, fontSize: 14 }}>{day}</span>
                          <select value={d.open} onChange={e => setDay(e.target.value ? { open: e.target.value, close: d.close || '6:00 PM' } : { open: '', close: '' })} style={selectStyle}>
                            <option value="">Closed</option>
                            {TIME_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                          </select>
                          {d.open ? (
                            <>
                              <span style={{ fontWeight: 700 }}>to</span>
                              <select value={d.close} onChange={e => setDay({ close: e.target.value })} style={selectStyle}>
                                {TIME_OPTIONS.map(t => <option key={t} value={t}>{t}</option>)}
                              </select>
                            </>
                          ) : <span style={{ flex: 1 }} />}
                        </div>
                      )
                    })}
                    <button type="button" onClick={() => setSchedule(prev => prev.map(() => ({ ...prev[0] })))} style={{ alignSelf: 'flex-start', background: '#fff', border: '2px solid #1A1A1A', borderRadius: 10, padding: '6px 12px', fontSize: 12, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>
                      Copy Sunday to all days
                    </button>
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>About your business</label>
                  <textarea rows={5} value={form.about} onChange={e => update('about', e.target.value)} placeholder="Your story, experience, what makes you different..." style={{ ...inputStyle, resize: 'vertical', lineHeight: 1.6 }} />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 14 }}>
                  {[['logoUrl', 'Logo', 'logo'], ['coverUrl', 'Cover photo', 'cover']].map(([key, label, busy]) => (
                    <div key={key}>
                      <label style={labelStyle}>{label}</label>
                      {form[key] && <img src={form[key]} alt={label} style={{ width: '100%', maxHeight: 120, objectFit: 'cover', borderRadius: 10, border: '2px solid #1A1A1A', marginBottom: 8 }} />}
                      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={async e => { const url = await uploadImage(e.target.files[0], busy); if (url) update(key, url) }} style={{ fontSize: 13 }} />
                      {uploadingKey === busy && <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>Uploading...</div>}
                    </div>
                  ))}
                </div>
                <div>
                  <label style={labelStyle}>Photos ({form.photos.length}/{limits.photos} shown on your page)</label>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                    {form.photos.map((u, i) => (
                      <div key={u} style={{ position: 'relative' }}>
                        <img src={u} alt={`Photo ${i + 1}`} style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 10, border: '2px solid #1A1A1A' }} />
                        <button type="button" onClick={() => removeItem('photos', i)} style={{ position: 'absolute', top: -6, right: -6, width: 22, height: 22, borderRadius: 999, border: '2px solid #1A1A1A', background: '#fff', cursor: 'pointer', fontWeight: 900, lineHeight: 1 }}>×</button>
                      </div>
                    ))}
                  </div>
                  {form.photos.length < limits.photos && (
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={async e => { const url = await uploadImage(e.target.files[0], 'photo'); if (url) addItem('photos', url); e.target.value = '' }} style={{ fontSize: 13 }} />
                  )}
                  {uploadingKey === 'photo' && <div style={{ fontSize: 12, color: '#6B7280', marginTop: 4 }}>Uploading...</div>}
                </div>
                {!showPlans && form.tier === 'basic' ? (
                  <button type="button" onClick={() => setShowPlans(true)} style={{ background: '#fff', border: '2px dashed #1A1A1A', borderRadius: 12, padding: '12px 14px', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit', fontWeight: 700, fontSize: 13, color: '#1A1A1A' }}>
                    <Bi en="Want more photos or a Verified badge? See upgrade options ›" ne="धेरै फोटो वा Verified Badge चाहिन्छ? Upgrade को विकल्प हेर्नुहोस् ›" />
                  </button>
                ) : (
                <div style={{ background: '#F0FDF4', borderRadius: 14, border: '2px solid #1A1A1A', padding: '14px 16px' }}>
                  <div style={{ fontWeight: 900, fontSize: 15, color: '#1A1A1A' }}>Choose Your Plan · आफ्नो Plan छान्नुहोस्</div>
                  <div style={{ fontSize: 13, color: '#4B5563', fontWeight: 600, margin: '4px 0 12px', lineHeight: 1.5 }}>
                    <Bi en="Registering is FREE. You can upgrade later. Tap a plan to select it." ne="दर्ता FREE छ। पछि पनि plan परिवर्तन गर्न मिल्छ। Plan छान्न त्यसमा थिच्नुहोस्।" />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {[
                      { key: 'basic', title: 'Free', price: 'NPR 0', points: [
                        ['Your own business page', 'आफ्नै Business Page'],
                        ['Business name, address and phone', 'Business को नाम, ठेगाना र फोन नम्बर'],
                        [`Up to ${TIER_LIMITS.basic.photos} photos and ${TIER_LIMITS.basic.services} services`, `बढीमा ${TIER_LIMITS.basic.photos} वटा फोटो र ${TIER_LIMITS.basic.services} वटा service`],
                        ['No products section', 'Product राख्ने सुविधा हुँदैन'],
                      ] },
                      { key: 'verified', title: 'Verified', price: 'NPR 1,500 / month', points: [
                        ['Everything in Free', 'Free मा भएका सबै'],
                        [`Up to ${TIER_LIMITS.verified.photos} photos, ${TIER_LIMITS.verified.services} services and ${TIER_LIMITS.verified.products} products`, `बढीमा ${TIER_LIMITS.verified.photos} वटा फोटो, ${TIER_LIMITS.verified.services} वटा service र ${TIER_LIMITS.verified.products} वटा product`],
                        ['Green Verified badge on your page', 'तपाईंको page मा हरियो Verified Badge'],
                        ['May be shown on the HamroPets homepage', 'HamroPets को Homepage मा देखिन सक्छ'],
                      ] },
                      { key: 'featured', title: 'Featured', price: 'NPR 4,000 / month', points: [
                        ['Everything in Verified', 'Verified मा भएका सबै'],
                        ['Shown at the very top of the Vets directory', 'Vets Directory मा सबैभन्दा माथि देखिन्छ'],
                        ['Gold Featured badge on your page', 'तपाईंको page मा सुनौलो Featured Badge'],
                        ['One promotional post a month on HamroPets social media', 'हरेक महिना HamroPets को Social Media मा एउटा promotional post'],
                      ] },
                    ].map(t => {
                      const on = form.tier === t.key
                      return (
                        <div key={t.key} onClick={() => update('tier', t.key)} style={{ cursor: 'pointer', background: on ? '#FFF6CC' : '#fff', border: `2.5px solid ${on ? '#1A1A1A' : '#D1D5DB'}`, borderRadius: 12, padding: '12px 14px', boxShadow: on ? '3px 3px 0px #1A1A1A' : 'none' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontWeight: 900, fontSize: 15, color: '#1A1A1A' }}>{on ? '✅ ' : '⚪ '}{t.title}</span>
                            <span style={{ fontWeight: 900, fontSize: 13, color: '#B45309' }}>{t.price}</span>
                          </div>
                          <ul style={{ margin: '8px 0 0', paddingLeft: 20, listStyle: 'disc', fontSize: 13, color: '#374151', fontWeight: 500, lineHeight: 1.5 }}>
                            {t.points.map(([en, ne]) => <li key={en} style={{ marginBottom: 4 }}><Bi en={en} ne={ne} /></li>)}
                          </ul>
                          <div style={{ marginTop: 10, textAlign: 'center', border: '2px solid #1A1A1A', borderRadius: 10, padding: '7px 10px', fontWeight: 900, fontSize: 13, background: on ? '#58CC02' : '#fff', color: on ? '#fff' : '#1A1A1A' }}>
                            {on ? '✓ Selected · छानियो' : 'Select Plan · Plan छान्नुहोस्'}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                  <details style={{ marginTop: 12, fontSize: 13, color: '#374151', fontWeight: 600 }}>
                    <summary style={{ cursor: 'pointer', fontWeight: 800 }}>What does Verified mean? / Verified को अर्थ के हो?</summary>
                    <div style={{ marginTop: 6, lineHeight: 1.6 }}>
                      <Bi en="Our HamroPets team checks your business details to make sure your business is real before giving you the green Verified badge. Verified means your business has been checked by HamroPets. It does not guarantee the quality of your products or services." ne="HamroPets को team ले तपाईंको business साँच्चिकै सञ्चालनमा छ कि छैन भनेर जाँच गरेपछि मात्र हरियो Verified Badge राखिन्छ। यसको अर्थ तपाईंको business HamroPets बाट जाँच गरिएको हो। सामान वा service को गुणस्तरको ग्यारेन्टी भने होइन।" />
                    </div>
                  </details>
                  <div style={{ fontSize: 13, color: form.tier === 'basic' ? '#4B5563' : '#166534', fontWeight: 700, marginTop: 12, lineHeight: 1.6 }}>
                    {form.tier === 'basic'
                      ? <Bi en="You are on the Free plan. Nothing to pay." ne="तपाईं Free Plan मा हुनुहुन्छ। केही तिर्नु पर्दैन।" />
                      : <Bi en={`No online payment needed. Submit your listing first. Our team will call or WhatsApp you to arrange payment (NPR ${form.tier === 'verified' ? '1,500' : '4,000'} per month, month to month). Your page stays on the Free plan until we receive payment, then we switch on your plan.`} ne={`Online पैसा तिर्नु पर्दैन। पहिला listing submit गर्नुहोस्। हाम्रो team ले फोन वा WhatsApp गरेर payment मिलाउनेछ (महिनाको NPR ${form.tier === 'verified' ? '1,500' : '4,000'}, महिना–महिना)। Payment नआउञ्जेल तपाईंको page Free Plan मै रहन्छ। पैसा प्राप्त भएपछि तपाईंले छानेको plan सुरु हुन्छ।`} />}
                  </div>
                </div>
                )}
                <div>
                  <label style={labelStyle}>Services ({form.services.length}/{limits.services})</label>
                  {form.services.map((s, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                      <input value={s.name} onChange={e => patchItem('services', i, { name: e.target.value })} placeholder="e.g. Vaccination" style={{ ...inputStyle, flex: 2 }} />
                      <input value={s.price} onChange={e => patchItem('services', i, { price: e.target.value })} placeholder="NPR 500" style={{ ...inputStyle, flex: 1 }} />
                      <button type="button" onClick={() => removeItem('services', i)} style={{ border: '2px solid #1A1A1A', background: '#fff', borderRadius: 10, cursor: 'pointer', fontWeight: 900, padding: '0 12px' }}>×</button>
                    </div>
                  ))}
                  {form.services.length < limits.services && <button type="button" onClick={() => addItem('services', { name: '', price: '' })} style={{ border: '2px dashed #1A1A1A', background: '#fff', borderRadius: 10, cursor: 'pointer', fontWeight: 800, padding: '8px 14px', fontFamily: 'inherit' }}>+ Add service</button>}
                </div>
                {limits.products === 0 ? (
                  <div style={{ background: '#F3F4F6', borderRadius: 12, border: '2px dashed #9CA3AF', padding: '12px 16px', fontSize: 13, color: '#6B7280', fontWeight: 600 }}>
                    🔒 Products section: available on Verified and Featured plans. Pick a plan above to add products.
                  </div>
                ) : (
                <div>
                  <label style={labelStyle}>Products ({form.products.length}/{limits.products})</label>
                  {form.products.map((p, i) => (
                    <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                      {p.photo && <img src={p.photo} alt="" style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 8, border: '2px solid #1A1A1A' }} />}
                      <input value={p.name} onChange={e => patchItem('products', i, { name: e.target.value })} placeholder="Product name" style={{ ...inputStyle, flex: 2, minWidth: 120 }} />
                      <input value={p.price} onChange={e => patchItem('products', i, { price: e.target.value })} placeholder="NPR 1,200" style={{ ...inputStyle, flex: 1, minWidth: 90 }} />
                      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={async e => { const url = await uploadImage(e.target.files[0], `product${i}`); if (url) patchItem('products', i, { photo: url }) }} style={{ fontSize: 12, maxWidth: 200 }} />
                      <button type="button" onClick={() => removeItem('products', i)} style={{ border: '2px solid #1A1A1A', background: '#fff', borderRadius: 10, cursor: 'pointer', fontWeight: 900, padding: '8px 12px' }}>×</button>
                    </div>
                  ))}
                  {form.products.length < limits.products && <button type="button" onClick={() => addItem('products', { name: '', price: '', photo: '' })} style={{ border: '2px dashed #1A1A1A', background: '#fff', borderRadius: 10, cursor: 'pointer', fontWeight: 800, padding: '8px 14px', fontFamily: 'inherit' }}>+ Add product</button>}
                </div>
                )}
                <div style={{ display: 'flex', gap: 12 }}>
                  <button onClick={() => setStep(2)} style={{ flex: 1, background: '#fff', color: '#1A1A1A', padding: '13px', borderRadius: 12, border: '2px solid #1A1A1A', fontSize: 14, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit' }}>← Back</button>
                  <button onClick={() => setStep(4)} disabled={!!uploadingKey} style={{ flex: 2, background: '#FFD23F', color: '#1A1A1A', padding: '13px', borderRadius: 12, border: '2px solid #1A1A1A', fontSize: 14, fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '3px 3px 0px #1A1A1A' }}>Next: Your Contact →</button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4 — CONTACT */}
          {step === 4 && (
            <div style={{ background: '#fff', borderRadius: 20, border: '2px solid #1A1A1A', padding: isMobile ? '20px 16px' : '32px', boxShadow: '4px 4px 0px #1A1A1A' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div>
                  <label style={labelStyle}>Your Full Name *</label>
                  <input value={form.ownerName} onChange={e => update('ownerName', e.target.value)} placeholder="Owner or manager name" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Your Phone *</label>
                  <input type="tel" value={form.ownerPhone} onChange={e => update('ownerPhone', e.target.value)} placeholder="98XXXXXXXX" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Your Email</label>
                  <input type="email" value={form.ownerEmail} onChange={e => update('ownerEmail', e.target.value)} placeholder="your@email.com" style={inputStyle} />
                </div>
                <div style={{ background: '#FFFBDE', borderRadius: 12, padding: '14px 16px', border: '1.5px solid #FFD23F', fontSize: 13, color: '#92400E', fontWeight: 600 }}>
                  📋 Your listing will be reviewed before going live. We'll contact you within 24 hours.
                </div>
                {form.tier !== 'basic' && (
                  <div style={{ background: '#E8F9ED', borderRadius: 12, padding: '14px 16px', border: '1.5px solid #58CC02', fontSize: 13, color: '#166534', fontWeight: 600 }}>
                    💳 You selected <strong>{form.tier === 'verified' ? 'Verified (NPR 1,500/mo)' : 'Featured (NPR 4,000/mo)'}</strong>. Our team will contact you to arrange payment after approval.
                  </div>
                )}
                <div style={{ display: 'flex', gap: 12 }}>
                  <button onClick={() => setStep(3)} style={{ flex: 1, background: '#fff', color: '#1A1A1A', padding: '13px', borderRadius: 12, border: '2px solid #1A1A1A', fontSize: 14, fontWeight: 800, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '2px 2px 0px #1A1A1A' }}>← Back</button>
                  <button onClick={() => { if (!form.ownerName || !form.ownerPhone) { alert('Please fill in your name and phone.'); return } handleSubmit() }} style={{ flex: 2, background: '#FF6B35', color: '#fff', padding: '13px', borderRadius: 12, border: '2px solid #1A1A1A', fontSize: 15, fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '3px 3px 0px #1A1A1A' }}>
                    🏥 Submit for Review
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* FOOTER */}
        <footer style={{ background: '#FFFFFF', borderTop: '3px solid #1A1A1A', padding: isMobile ? '24px 16px' : '28px 28px' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', gap: 10 }}>
            <span style={{ color: '#9CA3AF', fontSize: 13, fontWeight: 600 }}>© 2025 HamroPets · Nepal's First Pet Platform</span>
            <Link href="/" style={{ color: '#6B7280', fontSize: 13, textDecoration: 'none', fontWeight: 700 }}>← Back to Home</Link>
          </div>
        </footer>

      </div>
    </>
  )
}
