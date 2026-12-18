import Head from 'next/head'
import Link from 'next/link'
import { createClient } from '@supabase/supabase-js'
import {
  PUBLIC_COLUMNS, TIER_LIMITS, buildLocalBusinessJsonLd,
  normalizePhotos, normalizeServices, normalizeProducts, cleanText,
} from '../../lib/business'

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
)

const SITE_URL = 'https://www.hamropets.com'

const categoryEmoji = { vet_clinic: '🏥', grooming: '✂️', pet_boarding: '🏠', pet_shop: '🛒', dog_trainer: '🎓', other: '🐾' }
const categoryColor = { vet_clinic: '#FF6B35', grooming: '#7B5EA7', pet_boarding: '#38BDF8', pet_shop: '#58CC02', dog_trainer: '#FFD23F', other: '#FF6B9D' }
const categoryLabel = { vet_clinic: 'Vet Clinic', grooming: 'Grooming', pet_boarding: 'Boarding', pet_shop: 'Pet Shop', dog_trainer: 'Trainer', other: 'Other' }

const safeUrl = (u) => (typeof u === 'string' && /^https:\/\//.test(u.trim()) ? u.trim() : '')

export async function getServerSideProps({ params }) {
  const { data } = await supabase
    .from('vet_listings')
    .select(PUBLIC_COLUMNS)
    .eq('slug', params.slug)
    .eq('status', 'approved')
    .maybeSingle()
  if (!data) return { notFound: true }

  const tier = TIER_LIMITS[data.tier] ? data.tier : 'basic'
  const listing = {
    ...data,
    tier,
    logo_url: safeUrl(data.logo_url),
    cover_url: safeUrl(data.cover_url),
    google_maps_url: safeUrl(data.google_maps_url),
    photos: normalizePhotos(data.photos, tier),
    services: normalizeServices(data.services, tier),
    products: normalizeProducts(data.products, tier),
    about: cleanText(data.about, 3000),
    hours: cleanText(data.hours, 300),
  }
  return { props: { listing } }
}

export default function BusinessPage({ listing: v }) {
  const color = categoryColor[v.category] || '#58CC02'
  const label = categoryLabel[v.category] || 'Service'
  const emoji = categoryEmoji[v.category] || '🐾'
  const district = (v.district || '').trim()
  const body = v.about || v.description || ''
  const waNumber = v.whatsapp ? v.whatsapp.replace(/^0/, '').replace(/^\+977/, '') : ''
  const jsonLd = JSON.stringify(buildLocalBusinessJsonLd(v, SITE_URL)).replace(/</g, '\\u003c')
  const title = `${v.business_name} — ${label}${district ? ` in ${district}` : ''} | HamroPets`
  const metaDescription = (body || `${v.business_name} is listed on HamroPets, Nepal's first dedicated pet platform.`).slice(0, 155)
  const pageUrl = `${SITE_URL}/vets/${v.slug}`
  const card = { background: '#fff', borderRadius: 16, border: '2px solid #1A1A1A', boxShadow: '4px 4px 0px #1A1A1A', padding: 20, marginBottom: 20 }
  const heading = { fontSize: 18, fontWeight: 900, color: '#1A1A1A', margin: '0 0 12px' }
  const button = { flex: 1, minWidth: 130, padding: '12px', borderRadius: 12, border: '2px solid #1A1A1A', fontSize: 14, fontWeight: 800, textAlign: 'center', textDecoration: 'none', boxShadow: '2px 2px 0px #1A1A1A', display: 'block' }

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={metaDescription} />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={pageUrl} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={metaDescription} />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:type" content="website" />
        {(v.cover_url || v.logo_url) && <meta property="og:image" content={v.cover_url || v.logo_url} />}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      </Head>

      <div style={{ minHeight: '100vh', background: '#FFFDF7', fontFamily: 'system-ui, sans-serif' }}>
        <div style={{ background: '#fff', borderBottom: '2.5px solid #1A1A1A', padding: '14px 20px' }}>
          <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <Link href="/" style={{ fontWeight: 900, fontSize: 18, color: '#1A1A1A', textDecoration: 'none' }}>🐾 HamroPets</Link>
            <Link href="/vets" style={{ fontSize: 14, fontWeight: 800, color: '#58CC02', textDecoration: 'none' }}>← All vets & pet services</Link>
          </div>
        </div>

        <main style={{ maxWidth: 900, margin: '0 auto', padding: '24px 16px 48px' }}>
          <div style={{ ...card, padding: 0, overflow: 'hidden' }}>
            <div style={{ height: 200, background: `linear-gradient(135deg, ${color}25, ${color}55)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, borderBottom: '2px solid #1A1A1A' }}>
              {v.cover_url ? <img src={v.cover_url} alt={`${v.business_name} cover`} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : emoji}
            </div>
            <div style={{ padding: 20, display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
              {v.logo_url && <img src={v.logo_url} alt={`${v.business_name} logo`} style={{ width: 72, height: 72, borderRadius: 14, border: '2px solid #1A1A1A', objectFit: 'cover', background: '#fff' }} />}
              <div style={{ flex: 1, minWidth: 220 }}>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                  <span style={{ background: color, color: '#fff', fontSize: 11, fontWeight: 900, padding: '3px 10px', borderRadius: 6 }}>{label}</span>
                  {(v.tier === 'verified' || v.tier === 'featured') && <span style={{ background: '#E8F9ED', color: '#166534', fontSize: 11, fontWeight: 900, padding: '3px 10px', borderRadius: 6, border: '1.5px solid #1A1A1A' }}>✓ Verified</span>}
                  {v.tier === 'featured' && <span style={{ background: '#FFD23F', color: '#1A1A1A', fontSize: 11, fontWeight: 900, padding: '3px 10px', borderRadius: 6, border: '1.5px solid #1A1A1A' }}>⭐ Featured</span>}
                </div>
                <h1 style={{ fontSize: 30, fontWeight: 900, color: '#1A1A1A', margin: '0 0 6px', letterSpacing: -0.5 }}>{v.business_name}</h1>
                <div style={{ fontSize: 14, color: '#6B7280', fontWeight: 600 }}>📍 {[v.address, district].filter(Boolean).join(', ')}</div>
              </div>
            </div>
            <div style={{ padding: '0 20px 20px', display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {waNumber && <a href={`https://wa.me/977${waNumber}`} target="_blank" rel="noreferrer" style={{ ...button, background: '#25D366', color: '#fff' }}>💬 WhatsApp</a>}
              <a href={`tel:${v.phone}`} style={{ ...button, background: '#fff', color: '#1A1A1A' }}>📞 Call {v.phone}</a>
              {v.google_maps_url && <a href={v.google_maps_url} target="_blank" rel="noreferrer" style={{ ...button, background: '#E0F6FF', color: '#1A1A1A' }}>🗺️ Map</a>}
            </div>
          </div>

          {body && (
            <section style={card}>
              <h2 style={heading}>About</h2>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: '#374151', whiteSpace: 'pre-line' }}>{body}</p>
            </section>
          )}

          {v.hours && (
            <section style={card}>
              <h2 style={heading}>Opening hours</h2>
              <p style={{ margin: 0, fontSize: 15, lineHeight: 1.7, color: '#374151', whiteSpace: 'pre-line' }}>{v.hours}</p>
            </section>
          )}

          {v.services.length > 0 && (
            <section style={card}>
              <h2 style={heading}>Services</h2>
              <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                {v.services.map((s, i) => (
                  <li key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '10px 0', borderTop: i ? '1px solid #E5E7EB' : 'none', fontSize: 15, fontWeight: 600, color: '#1A1A1A' }}>
                    <span>{s.name}</span>
                    {s.price && <span style={{ color: '#166534', fontWeight: 800 }}>{s.price}</span>}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {v.products.length > 0 && (
            <section style={card}>
              <h2 style={heading}>Products</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 14 }}>
                {v.products.map((p, i) => (
                  <div key={i} style={{ border: '2px solid #1A1A1A', borderRadius: 12, overflow: 'hidden', background: '#fff' }}>
                    <div style={{ height: 110, background: '#F3F4F6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36 }}>
                      {p.photo ? <img src={p.photo} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '🛍️'}
                    </div>
                    <div style={{ padding: 10 }}>
                      <div style={{ fontWeight: 800, fontSize: 14, color: '#1A1A1A' }}>{p.name}</div>
                      {p.price && <div style={{ fontSize: 13, color: '#166534', fontWeight: 800, marginTop: 2 }}>{p.price}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {v.photos.length > 0 && (
            <section style={card}>
              <h2 style={heading}>Photos</h2>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 12 }}>
                {v.photos.map((u, i) => (
                  <img key={i} src={u} alt={`${v.business_name} photo ${i + 1}`} loading="lazy" style={{ width: '100%', height: 160, objectFit: 'cover', borderRadius: 12, border: '2px solid #1A1A1A' }} />
                ))}
              </div>
            </section>
          )}

          <p style={{ textAlign: 'center', fontSize: 13, color: '#6B7280', fontWeight: 600 }}>
            Own a pet business? <Link href="/list-business" style={{ color: '#FF6B35', fontWeight: 800 }}>List it on HamroPets</Link>
          </p>
        </main>
      </div>
    </>
  )
}
