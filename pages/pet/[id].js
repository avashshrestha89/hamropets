import Head from 'next/head'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { trackOnce } from '../../lib/analytics'
import { createClient } from '@supabase/supabase-js'
import ShareBar from '../../components/ShareBar'
import { hidesContact as tierHidesContact } from '../../lib/privacy'
import { ScamTicker, ScamAlert } from '../../components/ScamWarning'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

export async function getServerSideProps({ params }) {
  const { id } = params
  const { data, error } = await supabase
    .from('pet_listings')
    .select('*')
    .eq('id', id)
    .in('status', ['approved', 'adopted'])
    .single()
  if (error || !data) return { notFound: true }
  return { props: { pet: data } }
}

// Shows the owner's description the way they typed it: paragraphs, headings, bullet lines, clickable links.
function renderDescription(text, fontSize) {
  const BULLET = /^[•·▪●\-\*]\s+/
  const linkify = (str) => String(str).split(/(https?:\/\/[^\s]+)/g).map((part, j) => (
    j % 2 === 1
      ? <a key={j} href={part} target="_blank" rel="noopener noreferrer nofollow ugc" style={{ color: '#1D4ED8', fontWeight: 700, textDecoration: 'underline' }}>{part}</a>
      : part
  ))
  const base = { fontSize, color: '#374151', lineHeight: 1.75, fontWeight: 500, overflowWrap: 'anywhere' }
  const blocks = String(text || '').replace(/\r/g, '').trim().split(/\n\s*\n/).filter(Boolean)
  return blocks.map((block, i) => {
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean)
    return (
      <div key={i} style={{ margin: i === 0 ? 0 : '14px 0 0' }}>
        {lines.map((line, k) => {
          if (BULLET.test(line)) {
            const body = line.replace(BULLET, '')
            const c = body.indexOf(':')
            const label = c > 0 && c < 70 ? body.slice(0, c + 1) : ''
            return (
              <div key={k} style={{ ...base, display: 'flex', gap: 8, marginTop: k === 0 ? 0 : 6 }}>
                <span aria-hidden="true" style={{ color: '#58CC02', fontWeight: 900, flexShrink: 0 }}>•</span>
                <span style={{ minWidth: 0 }}>{label ? <strong style={{ color: '#1A1A1A', fontWeight: 800 }}>{label}</strong> : null}{linkify(label ? body.slice(c + 1) : body)}</span>
              </div>
            )
          }
          const isHeading = lines.length > 1 && k === 0 && line.length < 90 && /[:：]$/.test(line)
          return (
            <p key={k} style={{ ...base, margin: k === 0 ? 0 : '6px 0 0', ...(isHeading ? { color: '#1A1A1A', fontWeight: 800, fontSize: fontSize + 1 } : {}) }}>{linkify(line)}</p>
          )
        })}
      </div>
    )
  })
}

