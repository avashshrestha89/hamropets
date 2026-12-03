// Recommended-photo guide shown on the photo step of /submit-pet.
// Three sample shots (face, side body, full front) so owners upload clear photos.

const COPY = {
  en: {
    title: 'Recommended photos',
    subtitle: 'Upload photos like these so adopters can see your pet clearly.',
    tag: 'Recommended',
    shots: [
      { key: 'face', label: 'Face close-up', alt: 'Sample photo: close-up of a dog face looking at the camera' },
      { key: 'side', label: 'Side view', alt: 'Sample photo: dog standing in side view, full body' },
      { key: 'front', label: 'Full front view', alt: 'Sample photo: dog standing facing the camera, full body' },
    ],
    tip: 'Good light, no filters, whole pet in the frame. These angles work for any pet.',
  },
  ne: {
    title: 'सिफारिस गरिएका फोटो',
    subtitle: 'यी जस्तै फोटो राख्नुहोस्, ताकि दत्तककर्ताले तपाईंको पाल्तु जनावर राम्ररी देख्न सकून्।',
    tag: 'सिफारिस',
    shots: [
      { key: 'face', label: 'अनुहारको नजिकबाट', alt: 'नमूना फोटो: क्यामेरातिर हेरिरहेको कुकुरको अनुहार' },
      { key: 'side', label: 'छेउबाट', alt: 'नमूना फोटो: छेउबाट उभिएको कुकुर, पूरै शरीर' },
      { key: 'front', label: 'अगाडिबाट पूरै', alt: 'नमूना फोटो: क्यामेरातिर फर्केर उभिएको कुकुर, पूरै शरीर' },
    ],
    tip: 'राम्रो उज्यालो, फिल्टर नलगाउनुहोस्, पूरै जनावर देखिने गरी। यी कोण जुनसुकै पाल्तु जनावरका लागि राम्रा हुन्छन्।',
  },
}

export default function PhotoGuide({ lang = 'en', isMobile = false }) {
  const c = COPY[lang] || COPY.en
  return (
    <div
      aria-label={c.title}
      style={{
        background: '#fff',
        border: '2.5px solid #1A1A1A',
        borderRadius: 16,
        padding: isMobile ? '12px' : '16px',
        boxShadow: '3px 3px 0px #1A1A1A',
      }}
    >
      <div style={{ fontWeight: 900, fontSize: isMobile ? 14 : 15, color: '#1A1A1A', marginBottom: 2 }}>
        📸 {c.title}
        <span style={{ marginLeft: 8, verticalAlign: 'middle', background: '#E8F9ED', color: '#166534', border: '1.5px solid #166534', borderRadius: 999, padding: '2px 8px', fontSize: isMobile ? 10 : 11, fontWeight: 800 }}>✓ {c.tag}</span>
      </div>
      <div style={{ fontSize: isMobile ? 12 : 13, color: '#6B7280', lineHeight: 1.5, marginBottom: 10 }}>
        {c.subtitle}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: isMobile ? 6 : 10 }}>
        {c.shots.map((s) => (
          <figure key={s.key} style={{ margin: 0 }}>
            <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', border: '2px solid #166534', background: '#FEF8EA' }}>
              <img
                src={`/photo-guide/photo-guide-${s.key}.jpg`}
                alt={s.alt}
                width={480}
                height={480}
                loading="lazy"
                style={{ display: 'block', width: '100%', height: 'auto', aspectRatio: '1 / 1', objectFit: 'cover' }}
              />
              <span
                role="img"
                aria-label={c.tag}
                title={c.tag}
                style={{
                  position: 'absolute',
                  top: 5,
                  left: 5,
                  width: isMobile ? 18 : 22,
                  height: isMobile ? 18 : 22,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: '#58CC02',
                  color: '#fff',
                  fontWeight: 900,
                  fontSize: isMobile ? 11 : 13,
                  lineHeight: 1,
                  borderRadius: '50%',
                  border: '1.5px solid #166534',
                }}
              >
                ✓
              </span>
            </div>
            <figcaption style={{ marginTop: 6, textAlign: 'center', fontSize: isMobile ? 11 : 13, fontWeight: 800, color: '#1A1A1A', lineHeight: 1.3 }}>
              {s.label}
            </figcaption>
          </figure>
        ))}
      </div>
      <div style={{ marginTop: 10, fontSize: isMobile ? 11 : 12, color: '#6B7280', lineHeight: 1.5 }}>
        {c.tip}
      </div>
    </div>
  )
}
