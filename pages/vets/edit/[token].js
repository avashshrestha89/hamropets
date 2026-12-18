import Head from 'next/head'
import Link from 'next/link'
import { useState } from 'react'
import { TIER_LIMITS } from '../../../lib/business'
import { findListingByToken } from '../../../lib/businessServer'

export async function getServerSideProps({ params, res }) {
  res.setHeader('Cache-Control', 'no-store')
  res.setHeader('Referrer-Policy', 'no-referrer')
  const l = await findListingByToken(params.token)
  if (!l) return { notFound: true }
  // Only what the owner may edit. Owner details and the token hash never leave the server.
  return {
    props: {
      token: params.token,
      listing: {
        business_name: l.business_name, slug: l.slug, tier: TIER_LIMITS[l.tier] ? l.tier : 'basic',
        phone: l.phone || '', whatsapp: l.whatsapp || '', address: l.address || '',
        google_maps_url: l.google_maps_url || '', hours: l.hours || '', about: l.about || '',
        logo_url: (l.logo_url || '').trim(), cover_url: (l.cover_url || '').trim(),
        photos: l.photos || [], services: l.services || [], products: l.products || [],
      },
    },
  }
}

export default function EditBusiness({ token, listing }) {
  const [form, setForm] = useState(listing)
  const [busy, setBusy] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const limits = TIER_LIMITS[listing.tier]

  const update = (k, v) => { setSaved(false); setForm(p => ({ ...p, [k]: v })) }
  const addItem = (k, blank) => update(k, [...form[k], blank])
  const removeItem = (k, i) => update(k, form[k].filter((_, j) => j !== i))
  const patchItem = (k, i, patch) => update(k, form[k].map((it, j) => (j === i ? { ...it, ...patch } : it)))

  const uploadImage = (file, key) => new Promise((resolve) => {
    if (!file) return resolve('')
    if (file.size > 5 * 1024 * 1024) { alert('Please choose a photo under 5 MB.'); return resolve('') }
    setBusy(key)
    const reader = new FileReader()
    reader.onload = async (ev) => {
      try {
        const r = await fetch('/api/upload', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ file: ev.target.result, folder: 'businesses', resourceType: 'image' }) })
        const d = await r.json()
        if (!d.url) alert('Upload failed. Please try again.')
        resolve(d.url || '')
      } catch (e) { alert('Upload failed. Please try again.'); resolve('') }
      setBusy('')
    }
    reader.onerror = () => { alert('Could not read that file.'); setBusy(''); resolve('') }
    reader.readAsDataURL(file)
  })

  const save = async () => {
    setSaving(true); setError('')
    const { business_name, slug, tier, ...fields } = form
    try {
      const r = await fetch('/api/business-edit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token, fields }) })
      if (r.ok) setSaved(true)
      else setError((await r.json()).error || 'Could not save. Please try again.')
    } catch (e) { setError('Could not save. Please try again.') }
    setSaving(false)
  }

  const input = { width: '100%', padding: '11px 14px', borderRadius: 12, border: '2px solid #1A1A1A', fontSize: 14, fontFamily: 'inherit', boxSizing: 'border-box', background: '#fff' }
  const label = { fontSize: 12, fontWeight: 800, textTransform: 'uppercase', display: 'block', marginBottom: 6, color: '#1A1A1A' }
  const card = { background: '#fff', borderRadius: 16, border: '2px solid #1A1A1A', boxShadow: '4px 4px 0px #1A1A1A', padding: 20, marginBottom: 20, display: 'flex', flexDirection: 'column', gap: 16 }
  const smallBtn = { border: '2px dashed #1A1A1A', background: '#fff', borderRadius: 10, cursor: 'pointer', fontWeight: 800, padding: '8px 14px', fontFamily: 'inherit', alignSelf: 'flex-start' }
  const xBtn = { border: '2px solid #1A1A1A', background: '#fff', borderRadius: 10, cursor: 'pointer', fontWeight: 900, padding: '0 12px' }

  return (
    <>
      <Head>
        <title>Edit your page | HamroPets</title>
        <meta name="robots" content="noindex, nofollow" />
        <meta name="referrer" content="no-referrer" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <div style={{ minHeight: '100vh', background: '#FFFDF7', fontFamily: 'system-ui, sans-serif' }}>
        <div style={{ background: '#fff', borderBottom: '2.5px solid #1A1A1A', padding: '14px 20px' }}>
          <div style={{ maxWidth: 760, margin: '0 auto', fontWeight: 900, fontSize: 18 }}>🐾 HamroPets · Edit your page</div>
        </div>
        <main style={{ maxWidth: 760, margin: '0 auto', padding: '24px 16px 60px' }}>
          <h1 style={{ fontSize: 26, fontWeight: 900, margin: '0 0 6px' }}>{listing.business_name}</h1>
          <p style={{ color: '#6B7280', fontSize: 14, marginTop: 0 }}>
            Changes go live as soon as you save. Keep this link private. Your {listing.tier} plan shows up to {limits.photos} photos, {limits.services} services{limits.products ? ` and ${limits.products} products` : ''}.
            {limits.products === 0 && ' Products are for Verified and Featured pages.'}
          </p>

          <section style={card}>
            <div><label style={label}>Phone *</label><input style={input} value={form.phone} onChange={e => update('phone', e.target.value)} /></div>
            <div><label style={label}>WhatsApp</label><input style={input} value={form.whatsapp} onChange={e => update('whatsapp', e.target.value)} /></div>
            <div><label style={label}>Address</label><input style={input} value={form.address} onChange={e => update('address', e.target.value)} /></div>
            <div><label style={label}>Google Maps link</label><input style={input} value={form.google_maps_url} onChange={e => update('google_maps_url', e.target.value)} placeholder="https://maps.google.com/..." /></div>
            <div><label style={label}>Opening hours</label><input style={input} value={form.hours} onChange={e => update('hours', e.target.value)} /></div>
            <div><label style={label}>About</label><textarea rows={5} style={{ ...input, resize: 'vertical', lineHeight: 1.6 }} value={form.about} onChange={e => update('about', e.target.value)} /></div>
          </section>

          <section style={card}>
            {[['logo_url', 'Logo'], ['cover_url', 'Cover photo']].map(([k, name]) => (
              <div key={k}>
                <label style={label}>{name}</label>
                {form[k] && <img src={form[k]} alt={name} style={{ maxWidth: 220, maxHeight: 110, objectFit: 'cover', borderRadius: 10, border: '2px solid #1A1A1A', display: 'block', marginBottom: 8 }} />}
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={async e => { const u = await uploadImage(e.target.files[0], k); if (u) update(k, u); e.target.value = '' }} style={{ fontSize: 13 }} />
                {form[k] && <button type="button" onClick={() => update(k, '')} style={{ ...xBtn, marginLeft: 8, padding: '4px 10px' }}>Remove</button>}
                {busy === k && <span style={{ fontSize: 12, marginLeft: 8 }}>Uploading...</span>}
              </div>
            ))}
            <div>
              <label style={label}>Photos ({form.photos.length}/{limits.photos} shown)</label>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                {form.photos.map((u, i) => (
                  <div key={u + i} style={{ position: 'relative' }}>
                    <img src={u} alt={`Photo ${i + 1}`} style={{ width: 80, height: 80, objectFit: 'cover', borderRadius: 10, border: '2px solid #1A1A1A' }} />
                    <button type="button" onClick={() => removeItem('photos', i)} style={{ position: 'absolute', top: -6, right: -6, width: 22, height: 22, borderRadius: 999, border: '2px solid #1A1A1A', background: '#fff', cursor: 'pointer', fontWeight: 900, lineHeight: 1 }}>×</button>
                  </div>
                ))}
              </div>
              {form.photos.length < 8 && <input type="file" accept="image/jpeg,image/png,image/webp" onChange={async e => { const u = await uploadImage(e.target.files[0], 'photo'); if (u) addItem('photos', u); e.target.value = '' }} style={{ fontSize: 13 }} />}
              {busy === 'photo' && <span style={{ fontSize: 12, marginLeft: 8 }}>Uploading...</span>}
            </div>
          </section>

          <section style={card}>
            <label style={label}>Services ({form.services.length}/10)</label>
            {form.services.map((s, i) => (
              <div key={i} style={{ display: 'flex', gap: 8 }}>
                <input style={{ ...input, flex: 2 }} value={s.name} onChange={e => patchItem('services', i, { name: e.target.value })} placeholder="Service name" />
                <input style={{ ...input, flex: 1 }} value={s.price} onChange={e => patchItem('services', i, { price: e.target.value })} placeholder="NPR 500" />
                <button type="button" onClick={() => removeItem('services', i)} style={xBtn}>×</button>
              </div>
            ))}
            {form.services.length < 10 && <button type="button" onClick={() => addItem('services', { name: '', price: '' })} style={smallBtn}>+ Add service</button>}
          </section>

          <section style={card}>
            <label style={label}>Products ({form.products.length}/12){limits.products === 0 ? ' · Verified and Featured only' : ''}</label>
            {form.products.map((p, i) => (
              <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                {p.photo && <img src={p.photo} alt="" style={{ width: 44, height: 44, objectFit: 'cover', borderRadius: 8, border: '2px solid #1A1A1A' }} />}
                <input style={{ ...input, flex: 2, minWidth: 120 }} value={p.name} onChange={e => patchItem('products', i, { name: e.target.value })} placeholder="Product name" />
                <input style={{ ...input, flex: 1, minWidth: 90 }} value={p.price} onChange={e => patchItem('products', i, { price: e.target.value })} placeholder="NPR 1,200" />
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={async e => { const u = await uploadImage(e.target.files[0], `product${i}`); if (u) patchItem('products', i, { photo: u }); e.target.value = '' }} style={{ fontSize: 12, maxWidth: 200 }} />
                <button type="button" onClick={() => removeItem('products', i)} style={xBtn}>×</button>
              </div>
            ))}
            {form.products.length < 12 && <button type="button" onClick={() => addItem('products', { name: '', price: '', photo: '' })} style={smallBtn}>+ Add product</button>}
          </section>

          {error && <div style={{ background: '#FEE2E2', border: '2px solid #1A1A1A', borderRadius: 12, padding: 12, marginBottom: 16, fontWeight: 700 }}>{error}</div>}
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
            <button onClick={save} disabled={saving || !!busy} style={{ background: '#58CC02', color: '#fff', padding: '13px 28px', borderRadius: 12, border: '2.5px solid #1A1A1A', fontSize: 15, fontWeight: 900, cursor: 'pointer', fontFamily: 'inherit', boxShadow: '3px 3px 0px #166534' }}>{saving ? 'Saving...' : 'Save changes'}</button>
            {saved && <span style={{ fontWeight: 800, color: '#166534' }}>Saved ✓ <Link href={`/vets/${listing.slug}`} style={{ color: '#166534' }}>View your page →</Link></span>}
          </div>
        </main>
      </div>
    </>
  )
}
