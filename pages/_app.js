import '../styles/globals.css'
import { Analytics } from '@vercel/analytics/react'
import Head from 'next/head'
import Script from 'next/script'
import { useEffect } from 'react'
import { useRouter } from 'next/router'
import { trackEvent, linkEventFor, sectionOf, safeLabel, resetPageGuard } from '../lib/analytics'

// Google Analytics 4. Does nothing until NEXT_PUBLIC_GA_ID (e.g. G-XXXXXXXXXX) is set in Vercel.
const GA_ID = process.env.NEXT_PUBLIC_GA_ID

export default function App({ Component, pageProps }) {
  const router = useRouter()
  // A new page view starts fresh "once" counters (form started, profile viewed...).
  useEffect(() => {
    const onRoute = () => resetPageGuard()
    router.events.on('routeChangeComplete', onRoute)
    return () => router.events.off('routeChangeComplete', onRoute)
  }, [router.events])

  // One listener for the whole site: WhatsApp and phone taps, plus marked buttons (data-cta).
  // Only fixed labels are sent, never names, numbers or free text.
  useEffect(() => {
    const onClick = (e) => {
      const t = e.target
      const a = t.closest && t.closest('a[href]')
      const name = a && linkEventFor(a.href)
      const page_path = window.location.pathname
      if (name) trackEvent(name, { page_path, section: sectionOf(a) })
      const ctaEl = t.closest && t.closest('[data-cta]')
      const cta = ctaEl && safeLabel(ctaEl.getAttribute('data-cta'))
      if (cta) trackEvent('cta_click', { cta, page_path, section: sectionOf(ctaEl) })
    }
    // Capture phase: runs before buttons that call stopPropagation() (the Call / WhatsApp
    // buttons on pet cards do, so the card link behind them doesn't open), which used to hide those taps.
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [])
  return (
    <>
      <Head>
        <meta name="google-site-verification" content="qqY-rBWJtTeiK1itm_Eju2Zn5HKYYRSAA9iiTf-E7Do" />
      </Head>
      <Component {...pageProps} />
      <Analytics />
      {GA_ID && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
          </Script>
        </>
      )}
    </>
  )
}