export default function PetDetail({ pet }) {
  // GA: one view per pet per visit. Only species, status and listing tier (no names or contacts).
  useEffect(() => {
    if (!pet || !pet.id) return
    trackOnce(`pet_view_${pet.id}`, 'pet_profile_view', {
      species: String(pet.species || 'unknown').toLowerCase().slice(0, 20),
      status: pet.status || 'unknown',
      listing_tier: pet.boost_tier || 'free',
    })
  }, [pet && pet.id])
  const [isMobile, setIsMobile] = useState(false)
  const [activePhoto, setActivePhoto] = useState(0)

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const speciesEmoji = { dog: '🐕', cat: '🐈', bird: '🐦', rabbit: '🐰', other: '🐾' }
  const speciesColor = { dog: '#FF6B35', cat: '#7B5EA7', bird: '#38BDF8', rabbit: '#FF6B9D', other: '#58CC02' }
  const emoji = speciesEmoji[pet.species?.toLowerCase()] || '🐾'
  const color = speciesColor[pet.species?.toLowerCase()] || '#58CC02'
  const isAdopted = pet.status === 'adopted'
  const hidesContact = tierHidesContact(pet.boost_tier)

  const age = [
    pet.age_years > 0 ? `${pet.age_years} year${pet.age_years > 1 ? 's' : ''}` : '',
    pet.age_months > 0 ? `${pet.age_months} month${pet.age_months > 1 ? 's' : ''}` : '',
  ].filter(Boolean).join(', ') || pet.pet_age || 'Unknown'

  return (
    <>
    <Head>
  <title>{pet.pet_name} — {pet.breed || pet.species} for Free Adoption in {pet.location} | HamroPets Nepal</title>
  <meta name="description" content={`Adopt ${pet.pet_name}${pet.breed ? `, a ${pet.breed}` : ''} ${pet.species?.toLowerCase()} in ${pet.location}, Nepal. ${pet.vaccinated ? 'Vaccinated. ' : ''}${pet.neutered ? 'Neutered. ' : ''}Free adoption presented by Adopt a Dog Nepal — 700+ pets rehomed since 2018. Contact owner directly on HamroPets.`} />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="index, follow" />
  <meta httpEquiv="content-language" content="en-NP, ne-NP" />
  <link rel="canonical" href={`https://www.hamropets.com/pet/${pet.id}`} />
  <meta property="og:title" content={`${pet.pet_name} — Free Adoption in ${pet.location} | HamroPets`} />
  <meta property="og:description" content={`Adopt ${pet.pet_name}${pet.breed ? `, a ${pet.breed}` : ''} in ${pet.location}. Free adoption on HamroPets — Nepal's first pet platform.`} />
  <meta property="og:image" content={pet.images?.[0] || 'https://media.hamropets.com/ChatGPT%20Image%20Sep%209,%202026,%2012_25_32%20PM.png'} />
  <meta property="og:type" content="website" />
  <meta property="og:url" content={`https://www.hamropets.com/pet/${pet.id}`} />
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
            <Link href="/adopt" style={{ background: '#fff', color: '#1A1A1A', padding: isMobile ? '7px 14px' : '9px 20px', borderRadius: 12, border: '2px solid #1A1A1A', fontSize: isMobile ? 12 : 14, fontWeight: 800, textDecoration: 'none', boxShadow: '2px 2px 0px #1A1A1A', whiteSpace: 'nowrap' }}>← Back to Listings</Link>
          </div>
        </nav>

        {/* ADOPTED BANNER */}
        {isAdopted && (
          <div style={{ background: '#FF6B9D', padding: isMobile ? '14px 16px' : '16px 28px', borderBottom: '3px solid #1A1A1A', textAlign: 'center' }}>
            <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              <span style={{ fontSize: isMobile ? 24 : 32 }}>🎉</span>
              <div>
                <div style={{ fontWeight: 900, fontSize: isMobile ? 16 : 20, color: '#fff' }}>{pet.pet_name} has found a loving home!</div>
                <div style={{ fontSize: isMobile ? 12 : 14, color: 'rgba(255,255,255,0.9)', fontWeight: 600 }}>This pet has been successfully adopted through HamroPets · Presented by Adopt a Dog Nepal</div>
              </div>
              <span style={{ fontSize: isMobile ? 24 : 32 }}>🐾</span>
            </div>
          </div>
        )}

        {/* SCAM WARNING STRIP */}
        {!isAdopted && <ScamTicker isMobile={isMobile} />}

        <div style={{ maxWidth: 1000, margin: '0 auto', padding: isMobile ? '24px 16px' : '48px 28px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: isMobile ? 24 : 48 }}>

            {/* LEFT — PHOTOS */}
            <div>
              <div style={{ position: 'relative', height: isMobile ? 320 : 420, borderRadius: 20, border: '3px solid #1A1A1A', boxShadow: '5px 5px 0px #1A1A1A', overflow: 'hidden', background: `linear-gradient(135deg, ${color}25, ${color}50)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 120 }}>
                {pet.images && pet.images.length > 0 ? (
                  <img src={pet.images[activePhoto]} alt={pet.pet_name} style={{ width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'center', background: '#F9FAFB' }} />
                ) : emoji}

                {/* ADOPTED OVERLAY */}
                {isAdopted && (
                  <div style={{ position: 'absolute', inset: 0, background: 'rgba(255, 107, 157, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ background: '#FF6B9D', color: '#fff', padding: '12px 28px', borderRadius: 999, fontSize: isMobile ? 18 : 24, fontWeight: 900, border: '3px solid #fff', boxShadow: '0 4px 20px rgba(0,0,0,0.3)', transform: 'rotate(-8deg)' }}>
                      🎉 ADOPTED
                    </div>
                  </div>
                )}
              </div>

              {/* Thumbnails */}
              {pet.images && pet.images.length > 1 && (
                <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                  {pet.images.slice(0, 4).map((img, i) => (
                    <div key={i} onClick={() => setActivePhoto(i)} style={{ flex: 1, height: isMobile ? 60 : 80, borderRadius: 10, border: `2.5px solid ${i === activePhoto ? '#1A1A1A' : '#E5E7EB'}`, overflow: 'hidden', cursor: 'pointer', boxShadow: i === activePhoto ? '2px 2px 0px #1A1A1A' : 'none' }}>
                      <img src={img} alt={`${pet.pet_name} ${i + 1}`} style={{ width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'center', background: '#F9FAFB' }} />
                    </div>
                  ))}
                </div>
              )}
              {/* SHARE */}
              <ShareBar
                isMobile={isMobile}
                path={`/pet/${pet.id}`}
                title={`${pet.pet_name} needs a home`}
                text={isAdopted ? `${pet.pet_name} found a home through HamroPets!` : `🐾 ${pet.pet_name}${pet.breed ? ` (${pet.breed})` : ''} in ${pet.location} needs a loving home. Free adoption:`}
                heading={isAdopted ? '🎉 Share the good news' : `📣 Know someone who'd adopt ${pet.pet_name}? Share`}
              />
              {/* Free adoption disclaimer */}
              <div style={{ marginTop: 16, background: '#FFF9E6', border: '2px solid #FFD23F', borderRadius: 12, padding: '12px 16px' }}>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#1A1A1A', lineHeight: 1.6 }}>
                  🐾 Adoption is 100% free. We do not charge any adoption fee, transportation fee, delivery fee, or any other charges. If anyone asks you to pay for adoption, HamroPets and Adopt a Dog Nepal are not liable for any such expenses.
                </p>
                <p style={{ margin: '8px 0 0', fontSize: 13, fontWeight: 600, color: '#444', lineHeight: 1.6 }}>
                  🐾 दत्तक लिनु पूर्णतः निःशुल्क छ। हामी कुनै पनि दत्तक शुल्क, यातायात शुल्क, वा अन्य कुनै शुल्क लिँदैनौं। यदि कसैले दत्तकका लागि पैसा माग्छ भने, HamroPets र Adopt a Dog Nepal त्यस्तो खर्चका लागि जिम्मेवार छैनौं।
                </p>
              </div>
              {/* Video */}
              {pet.video_url && (
                <div style={{ marginTop: 16 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#1A1A1A', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }}>🎥 Video</div>
                  <video controls style={{ width: '100%', borderRadius: 14, border: '2px solid #1A1A1A', boxShadow: '3px 3px 0px #1A1A1A' }}>
                    <source src={pet.video_url} type="video/mp4" />
                  </video>
                </div>
              )}
            </div>

            {/* RIGHT — DETAILS */}
            <div>
              {/* Tags */}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
                <span style={{ background: color, color: '#fff', padding: '4px 14px', borderRadius: 999, fontSize: 12, fontWeight: 900, border: '1.5px solid #1A1A1A', textTransform: 'capitalize' }}>{pet.species}</span>
                {isAdopted ? (
                  <span style={{ background: '#FF6B9D', color: '#fff', padding: '4px 14px', borderRadius: 999, fontSize: 12, fontWeight: 900, border: '1.5px solid #1A1A1A' }}>🎉 ADOPTED</span>
                ) : (
                  <span style={{ background: '#E8F9ED', color: '#166534', padding: '4px 14px', borderRadius: 999, fontSize: 12, fontWeight: 900, border: '1.5px solid #1A1A1A' }}>✅ Available</span>
                )}
                {!isAdopted && <span style={{ background: '#58CC02', color: '#fff', padding: '4px 14px', borderRadius: 999, fontSize: 12, fontWeight: 900, border: '1.5px solid #1A1A1A' }}>FREE</span>}
              </div>

              {/* Name */}
              <h1 style={{ fontSize: isMobile ? 36 : 48, fontWeight: 900, color: '#1A1A1A', margin: '0 0 6px', letterSpacing: -1.5 }}>{pet.pet_name}</h1>
              <p style={{ color: '#6B7280', fontSize: isMobile ? 14 : 16, marginBottom: 24, fontWeight: 600 }}>
                {pet.breed || pet.species} · {pet.gender} · {age}
              </p>

              {/* Info grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: isMobile ? 10 : 12, marginBottom: 20 }}>
                {[
                  ['📍 Location', pet.location, '#FFF9E6'],
                  ['🎂 Age', age, '#F0F8FF'],
                  ['💉 Vaccinated', pet.vaccinated ? 'Yes ✓' : 'Not confirmed', pet.vaccinated ? '#E8F9ED' : '#fff'],
                  ['✂️ Neutered', pet.neutered ? 'Yes ✓' : 'Not confirmed', pet.neutered ? '#E8F9ED' : '#fff'],
                  ['👶 Good with kids', pet.friendly_children === 'yes' ? 'Yes ✓' : pet.friendly_children === 'no' ? 'No' : 'Unknown', pet.friendly_children === 'yes' ? '#E8F9ED' : '#fff'],
                  ['🐕 Good with dogs', pet.friendly_dogs === 'yes' ? 'Yes ✓' : pet.friendly_dogs === 'no' ? 'No' : 'Unknown', pet.friendly_dogs === 'yes' ? '#E8F9ED' : '#fff'],
                  ['🚽 Potty trained', pet.potty_trained === 'yes' ? 'Yes ✓' : pet.potty_trained === 'no' ? 'No' : 'Unknown', pet.potty_trained === 'yes' ? '#E8F9ED' : '#fff'],
                ].map(([k, v, bg]) => (
                  <div key={k} style={{ background: bg, borderRadius: 12, padding: isMobile ? '10px 12px' : '12px 16px', border: '1.5px solid #E5E7EB' }}>
                    <div style={{ fontSize: isMobile ? 10 : 12, color: '#888', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.3 }}>{k}</div>
                    <div style={{ fontSize: isMobile ? 13 : 15, fontWeight: 800, color: '#1A1A1A', marginTop: 3, textTransform: 'capitalize' }}>{v}</div>
                  </div>
                ))}
              </div>

             {/* Description */}
              <div style={{ background: '#FAFAFA', borderRadius: 14, padding: isMobile ? '14px' : '20px', border: '1.5px solid #E5E7EB', marginBottom: 16 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#1A1A1A', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>About {pet.pet_name}</div>
                {renderDescription(pet.description, isMobile ? 14 : 15)}
              </div>

              {/* Reason for Adoption */}
              {pet.reason_for_adoption && (
                <div style={{ background: '#FFF9E6', borderRadius: 14, padding: isMobile ? '14px' : '20px', border: '1.5px solid #FFD23F', marginBottom: 16 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#1A1A1A', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>💛 Reason for Adoption</div>
                  {renderDescription(pet.reason_for_adoption, isMobile ? 14 : 15)}
                </div>
              )}

              {/* Other Info */}
              {pet.other_info && (
                <div style={{ background: '#F0F8FF', borderRadius: 14, padding: isMobile ? '14px' : '20px', border: '1.5px solid #38BDF8', marginBottom: 16 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#1A1A1A', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>ℹ️ Additional Info</div>
                  {renderDescription(pet.other_info, isMobile ? 14 : 15)}
                </div>
              )}

            {/* Owner Info — hidden for Priority Shield */}
              {!isAdopted && !hidesContact && (
                <div style={{ background: '#F9FAFB', borderRadius: 14, padding: isMobile ? '14px' : '20px', border: '1.5px solid #E5E7EB', marginBottom: 20 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#1A1A1A', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 12 }}>👤 Owner Details</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {pet.submitter_name && (
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <span style={{ fontSize: 13, color: '#6B7280', fontWeight: 600, minWidth: 80 }}>Name:</span>
                        <span style={{ fontSize: 13, color: '#1A1A1A', fontWeight: 700 }}>{pet.submitter_name}</span>
                      </div>
                    )}
                    {pet.submitter_phone && (
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <span style={{ fontSize: 13, color: '#6B7280', fontWeight: 600, minWidth: 80 }}>Phone:</span>
                        <span style={{ fontSize: 13, color: '#1A1A1A', fontWeight: 700 }}>{pet.submitter_phone}</span>
                      </div>
                    )}
                    {pet.submitter_address && (
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <span style={{ fontSize: 13, color: '#6B7280', fontWeight: 600, minWidth: 80 }}>Address:</span>
                        <span style={{ fontSize: 13, color: '#1A1A1A', fontWeight: 700 }}>{pet.submitter_address}</span>
                      </div>
                    )}
                  </div>
                </div>
                      )}

                   {/* Priority Shield — hide phone, show apply button */}
              {!isAdopted && pet.boost_tier === 'shield' && (
                <div style={{ background: '#F5F3FF', borderRadius: 14, padding: isMobile ? '14px' : '20px', border: '2px solid #7C3AED', marginBottom: 20 }}>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#7C3AED', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 8 }}>🛡️ Protected Listing</div>
                  <p style={{ margin: '0 0 16px', fontSize: 14, color: '#1A1A1A', fontWeight: 600, lineHeight: 1.5 }}>
                    This owner's contact details are private. Fill out a quick form and we'll connect you with them.
                  </p>
                  <a href={`/adopt/apply/${pet.id}`} style={{ display: 'inline-block', background: '#FFD23F', color: '#1A1A1A', padding: '12px 24px', borderRadius: 12, fontSize: 14, fontWeight: 900, textDecoration: 'none', border: '2px solid #1A1A1A', boxShadow: '3px 3px 0px #1A1A1A' }}>
                    🐾 Apply to Adopt {pet.pet_name} →
                  </a>
                </div>
              )}

              {/* Contact buttons or Adopted message */}
              {isAdopted ? (
                <div style={{ background: '#FFF0F6', borderRadius: 16, padding: '24px', border: '2px solid #FF6B9D', textAlign: 'center' }}>
                  <div style={{ fontSize: 36, marginBottom: 10 }}>🎉</div>
                  <div style={{ fontWeight: 900, fontSize: isMobile ? 16 : 18, color: '#1A1A1A', marginBottom: 6 }}>{pet.pet_name} has been adopted!</div>
                  <div style={{ fontSize: isMobile ? 13 : 14, color: '#6B7280', fontWeight: 500, marginBottom: 16 }}>This pet has found a loving home through HamroPets.</div>
                  <Link href="/adopt" style={{ background: '#58CC02', color: '#fff', padding: '12px 24px', borderRadius: 12, fontSize: 14, fontWeight: 900, textDecoration: 'none', border: '2px solid #1A1A1A', boxShadow: '3px 3px 0px #166534', display: 'inline-block' }}>Find Other Pets →</Link>
                </div>
                       ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {pet.boost_tier === 'shield' ? (
                    <>
                      <div style={{ background: '#1A3320', borderRadius: 14, padding: '16px', border: '2.5px solid #1A1A1A', boxShadow: '3px 3px 0px #1A1A1A' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                          <span style={{ background: '#FFD23F', color: '#1A1A1A', fontSize: 11, fontWeight: 900, padding: '3px 10px', borderRadius: 999, border: '1.5px solid #1A1A1A' }}>🛡️ PRIORITY SHIELD</span>
                        </div>
                        <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: isMobile ? 13 : 14, fontWeight: 500, lineHeight: 1.6, margin: '0 0 12px' }}>
                          To ensure {pet.pet_name} finds the safest forever home, the owner is personally reviewing each application. Apply in 2 minutes — we will share your profile directly with the owner.
                        </p>
                        <a href={`/adopt/apply/${pet.id}`} style={{ background: '#FFD23F', color: '#1A1A1A', padding: isMobile ? '13px' : '15px', borderRadius: 12, border: '2px solid #1A1A1A', fontSize: isMobile ? 14 : 15, fontWeight: 900, textDecoration: 'none', textAlign: 'center', boxShadow: '3px 3px 0px #B45309', display: 'block' }}>
                          🐾 Apply to Adopt {pet.pet_name} →
                        </a>
                      </div>
                      <div style={{ background: '#FFFBDE', borderRadius: 12, padding: '12px 16px', border: '1.5px solid #FFD23F', fontSize: isMobile ? 12 : 13, color: '#92400E', fontWeight: 600 }}>
                        🔒 Owner's contact is private. Applications are reviewed by HamroPets before forwarding.
                      </div>
                    </>
                  ) : (pet.boost_tier === 'private' || pet.boost_tier === 'boost_private') ? (
                    <>
                      <div style={{ background: '#F2F7F0', borderRadius: 14, padding: isMobile ? '16px' : '20px', border: '2.5px solid #244B38', boxShadow: '3px 3px 0px #1A1A1A' }}>
                        <div style={{ fontSize: 13, fontWeight: 900, color: '#244B38', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 }}>🔒 Private contact / गोप्य सम्पर्क</div>
                        <p style={{ margin: '0 0 4px', fontSize: 14, color: '#1A1A1A', fontWeight: 700, lineHeight: 1.6 }}>
                          The owner's phone number is private. To adopt {pet.pet_name}:
                        </p>
                        <p style={{ margin: '0 0 14px', fontSize: 14, color: '#1A1A1A', fontWeight: 700, lineHeight: 1.7 }}>
                          मालिकको फोन नम्बर गोप्य छ। {pet.pet_name} लाई अपनाउन:
                        </p>
                        {[
                          ['Tap the yellow button below and fill out the form. It takes 2 minutes.', 'तलको पहेँलो बटन थिचेर फारम भर्नुहोस्। २ मिनेट लाग्छ।'],
                          ['We read your form.', 'हामी तपाईंको फारम पढ्छौं।'],
                          ['If you are a good match, the owner will contact you.', 'तपाईं मिल्नुभयो भने मालिकले तपाईंलाई सम्पर्क गर्नेछन्।'],
                        ].map(([en, ne], i) => (
                          <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 10 }}>
                            <div style={{ width: 24, height: 24, borderRadius: '50%', background: '#244B38', color: '#fff', fontSize: 13, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{i + 1}</div>
                            <div>
                              <div style={{ fontSize: 13, color: '#374151', lineHeight: 1.5, fontWeight: 600 }}>{en}</div>
                              <div style={{ fontSize: 13, color: '#4A5A4D', lineHeight: 1.6 }}>{ne}</div>
                            </div>
                          </div>
                        ))}
                        <a href={`/adopt/apply/${pet.id}`} style={{ background: '#FFD23F', color: '#1A1A1A', padding: isMobile ? '13px' : '15px', borderRadius: 12, border: '2px solid #1A1A1A', fontSize: isMobile ? 14 : 15, fontWeight: 900, textDecoration: 'none', textAlign: 'center', boxShadow: '3px 3px 0px #1A1A1A', display: 'block', marginTop: 6 }}>
                          🐾 Apply to Adopt {pet.pet_name} / फारम भर्नुहोस् →
                        </a>
                      </div>
                      <div style={{ background: '#FFFBDE', borderRadius: 12, padding: '12px 16px', border: '1.5px solid #FFD23F', fontSize: isMobile ? 12 : 13, color: '#92400E', fontWeight: 600, lineHeight: 1.6 }}>
                        The owner chooses one family. If you are not chosen, you may not hear back. Please do not try to find the owner's number.<br />
                        मालिकले एउटा परिवार छान्छन्। तपाईं छानिनुभएन भने जवाफ नआउन सक्छ। कृपया मालिकको नम्बर खोज्ने प्रयास नगर्नुहोस्।
                      </div>
                    </>
                  ) : (
                    <>
                      <a href={`tel:${pet.submitter_phone}`} onClick={e => e.stopPropagation()} style={{ background: '#58CC02', color: '#fff', padding: isMobile ? '14px' : '16px', borderRadius: 14, border: '2.5px solid #1A1A1A', fontSize: isMobile ? 15 : 16, fontWeight: 900, textDecoration: 'none', textAlign: 'center', boxShadow: '3px 3px 0px #166534', display: 'block' }}>
                        📞 Call Owner — {pet.submitter_phone}
                      </a>
                      <a href={`https://wa.me/977${(pet.submitter_whatsapp || pet.submitter_phone)?.replace(/^0/, '').replace(/^\+977/, '')}`} target="_blank" rel="noreferrer" style={{ background: '#25D366', color: '#fff', padding: isMobile ? '12px' : '14px', borderRadius: 14, border: '2.5px solid #1A1A1A', fontSize: isMobile ? 14 : 15, fontWeight: 900, textDecoration: 'none', textAlign: 'center', boxShadow: '3px 3px 0px #1A1A1A', display: 'block' }}>
                        💬 WhatsApp Owner
                      </a>
                    </>
                             )}
                  <ScamAlert pet={pet} isMobile={isMobile} />
                </div>
              )}
                  {/* Swor AI promo: same look as the homepage band, tracked link */}
                  <a href="https://sworai.com/?utm_source=hamropets&utm_medium=pet_profile&utm_campaign=cross_promo" target="_blank" rel="noopener" className="hp-promo-btn" style={{ display: 'block', textDecoration: 'none', marginTop: 16 }}>
                    <div className="hp-swor" style={{ borderRadius: 14, border: '2.5px solid #1A1A1A', padding: isMobile ? '16px' : '18px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14, position: 'relative', zIndex: 1, minWidth: 0 }}>
                        <div aria-hidden="true" className="hp-wave hp-wave-lg" style={{ transform: 'scale(.7)', transformOrigin: 'left center', width: 60 }}><span /><span /><span /><span /><span /><span /><span /></div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: isMobile ? 15 : 17, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.25 }}>Swor AI: the Nepali voice behind our pet videos</div>
                          <div style={{ fontSize: 13, color: '#E5E7EB', marginTop: 3, fontWeight: 500 }}>Turn any text into a natural Nepali voiceover in seconds.</div>
                        </div>
                      </div>
                      <div style={{ position: 'relative', zIndex: 1, background: '#FF6B35', color: '#1A1A1A', padding: '10px 20px', minHeight: 44, display: 'inline-flex', alignItems: 'center', borderRadius: 12, border: '2.5px solid #1A1A1A', boxShadow: '3px 3px 0 #FFD23F', fontSize: 14, fontWeight: 900, whiteSpace: 'nowrap' }}>Try Swor AI <span className="hp-arrow" aria-hidden="true" style={{ marginLeft: 6 }}>→</span></div>
                    </div>
                  </a>
                          
                    </div>
                  </div>

              {/* BACK LINK */}
          <div style={{ marginTop: 40, paddingTop: 28, borderTop: '2px solid #E5E7EB' }}>
            <Link href="/adopt" style={{ background: '#fff', color: '#1A1A1A', padding: '11px 22px', borderRadius: 12, border: '2px solid #1A1A1A', fontSize: 14, fontWeight: 800, textDecoration: 'none', boxShadow: '3px 3px 0px #1A1A1A', display: 'inline-block' }}>← Browse More Pets</Link>
          </div>
        </div>

        {/* FOOTER */}
        <footer style={{ background: '#FFFFFF', marginTop: isMobile ? 48 : 64, padding: isMobile ? '24px 16px' : '32px 28px', borderTop: '3px solid #1A1A1A' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', flexDirection: isMobile ? 'column' : 'row', justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', gap: 10 }}>
            <span style={{ color: '#9CA3AF', fontSize: 13, fontWeight: 600 }}>© 2025 HamroPets · Nepal's First Pet Platform</span>
            <Link href="/" style={{ color: '#6B7280', fontSize: 13, textDecoration: 'none', fontWeight: 700 }}>← Back to Home</Link>
          </div>
        </footer>

      </div>
    </>
  )
}
