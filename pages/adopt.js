import Head from 'next/head'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { hidesContact } from '../lib/privacy'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

export async function getServerSideProps({ query }) {
  const { species, location } = query
  let supabaseQuery = supabase
    .from('pet_listings')
    .select('*')
    .in('status', ['approved', 'adopted'])
    .order('created_at', { ascending: false })
  if (species && species !== 'All') {
    supabaseQuery = supabaseQuery.ilike('species', species.slice(0, -1))
  }
  if (location && location !== 'All Nepal') {
    supabaseQuery = supabaseQuery.ilike('location', `%${location}%`)
  }
  const { data } = await supabaseQuery
  return { props: { pets: data || [] } }
}

function AutoScroller() {
  const photos = [
    'https://elfqryasvlhawhrlwhvn.supabase.co/storage/v1/object/public/hamropets-media/success-stories/591136623_2212884655904492_4198644748439595867_n.jpg',
    'https://elfqryasvlhawhrlwhvn.supabase.co/storage/v1/object/public/hamropets-media/success-stories/9DC3A6E1-40CE-472D-8B24-62156481C0C1.JPG',
    'https://elfqryasvlhawhrlwhvn.supabase.co/storage/v1/object/public/hamropets-media/success-stories/IMG_1657.JPG',
    'https://elfqryasvlhawhrlwhvn.supabase.co/storage/v1/object/public/hamropets-media/success-stories/IMG_1658.JPG',
    'https://elfqryasvlhawhrlwhvn.supabase.co/storage/v1/object/public/hamropets-media/success-stories/IMG_1659.JPG',
    'https://elfqryasvlhawhrlwhvn.supabase.co/storage/v1/object/public/hamropets-media/success-stories/IMG_1674.JPG',
    'https://elfqryasvlhawhrlwhvn.supabase.co/storage/v1/object/public/hamropets-media/success-stories/IMG_1668.JPG',
    'https://elfqryasvlhawhrlwhvn.supabase.co/storage/v1/object/public/hamropets-media/success-stories/IMG_1665.JPG',
  ]
  const doubled = [...photos, ...photos]

  return (
    <div style={{ width: '100%', background: '#1A1A1A', overflow: 'hidden' }}>
      <div style={{ padding: '16px 0 12px', textAlign: 'center' }}>
        <span style={{ color: '#FFFFFF', fontSize: 13, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', opacity: 0.6 }}>Real Success Stories</span>
      </div>
      <div style={{ overflow: 'hidden', height: 170 }}>
        <div style={{ display: 'flex', gap: 12, paddingLeft: 12, animation: 'scrollLeft 28s linear infinite', width: 'max-content', height: '100%' }}>
          {doubled.map((src, i) => (
            <div key={i} style={{ width: 170, height: 160, flexShrink: 0, borderRadius: 14, overflow: 'hidden', border: '2px solid #333' }}>
              <img src={src} alt="Adoption success story" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
            </div>
          ))}
        </div>
      </div>
      <div style={{ padding: '12px 0 16px', textAlign: 'center' }}>
        <span style={{ color: '#58CC02', fontSize: 15, fontWeight: 900, letterSpacing: 0.5 }}>1,000+ Pets Rehomed</span>
        <span style={{ color: '#ffffff', fontSize: 13, fontWeight: 500, opacity: 0.5, marginLeft: 8 }}>Since 2018</span>
      </div>
      <style>{`
        @keyframes scrollLeft {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  )
}
const SWOR_BANNER_VIDEO = ''
const SWOR_BANNER_POSTER = ''

export default function Adopt({ pets }) {
  const [isMobile, setIsMobile] = useState(false)
  const [ledPaused, setLedPaused] = useState(false)
  const [species, setSpecies] = useState('All')
  const [location, setLocation] = useState('All')

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth <= 768)
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  const speciesEmoji = { dog: '🐕', cat: '🐈', bird: '🐦', rabbit: '🐰', other: '🐾' }
  const speciesColor = { dog: '#FF6B35', cat: '#7B5EA7', bird: '#38BDF8', rabbit: '#FF6B9D', other: '#58CC02' }

  const filtered = pets.filter(p => {
    const speciesMatch = species === 'All' || p.species.toLowerCase() === species.toLowerCase().replace('s', '')
    const locationMatch = location === 'All' || p.location?.toLowerCase().includes(location.toLowerCase())
    return speciesMatch && locationMatch
  })

  // Paid tiers: Priority Shield pets (is_super_featured) and Featured pets (is_featured).
  // Only live listings are pinned, never adopted ones. Pinned pets are kept out of the main grid so nothing shows twice.
  const livePets = filtered.filter(p => p.status === 'approved')
  const urgentPets = livePets.filter(p => p.is_super_featured).slice(0, 2)
  const starPets = livePets.filter(p => p.is_featured && !p.is_super_featured).slice(0, 3)
  const pinnedIds = new Set([...urgentPets, ...starPets].map(p => p.id))
  const gridPets = filtered.filter(p => !pinnedIds.has(p.id))

  return (
    <>
      <Head>
        <title>Adopt a Dog or Cat in Nepal — Free Pet Adoption Kathmandu | HamroPets</title>
        <meta name="description" content="Free pet adoption in Nepal. Browse verified dog and cat listings across Kathmandu, Lalitpur and Bhaktapur. All adoptions 100% free. Presented by Adopt a Dog Nepal — 700+ pets rehomed since 2018. Payment via eSewa and Khalti." />
        <meta httpEquiv="content-language" content="en-NP, ne-NP" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
    <link rel="canonical" href="https://www.hamropets.com/adopt" />
        <meta name="keywords" content="adopt dog Nepal, adopt cat Nepal, pet adoption Kathmandu, free dog adoption Nepal, rescue dog Nepal, puppy adoption Kathmandu, cat adoption Kathmandu, adopt a dog in Nepal, kukur adopt garne, dog adoption Lalitpur, free pet adoption Kathmandu, adopt street dog Nepal, animal shelter Kathmandu, dog rescue Nepal" />
        <meta name="robots" content="index, follow" />
        <meta property="og:title" content="Adopt a Dog or Cat in Nepal — Free Pet Adoption | HamroPets" />
        <meta property="og:description" content="Browse pets available for free adoption across Nepal. All listings verified and approved. Presented by Adopt a Dog Nepal since 2018. 700+ pets rehomed." />
        <meta property="og:url" content="https://www.hamropets.com/adopt" />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="https://res.cloudinary.com/dkxxscyei/image/upload/v1780649873/hamro_2_gsifdx.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Adopt a Dog or Cat in Nepal — Free | HamroPets" />
        <meta name="twitter:description" content="Free pet adoption across Nepal. Verified listings from Kathmandu Valley. Presented by Adopt a Dog Nepal since 2018." />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "ItemList",
                "name": "Pets Available for Adoption in Nepal",
                "description": "Browse dogs, cats and other pets available for free adoption across Nepal on HamroPets.",
                "url": "https://www.hamropets.com/adopt"
              },
              {
                "@context": "https://schema.org",
                "@type": "FAQPage",
                "mainEntity": [
                  {
                    "@type": "Question",
                    "name": "How to adopt a dog in Kathmandu?",
                    "acceptedAnswer": {
                      "@type": "Answer",
                      "text": "To adopt a dog in Kathmandu, browse available pets on HamroPets, contact the owner directly using the phone or WhatsApp button, arrange a meeting to see the pet, and confirm the adoption. All listings on HamroPets are free and reviewed by the Adopt a Dog Nepal team."
                    }
                  },
                  {
                    "@type": "Question",
                    "name": "Is pet adoption free on HamroPets?",
                    "acceptedAnswer": {
                      "@type": "Answer",
                      "text": "Yes. Pet adoption on HamroPets is completely free. We never charge adopters any fee. HamroPets connects you directly with pet owners and rescue organizations at no cost."
                    }
                  },
                  {
                    "@type": "Question",
                    "name": "Are adopted street dogs healthy?",
                    "acceptedAnswer": {
                      "@type": "Answer",
                      "text": "Yes. Dogs listed on HamroPets are typically vaccinated against rabies and distemper, dewormed, and many are spayed or neutered. Each listing clearly shows the vaccination and neutering status so you know exactly what to expect."
                    }
                  },
                  {
                    "@type": "Question",
                    "name": "Can I adopt a cat in Kathmandu?",
                    "acceptedAnswer": {
                      "@type": "Answer",
                      "text": "Yes. HamroPets features cats and kittens available for adoption across Kathmandu Valley alongside dogs. Browse the listings and filter by species to find cats near you."
                    }
                  },
                  {
                    "@type": "Question",
                    "name": "Why should I adopt instead of buying a dog in Nepal?",
                    "acceptedAnswer": {
                      "@type": "Answer",
                      "text": "Adopting saves a life and costs nothing compared to buying from a breeder which can cost NPR 13,500 to NPR 50,000+. Adopted dogs from Nepal are resilient, loyal, and often already vaccinated and neutered. You also help reduce the street dog population in Kathmandu."
                    }
                  },
                  {
                    "@type": "Question",
                    "name": "How much does it cost to buy a dog vs adopt in Nepal?",
                    "acceptedAnswer": {
                      "@type": "Answer",
                      "text": "Buying a dog from a breeder in Nepal costs NPR 13,500 to NPR 50,000+ depending on breed. Adopting from HamroPets is completely free. Adopted pets are often already vaccinated and neutered, saving you an additional NPR 3,000 to NPR 8,000 in medical costs."
                    }
                  },
                  {
                    "@type": "Question",
                    "name": "Kathmandu ma kukur adopt garne tarika ke ho?",
                    "acceptedAnswer": {
                      "@type": "Answer",
                      "text": "HamroPets ma available kukurharu browse garnuhos, pet owner lai directly phone ya WhatsApp garnuhos, ani kukur sanga bhetna arrange garnuhos. Adopt a Dog Nepal le sab listings review gareko huncha ra adoption sabai FREE cha."
                    }
                  }
                ]
              }
            ])
          }}
        />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <div style={{ minHeight: '100vh', background: '#F9FAFB', fontFamily: 'system-ui, -apple-system, sans-serif', overflowX: 'hidden', width: '100%', maxWidth: '100%' }}>

        {/* NAV */}
        <nav style={{ background: '#FFFFFF', borderBottom: '3px solid #1A1A1A', position: 'sticky', top: 0, zIndex: 100 }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', padding: isMobile ? '0 16px 0 16px' : '0 28px', height: isMobile ? 60 : 72, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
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
                  <Link key={label} href={href} style={{ padding: '8px 14px', borderRadius: 10, fontSize: 14, fontWeight: label === 'Adopt' ? 800 : 600, color: label === 'Adopt' ? '#58CC02' : '#1A1A1A', background: label === 'Adopt' ? '#E8F9ED' : 'none', textDecoration: 'none' }}>{label}</Link>
                ))}
              </div>
            )}
            <Link href="/submit-pet" style={{ background: '#58CC02', color: '#fff', padding: isMobile ? '8px 12px' : '11px 22px', borderRadius: 12, fontSize: isMobile ? 12 : 14, fontWeight: 900, textDecoration: 'none', border: '2.5px solid #1A1A1A', boxShadow: '3px 3px 0px #166534', whiteSpace: 'nowrap' }}>+ Submit a Pet</Link>
          </div>
        </nav>

        {/* MOBILE NAV */}
        {isMobile && (
          <div style={{ background: '#FFFFFF', borderBottom: '2px solid #1A1A1A', padding: '10px 16px', display: 'flex', gap: 8, overflowX: 'auto' }}>
            {[['Adopt', '/adopt'], ['Vets', '/vets'], ['Walk & Sit', '/walk-sit'], ['Lost & Found', '/lost-found']].map(([label, href]) => (
              <Link key={label} href={href} style={{ padding: '6px 12px', borderRadius: 999, fontSize: 12, fontWeight: label === 'Adopt' ? 800 : 600, color: label === 'Adopt' ? '#58CC02' : '#1A1A1A', textDecoration: 'none', background: label === 'Adopt' ? '#E8F9ED' : '#fff', border: '1.5px solid #1A1A1A', whiteSpace: 'nowrap', flexShrink: 0 }}>{label}</Link>
            ))}
          </div>
        )}

        <div style={{ maxWidth: 1200, margin: '0 auto', padding: isMobile ? '28px 16px' : '48px 28px' }}>

          {/* HEADER */}
          <span style={{ background: '#58CC02', color: '#fff', padding: '5px 14px', borderRadius: 999, fontSize: 12, fontWeight: 900, display: 'inline-block', marginBottom: 12, border: '2px solid #1A1A1A', boxShadow: '2px 2px 0px #166534' }}>🐾 Adopt</span>
          <h1 style={{ fontSize: isMobile ? 28 : 40, fontWeight: 900, color: '#1A1A1A', margin: '0 0 6px', letterSpacing: -1 }}>Find Your Pet</h1>
          <p style={{ color: '#6B7280', marginBottom: 24, fontSize: isMobile ? 14 : 15, fontWeight: 500 }}>All listings reviewed · Adoption is always free · Updated daily</p>

        </div>

      {/* LED REACH BANNER, full width */}
      <button type="button" className={'hp-led' + (ledPaused ? ' is-paused' : '')} onClick={() => setLedPaused(p => !p)} aria-pressed={ledPaused} aria-label="400K+ views a month. Nepal's number 1 pet platform by reach. Press to pause or play the scrolling banner." style={{ margin: 0, borderRadius: 0, borderLeft: 0, borderRight: 0, borderTopWidth: 3, borderBottomWidth: 3, boxShadow: 'inset 0 3px 0 #FFD23F, inset 0 -3px 0 #FFD23F' }}>
        <span className="hp-led-track" aria-hidden="true">
          <span className="hp-led-item"><b>400K+</b> views a month<span className="hp-led-sep" /></span><span className="hp-led-item">Nepal's #1 pet platform by reach<span className="hp-led-sep" /></span>
          <span className="hp-led-item"><b>400K+</b> views a month<span className="hp-led-sep" /></span><span className="hp-led-item">Nepal's #1 pet platform by reach<span className="hp-led-sep" /></span>
          <span className="hp-led-item"><b>400K+</b> views a month<span className="hp-led-sep" /></span><span className="hp-led-item">Nepal's #1 pet platform by reach<span className="hp-led-sep" /></span>
          <span className="hp-led-item"><b>400K+</b> views a month<span className="hp-led-sep" /></span><span className="hp-led-item">Nepal's #1 pet platform by reach<span className="hp-led-sep" /></span>
        </span>
      </button>

      {/* FULL WIDTH AUTO SCROLLER BANNER */}
      <div style={{ width: '100%', borderBottom: '3px solid #1A1A1A' }}>
        <AutoScroller />
      </div>

      {/* SWOR AI PROMO: bold dark band, right under the photo scroller. */}
      <div className="hp-swor" style={{ borderBottom: '3px solid #1A1A1A' }}>
        {SWOR_BANNER_VIDEO && (
          <video className="hp-swor-video" autoPlay muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1} poster={SWOR_BANNER_POSTER || undefined}>
            <source src={SWOR_BANNER_VIDEO} type="video/mp4" />
          </video>
        )}
        <div className="hp-swor-inner" style={{ maxWidth: 1200, margin: '0 auto', padding: isMobile ? '26px 16px' : '34px 28px', display: 'flex', flexDirection: isMobile ? 'column' : 'row', alignItems: isMobile ? 'stretch' : 'center', justifyContent: 'space-between', gap: isMobile ? 18 : 32, position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 16 : 22, minWidth: 0 }}>
            <div aria-hidden="true" className="hp-wave hp-wave-lg"><span /><span /><span /><span /><span /><span /><span /></div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#FFD23F', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 }}>Also from us</div>
              <h3 style={{ margin: 0, fontSize: isMobile ? 21 : 28, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.2 }}>Swor AI: the Nepali voice behind our pet videos</h3>
              <p style={{ margin: '6px 0 0', fontSize: isMobile ? 14 : 16, color: '#E5E7EB', fontWeight: 500, lineHeight: 1.5 }}>Turn any text into a natural Nepali voiceover in seconds.</p>
            </div>
          </div>
          <a href="https://sworai.com/?utm_source=hamropets&utm_medium=adopt_page&utm_campaign=cross_promo" target="_blank" rel="noopener" className="hp-promo-btn hp-swor-btn" style={{ flexShrink: 0, textAlign: 'center', background: '#FF6B35', color: '#1A1A1A', padding: '14px 28px', minHeight: 52, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 14, fontSize: isMobile ? 16 : 17, fontWeight: 900, textDecoration: 'none', border: '2.5px solid #1A1A1A', whiteSpace: 'nowrap' }}>Try Swor AI <span className="hp-arrow" aria-hidden="true">→</span></a>
        </div>
      </div>

        <div style={{ maxWidth: 1200, margin: '0 auto', padding: isMobile ? '24px 16px 28px' : '32px 28px 48px' }}>

          {/* FILTERS */}
          <div style={{ background: '#fff', borderRadius: 16, padding: isMobile ? '16px' : '20px 24px', border: '2px solid #1A1A1A', marginBottom: 24, boxShadow: '3px 3px 0px #1A1A1A' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontSize: 12, fontWeight: 800, color: '#1A1A1A', textTransform: 'uppercase', letterSpacing: 0.5 }}>Species:</span>
                {['All', 'Dogs', 'Cats', 'Birds'].map(s => (
                  <button key={s} onClick={() => setSpecies(s)} style={{ padding: isMobile ? '7px 14px' : '8px 18px', borderRadius: 999, border: `2px solid ${species === s ? '#1A1A1A' : '#E5E7EB'}`, background: species === s ? '#1A1A1A' : '#fff', color: species === s ? '#fff' : '#6B7280', cursor: 'pointer', fontSize: isMobile ? 12 : 13, fontWeight: 800, fontFamily: 'inherit' }}>{s}</button>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontSize: 12, fontWeight: 800, color: '#1A1A1A', textTransform: 'uppercase', letterSpacing: 0.5 }}>📍 Area:</span>
                {['All', 'Kathmandu', 'Lalitpur', 'Bhaktapur', 'Pokhara'].map(l => (
                  <button key={l} onClick={() => setLocation(l)} style={{ padding: isMobile ? '7px 12px' : '8px 16px', borderRadius: 999, border: `2px solid ${location === l ? '#58CC02' : '#E5E7EB'}`, background: location === l ? '#58CC02' : '#fff', color: location === l ? '#fff' : '#6B7280', cursor: 'pointer', fontSize: isMobile ? 12 : 13, fontWeight: 700, fontFamily: 'inherit' }}>{l}</button>
                ))}
              </div>
            </div>
          </div>

          {/* URGENT: PRIORITY SHIELD PETS */}
          {urgentPets.length > 0 && (
            <div style={{ marginBottom: isMobile ? 28 : 36 }}>
              <span style={{ background: '#FF3B30', color: '#fff', padding: '5px 14px', borderRadius: 999, fontSize: 12, fontWeight: 900, display: 'inline-block', marginBottom: 16, border: '2px solid #1A1A1A', boxShadow: '2px 2px 0px #1A1A1A' }}>🚨 URGENT</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {urgentPets.map(pet => (
                  <div key={pet.id} style={{ position: 'relative', display: 'block' }}>
                    <Link href={`/pet/${pet.id}`} aria-label={`View ${pet.pet_name}`} style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, zIndex: 1, borderRadius: 20 }} />
                    <div style={{ background: '#fff', borderRadius: 20, border: '4px solid #FF3B30', overflow: 'hidden', boxShadow: '6px 6px 0px #FF3B30', display: 'flex', flexDirection: isMobile ? 'column' : 'row' }}>
                      <div style={{ width: isMobile ? '100%' : 320, height: isMobile ? 220 : 260, background: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 80, flexShrink: 0, borderRight: isMobile ? 'none' : '4px solid #FF3B30', borderBottom: isMobile ? '4px solid #FF3B30' : 'none', position: 'relative' }}>
                        {pet.images && pet.images.length > 0 ? (
                          <img src={pet.images[0]} alt={pet.pet_name} style={{ width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'center', background: '#FEF2F2' }} />
                        ) : (
                          <span>{speciesEmoji[pet.species?.toLowerCase()] || '🐾'}</span>
                        )}
                        <div style={{ position: 'absolute', top: 12, left: 12, background: '#FF3B30', color: '#fff', fontSize: 11, fontWeight: 900, padding: '4px 12px', borderRadius: 999, border: '2px solid #1A1A1A' }}>🚨 NEEDS HOME URGENTLY</div>
                      </div>
                      <div style={{ padding: isMobile ? '20px 16px' : '28px 32px', flex: 1 }}>
                        <div style={{ fontWeight: 900, fontSize: isMobile ? 22 : 28, color: '#1A1A1A', marginBottom: 6, letterSpacing: -0.5 }}>{pet.pet_name}</div>
                        <div style={{ fontSize: isMobile ? 13 : 15, color: '#6B7280', fontWeight: 600, marginBottom: 12, textTransform: 'capitalize' }}>{pet.breed || pet.species} · {pet.gender} · 📍 {pet.location}</div>
                        <p style={{ fontSize: isMobile ? 14 : 15, color: '#374151', lineHeight: 1.7, marginBottom: 16, fontWeight: 500 }}>{pet.description?.substring(0, 180)}{pet.description?.length > 180 ? '...' : ''}</p>
                        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
                          {pet.vaccinated && <span style={{ background: '#E8F9ED', color: '#166534', fontSize: 12, fontWeight: 700, padding: '4px 12px', borderRadius: 999, border: '1.5px solid #166534' }}>💉 Vaccinated</span>}
                          {pet.neutered && <span style={{ background: '#E8F9ED', color: '#166534', fontSize: 12, fontWeight: 700, padding: '4px 12px', borderRadius: 999, border: '1.5px solid #166534' }}>✂️ Neutered</span>}
                          {pet.friendly_children === 'yes' && <span style={{ background: '#EFF6FF', color: '#1D4ED8', fontSize: 12, fontWeight: 700, padding: '4px 12px', borderRadius: 999, border: '1.5px solid #1D4ED8' }}>👶 Kid-friendly</span>}
                        </div>
                        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                          {!hidesContact(pet.boost_tier) ? (
                            <>
                              <a href={`tel:${pet.submitter_phone}`} onClick={e => e.stopPropagation()} style={{ position: 'relative', zIndex: 10, background: '#FF3B30', color: '#fff', padding: '12px 24px', borderRadius: 12, fontSize: 14, fontWeight: 900, textDecoration: 'none', border: '2px solid #1A1A1A', boxShadow: '3px 3px 0px #1A1A1A' }}>📞 Call Now</a>
                              <a href={`https://wa.me/977${pet.submitter_phone?.replace(/^0/, '')}`} target="_blank" rel="noreferrer" onClick={e => e.stopPropagation()} style={{ position: 'relative', zIndex: 10, background: '#25D366', color: '#fff', padding: '12px 24px', borderRadius: 12, fontSize: 14, fontWeight: 900, textDecoration: 'none', border: '2px solid #1A1A1A', boxShadow: '3px 3px 0px #1A1A1A' }}>💬 WhatsApp</a>
                            </>
                          ) : (
                            <a href={`/adopt/apply/${pet.id}`} onClick={e => e.stopPropagation()} style={{ position: 'relative', zIndex: 10, background: '#FFD23F', color: '#1A1A1A', padding: '12px 24px', borderRadius: 12, fontSize: 14, fontWeight: 900, textDecoration: 'none', border: '2px solid #1A1A1A', boxShadow: '3px 3px 0px #B45309' }}>🐾 Apply to Adopt {pet.pet_name} →</a>
                          )}
                          <span style={{ background: '#1A1A1A', color: '#fff', padding: '12px 24px', borderRadius: 12, fontSize: 14, fontWeight: 900, border: '2px solid #1A1A1A' }}>View Full Profile →</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* FEATURED PETS */}
          {starPets.length > 0 && (
            <div style={{ marginBottom: isMobile ? 28 : 36 }}>
              <span style={{ background: '#FFD23F', color: '#1A1A1A', padding: '5px 14px', borderRadius: 999, fontSize: 12, fontWeight: 900, display: 'inline-block', marginBottom: 16, border: '2px solid #1A1A1A', boxShadow: '2px 2px 0px #B45309' }}>⭐ Featured</span>
              <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, minmax(0, 1fr))' : 'repeat(4, minmax(0, 1fr))', gap: isMobile ? 12 : 20 }}>
                {starPets.map(pet => {
                  const emoji = speciesEmoji[pet.species?.toLowerCase()] || '🐾'
                  const color = speciesColor[pet.species?.toLowerCase()] || '#58CC02'
                  const age = [pet.age_years > 0 ? `${pet.age_years}y` : '', pet.age_months > 0 ? `${pet.age_months}m` : ''].filter(Boolean).join(' ') || '?'
                  return (
                    <Link key={pet.id} href={`/pet/${pet.id}`} style={{ textDecoration: 'none' }}>
                      <div style={{ background: '#FFFFFF', borderRadius: 16, border: '3px solid #FFD23F', overflow: 'hidden', boxShadow: '4px 4px 0px #B45309' }}>
                        <div style={{ height: isMobile ? 200 : 240, background: `linear-gradient(135deg, ${color}25, ${color}50)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: isMobile ? 52 : 72, position: 'relative', borderBottom: '3px solid #FFD23F' }}>
                          {pet.images && pet.images.length > 0 ? <img src={pet.images[0]} alt={pet.pet_name} style={{ width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'center', background: '#FFFBEB' }} /> : emoji}
                          <div style={{ position: 'absolute', top: 8, left: 8, background: '#FFD23F', color: '#1A1A1A', borderRadius: 999, fontSize: 10, fontWeight: 900, padding: '3px 10px', border: '1.5px solid #1A1A1A' }}>⭐ Featured</div>
                        </div>
                        <div style={{ padding: isMobile ? '10px 12px' : '14px 16px' }}>
                          <div style={{ fontWeight: 900, fontSize: isMobile ? 15 : 18, color: '#1A1A1A', marginBottom: 2 }}>{pet.pet_name}</div>
                          <div style={{ fontSize: isMobile ? 11 : 13, color: '#6B7280', fontWeight: 600, textTransform: 'capitalize' }}>{pet.breed || pet.species} · {age} · {pet.gender}</div>
                          <div style={{ fontSize: isMobile ? 10 : 12, color: '#9CA3AF', marginTop: 2, fontWeight: 500 }}>📍 {pet.location}</div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 10, paddingTop: 10, borderTop: '1.5px dashed #FFD23F' }}>
                            <span style={{ background: '#FFD23F', color: '#1A1A1A', fontSize: 11, fontWeight: 800, padding: '3px 10px', borderRadius: 999, border: '1.5px solid #1A1A1A' }}>FREE Adoption</span>
                            <span style={{ background: '#1A1A1A', color: '#FFD23F', fontSize: 10, fontWeight: 800, padding: '3px 10px', borderRadius: 999 }}>View →</span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  )
                })}
              </div>
            </div>
          )}

          {/* RESULTS COUNT */}
          <p style={{ color: '#6B7280', fontSize: isMobile ? 13 : 14, marginBottom: 20, fontWeight: 600 }}>
            Showing <strong style={{ color: '#1A1A1A' }}>{filtered.length} pet{filtered.length !== 1 ? 's' : ''}</strong> available for adoption
          </p>

          {/* PET GRID */}
          {gridPets.length > 0 ? (
            <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, minmax(0, 1fr))' : 'repeat(4, minmax(0, 1fr))', gap: isMobile ? 12 : 20 }}>
              {gridPets.map(pet => {
                const emoji = speciesEmoji[pet.species?.toLowerCase()] || '🐾'
                const color = speciesColor[pet.species?.toLowerCase()] || '#58CC02'
                const age = [pet.age_years > 0 ? `${pet.age_years}y` : '', pet.age_months > 0 ? `${pet.age_months}m` : ''].filter(Boolean).join(' ') || '?'
                return (
                  <Link key={pet.id} href={`/pet/${pet.id}`} style={{ textDecoration: 'none' }}>
                    <div style={{ background: '#fff', borderRadius: 16, border: '2px solid #1A1A1A', overflow: 'hidden', boxShadow: '4px 4px 0px #1A1A1A' }}>
                     <div style={{ height: isMobile ? 200 : 240, background: `linear-gradient(135deg, ${color}25, ${color}50)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: isMobile ? 52 : 76, position: 'relative', borderBottom: '2px solid #1A1A1A' }}>
                        {pet.images && pet.images.length > 0 ? (
                          <img src={pet.images[0]} alt={pet.pet_name} style={{ width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'center', background: '#F9FAFB' }} />
                        ) : emoji}
                        <div style={{ position: 'absolute', top: 8, left: 8, background: pet.status === 'adopted' ? '#FF6B9D' : '#fff', color: pet.status === 'adopted' ? '#fff' : '#1A1A1A', borderRadius: 999, fontSize: 10, fontWeight: 900, padding: '3px 8px', border: '1.5px solid #1A1A1A' }}>
                          {pet.status === 'adopted' ? '🎉 ADOPTED' : pet.vaccinated ? '💉 Vaccinated' : pet.neutered ? '✂️ Neutered' : `🐾 ${pet.species}`}
                        </div>
                      </div>
                      <div style={{ padding: isMobile ? '10px 12px' : '16px 18px' }}>
                        <div style={{ fontWeight: 900, fontSize: isMobile ? 15 : 20, color: '#1A1A1A' }}>{pet.pet_name}</div>
                        <div style={{ color: '#6B7280', fontSize: isMobile ? 11 : 13, marginTop: 2, fontWeight: 600, textTransform: 'capitalize' }}>
                          {pet.breed || pet.species} · {age} · {pet.gender === 'male' ? '♂ Male' : pet.gender === 'female' ? '♀ Female' : pet.gender || ''}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, paddingTop: 8, borderTop: '1.5px dashed #E5E7EB' }}>
                          <span style={{ fontSize: isMobile ? 11 : 13, color: '#6B7280', fontWeight: 700 }}>📍 {pet.location}</span>
                          <span style={{ background: '#58CC02', color: '#fff', fontSize: 10, fontWeight: 900, padding: '2px 8px', borderRadius: 999, border: '1.5px solid #1A1A1A' }}>FREE</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : filtered.length > 0 ? null : (
            <div style={{ textAlign: 'center', padding: isMobile ? '48px 16px' : '80px 20px' }}>
              <div style={{ fontSize: isMobile ? 48 : 64, marginBottom: 16 }}>🐾</div>
              <div style={{ fontSize: isMobile ? 20 : 24, fontWeight: 900, color: '#1A1A1A', marginBottom: 8 }}>No pets found</div>
              <div style={{ color: '#6B7280', fontSize: isMobile ? 14 : 15, fontWeight: 500, marginBottom: 28 }}>Try changing your filters or check back soon</div>
              <Link href="/submit-pet" style={{ background: '#58CC02', color: '#fff', padding: '13px 24px', borderRadius: 12, fontSize: 14, fontWeight: 900, textDecoration: 'none', border: '2px solid #1A1A1A', boxShadow: '3px 3px 0px #166534', display: 'inline-block' }}>+ Submit a Pet for Adoption</Link>
            </div>
          )}


        </div>

        {/* FAQ SECTION */}
        <div style={{ background: '#FFFFFF', borderTop: '3px solid #1A1A1A', marginTop: isMobile ? 48 : 64 }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', padding: isMobile ? '48px 16px' : '64px 28px' }}>
            <div style={{ marginBottom: 40, textAlign: 'center' }}>
              <span style={{ background: '#FFF9E6', color: '#F59E0B', padding: '5px 14px', borderRadius: 999, fontSize: 12, fontWeight: 900, display: 'inline-block', marginBottom: 12, border: '2px solid #1A1A1A', boxShadow: '2px 2px 0px #1A1A1A' }}>❓ FAQ</span>
              <h2 style={{ fontSize: isMobile ? 26 : 36, fontWeight: 900, color: '#1A1A1A', margin: '0 0 8px', letterSpacing: -0.5 }}>Pet Adoption in Nepal — FAQs</h2>
              <p style={{ color: '#6B7280', fontSize: isMobile ? 13 : 15, fontWeight: 500, margin: 0 }}>Everything you need to know about adopting a pet in Kathmandu</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 780, margin: '0 auto' }}>
              {[
                {
                  q: 'How to adopt a dog in Kathmandu?',
                  a: 'Browse available pets on HamroPets, contact the owner directly using the phone or WhatsApp button, arrange a meeting to see the pet, and confirm the adoption. All listings are free and reviewed by the Adopt a Dog Nepal team before going live.'
                },
                {
                  q: 'Is pet adoption free on HamroPets?',
                  a: 'Yes. Pet adoption on HamroPets is completely free. We never charge adopters any fee. HamroPets connects you directly with pet owners and rescue organizations at no cost — always.'
                },
                {
                  q: 'Are adopted street dogs healthy?',
                  a: 'Yes. Dogs listed on HamroPets are typically vaccinated against rabies and distemper, dewormed, and many are spayed or neutered. Each listing clearly shows vaccination and neutering status so you know exactly what to expect.'
                },
                {
                  q: 'Can I adopt a cat in Kathmandu?',
                  a: 'Yes. HamroPets features cats and kittens available for adoption across Kathmandu Valley alongside dogs. Browse the listings and filter by species to find cats near you.'
                },
                {
                  q: 'Why should I adopt instead of buying a dog in Nepal?',
                  a: 'Adopting saves a life and costs nothing compared to buying from a breeder which can cost NPR 13,500 to NPR 50,000+. Adopted dogs from Nepal are resilient, loyal, and often already vaccinated and neutered. You also help reduce the street dog population in Kathmandu Valley.'
                },
                {
                  q: 'How much does it cost to buy a dog vs adopt in Nepal?',
                  a: 'Buying a dog from a breeder in Nepal costs NPR 13,500 to NPR 50,000+ depending on breed. Adopting from HamroPets is completely free. Adopted pets are often already vaccinated and neutered, saving you an additional NPR 3,000 to NPR 8,000 in medical costs.'
                },
                {
                  q: 'Kathmandu ma kukur adopt garne tarika ke ho?',
                  a: 'HamroPets ma available kukurharu browse garnuhos, pet owner lai directly phone ya WhatsApp garnuhos, ani kukur sanga bhetna arrange garnuhos. Adopt a Dog Nepal le sab listings review gareko huncha ra adoption sabai FREE cha.'
                }
              ].map((item, i) => (
                <div key={i} style={{ background: '#F9FAFB', borderRadius: 16, border: '2px solid #1A1A1A', padding: isMobile ? '16px' : '20px 24px', boxShadow: '3px 3px 0px #1A1A1A' }}>
                  <div style={{ fontWeight: 800, fontSize: isMobile ? 14 : 16, color: '#1A1A1A', marginBottom: 8 }}>❓ {item.q}</div>
                  <div style={{ fontSize: isMobile ? 13 : 14, color: '#6B7280', lineHeight: 1.7, fontWeight: 500 }}>{item.a}</div>
                </div>
              ))}
            </div>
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
