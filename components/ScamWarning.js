const SITE = 'https://www.hamropets.com'
const REPORT_WA = '9779851405178'

const EN = 'Adoption is 100% free. We do not charge any adoption fee, transportation fee, delivery fee, or any other charges. If anyone asks you to pay for adoption, HamroPets and Adopt a Dog Nepal are not liable for any such expenses.'
const NE = 'दत्तक लिनु पूर्णतः निःशुल्क छ। हामी कुनै पनि दत्तक शुल्क, यातायात शुल्क, वा अन्य कुनै शुल्क लिँदैनौं। यदि कसैले दत्तकका लागि पैसा माग्छ भने, HamroPets र Adopt a Dog Nepal त्यस्तो खर्चका लागि जिम्मेवार छैनौं।'

// No quote characters inside this string: they cause hydration errors in <style> text.
const CSS = `
@keyframes hpScamScroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.hp-scam-track{display:flex;width:max-content;animation:hpScamScroll 70s linear infinite}
.hp-scam-strip:hover .hp-scam-track,.hp-scam-strip:active .hp-scam-track{animation-play-state:paused}
@media (prefers-reduced-motion: reduce){
  .hp-scam-track{animation:none;width:auto;flex-direction:column;gap:6px;padding:8px 16px;white-space:normal}
  .hp-scam-dup{display:none}
}
`

export function reportLink(pet) {
  const msg = [
    'Hi HamroPets, I want to report a suspicious post.',
    '',
    `Pet: ${pet.pet_name || 'Unknown'}`,
    `Listing: ${SITE}/pet/${pet.id}`,
    '',
    'What happened (for example, asked me to pay a delivery fee or advance):',
  ].join('\n')
  return `https://wa.me/${REPORT_WA}?text=${encodeURIComponent(msg)}`
}

// Slim scrolling strip for the top of a pet page.
export function ScamTicker({ isMobile }) {
  const item = (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 28, paddingRight: 28, whiteSpace: 'nowrap', fontSize: isMobile ? 13 : 14, fontWeight: 800, color: '#1A1A1A' }}>
      <span>🐾 {EN}</span>
      <span>🐾 {NE}</span>
    </span>
  )
  return (
    <div className="hp-scam-strip" role="note" aria-label="Adoption is free. Never pay anyone to adopt." style={{ background: '#FFD23F', borderBottom: '3px solid #1A1A1A', overflow: 'hidden', padding: isMobile ? '9px 0' : '10px 0' }}>
      <style>{CSS}</style>
      <div className="hp-scam-track">
        {item}
        <span className="hp-scam-dup" aria-hidden="true">{item}</span>
      </div>
    </div>
  )
}

// Warning box with the report button. Goes right under the contact buttons.
export function ScamAlert({ pet, isMobile }) {
  return (
    <div style={{ background: '#FFF1F0', borderRadius: 14, padding: isMobile ? '14px' : '16px 18px', border: '2.5px solid #DC2626', boxShadow: '3px 3px 0px #1A1A1A', marginBottom: 16 }}>
      <div style={{ fontSize: isMobile ? 14 : 15, fontWeight: 900, color: '#991B1B', lineHeight: 1.5 }}>
        ⚠️ Never pay anyone to adopt. Adoption is free.
      </div>
      <div style={{ fontSize: isMobile ? 14 : 15, fontWeight: 800, color: '#991B1B', lineHeight: 1.6, marginTop: 2 }}>
        दत्तकका लागि कसैलाई पैसा नदिनुहोस्। दत्तक निःशुल्क हो।
      </div>
      <div style={{ fontSize: isMobile ? 12 : 13, color: '#7F1D1D', fontWeight: 600, lineHeight: 1.6, marginTop: 8 }}>
        If the owner asks for a delivery fee, transport fee or any advance, stop and tell us.<br />
        मालिकले डेलिभरी वा यातायात शुल्क वा अग्रिम पैसा माग्यो भने रोकिनुहोस् र हामीलाई भन्नुहोस्।
      </div>
      <a href={reportLink(pet)} target="_blank" rel="noreferrer" style={{ display: 'block', marginTop: 12, background: '#DC2626', color: '#fff', padding: isMobile ? '12px' : '13px', borderRadius: 12, border: '2.5px solid #1A1A1A', fontSize: isMobile ? 14 : 15, fontWeight: 900, textDecoration: 'none', textAlign: 'center', boxShadow: '3px 3px 0px #1A1A1A' }}>
        🚩 Report suspicious post / संदिग्ध पोस्ट रिपोर्ट गर्नुहोस्
      </a>
    </div>
  )
}
