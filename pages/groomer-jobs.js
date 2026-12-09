import Head from 'next/head'
import Link from 'next/link'
import GroomerBanner from '../components/GroomerBanner'
import { useState, useEffect } from 'react'

const SKILLS = ['Bath & brush', 'Haircut & styling', 'Nail trimming', 'Ear & eye cleaning', 'De-matting', 'Cats']
const EXPERIENCE = ['Less than 1 year', '1 to 2 years', '3 to 5 years', 'More than 5 years']

export default function GroomerJobs() {
  const [isMobile, setIsMobile] = useState(false)
  const [form, setForm] = useState({ fullName: '', phone: '', area: '', experience: '', skills: [], expectedSalary: '', portfolioLink: '', message: '', website: '' })
  const [status, setStatus] = useState('idle') // idle | sending | done
  const [error, setError] = useState('')

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))
  const toggleSkill = s => setForm(f => ({ ...f, skills: f.skills.includes(s) ? f.skills.filter(x => x !== s) : [...f.skills, s] }))

  const submit = async e => {
    e.preventDefault()
    if (status === 'sending') return
    setError('')
    setStatus('sending')
    try {
      const r = await fetch('/api/apply-groomer', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      const data = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(data.error || 'Something went wrong. Please try again.')
      setStatus('done')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setError(err.message)
      setStatus('idle')
    }
  }

  const input = { width: '100%', boxSizing: 'border-box', padding: '12px 14px', borderRadius: 12, border: '2px solid #1A1A1A', fontSize: 15, fontFamily: 'inherit', background: '#fff', color: '#1A1A1A' }
  const label = { display: 'block', fontSize: 13, fontWeight: 800, color: '#1A1A1A', marginBottom: 6 }
  const card = { background: '#fff', border: '2.5px solid #1A1A1A', borderRadius: 16, boxShadow: '4px 4px 0px #1A1A1A', padding: isMobile ? 16 : 22 }

  return (
    <>
      <Head>
        <title>Pet Groomer Jobs in Nepal | HamroPets Pet Spa is Hiring</title>
        <meta name="description" content="HamroPets is hiring pet groomers for its own pet spa, coming soon. Fixed monthly salary plus a share of every pet you groom. Apply now if you have pet grooming experience." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://www.hamropets.com/groomer-jobs" />
        <meta property="og:title" content="Pet Groomers Wanted | HamroPets Pet Spa" />
        <meta property="og:description" content="Fixed monthly salary plus a share of every pet you groom. Apply now if you have pet grooming experience." />
        <meta property="og:url" content="https://www.hamropets.com/groomer-jobs" />
        <meta property="og:type" content="website" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div style={{ minHeight: '100vh', background: '#F9FAFB', fontFamily: 'system-ui, -apple-system, sans-serif', overflowX: 'hidden', maxWidth: '100vw' }}>
        <nav style={{ background: '#FFFFFF', borderBottom: '3px solid #1A1A1A', position: 'sticky', top: 0, zIndex: 100 }}>
          <div style={{ maxWidth: 1000, margin: '0 auto', padding: isMobile ? '0 16px' : '0 28px', height: isMobile ? 60 : 72, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
              <div style={{ width: isMobile ? 34 : 42, height: isMobile ? 34 : 42, borderRadius: 10, background: '#FFD23F', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: isMobile ? 18 : 22, border: '2.5px solid #1A1A1A', boxShadow: '3px 3px 0px #1A1A1A', flexShrink: 0 }}>🐾</div>
              <div>
                <div style={{ fontWeight: 900, fontSize: isMobile ? 16 : 22, color: '#1A1A1A', letterSpacing: -0.5, lineHeight: 1 }}>HamroPets</div>
                <div style={{ fontSize: 9, color: '#58CC02', fontWeight: 800, letterSpacing: 0.5 }}>NEPAL&apos;S PET HOME</div>
              </div>
            </Link>
            <Link href="/walk-sit" style={{ background: '#fff', color: '#1A1A1A', padding: isMobile ? '8px 12px' : '9px 20px', borderRadius: 12, border: '2px solid #1A1A1A', fontSize: isMobile ? 12 : 14, fontWeight: 800, textDecoration: 'none', boxShadow: '2px 2px 0px #1A1A1A', whiteSpace: 'nowrap' }}>← Back</Link>
          </div>
        </nav>

        <div style={{ maxWidth: 760, margin: '0 auto', padding: isMobile ? '28px 16px 40px' : '48px 28px 64px' }}>
          <GroomerBanner placement="hiring-page" href="#apply" priority style={{ marginBottom: isMobile ? 20 : 28 }} />
          <span style={{ background: '#FFF0EB', color: '#FF6B35', padding: '5px 14px', borderRadius: 999, fontSize: 12, fontWeight: 900, display: 'inline-block', marginBottom: 12, border: '2px solid #1A1A1A', boxShadow: '2px 2px 0px #1A1A1A' }}>✂️ We&apos;re hiring</span>
          <h1 style={{ fontSize: isMobile ? 30 : 42, fontWeight: 900, color: '#1A1A1A', margin: '0 0 6px', letterSpacing: -1, lineHeight: 1.15 }}>Pet Groomers Wanted</h1>
          <div style={{ fontSize: isMobile ? 20 : 24, fontWeight: 800, color: '#1A1A1A', marginBottom: 12 }}>पेट ग्रुमर चाहिएको छ</div>
          <p style={{ color: '#374151', fontSize: isMobile ? 15 : 16, lineHeight: 1.7, fontWeight: 500, margin: '0 0 4px' }}>
            We are hiring groomers for our own pet spa, coming soon. Apply now if you have experience with pet grooming.
          </p>
          <p style={{ color: '#4B5563', fontSize: isMobile ? 14 : 15, lineHeight: 1.8, fontWeight: 500, margin: '0 0 24px' }}>
            हाम्रो आफ्नै पेट स्पा चाँडै आउँदैछ। पेट ग्रुमिङको अनुभव भए अहिले नै आवेदन दिनुहोस्।
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 14, marginBottom: 14 }}>
            <div style={{ ...card, background: '#E8F9ED' }}>
              <div style={{ fontSize: 26 }}>💰</div>
              <div style={{ fontSize: 16, fontWeight: 900, color: '#1A1A1A', marginTop: 4 }}>Fixed monthly salary</div>
              <div style={{ fontSize: 14, color: '#374151', fontWeight: 600, marginTop: 2 }}>निश्चित मासिक तलब</div>
            </div>
            <div style={{ ...card, background: '#FFF9E6' }}>
              <div style={{ fontSize: 26 }}>📈</div>
              <div style={{ fontSize: 16, fontWeight: 900, color: '#1A1A1A', marginTop: 4 }}>Plus a share of every pet you groom</div>
              <div style={{ fontSize: 14, color: '#374151', fontWeight: 600, marginTop: 2 }}>ग्रुमिङ गरेको प्रत्येक पेटको प्रतिशत</div>
            </div>
          </div>
          <p style={{ fontSize: 13, color: '#6B7280', fontWeight: 600, lineHeight: 1.7, margin: '0 0 28px' }}>
            Exact salary, share and location will be discussed with shortlisted applicants.<br />
            तलब, प्रतिशत र स्थान छनौट भएका आवेदकसँग छलफल गरेर तय गरिनेछ।
          </p>

          {status === 'done' ? (
            <div role="status" style={{ ...card, background: '#E8F9ED', textAlign: 'center', padding: isMobile ? 24 : 36 }}>
              <div style={{ fontSize: 44 }}>🎉</div>
              <div style={{ fontSize: 20, fontWeight: 900, color: '#1A1A1A', marginTop: 8 }}>Thank you! We got your application.</div>
              <div style={{ fontSize: 15, color: '#374151', fontWeight: 600, marginTop: 6, lineHeight: 1.7 }}>We will call or WhatsApp you if you are shortlisted.</div>
              <div style={{ fontSize: 15, color: '#374151', fontWeight: 600, marginTop: 6, lineHeight: 1.8 }}>धन्यवाद! हामीले तपाईंको आवेदन पायौं। छनौट भए हामी फोन वा WhatsApp गर्नेछौं।</div>
            </div>
          ) : (
            <form id="apply" onSubmit={submit} style={{ scrollMarginTop: 90, ...card, display: 'flex', flexDirection: 'column', gap: 16 }} noValidate>
              <div style={{ fontSize: 18, fontWeight: 900, color: '#1A1A1A' }}>Apply now / आवेदन दिनुहोस्</div>

              {/* Honeypot: hidden from people, bots fill it in */}
              <div aria-hidden="true" style={{ position: 'absolute', left: -9999, width: 1, height: 1, overflow: 'hidden' }}>
                <label>Website<input tabIndex={-1} autoComplete="off" value={form.website} onChange={e => set('website', e.target.value)} /></label>
              </div>

              <div>
                <label style={label} htmlFor="g-name">Full name / पूरा नाम *</label>
                <input id="g-name" style={input} value={form.fullName} onChange={e => set('fullName', e.target.value)} maxLength={100} autoComplete="name" required />
              </div>
              <div>
                <label style={label} htmlFor="g-phone">Phone or WhatsApp / फोन वा WhatsApp *</label>
                <input id="g-phone" style={input} type="tel" inputMode="tel" value={form.phone} onChange={e => set('phone', e.target.value)} maxLength={30} autoComplete="tel" required />
              </div>
              <div>
                <label style={label} htmlFor="g-area">Where do you live? / तपाईं कहाँ बस्नुहुन्छ? *</label>
                <input id="g-area" style={input} value={form.area} onChange={e => set('area', e.target.value)} maxLength={100} placeholder="e.g. Baneshwor, Kathmandu" required />
              </div>
              <div>
                <label style={label} htmlFor="g-exp">Grooming experience / ग्रुमिङ अनुभव *</label>
                <select id="g-exp" style={input} value={form.experience} onChange={e => set('experience', e.target.value)} required>
                  <option value="">Select / छान्नुहोस्</option>
                  {EXPERIENCE.map(x => <option key={x} value={x}>{x}</option>)}
                </select>
              </div>
              <div>
                <div style={label}>What can you do? / तपाईं के गर्न सक्नुहुन्छ?</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {SKILLS.map(s => {
                    const on = form.skills.includes(s)
                    return (
                      <button key={s} type="button" onClick={() => toggleSkill(s)} aria-pressed={on} style={{ padding: '9px 14px', borderRadius: 999, border: '2px solid #1A1A1A', background: on ? '#58CC02' : '#fff', color: on ? '#fff' : '#1A1A1A', fontWeight: 800, fontSize: 13, cursor: 'pointer', fontFamily: 'inherit' }}>{on ? '✓ ' : ''}{s}</button>
                    )
                  })}
                </div>
              </div>
              <div>
                <label style={label} htmlFor="g-salary">Expected monthly salary (optional) / अपेक्षित मासिक तलब</label>
                <input id="g-salary" style={input} value={form.expectedSalary} onChange={e => set('expectedSalary', e.target.value)} maxLength={60} placeholder="e.g. NPR 30,000" />
              </div>
              <div>
                <label style={label} htmlFor="g-link">Link to your past work (optional) / तपाईंको काम देखिने लिङ्क</label>
                <input id="g-link" style={input} type="url" inputMode="url" value={form.portfolioLink} onChange={e => set('portfolioLink', e.target.value)} maxLength={300} placeholder="Instagram, Facebook or Google Drive link" />
              </div>
              <div>
                <label style={label} htmlFor="g-msg">Anything else? (optional) / अरू केही?</label>
                <textarea id="g-msg" style={{ ...input, minHeight: 90, resize: 'vertical' }} value={form.message} onChange={e => set('message', e.target.value)} maxLength={1000} />
              </div>

              {error && <div role="alert" style={{ background: '#FFF1F0', border: '2px solid #DC2626', borderRadius: 12, padding: '10px 14px', color: '#991B1B', fontWeight: 700, fontSize: 14 }}>{error}</div>}

              <button type="submit" disabled={status === 'sending'} style={{ background: '#58CC02', color: '#fff', padding: '15px', borderRadius: 14, border: '2.5px solid #1A1A1A', fontSize: 16, fontWeight: 900, boxShadow: '3px 3px 0px #166534', cursor: status === 'sending' ? 'wait' : 'pointer', opacity: status === 'sending' ? 0.7 : 1, fontFamily: 'inherit' }}>
                {status === 'sending' ? 'Sending...' : 'Send my application / आवेदन पठाउनुहोस्'}
              </button>
            </form>
          )}
        </div>

        <footer style={{ background: '#FFFFFF', padding: '24px 16px', borderTop: '3px solid #1A1A1A', textAlign: 'center' }}>
          <span style={{ color: '#6B7280', fontSize: 12, fontWeight: 500 }}>© 2026 HamroPets · </span>
          <Link href="/" style={{ color: '#6B7280', fontSize: 12, fontWeight: 700, textDecoration: 'none' }}>← Back to Home</Link>
        </footer>
      </div>
    </>
  )
}
